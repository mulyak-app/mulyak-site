/* Website messages client tests. Not published: Hugo only copies static/ and referenced assets/.
   Run: node --test tests/messages.test.mjs
   Needs jsdom available to Node (npm install jsdom in a scratch directory, or NODE_PATH). */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
let JSDOM;
try {
  JSDOM = require("jsdom").JSDOM;
} catch (e) {
  JSDOM = require("/tmp/b3-node/node_modules/jsdom").JSDOM;
}

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const clientSrc = readFileSync(join(rootDir, "assets/messages.js"), "utf8");
const API = "https://api.example.mulyak.com";

function iso(ms) {
  return new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z");
}

function baseMessage(over) {
  const now = Date.now();
  return Object.assign({
    id: "7d2a9e40-1c3b-4f7e-8a21-9b0c6d5e4f33",
    revision: 1,
    type: "announcement",
    category: "service",
    surfaces: ["website_banner"],
    content: {
      en: {
        title: "Mulyak beta opens soon",
        body: "Join the waitlist to hear when the Android beta is ready.",
        buttons: [{ label: "Join the waitlist", action: "url", target: "https://www.mulyak.com/#waitlist", style: "primary" }]
      },
      hi: {
        title: "मुल्यक बीटा जल्द शुरू होगा",
        body: "Android बीटा तैयार होने पर सूचना पाने के लिए वेटलिस्ट में शामिल हों।",
        buttons: [{ label: "वेटलिस्ट में शामिल हों", action: "url", target: "https://www.mulyak.com/hi/#waitlist", style: "primary" }]
      }
    },
    targeting: { languages: [] },
    starts_at: iso(now - 60_000),
    ends_at: iso(now + 86_400_000),
    priority: 50,
    caps: { per_day: null, per_week: null, min_gap_hours: null, max_shows_total: null },
    quiet_hours: false,
    requires_marketing_opt_in: true,
    dismissible: true,
    measured: true
  }, over || {});
}

function feedWith(messages, over) {
  const now = Date.now();
  return Object.assign({
    schema_version: 1,
    enabled: true,
    feed_version: 1,
    generated_at: iso(now),
    server_time: iso(now),
    kill: { all: false },
    counters_enabled: false,
    defaults: { website_popup_caps: { per_day: 1 } },
    messages
  }, over || {});
}

function makeDom(opts) {
  const lang = (opts && opts.lang) || "en";
  const home = !opts || opts.home !== false;
  const api = opts && Object.prototype.hasOwnProperty.call(opts, "api") ? opts.api : API;
  const html = `<!DOCTYPE html><html lang="${lang}"><head>
    ${api ? `<meta name="mulyak-messages-api" content="${api}">` : ""}
    </head><body${home ? ' class="has-banner"' : ""}>
    <header class="nav"><div>Mulyak</div></header>
    <main id="top"><p>Hello</p></main>
    ${home ? `<div class="banner" id="consent-banner" role="dialog"><button id="consent-accept" type="button">Agree</button><button id="consent-reject" type="button">Reject</button></div>` : ""}
    </body></html>`;
  const dom = new JSDOM(html, { url: lang === "hi" ? "https://www.mulyak.com/hi/" : "https://www.mulyak.com/", pretendToBeVisual: true, runScripts: "outside-only" });
  const { window } = dom;
  window.__MULYAK_MESSAGES_NO_AUTO__ = true;
  window.TextEncoder = TextEncoder;
  return dom;
}

function jsonResponse(body, extra) {
  const headers = new Map([["ETag", '"abc"'], ["Date", new Date().toUTCString()], ["Content-Type", "application/json"]]);
  if (extra && extra.headers) extra.headers.forEach((v, k) => headers.set(k, v));
  return {
    status: (extra && extra.status) || 200,
    ok: !extra || extra.status === 200 || extra.status === 202 || extra.status == null,
    headers: { get: (k) => headers.get(k) || headers.get(k.toLowerCase()) || null },
    json: async () => body
  };
}

async function runClient(dom, fetchImpl) {
  const calls = [];
  dom.window.fetch = async (url, init) => {
    calls.push({ url: String(url), init: init || {} });
    return fetchImpl(url, init, calls);
  };
  dom.window.eval(clientSrc);
  dom.window.MulyakMessages.start();
  await new Promise((r) => setTimeout(r, 30));
  return calls;
}

describe("messages client", () => {
  let installs = [];
  before(() => {
    installs = [];
  });
  after(() => {
    installs.forEach((d) => d.window.close());
  });
  beforeEach(() => {
    installs.forEach((d) => d.window.close());
    installs = [];
  });

  function track(dom) {
    installs.push(dom);
    return dom;
  }

  it("makes zero fetches when the API meta tag is missing", async () => {
    const dom = track(makeDom({ api: "" }));
    const calls = await runClient(dom, async () => jsonResponse(feedWith([])));
    assert.equal(calls.length, 0);
    assert.equal(dom.window.document.getElementById("mulyak-msg-banner"), null);
  });

  it("selects EN copy on / and HI copy on /hi/, falling back to EN", async () => {
    const msg = baseMessage();
    const en = track(makeDom({ lang: "en", home: false }));
    await runClient(en, async () => jsonResponse(feedWith([msg])));
    assert.equal(en.window.document.querySelector(".msg-banner-title").textContent, "Mulyak beta opens soon");

    const hi = track(makeDom({ lang: "hi", home: false }));
    await runClient(hi, async () => jsonResponse(feedWith([msg])));
    assert.equal(hi.window.document.querySelector(".msg-banner-title").textContent, "मुल्यक बीटा जल्द शुरू होगा");

    const noHi = baseMessage({ content: { en: msg.content.en } });
    const hiFallback = track(makeDom({ lang: "hi", home: false }));
    await runClient(hiFallback, async () => jsonResponse(feedWith([noHi])));
    assert.equal(hiFallback.window.document.querySelector(".msg-banner-title").textContent, "Mulyak beta opens soon");
  });

  it("blocks the pop-up on home until consent is granted or denied", async () => {
    const popup = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee1",
      surfaces: ["website_popup"],
      type: "feature_announcement"
    });
    const blocked = track(makeDom({ home: true }));
    await runClient(blocked, async () => jsonResponse(feedWith([popup])));
    assert.equal(blocked.window.document.getElementById("mulyak-msg-popup-root"), null);

    blocked.window.localStorage.setItem("mulyak_ads_consent", "denied");
    blocked.window.document.getElementById("consent-banner").hidden = true;
    blocked.window.document.body.classList.remove("has-banner");
    blocked.window.document.getElementById("consent-reject").click();
    await new Promise((r) => setTimeout(r, 20));
    assert.ok(blocked.window.document.getElementById("mulyak-msg-popup-root"));

    const granted = track(makeDom({ home: true }));
    granted.window.localStorage.setItem("mulyak_ads_consent", "granted");
    granted.window.document.getElementById("consent-banner").hidden = true;
    granted.window.document.body.classList.remove("has-banner");
    await runClient(granted, async () => jsonResponse(feedWith([popup])));
    assert.ok(granted.window.document.getElementById("mulyak-msg-popup-root"));
  });

  it("does not wait for consent on non-home pages", async () => {
    const popup = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee2",
      surfaces: ["website_popup"]
    });
    const dom = track(makeDom({ home: false }));
    await runClient(dom, async () => jsonResponse(feedWith([popup])));
    assert.ok(dom.window.document.getElementById("mulyak-msg-popup-root"));
  });

  it("persists dismiss in localStorage and stays dismissed", async () => {
    const msg = baseMessage();
    const first = track(makeDom({ home: false }));
    await runClient(first, async () => jsonResponse(feedWith([msg])));
    first.window.document.querySelector(".msg-close").click();
    assert.equal(first.window.document.getElementById("mulyak-msg-banner"), null);
    const stored = JSON.parse(first.window.localStorage.getItem("mulyak_messages_dismissed"));
    assert.deepEqual(stored, [msg.id]);

    const second = track(makeDom({ home: false }));
    second.window.localStorage.setItem("mulyak_messages_dismissed", JSON.stringify([msg.id]));
    await runClient(second, async () => jsonResponse(feedWith([msg])));
    assert.equal(second.window.document.getElementById("mulyak-msg-banner"), null);
  });

  it("holds quiet_hours messages during 21:30-08:30 IST and uses the fallback window", async () => {
    // Pin the live window to the frozen clock below. baseMessage() uses Date.now(),
    // so after 31 Dec 2026 the daytime assertion failed: the fake 30 Dec clock was
    // before starts_at, and inWindow() hid the banner for the wrong reason.
    const quiet = baseMessage({
      quiet_hours: true,
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee3",
      starts_at: "2026-12-29T00:00:00Z",
      ends_at: "2026-12-31T23:59:59Z"
    });
    const RealDate = Date;
    const night = RealDate.parse("2026-12-30T17:00:00Z"); // 22:30 IST
    class FakeDate extends RealDate {
      constructor(...args) { super(...(args.length ? args : [night])); }
      static now() { return night; }
    }
    const nightDom = track(makeDom({ home: false }));
    nightDom.window.Date = FakeDate;
    await runClient(nightDom, async () => jsonResponse(feedWith([quiet], { server_time: iso(night) })));
    assert.equal(nightDom.window.document.getElementById("mulyak-msg-banner"), null);

    const dayMs = RealDate.parse("2026-12-30T06:00:00Z"); // 11:30 IST
    class DayDate extends RealDate {
      constructor(...args) { super(...(args.length ? args : [dayMs])); }
      static now() { return dayMs; }
    }
    const dayDom = track(makeDom({ home: false }));
    dayDom.window.Date = DayDate;
    await runClient(dayDom, async () => jsonResponse(feedWith([quiet], { server_time: iso(dayMs) })));
    assert.ok(dayDom.window.document.getElementById("mulyak-msg-banner"));
  });

  it("shows at most one pop-up per IST day", async () => {
    const popup = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee4",
      surfaces: ["website_popup"]
    });
    const first = track(makeDom({ home: false }));
    await runClient(first, async () => jsonResponse(feedWith([popup])));
    assert.ok(first.window.document.getElementById("mulyak-msg-popup-root"));
    const shows = first.window.localStorage.getItem("mulyak_messages_shows");
    const days = first.window.localStorage.getItem("mulyak_messages_popup_days");

    const second = track(makeDom({ home: false }));
    second.window.localStorage.setItem("mulyak_messages_shows", shows);
    second.window.localStorage.setItem("mulyak_messages_popup_days", days);
    await runClient(second, async () => jsonResponse(feedWith([popup])));
    assert.equal(second.window.document.getElementById("mulyak-msg-popup-root"), null);
  });

  it("counts a banner as one show per message per IST day", async () => {
    const msg = baseMessage({ id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee5" });
    const first = track(makeDom({ home: false }));
    await runClient(first, async () => jsonResponse(feedWith([msg], { counters_enabled: true })));
    const shows = JSON.parse(first.window.localStorage.getItem("mulyak_messages_shows"));
    assert.equal(shows[msg.id].total, 1);

    const second = track(makeDom({ home: false }));
    second.window.localStorage.setItem("mulyak_messages_shows", JSON.stringify(shows));
    second.window.localStorage.setItem("mulyak_messages_event_once", first.window.localStorage.getItem("mulyak_messages_event_once") || "{}");
    await runClient(second, async () => jsonResponse(feedWith([msg], { counters_enabled: true })));
    assert.ok(second.window.document.getElementById("mulyak-msg-banner"));
    const shows2 = JSON.parse(second.window.localStorage.getItem("mulyak_messages_shows"));
    assert.equal(shows2[msg.id].total, 1);
  });

  it("hides buttons that fail the URL allow-list and never uses innerHTML for feed text", async () => {
    const evil = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee6",
      content: {
        en: {
          title: "<img src=x onerror=alert(1)>",
          body: "<script>alert(1)</script>",
          buttons: [{ label: "Bad", action: "url", target: "https://evil.example/phish", style: "primary" }]
        }
      }
    });
    const src = clientSrc;
    assert.equal(src.includes("innerHTML"), false);
    const dom = track(makeDom({ home: false }));
    await runClient(dom, async () => jsonResponse(feedWith([evil])));
    const title = dom.window.document.querySelector(".msg-banner-title");
    assert.equal(title.textContent, "<img src=x onerror=alert(1)>");
    assert.equal(title.querySelector("img"), null);
    assert.equal(dom.window.document.querySelector(".msg-banner-cta"), null);

    const play = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee7",
      content: {
        en: {
          title: "Store",
          body: "Get the app",
          buttons: [{ label: "Get the app", action: "url", target: "https://play.google.com/store/apps/details?id=com.mulyak.app", style: "primary" }]
        }
      }
    });
    const ok = track(makeDom({ home: false }));
    await runClient(ok, async () => jsonResponse(feedWith([play])));
    assert.equal(ok.window.document.querySelector(".msg-banner-cta").getAttribute("href"), "https://play.google.com/store/apps/details?id=com.mulyak.app");
  });

  it("renders at most one button and ignores marketing opt-in", async () => {
    const msg = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee8",
      requires_marketing_opt_in: true,
      type: "marketing_promo",
      content: {
        en: {
          title: "Promo",
          body: "Hello",
          buttons: [
            { label: "One", action: "url", target: "https://www.mulyak.com/", style: "primary" },
            { label: "Two", action: "url", target: "https://mulyak.com/", style: "secondary" }
          ]
        }
      }
    });
    const dom = track(makeDom({ home: false }));
    await runClient(dom, async () => jsonResponse(feedWith([msg])));
    assert.ok(dom.window.document.getElementById("mulyak-msg-banner"));
    assert.equal(dom.window.document.querySelectorAll(".msg-banner-cta").length, 1);
    assert.equal(dom.window.document.querySelector(".msg-banner-cta").textContent, "One");
  });

  it("sends counters as text/plain, chunks by 15 events and 2048 bytes, and skips when disabled", async () => {
    const msg = baseMessage({ id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee9" });
    const off = track(makeDom({ home: false }));
    const offCalls = await runClient(off, async (url) => {
      if (String(url).includes("/events")) throw new Error("should not post");
      return jsonResponse(feedWith([msg], { counters_enabled: false }));
    });
    assert.equal(offCalls.filter((c) => c.url.includes("/events")).length, 0);

    const unmeasured = track(makeDom({ home: false }));
    const unCalls = await runClient(unmeasured, async (url) => {
      if (String(url).includes("/events")) throw new Error("should not post");
      return jsonResponse(feedWith([baseMessage({ id: msg.id, measured: false })], { counters_enabled: true }));
    });
    assert.equal(unCalls.filter((c) => c.url.includes("/events")).length, 0);

    const on = track(makeDom({ home: false }));
    const posts = [];
    await runClient(on, async (url, init) => {
      if (String(url).includes("/events")) {
        posts.push(init);
        return jsonResponse({ accepted: 1 }, { status: 202 });
      }
      return jsonResponse(feedWith([msg], { counters_enabled: true }));
    });
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(posts.length, 1);
    assert.equal(posts[0].headers["Content-Type"], "text/plain;charset=UTF-8");
    assert.equal(posts[0].credentials, "omit");
    const payload = JSON.parse(posts[0].body);
    assert.equal(payload.source, "website");
    assert.ok(payload.events.length <= 15);
    assert.ok(Buffer.byteLength(posts[0].body, "utf8") <= 2048);

    on.window.eval(clientSrc);
    const many = [];
    for (let i = 0; i < 20; i++) {
      many.push({
        message_id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee" + String(10 + i).padStart(2, "0"),
        surface: "website_banner",
        event: "shown",
        day: "2026-12-30",
        count: 1
      });
    }
    const chunks = on.window.MulyakMessages._chunkEvents(many);
    assert.ok(chunks.length >= 2);
    chunks.forEach((chunk) => {
      assert.ok(chunk.length <= 15);
      const body = JSON.stringify({ source: "website", events: chunk });
      assert.ok(Buffer.byteLength(body, "utf8") <= 2048);
    });
  });

  it("traps focus in the pop-up and restores it on close", async () => {
    const popup = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee10",
      surfaces: ["website_popup"]
    });
    const dom = track(makeDom({ home: false }));
    const opener = dom.window.document.createElement("button");
    opener.id = "opener";
    opener.textContent = "Open";
    dom.window.document.body.appendChild(opener);
    opener.focus();
    await runClient(dom, async () => jsonResponse(feedWith([popup])));
    const dialog = dom.window.document.querySelector(".msg-popup");
    assert.equal(dialog.getAttribute("role"), "dialog");
    assert.equal(dialog.getAttribute("aria-modal"), "true");
    const close = dialog.querySelector(".msg-close");
    assert.equal(close.getAttribute("aria-label"), "Dismiss");
    assert.equal(dialog.tabIndex, -1);
    assert.equal(dom.window.document.activeElement, dialog);

    const tab = new dom.window.KeyboardEvent("keydown", { key: "Tab", bubbles: true });
    dom.window.document.dispatchEvent(tab);
    assert.equal(dom.window.document.activeElement, close);
    const cta = dialog.querySelector(".msg-popup-cta");
    cta.focus();
    dom.window.document.dispatchEvent(tab);
    assert.equal(dom.window.document.activeElement, close);
    const shiftTab = new dom.window.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true });
    close.focus();
    dom.window.document.dispatchEvent(shiftTab);
    assert.equal(dom.window.document.activeElement, cta);
    close.click();
    assert.equal(dom.window.document.getElementById("mulyak-msg-popup-root"), null);
    assert.equal(dom.window.document.activeElement, opener);
  });

  it("uses Hindi dismiss label and fails silently without localStorage", async () => {
    const popup = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee11",
      surfaces: ["website_popup"]
    });
    const hi = track(makeDom({ lang: "hi", home: false }));
    await runClient(hi, async () => jsonResponse(feedWith([popup])));
    assert.equal(hi.window.document.querySelector(".msg-close").getAttribute("aria-label"), "बंद करें");

    const broken = track(makeDom({ home: false }));
    Object.defineProperty(broken.window, "localStorage", {
      get() { throw new Error("blocked"); }
    });
    const calls = await runClient(broken, async () => jsonResponse(feedWith([baseMessage({ id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee12" })])));
    assert.equal(calls.length, 1);
    assert.ok(broken.window.document.getElementById("mulyak-msg-banner"));
  });

  it("skips unknown targeting keys and honours language lists", async () => {
    const unknown = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee13",
      targeting: { languages: [], plans: ["free"] }
    });
    const skip = track(makeDom({ home: false }));
    await runClient(skip, async () => jsonResponse(feedWith([unknown])));
    assert.equal(skip.window.document.getElementById("mulyak-msg-banner"), null);

    const hiOnly = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee14",
      targeting: { languages: ["hi"] }
    });
    const en = track(makeDom({ lang: "en", home: false }));
    await runClient(en, async () => jsonResponse(feedWith([hiOnly])));
    assert.equal(en.window.document.getElementById("mulyak-msg-banner"), null);
  });

  it("hides a message when ends_at passes while the page stays open, without dismissing it", async () => {
    const ends = Date.now() + 2500;
    const banner = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee15",
      ends_at: iso(ends)
    });
    const bannerDom = track(makeDom({ home: false }));
    await runClient(bannerDom, async () => jsonResponse(feedWith([banner])));
    assert.ok(bannerDom.window.document.getElementById("mulyak-msg-banner"));
    await new Promise((r) => setTimeout(r, 4500));
    assert.equal(bannerDom.window.document.getElementById("mulyak-msg-banner"), null);
    assert.equal(bannerDom.window.localStorage.getItem("mulyak_messages_dismissed"), null);

    const popup = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee16",
      surfaces: ["website_popup"],
      ends_at: iso(Date.now() + 2500)
    });
    const popupDom = track(makeDom({ home: false }));
    const opener = popupDom.window.document.createElement("button");
    opener.id = "opener";
    popupDom.window.document.body.appendChild(opener);
    opener.focus();
    await runClient(popupDom, async () => jsonResponse(feedWith([popup])));
    assert.ok(popupDom.window.document.getElementById("mulyak-msg-popup-root"));
    await new Promise((r) => setTimeout(r, 4500));
    assert.equal(popupDom.window.document.getElementById("mulyak-msg-popup-root"), null);
    assert.equal(popupDom.window.localStorage.getItem("mulyak_messages_dismissed"), null);
    assert.equal(popupDom.window.document.activeElement, opener);
  });

  it("rechecks expiry on visibilitychange and clamps a far-future ends_at timer", async () => {
    const far = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee17",
      ends_at: iso(Date.now() + 40 * 24 * 60 * 60 * 1000)
    });
    const farDom = track(makeDom({ home: false }));
    await runClient(farDom, async () => jsonResponse(feedWith([far])));
    assert.ok(farDom.window.document.getElementById("mulyak-msg-banner"));

    const soon = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee18",
      ends_at: iso(Date.now() + 60_000)
    });
    const vis = track(makeDom({ home: false }));
    await runClient(vis, async () => jsonResponse(feedWith([soon])));
    assert.ok(vis.window.document.getElementById("mulyak-msg-banner"));
    const RealDate = vis.window.Date;
    const later = Date.now() + 120_000;
    class FakeDate extends RealDate {
      constructor(...args) { super(...(args.length ? args : [later])); }
      static now() { return later; }
    }
    vis.window.Date = FakeDate;
    Object.defineProperty(vis.window.document, "visibilityState", { configurable: true, get: () => "visible" });
    vis.window.document.dispatchEvent(new vis.window.Event("visibilitychange"));
    assert.equal(vis.window.document.getElementById("mulyak-msg-banner"), null);
    assert.equal(vis.window.localStorage.getItem("mulyak_messages_dismissed"), null);
  });

  it("keeps a non-dismissible website pop-up closable", async () => {
    const popup = baseMessage({
      id: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeee19",
      surfaces: ["website_popup"],
      dismissible: false
    });
    const dom = track(makeDom({ home: false }));
    await runClient(dom, async () => jsonResponse(feedWith([popup])));
    const close = dom.window.document.querySelector(".msg-popup .msg-close");
    assert.ok(close);
    const esc = new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true });
    dom.window.document.dispatchEvent(esc);
    assert.equal(dom.window.document.getElementById("mulyak-msg-popup-root"), null);
  });

  it("rejects a non-strict messages API origin in the client", async () => {
    const wild = track(makeDom({ api: "https://*.mulyak.com", home: false }));
    const calls = await runClient(wild, async () => jsonResponse(feedWith([baseMessage()])));
    assert.equal(calls.length, 0);
  });
});
