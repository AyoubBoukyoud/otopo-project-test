import { site } from '../content/site'
import { Logo } from './Logo'

export function Footer() {
  const { footer } = site

  return (
    <footer className="dark-section bg-ink text-white">
      <div className="site-container py-12 md:py-16">
        <div className="flex flex-col gap-8 border-b border-white/20 pb-10 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-white/70">
              {footer.tagline}
            </p>
          </div>
          {/* The agency is fictional, so its profiles are names, not dead links. */}
          <div>
            <p className="m-0 text-xs font-semibold tracking-[0.14em] text-white/60 uppercase">
              {footer.socialTitle}
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/80">
              {footer.social.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-5 pt-8 text-xs leading-relaxed text-white/60 md:flex-row md:items-start md:justify-between">
          <p className="m-0 max-w-[65ch]">{footer.fictional}</p>
          <p className="m-0 shrink-0">{footer.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
