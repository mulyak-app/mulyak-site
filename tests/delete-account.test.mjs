/* Hugo checks for the web account deletion pages. Not published. */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");

function hugo(dest, env) {
  const res = spawnSync("hugo", ["--minify", "-d", dest], {
    cwd: repo,
    env: Object.assign({}, process.env, env || {}),
    encoding: "utf8"
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
}

function page(dest, rel) {
  return readFileSync(join(dest, rel), "utf8");
}

describe("delete-account pages", () => {
  it("renders approved English and Hindi copy, noindex, and the API origin", () => {
    const dest = mkdtempSync(join(tmpdir(), "mulyak-da-"));
    hugo(dest);
    assert.equal(existsSync(join(dest, "delete-account.html")), true);
    assert.equal(existsSync(join(dest, "hi/delete-account.html")), true);
    const en = page(dest, "delete-account.html");
    const hi = page(dest, "hi/delete-account.html");
    assert.match(en, /Delete your Mulyak account/);
    assert.match(en, /A Mulyak account is optional/);
    assert.match(en, /support@mulyak.com/);
    assert.match(en, /Can't receive the code or use Google/);
    assert.match(en, /noindex/);
    assert.match(en, /https:\/\/api\.mulyak\.com/);
    assert.match(en, /delete-account\.js/);
    assert.equal(en.includes("accounts.google.com/gsi/client"), false);
    assert.match(hi, /अपना Mulyak खाता मिटाएँ/);
    assert.match(hi, /Mulyak खाता ज़रूरी नहीं है/);
    assert.match(hi, /noindex/);
  });

  it("hides only the Google option when the client id is empty, and offers Google when it is set", () => {
    const dest = mkdtempSync(join(tmpdir(), "mulyak-da-gid-"));
    hugo(dest);
    const en = page(dest, "delete-account.html");
    assert.match(en, /data-google-client-id(?:=|"|\s|>)/);
    const on = mkdtempSync(join(tmpdir(), "mulyak-da-gon-"));
    hugo(on, { HUGO_PARAMS_GOOGLECLIENTID: "test-client.apps.googleusercontent.com" });
    const html = page(on, "delete-account.html");
    assert.match(html, /test-client\.apps\.googleusercontent\.com/);
    assert.match(html, /accounts\.google\.com\/gsi\/client/);
    assert.match(html, /accounts\.google\.com\/gsi\//);
  });

  it("marks the page unavailable in markup when the API URL is empty", () => {
    const dest = mkdtempSync(join(tmpdir(), "mulyak-da-noapi-"));
    hugo(dest, { HUGO_PARAMS_ACCOUNTAPIBASE: "" });
    const en = page(dest, "delete-account.html");
    assert.match(en, /data-api(?:=|"|\s|>)/);
    assert.match(en, /Deleting an account on the web isn't available right now/);
    assert.match(en, /Can't receive the code or use Google/);
  });

  it("keeps the home page CSP unchanged", () => {
    const dest = mkdtempSync(join(tmpdir(), "mulyak-da-csp-"));
    hugo(dest);
    const home = page(dest, "index.html");
    assert.equal(home.includes("api.mulyak.com"), false);
    const del = page(dest, "delete-account.html");
    assert.match(del, /api\.mulyak\.com/);
  });

  it("scopes the 320px header tweak to the deletion page", () => {
    const css = readFileSync(join(repo, "static/styles.css"), "utf8");
    assert.match(css, /body:has\(\.da-page\) \.nav \.wrap/);
    assert.equal(/@media\(max-width:360px\)\{\s*\.nav \.wrap\{width:calc\(100% - 12px\)/.test(css), false);
    const dest = mkdtempSync(join(tmpdir(), "mulyak-da-scope-"));
    hugo(dest);
    assert.equal(page(dest, "index.html").includes("da-page"), false);
    assert.equal(page(dest, "privacy.html").includes("da-page"), false);
    assert.match(page(dest, "delete-account.html"), /da-page/);
  });
});
