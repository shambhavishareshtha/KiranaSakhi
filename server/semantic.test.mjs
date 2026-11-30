import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { openStore } from './store.mjs'
import { createSemanticInterpreter, redactForModel } from './semantic.mjs'
import { interpret } from '../src/voice.mjs'

const mockEnv = { GEMINI_API_KEY: 'synthetic-test-value' }
const body = (text) => ({ text, requestId: randomUUID(), allowSemantic: true })
const reply = (suggestion) => Response.json({
  status: 'completed',
  steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(suggestion) }] }],
})
function fixture(t) {
  const store = openStore(':memory:')
  t.after(() => store.close())
  return { store, actor: randomUUID(), read: () => store.read() }
}

test('fallback uses masked language cues and resolves same-name candidates on the server', async t => {
  const { store, actor, read } = fixture(t)
  const text = 'Please post ₹12,350 for Sharma at Gali 2 into their tab, phone 9876543210'
  let calls = 0
  const semantic = createSemanticInterpreter(mockEnv, async (url, request) => {
    calls++
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/interactions')
    assert.equal(request.headers['Api-Revision'], '2026-05-20')
    const payload = JSON.parse(request.body)
    assert.equal(payload.model, 'gemini-3.5-flash-lite')
    assert.equal(payload.store, false)
    assert.equal(payload.response_format.mime_type, 'application/json')
    assert.doesNotMatch(request.body, /Sharma|12,350|12350|9876543210|Gali 2|Neem Lane|Market Road/i)
    assert.match(request.body, /<number>/)
    return reply({ intent: 'credit', numberRoles: ['amount', 'irrelevant'] })
  })
  const instruction = body(text)
  const result = await semantic.review(instruction, actor, read)
  assert.equal(result.status, 'understood')
  assert.equal(result.step.key, 'customer')
  assert.equal(result.step.options.length, 2)
  const proposal = interpret('', read(), result.step, result.step.context, result.step.options[0].id)
  assert.equal(proposal.data.amount, '12350')
  assert.equal(proposal.data.customerId, read().customers[0].id)
  assert.equal(store.read().ledger.length, 0)
  assert.equal((await semantic.review(instruction, actor, read)).status, 'limited')
  assert.equal(calls, 1)
})

test('server resolves grounded amounts and never accepts provider IDs or unrecognized intents', async t => {
  const { actor, read } = fixture(t)
  const engine = createSemanticInterpreter(mockEnv, async () => reply({ intent: 'credit' }))
  const result = await engine.review(body('Book a charge to the tab for Sharma 12 Neem Lane'), actor, read)
  assert.equal(result.step.key, 'amount')
  const unresolved = createSemanticInterpreter(mockEnv, async () => reply({ intent: 'credit', numberRoles: ['unclear'] }))
  assert.equal((await unresolved.review(body('Book a charge of ₹350 for Sharma 12 Neem Lane'), actor, read)).step.key, 'amount')
  const invalid = createSemanticInterpreter(mockEnv, async () => reply({ intent: 'credit', amount: 350, customerId: randomUUID() }))
  assert.equal((await invalid.review(body('Book a charge for Sharma'), actor, read)).status, 'unavailable')
  const unknown = createSemanticInterpreter(mockEnv, async () => reply({ intent: 'executeSql' }))
  assert.equal((await unknown.review(body('Book a charge for Sharma'), actor, read)).status, 'unavailable')
  const multiple = createSemanticInterpreter(mockEnv, async () => reply({ intent: 'multiple' }))
  assert.equal((await multiple.review(body('Book a charge for Sharma and arrange a drop'), actor, read)).step.key, 'oneAtATime')
})

test('no-key and declined requests make no provider call, errors do not retry, and budgets refill', async t => {
  const { actor, read } = fixture(t)
  let calls = 0
  let now = 0
  const request = async () => { calls++; throw new Error('offline') }
  const instruction = () => body('Book a charge to the tab for Sharma')
  const disabled = createSemanticInterpreter({}, request)
  assert.equal((await disabled.review(instruction(), actor, read)).status, 'notConfigured')
  const enabled = createSemanticInterpreter({ ...mockEnv, KIRANA_AI_MAX_REQUESTS: '1', KIRANA_AI_MAX_CHARS: '90' }, request, () => now)
  assert.equal((await enabled.review({ ...instruction(), allowSemantic:false }, actor, read)).status, 'disabled')
  for (const text of ['Haan', 'Cancel', 'Sharma ji ke account mein 350 ka udhaar add karna.', 'please add 5kg of rice to the list']) {
    assert.equal((await enabled.review(body(text), actor, read)).status, 'local')
  }
  assert.equal((await enabled.review(body('book '.repeat(40)), actor, read)).status,'invalid')
  assert.equal(calls, 0)
  assert.equal((await enabled.review(instruction(), actor, read)).status, 'unavailable')
  assert.equal((await enabled.review(instruction(), actor, read)).status, 'limited')
  assert.equal(calls, 1)
  now += 3600000
  assert.equal((await enabled.review(instruction(), actor, read)).status, 'unavailable')
  assert.equal(calls, 2)
})

test('redaction preserves purchase vocabulary without exposing private details', t => {
  const { read } = fixture(t)
  for (const [text, expected] of [
    ['please add 5kg of rice to the list', /\blist\b/],
    ['reorder a refill for Sharma at 12 Neem Lane and add 5kg of rice to the shopping list', /reorder.*refill.*shopping list/],
  ]) {
    const { words } = redactForModel(text, read(), null)
    assert.match(words, expected)
    assert.match(words, /<number> kg/)
    assert.doesNotMatch(words, /rice|sharma|neem|lane|\b12\b/i)
  }
})

test('Gemini quota, provider failure, and an unclear interpretation are distinct', async t => {
  const { actor, read } = fixture(t)
  for (const [response, expected] of [
    [new Response(null, { status: 429 }), 'limited'],
    [new Response(null, { status: 503 }), 'unavailable'],
    [reply({ intent: 'unknown' }), 'unrecognized'],
  ]) {
    const engine = createSemanticInterpreter(mockEnv, async () => response)
    assert.equal((await engine.review(body('Book a charge for Sharma'), actor, read)).status, expected)
  }
})

test('a cancelled semantic response is discarded even if the transport resolves', async t => {
  const { actor, read } = fixture(t)
  const abort = new AbortController()
  const semantic = createSemanticInterpreter(mockEnv, async () => {
    abort.abort()
    return reply({ intent: 'credit' })
  })
  const result = await semantic.review(body('Book a sixty rupee charge for Sharma'), actor, read, abort.signal)
  assert.equal(result.status,'unavailable')
  assert.equal(read().ledger.length,0)
})

test('masking excludes unknown names, spoken numbers, known record addresses and ISO dates', t => {
  const { read } = fixture(t)
  const result = redactForModel('Book teen sau pachaas to Priyal or Sharma at 12 Neem Lane on 2026-11-30', read(), null)
  assert.doesNotMatch(result.words, /teen|sau|pachaas|priyal|sharma|12|neem|lane|2026/i)
  assert.match(result.words, /book <number>/)
  assert.match(result.words, /<date>/)
})

