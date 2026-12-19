import { useSite } from '../content/useSite'

export function Logo() {
  const site = useSite()
  return (
    <a
      href="#top"
      className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.03em] text-ink"
      aria-label={site.ui.logoLabel}
    >
      <svg aria-hidden="true" className="size-8" viewBox="0 0 32 32" fill="none">
        {/* In dark mode the header mark swaps to lime so it stands out from the page. */}
        <rect width="32" height="32" rx="9" className="fill-forest dark:fill-signal" />
        <path
          d="M7 22V10h4l5 7 5-7h4v12h-4v-7l-5 7-5-7v7z"
          className="fill-signal dark:fill-forest"
        />
      </svg>
      <span>{site.shortName}</span>
    </a>
  )
}
