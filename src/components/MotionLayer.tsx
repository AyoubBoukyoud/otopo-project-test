import { useEffect } from 'react'

export function MotionLayer() {
  useEffect(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return
    }

    const cleanups: (() => void)[] = []

    for (const element of document.querySelectorAll<HTMLElement>('[data-magnetic]')) {
      const move = (event: PointerEvent) => {
        const bounds = element.getBoundingClientRect()
        const x = (event.clientX - bounds.left - bounds.width / 2) * 0.12
        const y = (event.clientY - bounds.top - bounds.height / 2) * 0.16
        element.style.setProperty('--magnetic-x', `${x}px`)
        element.style.setProperty('--magnetic-y', `${y}px`)
      }
      const reset = () => {
        element.style.setProperty('--magnetic-x', '0px')
        element.style.setProperty('--magnetic-y', '0px')
      }
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', reset)
      element.addEventListener('blur', reset)
      cleanups.push(() => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', reset)
        element.removeEventListener('blur', reset)
      })
    }

    for (const element of document.querySelectorAll<HTMLElement>('[data-spotlight]')) {
      const move = (event: PointerEvent) => {
        const bounds = element.getBoundingClientRect()
        element.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`)
        element.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`)
      }
      element.addEventListener('pointermove', move)
      cleanups.push(() => element.removeEventListener('pointermove', move))
    }

    return () => cleanups.forEach((cleanup) => cleanup())
  }, [])

  return null
}
