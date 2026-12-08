# 提示词模板、示例与后处理配方

本文档提供 **Happy Path / 稳健多槽位 / 反面案例修正** 三类转化范例，以及 **多风格合集 / 用户自定义水印 / 9:16 竖屏封装 / 循环 GIF 导出** 的标准命令。

---

## 1. 三类转化范例

### 范例 A：Happy Path — 极简热改词（代号 `06` 宣纸水墨山河长卷）

**用户输入**：“用代号 06 水墨风做一条国学开场，主题『大道至简』，印章『悟道』，不要任何角落水印。”

```bash
# 1. 字数预检（brand 不传即默认为空、零水印）
node "$XM/make.js" preflight 06 --set title="大道至简" sub="一滴玄墨入纸 · 读懂千年东方智慧" seal="悟道"

# 2. 抽检关键静帧并读图确认
node "$XM/make.js" still 06 8.5 --set title="大道至简" sub="一滴玄墨入纸 · 读懂千年东方智慧" seal="悟道"

# 3. 正式 1080p 渲染 + 自动红绿灯质检 + 自动清理临时帧
node "$XM/make.js" style 06 --verify --no-cache --out ./output/dadao-ink.mp4 --set \
  title="大道至简" \
  sub="一滴玄墨入纸 · 读懂千年东方智慧" \
  seal="悟道"
```

### 范例 B：稳健多槽位定制 — 长口播压缩防溢出（代号 `02` 波普网点分镜）

**用户输入**：“用 02 波普漫画做『新手学 AI 编程最容易踩的 4 个坑』：提示词没重点、不写测试、一次改太多文件、不看报错日志。”

```bash
ARGS=(
  boomText="BOOM!"
  splashBanner="新手避坑 · AI 编程四大雷区！"
  pA_tag="ZAP!" pA_title="需求模糊" pA_bub="提示词没重点，结果全靠猜"
  pB_tag="POW!" pB_title="跳过测试" pB_bub="不跑校验直接上，返工翻倍"
  pC_tag="BAM!" pC_title="贪大求全" pC_bub="一次改十个文件，越改越乱"
  pD_tag="WHAM!" pD_title="忽略日志" pD_bub="不看报错原文，反复绕远路"
  wowText="WOW!" goldKicker="CORE RULE" goldHeadline="四步稳赢工作流" goldBubble="新手也能一次跑通！"
  title="AI 编程避坑记" sub="四格波普拆解 · 少走 90% 弯路"
)

node "$XM/make.js" preflight 02 --set "${ARGS[@]}"
node "$XM/make.js" still 02 2.2 --set "${ARGS[@]}"
node "$XM/make.js" still 02 3.2 --set "${ARGS[@]}"
node "$XM/make.js" still 02 5.2 --set "${ARGS[@]}"
node "$XM/make.js" style 02 --verify --out ./output/ai-coding-pitfalls.mp4 --set "${ARGS[@]}"
```

### 范例 C：反面案例（Anti-Pattern）与修正

| 反面做法（禁止） | 后果 | 正确修正 |
| :--- | :--- | :--- |
| 没跑 `doctor` 直接 `style 07` | 缺 `ffmpeg` 或浏览器中断报错 | 首次先跑 `node "$XM/make.js" doctor` |
| 用户未选风格，直接替他渲 `01` | 没给用户选择权，容易返工 | 展示 `01–30` 清单，或跑 `board` 出 3 方向对比板让用户选 |
| 在 `--set brand=` 里写入仓库作者信息 | 污染用户成品视频 | `brand` 默认留空 `""`，只填**用户自己**要求的署名 |
| 把 30 字整句塞进 `seal` / `pA_title` | 印章和卡片溢出或缩到看不清 | 先跑 `preflight`，红灯清零再抽帧 |
| 跳过 `verify.js` 直接交付 | 漏掉黑帧、静音或非 `yuv420p` 兼容性问题 | 正式导出务必加 `--verify` 并查看 `*_qa.jpg` |

---

## 2. 按赛道推荐 3 方向盲选组合

- **AI 工具 / 编程教程**：`board 16,09,02`（代码工程台 × 3D 点云 × 波普分镜）
- **商业财经 / 行业研报**：`board 14,12,25`（财经报刊 × 3D 地球 × 镜面牛顿摆）
- **知识科普 / 读书精讲**：`board 26,23,15`（水晶沙漏 × 火漆金印 × 傅里叶黑板）
- **观点输出 / 高燃反转**：`board 18,17,11`（敲屏破壁 × 滚轮悬念 × 瑞士排印）
- **榜单盘点 / 课程发布**：`board 20,19,24`（机械翻牌 × 流光礼盒 × 复古扭蛋机）
- **人文国学 / 播客电台**：`board 06,22,27`（水墨长卷 × 黑胶唱机 × 水晶雪景球）
- **品牌电商 / 3C 美学**：`board 01,07,08`（彩玻多米诺 × 液态铬金 × 撕纸拼贴）
- **方法论 / 效率执行**：`board 05,29,30`（三阶魔方 × 机械节拍器 × 黄金箭靶）

---

## 3. 常用后处理配方

### 配方 1：一键合成多风格 / 全部 30 种风格弹球穿梭合集（支持逐条定制文案 + 自定义品牌）

**方式 A · 直接命令行合成（默认零作者头像/Logo/水印）**
```bash
node "$XM/make.js" reel all my-30-reel --verify --set \
  brand="MY CHANNEL · 30 MOTION STYLES" \
  topLogoText="MY CHANNEL" \
  introLeadBrand="My Studio" \
  introLeadRest=" 打造的" \
  outroTitle="你最喜欢哪一种？" \
  outroBrand="MY CHANNEL" \
  outroSub="更多纯代码视觉作品，欢迎持续关注" \
  outroSign="MY CHANNEL"
```

**方式 B · 先为每种风格分别定制文案，再一键合成 30 风格合集（`--config`）**
参考 `references/reel-config.example.json` 编写你的 `reel-config.json`（只写你想改的风格代号即可，其余自动用默认文案；若你直接改过 `styles/NN-*/index.html` 源码，加 `--force` 即可重渲并合入）：
```bash
node "$XM/make.js" reel all my-custom-30-reel \
  --config ./reel-config.json \
  --aspect 16:9 \
  --avatar ./my-avatar.png \
  --outro-logo ./my-logo-white.png \
  --top-logo ./my-top-logo.png \
  --wm ./my-logo-white.png \
  --verify
```
> `--avatar` / `--outro-logo` / `--top-logo` / `--wm` 均支持传你当前目录下的任意图片路径（无需手动复制到 Skill 目录，临时托管文件渲染完自动清理；禁止引用 `docs/author/`）。

### 配方 2：给单条成片叠加用户自有右上角 Logo 水印（CLI 一键参数）

> 深底风格（`02,05,07,08,09,10,12,15,17,19,20`）配**浅色 Logo**；其余 19 个浅底风格配**深色 Logo**。

```bash
# 推荐：渲染时直接内置叠印
node "$XM/make.js" style 02 --wm ./my-logo-white.png --verify

# 若已有现成 MP4，也可用 ffmpeg 单次叠印（无损保留音频）：
ffmpeg -y -i ./output/02-pop-comic.mp4 -i ./my-logo-white.png \
  -filter_complex "[1:v]scale=-1:34,format=rgba,colorchannelmixer=aa=0.88[wm];[0:v][wm]overlay=W-w-64:44:format=auto,format=yuv420p" \
  -c:v libx264 -preset medium -crf 16 -color_range tv -tag:v avc1 \
  -c:a copy -movflags +faststart \
  ./output/02-pop-comic-branded.mp4
```

### 配方 3：横屏 `16:9` 与竖屏 `9:16` 一键切换

```bash
# 推荐：CLI 一键导出（style 与 reel 均支持）
node "$XM/make.js" style 02 --aspect 9:16 --verify       # 1080×1920 毛玻璃上下延展（不裁切主体）
node "$XM/make.js" style 02 --aspect 9:16-crop --verify  # 1080×1920 居中满屏裁切

# 对已有横屏 MP4 事后转竖屏：
ffmpeg -y -i ./output/02-pop-comic.mp4 \
  -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:2,eq=brightness=-0.12[bg];[0:v]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p" \
  -c:v libx264 -preset medium -crf 17 -color_range tv -tag:v avc1 \
  -c:a copy -movflags +faststart \
  ./output/02-pop-comic-vertical.mp4
```

### 配方 4：导出轻量高清循环 GIF（适合文档 / README / 社媒）

```bash
ffmpeg -y -i ./output/02-pop-comic.mp4 \
  -vf "fps=12,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" \
  -loop 0 ./output/02-pop-comic.gif
```
