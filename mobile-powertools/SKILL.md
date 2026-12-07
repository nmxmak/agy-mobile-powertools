---
name: mobile-powertools
description: Mobile-first Antigravity & Universal CLI Powertools for Android PWA, narrow phone screens (~360-412px), Antigravity CLI, Gemini CLI, Claude Code, Codex CLI, and Termux/SSH terminals. Auto-adapts to the user's conversation and device/terminal locale (English, 繁體中文, 简体中文). Provides Codex-style compact layout & stage updates, interactive session telemetry & timeline dashboard (generative_ui or standalone HTML), narrow-terminal CLI status cards, one-tap Markdown export & fork-handoff builder, lazy mobile prompt enhancer, and an optional Android browser Userscript. Trigger when the user mentions "powertools", "pt", "agy-pt", "mobile dashboard", "手機面板", "手机面板", "compact mode", "緊湊模式", "紧凑模式", "階段匯報", "阶段汇报", "export chat", "匯出對話", "导出对话", "fork handoff", "分支接力", "enhance prompt", "增強 prompt", "userscript", or asks for mobile-optimized or CLI powertools.
---
# Mobile Powertools (Universal PWA + CLI Edition · v1.2.0)

A lightweight, zero-dependency Powertools suite built for **Android PWA / narrow phone screens (`360px–412px`)** and **CLI environments** (**Antigravity CLI**, **Gemini CLI**, **Claude Code**, **Codex CLI**, and **Termux / SSH**), with automatic language adaptation (**English / 繁體中文 / 简体中文**).

## Environment Auto-Detection (Web/PWA vs. CLI)

Adapt rendering automatically based on the runtime environment without asking the user to switch versions:

- **Antigravity Web / Android PWA** (when `generative_ui` HTML artifacts, `ArtifactMetadata`, and `<agent-embed>` are available):
  - Deliver `pt dashboard` as a standalone `generative_ui` HTML artifact built with `--host` (no `:root` CSS overrides — inherits Antigravity light/dark tokens natively).
  - Deliver `pt status` as a flush inline `<agent-embed>` strip (`<= 280px` tall).
- **CLI Agents & Terminals** (Antigravity CLI, Gemini CLI, Claude Code, Codex CLI, OpenCode, Termux/SSH — where HTML side-pane artifacts or `<agent-embed>` are not available):
  - Deliver `pt status` directly in the terminal via `scripts/agy-pt.mjs status` (narrow-screen ANSI card).
  - Deliver `pt dashboard` via `scripts/agy-pt.mjs dashboard --standalone` (injects automatic `@media (prefers-color-scheme)` light/dark tokens so the HTML renders crisply in any plain browser) **plus** a compact terminal overview.
  - Deliver `pt export`, `pt fork`, and `pt enhance` via `scripts/agy-pt.mjs` or direct Markdown output.

### Locating Bundled Resources
- In **Antigravity**: call `get_skill_resources` for `mobile-powertools` (or run scripts directly from the synced skill folder if present locally):
  - `scripts/agy-pt.mjs`
  - `scripts/collect_metrics.mjs`
  - `references/dashboard-template.html`
  - `assets/agy-mobile-powertools.user.js`
- In **other Agent CLIs** (Gemini CLI, Claude Code, Codex CLI, etc.): resolve files relative to this `SKILL.md`'s parent directory (`<skill_dir>/scripts/agy-pt.mjs`, `<skill_dir>/references/dashboard-template.html`, `<skill_dir>/assets/agy-mobile-powertools.user.js`).

## Language Policy (Auto-Follow)

- **Chat, CLI & Markdown outputs**: Automatically mirror the language/dialect the user writes in (e.g., English, Cantonese / Traditional Chinese, Simplified Chinese, Japanese, etc.) unless the user explicitly requests another language. In direct CLI usage, `agy-pt.mjs` auto-detects `LC_ALL` / `LC_MESSAGES` / `LANG` (overridable via `--lang en|zh-Hant|zh-Hans`).
- **Interactive HTML Dashboard & Userscript**: Automatically detect the device/browser language via `navigator.languages` (`zh-HK`/`zh-TW`/`zh-Hant` → 繁體中文, `zh-CN`/`zh-SG`/`zh-Hans` → 简体中文, all others → English), with a one-tap **🌐 Auto / EN / 繁中 / 简中** switcher in the header.

---

## Quick Trigger Commands

Recognize natural phrasing in any language, short mobile triggers, and direct `agy-pt` CLI subcommands:

| Trigger (EN / 繁 / 简) | CLI Equivalent | Action |
| --- | --- | --- |
| `pt dashboard` / `pt 面板` / `睇面板` | `agy-pt dashboard` | Build & open the 5-tab **Mobile Powertools Dashboard** (`--host` in PWA, `--standalone` in CLI) |
| `pt status` / `pt 狀態` / `pt 状态` | `agy-pt status` | Show a compact inline telemetry strip (PWA) or narrow terminal status card (CLI) |
| `pt compact` / `pt 簡潔` / `pt 简洁` | — | Enable **Mobile Compact + Stage Updates** formatting for this session |
| `pt export` / `pt 匯出` / `pt 导出` | `agy-pt export` | Export the current conversation/workspace summary as clean Markdown |
| `pt fork` / `pt 分支` | `agy-pt fork` | Generate a copy-ready **Fork Handoff Pack** to continue cleanly in a new chat |
| `pt enhance: <draft>` / `pt 增強: <draft>` / `pt 增强: <draft>` | `agy-pt enhance <draft>` | Expand a short draft into structured prompts before executing |
| `pt userscript` / `pt 腳本` / `pt 脚本` | — | Provide the bundled Android browser Userscript + compatibility notes (Web only) |
| `pt help` / `pt 幫助` / `pt 帮助` | `agy-pt help` | Show this compact command cheatsheet |
| — | `agy-pt install` / `uninstall` | Auto-detect and install/update/remove this skill across local AI CLIs |

---

## Mode 1: Mobile Compact Layout & Codex-Style Stage Updates

Apply whenever compact mode is active (or when replying to mobile/narrow-terminal requests):

1. **Auto Language**: Match the user's conversation language naturally.
2. **Phone & Narrow-Terminal Readability (`~360px` / `40–60` cols)**:
   - Keep paragraphs short (1–3 concise sentences); prefer scannable bullet lists with bold lead-ins.
   - **No wide tables**: Never render Markdown tables with more than 3 columns on mobile or narrow terminals. Convert wider comparisons into compact bullet cards.
   - Put long code blocks, diffs, or full reports into Artifacts (Web/PWA) or saved files (CLI) rather than flooding scrollback.
3. **Codex-Style Stage Updates** (for multi-step tasks):
   - Announce progress with crisp stage milestones (e.g., `① Inspect → ② Edit → ③ Verify`).
   - End non-trivial execution turns with a single compact footer line in the user's language, e.g.:
     - EN: `⚡ Stage done · N tool calls · M files · Check: passed/skipped · Next: <short hint>`
     - 繁中: `⚡ 階段完成 · 工具 N 次 · 改動 M 檔 · 驗證：通過/略過 · 下一步：<簡短建議>`
     - 简中: `⚡ 阶段完成 · 工具 N 次 · 改动 M 档 · 验证：通过/跳过 · 下一步：<简短建议>`

---

## Mode 2: Mobile Session Dashboard & CLI Status (`pt dashboard` / `pt status`)

When the user asks for `pt dashboard` / `pt 面板` / `pt status` / `pt 狀態` / session stats:

1. **Collect real session & workspace metrics** (never fabricate counts or timestamps):
   - Write a compact session summary JSON (e.g. `<artifact_dir>/scratch/session_input.json` in Antigravity, or `/tmp/agy_pt_session.json` in CLI) capturing real turns, stage checklist, key decisions, tool counts, and notable files from actual conversation history.
2. **In Antigravity Web / Android PWA (`generative_ui` available)**:
   - Run `node <skill_dir>/scripts/agy-pt.mjs dashboard --host --artifact-dir <artifact_dir> --cwd <workspace_dir> --session-json <session_json> --out <scratch_html>` (or merge `collect_metrics.mjs` output into `references/dashboard-template.html` + `assets/agy-mobile-powertools.user.js`, escaping `</script>` as `<\/script>`).
   - Save the final HTML to `<artifact_dir>/powertools_dashboard.html` using your native `write_to_file` tool with `ArtifactMetadata: { UserFacing: true, RequestFeedback: false, Summary: "..." }` so the artifact registers properly.
   - **Do NOT use `<agent-embed>`** for the multi-tab dashboard (full-screen standalone artifact per `generative_ui` rules). Link it in chat.
   - For **`pt status` / `pt 狀態`**: create a flush inline HTML widget (`<artifact_dir>/powertools_mini.html`, `<= 280px` tall, `bg-transparent p-0 m-0`, no nested scroll boxes, semantic CSS tokens only) and embed via `<agent-embed src="file:///<artifact_dir>/powertools_mini.html"></agent-embed>`.
3. **In CLI Environments (Antigravity CLI, Gemini CLI, Claude Code, Codex CLI, Termux)**:
   - For **`pt status` / `pt 狀態`**: run:
     ```bash
     node <skill_dir>/scripts/agy-pt.mjs status --cwd <workspace_dir> --session-json <session_json>
     ```
     and present the compact narrow-terminal status card.
   - For **`pt dashboard` / `pt 面板`**: run:
     ```bash
     node <skill_dir>/scripts/agy-pt.mjs dashboard --standalone --cwd <workspace_dir> --session-json <session_json> --out ./powertools_dashboard.html
     ```
     which outputs a self-themed (`prefers-color-scheme` light/dark) HTML dashboard usable in any plain browser, and print a short status summary in the terminal.

---

## Mode 3: Markdown Export (`pt export` / `pt 匯出`) & Fork Handoff (`pt fork` / `pt 分支`)

Can be generated directly via `scripts/agy-pt.mjs export` / `scripts/agy-pt.mjs fork` (or authored cleanly in Markdown):

### Markdown Export
- Generate `session_export.md` (`<artifact_dir>/session_export.md` with `UserFacing: true, RequestFeedback: false` in Antigravity, or `./session_export.md` / stdout in CLI) in the user's language with:
  - Header metadata (Date, Workspace/Repo, Active Branch, Turn & Tool counts)
  - Executive summary & key conclusions
  - Structured turn-by-turn digest (User request → Key actions → Outcome)
  - Modified files, recent commits & artifacts list
  - Open items / next steps

### Fork Handoff Pack
- Generate a self-contained **Handoff Prompt** in a fenced markdown block (and optionally save `fork_handoff.md`) ready to paste into a fresh chat or CLI session:
  - **Goal**: Current objective in 1–2 sentences
  - **Context & Decisions**: Concise bullet list
  - **Current State & Files**: Exact file paths / repo / branch / URLs
  - **Constraints**: Style, platform, or technical limits agreed so far
  - **Immediate Next Step**: Exact first action for the new session

---

## Mode 4: Mobile & CLI Prompt Enhancer (`pt enhance: <draft>` / `pt 增強: <draft>`)

When the user sends a rough draft (or invokes `agy-pt enhance "<draft>"`):

1. Quickly inspect current workspace context (repo, branch, modified files) so enhanced prompts reference real filenames/stack.
2. Return **two scannable options** in the user's language:
   - **Compact Ready-to-Run**: 3–5 lines, clear goal + scope + acceptance check.
   - **Full Engineering Spec**: Goal, context, constraints, edge cases, verification plan.
3. Wait for confirmation before executing unless the user explicitly says to run immediately.

---

## Mode 5: Optional Android Browser Userscript (`pt userscript` / `pt 腳本`)

- Applicable to **Web / Browser sessions only** (automatically skipped in pure terminal CLIs).
- Provide `assets/agy-mobile-powertools.user.js` with clear compatibility guidance:
  - **Android Chrome WebAPK PWA**: Does **not** load browser extensions, so Userscripts cannot run inside Chrome PWA (Modes 1–4 work natively instead).
  - **Firefox for Android / Edge Android / Quetta / Lemur** (with Violentmonkey or Tampermonkey): Supports the Userscript for compact mobile CSS, optional UI localization (auto-detecting browser language), a draggable floating Outline/Tools button, and one-tap `pt` command chips.
- Never include credential access, multi-account automation, proxy hijacking, or security bypasses.