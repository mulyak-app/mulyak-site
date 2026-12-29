/* Hugo build checks for the default-off messages client. Not published. */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE_CSP = "default-src 'self'; script-src 'self' https://connect.facebook.net https://static.cloudflareinsights.com https://cloudflareinsights.com; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://www.facebook.com https://connect.facebook.net https://static.cloudflareinsights.com https://cloudflareinsights.com; img-src 'self' data: https://www.facebook.com; style-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'";

function hugo(dest, env) {
  const res = spawnSync("hugo", ["--minify", "-d", dest], {
    cwd: repo,
    env: Object.assign({}, process.env, env || {}),
    encoding: "utf8"
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

function cspOf(html) {
  const m = html.match(/content="(default-src[^"]*)"/);
  return m ? m[1] : "";
}

describe("hugo messages build", () => {
  it("keeps the default build CSP unchanged and emits no client tags", () => {
    const dest = mkdtempSync(join(tmpdir(), "mulyak-off-"));
    hugo(dest);
    const html = readFileSync(join(dest, "index.html"), "utf8");
    assert.equal(cspOf(html), BASE_CSP);
    assert.equal(html.includes("mulyak-messages-api"), false);
    assert.equal(html.includes("messages.js"), false);
    assert.equal(html.includes("messages.css"), false);
    assert.equal(existsSync(join(dest, "messages.js")), false);
    for (const file of walk(dest)) {
      const text = readFileSync(file, "utf8");
      assert.equal(text.includes("/v1/messages"), false, file);
    }
  });

  it("adds only the configured https origin to connect-src", () => {
    const dest = mkdtempSync(join(tmpdir(), "mulyak-on-"));
    hugo(dest, { HUGO_PARAMS_MESSAGESAPIBASE: "https://api.example.mulyak.com" });
    const html = readFileSync(join(dest, "index.html"), "utf8");
    const csp = cspOf(html);
    assert.equal(csp, BASE_CSP.replace("https://cloudflareinsights.com; img-src", "https://cloudflareinsights.com https://api.example.mulyak.com; img-src"));
    assert.equal(html.includes('content="https://api.example.mulyak.com"') || html.includes("content=https://api.example.mulyak.com"), true);
    assert.equal(html.includes("messages.js"), true);
    assert.equal(html.includes("unsafe-inline"), false);
    assert.equal(existsSync(join(dest, "messages.js")), true);
  });

  it("rejects a non-bare origin", () => {
    const dest = mkdtempSync(join(tmpdir(), "mulyak-bad-"));
    hugo(dest, { HUGO_PARAMS_MESSAGESAPIBASE: "https://api.example.mulyak.com/v1" });
    const html = readFileSync(join(dest, "index.html"), "utf8");
    assert.equal(cspOf(html), BASE_CSP);
    assert.equal(html.includes("messages.js"), false);
  });

  it("treats wildcards, quotes, and unparsable origins as off without failing the build", () => {
    for (const value of ["https://*.mulyak.com", 'https://x.com"', "https://x.com; script-src *", "https://API.example.mulyak.com"]) {
      const dest = mkdtempSync(join(tmpdir(), "mulyak-origin-"));
      hugo(dest, { HUGO_PARAMS_MESSAGESAPIBASE: value });
      const html = readFileSync(join(dest, "index.html"), "utf8");
      assert.equal(cspOf(html), BASE_CSP, value);
      assert.equal(html.includes("mulyak-messages-api"), false, value);
      assert.equal(html.includes("messages.js"), false, value);
    }
  });
});
