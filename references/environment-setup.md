# 环境检测与跨平台安装手册

向用户介绍环境要求时，**先明确结论**：

> **100% 本地离线运行。不需要 Python，也不需要 Remotion / React / Webpack，无需任何 API Key。**
> 只需要 4 个轻量核心项：**Node.js 18+、`playwright-core`、Chrome/Edge/Chromium 浏览器、FFmpeg（含 `ffprobe`）**，渲染中文标题再确认一下系统中文字体即可。

---

## 1. 一键诊断命令

> `$XM` 为本 Skill（`SKILL.md`）所在的安装根目录。

```bash
# A. 未确认是否安装 Node.js 时，先运行轻量 Shell 预检（同时检查安装完整性）：
bash "$XM/scripts/check_env.sh"

# B. 只读诊断（不修改任何文件）：
node "$XM/make.js" doctor

# C. 获取机器可读 JSON（方便 Agent 自动判断缺失项）：
node "$XM/scripts/setup.js" --json
```

---

## 2. 依赖清单与用途

| 依赖 | 必需 | 版本/要求 | 作用 |
| :--- | :---: | :--- | :--- |
| Node.js + npm | 是 | `>= 18.0.0` (推荐 LTS) | 运行 CLI、渲染调度、质检脚本与纯 JS 音频合成器 |
| `playwright-core` | 是 | 在 `$XM` 执行 `npm install` | 控制无头浏览器按精确时间戳逐帧截图 |
| Chrome / Edge / Chromium | 是 | 系统任一或 Playwright Chromium | 渲染 HTML5 Canvas 2D 与 WebGL2 Float16 HDR |
| FFmpeg（含 `ffprobe`） | 是 | 含 `libx264` / `aac` / `tmix` / `loudnorm` | 亚像素运动模糊混合、H.264 编码、`-15 LUFS` 响度标准化与 `verify.js` 质检 |
| 中文字体 | 推荐 | 系统内置或 `fonts-noto-cjk` | 保障中文主副标题清晰渲染不缺字 |

---

## 3. 分操作系统安装命令

### macOS (Apple Silicon / Intel)

```bash
# 如未安装 Homebrew，请先参考 https://brew.sh
brew install node ffmpeg

# 在 Skill 根目录安装唯一 npm 依赖并检测/准备浏览器
cd "$XM" && npm install && npm run setup
```

- GPU 加速：自动启用 ANGLE `Metal`。
- 浏览器：优先复用 `/Applications/Google Chrome.app`、Chromium、Edge 或 Brave；若均未安装，`npm run setup` 会自动下载 Playwright Chromium。
- 中文字体：自动使用系统内置 **PingFang SC**。

### Windows 10 / 11 (PowerShell)

```powershell
winget install OpenJS.NodeJS.LTS
winget install Gyan.FFmpeg

# 重要：安装完成后务必关闭并重开终端 / AI 编辑器，使 PATH 生效！

cd "$XM"
npm install
npm run setup
```

- GPU 加速：自动启用 ANGLE `D3D11`。
- 浏览器：优先复用系统自带 Microsoft Edge 或 Google Chrome；若未找到，`npm run setup` 自动下载 Playwright Chromium。
- 中文字体：自动使用系统内置 **Microsoft YaHei（微软雅黑）**。

### Linux (Ubuntu / Debian)

```bash
# Node.js 18+ 建议通过 nvm 或 NodeSource 安装
sudo apt-get update
sudo apt-get install -y ffmpeg fonts-noto-cjk
fc-cache -fv

cd "$XM"
npm install
npx playwright-core install chromium
npx playwright-core install-deps chromium
npm run doctor
```

---

## 4. 安装完整性提醒（`skills` CLI 避坑）

`xkong-motion` 是根目录自包含 Skill，包含 `make.js`、`render.js`、`styles/`、`lib/`、`audio/`、`comp/`、`scripts/`、`references/`、`docs/` 等 100+ 文件，缺一不可。若安装后目录里只有 `SKILL.md` 一个文件，说明旧版 `skills` CLI（`<= 1.5.15`）存在只同步单文件的 bug，请升级后重装：

```bash
npx skills@latest add Xkongai/xkong-motion
# 或直接用 git clone 兜底安装到你的 skills 目录：
git clone https://github.com/Xkongai/xkong-motion ~/.agents/skills/xkong-motion
```

---

## 5. 常见报错与修复

| 现象 / 报错 | 原因 | 修复命令 / 做法 |
| :--- | :--- | :--- |
| `ffmpeg not found in PATH` | 未安装或终端未刷新 PATH | macOS：`brew install ffmpeg`；Windows：`winget install Gyan.FFmpeg` 后**重启终端** |
| `No Chrome/Chromium binary found` | 无系统浏览器且未装 Chromium | 在 `$XM` 执行 `npx playwright-core install chromium` 或设置 `CHROME_PATH` |
| `WebGL2` / `Shader` 初始化失败 | 无头环境缺少硬件 GPU 驱动 | 追加 `--swgpu` 切换至 SwiftShader 软件渲染 |
| 渲染耗时偏长 | 默认全高清 + 多倍运动模糊 | 调试用 `still` / `--draft`；正式版加 `--mb 2` 提速约 2 倍 |
| 中文显示方块 / 缺字 | Linux 缺少 CJK 字体 | 安装 `fonts-noto-cjk` 并运行 `fc-cache -fv` |
| 磁盘缓存变大 | `frames/` 保留断点续传帧 | 运行 `node "$XM/make.js" clean`，或渲染时加 `--no-cache` |

---

## 6. 如果用户同时使用 Remotion

`xkong-motion` 本身**不依赖 Remotion**。若你有现成的 Remotion 项目，想把导出的 MP4 作为高燃片头 / 章节卡嵌入整片：

```bash
node "$XM/make.js" style 02 --out ./public/intro-02.mp4 --set title="你的标题"
```

```tsx
import { OffthreadVideo, staticFile } from 'remotion';

export const IntroClip = () => <OffthreadVideo src={staticFile('intro-02.mp4')} />;
```

默认输出 `H.264 (avc1) · yuv420p (tv) · 30fps · 48kHz stereo AAC (-15 LUFS) · +faststart`，Remotion / 剪映 / Premiere / Final Cut Pro / DaVinci Resolve 均可免转码直接导入。
