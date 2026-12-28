import { synthesize } from './synthesize'
import { segments, type Segment } from './timeline'

// An optional local recording has the same timeline as the synthesized cues.
const [recording] = Object.values(
   import.meta.glob<string>('../local/eclipse.m4a', {
      query: '?inline',
      eager: true,
      import: 'default'
   })
)

function elapsedClock() {
   const start = performance.now()
   return () => (performance.now() - start) / 1000
}

export function createSound() {
   let muted = false
   let context: AudioContext | undefined
   let decoded: Promise<AudioBuffer> | undefined
   let fadeOut: (() => void) | undefined

   async function begin(name: Segment) {
      if (muted) return elapsedClock()
      try {
         // Create and unlock the audio context in the switch's activation event.
         const audio = (context ??= new AudioContext({ latencyHint: 'interactive' }))
         const ready = audio.resume()
         decoded ??= recording
            ? fetch(recording)
                 .then((response) => response.arrayBuffer())
                 .then((data) => audio.decodeAudioData(data))
            : Promise.resolve(synthesize(audio))
         const [buffer] = await Promise.all([decoded, ready])
         if (muted || audio.state !== 'running') return elapsedClock()
         const { start, tail } = segments[name]
         const source = audio.createBufferSource()
         const gain = audio.createGain()
         source.buffer = buffer
         source.connect(gain).connect(audio.destination)
         source.onended = () => {
            source.disconnect()
            gain.disconnect()
            if (fadeOut === release) fadeOut = undefined
         }

         // Keep the decay unless the opposite gesture has already begun.
         fadeOut?.()
         const onset = audio.currentTime + 0.015
         const end = onset + tail - start
         gain.gain.setValueAtTime(0, onset)
         gain.gain.linearRampToValueAtTime(1, onset + 0.008)
         gain.gain.setValueAtTime(1, end - 0.12)
         gain.gain.linearRampToValueAtTime(0, end)
         source.start(onset, start, tail - start)
         function release() {
            fadeOut = undefined
            const now = audio.currentTime
            const level = gain.gain.value
            gain.gain.cancelScheduledValues(now)
            gain.gain.setValueAtTime(level, now)
            gain.gain.linearRampToValueAtTime(0, now + 0.015)
            source.stop(now + 0.015)
         }
         fadeOut = release

         // Drive both renderers from the output device's playback position.
         let elapsed = 0
         return () => {
            const output = audio.getOutputTimestamp?.().contextTime
            const clock = output ?? audio.currentTime - (audio.outputLatency || 0)
            elapsed = Math.max(elapsed, clock - onset)
            return elapsed
         }
      } catch (error) {
         decoded = undefined
         console.warn('Playing without audio', error)
         return elapsedClock()
      }
   }

   return {
      begin,
      setMuted(value: boolean) {
         muted = value
         if (muted) fadeOut?.()
      },
      dispose() {
         fadeOut?.()
         void context?.close()
      }
   }
}
