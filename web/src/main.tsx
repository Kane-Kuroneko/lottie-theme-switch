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
         <a
            className="repository"
            href="https://github.com/Kane-Kuroneko/lottie-theme-switch"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View lottie-theme-switch on GitHub"
         >
            <svg width="21" height="21" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
               <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            GitHub
         </a>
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
