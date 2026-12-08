'use client'

import type { FormEvent } from 'react'
import { profile } from '../lib/content'

// No server: the form fills in a draft in the visitor's own email app.
function send(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  const data = new FormData(event.currentTarget)
  const get = (key: string) => String(data.get(key) ?? '').trim()
  const subject = `${get('topic')} from ${get('name')}`
  const body = [get('message'), '', get('name'), get('company')].join('\n')
  window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div>
        <h2>Let’s work together</h2>
        <p>Hiring, or have a project in mind? Fill in the form and it opens as a draft in your email app.</p>
        <p>You can also write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.</p>
      </div>
      <form onSubmit={send}>
        <label>Name<input name="name" required autoComplete="name" /></label>
        <label>Company (optional)<input name="company" autoComplete="organization" /></label>
        <label>
          What is it about?
          <select name="topic">
            <option>A role</option>
            <option>A project</option>
            <option>A question</option>
          </select>
        </label>
        <label>Message<textarea name="message" rows={5} required /></label>
        <button className="primary" type="submit">Open email draft</button>
      </form>
    </section>
  )
}
