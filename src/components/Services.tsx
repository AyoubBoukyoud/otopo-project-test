import { site } from '../content/site'

type ServiceIconProps = { name: (typeof site.services.items)[number]['icon'] }

function ServiceIcon({ name }: ServiceIconProps) {
  const paths = {
    compass: (
      <>
        <circle cx="24" cy="24" r="16" />
        <path d="m29 18-3 8-8 3 3-8 8-3Z" />
      </>
    ),
    layers: (
      <>
        <path d="m24 10 16 9-16 9-16-9 16-9Z" />
        <path d="m10 24 14 8 14-8M10 31l14 8 14-8" />
      </>
    ),
    cursor: (
      <>
        <path d="m13 9 24 18-12 2-6 10-6-30Z" />
        <path d="m26 29 7 9" />
      </>
    ),
    chart: (
      <>
        <path d="M10 38V26M24 38V18M38 38V10" />
        <path d="M7 40h34" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="size-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

export function Services() {
  const { services } = site

  return (
    <section id="services" aria-labelledby="services-title" className="section-space">
      <div className="site-container">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div>
            <p className="eyebrow text-forest">{services.eyebrow}</p>
            <h2 id="services-title" className="section-title">
              {services.title}
            </h2>
          </div>
          <p className="max-w-[55ch] text-base leading-relaxed text-muted lg:justify-self-end">
            {services.description}
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {services.items.map((service) => (
            <article
              key={service.title}
              className="group flex flex-col md:min-h-[25rem] rounded-2xl border border-line bg-white/45 p-6 transition-colors hover:border-forest hover:bg-white/70"
            >
              <div className="flex items-start justify-between">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-signal text-ink">
                  <ServiceIcon name={service.icon} />
                </span>
                <span aria-hidden="true" className="text-xs font-bold text-muted">
                  {service.number}
                </span>
              </div>
              <h3 className="mt-8 text-2xl leading-tight font-semibold tracking-[-0.035em]">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {service.description}
              </p>
              <ul className="mt-auto space-y-2.5 border-t border-line pt-6 text-sm">
                {service.deliverables.map((deliverable) => (
                  <li key={deliverable} className="flex items-center gap-2.5">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="size-4 shrink-0 text-forest"
                      fill="none"
                    >
                      <path
                        d="m3 8 3 3 7-7"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {deliverable}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
