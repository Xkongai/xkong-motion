# 稳妥轨道清单（Steady Track）

以下任一情况，**直接走本清单**，不要擅自重写场景 HTML 或同时加载全部参考文件：
1. 当前运行模型为轻量档（haiku / flash / mini / lite 等）；
2. 当前运行环境**没有视觉读图能力**，或上下文窗口吃紧；
3. 自由改造模式下 `verify.js` 红灯连续修了两轮仍未消除。

---

## 固定 6 步（照字面执行，不跳步）

### 第 1 步：只跑环境诊断
```bash
node "$XM/make.js" doctor
```
未通过 → 读 `references/environment-setup.md` 对应操作系统段落，引导补齐后重跑。通过再继续。

### 第 2 步：确定风格代号与形式（单条 / 合集）
- 用户已给出代号（如 `02` 或 `all` 做 30 风格合集）→ 直接进入第 3 步。
- 用户未给出代号 → 展示 `SKILL.md` 里的完整 `01–30` 代号表（说明可单选、多选，或一键合成 30 风格合集）；如用户给了主题，顺便挑 3 个**不同底色/赛道**的代号跑对比板：
  ```bash
  node "$XM/make.js" board <id1>,<id2>,<id3> --out ./output/direction-board.jpg
  ```
  停下来等用户回复选定代号。

### 第 3 步：必问画幅比例与品牌水印，读取参数并热改词
先确认用户的**画幅比例**（未指定时务必询问）：
- `16:9` 横屏（默认 `1920×1080`）
- `9:16` 竖屏 · 毛玻璃不裁切（`--aspect 9:16`，`1080×1920`）
- `9:16-crop` 竖屏 · 居中满屏裁切（`--aspect 9:16-crop`）
- 是否需要叠加**用户自己的**右上角透明 Logo（`--wm ./user-logo.png`，默认不加；严禁引用 `docs/author/`）

再读取参数：
```bash
node "$XM/make.js" info <id>
```
- **不要编辑 `styles/NN-*/index.html`**，只用 `--set key="value"`（若做多风格定制合集，照 `references/reel-config.example.json` 写 JSON 传 `--config`）。
- 严格贴合每个参数默认值的字数：`seal`/`waxMotif`/`badgeWord` 限 2 字、`title` 限 4–10 字、`sub` 限 12–24 字。
- `brand` 默认不传（保持 `""` 零水印），只有用户明确要求署名时才传 `--set brand="用户的名字"`。

### 第 4 步：过 `preflight` 字数门禁
```bash
node "$XM/make.js" preflight <id> --set ...
```
- 报 `RED` → 缩短超长文案并重跑，直到无 `RED`。

### 第 5 步：静帧抽检
- 6 秒风格抽 `1.5` 与 `5.2`；10 秒风格抽 `2.5` 与 `8.8`：
  ```bash
  node "$XM/make.js" still <id> 5.2 --set ...
  ```
- 若有读图能力 → 必须打开图片确认中文清晰、无裁切。
- 若无读图能力 → 在最终回复中**诚实告知用户静帧文件路径，请用户先目视确认**。

### 第 6 步：正式渲染 + 硬门禁验收
```bash
# 单条（按用户选择加 --aspect 16:9 / 9:16 / 9:16-crop，可选 --wm ./user-logo.png）
node "$XM/make.js" style <id> --aspect 16:9 --verify --no-cache --out ./output/<id>-custom.mp4 --set ...

# 或多风格 / 30 风格合集（支持 --config ./reel-config.json 逐条定制文案）
node "$XM/make.js" reel all my-reel --aspect 16:9 --config ./reel-config.json --verify
```
- 若 WebGL2 报错 → 追加 `--swgpu` 重跑一次。
- `verify.js` 返回 `RED`（exit 2）→ **不要交付**，贴出具体红灯报错并修复重跑。
- 返回 `GREEN` 或 `YELLOW` → 按 `SKILL.md` 的 Output Contract 输出路径、参数、响度与 `*_qa.jpg` 路径（若无读图能力，明确提示用户查看 `*_qa.jpg`）。
