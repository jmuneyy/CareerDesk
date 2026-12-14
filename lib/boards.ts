import { convert } from 'html-to-text'
import { Board, Job, blankJob, jobSchema } from './model'
import { z } from 'zod'
const row = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  title: z.string(),
  location: z.union([z.object({ name: z.string() }), z.string()]).nullish(),
  absolute_url: z.string().optional(),
  jobUrl: z.string().optional(),
  isRemote: z.boolean().optional(),
  workplaceType: z.string().nullish(),
  isListed: z.boolean().optional(),
  publishedAt: z.string().optional(),
  first_published: z.string().nullish(),
  content: z.string().nullish(),
  descriptionPlain: z.string().nullish(),
  company_name: z.string().nullish(),
  requisition_id: z.string().nullish(),
  employmentType: z.string().nullish(),
})
export function boardURL(board: Board) {
  return board.type === 'Greenhouse'
    ? 'https://boards-api.greenhouse.io/v1/boards/' + board.token + '/jobs?content=true'
    : 'https://api.ashbyhq.com/posting-api/job-board/' + board.token
}
export function readPay(text: string) {
  const lines = text
    .split(/\n|(?<=\.)\s/)
    .filter((l) => /\$/.test(l) && /(salary|compensation|cash|base pay)/i.test(l))
  const evidence = lines.join('\n').slice(0, 1500)
  const uncertain = { min: null, max: null, evidence }
  if (
    lines.length !== 1 ||
    !/base (salary|pay)/i.test(evidence) ||
    !/annual|per year|yearly|\/year/i.test(evidence) ||
    /hour|month|CAD|AUD|zone|depending on location/i.test(evidence)
  )
    return uncertain
  const nums = [...evidence.matchAll(/\$\s*([1-9][\d,]*)\s*([kK]?)\b/g)].map(
    (m) => Number(m[1].replaceAll(',', '')) * (m[2] ? 1000 : 1),
  )
  if (
    nums.length !== 2 ||
    nums[0] < 10000 ||
    nums[0] > nums[1] ||
    !/\$[\d,]+[kK]?\s*(?:-|–|—|to)\s*\$/i.test(evidence)
  )
    return uncertain
  return { min: nums[0], max: nums[1], evidence }
}
export function parseBoard(board: Board, raw: unknown, query: string) {
  const postings = z.object({ jobs: z.array(z.unknown()) }).parse(raw).jobs
  const jobs: Job[] = []
  let skipped = 0
  for (const item of postings) {
    const check = row.safeParse(item)
    if (!check.success) {
      skipped++
      continue
    }
    const r = check.data
    if (r.isListed === false || !r.title.toLowerCase().includes(query.toLowerCase())) continue
    const location = typeof r.location === 'string' ? r.location : (r.location?.name ?? '')
    const description =
      r.descriptionPlain ||
      convert(
        (r.content ?? '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'),
        {
          wordwrap: false,
          selectors: [
            { selector: 'a', options: { ignoreHref: true } },
            { selector: 'img', format: 'skip' },
          ],
        },
      )
    const url = r.absolute_url || r.jobUrl
    if (!url || !description.trim()) {
      skipped++
      continue
    }
    const req = String(r.requisition_id || r.id || url.split('?')[0].split('/').pop() || '')
    const place = (r.workplaceType || '') + ' ' + location
    const setup = /hybrid/i.test(place)
      ? 'Hybrid'
      : r.isRemote || /remote/i.test(place)
        ? 'Remote'
        : /on.?site/i.test(place)
          ? 'On-site'
          : 'Unclear'
    const result = jobSchema.safeParse({
      ...blankJob(),
      id: board.type + '-' + board.token + '-' + req,
      company: r.company_name || board.token,
      title: r.title,
      source: board.type,
      req,
      url,
      description: description.slice(0, 20000),
      location,
      setup,
      posted: (r.first_published || r.publishedAt || '').slice(0, 10),
      type: r.employmentType ?? 'Unspecified',
      ...readPay(description),
    })
    if (result.success) jobs.push(result.data)
    else skipped++
  }
  return { jobs: jobs.slice(0, 15), skipped, truncated: jobs.length > 15 }
}
