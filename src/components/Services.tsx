import {
  ChartLineUpIcon,
  CompassIcon,
  CursorClickIcon,
  StackIcon,
  type Icon,
} from '@phosphor-icons/react'
import { useSite } from '../content/useSite'

const icons: Record<string, Icon> = {
  compass: CompassIcon,
  layers: StackIcon,
  cursor: CursorClickIcon,
  chart: ChartLineUpIcon,
}

/* Bento: wide, narrow / narrow, wide from lg, so the rows alternate. Two tiles carry
   the brand colours (forest, lime) and two stay quiet. Below lg it is a 2-up grid,
   and one column on phones. */
const tiles = [
  {
    span: 'lg:col-span-4',
    tone: 'bg-forest text-white border-transparent',
    icon: 'bg-signal text-forest',
    muted: 'text-white/75',
    tag: 'border-white/20 text-white/85',
  },
  {
    span: 'lg:col-span-2',
    tone: 'bg-signal text-on-signal border-transparent',
    icon: 'bg-forest text-signal',
    muted: 'text-on-signal/75',
    tag: 'border-on-signal/20 text-on-signal/85',
  },
  {
    span: 'lg:col-span-2',
    tone: 'bg-surface',
    icon: 'bg-paper-deep text-accent',
    muted: 'text-muted',
    tag: 'border-line text-muted',
  },
  {
    span: 'lg:col-span-4',
    tone: 'bg-surface',
    icon: 'bg-paper-deep text-accent',
    muted: 'text-muted',
    tag: 'border-line text-muted',
  },
] as const

export function Services() {
  const { services } = useSite()

  return (
    <section id="services" aria-labelledby="services-title" className="section-space">
      <div className="site-container">
        <h2 id="services-title" className="section-title reveal">
          {services.title}
        </h2>
        <p className="lede reveal mt-5">{services.description}</p>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-6 md:mt-16">
          {services.items.map((service, index) => {
            const tile = tiles[index % tiles.length]
            const ServiceIcon = icons[service.icon] ?? CompassIcon
            return (
              <article
                key={service.title}
                className={`card reveal reveal-delay-${index} group flex md:min-h-[19rem] flex-col p-6 transition-transform duration-300 ease-out hover:-translate-y-1.5 md:p-8 ${tile.span} ${tile.tone}`}
              >
                <span
                  className={`inline-flex size-12 items-center justify-center rounded-xl transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-110 ${tile.icon}`}
                >
                  <ServiceIcon aria-hidden="true" className="size-6" weight="duotone" />
                </span>
                <h3 className="mt-auto pt-10 text-2xl leading-tight font-[560] tracking-[-0.03em] md:text-[1.75rem]">
                  {service.title}
                </h3>
                <p className={`mt-3 max-w-[46ch] leading-relaxed ${tile.muted}`}>
                  {service.description}
                </p>
                <ul className="mt-6 flex flex-wrap gap-2 text-sm">
                  {service.deliverables.map((deliverable) => (
                    <li
                      key={deliverable}
                      className={`rounded-full border px-3 py-1 ${tile.tag}`}
                    >
                      {deliverable}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
