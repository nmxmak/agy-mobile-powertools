---
name: mobile-powertools
description: Mobile-first Antigravity Powertools for Android PWA and narrow phone screens (~360-412px). Auto-adapts to the user's conversation and device system language (English, 繁體中文, 简体中文). Provides Codex-style compact layout & stage updates, interactive session telemetry & timeline dashboard (generative_ui), one-tap Markdown export & fork-handoff builder, lazy mobile prompt enhancer, and an optional Android browser Userscript. Trigger when the user mentions "powertools", "pt", "mobile dashboard", "手機面板", "手机面板", "compact mode", "緊湊模式", "紧凑模式", "階段匯報", "阶段汇报", "export chat", "匯出對話", "导出对话", "fork handoff", "分支接力", "enhance prompt", "增強 prompt", "userscript", or asks for mobile-optimized Antigravity tools.
---
# Mobile Powertools (Android PWA Edition · v1.1.0)

A lightweight, native-compatible Powertools suite designed for **Android PWA** and mobile screens (`360px–412px`), with automatic language adaptation (**English / 繁體中文 / 简体中文**).

## Language Policy (Auto-Follow)

- **Chat & Markdown outputs**: Automatically mirror the language/dialect the user writes in (e.g., English, Cantonese / Traditional Chinese, Simplified Chinese, Japanese, etc.) unless the user explicitly requests another language.
- **Interactive HTML Dashboard & Userscript**: Automatically detect the phone/browser system default language via `navigator.languages` (`zh-HK`/`zh-TW`/`zh-Hant` → 繁體中文, `zh-CN`/`zh-SG`/`zh-Hans` → 简体中文, all others → English), with a one-tap **🌐 Auto / EN / 繁中 / 简中** switcher in the header.

---

## Quick Trigger Commands

Recognize natural phrasing in any language plus short mobile triggers:

| Trigger (EN / 繁 / 简) | Action |
| --- | --- |
| `pt dashboard` / `pt 面板` / `睇面板` | Build & open the standalone **Mobile Powertools Dashboard** HTML artifact |
| `pt status` / `pt 狀態` / `pt 状态` | Show a compact inline telemetry strip (`<= 280px` tall) right in chat |
| `pt compact` / `pt 簡潔` / `pt 简洁` | Enable **Mobile Compact + Stage Updates** formatting for this session |
| `pt export` / `pt 匯出` / `pt 导出` | Export the current conversation summary/log as a clean Markdown artifact |
| `pt fork` / `pt 分支` | Generate a copy-ready **Fork Handoff Pack** to continue cleanly in a new chat |
| `pt enhance: <draft>` / `pt 增強: <draft>` / `pt 增强: <draft>` | Expand a short phone draft into structured prompts before executing |
| `pt userscript` / `pt 腳本` / `pt 脚本` | Provide the bundled Android browser Userscript + install instructions |
| `pt help` / `pt 幫助` / `pt 帮助` | Show this compact command cheatsheet |

---

## Mode 1: Mobile Compact Layout & Codex-Style Stage Updates

Apply whenever compact mode is active (or when replying to mobile-focused requests):

1. **Auto Language**: Match the user's conversation language naturally.
2. **Phone-First Readability (`~360px` wide)**:
   - Keep paragraphs short (1–3 concise sentences); prefer scannable bullet lists with bold lead-ins.
   - **No wide tables**: Never render Markdown tables with more than 3 columns on mobile. Convert wider comparisons into compact bullet cards.
   - Put long code blocks, diffs, or full reports into Artifacts rather than flooding phone scrollback.
3. **Codex-Style Stage Updates** (for multi-step tasks):
   - Announce progress with crisp stage milestones (e.g., `① Inspect → ② Edit → ③ Verify`).
   - End non-trivial execution turns with a single compact footer line in the user's language, e.g.:
     - EN: `⚡ Stage done · N tool calls · M files · Check: passed/skipped · Next: <short hint>`
     - 繁中: `⚡ 階段完成 · 工具 N 次 · 改動 M 檔 · 驗證：通過/略過 · 下一步：<簡短建議>`
     - 简中: `⚡ 阶段完成 · 工具 N 次 · 改动 M 档 · 验证：通过/跳过 · 下一步：<简短建议>`

---

## Mode 2: Mobile Session Dashboard (`generative_ui`)

When the user asks for `pt dashboard` / `pt 面板` / session stats / timeline:

1. **Load bundled resources**: Call `get_skill_resources` for `mobile-powertools` with:
   - `scripts/collect_metrics.mjs`
   - `references/dashboard-template.html`
   - `assets/agy-mobile-powertools.user.js`
2. **Collect real session & workspace metrics**:
   - Write a compact JSON file `<artifact_dir>/scratch/session_input.json` summarizing the current conversation's real turns, stage checklist, key decisions, tool counts, and notable files from your actual conversation history (never fabricate counts or timestamps).
   - Run `scripts/collect_metrics.mjs` via `run_command` passing `--artifact-dir <artifact_dir>`, `--cwd <workspace_dir>`, `--session-json <artifact_dir>/scratch/session_input.json`, and `--userscript <path_to_userscript>` to merge real `transcript.jsonl` data (when present on disk), real `git status` / `git diff --numstat`, and real artifacts list.
3. **Render the Standalone Dashboard Artifact**:
   - Inject the JSON payload into `references/dashboard-template.html` (replacing `__POWERTOOLS_DATA__`, escaping `</script>` safely as `<\/script>`).
   - Inject the Userscript source into `<script id="userscript-raw" type="text/plain">` (replacing `__USERSCRIPT_RAW__`).
   - Save directly to `<artifact_dir>/powertools_dashboard.html` using `write_to_file` with `ArtifactMetadata: { UserFacing: true, RequestFeedback: false, Summary: "..." }`.
   - **Do NOT use `<agent-embed>`** for the multi-tab dashboard (it is a full-screen standalone artifact per `generative_ui` rules).
   - Link the artifact in chat so the user can tap once to open it full-screen on their phone.
4. **Optional Mini Status Strip (`pt status` / `pt 狀態`)**:
   - Create a flush, single-purpose inline HTML widget (`<artifact_dir>/powertools_mini.html`, strictly `<= 280px` tall, `bg-transparent p-0 m-0`, no nested scroll boxes, semantic CSS variables only, auto-detecting `navigator.languages`) and embed it via `<agent-embed src="file:///<artifact_dir>/powertools_mini.html"></agent-embed>`.

---

## Mode 3: Markdown Export (`pt export` / `pt 匯出`) & Fork Handoff (`pt fork` / `pt 分支`)

### Markdown Export
- Generate `<artifact_dir>/session_export.md` (`UserFacing: true, RequestFeedback: false`) in the user's conversation language with:
  - Header metadata (Date, Workspace/Repo, Active Branch if git repo, Turn Count)
  - Executive summary & key conclusions
  - Structured turn-by-turn digest (User request → Key actions → Outcome)
  - Modified files & artifacts list
  - Open items / next steps

### Fork Handoff Pack
- Generate a self-contained **Handoff Prompt** in a fenced markdown block (and optionally save `<artifact_dir>/fork_handoff.md`) ready to paste into a new chat:
  - **Goal**: Current objective in 1–2 sentences
  - **Context & Decisions**: Concise bullet list
  - **Current State & Files**: Exact file paths / repo / branch / URLs
  - **Constraints**: Style, platform, or technical limits agreed so far
  - **Immediate Next Step**: Exact first action for the new session

---

## Mode 4: Mobile Prompt Enhancer (`pt enhance: <draft>` / `pt 增強: <draft>`)

When the user sends a rough phone draft:

1. Quickly inspect current workspace context (if a repo is connected) so enhanced prompts reference real filenames/stack.
2. Return **two mobile-scannable options** in the user's language:
   - **Compact Ready-to-Run**: 3–5 lines, clear goal + scope + acceptance check.
   - **Full Engineering Spec**: Goal, context, constraints, edge cases, verification plan.
3. Wait for confirmation before executing unless the user explicitly says to run immediately.

---

## Mode 5: Optional Android Browser Userscript (`pt userscript` / `pt 腳本`)

- Fetch `assets/agy-mobile-powertools.user.js` via `get_skill_resources`.
- Always clearly explain platform compatibility:
  - **Android Chrome WebAPK PWA**: Does **not** load browser extensions, so Userscripts cannot run inside Chrome PWA (Modes 1–4 work natively instead).
  - **Firefox for Android / Edge Android / Quetta / Lemur** (with Violentmonkey or Tampermonkey): Supports the Userscript for compact mobile CSS, optional UI localization (auto-detecting browser language), a draggable floating Outline/Tools button, and one-tap `pt` command chips.
- Never include credential access, multi-account automation, proxy hijacking, or security bypasses.