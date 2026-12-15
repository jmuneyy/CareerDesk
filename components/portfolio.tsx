'use client'
import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowLeft,
  Copy,
  Eye,
  ExternalLink,
  Globe2,
  Mail,
  MapPin,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react'
import { Desk, Draft, Publication, forPublication, draftSchema, slugSchema, list } from '@/lib/model'
import { Brand, External } from './brand'
import { Modal, ErrorText, request, message } from './ui'

export function EmployerPage({
  profile: p,
  preview = false,
  demo = false,
}: {
  profile: Publication
  preview?: boolean
  demo?: boolean
}) {
  return (
    <div className="employer">
      {!preview && (
        <header className="public-nav wrap">
          <Brand />
          {demo && <span className="tag">Fictional profile</span>}
          <div className="actions">
            <a className="link" href="/demo">
              Explore the demo <ArrowUpRight />
            </a>
            <button className="icon" aria-label="Print portfolio" onClick={() => window.print()}>
              <Printer />
            </button>
          </div>
        </header>
      )}
      <section className="profile-hero">
        <div className="folio-wrap">
          <span className="eyebrow">{p.headline}</span>
          <h1>{p.name}</h1>
          {p.location && (
            <span className="inline">
              <MapPin />
              {p.location}
            </span>
          )}
        </div>
      </section>
      <div className="folio-wrap folio-main">
        {p.about && <p className="about prose">{p.about}</p>}
        {!!p.skills.length && (
          <div className="chips">
            {p.skills.map((s) => (
              <span className="skill" key={s}>
                {s}
              </span>
            ))}
          </div>
        )}
        {(p.email || p.linkedin || p.website) && (
          <div className="actions">
            {p.email && (
              <a className="button primary" href={'mailto:' + p.email}>
                <Mail />
                Get in touch
              </a>
            )}
            {p.linkedin && (
              <External className="button" href={p.linkedin}>
                LinkedIn <ArrowUpRight />
              </External>
            )}
            {p.website && (
              <External className="button" href={p.website}>
                Website <ArrowUpRight />
              </External>
            )}
          </div>
        )}
        {!!p.projects.length && (
          <>
            <h2>Selected work</h2>
            {p.projects.map((project, i) => (
              <article key={i} className="project">
                <b>{String(i + 1).padStart(2, '0')}</b>
                <div className="grow">
                  <h3>{project.title}</h3>
                  <p className="prose">{project.summary}</p>
                  {project.url && (
                    <External className="link" href={project.url}>
                      View project <ArrowUpRight />
                    </External>
                  )}
                </div>
              </article>
            ))}
          </>
        )}
        {!preview && (
          <div className="portfolio-credit">
            <span>Built with Role Trail</span>
            <a className="link" href="/demo">
              Try Role Trail <ArrowUpRight />
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

type Props = {
  data: Desk
  save: (d: Desk, note?: string) => Promise<boolean>
  demo: boolean
  live: string
  setLive: (v: string) => void
  notify: (s: string) => void
}
export function Portfolio({ data, save, demo, live, setLive, notify }: Props) {
  const [draft, set] = useState(data.profile),
    [skills, skillsText] = useState(draft.skills.join(', ')),
    [preview, show] = useState<Publication>(),
    [error, fail] = useState(''),
    [busy, wait] = useState(false),
    [confirm, ask] = useState(false)
  function patch(d: Partial<Draft>) {
    set({ ...draft, ...d })
    fail('')
  }
  function project(i: number, changes: Partial<Draft['projects'][number]>) {
    patch({ projects: draft.projects.map((p, n) => (n === i ? { ...p, ...changes } : p)) })
  }
  function check(publish = false) {
    fail('')
    const result = draftSchema.safeParse({ ...draft, skills: list(skills) })
    if (!result.success) {
      const issue = result.error.issues[0]
      fail(
        'Please check ' +
          issue.path.join(' → ') +
          '. Use a full https:// link, a valid email or a nonempty project title.',
      )
      return
    }
    if (publish) {
      if (!result.data.name || !result.data.headline) {
        fail('Enter your name and headline first.')
        return
      }
      if (!slugSchema.safeParse(result.data.slug).success) {
        fail('Choose an address with 3–48 lowercase letters, numbers or hyphens. “demo” is reserved.')
        return
      }
    }
    return result.data
  }
  async function publish() {
    if (!preview || busy || demo) return
    wait(true)
    fail('')
    try {
      const profile = check(true)
      if (!profile || !(await save({ ...data, profile }))) {
        show(undefined)
        return
      }
      set(profile)
      skillsText(profile.skills.join(', '))
      await request('portfolio', { slug: profile.slug, profile: preview })
      setLive(profile.slug)
      show(undefined)
      notify('Portfolio published')
    } catch (e) {
      fail(message(e))
    } finally {
      wait(false)
    }
  }
  async function withdraw() {
    wait(true)
    try {
      await request('portfolio', {}, 'DELETE')
      setLive('')
      notify('Portfolio unpublished')
      ask(false)
    } catch (e) {
      fail(message(e))
    } finally {
      wait(false)
    }
  }
  const toggle = (
    field:
      | 'includeLocation'
      | 'includeEmail'
      | 'includeLinkedin'
      | 'includeWebsite'
      | 'includeSkills'
      | 'includeAbout',
  ) => (
    <label className="check">
      <input
        type="checkbox"
        checked={draft[field]}
        onChange={(e) => patch({ [field]: e.target.checked })}
      />
      Show on portfolio
    </label>
  )
  const path = '/p/' + (demo ? 'demo' : live)
  const outputs = [
    ['location', 'Location', 'includeLocation'],
    ['email', 'Email', 'includeEmail'],
    ['linkedin', 'LinkedIn URL', 'includeLinkedin'],
    ['website', 'Website', 'includeWebsite'],
  ] as const
  return (
    <main
      className="wrap page"
      data-dirty={
        JSON.stringify(draft) !== JSON.stringify(data.profile) ||
        skills !== data.profile.skills.join(', ')
          ? 'true'
          : undefined
      }
    >
      <div className="page-heading">
        <div>
          <h1>Portfolio</h1>
          <p>Choose what employers can see. Draft edits stay private until you publish.</p>
        </div>
        <div className="actions">
          <button
            onClick={async () => {
              const profile = check()
              if (profile && (await save({ ...data, profile }, 'Draft saved'))) {
                set(profile)
                skillsText(profile.skills.join(', '))
              }
            }}
          >
            Save draft
          </button>
          <button
            className="primary"
            onClick={() => {
              fail('')
              const v = check(true)
              if (v) show(forPublication(v))
            }}
          >
            <Eye />
            Preview{!demo ? ' & publish' : ''}
          </button>
        </div>
      </div>
      <ErrorText error={error} />
      <div className="columns portfolio-columns">
        <section className="panel block stack">
          <h2>Profile</h2>
          <div className="two">
            <label>
              Display name
              <input
                maxLength={180}
                value={draft.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            <label>
              Professional headline
              <input
                value={draft.headline}
                maxLength={180}
                onChange={(e) => patch({ headline: e.target.value })}
              />
            </label>
          </div>
          <div>
            <label>
              About
              <textarea
                value={draft.about}
                rows={4}
                maxLength={2500}
                onChange={(e) => patch({ about: e.target.value })}
              />
            </label>
            {toggle('includeAbout')}
          </div>
          <div>
            <label>
              Public skills
              <input
                value={skills}
                placeholder="Separate skills with commas"
                onChange={(e) => skillsText(e.target.value)}
              />
            </label>
            {toggle('includeSkills')}
          </div>
          <div className="two">
            {outputs.map(([key, label, field]) => (
              <div key={key}>
                <label>
                  {label}
                  <input value={draft[key]} onChange={(e) => patch({ [key]: e.target.value })} />
                </label>
                {toggle(field)}
              </div>
            ))}
          </div>
        </section>
        <div className="stack">
          <section className="panel block stack">
            <h2>Share with employers</h2>
            {demo ? (
              <p>
                The demo uses fictional data. Preview your changes here, or open the original example.
                Only a private workspace can publish.
              </p>
            ) : (
              <>
                <label>
                  Portfolio address
                  <span className="address">
                    /p/
                    <input
                      aria-label="Portfolio address"
                      placeholder="your-name"
                      value={draft.slug}
                      onChange={(e) => patch({ slug: e.target.value.toLowerCase() })}
                    />
                  </span>
                </label>
                <small>
                  {live
                    ? 'Republishing at a different address will retire your previous link.'
                    : 'Your draft is private. Anyone can read a published portfolio.'}
                </small>
              </>
            )}
            {(live || demo) && (
              <div className="actions">
                <External className="link" href={path}>
                  {demo ? 'Example portfolio' : path}
                  <ExternalLink />
                </External>
                <button
                  aria-label="Copy portfolio link"
                  className="icon"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(location.origin + path)
                      notify('Link copied')
                    } catch {
                      notify('Open the page to copy its address')
                    }
                  }}
                >
                  <Copy />
                </button>
                {!demo && (
                  <button className="link danger" onClick={() => ask(true)}>
                    Unpublish
                  </button>
                )}
              </div>
            )}
          </section>
          <section className="panel block stack">
            <div className="spread">
              <h2>Projects</h2>
              <button
                disabled={draft.projects.length >= 16}
                onClick={() =>
                  patch({
                    projects: [
                      ...draft.projects,
                      { id: crypto.randomUUID(), title: '', summary: '', url: '', selected: false },
                    ],
                  })
                }
              >
                <Plus />
                Add project
              </button>
            </div>
            {!draft.projects.length && (
              <p>Add a case study or a project link, then select it to include it on your page.</p>
            )}
            {draft.projects.map((p, i) => (
              <div className="project-edit stack" key={p.id}>
                <label>
                  Project title
                  <input value={p.title} onChange={(e) => project(i, { title: e.target.value })} />
                </label>
                <label>
                  Description
                  <textarea
                    value={p.summary}
                    maxLength={1000}
                    rows={3}
                    onChange={(e) => project(i, { summary: e.target.value })}
                  />
                </label>
                <label>
                  Project URL
                  <input
                    value={p.url}
                    onChange={(e) => project(i, { url: e.target.value })}
                    placeholder="https://"
                  />
                </label>
                <div className="spread">
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={p.selected}
                      onChange={(e) => project(i, { selected: e.target.checked })}
                    />
                    Show on portfolio
                  </label>
                  <button
                    className="icon danger"
                    aria-label={'Remove ' + p.title}
                    onClick={() => patch({ projects: draft.projects.filter((_, n) => n !== i) })}
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>
      {preview && (
        <Modal title="Employer preview" wide close={() => show(undefined)}>
          {!demo && (
            <div className="notice">
              <strong>Anyone can read and copy this page.</strong> Check every field, link and
              project below{preview.email ? ', including your email address' : ''}. Leave out your
              home address, school schedule and other details you want to keep private. Unpublishing
              removes the live page. Copies others made can remain.{' '}
              <External href="/privacy#publishing">How publishing works</External>
            </div>
          )}
          <EmployerPage preview profile={preview} />
          <ErrorText error={error} />
          <div className="spread sticky-actions">
            <button onClick={() => show(undefined)}>
              <ArrowLeft />
              Back to edit
            </button>
            {demo ? (
              <span className="hint">Demo changes stay in this tab.</span>
            ) : (
              <button className="primary" disabled={busy} onClick={publish}>
                <Globe2 />
                Publish portfolio
              </button>
            )}
          </div>
        </Modal>
      )}
      {confirm && (
        <Modal title="Unpublish portfolio?" close={() => ask(false)}>
          <p>This removes public access to {path}. Your draft stays private. Others may still have copies.</p>
          <ErrorText error={error} />
          <button className="danger" disabled={busy} onClick={withdraw}>
            Unpublish now
          </button>
        </Modal>
      )}
    </main>
  )
}
