import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { z } from 'zod'
export const configured = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY)
const uncached: typeof fetch = (input, init) => fetch(input, { ...init, cache: 'no-store' })
export function publicClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: uncached },
  })
}
export async function client() {
  const jar = await cookies()
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { fetch: uncached },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (items) =>
        items.forEach(({ name, value, options }) =>
          jar.set(name, value, {
            ...options,
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
          }),
        ),
    },
  })
}
type Client = Awaited<ReturnType<typeof client>>
type Access = { db: Client; owner: string; email: string }
export const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })
export const failure = (error: string, status = 400) => reply({ error }, status)
export function endpoint(handler: (req: Request, session: Access) => Promise<Response>, auth = true) {
  return async (req: Request) => {
    try {
      if (req.method !== 'GET') {
        if (
          req.headers.get('origin') !== new URL(req.url).origin ||
          req.headers.get('content-type')?.split(';')[0] !== 'application/json'
        )
          return failure('Invalid request origin.', 403)
        if (Number(req.headers.get('content-length')) > 3500000)
          return failure('Workspace exceeds the 3.5 MB limit.', 413)
      }
      if (!configured()) return failure('Private workspace is not connected in this environment.', 503)
      const db = await client()
      if (!auth) return await handler(req, { db, owner: '', email: '' })
      const {
        data: { user },
        error,
      } = await db.auth.getUser()
      if (error || !user || user.is_anonymous) return failure('Sign in to access your workspace.', 401)
      if (!user.invited_at || !user.email_confirmed_at) return failure('Invitation required.', 403)
      const membership = await db
        .from('workspace_agreements')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()
      if (membership.error) return failure('Could not verify workspace access. Try again.', 503)
      if (!membership.data) return failure('Please finish accepting your invitation.', 403)
      return await handler(req, { db, owner: user.id, email: user.email ?? '' })
    } catch (e) {
      if (e instanceof z.ZodError || e instanceof SyntaxError)
        return failure('Check the values and links in your form.')
      return failure('The service is unavailable. Please try again.', 503)
    }
  }
}
