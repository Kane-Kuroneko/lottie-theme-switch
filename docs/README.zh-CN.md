# Lottie 昼夜开关

[在线体验](https://kane-kuroneko.github.io/lottie-theme-switch/) · [下载独立 JSON](https://raw.githubusercontent.com/Kane-Kuroneko/lottie-theme-switch/main/lottie/dist/eclipse.json) · [Lottie 版](https://kane-kuroneko.github.io/lottie-theme-switch/?renderer=lottie) · [English](../README.md)

[![月球滚过太阳，火花散开，夜幕降临，再次点击回到白天](eclipse.webp)](https://kane-kuroneko.github.io/lottie-theme-switch/)

点击开关，或聚焦后按空格、回车，播放完整的昼夜切换动画。底部可切换 Lottie 和 WebGL、静音及下载素材。系统启用“减少动态效果”时，仅关闭工具栏的渐变过渡。

## 在自己的项目中使用

只需复制 [eclipse.json](../lottie/dist/eclipse.json)。它包含完整的矢量图层，支持直接上传 LottieFiles。画布为 990 × 742，帧率为 60 fps。使用 lottie-web 时，加载动画并关闭循环和自动播放，再按目标状态调用播放接口。[完整示例](../README.md#play-a-transition)

| 目标状态 | 标记 | 调用方式 |
| --- | --- | --- |
| 夜晚 | `night` | `player.playSegments([0, 268], true)` |
| 白天 | `day` | `player.playSegments([268, 420], true)` |

网页默认使用 WebGL 2 实时计算星光、月球地形、日冕和粒子光照。WebGL 2 不可用时自动切换到 Lottie，使用矢量椭圆和径向渐变绘制星空。

在线演示使用合成音效。[原片音轨与时间点](../reference/audio/) 用于动画调校。要在本地使用原声，请在启动 Vite 或构建离线页面前，将音轨复制到 `web/local/eclipse.m4a`。

## 本地开发

使用 Node.js 22.18 或更高版本，CI 使用 Node 24。

```sh
git clone https://github.com/Kane-Kuroneko/lottie-theme-switch.git
cd lottie-theme-switch
npm ci
npm run dev
```

- [lottie/](../lottie/) 管理矢量素材。修改后在根目录运行 `npm run asset`，随源码提交生成的 JSON。
- [web/](../web/) 包含 React 页面、交互和声音。运行 `npm run build` 完成类型检查并生成离线单页 `dist/index.html`。
- [webgl/](../webgl/) 包含可选的实时渲染器和着色器。
- `npm test` 检查播放区间、矢量图层、回弹轨迹与首尾衔接。主分支通过自动检查后会部署到 GitHub Pages。

创意参考 [Sergi Zal 的昼夜切换设计](https://x.com/sergizal/status/2137166712927592644)。仓库内的代码和矢量动画采用 [WTFPL v2](../LICENSE)。
