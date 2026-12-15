import { test } from 'node:test'
import assert from 'node:assert/strict'
import { accessRequest, termsVersion } from '../lib/access'
import { requestSchema, topics } from '../lib/requests'

test('The invitation action needs credentials, a code, age affirmation and current terms', () => {
  const credentials = { email: 'member@example.test', password: 'a test phrase only' }
  const invite = { ...credentials, action: 'invite', token: '012345', terms: termsVersion, adult: true }
  assert.equal(accessRequest.safeParse(invite).success, true)
  assert.equal(accessRequest.safeParse({ ...credentials, action: 'login' }).success, true)
  assert.equal(accessRequest.safeParse({ ...credentials, action: 'register' }).success, false)
  for (const change of [
    { token: '' }, { token: '12345' }, { token: 'abcdef' }, { token: undefined },
    { email: 'invalid' }, { adult: false }, { adult: undefined }, { terms: 'old' },
    { terms: undefined }, { password: 'short' }, { role: 'admin' },
  ]) assert.equal(accessRequest.safeParse({ ...invite, ...change }).success, false)
})

test('The contact form accepts listed purposes and limits personal information', () => {
  const input = { topic: 'appeal', email: 'user@example.test', message: 'Please review.' }
  for (const topic of Object.keys(topics))
    assert.equal(requestSchema.safeParse({ ...input, topic, website: '' }).success, true)
  for (const change of [
    { topic: 'other' }, { message: ' ' }, { message: 'x'.repeat(1501) }, { password: 'bad' },
    { website: 'filled' }, { email: 'user' }, { resolved_at: 'today' },
  ]) assert.equal(requestSchema.safeParse({ ...input, ...change }).success, false)
})
