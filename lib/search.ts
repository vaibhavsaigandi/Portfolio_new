import { experience, education, projects, featured, skills } from './content'

export type Passage = { source: string; text: string; link: string; extra?: string }

const passages: Passage[] = [
  { source: featured.name, link: '#projects', text: `${featured.summary} Uses ${featured.stack.join(', ')}.`, extra: 'rag retrieval augmented generation ai llm project' },
  ...projects.map((p) => ({ source: p.name, link: '#projects', text: `${p.summary} Uses ${p.stack.join(', ')}.`, extra: `project ${p.kind}` })),
  ...experience.flatMap((j) => j.points.map((text) => ({ source: `${j.role}, ${j.company}`, link: '#experience', text, extra: 'work experience job' }))),
  ...education.map((e) => ({ source: e.school, link: '#experience', text: `${e.degree}, ${e.dates}.`, extra: 'education study degree university college' })),
  ...skills.map((s) => ({ source: `Skills: ${s.group}`, link: '#skills', text: s.items.join(', ') + '.' })),
]

const stop = new Set('a an and are at be been built can did do done for from has have how i in is it kind me my of on or s the their they to use used uses was what when where which who with work you your'.split(' '))

const stem = (w: string) => (w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|s)$/, '') : w)

export const terms = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !stop.has(w)).map(stem)

const docs = passages.map((p) => terms(`${p.source} ${p.text} ${p.extra ?? ''}`))
const avg = docs.reduce((n, d) => n + d.length, 0) / docs.length

// Standard Okapi BM25.
export function search(query: string) {
  const q = [...new Set(terms(query))]
  return docs
    .map((doc, i) => {
      let score = 0
      for (const t of q) {
        const tf = doc.filter((w) => w === t).length
        if (!tf) continue
        const df = docs.filter((d) => d.includes(t)).length
        const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5))
        score += (idf * tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * doc.length) / avg))
      }
      return { ...passages[i], score }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}
