<div align="center">

# ⚡ Agy Mobile Powertools

**Universal Mobile & CLI Powertools for Antigravity (Android PWA & CLI), Gemini CLI, Claude Code, Codex CLI & Termux**  
**一套通吃 Android PWA、Antigravity CLI、Gemini CLI、Claude Code、Codex CLI 與終端機的零依賴增強套件**

[![Version](https://img.shields.io/badge/version-v1.2.0-6366f1?style=flat-square)](mobile-powertools/SKILL.md)
[![Runtime](https://img.shields.io/badge/runtime-PWA%20%2B%20Universal%20CLI-0ea5e9?style=flat-square)](#platform-compatibility)
[![Zero Deps](https://img.shields.io/badge/dependencies-0%20(Node%20%3E%3D%2018)-22c55e?style=flat-square)](#cli-usage-agy-pt)
[![Languages](https://img.shields.io/badge/i18n-EN%20%7C%20%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87%20%7C%20%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-10b981?style=flat-square)](#language-policy)
[![License: MIT](https://img.shields.io/badge/license-MIT-f59e0b?style=flat-square)](LICENSE)

[English](#english) · [繁體中文](#繁體中文) · [Install Guide / 安裝指南](docs/INSTALL_AGENT.md) · [Skill Source](mobile-powertools/SKILL.md)

</div>

---

## Screenshots · UI 預覽

Rendered at **390px mobile viewport** (`2x` Retina DPR) directly from `agy-pt dashboard --standalone` across **Dark & Light themes** with zero horizontal overflow:  
以下為由 `agy-pt dashboard --standalone` 直接產出，於 **390px 手機窄屏**（深／淺色主題、零橫向溢出）渲染的實際截圖：

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/dashboard-overview-dark.png" alt="Mobile Powertools Dashboard Overview (Dark, 390px)" width="290" />
      <br />
      <strong>Overview · Dark Mode (390px)</strong><br />
      <sub>KPIs, Stage Progress, Tool Call Breakdown &amp; One-Tap Quick Triggers</sub><br />
      <sub>總覽（深色）：KPI、階段進度、工具分布與一鍵指令</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/dashboard-timeline-light.png" alt="Mobile Powertools Timeline & Filters (Light, 390px)" width="290" />
      <br />
      <strong>Timeline · Light Mode (390px)</strong><br />
      <sub>Instant keyword search, category filter chips &amp; collapsible turn cards</sub><br />
      <sub>時間線（淺色）：關鍵字搜尋、分類篩選與可展開輪次卡片</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/images/dashboard-fork-export-dark.png" alt="Mobile Powertools Fork Handoff & Markdown Export (Dark, 390px)" width="290" />
      <br />
      <strong>Fork Handoff &amp; Export · Dark Mode (390px)</strong><br />
      <sub>Selective context builder to branch into a fresh chat + full Markdown export</sub><br />
      <sub>分支接力與匯出（深色）：自選上下文生成接力 Prompt 與完整紀錄</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/images/dashboard-tools-light.png" alt="Mobile Powertools Prompt Enhancer & Userscript (Light, 390px)" width="290" />
      <br />
      <strong>Prompt Enhancer &amp; Userscript · Light Mode (390px)</strong><br />
      <sub>Expand rough phone drafts into structured specs + optional browser script</sub><br />
      <sub>Prompt 增強與腳本（淺色）：手機草稿結構化展開與瀏覽器腳本</sub>
    </td>
  </tr>
</table>

---

## English

### One Suite for Mobile PWA & Every CLI

Whether you code from an **Android Chrome PWA** (`360px–412px`), **Antigravity CLI**, **Gemini CLI**, **Claude Code**, **Codex CLI**, or directly inside **Termux / SSH**, **Agy Mobile Powertools v1.2.0** adapts automatically from one unified zero-dependency package:

- **100% native in Android Chrome PWA** — Modes 1–4 require zero browser extensions.
- **Full CLI support (`agy-pt`)** — narrow-screen ANSI status cards, self-themed standalone HTML dashboard (`--standalone`), Markdown export, Fork Handoff builder, and workspace-aware Prompt Enhancer.
- **Cross-agent `SKILL.md` compatibility** — works out of the box with Antigravity, Gemini CLI, Claude Code, Codex CLI, and OpenCode.
- **Dual-mode theming** — `--host` inherits Antigravity `generative_ui` semantic CSS variables cleanly; `--standalone` injects automatic `@media (prefers-color-scheme)` light & dark themes for any standard browser.
- **Auto-following trilingual UI & CLI** — **English**, **繁體中文**, and **简体中文**.

---

### Core Features (5 Modes + Standalone CLI)

#### 1. Mobile Compact Layout & Codex-Style Stage Updates (`pt compact`)
- Scannable on `360px` phones and `40–60` column terminals: short paragraphs, bold bullets, and **never** more than 3 table columns.
- Crisp stage progress milestones (`① Inspect → ② Edit → ③ Verify`) with a single-line execution footer:
  ```text
  ⚡ Stage done · 6 tool calls · 3 files · Check: passed · Next: Open PR
  ```

#### 2. Interactive Mobile Dashboard & Narrow-Terminal Status (`pt dashboard` / `pt status`)
- Powered by [`scripts/collect_metrics.mjs`](mobile-powertools/scripts/collect_metrics.mjs) and [`scripts/agy-pt.mjs`](mobile-powertools/scripts/agy-pt.mjs) (zero npm dependencies, Node.js >= 18).
- **In Antigravity Web / Android PWA**: renders the 5-tab `generative_ui` HTML artifact (`--host`) or flush `<= 280px` inline `<agent-embed>` status strip.
- **In CLI / Termux**: prints a compact ANSI terminal status card (`agy-pt status`) or writes a self-themed standalone HTML dashboard (`agy-pt dashboard --standalone`) that opens cleanly in any browser.
- **5 Interactive Tabs**: `📊 Overview`, `🕒 Timeline`, `📁 Files`, `🌿 Fork / Export`, `🛠️ Tools`.

#### 3. One-Tap Markdown Export & Fork Handoff (`pt export` / `pt fork`)
- **`pt export` / `agy-pt export`**: Clean Markdown log with metadata, git branch, modified files (`+added/-deleted`), recent commits, turns, and decisions.
- **`pt fork` / `agy-pt fork`**: Self-contained **Fork Handoff Pack** (filter by `--from <turn>`, optional `--goal`, decisions, files, constraints, next steps) ready to paste into a fresh chat or CLI session.

#### 4. Lazy Mobile & CLI Prompt Enhancer (`pt enhance: <draft>`)
- Turns a rough phone/CLI draft into **Compact Ready-to-Run** or **Full Engineering Spec** prompts while automatically attaching current Git repo, branch, and active file context.

#### 5. Optional Android Browser Userscript (`pt userscript`)
- Bundled at [`assets/agy-mobile-powertools.user.js`](mobile-powertools/assets/agy-mobile-powertools.user.js) for **Firefox for Android**, **Edge Android**, **Quetta**, or **Lemur** (+ Violentmonkey / Tampermonkey).
- Adds compact mobile CSS, horizontal overflow guards, optional Chinese UI localization, draggable floating `⚡` FAB outline jumper, and one-tap `pt` command chips. *(Automatically skipped in terminal CLI environments.)*

---

### CLI Usage (`agy-pt`)

Run directly from any terminal, SSH session, Termux, or AI CLI tool:

```bash
# One-line skill auto-installer for local AI CLIs (Antigravity / Gemini / Claude / Codex)
npx --yes github:nmxmak/agy-mobile-powertools install

# Or install `agy-pt` globally into $PATH
npm install -g github:nmxmak/agy-mobile-powertools
agy-pt install --dry-run

# Compact narrow-terminal status card (auto-detects locale & terminal width)
agy-pt status --lang en
agy-pt status --json

# Build a self-themed standalone HTML dashboard (opens cleanly in any browser)
agy-pt dashboard --standalone --out ./powertools_dashboard.html

# Export session/workspace Markdown or generate a Fork Handoff prompt
agy-pt export --out ./session_export.md
agy-pt fork --from 2 --goal "Add dark-mode regression tests"

# Expand a rough draft with live git context
agy-pt enhance "fix 390px checkout overflow" --type bug --style compact
```

Example narrow-terminal `agy-pt status` output:

```text
────────────────────────────────────────────────────
⚡ agy-mobile-powertools  v1.2.0
git:main  ·  /home/antigravity/nmxmak/agy-mobile-p…
────────────────────────────────────────────────────
Turns 4  Tools 21  Files 4  Artifacts 3

Stages  [█████████░░░] 3/4 (75%)
  ✓ Inspect 390px layout overflow
  ✓ Refactor responsive cards & touch targets
  ✓ Add Playwright mobile regression tests
  ● Prepare PR summary & fork handoff

Changed Files (3)
  [M] src/components/CheckoutSummary.tsx +48/-31
  [M] src/components/ActionBar.tsx +22/-14
  [A] tests/mobile-checkout.spec.ts +94/-0
────────────────────────────────────────────────────
```

---

### Language Policy

- **Chat, CLI & Markdown**: Mirrors the user's conversation language; `agy-pt` auto-detects `LC_ALL` / `LC_MESSAGES` / `LANG` (overridable with `--lang en|zh-Hant|zh-Hans`).
- **Interactive Dashboard & Userscript**: Auto-detects `navigator.languages` (`zh-HK`/`zh-TW`/`zh-Hant` → 繁體中文, `zh-CN`/`zh-SG`/`zh-Hans` → 简体中文, all others → English) with a header **`🌐 Auto / EN / 繁中 / 简中`** switcher.

---

### Quick Trigger Commands

| Chat Trigger (EN / 繁 / 简) | CLI Command | Action |
| --- | --- | --- |
| — | `agy-pt install` / `uninstall` | Auto-detect and install/update/remove skill across local AI CLIs |
| `pt dashboard` / `pt 面板` | `agy-pt dashboard` | Build 5-tab Mobile Dashboard (`--host` in PWA, `--standalone` in CLI) |
| `pt status` / `pt 狀態` | `agy-pt status` | Compact inline telemetry strip (PWA) or narrow terminal card (CLI) |
| `pt compact` / `pt 簡潔` | — | Enable Mobile Compact layout & Codex-style stage updates |
| `pt export` / `pt 匯出` | `agy-pt export` | Export current session & workspace summary as Markdown |
| `pt fork` / `pt 分支` | `agy-pt fork` | Build a copy-ready Fork Handoff Pack for a new session |
| `pt enhance: <draft>` / `pt 增強: <草稿>` | `agy-pt enhance <draft>` | Expand a rough draft into structured prompts with git context |
| `pt userscript` / `pt 腳本` | — | Show bundled Android browser Userscript (Web only) |
| `pt help` / `pt 幫助` | `agy-pt help` | Show compact command cheatsheet |

---

### Platform Compatibility

| Platform | Skill Modes 1–4 | Standalone CLI (`agy-pt`) | Mode 5 (Userscript) |
| --- | :---: | :---: | :---: |
| **Android Chrome WebAPK PWA** | ✅ Native | ✅ In Cloud VM | ❌ Chrome PWA blocks extensions |
| **Firefox / Edge / Quetta / Lemur Android** | ✅ Native | ✅ In Cloud VM | ✅ Full support |
| **Antigravity CLI** | ✅ Auto CLI fallback | ✅ Native | ➖ Not needed |
| **Gemini CLI / Claude Code / Codex CLI** | ✅ Standard `SKILL.md` | ✅ Native | ➖ Not needed |
| **Direct Terminal / Android Termux / SSH** | — | ✅ Native (Node >= 18) | ➖ Not needed |
| **Desktop Web** | ✅ Native | ✅ Native | ✅ Full support |

---

### Quick Install

- **One-line auto-install for all local AI CLIs** (Antigravity CLI, Gemini CLI, Claude Code, Codex CLI):
  ```bash
  npx --yes github:nmxmak/agy-mobile-powertools install
  ```
- **Global terminal CLI (`agy-pt`)**:
  ```bash
  npm install -g github:nmxmak/agy-mobile-powertools
  ```
- **Antigravity Cloud / Android PWA**: Send in chat:
  ```text
  Install or upgrade the `mobile-powertools` skill from https://github.com/nmxmak/agy-mobile-powertools following docs/INSTALL_AGENT.md, then verify with list_skills, lookup_skill, and `npm test`.
  ```
- **Userscript (Firefox/Edge Android)**: [`agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js).
- Full options (`--target`, `--project`, `--dir`, `--dry-run`, `uninstall`): see [`docs/INSTALL_AGENT.md`](docs/INSTALL_AGENT.md).

---

### Repository Structure

```text
agy-mobile-powertools/
├── README.md                                  # Bilingual overview, CLI examples & 390px previews
├── LICENSE                                    # MIT License
├── package.json                               # Zero-dependency package exposing `agy-pt` bin & `npm test`
├── tests/
│   └── cli.test.mjs                           # Automated Node.js test suite (node:test)
├── docs/
│   ├── INSTALL_AGENT.md                       # Install guide for Antigravity, Gemini/Claude/Codex CLI & Termux
│   └── images/
│       ├── github-social-preview.png          # 1280x640 GitHub Social Preview banner
│       ├── dashboard-overview-dark.png        # 390px Overview tab (Dark)
│       ├── dashboard-timeline-light.png       # 390px Timeline tab (Light)
│       ├── dashboard-fork-export-dark.png     # 390px Fork / Export tab (Dark)
│       └── dashboard-tools-light.png          # 390px Tools tab (Light)
└── mobile-powertools/                         # Universal Agent Skill directory
    ├── SKILL.md                               # Skill manifest, Web/CLI auto-detection & 5 modes
    ├── assets/
    │   └── agy-mobile-powertools.user.js      # Optional Android browser Userscript (v1.2.0)
    ├── references/
    │   └── dashboard-template.html            # 5-tab interactive mobile dashboard template
    └── scripts/
        ├── agy-pt.mjs                         # Unified zero-dependency CLI engine (v1.2.0)
        └── collect_metrics.mjs                # Real workspace git & session telemetry collector
```

---

### Privacy & Security

- **100% transparent & local**: Zero external telemetry, zero credential reads, zero proxy hooks, zero external npm packages.
- **Strict `generative_ui` & CSP compliance**: `--host` mode injects zero `:root` overrides; `--standalone` mode adds self-contained `@media (prefers-color-scheme)` styling only for plain browsers.

---

## 繁體中文

### 一套通吃手機 PWA 與各類 CLI

無論你係用 **Android Chrome PWA（`360px–412px`）**、**Antigravity CLI**、**Gemini CLI**、**Claude Code**、**Codex CLI**，定係直接喺 **Android Termux / SSH 終端機**，**Agy Mobile Powertools v1.2.0** 用同一套零依賴套件自動適配全部環境：

- **Android Chrome PWA 100% 原生可用**：模式 1–4 毋須安裝任何瀏覽器擴充套件。
- **完整終端機 CLI 支援（`agy-pt`）**：提供窄屏友好 ANSI 狀態卡、自帶深淺色獨立 HTML 儀表板（`--standalone`）、Markdown 匯出、分支接力包與自動帶入 Git 脈絡的 Prompt 增強器。
- **跨 AI Agent 通用 `SKILL.md`**：一次安裝即適用於 Antigravity、Gemini CLI、Claude Code、Codex CLI 及 OpenCode。
- **雙軌主題切換**：`--host` 嚴格繼承 Antigravity `generative_ui` 語意色票；`--standalone` 自動注入 `@media (prefers-color-scheme)` 深淺色樣式，普通瀏覽器直接打開一樣精緻。
- **三語自動跟隨**：原生支援 **English**、**繁體中文**、**简体中文**。

---

### 五大核心模式 ＋ 獨立 CLI

1. **手機緊湊排版與階段匯報（`pt 簡潔`）**：短段粗體條列、禁用超過 3 欄寬表、多步驟里程碑與單行階段摘要（適用 360px 手機與 40–60 欄終端機）。
2. **互動儀表板與 CLI 狀態卡（`pt 面板` / `pt 狀態`）**：
   - 在 Antigravity Web/PWA 以 `generative_ui` 開啟 5 分頁全螢幕互動面板或行內精簡狀態條。
   - 在終端機 CLI 自動以 `agy-pt status` 印出窄屏狀態卡，或用 `agy-pt dashboard --standalone` 輸出自帶深淺色主題的獨立 HTML。
3. **一鍵 Markdown 匯出與分支接力包（`pt 匯出` / `pt 分支`）**：支援 `--from` 指定起點與 `--goal` 自訂目標，一鍵打包上下文貼入新對話或新 CLI 工作階段。
4. **手機／CLI 懶人 Prompt 增強器（`pt 增強: <草稿>`）**：自動讀取目前 Git repo、分支與改動檔案，將簡短草稿展開為「手機精簡版」或「完整工程規格」。
5. **可選 Android 瀏覽器 Userscript（`pt 腳本`）**：供 Firefox / Edge / Quetta / Lemur Android 搭配 Violentmonkey／Tampermonkey 使用（純終端機環境自動略過）。

---

### CLI 直接使用範例（`agy-pt`）

無須安裝任何 npm 依賴套件（需要 Node.js >= 18）：

```bash
# 一行自動偵測並安裝 Skill 至本機 AI CLI（Antigravity / Gemini / Claude / Codex）
npx --yes github:nmxmak/agy-mobile-powertools install --lang zh-Hant

# 或安裝成全域指令 `agy-pt`
npm install -g github:nmxmak/agy-mobile-powertools
agy-pt status --lang zh-Hant
agy-pt dashboard --standalone --lang zh-Hant --out ./powertools_dashboard.html
agy-pt export --lang zh-Hant --out ./session_export.md
agy-pt fork --lang zh-Hant --from 2 --goal "補齊測試並開 PR"
agy-pt enhance "修復 390px 手機結帳頁爆版" --lang zh-Hant --type bug --style compact
```

---

### 快捷指令對照

| 對話觸發詞（英 / 繁 / 简） | 終端機指令 | 對應功能 |
| --- | --- | --- |
| — | `agy-pt install` / `uninstall` | 自動偵測並一鍵安裝／升級／移除本機 AI CLI Skill |
| `pt dashboard` / `pt 面板` | `agy-pt dashboard` | 生成 5 分頁互動儀表板（PWA 用 `--host`，CLI 用 `--standalone`） |
| `pt status` / `pt 狀態` | `agy-pt status` | 顯示精簡行內狀態條（PWA）或終端機窄屏狀態卡（CLI） |
| `pt compact` / `pt 簡潔` | — | 開啟手機緊湊排版與階段匯報模式 |
| `pt export` / `pt 匯出` | `agy-pt export` | 匯出本次對話與工作區摘要為 Markdown |
| `pt fork` / `pt 分支` | `agy-pt fork` | 生成一鍵貼入新對話的分支接力包 |
| `pt enhance: <draft>` / `pt 增強: <草稿>` | `agy-pt enhance <草稿>` | 帶入 Git 脈絡展開結構化 Prompt |
| `pt userscript` / `pt 腳本` | — | 取得 Android 瀏覽器 Userscript（僅網頁適用） |
| `pt help` / `pt 幫助` | `agy-pt help` | 顯示精簡指令速查表 |

---

### 平台相容性

| 平台 | Skill 模式 1–4 | 獨立 CLI（`agy-pt`） | 模式 5（Userscript） |
| --- | :---: | :---: | :---: |
| **Android Chrome WebAPK PWA** | ✅ 原生完整 | ✅ 雲端 VM 可執行 | ❌ Chrome PWA 不支援擴充套件 |
| **Firefox / Edge / Quetta / Lemur Android** | ✅ 原生完整 | ✅ 雲端 VM 可執行 | ✅ 完整支援 |
| **Antigravity CLI** | ✅ 自動 CLI 降級 | ✅ 原生支援 | ➖ 不需要 |
| **Gemini CLI / Claude Code / Codex CLI** | ✅ 通用 `SKILL.md` | ✅ 原生支援 | ➖ 不需要 |
| **終端機 / Android Termux / SSH** | — | ✅ 原生（Node >= 18） | ➖ 不需要 |
| **桌面瀏覽器** | ✅ 原生完整 | ✅ 原生支援 | ✅ 完整支援 |

---

### 快速安裝

- **本機各類 AI CLI 一行自動安裝**（Antigravity CLI / Gemini CLI / Claude Code / Codex CLI）：
  ```bash
  npx --yes github:nmxmak/agy-mobile-powertools install --lang zh-Hant
  ```
- **全域終端機指令（`agy-pt`）**：
  ```bash
  npm install -g github:nmxmak/agy-mobile-powertools
  ```
- **Antigravity 雲端 / Android PWA**：在對話貼上以下提示詞即可自動安裝／升級：
  ```text
  請按照 https://github.com/nmxmak/agy-mobile-powertools 的 docs/INSTALL_AGENT.md 安裝或升級 `mobile-powertools` skill，完成後以 list_skills、lookup_skill 與 `npm test` 驗證。
  ```
- **Android Userscript 直接匯入**：[`agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js)。
- 進階參數（`--target`、`--project`、`--dir`、`--dry-run`、`uninstall`）詳見 [`docs/INSTALL_AGENT.md`](docs/INSTALL_AGENT.md)。

---

### 授權條款 · License

Released under the [MIT License](LICENSE).
