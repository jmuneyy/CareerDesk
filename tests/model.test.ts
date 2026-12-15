import { test } from 'node:test'
import assert from 'node:assert/strict'
import { example } from '../lib/example'
import {
  match,
  deskSchema,
  forPublication,
  mergeBoards,
  backupPreview,
  emptyDesk,
  payStatus,
  boardSchema,
  slugSchema,
} from '../lib/model'
import { readPay, parseBoard } from '../lib/boards'
import { createWord } from '../lib/export'
import { strFromU8, unzipSync } from 'fflate'
const data = example(new Date('2026-05-01T12:00:00Z'))
const job = data.jobs[0]
test('base minimum, not total compensation or maximum, determines eligibility', () => {
  for (const [min, result] of [
    [90000, 'Below floor'],
    [95000, 'Meets floor'],
    [null, 'Unverified'],
  ] as const)
    assert.equal(payStatus({ ...job, min, max: 120000 }, 95000), result)
  assert.equal(readPay('The annual base salary is $90,000–$120,000.').min, 90000)
  assert.equal(readPay('Salary range: $110,000 cash package.').min, null)
  assert.equal(
    readPay('Annual base pay is $110k to $130k. Annual base pay elsewhere is $80k to $100k.').min,
    null,
  )
})
test('evidence-weighted fit is transparent and unreviewed roles are unrated', () => {
  assert.equal(match(job, data.skills).score, 92)
  assert.equal(match({ ...job, required: [], preferred: [] }, data.skills).score, null)
  assert.deepEqual(match(job, data.skills).gaps, [])
})
test('portfolio projection is detached and excludes unselected fields and projects', () => {
  const draft = structuredClone(data.profile)
  draft.email = 'test@example.invalid'
  const p = forPublication(draft)
  draft.projects[0].title = 'Later change'
  assert.equal(p.email, '')
  assert.equal(p.projects.length, 2)
  assert.notEqual(p.projects[0].title, draft.projects[0].title)
  assert.ok(!('id' in p.projects[0]))
  assert.equal(slugSchema.safeParse('demo').success, false)
  assert.equal(
    deskSchema.safeParse({ ...data, profile: { ...draft, website: 'javascript:alert(1)' } }).success,
    false,
  )
})
test('repeat backup preserves dates, versions and application history without duplicates', () => {
  const initial = backupPreview(emptyDesk(), { version: 'careerdesk/1', data })
  const again = backupPreview(initial.merged, { version: 'roletrail/1', data })
  assert.equal(again.jobs + again.docs, 0)
  assert.deepEqual(again.merged, data)
  assert.throws(() => backupPreview(emptyDesk(), { version: 'careerdesk/1', jobs: [] }))
})
test('board refresh preserves saved status, notes and stages and keeps the old posting', () => {
  const existing = { ...data.jobs.at(-1)!, notes: 'private' }
  const change = { ...existing, id: 'other', description: 'New', events: [], saved: false, notes: '' }
  const merged = mergeBoards([existing], [change, change], '2026-06-02')
  assert.equal(merged.length, 1)
  assert.deepEqual(merged[0].events, existing.events)
  assert.equal(merged[0].notes, 'private')
  assert.equal(merged[0].snapshots[0].description, existing.description)
})
test('board adapters reject arbitrary URLs and isolate malformed postings', () => {
  assert.equal(boardSchema.safeParse({ type: 'Ashby', token: '../example' }).success, false)
  const result = parseBoard(
    { type: 'Greenhouse', token: 'studio' },
    {
      jobs: [
        {
          title: 'Designer',
          id: 4,
          absolute_url: 'https://example.org/4',
          content: '&lt;p&gt;Product design&lt;/p&gt;',
        },
        null,
      ],
    },
    'design',
  )
  assert.equal(result.skipped, 1)
  assert.equal(result.jobs[0].description, 'Product design')
  const role = parseBoard(
    { type: 'Ashby', token: 'studio' },
    {
      jobs: [
        {
          title: 'Designer',
          jobUrl: 'https://example.org/1',
          descriptionPlain: 'A role',
          isRemote: true,
        },
      ],
    },
    'design',
  )
  assert.equal(role.jobs[0].setup, 'Remote')
})
test('export checks for placeholders, text fidelity and valid LinkedIn destination', () => {
  assert.throws(() => createWord('Application for [Company]'))
  assert.throws(() => createWord('Hello', '', 'https://linkedin.com.invalid/in/person'))
  const file = unzipSync(
    createWord('A & B\nRésumé ✦', 'test@example.invalid', 'https://www.linkedin.com/in/example'),
  )
  assert.match(strFromU8(file['word/document.xml']), /A &amp; B/)
  assert.match(
    strFromU8(file['word/_rels/document.xml.rels']),
    /https:\/\/www.linkedin.com\/in\/example/,
  )
})
