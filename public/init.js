// Applies the saved language and theme before rendering to avoid a flash on load.
// The CSP forbids inline scripts, so this is a separate file loaded synchronously in <head>.
// Key names must match STORAGE_KEYS in src/ui/preferences.ts.
(function () {
  var root = document.documentElement;
  try {
    var theme = localStorage.getItem('jwt-debugger:theme');
    if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
    var locale = localStorage.getItem('jwt-debugger:locale');
    if (locale && locale !== 'en') {
      // Hide the body until translations are applied (src/ui/site.ts reveals it)
      root.classList.add('i18n-pending');
      // Make sure the page does not stay hidden if the script fails
      setTimeout(function () {
        root.classList.remove('i18n-pending');
      }, 1500);
    }
  } catch {
    // Keep defaults if storage is unavailable
  }
})();
