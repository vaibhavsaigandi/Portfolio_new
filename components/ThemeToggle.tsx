'use client'

import { useEffect, useState } from 'react'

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
    setTheme(next)
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch {}
  }

  return (
    <button type="button" className="search-open" onClick={flip}>
      {theme === 'night' ? 'Switch to day' : 'Switch to night'}
    </button>
  )
}
