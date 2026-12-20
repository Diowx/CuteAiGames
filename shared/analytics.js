// Cute Ai Story — Shared Google Analytics 4 (GA4) Helper
// Safe wrapper: never throws even if ad-blockers block gtag.

(function () {
  window.CUTE_GA_ID = "G-Y1JCP7LPJC";

  window.cuteTrack = function (eventName, params) {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, params || {});
      }
    } catch (_) {}
  };
})();
