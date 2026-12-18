import studio480Avif from '../assets/studio-480.avif'
import studio960Avif from '../assets/studio-960.avif'
import studio1440Avif from '../assets/studio-1440.avif'
import studio480Webp from '../assets/studio-480.webp'
import studio960Webp from '../assets/studio-960.webp'
import studio1440Webp from '../assets/studio-1440.webp'
import { site } from '../content/site'

export function Hero() {
  const { hero } = site

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 -z-10 size-[32rem] translate-x-1/3 rounded-full bg-signal/30 blur-3xl"
      />
      <div className="site-container grid items-center gap-12 pt-14 pb-20 md:pt-20 md:pb-28 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pt-24 lg:pb-32">
        <div>
          <p className="eyebrow text-forest">
            <span>
              {hero.eyebrow}
              <span className="hidden sm:inline"> · {hero.eyebrowDetail}</span>
            </span>
          </p>
          <h1
            id="hero-title"
            className="mt-6 max-w-[10ch] text-[clamp(3.15rem,8vw,6.8rem)] leading-[0.91] font-medium tracking-[-0.065em] text-balance"
          >
            {hero.title}
          </h1>
          <p className="mt-7 max-w-[58ch] text-lg leading-relaxed text-muted md:text-xl">
            {hero.description}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href="#contact" className="button-base button-primary px-6 py-3.5">
              {hero.primaryCta}
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="size-5"
                fill="none"
              >
                <path
                  d="M4 10h12m-5-5 5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a href="#services" className="button-base button-secondary px-6 py-3.5">
              {hero.secondaryCta}
            </a>
          </div>
        </div>

        <figure className="relative m-0 lg:translate-y-5">
          <div
            aria-hidden="true"
            className="absolute -top-4 -right-4 -z-10 h-full w-full rounded-2xl border border-forest/30"
          />
          <picture>
            <source
              type="image/avif"
              srcSet={`${studio480Avif} 480w, ${studio960Avif} 960w, ${studio1440Avif} 1440w`}
              sizes="(min-width: 1024px) 42vw, (min-width: 768px) 90vw, calc(100vw - 2rem)"
            />
            <source
              type="image/webp"
              srcSet={`${studio480Webp} 480w, ${studio960Webp} 960w, ${studio1440Webp} 1440w`}
              sizes="(min-width: 1024px) 42vw, (min-width: 768px) 90vw, calc(100vw - 2rem)"
            />
            <img
              src={studio960Webp}
              alt={hero.imageAlt}
              width="1440"
              height="1080"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
          </picture>
          <figcaption className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-4 rounded-xl bg-forest/95 px-5 py-4 text-white shadow-xl md:right-6 md:bottom-6 md:left-6">
            <span className="max-w-[24ch] text-sm leading-snug font-semibold">
              {hero.imageCaption}
            </span>
            <span className="shrink-0 border-l border-white/30 pl-4 text-right">
              <strong className="block text-2xl font-medium text-signal">
                {hero.launchValue}
              </strong>
              <span className="block max-w-[12ch] text-xs leading-tight text-white/80">
                {hero.launchLabel}
              </span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
