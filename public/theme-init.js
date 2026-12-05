// Apply saved theme + language before first paint to avoid a flash.
(function () {
  try {
    var raw = localStorage.getItem('sw-prefs');
    var prefs = raw ? JSON.parse(raw).state || {} : {};
    var theme = prefs.theme || 'system';
    var dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    if (prefs.language) document.documentElement.lang = prefs.language;
  } catch (e) {}
})();
