import {
   cx,
   cy,
   keys,
   haloPosition,
   at,
   coord,
   ellipse,
   rect,
   fill,
   glow,
   group,
   layer,
   gradient,
   colors,
   stroke
} from './shapes.ts'

const field = colors([
   [0, 'e2e2e2'],
   [62, 'e2e2e2'],
   [66, 'c8c9d1'],
   [71, 'a1a8bf'],
   [76, '6b7693'],
   [83, '3b435a'],
   [90, '0e0f14'],
   [130, '111317'],
   [268, '111317'],
   [305, '171b23'],
   [331, '212734'],
   [345, '4c5573'],
   [363, '7f88a4'],
   [388, 'dcdcde'],
   [402, 'e2e2e2']
])
export const sky = layer('Sky', [group('Sky colour', [rect(495, 371, 4600, 3500), fill(field)])])
const day = keys([
   [0, 100],
   [61, 100],
   [72, 61],
   [82, 15],
   [90, 0],
   [316, 0],
   [346, 13],
   [371, 54],
   [395, 100]
])
const twilight = keys([
   [0, 0],
   [61, 0],
   [74, 39],
   [87, 68],
   [94, 0],
   [270, 0],
   [302, 51],
   [328, 64],
   [348, 69],
   [371, 54],
   [393, 0]
])
export const horizon = layer('Ambient sunlight', [
   glow('Winter light', 545, -127, 1050, 380, 'f4ece3', day),
   glow('Winter light', 437, 887, 1050, 406, 'f4ece3', day),
   glow('Light falloff', 727, 367, 585, 564, 'fff7ec', day),
   glow('Dawn', 852, 357, 665, 805, 'a86038', twilight)
])
const recess = []
for (let n = 0; n < 10; n++) {
   const distance = n * 1.9
   const opacity = (1 - n / 11) * 8
   recess.push(
      group(
         'Inner bevel',
         [rect(0, 0, 626 - distance, 292 - distance, 146 - distance / 2), stroke('4d484b', 3, opacity)],
         at(-1, -2)
      )
   )
}
const trackDay = group(
   'Day • pressed edge',
   [
      group('Lower lip', [
         rect(0, 0, 628, 296, 148),
         gradient(
            [
               [0, 'ffffff', 0],
               [0.64, 'ffffff', 0],
               [0.88, 'ffffff', 0.11],
               [0.96, 'ffffff', 0.44],
               [1, 'ffffff', 0.82]
            ],
            [0, -148],
            [0, 148],
            true
         )
      ]),
      glow('Light along lower edge', -42, 143, 228, 10, 'ffffff', 56),
      ...recess,
      group('Inlay', [
         rect(0, 0, 627, 293, 147),
         gradient(
            [
               [0, 'afadae'],
               [0.04, 'd3d2d2'],
               [0.15, 'e3e2e2'],
               [0.82, 'e5e4e3'],
               [1, 'f0eeee']
            ],
            [0, -146],
            [0, 146],
            true
         )
      ])
   ],
   {
      o: keys([
         [0, 93],
         [61, 93],
         [72, 17],
         [83, 0],
         [338, 0],
         [360, 24],
         [387, 93]
      ])
   }
)
const edge = []
for (let n = 0; n < 13; n++) {
   const f = n / 12
   edge.push(
      group(
         'Inner shadow',
         [rect(0, 0, 625 - f * 20, 290 - f * 20, 145 - f * 10), stroke('060710', 5, 3.6 * (1 - f))],
         { ...at(-2, -2) }
      )
   )
}
const darkTrack = group(
   'Night • pressed edge',
   [
      ...edge,
      group('Recess', [
         rect(0, 0, 628, 296, 148),
         gradient(
            [
               [0, '000004', 0.53],
               [0.34, '03030a', 0.31],
               [0.88, '080912', 0.3],
               [1, '21222a', 0.46]
            ],
            [0, -148],
            [0, 148],
            true
         )
      ])
   ],
   {
      o: keys([
         [0, 0],
         [61, 0],
         [77, 27],
         [90, 100],
         [330, 100],
         [347, 36],
         [382, 0]
      ])
   }
)
export const track = layer(
   'Porcelain • rounded channel',
   [
      darkTrack,
      trackDay,
      glow(
         'Bottom rim',
         -18,
         146,
         232,
         5,
         'ffffff',
         keys([
            [0, 45],
            [58, 45],
            [80, 0],
            [343, 0],
            [386, 45]
         ])
      ),
      glow('Lip', 2, 153, 210, 16, '8b8987', 11),
      glow('Top edge', 3, -148, 229, 5, '5c5245', 12)
   ],
   at(495, cy)
)
const dayRadiance = keys([
   [0, 100],
   [59, 100],
   [70, 86],
   [81, 28],
   [89, 0],
   [282, 0],
   [325, 22],
   [353, 75],
   [389, 100]
])
export const radiance = layer(
   'Solar radiation',
   [
      glow('Reflected sunshine', 41, 36, 198, 184, 'fffff4', dayRadiance),
      glow('Soft envelope', 0, 0, 375, 351, 'fffff7', dayRadiance),
      glow('Penumbra', 0, 0, 304, 290, 'ffebae', twilight),
      glow(
         'Warm bounce',
         -149,
         -47,
         243,
         159,
         'ffe4a3',
         keys([
            [0, 27],
            [59, 27],
            [77, 0],
            [337, 0],
            [377, 27]
         ])
      ),
      glow('Overexposure', -41, 64, 263, 135, 'ffffff', dayRadiance),
      glow(
         'Warm sunset',
         9,
         0,
         277,
         233,
         'ff9937',
         keys([
            [0, 0],
            [64, 0],
            [82, 95],
            [92, 0],
            [274, 0],
            [303, 31],
            [338, 78],
            [363, 0]
         ])
      )
   ],
   at(cx, cy)
)
const brightness = keys([
   [0, 100],
   [68, 100],
   [79, 62],
   [92, 0],
   [270, 0],
   [294, 14],
   [328, 25],
   [349, 84],
   [367, 91],
   [388, 100]
])
export const sun = layer(
   'Sun • solar disc',
   [
      group(
         'Sunlight',
         [
            ellipse(0, 0, 247),
            gradient(
               [
                  [0, 'fefff3'],
                  [0.51, 'ffffef'],
                  [0.8, 'ffffe3'],
                  [0.92, 'ffffd0'],
                  [0.97, 'fffbb7'],
                  [1, 'fff4ba']
               ],
               [0, 0],
               [124, 0]
            )
         ],
         { o: brightness }
      ),
      group('Physical disc', [
         ellipse(0, 0, 245),
         gradient(
            [
               [0, 'ffbb52'],
               [0.65, 'ee923b'],
               [1, '9f4820']
            ],
            [0, 0],
            [122, 0]
         )
      ]),
      glow('Solar rim', 0, 0, 135, 135, 'ffdd6b', brightness, 0, [
         [0, 0],
         [0.89, 0.54],
         [0.938, 0.29],
         [0.965, 0.09],
         [1, 0]
      ])
   ],
   {
      ...at(cx, cy),
      o: keys([
         [0, 100],
         [91, 100],
         [94, 0],
         [268, 0],
         [273, 88],
         [337, 100]
      ])
   }
)
const edgeLight = keys([
   [80, 0],
   [93, 100],
   [165, 100],
   [183, 77],
   [206, 46],
   [242, 32],
   [271, 32],
   [278, 10],
   [288, 0]
])
const rays = [
   [178, 32, 14],
   [198, 28, 12],
   [224, 16, 7],
   [241, 13, 8],
   [347, 31, 10],
   [7, 28, 9],
   [71, 17, 10],
   [115, 13, 13],
   [128, 13, 8]
]
const filaments = group(
   'Coronal rays',
   rays.map(([angle, width, opacity]) => {
      const theta = (angle * Math.PI) / 180
      return glow(
         'Streamer',
         142 * Math.cos(theta),
         142 * Math.sin(theta),
         93,
         width,
         'fffaeb',
         opacity,
         angle
      )
   })
)
export const corona = layer(
   'Total eclipse • corona',
   [
      filaments,
      group('Pearl rim', [ellipse(0, 0, 261), stroke('fffef7', 3.3, 98)]),
      glow('Inner ring', 0, 0, 164, 164, 'fff6df', 99, 0, [
         [0, 1],
         [0.78, 1],
         [0.798, 0.98],
         [0.81, 0.7],
         [0.827, 0.34],
         [0.86, 0.18],
         [0.92, 0.05],
         [1, 0]
      ]),
      glow('Halo', 0, 0, 259, 259, 'fff4e4', 81, 0, [
         [0, 0.94],
         [0.5, 0.62],
         [0.52, 0.47],
         [0.56, 0.33],
         [0.62, 0.21],
         [0.7, 0.105],
         [0.86, 0.03],
         [1, 0]
      ]),
      glow('Outer corona', 0, 0, 381, 368, 'fffefa', 47, 0, [
         [0, 1],
         [0.32, 0.4],
         [0.58, 0.09],
         [1, 0]
      ])
   ],
   { p: haloPosition, o: edgeLight },
   { ip: 72, op: 289 }
)
export const rim = layer(
   'Refraction',
   [
      glow(
         'Rim',
         0,
         0,
         130,
         130,
         'fff9e7',
         keys([
            [0, 0],
            [91, 0],
            [94, 71],
            [136, 45],
            [226, 22],
            [269, 20],
            [283, 0]
         ]),
         0,
         [
            [0, 0],
            [0.88, 0],
            [0.94, 0.04],
            [0.977, 0.19],
            [0.992, 0.52],
            [1, 1]
         ]
      )
   ],
   { p: haloPosition },
   { ip: 91, op: 289 }
)
export const flash = layer(
   'Diamond ring • final bead',
   [
      glow('Core', 0, 0, 18, 17, 'ffffff', 100),
      glow('White point', 0, 0, 41, 41, 'fffff4', 100),
      glow('Bloom', 0, 0, 93, 92, 'ffe1ac', 75),
      glow('Flare', 0, 0, 214, 213, 'ffad67', 47),
      glow('Scatter', 0, 0, 263, 29, 'ffe4be', 16)
   ],
   {
      p: keys([
         [74, coord(717, cy)],
         [87, coord(777, cy)],
         [94, coord(790, cy)],
         [272, coord(790, cy)],
         [285, coord(762, cy)]
      ]),
      o: keys([
         [0, 0],
         [75, 0],
         [83, 9],
         [88, 100],
         [90, 88],
         [94, 0],
         [268, 0],
         [275, 32],
         [286, 0]
      ])
   },
   { ip: 75, op: 287 }
)
