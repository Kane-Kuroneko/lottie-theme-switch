import {
   layer,
   group,
   glow,
   randomStream,
   at,
   coord,
   keys,
   colors,
   stroke,
   fill,
   path,
   ellipse,
   scaleKeys,
   cx,
   cy
} from './shapes.ts'

const { random, rnd } = randomStream(3953404418)
const fields = []
for (let index = 0; index < 5; index++) {
   const stars = []
   for (let i = 0; i < 255; i++) {
      const size = rnd(1, 2.7)
      stars.push(ellipse(rnd(-1230, 1230), rnd(-775, 775), size))
   }
   const intensity = 10 + index * 8
   fields.push(group('Dust', [...stars, fill(index % 2 ? 'cdd2ff' : 'fffdf6', intensity)]))
}
for (const [x, y, s] of [
   [-415, 278, 1],
   [-544, 209, 0.66],
   [-193, -276, 0.48],
   [199, -289, 0.81],
   [222, -188, 0.68],
   [219, 211, 0.5],
   [276, 299, 0.72],
   [146, 89, 0.32],
   [-355, -245, 0.27],
   [-185, 149, 0.23],
   [349, -93, 0.35],
   [594, 107, 0.52],
   [-698, -86, 0.55]
]) {
   fields.push(
      group(
         'Fixed star',
         [
            ellipse(0, 0, 3.1),
            fill('fcfeff'),
            glow('Core', 0, 0, 5, 5, 'e2edff', 97),
            glow('Diffraction', 0, 0, 19, 1, 'b5cbff', 66),
            glow('Diffraction', 0, 0, 1, 19, 'b5cbff', 66),
            glow('Bloom', 0, 0, 16, 16, '95b6ff', 31),
            glow('Aura', 0, 0, 45, 45, '90acff', 9)
         ],
         { ...at(x, y), s: [100 * s, 100 * s, 100] }
      )
   )
}
export const stars = layer(
   'Star field',
   fields,
   {
      ...at(495, cy),
      o: keys([
         [0, 0],
         [92, 0],
         [123, 27],
         [183, 80],
         [228, 100],
         [277, 100],
         [318, 46],
         [344, 0]
      ])
   },
   { ip: 92, op: 345 }
)

const tones = [
   ['fff8d4', 'ffefbb', 'ffecab', 'ffab6d', 'f9786d', 'cc95e9', 'a7a8ff', 'ffc44c', 'd86b23'],
   ['ffd785', 'ffbf70', 'ffb259', 'f46641', 'ea4062', 'bc729a', '8783e1', 'ff9c30', 'bd4621'],
   ['fffffc', 'fffef6', 'fff9d0', 'ffdc9c', 'ffa58b', 'ffaced', 'dbdaff', 'fff397', 'f3a04a']
]
function streakColor(index: number, delay: number) {
   const [a, b, c, d, e, f, g, h, i] = tones[index]
   return colors([
      [70, a],
      [94 + delay, b],
      [102 + delay, c],
      [110 + delay, d],
      [124 + delay, e],
      [149 + delay, f],
      [175 + delay, g],
      [302, g],
      [322, f],
      [340, d],
      [350, b],
      [356, h],
      [367, i],
      [410, i]
   ])
}
// Each shell spreads with a different angular velocity. Individual sparks share one stroke per hue.
function shell(index: number) {
   const d = index / 12
   const offset = rnd(-12, 12)
   const delay = rnd(-5, 6)
   const radius = 135 + Math.pow(d, 1.6) * 158
   const startAngle = -d * 71 + offset
   const speed = 0.58 + d * 1.1
   const spin = keys(
      [
         [68, startAngle + 16],
         [93, startAngle],
         [116, startAngle - 55 * speed],
         [153, startAngle - 145 * speed],
         [194, startAngle - 208 * speed],
         [239, startAngle - 224 * speed],
         [276, startAngle - 224 * speed],
         [308, startAngle - 201 * speed],
         [346, startAngle - 143 * speed],
         [378, startAngle - 76 * speed],
         [414, startAngle + 3]
      ],
      0
   )
   const points = [
      [68, 0],
      [76, 0.3],
      [84, 0.69],
      [93, 1],
      [102, 1.32],
      [120, 1.96],
      [163, 3.02],
      [211, 3.4],
      [245, 3.5],
      [274, 3.5],
      [302, 3.24],
      [338, 2.64],
      [358, 2.05],
      [381, 1.25],
      [406, 0.5],
      [416, 0.07]
   ]
   const pos = keys(
      points.map(([t, p]) => [t, coord(100 + p * (radius - 100) + Math.max(0, p - 1) * 8, 0)]),
      0
   )
   const turn = keys(
      [
         [68, 4],
         [90, 19 + d * 24],
         [126, 8],
         [172, 2],
         [233, -3],
         [286, -3],
         [336, 9],
         [373, d * 40],
         [417, d * 55]
      ],
      0.07
   )
   const size = scaleKeys([
      [66, 22, 5],
      [81, 66, 56],
      [93, 100, 127],
      [114, 138, 144],
      [153, 194, 161],
      [190, 258, 126],
      [216, 186, 37],
      [245, 190, 5],
      [276, 191, 3],
      [305, 208, 99],
      [340, 186, 152],
      [358, 165, 139],
      [380, 109, 64],
      [398, 90, 46],
      [418, 20, 1]
   ])
   const trails = []
   for (let hue = 0; hue < 3; hue++) {
      const lines = []
      for (let j = 0; j < 16; j++) {
         const x = rnd(-30, 30)
         const y = (random() + random() - 1) * radius * 0.68
         const length = rnd(5, 22) * (random() < 0.22 ? 1.83 : 1)
         const angle = y / radius + rnd(-0.14, 0.14)
         const shift = length * angle
         lines.push(
            path(
               [
                  [x, y],
                  [x + shift, y - length]
               ],
               false,
               [
                  [0, 0],
                  [-shift * 0.31 + length * 0.015, length * 0.3]
               ],
               [
                  [shift * 0.31 + length * 0.015, -length * 0.3],
                  [0, 0]
               ]
            )
         )
      }
      const width = rnd(1.02, 1.93)
      trails.push(
         group('Embers', [
            ...lines,
            stroke(
               streakColor(hue, delay),
               keys([
                  [70, width],
                  [95, width],
                  [125, width * 0.69],
                  [185, width * 0.36],
                  [278, width * 0.33],
                  [350, width * 0.59],
                  [400, width * 0.64]
               ]),
               rnd(68, 100)
            )
         ])
      )
   }
   const opacity = keys([
      [68, 0],
      [79, 43],
      [90, 100],
      [99, 96],
      [122, 97],
      [160, 74],
      [203, 35],
      [240 + delay, 0],
      [275, 0],
      [302, 88],
      [339, 87],
      [359, 95],
      [389, 75],
      [415 - d * 9, 0]
   ])
   return group('Orbit ' + index, [group('Tail', trails, { p: pos, s: size, r: turn, o: opacity })], {
      r: spin
   })
}
export const arms = {
   id: 'vortex',
   nm: 'Orbiting sparks',
   w: 3000,
   h: 3000,
   layers: [
      layer(
         'Solar wind',
         Array.from({ length: 13 }, (_, i) => shell(i)),
         at(1500, 1500),
         { ip: 68, op: 417 }
      )
   ]
}
export const spiral = [-34, 49, 118, 174, 255].map((angle, i) => {
   const factor = [112, 89, 83, 106, 98][i]
   const o = keys([
      [68, 0],
      [69 + i * 1.7, 0],
      [83 + i * 0.7, 100],
      [102, 100],
      [170, 87],
      [243, 0],
      [277, 0],
      [307, 82],
      [328, 83],
      [370, 90],
      [396 + i * 3, 0]
   ])
   const { shapes, ...item } = layer(
      'Ejecta • ' + (i + 1),
      [],
      {
         p: keys([
            [70, coord(608, cy)],
            [91, coord(cx, cy)],
            [415, coord(cx, cy)]
         ]),
         a: coord(1500, 1500),
         s: [factor, factor, 100],
         r: angle,
         o
      },
      { ty: 0, refId: arms.id, w: 3000, h: 3000, ip: 68, op: 416 }
   )
   return item
})
