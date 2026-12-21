import { useSite } from '../content/useSite'
import { Logo } from './Logo'

export function Footer() {
  const { contact, footer } = useSite()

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
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-normal text-muted">
              {footer.social.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-line/60 pt-8 text-xs leading-relaxed text-muted md:flex-row md:items-start md:justify-between">
          <p className="m-0 max-w-[65ch]">{footer.fictional}</p>
          <div className="flex shrink-0 flex-wrap gap-x-5 gap-y-2">
            <a
              href={contact.privacyHref}
              className="text-ink underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
            >
              {contact.privacyLabel}
            </a>
            <p className="m-0">{footer.copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
