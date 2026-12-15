'use client'
import { useState, useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe2,
  LayoutGrid,
  LogOut,
  RotateCcw,
  Search,
  Settings2,
  TriangleAlert,
  X,
} from 'lucide-react'
import { Desk, Job, deskSchema } from '@/lib/model'
import { example } from '@/lib/example'
import { Brand, External } from './brand'
import { Jobs, JobActions } from './jobs'
import { JobEditor, Track, Applications } from './editors'
import { Portfolio } from './portfolio'
import { Documents } from './documents'
import { BoardSearch, Settings } from './settings'
import { Modal, message, request } from './ui'
export type Session = { email: string; revision: number; data: Desk; live: string }
type Props = { mode: 'demo' | 'private'; today: string; session?: Session }
const pages = [
  ['Job explorer', Search],
  ['Applications', BriefcaseBusiness],
  ['Documents', FileText],
  ['Portfolio', LayoutGrid],
] as const
type Section = (typeof pages)[number][0]
type Dialog = 'settings' | 'reset' | 'edit' | 'track' | 'remove' | 'search'
const key = 'roletrail.sample.v1'
const previousKey = 'careerdesk.sample.v1'
export function DeskApp({ mode, today, session }: Props) {
  const demo = mode === 'demo'
  const [data, set] = useState(() => session?.data ?? example(new Date(today + 'T12:00:00')))
  const [live, published] = useState(session?.live ?? '')
  const [section, navigate] = useState<Section>('Job explorer'),
    [menu, toggle] = useState(false),
    [dialog, pop] = useState<Dialog>(),
    [target, pick] = useState<Job>()
  const [focus, highlight] = useState<string>(),
    [generation, bump] = useState(0)
  const [toast, tell] = useState(''),
    [failure, fail] = useState(''),
    [saving, wait] = useState(false)
  const revision = useRef(session?.revision ?? 0),
    lock = useRef(false)
  useEffect(() => {
    if (!demo) return
    try {
      const saved = sessionStorage.getItem(key) ?? sessionStorage.getItem(previousKey)
      if (saved) {
        set(deskSchema.parse(JSON.parse(saved)))
        if (sessionStorage.getItem(previousKey) !== null) {
          sessionStorage.setItem(key, saved)
          sessionStorage.removeItem(previousKey)
        }
      }
    } catch {
      tell('Using a fresh demo')
    }
  }, [demo])
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => tell(''), 3400)
      return () => clearTimeout(t)
    }
  }, [toast])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggle(false)
    }
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (document.querySelector('[data-dirty=true]')) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('beforeunload', beforeUnload)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('beforeunload', beforeUnload)
    }
  }, [])
  async function save(next: Desk, note?: string) {
    if (lock.current) return false
    lock.current = true
    wait(true)
    fail('')
    try {
      const parsed = deskSchema.safeParse(next)
      if (!parsed.success)
        throw new Error(
          'Please check ' + parsed.error.issues[0].path.join(' → ') + '. Changes are not saved.',
        )
      if (demo) {
        sessionStorage.setItem(key, JSON.stringify(parsed.data))
      } else {
        const result = await request('desk', { revision: revision.current, data: parsed.data }, 'PUT')
        revision.current = result.revision
      }
      set(parsed.data)
      if (note) tell(note)
      return true
    } catch (e) {
      fail(message(e))
      return false
    } finally {
      lock.current = false
      wait(false)
    }
  }
  function close() {
    pop(undefined)
  }
  const show = (dialog: Dialog, j?: Job) => {
    toggle(false)
    pick(j)
    pop(dialog)
  }
  function go(page: Section, job?: Job) {
    if (
      page !== section &&
      document.querySelector('[data-dirty=true]') &&
      !window.confirm('Leave without saving your changes?')
    )
      return
    navigate(page)
    toggle(false)
    pick(job)
    highlight(undefined)
    window.scrollTo(0, 0)
  }
  const update = (j: Job, note?: string) =>
    save({ ...data, jobs: data.jobs.map((item) => (item.id === j.id ? j : item)) }, note)
  const actions: JobActions = {
    data,
    today,
    update,
    add: () => show('edit'),
    edit: (j) => show('edit', j),
    track: (j) => show('track', j),
    write: (j) => go('Documents', j),
    remove: (j) => show('remove', j),
    settings: () => show('settings'),
    refresh: demo ? undefined : () => show('search'),
  }
  async function signOut() {
    try {
      await request('auth', {}, 'DELETE')
      location.replace('/app')
    } catch (e) {
      fail(message(e))
    }
  }
  async function saveJob(job: Job) {
    if (target) return update(job, 'Job updated')
    if (await save({ ...data, jobs: [job, ...data.jobs] }, 'Job added')) {
      go('Job explorer')
      highlight(job.id)
      bump((n) => n + 1)
      return true
    }
    return false
  }
  return (
    <>
      <header className="navbar">
        <div className="wrap nav-content">
          <Brand />
          <nav aria-label="Workspace">
            {pages.map(([name, Icon]) => (
              <button
                key={name}
                className={section === name ? 'nav-on' : ''}
                aria-current={section === name ? 'page' : undefined}
                onClick={() => go(name)}
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <div className="right-nav">
            <div className="relative">
              <button
                aria-expanded={menu}
                className={demo ? 'demo-pill' : 'account'}
                onClick={() => toggle(!menu)}
              >
                {demo ? (
                  <>
                    <b />
                    Demo<small> mode</small>
                  </>
                ) : (
                  <>
                    <Settings2 />
                    Account
                  </>
                )}
                <ChevronDown />
              </button>
              {menu && (
                <>
                  <button className="scrim" aria-label="Close menu" onClick={() => toggle(false)} />
                  <div className="menu">
                    {demo && <p>Use fictional data only. Edits stay in this tab until you reset the demo.</p>}
                    <button onClick={() => show('settings')}>
                      <Settings2 />
                      Settings
                    </button>
                    {demo ? (
                      <>
                        <External href="/p/demo">
                          <Globe2 />
                          Example portfolio
                        </External>
                        <button onClick={() => show('reset')}>
                          <RotateCcw />
                          Reset demo
                        </button>
                      </>
                    ) : (
                      <button onClick={signOut}>
                        <LogOut />
                        Sign out
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
            {demo && (
              <a href="/app" className="sign-link">
                Sign in <ArrowUpRight />
              </a>
            )}
          </div>
        </div>
      </header>
      {section === 'Job explorer' && <Jobs {...actions} focusId={focus} key={generation} />}
      {section === 'Applications' && <Applications actions={actions} focusId={focus} />}
      {section === 'Documents' && (
        <Documents {...{ data, save, today, demo }} start={target} notify={tell} />
      )}
      {section === 'Portfolio' && (
        <Portfolio {...{ data, save, demo, live }} setLive={published} notify={tell} />
      )}
      {dialog === 'settings' && (
        <Settings {...{ data, save, close, today, demo, signOut }} email={session?.email ?? ''} />
      )}
      {dialog === 'search' && <BoardSearch {...{ data, save, close, today }} />}
      {dialog === 'edit' && <JobEditor job={target} {...{ data, today, close }} save={saveJob} />}
      {dialog === 'track' && target && (
        <Track
          job={target}
          {...{ data, today, close }}
          save={async (j) => {
            if (!(await update(j, 'Application saved'))) return false
            if (section !== 'Applications') {
              go('Applications')
              highlight(j.id)
            }
            return true
          }}
        />
      )}
      {dialog === 'remove' && target && (
        <Modal title="Delete job?" close={close}>
          <p>
            This removes {target.title} at {target.company}, including its notes and application history.
            Documents are kept.
          </p>
          <div className="end">
            <button onClick={close}>Cancel</button>
            <button
              className="danger"
              onClick={async () => {
                if (
                  await save(
                    { ...data, jobs: data.jobs.filter((j) => j.id !== target.id) },
                    'Job deleted',
                  )
                )
                  close()
              }}
            >
              Delete job
            </button>
          </div>
        </Modal>
      )}
      {dialog === 'reset' && (
        <Modal title="Reset demo?" close={close}>
          <p>
            Restore the fictional jobs, applications, documents and portfolio. Your changes to the demo
            will be lost.
          </p>
          <div className="end">
            <button onClick={close}>Cancel</button>
            <button
              className="primary"
              onClick={() => {
                sessionStorage.removeItem(key)
                sessionStorage.removeItem(previousKey)
                set(example(new Date(today + 'T12:00:00')))
                go('Job explorer')
                bump((n) => n + 1)
                close()
                tell('Demo reset')
              }}
            >
              Reset demo
            </button>
          </div>
        </Modal>
      )}
      {saving && (
        <div className="saving" role="status">
          Saving…
        </div>
      )}
      {(toast || failure) && (
        <div role={failure ? 'alert' : 'status'} className={'toast ' + (failure ? 'failed' : '')}>
          {failure ? <TriangleAlert /> : <CheckCircle2 />}
          {failure || toast}
          <button
            className="icon"
            aria-label="Dismiss"
            onClick={() => {
              fail('')
              tell('')
            }}
          >
            <X />
          </button>
        </div>
      )}
      {failure && dialog && (
        <Modal title="Couldn’t save changes" close={() => fail('')}>
          <p className="error">{failure}</p>
          <button onClick={() => fail('')}>Back to edit</button>
        </Modal>
      )}
    </>
  )
}
