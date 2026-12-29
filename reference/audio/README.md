# Eclipse audio reference

[eclipse.m4a](eclipse.m4a) contains the stereo sound effects from [Sergi Zal’s animation](https://x.com/sergizal/status/2137166712927592644). The 48 kHz AAC recording runs for 9.237 seconds. It is included as a timing reference for the artwork. The project's WTFPL covers the code and vector animation. The recording retains its original rights.

## Playback cues

Times are in seconds from the start of the recording. The [demo timeline](../../web/src/timeline.ts) lets each sound decay after the switch reaches its endpoint.

| Transition | Sound starts | Motion ends | Sound ends |
| --- | ---: | ---: | ---: |
| Day → night | 0.15 | 5.30 | 5.90 |
| Night → day | 5.90 | 8.55 | 9.12 |

Vite embeds this recording in both the GitHub Pages demo and the offline HTML. The [audio player](../../web/src/sound.ts) decodes it once per renderer and uses the audio output clock to drive the animation. Browsers that cannot decode AAC use synthesized effects. The standalone Lottie JSON is silent.
