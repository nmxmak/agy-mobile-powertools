#!/usr/bin/env node
/**
 * Agy Mobile Powertools — Universal CLI (v1.2.0)
 * Zero external dependencies (Node.js >= 18).
 *
 * Works natively in:
 * - Antigravity CLI, Gemini CLI, Claude Code, Codex CLI, OpenCode
 * - Direct terminals (macOS / Linux / WSL / Android Termux / SSH)
 * - Antigravity Web & Android PWA (via `--host` dashboard mode)
 */

import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectMetrics, parseArgs } from './collect_metrics.mjs';

const VERSION = '1.2.0';
const SKILL_NAME = 'mobile-powertools';
const SKILL_FILES = [
  'SKILL.md',
  'scripts/agy-pt.mjs',
  'scripts/collect_metrics.mjs',
  'references/dashboard-template.html',
  'assets/agy-mobile-powertools.user.js',
];
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = resolve(SCRIPT_DIR, '..');
const TEMPLATE_PATH = join(SKILL_ROOT, 'references', 'dashboard-template.html');
const USERSCRIPT_PATH = join(SKILL_ROOT, 'assets', 'agy-mobile-powertools.user.js');

const STANDALONE_THEME_BLOCK = `
  <style id="agy-pt-standalone-theme">
    :root {
      color-scheme: light dark;
      --background: #f8fafc;
      --content: #ffffff;
      --card: #ffffff;
      --sidebar: #f1f5f9;
      --border: #e2e8f0;
      --card-border: #e2e8f0;
      --foreground: #0f172a;
      --muted-foreground: #64748b;
      --placeholder: #94a3b8;
      --code-foreground: #1e293b;
      --primary: #4f46e5;
      --primary-foreground: #ffffff;
      --secondary: #f1f5f9;
      --secondary-foreground: #334155;
      --accent: #eef2ff;
      --link: #4f46e5;
      --success: #16a34a;
      --warning: #d97706;
      --error: #dc2626;
      --chart-1: #4f46e5;
      --chart-2: #0891b2;
      --chart-3: #16a34a;
      --chart-4: #d97706;
      --chart-5: #db2777;
      --chart-6: #9333ea;
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
        --background: #0b0f17;
        --content: #0f141f;
        --card: #131926;
        --sidebar: #0e131d;
        --border: #253045;
        --card-border: #1e293b;
        --foreground: #f1f5f9;
        --muted-foreground: #94a3b8;
        --placeholder: #64748b;
        --code-foreground: #e2e8f0;
        --primary: #6366f1;
        --primary-foreground: #ffffff;
        --secondary: #1e293b;
        --secondary-foreground: #e2e8f0;
        --accent: #312e81;
        --link: #818cf8;
        --success: #22c55e;
        --warning: #f59e0b;
        --error: #ef4444;
        --chart-1: #6366f1;
        --chart-2: #06b6d4;
        --chart-3: #22c55e;
        --chart-4: #f59e0b;
        --chart-5: #ec4899;
        --chart-6: #a855f7;
      }
    }
    :root[data-theme="dark"] {
      color-scheme: dark;
      --background: #0b0f17;
      --content: #0f141f;
      --card: #131926;
      --sidebar: #0e131d;
      --border: #253045;
      --card-border: #1e293b;
      --foreground: #f1f5f9;
      --muted-foreground: #94a3b8;
      --placeholder: #64748b;
      --code-foreground: #e2e8f0;
      --primary: #6366f1;
      --primary-foreground: #ffffff;
      --secondary: #1e293b;
      --secondary-foreground: #e2e8f0;
      --accent: #312e81;
      --link: #818cf8;
      --success: #22c55e;
      --warning: #f59e0b;
      --error: #ef4444;
      --chart-1: #6366f1;
      --chart-2: #06b6d4;
      --chart-3: #22c55e;
      --chart-4: #f59e0b;
      --chart-5: #ec4899;
      --chart-6: #a855f7;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Liberation Sans", "Noto Sans", sans-serif;
      font-size: 14px;
    }
    pre, code, .font-mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
    }
  </style>
`;

const I18N = {
  en: {
    title: 'Mobile Powertools',
    noGit: 'No git repo',
    cleanTree: 'Working tree clean',
    turns: 'Turns',
    tools: 'Tools',
    files: 'Files',
    artifacts: 'Artifacts',
    stages: 'Stages',
    changes: 'Changed Files',
    commits: 'Recent Commits',
    artifactsHeading: 'Artifacts',
    savedTo: (p) => `Saved: ${p}`,
    dashboardHint: (mode, p) => `⚡ Dashboard (${mode}) written to: ${p}`,
    install: {
      heading: (dry) => (dry ? '⚡ Install Preview (dry-run)' : '⚡ Mobile Powertools Skill Install'),
      uninstallHeading: (dry) => (dry ? '⚡ Uninstall Preview (dry-run)' : '⚡ Mobile Powertools Skill Uninstall'),
      installed: 'installed',
      updated: 'updated',
      removed: 'removed',
      wouldInstall: 'would install',
      wouldUpdate: 'would update',
      wouldRemove: 'would remove',
      skippedSame: 'skipped (source dir)',
      notFound: 'not installed',
      noneFound: 'No installed copies of mobile-powertools were found.',
      fallbackNote: 'No existing agent CLI directory detected; using standard ~/.gemini and ~/.agents paths.',
      restartHint: 'Start a fresh CLI session and type `pt status` or `pt dashboard` to use it.',
      invalidTarget: (v, valid) => `Unknown install target: "${v}". Valid targets: ${valid.join(', ')}, all`,
    },
    help: [
      `⚡ Agy Mobile Powertools CLI · v${VERSION}`,
      '',
      'Usage: agy-pt <command> [options]',
      '',
      'Commands:',
      '  install      Install/update skill into local AI CLIs (auto-detects)',
      '  uninstall    Remove installed skill copies from local AI CLIs',
      '  status       Compact mobile-friendly terminal status card',
      '  dashboard    Build interactive HTML dashboard (--standalone | --host)',
      '  export       Generate clean session Markdown export',
      '  fork         Generate ready-to-paste Fork Handoff prompt',
      '  enhance      Expand a rough draft into structured prompt',
      '  metrics      Print raw session & git telemetry JSON',
      '  help         Show this cheatsheet',
      '',
      'Common options:',
      '  --cwd <dir>           Target workspace (default: current dir)',
      '  --artifact-dir <dir>  Optional Antigravity artifact directory',
      '  --session-json <file> Optional session summary JSON',
      '  --out <file>          Write output to file instead of stdout',
      '  --lang <code|auto>    auto | en | zh-Hant | zh-Hans',
      '  --json                Output JSON (status / install / uninstall)',
      '  --no-color            Disable ANSI colors',
      '',
      'Command-specific options:',
      '  install:   --target <antigravity|agy|gemini|claude|codex|agents|project|all>',
      '             --project  --dir <skills-parent-dir>  --dry-run',
      '  uninstall: --target <...>  --project  --dir <...>  --dry-run',
      '  dashboard: --standalone (default, self-themed) | --host (Antigravity iframe)',
      '  fork:      --from <all|turn#>  --goal "<new goal>"',
      '  enhance:   --type <feature|bug|research|refactor>  --style <compact|full>',
    ].join('\n'),
    forkDoc: {
      h1: '# Conversation Fork Handoff',
      goalH: '## Goal',
      defaultGoal: (t) => `Continue work on "${t}".`,
      ctxH: (s) => `## Context Summary (${s})`,
      allScope: 'All turns',
      fromScope: (i) => `From Turn #${i}`,
      decH: '## Confirmed Decisions',
      filesH: '## Related Files & Workspace Changes',
      consH: '## Constraints & Preferences',
      nextH: '## Suggested Next Steps',
      closing: 'Please confirm you have the context above, then proceed in mobile-compact format.',
    },
    mdDoc: {
      exportedAt: 'Exported at',
      env: 'Environment',
      workspace: 'Workspace',
      branch: 'Git Branch',
      stats: (t, c, f, a) => `Turns: ${t} | Tool calls: ${c} | Files: ${f} | Artifacts: ${a}`,
      timelineH: '## Conversation Timeline',
      user: 'User',
      summary: 'Summary',
      tools: 'Tools',
      decH: '## Key Decisions',
      filesH: '## Modified Files & Modules',
      commitsH: '## Recent Commits',
      nextH: '## Next Steps',
    },
    enhanceTypes: {
      feature: 'Feature Implementation',
      bug: 'Bug Investigation & Fix',
      research: 'Technical Research & Audit',
      refactor: 'Refactor & Optimization',
    },
    enhanceDefault: 'Audit narrow mobile layout overflow and optimize responsiveness',
    enhanceCompact: (tName, draft, ctxLines) => [
      `[Task | ${tName}]`,
      draft,
      ...(ctxLines.length ? ['', 'Context:', ...ctxLines] : []),
      '',
      'Requirements:',
      '- Inspect relevant files first and keep edits minimal.',
      '- Reply in mobile-compact format with brief stage updates (<= 3 table cols).',
      '- Report verification results and suggested next step.',
    ].join('\n'),
    enhanceFull: (tName, draft, ctxLines) => [
      `# Task Specification (${tName})`,
      '',
      '## Goal',
      draft,
      ...(ctxLines.length ? ['', '## Workspace Context', ...ctxLines] : []),
      '',
      '## Constraints',
      '1. Analyze existing architecture and dependencies before editing.',
      '2. Ensure narrow mobile viewport (360px-412px) and light/dark parity where applicable.',
      '3. Handle key edge cases cleanly without breaking existing behavior.',
      '',
      '## Verification & Reporting',
      '- Run relevant tests/checks and report verified output.',
      '- Summarize changes in compact mobile stage updates.',
    ].join('\n'),
  },
  'zh-Hant': {
    title: 'Mobile Powertools',
    noGit: '無 Git 儲存庫',
    cleanTree: '工作區乾淨（無未提交改動）',
    turns: '輪次',
    tools: '工具',
    files: '檔案',
    artifacts: '產出',
    stages: '階段進度',
    changes: '改動檔案',
    commits: '最近提交',
    artifactsHeading: 'Artifacts',
    savedTo: (p) => `已儲存：${p}`,
    dashboardHint: (mode, p) => `⚡ 儀表板（${mode}）已輸出至：${p}`,
    install: {
      heading: (dry) => (dry ? '⚡ 安裝預覽（dry-run）' : '⚡ Mobile Powertools Skill 一鍵安裝'),
      uninstallHeading: (dry) => (dry ? '⚡ 移除預覽（dry-run）' : '⚡ Mobile Powertools Skill 移除'),
      installed: '已安裝',
      updated: '已更新',
      removed: '已移除',
      wouldInstall: '將安裝',
      wouldUpdate: '將更新',
      wouldRemove: '將移除',
      skippedSame: '已略過（同源目錄）',
      notFound: '未安裝',
      noneFound: '未偵測到任何已安裝嘅 mobile-powertools 目錄。',
      fallbackNote: '未偵測到現有 AI CLI 設定目錄，將安裝至通用路徑 ~/.gemini 及 ~/.agents。',
      restartHint: '請開一個新 CLI 對話並輸入 `pt status` 或 `pt 面板` 即可使用。',
      invalidTarget: (v, valid) => `未知安裝目標：「${v}」。可用目標：${valid.join(', ')}, all`,
    },
    help: [
      `⚡ Agy Mobile Powertools CLI · v${VERSION}`,
      '',
      '用法：agy-pt <command> [options]',
      '',
      '指令：',
      '  install      一鍵安裝／更新 Skill 至本機 AI CLI（自動偵測）',
      '  uninstall    從本機 AI CLI 移除已安裝嘅 Skill',
      '  status       終端機窄屏精簡狀態卡（支援 Termux）',
      '  dashboard    生成互動 HTML 儀表板（--standalone | --host）',
      '  export       匯出完整對話／工作區 Markdown',
      '  fork         生成一鍵貼上嘅分支接力包（Fork Handoff）',
      '  enhance      將簡短草稿展開為結構化 Prompt',
      '  metrics      輸出原始會話與 Git 遙測 JSON',
      '  help         顯示此說明',
      '',
      '常用參數：',
      '  --cwd <dir>           指定工作區目錄（預設目前目錄）',
      '  --artifact-dir <dir>  可選 Antigravity Artifact 目錄',
      '  --session-json <file> 可選對話摘要 JSON',
      '  --out <file>          輸出至檔案（預設輸出至 stdout）',
      '  --lang <code|auto>    auto | en | zh-Hant | zh-Hans',
      '  --json                以 JSON 輸出（status / install / uninstall）',
      '  --no-color            關閉 ANSI 顏色',
      '',
      '專屬參數：',
      '  install:   --target <antigravity|agy|gemini|claude|codex|agents|project|all>',
      '             --project  --dir <自訂 skills 父目錄>  --dry-run',
      '  uninstall: --target <...>  --project  --dir <...>  --dry-run',
      '  dashboard: --standalone（預設，自帶深淺色）| --host（Antigravity 內嵌）',
      '  fork:      --from <all|輪次>  --goal "<新目標>"',
      '  enhance:   --type <feature|bug|research|refactor>  --style <compact|full>',
    ].join('\n'),
    forkDoc: {
      h1: '# 對話分支接力包（Fork Handoff）',
      goalH: '## 目標',
      defaultGoal: (t) => `延續「${t}」嘅工作進度。`,
      ctxH: (s) => `## 上下文摘要（${s}）`,
      allScope: '全對話',
      fromScope: (i) => `由 Turn #${i} 起`,
      decH: '## 已確認決策',
      filesH: '## 相關檔案與工作區改動',
      consH: '## 約束與風格偏好',
      nextH: '## 建議下一步',
      closing: '請先確認已明白以上上下文，再根據目標用手機緊湊排版開始處理。',
    },
    mdDoc: {
      exportedAt: '匯出時間',
      env: '環境',
      workspace: '工作區',
      branch: 'Git 分支',
      stats: (t, c, f, a) => `輪次：${t} ｜ 工具：${c} 次 ｜ 檔案：${f} ｜ 產出：${a}`,
      timelineH: '## 對話時間線',
      user: '用戶',
      summary: '摘要',
      tools: '工具',
      decH: '## 關鍵決策',
      filesH: '## 改動檔案與組件',
      commitsH: '## 最近提交',
      nextH: '## 下一步',
    },
    enhanceTypes: {
      feature: '新功能實作',
      bug: '問題排查與修復',
      research: '技術調研與審計',
      refactor: '架構重構與優化',
    },
    enhanceDefault: '檢查手機窄屏（360px–412px）排版溢出並優化響應式佈局',
    enhanceCompact: (tName, draft, ctxLines) => [
      `【任務｜${tName}】`,
      draft,
      ...(ctxLines.length ? ['', '背景脈絡：', ...ctxLines] : []),
      '',
      '要求：',
      '- 先檢查相關檔案再動手，保持改動精準。',
      '- 用手機緊湊排版分階段匯報結果與改動檔案（避免超過 3 欄寬表）。',
      '- 完成後提供驗證結果同下一步建議。',
    ].join('\n'),
    enhanceFull: (tName, draft, ctxLines) => [
      `# 任務需求（${tName}）`,
      '',
      '## 目標',
      draft,
      ...(ctxLines.length ? ['', '## 工作區脈絡', ...ctxLines] : []),
      '',
      '## 執行約束',
      '1. 先分析現有架構與依賴，避免破壞原有功能。',
      '2. 兼顧手機窄屏（360px–412px）與深淺色主題相容。',
      '3. 妥善處理主要邊界情況。',
      '',
      '## 驗收與回報格式',
      '- 執行相應測試／驗證並回報真實結果。',
      '- 以手機緊湊排版 + 階段摘要輸出。',
    ].join('\n'),
  },
  'zh-Hans': {
    title: 'Mobile Powertools',
    noGit: '无 Git 仓库',
    cleanTree: '工作区干净（无未提交改动）',
    turns: '轮次',
    tools: '工具',
    files: '文件',
    artifacts: '产物',
    stages: '阶段进度',
    changes: '改动文件',
    commits: '最近提交',
    artifactsHeading: 'Artifacts',
    savedTo: (p) => `已保存：${p}`,
    dashboardHint: (mode, p) => `⚡ 仪表板（${mode}）已输出至：${p}`,
    install: {
      heading: (dry) => (dry ? '⚡ 安装预览（dry-run）' : '⚡ Mobile Powertools Skill 一键安装'),
      uninstallHeading: (dry) => (dry ? '⚡ 卸载预览（dry-run）' : '⚡ Mobile Powertools Skill 卸载'),
      installed: '已安装',
      updated: '已更新',
      removed: '已移除',
      wouldInstall: '将安装',
      wouldUpdate: '将更新',
      wouldRemove: '将移除',
      skippedSame: '已跳过（同源目录）',
      notFound: '未安装',
      noneFound: '未检测到任何已安装的 mobile-powertools 目录。',
      fallbackNote: '未检测到现有 AI CLI 配置目录，将安装至通用路径 ~/.gemini 及 ~/.agents。',
      restartHint: '请开启新的 CLI 对话并输入 `pt status` 或 `pt 面板` 即可使用。',
      invalidTarget: (v, valid) => `未知安装目标：“${v}”。可用目标：${valid.join(', ')}, all`,
    },
    help: [
      `⚡ Agy Mobile Powertools CLI · v${VERSION}`,
      '',
      '用法：agy-pt <command> [options]',
      '',
      '指令：',
      '  install      一键安装／更新 Skill 至本机 AI CLI（自动检测）',
      '  uninstall    从本机 AI CLI 移除已安装的 Skill',
      '  status       终端窄屏精简状态卡（支持 Termux）',
      '  dashboard    生成交互 HTML 仪表板（--standalone | --host）',
      '  export       导出完整对话／工作区 Markdown',
      '  fork         生成一键粘贴的分支接力包（Fork Handoff）',
      '  enhance      将简短草稿展开为结构化 Prompt',
      '  metrics      输出原始会话与 Git 遥测 JSON',
      '  help         显示此说明',
      '',
      '常用参数：',
      '  --cwd <dir>           指定工作区目录（默认当前目录）',
      '  --artifact-dir <dir>  可选 Antigravity Artifact 目录',
      '  --session-json <file> 可选对话摘要 JSON',
      '  --out <file>          输出至文件（默认输出至 stdout）',
      '  --lang <code|auto>    auto | en | zh-Hant | zh-Hans',
      '  --json                以 JSON 输出（status / install / uninstall）',
      '  --no-color            关闭 ANSI 颜色',
      '',
      '专属参数：',
      '  install:   --target <antigravity|agy|gemini|claude|codex|agents|project|all>',
      '             --project  --dir <自定义 skills 父目录>  --dry-run',
      '  uninstall: --target <...>  --project  --dir <...>  --dry-run',
      '  dashboard: --standalone（默认，自带深浅色）| --host（Antigravity 内嵌）',
      '  fork:      --from <all|轮次>  --goal "<新目标>"',
      '  enhance:   --type <feature|bug|research|refactor>  --style <compact|full>',
    ].join('\n'),
    forkDoc: {
      h1: '# 对话分支接力包（Fork Handoff）',
      goalH: '## 目标',
      defaultGoal: (t) => `延续「${t}」的工作进度。`,
      ctxH: (s) => `## 上下文摘要（${s}）`,
      allScope: '全对话',
      fromScope: (i) => `从 Turn #${i} 起`,
      decH: '## 已确认决策',
      filesH: '## 相关文件与工作区改动',
      consH: '## 约束与风格偏好',
      nextH: '## 建议下一步',
      closing: '请先确认已理解以上上下文，再根据目标使用手机紧凑排版开始处理。',
    },
    mdDoc: {
      exportedAt: '导出时间',
      env: '环境',
      workspace: '工作区',
      branch: 'Git 分支',
      stats: (t, c, f, a) => `轮次：${t} ｜ 工具：${c} 次 ｜ 文件：${f} ｜ 产物：${a}`,
      timelineH: '## 对话时间线',
      user: '用户',
      summary: '摘要',
      tools: '工具',
      decH: '## 关键决策',
      filesH: '## 改动文件与组件',
      commitsH: '## 最近提交',
      nextH: '## 下一步',
    },
    enhanceTypes: {
      feature: '新功能实现',
      bug: '问题排查与修复',
      research: '技术调研与审计',
      refactor: '架构重构与优化',
    },
    enhanceDefault: '检查手机窄屏（360px–412px）排版溢出并优化响应式布局',
    enhanceCompact: (tName, draft, ctxLines) => [
      `【任务｜${tName}】`,
      draft,
      ...(ctxLines.length ? ['', '背景脉络：', ...ctxLines] : []),
      '',
      '要求：',
      '- 先检查相关文件再动手，保持改动精准。',
      '- 使用手机紧凑排版分阶段汇报结果与改动文件（避免超过 3 列宽表）。',
      '- 完成后提供验证结果与下一步建议。',
    ].join('\n'),
    enhanceFull: (tName, draft, ctxLines) => [
      `# 任务需求（${tName}）`,
      '',
      '## 目标',
      draft,
      ...(ctxLines.length ? ['', '## 工作区脉络', ...ctxLines] : []),
      '',
      '## 执行约束',
      '1. 先分析现有架构与依赖，避免破坏原有功能。',
      '2. 兼顾手机窄屏（360px–412px）与深浅色主题兼容。',
      '3. 妥善处理主要边界情况。',
      '',
      '## 验收与汇报格式',
      '- 执行相应测试／验证并汇报真实结果。',
      '- 以手机紧凑排版 + 阶段摘要输出。',
    ].join('\n'),
  },
};

export function detectCliLang(explicitLang = 'auto') {
  if (explicitLang && explicitLang !== 'auto') {
    const norm = String(explicitLang).toLowerCase();
    if (norm === 'zh-hant' || norm === 'zh-hk' || norm === 'zh-tw' || norm === 'tc' || norm === 'hant') return 'zh-Hant';
    if (norm === 'zh-hans' || norm === 'zh-cn' || norm === 'zh-sg' || norm === 'sc' || norm === 'hans') return 'zh-Hans';
    if (norm.startsWith('en')) return 'en';
  }
  const envLang = String(process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || 'en').toLowerCase();
  if (envLang.startsWith('zh')) {
    if (envLang.includes('hant') || envLang.includes('hk') || envLang.includes('tw') || envLang.includes('mo')) {
      return 'zh-Hant';
    }
    return 'zh-Hans';
  }
  return 'en';
}

function makeColorizer(enableColor) {
  const wrap = (code) => (s) => (enableColor ? `\x1b[${code}m${s}\x1b[0m` : String(s));
  return {
    bold: wrap('1'),
    dim: wrap('2'),
    cyan: wrap('36'),
    green: wrap('32'),
    yellow: wrap('33'),
    red: wrap('31'),
    magenta: wrap('35'),
  };
}

function trunc(str, maxLen) {
  const s = String(str || '');
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(1, maxLen - 1))}…`;
}

function collectAllFiles(data) {
  const gitChanges = (data.git?.changes || []).map((c) => ({
    path: c.path,
    tag: c.status,
    added: c.added,
    deleted: c.deleted,
    note: 'Git',
  }));
  const extra = (data.extraFiles || []).map((f) => ({
    path: f.path,
    tag: f.tag || 'FILE',
    note: f.note || '',
  }));
  return [...gitChanges, ...extra];
}

export function renderStatusText(data, { lang = 'en', color = false, width = 52 } = {}) {
  const t = I18N[lang] || I18N.en;
  const c = makeColorizer(color);
  const w = Math.max(36, Math.min(72, Number(width) || 52));
  const hr = c.dim('─'.repeat(w));
  const lines = [];

  const title = data.title || data.git?.repoName || t.title;
  const branchBadge = data.git?.isRepo ? `git:${data.git.branch}` : t.noGit;

  lines.push(hr);
  lines.push(`${c.bold(c.cyan('⚡ ' + trunc(title, w - 18)))}  ${c.dim(`v${VERSION}`)}`);
  lines.push(`${c.dim(branchBadge)}  ${c.dim('·')}  ${c.dim(trunc(data.environment?.cwd || '', w - branchBadge.length - 6))}`);
  lines.push(hr);

  const k = data.kpis || {};
  lines.push(
    `${c.dim(t.turns)} ${c.bold(k.turns ?? 0)}  ` +
    `${c.dim(t.tools)} ${c.bold(k.toolCalls ?? 0)}  ` +
    `${c.dim(t.files)} ${c.bold(k.changedFiles ?? 0)}  ` +
    `${c.dim(t.artifacts)} ${c.bold(k.artifacts ?? 0)}`
  );

  const stages = Array.isArray(data.stages) ? data.stages : [];
  if (stages.length > 0) {
    const done = stages.filter((s) => s.status === 'done').length;
    const pct = Math.round((done / stages.length) * 100);
    const barW = 12;
    const filled = Math.round((pct / 100) * barW);
    const bar = `${c.green('█'.repeat(filled))}${c.dim('░'.repeat(barW - filled))}`;
    lines.push('');
    lines.push(`${c.bold(t.stages)}  [${bar}] ${done}/${stages.length} (${pct}%)`);
    for (const s of stages.slice(0, 6)) {
      const icon = s.status === 'done' ? c.green('✓') : s.status === 'active' ? c.yellow('●') : c.dim('○');
      lines.push(`  ${icon} ${trunc(s.label, w - 5)}`);
    }
  }

  const allFiles = collectAllFiles(data);
  lines.push('');
  if (allFiles.length > 0) {
    lines.push(`${c.bold(t.changes)} (${allFiles.length})`);
    for (const f of allFiles.slice(0, 8)) {
      const hasDiff = (Number(f.added) || 0) > 0 || (Number(f.deleted) || 0) > 0;
      const stat = hasDiff
        ? ` ${c.green(`+${f.added || 0}`)}/${c.red(`-${f.deleted || 0}`)}`
        : '';
      const tag = c.magenta(`[${f.tag}]`);
      const pathBudget = hasDiff ? w - 18 : w - 10;
      lines.push(`  ${tag} ${trunc(f.path, pathBudget)}${stat}`);
    }
    if (allFiles.length > 8) {
      lines.push(c.dim(`  … +${allFiles.length - 8} more`));
    }
  } else if (data.git?.isRepo) {
    lines.push(c.green(`✓ ${t.cleanTree}`));
  }

  const commits = data.git?.recentCommits || [];
  if (commits.length > 0) {
    lines.push('');
    lines.push(c.bold(t.commits));
    for (const cm of commits.slice(0, 3)) {
      lines.push(`  ${c.yellow(cm.sha)} ${trunc(cm.message, w - 11)}`);
    }
  }

  const artifacts = data.artifacts || [];
  if (artifacts.length > 0) {
    lines.push('');
    lines.push(`${c.bold(t.artifactsHeading)} (${artifacts.length})`);
    for (const a of artifacts.slice(0, 4)) {
      lines.push(`  • ${trunc(a.name, w - 5)}`);
    }
  }

  lines.push(hr);
  return lines.join('\n');
}

export function buildDashboardHtml(data, { standalone = true, lang = 'auto' } = {}) {
  const template = readFileSync(TEMPLATE_PATH, 'utf8');
  const userscript = existsSync(USERSCRIPT_PATH) ? readFileSync(USERSCRIPT_PATH, 'utf8') : '';
  const safeJson = JSON.stringify(data).replace(/<\/script>/gi, '<\\/script>');
  const safeUs = userscript.replace(/<\/script>/gi, '<\\/script>');

  let html = template
    .replace('__POWERTOOLS_DATA__', safeJson)
    .replace('__USERSCRIPT_RAW__', safeUs);

  if (standalone) {
    html = html.replace('</head>', `${STANDALONE_THEME_BLOCK}</head>`);
  }

  if (lang && lang !== 'auto' && I18N[lang]) {
    html = html.replace(
      "let langPref = initialLangPref();",
      `let langPref = initialLangPref() === 'auto' ? ${JSON.stringify(lang)} : initialLangPref();`
    );
  }

  return html;
}

export function buildExportMarkdown(data, { lang = 'en' } = {}) {
  const t = I18N[lang] || I18N.en;
  const m = t.mdDoc;
  const title = data.title || data.git?.repoName || t.title;
  const k = data.kpis || {};
  const allFiles = collectAllFiles(data);
  const turns = Array.isArray(data.turns) ? data.turns : [];

  const lines = [
    `# ${title}`,
    '',
    `- **${m.exportedAt}**: ${data.generatedAt || new Date().toISOString()}`,
    `- **${m.env}**: ${data.environment?.platform || 'CLI'}`,
    `- **${m.workspace}**: \`${data.environment?.cwd || ''}\``,
    ...(data.git?.isRepo ? [`- **${m.branch}**: \`${data.git.branch}\``] : []),
    `- **Stats**: ${m.stats(k.turns ?? 0, k.toolCalls ?? 0, k.changedFiles ?? 0, k.artifacts ?? 0)}`,
  ];

  if (turns.length > 0) {
    lines.push('', m.timelineH);
    for (const item of turns) {
      lines.push(
        '',
        `### Turn #${item.index}${item.time ? ` (${item.time})` : ''}`,
        `**${m.user}**: ${item.user}`,
        '',
        `**${m.summary}**: ${item.summary}`
      );
      if ((item.tools || []).length) {
        lines.push(`- **${m.tools}**: \`${item.tools.join('`, `')}\``);
      }
      if ((item.outputs || []).length) {
        lines.push(...item.outputs.map((o) => `- ${o}`));
      }
    }
  }

  if ((data.decisions || []).length > 0) {
    lines.push('', m.decH, ...data.decisions.map((d) => `- ${d}`));
  }

  if (allFiles.length > 0) {
    lines.push(
      '',
      m.filesH,
      ...allFiles.map((f) => {
        const diff = Number.isFinite(f.added) || Number.isFinite(f.deleted)
          ? ` (+${f.added || 0}/-${f.deleted || 0})`
          : '';
        return `- \`${f.path}\` [${f.tag}]${diff}${f.note && f.note !== 'Git' ? ` — ${f.note}` : ''}`;
      })
    );
  }

  if ((data.git?.recentCommits || []).length > 0) {
    lines.push(
      '',
      m.commitsH,
      ...data.git.recentCommits.map((cm) => `- \`${cm.sha}\` ${cm.message}`)
    );
  }

  if ((data.nextSteps || []).length > 0) {
    lines.push('', m.nextH, ...data.nextSteps.map((s) => `- ${s}`));
  }

  return `${lines.join('\n')}\n`;
}

export function buildForkMarkdown(data, { lang = 'en', from = 'all', goal = '' } = {}) {
  const t = I18N[lang] || I18N.en;
  const d = t.forkDoc;
  const title = data.title || data.git?.repoName || t.title;
  const turns = Array.isArray(data.turns) ? data.turns : [];
  const selected = from === 'all' ? turns : turns.filter((item) => Number(item.index) >= Number(from));
  const allFiles = collectAllFiles(data);

  const lines = [
    d.h1,
    '',
    d.goalH,
    goal.trim() || d.defaultGoal(title),
  ];

  if (selected.length > 0) {
    lines.push(
      '',
      d.ctxH(from === 'all' ? d.allScope : d.fromScope(from)),
      ...selected.map((item) => `- **Turn #${item.index}** (${item.user}): ${item.summary}`)
    );
  }

  if ((data.decisions || []).length > 0) {
    lines.push('', d.decH, ...data.decisions.map((x) => `- ${x}`));
  }

  if (allFiles.length > 0 || data.git?.isRepo) {
    lines.push('', d.filesH);
    if (data.git?.isRepo) {
      lines.push(`- Repo: \`${data.git.repoName}\` · Branch: \`${data.git.branch}\``);
    }
    for (const f of allFiles) {
      lines.push(`- \`${f.path}\` [${f.tag}]${f.note && f.note !== 'Git' ? ` — ${f.note}` : ''}`);
    }
  }

  if ((data.constraints || []).length > 0) {
    lines.push('', d.consH, ...data.constraints.map((x) => `- ${x}`));
  }

  if ((data.nextSteps || []).length > 0) {
    lines.push('', d.nextH, ...data.nextSteps.map((x) => `- ${x}`));
  }

  lines.push('', d.closing);
  return `${lines.join('\n')}\n`;
}

export function buildEnhancedPrompt(draftText, { lang = 'en', type = 'feature', style = 'compact', data = null } = {}) {
  const t = I18N[lang] || I18N.en;
  const draft = String(draftText || '').trim() || t.enhanceDefault;
  const tName = t.enhanceTypes[type] || t.enhanceTypes.feature;
  const ctxLines = [];
  if (data?.git?.isRepo) {
    ctxLines.push(`- Repo: \`${data.git.repoName}\` (branch \`${data.git.branch}\`)`);
    const changed = (data.git.changes || []).slice(0, 5).map((f) => f.path);
    if (changed.length > 0) {
      ctxLines.push(`- Active changes: \`${changed.join('`, `')}\``);
    }
  }
  const body = style === 'full'
    ? t.enhanceFull(tName, draft, ctxLines)
    : t.enhanceCompact(tName, draft, ctxLines);
  return `${body}\n`;
}

function safeRealpath(p) {
  try {
    return realpathSync(p);
  } catch {
    return resolve(p);
  }
}

const TARGET_ALIASES = {
  antigravity: 'antigravity',
  agy: 'antigravity',
  gemini: 'gemini',
  'gemini-cli': 'gemini',
  claude: 'claude',
  'claude-code': 'claude',
  codex: 'codex',
  'codex-cli': 'codex',
  agents: 'agents',
  universal: 'agents',
  project: 'project',
  local: 'project',
};

const GLOBAL_TARGET_KEYS = ['antigravity', 'gemini', 'claude', 'codex', 'agents'];

function getTargetRegistry(homeDir, cwd) {
  const h = resolve(homeDir || homedir());
  const w = resolve(cwd || process.cwd());
  return {
    antigravity: { key: 'antigravity', label: 'Antigravity CLI', detectDir: join(h, '.gemini', 'antigravity'), dest: join(h, '.gemini', 'antigravity', 'skills', SKILL_NAME) },
    gemini: { key: 'gemini', label: 'Gemini CLI', detectDir: join(h, '.gemini'), dest: join(h, '.gemini', 'skills', SKILL_NAME) },
    claude: { key: 'claude', label: 'Claude Code', detectDir: join(h, '.claude'), dest: join(h, '.claude', 'skills', SKILL_NAME) },
    codex: { key: 'codex', label: 'Codex CLI', detectDir: join(h, '.codex'), dest: join(h, '.codex', 'skills', SKILL_NAME) },
    agents: { key: 'agents', label: 'Universal (~/.agents)', detectDir: join(h, '.agents'), dest: join(h, '.agents', 'skills', SKILL_NAME) },
    project: { key: 'project', label: 'Project (.agents)', detectDir: w, dest: join(w, '.agents', 'skills', SKILL_NAME) },
  };
}

export function resolveInstallTargets({ target = '', project = false, customDir = '', homeDir = '', cwd = process.cwd(), mode = 'install' } = {}) {
  const reg = getTargetRegistry(homeDir, cwd);
  const selected = [];
  const seenDest = new Set();
  let usedFallback = false;

  const pushEntry = (entry) => {
    const key = resolve(entry.dest);
    if (seenDest.has(key)) return;
    seenDest.add(key);
    selected.push(entry);
  };

  if (customDir) {
    const base = resolve(customDir);
    const dest = basename(base) === SKILL_NAME ? base : join(base, SKILL_NAME);
    pushEntry({ key: 'custom', label: 'Custom Dir', dest });
  }

  if (target) {
    const tokens = String(target).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    for (const tok of tokens) {
      if (tok === 'all') {
        for (const k of GLOBAL_TARGET_KEYS) pushEntry(reg[k]);
        continue;
      }
      const canonical = TARGET_ALIASES[tok];
      if (!canonical || !reg[canonical]) {
        const err = new Error(`Invalid target: ${tok}`);
        err.code = 'INVALID_TARGET';
        err.invalidValue = tok;
        err.validTargets = [...GLOBAL_TARGET_KEYS, 'project'];
        throw err;
      }
      pushEntry(reg[canonical]);
    }
  }

  if (project) {
    pushEntry(reg.project);
  }

  // Auto-detect when user passed no explicit --target, --project, or --dir
  if (selected.length === 0) {
    if (mode === 'uninstall') {
      for (const k of [...GLOBAL_TARGET_KEYS, 'project']) {
        if (existsSync(join(reg[k].dest, 'SKILL.md'))) {
          pushEntry(reg[k]);
        }
      }
    } else {
      for (const k of GLOBAL_TARGET_KEYS) {
        if (existsSync(reg[k].detectDir)) {
          pushEntry(reg[k]);
        }
      }
      if (selected.length === 0) {
        usedFallback = true;
        pushEntry(reg.gemini);
        pushEntry(reg.agents);
      }
    }
  }

  return { targets: selected, usedFallback };
}

export function installSkill(opts = {}) {
  const { dryRun = false } = opts;
  const { targets, usedFallback } = resolveInstallTargets({ ...opts, mode: 'install' });
  const srcRootReal = safeRealpath(SKILL_ROOT);
  const results = [];

  for (const item of targets) {
    const dest = resolve(item.dest);
    if (safeRealpath(dest) === srcRootReal) {
      results.push({ target: item.key, label: item.label, path: dest, action: 'skipped_same', files: 0 });
      continue;
    }
    const alreadyExists = existsSync(join(dest, 'SKILL.md'));
    const action = dryRun
      ? (alreadyExists ? 'would_update' : 'would_install')
      : (alreadyExists ? 'updated' : 'installed');

    let copiedCount = 0;
    for (const rel of SKILL_FILES) {
      const srcFile = join(SKILL_ROOT, rel);
      if (!existsSync(srcFile)) continue;
      const dstFile = join(dest, rel);
      if (!dryRun) {
        mkdirSync(dirname(dstFile), { recursive: true });
        copyFileSync(srcFile, dstFile);
        if (rel.endsWith('.mjs')) {
          try { chmodSync(dstFile, 0o755); } catch {}
        }
      }
      copiedCount += 1;
    }
    results.push({ target: item.key, label: item.label, path: dest, action, files: copiedCount });
  }

  return { command: 'install', version: VERSION, dryRun, usedFallback, targets: results };
}

export function uninstallSkill(opts = {}) {
  const { dryRun = false } = opts;
  const { targets } = resolveInstallTargets({ ...opts, mode: 'uninstall' });
  const srcRootReal = safeRealpath(SKILL_ROOT);
  const results = [];

  for (const item of targets) {
    const dest = resolve(item.dest);
    if (safeRealpath(dest) === srcRootReal) {
      results.push({ target: item.key, label: item.label, path: dest, action: 'skipped_same' });
      continue;
    }
    if (!existsSync(join(dest, 'SKILL.md'))) {
      results.push({ target: item.key, label: item.label, path: dest, action: 'not_found' });
      continue;
    }
    if (!dryRun) {
      rmSync(dest, { recursive: true, force: true });
    }
    results.push({ target: item.key, label: item.label, path: dest, action: dryRun ? 'would_remove' : 'removed' });
  }

  return { command: 'uninstall', version: VERSION, dryRun, targets: results };
}

function formatInstallReport(report, { lang = 'en', color = false } = {}) {
  const t = (I18N[lang] || I18N.en).install;
  const c = makeColorizer(color);
  const lines = [];
  const heading = report.command === 'uninstall'
    ? t.uninstallHeading(report.dryRun)
    : t.heading(report.dryRun);
  lines.push(c.bold(c.cyan(heading)));

  if (report.usedFallback) {
    lines.push(c.dim(t.fallbackNote));
  }

  if (!report.targets.length) {
    lines.push(c.dim(t.noneFound));
    return lines.join('\n');
  }

  const labelMap = {
    installed: c.green(`✓ ${t.installed}`),
    updated: c.green(`↻ ${t.updated}`),
    removed: c.yellow(`✕ ${t.removed}`),
    would_install: c.cyan(`+ ${t.wouldInstall}`),
    would_update: c.cyan(`↻ ${t.wouldUpdate}`),
    would_remove: c.yellow(`- ${t.wouldRemove}`),
    skipped_same: c.dim(`• ${t.skippedSame}`),
    not_found: c.dim(`• ${t.notFound}`),
  };

  for (const r of report.targets) {
    const badge = labelMap[r.action] || r.action;
    const filesNote = Number.isFinite(r.files) && r.files > 0 ? c.dim(` (${r.files} files)`) : '';
    lines.push(`  ${badge}  ${c.bold(r.label)}${filesNote}`);
    lines.push(`     ${c.dim(r.path)}`);
  }

  if (report.command === 'install' && !report.dryRun) {
    lines.push('');
    lines.push(c.dim(t.restartHint));
  }
  return lines.join('\n');
}

function writeOutOrPrint(outPath, content, lang) {
  if (outPath) {
    const abs = resolve(outPath);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content, 'utf8');
    const t = I18N[lang] || I18N.en;
    process.stdout.write(`${t.savedTo(abs)}\n`);
  } else {
    process.stdout.write(content);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = (args._[0] || '').toLowerCase();
  const lang = detectCliLang(args.lang || 'auto');
  const t = I18N[lang] || I18N.en;

  if (args.version || args.v) {
    process.stdout.write(`agy-mobile-powertools v${VERSION}\n`);
    return;
  }

  if (!cmd || cmd === 'help' || args.help || args.h) {
    process.stdout.write(`${t.help}\n`);
    return;
  }

  const useColor = !args['no-color'] && !process.env.NO_COLOR && Boolean(process.stdout.isTTY);

  if (cmd === 'install' || cmd === 'uninstall') {
    const installOpts = {
      target: typeof args.target === 'string' ? args.target : '',
      project: Boolean(args.project),
      customDir: typeof args.dir === 'string' ? args.dir : '',
      homeDir: typeof args.home === 'string' ? args.home : '',
      cwd: args.cwd || process.cwd(),
      dryRun: Boolean(args['dry-run']),
    };
    try {
      const report = cmd === 'install' ? installSkill(installOpts) : uninstallSkill(installOpts);
      if (args.json) {
        process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      } else {
        process.stdout.write(`${formatInstallReport(report, { lang, color: useColor })}\n`);
      }
      return;
    } catch (err) {
      if (err?.code === 'INVALID_TARGET') {
        process.stderr.write(`${t.install.invalidTarget(err.invalidValue, err.validTargets)}\n`);
        process.exitCode = 1;
        return;
      }
      throw err;
    }
  }

  const metricOpts = {
    cwd: args.cwd || process.cwd(),
    artifactDir: args['artifact-dir'] || '',
    sessionJsonPath: args['session-json'] || '',
    platform: args.platform || (args.host ? 'Antigravity Web / Android PWA' : 'CLI / Terminal'),
  };

  if (cmd === 'metrics') {
    const data = collectMetrics(metricOpts);
    process.stdout.write(`${JSON.stringify(data, null, 2)}\n`);
    return;
  }

  if (cmd === 'status') {
    const data = collectMetrics(metricOpts);
    if (args.json) {
      process.stdout.write(`${JSON.stringify(data, null, 2)}\n`);
      return;
    }
    const width = Number(args.width) || (process.stdout.columns ? Math.min(process.stdout.columns - 2, 60) : 52);
    process.stdout.write(`${renderStatusText(data, { lang, color: useColor, width })}\n`);
    return;
  }

  if (cmd === 'dashboard') {
    const data = collectMetrics(metricOpts);
    const standalone = !Boolean(args.host);
    const html = buildDashboardHtml(data, { standalone, lang: args.lang || 'auto' });
    const defaultOut = args['artifact-dir']
      ? join(resolve(args['artifact-dir']), 'powertools_dashboard.html')
      : resolve(args.cwd || process.cwd(), 'powertools_dashboard.html');
    const target = resolve(args.out || defaultOut);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html, 'utf8');
    process.stdout.write(`${t.dashboardHint(standalone ? 'standalone' : 'host', target)}\n`);
    return;
  }

  if (cmd === 'export') {
    const data = collectMetrics(metricOpts);
    const md = buildExportMarkdown(data, { lang });
    writeOutOrPrint(args.out || '', md, lang);
    return;
  }

  if (cmd === 'fork') {
    const data = collectMetrics(metricOpts);
    const md = buildForkMarkdown(data, {
      lang,
      from: args.from || 'all',
      goal: typeof args.goal === 'string' ? args.goal : '',
    });
    writeOutOrPrint(args.out || '', md, lang);
    return;
  }

  if (cmd === 'enhance') {
    const data = collectMetrics(metricOpts);
    const draft = args._.slice(1).join(' ') || (typeof args.draft === 'string' ? args.draft : '');
    const prompt = buildEnhancedPrompt(draft, {
      lang,
      type: typeof args.type === 'string' ? args.type : 'feature',
      style: typeof args.style === 'string' ? args.style : 'compact',
      data,
    });
    writeOutOrPrint(args.out || '', prompt, lang);
    return;
  }

  process.stderr.write(`Unknown command: ${cmd}\nRun "agy-pt help" for usage.\n`);
  process.exitCode = 1;
}

function isDirectRun() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isDirectRun()) {
  main();
}
