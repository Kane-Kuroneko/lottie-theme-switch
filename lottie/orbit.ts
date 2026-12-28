// Measured on the 24 fps reference. Each knot holds frame, x, y and the
// shared incoming/outgoing velocity in scene pixels per reference frame.
const returnPath = [
   [141.6, 650.54, 355.94, -7.614, 0.771],
   [146, 628.69, 358.186, -5.401, 0.558],
   [151, 589.814, 362.038, -8.916, 0.879],
   [156.6, 553.381, 364.46, 0, -0.474],
   [160.5, 579.137, 359.834, 10.423, -1.738],
   [164.65, 609.584, 353.212, 0, -1.147],
   [168, 578.907, 351.14, -20.444, 0],
   [171.55, 495.62, 352.239, -26.437, 0.464],
   [176, 397.236, 354.094, -16.952, 0.397],
   [181, 341.92, 355.728, -5.523, 0.095],
   [189.8, 325.12, 355.93, 0, 0],
   [205.2, 330, 355.5, 0, 0]
]

export function returnPosition(progress: number) {
   const frame = returnPath[0][0] + Math.max(0, progress) * (returnPath.at(-1)![0] - returnPath[0][0])
   const next = returnPath.findIndex((knot) => knot[0] > frame)
   if (next < 0) return [330, 355.5]
   const a = returnPath[next - 1]
   const b = returnPath[next]
   const span = b[0] - a[0]
   const u = (frame - a[0]) / span
   const v = 1 - u
   // Convert both endpoint velocities into Bézier control points.
   function bezier(axis: 1 | 2) {
      const p1 = a[axis] + (a[axis + 2] * span) / 3
      const p2 = b[axis] - (b[axis + 2] * span) / 3
      return v ** 3 * a[axis] + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u ** 3 * b[axis]
   }
   return [bezier(1), bezier(2)]
}
