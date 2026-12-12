/* Old ads linked to /?lang=hi. The Hindi page is now a real URL.
   This file is external so the Content-Security-Policy can stay without 'unsafe-inline'.
   It runs from the head, before the body is shown, and keeps every other query param and the hash. */
(function () {
  "use strict";
  var path = location.pathname;
  if (path !== "/" && path !== "/index.html") return;
  var q = new URLSearchParams(location.search);
  if ((q.get("lang") || "").toLowerCase() !== "hi") return;
  q.delete("lang");
  var qs = q.toString();
  location.replace("/hi/" + (qs ? "?" + qs : "") + location.hash);
})();
