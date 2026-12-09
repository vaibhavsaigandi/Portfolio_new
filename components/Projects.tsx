'use client'

import { useState } from 'react'
import { featured, projects } from '../lib/content'
import Tabs from './Tabs'
import { CodeXml, FileSearch, FolderOpen, ReceiptText, Rocket, ShieldCheck } from 'lucide-react'

const work = [
  { name: 'Compliance assistant', summary: 'Answers policy questions and checks every cited clause. Lookup time fell 61% in a timed test.', tag: 'NeuroNet Solutions', icon: ShieldCheck },
  { name: 'Billing-dispute tool', summary: 'Drafts explanations for disputed charges. Median investigation time fell 33% across 800+ cases.', tag: 'VSoft Corp', icon: ReceiptText },
]

export default function Projects() {
  const [tab, setTab] = useState('Featured')
  return (
    <section id="projects">
      <h2><FolderOpen className="icon" aria-hidden="true" />Projects</h2>
      <Tabs label="Project type" names={['Featured', 'Side projects']} value={tab} onChange={setTab} />
      {tab === 'Featured' ? (
        <div className="grid">
          <article className="card wide">
            <h3><FileSearch className="icon" aria-hidden="true" />{featured.name}</h3>
            <p>{featured.summary} {featured.facts.join(', ')}.</p>
            <p className="tags">{featured.stack.map((t) => <span key={t}>{t}</span>)}</p>
            <ol className="flow" aria-label="How ProdRAG works">
              {featured.stages.map((s) => <li key={s.name}><strong>{s.name}</strong><span>{s.detail}</span></li>)}
            </ol>
          </article>
          {work.map((w) => (
            <article className="card" key={w.name}>
              <h3><w.icon className="icon" aria-hidden="true" />{w.name}</h3>
              <p>{w.summary}</p>
              <p className="tags"><span>{w.tag}</span></p>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid">
          {projects.map((p) => (
            <article className="card" key={p.name}>
              <h3><Rocket className="icon" aria-hidden="true" />{p.name}</h3>
              <p>{p.summary}</p>
              {p.code && <p><a href={p.code}><CodeXml className="icon" aria-hidden="true" />Code on GitHub</a></p>}
              <p className="tags">{p.stack.map((t) => <span key={t}>{t}</span>)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
