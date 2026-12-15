import { z } from 'zod'

export const minimumAge = 16
export const termsVersion = '2026-12-14-v2'

const credentials = {
  email: z.email().max(254),
  password: z.string().min(1).max(256),
}
export const accessRequest = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('login'), ...credentials }),
  z.strictObject({
    action: z.literal('invite'),
    email: credentials.email,
    token: z.string().trim().regex(/^\d{6,10}$/),
    password: credentials.password.min(10),
    acceptTerms: z.literal(termsVersion),
  }),
])
