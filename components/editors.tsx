'use client'
import { FormEvent, useState } from 'react'
import { ArrowUpRight, CalendarClock, Check, ChevronRight, Plus, Trash2 } from 'lucide-react'
import {
  Job,
  Desk,
  blankJob,
  jobSchema,
  setups,
  list,
  sameJob,
  stages,
  Stage,
  stageOf,
  displayDay,
  active,
} from '@/lib/model'
import { ErrorText, Modal } from './ui'
import { External, Logo } from './brand'
import type { JobActions } from './jobs'

type EditorProps = {
  job?: Job
  data: Desk
  today: string
  close: () => void
  save: (j: Job) => Promise<boolean>
}
export function JobEditor({ job, data, today, close, save }: EditorProps) {
  const [error, setError] = useState('')
  const value = job ?? { ...blankJob(), posted: today }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (name: string) => String(f.get(name) ?? '').trim()
    const result = jobSchema.safeParse({
      ...value,
      ...Object.fromEntries(f),
      id: job?.id ?? crypto.randomUUID(),
      min: get('min') ? Number(get('min')) : null,
      max: get('max') ? Number(get('max')) : null,
      required: list(get('required')),
      preferred: list(get('preferred')),
    })
    if (!result.success) {
      setError(
        'Check your entries. Use a complete web address and make sure minimum pay is less than or equal to maximum pay.',
      )
      return
    }
    if (data.jobs.some((other) => other.id !== job?.id && sameJob(result.data, other))) {
      setError('This posting already exists. Check your jobs, hidden roles or applications.')
      return
    }
    if (await save(result.data)) close()
  }
  return (
    <Modal title={job ? 'Edit job' : 'Add job'} close={close} wide>
      <form onSubmit={submit} className="stack">
        <div className="two">
          <label>
            Job title
            <input
              name="title"
              defaultValue={value.title}
              required
              maxLength={180}
              autoFocus
              placeholder="Senior Product Designer"
            />
          </label>
          <label>
            Company
            <input
              name="company"
              required
              defaultValue={value.company}
              maxLength={180}
              placeholder="Company name"
            />
          </label>
        </div>
        <label>
          Posting URL
          <input name="url" type="url" placeholder="https://" defaultValue={value.url} />
        </label>
        <div className="two">
          <label>
            Work arrangement
            <select name="setup" defaultValue={value.setup}>
              {setups.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Location
            <input name="location" placeholder="City or region" defaultValue={value.location} />
          </label>
          <label>
            Employment type
            <select name="type" defaultValue={value.type}>
              {[
                ...new Set([
                  'Full-time',
                  'Part-time',
                  'Contract',
                  'Internship',
                  'Temporary',
                  value.type,
                ]),
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Posted on
            <input name="posted" defaultValue={value.posted} type="date" />
          </label>
          <label>
            Annual base minimum ($)
            <input
              name="min"
              min="0"
              type="number"
              placeholder="Unknown"
              defaultValue={value.min ?? ''}
            />
          </label>
          <label>
            Annual base maximum ($)
            <input
              name="max"
              min="0"
              type="number"
              placeholder="Unknown"
              defaultValue={value.max ?? ''}
            />
          </label>
        </div>
        <label>
          Pay evidence
          <input
            name="evidence"
            maxLength={1500}
            defaultValue={value.evidence}
            placeholder="Paste the employer’s base salary statement"
          />
        </label>
        <label>
          Job description
          <textarea rows={4} name="description" maxLength={20000} defaultValue={value.description} />
        </label>
        <label>
          Required skills
          <input
            name="required"
            defaultValue={value.required.join(', ')}
            placeholder="Separate skills with commas"
          />
        </label>
        <label>
          Preferred skills
          <input
            name="preferred"
            defaultValue={value.preferred.join(', ')}
            placeholder="Separate skills with commas"
          />
        </label>
        <label>
          Requisition ID
          <input name="req" maxLength={180} defaultValue={value.req} />
        </label>
        <ErrorText error={error} />
        <div className="end">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary">{job ? 'Save changes' : 'Add job'}</button>
        </div>
      </form>
    </Modal>
  )
}
export function Track({ job, data, today, close, save }: EditorProps & { job: Job }) {
  const [stage, set] = useState<Stage>(stageOf(job) ?? 'Preparing')
  const [busy, wait] = useState(false)
  const docs = data.docs.filter((d) => d.jobId === job.id)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const event = {
      stage,
      date: String(f.get('date')),
      note: String(f.get('note')),
      versions: f.getAll('versions').map(String),
    }
    wait(true)
    if (
      await save({
        ...job,
        events: [...job.events, event],
        followUp: String(f.get('followUp') ?? ''),
        hidden: false,
      })
    )
      close()
    wait(false)
  }
  return (
    <Modal title={job.events.length ? 'Update application' : 'Track application'} close={close}>
      <div className="company">
        <Logo job={job} />
        <div>
          <strong>{job.title}</strong>
          <p>{job.company}</p>
        </div>
      </div>
      <form className="stack" onSubmit={submit}>
        <label>
          Stage
          <select value={stage} onChange={(e) => set(e.target.value as Stage)}>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="two">
          <label>
            Stage date
            <input type="date" name="date" defaultValue={today} />
          </label>
          <label>
            Follow up on
            <input type="date" name="followUp" defaultValue={job.followUp} />
          </label>
        </div>
        <label>
          Private update
          <textarea
            rows={3}
            name="note"
            maxLength={3000}
            placeholder="People, feedback, or next steps"
          />
        </label>
        {stage === 'Applied' && (
          <>
            {!!docs.length && (
              <fieldset>
                <legend>Submitted versions</legend>
                {docs.map((d) => (
                  <label className="check" key={d.id}>
                    <input
                      type="checkbox"
                      name="versions"
                      value={d.title + ' · v' + d.versions.length}
                    />
                    {d.title} · v{d.versions.length}
                  </label>
                ))}
              </fieldset>
            )}
            <label className="check">
              <input type="checkbox" required />I submitted this application directly.
            </label>
          </>
        )}
        <p className="hint">
          This updates your tracker. Role Trail never submits an application for you.
        </p>
        <button disabled={busy} className="primary">
          <Check />
          {job.events.length ? 'Save update' : 'Start tracking'}
        </button>
      </form>
    </Modal>
  )
}
export function Applications({ actions, focusId }: { actions: JobActions; focusId?: string }) {
  const { data, track, write, today, edit, remove } = actions
  const [status, filter] = useState('All'),
    [query, search] = useState(''),
    [chosen, choose] = useState(focusId ?? '')
  const all = data.jobs.filter((j) => stageOf(j))
  const due = (j: Job) => j.followUp && j.followUp <= today && active(j)
  const shown = all
    .filter(
      (j) =>
        (status === 'All' || (status === 'Follow-ups' && due(j)) || stageOf(j) === status) &&
        (j.title + ' ' + j.company).toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => (a.followUp || 'z').localeCompare(b.followUp || 'z'))
  const job = shown.find((j) => j.id === chosen) ?? shown[0]
  return (
    <main className="wrap page">
      <div className="page-heading">
        <div>
          <h1>Applications</h1>
          <p>
            {all.length} tracked · {all.filter((j) => stageOf(j) === 'Interview').length} interviewing ·{' '}
            {all.filter(due).length} follow-ups due
          </p>
        </div>
        <button className="primary" onClick={actions.add}>
          <Plus />
          Add job
        </button>
      </div>
      <div className="columns">
        <section className="stack">
          <div className="two">
            <input
              type="search"
              aria-label="Search applications"
              placeholder="Search applications"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select aria-label="Filter by stage" value={status} onChange={(e) => filter(e.target.value)}>
              {['All', 'Follow-ups', ...stages].map((s) => (
                <option value={s} key={s}>
                  {s === 'All' ? 'All stages' : s}
                </option>
              ))}
            </select>
          </div>
          {shown.map((j) => (
            <button
              key={j.id}
              className={'app-row ' + (job?.id === j.id ? 'current' : '')}
              onClick={() => {
                choose(j.id)
                if (innerWidth < 800) document.querySelector('#history')?.scrollIntoView()
              }}
            >
              <Logo job={j} />
              <span className="grow">
                <strong>{j.title}</strong>
                <small>{j.company}</small>
              </span>
              <span className="tag">{stageOf(j)}</span>
              <ChevronRight />
            </button>
          ))}
          {!shown.length && (
            <div className="panel empty">
              <CalendarClock />
              <h3>No applications here</h3>
              <p>Track a job from the explorer, or change your filters.</p>
            </div>
          )}
        </section>
        {job && (
          <article className="panel block stack" id="history">
            <div className="company">
              <Logo job={job} size={50} />
              <div>
                <h2>{job.title}</h2>
                <p>
                  {job.company} · {job.setup}
                </p>
              </div>
            </div>
            {job.followUp && (
              <p className="inline">
                <CalendarClock />
                {due(job) ? 'Follow-up due' : 'Follow up'} · {displayDay(job.followUp)}
              </p>
            )}
            <div className="actions">
              <button className="primary" onClick={() => track(job)}>
                Update stage
              </button>
              <button onClick={() => write(job)}>Create document</button>
              {job.url && (
                <External className="link" href={job.url}>
                  View posting <ArrowUpRight />
                </External>
              )}
            </div>
            {job.notes && (
              <>
                <h3>Private notes</h3>
                <p className="prose">{job.notes}</p>
              </>
            )}
            <h3>History</h3>
            <ol className="timeline">
              {[...job.events].reverse().map((event, i) => (
                <li key={i}>
                  <div className="spread">
                    <strong>{event.stage}</strong>
                    <small>{displayDay(event.date)}</small>
                  </div>
                  <p className="prose">{event.note}</p>
                  {event.versions.map((v) => (
                    <small key={v}>{v}</small>
                  ))}
                </li>
              ))}
            </ol>
            <details>
              <summary>Job details</summary>
              <p className="prose">{job.description}</p>
              <button onClick={() => edit(job)}>Edit job</button>
            </details>
            <div className="spread">
              <button
                className="link"
                onClick={() =>
                  actions.update({ ...job, events: [], followUp: '' }, 'Returned to explorer')
                }
                disabled={job.events.length !== 1 || stageOf(job) !== 'Preparing'}
                title="Only new drafts can return to the explorer"
              >
                Return draft to jobs
              </button>
              <button className="link danger" onClick={() => remove(job)}>
                <Trash2 />
                Delete
              </button>
            </div>
          </article>
        )}
      </div>
    </main>
  )
}
