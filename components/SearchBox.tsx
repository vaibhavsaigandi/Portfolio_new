'use client'

import { useEffect, useRef, useState } from 'react'
import { search } from '../lib/search'

export default function SearchBox() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const results = search(query)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!dialog.current?.open) dialog.current?.showModal()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button type="button" className="search-open" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3.5 3.5" /></svg>
        Search my work
      </button>
      <dialog ref={dialog} aria-label="Search my work" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div className="panel">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “RAG” or “Spring Boot”" aria-label="Search my work" autoFocus />
          <ul aria-live="polite">
            {results.map((r) => (
              <li key={r.source + r.text}>
                <a href={r.link} onClick={() => dialog.current?.close()}>
                  <strong>{r.source}</strong>
                  <span>{r.text}</span>
                </a>
              </li>
            ))}
            {query && !results.length && <li className="empty">No match. Try a skill, a company or a project name.</li>}
          </ul>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  )
}
