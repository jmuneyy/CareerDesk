import { createHash } from 'node:crypto'
import { z } from 'zod'
import { endpoint, failure, reply } from '@/lib/server'
import { deskSchema } from '@/lib/model'
import { createWord, mime } from '@/lib/export'
export const POST = endpoint(async (req, { db, owner }) => {
  const { id, version, email, linkedin } = z
    .object({
      id: z.string(),
      version: z.number().int().positive(),
      email: z.boolean(),
      linkedin: z.boolean(),
    })
    .parse(await req.json())
  const { data } = await db.from('workspaces').select('data').eq('owner_id', owner).single()
  const desk = deskSchema.parse(data?.data)
  const draft = desk.docs.find((d) => d.id === id)?.versions[version - 1]
  if (!draft?.reviewed) return failure('Save a reviewed version before archiving.')
  const bytes = createWord(
    draft.text,
    email ? desk.profile.email : '',
    linkedin ? desk.profile.linkedin : '',
  )
  const hash = createHash('sha256').update(bytes).digest('hex')
  const { error } = await db.storage
    .from('career-exports')
    .upload(owner + '/' + hash + '.docx', bytes, { contentType: mime, upsert: false })
  if (error && Number((error as { statusCode?: number }).statusCode) !== 409)
    return failure('Could not archive the file. Your draft is still available.', 503)
  return reply({ hash })
})
