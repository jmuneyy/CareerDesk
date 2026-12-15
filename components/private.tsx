'use client'
import { FormEvent, useEffect, useState } from 'react'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { Brand } from './brand'
import { DeskApp, Session } from './desk'
import { dateAt, deskSchema } from '@/lib/model'
import { ErrorText, message, request } from './ui'
export function PrivateDesk({ connected }: { connected: boolean }) {
  const [session, start] = useState<Session>(),
    [busy, wait] = useState(connected),
    [register, toggle] = useState(false),
    [error, fail] = useState(''),
    [status, say] = useState('')
  async function load() {
    try {
      const res = await fetch('/api/desk', { cache: 'no-store' })
      if (res.status === 401) return
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      const data = deskSchema.safeParse(json.data)
      if (!data.success) throw new Error('Unable to load workspace data. No records were changed.')
      start({ ...json, data: data.data })
    } catch (e) {
      fail(message(e))
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    if (connected) void load()
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload()
    }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [connected])
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    wait(true)
    fail('')
    say('')
    const form = new FormData(e.currentTarget)
    try {
      const { confirm } = await request('auth', {
        action: register ? 'register' : 'login',
        email: form.get('email'),
        password: form.get('password'),
      })
      if (confirm) {
        say('Check your inbox to confirm your email, then return here and sign in.')
        toggle(false)
      } else await load()
    } catch (e) {
      fail(message(e))
    } finally {
      wait(false)
    }
  }
  if (session) return <DeskApp mode="private" today={dateAt()} session={session} />
  return (
    <main className="auth">
      <div className="auth-top">
        <Brand />
      </div>
      <div className="panel block stack sign-in">
        <span className="eyebrow">
          <LockKeyhole />
          Private workspace
        </span>
        <h1>{register ? 'Create account' : 'Sign in'}</h1>
        {connected ? (
          <>
            <p>
              {register
                ? 'Start with a private, empty workspace.'
                : 'Access your jobs, documents and portfolio.'}
            </p>
            <form className="stack" onSubmit={submit}>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  name="password"
                  required
                  minLength={register ? 10 : 1}
                  maxLength={256}
                  placeholder={register ? 'At least 10 characters' : ''}
                  autoComplete={register ? 'new-password' : 'current-password'}
                />
              </label>
              <ErrorText error={error} />
              {status && <p role="status">{status}</p>}
              <button className="primary" disabled={busy}>
                {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
                <ArrowRight />
              </button>
            </form>
            <button
              className="link"
              onClick={() => {
                toggle(!register)
                fail('')
                say('')
              }}
            >
              {register ? 'Already registered? Sign in' : 'New to Role Trail? Create account'}
            </button>
          </>
        ) : (
          <p>
            This environment is for the demo. Sign in on the production site to use the private
            workspace.
          </p>
        )}
        <hr />
        <a className="link" href="/demo">
          Explore the demo <ArrowRight />
        </a>
      </div>
    </main>
  )
}
