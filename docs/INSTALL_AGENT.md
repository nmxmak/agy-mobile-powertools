# Agent & CLI Installation Guide · AI Agent 與 CLI 安裝指南

> **Repository**: `https://github.com/nmxmak/agy-mobile-powertools`  
> **Skill Name**: `mobile-powertools` (**v1.2.0**)  
> **Supported Environments**: Antigravity (Web / Android PWA / CLI), Gemini CLI, Claude Code, Codex CLI, OpenCode, and Direct Terminal / Android Termux (`agy-pt`)

[English](#english) · [繁體中文](#繁體中文)

---

## English

One single repository (`mobile-powertools/` + `agy-pt` CLI) covers **Antigravity Web/Android PWA**, **Antigravity CLI**, **other Agent CLIs** (`Gemini CLI`, `Claude Code`, `Codex CLI`), and **direct terminal usage** with zero external npm dependencies.

### 1. Antigravity (Web / Android PWA / Antigravity CLI) — One-Prompt Install

Send this prompt in any Antigravity chat (including from your phone):

```text
Install or upgrade the `mobile-powertools` skill from https://github.com/nmxmak/agy-mobile-powertools by following docs/INSTALL_AGENT.md, then verify with list_skills, lookup_skill, and `npm test`.
```

#### Exact Steps for Antigravity Agents

1. **Obtain the repository**:
   - Use `/home/antigravity/nmxmak/agy-mobile-powertools` if already cloned in workspace; otherwise:
     ```bash
     git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git /tmp/agy-mobile-powertools
     ```
2. **Verify all 5 skill files exist inside `mobile-powertools/`**:
   - `mobile-powertools/SKILL.md`
   - `mobile-powertools/scripts/agy-pt.mjs`
   - `mobile-powertools/scripts/collect_metrics.mjs`
   - `mobile-powertools/references/dashboard-template.html`
   - `mobile-powertools/assets/agy-mobile-powertools.user.js`
3. **Register or upgrade with `save_skill`** (always use `skill_dir`, never `content` alone):
   ```json
   {
     "skill_dir": "/tmp/agy-mobile-powertools/mobile-powertools",
     "overwrite": true
   }
   ```
4. **Verify**:
   - Call `list_skills` and confirm `mobile-powertools` appears.
   - Call `lookup_skill(skill_name="mobile-powertools")` and confirm `file_names` includes `scripts/agy-pt.mjs`, `scripts/collect_metrics.mjs`, `references/dashboard-template.html`, and `assets/agy-mobile-powertools.user.js`.
   - Smoke-test CLI:
     ```bash
     node /tmp/agy-mobile-powertools/mobile-powertools/scripts/agy-pt.mjs --version
     node /tmp/agy-mobile-powertools/mobile-powertools/scripts/agy-pt.mjs status --cwd .
     ```
5. **Clean up** `/tmp/agy-mobile-powertools` if cloned to `/tmp`.

---

### 2. Local AI CLIs — One-Line Auto-Install (Antigravity CLI · Gemini CLI · Claude Code · Codex CLI)

Run **one single command** in your terminal — no manual `git clone` or directory hunting required:

```bash
# Auto-detects installed local AI CLIs (~/.gemini/antigravity, ~/.gemini, ~/.claude, ~/.codex, ~/.agents)
npx --yes github:nmxmak/agy-mobile-powertools install
```

Useful installer flags:

```bash
# Preview target paths without writing anything
npx --yes github:nmxmak/agy-mobile-powertools install --dry-run

# Pick specific target(s): antigravity (agy), gemini, claude, codex, agents, project, or all
npx --yes github:nmxmak/agy-mobile-powertools install --target agy,claude

# Install into the current repository only (.agents/skills/mobile-powertools)
npx --yes github:nmxmak/agy-mobile-powertools install --project

# Install into any custom skills directory (e.g. ~/.agy/skills)
npx --yes github:nmxmak/agy-mobile-powertools install --dir ~/.agy/skills

# Remove all installed local copies cleanly
npx --yes github:nmxmak/agy-mobile-powertools uninstall
```

> Re-running `install` safely updates existing copies in place. After installing, **start a fresh CLI session** and type `pt status` or `pt dashboard`.

---

### 3. Direct Terminal / Termux CLI (`agy-pt`)

Run directly without any AI agent (requires Node.js >= 18, zero `npm install` needed):

#### Run on demand via `npx`
```bash
npx --yes github:nmxmak/agy-mobile-powertools status
npx --yes github:nmxmak/agy-mobile-powertools dashboard --standalone --out ./powertools_dashboard.html
npx --yes github:nmxmak/agy-mobile-powertools fork --goal "Add dark mode tests"
npx --yes github:nmxmak/agy-mobile-powertools enhance "fix 390px checkout overflow" --type bug --style compact
```

#### Install `agy-pt` globally into `$PATH`
```bash
npm install -g github:nmxmak/agy-mobile-powertools
agy-pt --version
agy-pt install
agy-pt status
```

#### Run without installing globally
```bash
node /path/to/agy-mobile-powertools/mobile-powertools/scripts/agy-pt.mjs status
```

---

### 4. Optional: Android Browser Userscript

> **Compatibility note**: Android Chrome's native WebAPK PWA does **not** load browser extensions, and pure terminal CLIs do not use browser DOM scripts. **Modes 1–4 + `agy-pt` CLI work 100% natively without any browser extension.**

To also add client-side compact web CSS, horizontal overflow guards, optional Chinese UI labels, a draggable floating `⚡` button, and one-tap command chips:

1. Open Antigravity in **Firefox for Android**, **Edge Android**, **Quetta**, or **Lemur**.
2. Install **Violentmonkey** or **Tampermonkey**.
3. Install [`agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js) (or copy/download it from the Dashboard's **🛠️ Tools** tab).

---

### 5. Upgrading, Testing & Uninstalling

- **Run built-in test suite**: `npm test` (uses Node's built-in `node:test`, zero devDependencies).
- **Upgrade**: Re-run `npx --yes github:nmxmak/agy-mobile-powertools install` (local CLIs) or `save_skill(skill_dir=..., overwrite=true)` (Antigravity Cloud).
- **Uninstall**: `npx --yes github:nmxmak/agy-mobile-powertools uninstall` (local CLIs), `npm uninstall -g agy-mobile-powertools` (global CLI), or `delete_skill(name="mobile-powertools")` (Antigravity Cloud).

---

## 繁體中文

同一份 repo（`mobile-powertools/` + `agy-pt` CLI）即可同時支援 **Antigravity Web／Android PWA**、**Antigravity CLI**、**其他 AI CLI（Gemini CLI／Claude Code／Codex CLI）** 以及 **終端機／Termux 直接執行**，完全零外部 npm 依賴。

### 1. Antigravity（Web / Android PWA / CLI）— 一句話自動安裝

在任何 Antigravity 對話（含手機）貼上：

```text
請按照 https://github.com/nmxmak/agy-mobile-powertools 裡的 docs/INSTALL_AGENT.md 安裝或升級 `mobile-powertools` skill，並以 list_skills、lookup_skill 與 `npm test` 驗證。
```

#### AI Agent 執行重點
1. 若工作區已有 `/home/antigravity/nmxmak/agy-mobile-powertools` 直接使用；否則 `git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git /tmp/agy-mobile-powertools`。
2. 確認 `mobile-powertools/` 齊備全部 5 個檔案：`SKILL.md`、`scripts/agy-pt.mjs`、`scripts/collect_metrics.mjs`、`references/dashboard-template.html`、`assets/agy-mobile-powertools.user.js`。
3. 以 `save_skill(skill_dir=".../mobile-powertools", overwrite=true)` 寫入（務必傳 `skill_dir`，不可只傳 `content`）。
4. 呼叫 `list_skills`、`lookup_skill("mobile-powertools")` 並執行 `node .../scripts/agy-pt.mjs status --cwd .` 驗證。
5. 若複製於 `/tmp`，清理暫存目錄。

---

### 2. 本機各類 AI CLI 一行自動安裝（Antigravity CLI · Gemini CLI · Claude Code · Codex CLI）

無需手動 `git clone` 或記住各個隱藏資料夾路徑，喺終端機貼一行即可自動偵測並裝好：

```bash
# 自動偵測本機已安裝嘅 AI CLI（~/.gemini/antigravity、~/.gemini、~/.claude、~/.codex、~/.agents）
npx --yes github:nmxmak/agy-mobile-powertools install --lang zh-Hant

# 常用進階參數：
npx --yes github:nmxmak/agy-mobile-powertools install --dry-run          # 只預覽路徑唔寫入
npx --yes github:nmxmak/agy-mobile-powertools install --target agy,claude # 指定目標
npx --yes github:nmxmak/agy-mobile-powertools install --project          # 只裝落當前專案 .agents/skills/
npx --yes github:nmxmak/agy-mobile-powertools install --dir ~/.agy/skills # 指定自訂 skills 父目錄
npx --yes github:nmxmak/agy-mobile-powertools uninstall                  # 一鍵移除所有已安裝副本
```

> 重覆執行 `install` 即自動覆寫升級；裝完請**重開一個新嘅 CLI 對話**並輸入 `pt status` 或 `pt 面板`。

---

### 3. 直接在終端機／Android Termux 執行（`agy-pt`）

需要 Node.js >= 18，無須任何外部依賴：

```bash
# 免安裝直接透過 npx 執行
npx --yes github:nmxmak/agy-mobile-powertools status --lang zh-Hant
npx --yes github:nmxmak/agy-mobile-powertools dashboard --standalone --out ./powertools_dashboard.html
npx --yes github:nmxmak/agy-mobile-powertools fork --lang zh-Hant --goal "補齊測試並發 PR"
npx --yes github:nmxmak/agy-mobile-powertools enhance "修復 390px 手機表格爆版" --lang zh-Hant --type bug

# 或安裝成全域指令 `agy-pt`
npm install -g github:nmxmak/agy-mobile-powertools
agy-pt install
agy-pt status
```

---

### 4. 可選：Android 瀏覽器 Userscript

> Android Chrome 原生 WebAPK PWA **不支援**瀏覽器擴充套件，終端機 CLI 亦無需使用。**Skill 模式 1–4 與 `agy-pt` CLI 皆 100% 原生可用，無須任何外掛。**

如使用 **Firefox for Android / Edge Android / Quetta / Lemur** 搭配 **Violentmonkey / Tampermonkey**，可直接匯入：
- [`agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js)
