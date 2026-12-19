import { useEffect, useRef } from 'react'

export function CountUp({ value }: { value: string }) {
  const numberRef = useRef<HTMLSpanElement>(null)
  const match = value.match(/^(\+?)(\d+(?:\.\d+)?)(.*)$/)
  const prefix = match?.[1] ?? ''
  const target = match ? Number(match[2]) : 0
  const decimals = match?.[2].split('.')[1]?.length ?? 0
  const suffix = match?.[3] ?? ''
  const hasMatch = match !== null

  useEffect(() => {
    const node = numberRef.current
    if (
      !node ||
      !hasMatch ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const startedAt = performance.now()

        const tick = (now: number) => {
          const progress = Math.min((now - startedAt) / 900, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          node.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`
          if (progress < 1) frame = requestAnimationFrame(tick)
        }

        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [decimals, hasMatch, prefix, suffix, target])

  return (
    <bdi dir="ltr">
      <span className="sr-only">{value}</span>
      <span ref={numberRef} aria-hidden="true">
        {value}
      </span>
    </bdi>
  )
}
