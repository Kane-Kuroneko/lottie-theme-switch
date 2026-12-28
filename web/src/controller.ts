import { segments, type Segment } from './timeline'
import { createSound } from './sound'
import { vectorPlayer, webGLPlayer } from './players'

export function createController(
   screen: HTMLCanvasElement,
   vector: HTMLDivElement,
   initial: Segment,
   useWebGL: boolean,
   onFallback: () => void
) {
   const sound = createSound()
   let target = initial
   let current = initial
   let playing = false
   let disposed = false
   let frame = 0
   let timer = 0
   let time: number = initial === 'day' ? segments.night.start : segments.night.stop
   let player: ReturnType<typeof webGLPlayer>
   screen.hidden = !useWebGL
   if (useWebGL) {
      try {
         player = webGLPlayer(screen)
         screen.addEventListener('webglcontextlost', onFallback)
      } catch (error) {
         console.warn('Using Lottie renderer', error)
         onFallback()
         return { setMuted: sound.setMuted, request: () => {}, dispose: sound.dispose }
      }
   } else {
      player = vectorPlayer(vector)
   }
   player.render(time)

   async function playNext() {
      if (playing || target === current) return
      current = target
      playing = true
      const { start, stop } = segments[current]
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
         time = stop
         player.render(time)
         playing = false
         return
      }
      const elapsed = await sound.begin(current)
      if (disposed) return
      let lastFrame = performance.now()
      let lastDraw = -Infinity
      function draw(now: number) {
         if (now - lastDraw < 5) return
         lastDraw = now
         time = Math.min(stop, start + elapsed())
         player.render(time)
         if (time >= stop) {
            cancelAnimationFrame(frame)
            clearInterval(timer)
            playing = false
            void playNext()
         }
      }
      function step() {
         lastFrame = performance.now()
         frame = requestAnimationFrame(step)
         draw(lastFrame)
      }
      // Embedded windows may throttle animation callbacks even when visible.
      timer = window.setInterval(() => {
         const now = performance.now()
         if (!document.hidden && now - lastFrame > 50) draw(now)
      }, 1000 / 60)
      frame = requestAnimationFrame(step)
   }
   return {
      setMuted: sound.setMuted,
      request(value: Segment) {
         target = value
         void playNext()
      },
      dispose() {
         disposed = true
         cancelAnimationFrame(frame)
         clearInterval(timer)
         sound.dispose()
         screen.removeEventListener('webglcontextlost', onFallback)
         player.dispose()
      }
   }
}
