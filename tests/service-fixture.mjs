// Loopback only. No messages, live data or service credentials are used.
import { createServer } from 'node:http'

const user = {
  id: '11111111-1111-4111-a111-111111111111',
  email: 'invited@example.test',
  aud: 'authenticated', role: 'authenticated',
  invited_at: '2026-01-01T00:00:00Z',
  email_confirmed_at: '2026-01-01T00:01:00Z',
  app_metadata: {}, user_metadata: {},
}
let accepted = false
let passwordSet = false

createServer(async (req, res) => {
  function json(status, value) {
    res.writeHead(status, { 'content-type': 'application/json' })
    res.end(JSON.stringify(value))
  }
  if (req.url === '/') return json(200, {})
  let raw = ''
  for await (const piece of req) raw += piece
  const body = JSON.parse(raw || '{}')
  const path = new URL(req.url, 'http://localhost').pathname
  if (req.method === 'POST' && path === '/rest/v1/privacy_requests' &&
      Object.keys(body).sort().join() === 'email,message,topic' &&
      body.topic === 'accessibility' && body.email === 'visitor@example.test' &&
      body.message === 'Please send another format.') return json(201, {})
  if (req.method === 'POST' && path === '/auth/v1/verify' &&
      body.token === '012345' && body.email === 'invited@example.test' && body.type === 'invite')
    return json(403, { code: 'otp_expired', message: 'Expired code' })
  if (path === '/auth/v1/verify' && body.email === user.email && body.type === 'invite' &&
      body.token === '456789' && !accepted)
    return json(200, {
      access_token: 'fixture-only', refresh_token: 'local-fixture',
      token_type: 'bearer', expires_in: 3600, user,
    })
  if (req.headers.authorization === 'Bearer fixture-only') {
    if (path === '/auth/v1/user' && req.method === 'PUT' && body.password === 'placeholder for test') {
      passwordSet = true
      return json(200, user)
    }
    if (path === '/auth/v1/user' && req.method === 'GET') return json(200, user)
    if (path === '/rest/v1/workspace_agreements' && req.method === 'POST' && passwordSet &&
        body.user_id === user.id && body.minimum_age === 16 && !('adult' in body) &&
        body.terms_version === '2026-12-14-v2') {
      accepted = true
      return json(201, {})
    }
    if (path === '/rest/v1/workspace_agreements' && req.method === 'GET')
      return json(200, accepted ? [{ user_id: user.id }] : [])
    if (path === '/rest/v1/workspaces' || path === '/rest/v1/portfolio_publications')
      return json(200, [])
  }
  json(400, { message: 'No test data for this request' })
}).listen(3132, '127.0.0.1')
