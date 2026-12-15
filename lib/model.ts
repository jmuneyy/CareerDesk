import { z } from 'zod'

const short = z.string().trim().max(180)
const id = short.min(1)
const day = z.union([z.iso.date(), z.literal('')])
const link = z.union([
  z
    .url({ protocol: /^https?$/ })
    .max(1024)
    .refine((value) => URL.canParse(value) && !new URL(value).username && !new URL(value).password),
  z.literal(''),
])
const money = z.number().int().nonnegative().max(99999999)
export const stages = [
  'Preparing',
  'Applied',
  'Interview',
  'Offer',
  'Accepted',
  'Rejected',
  'Withdrawn',
] as const
export const setups = ['Remote', 'Hybrid', 'On-site', 'Unclear'] as const
const skills = z.array(short.min(1)).max(50)
const eventSchema = z.object({
  stage: z.enum(stages),
  date: day,
  note: z.string().max(3000),
  versions: z.array(short).max(100).default([]),
})
export const jobSchema = z
  .object({
    id,
    company: short.min(1),
    title: short.min(1),
    location: short,
    setup: z.enum(setups),
    type: short,
    source: short,
    req: short,
    url: link,
    posted: day,
    min: money.nullable(),
    max: money.nullable(),
    evidence: z.string().max(1500),
    description: z.string().max(20000),
    required: skills,
    preferred: skills,
    saved: z.boolean(),
    hidden: z.boolean(),
    notes: z.string().max(12000),
    events: z.array(eventSchema).max(500),
    followUp: day,
    logo: short.optional(),
    snapshots: z
      .array(
        z.object({
          date: day,
          description: z.string().max(20000),
          evidence: z.string().max(1500),
          location: short,
        }),
      )
      .max(10)
      .default([]),
  })
  .refine(
    (j) => j.max === null || j.min === null || j.min <= j.max,
    'Minimum pay cannot exceed maximum pay.',
  )
export const projectSchema = z.object({
  id,
  title: short.min(1),
  summary: z.string().max(1000),
  url: link,
  selected: z.boolean(),
})
const publicProject = projectSchema.pick({ title: true, summary: true, url: true })
export const slugSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$/, 'Use 3–48 lowercase letters, numbers or hyphens.')
  .refine((v) => v !== 'demo', 'That address is reserved.')
export const publicationSchema = z.object({
  name: short.min(1),
  headline: short.min(1),
  about: z.string().max(2500),
  location: short,
  email: z.union([z.email().max(254), z.literal('')]),
  linkedin: link,
  website: link,
  skills,
  projects: z.array(publicProject).max(16),
})
export const draftSchema = publicationSchema.extend({
  name: short,
  headline: short,
  slug: short,
  projects: z.array(projectSchema).max(16),
  includeEmail: z.boolean(),
  includeLocation: z.boolean(),
  includeLinkedin: z.boolean(),
  includeWebsite: z.boolean(),
  includeSkills: z.boolean(),
  includeAbout: z.boolean(),
})
export const docTypes = ['Master résumé', 'Résumé', 'Cover letter'] as const
export const documentSchema = z.object({
  id,
  title: short.min(1),
  kind: z.enum(docTypes),
  jobId: short,
  versions: z
    .array(z.object({ text: z.string().max(50000), date: day, reviewed: z.boolean() }))
    .min(1)
    .max(200),
})
export const boardSchema = z.object({
  type: z.enum(['Greenhouse', 'Ashby']),
  token: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/),
})
export const deskSchema = z
  .object({
    jobs: z.array(jobSchema).max(2500),
    docs: z.array(documentSchema).max(150),
    profile: draftSchema,
    floor: money,
    skills,
    boards: z.array(boardSchema).max(34),
    search: z
      .object({ date: day, added: z.number().int().nonnegative(), errors: z.array(short) })
      .optional(),
  })
  .refine(
    (d) =>
      new Set(d.jobs.map((j) => j.id)).size === d.jobs.length &&
      new Set(d.docs.map((doc) => doc.id)).size === d.docs.length,
    'Duplicate IDs in backup.',
  )
export type Desk = z.infer<typeof deskSchema>
export type Job = z.infer<typeof jobSchema>
export type Stage = (typeof stages)[number]
export type Board = z.infer<typeof boardSchema>
export type Draft = Desk['profile']
export type Publication = z.infer<typeof publicationSchema>
export type Document = Desk['docs'][number]
export const list = (input: string) => [
  ...new Set(
    input
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ),
]
export function dateAt(offset = 0, base = new Date()) {
  const date = new Date(base)
  date.setDate(date.getDate() + offset)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export const displayDay = (date: string) =>
  date
    ? new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Date unknown'
export function age(posted: string, today: string) {
  if (!posted) return 'Undated'
  const days = Math.round((Date.parse(today) - Date.parse(posted)) / 86400000)
  return days <= 0 ? 'Today' : days === 1 ? '1 day ago' : days + ' days ago'
}
export function emptyDesk(): Desk {
  return {
    jobs: [],
    docs: [],
    profile: {
      name: '',
      headline: '',
      about: '',
      location: '',
      email: '',
      linkedin: '',
      website: '',
      skills: [],
      slug: '',
      projects: [],
      includeEmail: false,
      includeLocation: false,
      includeLinkedin: false,
      includeWebsite: false,
      includeSkills: true,
      includeAbout: true,
    },
    floor: 95000,
    skills: [],
    boards: [
      { type: 'Greenhouse', token: 'figma' },
      { type: 'Ashby', token: 'linear' },
    ],
  }
}
export function blankJob(): Job {
  return {
    id: '',
    company: '',
    title: '',
    location: '',
    setup: 'Remote',
    type: 'Full-time',
    source: 'Manual',
    req: '',
    url: '',
    posted: '',
    min: null,
    max: null,
    evidence: '',
    description: '',
    required: [],
    preferred: [],
    saved: false,
    hidden: false,
    notes: '',
    events: [],
    followUp: '',
    snapshots: [],
  }
}
// Explicit projection. Never merge the private profile into this value.
export function forPublication(d: Draft): Publication {
  return publicationSchema.parse({
    name: d.name,
    headline: d.headline,
    about: d.includeAbout ? d.about : '',
    location: d.includeLocation ? d.location : '',
    email: d.includeEmail ? d.email : '',
    linkedin: d.includeLinkedin ? d.linkedin : '',
    website: d.includeWebsite ? d.website : '',
    skills: d.includeSkills ? d.skills : [],
    projects: d.projects
      .filter((p) => p.selected)
      .map(({ title, summary, url }) => ({ title, summary, url })),
  })
}
export const currency = (amount: number) => '$' + amount.toLocaleString('en-US')
export const salary = (j: Job, compact = false) => {
  const short = (n: number) => (compact && n >= 1000 ? '$' + n / 1000 + 'k' : currency(n))
  return j.min === null
    ? 'Base pay unverified'
    : short(j.min) + (j.max && j.max !== j.min ? ' – ' + short(j.max) : j.max ? '' : '+')
}
export const payStatus = (j: Job, floor: number) =>
  j.min === null ? 'Unverified' : j.min >= floor ? 'Meets floor' : 'Below floor'
export const stageOf = (job: Job) => job.events.at(-1)?.stage
export const active = (job: Job) => !['Accepted', 'Rejected', 'Withdrawn'].includes(stageOf(job) ?? '')
export function match(job: Job, skills: string[]) {
  const known = new Set(skills.map((s) => s.toLowerCase()))
  const has = (s: string) => known.has(s.toLowerCase())
  const gaps = job.required.filter((s) => !has(s))
  const points = job.required.length * 2 + job.preferred.length
  const score = points
    ? Math.round(
        (100 * (job.required.filter(has).length * 2 + job.preferred.filter(has).length)) / points,
      )
    : null
  return { gaps, score, has }
}
export function sameJob(a: Job, b: Job) {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  return (
    a.id === b.id ||
    !!(a.req && a.req === b.req && norm(a.company) === norm(b.company)) ||
    !!(a.url && a.url.split('?')[0] === b.url.split('?')[0] && !a.url.includes('?gh_jid'))
  )
}
export function mergeBoards(old: Job[], incoming: Job[], today: string) {
  const jobs = [...old]
  for (const j of incoming) {
    const i = jobs.findIndex((other) => sameJob(other, j))
    if (i < 0) {
      jobs.push(j)
      continue
    }
    const prev = jobs[i]
    if (prev.source === 'Manual') continue
    const { description, evidence, location } = prev
    const changed = description !== j.description || evidence !== j.evidence || location !== j.location
    jobs[i] = {
      ...j,
      id: prev.id,
      events: prev.events,
      followUp: prev.followUp,
      notes: prev.notes,
      hidden: prev.hidden,
      saved: prev.saved,
      snapshots: changed
        ? [{ date: today, description, evidence, location }, ...prev.snapshots].slice(0, 10)
        : prev.snapshots,
    }
  }
  return jobs
}
export const backupVersion = 'roletrail/1'
export function backupPreview(current: Desk, raw: unknown) {
  const { data } = z
    .object({ version: z.enum([backupVersion, 'careerdesk/1']), data: deskSchema })
    .parse(raw)
  const jobs: Job[] = [],
    docs: Document[] = []
  for (const j of data.jobs)
    if (![...current.jobs, ...jobs].some((other) => sameJob(other, j))) jobs.push(j)
  for (const doc of data.docs) if (!current.docs.some((other) => other.id === doc.id)) docs.push(doc)
  const fresh =
    !current.jobs.length &&
    !current.docs.length &&
    !current.profile.name &&
    !current.skills.length &&
    !current.profile.projects.length
  return {
    jobs: jobs.length,
    docs: docs.length,
    skipped: data.jobs.length + data.docs.length - jobs.length - docs.length,
    fresh,
    merged: deskSchema.parse({
      ...(fresh ? data : current),
      jobs: [...current.jobs, ...jobs],
      docs: [...current.docs, ...docs],
    }),
  }
}
