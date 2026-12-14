import { endpoint, reply, failure } from '@/lib/server'
import { publicationSchema, slugSchema } from '@/lib/model'
import { z } from 'zod'
export const POST = endpoint(async (req, { db, owner }) => {
  const data = z.object({ slug: slugSchema, profile: publicationSchema }).parse(await req.json())
  const { error } = await db
    .from('portfolio_publications')
    .upsert(
      { ...data, owner_id: owner, published_at: new Date().toISOString() },
      { onConflict: 'owner_id' },
    )
  if (error)
    return error.code === '23505'
      ? failure('That address is taken. Choose another.', 409)
      : failure('Could not publish. Your draft is safe.', 503)
  return reply({ ok: true })
})
export const DELETE = endpoint(async (_, { db, owner }) => {
  const { error } = await db.from('portfolio_publications').delete().eq('owner_id', owner)
  return error ? failure('Could not unpublish. Please retry.', 503) : reply({ ok: true })
})
