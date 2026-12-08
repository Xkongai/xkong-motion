# 新风格开发与深度定制规范

当用户需要深度修改配色/物理动画/时长，或新增 **第 31+ 种** 纯代码动态视频风格（也适用于提交 GitHub PR 贡献新风格）时，严格遵循本规范。

---

## 1. 物理还原质量标准

1. **光学玻璃 / 折射类**：先铺设高对比度背景载体，再通过 WebGL2 2D/3D SDF 法线做真实折射放大、RGB 边沿色散与地面焦散。
2. **纸本 / 国画 / 拼贴类**：纸面必须有程序纤维齿感；撕纸需带白色纤维毛边与 2.5D 高度场投影；水墨使用 FBM 与传统皴法（披麻/斧劈/飞白/苔点/云腰），禁止锯齿折线。
3. **金属 / 3D 光追类**：优先复用 `lib/rm.js`（Float16 HDR → DoF 散景 → 双尺度 Bloom → ACES 色调映射）；环境贴图必须同时包含亮柔光箱与**黑旗负补光（negative fill）**。
4. **机械 / 拟物类**：刚体碰撞、弹簧阻尼、钟摆/沙漏/翻牌/唱臂需遵循真实加速度与惯性过冲，禁止生硬匀速直线移动。

---

## 2. 硬性工程纪律（CI 自动拦截）

`npm run validate`（`scripts/validate-repo.js`）会自动检查以下规则，违者无法通过 CI：

- **绝对确定性**：`render(t)` 必须是时间 `t`（秒）的纯函数。**禁止** `Math.random()`、`Date.now()`、`performance.now()`；一律用 `Cine.mulberry32(seed)`、`Cine.hash1/2`、`Cine.noise2D`、`Cine.fbm2D`、`Cine.spring`。
- **零 ES Module**：一律使用经典 `<script src="../../lib/cine.js"></script>`（禁止 `type="module"`），确保双击 `index.html`（`file://`）即可预览。
- **零外网依赖**：禁止 `http://` / `https://` 外链字体/图片/脚本，禁止 `localStorage` / `sessionStorage` / `document.cookie`。
- **零默认水印**：`Cine.cfg({ ..., brand: '' })` 默认必须为空字符串 `''`，不得硬编码任何个人署名、头像、Logo 或引流文案。
- **防溢出排版**：所有可替换文本放进 `Cine.cfg({...})` 并配合 `CineKit.fitTextSize(...)`。

---

## 3. 核心共享库速览

| 文件 | 导出对象 | 核心能力 |
| :--- | :--- | :--- |
| `lib/cine.js` | `Cine` | `W=1920, H=1080`, `RS`, `NOLABEL`, `cfg(defaults)`, `scene(...)`, `makeStage(bg)`, `canvas2d(stage)`, `clamp/lerp/inv/remap/win`, `E.*` 缓动, `spring(t, opts)`, `mulberry32/hash1/hash2/noise1D/noise2D/fbm2D` |
| `lib/kit.js` | `CineKit` | `FONT_SANS/FONT_DISPLAY/FONT_MONO/FONT_SERIF`, `fitTextSize`, `drawTrackingText`, `drawCornerSignature`, `roundRectPath`, `rgba`, `drawVignette`, 程序纸纹与胶片颗粒 |
| `lib/gl.js` | `CineGL` | WebGL2 上下文、Shader 编译、Float16 HDR FBO（自动回退 RGBA8）、全屏四边形绘制 |
| `lib/rm.js` | `CineRM` | HDR 光线步进管线（Float16 HDR → CoC 景深 → 双尺度 Bloom → ACES 色调映射） |
| `audio/synth.js` | `synthesizePlan` | 48kHz 立体声 WAV 合成器，支持 30 种预设 `audioProfile` 与 `cues` 拟音事件 |

---

## 4. 新增第 31+ 种风格步骤

1. 创建目录 `styles/31-your-slug/`，包含 `index.html` 与 `meta.json`：
   ```json
   {
     "id": "31",
     "slug": "your-slug",
     "name": "你的风格名",
     "nameEn": "Your Style Name",
     "duration": 6,
     "fps": 30,
     "mb": 4,
     "shutter": 0.5,
     "audioProfile": "comic",
     "palette": ["#0f172a", "#38bdf8", "#fbbf24", "#f8fafc"]
   }
   ```
2. 在 `docs/catalog.json` 追加对应记录，并导出 `960×540` 缩略图至 `docs/preview-31.jpg`。
3. 在 `SKILL.md` 代号表、`references/styles-catalog.md`、`docs/STYLES.md` 同步登记。
4. 抽取 4 个关键帧目视检查 + 跑正式渲染与验收：
   ```bash
   node make.js style 31 --force --verify
   npm run validate
   ```

可用预设 `audioProfile`：`candy`, `comic`, `hopper`, `shuttercam`, `jackpot`, `ink`, `chrome`, `collage`, `lidar`, `clay`, `swiss`, `globe`, `isometric`, `editorial`, `fourier`, `livecode`, `odometer`, `shatter`, `foil`, `splitflap`, `bauhaus`, `vinyl`, `waxseal`, `gashapon`, `cradle`, `hourglass`, `snowglobe`, `scale`, `metronome`, `archery`。
