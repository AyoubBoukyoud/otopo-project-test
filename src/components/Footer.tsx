import { useSite } from '../content/useSite'
import { Logo } from './Logo'

export function Footer() {
  const { footer } = useSite()

  return (
    <footer className="border-t border-line/60">
      <div className="site-container py-12 md:py-16">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-muted">
              {footer.tagline}
            </p>
          </div>
          {/* The agency is fictional, so its profiles are names, not dead links. */}
          <div>
            <p className="m-0 text-sm text-muted">{footer.socialTitle}</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              {footer.social.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-line/60 pt-8 text-xs leading-relaxed text-muted md:flex-row md:items-start md:justify-between">
          <p className="m-0 max-w-[65ch]">{footer.fictional}</p>
          <p className="m-0 shrink-0">{footer.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
