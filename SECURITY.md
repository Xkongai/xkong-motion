# Security & Data-Flow Statement

`xkong-motion` 的核心设计与渲染链路 **100% 在用户本机离线运行**——**零远程 API 调用、零 API Key、零遥测（telemetry）、零隐私数据上传**。欢迎直接使用你的 AI Agent 对照源码逐条核验本声明。

---

## Complete List of Network Destinations

| 阶段 | 网络目标 | 是否必需 | 说明 |
| :--- | :--- | :---: | :--- |
| **日常渲染 / 音频合成 / 质检** | **无（仅 `http://127.0.0.1:<随机空闲端口>` 本机回环）** | 仅本机 | `render.js` 在每次渲染期间临时启动仅监听 `127.0.0.1` 的只读静态 HTTP 服务，用于给本地无头 Chromium 加载当前仓库内的 HTML/JS，渲染结束立即关闭（`server.close()`）。 |
| **首次 `npm install`** | npm registry (`registry.npmjs.org`) | 首次一次 | 仅安装 1 个直接依赖：`playwright-core`（MIT / Apache-2.0）。 |
| **可选 Chromium 下载** | Playwright CDN（仅当本机未装 Chrome/Edge/Chromium 且用户主动执行 `npm run setup` 时） | 可选 | 若系统已安装 Google Chrome / Microsoft Edge / Chromium / Brave，**不会触发任何浏览器下载**。 |
| **30 套风格源码（`styles/01..30`）** | **无** | — | CI（`npm run validate`）强制禁止任何 `http://` / `https://` 外链脚本、字体或图片。 |

**明确声明**：本仓库**没有任何**发往作者服务器、第三方统计平台或云端大模型接口的请求。

---

## API Keys

本仓库**不需要、也不读取**任何 API Key、Token 或账号凭证（不读取 `.env`）。

---

## Static Server Path-Traversal Protection

`render.js` 内置的 `127.0.0.1` 静态文件服务：
- 仅响应本地回环接口（不监听 `0.0.0.0`），局域网与公网均不可访问；
- 对请求 URI 做 `decodeURIComponent` 异常处理（非法编码返回 `400`）；
- 通过 `path.resolve(absRoot, relPath)` 规范化路径后，强制校验 `fullPath === absRoot || fullPath.startsWith(absRoot + path.sep)`（带路径分隔符防同前缀兄弟目录绕过），越界请求一律返回 `403 Forbidden`。

---

## Explicit Consent Gate

`SKILL.md` 规定：
- 在执行系统级软件安装命令（`brew` / `winget` / `apt`）前，AI Agent 必须先征得用户明确同意。
- `node make.js doctor`、`node scripts/setup.js --check` 与 `bash scripts/check_env.sh` 均为**纯只读诊断**，不会安装软件或修改磁盘文件。

---

## Local Files Written Outside the Skill Directory

| 路径 | 写入时机 | 内容 | 清理方式 |
| :--- | :--- | :--- | :--- |
| `./output/*`（或 `--out` 指定路径） | 用户执行 `still` / `style` / `reel` / `board` / `verify --sheet` 时 | 生成的静帧 JPG、MP4 视频与四宫格质检图 | 用户自行管理删除 |
| `~/.xkong-motion/prefs.json` | **仅在**用户调用 `make.js prefs set/log/reject` 时 | 纯本地 JSON（用户自设署名、深浅偏好、近期使用与避选代号），**永不上传** | `node make.js prefs reset` |
| `$XM/frames/*`（或 `--cache-dir`） | 渲染帧序列用于断点续传与亚像素运动模糊 | 临时 JPG 帧与 `cues.json` | 加 `--no-cache` 自动清理，或运行 `node make.js clean` |

---

## Environment Variables Read

- `CHROME_PATH`（可选）：用户手动指定 Chrome/Chromium 可执行文件路径。
- `PROGRAMFILES` / `PROGRAMFILES(X86)` / `LOCALAPPDATA` / `WINDIR`（仅 Windows）：只读探测系统已安装的 Chrome/Edge 与微软雅黑字体。
- `HOME`（via `os.homedir()`）：只读探测 Playwright 浏览器缓存目录，以及读写 `~/.xkong-motion/prefs.json`。

---

## Subprocesses

本仓库仅通过 `child_process.spawnSync`（`shell: false`，除 Windows 下 `npm run setup` 调用 `npx` 安装 Chromium 外）调用以下本地可执行程序，不拼接不可信 shell 字符串：
- `node`（当前 Node.js 进程 `process.execPath`）
- `ffmpeg` / `ffprobe`（视频编码、运动模糊混合、响度均衡、黑场/静音检测、质检拼图）
- `fc-list`（仅 Linux，只读检测是否安装中文字体）
- 系统 Chrome / Edge / Chromium（通过 `playwright-core` `chromium.launch` 以 `headless: true`、`--mute-audio` 启动）

---

## File Deletion Boundaries

脚本仅在以下明确范围内执行删除（`fs.rmSync`）：
- 临时 WAV 音频文件（`*.tmp.wav` / `_reel_tmp_*`）、子采样 `_sub/` 目录，以及 `reel` 运行期间临时托管的用户自有图片副本（`frames/_reel_assets_*`，通过 `try/finally` 自动清理）；
- `--force`、`--no-cache` 或 `node make.js clean` 指定的 `frames/` 帧缓存目录；
- `verify.js` 生成四宫格拼图后的 4 张临时单帧 JPG；
- `prefs.js reset` 删除 `~/.xkong-motion/prefs.json`。

**绝不会**删除用户项目代码、文档或非缓存目录文件。

---

## Dependencies

仅 **1 个** npm 直接依赖：`playwright-core`（`^1.52.0`）。无 Python 依赖、无 native C++ 编译插件、无 postinstall 钩子脚本。

---

## Output Watermark & Author Asset Separation

- `docs/author/` 仅包含用于 GitHub `README.md` / `README.en.md` 作者介绍区的静态展示图片。
- 全部 30 套风格默认 `brand: ''`，`comp/reel.html` 与 `comp/card.html` 默认不包含任何作者昵称、头像、Logo 或引流文案；该规则由 `scripts/validate-repo.js` 与 GitHub Actions CI 强制校验。

---

## Reporting a Vulnerability

如发现路径校验、子进程参数或脚本安全问题，请在仓库开启 Security Advisory 或提交最小复现 Issue，我们会第一时间核查修复。
