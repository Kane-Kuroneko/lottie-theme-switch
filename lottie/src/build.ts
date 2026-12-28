import { mkdirSync, writeFileSync } from 'node:fs'
import { end, split } from './shapes.ts'
import { moon, contact } from './moon.ts'
import { sky, horizon, track, radiance, sun, corona, rim, flash } from './light.ts'
import { stars, spiral, arms } from './particles.ts'

const scene = {
   v: '5.12.2',
   fr: 60,
   ip: 0,
   op: end,
   w: 990,
   h: 742,
   nm: 'Eclipse • Day & Night',
   ddd: 0,
   assets: [arms],
   layers: [flash, rim, moon, corona, ...spiral, contact, sun, radiance, stars, track, horizon, sky],
   markers: [
      { cm: 'night', tm: 0, dr: split },
      { cm: 'day', tm: split, dr: end - split }
   ]
}
const json = JSON.stringify(scene, (_, v) => {
   if (typeof v !== 'number') return v
   if (!Number.isFinite(v)) throw Error('Invalid value')
   return Math.round(v * 10000) / 10000
})
const folder = new URL('../dist/', import.meta.url)
mkdirSync(folder, { recursive: true })
writeFileSync(new URL('eclipse.json', folder), json)
console.log('Built eclipse.json (' + Buffer.byteLength(json) + ' bytes)')
