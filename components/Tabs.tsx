'use client'

export default function Tabs({ label, names, value, onChange }: { label: string; names: string[]; value: string; onChange: (n: string) => void }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {names.map((n) => (
        <button key={n} type="button" aria-pressed={n === value} onClick={() => onChange(n)}>{n}</button>
      ))}
    </div>
  )
}
