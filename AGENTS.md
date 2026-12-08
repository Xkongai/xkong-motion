# AGENTS.md — xkong-motion AI 协作入口

当你在本仓库内协助用户配置环境、生成三方向对比板、挑选风格代号、定制文案/配色/节奏或贡献第 31+ 种新风格时，请直接阅读并严格遵循根目录的 **[SKILL.md](SKILL.md)**。

核心速记：
1. **先检环境**：`node make.js doctor`（未装 Node 时跑 `bash scripts/check_env.sh`），100% 本地离线，无需 Python 与 Remotion。
2. **尊重选择**：用户未指定代号时，展示 `01`–`30` 清单或跑 `node make.js board <id1>,<id2>,<id3>` 出 3 方向对比板让用户选。
3. **产物零作者标识**：所有风格默认 `brand: ''`，严禁把 `docs/author/` 下的 README 展示图或作者署名写入生成的视频中。
4. **硬门禁交付**：严格走 `preflight` → `still` 读图 → `style --verify`，红灯（exit 2）不交付。
5. **提 PR 前跑 CI 检查**：`npm run validate`。
