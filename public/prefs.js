// Applies the URL's language and saved theme before the first paint. A file,
// not inline, to keep the strict Content Security Policy.
;(function () {
  var root = document.documentElement
  var path = location.pathname
  var arabicPath = path === '/ar' || path.indexOf('/ar/') === 0
  var homePath = path === '/' || path === '/index.html'
  var adminPath = path === '/admin' || path === '/admin.html'
  var lang = 'en'
  var dark = false
  try {
    var savedLang = localStorage.getItem('otopo-lang')
    var browserArabic = /^ar\b/i.test(navigator.language)
    if (
      homePath &&
      savedLang !== 'en' &&
      (savedLang === 'ar' || (!savedLang && browserArabic))
    ) {
      location.replace('/ar/' + location.search + location.hash)
      return
    }
    lang = arabicPath || (adminPath && savedLang === 'ar') ? 'ar' : 'en'
    if (arabicPath) localStorage.setItem('otopo-lang', 'ar')
    var theme = localStorage.getItem('otopo-theme')
    dark =
      theme === 'dark' ||
      (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
  } catch {
    lang = arabicPath ? 'ar' : 'en'
  }
  root.lang = lang
  root.dir = lang === 'ar' ? 'rtl' : 'ltr'
  if (dark) root.classList.add('dark')
  var meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#10111c' : '#f7f7fb')
})()
