'use client'

import { useState } from 'react'
import { skills } from '../lib/content'
import Tabs from './Tabs'
import { Bot, Cloud, Code, Globe, Wrench } from 'lucide-react'

const pick = (...groups: string[]) => skills.filter((s) => groups.includes(s.group)).flatMap((s) => s.items)

const tabs: Record<string, string[]> = {
  'AI and LLMs': pick('GenAI and LLMs'),
  Languages: pick('Languages'),
  'Web and data': pick('Web and backend', 'Databases'),
  'Cloud and practice': pick('Cloud and tools', 'Engineering practice'),
}

const icons: Record<string, typeof Bot> = { 'AI and LLMs': Bot, Languages: Code, 'Web and data': Globe, 'Cloud and practice': Cloud }

export default function Skills() {
  const [tab, setTab] = useState('AI and LLMs')
  const Icon = icons[tab]
  return (
    <section id="skills">
      <h2><Wrench className="icon" aria-hidden="true" />Skills</h2>
      <Tabs label="Skill type" names={Object.keys(tabs)} value={tab} onChange={setTab} />
      <ul className="chips">
        {tabs[tab].map((item) => <li className="card" key={item}><Icon className="icon" aria-hidden="true" />{item}</li>)}
      </ul>
    </section>
  )
}
