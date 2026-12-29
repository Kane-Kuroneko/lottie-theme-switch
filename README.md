# Lottie Theme Switch

Roll the moon across the sun to turn day into night. Tap again to bring the light back.

**[Try the switch](https://kane-kuroneko.github.io/lottie-theme-switch/)** · [Download eclipse.json](https://raw.githubusercontent.com/Kane-Kuroneko/lottie-theme-switch/main/lottie/dist/eclipse.json) · [Lottie demo](https://kane-kuroneko.github.io/lottie-theme-switch/?renderer=lottie) · [中文](docs/README.zh-CN.md)

[![Animated preview of a moon crossing the sun, scattering sparks and returning to daylight](docs/eclipse.webp)](https://kane-kuroneko.github.io/lottie-theme-switch/)

The preview is rendered from the [standalone Lottie file](lottie/dist/eclipse.json). Its 990 × 742 composition runs at 60 fps. All the craters, light, particles and stars are vector shapes. You can upload the JSON to LottieFiles or use it directly in an app.

## Play a transition

Install `lottie-web`, copy `eclipse.json` next to your module and add a `<div id="eclipse"></div>` to your page.

```ts
import lottie from 'lottie-web'
import animationData from './eclipse.json'

const switchAnimation = lottie.loadAnimation({
   container: document.getElementById('eclipse')!,
   renderer: 'svg',
   animationData,
   autoplay: false,
   loop: false
})

export function setDarkMode(dark: boolean) {
   switchAnimation.playSegments(dark ? [0, 268] : [268, 420], true)
}
```

Call `setDarkMode(true)` to play the eclipse and `setDarkMode(false)` to return. Call `switchAnimation.destroy()` when removing the component. For players with marker support, use `night` and `day`. [Marker details and editing guide →](lottie/README.md)

## Run the demo

Use Node.js 22.18+ and npm. Node 24 is used in CI.

```sh
git clone https://github.com/Kane-Kuroneko/lottie-theme-switch.git
cd lottie-theme-switch
npm ci
npm run dev
```

Open the URL printed by Vite. Click the switch or focus it and press **Space** or **Enter** to play the full transition. Use the bottom controls to compare renderers, mute the sound, or save the JSON. The device’s reduced motion setting suppresses the toolbar fade only.

| Directory | What lives here |
| --- | --- |
| [lottie/](lottie/) | Independent TypeScript artwork generator, tests and published JSON |
| [web/](web/) | React demo, keyboard controls, playback clock and synthesized sound effects |
| [webgl/](webgl/) | Optional WebGL 2 scene with procedural lunar relief, corona and particle lighting |
| [reference/audio/](reference/audio/) | Original sound effects and cue times for animation development |

The demo opens in WebGL mode and falls back to Lottie if WebGL 2 is unavailable. WebGL computes starlight in a fragment shader. Lottie uses vector ellipses and radial gradients. The JSON works independently of both React and WebGL.

The hosted demo synthesizes its sound effects. To use the [reference recording](reference/audio/) locally, copy it to `web/local/eclipse.m4a` before starting Vite or building the offline page.

## Develop and publish

- `npm run asset` rebuilds the Lottie JSON. Commit the generated file alongside changes to the artwork.
- `npm test` checks the markers, vector layers and return path.
- `npm run build` type-checks the project and bundles an offline page at `dist/index.html`.

[GitHub Actions](https://github.com/Kane-Kuroneko/lottie-theme-switch/actions) checks the generated asset and builds the demo on pull requests. Pushes to `main` also deploy to GitHub Pages.

## Credits and license

Inspired by [Sergi Zal’s dark / light toggle](https://x.com/sergizal/status/2137166712927592644). The source code and vector animation in this repository are released under the [WTFPL v2](LICENSE).
