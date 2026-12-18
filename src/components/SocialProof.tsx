import { site } from '../content/site'

export function SocialProof() {
  const { proof } = site

  return (
    <section
      id="results"
      aria-labelledby="results-title"
      className="dark-section section-space bg-forest text-white"
    >
      <div className="site-container">
        <p className="eyebrow text-signal">{proof.eyebrow}</p>
        <h2 id="results-title" className="section-title text-white">
          {proof.title}
        </h2>

        <dl className="mt-12 grid grid-cols-2 border-t border-l border-white/20 md:grid-cols-4">
          {proof.stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col border-r border-b border-white/20 px-4 py-7 md:px-6 md:py-9"
            >
              <dt className="order-2 mt-2 text-xs leading-snug text-white/70 md:text-sm">
                {stat.label}
              </dt>
              <dd className="order-1 m-0 text-4xl font-medium tracking-[-0.05em] text-signal md:text-5xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {proof.testimonials.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="m-0 flex flex-col rounded-2xl bg-white/[0.07] p-7 ring-1 ring-white/15"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 32 24"
                className="size-8 text-coral"
                fill="currentColor"
              >
                <path d="M0 24V13.7C0 4.6 4.4.3 13.2 0v5.5c-4.5.6-6.6 3-6.8 7.1H13V24H0Zm19 0V13.7C19 4.6 23.4.3 32 0v5.5c-4.3.6-6.4 3-6.6 7.1H32V24H19Z" />
              </svg>
              <blockquote className="mt-6 flex-1 text-lg leading-relaxed text-white/90">
                <p>“{testimonial.quote}”</p>
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-3 border-t border-white/15 pt-5">
                <span
                  aria-hidden="true"
                  className="inline-flex size-11 items-center justify-center rounded-full bg-signal text-xs font-bold text-ink"
                >
                  {testimonial.initials}
                </span>
                <span>
                  <strong className="block text-sm font-semibold">
                    {testimonial.name}
                  </strong>
                  <span className="mt-0.5 block text-xs text-white/65">
                    {testimonial.role}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
