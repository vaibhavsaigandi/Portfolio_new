'use client'

import { useEffect, useRef, useState } from 'react'
import { CircleCheck, Target, Users, Zap } from 'lucide-react'

const stats = [
  { icon: Zap, value: 61, unit: '%', label: 'faster policy lookup' },
  { icon: Target, value: 88, unit: '%', label: 'top-3 retrieval accuracy' },
  { icon: Users, value: 80, unit: '%', label: 'adoption in six weeks' },
  { icon: CircleCheck, value: 103, unit: '', label: 'passing tests in ProdRAG' },
]

// Headline numbers that count up the first time they scroll into view.
export default function Stats() {
  const list = useRef<HTMLUListElement>(null)
  const [progress, setProgress] = useState(1)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      watcher.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / 1400))
        setProgress(1 - (1 - t) ** 3)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    setProgress(0)
    watcher.observe(list.current!)
    return () => { watcher.disconnect(); cancelAnimationFrame(frame) }
  }, [])

  return (
    <ul className="stats" ref={list}>
      {stats.map(({ icon: Icon, value, unit, label }) => (
        <li className="card" key={label}>
          <Icon className="icon" aria-hidden="true" />
          <strong>
            <span aria-hidden="true">{Math.round(value * progress)}{unit}</span>
            <span className="sr-only">{value}{unit}</span>
          </strong>
          <span>{label}</span>
        </li>
      ))}
    </ul>
  )
}
