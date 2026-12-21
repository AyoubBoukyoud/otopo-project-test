import { describe, expect, it } from 'vitest'
import { pageContent, render } from './entry-server'

describe('server rendering', () => {
  it('renders the English page without a browser DOM', () => {
    const html = render('en')
    expect(html).toContain('Websites that turn visitors into clients.')
    expect(html).toContain('Skip to content')
    expect(html).toContain('Privacy policy')
  })

  it('renders Arabic content independently of the English render', () => {
    const html = render('ar')
    expect(html).toContain('مواقع تحوّل الزوار إلى عملاء.')
    expect(html).toContain('انتقل إلى المحتوى')
    expect(html).toContain('href="/"')
    expect(pageContent.ar.metadata.description).not.toBe(
      pageContent.en.metadata.description,
    )
  })
})
