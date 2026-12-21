import {
  CaretDownIcon,
  ChartLineUpIcon,
  CompassIcon,
  CursorClickIcon,
  DotsSixVerticalIcon,
  StackIcon,
  type Icon,
} from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSite } from '../content/useSite'
import { usePreferences } from '../preferences/store'

const icons: Record<string, Icon> = {
  compass: CompassIcon,
  layers: StackIcon,
  cursor: CursorClickIcon,
  chart: ChartLineUpIcon,
}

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

type OrderMode = 'studio' | 'alphabetical' | 'custom'

export function Services() {
  const { services } = useSite()
  const { locale } = usePreferences()
  const [orderedServices, setOrderedServices] = useState([...services.items])
  const [orderMode, setOrderMode] = useState<OrderMode>('studio')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [undoOrder, setUndoOrder] = useState<typeof orderedServices | null>(null)
  const [draggedTitle, setDraggedTitle] = useState<string | null>(null)
  const [dragOverTitle, setDragOverTitle] = useState<string | null>(null)
  const cardRefs = useRef(new Map<string, HTMLElement>())
  const previousPositions = useRef(new Map<string, DOMRect>())
  const runningAnimations = useRef(new Map<string, Animation>())
  const undoTimer = useRef<number | undefined>(undefined)
  const copy = services.interactions

  function capturePositions() {
    runningAnimations.current.forEach((animation) => animation.cancel())
    runningAnimations.current.clear()
    previousPositions.current.clear()
    cardRefs.current.forEach((element, title) => {
      previousPositions.current.set(title, element.getBoundingClientRect())
    })
  }

  function changeOrder(
    next: typeof orderedServices,
    mode: OrderMode,
    recordUndo = true,
  ) {
    capturePositions()
    setOrderedServices(next)
    setOrderMode(mode)
    window.clearTimeout(undoTimer.current)
    setUndoOrder(recordUndo ? orderedServices : null)
    if (recordUndo) {
      undoTimer.current = window.setTimeout(() => setUndoOrder(null), 5000)
    }
  }

  function moveService(title: string, direction: number) {
    const from = orderedServices.findIndex((service) => service.title === title)
    const to = Math.max(0, Math.min(orderedServices.length - 1, from + direction))
    if (from === to) return
    const next = [...orderedServices]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    changeOrder(next, 'custom')
  }

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      previousPositions.current.clear()
      return
    }

    cardRefs.current.forEach((element, title) => {
      const previous = previousPositions.current.get(title)
      if (!previous) return
      const next = element.getBoundingClientRect()
      const x = previous.left - next.left
      const y = previous.top - next.top
      if (!x && !y) return
      const animation = element.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'translate(0, 0)' }],
        { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      )
      runningAnimations.current.set(title, animation)
      animation.onfinish = () => {
        if (runningAnimations.current.get(title) === animation) {
          runningAnimations.current.delete(title)
        }
      }
    })
    previousPositions.current.clear()
  }, [orderedServices])

  useEffect(() => {
    const animations = runningAnimations.current
    return () => {
      window.clearTimeout(undoTimer.current)
      animations.forEach((animation) => animation.cancel())
    }
  }, [])

  return (
    <section id="services" aria-labelledby="services-title" className="section-space">
      <div className="site-container">
        <h2 id="services-title" className="section-title reveal">
          {services.title}
        </h2>
        <p className="lede reveal mt-5">{services.description}</p>

        <div
          className="mt-8 flex flex-wrap items-center gap-3"
          role="group"
          aria-label={copy.groupLabel}
        >
          <button
            type="button"
            aria-pressed={orderMode === 'studio'}
            onClick={() => changeOrder([...services.items], 'studio')}
            className="sort-button button-base button-secondary px-4 py-2"
          >
            {copy.studioOrder}
          </button>
          <button
            type="button"
            aria-pressed={orderMode === 'alphabetical'}
            onClick={() =>
              changeOrder(
                [...orderedServices].sort((a, b) =>
                  a.title.localeCompare(b.title, locale),
                ),
                'alphabetical',
              )
            }
            className="sort-button button-base button-secondary px-4 py-2"
          >
            {copy.sortAlphabetically}
          </button>
          <p className="m-0 w-full text-xs text-muted sm:ms-1 sm:w-auto">
            {copy.instructions}
          </p>
        </div>

        <div className="mt-8 grid auto-rows-fr gap-4 md:grid-cols-2 lg:grid-cols-6">
          {orderedServices.map((service, index) => {
            const originalIndex = services.items.findIndex(
              (item) => item.title === service.title,
            )
            const tile = tiles[Math.max(0, originalIndex) % tiles.length]
            const ServiceIcon = icons[service.icon] ?? CompassIcon
            const isExpanded = expanded === service.title
            const detailsId = `service-details-${originalIndex}`
            return (
              <article
                key={service.title}
                ref={(element) => {
                  if (element) cardRefs.current.set(service.title, element)
                  else cardRefs.current.delete(service.title)
                }}
                data-spotlight
                data-dragging={draggedTitle === service.title || undefined}
                data-drag-over={dragOverTitle === service.title || undefined}
                onDragOver={(event) => {
                  const hasDragPayload = event.dataTransfer.types.includes('text/plain')
                  if (
                    (!draggedTitle && !hasDragPayload) ||
                    draggedTitle === service.title
                  )
                    return
                  event.preventDefault()
                  event.dataTransfer.dropEffect = 'move'
                  if (dragOverTitle !== service.title) setDragOverTitle(service.title)
                }}
                onDragLeave={() => setDragOverTitle(null)}
                onDrop={(event) => {
                  event.preventDefault()
                  const sourceTitle =
                    event.dataTransfer.getData('text/plain') || draggedTitle
                  if (!sourceTitle || sourceTitle === service.title) return
                  const next = [...orderedServices]
                  const from = next.findIndex((item) => item.title === sourceTitle)
                  const to = next.findIndex((item) => item.title === service.title)
                  const [moved] = next.splice(from, 1)
                  next.splice(to, 0, moved)
                  changeOrder(next, 'custom')
                  setDraggedTitle(null)
                  setDragOverTitle(null)
                }}
                className={`card reveal reveal-delay-${index} ${index % 2 ? 'slide-end' : 'slide-start'} group relative flex h-full flex-col p-6 transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1.5 md:p-7 ${tile.span} ${tile.tone}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`inline-flex size-12 items-center justify-center rounded-xl transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-110 ${tile.icon}`}
                  >
                    <ServiceIcon
                      aria-hidden="true"
                      className="size-6"
                      weight="duotone"
                    />
                  </span>
                  <button
                    type="button"
                    draggable
                    aria-label={`${copy.dragLabel}: ${service.title}`}
                    title={copy.instructions}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('text/plain', service.title)
                      setDraggedTitle(service.title)
                    }}
                    onDragEnd={() => {
                      setDraggedTitle(null)
                      setDragOverTitle(null)
                    }}
                    onKeyDown={(event) => {
                      const previous =
                        event.key === 'ArrowUp' ||
                        (event.key === 'ArrowLeft' && locale === 'en') ||
                        (event.key === 'ArrowRight' && locale === 'ar')
                      const next =
                        event.key === 'ArrowDown' ||
                        (event.key === 'ArrowRight' && locale === 'en') ||
                        (event.key === 'ArrowLeft' && locale === 'ar')
                      if (!previous && !next) return
                      event.preventDefault()
                      moveService(service.title, previous ? -1 : 1)
                    }}
                    className={`drag-handle inline-flex size-11 shrink-0 cursor-grab items-center justify-center rounded-full border active:cursor-grabbing ${tile.tag}`}
                  >
                    <DotsSixVerticalIcon aria-hidden="true" className="size-5" />
                  </button>
                </div>
                <h3 className="mt-7 text-2xl leading-tight font-[560] tracking-[-0.03em] md:text-[1.75rem]">
                  {service.title}
                </h3>
                <p className={`mt-3 max-w-[46ch] leading-relaxed ${tile.muted}`}>
                  {service.description}
                </p>
                <div
                  id={detailsId}
                  data-expanded={isExpanded}
                  className="service-details"
                >
                  <div className="min-h-0 overflow-hidden">
                    <ul className="flex flex-wrap gap-2 pt-5 text-sm">
                      {service.deliverables.map((deliverable) => (
                        <li
                          key={deliverable}
                          className={`rounded-full border px-3 py-1 ${tile.tag}`}
                        >
                          {deliverable}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={detailsId}
                  onClick={() => setExpanded(isExpanded ? null : service.title)}
                  className={`mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-5 text-sm font-medium ${tile.muted}`}
                >
                  {isExpanded ? copy.collapse : copy.expand}
                  <CaretDownIcon
                    aria-hidden="true"
                    className={`size-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                  />
                </button>
              </article>
            )
          })}
        </div>
      </div>

      {undoOrder && (
        <div className="motion-toast fixed bottom-5 start-1/2 z-[90] flex -translate-x-1/2 items-center gap-4 rounded-full border border-line bg-ink px-5 py-3 text-sm text-on-ink shadow-xl rtl:translate-x-1/2">
          <span>{copy.updated}</span>
          <button
            type="button"
            onClick={() => changeOrder(undoOrder, 'custom', false)}
            className="min-h-8 rounded-full bg-signal px-3 font-semibold text-on-signal"
          >
            {copy.undo}
          </button>
        </div>
      )}
    </section>
  )
}
