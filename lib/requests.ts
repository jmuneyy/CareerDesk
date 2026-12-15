import { z } from 'zod'

export const topics = {
  access: 'Access or copy my data',
  correct: 'Correct information',
  delete: 'Delete information or close my account',
  appeal: 'Request a review or appeal a decision',
  accessibility: 'Accessibility help or another format',
  report: 'Report content, a privacy issue or a security concern',
  support: 'Account help or another question',
} as const

export const requestSchema = z.strictObject({
  email: z.email().max(254),
  topic: z.enum(['access', 'correct', 'delete', 'appeal', 'accessibility', 'report', 'support']),
  message: z.string().trim().min(1).max(1500),
  website: z.literal('').optional(),
})
