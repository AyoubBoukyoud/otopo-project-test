import { ArrowRightIcon, StarIcon } from '@phosphor-icons/react'
import { useSite } from '../content/useSite'
import { HeroVisual } from './HeroVisual'

/* Editorial split: the headline runs the full width on two lines, then the short
   pitch and calls to action sit beside an illustration of the studio's work.
   Phones stack in reading order. */
export function Hero() {
  const { hero } = useSite()

  return (
    <section id="top" aria-labelledby="hero-title">
      <div className="site-container pt-12 pb-16 md:pt-16 md:pb-24 lg:pt-20">
        <p className="eyebrow enter text-muted">{hero.eyebrow}</p>
        <h1
          id="hero-title"
          className="enter enter-1 mt-5 max-w-[17ch] text-[clamp(2.75rem,7.4vw,6.25rem)] leading-[0.98] font-[560] tracking-[-0.05em] text-balance rtl:max-w-[18ch] rtl:text-[clamp(2.5rem,6.2vw,5.25rem)] rtl:leading-[1.25]"
        >
          {hero.title}
        </h1>

        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-4 lg:pt-2">
            <p className="lede enter enter-2 m-0 text-lg md:text-xl md:leading-relaxed">
              {hero.description}
            </p>
            <div className="enter enter-3 mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#contact"
                data-magnetic
                className="button-base button-primary button-expand px-6 py-3.5"
              >
                {hero.primaryCta}
                <ArrowRightIcon
                  aria-hidden="true"
                  className="button-arrow size-4 rtl:-scale-x-100"
                />
              </a>
              <a
                href="#services"
                data-magnetic
                className="button-base button-secondary px-6 py-3.5"
              >
                {hero.secondaryCta}
              </a>
            </div>
            <p className="enter enter-3 mt-8 mb-0 flex items-center gap-2 text-sm text-muted">
              <StarIcon
                aria-hidden="true"
                weight="fill"
                className="size-4 text-accent"
              />
              {hero.trust}
            </p>
          </div>

          <div className="min-w-0 lg:col-span-8">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  )
}
