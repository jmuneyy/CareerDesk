'use client'
import { useState } from 'react'
import { Check, Download, FileText, History, Plus, Archive, Trash2 } from 'lucide-react'
import { Desk, Document, Job, displayDay, docTypes } from '@/lib/model'
import { createWord, mime } from '@/lib/export'
import { Modal, ErrorText, download, request, message } from './ui'
type Props = {
  data: Desk
  today: string
  save: (d: Desk, note?: string) => Promise<boolean>
  demo: boolean
  start?: Job
  notify: (msg: string) => void
}
export function Documents({ data, today, save, demo, start, notify }: Props) {
  const [selected, select] = useState<Document | undefined>(start ? undefined : data.docs[0]),
    [create, creating] = useState(!!start)
  const [error, fail] = useState(''),
    [dirty, edit] = useState(false),
    [text, write] = useState(selected?.versions.at(-1)?.text ?? ''),
    [reviewed, review] = useState(false)
  const [exporting, open] = useState(false),
    [confirm, ask] = useState(false),
    [email, addEmail] = useState(false),
    [linkedin, addLinkedin] = useState(false)
  const master = data.docs.find((d) => d.kind === 'Master résumé')?.versions.at(-1)?.text
  const last = selected?.versions.at(-1)
  const job = data.jobs.find((j) => j.id === selected?.jobId)
  function load(d?: Document) {
    select(d)
    write(d?.versions.at(-1)?.text ?? '')
    edit(false)
    review(false)
    fail('')
  }
  async function persist() {
    if (!selected || !text.trim()) return
    const next = { ...selected, versions: [...selected.versions, { text, date: today, reviewed }] }
    if (
      await save({ ...data, docs: data.docs.map((d) => (d.id === next.id ? next : d)) }, 'Version saved')
    )
      load(next)
  }
  async function deliver(archive = false) {
    if (!selected || dirty || !last?.reviewed) return
    try {
      const bytes = createWord(
        last.text,
        email ? data.profile.email : '',
        linkedin ? data.profile.linkedin : '',
      )
      if (archive) {
        await request('exports', { id: selected.id, version: selected.versions.length, email, linkedin })
        notify('Verified DOCX archived in your private storage')
      } else
        download(
          new Blob([bytes], { type: mime }),
          selected.title.replace(/[^\p{L}\p{N} -]/gu, '') + ' v' + selected.versions.length + '.docx',
        )
      open(false)
    } catch (e) {
      fail(message(e))
    }
  }
  return (
    <main className="wrap page">
      <div className="page-heading">
        <div>
          <h1>Documents</h1>
          <p>Keep your master résumé and tailor separate versions for each role.</p>
        </div>
        <button disabled={dirty} className="primary" onClick={() => creating(true)}>
          <Plus />
          New document
        </button>
      </div>
      <div className="columns">
        <section className="stack">
          {data.docs.map((d) => (
            <button
              disabled={dirty && d.id !== selected?.id}
              className={'app-row ' + (selected?.id === d.id ? 'current' : '')}
              key={d.id}
              onClick={() => {
                if (!dirty) load(d)
              }}
            >
              <FileText />
              <span className="grow">
                <strong>{d.title}</strong>
                <small>
                  {d.kind} · v{d.versions.length} · {displayDay(d.versions.at(-1)!.date)}
                </small>
              </span>
            </button>
          ))}
        </section>
        {selected ? (
          <section className="panel block stack">
            <div className="spread">
              <h2>{selected.title}</h2>
              <button className="icon danger" aria-label="Delete document" onClick={() => ask(true)}>
                <Trash2 />
              </button>
            </div>
            {job && (
              <details>
                <summary>
                  {job.title} · {job.company}
                </summary>
                <p className="prose">{job.description}</p>
                <p>Required skills · {job.required.join(', ')}</p>
              </details>
            )}
            <label>
              Document text
              <textarea
                className="writer"
                data-dirty={dirty ? 'true' : undefined}
                rows={13}
                maxLength={50000}
                value={text}
                onChange={(e) => {
                  write(e.target.value)
                  edit(true)
                  review(false)
                }}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={(!dirty && !!last?.reviewed) || reviewed}
                disabled={!dirty && !!last?.reviewed}
                onChange={(e) => {
                  review(e.target.checked)
                  edit(true)
                }}
              />
              I’ve reviewed the claims and details in this version.
            </label>
            <div className="actions">
              <button className="primary" disabled={!dirty || !text.trim()} onClick={persist}>
                <Check />
                Save version
              </button>
              <button
                disabled={dirty || !last?.reviewed}
                onClick={() => {
                  fail('')
                  open(true)
                }}
              >
                <Download />
                Export DOCX
              </button>
              {dirty && (
                <button className="link" onClick={() => load(selected)}>
                  Discard changes
                </button>
              )}
            </div>
            {(!last?.reviewed || dirty) && <small>Review and save a version to enable export.</small>}
            <details>
              <summary>
                <History /> Version history ({selected.versions.length})
              </summary>
              {selected.versions.map((v, i) => (
                <details key={i}>
                  <summary>
                    v{i + 1} · {displayDay(v.date)} · {v.reviewed ? 'Reviewed' : 'Draft'}
                  </summary>
                  <p className="prose">{v.text}</p>
                  <button
                    disabled={dirty}
                    onClick={() => {
                      write(v.text)
                      edit(true)
                      review(false)
                    }}
                  >
                    Use this text
                  </button>
                </details>
              ))}
            </details>
          </section>
        ) : (
          <div className="panel empty">
            <FileText />
            <h2>Start with your résumé</h2>
            <p>Each new draft gets its own version history.</p>
            <button onClick={() => creating(true)}>Create document</button>
          </div>
        )}
      </div>
      {create && (
        <Modal title="New document" close={() => creating(false)}>
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget),
                kind = f.get('kind') as Document['kind']
              const role =
                kind === 'Master résumé' ? undefined : data.jobs.find((j) => j.id === f.get('jobId'))
              const title =
                String(f.get('title')).trim() || [kind, role?.company].filter(Boolean).join(' · ')
              const text =
                kind === 'Cover letter'
                  ? 'Dear ' +
                    (role?.company ?? 'hiring') +
                    ' team,\n\nI’m applying for the ' +
                    (role?.title ?? '[role]') +
                    ' position.\n\n[Describe a relevant project and its outcome.]\n\nBest,\n' +
                    (data.profile.name || '[Your name]')
                  : kind === 'Résumé'
                    ? (master ?? '')
                    : ''
              const d = {
                id: crypto.randomUUID(),
                title,
                kind,
                jobId: role?.id ?? '',
                versions: [{ date: today, text, reviewed: false }],
              }
              if (await save({ ...data, docs: [d, ...data.docs] }, 'Draft created')) {
                load(d)
                creating(false)
              }
            }}
          >
            <label>
              Type
              <select name="kind" defaultValue={start ? 'Résumé' : master ? 'Résumé' : 'Master résumé'}>
                {docTypes.map((kind) => (
                  <option
                    key={kind}
                    disabled={kind === 'Master résumé' && data.docs.some((d) => d.kind === kind)}
                  >
                    {kind}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Related job
              <select name="jobId" defaultValue={start?.id ?? ''}>
                <option value="">No linked role</option>
                {data.jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} · {j.company}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title (optional)
              <input name="title" maxLength={170} placeholder="Defaults to type and company" />
            </label>
            <small>
              A new résumé starts from your latest master. Edits here leave your master unchanged.
            </small>
            <button className="primary">Create draft</button>
          </form>
        </Modal>
      )}
      {exporting && (
        <Modal title="Export reviewed document" close={() => open(false)}>
          <p>
            Choose verified contact details to append to this copy. Edit contact details in Portfolio.
          </p>
          <label className="check">
            <input
              type="checkbox"
              disabled={!data.profile.email}
              checked={email}
              onChange={(e) => addEmail(e.target.checked)}
            />
            {data.profile.email || 'No email saved'}
          </label>
          <label className="check">
            <input
              type="checkbox"
              disabled={!data.profile.linkedin}
              checked={linkedin}
              onChange={(e) => addLinkedin(e.target.checked)}
            />
            {data.profile.linkedin || 'No LinkedIn profile saved'}
          </label>
          {!demo && (
            <div className="notice">
              Downloads stay on your device. Archiving saves a separate copy in private storage.
              Deleting the draft leaves that copy in place.{' '}
              <a href="/contact" target="_blank" rel="noreferrer">Request archive deletion</a>
            </div>
          )}
          <ErrorText error={error} />
          <div className="actions">
            <button className="primary" onClick={() => deliver()}>
              <Download />
              Download DOCX
            </button>
            {!demo && (
              <button onClick={() => deliver(true)}>
                <Archive />
                Archive privately
              </button>
            )}
          </div>
        </Modal>
      )}
      {confirm && selected && (
        <Modal title="Delete document?" close={() => ask(false)}>
          <p>
            This removes {selected.title} and its version history from the workspace.
            Downloads{!demo && ' and separately archived files'} will remain.
          </p>
          <button
            className="danger"
            onClick={async () => {
              const docs = data.docs.filter((d) => d.id !== selected.id)
              if (await save({ ...data, docs }, 'Document deleted')) {
                load(docs[0])
                ask(false)
              }
            }}
          >
            Delete document
          </button>
        </Modal>
      )}
    </main>
  )
}
