import { endpoint, failure, reply } from '@/lib/server'
import { accessRequest, minimumAge } from '@/lib/access'

export const POST = endpoint(async (req, { db }) => {
  const input = accessRequest.parse(await req.json())
  const { email, password } = input
  const invite = input.action === 'invite'
  const result = invite
    ? await db.auth.verifyOtp({ type: 'invite', email, token: input.token })
    : await db.auth.signInWithPassword({ email, password })
  const { user, session } = result.data
  if (result.error || !session || !user) {
    return failure(
      result.error?.status === 429
        ? 'Please wait before trying again.'
        : invite
          ? 'Check the invited email and one-time code. Expired codes need a new invitation.'
          : 'Check your email and password.',
      result.error?.status === 429 ? 429 : 400,
    )
  }
  async function stop(note: string) {
    await db.auth.signOut({ scope: 'local' })
    return failure(note, 403)
  }
  if (!user.invited_at || !user.email_confirmed_at || user.email?.toLowerCase() !== email.toLowerCase())
    return stop('Access requires a confirmed invitation.')
  if (invite) {
    const { error } = await db.auth.updateUser({ password })
    if (error) return stop('Your code was verified but the password could not be set. Contact Role Trail for help.')
    const saved = await db.from('workspace_agreements').insert({
      user_id: user.id,
      minimum_age: minimumAge,
      terms_version: input.acceptTerms,
    })
    if (saved.error) return stop('Your agreement could not be recorded. Contact Role Trail for help.')
  } else {
    const { data, error } = await db.from('workspace_agreements').select('user_id').eq('user_id', user.id).maybeSingle()
    if (error || !data) return stop('Contact Role Trail to finish accepting your invitation.')
  }
  return reply({ ok: true })
}, false)

export const DELETE = endpoint(async (_, { db }) => {
  const { error } = await db.auth.signOut({ scope: 'local' })
  return error ? failure('Sign-out failed. Try again.') : reply({ ok: true })
}, false)
