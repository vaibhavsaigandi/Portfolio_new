'use client'

import { useEffect, useState } from 'react'
import { sections } from './sections'

// The column of short lines on the right: one per section, the current one dark.
export default function SectionNav() {
  const [active, setActive] = useState('about')
  useEffect(() => {
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4
      const passed = sections.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) < window.innerHeight * 0.4)
      setActive(atEnd ? 'contact' : (passed.at(-1)?.[0] ?? 'about'))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <nav className="ticks" aria-label="Sections">
      {sections.map(([id, name]) => (
        <a key={id} href={`#${id}`} aria-current={id === active ? 'true' : undefined}><span>{name}</span></a>
      ))}
    </nav>
  )
}
