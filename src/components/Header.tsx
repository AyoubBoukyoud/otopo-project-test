import { site } from '../content/site'
import { Logo } from './Logo'

function NavLinks({ className }: { className: string }) {
  return (
    <ul className={className}>
      {site.nav.map((item) => (
        <li key={item.href} className="shrink-0">
          <a
            href={item.href}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-muted hover:text-ink"
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Header() {
  return (
    <>
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-md bg-ink px-4 py-3 font-bold text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/95 backdrop-blur-md">
        <div className="site-container flex h-16 items-center justify-between gap-3 md:h-20">
          <Logo />
          <nav aria-label="Main navigation" className="hidden md:block">
            <NavLinks className="flex items-center gap-7" />
          </nav>
          <a
            href="#contact"
            className="button-base bg-ink text-white hover:bg-forest-light"
          >
            {site.hero.primaryCta}
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none">
              <path
                d="M3 8h10m-4-4 4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </header>
      {/* Phones: the same links in a row under the header. It scrolls away with the
          page so the sticky header stays short. Only one nav is visible at a time. */}
      <nav aria-label="Main navigation" className="border-b border-line/70 md:hidden">
        <NavLinks className="site-container flex gap-6 overflow-x-auto" />
      </nav>
    </>
  )
}
