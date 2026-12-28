# Eclipse · Lottie asset

[Download the animation](https://raw.githubusercontent.com/Kane-Kuroneko/lottie-theme-switch/main/lottie/dist/eclipse.json) · [Live preview](https://kane-kuroneko.github.io/lottie-theme-switch/)

Use **`dist/eclipse.json`** on its own. The 990 × 742 composition has 420 frames at 60 fps. It includes a vector precomposition for the particle trails and requires no external files. Audio and interaction belong to the host app.

| Marker | Transition | Frames, end exclusive | Duration |
| --- | --- | --- | --- |
| `night` | Day → night | [0, 268) | 4.47 s |
| `day` | Night → day | [268, 420) | 2.53 s |

Start on frame 0 for daylight or 267 for night. In lottie-web use `player.playSegments([0, 268], true)` for the eclipse, then `player.playSegments([268, 420], true)` for sunrise. The return has its own two-dimensional rebound curve.

## Edit and export

This folder is self-contained. From here, use Node.js 22.18+ to build and test with zero dependencies.

```sh
npm run build
npm test
```

- [moon.ts](src/moon.ts) defines the illuminated and shadowed terrain.
- [light.ts](src/light.ts) draws the track, sky, sun, corona and final bead of light.
- [particles.ts](src/particles.ts) generates stars and animated spiral arms from a fixed seed.
- [orbit.ts](orbit.ts) holds the measured return curve shared with the optional WebGL renderer.
- [shapes.ts](src/shapes.ts) defines the vector primitives and maps the curve onto the artboard.
- [build.ts](src/build.ts) assembles the layers and markers, then writes the release JSON.

Publish the JSON directly or run `npm pack` in this directory to package it with this guide and the [WTFPL v2 license](LICENSE).
