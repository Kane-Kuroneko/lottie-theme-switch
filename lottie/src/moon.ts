import {
   at,
   coord,
   keys,
   ellipse,
   gradient,
   group,
   glow,
   layer,
   circleMask,
   lunarPosition,
   moonX,
   rnd,
   random,
   wash,
   fill
} from './shapes.ts'

function crater(x: number, y: number, radius: number) {
   const foreshortening = Math.sqrt(1 - Math.min(1, (x * x + y * y) / 17300))
   const angle = Math.atan2(y, x)
   const dx = Math.cos(angle) * 0.48
   const dy = -Math.sin(angle) * 0.48
   const bowl = group('Basin', [
      ellipse(0, 0, 200),
      gradient(
         [
            [0, '66626a', 0.49],
            [0.4, '686369', 0.45],
            [0.67, '817f81', 0.35],
            [0.84, '888380', 0.13],
            [1, '8a8680', 0]
         ],
         [dx * 70, dy * 70],
         [dx * 70 + 94, dy * 70]
      )
   ])
   const light = glow('Sunlit wall', -dx * 105, -dy * 105, 81, 86, 'fff9e9', 83)
   const rim = glow('Rim', dx * 164, dy * 164, 79, 91, 'fffef7', 45)
   const shadow = glow('Outer relief', -dx * 165, -dy * 165, 76, 90, '615e60', 36)
   return group('Impact', [light, bowl, rim, shadow], {
      ...at(x, y),
      s: [radius * foreshortening, radius, 100],
      r: (angle * 180) / Math.PI,
      o: rnd(56, 90)
   })
}
const craters = [
   [-64, 3, 11],
   [-32, 12, 7.5],
   [-5, 8, 4.5],
   [66, -44, 14],
   [50, -37, 6],
   [55, -28, 5],
   [58, -76, 4.5],
   [51, 18, 5],
   [76, 39, 5.7],
   [72, 46, 4],
   [-37, 71, 11],
   [-8, 97, 13],
   [-55, 55, 4],
   [4, 57, 4.4],
   [-32, 38, 4.4],
   [-91, -10, 3.1],
   [-94, 5, 3.7],
   [-89, 12, 4],
   [-120, 9, 5.5],
   [-115, 55, 3],
   [-86, -74, 3],
   [-21, -63, 4],
   [94, 0, 6],
   [91, 79, 3.5],
   [73, 99, 4],
   [-8, -23, 3],
   [90, -65, 2],
   [-80, 78, 2]
]
const maria = [
   [-93, 2, 27, 40, 22],
   [-56, -95, 55, 21, 39],
   [-25, -47, 24, 30, 20],
   [-40, -29, 36, 14, 22],
   [-9, -26, 27, 23, 28],
   [8, -47, 22, 39, 21],
   [53, -90, 37, 38, 34],
   [35, -88, 21, 17, 13],
   [71, -73, 41, 21, 24],
   [26, 10, 32, 22, 43],
   [34, 33, 25, 37, 42],
   [19, 59, 18, 17, 21],
   [28, 86, 37, 35, 20],
   [-10, 95, 49, 32, 32],
   [-78, 37, 48, 30, 17],
   [-72, 77, 35, 44, 22],
   [-105, -76, 60, 34, 29],
   [-112, 28, 14, 54, 35],
   [-65, -34, 16, 24, 15]
]
const details = []
for (let n = 0; n < 131; n++) {
   const r = Math.sqrt(random()) * 125
   const angle = rnd(-Math.PI, Math.PI)
   const size = rnd(2, 15)
   details.push(
      glow(
         'Regolith',
         r * Math.cos(angle),
         r * Math.sin(angle),
         size,
         size * rnd(0.46, 1.55),
         random() > 0.54 ? 'fffdf6' : '625f65',
         rnd(4, 15),
         angle * 57.3
      )
   )
}
for (let n = 0; n < 35; n++) {
   const r = Math.sqrt(random()) * 126
   const theta = rnd(0, Math.PI * 2)
   details.push(
      glow(
         'Pitting',
         r * Math.cos(theta),
         r * Math.sin(theta),
         rnd(0.7, 2.6),
         rnd(1, 3),
         '5b5554',
         rnd(10, 30)
      )
   )
}
const terrain = group(
   'Lunar terrain',
   [
      ...craters.map(([x, y, r]) => crater(x, y, r)),
      ...details,
      ...maria.map(([x, y, w, h, o]) => glow('Mare', x, y, w, h, '56545a', o, rnd(-27, 27))),
      glow('Highlands', -39, -66, 81, 44, 'fcfcff', 45, -27),
      glow('Highlands', -8, 33, 42, 26, 'eeeded', 40, 5),
      glow('Highlands', -63, -19, 41, 53, 'e7e8e8', 45)
   ],
   {
      p: keys(
         moonX.map(([t, x]) => [t, coord((x - 330) * 0.26, 0)]),
         0.12
      ),
      r: keys(
         moonX.map(([t, x]) => [t, (x - 330) * 0.052]),
         0.12
      )
   }
)
const surface = group('Stone', [
   ellipse(0, 0, 261),
   gradient(
      [
         [0, 'dddcdc'],
         [0.36, 'cfcece'],
         [0.63, 'c1c0bf'],
         [0.84, 'a19e9d'],
         [1, '837f7b']
      ],
      [-19, -40],
      [156, -40]
   )
])
const limb = group('Limb darkening', [
   ellipse(0, 0, 261),
   gradient(
      wash('484648', [
         [0, 0],
         [0.67, 0],
         [0.87, 0.12],
         [0.96, 0.22],
         [1, 0.49]
      ]),
      [0, 0],
      [131, 0]
   )
])
const light = group(
   'Direct sunlight',
   [
      glow('Hot pole', 121, -22, 78, 191, 'fffefe', 100),
      group('Terminator', [
         ellipse(0, 0, 261),
         gradient(
            [
               [0, 'ffefcb', 0],
               [0.25, 'fff2cf', 0.08],
               [0.46, 'fff1d7', 0.39],
               [0.75, 'fffbe8', 0.77],
               [1, 'ffffff', 1]
            ],
            [13, 0],
            [120, -8],
            true
         )
      ])
   ],
   {
      o: keys([
         [0, 100],
         [9, 100],
         [30, 16],
         [51, 48],
         [65, 5],
         [72, 0],
         [337, 0],
         [345, 90],
         [354, 100]
      ])
   }
)
const umbra = group(
   'Umbra',
   [
      ellipse(0, 0, 262),
      gradient(
         [
            [0, '22242b'],
            [0.38, '1b1d23'],
            [0.73, '0b0c11'],
            [0.92, '060609'],
            [1, '040407']
         ],
         [-39, -54],
         [136, -54]
      )
   ],
   {
      o: keys(
         [
            [0, 0],
            [60, 0],
            [77, 48],
            [89, 92],
            [103, 99],
            [202, 99],
            [264, 99],
            [286, 100],
            [333, 99],
            [347, 23],
            [363, 0]
         ],
         0
      )
   }
)
const shadowCraters = [
   [-10, 33, 5],
   [-16, 21, 3],
   [26, -2, 6],
   [-37, 79, 4.7],
   [-52, 82, 4.1],
   [-11, 87, 8],
   [-5, 100, 5],
   [-76, 53, 5],
   [73, 49, 11],
   [70, 23, 3.5],
   [91, -2, 4.3],
   [-109, 23, 2.5],
   [-110, 53, 10],
   [-13, -97, 4.1],
   [-5, -103, 4],
   [49, -102, 9],
   [72, -95, 5.7]
]
const nightTerrain = group(
   'Earthshine',
   [
      ...shadowCraters.flatMap(([x, y, r]) => [
         glow('Floor', x - r * 0.12, y - r * 0.18, r, r * 0.89, '010103', 49),
         glow('Crescent', x + r * 0.19, y + r * 0.31, r, r * 0.79, '545969', 24)
      ]),
      glow('Basalt', -36, -23, 24, 69, '03050a', 37, 27),
      glow('Uplands', 16, -35, 35, 54, '3c4252', 24, -26),
      glow('Cold light', -74, -55, 39, 75, '3a4054', 18, 26),
      glow('Relief', -48, 46, 44, 35, '313543', 23)
   ],
   {
      o: keys([
         [88, 0],
         [145, 75],
         [221, 100],
         [268, 100],
         [285, 0]
      ]),
      p: keys([
         [268, [0, 0, 0]],
         [285, [-57, 4, 0]]
      ])
   }
)
const tint = group('Blue hour', [ellipse(0, 0, 261), fill('2f3966')], {
   o: keys([
      [0, 0],
      [63, 0],
      [77, 55],
      [90, 2],
      [97, 0],
      [320, 0],
      [340, 36],
      [360, 0]
   ])
})
const occultation = group('Totality', [ellipse(0, 0, 262), fill('010103')], {
   o: keys([
      [0, 0],
      [267, 0],
      [286, 93],
      [306, 26],
      [335, 0]
   ])
})
const reflected = glow(
   'Light on limb',
   126,
   0,
   76,
   168,
   'fffdf0',
   keys([
      [0, 0],
      [38, 38],
      [70, 0],
      [90, 0],
      [332, 0],
      [342, 100],
      [356, 0]
   ])
)
export const moon = layer(
   'Moon • stone and shadow',
   [reflected, occultation, nightTerrain, light, tint, umbra, limb, terrain, surface],
   { p: lunarPosition },
   circleMask(130)
)
export const contact = layer(
   'Occlusion',
   [
      glow('Soft shadow', -3, 9, 194, 152, '3e352e', 28),
      glow('Contact shadow', -3, 6, 156, 137, '443e3e', 32, 0, [
         [0, 1],
         [0.78, 1],
         [0.89, 0.4],
         [1, 0]
      ])
   ],
   {
      p: lunarPosition,
      o: keys([
         [0, 89],
         [58, 98],
         [83, 25],
         [93, 0],
         [269, 0],
         [296, 61],
         [352, 98],
         [392, 89]
      ])
   }
)
