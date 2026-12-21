import { useSite } from '../content/useSite'
import { CountUp } from './CountUp'

function Person({
  name,
  role,
  initials,
}: {
  name: string
  role: string
  initials: string
}) {
  return (
    <figcaption className="mt-8 flex items-center gap-3">
      <span
        aria-hidden="true"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-signal"
      >
        {initials}
      </span>
      <span>
        <strong className="block text-sm font-semibold">{name}</strong>
        <span className="mt-0.5 block text-sm text-muted">{role}</span>
      </span>
    </figcaption>
  )
}

/* Stats as a plain row, then one featured quote beside two smaller ones. */
export function SocialProof() {
  const { proof, ui } = useSite()
  const [featured, ...others] = proof.testimonials

  return (
    <section
      id="results"
      aria-labelledby="results-title"
      className="section-space border-y border-line/60 bg-paper-deep"
    >
      <div className="site-container">
        <h2 id="results-title" className="section-title reveal">
          {proof.title}
        </h2>

        <dl className="reveal mt-12 grid grid-cols-2 gap-y-10 md:mt-16 lg:grid-cols-4">
          {proof.stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col border-s border-line ps-5 md:ps-7"
            >
              <dt className="order-2 mt-2 text-sm leading-snug text-muted">
                {stat.label}
              </dt>
              <dd className="order-1 m-0 text-[clamp(2.5rem,5vw,4rem)] leading-none font-[560] tracking-[-0.05em] text-accent">
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid gap-4 md:mt-20 lg:grid-cols-12">
          {featured && (
            <figure className="card reveal m-0 flex flex-col justify-between p-7 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_60px_-40px_rgb(23_24_43/0.35)] md:p-10 lg:col-span-7">
              <blockquote className="m-0">
                <p className="m-0 max-w-[30ch] text-[clamp(1.5rem,2.6vw,2.125rem)] leading-[1.25] font-[480] tracking-[-0.025em] text-balance">
                  {ui.openQuote}
                  {featured.quote}
                  {ui.closeQuote}
                </p>
              </blockquote>
              <Person {...featured} />
            </figure>
          )}
          <div className="grid gap-4 lg:col-span-5">
            {others.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="card reveal m-0 p-7 transition-transform duration-300 ease-out hover:-translate-y-1"
              >
                <blockquote className="m-0">
                  <p className="m-0 text-lg leading-relaxed">
                    {ui.openQuote}
                    {testimonial.quote}
                    {ui.closeQuote}
                  </p>
                </blockquote>
                <Person {...testimonial} />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
