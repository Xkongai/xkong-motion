<sub>🌐 <b>中文</b> · <a href="README.en.md">English</a></sub>

<div align="center">

<br>

<img src="docs/author/avatar.png" width="68" alt="小孔的Ai奇异点" style="border-radius:50%;" />
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/author/logo-light.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/author/logo-dark.png" />
  <img src="docs/author/logo-dark.png" height="28" alt="小孔的Ai奇异点" />
</picture>

# xkong-motion

> *「一句话，算出来能直接发的动效视频。」*
> *"Type one prompt. Get a pure-code motion video rendered locally."*

[![License: MIT](https://img.shields.io/badge/License-MIT-4ade80.svg)](LICENSE)
[![Styles](https://img.shields.io/badge/Styles-30%20Curated-38bdf8.svg)](docs/STYLES.md)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-22c55e.svg)](docs/ENVIRONMENT.md)
[![Zero Deps](https://img.shields.io/badge/Zero-Python%20%7C%20Remotion-f59e0b.svg)](docs/ENVIRONMENT.md)
[![100% Local](https://img.shields.io/badge/100%25-Local%20Offline-0ea5e9.svg)](SECURITY.md)
[![Watermark](https://img.shields.io/badge/Output-Zero%20Watermark-10b981.svg)](SECURITY.md)
[![skills.sh](https://img.shields.io/badge/skills.sh-Compatible-111827.svg)](SKILL.md)

<br>

**在你的 AI Agent 里打一句话，拿回一条 1080p 带配乐、能直接发布的纯代码动效视频。**

不是粗制滥造的扁平 PPT 淡入淡出——**每一帧画面（WebGL2 Float16 HDR 光追反射 / 光学折射焦散 / 2.5D 高度场投影 / 程序宣纸水墨 / 物理刚体机械）与 48kHz 立体声配乐拟音，全部由本地代码实时计算生成。**

零视频素材 · 零外部模板 · 零版权音乐 · **无需 Python、无需 Remotion** · **导出视频默认零作者水印** · MIT 开源可商用。

<br>

<img src="docs/gifs/hero-reel.gif" alt="xkong-motion 旗舰动效混剪（原始无水印帧）" width="96%" />

<br>

```bash
npx skills@latest add Xkongai/xkong-motion
```

<sub>跨 Agent 通用 — Antigravity · Claude Code · Codex · Cursor · OpenClaw · WorkBuddy</sub>

<br>

> 🆕 **v1.0.0 首发上线（by 小孔的Ai奇异点 / XKong）**：精选 **30 种高辨识度纯代码动态视频风格（代号 `01`–`30`，持续迭代扩充）**，根目录自包含 `SKILL.md` 一条命令完整安装；内置 **横屏 `16:9` / 竖屏 `9:16` 一键切换**、**三方向视觉盲选板**、**字数防溢出预检（`preflight`）**、**红绿灯硬门禁质检（`verify`）**，以及 **逐条定制文案后一键合成 30 风格弹球穿梭合集（`reel --config`）**。

<br>

[旗舰动态案例](#-10-旗舰动态案例无水印实拍) · [装上就能用](#-装上就能用) · [工作流实拍](#-demo-画廊核心工作流实拍) · [全部 30 种风格](#-全部-30-种风格全景展厅) · [核心机制](#-核心机制为什么不只是模板合集) · [安全声明](#-安全与数据流) · [在线画廊](https://xkongai.github.io/xkong-motion/) · [关于作者](#-关于作者)

</div>

---

## 🎬 1.0 旗舰动态案例（无水印实拍）

下方 6 组动图均直接由 `xkong-motion` 原始无水印帧序列导出（**无 After Effects、无素材库、无版权音乐**）。点击每组下方可直接复制对应的一句话 Prompt 交给 AI 生成你的定制版：

### `01` · 糖果彩玻多米诺（`candy-3d`｜10s｜浅底｜WebGL2 HDR）

<img src="docs/gifs/demo-01.gif" alt="01 糖果彩玻多米诺" width="84%" />

- **视觉亮点**：柔光摄影棚浅色背景，24K 金球沿无缝抛物滑槽滚落，撞击六块马卡龙色半透明光学玻璃多米诺骨牌；连续物理耦合倾倒并敲响金砧，地面折射出柔和彩虹焦散光斑。
- **适用赛道**：品牌电商 · 3C 数码美学 · 极简产品发布会开场
- **一句话调用**：`用 xkong-motion 代号 01，主标题「看得见的通透感」，副标题「新一代极简设计 · 每一处细节都经得起放大」，导出 16:9 1080p 成片。`

---

### `02` · 波普网点分镜（`pop-comic`｜6s｜深底｜Canvas 2D）

<img src="docs/gifs/demo-02.gif" alt="02 波普网点分镜" width="84%" />

- **视觉亮点**：美式复古红黄蓝三原色苯戴网点与爆发速度线齐发，粗黑描边斜切四格漫画分镜伴随拟声词卡片（`ZAP!/POW!/BAM!/WHAM!`）逐一拍屏，黄金爆发页随后掀起**几何三维卷角翻页**转场揭示主视觉海报。
- **适用赛道**：热点盘点 · 知识拆解 · 高燃节奏混剪 · 黄金 3 秒钩子
- **一句话调用**：`用 xkong-motion 代号 02，主题「AI 编程 4 个避坑习惯」，自动帮我写齐整的四格分镜和气泡文案，先过 preflight 和抽帧，再出 9:16 竖屏成片。`

---

### `03` · 弹跳万象穿梭（`world-hopper`｜6s｜浅底｜Canvas 2D）

<img src="docs/gifs/demo-03.gif" alt="03 弹跳万象穿梭" width="84%" />

- **视觉亮点**：流光棱镜球沿地平线连续四次真实重力抛物弹跳，每次触地激起径向圆形冲击波，瞬间切换**翡翠生态 → 赤陶拱廊 → 赛博隧道 → 鎏金殿堂**四重世界，配合四重轨道环收束定格。
- **适用赛道**：综合盘点 · 频道总片头 · 多主题创意混剪
- **一句话调用**：`用 xkong-motion 代号 03 做频道总片头，四个世界依次写「工具提效 / 设计美学 / AI 实战 / 商业变现」，主标题「创意穿梭志」。`

---

### `04` · 光学快门定格（`camera-shutter`｜6s｜浅底｜Canvas 2D）

<img src="docs/gifs/demo-04.gif" alt="04 光学快门定格" width="84%" />

- **视觉亮点**：银铬电影镜头**八叶片机械光圈**旋开，光学取景器自动合焦框连续抓拍三幕高饱和光影瞬间（配焦段读数与快门闪白），镜头拉远定格于 `5600K` `35mm` 透光胶片观片台。
- **适用赛道**：视觉摄影 · 电影解说 · 纪实美学 · Vlog 高级片头
- **一句话调用**：`用 xkong-motion 代号 04，三连拍改成「24MM 空间秩序 / 50MM 情绪光影 / 85MM 决定瞬间」，主标题「镜头语言课」。`

---

### `05` · 三阶魔方归位（`rubiks-solve`｜6s｜深底｜Canvas 2D）

<img src="docs/gifs/demo-05.gif" alt="05 三阶魔方归位" width="84%" />

- **视觉亮点**：悬浮的 27 块黑底三阶 3D 立体魔方，顶层、右翼、正面连续三次 90° 清脆机械旋切咬合，最后一步瞬间**六面同色归位**并迸发金色核心辉光。
- **适用赛道**：破局思维 · 商业复盘 · 高效方法论 · 逻辑拆解
- **一句话调用**：`用 xkong-motion 代号 05，三步提示改成「界定真问题 / 拆解关键路径 / 闭环验证落地」，主标题「三步破局法」。`

---

### `06` · 宣纸水墨山河长卷（`ink-scroll`｜10s｜浅底｜WebGL2）

<img src="docs/gifs/demo-06.gif" alt="06 宣纸水墨山河长卷" width="84%" />

- **视觉亮点**：程序生成的温润熟宣纸面纤维肌理，浓墨落纸后沿毛细纤维自然洇开，层层晕染出五重远近山峦，融入传统**披麻皴、斧劈皴、孤松、渔舟与朱砂篆印**（印文支持 `--set seal="悟道"` 热替换）。
- **适用赛道**：国学人文 · 历史长片 · 书评文化 · 东方美学
- **一句话调用**：`用 xkong-motion 代号 06，主标题「大道至简」，印章「悟道」，默认不要水印，先抽第 8.8 秒静帧给我看。`

<br>

<img src="docs/cover.jpg" alt="xkong-motion 3×2 旗舰总览封面" width="100%" />

---

## ⚡ 装上就能用

`SKILL.md` 直接位于仓库根目录，**一条命令完整安装渲染引擎、48kHz 音频合成器、质检脚本与全部 30 套风格**，无需二次克隆仓库。

### 1. 安装 Skill（3 种方式任选）

**方式 A · 通用 Skills CLI（推荐）**
```bash
npx skills@latest add Xkongai/xkong-motion
```

> **装完先自检**：`xkong-motion` 不是单个 `SKILL.md` 文件，而是包含 `make.js`、`render.js`、`styles/`、`lib/`、`audio/`、`comp/`、`scripts/`、`references/`、`docs/` 共 140+ 文件的自包含完整包。如果安装目录里只有 `SKILL.md`，说明旧版 `skills` CLI（`<= 1.5.15`）存在只同步单文件的 bug，请用 `npx skills@latest add Xkongai/xkong-motion` 重装，或使用下方 `git clone` 兜底。

**方式 B · 在 AI 助手里直接用一句话安装（Antigravity / WorkBuddy / OpenClaw 等）**
```text
帮我去 GitHub：https://github.com/Xkongai/xkong-motion 安装 xkong-motion 这个 skill 的最新版本，并完成环境检测与 npm install 初始化。
```

**方式 C · `git clone` 兜底安装**
```bash
# Antigravity / 通用 ~/.agents 规范
git clone https://github.com/Xkongai/xkong-motion.git ~/.agents/skills/xkong-motion

# Claude Code
git clone https://github.com/Xkongai/xkong-motion.git ~/.claude/skills/xkong-motion
```

### 2. 环境配置与一次初始化

> **明确告知：不需要 Python，也不需要安装 Remotion / React / Webpack，不需要任何 API Key！**

| 组件 | 是否必需 | 最低要求 | 作用与安装命令 |
| :--- | :---: | :--- | :--- |
| **Node.js & npm** | 必需 | `>= 18.0.0` | 运行 CLI、渲染调度与纯 JS 音频合成器<br>macOS: `brew install node` ｜ Windows: `winget install OpenJS.NodeJS.LTS` |
| **FFmpeg（含 `ffprobe`）** | 必需 | 含 `libx264`/`aac` | 亚像素运动模糊混合、H.264 编码、`-15 LUFS` 响度均衡与质检<br>macOS: `brew install ffmpeg` ｜ Windows: `winget install Gyan.FFmpeg` *(装完重启终端)* ｜ Ubuntu: `sudo apt install -y ffmpeg` |
| **playwright-core** | 必需 | 唯一 npm 依赖 | 驱动无头浏览器按确定性时间轴逐帧截图（执行 `npm install`） |
| **Chrome / Edge / Chromium** | 必需 | 系统任一即可 | 自动复用系统已装浏览器；未装时 `npm run setup` 自动下载 Playwright Chromium |
| **中文字体** | 推荐 | 系统自带 | macOS / Windows 开箱自带；Ubuntu/Debian: `sudo apt install -y fonts-noto-cjk` |

```bash
# 进入 Skill 安装目录执行一次初始化与只读自检
cd ~/.agents/skills/xkong-motion
npm install && npm run setup
```

*已有 **Remotion** 项目？只需把 `xkong-motion` 导出的 MP4 放入 `public/`，用 `<OffthreadVideo src={staticFile('intro.mp4')} />` 直接嵌入即可；剪映 / Premiere / Final Cut Pro / DaVinci Resolve 同样免转码直接导入。详细分平台排障见 [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md)。*

---

## 📈 Star 趋势

<a href="https://www.star-history.com/#Xkongai/xkong-motion&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Xkongai/xkong-motion&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=Xkongai/xkong-motion&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=Xkongai/xkong-motion&type=Date" width="88%" />
 </picture>
</a>

---

## 🧪 Demo 画廊：核心工作流实拍

不只是代码模板——安装 `xkong-motion` 后，AI 会按专业导演流程带你走完每一步：

### 1. 三方向视觉盲选对比板（`node make.js board`）
只说视频主题、拿不准选哪种风格？Skill 自动避开你最近刚用过的代号，跨视觉家族挑出 3 个差异化候选，一键拼出 `1920×660` 三联对比板（含代号、时长、底色、色板），同时附上完整 30 种清单供兜底挑选：

<img src="docs/demos/direction-board.jpg" alt="三方向视觉盲选对比板实拍" width="94%" />

---

### 2. 一句话热改词 + 默认 100% 零水印（`--set`）
无需改一行 HTML 源码，直接用 `--set title="大道至简" seal="悟道"` 替换主副标题与朱砂篆印。所有 30 套风格默认 `brand: ''`，导出画面角落干干净净，**绝不携带作者水印**：

<img src="docs/demos/custom-ink-06.jpg" alt="一句话热改词零水印水墨静帧实拍" width="84%" />

---

### 3. 一键竖屏 `9:16` 封装 + 4×1 竖屏质检条（`--aspect 9:16 --verify`）
内置 `--aspect 16:9`（横屏）、`--aspect 9:16`（**上下毛玻璃柔焦延展，完全不裁切主体**）、`--aspect 9:16-crop`（居中满屏裁切）一键参数，搭配 `verify.js` 自动输出 `4×1` 竖屏四联质检图与 `-15 LUFS` 响度报告：

<img src="docs/demos/portrait-9x16-strip.jpg" alt="9:16 竖屏毛玻璃延展 4x1 质检条实拍" width="94%" />

---

### 4. 逐条定制文案，一键合成 30 风格弹球穿梭合集（`reel --config`）
想做出同款“30 种动态视频作品集”？照 [references/reel-config.example.json](references/reel-config.example.json) 为任意或全部 30 种风格分别定制文案，一条命令即可合成带物理弹球转场与全景声效的完整合集；支持通过 `--avatar` / `--outro-logo` / `--top-logo` / `--wm` 传入**你自己的**头像与 Logo（默认零作者信息）：

<img src="docs/demos/custom-reel-qa.jpg" alt="自定义多风格合集与零作者水印片尾实拍" width="90%" />

---

## 🎨 全部 30 种风格全景展厅

> 当前 `v1.0` 共收录 **30 种精选风格**（**19 条 6 秒高燃片头** + **11 条 10 秒深度展示**；**7 套 WebGL2** + **23 套 Canvas 2D**），按 5 大高频创作场景分组展示。
> 想实时搜索筛选、悬停看动图、一键复制提示词？打开 **[在线交互画廊 →](https://xkongai.github.io/xkong-motion/)** ｜ 全量 `Cine.cfg` 参数见 [references/styles-catalog.md](references/styles-catalog.md)

### ⚡ A. 高燃开场 & 破题反转（6s · 5 款）

| `02` · 波普网点分镜 (`pop-comic` · 深底) | `03` · 弹跳万象穿梭 (`world-hopper` · 浅底) | `17` · 极速滚轮悬念 (`odometer-hook` · 深底) |
| :---: | :---: | :---: |
| ![02](docs/preview-02.jpg) | ![03](docs/preview-03.jpg) | ![17](docs/preview-17.jpg) |
| 苯戴网点 + 斜切四格分镜 + 3D 卷角翻页<br><sub>热点盘点 / 知识拆解 / 节奏混剪</sub> | 重力四连弹 + 冲击波瞬切四重世界<br><sub>综合盘点 / 创意混剪 / 频道总片头</sub> | 运动模糊机械滚轮 + 红底悬念卡 + 问号化球<br><sub>深度复盘 / 知识科普 / 数据实证</sub> |

| `18` · 内侧敲屏破壁 (`shatter-glass` · 浅底) | `21` · 包豪斯原色卡点 (`bauhaus-countdown` · 浅底) |
| :---: | :---: |
| ![18](docs/preview-18.jpg) | ![21](docs/preview-21.jpg) |
| 磨砂封印熔金裂纹 + 80 块 3D 碎屏炸飞 + 骄阳海报<br><sub>高燃破题 / 视觉冲击 / 观点反转</sub> | 红黄蓝原色构成 + 四重几何快门极速倒数<br><sub>平面设计 / 节奏盘点 / 知识科普</sub> |

---

### 🖼️ B. 质感大片 & 美学国风（10s · 6 款）

| `01` · 糖果彩玻多米诺 (`candy-3d` · 浅底 · WebGL2) | `06` · 宣纸水墨山河长卷 (`ink-scroll` · 浅底 · WebGL2) | `07` · 高速摄影液态铬金 (`liquid-chrome` · 深底 · WebGL2) |
| :---: | :---: | :---: |
| ![01](docs/preview-01.jpg) | ![06](docs/preview-06.jpg) | ![07](docs/preview-07.jpg) |
| 24K 金球滚落耦合倾倒 + 彩虹焦散<br><sub>品牌电商 / 3C 美学</sub> | 程序熟宣肌理 + 披麻/斧劈皴 + 朱砂篆印<br><sub>国学 / 历史 / 人文长片</sub> | Float16 HDR 二次光追反射 + 黑旗负补光<br><sub>商业财经 / 科技发布会</sub> |

| `08` · 手作撕纸拼贴桌面 (`collage-desk` · 深底 · WebGL2) | `10` · 手捏彩泥定格剧场 (`clay-theater` · 深底 · WebGL2) | `11` · 瑞士国际排印 (`swiss-kinetic` · 浅底) |
| :---: | :---: | :---: |
| ![08](docs/preview-08.jpg) | ![10](docs/preview-10.jpg) | ![11](docs/preview-11.jpg) |
| 12fps 定格撕纸毛边 + 2.5D 高度场投影 + 夕阳窗影<br><sub>热点观点 / 创意混剪</sub> | 12fps 逐格定格 + 木台三丘软泥 + 提灯夜行<br><sub>趣味科普 / 寓言故事</sub> | 120 BPM 四幕反色律动 + 包豪斯红黑网格<br><sub>平面设计 / 观点输出</sub> |

---

### 📊 C. 硬核科普 & 财经数据 & AI 编程（6s–10s · 6 款）

| `09` · 三维点云扫描 (`neural-lidar` · 10s · 深底 · WebGL2) | `12` · 三维地球全球飞线 (`globe-network` · 10s · 深底 · WebGL2) | `13` · 正交等轴测动态筑城 (`isometric-city` · 10s · 浅底) |
| :---: | :---: | :---: |
| ![09](docs/preview-09.jpg) | ![12](docs/preview-12.jpg) | ![13](docs/preview-13.jpg) |
| Float16 HDR 激光扫频粒子 + CoC 散景<br><sub>科技前沿 / 论文可视化</sub> | 1:1 透视锁定点阵地球 + 地平线遮挡飞线<br><sub>跨境出海 / 宏观商业叙事</sub> | 钢架立柱 + 逐层砌墙封顶 + 塔吊与轻轨<br><sub>商业模式 / 城市与供应链科普</sub> |

| `14` · 多维财经报刊数据画报 (`editorial-data` · 10s · 浅底) | `15` · 渐进傅里叶谐波黑板 (`fourier-chalkboard` · 10s · 深底) | `16` · 代码自绘跃迁 (`live-code` · 6s · 浅底) |
| :---: | :---: | :---: |
| ![14](docs/preview-14.jpg) | ![15](docs/preview-15.jpg) | ![16](docs/preview-16.jpg) |
| 三镜头报刊运镜 + 1.75x 光学放大镜 + 竞速<br><sub>宏观经济 / 行业研报深度解析</sub> | 1→15 阶渐进本轮合成 + 四通道分频示波<br><sub>硬核科普 / 数学与算法可视化</sub> | 双栏工程台流式写码 + 深钴蓝冲击波穿球<br><sub>AI 编程 / 开发工具 / 技术科普</sub> |

---

### ⚙️ D. 物理机械 & 思维隐喻（6s · 10 款）

| `04` · 光学快门定格 (`camera-shutter` · 浅底) | `05` · 三阶魔方归位 (`rubiks-solve` · 深底) | `22` · 黑胶唱机声浪 (`vinyl-turntable` · 浅底) |
| :---: | :---: | :---: |
| ![04](docs/preview-04.jpg) | ![05](docs/preview-05.jpg) | ![22](docs/preview-22.jpg) |
| 八叶片机械光圈 + 三连拍 + 35mm 观片台<br><sub>视觉摄影 / 电影解说 / 纪实美学</sub> | 27 块 3D 魔方三次 90° 旋切六面归位<br><sub>破局思维 / 商业复盘 / 方法论</sub> | 拉丝铝唱盘 + S 型唱臂落针 + 64 道频谱<br><sub>音乐播客 / 情感电台 / 深度长谈</sub> |

| `23` · 火漆金印封缄 (`wax-seal` · 浅底) | `25` · 镜面金钢牛顿摆 (`newtons-cradle` · 浅底) | `26` · 流金水晶沙漏 (`hourglass-flip` · 浅底) |
| :---: | :---: | :---: |
| ![23](docs/preview-23.jpg) | ![25](docs/preview-25.jpg) | ![26](docs/preview-26.jpg) |
| 四折羊皮纸信封 + 熔融火漆 + 黄铜浮雕印<br><sub>深度书评 / 人文商业 / 严选专栏</sub> | 五球双线精准相切摆动 + 金光脉冲传导<br><sub>商业推演 / 蝴蝶效应 / 逻辑分析</sub> | 黄铜云台 180° 翻转 + 吹制水晶 + 纯金流沙<br><sub>高效认知 / 读书精讲 / 时间复利</sub> |

| `27` · 微缩水晶雪景球 (`snow-globe` · 浅底) | `28` · 皇家黄铜双盘天平 (`balance-scale` · 浅底) | `29` · 胡桃木机械节拍器 (`wood-metronome` · 浅底) |
| :---: | :---: | :---: |
| ![27](docs/preview-27.jpg) | ![28](docs/preview-28.jpg) | ![29](docs/preview-29.jpg) |
| 球体摇晃惯性 + 130 颗雪珠螺旋 + 灯塔扫光<br><sub>认知领航 / 深度人文 / 情感洞察</sub> | 铅垂双铜盘 + 黑铁砝码 + 钻石逆转归零<br><sub>价值判断 / 商业决策 / 深度对比</sub> | 3D 锥形胡桃木琴箱 + 120BPM 声波光弧<br><sub>剪辑节奏 / 叙事卡点 / 视听美学</sub> |

| `30` · 黄金箭羽三连贯靶 (`archery-target` · 浅底) |
| :---: |
| <img src="docs/preview-30.jpg" alt="30 黄金箭羽三连贯靶" width="440" /> |
| 三维草编五环立靶 + 三支羽箭破空震颤 + 十环金波<br><sub>精准定位 / 目标拆解 / 实战干货</sub> |

---

### 🎁 E. 榜单揭晓 & 盲盒开箱（6s · 3 款）

| `19` · 流光礼盒揭秘 (`foil-reveal` · 深底) | `20` · 机械翻牌巨幕 (`split-flap` · 深底) | `24` · 复古玻璃扭蛋机 (`gashapon-pop` · 浅底) |
| :---: | :---: | :---: |
| ![19](docs/preview-19.jpg) | ![20](docs/preview-20.jpg) | ![24](docs/preview-24.jpg) |
| 红金礼盒激光裁封 + 三联全息 + 180° 翻卡<br><sub>热点盘点 / 课程发布 / 高光揭晓</sub> | 黄铜航站框四色翻页牌 + 对角波浪转场<br><sub>榜单发布 / 商业周刊 / 趋势启航</sub> | 玻璃球罩 14 颗扭蛋 + 旋钮 + 金蛋破壳<br><sub>创意盲盒 / 好物开箱 / 新鲜干货</sub> |

---

## 🧠 核心机制：为什么不只是模板合集？

| 机制 | 解决的痛点 | 实现方式 |
| :--- | :--- | :--- |
| **根目录自包含 + `$XM` 跨目录安全** | 避免“装完 Skill 还得再 clone 仓库”，也不污染全局安装目录 | `SKILL.md` 放根目录；相对 `--out` 按用户 `process.cwd()` 解析，默认输出 `./output/` |
| **双轨模型分档路由** | 防止轻量模型乱改 HTML 写炸，也不束缚强模型发挥 | 强视觉模型走**开阔档**；轻量/无读图模型走 [references/steady-track.md](references/steady-track.md) |
| **三方向盲选 + 全量 30 清单** | 既解决选择困难症，又保证用户随时看全 30 种风格 | `scripts/board.js` 自动拼 `1920×660` 对比板，同时附 `01–30` 完整速查表 |
| **横竖屏 + 个人水印一键参数** | 杜绝 AI 手拼冗长 FFmpeg 滤镜出错 | `--aspect 16:9 \| 9:16 \| 9:16-crop` 与 `--wm ./my-logo.png` 内置支持 `style` 与 `reel` |
| **逐条定制 30 风格合集** | 改完各风格文案后难以重新拼合集 | `reel --config ./reel-config.json` + `--avatar` / `--outro-logo` / `--top-logo` 跨目录自动托管清理 |
| **双重脚本硬门禁（红灯不交付）** | 防止文案塞满缩成蚂蚁字、漏掉黑屏/静音/编码不兼容 | `scripts/preflight.js` + `scripts/verify.js`（`RED` 返回退出码 `2` 阻断交付） |
| **反 AI Slop 6 条红线** | 避免蓝紫霓虹塑料感、无黑旗金属发灰、换皮撞车 | 沉淀至 [references/anti-slop-pitfalls.md](references/anti-slop-pitfalls.md) |
| **纯本地偏好账本** | 每次重复告诉 AI 频道名，或连期视频风格撞车 | `scripts/prefs.js` 写于 `~/.xkong-motion/prefs.json`，**永不上传** |
| **产物默认零水印 + 硬拦截** | 防止用户导出的作品夹带作者信息 | 30 套风格默认 `brand: ''`，且 `--wm`/`--avatar` 拒绝引用 `docs/author/`，CI 自动校验 |

---

## 💬 高频对话示例 & CLI 速查

装好后在任意 AI 助手里直接用大白话吩咐：

- *“先帮我检查 `xkong-motion` 的本机环境，然后把 30 种风格发我挑选。”*
- *“这期视频讲『2026 跨境电商如何选品』，给我出 3 个方向的对比板，并问我横屏还是竖屏。”*
- *“选代号 02 波普漫画，主题『AI 编程 4 个避坑习惯』，导出 9:16 毛玻璃不裁切竖屏并叠加上我的 `./logo.png`。”*
- *“我想做同款 30 种风格展示合集：先把 01 改成『我的开场』、06 改成『山河故人归』，片尾放我的头像 `./avatar.png` 和频道名，一键合成。”*

完整 CLI 速查（`$XM` 为 Skill 安装根目录）：

```bash
node "$XM/make.js" doctor                                 # 只读环境自检（Node/FFmpeg/Chromium/字体）
node "$XM/make.js" list --theme dark --dur 6              # 按底色 / 时长 / --search 筛选风格
node "$XM/make.js" board 02,05,16 --title "AI 实战"        # 生成 3 方向视觉对比板
node "$XM/make.js" info 02                                # 查看 02 号全部可调 Cine.cfg 参数
node "$XM/make.js" preflight 02 --set title="避坑指南"     # 渲染前字数防溢出预检
node "$XM/make.js" still 02 4.8 --set title="避坑指南"     # ~1 秒渲染单帧预览
node "$XM/make.js" style 02 --draft                       # 秒级 540p 草稿成片
node "$XM/make.js" style 02 --verify --no-cache \
  --out ./my-intro.mp4 --set title="避坑指南"              # 横屏 16:9 1080p 成片 + 门禁 + 清缓存
node "$XM/make.js" style 02 --aspect 9:16 --verify        # 一键竖屏 9:16 (1080×1920 毛玻璃不裁切)
node "$XM/make.js" style 02 --aspect 9:16-crop --verify   # 一键竖屏 9:16 (居中满屏裁切)
node "$XM/make.js" style 02 --wm ./my-logo.png --verify   # 叠加你自己的右上角透明 Logo
node "$XM/make.js" reel all my-30-reel --verify           # 一键合成全部 30 种风格展示合集（零水印）
node "$XM/make.js" reel all my-custom-reel \
  --config ./reel-config.json \
  --avatar ./my-avatar.png --outro-logo ./my-logo.png     # 逐条定制文案 + 自有头像/Logo 合集
node "$XM/make.js" clean                                  # 清理临时 frames/ 缓存
npm run validate                                          # 运行完整仓库/确定性/零水印 CI 校验
```

### 渲染耗时参考（Apple Silicon Mac 实测）

| 模式 | 分辨率 / 运动模糊 | 参考耗时 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `still` 单帧 | `1920×1080` | **~1 秒** | 调试文案、字体与排版 |
| `style --draft` (6s) | `960×540` (`mb=1`) | **~3–6 秒** | 快速验证节奏、竖屏与音效卡点 |
| `style` 6s (Canvas 2D) | `1920×1080` (`mb=3..4`) | **~25–60 秒** | 正式发布（加 `--mb 2` 约提速 2×） |
| `style` 10s (WebGL2 HDR) | `1920×1080` (`mb=3..6`) | **~45–120 秒** | 正式发布（无 GPU `--swgpu` 更久） |

> 仓库内置 **12 条标准化回归评测用例**（覆盖环境检查、3 方向盲选、热改词、长口播压缩、超长红灯拦截、跨目录输出、自定义合集、竖屏 GIF、轻量模型与负例边界），详见 [test-prompts.json](test-prompts.json)。

---

## 🔒 安全与数据流

- **100% 本地离线运行**：核心设计与渲染链路零远程 API、零 API Key、零 telemetry，没有任何数据发往作者或第三方服务器。
- **最小网络面**：渲染期间仅临时启动监听 `127.0.0.1` 的只读本地静态 HTTP 服务（带 `path.sep` 严格防路径遍历校验与非法 URI 拦截），渲染完毕立即关闭。
- **可审计**：完整网络目的地、子进程、环境变量、临时托管文件自动清理与删除边界清单见 **[SECURITY.md](SECURITY.md)**，欢迎直接用你的 Agent 对照源码逐条核验。

---

## ⚠️ Limitations

- 原生画布为 **`1920×1080`（`16:9`）横屏 30fps**；CLI 已内置 `--aspect 9:16`（毛玻璃上下延展，不裁切主体）与 `--aspect 9:16-crop`（居中满屏裁切）一键导出 `1080×1920` 竖屏，原生竖屏重排需在源码副本中调整坐标。
- 内置音频为纯 Node.js 程序化配乐与拟音，**不含 AI 人声配音（TTS）**；口播请外部生成后混音。
- 适合确定性物理/机械/3D/国风/数据图形动效，不适合写实真人实拍录像剪辑。
- 无独立显卡环境下，7 套 WebGL2 风格（`01, 06, 07, 08, 09, 10, 12`）使用 `--swgpu` 软件渲染耗时较长。

---

## 🗂️ 仓库结构

```text
xkong-motion/
├── SKILL.md                     # 根目录自包含 Agent Skill 主指令（双轨分档 + 强制四步工作流）
├── README.md / README.en.md     # 中英双语展厅首页
├── SECURITY.md                  # 穷举安全与数据流声明
├── test-prompts.json            # 12 条标准化评测回归用例
├── CHANGELOG.md                 # 版本变更记录
├── CONTRIBUTING.md              # 贡献第 31+ 种新风格指南
├── make.js / render.js          # 统一 CLI 与确定性逐帧渲染器（Halton 亚像素运动模糊）
├── scripts/                     # setup / check_env / preflight / board / verify / prefs / validate-repo
├── references/                  # 环境 / 30 风格参数表 / 提示词配方 / 合集配置模板 / 6 种做坏方式 / 稳妥轨道 / 开发规范
├── styles/01-* .. 30-*/         # 30 套单文件确定性 HTML5/WebGL2 场景（默认零水印）
├── lib/                         # cine.js / gl.js / rm.js / kit.js
├── audio/synth.js               # 纯 Node.js 48kHz 立体声配乐与拟音合成器
├── comp/                        # 弹球穿梭合集舞台 (reel.html / balls.js / card.html / cover.html)
└── docs/                        # 在线画廊 index.html / cover.jpg / 30 张缩略图 / 无水印 GIF / demos/ / author/
```

---

## 🛣️ Roadmap

- [x] `v1.0.0`：首批 30 种精选纯代码风格 + 根目录自包含 Skill + 一键 `9:16` 竖屏 / 水印 / 自定义合集 + 硬门禁质检
- [ ] `v1.1`：持续扩充至 **45–50+ 种**全新物理拟物与科普数据风格（欢迎提 [Style Request](.github/ISSUE_TEMPLATE/style_request.md) 或 PR）
- [ ] `v1.2`：更多原生 `9:16` 竖屏构图变体与自定义主色调 `--theme-accent` 快捷覆盖
- [ ] `v1.3`：可选外部口播音轨自动对齐与章节卡串联管线

---

## 👤 关于作者

<table>
  <tr>
    <td width="116" align="center" valign="middle">
      <img src="docs/author/avatar.png" width="92" alt="小孔的Ai奇异点" style="border-radius:50%;" />
    </td>
    <td valign="middle">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/author/logo-light.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/author/logo-dark.png" />
        <img src="docs/author/logo-dark.png" height="34" alt="小孔的Ai奇异点" />
      </picture>
      <br><br>
      <strong>小孔的Ai奇异点（XKong）</strong> — AI 内容创作者 &amp; 独立开源工具探索者。
      <br><br>
      <sub>做 <code>xkong-motion</code> 的初衷很简单：平时做技术与知识类视频，想找一个质感在线、没有版权隐患、又不用打开笨重后期软件的动态片头太费时间。既然 AI 已经能写非常漂亮的物理与着色器代码，不如把反复打磨、淘汰过十几版后留下来的 30 种好效果，打包成一个谁装上就能直接挑风格、改句话就能出片的开源 Skill。项目不加 <code>30</code> 后缀，是为了持续往里加更多真正能打的风格；同时所有生成视频默认零水印，希望它能帮你省下剪辑与找素材的时间，把精力留给真正重要的内容。</sub>
    </td>
  </tr>
</table>

---

## 📄 License

本项目基于 [MIT License](LICENSE) 开源——个人与商业项目均可免费使用、修改与分发。
