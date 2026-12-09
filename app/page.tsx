import '@fontsource/patrick-hand'
import { profile, experience, education } from '../lib/content'
import Illustration from '../components/Illustration'
import Scene from '../components/Scene'
import NightSky from '../components/NightSky'
import DaySky from '../components/DaySky'
import ThemeToggle from '../components/ThemeToggle'
import SearchBox from '../components/SearchBox'
import SectionNav from '../components/SectionNav'
import Skills from '../components/Skills'
import Projects from '../components/Projects'
import Contact from '../components/Contact'
import Stats from '../components/Stats'
import Motion from '../components/Motion'
import { BookOpen, Briefcase, Building2, CodeXml, GraduationCap, Mail, UserRound } from 'lucide-react'

export default function Page() {
  return (
    <>
      <header className="top">
        <ThemeToggle />
        <SearchBox />
      </header>
      <SectionNav />
      <Motion />
      <Scene />
      <NightSky />
      <DaySky />
      <main>
        <section id="about" className="about">
          <h1>{profile.name}</h1>
          <div className="intro">
            <div>
              <h2>{profile.headline}</h2>
              <p>{profile.intro}</p>
              <div className="actions">
                <a className="button" href="#contact"><Mail className="icon" aria-hidden="true" />Email me</a>
                <a className="button" href={profile.github}><CodeXml className="icon" aria-hidden="true" />GitHub</a>
                <a className="button" href={profile.linkedin}><UserRound className="icon" aria-hidden="true" />LinkedIn</a>
                <a className="button" href="/blog"><BookOpen className="icon" aria-hidden="true" />Blog</a>
              </div>
            </div>
            <div id="stage" className="stage">
              <Illustration />
            </div>
          </div>
          <Stats />
        </section>

        <Skills />
        <Projects />

        <section id="experience">
          <h2><Briefcase className="icon" aria-hidden="true" />Experience</h2>
          {experience.map((job, i) => (
            <details key={job.company} open={i === 0}>
              <summary>
                <span><Building2 className="icon" aria-hidden="true" /><strong>{job.company}</strong>, {job.role}</span>
                <small>{job.dates}</small>
              </summary>
              <ul>
                {job.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </details>
          ))}
          <h3><GraduationCap className="icon" aria-hidden="true" />Education</h3>
          {education.map((e) => (
            <p className="school" key={e.school}>
              <span><strong>{e.school}</strong>, {e.degree}</span>
              <small>{e.dates}</small>
            </p>
          ))}
        </section>

        <Contact />

      </main>
    </>
  )
}
