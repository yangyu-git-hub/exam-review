/**
 * 期末速通舱 · 电脑端右侧双模式 AI 助教（零外部依赖，纯原生 JS）
 * 模式 1：本机独享 API Key 直连（DeepSeek / Gemini API / 硅基流动 / 自定义 OpenAI 兼容接口）
 *         Key 仅存于当前用户浏览器 localStorage，绝不写入代码或上传仓库，他人无法查看或使用。
 * 模式 2：免 Key 网页联动模式（自动拼接学科+章节上下文 Prompt 并复制 + 屏幕右侧对齐弹出并排小窗：Gemini / DeepSeek / ChatGPT / Kimi）
 * 触发方式：顶栏开关、术语弹窗「问 AI / 出考题」、全文划词浮窗（解释 / 举例子 / 怎么考 / 帮我背 / 网页问）。
 */
(function () {
  'use strict';

  var CFG_KEY = 'exam_sprint_ai_cfg_v1';
  var OPEN_KEY = 'exam_sprint_ai_open_v1';

  var PROVIDERS = {
    deepseek: {
      name: 'DeepSeek 官方',
      type: 'openai',
      baseUrl: 'https://api.deepseek.com/chat/completions',
      models: ['deepseek-chat', 'deepseek-reasoner'],
      defaultModel: 'deepseek-chat',
      placeholder: 'sk-xxxxxxxxxxxxxxxx（仅存本机浏览器）',
      hint: 'DeepSeek 官方接口：deepseek-chat 秒回，deepseek-reasoner 带深度思考过程。'
    },
    gemini: {
      name: 'Gemini API (Google AI Studio)',
      type: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      models: ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-pro'],
      defaultModel: 'gemini-2.5-flash',
      placeholder: 'AIzaSy...（Google AI Studio 免费 Key）',
      hint: 'Google AI Studio 提供免费额度，且原生允许浏览器跨域直连。'
    },
    siliconflow: {
      name: '硅基流动 SiliconFlow',
      type: 'openai',
      baseUrl: 'https://api.siliconflow.cn/v1/chat/completions',
      models: ['deepseek-ai/DeepSeek-V3', 'deepseek-ai/DeepSeek-R1', 'Qwen/Qwen2.5-7B-Instruct'],
      defaultModel: 'deepseek-ai/DeepSeek-V3',
      placeholder: 'sk-xxxxxxxxxxxxxxxx（硅基流动 API Key）',
      hint: '国内直连、浏览器跨域友好，支持 DeepSeek-V3 / R1 与通义千问。'
    },
    custom: {
      name: '自定义 OpenAI 兼容接口',
      type: 'openai',
      baseUrl: '',
      models: [],
      defaultModel: '',
      placeholder: '你的 API Key（本地 Ollama 可留空或填 ollama）',
      hint: '支持阿里云百炼、OpenRouter、中转站或本机 Ollama（http://localhost:11434/v1/chat/completions）。'
    }
  };

  var WEB_TARGETS = {
    gemini: {
      name: 'Gemini 网页版',
      short: 'Gemini',
      url: 'https://gemini.google.com/app',
      supportsQuery: false
    },
    deepseek: {
      name: 'DeepSeek 网页版',
      short: 'DeepSeek',
      url: 'https://chat.deepseek.com/',
      supportsQuery: false
    },
    chatgpt: {
      name: 'ChatGPT 网页版',
      short: 'ChatGPT',
      url: 'https://chatgpt.com/',
      supportsQuery: true,
      buildUrl: function (prompt) {
        if (prompt.length <= 1500) {
          return 'https://chatgpt.com/?q=' + encodeURIComponent(prompt);
        }
        return 'https://chatgpt.com/';
      }
    },
    kimi: {
      name: 'Kimi 网页版',
      short: 'Kimi',
      url: 'https://www.kimi.com/',
      supportsQuery: false
    }
  };

  var cfg = loadCfg();
  var isOpen = false;
  var showSettings = false;
  var includeCtx = true;
  var messages = []; // { id, role: 'user'|'assistant'|'web', text, thinking, tag, promptText, webTarget, error, streaming }
  var abortCtrl = null;
  var webPopupRef = null;
  var currentSelectionText = '';
  var currentSelectionSnippet = '';
  var isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  var pasteShortcut = isMac ? '⌘V' : 'Ctrl+V';

  function defaultCfg() {
    return {
      mode: 'web', // 'web' | 'api'
      provider: 'deepseek',
      apiKey: '',
      baseUrl: PROVIDERS.deepseek.baseUrl,
      model: PROVIDERS.deepseek.defaultModel,
      webTarget: 'gemini',
      autoPopup: true
    };
  }

  function loadCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (!raw) return defaultCfg();
      var parsed = JSON.parse(raw);
      var merged = Object.assign(defaultCfg(), parsed);
      if (!PROVIDERS[merged.provider]) merged.provider = 'deepseek';
      if (!WEB_TARGETS[merged.webTarget]) merged.webTarget = 'gemini';
      return merged;
    } catch (e) {
      return defaultCfg();
    }
  }

  function saveCfg() {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    if (window.ExamSprint && typeof window.ExamSprint.showToast === 'function') {
      window.ExamSprint.showToast(msg);
      return;
    }
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(function () { t.classList.add('hidden'); }, 2200);
  }

  function getAppContext() {
    if (window.ExamSprint && typeof window.ExamSprint.getContext === 'function') {
      return window.ExamSprint.getContext() || {};
    }
    var nameEl = document.getElementById('topbar-course-name');
    return { courseName: nameEl ? nameEl.textContent : '期末复习' };
  }

  function formatContextLabel(ctx) {
    if (!ctx || !ctx.courseName) return '当前科目';
    var parts = [ctx.courseName];
    if (ctx.tab === 'lessons' && ctx.lessonTitle) parts.push(ctx.lessonTitle);
    else if (ctx.tab === 'labs' && ctx.labTitle) parts.push('实操 · ' + ctx.labTitle);
    else if (ctx.tab === 'practice') parts.push('刷题/简答');
    else if (ctx.tab === 'glossary') parts.push('术语词典');
    return parts.join(' · ');
  }

  // 轻量级安全 Markdown 渲染（零依赖；白名单支持 <details>/<summary> 折叠答案与 --- 分隔线）
  function renderMarkdownBody(text, codeBlocks) {
    var lines = String(text || '').split('\n');
    var out = [];
    var inUl = false;
    var inOl = false;

    function closeLists() {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (inOl) { out.push('</ol>'); inOl = false; }
    }

    function inlineFmt(s) {
      var escaped = esc(s);
      escaped = escaped.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
      escaped = escaped.replace(/`([^`]+)`/g, '<code class="ai-inline-code">$1</code>');
      escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      escaped = escaped.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
      return escaped;
    }

    lines.forEach(function (rawLine) {
      var line = rawLine.trimEnd();
      var trimmed = line.trim();

      if (/^@@(?:CODEBLOCK|DETAILS)_(\d+)@@$/.test(trimmed)) {
        closeLists();
        out.push(trimmed);
        return;
      }
      if (!trimmed) {
        closeLists();
        return;
      }
      if (/^([-*_])\1{2,}$/.test(trimmed)) {
        closeLists();
        out.push('<hr class="ai-md-hr" />');
        return;
      }
      var hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        closeLists();
        var level = Math.min(4, hMatch[1].length + 1);
        out.push('<h' + level + ' class="ai-md-h">' + inlineFmt(hMatch[2]) + '</h' + level + '>');
        return;
      }
      var ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (inOl) { out.push('</ol>'); inOl = false; }
        if (!inUl) { out.push('<ul class="ai-md-list">'); inUl = true; }
        out.push('<li>' + inlineFmt(ulMatch[1]) + '</li>');
        return;
      }
      var olMatch = trimmed.match(/^\d+[.)、]\s+(.+)$/);
      if (olMatch) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (!inOl) { out.push('<ol class="ai-md-list">'); inOl = true; }
        out.push('<li>' + inlineFmt(olMatch[1]) + '</li>');
        return;
      }
      if (/^>\s?/.test(trimmed)) {
        closeLists();
        out.push('<blockquote class="ai-md-quote">' + inlineFmt(trimmed.replace(/^>\s?/, '')) + '</blockquote>');
        return;
      }
      closeLists();
      out.push('<p class="ai-md-p">' + inlineFmt(trimmed) + '</p>');
    });
    closeLists();

    var html = out.join('');
    html = html.replace(/@@CODEBLOCK_(\d+)@@/g, function (_, idx) {
      return codeBlocks[parseInt(idx, 10)] || '';
    });
    return html;
  }

  function renderMarkdown(md) {
    var text = String(md || '');
    if (!text) return '';

    // 1. 先提取 fenced code blocks，避免代码块里的 <details> 被解析
    var codeBlocks = [];
    text = text.replace(/```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g, function (_, lang, code) {
      var idx = codeBlocks.length;
      codeBlocks.push('<pre class="ai-code-block"><code>' + esc(code.replace(/\n$/, '')) + '</code></pre>');
      return '\n@@CODEBLOCK_' + idx + '@@\n';
    });

    // 2. 白名单解析 <details><summary>...</summary>...</details>（含流式未闭合的尾部 <details> 防剧透）
    var detailsBlocks = [];
    function buildDetailsHtml(innerRaw) {
      var summaryText = '👉 点击查看答案与解析';
      var bodyRaw = String(innerRaw || '');
      var sumMatch = bodyRaw.match(/<summary(?:\s[^>]*)?>([\s\S]*?)<\/summary>/i);
      if (sumMatch) {
        summaryText = sumMatch[1].replace(/<[^>]+>/g, '').trim() || summaryText;
        bodyRaw = bodyRaw.replace(sumMatch[0], '');
      } else {
        var partialSum = bodyRaw.match(/<summary(?:\s[^>]*)?>([\s\S]*)$/i);
        if (partialSum) {
          var partialLabel = partialSum[1].replace(/<[^>]+>/g, '').trim();
          if (partialLabel) summaryText = partialLabel;
          bodyRaw = bodyRaw.slice(0, partialSum.index);
        }
      }
      var idx = detailsBlocks.length;
      var innerHtml = renderMarkdownBody(bodyRaw.trim(), codeBlocks);
      detailsBlocks.push(
        '<details class="ai-spoiler">' +
          '<summary>' + esc(summaryText) + '</summary>' +
          '<div class="ai-spoiler-body">' + (innerHtml || '<span class="ai-typing">正在生成解析…</span>') + '</div>' +
        '</details>'
      );
      return '\n@@DETAILS_' + idx + '@@\n';
    }

    text = text.replace(/<details(?:\s[^>]*)?>([\s\S]*?)<\/details>/gi, function (_, inner) {
      return buildDetailsHtml(inner);
    });
    text = text.replace(/<details(?:\s[^>]*)?>([\s\S]*)$/i, function (_, inner) {
      return buildDetailsHtml(inner);
    });

    var html = renderMarkdownBody(text, codeBlocks);
    html = html.replace(/@@DETAILS_(\d+)@@/g, function (_, idx) {
      return detailsBlocks[parseInt(idx, 10)] || '';
    });
    return html;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function openDockedWebWindow(targetKey, promptText) {
    var target = WEB_TARGETS[targetKey] || WEB_TARGETS.gemini;
    var url = (target.supportsQuery && target.buildUrl && promptText)
      ? target.buildUrl(promptText)
      : target.url;

    var availW = window.screen && window.screen.availWidth ? window.screen.availWidth : 1440;
    var availH = window.screen && window.screen.availHeight ? window.screen.availHeight : 900;
    var availLeft = window.screen && typeof window.screen.availLeft === 'number' ? window.screen.availLeft : 0;
    var availTop = window.screen && typeof window.screen.availTop === 'number' ? window.screen.availTop : 0;

    var w = Math.min(560, Math.max(400, Math.round(availW * 0.36)));
    var h = Math.max(620, availH - 48);
    var left = Math.max(availLeft, availLeft + availW - w - 8);
    var top = availTop + 24;

    var features = 'popup=yes,width=' + w + ',height=' + h + ',left=' + left + ',top=' + top + ',resizable=yes,scrollbars=yes';
    try {
      if (webPopupRef && !webPopupRef.closed && !target.supportsQuery) {
        // 如果已有打开的同目标窗口，优先直接聚焦，避免打断当前对话
        try {
          if (webPopupRef.__aiTarget === targetKey) {
            webPopupRef.focus();
            return { ok: true, reused: true, url: url };
          }
        } catch (e) {}
      }
      var win = window.open(url, 'examSprintWebAi', features);
      if (win) {
        try { win.__aiTarget = targetKey; } catch (e) {}
        webPopupRef = win;
        win.focus();
        return { ok: true, reused: false, url: url };
      }
      return { ok: false, blocked: true, url: url };
    } catch (e) {
      return { ok: false, blocked: true, url: url };
    }
  }

  // ================= 构造精准考试提示词 =================
  function buildRichPrompt(question, opts) {
    opts = opts || {};
    var ctx = getAppContext();
    var lines = [];
    if (includeCtx && ctx.courseName) {
      var scope = '我现在正在复习大学期末考试《' + ctx.courseName + '》';
      if (ctx.tab === 'lessons' && ctx.lessonTitle) scope += '（当前章节：' + ctx.lessonTitle + '）';
      else if (ctx.tab === 'labs' && ctx.labTitle) scope += '（当前练习：' + ctx.labTitle + '）';
      lines.push(scope + '。');
    }
    if (opts.termItem) {
      var ti = opts.termItem;
      lines.push('名词：「' + ti.term + (ti.en ? ' / ' + ti.en : '') + '」');
      if (ti.plain) lines.push('教材大白话定义参考：' + String(ti.plain).replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, function (_, a, b) { return b || a; }));
    } else if (opts.selection) {
      lines.push('我选中的原文内容：「' + opts.selection + '」');
      if (opts.snippet && opts.snippet !== opts.selection) {
        lines.push('所在上下文：' + opts.snippet);
      }
    }
    lines.push(question);
    lines.push('请用零基础也能秒懂的大白话分点回答，紧扣期末考点、易错点和记忆技巧，尽量精炼清晰。');
    return lines.join('\n');
  }

  function buildSystemPrompt() {
    var ctx = getAppContext();
    var base = '你是一位擅长大学期末速通辅导的金牌助教。回答要求：\n' +
      '1. 先用一句话大白话讲透本质，再结合期末考点分点展开，避免冗长学术废话；\n' +
      '2. 主动指出考试常见题型（单选/判断/填空/计算/简答）和最容易踩的坑；\n' +
      '3. 适当举一个贴近生活的类比或给一句顺口溜帮助记忆；\n' +
      '4. 公式和代码清晰排版，使用简洁 Markdown；如果出练习题并附带答案解析，务必把答案和解析放在 <details><summary>👉 点击查看答案与解析</summary>...</details> 里折叠起来。';
    if (includeCtx && ctx.courseName) {
      base += '\n\n当前学生正在复习的科目：《' + ctx.courseName + '》';
      if (ctx.lessonTitle) base += '，当前章节：' + ctx.lessonTitle;
      else if (ctx.labTitle) base += '，当前实操模块：' + ctx.labTitle;
    }
    return base;
  }

  // ================= 面板开关与 DOM 渲染 =================
  function setOpen(nextOpen, persist) {
    isOpen = !!nextOpen;
    document.body.classList.toggle('ai-open', isOpen);
    var drawer = document.getElementById('ai-drawer');
    var backdrop = document.getElementById('ai-mobile-backdrop');
    var toggleBtn = document.getElementById('btn-ai-toggle');
    if (drawer) drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    if (backdrop) backdrop.classList.toggle('hidden', !isOpen);
    if (toggleBtn) {
      toggleBtn.classList.toggle('active', isOpen);
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }
    if (persist !== false) {
      try { localStorage.setItem(OPEN_KEY, isOpen ? '1' : '0'); } catch (e) {}
    }
    if (isOpen) {
      updateContextBadge();
    }
  }

  function updateContextBadge() {
    var el = document.getElementById('ai-ctx-label');
    if (el) el.textContent = formatContextLabel(getAppContext());
    if (!messages.length) {
      var feed = document.getElementById('ai-feed');
      if (feed) feed.innerHTML = renderMessagesHtml();
    }
  }

  function getStatusLabel() {
    if (cfg.mode === 'web') {
      var wt = WEB_TARGETS[cfg.webTarget] || WEB_TARGETS.gemini;
      return wt.short + ' 网页联动';
    }
    var p = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;
    if (!cfg.apiKey && cfg.provider !== 'custom') return p.name + ' · 未填 Key';
    return (cfg.model || p.defaultModel || p.name);
  }

  function renderSettingsHtml() {
    if (!showSettings) return '';
    if (cfg.mode === 'web') {
      var optsHtml = Object.keys(WEB_TARGETS).map(function (k) {
        var t = WEB_TARGETS[k];
        return '<button type="button" class="ai-chip ' + (cfg.webTarget === k ? 'active' : '') + '" data-ai-web-target="' + k + '">' + esc(t.name) + '</button>';
      }).join('');
      return '<div class="ai-settings-panel">' +
        '<div class="ai-settings-title">🌐 网页版联动设置（零配置 · 免费）</div>' +
        '<div class="ai-field-label">选择要唤起的网页版 AI</div>' +
        '<div class="ai-chip-row">' + optsHtml + '</div>' +
        '<label class="ai-check-row">' +
          '<input type="checkbox" id="ai-auto-popup" ' + (cfg.autoPopup ? 'checked' : '') + ' />' +
          '<span>提问时自动在屏幕右侧弹出并排小窗</span>' +
        '</label>' +
        '<div class="ai-privacy-note">💡 原理：网页版 Gemini 等站点禁止 iframe 内嵌，所以点击名词或划词时会自动把带上下文的提问词复制到剪贴板，并在右侧对齐打开独立小窗，切过去按 <strong>' + pasteShortcut + ' + 回车</strong> 即可。</div>' +
      '</div>';
    }

    var prov = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;
    var provOptions = Object.keys(PROVIDERS).map(function (k) {
      return '<option value="' + k + '" ' + (cfg.provider === k ? 'selected' : '') + '>' + esc(PROVIDERS[k].name) + '</option>';
    }).join('');

    var modelSuggestions = prov.models && prov.models.length
      ? '<div class="ai-chip-row" style="margin-top:6px;">' + prov.models.map(function (m) {
          return '<button type="button" class="ai-chip ' + (cfg.model === m ? 'active' : '') + '" data-ai-pick-model="' + esc(m) + '">' + esc(m) + '</button>';
        }).join('') + '</div>'
      : '';

    return '<div class="ai-settings-panel">' +
      '<div class="ai-settings-title">🔑 本机独享 API Key 设置</div>' +
      '<div class="ai-privacy-note ok">🔒 <strong>仅你自己可用：</strong>API Key 只保存在当前电脑浏览器的 <code>localStorage</code>，绝不会上传到 GitHub 或服务器，其他打开链接的人看不到也用不了你的 Key。</div>' +
      '<div class="ai-field">' +
        '<label class="ai-field-label" for="ai-provider-sel">服务商预设</label>' +
        '<select id="ai-provider-sel" class="ai-input">' + provOptions + '</select>' +
      '</div>' +
      '<div class="ai-field">' +
        '<label class="ai-field-label" for="ai-key-input">API Key（本机私密存储）</label>' +
        '<div class="ai-key-row">' +
          '<input type="password" id="ai-key-input" class="ai-input" autocomplete="off" spellcheck="false" placeholder="' + esc(prov.placeholder) + '" value="' + esc(cfg.apiKey) + '" />' +
          '<button type="button" class="ai-mini-btn" id="ai-key-vis" title="显示/隐藏 Key">👁</button>' +
        '</div>' +
      '</div>' +
      '<div class="ai-field">' +
        '<label class="ai-field-label" for="ai-model-input">模型名称</label>' +
        '<input type="text" id="ai-model-input" class="ai-input" spellcheck="false" placeholder="如 deepseek-chat / gemini-2.5-flash" value="' + esc(cfg.model) + '" />' +
        modelSuggestions +
      '</div>' +
      (cfg.provider === 'custom' || cfg.provider === 'deepseek' || cfg.provider === 'siliconflow' ? (
        '<div class="ai-field">' +
          '<label class="ai-field-label" for="ai-url-input">接口地址 Base URL</label>' +
          '<input type="text" id="ai-url-input" class="ai-input" spellcheck="false" placeholder="https://.../chat/completions" value="' + esc(cfg.baseUrl) + '" />' +
        '</div>'
      ) : '') +
      '<div class="ai-hint-text">' + esc(prov.hint) + '</div>' +
      '<div class="ai-settings-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" id="ai-save-cfg">保存配置</button>' +
        (cfg.apiKey ? '<button type="button" class="btn btn-outline btn-sm" id="ai-clear-key">清除本机 Key</button>' : '') +
      '</div>' +
    '</div>';
  }

  function renderMessagesHtml() {
    if (!messages.length) {
      var ctx = getAppContext();
      var courseName = ctx.courseName || '当前科目';
      return '<div class="ai-empty">' +
        '<div class="ai-empty-badge">' + (cfg.mode === 'api' ? '🔑 本机 API 直连模式' : '🌐 网页并排联动模式') + '</div>' +
        '<h4>随时划词 / 点术语，边学边问</h4>' +
        '<ul class="ai-empty-tips">' +
          '<li><strong>点蓝字术语</strong>：术语弹窗里点「✨ 问 AI 深度讲」</li>' +
          '<li><strong>鼠标划词</strong>：选中任意名词或句子，浮窗一键提问</li>' +
          '<li><strong>填完回车</strong>：填空/计算题按 <code>Enter</code> 自动跳下一空并交卷</li>' +
        '</ul>' +
        (cfg.mode === 'api' && !cfg.apiKey ? (
          '<div class="ai-empty-cta">' +
            '<button type="button" class="btn btn-primary btn-sm" id="ai-open-settings-inline">填入我的 DeepSeek / Gemini Key</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-ai-switch-mode="web">先用免 Key 网页版</button>' +
          '</div>'
        ) : '') +
        '<div class="ai-starter-list">' +
          '<button type="button" class="ai-starter-btn" data-ai-quick="请帮我梳理《' + esc(courseName) + '》当前章节最容易考的 3 个核心考点和避坑点">🔥 帮我抓本讲 Top 3 考点</button>' +
          '<button type="button" class="ai-starter-btn" data-ai-quick="请针对《' + esc(courseName) + '》当前内容，出 2 道期末难度的判断题考考我（先别给答案，等我答完再揭晓）">🎯 出 2 道判断题考考我</button>' +
          '<button type="button" class="ai-starter-btn" data-ai-quick="请用最通俗的生活类比，帮我区分《' + esc(courseName) + '》里最容易混淆的一对核心概念">💡 易混概念大白话对比</button>' +
        '</div>' +
      '</div>';
    }

    return messages.map(function (m) {
      if (m.role === 'user') {
        return '<div class="ai-msg ai-msg-user">' +
          (m.tag ? '<div class="ai-msg-tag">' + esc(m.tag) + '</div>' : '') +
          '<div class="ai-msg-bubble">' + esc(m.text).replace(/\n/g, '<br>') + '</div>' +
        '</div>';
      }

      if (m.role === 'web') {
        var wt = WEB_TARGETS[m.webTarget] || WEB_TARGETS.gemini;
        return '<div class="ai-msg ai-msg-ai">' +
          '<div class="ai-msg-bubble ai-web-card">' +
            '<div class="ai-web-head">' +
              '<span>🌐 ' + esc(wt.name) + ' · ' + (m.copied ? '已自动复制提问词' : '提问词已生成') + '</span>' +
            '</div>' +
            '<div class="ai-web-guide">' +
              (m.popupOk
                ? '右侧小窗已打开/聚焦，切过去按 <strong>' + pasteShortcut + ' + 回车</strong> 即可发问！'
                : '点下方按钮在屏幕右侧打开 ' + esc(wt.short) + ' 小窗，然后按 <strong>' + pasteShortcut + ' + 回车</strong>！') +
            '</div>' +
            '<pre class="ai-prompt-preview">' + esc(m.promptText) + '</pre>' +
            '<div class="ai-msg-actions">' +
              '<button type="button" class="ai-mini-btn" data-ai-copy-msg="' + esc(m.id) + '">📋 复制提问词</button>' +
              '<button type="button" class="ai-mini-btn primary" data-ai-reopen-web="' + esc(m.id) + '">↗ 打开右侧 ' + esc(wt.short) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      }

      // assistant message (API mode)
      var thinkHtml = m.thinking
        ? '<details class="ai-think"><summary>💭 深度思考过程</summary><div class="ai-think-body">' + esc(m.thinking).replace(/\n/g, '<br>') + '</div></details>'
        : '';
      var bodyHtml = m.error
        ? '<div class="ai-err-box">' +
            '<div class="ai-err-title">⚠️ 接口请求未成功</div>' +
            '<div class="ai-err-detail">' + esc(m.error) + '</div>' +
            '<div class="ai-msg-actions" style="margin-top:8px;">' +
              '<button type="button" class="ai-mini-btn primary" data-ai-fallback-web="' + esc(m.id) + '">🌐 改用网页版 ' + esc((WEB_TARGETS[cfg.webTarget] || WEB_TARGETS.gemini).short) + ' 问这题</button>' +
              '<button type="button" class="ai-mini-btn" data-ai-open-cfg="1">⚙️ 检查 API 配置</button>' +
            '</div>' +
          '</div>'
        : (thinkHtml + (m.text ? renderMarkdown(m.text) : '<span class="ai-typing">正在思考…</span>'));

      var actionsHtml = (!m.streaming && !m.error && m.text)
        ? '<div class="ai-msg-actions">' +
            '<button type="button" class="ai-mini-btn" data-ai-copy-msg="' + esc(m.id) + '">📋 复制回答</button>' +
          '</div>'
        : '';

      return '<div class="ai-msg ai-msg-ai" data-msg-id="' + esc(m.id) + '">' +
        '<div class="ai-msg-bubble">' + bodyHtml + actionsHtml + '</div>' +
      '</div>';
    }).join('');
  }

  function renderDrawer() {
    var drawer = document.getElementById('ai-drawer');
    if (!drawer) return;

    var statusEl = document.getElementById('ai-status-pill');
    if (statusEl) statusEl.textContent = getStatusLabel();

    var modeApiBtn = drawer.querySelector('[data-ai-mode="api"]');
    var modeWebBtn = drawer.querySelector('[data-ai-mode="web"]');
    if (modeApiBtn) modeApiBtn.classList.toggle('active', cfg.mode === 'api');
    if (modeWebBtn) modeWebBtn.classList.toggle('active', cfg.mode === 'web');

    var settingsWrap = document.getElementById('ai-settings-wrap');
    if (settingsWrap) settingsWrap.innerHTML = renderSettingsHtml();

    var cfgBtn = document.getElementById('ai-btn-cfg');
    if (cfgBtn) cfgBtn.classList.toggle('active', showSettings);

    var feed = document.getElementById('ai-feed');
    if (feed) {
      feed.innerHTML = renderMessagesHtml();
      feed.scrollTop = feed.scrollHeight;
    }

    var sendBtn = document.getElementById('ai-btn-send');
    if (sendBtn) {
      if (abortCtrl) {
        sendBtn.textContent = '停止';
        sendBtn.classList.add('is-stop');
      } else {
        sendBtn.textContent = cfg.mode === 'web' ? '复制并问' : '发送';
        sendBtn.classList.remove('is-stop');
      }
    }

    var inputEl = document.getElementById('ai-input');
    if (inputEl) {
      var wt = WEB_TARGETS[cfg.webTarget] || WEB_TARGETS.gemini;
      inputEl.placeholder = cfg.mode === 'web'
        ? '输入问题（Enter 自动复制并唤起右侧 ' + wt.short + ' 小窗）'
        : '输入问题（Enter 发送，Shift+Enter 换行）';
    }

    updateContextBadge();
  }

  function updateStreamingBubble(msg) {
    var feed = document.getElementById('ai-feed');
    if (!feed) return;
    var node = feed.querySelector('[data-msg-id="' + msg.id + '"] .ai-msg-bubble');
    if (!node) {
      renderDrawer();
      return;
    }
    var thinkHtml = msg.thinking
      ? '<details class="ai-think" open><summary>💭 深度思考过程</summary><div class="ai-think-body">' + esc(msg.thinking).replace(/\n/g, '<br>') + '</div></details>'
      : '';
    node.innerHTML = thinkHtml + (msg.text ? renderMarkdown(msg.text) : '<span class="ai-typing">正在思考…</span>');
    feed.scrollTop = feed.scrollHeight;
  }

  // ================= API 请求（支持 DeepSeek / OpenAI 兼容 & Gemini 原生流式） =================
  function callOpenAICompat(historyMsgs, onDelta, signal) {
    var prov = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;
    var url = (cfg.baseUrl || prov.baseUrl || '').trim();
    if (!url) return Promise.reject(new Error('请先在设置中填写接口地址（Base URL）。'));
    var model = (cfg.model || prov.defaultModel || '').trim();
    if (!model) return Promise.reject(new Error('请先在设置中填写模型名称。'));

    var headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey && cfg.apiKey.trim()) {
      headers['Authorization'] = 'Bearer ' + cfg.apiKey.trim();
    }

    var payload = {
      model: model,
      stream: true,
      messages: [{ role: 'system', content: buildSystemPrompt() }].concat(historyMsgs)
    };

    return fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload),
      signal: signal
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          var detail = t.slice(0, 220);
          try {
            var j = JSON.parse(t);
            if (j.error && j.error.message) detail = j.error.message;
          } catch (e) {}
          throw new Error('HTTP ' + res.status + '：' + detail);
        });
      }
      if (!res.body || !res.body.getReader) {
        return res.json().then(function (j) {
          var c = j.choices && j.choices[0] && j.choices[0].message;
          if (c) onDelta(c.content || '', c.reasoning_content || '');
        });
      }
      var reader = res.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var buffer = '';

      function pump() {
        return reader.read().then(function (chunk) {
          if (chunk.done) return;
          buffer += decoder.decode(chunk.value, { stream: true });
          var lines = buffer.split('\n');
          buffer = lines.pop() || '';
          lines.forEach(function (line) {
            var trimmed = line.trim();
            if (!trimmed || trimmed.indexOf('data:') !== 0) return;
            var dataStr = trimmed.slice(5).trim();
            if (dataStr === '[DONE]') return;
            try {
              var parsed = JSON.parse(dataStr);
              var delta = parsed.choices && parsed.choices[0] && parsed.choices[0].delta;
              if (delta) {
                if (delta.reasoning_content) onDelta('', delta.reasoning_content);
                if (delta.content) onDelta(delta.content, '');
              }
            } catch (e) {}
          });
          return pump();
        });
      }
      return pump();
    });
  }

  function callGeminiNative(historyMsgs, onDelta, signal) {
    var model = (cfg.model || 'gemini-2.5-flash').trim();
    var key = (cfg.apiKey || '').trim();
    if (!key) return Promise.reject(new Error('请先填入你的 Gemini API Key（Google AI Studio 免费获取）。'));

    var endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(model) + ':streamGenerateContent?alt=sse&key=' + encodeURIComponent(key);

    var contents = historyMsgs.map(function (m) {
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      };
    });

    var payload = {
      systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
      contents: contents
    };

    return fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: signal
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          var detail = t.slice(0, 220);
          try {
            var j = JSON.parse(t);
            if (j.error && j.error.message) detail = j.error.message;
          } catch (e) {}
          throw new Error('HTTP ' + res.status + '：' + detail);
        });
      }
      var reader = res.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var buffer = '';

      function pump() {
        return reader.read().then(function (chunk) {
          if (chunk.done) return;
          buffer += decoder.decode(chunk.value, { stream: true });
          var lines = buffer.split('\n');
          buffer = lines.pop() || '';
          lines.forEach(function (line) {
            var trimmed = line.trim();
            if (!trimmed || trimmed.indexOf('data:') !== 0) return;
            var dataStr = trimmed.slice(5).trim();
            try {
              var parsed = JSON.parse(dataStr);
              var parts = parsed.candidates && parsed.candidates[0] &&
                parsed.candidates[0].content && parsed.candidates[0].content.parts;
              if (parts && parts.length) {
                parts.forEach(function (pt) {
                  if (pt.thought && pt.text) onDelta('', pt.text);
                  else if (pt.text) onDelta(pt.text, '');
                });
              }
            } catch (e) {}
          });
          return pump();
        });
      }
      return pump();
    });
  }

  // ================= 核心提问入口 =================
  function sendQuestion(userDisplayText, opts) {
    opts = opts || {};
    var text = String(userDisplayText || '').trim();
    if (!text) return;

    if (!isOpen) setOpen(true);
    var forceWeb = !!opts.forceWeb;
    var modeToUse = forceWeb ? 'web' : cfg.mode;

    var fullPrompt = (opts.termItem || opts.selection)
      ? buildRichPrompt(text, opts)
      : (modeToUse === 'web' ? buildRichPrompt(text, opts) : text);

    // 网页并排联动模式（方案 2）
    if (modeToUse === 'web') {
      var uMsg = {
        id: 'u-' + Date.now(),
        role: 'user',
        text: text,
        tag: opts.tag || ''
      };
      var wMsg = {
        id: 'w-' + Date.now() + '-' + Math.floor(Math.random() * 999),
        role: 'web',
        webTarget: cfg.webTarget,
        promptText: fullPrompt,
        copied: false,
        popupOk: false
      };
      messages.push(uMsg, wMsg);

      // 必须在用户点击同步栈里先打开弹窗，避免被浏览器拦截！
      if (cfg.autoPopup || forceWeb) {
        var popRes = openDockedWebWindow(cfg.webTarget, fullPrompt);
        wMsg.popupOk = popRes.ok;
      }
      copyText(fullPrompt).then(function (copiedOk) {
        wMsg.copied = copiedOk;
        var wt = WEB_TARGETS[cfg.webTarget] || WEB_TARGETS.gemini;
        toast(copiedOk
          ? ('已复制提问词，在右侧 ' + wt.short + ' 按 ' + pasteShortcut + ' 回车即可')
          : '已生成提问词，可点下方按钮复制');
        renderDrawer();
      });
      renderDrawer();
      return;
    }

    // API 直连模式（方案 1）
    if (!cfg.apiKey.trim() && cfg.provider !== 'custom') {
      showSettings = true;
      toast('请先填入你的 API Key（仅存本机浏览器）或切到网页联动模式');
      renderDrawer();
      var kInp = document.getElementById('ai-key-input');
      if (kInp) kInp.focus();
      return;
    }

    if (abortCtrl) {
      try { abortCtrl.abort(); } catch (e) {}
      abortCtrl = null;
    }

    var userMsg = {
      id: 'u-' + Date.now(),
      role: 'user',
      text: text,
      tag: opts.tag || '',
      apiContent: fullPrompt
    };
    var aiMsg = {
      id: 'a-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      role: 'assistant',
      text: '',
      thinking: '',
      promptText: fullPrompt,
      streaming: true,
      error: ''
    };
    messages.push(userMsg, aiMsg);
    showSettings = false;
    renderDrawer();

    // 收集最近 10 轮有效对话上下文
    var apiHistory = [];
    messages.forEach(function (m) {
      if (m.id === aiMsg.id) return;
      if (m.role === 'user') {
        apiHistory.push({ role: 'user', content: m.apiContent || m.text });
      } else if (m.role === 'assistant' && !m.error && m.text) {
        apiHistory.push({ role: 'assistant', content: m.text });
      }
    });
    if (apiHistory.length > 14) apiHistory = apiHistory.slice(apiHistory.length - 14);

    abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var signal = abortCtrl ? abortCtrl.signal : undefined;
    var prov = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;

    var req = prov.type === 'gemini'
      ? callGeminiNative(apiHistory, function (deltaText, deltaThink) {
          if (deltaText) aiMsg.text += deltaText;
          if (deltaThink) aiMsg.thinking += deltaThink;
          updateStreamingBubble(aiMsg);
        }, signal)
      : callOpenAICompat(apiHistory, function (deltaText, deltaThink) {
          if (deltaText) aiMsg.text += deltaText;
          if (deltaThink) aiMsg.thinking += deltaThink;
          updateStreamingBubble(aiMsg);
        }, signal);

    req.then(function () {
      aiMsg.streaming = false;
      abortCtrl = null;
      if (!aiMsg.text && !aiMsg.error) aiMsg.text = '（模型未返回文本内容）';
      renderDrawer();
    }).catch(function (err) {
      aiMsg.streaming = false;
      abortCtrl = null;
      if (err && err.name === 'AbortError') {
        if (!aiMsg.text) aiMsg.text = '（已手动停止生成）';
      } else {
        var msg = (err && err.message) ? err.message : String(err || '请求失败');
        if (/Failed to fetch|NetworkError|Load failed|CORS/i.test(msg)) {
          msg = '浏览器直连被网络或跨域策略(CORS)拦截（' + msg + '）。可点下方按钮一键用网页版提问，或在设置里切到支持跨域的 Gemini API / 硅基流动 / 中转接口。';
        }
        aiMsg.error = msg;
      }
      renderDrawer();
    });
  }

  // ================= 划词浮窗（Selection Popover） =================
  function hideSelectionPop() {
    var pop = document.getElementById('ai-selection-pop');
    if (pop) pop.classList.add('hidden');
  }

  function showSelectionPopAt(rect) {
    var pop = document.getElementById('ai-selection-pop');
    if (!pop) return;
    pop.classList.remove('hidden');
    var pw = pop.offsetWidth || 300;
    var ph = pop.offsetHeight || 38;
    var left = rect.left + rect.width / 2 - pw / 2;
    var maxLeft = window.innerWidth - pw - 10;
    if (isOpen && window.innerWidth >= 1024) {
      var drawer = document.getElementById('ai-drawer');
      if (drawer) maxLeft = window.innerWidth - drawer.offsetWidth - pw - 12;
    }
    left = Math.max(10, Math.min(maxLeft, left));
    var top = rect.top - ph - 10;
    if (top < 64) top = rect.bottom + 10;
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  }

  function checkSelection() {
    var sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed || !sel.rangeCount) {
      hideSelectionPop();
      return;
    }
    var raw = sel.toString().replace(/\s+/g, ' ').trim();
    if (raw.length < 2 || raw.length > 320) {
      hideSelectionPop();
      return;
    }
    var anchorNode = sel.anchorNode;
    var hostEl = anchorNode && anchorNode.nodeType === 3 ? anchorNode.parentElement : anchorNode;
    if (!hostEl || !hostEl.closest) {
      hideSelectionPop();
      return;
    }
    // 忽略 AI 面板自身、输入框、按钮内文本
    if (hostEl.closest('#ai-drawer') || hostEl.closest('#ai-selection-pop') ||
        hostEl.closest('input, textarea, select')) {
      hideSelectionPop();
      return;
    }
    if (!hostEl.closest('#main-content') && !hostEl.closest('#term-modal-body')) {
      hideSelectionPop();
      return;
    }

    var range = sel.getRangeAt(0);
    var rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      hideSelectionPop();
      return;
    }

    currentSelectionText = raw;
    var block = hostEl.closest('p, li, td, .callout, .card, .drill-cloze-sentence');
    var blockText = block ? block.textContent.replace(/\s+/g, ' ').trim() : '';
    currentSelectionSnippet = blockText.length > 260 ? blockText.slice(0, 260) + '…' : blockText;
    showSelectionPopAt(rect);
  }

  // ================= 外部调用 API（给 engine.js 术语弹窗调用） =================
  function askTerm(termItem, kind) {
    if (!termItem) return;
    if (window.ExamSprint && typeof window.ExamSprint.closeTermModal === 'function') {
      window.ExamSprint.closeTermModal();
    }
    var q = kind === 'quiz'
      ? '请围绕名词「' + termItem.term + '」出 1 道期末真题风格的选择题或判断题考考我：先给出题目和选项，最后务必用 <details><summary>👉 点击查看答案与解析</summary>...</details> 把答案和解析折叠起来。'
      : '请帮我深入讲透「' + termItem.term + '」：核心含义、生活类比、期末怎么考、最容易和哪个概念混淆？';
    sendQuestion(q, {
      termItem: termItem,
      tag: '术语 · ' + termItem.term
    });
  }

  function askSelectionAction(action) {
    var sel = currentSelectionText;
    var snippet = currentSelectionSnippet;
    hideSelectionPop();
    if (window.getSelection) {
      try { window.getSelection().removeAllRanges(); } catch (e) {}
    }
    if (!sel) return;

    var shortTag = '划词 · ' + (sel.length > 18 ? sel.slice(0, 18) + '…' : sel);
    var map = {
      explain: '请用零基础大白话解释我选中的内容「' + sel + '」，并说明它在期末考试中的地位和考点。',
      example: '请为「' + sel + '」举 1–2 个贴近日常生活的具体例子，让我一秒看懂。',
      exam: '「' + sel + '」在期末考试里一般怎么出题（单选/判断/简答/计算）？有哪些常见坑点？顺便出 1 道快测题。',
      memo: '请帮我把「' + sel + '」提炼成考试踩分关键词 + 一句好记的口诀/记忆抓手。',
      web: '请结合期末复习重点，用大白话给我讲透「' + sel + '」，包括核心意思、常见考法和易错坑点。'
    };
    sendQuestion(map[action] || map.explain, {
      selection: sel,
      snippet: snippet,
      tag: shortTag,
      forceWeb: action === 'web'
    });
  }

  // ================= 构建 DOM 与事件绑定 =================
  function mountDom() {
    if (document.getElementById('ai-drawer')) return;

    var backdrop = document.createElement('div');
    backdrop.id = 'ai-mobile-backdrop';
    backdrop.className = 'ai-mobile-backdrop hidden';
    document.body.appendChild(backdrop);

    var drawer = document.createElement('aside');
    drawer.id = 'ai-drawer';
    drawer.className = 'ai-drawer';
    drawer.setAttribute('aria-label', '右侧 AI 速通助教');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML =
      '<div class="ai-head">' +
        '<div class="ai-head-left">' +
          '<span class="ai-head-title">✨ AI 助教</span>' +
          '<span class="ai-status-pill" id="ai-status-pill"></span>' +
        '</div>' +
        '<div class="ai-head-actions">' +
          '<button type="button" class="ai-head-btn" id="ai-btn-cfg" title="API Key 与网页联动设置">⚙️</button>' +
          '<button type="button" class="ai-head-btn" id="ai-btn-clear" title="清空当前对话">🗑</button>' +
          '<button type="button" class="ai-head-btn" id="ai-btn-close" title="收起右侧栏">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="ai-mode-bar">' +
        '<button type="button" class="ai-mode-tab" data-ai-mode="api">🔑 本机 API 直连</button>' +
        '<button type="button" class="ai-mode-tab" data-ai-mode="web">🌐 网页并排小窗</button>' +
      '</div>' +
      '<div id="ai-settings-wrap"></div>' +
      '<div id="ai-feed" class="ai-feed"></div>' +
      '<div class="ai-footer">' +
        '<div class="ai-ctx-row">' +
          '<label class="ai-ctx-toggle">' +
            '<input type="checkbox" id="ai-ctx-chk" checked />' +
            '<span>附带上下文：</span>' +
            '<strong id="ai-ctx-label">当前科目</strong>' +
          '</label>' +
        '</div>' +
        '<div class="ai-composer">' +
          '<textarea id="ai-input" class="ai-textarea" rows="2" placeholder="输入问题…"></textarea>' +
          '<button type="button" class="btn btn-primary btn-sm ai-send-btn" id="ai-btn-send">发送</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(drawer);

    var pop = document.createElement('div');
    pop.id = 'ai-selection-pop';
    pop.className = 'ai-selection-pop hidden';
    pop.setAttribute('role', 'toolbar');
    pop.setAttribute('aria-label', '划词问 AI');
    pop.innerHTML =
      '<button type="button" class="ai-sel-btn primary" data-sel-act="explain">✨ 解释</button>' +
      '<button type="button" class="ai-sel-btn" data-sel-act="example">💡 举例子</button>' +
      '<button type="button" class="ai-sel-btn" data-sel-act="exam">🎯 怎么考</button>' +
      '<button type="button" class="ai-sel-btn" data-sel-act="memo">🧠 帮我背</button>' +
      '<button type="button" class="ai-sel-btn" data-sel-act="web">↗ 网页问</button>';
    document.body.appendChild(pop);

    // 顶栏按钮事件
    var toggleBtn = document.getElementById('btn-ai-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        setOpen(!isOpen);
      });
    }
    backdrop.addEventListener('click', function () { setOpen(false); });

    // 划词浮窗 mousedown 阻止清空选区
    pop.addEventListener('mousedown', function (e) { e.preventDefault(); });
    pop.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-sel-act]');
      if (btn) askSelectionAction(btn.getAttribute('data-sel-act'));
    });

    // 监听全局划词
    document.addEventListener('mouseup', function (e) {
      if (e.target && e.target.closest && e.target.closest('#ai-selection-pop')) return;
      setTimeout(checkSelection, 10);
    });
    document.addEventListener('mousedown', function (e) {
      if (e.target && e.target.closest && e.target.closest('#ai-selection-pop')) return;
      hideSelectionPop();
    });
    window.addEventListener('scroll', hideSelectionPop, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hideSelectionPop();
    });

    // 面板内部事件委托
    drawer.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('#ai-btn-close')) { setOpen(false); return; }
      if (t.closest('#ai-btn-cfg')) {
        showSettings = !showSettings;
        renderDrawer();
        return;
      }
      if (t.closest('#ai-btn-clear')) {
        if (abortCtrl) { try { abortCtrl.abort(); } catch (err) {} abortCtrl = null; }
        messages = [];
        renderDrawer();
        toast('已清空对话');
        return;
      }
      if (t.closest('#ai-open-settings-inline') || t.closest('[data-ai-open-cfg]')) {
        showSettings = true;
        renderDrawer();
        var ki = document.getElementById('ai-key-input');
        if (ki) ki.focus();
        return;
      }

      var modeTab = t.closest('[data-ai-mode]') || t.closest('[data-ai-switch-mode]');
      if (modeTab) {
        var nextMode = modeTab.getAttribute('data-ai-mode') || modeTab.getAttribute('data-ai-switch-mode');
        cfg.mode = nextMode === 'api' ? 'api' : 'web';
        saveCfg();
        if (cfg.mode === 'api' && !cfg.apiKey && cfg.provider !== 'custom') {
          showSettings = true;
        }
        renderDrawer();
        return;
      }

      var webBtn = t.closest('[data-ai-web-target]');
      if (webBtn) {
        cfg.webTarget = webBtn.getAttribute('data-ai-web-target');
        saveCfg();
        renderDrawer();
        toast('已切换为 ' + (WEB_TARGETS[cfg.webTarget] || WEB_TARGETS.gemini).name);
        return;
      }

      var modelChip = t.closest('[data-ai-pick-model]');
      if (modelChip) {
        var mVal = modelChip.getAttribute('data-ai-pick-model');
        var mInp = document.getElementById('ai-model-input');
        if (mInp) mInp.value = mVal;
        cfg.model = mVal;
        saveCfg();
        renderDrawer();
        return;
      }

      if (t.closest('#ai-key-vis')) {
        var keyInp = document.getElementById('ai-key-input');
        if (keyInp) keyInp.type = keyInp.type === 'password' ? 'text' : 'password';
        return;
      }

      if (t.closest('#ai-save-cfg')) {
        var pSel = document.getElementById('ai-provider-sel');
        var kIn = document.getElementById('ai-key-input');
        var mIn = document.getElementById('ai-model-input');
        var uIn = document.getElementById('ai-url-input');
        if (pSel) cfg.provider = pSel.value;
        if (kIn) cfg.apiKey = kIn.value.trim();
        if (mIn) cfg.model = mIn.value.trim() || (PROVIDERS[cfg.provider] || PROVIDERS.deepseek).defaultModel;
        if (uIn) cfg.baseUrl = uIn.value.trim();
        saveCfg();
        showSettings = false;
        renderDrawer();
        toast('配置已保存在本机浏览器');
        return;
      }

      if (t.closest('#ai-clear-key')) {
        cfg.apiKey = '';
        saveCfg();
        renderDrawer();
        toast('已清除本机 API Key');
        return;
      }

      var quickBtn = t.closest('[data-ai-quick]');
      if (quickBtn) {
        sendQuestion(quickBtn.getAttribute('data-ai-quick'));
        return;
      }

      var copyBtn = t.closest('[data-ai-copy-msg]');
      if (copyBtn) {
        var cid = copyBtn.getAttribute('data-ai-copy-msg');
        var found = messages.find(function (m) { return m.id === cid; });
        if (found) {
          var payload = found.role === 'web' ? found.promptText : found.text;
          copyText(payload).then(function () { toast('已复制到剪贴板'); });
        }
        return;
      }

      var reopenBtn = t.closest('[data-ai-reopen-web]');
      if (reopenBtn) {
        var rid = reopenBtn.getAttribute('data-ai-reopen-web');
        var rMsg = messages.find(function (m) { return m.id === rid; });
        if (rMsg) {
          copyText(rMsg.promptText);
          var res = openDockedWebWindow(rMsg.webTarget || cfg.webTarget, rMsg.promptText);
          toast(res.ok ? ('已聚焦右侧窗口，按 ' + pasteShortcut + ' 回车') : '浏览器拦截了弹窗，请允许本站点弹出窗口');
        }
        return;
      }

      var fbWebBtn = t.closest('[data-ai-fallback-web]');
      if (fbWebBtn) {
        var fid = fbWebBtn.getAttribute('data-ai-fallback-web');
        var fMsg = messages.find(function (m) { return m.id === fid; });
        if (fMsg && fMsg.promptText) {
          var pop = openDockedWebWindow(cfg.webTarget, fMsg.promptText);
          copyText(fMsg.promptText).then(function () {
            var wt = WEB_TARGETS[cfg.webTarget] || WEB_TARGETS.gemini;
            toast(pop.ok
              ? ('已复制提问词并打开右侧 ' + wt.short + '，按 ' + pasteShortcut + ' 回车')
              : '已复制提问词，请粘贴到网页版 AI');
          });
        }
        return;
      }

      if (t.closest('#ai-btn-send')) {
        if (abortCtrl) {
          try { abortCtrl.abort(); } catch (err) {}
          abortCtrl = null;
          renderDrawer();
          return;
        }
        var ta = document.getElementById('ai-input');
        if (!ta) return;
        var val = ta.value.trim();
        if (!val) { ta.focus(); return; }
        ta.value = '';
        sendQuestion(val);
      }
    });

    drawer.addEventListener('change', function (e) {
      if (e.target.id === 'ai-provider-sel') {
        var nextProv = e.target.value;
        var spec = PROVIDERS[nextProv] || PROVIDERS.deepseek;
        cfg.provider = nextProv;
        cfg.baseUrl = spec.baseUrl;
        cfg.model = spec.defaultModel;
        saveCfg();
        renderDrawer();
      } else if (e.target.id === 'ai-auto-popup') {
        cfg.autoPopup = !!e.target.checked;
        saveCfg();
      } else if (e.target.id === 'ai-ctx-chk') {
        includeCtx = !!e.target.checked;
      }
    });

    var composerTa = document.getElementById('ai-input');
    if (composerTa) {
      composerTa.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
          e.preventDefault();
          var btn = document.getElementById('ai-btn-send');
          if (btn && !abortCtrl) btn.click();
        }
      });
    }

    // 恢复上次电脑端打开状态（仅宽屏自动恢复，手机端永不自动弹出遮挡）
    try {
      if (window.innerWidth >= 1024 && localStorage.getItem(OPEN_KEY) === '1') {
        setOpen(true, false);
      }
    } catch (e) {}

    renderDrawer();
  }

  window.ExamSprint = window.ExamSprint || {};
  window.ExamSprint.ai = {
    open: function () { setOpen(true); },
    close: function () { setOpen(false); },
    toggle: function () { setOpen(!isOpen); },
    askTerm: askTerm,
    askText: sendQuestion,
    syncContext: updateContextBadge
  };

  window.addEventListener('DOMContentLoaded', mountDom);
})();
