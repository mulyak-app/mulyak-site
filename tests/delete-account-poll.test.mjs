/* Status polling bounds for the deletion page. Not published.
   Needs jsdom (see tests/README.md). */
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, before, mock } from "node:test";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
let JSDOM;
try {
  JSDOM = require("jsdom").JSDOM;
} catch (e) {
  JSDOM = require("/tmp/b3-node/node_modules/jsdom").JSDOM;
}

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const clientSrc = readFileSync(join(repo, "static/delete-account.js"), "utf8");

let pageHtml = "";

function hugoBuild() {
  const dest = mkdtempSync(join(tmpdir(), "mulyak-da-poll-"));
  const res = spawnSync("hugo", ["--minify", "-d", dest], { cwd: repo, encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  return readFileSync(join(dest, "delete-account.html"), "utf8");
}

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body)
  };
}

async function flush() {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

async function waitFor(check, label) {
  for (let i = 0; i < 50; i++) {
    if (check()) return;
    await Promise.resolve();
  }
  throw new Error(label || "waitFor timed out");
}

async function openQueued(statusHandler) {
  const dom = new JSDOM(pageHtml, {
    url: "https://www.mulyak.com/delete-account",
    pretendToBeVisual: true,
    runScripts: "outside-only"
  });
  const { window } = dom;
  window.sessionStorage.setItem("mulyak_web_deletion", JSON.stringify({
    receipt: "receipt-1",
    request_id: "req-1",
    status: "queued"
  }));
  const calls = [];
  window.Date = Date;
  window.setTimeout = setTimeout;
  window.clearTimeout = clearTimeout;
  window.fetch = async (url, opts) => {
    calls.push({ url: String(url), opts: opts || {}, at: Date.now() });
    if (String(url).includes("/v1/account/deletion-status")) {
      return statusHandler(calls.filter((c) => c.url.includes("/deletion-status")).length);
    }
    return jsonResponse(500, { code: "generic", message: "unexpected" });
  };
  window.eval(clientSrc);
  await flush();
  return { window, calls, close: () => window.close() };
}

describe("delete-account status polling", () => {
  before(() => {
    pageHtml = hugoBuild();
  });

  it("backs off from 3 s up to 30 s and stops after about 5 minutes", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
    const page = await openQueued(async () => jsonResponse(200, {
      request_id: "req-1",
      status: "queued",
      completed_at: null
    }));
    try {
      assert.equal(page.window.document.getElementById("da-result-title").textContent, "Deletion started");
      assert.equal(page.window.document.getElementById("da-result-checking").hidden, false);

      const expected = [];
      let t = 0;
      let delay = 3000;
      while (t + delay <= 300000) {
        t += delay;
        expected.push(t);
        delay = Math.min(delay * 2, 30000);
      }

      for (let i = 0; i < expected.length; i++) {
        mock.timers.tick(expected[i] - Date.now());
        await waitFor(
          () => page.calls.filter((c) => c.url.includes("/deletion-status")).length === i + 1,
          "poll " + (i + 1)
        );
        await flush();
      }
      const polls = page.calls.filter((c) => c.url.includes("/deletion-status"));
      assert.deepEqual(polls.map((c) => c.at), expected);
      assert.equal(polls[0].at, 3000);
      assert.equal(polls[1].at, 9000);
      assert.ok(polls.some((c, i) => i > 0 && c.at - polls[i - 1].at === 30000));

      mock.timers.tick(300000 - Date.now());
      await flush();
      assert.equal(page.calls.filter((c) => c.url.includes("/deletion-status")).length, expected.length);
      assert.equal(page.window.document.getElementById("da-result-checking").hidden, true);
      mock.timers.tick(60000);
      await flush();
      assert.equal(page.calls.filter((c) => c.url.includes("/deletion-status")).length, expected.length);
      assert.equal(page.window.document.getElementById("da-result-title").textContent, "Deletion started");
      assert.match(page.window.document.getElementById("da-result-body").textContent, /finishes automatically within 7 days/);
    } finally {
      page.close();
      mock.timers.reset();
    }
  });

  it("stops at once on 404 and drops the receipt", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
    const page = await openQueued(async () => jsonResponse(404, { code: "not_found", message: "gone" }));
    try {
      mock.timers.tick(3000);
      await waitFor(() => page.calls.filter((c) => c.url.includes("/deletion-status")).length === 1, "404 poll");
      await waitFor(() => page.window.sessionStorage.getItem("mulyak_web_deletion") == null, "receipt dropped");
      assert.equal(page.window.sessionStorage.getItem("mulyak_web_deletion"), null);
      assert.equal(page.window.document.getElementById("da-result-checking").hidden, true);
      assert.equal(page.window.document.getElementById("da-result-title").textContent, "Deletion started");
      mock.timers.tick(60000);
      await flush();
      assert.equal(page.calls.filter((c) => c.url.includes("/deletion-status")).length, 1);
    } finally {
      page.close();
      mock.timers.reset();
    }
  });

  it("stops at once on 410 and drops the receipt", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
    const page = await openQueued(async () => jsonResponse(410, { code: "flow_expired", message: "expired" }));
    try {
      mock.timers.tick(3000);
      await waitFor(() => page.window.sessionStorage.getItem("mulyak_web_deletion") == null, "410 receipt dropped");
      assert.equal(page.window.sessionStorage.getItem("mulyak_web_deletion"), null);
      assert.equal(page.window.document.getElementById("da-result-checking").hidden, true);
      mock.timers.tick(60000);
      await flush();
      assert.equal(page.calls.filter((c) => c.url.includes("/deletion-status")).length, 1);
    } finally {
      page.close();
      mock.timers.reset();
    }
  });

  it("honours retry_after on 429", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
    const page = await openQueued(async (n) => {
      if (n === 1) return jsonResponse(429, { code: "otp_rate_limited", message: "slow", retry_after: 12 });
      return jsonResponse(200, { request_id: "req-1", status: "queued", completed_at: null });
    });
    try {
      mock.timers.tick(3000);
      await waitFor(() => page.calls.filter((c) => c.url.includes("/deletion-status")).length === 1, "429 first poll");
      await flush();
      mock.timers.tick(11999);
      await flush();
      assert.equal(page.calls.filter((c) => c.url.includes("/deletion-status")).length, 1);
      mock.timers.tick(1);
      await waitFor(() => page.calls.filter((c) => c.url.includes("/deletion-status")).length === 2, "429 retry");
      const polls = page.calls.filter((c) => c.url.includes("/deletion-status"));
      assert.equal(polls.length, 2);
      assert.equal(polls[1].at - polls[0].at, 12000);
    } finally {
      page.close();
      mock.timers.reset();
    }
  });
});
