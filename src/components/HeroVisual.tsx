import { useSite } from '../content/useSite'

/* Bar heights for the "demo requests" chart, oldest to newest. Classes, not inline
   styles, so nothing depends on style attributes under the strict CSP. */
const bars = [
  'h-[34%]',
  'h-[40%]',
  'h-[37%]',
  'h-[48%]',
  'h-[55%]',
  'h-[63%]',
  'h-[72%]',
  'h-[86%]',
]

/* An illustration of the studio's work instead of a stock photo: a client website in a
   browser window, the result it produced and a new enquiry arriving. Built from HTML and
   theme tokens, so it is crisp at any size, follows dark mode and mirrors in Arabic.
   Screen readers get one description of the whole picture. */
export function HeroVisual() {
  const { visual } = useSite().hero

  return (
    <div
      role="img"
      aria-label={visual.label}
      data-spotlight
      className="enter-media group relative isolate overflow-hidden rounded-2xl bg-paper-deep px-4 pt-6 pb-28 sm:px-8 sm:pt-10 sm:pb-10 lg:px-10 lg:pt-12"
    >
      <div
        aria-hidden="true"
        className="absolute -end-24 -top-24 -z-10 size-80 rounded-full bg-signal/50 blur-3xl dark:bg-signal/10"
      />

      <div aria-hidden="true">
        {/* Browser window with the client's site. */}
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_30px_80px_-40px_rgba(23,24,43,0.45)] transition-transform duration-500 ease-out group-hover:-translate-y-1 sm:me-16 lg:me-24">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-line" />
              <span className="size-2.5 rounded-full bg-line" />
              <span className="size-2.5 rounded-full bg-line" />
            </span>
            <span
              dir="ltr"
              className="mx-auto truncate rounded-full bg-paper-deep px-3 py-1 text-xs text-muted"
            >
              {visual.url}
            </span>
            <span className="w-10" />
          </div>

          <div className="p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="size-5 rounded-md bg-ink" />
                <span className="h-2 w-16 rounded-full bg-line" />
              </span>
              <span className="hidden gap-3 sm:flex">
                <span className="h-2 w-10 rounded-full bg-line" />
                <span className="h-2 w-10 rounded-full bg-line" />
                <span className="h-2 w-10 rounded-full bg-line" />
              </span>
            </div>

            <p className="mt-7 mb-0 text-xs font-medium text-accent">
              {visual.pageEyebrow}
            </p>
            <p className="mt-2 mb-0 max-w-[18ch] text-xl leading-tight font-semibold tracking-[-0.03em] sm:text-2xl lg:text-[1.75rem]">
              {visual.pageTitle}
            </p>
            <span className="mt-4 block h-2 w-4/5 max-w-72 rounded-full bg-line/70" />
            <span className="mt-2 block h-2 w-3/5 max-w-56 rounded-full bg-line/70" />
            <span className="mt-5 inline-flex rounded-full bg-ink px-4 py-2 text-xs font-semibold text-on-ink">
              {visual.pageCta}
            </span>

            <div className="mt-7 grid grid-cols-3 gap-3">
              {[0, 1, 2].map((item) => (
                <span key={item} className="rounded-lg border border-line p-3">
                  <span className="block size-5 rounded-md bg-signal" />
                  <span className="mt-3 block h-1.5 w-4/5 rounded-full bg-line" />
                  <span className="mt-1.5 block h-1.5 w-3/5 rounded-full bg-line" />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* The result: demo requests after launch. */}
        <div className="absolute start-4 bottom-4 w-[min(15rem,calc(100%-2rem))] rounded-xl border border-line bg-surface p-4 shadow-[0_24px_60px_-30px_rgba(23,24,43,0.5)] sm:start-auto sm:end-6 sm:bottom-6 lg:end-8 lg:bottom-8">
          <p className="m-0 text-xs text-muted">{visual.metricLabel}</p>
          <p className="mt-1 mb-0 flex items-baseline gap-2">
            <bdi dir="ltr" className="text-3xl font-semibold tracking-[-0.04em]">
              {visual.metricValue}
            </bdi>
            <span className="text-xs text-muted">{visual.metricNote}</span>
          </p>
          <span className="mt-3 flex h-12 items-end gap-1.5" dir="ltr">
            {bars.map((height, index) => (
              <span
                key={height}
                className={`${height} chart-bar flex-1 rounded-sm ${
                  index === bars.length - 1 ? 'bg-forest dark:bg-accent' : 'bg-line'
                }`}
              />
            ))}
          </span>
        </div>

        {/* A new enquiry arriving in the inbox. */}
        <div className="motion-lead absolute end-6 top-20 hidden items-center gap-3 rounded-full border border-line bg-surface py-2 ps-2 pe-4 shadow-[0_18px_50px_-28px_rgba(23,24,43,0.55)] sm:flex lg:end-8 lg:top-24">
          <span className="relative flex size-8 items-center justify-center rounded-full bg-signal">
            <span className="motion-pulse size-2 rounded-full bg-forest" />
          </span>
          <span>
            <span className="block text-xs font-semibold">{visual.leadTitle}</span>
            <span className="block text-xs text-muted">
              {visual.leadDetail} · <bdi dir="ltr">{visual.leadBudget}</bdi> ·{' '}
              {visual.leadTime}
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}
