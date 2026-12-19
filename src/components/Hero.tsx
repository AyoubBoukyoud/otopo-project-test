import { ArrowRightIcon } from '@phosphor-icons/react'
import studio480Avif from '../assets/studio-480.avif'
import studio960Avif from '../assets/studio-960.avif'
import studio1440Avif from '../assets/studio-1440.avif'
import studio480Webp from '../assets/studio-480.webp'
import studio960Webp from '../assets/studio-960.webp'
import studio1440Webp from '../assets/studio-1440.webp'
import { useSite } from '../content/useSite'

const imageSizes = '(min-width: 1024px) 52rem, calc(100vw - 2rem)'

/* Editorial split: the headline runs the full width on two lines, then the short
   pitch and calls to action sit beside a large photo. Phones stack in reading order. */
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
          <div className="lg:col-span-4 lg:pt-2">
            <p className="lede enter enter-2 m-0 text-lg md:text-xl md:leading-relaxed">
              {hero.description}
            </p>
            <div className="enter enter-3 mt-8 flex flex-wrap items-center gap-3">
              <a href="#contact" className="button-base button-primary px-6 py-3.5">
                {hero.primaryCta}
                <ArrowRightIcon
                  aria-hidden="true"
                  className="button-arrow size-4 rtl:-scale-x-100"
                />
              </a>
              <a href="#services" className="button-base button-secondary px-6 py-3.5">
                {hero.secondaryCta}
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl bg-paper-deep lg:col-span-8">
            <picture>
              <source
                type="image/avif"
                srcSet={`${studio480Avif} 480w, ${studio960Avif} 960w, ${studio1440Avif} 1440w`}
                sizes={imageSizes}
              />
              <source
                type="image/webp"
                srcSet={`${studio480Webp} 480w, ${studio960Webp} 960w, ${studio1440Webp} 1440w`}
                sizes={imageSizes}
              />
              <img
                src={studio960Webp}
                alt={hero.imageAlt}
                width="1440"
                height="1080"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="enter-media aspect-[4/3] w-full object-cover md:aspect-[16/10]"
              />
            </picture>
          </div>
        </div>
      </div>
    </section>
  )
}
