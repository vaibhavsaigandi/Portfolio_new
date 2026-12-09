'use client'

import { useState, type FormEvent } from 'react'
import { profile } from '../lib/content'
import { email } from '../lib/email'
import { Copy, Eye, Mail, Send } from 'lucide-react'

type Draft = { subject: string; body: string }
type State = { step: 'idle' | 'sending' | 'sent' } | { step: 'draft' | 'failed'; draft: Draft }

const gmail = ({ subject, body }: Draft) =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: 'cm', fs: '1', to: email(), su: subject, body })}`

export default function Contact() {
  const [state, setState] = useState<State>({ step: 'idle' })
  const [address, setAddress] = useState('')
  const [copied, setCopied] = useState('')

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(`${label} copied.`)
    } catch {
      setCopied(`Couldn’t copy. Select it and copy by hand: ${text}`)
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const get = (key: string) => String(data.get(key) ?? '').trim()
    const draft = {
      subject: `${get('topic')} from ${get('name')}`,
      body: [get('message'), '', get('name'), get('email'), get('company')].join('\n'),
    }
    setCopied('')

    // Without a form key there is no way to send from the page, so open a draft
    // and offer other ways in case no email app appears.
    if (!profile.formKey) {
      setState({ step: 'draft', draft })
      window.location.href = `mailto:${email()}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`
      return
    }

    setState({ step: 'sending' })
    try {
      data.set('access_key', profile.formKey)
      data.set('subject', draft.subject)
      const reply = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      if (!reply.ok || !(await reply.json()).success) throw new Error('not sent')
      form.reset()
      setState({ step: 'sent' })
    } catch {
      setState({ step: 'failed', draft })
    }
  }

  return (
    <section id="contact" className="contact">
      <div>
        <h2><Mail className="icon" aria-hidden="true" />Let’s work together</h2>
        <p>
          Hiring, or have a project in mind?{' '}
          {profile.formKey ? 'Send me a message here.' : 'Fill in the form, then send it from your email.'}
        </p>
        {address ? (
          <p>
            <a href={`mailto:${address}`}>{address}</a>{' '}
            <button className="button small" type="button" onClick={() => copy('Address', address)}><Copy className="icon" aria-hidden="true" />Copy</button>
          </p>
        ) : (
          <p><button className="button small" type="button" onClick={() => setAddress(email())}><Eye className="icon" aria-hidden="true" />Show my email</button></p>
        )}
      </div>
      <form onSubmit={send}>
        <label>Name<input name="name" required autoComplete="name" /></label>
        <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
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
        {/* Hidden from people. Bots that tick it are ignored. */}
        <input type="checkbox" name="botcheck" className="sr-only" tabIndex={-1} aria-hidden="true" />
        <button className="primary" type="submit" disabled={state.step === 'sending'}>
          <Send className="icon" aria-hidden="true" />
          {!profile.formKey ? 'Open email draft' : state.step === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <div className="status" role="status">
          {state.step === 'sent' && <p>Message sent.</p>}
          {(state.step === 'draft' || state.step === 'failed') && (
            <>
              <p>
                <strong>{state.step === 'failed' ? 'Your message wasn’t sent.' : 'Your message isn’t sent yet.'}</strong>{' '}
                {state.step === 'failed' ? 'Send it another way:' : 'Press send in your email app. If none opened, use one of these:'}
              </p>
              <p className="ways">
                <a className="button small" href={gmail(state.draft)}>Open in Gmail</a>
                <button className="button small" type="button" onClick={() => copy('Message', `To: ${email()}\nSubject: ${state.draft.subject}\n\n${state.draft.body}`)}>Copy message</button>
              </p>
            </>
          )}
          {copied && <p>{copied}</p>}
        </div>
      </form>
    </section>
  )
}
