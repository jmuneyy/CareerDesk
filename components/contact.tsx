'use client'
import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { topics } from '@/lib/requests'
import { ErrorText, message, request } from './ui'

export function ContactForm() {
  const [busy, wait] = useState(false)
  const [sent, done] = useState(false)
  const [error, fail] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    wait(true)
    fail('')
    try {
      await request('contact', Object.fromEntries(form))
      done(true)
    } catch (reason) {
      fail(message(reason))
    } finally {
      wait(false)
    }
  }

  return (
    <div className="panel block">
      {sent ? (
        <div className="stack" role="status">
          <h2 className="inline"><CheckCircle2 /> Request received</h2>
          <p>
            Your message is in the operator’s private inbox. We may contact you by email to
            confirm your request. No automatic confirmation email is sent.
          </p>
          <a href="/demo">Return to the demo</a>
        </div>
      ) : (
        <form className="stack" method="post" onSubmit={submit}>
          <p className="notice">
            We store your reply email, topic, message and submission time to handle your request.
            Only the operator and authorized service personnel can access this inbox.{' '}
            <a href="/privacy#choices" target="_blank" rel="noreferrer">Read the Privacy Policy</a>
          </p>
          <label>
            Topic
            <select name="topic" defaultValue="" required>
              <option value="" disabled>Choose a topic</option>
              {Object.entries(topics).map(([key, title]) => <option value={key} key={key}>{title}</option>)}
            </select>
          </label>
          <label>
            Reply email
            <input type="email" name="email" autoComplete="email" required maxLength={254} />
          </label>
          <div hidden>
            <label>Leave empty<input tabIndex={-1} name="website" autoComplete="off" /></label>
          </div>
          <label>
            Message
            <textarea rows={5} name="message" required maxLength={1500} aria-describedby="contact-hint" />
          </label>
          <small id="contact-hint">
            Up to 1,500 characters. Leave out passwords, codes, IDs, résumés and sensitive details.
            For a public page, include its URL. For accessibility help, describe the barrier
            and your preferred format.
          </small>
          <ErrorText error={error} />
          <button className="primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send request'} <ArrowRight />
          </button>
        </form>
      )}
    </div>
  )
}
