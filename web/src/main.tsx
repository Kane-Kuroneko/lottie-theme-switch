import { createRoot } from 'react-dom/client'
import { useLayoutEffect, useRef, useState } from 'react'
import { createController } from './controller'
import eclipse from '../../lottie/dist/eclipse.json'
import './style.css'

const initialRenderer =
   new URLSearchParams(location.search).get('renderer') === 'lottie' ? 'Lottie' : 'WebGL'

function downloadAsset() {
   const file = new Blob([JSON.stringify(eclipse)], { type: 'application/json' })
   const link = document.createElement('a')
   link.href = URL.createObjectURL(file)
   link.download = 'eclipse.json'
   link.click()
   setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function EclipseToggle() {
   const canvas = useRef<HTMLCanvasElement>(null)
   const vector = useRef<HTMLDivElement>(null)
   const controller = useRef<ReturnType<typeof createController> | null>(null)
   const [night, setNight] = useState(false)
   const [muted, setMuted] = useState(false)
   const [renderer, setRenderer] = useState(initialRenderer)
   const [unavailable, setUnavailable] = useState(false)
   // Restore the selected endpoint when changing rendering engines mid-gesture.
   const selection = useRef({ night, muted })

   useLayoutEffect(() => {
      const { night, muted } = selection.current
      const player = createController(
         canvas.current!,
         vector.current!,
         night ? 'night' : 'day',
         renderer === 'WebGL',
         () => {
            setUnavailable(true)
            setRenderer('Lottie')
         }
      )
      player.setMuted(muted)
      controller.current = player
      return () => player.dispose()
   }, [renderer])

   function toggle() {
      selection.current.night = !night
      setNight(!night)
      controller.current?.request(night ? 'day' : 'night')
   }
   function toggleAudio() {
      selection.current.muted = !muted
      setMuted(!muted)
      controller.current?.setMuted(!muted)
   }

   const soundLabel = muted ? 'Enable sound' : 'Mute sound'
   return (
      <div className="scene" data-night={night}>
         <canvas ref={canvas} aria-hidden="true" />
         <div className="art" ref={vector} aria-hidden="true" />
         <button
            type="button"
            className="toggle"
            role="switch"
            aria-label="Dark mode"
            aria-checked={night}
            onClick={toggle}
         />
         <div role="group" aria-label="Demo controls" className="controls">
            {['Lottie', 'WebGL'].map((name) => (
               <button
                  key={name}
                  type="button"
                  aria-pressed={renderer === name}
                  disabled={name === 'WebGL' && unavailable}
                  onClick={() => setRenderer(name)}
               >
                  {name}
               </button>
            ))}
            <button
               type="button"
               className="audio"
               onClick={toggleAudio}
               title={soundLabel}
               aria-label={soundLabel}
            >
               <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 9h4l5-4v14l-5-4H3z" />
                  <path d={muted ? 'M16 10l5 5m0-5-5 5' : 'M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14'} />
               </svg>
            </button>
            <button
               type="button"
               onClick={downloadAsset}
               title="Download eclipse.json"
               aria-label="Download eclipse.json"
            >
               <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
               </svg>
            </button>
         </div>
      </div>
   )
}

createRoot(document.getElementById('root')!).render(<EclipseToggle />)
