/* Mulyak waitlist form, consent banner, and Meta Pixel.
   Page copy is rendered by Hugo (English at /, Hindi at /hi/). This file does not swap languages.
   ?lang=hi is handled by /lang-redirect.js so old ad links reach /hi/ with their UTM params.
   The banner's real height is written to --banner-height so the footer can scroll clear of it. */
(function () {
  "use strict";

  var PIXEL_ID = "1674580934172708";
  // Paste the Apps Script Web App URL (ends in /exec) here. Until then the form shows an error and no lead is lost silently.
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwVrxb8k0Pk0BfeHOAKYK994Irin5qOS4f9D9-pLjeyL6Ei82uFF0j-FympiFnXIes/exec";
  var CONSENT_KEY = "mulyak_ads_consent";
  var NOTICE_VERSION = "dt-2026-11-30";

  /* Error strings only. Visible page copy lives in the HTML.
     The JSON field stays `lang` (the Batch 1 Apps Script column) and is "en" or "hi". */
  var ERR = {
    en: {
      err_name: "Please enter your name.",
      err_wa: "Please enter a valid 10-digit Indian mobile number.",
      err_wtp: "Please choose one option. This is only a research question.",
      err_net: "We couldn’t submit that. Please try again, or write to support@mulyak.com."
    },
    hi: {
      err_name: "कृपया अपना नाम लिखें।",
      err_wa: "कृपया एक मान्य 10 अंकों का भारतीय मोबाइल नंबर लिखें।",
      err_wtp: "कृपया एक विकल्प चुनें। यह केवल एक रिसर्च सवाल है।",
      err_net: "सबमिट नहीं हो सका। कृपया फिर कोशिश करें, या support@mulyak.com पर लिखें।"
    }
  };

  /* Language is the page language, not a toggle and not localStorage. */
  var lang = (document.documentElement.lang || "en").toLowerCase().indexOf("hi") === 0 ? "hi" : "en";
  var pixelReady = false;
  var eventId = null;
  var lastBannerHeight = -1;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function params() {
    var q = new URLSearchParams(location.search);
    return {
      lang: (q.get("lang") || "").toLowerCase(),
      audience: (q.get("audience") || "").toLowerCase(),
      angle: (q.get("angle") || "").toLowerCase(),
      utm_source: q.get("utm_source") || "",
      utm_medium: q.get("utm_medium") || "",
      utm_campaign: q.get("utm_campaign") || "",
      utm_content: q.get("utm_content") || "",
      utm_term: q.get("utm_term") || ""
    };
  }

  /* Write the visible banner height to --banner-height. Hidden state leaves the variable at 0. */
  function syncBannerOffset() {
    var banner = $("#consent-banner");
    var height = 0;
    if (banner && !banner.hidden && document.body.classList.contains("has-banner")) {
      height = Math.ceil(banner.getBoundingClientRect().height);
    }
    if (height === lastBannerHeight) return;
    lastBannerHeight = height;
    document.documentElement.style.setProperty("--banner-height", height + "px");
  }

  function uid() {
    var a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }

  function adsConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }

  function setAdsConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
    var banner = $("#consent-banner");
    if (banner) {
      banner.hidden = true;
      document.body.classList.remove("has-banner");
    }
    if (value === "granted") enablePixel();
    else if (window.fbq) window.fbq("consent", "revoke");
    syncBannerOffset();
  }

  function showBannerIfNeeded() {
    var v = adsConsent();
    var banner = $("#consent-banner");
    if (!banner) return;
    if (v === "granted" || v === "denied") {
      banner.hidden = true;
      document.body.classList.remove("has-banner");
      if (v === "granted") enablePixel();
    } else {
      banner.hidden = false;
      document.body.classList.add("has-banner");
    }
    syncBannerOffset();
  }

  function enablePixel() {
    if (!PIXEL_ID || PIXEL_ID === "YOUR_PIXEL_ID") return;
    if (!pixelReady) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0;
        t.src = "https://connect.facebook.net/en_US/fbevents.js";
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, "script");
      // The script is only injected after the visitor tapped Agree, so no consent-revoke dance is needed here.
      window.fbq("init", PIXEL_ID);
      pixelReady = true;
    } else {
      window.fbq("consent", "grant");
    }
    window.fbq("track", "PageView", {}, { eventID: "pv_" + uid() });
  }

  function fireLead(id) {
    if (adsConsent() !== "granted" || !window.fbq) return;
    window.fbq("track", "Lead", { content_name: "waitlist", currency: "INR" }, { eventID: id });
  }

  function validPhone(v) { return /^[6-9][0-9]{9}$/.test((v || "").replace(/\s+/g, "")); }

  function collect() {
    var form = $("#waitlist");
    var fd = new FormData(form);
    if (fd.get("company")) return { bot: true };
    var features = fd.getAll("features");
    var p = params();
    return {
      name: (fd.get("name") || "").trim(),
      whatsapp: (fd.get("whatsapp") || "").replace(/\s+/g, ""),
      audience: "personal",
      features: features,
      wtp: fd.get("wtp") || "",
      whatsapp_opt_in: fd.get("whatsapp_opt_in") === "yes",
      ads_consent: adsConsent() === "granted",
      lang: lang,
      notice_version: NOTICE_VERSION,
      event_id: eventId,
      fbp: cookie("_fbp"),
      fbc: cookie("_fbc"),
      utm: {
        source: p.utm_source, medium: p.utm_medium, campaign: p.utm_campaign,
        content: p.utm_content, term: p.utm_term, audience: p.audience, angle: p.angle
      },
      page: location.href
    };
  }

  function cookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  function showError(msg) {
    var el = $("#form-error");
    el.textContent = msg;
    el.classList.add("show");
  }
  function clearError() {
    var el = $("#form-error");
    el.textContent = "";
    el.classList.remove("show");
  }

  /* ?angle=sms (and the other feature keys) still pre-ticks a box. Language is not applied here. */
  function prefill() {
    var p = params();
    var angle = p.angle;
    if (angle === "sms" || angle === "privacy" || angle === "voice" || angle === "safe" || angle === "efund") {
      var c = $("input[name=features][value='" + angle + "']");
      if (c) c.checked = true;
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    clearError();
    var t = ERR[lang] || ERR.en;
    var data = collect();
    if (data.bot) return;
    if (!data.name) return showError(t.err_name);
    if (!validPhone(data.whatsapp)) return showError(t.err_wa);
    if (!data.wtp) return showError(t.err_wtp);

    eventId = "lead_" + uid();
    data.event_id = eventId;
    var btn = $("#waitlist button[type=submit]");
    btn.disabled = true;

    if (!ENDPOINT || ENDPOINT === "APPS_SCRIPT_URL") { showError(t.err_net); btn.disabled = false; return; }
    if (data.ads_consent) { data.ua = navigator.userAgent; } else { delete data.fbp; delete data.fbc; }
    fetch(ENDPOINT, {
      method: "POST",
      // text/plain keeps this a "simple" request (no CORS preflight), which Apps Script needs.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      redirect: "follow"
    }).then(function (res) {
      if (!res.ok) throw new Error("bad status");
      return res.json();
    }).then(function (j) {
      if (!j || j.ok !== true) throw new Error("not ok");
      fireLead(eventId);
      $("#form-card").classList.add("done");
      var thanks = $("#thanks");
      thanks.focus && thanks.focus();
      thanks.scrollIntoView({ behavior: "smooth", block: "center" });
    }).catch(function () {
      showError(t.err_net);
      btn.disabled = false;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    prefill();
    showBannerIfNeeded();
    syncBannerOffset();
    window.addEventListener("resize", syncBannerOffset);
    /* Fonts can change the banner's height after first paint. */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { syncBannerOffset(); });
    }
    var banner = $("#consent-banner");
    if (banner && window.ResizeObserver) {
      new ResizeObserver(function () { syncBannerOffset(); }).observe(banner);
    }
    var acc = $("#consent-accept");
    var rej = $("#consent-reject");
    if (acc) acc.addEventListener("click", function () { setAdsConsent("granted"); });
    if (rej) rej.addEventListener("click", function () { setAdsConsent("denied"); });
    var form = $("#waitlist");
    if (form) form.addEventListener("submit", onSubmit);
  });
})();
