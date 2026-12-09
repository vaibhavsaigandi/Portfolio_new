'use client'

import { useEffect, useRef } from 'react'

// Sections ease into view as you reach them, and a bar at the top shows how far you've read.
// Without JavaScript, or with reduced motion, everything is simply visible.
export default function Motion() {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let room = 0
    const onScroll = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${room > 0 ? window.scrollY / room : 0})`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const measure = () => {
      room = document.documentElement.scrollHeight - window.innerHeight
      onScroll()
    }
    const size = new ResizeObserver(measure)
    size.observe(document.body)
    window.addEventListener('resize', measure)

    let watcher: IntersectionObserver | undefined
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      watcher = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('shown')
          watcher!.unobserve(entry.target)
        }
      }, { rootMargin: '0px 0px -8% 0px' })
      for (const section of document.querySelectorAll('main > section:not(#about)')) {
        section.classList.add('reveal')
        watcher.observe(section)
      }
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      size.disconnect()
      watcher?.disconnect()
    }
  }, [])

  return <div ref={bar} className="progress" aria-hidden="true" />
}
