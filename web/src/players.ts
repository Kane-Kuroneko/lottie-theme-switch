import lottie from 'lottie-web/build/player/lottie_light'
import eclipse from '../../lottie/dist/eclipse.json'
import { createScene } from '../../webgl/renderer'
import { segments } from './timeline'

export function webGLPlayer(canvas: HTMLCanvasElement) {
   const scene = createScene(canvas)
   let time: number = segments.night.start
   const resize = () => {
      scene.resize()
      scene.render(time)
   }
   const observer = new ResizeObserver(resize)
   observer.observe(canvas)
   resize()
   return {
      render(value: number) {
         time = value
         scene.render(time)
      },
      dispose() {
         observer.disconnect()
         scene.dispose()
      }
   }
}

export function vectorPlayer(container: HTMLDivElement) {
   const player = lottie.loadAnimation({
      container,
      renderer: 'svg',
      autoplay: false,
      loop: false,
      animationData: structuredClone(eclipse)
   })
   // The Lottie export omits the lead-in and the rest between gestures.
   const { start, stop } = segments.day
   return {
      render(time: number) {
         const returning = time >= start
         const { tm, dr } = eclipse.markers[returning ? 1 : 0]
         const frame = returning
            ? ((time - start) * (dr - 1)) / (stop - start)
            : (time - 0.53) * eclipse.fr
         player.goToAndStop(tm + Math.max(0, Math.min(dr - 1, frame)), true)
      },
      dispose: () => player.destroy()
   }
}
