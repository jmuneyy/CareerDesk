'use client'
import { FormEvent, useEffect, useState } from 'react'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { Brand } from './brand'
import { DeskApp, Session } from './desk'
import { dateAt, deskSchema } from '@/lib/model'
import { ErrorText, message, request } from './ui'
import { minimumAge, termsVersion } from '@/lib/access'

export function PrivateDesk({ connected, invite = false }: { connected: boolean; invite?: boolean }) {
  const [session, start] = useState<Session>(),
    [busy, wait] = useState(connected),
    [error, fail] = useState('')
  async function load() {
    try {
      const res = await fetch('/api/desk', { cache: 'no-store' })
      if (res.status === 401) return
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      const data = deskSchema.safeParse(json.data)
      if (!data.success) throw new Error('Unable to load workspace data. No records were changed.')
      if (invite) return location.replace('/app')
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
  }, [connected, invite])
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const button = (e.nativeEvent as SubmitEvent).submitter
    if (invite && (!(button instanceof HTMLButtonElement) || button.name !== 'acceptTerms')) {
      fail('Select Activate workspace to continue.')
      return
    }
    const form = new FormData(e.currentTarget, button)
    wait(true)
    fail('')
    try {
      await request('auth', {
        action: invite ? 'invite' : 'login',
        email: form.get('email'),
        password: form.get('password'),
        ...(invite
          ? { token: form.get('token'), acceptTerms: form.get('acceptTerms') }
          : {}),
      })
      if (invite) location.replace('/app')
      else await load()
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
        <h1>{invite ? 'Accept invitation' : 'Sign in'}</h1>
        <p>
          {invite
            ? 'Enter the email and code from your invitation, then choose a password.'
            : 'Continue to your private job search workspace.'}
        </p>
        <div className="notice">
          We use your email and credentials to manage access. Supabase handles authentication.
          A session cookie keeps you signed in.{' '}
          <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        </div>
        {connected ? (
          <>
            <form className="stack" onSubmit={submit} method="post">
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
              {invite && (
                <label>
                  One-time code
                  <input
                    type="text"
                    name="token"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    pattern="[0-9]{6,10}"
                    maxLength={10}
                  />
                </label>
              )}
              <label>
                {invite ? 'Choose a password' : 'Password'}
                <input
                  type="password"
                  name="password"
                  required
                  minLength={invite ? 10 : 1}
                  maxLength={256}
                  placeholder={invite ? 'At least 10 characters' : ''}
                  autoComplete={invite ? 'new-password' : 'current-password'}
                />
              </label>
              <ErrorText error={error} />
              {invite && (
                <span className="notice" id="activation-terms">
                  By selecting Activate workspace, you confirm you’re at least {minimumAge} and agree
                  to the{' '}
                  <a href="/terms" target="_blank" rel="noopener noreferrer">Terms of Use</a>.
                </span>
              )}
              <button
                type="submit"
                className="primary"
                name={invite ? 'acceptTerms' : undefined}
                value={invite ? termsVersion : undefined}
                aria-describedby={invite ? 'activation-terms' : undefined}
                disabled={busy}
              >
                {busy ? 'Please wait…' : invite ? 'Activate workspace' : 'Sign in'}
                <ArrowRight />
              </button>
            </form>
          </>
        ) : (
          <p>
            This environment is for the demo. Sign in on the production site to use the private
            workspace.
          </p>
        )}
        <a className="link" href={invite ? '/app' : '/invite'}>
          {invite ? 'Already activated? Sign in' : 'Have an invitation? Enter your code'}
        </a>
        {!invite && (
          <small className="notice">
            Our <a href="/terms">updated terms</a> now let invited members aged {minimumAge} and up join.
          </small>
        )}
        <hr />
        <a className="link" href="/demo">
          Explore the demo <ArrowRight />
        </a>
      </div>
    </main>
  )
}
