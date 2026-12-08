---
name: xkong-motion
description: >
  Self-contained pure-code motion video Skill with 30+ curated deterministic HTML5 Canvas & WebGL2
  styles (codes 01–30) and zero-copyright 48kHz procedural audio. Runs 100% locally with Node.js,
  Playwright/Chromium, and FFmpeg (no Python, no Remotion, no API keys, zero telemetry). Guides
  users through environment setup, 3-direction visual comparison boards, code-based style picking,
  copy preflight checks, visual spot-checking, hard-gate MP4 verification, and multi-style reel
  assembly. Use when a user wants to create, pick, customize, or combine code-generated intro hooks,
  explainer visuals, data posters, kinetic typography, or showcase reels. Do not use for editing
  live camera footage, remote AI diffusion video APIs, or coding Remotion React components unless
  importing rendered MP4 clips.
license: MIT
metadata:
  version: "1.0.0"
  author: "小孔的Ai奇异点 (XKong)"
  category: motion-video
  styles_count: "30"
---

# xkong-motion · 纯代码动态视频导演 Skill

> **一句话，算出来能直接发的动效视频。**
> 100% 本地离线运行 · **零视频素材 · 零版权音乐 · 零 Python · 零 Remotion · 零个人水印残留**。

本 Skill 内置 **30 套精选物理与图形动态视频风格（代号 `01`–`30`，持续扩充）**、确定性逐帧渲染器（支持 Halton 亚像素运动模糊与 Metal/D3D11 硬件加速）、纯 Node.js `48kHz` 立体声配乐/拟音合成器，以及完整的 **字数预检（`preflight`）→ 视觉盲选板（`board`）→ 红绿灯质检门禁（`verify`）** 交付链。

> **路径约定（必读）**：下文所有命令中的 **`$XM`** 指**本 `SKILL.md` 所在的根目录**，而不是用户当前的工作目录。从任意用户目录执行 `node "$XM/make.js" ...` 时，相对 `--out` 路径会自动解析到用户当前目录；未传 `--out` 时默认输出到当前目录的 `./output/`，**不会污染 Skill 安装目录**。

---

## 先分档：两种走法

根据当前模型能力与任务复杂度选择走法（可随时切换）：

- **开阔档（放手做）**：强推理 + 视觉读图模型，或需要深度改配色/镜头/节奏/新写第 31+ 种风格。30 套风格是起点与下限，可在副本中自由改造与突破；**下方「窄桥硬红线」与 `verify.js` 红灯门禁照守**。
- **轨道档（照着走）**：轻量档模型（haiku / flash / mini / lite）、当前会话无读图能力或上下文吃紧、或 `verify.js` 红灯连续两轮未消。直接按 **[`references/steady-track.md`](references/steady-track.md)** 执行：只读点名文件、纯 `--set` 热改词、逐条过 `preflight` → `still` → `style --verify`。

## 按需加载参考手册

| 何时阅读 | 文件路径 |
| :--- | :--- |
| 分系统安装命令（macOS / Windows / Linux）、报错排查与 Remotion 混剪对接 | `references/environment-setup.md` |
| 某一代号的完整 `Cine.cfg` 参数表、默认值、推荐抽帧秒数与示例命令 | `references/styles-catalog.md` |
| 场景化改词范例（Happy Path / 稳健多槽位 / 反面修正）、水印与 9:16 竖屏配方 | `references/prompt-templates.md` |
| 自定义多风格 / 30 风格合集配置模板（可逐条定制每款风格文案与片头片尾） | `references/reel-config.example.json` |
| 真实踩坑沉淀：最常见的 6 种做坏方式与审美避坑指南 | `references/anti-slop-pitfalls.md` |
| 轻量模型 / 无读图能力时的稳妥轨道清单 | `references/steady-track.md` |
| 深度修改配色/动画，或新增第 31+ 种确定性纯代码风格 | `references/authoring-new-style.md` |

---

## 开工两秒快检（每次任务先跑）

```bash
node "$XM/make.js" doctor          # 若尚未安装 Node.js，改跑：bash "$XM/scripts/check_env.sh"
node "$XM/make.js" prefs show      # 读取纯本地 ~/.xkong-motion/prefs.json（偏好署名/底色/近期已用账本）
```

> 首次安装如缺少 `node_modules/playwright-core`，先提示用户执行：`cd "$XM" && npm install && npm run setup`。
> 若 `check_env.sh` 报核心文件缺失，提醒用户旧版 `skills` CLI（`<=1.5.15`）存在单文件同步 bug，升级后重装即可（`npx skills@latest add` 或 `git clone`）。

---

## 核心四步工作流

### 第 1 步：环境确认与分系统配置引导（首次必做）

首次使用或 `doctor` 未通过时，先**明确告知用户真实技术栈**：
- **必需 4 项**：`Node.js >= 18`（含 `npm`）、`playwright-core`、系统 `Chrome / Edge / Chromium`（未装时 `npm run setup` 自动下载）、`FFmpeg`（含 `ffprobe`）。
- **推荐 1 项**：中文字体（macOS 自带 PingFang SC / Windows 自带微软雅黑 / Linux 装 `fonts-noto-cjk`）。
- **明确不需要**：**不需要 Python**，也**不需要 Remotion / React 打包器**（若用户已有 Remotion 项目，导出 MP4 后可用 `<OffthreadVideo>` 直接嵌入）。

若缺依赖：读取 `references/environment-setup.md`，仅给出**匹配用户当前系统**的命令；执行系统级安装命令（`brew` / `winget` / `apt`）前须先征得用户同意，Windows 安装 FFmpeg 后提醒重启终端。重新跑 `doctor` 全绿后再进入第 2 步。

---

### 第 2 步：选风格（单条 / 多条 / 30 风格一键合集）

- **无论用户是否给出主题，都要让用户知道全部 30 种可选风格**（`01`–`30`），并且告诉用户支持：**① 做单条风格、② 挑几条组合、或 ③ 逐条定制后一键合成完整 30 种风格弹球穿梭合集**。
- **情况 A · 用户想浏览全部风格 / 未指定代号**：完整列出下方 **`01`–`30` 风格代号清单**供挑选。
- **情况 B · 用户只说了视频主题、没定代号（推荐：对比板 + 完整清单兜底）**：
  1. 结合 `prefs show` 的近期账本，主动**避开最近刚用过的代号与用户否决过的风格**。
  2. 挑出 **3 个差异明显**（不同视觉家族、兼顾深浅底色）的候选代号，生成三联对比板：
     ```bash
     node "$XM/make.js" board 02,05,16 --title "你的视频主题" --out ./output/direction-board.jpg
     ```
  3. 展示对比板截图与推荐理由，**同时附上完整 `01`–`30` 代号清单供兜底挑选**，停下来等用户拍板（回复 A/B/C、指定代号，或回复 `all` 做 30 风格合集）。

| 代号 | 风格名称 | 英文 Slug | 时长 | 底色 | 适用赛道 | 核心视觉亮点 |
| :---: | :--- | :--- | :---: | :---: | :--- | :--- |
| **01** | 糖果彩玻多米诺 | `candy-3d` | 10s | 浅底 | 品牌电商 / 3C 美学 | 24K 金球滚落撞击彩玻骨牌 + 彩虹焦散 |
| **02** | 波普网点分镜 | `pop-comic` | 6s | 深底 | 热点盘点 / 知识拆解 | 红黄蓝苯戴网点 + 斜切四格分镜 + 3D 卷角翻页 |
| **03** | 弹跳万象穿梭 | `world-hopper` | 6s | 浅底 | 综合盘点 / 频道总片头 | 棱镜球重力四连弹 + 冲击波瞬切四重世界 |
| **04** | 光学快门定格 | `camera-shutter` | 6s | 浅底 | 视觉摄影 / 电影解说 | 八叶片机械光圈 + 自动合焦三连拍 + 35mm 观片台 |
| **05** | 三阶魔方归位 | `rubiks-solve` | 6s | 深底 | 破局思维 / 商业复盘 | 27 块黑底 3D 魔方三次 90° 旋切六面归位 |
| **06** | 宣纸水墨山河长卷 | `ink-scroll` | 10s | 浅底 | 国学 / 历史 / 人文长片 | 程序熟宣纤维 + 毛细洇墨 + 皴法孤松与朱砂篆印 |
| **07** | 高速摄影液态铬金 | `liquid-chrome` | 10s | 深底 | 商业财经 / 科技发布会 | HDR 二次光追反射 + 1000fps 皇冠水花与景深 |
| **08** | 手作撕纸拼贴桌面 | `collage-desk` | 10s | 深底 | 热点观点 / 创意混剪 | 12fps 定格撕纸毛边 + 2.5D 高度场投影 + 夕阳窗影 |
| **09** | 三维点云扫描 | `neural-lidar` | 10s | 深底 | 科技前沿 / 论文可视化 | WebGL2 激光扫频粒子跃迁 + 光圈 CoC 散景 |
| **10** | 手捏彩泥定格剧场 | `clay-theater` | 10s | 深底 | 趣味科普 / 寓言故事 | 12fps 逐格定格 + 木台三丘软泥 + 提灯夜行 |
| **11** | 瑞士国际排印 | `swiss-kinetic` | 10s | 浅底 | 平面设计 / 观点输出 | 120 BPM 四幕反色律动 + 包豪斯红黑网格 |
| **12** | 三维地球全球飞线 | `globe-network` | 10s | 深底 | 跨境出海 / 宏观商业 | 透视锁定点阵地球 + 地平线遮挡 + 跨洲大圆飞线 |
| **13** | 正交等轴测动态筑城 | `isometric-city` | 10s | 浅底 | 商业模式 / 供应链科普 | 钢柱拔起 + 逐层砌墙封顶 + 塔吊与高架轻轨 |
| **14** | 多维财经报刊数据画报 | `editorial-data` | 10s | 浅底 | 宏观经济 / 研报解析 | 三镜头报刊运镜 + 1.75x 光学放大镜 + 排位竞速 |
| **15** | 渐进傅里叶谐波黑板 | `fourier-chalkboard` | 10s | 深底 | 硬核科普 / 数学算法 | 1→15 阶渐进本轮合成 + 水平投影 + 四通道示波 |
| **16** | 代码自绘跃迁 | `live-code` | 6s | 浅底 | AI 编程 / 开发工具 | 双栏工程台流式写码 + 深钴蓝冲击波 + 穿球转场 |
| **17** | 极速滚轮悬念 | `odometer-hook` | 6s | 深底 | 深度复盘 / 数据实证 | 运动模糊机械滚轮计数器 + 红底悬念卡 + 问号化球 |
| **18** | 内侧敲屏破壁 | `shatter-glass` | 6s | 浅底 | 高燃破题 / 观点反转 | 磨砂封印熔金裂纹 + 80 块 3D 碎屏炸飞 + 骄阳海报 |
| **19** | 流光礼盒揭秘 | `foil-reveal` | 6s | 深底 | 热点盘点 / 课程发布 | 红金礼盒激光裁封 + 三联全息阵列 + 180° 彩虹翻卡 |
| **20** | 机械翻牌巨幕 | `split-flap` | 6s | 深底 | 榜单发布 / 商业周刊 | 黄铜航站框四色翻页牌 + 对角波浪翻页转场 |
| **21** | 包豪斯原色卡点 | `bauhaus-countdown` | 6s | 浅底 | 平面设计 / 节奏盘点 | 红黄蓝三原色构成 + 四重几何快门极速倒数 |
| **22** | 黑胶唱机声浪 | `vinyl-turntable` | 6s | 浅底 | 音乐播客 / 深度长谈 | 拉丝铝唱盘起转 + S 型唱臂落针 + 64 道环形频谱 |
| **23** | 火漆金印封缄 | `wax-seal` | 6s | 浅底 | 深度书评 / 严选专栏 | 四折羊皮纸信封 + 炽红火漆倾倒 + 24K 黄铜浮雕印 |
| **24** | 复古玻璃扭蛋机 | `gashapon-pop` | 6s | 浅底 | 创意盲盒 / 好物开箱 | 玻璃球罩 14 颗双色扭蛋 + 旋钮拧动 + 金蛋破壳 |
| **25** | 镜面金钢牛顿摆 | `newtons-cradle` | 6s | 浅底 | 商业推演 / 逻辑分析 | 五球双线相切摆动 + 镜面反射 + 金光脉冲传导 |
| **26** | 流金水晶沙漏 | `hourglass-flip` | 6s | 浅底 | 高效认知 / 读书精讲 | 黄铜云台 180° 翻转 + 双球水晶折射 + 纯金流沙 |
| **27** | 微缩水晶雪景球 | `snow-globe` | 6s | 浅底 | 认知领航 / 深度人文 | 球体摇晃惯性 + 130 颗流金雪珠螺旋 + 灯塔扫光 |
| **28** | 皇家黄铜双盘天平 | `balance-scale` | 6s | 浅底 | 价值判断 / 商业决策 | 铅垂双铜盘 + 黑铁砝码压低 + 切面钻石逆转归零 |
| **29** | 胡桃木机械节拍器 | `wood-metronome` | 6s | 浅底 | 剪辑节奏 / 叙事卡点 | 3D 锥形胡桃木琴箱 + 金游码滑锁 + 120BPM 声波弧 |
| **30** | 黄金箭羽三连贯靶 | `archery-target` | 6s | 浅底 | 精准定位 / 实战干货 | 3D 草编五环立靶 + 三支羽箭破空震颤 + 十环金波 |

> 也支持筛选：`node "$XM/make.js" list --theme dark --dur 6 --search 商业`

---

### 第 3 步：采集内容、确认画幅与水印，并过 `preflight`

1. 查看真实可调槽位：`node "$XM/make.js" info <id>`（完整参数见 `references/styles-catalog.md`）。
2. **一次性确认以下 5 个必选项**（用户已明确说明的直接采用，不重复追问）：
   - **画幅比例（必问）**：
     - **`16:9` 横屏**（`1920×1080`，原生画布，默认）
     - **`9:16` 竖屏 · 毛玻璃留白**（`1080×1920`，`--aspect 9:16`，上下柔焦延展、**不裁切主体**）
     - **`9:16` 竖屏 · 居中满屏裁切**（`1080×1920`，`--aspect 9:16-crop`）
   - **视频形式**：单条视频 / 多条独立导出 / **多风格（或全部 30 种）弹球穿梭合集**
   - **主题与文案**：主/副标题及分幕文案（多槽位风格如 `02/17/19/20/21` 先代拟精炼文案；若做定制合集，按 `references/reel-config.example.json` 生成 JSON 为每款风格单独配文案）
   - **个人署名与自定义 Logo/头像（默认全空、零水印）**：
     - 角落文字 `brand` 默认 `""`；仅当用户提供自己的频道名或本地 `prefs.brand` 已配置时填入。
     - 如用户要加**自己的**右上角 Logo 水印：直接传 `--wm ./user-logo.png`（深底用浅标，浅底用深标）。
     - 如做合集且用户要放**自己的**片尾头像/Logo/顶部标志：直接传 `--avatar ./a.png --outro-logo ./l.png --top-logo ./t.png`（支持任意路径，自动临时托管并清理；**严禁引用 `docs/author/`**）。
   - **交付档位与定制深度**：先看 540p 草稿（`--draft`）还是直接出 1080p 正式 MP4；仅改文案走 **热替换模式**（纯 `--set` / `--config`），改配色/图形/时长走 **副本定制模式**（先读 `references/authoring-new-style.md`）。
3. **强制文案预检**（防文字裁切与缩成蚂蚁字）：
   ```bash
   node "$XM/make.js" preflight <id> --set title="..." sub="..."
   ```
   出现 **`RED` 红灯**（如印章超过 4 字、主标题超长）必须先精炼文案直到清红。

---

### 第 4 步：静帧抽检 → 渲染 → `verify.js` 硬门禁交付

1. **先抽 2–4 张静帧并读图检查**（10s 风格：`2.2s / 5.5s / 8.8s`；6s 风格：`1.2s / 3.0s / 4.8s / 5.5s`）：
   ```bash
   node "$XM/make.js" still <id> 4.8 --set title="..." sub="..."
   ```
   用读图工具逐张确认：无中文方块/缺字、无文字溢出/叠压主体、无材质死黑或过曝。
2. **渲染成片并自动过门禁**：
   ```bash
   # 快速验证节奏（540p 草稿）
   node "$XM/make.js" style <id> --draft --set ...

   # 正式 1080p 横屏 16:9 + 自动红绿灯质检（加 --no-cache 可自动清临时帧）
   node "$XM/make.js" style <id> --verify --out ./output/my-video.mp4 --set ...

   # 一键竖屏 9:16（毛玻璃不裁切）或满屏裁切（9:16-crop），可选叠加用户自己的右上角 Logo
   node "$XM/make.js" style <id> --aspect 9:16 --wm ./my-logo.png --verify --set ...
   node "$XM/make.js" style <id> --aspect 9:16-crop --verify --set ...

   # 一键多风格 / 全部 30 种风格弹球穿梭合集（默认零作者头像/Logo/水印）
   node "$XM/make.js" reel all my-30-reel --verify
   # 逐条定制每种风格的文案/片头/片尾 + 用户自有头像/Logo/水印一键合成合集：
   node "$XM/make.js" reel all my-custom-reel \
     --config ./reel-config.json \
     --aspect 16:9 \
     --avatar ./my-avatar.png --outro-logo ./my-logo.png --wm ./my-wm.png \
     --verify
   # （若用户直接修改过 styles/NN-*/index.html 源码，加 --force 即可将最新改动合入 30 风格合集）
   ```
   无独立 GPU / WebGL2 报错时自动追加 `--swgpu`。
3. **硬门禁规则（红灯不交付）**：
   - `GREEN`：读取生成的 `*_qa.jpg` 四宫格做最终目视确认后交付。
   - `YELLOW`：核查每条黄灯（例如设计性暗蓝转场、轻微响度偏差）并结合 `*_qa.jpg` 如实写入交付说明。
   - `RED`（退出码 `2`）：**严禁直接交付**，按脚本打印的红灯项修复重渲并复检通过。
4. **交付后收尾**：
   - 如用户同意记录历史防撞车：`node "$XM/make.js" prefs log <id> "主题"`（用户明确不喜欢某风格：`prefs reject <id> "原因"`）。
   - 长期批量渲染后可提醒运行 `node "$XM/make.js" clean` 释放 `frames/` 缓存。

---

## 窄桥（硬红线，开阔档与轨道档一律遵守）

1. **产物零作者标识**：严禁在生成的视频画面或 `--set` 参数中擅自写入本仓库作者的昵称、头像、Logo 或引流文案；`docs/author/` 下的图片仅供 GitHub README 展示，渲染脚本严禁引用。
2. **不替用户盲猜定稿**：用户未指定风格代号时，必须给出 `01`–`30` 清单或 3 方向对比板让用户选，选定再渲完整 MP4。
3. **红灯不交付**：`preflight` 或 `verify.js` 报 `RED` 时必须先修再交。
4. **确定性源码**：修改/新建场景严禁 `Math.random()`、`Date.now()`、`performance.now()`、`type="module"` 或外部网络 `http(s)://` 资源。
5. **系统安装先询问**：执行 `brew` / `winget` / `apt` 等系统级命令前，先征得用户许可。

> 真实踩坑沉淀的 **「最常见的 6 种做坏方式」**（塞字过满、强拼多画风、无黑旗金属发灰、廉价蓝紫霓虹底、漏检暗场、忘记清缓存）见 [`references/anti-slop-pitfalls.md`](references/anti-slop-pitfalls.md)。

---

## Output Contract

每次交付视频或完成环境配置后，返回精炼结构化摘要：

1. **环境状态**（首次或排障时）：Node / FFmpeg / ffprobe / `playwright-core` / 浏览器 / 中文字体状态。
2. **所选风格**：代号 + 中文名 + `slug`（若走了三方向盲选，附对比板路径）。
3. **生效参数**：本次应用的 `--set` 键值（如修改了源码副本，列出文件路径与改动点）。
4. **产物与门禁结果**：MP4 路径、分辨率/帧率/时长/大小、`verify.js` 状态（`GREEN` / `YELLOW`）、综合响度（LUFS）与 `*_qa.jpg` 四宫格路径。
5. **待确认与下一步**：列出任何黄灯项理由，以及可选微调（换词、加用户自有 Logo 水印、转 `9:16` 竖屏、导 GIF、拼合集）。

---

## When to Use

- 用户安装了 `xkong-motion`，希望检测或一步步配好本地视频渲染环境（含解答是否需要 Remotion / Python）。
- 用户想从 30+ 种纯代码风格中挑选代号，或根据视频主题做 3 方向对比盲选，生成高燃片头、热点盘点、知识科普、财经画报、产品展示或频道合集。
- 用户希望定制现有风格的文案/配色/节奏，或按物理还原标准新增第 31+ 种纯代码风格。

## Limitations

- 原生画布为 **`1920×1080`（`16:9`）横屏 30fps**；CLI 已内置 `--aspect 9:16`（上下毛玻璃延展，不裁切主体）与 `--aspect 9:16-crop`（居中满屏裁切）一键导出 `1080×1920` 竖屏，如需原生竖屏重排版面则需在源码副本中调整坐标。
- 内置音频为纯 Node.js 程序化配乐与拟音，**不含 AI 人声配音（TTS）**；口播人声请在外部生成后混音。
- 适合确定性物理、机械、3D 几何、国风水墨与数据图形动效，不适合写实真人实拍。
- 无独立 GPU 环境下，7 个 WebGL2 风格（`01, 06, 07, 08, 09, 10, 12`）通过 `--swgpu` 软件渲染耗时较长，建议先用 `--draft` 或 `--mb 2`。
- 若用户将视频发布至公开自媒体平台，需自行核对目标平台的内容、引流与 AI 生成内容标识规范。
