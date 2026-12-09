import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function BlogHeader() {
  return (
    <header className="top">
      <Link className="button small back" href="/"><ArrowLeft className="icon" aria-hidden="true" />Portfolio</Link>
      <ThemeToggle />
    </header>
  )
}
