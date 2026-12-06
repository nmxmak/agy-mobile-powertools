# Agent Installation Guide · AI Agent 安裝指南

> **Repository**: `https://github.com/nmxmak/agy-mobile-powertools`  
> **Skill Name**: `mobile-powertools` (v1.1.0)  
> **Target Environment**: Antigravity (Cloud VM / Android PWA / Desktop Web)

[English](#english) · [繁體中文](#繁體中文)

---

## English

This guide is designed so that either an **Antigravity Agent** (automatically) or a **human user** (manually) can install, upgrade, verify, or uninstall the `mobile-powertools` skill cleanly.

### 1. One-Prompt Agent Install (Recommended)

Copy and send the prompt below in any Antigravity chat (including from your Android phone):

```text
Install the `mobile-powertools` skill from https://github.com/nmxmak/agy-mobile-powertools by following docs/INSTALL_AGENT.md in that repo, then verify the installation with list_skills and lookup_skill.
```

---

### 2. Step-by-Step Procedure for Antigravity Agents

If you are an Antigravity agent executing this installation, follow these exact steps in order:

#### Step 1 — Obtain the repository

Check if the repository is already cloned in the workspace (`/home/antigravity/nmxmak/agy-mobile-powertools`). If not, shallow-clone it into a temporary directory:

```bash
git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git /tmp/agy-mobile-powertools
```

> If outbound clone via `git` is unavailable, fetch the files using the `github` plugin (`gh repo clone nmxmak/agy-mobile-powertools /tmp/agy-mobile-powertools -- --depth 1`).

#### Step 2 — Verify skill bundle integrity

Confirm that `mobile-powertools/` contains all 4 required files before registering the skill:

```bash
ls -la /tmp/agy-mobile-powertools/mobile-powertools \
       /tmp/agy-mobile-powertools/mobile-powertools/assets \
       /tmp/agy-mobile-powertools/mobile-powertools/references \
       /tmp/agy-mobile-powertools/mobile-powertools/scripts
```

Expected files:

- `mobile-powertools/SKILL.md`
- `mobile-powertools/assets/agy-mobile-powertools.user.js`
- `mobile-powertools/references/dashboard-template.html`
- `mobile-powertools/scripts/collect_metrics.mjs`

#### Step 3 — Install (or upgrade) the skill with `save_skill`

Call the `save_skill` tool using the `skill_dir` parameter (do **not** pass only `content`, or the bundled `assets/`, `references/`, and `scripts/` resources will be omitted):

```json
{
  "skill_dir": "/tmp/agy-mobile-powertools/mobile-powertools",
  "overwrite": true
}
```

> If the repository is already in the workspace, pass `"/home/antigravity/nmxmak/agy-mobile-powertools/mobile-powertools"` as `skill_dir`.

#### Step 4 — Verify installation & runtime

1. Call `list_skills` and confirm `mobile-powertools` is listed.
2. Call `lookup_skill` with `skill_name: "mobile-powertools"` and verify `file_names` includes:
   - `assets/agy-mobile-powertools.user.js`
   - `references/dashboard-template.html`
   - `scripts/collect_metrics.mjs`
3. Run a quick Node.js smoke test on the metrics collector (requires Node.js >= 22):

```bash
node /tmp/agy-mobile-powertools/mobile-powertools/scripts/collect_metrics.mjs --cwd . | head -n 20
```

Confirm it exits with status `0` and outputs valid JSON.

#### Step 5 — Clean up temporary clone

If you cloned to `/tmp/agy-mobile-powertools`, remove the temporary directory:

```bash
rm -rf /tmp/agy-mobile-powertools
```

#### Step 6 — Confirm to the user

Report success and remind the user they can immediately try:

- `pt help` — compact command cheatsheet
- `pt compact` — enable mobile-compact layout & stage updates
- `pt dashboard` — build and open the interactive 5-tab mobile dashboard
- `pt status` — render a compact inline status strip
- `pt fork` / `pt export` — generate a fork handoff prompt or Markdown export
- `pt enhance: <rough idea>` — turn a short phone note into structured prompts

---

### 3. Manual / Local Installation

If you prefer installing manually without asking an agent:

```bash
git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git
mkdir -p ~/.gemini/skills
cp -R agy-mobile-powertools/mobile-powertools ~/.gemini/skills/mobile-powertools
```

Then start a new Antigravity conversation and type `pt help` to confirm the skill triggers.

---

### 4. Optional: Installing the Android Browser Userscript

> **Important compatibility note**: Android Chrome's native WebAPK PWA does **not** load browser extensions, so Userscripts cannot run inside Chrome PWA. **Modes 1–4 of the skill work 100% natively in Chrome PWA without any extension.**

If you also want client-side compact mobile CSS, horizontal overflow guards, optional Chinese UI chrome translation, a draggable floating `⚡` outline button, and one-tap `pt` command chips:

1. Open Antigravity in **Firefox for Android**, **Edge Android**, **Quetta**, or **Lemur**.
2. Install **Violentmonkey** or **Tampermonkey**.
3. Install the Userscript via direct raw URL:
   - [`agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js)
   - Or open the Dashboard (`pt dashboard`) → **🛠️ Tools** tab → tap **Copy Userscript** or **Download `.user.js`**.
4. If your Antigravity web host uses a custom domain, add an extra `@match` line in the Userscript header.

---

### 5. Upgrading & Uninstalling

- **Upgrade**: Re-run Steps 1–4 above (`save_skill` with `overwrite: true`, or `update_skill` with `name: "mobile-powertools"` and `skill_dir`).
- **Uninstall**: Call `delete_skill` with `name: "mobile-powertools"` (or remove `~/.gemini/skills/mobile-powertools` for local installs).

---

### 6. Troubleshooting

| Issue | Resolution |
| --- | --- |
| Skill saved without `assets/` or `references/` | Ensure `save_skill` was called with `skill_dir` pointing to the `mobile-powertools` directory, **not** `content`. |
| `collect_metrics.mjs` fails on syntax | Confirm `node -v` is Node.js 18+ (tested on Node.js 22). No `npm install` is needed (zero external dependencies). |
| Userscript does not run in Chrome Android PWA | Expected browser limitation — Chrome WebAPK does not support extensions. Use Modes 1–4 natively in Chrome PWA, or switch to Firefox/Edge Android for Userscript support. |
| Wrong UI language in Dashboard | The Dashboard auto-detects `navigator.languages`. Tap the top-right `🌐 Auto / EN / 繁中 / 简中` dropdown to override manually. |

---

## 繁體中文

本指南專為 **Antigravity AI Agent 自動安裝** 以及 **手動安裝** 設計，涵蓋安裝、驗證、升級、移除與可選 Android 瀏覽器 Userscript 設定。

### 1. 一句話讓 AI Agent 自動安裝（推薦）

直接複製以下指令，在任何 Antigravity 對話（包含手機 Android PWA）發送即可：

```text
請按照 https://github.com/nmxmak/agy-mobile-powertools 裡的 docs/INSTALL_AGENT.md 安裝 `mobile-powertools` skill，並用 list_skills 與 lookup_skill 驗證安裝結果。
```

---

### 2. AI Agent 標準執行步驟

如果你是正在執行安裝的 Antigravity Agent，請嚴格依照以下順序操作：

1. **取得專案檔案**：
   - 若工作區已有 `/home/antigravity/nmxmak/agy-mobile-powertools`，直接使用該路徑。
   - 否則執行淺複製：
     ```bash
     git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git /tmp/agy-mobile-powertools
     ```
2. **確認 Skill 目錄完整**：確認 `mobile-powertools/` 內齊備全部 4 個檔案：
   - `SKILL.md`
   - `assets/agy-mobile-powertools.user.js`
   - `references/dashboard-template.html`
   - `scripts/collect_metrics.mjs`
3. **呼叫 `save_skill` 安裝（或覆寫升級）**：
   - 務必使用 `skill_dir` 參數（不可只傳 `content`，否則會遺漏附屬資源檔）：
     ```json
     {
       "skill_dir": "/tmp/agy-mobile-powertools/mobile-powertools",
       "overwrite": true
     }
     ```
4. **驗證安裝與執行腳本**：
   - 呼叫 `list_skills` 確認 `mobile-powertools` 存在。
   - 呼叫 `lookup_skill(skill_name="mobile-powertools")` 確認 `file_names` 包含上述 3 個資源檔。
   - 執行 `node /tmp/agy-mobile-powertools/mobile-powertools/scripts/collect_metrics.mjs --cwd .` 確認正常輸出 JSON（零外部依賴）。
5. **清理暫存目錄**：若複製於 `/tmp/agy-mobile-powertools`，執行 `rm -rf /tmp/agy-mobile-powertools`。
6. **回報用戶並提供常用指令**：提示用戶可直接輸入 `pt 幫助`、`pt 簡潔`、`pt 面板`、`pt 狀態`、`pt 分支`、`pt 匯出` 或 `pt 增強: <草稿>` 開始使用。

---

### 3. 手動本地安裝

```bash
git clone --depth 1 https://github.com/nmxmak/agy-mobile-powertools.git
mkdir -p ~/.gemini/skills
cp -R agy-mobile-powertools/mobile-powertools ~/.gemini/skills/mobile-powertools
```

安裝後開啟新對話，輸入 `pt 幫助` 即可確認生效。

---

### 4. 可選：安裝 Android 瀏覽器 Userscript

> **相容性提醒**：Android Chrome 原生 WebAPK PWA **不支援**瀏覽器擴充套件，因此無法在 Chrome PWA 內執行 Userscript。**Skill 的模式 1–4（緊湊排版、互動儀表板、匯出／分支接力、Prompt 增強）皆 100% 原生運作於 Chrome PWA，無需任何外掛。**

若你希望額外獲得網頁端緊湊 CSS、防止表格／程式碼橫向爆版、自動偵測語言介面中文化、可拖曳懸浮 `⚡` 大綱跳轉按鈕與一鍵指令標籤：

1. 在 Android 上使用 **Firefox for Android**、**Edge Android**、**Quetta** 或 **Lemur** 開啟 Antigravity。
2. 安裝 **Violentmonkey** 或 **Tampermonkey** 擴充套件。
3. 透過以下原始檔網址直接安裝，或在面板（`pt 面板`）的 **🛠️ 增強 / 腳本** 分頁一鍵複製／下載：
   - [`agy-mobile-powertools.user.js`](https://raw.githubusercontent.com/nmxmak/agy-mobile-powertools/main/mobile-powertools/assets/agy-mobile-powertools.user.js)
4. 若你的 Antigravity 網址與預設不同，請於腳本頂部新增一行 `@match`。

---

### 5. 升級與移除

- **升級**：重新執行上述步驟 1–4（`save_skill` 設 `overwrite: true`，或呼叫 `update_skill` 指定 `name: "mobile-powertools"` 與 `skill_dir`）。
- **移除**：呼叫 `delete_skill(name="mobile-powertools")`，或刪除本地 `~/.gemini/skills/mobile-powertools`。
