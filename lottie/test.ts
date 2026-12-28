import { test } from 'node:test'
import assert from 'node:assert/strict'
import scene from './dist/eclipse.json' with { type: 'json' }

test('day and night markers cover the entire animation with no overlap', () => {
   const [night, day] = scene.markers
   assert.deepEqual(
      scene.markers.map((marker) => marker.cm),
      ['night', 'day']
   )
   assert.equal(night.tm, scene.ip)
   assert.equal(night.tm + night.dr, day.tm)
   assert.equal(day.tm + day.dr, scene.op)
})

test('all precompositions are local and contain only vector layers', () => {
   const ids = new Set(scene.assets.map((asset) => asset.id))
   for (const layer of [...scene.layers, ...scene.assets.flatMap((asset) => asset.layers)]) {
      if ('refId' in layer && layer.refId) {
         assert.equal(layer.ty, 0)
         assert.ok(ids.has(layer.refId))
      } else {
         assert.equal(layer.ty, 4)
      }
   }
})

test('the moon and its shadow retrace the rebound and close the loop', () => {
   const moon = scene.layers.find((layer) => layer.nm.startsWith('Moon'))!
   const shadow = scene.layers.find((layer) => layer.nm === 'Occlusion')!
   assert.deepEqual(moon.ks.p, shadow.ks.p)
   const track = moon.ks.p.k as { t: number; s: number[] }[]
   assert.deepEqual(track[0].s, track.at(-1)!.s)
   const returning = track.filter((key) => key.t >= scene.markers[1].tm)
   const [, low, high, overshoot] = [0, 36, 54, 114].map((offset) => returning[offset / 2].s)
   assert.ok(low[0] < high[0] && low[1] > high[1])
   assert.ok(overshoot[0] < track[0].s[0])
})
