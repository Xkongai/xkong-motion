# Contributing to xkong-motion

欢迎一起把 `xkong-motion` 的纯代码风格库从 30 种扩充到 50、100+ 种！无论是**修复 bug、完善文档/翻译、改进音频合成，还是贡献全新的第 31+ 种动态视频风格**，都非常欢迎提 PR。

---

## 贡献新风格的基本要求

在提交新风格 PR 前，请先阅读 [references/authoring-new-style.md](references/authoring-new-style.md) 与 [references/anti-slop-pitfalls.md](references/anti-slop-pitfalls.md)，并确保满足以下全部硬要求：

1. **目录与文件**：新建 `styles/NN-your-slug/`，包含单文件 `index.html` 与 `meta.json`。
2. **绝对确定性**：`render(t)` 为纯函数，严禁 `Math.random()`、`Date.now()`、`performance.now()`。
3. **零外部依赖**：仅使用经典 `<script src="../../lib/...">`（禁止 `type="module"`），禁止 `http(s)://` 外链字体/图片/脚本。
4. **默认零水印**：`Cine.cfg({ ..., brand: '' })` 必须默认留空，不包含任何个人昵称、Logo、二维码或引流文案。
5. **高辨识度拒绝换皮**：新风格应有独特的物理道具、光影材质或转场机制，不与现有 `01`–`30` 高度雷同。
6. **同步登记与预览图**：
   - 更新 `docs/catalog.json`、`SKILL.md` 速查表、`docs/STYLES.md`、`references/styles-catalog.md`；
   - 生成 `960×540` 缩略图至 `docs/preview-NN.jpg`（建议 ≤ 120 KB）。

---

## 本地提交前自检

```bash
# 1. 抽帧目视检查（至少 3 个时间点）
node make.js still 31 1.5
node make.js still 31 3.2
node make.js still 31 5.2

# 2. 导出 1080p 成片并通过红绿灯质检
node make.js style 31 --force --verify

# 3. 跑仓库全量校验（与 GitHub Actions CI 一致）
npm run validate
```

PR 描述中请附上 **1 张代表性静帧或循环 GIF** 及 `verify.js` 输出摘要。

## License

提交的贡献代码默认按仓库的 [MIT License](LICENSE) 开源授权。
