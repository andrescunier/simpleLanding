import test from 'node:test'
import assert from 'node:assert/strict'
import { isContactAccepted } from '../src/demo/contact.js'
import { demoContent } from '../src/demo/content.js'
import { businessModules, moduleCategories, foldSearch } from '../src/businessModules.js'
import { decisionExamples } from '../src/decisionExamples.js'

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
test('accept only explicit service acknowledgements, not final delivery', async () => {
  for (const body of [{ message: 'Workflow was started' }, { accepted: true }, { success: true }, { status: 'queued' }]) {
    assert.equal(await isContactAccepted(json(body)), true)
  }
  assert.equal(await isContactAccepted(new Response(null, { status: 204 })), true)
})
test('HTTP failures and contradictory payloads cannot look successful', async () => {
  for (const status of [400, 401, 429, 500, 503]) assert.equal(await isContactAccepted(json({ success: true }, status)), false)
  for (const body of [{ error: 'failure', success: true }, { success: false }, { accepted: false, success: true }, { statusCode: 500, success: true }, { status: 'failed', success: true }, {}, [], null]) {
    assert.equal(await isContactAccepted(json(body)), false)
  }
})
test('SPA fallbacks and unexpected content cannot acknowledge contacts', async () => {
  assert.equal(await isContactAccepted(new Response('<html>SPA</html>', { headers: { 'content-type': 'text/html' } })), false)
  await assert.rejects(() => isContactAccepted(new Response('{broken', { headers: { 'content-type': 'application/json' } })))
})
test('both languages have matching guided scenarios and complete copy', () => {
  const shape = value => Array.isArray(value) ? value.map(shape) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value
  assert.deepEqual(shape(demoContent.es), shape(demoContent.en))
  assert.deepEqual(demoContent.es.scenarios.map(s => s.id), ['stock', 'collections', 'booking'])
  assert.deepEqual(demoContent.en.scenarios.map(s => s.id), ['stock', 'collections', 'booking'])
})

test('business modules have unique IDs, evidence, categories and bilingual four-step workflows', () => {
  assert.equal(businessModules.length, 36)
  assert.equal(new Set(businessModules.map(m => m.id)).size, businessModules.length)
  for (const m of businessModules) {
    assert.ok(moduleCategories[m.category])
    assert.match(m.source, /^[a-z_]+\.py$/)
    assert.match(m.route, /^(GET|POST|PUT|PATCH) \//)
    assert.ok(m.capability === null || typeof m.capability === 'string')
    for (const lang of ['es', 'en']) {
      assert.ok(m[lang].title && m[lang].body && m[lang].limit)
      assert.equal(m[lang].steps.length, 4)
      assert.ok(m[lang].steps.every(Boolean))
    }
  }
  assert.equal(foldSearch('Facturación'), 'facturacion')
})

test('decision illustrations have bilingual evidence, suggestions, limits and valid module links', () => {
  assert.deepEqual(decisionExamples.map(item => item.id), ['channels', 'ranking', 'cash', 'inventory'])
  for (const item of decisionExamples) {
    assert.ok(businessModules.some(module => module.id === item.moduleId))
    for (const lang of ['es', 'en']) {
      const copy = item[lang]
      for (const key of ['label', 'question', 'context', 'unit', 'finding', 'suggestion', 'review', 'scope']) assert.ok(copy[key])
      assert.equal(copy.columns.length, 4)
      assert.equal(copy.rows.length, 3)
      assert.ok(copy.rows.every(row => row.length === copy.columns.length && row.every(Boolean)))
    }
  }
  const channels = decisionExamples[0].en.rows
  for (const [, sales, costs, contribution] of channels) {
    const amount = value => Number(value.replaceAll(',', ''))
    const [value, percent] = contribution.split(' · ')
    assert.equal(amount(sales) - amount(costs), amount(value))
    assert.equal(Math.round(amount(value) / amount(sales) * 100), Number(percent.replace('%', '')))
  }
})