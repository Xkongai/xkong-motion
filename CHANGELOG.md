# Changelog

All notable changes to `xkong-motion` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-08

### Added
- **Self-contained root Agent Skill (`SKILL.md`)**: one-command install via `npx skills@latest add` or `git clone`, bundling the entire rendering engine, audio synthesizer, 30 styles, scripts, and 6 reference playbooks.
- **30 curated pure-code motion video styles (`01`–`30`)**: 11 deep 10s showcase styles (`01, 06–15`) and 19 punchy 6s intro hook styles (`02–05, 16–30`), including 7 WebGL2 Float16 HDR / heightfield shader styles and 23 Canvas 2D physical/kinetic styles.
- **Zero-copyright procedural audio (`audio/synth.js`)**: pure Node.js 48kHz stereo score and foley synthesizer covering all 30 sound worlds + multi-style reel transitions.
- **Automated quality & director workflow scripts**:
  - `scripts/setup.js` & `scripts/check_env.sh`: cross-platform read-only diagnostics (`--check`, `--json`, CJK font detection, installation integrity check).
  - `scripts/board.js`: 3-direction side-by-side visual blind-pick comparison board generator.
  - `scripts/preflight.js`: pre-render `Cine.cfg` copy overflow & unknown-key validator.
  - `scripts/verify.js`: hard delivery gate (`GREEN` / `YELLOW` / `RED`) checking codec (`h264`/`avc1`), `yuv420p`, `blackdetect`, `silencedetect`, `ebur128` LUFS loudness, and 2×2 QA contact sheet generation.
  - `scripts/prefs.js`: 100% local-only user preference & recent-style ledger (`~/.xkong-motion/prefs.json`).
  - `scripts/validate-repo.js`: repository determinism, completeness, zero-watermark output & machine-privacy validator wired into GitHub Actions CI.
- **Two-track Skill routing**: open-track (frontier vision models) vs `references/steady-track.md` (lightweight/no-vision models), plus `references/anti-slop-pitfalls.md`.
- **Unified multi-style showcase reel (`comp/reel.html`)**: double-bounce material-skinned ball transitions with optional user-supplied avatar, logo, and corner watermark via `--set`.
- **Bilingual documentation & visual showcase**: `README.md` (中文) + `README.en.md` (English), `SECURITY.md`, `CONTRIBUTING.md`, `test-prompts.json`, watermark-free animated preview GIFs, optimized `960×540` thumbnails, and interactive GitHub Pages style browser (`docs/index.html`).

### Security
- Hardened `render.js` localhost `127.0.0.1` static server with strict `path.sep` boundary validation and `decodeURIComponent` error handling.
- Decoupled relative `--out` resolution to `process.cwd()` so running from any project folder never pollutes the Skill install directory.
- Enforced empty default `brand: ''` across all 30 styles and isolated README-only author assets under `docs/author/`.
