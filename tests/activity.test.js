import test from 'node:test'
import assert from 'node:assert/strict'
import handler, { parseGithubCalendar, parseLeetcodeCalendar } from '../api/activity.js'

test('GitHub calendar preserves levels and tooltip counts', () => {
  const cells = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10)
    return `<td id="day-${i}" data-date="${date}" data-level="${i === 0 ? 3 : 0}"></td>`
  }).join('')
  const days = parseGithubCalendar(cells + '<tool-tip for="day-0">12 contributions on January 1.</tool-tip>')
  assert.equal(days.length, 365)
  assert.deepEqual(days[0], { date: '2025-01-01', level: 3, count: 12 })
  assert.equal(days[1].count, 0)
  assert.throws(() => parseGithubCalendar('<html>Unavailable</html>'))
})

test('LeetCode calendars combine daily submissions', () => {
  const timestamp = Date.UTC(2025, 0, 1) / 1000
  const days = parseLeetcodeCalendar([
    { submissionCalendar: JSON.stringify({ [timestamp]: 2 }) },
    { submissionCalendar: JSON.stringify({ [timestamp]: 3 }) },
  ])
  assert.deepEqual(days, [{ date: '2025-01-01', count: 5, level: 4 }])
})

test('Activity endpoint rejects unknown platforms', async () => {
  let status, body
  const res = { status(code) { status = code; return this }, json(value) { body = value } }
  await handler({ method: 'GET', url: '/api/activity?platform=unknown' }, res)
  assert.equal(status, 400)
  assert.ok(body.error)
})
