import sceneVertex from './scene.vert?raw'
import sceneFragment from './scene.frag?raw'
import lunarSurface from './lunar.glsl?raw'
import sparkVertex from './sparks.vert?raw'
import sparkFragment from './sparks.frag?raw'
import lensFragment from './lens.frag?raw'
import { sample } from './motion'

function craterField(dark: boolean) {
   // Offsets in the plane of the full moon. Back-side bowls rotate into view.
   const marks = dark
      ? [
           [-10, 32, 5],
           [-15, 20, 3],
           [25, -1, 6],
           [-36, 77, 4.6],
           [-50, 80, 4.1],
           [-10, 84, 7.8],
           [-5, 97, 4.9],
           [25, 90, 2.8],
           [32, 83, 2.2],
           [-75, 52, 4.4],
           [72, 47, 11],
           [81, 34, 3],
           [68, 23, 4],
           [90, -1, 4.5],
           [-109, 23, 2.5],
           [-108, 53, 11],
           [-72, -72, 4],
           [-41, -77, 3.5],
           [-13, -94, 4.1],
           [-5, -100, 4],
           [9, -77, 2.1],
           [47, -99, 9.5],
           [70, -93, 5.7],
           [91, -72, 4.3],
           // Beyond the limb at totality, these bowls catch the first sunlight.
           [115, -5, 10, -1],
           [122, -17, 4.2, -1],
           [123, 0, 3.5, -1],
           [122, 7, 4.4, -1],
           [102, 48, 5.6, -1],
           [96, 60, 6, -1],
           [110, 32, 2.8, -1]
        ]
      : [
           [-65, 3, 9],
           [-34, 12, 6.5],
           [-5, 9, 3.2],
           [63, -42, 12],
           [47, -34, 5.6],
           [52, -26, 4.3],
           [56, -72, 4],
           [47, 19, 4.2],
           [72, 39, 5.4],
           [68, 46, 4.4],
           [-40, 71, 10.3],
           [-8, 96, 12.6],
           [-54, 55, 4],
           [4, 57, 4.5],
           [-34, 39, 3.8],
           [-89, -10, 3.6],
           [-93, 5, 3.2],
           [-89, 12, 4.1],
           [-117, 7, 5.9],
           [-113, 46, 3.4],
           [-84, -63, 3.3],
           [-23, -59, 3.2],
           [92, 1, 5],
           [88, 77, 4],
           [66, 97, 4],
           [-12, -22, 3.1],
           [101, -50, 2.7],
           [-76, 74, 2.8],
           [-98, -30, 2.5],
           [42, -103, 3.4],
           [-74, -93, 5.2],
           [-108, 42, 3.4],
           [-25, 110, 3.7],
           [-71, 4, 2.3],
           [15, -109, 2.7],
           [-82, 57, 2.5],
           [45, 95, 3],
           [-46, 98, 3.4],
           [-116, -14, 2.4],
           [24, 80, 2.9],
           [-100, -25, 3, -1],
           [-74, 37, 5, -1],
           [-41, 11, 4, -1],
           [-63, 82, 7, -1],
           [-111, 7, 4, -1],
           [-45, 70, 3, -1],
           [-100, 43, 6, -1],
           [-95, -49, 4, -1]
        ]
   return new Float32Array(
      marks.flatMap(([x, y, r, side = 1]) => [
         x / 126,
         y / 126,
         side * Math.sqrt(1 - (x * x + y * y) / 126 ** 2),
         r / 126
      ])
   )
}

function solarWind() {
   let state = 542858
   const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      return state / 4294967296
   }
   // Longitude, angular spread, launch velocity, ignition and population.
   const streams = [
      [-39, 10, 1120, 1.714, 458],
      [-10, 16, 892, 1.73, 427],
      [31, 12, 776, 1.77, 320],
      [76, 13, 773, 1.74, 342],
      [121, 16, 656, 1.77, 248],
      [194, 10, 1070, 1.755, 417],
      [-84, 14, 730, 1.76, 288],
      [0, 180, 920, 1.77, 264],
      [35, 180, 235, 1.87, 264],
      [-96, 18, 717, 1.9, 120]
   ]
   const values: number[] = []
   for (const [angle, spread, speed, time, count] of streams) {
      for (let n = 0; n < count; n++) {
         const longitude = angle + spread * (random() + random() - 1) * 1.6
         const velocity = speed * (0.1 + random() * 0.97)
         const start = time + 0.15 * random() ** 1.6
         const spin = 1.32 + 0.00096 * velocity + random() * 0.63
         values.push(
            (longitude * Math.PI) / 180,
            velocity,
            start,
            spin,
            random(),
            random(),
            random(),
            random()
         )
      }
   }
   return new Float32Array(values)
}

function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
   const result = gl.createProgram()!
   const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(result, shader)
      gl.deleteShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
         throw new Error(gl.getShaderInfoLog(shader) || 'Shader compilation failed')
      }
   }
   try {
      compile(gl.VERTEX_SHADER, vert)
      compile(gl.FRAGMENT_SHADER, frag)
      gl.linkProgram(result)
      if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
         throw new Error(gl.getProgramInfoLog(result) || 'Shader link failed')
      }
      return result
   } catch (error) {
      gl.deleteProgram(result)
      throw error
   }
}

export function createScene(canvas: HTMLCanvasElement) {
   const context = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
   if (!context) throw new Error('WebGL 2 unavailable')
   const gl = context
   const scene = program(gl, sceneVertex, sceneFragment.replace('// LUNAR_SURFACE', lunarSurface))
   const wind = program(gl, sparkVertex, sparkFragment)
   const lens = program(gl, sceneVertex, lensFragment)
   const lensSize = gl.getUniformLocation(lens, 'uSize')
   const target = gl.createFramebuffer()
   const surface = gl.createTexture()
   gl.bindTexture(gl.TEXTURE_2D, surface)
   gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
   gl.bindFramebuffer(gl.FRAMEBUFFER, target)
   gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, surface, 0)
   const jets = solarWind()
   const buffer = gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
   gl.bufferData(gl.ARRAY_BUFFER, jets, gl.STATIC_DRAW)
   for (let attribute = 0; attribute < 2; attribute++) {
      gl.enableVertexAttribArray(attribute)
      gl.vertexAttribPointer(attribute, 4, gl.FLOAT, false, 32, attribute * 16)
      gl.vertexAttribDivisor(attribute, 1)
   }
   const locations = (shader: WebGLProgram) => ({
      time: gl.getUniformLocation(shader, 'uTime'),
      size: gl.getUniformLocation(shader, 'uSize'),
      moon: gl.getUniformLocation(shader, 'uMoon')
   })
   const base = locations(scene)
   const particles = locations(wind)
   const west = gl.getUniformLocation(scene, 'uWest')
   const resolution = gl.getUniformLocation(scene, 'uResolution')
   const east = gl.getUniformLocation(scene, 'uEast')
   const light = gl.getUniformLocation(scene, 'uLight')
   const eclipse = gl.getUniformLocation(scene, 'uEclipse')
   gl.useProgram(scene)
   gl.uniform4fv(gl.getUniformLocation(scene, 'uCraters[0]'), craterField(false))
   gl.uniform4fv(gl.getUniformLocation(scene, 'uNightCraters[0]'), craterField(true))
   gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

   let width = 960
   let height = 720
   function resize() {
      const box = canvas.getBoundingClientRect()
      if (!box.width || !box.height) return
      const scale = Math.min(
         box.width / 724,
         box.height / 570,
         Math.max(1, Math.min(box.width / 960, box.height / 720))
      )
      width = box.width / scale
      height = box.height / scale
      const pixelRatio = Math.min(devicePixelRatio, 2, Math.sqrt(3200000 / (box.width * box.height)))
      canvas.width = Math.round(box.width * pixelRatio)
      canvas.height = Math.round(box.height * pixelRatio)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.bindTexture(gl.TEXTURE_2D, surface)
      gl.texImage2D(
         gl.TEXTURE_2D,
         0,
         gl.RGBA,
         canvas.width,
         canvas.height,
         0,
         gl.RGBA,
         gl.UNSIGNED_BYTE,
         null
      )
      canvas.parentElement?.style.setProperty('--unit', scale + 'px')
   }

   function render(time: number) {
      const state = sample(time)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target)
      gl.useProgram(scene)
      gl.uniform2f(base.size, width, height)
      gl.uniform1f(base.time, time)
      gl.uniform2fv(base.moon, state.moon)
      gl.uniform2f(resolution, canvas.width, canvas.height)
      gl.uniform3fv(west, state.west)
      gl.uniform3fv(east, state.east)
      gl.uniform4fv(light, state.light)
      gl.uniform4fv(eclipse, state.eclipse)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      if ((time > 1.71 && time < 4.85) || (time > 6.18 && time < 8.46)) {
         gl.useProgram(wind)
         gl.uniform2f(particles.size, width, height)
         gl.uniform2fv(particles.moon, state.moon)
         gl.uniform1f(particles.time, time)
         gl.enable(gl.BLEND)
         gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, jets.length / 8)
         gl.disable(gl.BLEND)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.useProgram(lens)
      gl.uniform2f(lensSize, width, height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
   }

   function dispose() {
      gl.deleteTexture(surface)
      gl.deleteFramebuffer(target)
      gl.deleteProgram(lens)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(scene)
      gl.deleteProgram(wind)
   }
   return { resize, render, dispose }
}
