import { ArrowRightIcon } from '@phosphor-icons/react'
import { useSite } from '../content/useSite'
import { useActiveSection } from '../hooks/useActiveSection'
import { LanguageSwitch, ThemeToggle } from '../preferences/controls'
import { Logo } from './Logo'

function NavLinks({
  className,
  activeSection,
}: {
  className: string
  activeSection: string
}) {
  const site = useSite()
  return (
    <ul className={className}>
      {site.nav.map((item) => {
        const isActive = item.href === `#${activeSection}`
        return (
          <li key={item.href} className="shrink-0">
            <a
              href={item.href}
              aria-current={isActive ? 'location' : undefined}
              data-active={isActive || undefined}
              className="nav-link inline-flex min-h-11 items-center text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

export function Header() {
  const site = useSite()
  const activeSection = useActiveSection()
  return (
    <>
      <a
        href="#main-content"
        className="button-solid fixed start-3 top-3 z-[100] -translate-y-24 rounded-full px-4 py-3 font-semibold transition-transform focus:translate-y-0"
      >
        {site.ui.skipLink}
      </a>
      <header className="sticky top-0 z-50 border-b border-line/60 bg-paper/85 backdrop-blur-lg">
        <div className="site-container flex h-16 items-center justify-between gap-3 md:h-[4.5rem]">
          <Logo />
          <nav aria-label={site.ui.navLabel} className="hidden lg:block">
            <NavLinks
              className="flex items-center gap-8"
              activeSection={activeSection}
            />
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitch />
            <ThemeToggle />
            {/* Phones get the same call to action in the hero right below. */}
            <a
              href="#contact"
              data-magnetic
              className="button-base button-solid ms-1 hidden px-4 sm:inline-flex"
            >
              {site.hero.primaryCta}
              <ArrowRightIcon
                aria-hidden="true"
                className="button-arrow size-4 rtl:-scale-x-100"
              />
            </a>
          </div>
        </div>
      </header>
      {/* Small screens: the same links in a row under the header. It scrolls away
          with the page so the sticky header stays short. */}
      <nav aria-label={site.ui.navLabel} className="border-b border-line/60 lg:hidden">
        <NavLinks
          className="site-container flex gap-6 overflow-x-auto [scrollbar-width:none]"
          activeSection={activeSection}
        />
      </nav>
    </>
  )
}
