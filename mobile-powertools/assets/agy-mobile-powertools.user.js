// ==UserScript==
// @name         Agy Mobile Powertools (Lite)
// @namespace    https://github.com/nmxmak/agy-mobile-powertools
// @version      1.2.0
// @description  Mobile-first Antigravity web enhancement: auto system language (EN / 繁體中文 / 简体中文), compact mobile CSS, horizontal overflow protection, floating outline sheet & one-tap Powertools Skill triggers. Requires Firefox / Edge Android with Violentmonkey or Tampermonkey (Android Chrome WebAPK PWA does not load extensions).
// @author       Antigravity Mobile Powertools
// @match        https://antigravity.google/*
// @match        https://*.antigravity.google/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

/*
 * Compatibility Note:
 * 1. Android Chrome native WebAPK PWA does NOT support browser extensions.
 *    To use this Userscript, open Antigravity in Firefox for Android or Edge Android
 *    with Violentmonkey or Tampermonkey installed.
 * 2. If your Antigravity web URL differs from antigravity.google, add an extra @match line above.
 * 3. Privacy-first: 100% client-side, zero network requests, zero credential access.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'agy_mobile_pt_prefs_v2';
  const DEFAULT_PREFS = {
    lang: 'auto', // 'auto' | 'en' | 'zh-Hant' | 'zh-Hans'
    compact: true,
    localizeUi: true,
    bubbleTint: true,
    fabBottom: 88,
  };

  function loadPrefs() {
    try {
      return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch {
      // Ignore storage quota errors
    }
  }

  function detectSystemLang() {
    const langs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || 'en'];
    for (const raw of langs) {
      const l = String(raw || '').toLowerCase();
      if (l.startsWith('zh')) {
        if (l.includes('hant') || l.includes('hk') || l.includes('tw') || l.includes('mo')) {
          return 'zh-Hant';
        }
        return 'zh-Hans';
      }
      if (l.startsWith('en')) return 'en';
    }
    return 'en';
  }

  let prefs = loadPrefs();
  const activeLang = () => (prefs.lang === 'auto' ? detectSystemLang() : prefs.lang);

  const I18N = {
    en: {
      title: 'Mobile Powertools',
      close: 'Close',
      language: 'Language',
      autoLabel: 'Auto (System)',
      compact: 'Compact mobile layout & overflow fix',
      localize: 'Translate UI chrome (for ZH locales)',
      tint: 'Highlight user message border',
      quickHeading: 'Quick Skill Commands',
      outlineHeading: 'Page Outline Jump',
      noOutline: 'No headings or messages detected yet',
      copyPage: 'Copy Page',
      copiedPage: 'Copied visible page text',
      noPageText: 'No copyable text found',
      clipboardDenied: 'Clipboard permission denied',
      inserted: (cmd) => `Inserted: ${cmd}`,
      copiedCmd: (cmd) => `Copied: ${cmd}`,
      cmds: [
        { cmd: 'pt dashboard', label: '📊 Dashboard' },
        { cmd: 'pt status', label: '⚡ Status' },
        { cmd: 'pt fork', label: '🌿 Fork Pack' },
        { cmd: 'pt export', label: '📄 Export MD' },
        { cmd: 'pt enhance: ', label: '✨ Enhance' },
      ],
    },
    'zh-Hant': {
      title: 'Mobile Powertools',
      close: '關閉',
      language: '介面語言',
      autoLabel: '自動（跟隨系統）',
      compact: '手機緊湊排版 & 防表格爆版',
      localize: '常見介面按鈕繁中化',
      tint: '用戶訊息左側強調線',
      quickHeading: '快速填入 Skill 指令',
      outlineHeading: '頁面大綱跳轉',
      noOutline: '暫時未偵測到標題或訊息節點',
      copyPage: '複製頁面',
      copiedPage: '已複製頁面文字到剪貼簿',
      noPageText: '搵唔到可複製內容',
      clipboardDenied: '剪貼簿權限被拒',
      inserted: (cmd) => `已填入：${cmd}`,
      copiedCmd: (cmd) => `已複製指令：${cmd}`,
      cmds: [
        { cmd: 'pt 面板', label: '📊 開面板' },
        { cmd: 'pt 狀態', label: '⚡ 精簡狀態' },
        { cmd: 'pt 分支', label: '🌿 分支接力' },
        { cmd: 'pt 匯出', label: '📄 匯出 MD' },
        { cmd: 'pt 增強: ', label: '✨ 增強 Prompt' },
      ],
    },
    'zh-Hans': {
      title: 'Mobile Powertools',
      close: '关闭',
      language: '界面语言',
      autoLabel: '自动（跟随系统）',
      compact: '手机紧凑排版 & 防表格溢出',
      localize: '常见界面按钮简中化',
      tint: '用户消息左侧强调线',
      quickHeading: '快速填入 Skill 指令',
      outlineHeading: '页面大纲跳转',
      noOutline: '暂未检测到标题或消息节点',
      copyPage: '复制页面',
      copiedPage: '已复制页面文本到剪贴板',
      noPageText: '未找到可复制内容',
      clipboardDenied: '剪贴板权限被拒',
      inserted: (cmd) => `已填入：${cmd}`,
      copiedCmd: (cmd) => `已复制指令：${cmd}`,
      cmds: [
        { cmd: 'pt 面板', label: '📊 打开面板' },
        { cmd: 'pt 状态', label: '⚡ 精简状态' },
        { cmd: 'pt 分支', label: '🌿 分支接力' },
        { cmd: 'pt 导出', label: '📄 导出 MD' },
        { cmd: 'pt 增强: ', label: '✨ 增强 Prompt' },
      ],
    },
  };

  const UI_DICTS = {
    'zh-Hant': new Map([
      ['New chat', '新對話'], ['New Chat', '新對話'], ['New conversation', '新對話'],
      ['Search', '搜尋'], ['Settings', '設定'], ['History', '歷史紀錄'], ['Projects', '專案'],
      ['Files', '檔案'], ['Artifacts', '產出物'], ['Preview', '預覽'], ['Copy', '複製'],
      ['Copied', '已複製'], ['Edit', '編輯'], ['Delete', '刪除'], ['Cancel', '取消'],
      ['Confirm', '確認'], ['Save', '儲存'], ['Close', '關閉'], ['Stop', '停止'],
      ['Send', '發送'], ['Retry', '重試'], ['Regenerate', '重新生成'],
      ['Customizations', '自訂設定'], ['Skills', '技能'], ['Plugins', '插件'],
      ['Thinking', '思考中'], ['Show more', '展開更多'], ['Show less', '收起'],
      ['Download', '下載'], ['Share', '分享'], ['Rename', '重新命名'], ['Pin', '置頂'], ['Unpin', '取消置頂'],
    ]),
    'zh-Hans': new Map([
      ['New chat', '新对话'], ['New Chat', '新对话'], ['New conversation', '新对话'],
      ['Search', '搜索'], ['Settings', '设置'], ['History', '历史记录'], ['Projects', '项目'],
      ['Files', '文件'], ['Artifacts', '产物'], ['Preview', '预览'], ['Copy', '复制'],
      ['Copied', '已复制'], ['Edit', '编辑'], ['Delete', '删除'], ['Cancel', '取消'],
      ['Confirm', '确认'], ['Save', '保存'], ['Close', '关闭'], ['Stop', '停止'],
      ['Send', '发送'], ['Retry', '重试'], ['Regenerate', '重新生成'],
      ['Customizations', '自定义'], ['Skills', '技能'], ['Plugins', '插件'],
      ['Thinking', '思考中'], ['Show more', '展开更多'], ['Show less', '收起'],
      ['Download', '下载'], ['Share', '分享'], ['Rename', '重命名'], ['Pin', '置顶'], ['Unpin', '取消置顶'],
    ]),
  };

  const STYLE_ID = 'agy-mobile-pt-style';
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      html[data-agy-pt-compact="1"] main p,
      html[data-agy-pt-compact="1"] article p {
        line-height: 1.48 !important;
        margin-top: 0.4em !important;
        margin-bottom: 0.4em !important;
      }
      html[data-agy-pt-compact="1"] main ul,
      html[data-agy-pt-compact="1"] main ol {
        margin-top: 0.35em !important;
        margin-bottom: 0.35em !important;
        padding-left: 1.25em !important;
      }
      html[data-agy-pt-compact="1"] main li {
        margin-top: 0.18em !important;
        margin-bottom: 0.18em !important;
      }
      html[data-agy-pt-compact="1"] pre {
        max-width: 100% !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
        font-size: 12.5px !important;
        line-height: 1.4 !important;
        padding: 10px 12px !important;
      }
      html[data-agy-pt-compact="1"] table {
        display: block !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
        font-size: 13px !important;
      }
      html[data-agy-pt-tint="1"] [data-role="user"],
      html[data-agy-pt-tint="1"] [data-message-author-role="user"] {
        border-left: 3px solid #6366f1 !important;
        padding-left: 10px !important;
      }
      #agy-pt-fab {
        position: fixed;
        right: 12px;
        z-index: 2147483640;
        width: 44px;
        height: 44px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: rgba(15, 23, 42, 0.86);
        color: #f8fafc;
        font-size: 18px;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        cursor: pointer;
        touch-action: none;
        user-select: none;
      }
      #agy-pt-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2147483641;
        background: rgba(2, 6, 23, 0.52);
        display: none;
        align-items: flex-end;
        justify-content: center;
      }
      #agy-pt-backdrop.open { display: flex; }
      #agy-pt-sheet {
        width: 100%;
        max-width: 480px;
        max-height: 78vh;
        overflow-y: auto;
        border-radius: 18px 18px 0 0;
        background: #0f172a;
        color: #f1f5f9;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
        padding: 14px 16px 22px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 14px;
        box-sizing: border-box;
      }
      @media (prefers-color-scheme: light) {
        #agy-pt-fab { background: rgba(255, 255, 255, 0.92); color: #0f172a; }
        #agy-pt-sheet { background: #ffffff; color: #0f172a; border-top-color: #e2e8f0; }
      }
      .agy-pt-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 0;
        border-bottom: 1px solid rgba(148, 163, 184, 0.18);
      }
      .agy-pt-select {
        padding: 4px 8px;
        border-radius: 8px;
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: transparent;
        color: inherit;
        font-size: 13px;
      }
      .agy-pt-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
      }
      .agy-pt-chip {
        padding: 7px 11px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.32);
        background: rgba(99, 102, 241, 0.12);
        color: inherit;
        font-size: 12.5px;
        cursor: pointer;
      }
      .agy-pt-outline-item {
        display: block;
        width: 100%;
        text-align: left;
        padding: 8px 10px;
        margin-top: 6px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.22);
        background: transparent;
        color: inherit;
        font-size: 13px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
      }
      .agy-pt-toast {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2147483645;
        background: #111827;
        color: #f9fafb;
        padding: 8px 14px;
        border-radius: 999px;
        font-size: 12.5px;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3);
      }
    `;
    document.head.appendChild(style);
  }

  const isProtected = (el) => !el || el.nodeType !== 1 || Boolean(
    el.closest('#agy-pt-backdrop, #agy-pt-fab, code, pre, textarea, input, [contenteditable="true"], script, style')
  );

  function restoreChrome() {
    for (const el of document.querySelectorAll('[data-agy-pt-orig]')) {
      el.textContent = el.dataset.agyPtOrig;
      delete el.dataset.agyPtOrig;
    }
  }

  function localizeChrome(root) {
    const lang = activeLang();
    const dict = prefs.localizeUi ? UI_DICTS[lang] : null;
    if (!dict || !root) return;
    const targets = root.querySelectorAll('button, a, label, [role="menuitem"], [role="tab"], nav span, header span');
    for (const el of targets) {
      if (isProtected(el) || el.children.length > 0) continue;
      const orig = el.dataset.agyPtOrig || (el.textContent || '').trim();
      if (!orig || orig.length > 40) continue;
      const mapped = dict.get(orig);
      if (mapped && el.textContent !== mapped) {
        if (!el.dataset.agyPtOrig) el.dataset.agyPtOrig = orig;
        el.textContent = mapped;
      }
    }
  }

  function applyPrefs() {
    document.documentElement.dataset.agyPtCompact = prefs.compact ? '1' : '0';
    document.documentElement.dataset.agyPtTint = prefs.bubbleTint ? '1' : '0';
    restoreChrome();
    localizeChrome(document.body);
  }

  function showToast(msg) {
    const t = document.createElement('div');
    t.className = 'agy-pt-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  function insertQuickCommand(cmd) {
    const tr = I18N[activeLang()] || I18N.en;
    const box = document.querySelector('textarea:not([disabled])') ||
      document.querySelector('[contenteditable="true"][role="textbox"]') ||
      document.querySelector('[contenteditable="true"]');
    if (box) {
      box.focus();
      if (box.tagName === 'TEXTAREA' || box.tagName === 'INPUT') {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
        if (setter) setter.call(box, cmd);
        else box.value = cmd;
        box.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        document.execCommand('insertText', false, cmd);
      }
      showToast(tr.inserted(cmd));
      return;
    }
    navigator.clipboard?.writeText(cmd).then(
      () => showToast(tr.copiedCmd(cmd)),
      () => showToast(cmd)
    );
  }

  function collectOutline() {
    const seen = new Set();
    const items = [];
    for (const sel of ['[data-role="user"]', '[data-message-author-role="user"]', 'main h2', 'main h3', 'article h2']) {
      for (const el of document.querySelectorAll(sel)) {
        if (isProtected(el) || seen.has(el)) continue;
        const text = (el.innerText || '').replace(/\s+/g, ' ').trim();
        if (text.length < 2) continue;
        seen.add(el);
        items.push({ el, label: text.slice(0, 64) });
      }
    }
    return items.slice(0, 30);
  }

  function buildUI() {
    if (document.getElementById('agy-pt-fab')) return;
    const fab = document.createElement('button');
    fab.id = 'agy-pt-fab';
    fab.type = 'button';
    fab.title = 'Agy Mobile Powertools';
    fab.textContent = '⚡';
    fab.style.bottom = `${prefs.fabBottom}px`;

    const backdrop = document.createElement('div');
    backdrop.id = 'agy-pt-backdrop';
    document.body.appendChild(fab);
    document.body.appendChild(backdrop);

    function renderSheet() {
      const tr = I18N[activeLang()] || I18N.en;
      backdrop.innerHTML = `
        <div id="agy-pt-sheet" role="dialog" aria-label="${tr.title}">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <strong style="font-size:15px;">⚡ ${tr.title}</strong>
            <button type="button" id="agy-pt-close" class="agy-pt-chip" style="padding:4px 10px;">${tr.close}</button>
          </div>
          <label class="agy-pt-row">
            <span>🌐 ${tr.language}</span>
            <select id="agy-pt-lang" class="agy-pt-select">
              <option value="auto">${tr.autoLabel}</option>
              <option value="en">English</option>
              <option value="zh-Hant">繁體中文</option>
              <option value="zh-Hans">简体中文</option>
            </select>
          </label>
          <label class="agy-pt-row">
            <span>${tr.compact}</span>
            <input type="checkbox" id="agy-pt-compact-toggle" />
          </label>
          <label class="agy-pt-row">
            <span>${tr.localize}</span>
            <input type="checkbox" id="agy-pt-zh-toggle" />
          </label>
          <label class="agy-pt-row">
            <span>${tr.tint}</span>
            <input type="checkbox" id="agy-pt-tint-toggle" />
          </label>
          <div style="margin-top:12px;">
            <div style="font-size:12px;opacity:0.75;">${tr.quickHeading}</div>
            <div class="agy-pt-chips">
              ${tr.cmds.map((c) => `<button type="button" class="agy-pt-chip" data-cmd="${c.cmd}">${c.label}</button>`).join('')}
              <button type="button" class="agy-pt-chip" id="agy-pt-copy-page">📋 ${tr.copyPage}</button>
            </div>
          </div>
          <div style="margin-top:14px;">
            <div style="font-size:12px;opacity:0.75;">${tr.outlineHeading}</div>
            <div id="agy-pt-outline"></div>
          </div>
        </div>
      `;

      const langSelect = backdrop.querySelector('#agy-pt-lang');
      const compactToggle = backdrop.querySelector('#agy-pt-compact-toggle');
      const zhToggle = backdrop.querySelector('#agy-pt-zh-toggle');
      const tintToggle = backdrop.querySelector('#agy-pt-tint-toggle');
      const outlineEl = backdrop.querySelector('#agy-pt-outline');

      langSelect.value = prefs.lang;
      compactToggle.checked = prefs.compact;
      zhToggle.checked = prefs.localizeUi;
      tintToggle.checked = prefs.bubbleTint;

      langSelect.addEventListener('change', () => {
        prefs.lang = langSelect.value;
        savePrefs(prefs);
        applyPrefs();
        renderSheet();
      });
      compactToggle.addEventListener('change', () => {
        prefs.compact = compactToggle.checked;
        savePrefs(prefs);
        applyPrefs();
      });
      zhToggle.addEventListener('change', () => {
        prefs.localizeUi = zhToggle.checked;
        savePrefs(prefs);
        applyPrefs();
      });
      tintToggle.addEventListener('change', () => {
        prefs.bubbleTint = tintToggle.checked;
        savePrefs(prefs);
        applyPrefs();
      });
      for (const btn of backdrop.querySelectorAll('[data-cmd]')) {
        btn.addEventListener('click', () => {
          backdrop.classList.remove('open');
          insertQuickCommand(btn.dataset.cmd);
        });
      }
      backdrop.querySelector('#agy-pt-copy-page').addEventListener('click', () => {
        backdrop.classList.remove('open');
        const main = document.querySelector('main') || document.body;
        const text = (main.innerText || '').trim();
        if (!text) return showToast(tr.noPageText);
        navigator.clipboard?.writeText(text).then(
          () => showToast(tr.copiedPage),
          () => showToast(tr.clipboardDenied)
        );
      });
      backdrop.querySelector('#agy-pt-close').addEventListener('click', () => backdrop.classList.remove('open'));

      const items = collectOutline();
      outlineEl.innerHTML = '';
      if (!items.length) {
        outlineEl.innerHTML = `<div style="font-size:12px;opacity:0.6;margin-top:6px;">${tr.noOutline}</div>`;
      } else {
        items.forEach((item, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'agy-pt-outline-item';
          btn.textContent = `${idx + 1}. ${item.label}`;
          btn.addEventListener('click', () => {
            backdrop.classList.remove('open');
            item.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
          outlineEl.appendChild(btn);
        });
      }
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });

    let dragging = false;
    let startY = 0;
    let startBottom = prefs.fabBottom;
    let moved = false;
    fab.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      startY = e.clientY;
      startBottom = parseInt(fab.style.bottom || '88', 10);
      fab.setPointerCapture?.(e.pointerId);
    });
    fab.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      if (Math.abs(dy) > 6) moved = true;
      fab.style.bottom = `${Math.max(20, Math.min(window.innerHeight - 80, startBottom + dy))}px`;
    });
    fab.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        prefs.fabBottom = parseInt(fab.style.bottom || '88', 10);
        savePrefs(prefs);
      } else {
        renderSheet();
        backdrop.classList.add('open');
      }
    });
  }

  injectStyles();
  applyPrefs();
  buildUI();

  let timer = null;
  new MutationObserver(() => {
    if (!prefs.localizeUi || !UI_DICTS[activeLang()]) return;
    clearTimeout(timer);
    timer = setTimeout(() => localizeChrome(document.body), 350);
  }).observe(document.body, { childList: true, subtree: true });
})();
