/* Web account deletion. Talks only to the W wire contract.
   Tokens stay in memory. The deletion receipt stays in sessionStorage until status is done.
   Phone numbers, codes, tokens, nonces and receipts are never written to the console. */
(function () {
  "use strict";

  var RECEIPT_KEY = "mulyak_web_deletion";
  var POLL_MS = 3000;
  var POLL_MAX_MS = 30000;
  var POLL_LIMIT_MS = 300000;
  var FETCH_MS = 15000;
  var RESEND_S = 30;

  var root = document.getElementById("da-root");
  if (!root) return;

  var api = (root.getAttribute("data-api") || "").replace(/\/$/, "");
  var googleClientId = (root.getAttribute("data-google-client-id") || "").trim();
  var copy = {
    codeSent: root.getAttribute("data-code-sent") || "",
    resendIn: root.getAttribute("data-resend-in") || "",
    resend: root.getAttribute("data-resend") || "",
    requestId: root.getAttribute("data-request-id") || "",
    rateLimited: root.getAttribute("data-rate-limited") || "",
    phoneInvalid: root.getAttribute("data-error-phone-invalid") || "",
    codeInvalid: root.getAttribute("data-error-code-invalid") || "",
    googleFailed: root.getAttribute("data-error-google-failed") || "",
    flowExpired: root.getAttribute("data-error-flow-expired") || "",
    noAccount: root.getAttribute("data-error-no-account") || "",
    deletionPending: root.getAttribute("data-error-deletion-pending") || "",
    smsUnavailable: root.getAttribute("data-error-sms-unavailable") || "",
    smsCap: root.getAttribute("data-error-sms-cap") || "",
    pageUnavailable: root.getAttribute("data-error-page-unavailable") || "",
    network: root.getAttribute("data-error-network") || "",
    generic: root.getAttribute("data-error-generic") || "",
    confirmNeeded: root.getAttribute("data-confirm-needed") || ""
  };

  var state = {
    methods: [],
    flowId: "",
    otpId: "",
    nonce: "",
    phone: "",
    googleReady: false,
    pollTimer: 0,
    resendTimer: 0,
    resendLeft: 0
  };

  function $(id) { return document.getElementById(id); }

  /** Show or hide a node without using inline styles. */
  function setHidden(el, hidden) {
    if (!el) return;
    el.hidden = !!hidden;
  }

  /** Put error text in a live region and mark the related field invalid. */
  function showError(el, text, field) {
    if (!el) return;
    el.textContent = text || "";
    el.classList.toggle("show", !!text);
    if (field) {
      if (text) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }
  }

  function clearErrors() {
    showError($("da-form-error"), "");
    showError($("da-phone-error"), "", $("da-phone-input"));
    showError($("da-code-error"), "", $("da-code-input"));
    showError($("da-google-error"), "");
    showError($("da-confirm-error"), "", $("da-confirm-box"));
    showError($("da-result-error"), "");
  }

  /** Mask a 10-digit Indian number for the code-sent line. */
  function maskPhone(digits) {
    return "+91 ••••••" + digits.slice(-4);
  }

  /** Format retry_after seconds for approved {time} placeholders. */
  function formatTime(seconds) {
    var n = Math.max(0, parseInt(seconds, 10) || 0);
    return n + "s";
  }

  function fill(template, map) {
    return String(template || "").replace(/\{(\w+)\}/g, function (_, key) {
      return map[key] != null ? String(map[key]) : "";
    });
  }

  function confirmed() {
    var box = $("da-confirm-box");
    return !!(box && box.checked);
  }

  function requireConfirm() {
    if (confirmed()) {
      showError($("da-confirm-error"), "", $("da-confirm-box"));
      return true;
    }
    showError($("da-confirm-error"), copy.confirmNeeded, $("da-confirm-box"));
    $("da-confirm-box").focus();
    return false;
  }

  /** Read a stored receipt. sessionStorage only; never localStorage. */
  function readReceipt() {
    try {
      var raw = sessionStorage.getItem(RECEIPT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeReceipt(data) {
    try { sessionStorage.setItem(RECEIPT_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function clearReceipt() {
    try { sessionStorage.removeItem(RECEIPT_KEY); } catch (e) {}
  }

  function showUnavailable() {
    setHidden($("da-flow"), true);
    setHidden($("da-result"), true);
    setHidden($("da-unavailable"), false);
    $("da-unavailable-text").textContent = copy.pageUnavailable;
  }

  function showFlow() {
    setHidden($("da-unavailable"), true);
    setHidden($("da-result"), true);
    setHidden($("da-flow"), false);
  }

  /**
   * Call the account API. credentials stay omitted: the W routes are cookieless.
   * A timeout or network failure becomes a typed error the page can show.
   */
  function apiFetch(path, options) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, FETCH_MS);
    var opts = options || {};
    opts.credentials = "omit";
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(api + path, opts).then(function (res) {
      return res.text().then(function (text) {
        var body = null;
        if (text) {
          try { body = JSON.parse(text); } catch (e) { body = null; }
        }
        return { ok: res.ok, status: res.status, body: body };
      });
    }).catch(function () {
      var err = new Error("network");
      err.network = true;
      throw err;
    }).then(function (result) {
      clearTimeout(timer);
      return result;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function errorCode(result) {
    return result && result.body && result.body.code ? result.body.code : "";
  }

  function retryAfter(result) {
    var n = result && result.body && result.body.retry_after;
    return n != null ? n : RESEND_S;
  }

  /** Map a W error code to the approved plain-language string. */
  function messageFor(result, kind) {
    var code = errorCode(result);
    if (result.status === 410 || code === "flow_expired") return copy.flowExpired;
    if (code === "feature_off") return copy.pageUnavailable;
    if (code === "otp_rate_limited" || result.status === 429) {
      return fill(copy.rateLimited, { time: formatTime(retryAfter(result)) });
    }
    if (code === "otp_send_failed") return copy.smsUnavailable;
    if (code === "sms_spend_cap_reached") return copy.smsCap;
    if (code === "deletion_pending") return copy.deletionPending;
    if (code === "not_found") return copy.noAccount;
    if (code === "otp_invalid") return copy.codeInvalid;
    if (code === "invalid_token") return copy.googleFailed;
    if (code === "invalid_request" && kind === "phone") return copy.phoneInvalid;
    return copy.generic;
  }

  function usableMethods(methods) {
    var out = [];
    var list = Array.isArray(methods) ? methods : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] === "sms") out.push("sms");
      if (list[i] === "google" && googleClientId) out.push("google");
    }
    return out;
  }

  function applyMethods(methods) {
    state.methods = methods;
    var sms = methods.indexOf("sms") !== -1;
    var google = methods.indexOf("google") !== -1;
    setHidden($("da-phone"), !sms);
    setHidden($("da-google"), !google);
    setHidden($("da-or"), !(sms && google));
    if (google) prepareGoogleButton();
  }

  /** Load GIS only on this page, and only when Google deletion is offered. */
  function loadGis() {
    if (window.google && window.google.accounts && window.google.accounts.id) {
      return Promise.resolve();
    }
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener("load", function () { resolve(); });
        existing.addEventListener("error", function () { reject(new Error("gis")); });
        return;
      }
      var s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("gis")); };
      document.head.appendChild(s);
    });
  }

  function prepareGoogleButton() {
    var host = $("da-google-button");
    host.innerHTML = "";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.id = "da-google-start";
    btn.textContent = root.getAttribute("data-google-label") || "";
    btn.addEventListener("click", onGoogleStart);
    host.appendChild(btn);
  }

  function onGoogleStart() {
    clearErrors();
    if (!requireConfirm()) return;
    var btn = $("da-google-start");
    if (btn) btn.disabled = true;
    apiFetch("/v1/web/deletion/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ method: "google" })
    }).then(function (result) {
      if (btn) btn.disabled = false;
      if (result.status === 404 && errorCode(result) === "feature_off") {
        showUnavailable();
        return;
      }
      if (result.status !== 200 || !result.body || !result.body.flow_id || !result.body.nonce) {
        showError($("da-google-error"), messageFor(result, "google"));
        return;
      }
      state.flowId = result.body.flow_id;
      state.nonce = result.body.nonce;
      return renderGisButton();
    }).catch(function () {
      if (btn) btn.disabled = false;
      showError($("da-google-error"), copy.network);
    });
  }

  /** GIS button uses the server nonce so the ID token is bound to this flow. */
  function renderGisButton() {
    return loadGis().then(function () {
      if (!window.google || !google.accounts || !google.accounts.id) {
        showError($("da-google-error"), copy.googleFailed);
        return;
      }
      google.accounts.id.initialize({
        client_id: googleClientId,
        nonce: state.nonce,
        callback: onGoogleCredential,
        auto_select: false,
        cancel_on_tap_outside: true
      });
      var host = $("da-google-button");
      host.innerHTML = "";
      google.accounts.id.renderButton(host, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        locale: (document.documentElement.lang || "en").indexOf("hi") === 0 ? "hi" : "en"
      });
      state.googleReady = true;
    }).catch(function () {
      showError($("da-google-error"), copy.googleFailed);
    });
  }

  function onGoogleCredential(response) {
    if (!requireConfirm()) return;
    var token = response && response.credential;
    if (!token || !state.flowId) {
      showError($("da-google-error"), copy.googleFailed);
      return;
    }
    apiFetch("/v1/web/deletion/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ flow_id: state.flowId, google_id_token: token })
    }).then(handleConfirmResult).catch(function () {
      showError($("da-google-error"), copy.network);
    });
  }

  function startResendClock(seconds) {
    state.resendLeft = Math.max(0, parseInt(seconds, 10) || RESEND_S);
    var btn = $("da-resend");
    function tick() {
      if (state.resendLeft <= 0) {
        btn.disabled = false;
        btn.textContent = copy.resend;
        return;
      }
      btn.disabled = true;
      btn.textContent = fill(copy.resendIn, { time: formatTime(state.resendLeft) });
      state.resendLeft -= 1;
      state.resendTimer = setTimeout(tick, 1000);
    }
    clearTimeout(state.resendTimer);
    tick();
  }

  function showCodeStep() {
    setHidden($("da-phone"), true);
    setHidden($("da-or"), true);
    setHidden($("da-google"), true);
    setHidden($("da-code"), false);
    $("da-code-sent").textContent = fill(copy.codeSent, { phone: maskPhone(state.phone) });
    $("da-code-input").value = "";
    $("da-code-input").focus();
    startResendClock(RESEND_S);
  }

  function resetPhoneStep() {
    state.flowId = "";
    state.otpId = "";
    state.nonce = "";
    setHidden($("da-code"), true);
    applyMethods(state.methods);
    $("da-phone-input").focus();
  }

  function onSendCode(ev) {
    ev.preventDefault();
    clearErrors();
    var digits = ($("da-phone-input").value || "").replace(/\D/g, "");
    if (!/^[0-9]{10}$/.test(digits)) {
      showError($("da-phone-error"), copy.phoneInvalid, $("da-phone-input"));
      $("da-phone-input").focus();
      return;
    }
    var btn = $("da-send-code");
    btn.disabled = true;
    apiFetch("/v1/web/deletion/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ method: "sms", phone_e164: "+91" + digits })
    }).then(function (result) {
      btn.disabled = false;
      if (result.status === 404 && errorCode(result) === "feature_off") {
        showUnavailable();
        return;
      }
      if (result.status !== 202 || !result.body || !result.body.flow_id || !result.body.otp_id) {
        var msg = messageFor(result, "phone");
        if (errorCode(result) === "invalid_request") {
          showError($("da-phone-error"), copy.phoneInvalid, $("da-phone-input"));
        } else {
          showError($("da-form-error"), msg);
        }
        if (result.status === 429) startResendClock(retryAfter(result));
        return;
      }
      state.phone = digits;
      state.flowId = result.body.flow_id;
      state.otpId = result.body.otp_id;
      showCodeStep();
    }).catch(function () {
      btn.disabled = false;
      showError($("da-form-error"), copy.network);
    });
  }

  function onConfirmCode(ev) {
    ev.preventDefault();
    clearErrors();
    if (!requireConfirm()) return;
    var code = ($("da-code-input").value || "").replace(/\D/g, "");
    if (!/^[0-9]{6}$/.test(code)) {
      showError($("da-code-error"), copy.codeInvalid, $("da-code-input"));
      $("da-code-input").focus();
      return;
    }
    var btn = $("da-delete");
    btn.disabled = true;
    apiFetch("/v1/web/deletion/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ flow_id: state.flowId, otp_id: state.otpId, code: code })
    }).then(function (result) {
      btn.disabled = false;
      handleConfirmResult(result);
    }).catch(function () {
      btn.disabled = false;
      showError($("da-code-error"), copy.network, $("da-code-input"));
    });
  }

  function handleConfirmResult(result) {
    if (result.status === 404 && errorCode(result) === "feature_off") {
      showUnavailable();
      return;
    }
    if ((result.status === 200 || result.status === 202) && result.body && result.body.deletion_receipt) {
      showResult(result.body);
      return;
    }
    var msg = messageFor(result, "confirm");
    if (result.status === 410 || errorCode(result) === "flow_expired") {
      showError($("da-form-error"), copy.flowExpired);
      resetPhoneStep();
      return;
    }
    if (errorCode(result) === "otp_invalid") {
      showError($("da-code-error"), copy.codeInvalid, $("da-code-input"));
      return;
    }
    if (errorCode(result) === "invalid_token") {
      showError($("da-google-error"), copy.googleFailed);
      return;
    }
    showError($("da-form-error"), msg);
  }

  function showResult(body) {
    setHidden($("da-flow"), true);
    setHidden($("da-unavailable"), true);
    setHidden($("da-result"), false);
    var status = body.status;
    var done = status === "done";
    $("da-result-title").textContent = done
      ? ($("da-result").getAttribute("data-done-title") || "")
      : ($("da-result").getAttribute("data-queued-title") || "");
    $("da-result-body").textContent = done
      ? ($("da-result").getAttribute("data-done-body") || "")
      : ($("da-result").getAttribute("data-queued-body") || "");
    $("da-result-id").textContent = fill(copy.requestId, { id: body.request_id || "" });
    setHidden($("da-result-checking"), done);
    setHidden($("da-done"), !done);
    if (done) {
      clearReceipt();
      stopPoll();
    } else {
      writeReceipt({
        receipt: body.deletion_receipt,
        request_id: body.request_id,
        status: status
      });
      startPoll(body.deletion_receipt);
    }
  }

  function stopPoll() {
    if (state.pollTimer) {
      clearTimeout(state.pollTimer);
      state.pollTimer = 0;
    }
  }

  /** Stop polling without done: hide Checking… and leave the queued title and body. */
  function stopPollWithoutDone() {
    stopPoll();
    setHidden($("da-result-checking"), true);
  }

  /**
   * Poll deletion-status with the receipt until done, a hard stop, or about 5 minutes.
   * Delay starts at 3 s and doubles up to 30 s. 404 and 410 drop the receipt at once.
   * 429 waits retry_after seconds before the next try.
   */
  function startPoll(receipt) {
    stopPoll();
    var started = Date.now();
    var delay = POLL_MS;

    function schedule(waitMs) {
      var elapsed = Date.now() - started;
      var remaining = POLL_LIMIT_MS - elapsed;
      if (remaining <= 0) {
        stopPollWithoutDone();
        return;
      }
      if (waitMs >= remaining) {
        state.pollTimer = setTimeout(stopPollWithoutDone, remaining);
        return;
      }
      state.pollTimer = setTimeout(tick, waitMs);
    }

    function nextBackoff() {
      var wait = delay;
      delay = Math.min(delay * 2, POLL_MAX_MS);
      schedule(wait);
    }

    function tick() {
      if (Date.now() - started >= POLL_LIMIT_MS) {
        stopPollWithoutDone();
        return;
      }
      apiFetch("/v1/account/deletion-status", {
        method: "GET",
        headers: { "x-deletion-receipt": receipt }
      }).then(function (result) {
        if (result.status === 404 || result.status === 410) {
          clearReceipt();
          stopPollWithoutDone();
          return;
        }
        if (result.status === 200 && result.body && result.body.status === "done") {
          showResult({
            status: "done",
            request_id: result.body.request_id,
            deletion_receipt: receipt
          });
          return;
        }
        if (result.status === 200 && result.body) {
          setHidden($("da-result-checking"), false);
        }
        if (result.status === 429) {
          var retryMs = Math.max(0, Number(retryAfter(result)) || 0) * 1000;
          schedule(retryMs || delay);
          return;
        }
        nextBackoff();
      }).catch(function () {
        showError($("da-result-error"), copy.network);
        nextBackoff();
      });
    }

    nextBackoff();
  }

  function resumeReceipt() {
    var saved = readReceipt();
    if (!saved || !saved.receipt) return false;
    showResult({
      status: saved.status || "queued",
      request_id: saved.request_id,
      deletion_receipt: saved.receipt
    });
    return true;
  }

  function bind() {
    $("da-phone-form").addEventListener("submit", onSendCode);
    $("da-code-form").addEventListener("submit", onConfirmCode);
    $("da-resend").addEventListener("click", function () {
      $("da-phone-input").value = state.phone;
      onSendCode({ preventDefault: function () {} });
    });
    $("da-change-number").addEventListener("click", function () {
      clearErrors();
      resetPhoneStep();
    });
    $("da-cancel").addEventListener("click", function () {
      clearErrors();
      $("da-confirm-box").checked = false;
      resetPhoneStep();
    });
    $("da-done").addEventListener("click", function () {
      clearReceipt();
      window.location.href = document.documentElement.lang.indexOf("hi") === 0 ? "/hi/" : "/";
    });
    $("da-confirm-box").addEventListener("change", function () {
      if (confirmed()) showError($("da-confirm-error"), "", $("da-confirm-box"));
    });
  }

  function boot() {
    bind();
    if (!api) {
      showUnavailable();
      return;
    }
    if (resumeReceipt()) return;
    apiFetch("/v1/config", { method: "GET" }).then(function (result) {
      var web = result.body && result.body.web_deletion;
      if (result.status !== 200 || !web || !web.enabled) {
        showUnavailable();
        return;
      }
      var methods = usableMethods(web.methods);
      if (!methods.length) {
        showUnavailable();
        return;
      }
      applyMethods(methods);
      showFlow();
    }).catch(function () {
      showUnavailable();
    });
  }

  boot();
})();
