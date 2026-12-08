<sub>🌐 <a href="README.md">中文</a> · <b>English</b></sub>

<div align="center">

<br>

<img src="docs/author/avatar.png" width="68" alt="小孔的Ai奇异点 (XKong)" style="border-radius:50%;" />
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/author/logo-light.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/author/logo-dark.png" />
  <img src="docs/author/logo-dark.png" height="28" alt="小孔的Ai奇异点 (XKong)" />
</picture>

# xkong-motion

> *"Type one prompt. Get a pure-code motion video rendered locally."*
> *「一句话，算出来能直接发的动效视频。」*

[![License: MIT](https://img.shields.io/badge/License-MIT-4ade80.svg)](LICENSE)
[![Styles](https://img.shields.io/badge/Styles-30%20Curated-38bdf8.svg)](docs/STYLES.md)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-22c55e.svg)](docs/ENVIRONMENT.md)
[![Zero Deps](https://img.shields.io/badge/Zero-Python%20%7C%20Remotion-f59e0b.svg)](docs/ENVIRONMENT.md)
[![100% Local](https://img.shields.io/badge/100%25-Local%20Offline-0ea5e9.svg)](SECURITY.md)
[![Watermark](https://img.shields.io/badge/Output-Zero%20Watermark-10b981.svg)](SECURITY.md)
[![skills.sh](https://img.shields.io/badge/skills.sh-Compatible-111827.svg)](SKILL.md)

<br>

**Type one sentence in your AI coding agent and get a publish-ready 1080p motion video with procedural stereo audio.**

Every frame (WebGL2 Float16 HDR raymarching, glass caustics, 2.5D heightfield shadows, procedural xuan-paper ink wash, physical rigid-body props) and every `48kHz` stereo score/foley track is computed deterministically from code.

Zero stock footage · Zero external templates · Zero copyrighted audio · **No Python · No Remotion** · **Zero default watermark on outputs** · MIT licensed.

<br>

<img src="docs/gifs/hero-reel.gif" alt="xkong-motion flagship montage (watermark-free)" width="96%" />

<br>

```bash
npx skills@latest add Xkongai/xkong-motion
```

<sub>Agent-agnostic — Antigravity · Claude Code · Codex · Cursor · OpenClaw · WorkBuddy</sub>

<br>

> 🆕 **v1.0.0 Initial Release (by 小孔的Ai奇异点 / XKong)**: Ships **30 curated pure-code motion video styles (`01`–`30`, actively expanding)** inside a root self-contained `SKILL.md` package — with one-flag **`16:9` / `9:16` vertical export**, **3-direction visual comparison boards**, **copy-overflow `preflight` checks**, **hard red/yellow/green `verify` gates**, and **per-style customizable 30-style showcase reels (`reel --config`)**.

<br>

[Flagship Demos](#-flagship-demos-top-6--watermark-free) · [Quick Install](#-quick-install) · [Workflow Gallery](#-workflow-demo-gallery) · [All 30 Styles](#-full-30-style-visual-gallery) · [Architecture](#-why-more-than-a-template-folder) · [Security](#-security--data-flow) · [Live Gallery](https://xkongai.github.io/xkong-motion/) · [Author](#-about-the-author)

</div>

---

## 🎬 Flagship Demos (Top 6 · Watermark-Free)

All looping GIFs below are exported straight from raw, watermark-free render frames — no After Effects, no stock assets, no copyrighted music:

| `01` · Candy 3D Domino (`10s` · Light · WebGL2) | `02` · Pop-Art Comic (`6s` · Dark · Canvas 2D) |
| :---: | :---: |
| ![01 Candy 3D Domino](docs/gifs/demo-01.gif) | ![02 Pop-Art Comic](docs/gifs/demo-02.gif) |
| 24K gold sphere + coupled domino glass caustics | Ben-Day halftones + 4-panel slam + 3D page curl |

| `03` · 4-World Hopper (`6s` · Light · Canvas 2D) | `04` · Optical Shutter (`6s` · Light · Canvas 2D) |
| :---: | :---: |
| ![03 4-World Hopper](docs/gifs/demo-03.gif) | ![04 Optical Shutter](docs/gifs/demo-04.gif) |
| Gravity bounces + radial shockwave world swaps | 8-blade iris + autofocus burst + 35mm lightbox |

| `05` · 3D Speedcube (`6s` · Dark · Canvas 2D) | `06` · Ink Wash Scroll (`10s` · Light · WebGL2) |
| :---: | :---: |
| ![05 3D Speedcube](docs/gifs/demo-05.gif) | ![06 Ink Wash Scroll](docs/gifs/demo-06.gif) |
| 27-cubie 3D slice twists + golden solve glow | Procedural xuan paper + ink bloom + seal stamp |

<br>

<img src="docs/cover.jpg" alt="xkong-motion 3x2 Showcase Cover" width="100%" />

---

## ⚡ Quick Install

`SKILL.md` sits right at the repository root — **one command installs the entire self-contained engine, 48kHz audio synthesizer, verification scripts, and all 30 styles.**

```bash
# Recommended (universal skills CLI)
npx skills@latest add Xkongai/xkong-motion
```

> **Important note on older `skills` CLI (`<= 1.5.15`)**: Older versions only synced `SKILL.md` and skipped subdirectories. Always use `npx skills@latest add Xkongai/xkong-motion`, or fall back to `git clone`:

```bash
git clone https://github.com/Xkongai/xkong-motion.git ~/.agents/skills/xkong-motion
# or for Claude Code:
git clone https://github.com/Xkongai/xkong-motion.git ~/.claude/skills/xkong-motion
```

### Runtime Prerequisites

> **No Python. No Remotion / React bundler. No API keys.**

- **macOS**: `brew install node ffmpeg`
- **Windows**: `winget install OpenJS.NodeJS.LTS` & `winget install Gyan.FFmpeg` *(restart terminal afterwards)*
- **Ubuntu / Debian**: Node.js 18+, plus `sudo apt-get install -y ffmpeg fonts-noto-cjk`

```bash
cd ~/.agents/skills/xkong-motion
npm install && npm run setup
```

*Already using **Remotion**? Drop any exported MP4 into `public/` and embed with `<OffthreadVideo src={staticFile('intro.mp4')} />`. Exports use QuickTime/NLE-safe `H.264 (avc1) · yuv420p (tv) · 30fps · 48kHz stereo AAC (-15 LUFS) · +faststart`.*

---

## 📈 Star History

<a href="https://www.star-history.com/#Xkongai/xkong-motion&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Xkongai/xkong-motion&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=Xkongai/xkong-motion&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=Xkongai/xkong-motion&type=Date" width="88%" />
 </picture>
</a>

---

## 🧪 Workflow Demo Gallery

| Three-Direction Visual Board (`make.js board`) | One-Sentence Hot-Swap & Zero Watermark (`--set`) |
| :---: | :---: |
| ![Direction Board](docs/demos/direction-board.jpg) | ![Zero Watermark Ink](docs/demos/custom-ink-06.jpg) |
| Pick A / B / C across contrasting visual families before rendering | Every style defaults to `brand: ''` — spotless output corners |

| One-Flag `9:16` Portrait + 4×1 QA Strip (`--aspect 9:16`) | Per-Style Custom Multi-Style Reel (`reel --config`) |
| :---: | :---: |
| ![9:16 Portrait Strip](docs/demos/portrait-9x16-strip.jpg) | ![Custom Reel QA](docs/demos/custom-reel-qa.jpg) |
| Blurred vertical padding (`1080×1920`), zero subject cropping | Customize every style + your own avatar/logo with zero author info |

---

## 🎨 Full 30-Style Visual Gallery

Browse interactively with live search, GIF hover previews, and one-click prompt copy at **[Live Gallery →](https://xkongai.github.io/xkong-motion/)**. Full `Cine.cfg` parameter reference in [references/styles-catalog.md](references/styles-catalog.md).

### High-Energy Hooks (`6s`)
| `02` · Pop-Art Comic (Dark) | `03` · 4-World Hopper (Light) | `17` · Odometer Hook (Dark) |
| :---: | :---: | :---: |
| ![02](docs/preview-02.jpg) | ![03](docs/preview-03.jpg) | ![17](docs/preview-17.jpg) |

| `18` · Shatter Glass (Light) | `21` · Bauhaus Countdown (Light) |
| :---: | :---: |
| ![18](docs/preview-18.jpg) | ![21](docs/preview-21.jpg) |

### Editorial, Fine-Art & Aesthetic Showcases (`10s`)
| `01` · Candy 3D Domino (WebGL2) | `06` · Ink Wash Scroll (WebGL2) | `07` · Liquid Chrome (WebGL2) |
| :---: | :---: | :---: |
| ![01](docs/preview-01.jpg) | ![06](docs/preview-06.jpg) | ![07](docs/preview-07.jpg) |

| `08` · Collage Desk (WebGL2) | `10` · Clay Theater (WebGL2) | `11` · Swiss Kinetic (Light) |
| :---: | :---: | :---: |
| ![08](docs/preview-08.jpg) | ![10](docs/preview-10.jpg) | ![11](docs/preview-11.jpg) |

### Tech, Data, Science & Live Coding (`6s–10s`)
| `09` · LiDAR Point Cloud (WebGL2) | `12` · 3D Global Arcs (WebGL2) | `13` · Isometric City (10s) |
| :---: | :---: | :---: |
| ![09](docs/preview-09.jpg) | ![12](docs/preview-12.jpg) | ![13](docs/preview-13.jpg) |

| `14` · Financial Broadsheet (10s) | `15` · Fourier Chalkboard (10s) | `16` · Live Code Portal (6s) |
| :---: | :---: | :---: |
| ![14](docs/preview-14.jpg) | ![15](docs/preview-15.jpg) | ![16](docs/preview-16.jpg) |

### Physical & Mechanical Metaphors (`6s`)
| `04` · Optical Shutter | `05` · 3D Speedcube | `22` · Vinyl Turntable |
| :---: | :---: | :---: |
| ![04](docs/preview-04.jpg) | ![05](docs/preview-05.jpg) | ![22](docs/preview-22.jpg) |

| `23` · Molten Wax Seal | `25` · Newton's Cradle | `26` · Crystal Hourglass |
| :---: | :---: | :---: |
| ![23](docs/preview-23.jpg) | ![25](docs/preview-25.jpg) | ![26](docs/preview-26.jpg) |

| `27` · Lighthouse Snow Globe | `28` · Brass Balance Scale | `29` · Walnut Metronome |
| :---: | :---: | :---: |
| ![27](docs/preview-27.jpg) | ![28](docs/preview-28.jpg) | ![29](docs/preview-29.jpg) |

| `30` · Archery Bullseye |
| :---: |
| <img src="docs/preview-30.jpg" alt="30 Archery Bullseye" width="420" /> |

### Rankings, Reveals & Unboxing (`6s`)
| `19` · Foil Pack Reveal (Dark) | `20` · Split-Flap Board (Dark) | `24` · Retro Gashapon (Light) |
| :---: | :---: | :---: |
| ![19](docs/preview-19.jpg) | ![20](docs/preview-20.jpg) | ![24](docs/preview-24.jpg) |

---

## 🧠 Why More Than a Template Folder?

- **Self-contained & CWD-safe (`$XM`)**: Invoke from any project directory; relative `--out` paths resolve to your `process.cwd()` (default `./output/`), never cluttering the global Skill folder.
- **Two-Track Model Routing**: Frontier vision models customize freely or write style #31+; lightweight or text-only models follow `references/steady-track.md`.
- **Three-Direction Board + Full Catalog**: Generate `1920×660` 3-up boards with `make.js board` while keeping all 30 codes ready to pick.
- **Built-in Aspect Ratio & Watermark Flags**: `--aspect 16:9 | 9:16 | 9:16-crop` and `--wm ./my-logo.png` work directly on both `style` and `reel`.
- **Per-Style Customizable Showcase Reels**: Pass `--config ./reel-config.json` (see `references/reel-config.example.json`) plus `--avatar`, `--outro-logo`, and `--top-logo` from any directory.
- **Hard Quality Gates (`preflight.js` + `verify.js`)**: Copy overflow validation + automated codec, `yuv420p`, black-screen, silence, and `ebur128` LUFS checks + automatic contact sheets (2×2 landscape / 4×1 portrait). Red gate = blocked.
- **Local-Only Preference Ledger**: `~/.xkong-motion/prefs.json` remembers your preferred brand, theme, and recent/rejected styles locally — never uploaded.
- **Zero Default Watermark + Hard Guard**: All 30 styles default to `brand: ''`; `--wm`/`--avatar` explicitly reject `docs/author/` assets and CI enforces cleanliness.

---

## 💬 Quick CLI Reference

```bash
node "$XM/make.js" doctor                                 # Read-only environment check
node "$XM/make.js" list --theme dark --dur 6              # Filter by theme / duration / --search
node "$XM/make.js" board 02,05,16 --title "Product Demo"  # Build 3-direction comparison board
node "$XM/make.js" info 02                                # Inspect customizable Cine.cfg keys
node "$XM/make.js" preflight 02 --set title="Ship Fast"   # Validate copy length before render
node "$XM/make.js" still 02 4.8 --set title="Ship Fast"   # ~1s single-frame preview
node "$XM/make.js" style 02 --draft                       # Fast 540p draft MP4 (~3–6s)
node "$XM/make.js" style 02 --verify --no-cache \
  --out ./intro.mp4 --set title="Ship Fast"               # 16:9 1080p MP4 + quality gate + clean
node "$XM/make.js" style 02 --aspect 9:16 --verify        # One-flag 9:16 portrait (blurred bars)
node "$XM/make.js" style 02 --wm ./my-logo.png --verify   # Overlay your own transparent logo
node "$XM/make.js" reel all showcase-30 --verify          # One-command 30-style reel (no watermark)
node "$XM/make.js" reel all custom-reel \
  --config ./reel-config.json \
  --avatar ./my-avatar.png --outro-logo ./my-logo.png     # Per-style custom copy + your branding
node "$XM/make.js" clean                                  # Clean temporary frames/ cache
```

---

## 🔒 Security & Data Flow

`xkong-motion` runs **100% locally offline** with zero remote API calls, zero API keys, and zero telemetry. During rendering, `render.js` starts a temporary read-only static HTTP server bound strictly to `127.0.0.1` with `path.sep` traversal protection and closes it immediately on completion. Temporary staged `--avatar`/`--outro-logo` copies are cleaned up in `try/finally`. Full audit statement in **[SECURITY.md](SECURITY.md)**.

---

## ⚠️ Limitations

- Native canvas is **`1920×1080` (`16:9`) 30fps**; CLI includes built-in `--aspect 9:16` (blurred background, zero crop) and `--aspect 9:16-crop` (center fill) for `1080×1920` portrait output.
- Procedural Node.js audio covers music and foley, **not AI voiceovers (TTS)**.
- Best for deterministic physics, mechanical objects, 3D geometry, ink wash, and data motion — not live-action footage editing.
- Without a hardware GPU, the 7 WebGL2 styles (`01, 06, 07, 08, 09, 10, 12`) run slower via `--swgpu` SwiftShader fallback.

---

## 👤 About the Author

<table>
  <tr>
    <td width="116" align="center" valign="middle">
      <img src="docs/author/avatar.png" width="92" alt="小孔的Ai奇异点 (XKong)" style="border-radius:50%;" />
    </td>
    <td valign="middle">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/author/logo-light.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/author/logo-dark.png" />
        <img src="docs/author/logo-dark.png" height="34" alt="小孔的Ai奇异点 (XKong)" />
      </picture>
      <br><br>
      <strong>小孔的Ai奇异点 (XKong)</strong> — AI Content Creator &amp; Independent Toolmaker.
      <br><br>
      <sub><code>xkong-motion</code> started from a simple frustration: finding crisp, copyright-free motion intros for tech and explainer videos without opening heavy editing suites took way too long. After iterating on and discarding over a dozen weaker drafts, these 30 curated styles were packaged into an open-source Agent Skill anyone can install, pick by code, customize in one sentence, and render cleanly offline with zero default watermarks.</sub>
    </td>
  </tr>
</table>

---

## 📄 License

[MIT License](LICENSE) — free for personal and commercial use.
