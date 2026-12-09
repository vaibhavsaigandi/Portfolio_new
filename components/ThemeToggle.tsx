'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

// Night is the default. The visitor's choice is remembered in their browser.
export default function ThemeToggle() {
  const [theme, setTheme] = useState<'night' | 'day'>('night')

  useEffect(() => {
    let saved: string | null = null
    try { saved = localStorage.getItem('theme') } catch {}
    const first = saved === 'day' ? 'day' : 'night'
    setTheme(first)
    document.documentElement.dataset.theme = first
  }, [])

  const flip = () => {
    const next = theme === 'night' ? 'day' : 'night'
    const apply = () => {
      setTheme(next)
      document.documentElement.dataset.theme = next
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!calm && 'startViewTransition' in document) document.startViewTransition(apply)
    else apply()
    try { localStorage.setItem('theme', next) } catch {}
  }

  return (
    <button type="button" className="search-open" onClick={flip}>
      {theme === 'night' ? <Sun className="icon" aria-hidden="true" /> : <Moon className="icon" aria-hidden="true" />}
      {theme === 'night' ? 'Switch to day' : 'Switch to night'}
    </button>
  )
}
