import { site } from '../content/site'

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <a
      href="#top"
      className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 font-bold tracking-[-0.03em] ${
        inverted ? 'text-white' : 'text-ink'
      }`}
      aria-label={`${site.name}, back to top`}
    >
      <svg aria-hidden="true" className="size-8" viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="9" fill={inverted ? '#dcf59f' : '#153e36'} />
        <path
          d="M7 22V10h4l5 7 5-7h4v12h-4v-7l-5 7-5-7v7z"
          fill={inverted ? '#153e36' : '#dcf59f'}
        />
      </svg>
      <span>{site.shortName}</span>
    </a>
  )
}
