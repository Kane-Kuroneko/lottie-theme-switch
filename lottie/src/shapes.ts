import { returnPosition } from '../orbit.ts'

type Key = [number, number | number[], number?]
type Stop = [number, string, number?]
type Property = number | number[] | ReturnType<typeof keys>
type Transform = Partial<Record<'a' | 'p' | 's' | 'r' | 'o', Property>>

export const end = 420
export const split = 268
export const cx = 660
export const cy = 371
export function randomStream(seed: number) {
   function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
   }
   const rnd = (min: number, max: number) => min + random() * (max - min)
   return { random, rnd }
}
export const { random, rnd } = randomStream(4594)
export const rgb = (hex: string) =>
   [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
export const rgba = (hex: string) => [...rgb(hex), 1]
export const prop = (value: unknown) =>
   typeof value === 'object' && value !== null && 'a' in value ? value : { a: 0, k: value }
export function keys(rows: Key[], ease = 0.15) {
   const k = rows.map(([t, value, curve], index) => {
      const s = Array.isArray(value) ? value : [value]
      const amount = curve ?? ease
      if (index === rows.length - 1) return { t, s }
      return { t, s, i: { x: [0.68], y: [0.68 + amount] }, o: { x: [0.32], y: [0.32 - amount] } }
   })
   return { a: 1, k }
}
export const colors = (rows: [number, string][]) =>
   keys(
      rows.map(([t, value]) => [t, rgba(value)]),
      0
   )
export const scaleKeys = (rows: [number, number, number?][]) =>
   keys(
      rows.map(([t, x, y = x]) => [t, [x, y, 100]]),
      0.06
   )
export const coord = (x: number, y: number) => [x, y, 0]
export const at = (x: number, y: number) => ({ p: coord(x, y) })
export function transform({
   p = [0, 0, 0],
   a = [0, 0, 0],
   s = [100, 100, 100],
   r = 0,
   o = 100
}: Transform = {}) {
   return { a: prop(a), p: prop(p), s: prop(s), r: prop(r), o: prop(o) }
}
export function group(nm: string, items: object[], options: Transform = {}) {
   return { ty: 'gr', nm, it: [...items, { ty: 'tr', ...transform(options), sk: prop(0), sa: prop(0) }] }
}
export function ellipse(x: number, y: number, width: number, height = width) {
   return { ty: 'el', d: 1, p: prop([x, y]), s: prop([width, height]) }
}
export const rect = (x: number, y: number, w: number, h: number, r = 0) => ({
   ty: 'rc',
   d: 1,
   p: prop([x, y]),
   s: prop([w, h]),
   r: prop(r)
})
export const fill = (color: string | Property, o = 100) => ({
   ty: 'fl',
   c: prop(typeof color === 'string' ? rgba(color) : color),
   o: prop(o),
   r: 1
})
export const stroke = (color: string | Property, width: Property, o = 100) => ({
   ty: 'st',
   c: prop(typeof color === 'string' ? rgba(color) : color),
   o: prop(o),
   w: prop(width),
   lc: 2,
   lj: 2,
   ml: 4
})
export function gradient(stops: Stop[], start: number[], finish: number[], linear = false, o = 100) {
   const values = stops.flatMap(([offset, color]) => [offset, ...rgb(color)])
   if (stops.some((stop) => stop.length > 2))
      values.push(...stops.flatMap(([offset, , alpha = 1]) => [offset, alpha]))
   return {
      ty: 'gf',
      t: linear ? 1 : 2,
      r: 1,
      o: prop(o),
      g: { p: stops.length, k: prop(values) },
      s: prop(start),
      e: prop(finish),
      h: prop(0),
      a: prop(0)
   }
}
export const wash = (color: string, profile: number[][]): Stop[] =>
   profile.map(([d, o]) => [d, color, o])
export const fade = [
   [0, 1],
   [0.3, 0.78],
   [0.55, 0.4],
   [0.8, 0.1],
   [1, 0]
]
export function glow(
   nm: string,
   x: number,
   y: number,
   rx: number,
   ry: number,
   color: string,
   o: Property = 100,
   angle = 0,
   profile = fade
) {
   return group(nm, [ellipse(0, 0, 200), gradient(wash(color, profile), [0, 0], [100, 0])], {
      ...at(x, y),
      s: [rx, ry, 100],
      o,
      r: angle
   })
}
export function bezier(v: number[][], c = false, i = v.map(() => [0, 0]), out = v.map(() => [0, 0])) {
   return { c, v, i, o: out }
}
export const path = (...args: Parameters<typeof bezier>) => ({ ty: 'sh', ks: prop(bezier(...args)) })
export function circleMask(radius: number) {
   const d = radius * 0.552285
   return {
      hasMask: true,
      masksProperties: [
         {
            nm: 'Limb',
            mode: 'a',
            inv: false,
            o: prop(100),
            x: prop(0),
            pt: prop(
               bezier(
                  [
                     [0, -radius],
                     [radius, 0],
                     [0, radius],
                     [-radius, 0]
                  ],
                  true,
                  [
                     [-d, 0],
                     [0, -d],
                     [d, 0],
                     [0, d]
                  ],
                  [
                     [d, 0],
                     [0, d],
                     [-d, 0],
                     [0, -d]
                  ]
               )
            )
         }
      ]
   }
}
let index = 0
export function layer(nm: string, shapes: object[], ks: Transform = {}, extra = {}) {
   return {
      ddd: 0,
      ind: ++index,
      ty: 4,
      nm,
      sr: 1,
      ks: transform(ks),
      ao: 0,
      shapes,
      ip: 0,
      op: end,
      st: 0,
      bm: 0,
      ...extra
   }
}
export const moonX = [
   [0, 330],
   [9, 341],
   [24, 390],
   [32, 451],
   [39, 443],
   [53, 394],
   [58, 403],
   [67, 519],
   [76, 587],
   [85, 637],
   [92, 660],
   [268, 660],
   [278, 630],
   [294, 562],
   [306, 530],
   [317, 554],
   [326, 546],
   [339, 392],
   [345, 332],
   [349, 323],
   [360, 330],
   [420, 330]
]
// Map the return arc to the 990 × 742 artboard and close the loop exactly.
const returning: Key[] = []
for (let frame = split; frame < end - 1; frame += 2) {
   const [x, y] = returnPosition((frame - split) / (end - split - 1))
   returning.push([frame, coord(330 + ((x - 330) * 330) / 320.54, cy + (y - 355.94) * 1.03)])
}
returning.push([end - 1, coord(330, cy)])
export const haloPosition = keys([[0, coord(cx, cy)], ...returning.slice(0, 12)], 0)
const outgoing: Key[] = moonX.filter(([t]) => t < split).map(([t, x]) => [t, coord(x, cy), 0.12])
export const lunarPosition = keys([...outgoing, ...returning], 0)
