import { segments } from './timeline'

// Generate once, on the first gesture. Each cue combines a low, damped impact
// with a filtered rush of air. Centers are in seconds on the scene timeline.
const cues = [
   { center: 0.55, width: 0.13, volume: 0.1, pan: -0.5 },
   { center: 1.4, width: 0.14, volume: 0.16, pan: -0.2 },
   { center: 2.03, width: 0.35, volume: 0.6, pan: 0.42 },
   { center: 6.18, width: 0.16, volume: 0.22, pan: 0.47 },
   { center: 6.86, width: 0.12, volume: 0.11, pan: 0.3 },
   { center: 7.34, width: 0.29, volume: 0.42, pan: -0.12 },
   { center: 7.91, width: 0.12, volume: 0.17, pan: -0.48 }
]

export function synthesize(context: AudioContext) {
   const rate = 24000
   const buffer = context.createBuffer(2, Math.ceil(segments.day.tail * rate), rate)
   for (let channel = 0; channel < 2; channel++) {
      const samples = buffer.getChannelData(channel)
      for (const { center, width, volume, pan } of cues) {
         let wind = 0
         let rumble = 0
         const gain = volume * (1 + (channel === 0 ? -pan : pan) * 0.5)
         const first = Math.max(0, Math.floor((center - width * 3) * rate))
         const last = Math.min(samples.length, Math.ceil((center + width * 5) * rate))
         for (let i = first; i < last; i++) {
            const time = i / rate - center
            const distance = time / width
            wind += 0.18 * (Math.random() * 2 - 1 - wind)
            rumble += 0.04 * (wind - rumble)
            const air = (wind + rumble) * Math.exp(-distance * distance)
            const impact =
               time < 0
                  ? 0
                  : Math.sin(340 * time + 7 * (1 - Math.exp(-70 * time))) * Math.exp(-5 * distance)
            samples[i] += gain * (0.65 * air + 0.56 * impact)
         }
      }
   }
   return buffer
}
