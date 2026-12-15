'use client'
import { useState, useRef, useMemo, ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Ellipsis,
  EyeOff,
  FilePenLine,
  MapPin,
  Monitor,
  NotebookPen,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Building2,
  ArrowDownUp,
  RefreshCw,
} from 'lucide-react'
import {
  age,
  Job,
  Desk,
  match,
  payStatus,
  salary,
  setups,
  currency,
  stageOf,
  displayDay,
} from '@/lib/model'
import { Logo, External } from './brand'
import { Modal } from './ui'
export type JobActions = {
  data: Desk
  today: string
  update: (job: Job, note?: string) => Promise<boolean>
  add: () => void
  edit: (job: Job) => void
  track: (job: Job) => void
  write: (job: Job) => void
  remove: (job: Job) => void
  refresh?: () => void
  settings: () => void
}
function Save({ job, update }: { job: Job; update: JobActions['update'] }) {
  return (
    <button
      className={'icon save ' + (job.saved ? 'saved' : '')}
      aria-label={(job.saved ? 'Unsave ' : 'Save ') + job.title + ' at ' + job.company}
      title={job.saved ? 'Remove bookmark' : 'Save job'}
      onClick={() =>
        update({ ...job, saved: !job.saved }, job.saved ? 'Removed from saved jobs' : 'Job saved')
      }
    >
      <Bookmark fill={job.saved ? 'currentColor' : 'none'} />
    </button>
  )
}
function Fit({ value }: { value: number | null }) {
  return value === null ? (
    <span className="fit neutral">Unrated</span>
  ) : (
    <span className={'fit ' + (value >= 80 ? '' : value >= 60 ? 'moderate' : 'neutral')}>
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        <circle cx="8" cy="8" r="6" opacity=".23" />
        <circle
          cx="8"
          cy="8"
          r="6"
          pathLength="100"
          strokeDasharray={value + ' 100'}
          strokeLinecap="round"
          transform="rotate(-90 8 8)"
        />
      </svg>
      {value}% fit
    </span>
  )
}
function Inline({ children }: { children: ReactNode }) {
  return <span className="inline">{children}</span>
}
function Detail({ job, actions, back }: { job: Job; actions: JobActions; back: () => void }) {
  const { update, data, today, edit, write, track, remove } = actions
  const [tab, setTab] = useState('Overview'),
    [notes, setNotes] = useState(job.notes),
    [menu, setMenu] = useState(false)
  const { score, has, gaps } = match(job, data.skills)
  const pay = payStatus(job, data.floor)
  const setup = job.setup === 'Remote' ? Monitor : job.setup === 'Hybrid' ? Building2 : MapPin
  const WorkIcon = setup
  const skillList = (values: string[]) => (
    <div className="chips">
      {values.length ? (
        values.map((s) => (
          <span className={has(s) ? 'skill known' : 'skill'} key={s}>
            {has(s) && <Check />}
            {s}
          </span>
        ))
      ) : (
        <span className="muted">No skills listed</span>
      )}
    </div>
  )
  return (
    <article className="panel job-detail">
      <button className="link mobile back" onClick={back}>
        <ArrowLeft /> Back to jobs
      </button>
      <div className="detail-pad">
        <div className="spread top">
          <div className="company">
            <Logo job={job} size={52} />
            <div>
              <h2>{job.title}</h2>
              <div className="line">
                <strong>{job.company}</strong>
                <i />{' '}
                <span>{job.posted ? 'Posted ' + age(job.posted, today) : 'Posting date unknown'}</span>
              </div>
            </div>
          </div>
          <div className="tools">
            <Save job={job} update={update} />
            <div className="relative">
              <button
                className="icon"
                aria-label="Job options"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                <Ellipsis />
              </button>
              {menu && (
                <>
                  <button
                    className="scrim"
                    aria-label="Dismiss options"
                    onClick={() => setMenu(false)}
                  />
                  <div className="menu" onClick={() => setMenu(false)}>
                    <button onClick={() => edit(job)}>
                      <Pencil />
                      Edit job
                    </button>
                    <button
                      onClick={() =>
                        update(
                          { ...job, hidden: !job.hidden },
                          job.hidden ? 'Job restored' : 'Job hidden',
                        )
                      }
                    >
                      <EyeOff />
                      {job.hidden ? 'Restore job' : 'Hide job'}
                    </button>
                    <button className="danger" onClick={() => remove(job)}>
                      <Trash2 />
                      Delete job
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="facts">
          <Inline>
            <WorkIcon />
            {job.setup}
            {job.location ? ' · ' + job.location : ''}
          </Inline>
          <Inline>
            <BriefcaseBusiness />
            {job.type}
          </Inline>
          <Inline>
            <CircleDollarSign />
            {salary(job, true)}
          </Inline>
        </div>
        <div className="actions">
          <button className="primary" onClick={() => track(job)}>
            <Plus />
            Track application
          </button>
          <button onClick={() => write(job)}>
            <FilePenLine />
            Create document
          </button>
          {job.url && (
            <External className="link original" href={job.url}>
              View posting <ArrowUpRight />
            </External>
          )}
        </div>
      </div>
      <div className="tabs">
        {['Overview', 'Fit analysis', 'Notes'].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            className={tab === t ? 'active' : ''}
            onClick={() => setTab(t)}
          >
            {t}
            {t === 'Notes' && job.notes && <b className="dot" />}
          </button>
        ))}
      </div>
      <div className="detail-pad detail-body">
        {tab === 'Overview' ? (
          <>
            <button className="fit-summary" onClick={() => setTab('Fit analysis')}>
              <span
                className="fit-gauge"
                style={{ background: 'conic-gradient(var(--green) ' + (score ?? 0) + '%, #d2e6dd 0)' }}
              >
                <b>
                  {score ?? '–'}
                  {score !== null && <small>%</small>}
                </b>
              </span>
              <span className="grow">
                <strong>
                  {score === null
                    ? 'Fit not rated'
                    : score >= 85
                      ? 'Strong match'
                      : score >= 65
                        ? 'Good match'
                        : 'Partial match'}
                </strong>
                <small>
                  {!job.required.length
                    ? 'Review the role to identify required skills.'
                    : gaps.length
                      ? gaps.length + ' of ' + job.required.length + ' required skills need evidence.'
                      : 'You meet all ' + job.required.length + ' required skills.'}
                </small>
              </span>
              <span className="see">
                View analysis <ArrowUpRight />
              </span>
            </button>
            <h3>About the role</h3>
            <p className="prose">
              {job.description || 'No description yet. Edit this job to add the posting.'}
            </p>
            <h3>Required skills</h3>
            {skillList(job.required)}
            {!!job.preferred.length && (
              <>
                <h3>Preferred skills</h3>
                {skillList(job.preferred)}
              </>
            )}
            <h3>
              Base salary{' '}
              <span className={'tag ' + (pay === 'Meets floor' ? 'good' : 'warn')}>{pay}</span>
            </h3>
            <p>
              {salary(job)} · Your floor is {currency(data.floor)}
            </p>
            <blockquote>{job.evidence || 'No salary excerpt provided.'}</blockquote>
            <p className="muted">
              Source: {job.source}
              {job.req ? ' · ' + job.req : ''}
            </p>
            {!!job.snapshots.length && (
              <details>
                <summary>Posting history ({job.snapshots.length})</summary>
                {job.snapshots.map((s, i) => (
                  <p key={i} className="prose">
                    Before {displayDay(s.date)} · {s.location} · {s.evidence}
                    {'\n'}
                    {s.description}
                  </p>
                ))}
              </details>
            )}
          </>
        ) : tab === 'Fit analysis' ? (
          <>
            <div className="spread">
              <h3>Skill match</h3>
              <Fit value={score} />
            </div>
            <p>
              Each required skill counts twice as much as a preferred skill. Matches use the skills in
              your{' '}
              <button className="link" onClick={actions.settings}>
                settings
              </button>
              .
            </p>
            <h3>Required</h3>
            {skillList(job.required)}
            <h3>Preferred</h3>
            {skillList(job.preferred)}
            <h3>Evidence to review</h3>
            <p>
              {[...gaps, ...job.preferred.filter((s) => !has(s))].join(', ') ||
                'No gaps found in the skills listed.'}{' '}
              {!job.required.length && 'Add required skills from the full posting to assess your fit.'}
            </p>
            <h3>Base salary · {pay}</h3>
            <p>
              {salary(job)} against your {currency(data.floor)} annual floor.
            </p>
            <blockquote>
              {job.evidence ||
                'No employer excerpt yet. Verify base pay before relying on this listing.'}
            </blockquote>
            <h3>Location</h3>
            <p>
              {job.location || 'Unspecified'} · {job.setup}.{' '}
              {job.setup === 'Remote'
                ? 'Check state eligibility before applying.'
                : 'Confirm required office days and commute.'}
            </p>
          </>
        ) : (
          <>
            <label>
              Private notes
              <textarea
                rows={7}
                data-dirty={notes !== job.notes ? 'true' : undefined}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={12000}
                placeholder="Questions for the recruiter, interview prep, or next steps…"
              />
            </label>
            <button
              className="primary"
              disabled={notes === job.notes}
              onClick={() => update({ ...job, notes }, 'Notes saved')}
            >
              <NotebookPen />
              Save notes
            </button>
          </>
        )}
      </div>
    </article>
  )
}
const defaults = { setup: 'All', pay: 'All', minFit: 0, location: '', type: 'All' }
export function Jobs(actions: JobActions & { focusId?: string }) {
  const { data, today, update, add } = actions
  const [query, search] = useState(''),
    [filter, filterBy] = useState(defaults),
    [draft, change] = useState(defaults),
    [open, show] = useState(false)
  const [view, setView] = useState('All jobs'),
    [sort, order] = useState(actions.focusId ? 'Newest' : 'Best fit'),
    [selected, select] = useState(actions.focusId),
    [single, showOne] = useState(!!actions.focusId)
  const scroll = useRef(0)
  const ranked = useMemo(
    () => data.jobs.filter((j) => !stageOf(j)).map((j) => ({ j, score: match(j, data.skills).score })),
    [data],
  )
  const pool = ranked.filter(
    ({ j, score }) =>
      (filter.setup === 'All' || j.setup === filter.setup) &&
      (!filter.location || j.location.toLowerCase().includes(filter.location.toLowerCase())) &&
      (filter.pay === 'All' || payStatus(j, data.floor) === filter.pay) &&
      (!filter.minFit || (score ?? 0) >= filter.minFit) &&
      (filter.type === 'All' || j.type === filter.type) &&
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((q) =>
          [j.title, j.company, j.location, ...j.required, ...j.preferred, j.description]
            .join(' ')
            .toLowerCase()
            .includes(q),
        ),
  )
  const views = [
    ['All jobs', pool.filter(({ j }) => !j.hidden)],
    ['Saved', pool.filter(({ j }) => j.saved && !j.hidden)],
    ['Hidden', pool.filter(({ j }) => j.hidden)],
  ] as const
  const currentView = view === 'Hidden' && !ranked.some(({ j }) => j.hidden) ? 'All jobs' : view
  const jobs = (views.find(([name]) => name === currentView)?.[1] ?? []).sort((a, b) =>
    sort === 'Newest'
      ? b.j.posted.localeCompare(a.j.posted)
      : sort === 'Highest pay'
        ? (b.j.min ?? -1) - (a.j.min ?? -1)
        : (b.score ?? -1) - (a.score ?? -1),
  )
  const job = jobs.find(({ j }) => j.id === selected)?.j ?? jobs[0]?.j
  const activeFilters = Object.entries(filter).filter(
    ([k, v]) => v !== defaults[k as keyof typeof defaults],
  ).length
  function reset() {
    search('')
    filterBy(defaults)
    setView('All jobs')
    select(undefined)
    showOne(false)
  }
  return (
    <div className={single && job ? 'single' : ''}>
      <section className="hero">
        <div className="wrap intro">
          <div>
            <h1>Job explorer</h1>
            <p>
              {actions.refresh
                ? 'Your private job queue, matches and notes.'
                : 'Fictional jobs. Demo edits stay in this tab.'}
            </p>
          </div>
          <div className="searchbar">
            <div className="query">
              <Search />
              <input
                type="search"
                aria-label="Search jobs"
                placeholder="Search by title, company, or skill"
                value={query}
                onChange={(e) => {
                  search(e.target.value)
                  select(undefined)
                }}
              />
            </div>
            <div className="divider" />
            <div className="selector setup">
              <MapPin />
              <select
                aria-label="Work arrangement"
                value={filter.setup}
                onChange={(e) => {
                  filterBy({ ...filter, setup: e.target.value })
                  select(undefined)
                }}
              >
                <option value="All">All work types</option>
                {setups.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <ChevronDown />
            </div>
            <div className="divider" />
            <button
              className="flat filters"
              onClick={() => {
                change(filter)
                show(true)
              }}
            >
              <SlidersHorizontal />
              Filters{activeFilters > 0 && <small>{activeFilters}</small>}
            </button>
            <button className="primary add" onClick={add}>
              <Plus />
              Add job
            </button>
          </div>
        </div>
      </section>
      <main className="wrap jobs-grid">
        <section className="list-pane">
          <div className="list-head spread">
            <div className="switcher">
              {views.map(([name, items]) =>
                name === 'Hidden' && !ranked.some(({ j }) => j.hidden) ? null : (
                  <button
                    className={currentView === name ? 'selected' : ''}
                    key={name}
                    aria-label={name}
                    aria-pressed={currentView === name}
                    onClick={() => {
                      setView(name)
                      select(undefined)
                    }}
                  >
                    {name === 'Hidden' ? <EyeOff /> : name}
                    <span>{items.length}</span>
                  </button>
                ),
              )}
            </div>
            <div className="selector sort">
              <ArrowDownUp />
              <select
                aria-label="Sort jobs"
                value={sort}
                onChange={(e) => {
                  order(e.target.value)
                  select(undefined)
                }}
              >
                <option>Best fit</option>
                <option>Newest</option>
                <option>Highest pay</option>
              </select>
              <ChevronDown />
            </div>
          </div>
          {actions.refresh && (
            <div className="board-action">
              <button className="link" onClick={actions.refresh}>
                <RefreshCw />
                Search job boards
              </button>
              <button className="link" onClick={actions.settings}>
                Manage sources
              </button>
            </div>
          )}
          {data.search && (
            <p className="run">
              {displayDay(data.search.date)} · {data.search.added} added
              {data.search.errors.length > 0 && (
                <span className="error"> · Failed: {data.search.errors.join(', ')}</span>
              )}
            </p>
          )}
          <div className="role-list">
            {jobs.map(({ j, score }) => (
              <div key={j.id} className={'job-card ' + (job?.id === j.id ? 'current' : '')}>
                <button
                  className="job-pick"
                  aria-pressed={job?.id === j.id}
                  onClick={() => {
                    scroll.current = window.scrollY
                    select(j.id)
                    showOne(true)
                    if (innerWidth < 800) window.scrollTo({ top: 0 })
                  }}
                >
                  <span className="company">
                    <Logo job={j} />
                    <span>
                      <strong>{j.title}</strong>
                      <span className="line">
                        {j.company}
                        <i />
                        {age(j.posted, today)}
                      </span>
                    </span>
                  </span>
                  <span className="card-bottom">
                    <Inline>
                      <MapPin />
                      {j.setup === 'Remote' ? 'Remote' : j.location || j.setup}
                    </Inline>
                    <Inline>
                      <CircleDollarSign />
                      {salary(j, true)}
                    </Inline>
                    <Fit value={score} />
                  </span>
                </button>
                <Save job={j} update={update} />
              </div>
            ))}
          </div>
          {!jobs.length && (
            <div className="panel empty">
              <Search />
              <h3>{ranked.length ? 'No jobs match' : 'Your job list is ready'}</h3>
              <p>
                {ranked.length
                  ? 'Try a different title or clear your filters.'
                  : 'Add a role or search your configured boards.'}
              </p>
              <button onClick={ranked.length ? reset : add}>
                {ranked.length ? 'Clear filters' : 'Add a job'}
              </button>
            </div>
          )}
        </section>
        {job ? (
          <Detail
            key={job.id}
            job={job}
            actions={actions}
            back={() => {
              showOne(false)
              requestAnimationFrame(() => window.scrollTo({ top: scroll.current }))
            }}
          />
        ) : (
          <div className="panel empty blank">
            <BriefcaseBusiness />
            <h2>Job details</h2>
            <p>Select a job to review your fit, check pay or start an application.</p>
          </div>
        )}
      </main>
      {open && (
        <Modal title="Filter jobs" close={() => show(false)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              filterBy(draft)
              show(false)
              select(undefined)
            }}
          >
            <label>
              Location
              <input
                value={draft.location}
                placeholder="City, state or country"
                onChange={(e) => change({ ...draft, location: e.target.value })}
              />
            </label>
            <div className="two">
              <label>
                Work arrangement
                <select
                  value={draft.setup}
                  onChange={(e) => change({ ...draft, setup: e.target.value })}
                >
                  {['All', ...setups].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Employment type
                <select value={draft.type} onChange={(e) => change({ ...draft, type: e.target.value })}>
                  {['All', ...new Set(data.jobs.map((j) => j.type))].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Annual base pay · {currency(data.floor)} floor
              <select value={draft.pay} onChange={(e) => change({ ...draft, pay: e.target.value })}>
                {['All', 'Meets floor', 'Below floor', 'Unverified'].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Minimum skill fit · {draft.minFit}%
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={draft.minFit}
                onChange={(e) => change({ ...draft, minFit: +e.target.value })}
              />
            </label>
            <div className="spread">
              <button type="button" onClick={() => change(defaults)}>
                Reset
              </button>
              <button className="primary">Apply filters</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
