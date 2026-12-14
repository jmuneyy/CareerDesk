import { endpoint, reply, failure } from '@/lib/server'
import { deskSchema, emptyDesk } from '@/lib/model'
import { z } from 'zod'
export const GET = endpoint(async (_, { db, owner, email }) => {
  const [desk, live] = await Promise.all([
    db.from('workspaces').select('data,revision').eq('owner_id', owner).maybeSingle(),
    db.from('portfolio_publications').select('slug').eq('owner_id', owner).maybeSingle(),
  ])
  if (desk.error || live.error) return failure('Cannot load your workspace. Please try again.', 503)
  return reply({
    email,
    live: live.data?.slug ?? '',
    data: desk.data?.data ?? emptyDesk(),
    revision: desk.data?.revision ?? 0,
  })
})
export const PUT = endpoint(async (req, { db, owner }) => {
  const { revision, data } = z
    .object({ revision: z.number().int().nonnegative(), data: deskSchema })
    .parse(await req.json())
  const table = db.from('workspaces')
  const write = revision
    ? table
        .update({ data, revision: revision + 1 })
        .eq('owner_id', owner)
        .eq('revision', revision)
    : table.insert({ owner_id: owner, data, revision: 1 })
  const result = await write.select('revision').maybeSingle()
  if (result.error?.code === '23505' || (!result.error && !result.data))
    return failure('Your workspace changed on another device. Reload before saving again.', 409)
  if (result.error) return failure('Changes could not be saved. Check the workspace size or retry.', 503)
  return reply({ revision: result.data!.revision })
})
