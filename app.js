/* Mulyak waitlist. Static site on GitHub Pages; leads go to a Google Apps Script web app that appends to a private Sheet.
   Batch 1: the footer disclaimer translates with the language toggle, and the consent banner's real height is written to --banner-height so the footer can scroll clear of it. */
(function () {
  "use strict";

  var PIXEL_ID = "1674580934172708";
  // Paste the Apps Script Web App URL (ends in /exec) here. Until then the form shows an error and no lead is lost silently.
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwVrxb8k0Pk0BfeHOAKYK994Irin5qOS4f9D9-pLjeyL6Ei82uFF0j-FympiFnXIes/exec";
  var CONSENT_KEY = "mulyak_ads_consent";
  var NOTICE_VERSION = "dt-2026-11-30";

  var I18N = {
    en: {},
    hi: {
      nav_cta: "वेटलिस्ट में जुड़ें",
      eyebrow: "जल्द आ रहा है · निजी खर्च-हिसाब ऐप",
      hero_title: "बैंक लॉगिन के बिना खर्च का पूरा हिसाब।",
      hero_body: "मुल्यक भारत के लिए एक निजी खर्च-हिसाब ऐप है। बैंक और UPI के SMS आपके फ़ोन पर ही एंट्री बनते हैं, हिंदी या हिंग्लिश में बोलकर खर्च लिख सकते हैं, और यह बताता है कि सैलरी तक रोज़ कितना खर्च करना सुरक्षित है। हिसाब आपके फ़ोन पर रहता है और ऑफ़लाइन भी चलता है। मुफ़्त वेटलिस्ट में जुड़ें और बताएँ, आपको कौन-सी सुविधाएँ चाहिए।",
      hero_cta: "मुफ़्त वेटलिस्ट में जुड़ें",
      hero_note: "ऐप अभी स्टोर पर नहीं है। यह पेज केवल वेटलिस्ट के लिए है।",
      pill_offline: "ऑफ़लाइन · इसी फ़ोन पर",
      mock_safe: "आज सुरक्षित खर्च",
      mock_safe_sub: "बिल, EMI और इमरजेंसी फ़ंड के बाद",
      mock_sms: "बैंक SMS से · 2 मिनट पहले",
      mock_shop: "शर्मा किराना",
      mock_sms_sub: "UPI · किराना · इसी फ़ोन पर रहता है",
      mock_confirm: "कन्फ़र्म",
      feat_title: "जो सुविधाएँ हम जाँच रहे हैं",
      feat_sub: "फ़ॉर्म में जो चाहिए, उन्हें चुनें। इससे हम तय करेंगे कि पहले क्या बनाना है।",
      feat_sms_t: "बैंक SMS से खर्च अपने आप जुड़ें",
      feat_sms_b: "बैंक या UPI का SMS आते ही मुल्यक खर्च जोड़ देता है। कुछ अपलोड नहीं होता और बैंक लॉगिन नहीं चाहिए।",
      feat_priv_t: "निजी, ऑफ़लाइन, साइन-अप नहीं",
      feat_priv_b: "आपका हिसाब फ़ोन पर PIN लॉक के पीछे रहता है और बिना इंटरनेट चलता है। शुरू करने के लिए अकाउंट नहीं चाहिए।",
      feat_voice_t: "बोलकर खर्च लिखें",
      feat_voice_b: "बस बोलें “चाय 20” या “राशन 520 UPI से”, अंग्रेज़ी, हिंदी या हिंग्लिश में। देखें और सेव करें।",
      feat_safe_t: "आज कितना खर्च करना सुरक्षित है",
      feat_safe_b: "बिल चुकाने के बाद, अगली सैलरी तक रोज़ कितना खर्च कर सकते हैं, मुल्यक यह बताता है।",
      feat_efund_t: "PIN से लॉक होने वाला इमरजेंसी फ़ंड",
      strip_title: "बनाया गया ताकि आपका हिसाब आपका रहे",
      strip_body: "हम UPI PIN या OTP कभी नहीं माँगते। एन्क्रिप्टेड बैकअप, जब आप चालू करें, भारत में रखने की योजना है।",
      pill_1: "बैंक लॉगिन नहीं",
      pill_2: "साइन-अप की ज़रूरत नहीं",
      pill_3: "ऑफ़लाइन चलता है",
      pill_4: "हिंदी और हिंग्लिश",
      form_title: "वेटलिस्ट में जुड़ें",
      form_sub: "थोड़ा बताएँ, ताकि हम सही चीज़ पहले बनाएँ। * वाले फ़ील्ड ज़रूरी हैं।",
      label_name: "आपका नाम *",
      label_wa: "WhatsApp नंबर *",
      hint_wa: "भारतीय मोबाइल नंबर। नीचे बॉक्स चुनने पर ही हम संदेश भेजेंगे।",
      label_feat: "इनमें से आप क्या इस्तेमाल करेंगे? (जितने चाहें चुनें)",
      form_sms_t: "बैंक SMS से खर्च अपने आप जुड़ें",
      form_sms_d: "बैंक या UPI का SMS आते ही खर्च अपने आप जुड़ जाता है। बैंक लॉगिन की ज़रूरत नहीं।",
      form_privacy_t: "निजी और ऑफ़लाइन, साइन-अप नहीं",
      form_privacy_d: "आपका हिसाब फ़ोन पर PIN लॉक के पीछे रहता है और बिना इंटरनेट भी चलता है।",
      form_voice_t: "बोलकर खर्च लिखें",
      form_voice_d: "बोलें “चाय 20” या “राशन 520 UPI से”, अंग्रेज़ी, हिंदी या हिंग्लिश में।",
      form_safe_t: "आज कितना खर्च करना सुरक्षित है",
      form_safe_d: "बिल और EMI के बाद, सैलरी तक रोज़ कितना खर्च कर सकते हैं, यह देखें।",
      form_efund_t: "लॉक होने वाला इमरजेंसी फ़ंड",
      form_efund_d: "इमरजेंसी के लिए पैसे अलग रखें, PIN से लॉक, और उसमें से खर्च होने पर अलर्ट।",

      label_wtp: "आप महीने में कितना देने को तैयार होंगे? *",
      hint_wtp: "यह एक रिसर्च सवाल है, कीमत नहीं। प्लान्ड Plus ₹249 प्रति वर्ष है (लगभग ₹21 प्रति महीना, GST सहित)। हम सीखने के लिए पूछ रहे हैं, आज कीमत तय करने के लिए नहीं।",
      wtp_free: "मुफ़्त",
      optin_wa: "मुझे WhatsApp पर एक छोटा सर्वे भेजें, और बाद में मुल्यक तैयार होने पर एक संदेश। STOP लिखकर कभी भी बंद कर सकते हैं। यह बॉक्स बिना चुने भी वेटलिस्ट में जुड़ सकते हैं।",
      form_legal: "हम आपका नाम और WhatsApp नंबर केवल इस वेटलिस्ट के लिए, और अनुमति देने पर WhatsApp संदेश के लिए इस्तेमाल करेंगे। डेटा हटाने के लिए support@mulyak.com पर लिखें। <a href=\"privacy.html\">गोपनीयता सूचना</a> पढ़ें।",
      form_cta: "वेटलिस्ट में जुड़ें",
      thanks_t: "आप सूची में हैं",
      thanks_b: "धन्यवाद। अगर आपने WhatsApp की अनुमति दी है, तो मुल्यक की ओर से एक छोटा सर्वे आएगा। कभी भी support@mulyak.com पर लिख सकते हैं।",
      faq_title: "सवाल",
      faq_q1: "क्या मुल्यक आज डाउनलोड हो सकता है?",
      faq_a1: "अभी नहीं। यह वेटलिस्ट इसलिए है कि ऐप स्टोर पर आने से पहले हम जान सकें कौन-सी सुविधाएँ मायने रखती हैं।",
      faq_q2: "क्या आप मुझे WhatsApp पर संदेश भेजेंगे?",
      faq_a2: "केवल तभी, जब आप WhatsApp का बॉक्स चुनें। एक छोटा सर्वे जाएगा, और बाद में ऐप तैयार होने पर एक नोट। STOP लिखकर बंद करें। बॉक्स बिना चुने भी वेटलिस्ट में जुड़ सकते हैं।",
      faq_q3: "क्या मुल्यक की टीम मेरा हिसाब देख सकती है?",
      faq_a3: "नहीं। एंट्री आपके फ़ोन पर रहने और एंड-टू-एंड एन्क्रिप्टेड सिंक होने के लिए बनाई गई हैं। हम UPI PIN या OTP नहीं माँगते, और शुरू करने के लिए बैंक लॉगिन भी नहीं।",
      faq_q4: "क्या आप मेरे SMS अपलोड करते हैं?",
      faq_a4: "नहीं। बैंक और UPI SMS आपके फ़ोन पर, Android पर आपकी अनुमति से पढ़े जाते हैं। केवल राशि, पेई और तारीख फ़ोन पर रहती है। iPhone पर Shortcuts से काम होता है।",
      foot_line: "© 2026 मुल्यक (कंपनी का नाम तय होना बाकी) · डेटा भारत में रखने की योजना · इस पेज की सभी संख्याएँ और स्क्रीन उदाहरण हैं।",
      /* U7: Hindi for the English disclaimer in the footer. The legal-entity placeholder above is unchanged. */
      foot_disclaimer: "मुल्यक बैंक नहीं है और वित्तीय सलाह नहीं देता।",
      foot_grievance: "शिकायत अधिकारी: निरव धोलिया · support@mulyak.com",
      link_privacy: "गोपनीयता सूचना",
      consent_t: "हम अपने विज्ञापन मापने के लिए Meta Pixel का इस्तेमाल केवल आपकी सहमति पर करते हैं। यह वैकल्पिक है, और वेटलिस्ट से अलग है। आप मना करके भी साइन अप कर सकते हैं।",
      consent_yes: "सहमत हूँ",
      consent_no: "मना करें",
      err_name: "कृपया अपना नाम लिखें।",
      err_wa: "कृपया एक मान्य 10 अंकों का भारतीय मोबाइल नंबर लिखें।",
      err_wtp: "कृपया एक विकल्प चुनें। यह केवल एक रिसर्च सवाल है।",
      err_net: "सबमिट नहीं हो सका। कृपया फिर कोशिश करें, या support@mulyak.com पर लिखें।"
    }
  };

  /* English fallbacks are the current DOM text, plus error strings */
  I18N.en.err_name = "Please enter your name.";
  I18N.en.err_wa = "Please enter a valid 10-digit Indian mobile number.";
  I18N.en.err_wtp = "Please choose one option. This is only a research question.";
  I18N.en.err_net = "We couldn’t submit that. Please try again, or write to support@mulyak.com.";

  var lang = "en";
  var pixelReady = false;
  var eventId = null;
  /* Original English HTML for each data-i18n node. English strings live in the page, not in I18N.en, so the toggle can return to them after Hindi — including the new disclaimer. */
  var englishSource = {};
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

  function rememberEnglish() {
    $all("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!Object.prototype.hasOwnProperty.call(englishSource, key)) {
        englishSource[key] = el.innerHTML;
      }
    });
  }

  function applyLang(next) {
    lang = next === "hi" ? "hi" : "en";
    document.documentElement.lang = lang;
    /* Batch 1 approved English title. The Hindi title is unchanged. */
    document.title = lang === "hi" ? "मुल्यक — वेटलिस्ट में जुड़ें" : "Mulyak — expense app for India with no bank login";
    $all("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var val = I18N[lang][key];
      if (val == null && lang === "en") val = englishSource[key];
      if (val == null) return;
      if (val.indexOf("<a ") !== -1) el.innerHTML = val;
      else el.textContent = val;
    });
    $all(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    try { localStorage.setItem("mulyak_lang", lang); } catch (e) {}
    /* Hindi consent copy is taller, so remeasure whenever the language changes. */
    syncBannerOffset();
  }

  /* U2: write the visible banner's rendered height to --banner-height. Called on load, resize, and language switch. Hidden state leaves the variable at 0 and body.has-banner is removed by the consent handlers. */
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

  function fireLead(id, phone) {
    if (adsConsent() !== "granted" || !window.fbq) return;
    var ev = { eventID: id };
    if (phone) ev = { eventID: id };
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

  function prefill() {
    var p = params();
    var stored = null;
    try { stored = localStorage.getItem("mulyak_lang"); } catch (e) {}
    var next = p.lang === "hi" || p.lang === "en" ? p.lang : (stored || "en");
    applyLang(next);
    var angle = p.angle;
    if (angle === "sms" || angle === "privacy" || angle === "voice" || angle === "safe" || angle === "efund") {
      var c = $("input[name=features][value='" + angle + "']");
      if (c) c.checked = true;
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    clearError();
    var t = I18N[lang] || I18N.en;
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
      fireLead(eventId, data.whatsapp);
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
    /* Capture English before prefill() may switch to Hindi from ?lang= or localStorage. */
    rememberEnglish();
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
    $all(".lang button").forEach(function (b) {
      b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang")); });
    });
    var acc = $("#consent-accept");
    var rej = $("#consent-reject");
    if (acc) acc.addEventListener("click", function () { setAdsConsent("granted"); });
    if (rej) rej.addEventListener("click", function () { setAdsConsent("denied"); });
    var form = $("#waitlist");
    if (form) form.addEventListener("submit", onSubmit);
  });
})();
