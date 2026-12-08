'use client'

import { useState } from 'react'
import { skills } from '../lib/content'
import Tabs from './Tabs'

const pick = (...groups: string[]) => skills.filter((s) => groups.includes(s.group)).flatMap((s) => s.items)

const tabs: Record<string, string[]> = {
  'AI and LLMs': pick('GenAI and LLMs'),
  Languages: pick('Languages'),
  'Web and data': pick('Web and backend', 'Databases'),
  'Cloud and practice': pick('Cloud and tools', 'Engineering practice'),
}

export default function Skills() {
  const [tab, setTab] = useState('AI and LLMs')
  return (
    <section id="skills">
      <h2>Skills</h2>
      <Tabs label="Skill type" names={Object.keys(tabs)} value={tab} onChange={setTab} />
      <ul className="chips">
        {tabs[tab].map((item) => <li className="card" key={item}>{item}</li>)}
      </ul>
    </section>
  )
}
