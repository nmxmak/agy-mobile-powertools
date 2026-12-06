<div align="center">

# ⚡ Agy Mobile Powertools

**Mobile-first Antigravity Powertools for Android PWA & narrow screens (`360px–412px`)**  
**專為 Android PWA 與窄屏手機（`360px–412px`）打造的 Antigravity 行動增強套件**

[![Version](https://img.shields.io/badge/version-v1.1.0-6366f1?style=flat-square)](mobile-powertools/SKILL.md)
[![Viewport](https://img.shields.io/badge/mobile-360px--412px-0ea5e9?style=flat-square)](#screenshots--ui-預覽)
[![Languages](https://img.shields.io/badge/i18n-EN%20%7C%20%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87%20%7C%20%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-10b981?style=flat-square)](#language-policy)
[![License: MIT](https://img.shields.io/badge/license-MIT-f59e0b?style=flat-square)](LICENSE)

[English](#english) · [繁體中文](#繁體中文) · [Agent Install Guide / AI 安裝指南](docs/INSTALL_AGENT.md) · [Skill Definition](mobile-powertools/SKILL.md)

</div>

---

## Screenshots · UI 預覽

Rendered at **390px mobile viewport** (`2x` Retina DPR) across **Dark & Light themes** with zero horizontal overflow:  
以下為 **390px 手機窄屏**（深色／淺色主題、零橫向溢出）實際渲染截圖：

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

### Why Agy Mobile Powertools?

Using Antigravity on a `360px–412px` Android phone screen (especially inside Chrome's native WebAPK PWA, where browser extensions cannot run) comes with real friction: wide Markdown tables overflow horizontally, long sessions become hard to track, typing detailed engineering prompts on a phone keyboard is tedious, and branching cleanly into a fresh chat requires manual copy-paste.

**Agy Mobile Powertools** solves these natively as an **Antigravity Skill** (with an optional Userscript for extension-capable mobile browsers):

- **Works 100% natively in Android Chrome PWA** — Modes 1–4 require zero browser extensions.
- **Phone-first `360px–412px` ergonomics** — 44px touch targets, horizontally scrollable tab bars, no wide tables, and zero horizontal overflow.
- **Automatic Dark & Light theme parity** — built strictly with Antigravity semantic CSS variables.
- **Zero-dependency telemetry** — [`collect_metrics.mjs`](mobile-powertools/scripts/collect_metrics.mjs) uses built-in Node.js modules only (`git status`, `git diff --numstat`, artifact discovery, and optional `transcript.jsonl` parsing).
- **Auto-following trilingual UI** — automatically adapts to **English**, **繁體中文**, and **简体中文**.

---

### Core Features (5 Modes)

#### 1. Mobile Compact Layout & Codex-Style Stage Updates (`pt compact`)
- Keeps responses scannable on narrow screens: 1–3 sentence paragraphs, bold bullet lead-ins, and **never** more than 3 table columns.
- Moves long diffs, code blocks, and full reports into Artifacts instead of flooding mobile scrollback.
- Reports multi-step work with crisp milestones (`① Inspect → ② Edit → ③ Verify`) and a single-line execution footer:
  ```text
  ⚡ Stage done · 6 tool calls · 3 files · Check: passed · Next: Open PR
  ```

#### 2. Interactive Mobile Session Dashboard (`pt dashboard` / `pt status`)
- Runs [`scripts/collect_metrics.mjs`](mobile-powertools/scripts/collect_metrics.mjs) to aggregate real session turns, stage progress, tool call counts, git file diffs, and generated artifacts.
- Renders [`references/dashboard-template.html`](mobile-powertools/references/dashboard-template.html) as a standalone full-screen `generative_ui` HTML artifact with 5 mobile-friendly tabs:
  - **📊 Overview** — 2×2 KPI cards, Stage Progress bar & checklist, Tool Call Breakdown chart, and One-Tap Quick Triggers.
  - **🕒 Timeline** — live keyword search, category chips (`All`, `Research`, `Build`, `Decision`), and turn details with tool tags.
  - **📁 Files** — active Git branch badge, modified files with `+added` / `-deleted` line counts, and session Artifacts list.
  - **🌿 Fork / Export** — interactive Fork Handoff Builder & full session Markdown export with one-tap Copy and Download `.md`.
  - **🛠️ Tools** — offline Mobile Prompt Enhancer & bundled Android Browser Userscript viewer/downloader.
- Need something even lighter? Trigger `pt status` for a flush inline telemetry strip (`<= 280px` tall) embedded directly in chat.

#### 3. One-Tap Markdown Export & Fork Handoff (`pt export` / `pt fork`)
- **`pt export`**: Generates a clean, structured Markdown artifact (`session_export.md`) containing metadata, executive summary, turn-by-turn digest, modified files, and open next steps.
- **`pt fork`**: Builds a self-contained **Fork Handoff Pack** (choose starting turn, confirmed decisions, related files, constraints, next steps, and optional new goal) ready to paste into a brand-new conversation with zero context drift.

#### 4. Lazy Mobile Prompt Enhancer (`pt enhance: <draft>`)
- Type a quick rough note on your phone (e.g., `pt enhance: fix checkout button overflow on 390px phones`).
- Inspects workspace files if connected and returns **two ready-to-run options** before executing:
  1. **Compact Ready-to-Run** (3–5 lines: goal, scope, acceptance check).
  2. **Full Engineering Spec** (goal, context, constraints, edge cases, verification plan).
- Also available interactively inside the Dashboard's **🛠️ Tools** tab.

#### 5. Optional Android Browser Userscript (`pt userscript`)
- Bundled at [`assets/agy-mobile-powertools.user.js`](mobile-powertools/assets/agy-mobile-powertools.user.js) for **Firefox for Android**, **Edge Android**, **Quetta**, or **Lemur** with Violentmonkey / Tampermonkey.
- Adds compact mobile CSS, horizontal `<pre>`/`<table>` scroll guards, optional user-message border tint, optional Chinese UI chrome translation, a draggable floating `⚡` FAB with a bottom-sheet page outline jumper, and one-tap `pt` command chips.
- **Privacy-first**: 100% client-side, zero network requests, zero credential access.

---

### Language Policy

- **Chat & Markdown outputs**: Automatically mirror whatever language or dialect you write in (English, Traditional Chinese / Cantonese, Simplified Chinese, Japanese, etc.).
- **Interactive Dashboard & Userscript**: Automatically detect your phone/browser locale via `navigator.languages`:
  - `zh-HK` / `zh-TW` / `zh-MO` / `zh-Hant` → **繁體中文**
  - `zh-CN` / `zh-SG` / `zh-Hans` → **简体中文**
  - All other locales → **English**
- Includes a one-tap **`🌐 Auto / EN / 繁中 / 简中`** switcher in the header (persisted in `localStorage` and overridable via `?lang=en|zh-Hant|zh-Hans`).

---

### Quick Trigger Commands

| Command (EN) | Command (繁 / 简) | Action |
| --- | --- | --- |
| `pt dashboard` | `pt 面板` / `睇面板` | Build & open the standalone 5-tab Mobile Dashboard |
| `pt status` | `pt 狀態` / `pt 状态` | Render a compact inline telemetry strip (`<= 280px`) |
| `pt compact` | `pt 簡潔` / `pt 简洁` | Enable Mobile Compact layout & Codex-style stage updates |
| `pt export` | `pt 匯出` / `pt 导出` | Export current session summary & log as Markdown |
| `pt fork` | `pt 分支` | Build a copy-ready Fork Handoff Pack for a new chat |
| `pt enhance: <draft>` | `pt 增強: <草稿>` / `pt 增强: <草稿>` | Expand a rough phone draft into structured prompts |
| `pt userscript` | `pt 腳本` / `pt 脚本` | Show bundled Android browser Userscript & setup notes |
| `pt help` | `pt 幫助` / `pt 帮助` | Show the compact mobile command cheatsheet |

---

### Platform Compatibility

| Platform | Skill Modes 1–4 (Native) | Mode 5 (Userscript) | Notes |
| --- | :---: | :---: | --- |
| **Android Chrome WebAPK PWA** | ✅ Full | ❌ Not supported | Chrome WebAPK does not load browser extensions; Modes 1–4 run natively. |
| **Firefox / Edge Android** (+ Violentmonkey / Tampermonkey) | ✅ Full | ✅ Full | Full native Skill + client-side compact CSS, FAB & outline jumper. |
| **Quetta / Lemur Android** | ✅ Full | ✅ Full | Supports Userscript managers alongside full native Skill features. |
| **Desktop Web** | ✅ Full | ✅ Full | Responsive dashboard scales smoothly up to `max-w-3xl`. |

---

### Quick Install

#### Option 1 — Ask your Antigravity Agent to install (Fastest)

Send this prompt in any Antigravity chat:

```text
Install the `mobile-powertools` skill from https://github.com/nmxmak/agy-mobile-powertools following docs/INSTALL_AGENT.md, then verify with list_skills and lookup_skill.
```

See the full step-by-step agent specification in [`docs/INSTALL_AGENT.md`](docs/INSTALL_AGENT.md).

#### Option 2 — Local copy

```bash
git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git
mkdir -p ~/.gemini/skills
cp -R agy-mobile-powertools/mobile-powertools ~/.gemini/skills/mobile-powertools
```

#### Option 3 — Optional Userscript direct install

Install in Violentmonkey / Tampermonkey on Firefox or Edge Android:  
[`mobile-powertools/assets/agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js)

---

### Repository Structure

```text
agy-mobile-powertools/
├── README.md                                  # Bilingual overview & visual showcase
├── LICENSE                                    # MIT License
├── docs/
│   ├── INSTALL_AGENT.md                       # Step-by-step AI Agent & manual install guide
│   └── images/
│       ├── dashboard-overview-dark.png        # 390px Overview tab (Dark)
│       ├── dashboard-timeline-light.png       # 390px Timeline tab (Light)
│       ├── dashboard-fork-export-dark.png     # 390px Fork / Export tab (Dark)
│       └── dashboard-tools-light.png          # 390px Tools tab (Light)
└── mobile-powertools/                         # Ready-to-install Antigravity Skill directory
    ├── SKILL.md                               # Skill manifest, language policy & 5 operating modes
    ├── assets/
    │   └── agy-mobile-powertools.user.js      # Optional Android browser Userscript (v1.1.0)
    ├── references/
    │   └── dashboard-template.html            # Standalone 5-tab interactive mobile dashboard template
    └── scripts/
        └── collect_metrics.mjs                # Zero-dependency Node.js session & git telemetry collector
```

---

### Privacy & Security

- **100% transparent & local**: No hidden endpoints, telemetry servers, credential readers, proxy hooks, or multi-account automation.
- **Strict CSP compliance**: The dashboard uses only Antigravity's allowlisted Tailwind CSS bundle (`gstatic.com`) and semantic host CSS tokens.
- **No fabricated telemetry**: `collect_metrics.mjs` reads actual workspace `git` state, actual artifacts on disk, and real session data.

---

## 繁體中文

### 為什麼需要 Agy Mobile Powertools？

在 `360px–412px` 的 Android 手機螢幕上使用 Antigravity（尤其是 **Android Chrome 原生 WebAPK PWA**，瀏覽器本身無法載入擴充套件），常會遇到幾個痛點：寬表格橫向爆版、長對話難以回顧進度、手機鍵盤不好輸入完整工程規格，以及想開新對話接續工作時必須手動整理上下文。

**Agy Mobile Powertools** 以 **Antigravity 原生 Skill** 為核心（並附帶可選的 Android 瀏覽器 Userscript），從根本解決手機端開發體驗：

- **Android Chrome PWA 100% 原生可用**：模式 1–4 完全不需要安裝任何瀏覽器擴充套件。
- **專為 `360px–412px` 手機窄屏設計**：44px 觸控按鈕、可橫向滑動分頁列、禁用超寬表格、全程零橫向溢出。
- **原生深色／淺色主題適配**：嚴格採用 Antigravity 語意 CSS 變數，深淺切換高對比且自然融入介面。
- **零外部依賴遙測腳本**：[`collect_metrics.mjs`](mobile-powertools/scripts/collect_metrics.mjs) 僅使用 Node.js 內建模組，即時彙整真實 `git status`、`git diff --numstat`、Artifacts 與本機對話紀錄。
- **三語自動跟隨**：原生支援 **English**、**繁體中文**、**简体中文**。

---

### 五大核心模式

#### 1. 手機緊湊排版與 Codex 風格階段匯報（`pt 簡潔` / `pt compact`）
- 段落精簡（每段 1–3 句）、粗體條列掃讀，並嚴格限制 Markdown 表格不超過 3 欄（較寬對比自動改為精簡卡片條列）。
- 較長的程式碼、diff 或完整報告自動輸出為 Artifact，避免洗版手機捲動區。
- 多步驟任務提供清晰階段里程碑（如 `① 檢查 → ② 修改 → ③ 驗證`），並於結尾附上單行精簡摘要：
  ```text
  ⚡ 階段完成 · 工具 6 次 · 改動 3 檔 · 驗證：通過 · 下一步：建立 PR
  ```

#### 2. 互動式手機會話儀表板（`pt 面板` / `pt 狀態`）
- 透過 [`scripts/collect_metrics.mjs`](mobile-powertools/scripts/collect_metrics.mjs) 收集真實輪次、階段進度、工具呼叫分布、Git 改動行數與產出 Artifacts。
- 使用 [`references/dashboard-template.html`](mobile-powertools/references/dashboard-template.html) 生成獨立全螢幕互動 HTML Artifact，包含 5 個手機優化分頁：
  - **📊 總覽（Overview）**：2×2 KPI 指標卡、階段任務進度條、工具呼叫分布長條圖、一鍵複製快捷指令。
  - **🕒 時間線（Timeline）**：即時關鍵字搜尋、分類篩選標籤（全部／調研／建置／決策）、可收合輪次卡片。
  - **📁 檔案（Files）**：目前 Git 分支標籤、工作區改動清單（含 `+新增`／`-刪除` 行數）與本對話 Artifacts 清單。
  - **🌿 匯出 / 分支（Fork / Export）**：互動式分支接力包生成器與完整對話 Markdown 匯出，支援一鍵複製及下載 `.md`。
  - **🛠️ 增強 / 腳本（Tools）**：免連網手機懶人 Prompt 增強器，以及內嵌版 Android Userscript 檢視與下載。
- 如只需輕量行內狀態，可輸入 `pt 狀態` 直接在對話內嵌入 `<= 280px` 的精簡狀態條。

#### 3. 一鍵 Markdown 匯出與分支接力包（`pt 匯出` / `pt 分支`）
- **`pt 匯出`**：生成結構清晰的 `session_export.md`（包含環境資訊、核心結論、逐輪摘要、改動檔案與待辦項目）。
- **`pt 分支`**：一鍵打包自足的 **Fork Handoff Prompt**（可自選起始輪次、已確認決策、相關檔案、約束條件、下一步與新目標），貼進全新對話即可無縫接力，避免長對話脈絡漂移。

#### 4. 手機懶人 Prompt 增強器（`pt 增強: <草稿>`）
- 在手機隨手打幾個關鍵字（例如：`pt 增強: 睇下結帳按鈕點解喺 390px 會爆版順便加 loading`）。
- 會先檢查目前連接的工作區檔案脈絡，並回覆**兩個結構清晰的版本**供確認後再執行：
  1. **手機精簡即用版**（3–5 行：目標、範圍與驗收重點）。
  2. **完整工程規格版**（目標、背景、約束條件、邊界情況與驗證計劃）。
- 亦可在儀表板的 **🛠️ 增強 / 腳本** 分頁離線即時組裝。

#### 5. 可選 Android 瀏覽器 Userscript（`pt 腳本`）
- 內附 [`assets/agy-mobile-powertools.user.js`](mobile-powertools/assets/agy-mobile-powertools.user.js)，適用於搭配 Violentmonkey／Tampermonkey 的 **Firefox for Android**、**Edge Android**、**Quetta** 或 **Lemur**。
- 提供網頁緊湊排版 CSS、程式碼／表格橫向滾動保護、用戶訊息左側強調線、可選常見按鈕繁／簡中文化、可拖曳懸浮 `⚡` 按鈕、頁面大綱跳轉選單及一鍵填入 `pt` 指令標籤。
- **隱私優先**：100% 純前端執行、零外部網路請求、不接觸任何憑證或帳號資訊。

---

### 語言自動跟隨策略

- **對話回覆與 Markdown 產出**：自動跟隨用戶當下輸入的語言／用語習慣（英文、繁體中文／粵語、簡體中文、日文等）。
- **互動式儀表板與 Userscript**：透過 `navigator.languages` 自動偵測手機系統預設語言（`zh-HK`／`zh-TW`／`zh-Hant` → 繁體中文；`zh-CN`／`zh-SG`／`zh-Hans` → 简体中文；其餘 → English），並在頂部提供 **`🌐 Auto / EN / 繁中 / 简中`** 一鍵切換選單。

---

### 手機快捷觸發指令

| 英文觸發詞 | 繁體／簡體觸發詞 | 對應功能 |
| --- | --- | --- |
| `pt dashboard` | `pt 面板` / `睇面板` | 生成並開啟 5 分頁獨立互動儀表板 |
| `pt status` | `pt 狀態` / `pt 状态` | 在對話行內嵌入精簡狀態條（`<= 280px`） |
| `pt compact` | `pt 簡潔` / `pt 简洁` | 開啟手機緊湊排版與階段匯報模式 |
| `pt export` | `pt 匯出` / `pt 导出` | 匯出本次對話摘要與紀錄為 Markdown |
| `pt fork` | `pt 分支` | 生成可一鍵貼入新對話的分支接力包 |
| `pt enhance: <draft>` | `pt 增強: <草稿>` / `pt 增强: <草稿>` | 將手機簡短草稿展開為結構化 Prompt |
| `pt userscript` | `pt 腳本` / `pt 脚本` | 取得 Android 瀏覽器 Userscript 與安裝說明 |
| `pt help` | `pt 幫助` / `pt 帮助` | 顯示精簡版指令速查表 |

---

### 平台相容性

| 使用平台 | Skill 模式 1–4（原生） | 模式 5（Userscript） | 備註 |
| --- | :---: | :---: | --- |
| **Android Chrome WebAPK PWA** | ✅ 完整支援 | ❌ 不支援 | Chrome WebAPK 不載入擴充套件；模式 1–4 原生運作無須外掛。 |
| **Firefox / Edge Android**（裝 Violentmonkey / Tampermonkey） | ✅ 完整支援 | ✅ 完整支援 | 同時享有完整 Skill 功能與瀏覽器端緊湊 CSS／大綱懸浮窗。 |
| **Quetta / Lemur Android** | ✅ 完整支援 | ✅ 完整支援 | 支援擴充套件管理腳本與完整原生 Skill。 |
| **桌面瀏覽器** | ✅ 完整支援 | ✅ 完整支援 | 響應式面板自動適應至 `max-w-3xl`。 |

---

### 快速安裝

#### 方式一：交給 Antigravity AI Agent 自動安裝（最快）

在任何對話貼上以下訊息：

```text
請按照 https://github.com/nmxmak/agy-mobile-powertools 的 docs/INSTALL_AGENT.md 安裝 `mobile-powertools` skill，完成後用 list_skills 與 lookup_skill 驗證。
```

完整步驟與除錯指南請參閱 [`docs/INSTALL_AGENT.md`](docs/INSTALL_AGENT.md)。

#### 方式二：手動本地安裝

```bash
git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git
mkdir -p ~/.gemini/skills
cp -R agy-mobile-powertools/mobile-powertools ~/.gemini/skills/mobile-powertools
```

#### 方式三：可選 Android Userscript 直接安裝

於 Firefox／Edge Android 的 Violentmonkey 或 Tampermonkey 匯入：  
[`mobile-powertools/assets/agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js)

---

### 授權條款 · License

Released under the [MIT License](LICENSE).
