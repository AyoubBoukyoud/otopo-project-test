// Applies the saved language and theme before the first paint, so the page never
// flashes the wrong colours or direction. A file, not inline, to keep the strict CSP.
;(function () {
  var root = document.documentElement
  var lang = 'en'
  var dark = false
  try {
    lang = localStorage.getItem('otopo-lang') === 'ar' ? 'ar' : 'en'
    var theme = localStorage.getItem('otopo-theme')
    dark =
      theme === 'dark' ||
      (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
  } catch {
    // Storage can be blocked; fall back to English and the light theme.
  }
  root.lang = lang
  root.dir = lang === 'ar' ? 'rtl' : 'ltr'
  if (dark) root.classList.add('dark')
  var meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#0f1816' : '#f5f3ed')
})()
