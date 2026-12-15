import { endpoint, failure, publicClient, reply } from '@/lib/server'
import { requestSchema } from '@/lib/requests'

export const POST = endpoint(async (req) => {
  if (Number(req.headers.get('content-length')) > 16000)
    return failure('Please shorten your message.', 413)
  const input = requestSchema.safeParse(await req.json())
  if (!input.success) return failure('Check your email, topic and message, then try again.')
  const { email, topic, message } = input.data
  // Keep the inbox write-only, including when a member is signed in.
  const { error } = await publicClient().from('privacy_requests').insert({ email, topic, message })
  if (error) return failure('Your request could not be saved. Please try again.', 503)
  return reply({ received: true }, 201)
}, false)
