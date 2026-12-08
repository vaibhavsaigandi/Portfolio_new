import '@fontsource/patrick-hand'
import { profile, experience, education } from '../lib/content'
import Illustration from '../components/Illustration'
import Scene from '../components/Scene'
import NightSky from '../components/NightSky'
import ThemeToggle from '../components/ThemeToggle'
import SearchBox from '../components/SearchBox'
import SectionNav from '../components/SectionNav'
import Skills from '../components/Skills'
import Projects from '../components/Projects'
import Contact from '../components/Contact'

const table = [
  ['What it is', 'Web apps from the database to the screen.', 'Systems that find the right passage before a model answers.'],
  ['Tools', 'React, TypeScript, Node.js, FastAPI, Spring Boot, PostgreSQL', 'LangGraph, hybrid search, reranking, FAISS, SQLite-vec, MCP'],
  ['One result', 'Cut p95 page load from 1.8s to 740ms.', 'Raised top-3 retrieval accuracy from 69% to 88%.'],
]

const faqs = [
  ['What are you working on now?', `${experience[0].role} at ${experience[0].company}. ${experience[0].points[0]}`],
  ['Which languages do you use most?', 'Python, Java and JavaScript or TypeScript.'],
  ['Where did you study?', education.map((e) => `${e.degree}, ${e.school} (${e.dates}).`).join(' ')],
]

export default function Page() {
  return (
    <>
      <header className="top">
        <ThemeToggle />
        <SearchBox />
      </header>
      <SectionNav />
      <Scene />
      <NightSky />
      <main>
        <section id="about" className="about">
          <h1>{profile.name}</h1>
          <div className="intro">
            <div>
              <h2>Hello, I’m Vaibhav.</h2>
              <p>
                I’m a <strong>software engineer</strong> in California with 3+ years of production work in Python,
                Java and JavaScript.
              </p>
              <p>
                I build <strong>full-stack products</strong> and the <strong>retrieval systems</strong> behind AI answers.
              </p>
              <div className="actions">
                <a className="button" href={`mailto:${profile.email}`}>Email me</a>
                <a className="button" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
                <a className="button" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              </div>
            </div>
            <div id="stage" className="stage">
              <Illustration />
            </div>
          </div>
        </section>

        <Skills />
        <Projects />

        <section id="experience">
          <h2>Experience</h2>
          {experience.map((job, i) => (
            <details key={job.company} open={i === 0}>
              <summary>
                <span><strong>{job.company}</strong>, {job.role}</span>
                <small>{job.dates}</small>
              </summary>
              <ul>
                {job.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </details>
          ))}
          <h3>Education</h3>
          {education.map((e) => (
            <p className="school" key={e.school}>
              <span><strong>{e.school}</strong>, {e.degree}</span>
              <small>{e.dates}</small>
            </p>
          ))}
        </section>

        <section id="work">
          <h2>What I do</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><td /><th scope="col">Full-stack products</th><th scope="col">AI retrieval systems</th></tr>
              </thead>
              <tbody>
                {table.map(([row, a, b]) => (
                  <tr key={row}><th scope="row">{row}</th><td>{a}</td><td>{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Contact />

        <section className="faqs" aria-labelledby="faq-title">
          <h3 id="faq-title">FAQs</h3>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary><strong>{q}</strong></summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
    </>
  )
}
