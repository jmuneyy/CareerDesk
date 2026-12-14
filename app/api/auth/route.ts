import { endpoint, failure, reply } from '@/lib/server'
import { z } from 'zod'
export const POST = endpoint(async (req, { db }) => {
  const { email, password, action } = z
    .object({
      email: z.email().max(254),
      password: z.string().min(1).max(256),
      action: z.enum(['login', 'register']),
    })
    .parse(await req.json())
  const result =
    action === 'register'
      ? await db.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: new URL('/app', req.url).href },
        })
      : await db.auth.signInWithPassword({ email, password })
  if (result.error)
    return failure(
      result.error.status === 429
        ? 'Please wait before trying again.'
        : action === 'login'
          ? 'Check your email, password and account confirmation.'
          : 'Could not create the account. Check the email and password or contact the workspace owner.',
    )
  return reply({ confirm: !result.data.session })
}, false)
export const DELETE = endpoint(async (_, { db }) => {
  const { error } = await db.auth.signOut({ scope: 'local' })
  return error ? failure('Sign-out failed. Try again.') : reply({ ok: true })
}, false)
