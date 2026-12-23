import test from 'node:test'
import assert from 'node:assert/strict'
import { SatinCloth } from '../src/satin-cloth.js'

test('cloth falls, responds to a grab, and settles after release', () => {
  const cloth = new SatinCloth(1.72, 1.598, 20, 19)
  const height = () => Math.max(...cloth.position.filter((_, i) => i % 3 === 2))
  assert.ok(height() > .6)
  for (let i = 0; i < 180; i++) cloth.step()
  assert.ok(height() < .01)
  cloth.start(.5, .5, 0, 0)
  for (let i = 0; i < 30; i++) cloth.step()
  assert.ok(height() > .35)
  cloth.move(.3, .15)
  for (let i = 0; i < 20; i++) cloth.step()
  cloth.release()
  for (let i = 0; i < 350; i++) cloth.step()
  assert.ok(cloth.position.every(Number.isFinite))
  assert.ok(height() < .01)
})
