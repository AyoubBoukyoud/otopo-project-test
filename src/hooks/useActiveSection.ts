import { useEffect, useState } from 'react'

const sectionIds = ['top', 'services', 'results', 'faq', 'contact']

export function useActiveSection() {
  const [activeSection, setActiveSection] = useState('top')

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const marker = Math.min(window.innerHeight * 0.35, 220)
      let next = 'top'
      for (const id of sectionIds) {
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= marker) next = id
      }
      setActiveSection(next)
    }
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [])

  return activeSection
}
