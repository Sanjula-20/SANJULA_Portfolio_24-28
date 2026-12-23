import test from 'node:test'
import assert from 'node:assert/strict'
import { sendWeb3FormsLetter } from '../src/send-letter.js'

test('submits the letter and reports provider acceptance', async () => {
  const letter = { name: 'A Visitor', email: 'visitor@example.com', phone: '1234567890', message: 'Hello' }
  const accepted = await sendWeb3FormsLetter(letter, 'test-key', undefined, async (url, options) => {
    assert.equal(url, 'https://api.web3forms.com/submit')
    assert.deepEqual(JSON.parse(options.body), {
      access_key: 'test-key', subject: 'A portfolio letter from A Visitor', ...letter,
    })
    return { ok: true, json: async () => ({ success: true }) }
  })
  assert.equal(accepted, true)
})

test('does not report success when the provider rejects a submission', async () => {
  const accepted = await sendWeb3FormsLetter({ name: 'Visitor' }, 'test-key', undefined,
    async () => ({ ok: false, json: async () => ({ success: false }) }))
  assert.equal(accepted, false)
})
