/* Website banner and pop-up client (B3).
   Reads GET {api}/v1/messages/website-feed and may POST anonymous counters.
   The API origin comes from <meta name="mulyak-messages-api">. No inline config.
   Feed text is written with textContent only. Buttons are allow-listed https URLs. */
(function (root) {
  "use strict";

  var FEED_PATH = "/v1/messages/website-feed";
  var EVENTS_PATH = "/v1/messages/events";
  var CONSENT_KEY = "mulyak_ads_consent";
  var STORE_PREFIX = "mulyak_messages_";
  var KNOWN_LANGS = ["en", "hi", "hi_Latn", "gu", "mr"];
  var KNOWN_TYPES = {
    announcement: 1,
    feature_announcement: 2,
    marketing_promo: 3
  };
  var PLAY_STORE = "https://play.google.com/store/apps/details?id=com.mulyak.app";
  var MAX_EVENTS = 15;
  var MAX_BYTES = 2048;
  var FALLBACK_QUIET = { start: "21:30", end: "08:30", tz: "Asia/Kolkata" };

  var memoryStore = {};
  var started = false;
  var clockOffset = 0;
  var feedCache = null;
  var popupReturnFocus = null;
  var popupKeyHandler = null;
  var consentWaitBound = false;
  var visibleBanner = null;
  var visiblePopup = null;
  var expiryTimer = null;
  var expiryWatchBound = false;
  var MAX_TIMEOUT = 2147483647;

  function storageGet(key) {
    try {
      return root.localStorage.getItem(key);
    } catch (e) {
      return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
    }
  }

  function storageSet(key, value) {
    try {
      root.localStorage.setItem(key, value);
    } catch (e) {
      memoryStore[key] = String(value);
    }
  }

  function readJson(key, fallback) {
    var raw = storageGet(STORE_PREFIX + key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    storageSet(STORE_PREFIX + key, JSON.stringify(value));
  }

  function apiBase() {
    var meta = document.querySelector('meta[name="mulyak-messages-api"]');
    var value = meta && meta.getAttribute("content") ? meta.getAttribute("content").trim() : "";
    if (!/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/.test(value)) return "";
    return value;
  }

  function pageLang() {
    var lang = (document.documentElement.lang || "en").toLowerCase();
    if (lang === "hi" || lang.indexOf("hi-") === 0) return "hi";
    return lang || "en";
  }

  function copyLang() {
    return pageLang() === "hi" ? "hi" : "en";
  }

  function nowMs() {
    return Date.now() + clockOffset;
  }

  function istParts(ms) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    });
    var parts = fmt.formatToParts(new Date(ms));
    var map = {};
    for (var i = 0; i < parts.length; i++) map[parts[i].type] = parts[i].value;
    return {
      day: map.year + "-" + map.month + "-" + map.day,
      minutes: Number(map.hour) * 60 + Number(map.minute)
    };
  }

  function istDay(ms) {
    return istParts(ms).day;
  }

  function parseHm(value) {
    var m = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.exec(value || "");
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function quietWindow(feed) {
    var q = feed && feed.defaults && feed.defaults.quiet_hours;
    var start = parseHm(q && q.start) ;
    var end = parseHm(q && q.end);
    if (start == null || end == null) {
      start = parseHm(FALLBACK_QUIET.start);
      end = parseHm(FALLBACK_QUIET.end);
    }
    return { start: start, end: end };
  }

  function inQuietHours(feed, ms) {
    var w = quietWindow(feed);
    var mins = istParts(ms).minutes;
    if (w.start === w.end) return false;
    if (w.start < w.end) return mins >= w.start && mins < w.end;
    return mins >= w.start || mins < w.end;
  }

  function dismissedIds() {
    var list = readJson("dismissed", []);
    return Array.isArray(list) ? list : [];
  }

  function isDismissed(id) {
    return dismissedIds().indexOf(id) !== -1;
  }

  function markDismissed(id) {
    var list = dismissedIds();
    if (list.indexOf(id) === -1) list.push(id);
    writeJson("dismissed", list);
  }

  function showState() {
    var state = readJson("shows", {});
    return state && typeof state === "object" ? state : {};
  }

  function messageShows(id) {
    var state = showState();
    var row = state[id];
    if (!row || typeof row !== "object") {
      row = { days: {}, weeks: [], total: 0, last: 0, bannerDays: {}, popupDays: {} };
    }
    row.days = row.days || {};
    row.weeks = Array.isArray(row.weeks) ? row.weeks : [];
    row.bannerDays = row.bannerDays || {};
    row.popupDays = row.popupDays || {};
    return row;
  }

  function saveShows(id, row) {
    var state = showState();
    state[id] = row;
    writeJson("shows", state);
  }

  function popupDayCount(day) {
    var map = readJson("popup_days", {});
    return Number(map[day] || 0);
  }

  function bumpPopupDay(day) {
    var map = readJson("popup_days", {});
    map[day] = Number(map[day] || 0) + 1;
    writeJson("popup_days", map);
  }

  function localized(message) {
    var content = message && message.content ? message.content : {};
    if (copyLang() === "hi") return content.hi || content.en || null;
    return content.en || null;
  }

  function targetingOk(targeting) {
    if (!targeting || typeof targeting !== "object" || Array.isArray(targeting)) return false;
    var keys = Object.keys(targeting);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== "languages") return false;
    }
    var langs = targeting.languages;
    if (langs == null) return true;
    if (!Array.isArray(langs)) return false;
    if (langs.length === 0) return true;
    var allKnown = KNOWN_LANGS.every(function (code) { return langs.indexOf(code) !== -1; });
    if (allKnown) return true;
    var lang = pageLang();
    if (langs.indexOf(lang) !== -1) return true;
    if (lang === "hi" && langs.indexOf("hi") !== -1) return true;
    return false;
  }

  function inWindow(message, ms) {
    var start = Date.parse(message.starts_at);
    if (!isFinite(start) || ms < start) return false;
    if (message.ends_at == null || message.ends_at === "") return true;
    var end = Date.parse(message.ends_at);
    if (!isFinite(end)) return false;
    return ms < end;
  }

  function typeRank(type) {
    return KNOWN_TYPES[type] || 99;
  }

  function compareMessages(a, b) {
    var ra = typeRank(a.type);
    var rb = typeRank(b.type);
    if (ra !== rb) return ra - rb;
    var pa = Number(a.priority);
    var pb = Number(b.priority);
    if (pa !== pb) return pa - pb;
    if (a.starts_at !== b.starts_at) return a.starts_at < b.starts_at ? -1 : 1;
    if (a.id !== b.id) return a.id < b.id ? -1 : 1;
    return 0;
  }

  function allowedUrl(target) {
    if (typeof target !== "string" || !target) return false;
    var url;
    try {
      url = new URL(target);
    } catch (e) {
      return false;
    }
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    if (url.hostname === "www.mulyak.com" || url.hostname === "mulyak.com") return true;
    return target === PLAY_STORE;
  }

  function firstButton(message) {
    var loc = localized(message);
    var buttons = loc && Array.isArray(loc.buttons) ? loc.buttons : [];
    if (!buttons.length) return null;
    var btn = buttons[0];
    if (!btn || typeof btn !== "object") return null;
    if (typeof btn.label !== "string" || !btn.label) return null;
    if (btn.action === "dismiss") return { label: btn.label, action: "dismiss", target: null };
    if (btn.action === "url" && allowedUrl(btn.target)) {
      return { label: btn.label, action: "url", target: btn.target };
    }
    return null;
  }

  function capsAllow(message, surface, feed, ms, day) {
    var row = messageShows(message.id);
    var caps = message.caps || {};
    var alreadyToday = surface === "website_banner" ? !!row.bannerDays[day] : !!row.popupDays[day];
    /* A banner may stay up after its one counted show for the IST day. A pop-up does not reopen. */
    if (alreadyToday) return surface === "website_banner";

    if (surface === "website_popup") {
      var popupCap = 1;
      if (feed.defaults && feed.defaults.website_popup_caps && feed.defaults.website_popup_caps.per_day != null) {
        popupCap = Number(feed.defaults.website_popup_caps.per_day);
      }
      if (!(popupCap > 0)) popupCap = 1;
      if (popupDayCount(day) >= popupCap) return false;
    }

    var perDay = caps.per_day;
    if (perDay != null && Number(row.days[day] || 0) >= Number(perDay)) return false;

    if (caps.per_week != null) {
      var weekAgo = ms - 7 * 24 * 60 * 60 * 1000;
      var weekCount = 0;
      for (var i = 0; i < row.weeks.length; i++) {
        if (row.weeks[i] >= weekAgo) weekCount += 1;
      }
      if (weekCount >= Number(caps.per_week)) return false;
    }

    if (caps.min_gap_hours != null && row.last) {
      var gap = Number(caps.min_gap_hours) * 60 * 60 * 1000;
      if (ms - row.last < gap) return false;
    }

    if (caps.max_shows_total != null && Number(row.total || 0) >= Number(caps.max_shows_total)) return false;
    return true;
  }

  function recordShow(message, surface, day, ms) {
    var row = messageShows(message.id);
    var alreadyToday = surface === "website_banner" ? !!row.bannerDays[day] : !!row.popupDays[day];
    if (surface === "website_banner") row.bannerDays[day] = true;
    else row.popupDays[day] = true;
    if (!alreadyToday) {
      row.days[day] = Number(row.days[day] || 0) + 1;
      row.weeks.push(ms);
      row.total = Number(row.total || 0) + 1;
      row.last = ms;
      if (surface === "website_popup") bumpPopupDay(day);
    }
    saveShows(message.id, row);
    return !alreadyToday;
  }

  function consentAnswered() {
    var v = storageGet(CONSENT_KEY);
    return v === "granted" || v === "denied";
  }

  function consentBannerBlocking() {
    var banner = document.getElementById("consent-banner");
    if (!banner) return false;
    if (banner.hidden) return false;
    if (!document.body.classList.contains("has-banner") && consentAnswered()) return false;
    return !consentAnswered();
  }

  function svgEl(name, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  function bellIcon() {
    var svg = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "aria-hidden": "true" });
    svg.appendChild(svgEl("path", { d: "M6 9a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7", "stroke-linecap": "round", "stroke-linejoin": "round" }));
    svg.appendChild(svgEl("path", { d: "M10 19a2 2 0 0 0 4 0", "stroke-linecap": "round" }));
    return svg;
  }

  function giftIcon() {
    var svg = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "aria-hidden": "true" });
    svg.appendChild(svgEl("rect", { x: "3", y: "10", width: "18", height: "11", rx: "1.5" }));
    svg.appendChild(svgEl("path", { d: "M12 10v11M3 14h18M12 10c0-3 2.5-5 4.5-3.5S16 10 12 10c0-3-2.5-5-4.5-3.5S8 10 12 10z", "stroke-linecap": "round", "stroke-linejoin": "round" }));
    return svg;
  }

  function closeIcon() {
    var svg = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "aria-hidden": "true" });
    svg.appendChild(svgEl("path", { d: "M6 6l12 12M18 6L6 18", "stroke-linecap": "round" }));
    return svg;
  }

  function dismissLabel() {
    return copyLang() === "hi" ? "बंद करें" : "Dismiss";
  }

  function removeExisting() {
    var banner = document.getElementById("mulyak-msg-banner");
    if (banner) banner.remove();
    closePopup(false);
    visibleBanner = null;
    visiblePopup = null;
    if (expiryTimer) {
      clearTimeout(expiryTimer);
      expiryTimer = null;
    }
  }

  function scheduleExpiry() {
    if (expiryTimer) {
      clearTimeout(expiryTimer);
      expiryTimer = null;
    }
    var ends = [];
    if (visibleBanner && visibleBanner.ends_at) {
      var bannerEnd = Date.parse(visibleBanner.ends_at);
      if (isFinite(bannerEnd)) ends.push(bannerEnd);
    }
    if (visiblePopup && visiblePopup.ends_at) {
      var popupEnd = Date.parse(visiblePopup.ends_at);
      if (isFinite(popupEnd)) ends.push(popupEnd);
    }
    if (!ends.length) return;
    var delay = Math.min.apply(null, ends) - nowMs();
    if (delay < 0) delay = 0;
    if (delay > MAX_TIMEOUT) delay = MAX_TIMEOUT;
    expiryTimer = setTimeout(recheckExpiry, delay);
  }

  function bindExpiryWatch() {
    if (expiryWatchBound) return;
    expiryWatchBound = true;
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") recheckExpiry();
    });
  }

  function recheckExpiry() {
    if (!feedCache || !feedUsable(feedCache)) return;
    var ms = nowMs();
    var bannerExpired = visibleBanner && !inWindow(visibleBanner, ms);
    var popupExpired = visiblePopup && !inWindow(visiblePopup, ms);
    if (!bannerExpired && !popupExpired) {
      scheduleExpiry();
      return;
    }
    /* Expiry hides the message. It is not a dismissal, so the id is not stored. */
    if (bannerExpired) {
      var banner = document.getElementById("mulyak-msg-banner");
      if (banner) banner.remove();
      visibleBanner = null;
    }
    if (popupExpired) {
      closePopup(true);
      visiblePopup = null;
    }
    showFromFeed(feedCache);
  }

  function queueEvent(feed, message, surface, eventName) {
    if (!feed || feed.counters_enabled !== true) return;
    if (!message || message.measured !== true) return;
    var day = istDay(nowMs());
    var pending = readJson("events", []);
    if (!Array.isArray(pending)) pending = [];
    if (eventName === "shown" || eventName === "suppressed") {
      var key = message.id + "|" + surface + "|" + eventName + "|" + day;
      var seen = readJson("event_once", {});
      if (seen[key]) return;
      seen[key] = true;
      writeJson("event_once", seen);
    }
    pending.push({
      message_id: message.id,
      surface: surface,
      event: eventName,
      day: day,
      count: 1
    });
    writeJson("events", pending);
  }

  function encodeBody(events) {
    return JSON.stringify({ source: "website", events: events });
  }

  function chunkEvents(events) {
    var chunks = [];
    var current = [];
    for (var i = 0; i < events.length; i++) {
      var trial = current.concat([events[i]]);
      var body = encodeBody(trial);
      var bytes = new TextEncoder().encode(body).length;
      if (trial.length > MAX_EVENTS || bytes > MAX_BYTES) {
        if (current.length) chunks.push(current);
        current = [events[i]];
      } else {
        current = trial;
      }
    }
    if (current.length) chunks.push(current);
    return chunks;
  }

  function sendCounters(api, feed) {
    if (!feed || feed.counters_enabled !== true) return;
    var day = istDay(nowMs());
    var meta = readJson("counter_meta", { sent_day: "", retry_day: "", blocked: false });
    if (meta.blocked) return;
    var retryToday = meta.retry_day === day;
    if (meta.sent_day === day && !retryToday) return;
    var pending = readJson("events", []);
    if (!Array.isArray(pending) || !pending.length) return;

    var measured = pending.filter(function (ev) {
      var msg = (feed.messages || []).filter(function (m) { return m.id === ev.message_id; })[0];
      return !msg || msg.measured === true;
    });
    if (!measured.length) {
      writeJson("events", []);
      return;
    }

    var chunks = chunkEvents(measured);
    var remaining = measured.slice();
    var chain = Promise.resolve();
    chunks.forEach(function (chunk) {
      chain = chain.then(function () {
        var body = encodeBody(chunk);
        return fetch(api + EVENTS_PATH, {
          method: "POST",
          credentials: "omit",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: body
        }).then(function (res) {
          if (res.status === 400 || res.status === 413) {
            remaining = remaining.slice(chunk.length);
            meta.blocked = true;
            writeJson("counter_meta", meta);
            writeJson("events", remaining);
            return;
          }
          if (res.status === 429 || !res.ok) {
            throw new Error("retry");
          }
          remaining = remaining.slice(chunk.length);
          writeJson("events", remaining);
        });
      });
    });
    chain.then(function () {
      meta.sent_day = day;
      meta.retry_day = "";
      writeJson("counter_meta", meta);
    }).catch(function () {
      var next = readJson("counter_meta", meta);
      if (retryToday) {
        writeJson("events", []);
        next.retry_day = "";
        next.sent_day = day;
      } else {
        next.retry_day = nextDay(day);
        next.sent_day = day;
      }
      writeJson("counter_meta", next);
    });
  }

  function nextDay(day) {
    var ms = Date.parse(day + "T00:00:00+05:30") + 24 * 60 * 60 * 1000;
    return istDay(ms);
  }

  function focusable(dialog) {
    return Array.prototype.slice.call(dialog.querySelectorAll("button, [href]")).filter(function (el) {
      return !el.disabled;
    });
  }

  function closePopup(restore) {
    var rootEl = document.getElementById("mulyak-msg-popup-root");
    if (popupKeyHandler) {
      document.removeEventListener("keydown", popupKeyHandler, true);
      popupKeyHandler = null;
    }
    if (rootEl) rootEl.remove();
    document.body.classList.remove("msg-popup-open");
    if (restore !== false && popupReturnFocus && typeof popupReturnFocus.focus === "function") {
      try { popupReturnFocus.focus(); } catch (e) {}
    }
    popupReturnFocus = null;
  }

  function trapFocus(dialog) {
    popupKeyHandler = function (e) {
      if (e.key === "Escape") {
        var closeBtn = dialog.querySelector(".msg-close");
        if (closeBtn) {
          e.preventDefault();
          closeBtn.click();
        }
        return;
      }
      if (e.key !== "Tab") return;
      var nodes = focusable(dialog);
      if (!nodes.length) {
        e.preventDefault();
        dialog.focus();
        return;
      }
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      var active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || active === dialog)) {
        e.preventDefault();
        first.focus();
      } else if (!dialog.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", popupKeyHandler, true);
  }

  function renderBanner(feed, message) {
    var loc = localized(message);
    if (!loc) return;
    var header = document.querySelector("header");
    var banner = document.createElement("aside");
    banner.id = "mulyak-msg-banner";
    banner.className = "msg-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", loc.title || "Announcement");

    var inner = document.createElement("div");
    inner.className = "msg-banner-inner";
    var main = document.createElement("div");
    main.className = "msg-banner-main";
    var icon = document.createElement("span");
    icon.className = "msg-banner-icon";
    icon.appendChild(bellIcon());
    var copy = document.createElement("div");
    copy.className = "msg-banner-copy";
    var title = document.createElement("p");
    title.className = "msg-banner-title";
    title.textContent = loc.title || "";
    var body = document.createElement("p");
    body.className = "msg-banner-body";
    body.textContent = loc.body || "";
    copy.appendChild(title);
    copy.appendChild(body);
    main.appendChild(icon);
    main.appendChild(copy);

    var actions = document.createElement("div");
    actions.className = "msg-banner-actions";
    var btn = firstButton(message);
    if (btn) actions.appendChild(makeCta(feed, message, "website_banner", btn, "msg-banner-cta"));
    inner.appendChild(main);
    inner.appendChild(actions);
    if (message.dismissible !== false) {
      inner.appendChild(makeClose(feed, message, "website_banner"));
    }
    banner.appendChild(inner);
    if (header && header.parentNode) header.parentNode.insertBefore(banner, header.nextSibling);
    else document.body.insertBefore(banner, document.body.firstChild);
  }

  function makeCta(feed, message, surface, btn, className) {
    var el;
    if (btn.action === "url") {
      el = document.createElement("a");
      el.href = btn.target;
      el.rel = "noopener noreferrer";
    } else {
      el = document.createElement("button");
      el.type = "button";
    }
    el.className = className;
    el.textContent = btn.label;
    el.addEventListener("click", function () {
      queueEvent(feed, message, surface, "clicked");
      if (btn.action === "dismiss") dismissMessage(feed, message, surface);
    });
    return el;
  }

  function makeClose(feed, message, surface) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "msg-close";
    btn.setAttribute("aria-label", dismissLabel());
    btn.appendChild(closeIcon());
    btn.addEventListener("click", function () {
      dismissMessage(feed, message, surface);
    });
    return btn;
  }

  function dismissMessage(feed, message, surface) {
    markDismissed(message.id);
    queueEvent(feed, message, surface, "dismissed");
    if (surface === "website_banner") {
      var banner = document.getElementById("mulyak-msg-banner");
      if (banner) banner.remove();
      visibleBanner = null;
    } else {
      closePopup(true);
      visiblePopup = null;
    }
    scheduleExpiry();
    sendCounters(apiBase(), feed);
  }

  function renderPopup(feed, message) {
    var loc = localized(message);
    if (!loc) return;
    popupReturnFocus = document.activeElement;
    var rootEl = document.createElement("div");
    rootEl.id = "mulyak-msg-popup-root";
    rootEl.className = "msg-popup-root";
    var scrim = document.createElement("div");
    scrim.className = "msg-popup-scrim";
    var dialog = document.createElement("div");
    dialog.className = "msg-popup";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "mulyak-msg-popup-title");
    dialog.tabIndex = -1;

    var head = document.createElement("div");
    head.className = "msg-popup-head";
    var icon = document.createElement("span");
    icon.className = "msg-popup-icon";
    icon.appendChild(giftIcon());
    var title = document.createElement("h2");
    title.id = "mulyak-msg-popup-title";
    title.className = "msg-popup-title";
    title.textContent = loc.title || "";
    head.appendChild(icon);
    head.appendChild(title);
    /* Website pop-ups are always closable, even if the feed sets dismissible false. */
    head.appendChild(makeClose(feed, message, "website_popup"));

    var body = document.createElement("p");
    body.className = "msg-popup-body";
    body.textContent = loc.body || "";
    dialog.appendChild(head);
    dialog.appendChild(body);
    var btn = firstButton(message);
    if (btn) dialog.appendChild(makeCta(feed, message, "website_popup", btn, "msg-popup-cta"));

    scrim.addEventListener("click", function () {
      dismissMessage(feed, message, "website_popup");
    });

    rootEl.appendChild(scrim);
    rootEl.appendChild(dialog);
    document.body.appendChild(rootEl);
    document.body.classList.add("msg-popup-open");
    trapFocus(dialog);
    dialog.focus();
  }

  function eligible(feed, surface, ms, day) {
    var list = [];
    var messages = Array.isArray(feed.messages) ? feed.messages : [];
    for (var i = 0; i < messages.length; i++) {
      var message = messages[i];
      if (!message || typeof message !== "object") continue;
      if (!KNOWN_TYPES[message.type]) continue;
      if (!Array.isArray(message.surfaces) || message.surfaces.indexOf(surface) === -1) continue;
      if (!targetingOk(message.targeting || { languages: [] })) continue;
      if (!inWindow(message, ms)) continue;
      if (isDismissed(message.id)) continue;
      if (!localized(message)) continue;
      if (message.quiet_hours === true && inQuietHours(feed, ms)) {
        queueEvent(feed, message, surface, "suppressed");
        continue;
      }
      if (!capsAllow(message, surface, feed, ms, day)) {
        queueEvent(feed, message, surface, "suppressed");
        continue;
      }
      list.push(message);
    }
    list.sort(compareMessages);
    return list[0] || null;
  }

  function showFromFeed(feed) {
    removeExisting();
    if (!feedUsable(feed)) return;
    var ms = nowMs();
    var day = istDay(ms);
    var bannerMsg = eligible(feed, "website_banner", ms, day);
    if (bannerMsg) {
      renderBanner(feed, bannerMsg);
      visibleBanner = bannerMsg;
      if (recordShow(bannerMsg, "website_banner", day, ms)) {
        queueEvent(feed, bannerMsg, "website_banner", "shown");
      }
    }
    maybeShowPopup(feed);
    bindExpiryWatch();
    scheduleExpiry();
    sendCounters(apiBase(), feed);
  }

  function maybeShowPopup(feed) {
    if (!feedUsable(feed)) return;
    if (document.getElementById("mulyak-msg-popup-root")) return;
    if (consentBannerBlocking()) {
      bindConsentWait(feed);
      return;
    }
    var ms = nowMs();
    var day = istDay(ms);
    var popupMsg = eligible(feed, "website_popup", ms, day);
    if (!popupMsg) return;
    renderPopup(feed, popupMsg);
    visiblePopup = popupMsg;
    if (recordShow(popupMsg, "website_popup", day, ms)) {
      queueEvent(feed, popupMsg, "website_popup", "shown");
    }
    bindExpiryWatch();
    scheduleExpiry();
  }

  function bindConsentWait(feed) {
    if (consentWaitBound) return;
    consentWaitBound = true;
    function retry() {
      if (!consentBannerBlocking()) maybeShowPopup(feedCache || feed);
    }
    document.addEventListener("click", function () { setTimeout(retry, 0); });
    root.addEventListener("storage", retry);
    if (root.MutationObserver) {
      var obs = new MutationObserver(retry);
      obs.observe(document.body, { attributes: true, childList: true, subtree: true, attributeFilter: ["hidden", "class"] });
    }
  }

  function feedUsable(feed) {
    if (!feed || typeof feed !== "object") return false;
    if (feed.schema_version !== 1) return false;
    if (feed.enabled !== true) return false;
    if (feed.kill && feed.kill.all === true) return false;
    return true;
  }

  function applyClockFrom200(feed) {
    var t = Date.parse(feed && feed.server_time);
    if (isFinite(t)) {
      clockOffset = t - Date.now();
      storageSet(STORE_PREFIX + "offset", String(clockOffset));
    }
  }

  function applyClockFrom304(res) {
    var dateHeader = res.headers && res.headers.get ? res.headers.get("Date") : null;
    if (dateHeader) {
      var t = Date.parse(dateHeader);
      if (isFinite(t)) {
        clockOffset = t - Date.now();
        storageSet(STORE_PREFIX + "offset", String(clockOffset));
        return;
      }
    }
    var stored = Number(storageGet(STORE_PREFIX + "offset"));
    if (isFinite(stored)) clockOffset = stored;
  }

  function loadCachedFeed() {
    return readJson("feed", null);
  }

  function saveFeed(feed, etag) {
    writeJson("feed", feed);
    if (etag) storageSet(STORE_PREFIX + "etag", etag);
  }

  function fetchFeed(api) {
    var headers = { Accept: "application/json" };
    var etag = storageGet(STORE_PREFIX + "etag");
    if (etag) headers["If-None-Match"] = etag;
    return fetch(api + FEED_PATH, {
      method: "GET",
      credentials: "omit",
      headers: headers
    }).then(function (res) {
      if (res.status === 304) {
        applyClockFrom304(res);
        var cached = loadCachedFeed();
        if (!cached) return null;
        return cached;
      }
      if (res.status !== 200) return null;
      return res.json().then(function (body) {
        applyClockFrom200(body);
        saveFeed(body, res.headers && res.headers.get ? res.headers.get("ETag") : "");
        return body;
      });
    }).catch(function () {
      return null;
    });
  }

  function start() {
    if (started) return;
    started = true;
    var api = apiBase();
    if (!api) return;
    var stored = Number(storageGet(STORE_PREFIX + "offset"));
    if (isFinite(stored)) clockOffset = stored;
    fetchFeed(api).then(function (feed) {
      feedCache = feed;
      if (!feedUsable(feed)) {
        removeExisting();
        return;
      }
      showFromFeed(feed);
    });
  }

  function resetForTests() {
    started = false;
    clockOffset = 0;
    feedCache = null;
    consentWaitBound = false;
    expiryWatchBound = false;
    memoryStore = {};
    removeExisting();
  }

  root.MulyakMessages = {
    start: start,
    resetForTests: resetForTests,
    _chunkEvents: chunkEvents,
    _allowedUrl: allowedUrl,
    _inQuietHours: inQuietHours,
    _recheckExpiry: recheckExpiry
  };

  if (!root.__MULYAK_MESSAGES_NO_AUTO__) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start);
    } else {
      start();
    }
  }
})(window);
