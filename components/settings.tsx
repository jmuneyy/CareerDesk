'use client'
import { useState } from 'react'
import { Download, Trash2, Plus, Upload, LogOut, Search } from 'lucide-react'
import { Desk, Job, boardSchema, Board, mergeBoards, list, backupPreview, backupVersion } from '@/lib/model'
import { download, ErrorText, Modal, request, message } from './ui'
type Options = {
  data: Desk
  save: (d: Desk, note?: string) => Promise<boolean>
  close: () => void
  today: string
}
export function BoardSearch({ data, save, close, today }: Options) {
  const [query, type] = useState(''),
    [progress, set] = useState(''),
    [error, fail] = useState(''),
    [results, review] = useState<{ jobs: Job[]; errors: string[]; warnings: string[] }>()
  async function run() {
    if (!data.boards.length) return
    const jobs: Job[] = [],
      errors: string[] = [],
      warnings: string[] = []
    fail('')
    review(undefined)
    for (let i = 0; i < data.boards.length; i += 3) {
      set(
        'Searching boards ' +
          (i + 1) +
          '–' +
          Math.min(i + 3, data.boards.length) +
          ' of ' +
          data.boards.length +
          '…',
      )
      await Promise.all(
        data.boards.slice(i, i + 3).map(async (board) => {
          try {
            const response = await request('boards', { board, query })
            jobs.push(...response.jobs)
            if (response.truncated) warnings.push(board.token + ' · first 15 matches only')
            if (response.skipped)
              warnings.push(board.token + ' · ' + response.skipped + ' incomplete postings skipped')
          } catch {
            errors.push(board.token)
          }
        }),
      )
    }
    set('')
    review({ jobs: mergeBoards(data.jobs, jobs, today), errors, warnings })
  }
  return (
    <Modal title="Search job boards" close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          run()
        }}
      >
        <label>
          Words in the job title
          <input
            placeholder="Product designer"
            required
            minLength={2}
            maxLength={100}
            disabled={!!progress}
            value={query}
            onChange={(e) => {
              type(e.target.value)
              review(undefined)
            }}
          />
        </label>
        <p>
          {data.boards.length
            ? data.boards.map((b) => b.token).join(', ')
            : 'Add boards in settings first.'}
        </p>
        <small>
          Up to 15 roles per board. Review the posting and add required and preferred skills before using
          the fit score.
        </small>
        <button className="primary" disabled={!data.boards.length || !!progress}>
          <Search />
          {progress || 'Search boards'}
        </button>
      </form>
      {results && (
        <>
          <h3>{results.jobs.length - data.jobs.length} new jobs</h3>
          {!!results.errors.length && (
            <p className="error">Failed boards · {results.errors.join(', ')}</p>
          )}
          {results.warnings.map((w) => (
            <small key={w}>{w}</small>
          ))}
          <button
            disabled={results.errors.length === data.boards.length}
            onClick={async () => {
              const merged = {
                ...data,
                jobs: results.jobs,
                search: {
                  date: today,
                  added: results.jobs.length - data.jobs.length,
                  errors: results.errors,
                },
              }
              if (JSON.stringify(merged).length > 3000000) {
                fail('Too many results. Narrow your title search or use fewer boards.')
                return
              }
              if (await save(merged, 'Board results updated')) close()
            }}
          >
            Save results & refresh matches
          </button>
        </>
      )}
      <ErrorText error={error} />
    </Modal>
  )
}
export function Settings({
  data,
  save,
  close,
  demo,
  signOut,
  email,
  today,
}: Options & { demo: boolean; signOut: () => void; email: string }) {
  const [boards, update] = useState(data.boards),
    [error, fail] = useState(''),
    [preview, show] = useState<ReturnType<typeof backupPreview>>()
  return (
    <Modal title={demo ? 'Demo settings' : 'Workspace settings'} close={close}>
      {demo ? (
        <p>
          Fictional data stays in this browser tab. Reset the demo to start over. Use the private
          workspace for real records.
        </p>
      ) : (
        <div className="spread">
          <small>{email}</small>
          <button onClick={signOut}>
            <LogOut />
            Sign out
          </button>
        </div>
      )}
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          if (boards.some((b) => !boardSchema.safeParse(b).success)) {
            fail('Enter a board token, such as figma, without the full URL.')
            return
          }
          if (
            await save(
              { ...data, skills: list(String(f.get('skills'))), floor: Number(f.get('floor')), boards },
              'Settings updated',
            )
          )
            close()
        }}
      >
        <label>
          Annual base salary floor ($)
          <input name="floor" type="number" min="0" max="99999999" required defaultValue={data.floor} />
        </label>
        <label>
          Skills with supporting experience
          <textarea
            name="skills"
            rows={4}
            placeholder="Separate skills with commas"
            defaultValue={data.skills.join(', ')}
          />
        </label>
        {!demo && (
          <>
            <div className="spread">
              <h3>Job boards</h3>
              <button
                type="button"
                disabled={boards.length >= 34}
                onClick={() => update([...boards, { type: 'Greenhouse', token: '' }])}
              >
                <Plus />
                Add source
              </button>
            </div>
            <small>Use each company’s board token from its public job board URL. Searches send the board token to the provider. Role Trail filters the results by title.</small>
            {boards.map((board, i) => (
              <div className="board" key={i}>
                <select
                  value={board.type}
                  aria-label="Board provider"
                  onChange={(e) =>
                    update(
                      boards.map((b, n) =>
                        i === n ? { ...b, type: e.target.value as Board['type'] } : b,
                      ),
                    )
                  }
                >
                  <option>Greenhouse</option>
                  <option>Ashby</option>
                </select>
                <input
                  aria-label="Board token"
                  placeholder="Company token"
                  value={board.token}
                  onChange={(e) =>
                    update(boards.map((b, n) => (i === n ? { ...b, token: e.target.value } : b)))
                  }
                />
                <button
                  type="button"
                  className="icon"
                  aria-label="Remove board"
                  onClick={() => update(boards.filter((_, n) => n !== i))}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </>
        )}
        <ErrorText error={error} />
        <button className="primary">Save settings</button>
      </form>
      {!demo && (
        <>
          <hr />
          <h3>Private backup</h3>
          <small>JSON backups are unencrypted and contain private records. Store them securely. They exclude published copies and archived files.</small>
          <div className="actions">
            <button
              onClick={() =>
                download(
                  new Blob([JSON.stringify({ version: backupVersion, data })], {
                    type: 'application/json',
                  }),
                  'role-trail-backup-' + today + '.json',
                )
              }
            >
              <Download />
              Export JSON
            </button>
            <label className="button">
              <Upload />
              Import JSON
              <input
                className="file-access"
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  show(undefined)
                  fail('')
                  try {
                    if (file.size > 3500000) throw new Error()
                    show(backupPreview(data, JSON.parse(await file.text())))
                  } catch {
                    fail(
                      'Unable to import. Choose a Role Trail JSON backup under 3.5 MB. No records changed.',
                    )
                  }
                }}
              />
            </label>
          </div>
          {preview && (
            <>
              <p>
                {preview.jobs} new jobs · {preview.docs} documents · {preview.skipped} duplicates
                skipped.{' '}
                {preview.fresh
                  ? 'Your profile and settings will be restored.'
                  : 'Existing profile and settings will be kept.'}{' '}
                No public changes.
              </p>
              <button
                onClick={async () => {
                  if (await save(preview.merged, 'Backup imported')) close()
                }}
              >
                Confirm import
              </button>
            </>
          )}
        </>
      )}
    </Modal>
  )
}
