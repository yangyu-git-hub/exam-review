/**
 * 期末速通舱 · 电脑端右侧 API 直连 AI 助教（零外部依赖，纯原生 JS）
 * 支持本机/局域网/Tailscale 自建（Strata / Ollama / LM Studio）及 DeepSeek / Gemini / 硅基流动 / 自定义 OpenAI 兼容接口。
 * 接口地址与 Key 仅存于当前用户浏览器 localStorage，绝不写入代码或上传仓库。
 * 触发方式：顶栏开关、术语弹窗「问 AI / 出考题」、全文划词浮窗（解释 / 举例子 / 怎么考 / 帮我背）。
 */
(function () {
  'use strict';

  var CFG_KEY = 'exam_sprint_ai_cfg_v1';
  var OPEN_KEY = 'exam_sprint_ai_open_v1';
  var HIST_KEY = 'exam_sprint_ai_hist_v1';
  var WIDTH_KEY = 'exam_sprint_ai_width_v1';

  var PROVIDERS = {
    local: {
      name: '自建本地 / Tailscale（Strata · Ollama · LM Studio）',
      short: '自建模型',
      type: 'openai',
      requireKey: false,
      baseUrl: '',
      models: [],
      defaultModel: '',
      urlPlaceholder: '如 http://100.x.x.x:8080/v1 或 https://xxx.ts.net/v1',
      modelPlaceholder: '点「测连并拉取模型」自动识别，或手动输入模型名',
      placeholder: '可留空（未开启接口鉴权时无需填写）',
      hint: '支持 Windows Strata、Ollama、LM Studio、llama.cpp 等 OpenAI 兼容服务；填到 /v1 或 IP:端口 即可，会自动补全 /chat/completions。'
    },
    deepseek: {
      name: 'DeepSeek 官方',
      short: 'DeepSeek',
      type: 'openai',
      requireKey: true,
      baseUrl: 'https://api.deepseek.com/chat/completions',
      models: ['deepseek-chat', 'deepseek-reasoner'],
      defaultModel: 'deepseek-chat',
      urlPlaceholder: 'https://api.deepseek.com/chat/completions',
      modelPlaceholder: '如 deepseek-chat / deepseek-reasoner',
      placeholder: 'sk-xxxxxxxxxxxxxxxx（仅存本机浏览器）',
      hint: 'DeepSeek 官方接口：deepseek-chat 秒回，deepseek-reasoner 带深度思考过程。'
    },
    gemini: {
      name: 'Gemini API (Google AI Studio)',
      short: 'Gemini API',
      type: 'gemini',
      requireKey: true,
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      models: ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-pro'],
      defaultModel: 'gemini-2.5-flash',
      urlPlaceholder: '',
      modelPlaceholder: '如 gemini-2.5-flash',
      placeholder: 'AIzaSy...（Google AI Studio 免费 Key）',
      hint: 'Google AI Studio 提供免费额度，且原生允许浏览器跨域直连。'
    },
    siliconflow: {
      name: '硅基流动 SiliconFlow',
      short: '硅基流动',
      type: 'openai',
      requireKey: true,
      baseUrl: 'https://api.siliconflow.cn/v1/chat/completions',
      models: ['deepseek-ai/DeepSeek-V3', 'deepseek-ai/DeepSeek-R1', 'Qwen/Qwen2.5-7B-Instruct'],
      defaultModel: 'deepseek-ai/DeepSeek-V3',
      urlPlaceholder: 'https://api.siliconflow.cn/v1/chat/completions',
      modelPlaceholder: '如 deepseek-ai/DeepSeek-V3',
      placeholder: 'sk-xxxxxxxxxxxxxxxx（硅基流动 API Key）',
      hint: '国内直连、浏览器跨域友好，支持 DeepSeek-V3 / R1 与通义千问。'
    },
    custom: {
      name: '自定义 OpenAI 兼容接口（中转 / 百炼 / OpenRouter）',
      short: '自定义接口',
      type: 'openai',
      requireKey: false,
      baseUrl: '',
      models: [],
      defaultModel: '',
      urlPlaceholder: 'https://.../v1 或 https://.../v1/chat/completions',
      modelPlaceholder: '输入模型 ID，或点「测连并拉取模型」',
      placeholder: 'API Key（如接口免鉴权可留空）',
      hint: '支持阿里云百炼、OpenRouter、各类中转站或任意 OpenAI 兼容接口，填到 /v1 会自动补全。'
    }
  };

  var EFFORT_LEVELS = [
    { key: 'off', label: 'Off', apiVal: 'none', geminiBudget: 0, desc: '关闭思考 · 极速直出' },
    { key: 'low', label: 'Low', apiVal: 'low', geminiBudget: 1024, desc: '轻量思考 · 兼顾速度' },
    { key: 'high', label: 'High', apiVal: 'high', geminiBudget: 8192, desc: '深度推理 · 推荐解题' },
    { key: 'xhigh', label: 'XHigh', apiVal: 'xhigh', geminiBudget: 24576, desc: '极限思考 · 复杂推导' }
  ];

  function getEffortIndex(key) {
    for (var i = 0; i < EFFORT_LEVELS.length; i++) {
      if (EFFORT_LEVELS[i].key === key) return i;
    }
    return 2; // 默认 High
  }

  function getEffortSpec(key) {
    return EFFORT_LEVELS[getEffortIndex(key)] || EFFORT_LEVELS[2];
  }

  var cfg = loadCfg();
  var isOpen = false;
  var showSettings = false;
  var effortExpanded = false;
  var includeCtx = true;
  var activeCourseKey = '';
  var messages = []; // { id, role: 'user'|'assistant', text, thinking, tag, apiContent, promptText, error, streaming }
  var abortCtrl = null;
  var streamRafId = null;
  var streamPendingMsg = null;
  var currentSelectionText = '';
  var currentSelectionSnippet = '';
  var probeState = { loading: false, ok: null, msg: '', models: [] };

  function loadAllHistory() {
    try {
      var raw = localStorage.getItem(HIST_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveCourseHistory() {
    if (!activeCourseKey) return;
    try {
      var all = loadAllHistory();
      var clean = messages.filter(function (m) { return !m.streaming; }).slice(-24).map(function (m) {
        return {
          id: m.id,
          role: m.role,
          text: m.text || '',
          thinking: m.thinking || '',
          tag: m.tag || '',
          apiContent: m.apiContent && m.apiContent.length <= 12000 ? m.apiContent : undefined,
          error: m.error || ''
        };
      });
      all[activeCourseKey] = clean;
      localStorage.setItem(HIST_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  function loadCourseHistory(courseKey) {
    if (!courseKey) return [];
    var all = loadAllHistory();
    return Array.isArray(all[courseKey]) ? all[courseKey] : [];
  }

  function supportsEffort() {
    if (cfg.provider === 'local' || cfg.provider === 'custom') return true;
    if (cfg.provider === 'gemini') {
      var gm = (cfg.model || PROVIDERS.gemini.defaultModel || '').trim();
      return /gemini-(?:2\.5|3)/i.test(gm);
    }
    return false;
  }

  function defaultCfg() {
    return {
      provider: 'local',
      apiKey: '',
      baseUrl: '',
      model: '',
      reasoningEffort: 'high',
      profiles: {}
    };
  }

  function loadCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (!raw) return defaultCfg();
      var parsed = JSON.parse(raw);
      var merged = Object.assign(defaultCfg(), parsed);
      if (!PROVIDERS[merged.provider]) merged.provider = 'local';
      if (EFFORT_LEVELS.map(function (x) { return x.key; }).indexOf(merged.reasoningEffort) === -1) {
        merged.reasoningEffort = 'high';
      }
      if (!merged.profiles || typeof merged.profiles !== 'object') merged.profiles = {};
      return merged;
    } catch (e) {
      return defaultCfg();
    }
  }

  function saveCfg() {
    try {
      if (!cfg.profiles || typeof cfg.profiles !== 'object') cfg.profiles = {};
      cfg.profiles[cfg.provider] = {
        apiKey: cfg.apiKey || '',
        baseUrl: cfg.baseUrl || '',
        model: cfg.model || ''
      };
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function normalizeOpenAIEndpoints(rawUrl) {
    var s = String(rawUrl || '').trim();
    if (!s) return { chatUrl: '', modelsUrl: '', normalizedBase: '' };
    if (!/^https?:\/\//i.test(s)) {
      s = 'http://' + s;
    }
    s = s.replace(/\/+$/, '');
    var chatUrl = '';
    var modelsUrl = '';
    if (/\/chat\/completions$/i.test(s)) {
      chatUrl = s;
      modelsUrl = s.replace(/\/chat\/completions$/i, '/models');
    } else if (/\/models$/i.test(s)) {
      modelsUrl = s;
      chatUrl = s.replace(/\/models$/i, '/chat/completions');
    } else if (/\/v\d+(?:beta\d*)?$/i.test(s)) {
      chatUrl = s + '/chat/completions';
      modelsUrl = s + '/models';
    } else {
      var hasPath = /^https?:\/\/[^/]+\/.+/i.test(s);
      if (!hasPath) {
        chatUrl = s + '/v1/chat/completions';
        modelsUrl = s + '/v1/models';
      } else {
        chatUrl = s + '/chat/completions';
        modelsUrl = s + '/models';
      }
    }
    return { chatUrl: chatUrl, modelsUrl: modelsUrl, normalizedBase: s };
  }

  function isMixedContentRisk(rawUrl) {
    if (typeof window === 'undefined' || !window.location) return false;
    if (window.location.protocol !== 'https:') return false;
    var s = String(rawUrl || '').trim();
    if (!s) return false;
    if (!/^https?:\/\//i.test(s)) s = 'http://' + s;
    if (!/^http:\/\//i.test(s)) return false;
    return !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(s);
  }

  function isApiReady() {
    var prov = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;
    if (prov.requireKey && !(cfg.apiKey || '').trim()) return false;
    if (prov.type === 'openai') {
      var u = (cfg.baseUrl || prov.baseUrl || '').trim();
      var m = (cfg.model || prov.defaultModel || '').trim();
      if (!u || !m) return false;
    }
    return true;
  }

  function esc(str) {
    if (window.ExamSprint && typeof window.ExamSprint.esc === 'function') return window.ExamSprint.esc(str);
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
    else if (ctx.tab === 'recite') {
      parts.push('背题舱' + (ctx.reciteModeLabel ? ' · ' + ctx.reciteModeLabel : ''));
      if (ctx.reciteEssayTitle) parts.push(ctx.reciteEssayTitle.slice(0, 18) + (ctx.reciteEssayTitle.length > 18 ? '…' : ''));
    }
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
      escaped = escaped.replace(/~~([^~]+)~~/g, '<del>$1</del>');
      escaped = escaped.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
      return escaped;
    }

    function splitTableRow(rowLine) {
      var s = rowLine.trim();
      if (s[0] === '|') s = s.slice(1);
      if (s[s.length - 1] === '|') s = s.slice(0, -1);
      return s.split('|').map(function (c) { return c.trim(); });
    }

    function isTableSep(rowLine) {
      return /^\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?$/.test(rowLine.trim());
    }

    for (var li = 0; li < lines.length; li++) {
      var line = lines[li].trimEnd();
      var trimmed = line.trim();

      if (/^@@(?:CODEBLOCK|DETAILS)_(\d+)@@$/.test(trimmed)) {
        closeLists();
        out.push(trimmed);
        continue;
      }
      if (!trimmed) {
        closeLists();
        continue;
      }
      if (/^([-*_])\1{2,}$/.test(trimmed)) {
        closeLists();
        out.push('<hr class="ai-md-hr" />');
        continue;
      }
      // Markdown 表格
      if (trimmed.indexOf('|') >= 0 && li + 1 < lines.length && isTableSep(lines[li + 1])) {
        closeLists();
        var headers = splitTableRow(trimmed);
        var tbl = '<div class="ai-table-wrap"><table class="ai-md-table"><thead><tr>' +
          headers.map(function (h) { return '<th>' + inlineFmt(h) + '</th>'; }).join('') +
          '</tr></thead><tbody>';
        li += 2;
        while (li < lines.length && lines[li].trim().indexOf('|') >= 0) {
          var cells = splitTableRow(lines[li]);
          tbl += '<tr>' + headers.map(function (_, ci) {
            return '<td>' + inlineFmt(cells[ci] != null ? cells[ci] : '') + '</td>';
          }).join('') + '</tr>';
          li++;
        }
        li -= 1;
        tbl += '</tbody></table></div>';
        out.push(tbl);
        continue;
      }
      var hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        closeLists();
        var level = Math.min(4, hMatch[1].length + 1);
        out.push('<h' + level + ' class="ai-md-h">' + inlineFmt(hMatch[2]) + '</h' + level + '>');
        continue;
      }
      var ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (inOl) { out.push('</ol>'); inOl = false; }
        if (!inUl) { out.push('<ul class="ai-md-list">'); inUl = true; }
        out.push('<li>' + inlineFmt(ulMatch[1]) + '</li>');
        continue;
      }
      var olMatch = trimmed.match(/^\d+[.)、]\s+(.+)$/);
      if (olMatch) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (!inOl) { out.push('<ol class="ai-md-list">'); inOl = true; }
        out.push('<li>' + inlineFmt(olMatch[1]) + '</li>');
        continue;
      }
      if (/^>\s?/.test(trimmed)) {
        closeLists();
        out.push('<blockquote class="ai-md-quote">' + inlineFmt(trimmed.replace(/^>\s?/, '')) + '</blockquote>');
        continue;
      }
      closeLists();
      out.push('<p class="ai-md-p">' + inlineFmt(trimmed) + '</p>');
    }
    closeLists();

    var html = out.join('');
    html = html.replace(/@@CODEBLOCK_(\d+)@@/g, function (_, idx) {
      return codeBlocks[parseInt(idx, 10)] || '';
    });
    return html;
  }

  function detectGradeJsonInfo(text) {
    var raw = String(text || '');
    if (!raw || raw.indexOf('{') < 0) return null;
    if (window.ExamSprint && window.ExamSprint.power && typeof window.ExamSprint.power.parseAiGrade === 'function') {
      return window.ExamSprint.power.parseAiGrade(raw);
    }
    return null;
  }

  function renderMarkdown(md) {
    var text = String(md || '');
    if (!text) return '';

    // 1. 先提取 fenced code blocks，避免代码块里的 <details> 被解析
    var codeBlocks = [];
    text = text.replace(/```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g, function (_, lang, code) {
      var idx = codeBlocks.length;
      var cleanCode = code.replace(/\n$/, '');
      var langLabel = (lang || 'code').trim();
      var isGradeJson = /exam-grade-json/i.test(langLabel) || (/^json$/i.test(langLabel) && /"exam-sprint-grade-v1"|"(?:items|grades|subjective)"\s*:/i.test(cleanCode));
      if (isGradeJson) {
        codeBlocks.push(
          '<details class="ai-grade-raw">' +
            '<summary>🧾 查看结构化批改 JSON（可点下方按钮一键导入成绩页）</summary>' +
            '<div class="ai-code-wrap">' +
              '<div class="ai-code-bar"><span>json</span><button type="button" class="ai-code-copy" data-ai-copy-code="1">复制</button></div>' +
              '<pre class="ai-code-block"><code>' + esc(cleanCode) + '</code></pre>' +
            '</div>' +
          '</details>'
        );
      } else {
        codeBlocks.push(
          '<div class="ai-code-wrap">' +
            '<div class="ai-code-bar"><span>' + esc(langLabel) + '</span><button type="button" class="ai-code-copy" data-ai-copy-code="1">复制</button></div>' +
            '<pre class="ai-code-block"><code>' + esc(cleanCode) + '</code></pre>' +
          '</div>'
        );
      }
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
    if (window.ExamSprint && typeof window.ExamSprint.copyText === 'function') {
      return window.ExamSprint.copyText(text);
    }
    return Promise.resolve(false);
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
      if (ctx.tab === 'recite') {
        base += '，当前位于「沉浸式简答背题舱' + (ctx.reciteModeLabel ? ' · ' + ctx.reciteModeLabel : '') + '」';
        if (ctx.reciteEssayTitle) base += '，正在背诵的题目是：「' + ctx.reciteEssayTitle + '」';
      } else if (ctx.lessonTitle) base += '，当前章节：' + ctx.lessonTitle;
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
    var ctx = getAppContext();
    var el = document.getElementById('ai-ctx-label');
    if (el) el.textContent = formatContextLabel(ctx);
    var nextKey = ctx.courseId || 'default';
    if (!abortCtrl && nextKey !== activeCourseKey) {
      activeCourseKey = nextKey;
      messages = loadCourseHistory(activeCourseKey);
      var feedSw = document.getElementById('ai-feed');
      if (feedSw) {
        feedSw.innerHTML = renderMessagesHtml();
        feedSw.scrollTop = feedSw.scrollHeight;
        updateScrollBottomBtn();
      }
      return;
    }
    if (!messages.length) {
      var feed = document.getElementById('ai-feed');
      if (feed) feed.innerHTML = renderMessagesHtml();
    }
  }

  function getStatusLabel() {
    var p = PROVIDERS[cfg.provider] || PROVIDERS.local;
    if (p.requireKey && !cfg.apiKey.trim()) return (p.short || p.name) + ' · 未填 Key';
    if (p.type === 'openai' && !(cfg.baseUrl || p.baseUrl || '').trim()) return (p.short || p.name) + ' · 未填地址';
    if (p.type === 'openai' && !(cfg.model || p.defaultModel || '').trim()) return (p.short || p.name) + ' · 未填模型';
    return (cfg.model || p.defaultModel || p.short || p.name);
  }

  function renderSettingsHtml() {
    if (!showSettings) return '';
    var prov = PROVIDERS[cfg.provider] || PROVIDERS.local;
    var isSelfHost = (cfg.provider === 'local' || cfg.provider === 'custom');
    var provOptions = Object.keys(PROVIDERS).map(function (k) {
      return '<option value="' + k + '" ' + (cfg.provider === k ? 'selected' : '') + '>' + esc(PROVIDERS[k].name) + '</option>';
    }).join('');

    var mergedModels = [];
    (probeState.models || []).concat(prov.models || []).forEach(function (m) {
      if (m && mergedModels.indexOf(m) === -1) mergedModels.push(m);
    });
    var modelSuggestions = mergedModels.length
      ? '<div class="ai-chip-row" style="margin-top:6px;">' + mergedModels.map(function (m) {
          return '<button type="button" class="ai-chip ' + (cfg.model === m ? 'active' : '') + '" data-ai-pick-model="' + esc(m) + '">' + esc(m) + '</button>';
        }).join('') + '</div>'
      : '';

    var urlFieldHtml = prov.type === 'openai'
      ? '<div class="ai-field">' +
          '<label class="ai-field-label" for="ai-url-input">接口地址 Base URL（支持自动补全 /v1/chat/completions）</label>' +
          '<input type="text" id="ai-url-input" class="ai-input" spellcheck="false" placeholder="' + esc(prov.urlPlaceholder || 'http://100.x.x.x:8080/v1') + '" value="' + esc(cfg.baseUrl) + '" />' +
        '</div>'
      : '';

    var modelFieldHtml = '<div class="ai-field">' +
      '<label class="ai-field-label" for="ai-model-input">模型名称</label>' +
      '<input type="text" id="ai-model-input" class="ai-input" spellcheck="false" placeholder="' + esc(prov.modelPlaceholder || '如 deepseek-chat / Qwen4-35B-A3B') + '" value="' + esc(cfg.model) + '" />' +
      modelSuggestions +
    '</div>';

    var keyFieldHtml = '<div class="ai-field">' +
      '<label class="ai-field-label" for="ai-key-input">' + (prov.requireKey ? 'API Key（本机私密存储）' : 'API Key（可选，免鉴权留空即可）') + '</label>' +
      '<div class="ai-key-row">' +
        '<input type="password" id="ai-key-input" class="ai-input" autocomplete="off" spellcheck="false" placeholder="' + esc(prov.placeholder) + '" value="' + esc(cfg.apiKey) + '" />' +
        '<button type="button" class="ai-mini-btn" id="ai-key-vis" title="显示/隐藏 Key" aria-label="显示或隐藏 API Key">👁</button>' +
      '</div>' +
    '</div>';

    var mixedWarnHtml = (prov.type === 'openai' && isMixedContentRisk(cfg.baseUrl))
      ? '<div class="ai-privacy-note warn">⚠️ <strong>HTTPS 混合内容提示：</strong>当前网页通过 <code>https://</code> 打开，浏览器会拦截访问 <code>http://</code> 的局域网/Tailscale IP。二选一解决：<br>① 直接打开本地离线 HTML 文件（<code>file://</code>）或 <code>http://localhost</code>；<br>② 在 Windows 端执行 <code>tailscale serve --bg http://127.0.0.1:端口</code>，把生成的 <code>https://xxx.ts.net/v1</code> 填在上方即可跨设备直连！</div>'
      : '';

    var probeHtml = probeState.msg
      ? '<div class="ai-probe-status ' + (probeState.loading ? 'loading' : (probeState.ok ? 'ok' : 'err')) + '">' + esc(probeState.msg) + '</div>'
      : '';

    var fieldsOrder = isSelfHost
      ? (urlFieldHtml + modelFieldHtml + keyFieldHtml)
      : (keyFieldHtml + modelFieldHtml + urlFieldHtml);

    return '<div class="ai-settings-panel">' +
      '<div class="ai-settings-title">🔑 本机独享 API 设置（支持远程自建 / Tailscale）</div>' +
      '<div class="ai-privacy-note ok">🔒 <strong>仅你自己可用：</strong>接口地址与 Key 只保存在当前浏览器的 <code>localStorage</code>，绝不上传 GitHub 或服务器。</div>' +
      '<div class="ai-field">' +
        '<label class="ai-field-label" for="ai-provider-sel">服务商预设</label>' +
        '<select id="ai-provider-sel" class="ai-input">' + provOptions + '</select>' +
      '</div>' +
      fieldsOrder +
      mixedWarnHtml +
      probeHtml +
      '<div class="ai-hint-text">' + esc(prov.hint) + '</div>' +
      '<div class="ai-settings-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" id="ai-save-cfg">保存配置</button>' +
        (prov.type === 'openai' ? '<button type="button" class="btn btn-outline btn-sm" id="ai-probe-models"' + (probeState.loading ? ' disabled' : '') + '>' + (probeState.loading ? '检测中…' : '🔍 测连并拉取模型') + '</button>' : '') +
        (cfg.apiKey ? '<button type="button" class="btn btn-outline btn-sm" id="ai-clear-key">清除 Key</button>' : '') +
      '</div>' +
    '</div>';
  }

  function renderMessagesHtml() {
    if (!messages.length) {
      var ctx = getAppContext();
      var courseName = ctx.courseName || '当前科目';
      return '<div class="ai-empty">' +
        '<div class="ai-empty-badge">✨ 本机 API 直连</div>' +
        '<p class="ai-empty-sub">选中正文文字或点击术语即可直接提问</p>' +
        (!isApiReady() ? (
          '<div class="ai-empty-cta">' +
            '<button type="button" class="btn btn-primary btn-sm" id="ai-open-settings-inline">⚙️ 配置 API 接口 / 模型</button>' +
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

      // assistant message (API mode)
      var thinkHtml = m.thinking
        ? '<details class="ai-think"><summary>💭 深度思考过程 · ' + m.thinking.length + ' 字</summary><div class="ai-think-body">' + esc(m.thinking).replace(/\n/g, '<br>') + '</div></details>'
        : '';
      var bodyHtml = m.error
        ? '<div class="ai-err-box">' +
            '<div class="ai-err-title">⚠️ 接口请求未成功</div>' +
            '<div class="ai-err-detail">' + esc(m.error) + '</div>' +
            '<div class="ai-msg-actions" style="margin-top:8px;">' +
              '<button type="button" class="ai-mini-btn primary" data-ai-retry-msg="' + esc(m.id) + '">↻ 重试</button>' +
              '<button type="button" class="ai-mini-btn" data-ai-open-cfg="1">⚙️ 检查 API 配置</button>' +
            '</div>' +
          '</div>'
        : (thinkHtml + (m.text ? renderMarkdown(m.text) : '<span class="ai-typing">正在思考…</span>'));

      var gradeInfo = (!m.streaming && !m.error && m.text) ? detectGradeJsonInfo(m.text) : null;
      var importCardHtml = gradeInfo
        ? '<div class="ai-grade-import-card">' +
            '<div class="ai-grade-import-meta">' +
              '<span class="ai-grade-import-badge">' + (m.gradeImported ? '✓ 已同步至成绩档案' : '✨ 已识别按点批改 JSON') + '</span>' +
              '<span class="ai-grade-import-sub">已批改 ' + gradeInfo.items.length + ' 题' + (gradeInfo.weakPoints && gradeInfo.weakPoints.length ? ' · 诊断 ' + gradeInfo.weakPoints.length + ' 个薄弱点' : '') + '</span>' +
            '</div>' +
            '<button type="button" class="btn ' + (m.gradeImported ? 'btn-soft' : 'btn-primary') + ' btn-sm ai-grade-import-btn" data-ai-import-grade="' + esc(m.id) + '">' + (m.gradeImported ? '📋 查看成绩报告 & 薄弱点 →' : '📊 一键导入成绩单 & 薄弱点 →') + '</button>' +
          '</div>'
        : '';

      var actionsHtml = (!m.streaming && !m.error && m.text)
        ? '<div class="ai-msg-actions">' +
            '<button type="button" class="ai-mini-btn" data-ai-copy-msg="' + esc(m.id) + '">📋 复制回答</button>' +
            '<button type="button" class="ai-mini-btn" data-ai-retry-msg="' + esc(m.id) + '">↻ 重答</button>' +
          '</div>'
        : '';

      return '<div class="ai-msg ai-msg-ai" data-msg-id="' + esc(m.id) + '">' +
        '<div class="ai-msg-bubble">' + bodyHtml + importCardHtml + actionsHtml + '</div>' +
      '</div>';
    }).join('');
  }

  function renderEffortControlHtml() {
    if (!supportsEffort()) return '';
    var idx = getEffortIndex(cfg.reasoningEffort);
    var spec = EFFORT_LEVELS[idx];
    var p = (idx / (EFFORT_LEVELS.length - 1)).toFixed(4);
    if (!effortExpanded) {
      return '<button type="button" class="ai-effort-compact" id="ai-effort-toggle" data-level="' + esc(spec.key) + '" title="点击展开推理等级滑块">' +
        '<span class="ai-effort-compact-left">⚡ 推理等级</span>' +
        '<span class="ai-effort-compact-right"><strong class="ai-effort-val">' + esc(spec.label) + '</strong><span class="ai-effort-desc">' + esc(spec.desc) + '</span><span>▾</span></span>' +
      '</button>';
    }
    var stopsHtml = EFFORT_LEVELS.map(function (lv, i) {
      return '<button type="button" class="ai-effort-stop' + (i === idx ? ' active' : '') + '" data-ai-effort-idx="' + i + '" title="' + esc(lv.desc) + '">' + esc(lv.label) + '</button>';
    }).join('');
    return '<div class="ai-effort-card" id="ai-effort-card" data-level="' + esc(spec.key) + '" style="--p:' + p + '">' +
      '<div class="ai-effort-head">' +
        '<button type="button" class="ai-effort-head-btn" id="ai-effort-toggle"><span class="ai-effort-title">⚡ 推理等级</span><span class="ai-effort-collapse-hint">收起 ▴</span></button>' +
        '<span class="ai-effort-val" id="ai-effort-val">' + esc(spec.label) + '</span>' +
      '</div>' +
      '<div class="ai-effort-slider">' +
        '<div class="ai-effort-track">' +
          '<div class="ai-effort-dots" aria-hidden="true">' +
            '<span></span><span></span><span></span><span></span>' +
          '</div>' +
          '<div class="ai-effort-fill">' +
            '<div class="ai-effort-sparkles" aria-hidden="true"></div>' +
          '</div>' +
        '</div>' +
        '<div class="ai-effort-thumb" aria-hidden="true"></div>' +
        '<input type="range" id="ai-effort-range" class="ai-effort-input" min="0" max="3" step="1" value="' + idx + '" aria-label="推理等级" aria-valuetext="' + esc(spec.label + ' - ' + spec.desc) + '" />' +
      '</div>' +
      '<div class="ai-effort-stops">' + stopsHtml + '</div>' +
    '</div>';
  }

  function syncEffortDom(idx) {
    var clamped = Math.max(0, Math.min(EFFORT_LEVELS.length - 1, parseInt(idx, 10) || 0));
    var spec = EFFORT_LEVELS[clamped];
    var p = (clamped / (EFFORT_LEVELS.length - 1)).toFixed(4);
    var card = document.getElementById('ai-effort-card');
    if (card) {
      card.setAttribute('data-level', spec.key);
      card.style.setProperty('--p', p);
    }
    var valEl = document.getElementById('ai-effort-val');
    if (valEl) valEl.textContent = spec.label;
    var rangeEl = document.getElementById('ai-effort-range');
    if (rangeEl) {
      if (String(rangeEl.value) !== String(clamped)) rangeEl.value = String(clamped);
      rangeEl.setAttribute('aria-valuetext', spec.label + ' - ' + spec.desc);
    }
    if (card) {
      var btns = card.querySelectorAll('[data-ai-effort-idx]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', i === clamped);
      }
    }
    return spec;
  }

  function updateScrollBottomBtn() {
    var feed = document.getElementById('ai-feed');
    var btn = document.getElementById('ai-scroll-bottom-btn');
    if (!feed || !btn) return;
    var gap = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
    var show = messages.length > 0 && gap > 44;
    btn.classList.toggle('hidden', !show);
  }

  function renderDrawer(opts) {
    opts = opts || {};
    var drawer = document.getElementById('ai-drawer');
    if (!drawer) return;

    var statusEl = document.getElementById('ai-status-pill');
    if (statusEl) statusEl.textContent = getStatusLabel();

    var settingsWrap = document.getElementById('ai-settings-wrap');
    if (settingsWrap) settingsWrap.innerHTML = renderSettingsHtml();

    var effortWrap = document.getElementById('ai-effort-wrap');
    if (effortWrap) effortWrap.innerHTML = renderEffortControlHtml();

    var cfgBtn = document.getElementById('ai-btn-cfg');
    if (cfgBtn) cfgBtn.classList.toggle('active', showSettings);

    var feed = document.getElementById('ai-feed');
    if (feed) {
      var prevScrollTop = feed.scrollTop;
      feed.innerHTML = renderMessagesHtml();
      if (opts.scrollToBottom) {
        feed.scrollTop = feed.scrollHeight;
      } else {
        feed.scrollTop = prevScrollTop;
      }
      updateScrollBottomBtn();
    }

    var sendBtn = document.getElementById('ai-btn-send');
    if (sendBtn) {
      if (abortCtrl) {
        sendBtn.textContent = '停止';
        sendBtn.classList.add('is-stop');
      } else {
        sendBtn.textContent = '发送';
        sendBtn.classList.remove('is-stop');
      }
    }

    var inputEl = document.getElementById('ai-input');
    if (inputEl) {
      inputEl.placeholder = '输入问题（Enter 发送，Shift+Enter 换行）';
    }

    updateContextBadge();
  }

  function flushStreamingBubble() {
    streamRafId = null;
    var msg = streamPendingMsg;
    streamPendingMsg = null;
    if (!msg) return;
    var feed = document.getElementById('ai-feed');
    if (!feed) return;
    var node = feed.querySelector('[data-msg-id="' + msg.id + '"] .ai-msg-bubble');
    if (!node) {
      renderDrawer();
      return;
    }
    var prevScrollTop = feed.scrollTop;
    var wasNearBottom = (feed.scrollHeight - feed.scrollTop - feed.clientHeight) <= 64;
    var oldThink = node.querySelector('.ai-think');
    var thinkOpenAttr = (!oldThink || oldThink.open) ? ' open' : '';
    var thinkHtml = msg.thinking
      ? '<details class="ai-think"' + thinkOpenAttr + '><summary>💭 深度思考过程 · ' + msg.thinking.length + ' 字</summary><div class="ai-think-body">' + esc(msg.thinking).replace(/\n/g, '<br>') + '</div></details>'
      : '';
    node.innerHTML = thinkHtml + (msg.text ? renderMarkdown(msg.text) : '<span class="ai-typing">正在思考…</span>');
    // 智能跟随：用户在底部附近则顺滑跟踪新输出；若已向上翻阅历史则保持位置不打断
    if (wasNearBottom) {
      feed.scrollTop = feed.scrollHeight;
    } else if (feed.scrollTop !== prevScrollTop) {
      feed.scrollTop = prevScrollTop;
    }
    updateScrollBottomBtn();
  }

  function updateStreamingBubble(msg) {
    streamPendingMsg = msg;
    if (!streamRafId) {
      streamRafId = requestAnimationFrame(flushStreamingBubble);
    }
  }

  // ================= API 请求（支持 Strata/Ollama/DeepSeek 等 OpenAI 兼容 & Gemini 原生流式） =================
  function createThinkSplitter(onDelta) {
    var inThink = false;
    var pending = '';
    var OPEN_TAG = '<think>';
    var CLOSE_TAG = '</think>';

    function partialSuffixLen(str, tag) {
      var max = Math.min(str.length, tag.length - 1);
      for (var k = max; k >= 1; k--) {
        if (str.slice(-k).toLowerCase() === tag.slice(0, k)) return k;
      }
      return 0;
    }

    function push(chunk) {
      if (!chunk) return;
      pending += chunk;
      while (pending.length) {
        var lower = pending.toLowerCase();
        if (!inThink) {
          var openIdx = lower.indexOf(OPEN_TAG);
          if (openIdx !== -1) {
            if (openIdx > 0) onDelta(pending.slice(0, openIdx), '');
            pending = pending.slice(openIdx + OPEN_TAG.length);
            inThink = true;
            continue;
          }
          var keepOpen = partialSuffixLen(pending, OPEN_TAG);
          var safeText = pending.slice(0, pending.length - keepOpen);
          if (safeText) onDelta(safeText, '');
          pending = pending.slice(pending.length - keepOpen);
          break;
        } else {
          var closeIdx = lower.indexOf(CLOSE_TAG);
          if (closeIdx !== -1) {
            if (closeIdx > 0) onDelta('', pending.slice(0, closeIdx));
            pending = pending.slice(closeIdx + CLOSE_TAG.length);
            inThink = false;
            continue;
          }
          var keepClose = partialSuffixLen(pending, CLOSE_TAG);
          var safeThink = pending.slice(0, pending.length - keepClose);
          if (safeThink) onDelta('', safeThink);
          pending = pending.slice(pending.length - keepClose);
          break;
        }
      }
    }

    function flush() {
      if (!pending) return;
      if (inThink) onDelta('', pending);
      else onDelta(pending, '');
      pending = '';
    }

    return { push: push, flush: flush };
  }

  function probeOpenAIModels() {
    var prov = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;
    var rawUrl = (cfg.baseUrl || prov.baseUrl || '').trim();
    if (!rawUrl) {
      probeState = { loading: false, ok: false, msg: '请先填写接口地址 Base URL（如 http://100.x.x.x:8080/v1）', models: [] };
      renderDrawer();
      return;
    }
    var ep = normalizeOpenAIEndpoints(rawUrl);
    if (isMixedContentRisk(rawUrl)) {
      probeState = {
        loading: false,
        ok: false,
        msg: '当前是 HTTPS 网页，浏览器会阻止请求 HTTP 远程 IP。请用本地离线 HTML 打开，或在 Windows 端运行 tailscale serve 启用 https://xxx.ts.net 后再试。',
        models: []
      };
      renderDrawer();
      return;
    }

    probeState = { loading: true, ok: null, msg: '正在连接 ' + ep.modelsUrl + ' …', models: probeState.models || [] };
    renderDrawer();

    var headers = {};
    if (cfg.apiKey && cfg.apiKey.trim()) {
      headers['Authorization'] = 'Bearer ' + cfg.apiKey.trim();
    }
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 8000) : null;

    fetch(ep.modelsUrl, {
      method: 'GET',
      headers: headers,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) {
        return res.text().then(function (t) {
          throw new Error('HTTP ' + res.status + (t ? '：' + t.slice(0, 140) : ''));
        });
      }
      return res.json();
    }).then(function (data) {
      var list = [];
      if (data && Array.isArray(data.data)) {
        data.data.forEach(function (item) {
          var id = item && (item.id || item.name || item.model);
          if (id && list.indexOf(id) === -1) list.push(String(id));
        });
      } else if (data && Array.isArray(data.models)) {
        data.models.forEach(function (item) {
          var id = typeof item === 'string' ? item : (item && (item.id || item.name || item.model));
          if (id && list.indexOf(id) === -1) list.push(String(id));
        });
      }
      if (list.length) {
        if (!cfg.model.trim() || (cfg.provider === 'local' && list.indexOf(cfg.model.trim()) === -1)) {
          cfg.model = list[0];
          saveCfg();
        }
        probeState = {
          loading: false,
          ok: true,
          msg: '✅ 连接成功！检测到 ' + list.length + ' 个模型（当前已选：' + cfg.model + '），点击「保存配置」即可开问。',
          models: list
        };
      } else {
        probeState = {
          loading: false,
          ok: true,
          msg: '✅ 接口已连通，但未返回模型列表，请手动填写模型名称。',
          models: []
        };
      }
      renderDrawer();
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      var msg = (err && err.name === 'AbortError')
        ? '连接超时（8 秒无响应）：请确认 Tailscale 已连上且 Windows 端 Strata 端口正确/防火墙已放行。'
        : ((err && err.message) ? err.message : String(err || '连接失败'));
      if (/Failed to fetch|NetworkError|Load failed|CORS/i.test(msg)) {
        msg = '无法直连 ' + ep.modelsUrl + '（可能被跨域 CORS / 防火墙拦截，或 Tailscale/端口未通）。请确认 Strata 已开启局域网共享与 CORS，且端口正确。';
      }
      probeState = { loading: false, ok: false, msg: '❌ ' + msg, models: [] };
      renderDrawer();
    });
  }

  function callOpenAICompat(historyMsgs, onDelta, signal) {
    var prov = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;
    var rawUrl = (cfg.baseUrl || prov.baseUrl || '').trim();
    if (!rawUrl) return Promise.reject(new Error('请先在设置中填写接口地址（Base URL）。'));
    var ep = normalizeOpenAIEndpoints(rawUrl);
    var url = ep.chatUrl;
    var model = (cfg.model || prov.defaultModel || '').trim();
    if (!model) return Promise.reject(new Error('请先在设置中填写模型名称（或点「测连并拉取模型」自动识别）。'));

    var headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey && cfg.apiKey.trim()) {
      headers['Authorization'] = 'Bearer ' + cfg.apiKey.trim();
    }

    var effortSpec = getEffortSpec(cfg.reasoningEffort);
    var attachEffort = (cfg.provider === 'local' || cfg.provider === 'custom');

    function doRequest(withEffort) {
      var payload = {
        model: model,
        stream: true,
        messages: [{ role: 'system', content: buildSystemPrompt() }].concat(historyMsgs)
      };
      if (withEffort && effortSpec && effortSpec.apiVal) {
        payload.reasoning_effort = effortSpec.apiVal;
      }

      var splitter = createThinkSplitter(onDelta);

      return fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
        signal: signal
      }).then(function (res) {
        if (!res.ok) {
          return res.text().then(function (t) {
            // 若个别非推理兼容接口不认识 reasoning_effort，则自动降级重试一次
            if (withEffort && (res.status === 400 || res.status === 422) && /reasoning_effort|extra_forbidden|unrecognized|unknown field/i.test(t)) {
              return doRequest(false);
            }
            var detail = t.slice(0, 220);
            try {
              var j = JSON.parse(t);
              if (j.error && j.error.message) detail = j.error.message;
            } catch (e) {}
            throw new Error('HTTP ' + res.status + '：' + detail);
          });
        }
        var ct = (res.headers && res.headers.get('content-type')) || '';
        if (!res.body || !res.body.getReader || /application\/json/i.test(ct)) {
          return res.json().then(function (j) {
            var c = j.choices && j.choices[0] && j.choices[0].message;
            if (c) {
              if (c.reasoning_content || c.reasoning) onDelta('', c.reasoning_content || c.reasoning);
              if (c.content) {
                splitter.push(c.content);
                splitter.flush();
              }
            }
          });
        }
        var reader = res.body.getReader();
        var decoder = new TextDecoder('utf-8');
        var buffer = '';

        function pump() {
          return reader.read().then(function (chunk) {
            if (chunk.done) {
              splitter.flush();
              return;
            }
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
                  var reasonChunk = delta.reasoning_content || delta.reasoning;
                  if (reasonChunk) onDelta('', reasonChunk);
                  if (delta.content) splitter.push(delta.content);
                }
              } catch (e) {}
            });
            return pump();
          });
        }
        return pump();
      });
    }

    return doRequest(attachEffort);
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
    if (/gemini-(?:2\.5|3)/i.test(model)) {
      var effortSpec = getEffortSpec(cfg.reasoningEffort);
      var budget = effortSpec.geminiBudget;
      if (/pro/i.test(model) && budget === 0) budget = 128;
      payload.generationConfig = {
        thinkingConfig: { thinkingBudget: budget }
      };
    }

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

  function openSettingsPanel() {
    if (!isOpen) setOpen(true);
    showSettings = true;
    var curProv = PROVIDERS[cfg.provider] || PROVIDERS.local;
    renderDrawer();
    var focusEl = document.getElementById(
      curProv.requireKey ? 'ai-key-input' : (!cfg.baseUrl.trim() ? 'ai-url-input' : 'ai-model-input')
    );
    if (focusEl) focusEl.focus();
  }

  // ================= 核心提问入口 =================
  function sendQuestion(userDisplayText, opts) {
    opts = opts || {};
    var text = String(userDisplayText || '').trim();
    if (!text) return;

    var fullPrompt = (opts.termItem || opts.selection)
      ? buildRichPrompt(text, opts)
      : text;

    // API 直连模式
    if (!isApiReady()) {
      if (!isOpen) setOpen(true);
      showSettings = true;
      var curProv = PROVIDERS[cfg.provider] || PROVIDERS.local;
      toast(curProv.requireKey
        ? '请先填入你的 API Key（支持内置 DeepSeek / Gemini / 硅基流动，仅存本机）'
        : '请先填写接口地址和模型名称（可点「测连并拉取模型」自动填入）');
      renderDrawer();
      var focusEl = document.getElementById(
        curProv.requireKey ? 'ai-key-input' : (!cfg.baseUrl.trim() ? 'ai-url-input' : 'ai-model-input')
      );
      if (focusEl) focusEl.focus();
      if (typeof opts.onComplete === 'function') opts.onComplete('', 'not_ready');
      return;
    }

    var keepClosedOnMobile = !!(opts.silentDrawerOnMobile && window.innerWidth < 1024);
    if (!isOpen && !keepClosedOnMobile) setOpen(true);

    if (abortCtrl) {
      try { abortCtrl.abort(); } catch (e) {}
      abortCtrl = null;
    }

    var userMsg = {
      id: 'u-' + Date.now(),
      role: 'user',
      text: opts.displayText || text,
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
      error: '',
      _onProgress: typeof opts.onProgress === 'function' ? opts.onProgress : null,
      _onComplete: typeof opts.onComplete === 'function' ? opts.onComplete : null
    };
    messages.push(userMsg, aiMsg);
    showSettings = false;
    runAiCompletion(aiMsg);
  }

  function runAiCompletion(aiMsg) {
    renderDrawer({ scrollToBottom: true });

    // 收集最近 7 轮有效对话上下文（仅截止到当前 aiMsg 之前）
    var apiHistory = [];
    for (var mi = 0; mi < messages.length; mi++) {
      var m = messages[mi];
      if (m.id === aiMsg.id) break;
      if (m.role === 'user') {
        apiHistory.push({ role: 'user', content: m.apiContent || m.text });
      } else if (m.role === 'assistant' && !m.error && m.text) {
        apiHistory.push({ role: 'assistant', content: m.text });
      }
    }
    if (apiHistory.length > 14) apiHistory = apiHistory.slice(apiHistory.length - 14);

    abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var signal = abortCtrl ? abortCtrl.signal : undefined;
    var prov = PROVIDERS[cfg.provider] || PROVIDERS.deepseek;

    var req = prov.type === 'gemini'
      ? callGeminiNative(apiHistory, function (deltaText, deltaThink) {
          if (deltaText) aiMsg.text += deltaText;
          if (deltaThink) aiMsg.thinking += deltaThink;
          if (aiMsg._onProgress) { try { aiMsg._onProgress(aiMsg.text.length, aiMsg.thinking.length); } catch (e) {} }
          updateStreamingBubble(aiMsg);
        }, signal)
      : callOpenAICompat(apiHistory, function (deltaText, deltaThink) {
          if (deltaText) aiMsg.text += deltaText;
          if (deltaThink) aiMsg.thinking += deltaThink;
          if (aiMsg._onProgress) { try { aiMsg._onProgress(aiMsg.text.length, aiMsg.thinking.length); } catch (e) {} }
          updateStreamingBubble(aiMsg);
        }, signal);

    req.then(function () {
      if (streamRafId) { cancelAnimationFrame(streamRafId); streamRafId = null; streamPendingMsg = null; }
      aiMsg.streaming = false;
      abortCtrl = null;
      if (!aiMsg.text && !aiMsg.error) aiMsg.text = '（模型未返回文本内容）';
      if (aiMsg._onComplete) {
        var doneCb = aiMsg._onComplete;
        aiMsg._onComplete = null;
        aiMsg._onProgress = null;
        try {
          var autoImported = doneCb(aiMsg.text, '');
          if (autoImported) aiMsg.gradeImported = true;
        } catch (e) {}
      }
      saveCourseHistory();
      renderDrawer();
    }).catch(function (err) {
      if (streamRafId) { cancelAnimationFrame(streamRafId); streamRafId = null; streamPendingMsg = null; }
      aiMsg.streaming = false;
      abortCtrl = null;
      if (err && err.name === 'AbortError') {
        if (!aiMsg.text) aiMsg.text = '（已手动停止生成）';
      } else {
        var msg = (err && err.message) ? err.message : String(err || '请求失败');
        if (/Failed to fetch|NetworkError|Load failed|CORS/i.test(msg)) {
          if (isMixedContentRisk(cfg.baseUrl)) {
            msg = '浏览器拦截了 HTTPS 页面对 HTTP 远程地址的请求（Mixed Content）。请改用本地离线 HTML 打开，或在 Windows 端执行 tailscale serve --bg http://127.0.0.1:端口 后填写 https://xxx.ts.net/v1。';
          } else {
            msg = '浏览器直连被网络或跨域策略(CORS)拦截（' + msg + '）。若连接 Strata / Tailscale，请确认 Tailscale 在线、端口正确且服务开启了跨域允许。';
          }
        }
        aiMsg.error = msg;
      }
      if (aiMsg._onComplete) {
        var errCb = aiMsg._onComplete;
        aiMsg._onComplete = null;
        aiMsg._onProgress = null;
        try { errCb(aiMsg.text || '', aiMsg.error || 'cancelled'); } catch (e) {}
      }
      saveCourseHistory();
      renderDrawer();
    });
  }

  function retryAssistantMessage(msgId) {
    if (!isApiReady()) {
      showSettings = true;
      renderDrawer();
      return;
    }
    var idx = messages.findIndex(function (m) { return m.id === msgId; });
    if (idx < 0) return;
    if (abortCtrl) {
      try { abortCtrl.abort(); } catch (e) {}
      abortCtrl = null;
    }
    var aiMsg = messages[idx];
    aiMsg.text = '';
    aiMsg.thinking = '';
    aiMsg.error = '';
    aiMsg.streaming = true;
    runAiCompletion(aiMsg);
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
      memo: '请帮我把「' + sel + '」提炼成考试踩分关键词 + 一句好记的口诀/记忆抓手。'
    };
    sendQuestion(map[action] || map.explain, {
      selection: sel,
      snippet: snippet,
      tag: shortTag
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
      '<div class="ai-resizer" id="ai-resizer" role="separator" aria-orientation="vertical" tabindex="0" aria-label="拖拽或用左右方向键调整 AI 助教宽度" title="拖拽调整右侧栏宽度"></div>' +
      '<div class="ai-head">' +
        '<div class="ai-head-left">' +
          '<span class="ai-head-title">✨ AI 助教</span>' +
          '<span class="ai-status-pill" id="ai-status-pill"></span>' +
        '</div>' +
        '<div class="ai-head-actions">' +
          '<button type="button" class="ai-head-btn" id="ai-btn-cfg" title="API 接口与模型设置" aria-label="API 接口与模型设置">⚙️</button>' +
          '<button type="button" class="ai-head-btn" id="ai-btn-clear" title="清空当前对话" aria-label="清空当前对话">🗑</button>' +
          '<button type="button" class="ai-head-btn" id="ai-btn-close" title="收起右侧栏" aria-label="收起 AI 助教">✕</button>' +
        '</div>' +
      '</div>' +
      '<div id="ai-settings-wrap"></div>' +
      '<div class="ai-feed-wrap">' +
        '<div id="ai-feed" class="ai-feed"></div>' +
        '<button type="button" id="ai-scroll-bottom-btn" class="ai-scroll-bottom-btn hidden" title="滚到最新输出底部">↓ 回到底部</button>' +
      '</div>' +
      '<div class="ai-footer">' +
        '<div id="ai-effort-wrap"></div>' +
        '<div class="ai-ctx-row">' +
          '<label class="ai-ctx-toggle">' +
            '<input type="checkbox" id="ai-ctx-chk" checked />' +
            '<span>附带上下文：</span>' +
            '<strong id="ai-ctx-label">当前科目</strong>' +
          '</label>' +
        '</div>' +
        '<div class="ai-composer">' +
          '<textarea id="ai-input" class="ai-textarea" rows="2" aria-label="向 AI 助教提问" placeholder="输入问题…"></textarea>' +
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
      '<button type="button" class="ai-sel-btn" data-sel-act="memo">🧠 帮我背</button>';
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
    var feedEl = document.getElementById('ai-feed');
    if (feedEl) {
      feedEl.addEventListener('scroll', updateScrollBottomBtn, { passive: true });
    }

    drawer.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('#ai-scroll-bottom-btn')) {
        var f = document.getElementById('ai-feed');
        if (f) {
          f.scrollTo ? f.scrollTo({ top: f.scrollHeight, behavior: 'smooth' }) : (f.scrollTop = f.scrollHeight);
        }
        return;
      }
      if (t.closest('#ai-btn-close')) { setOpen(false); return; }
      if (t.closest('#ai-btn-cfg')) {
        showSettings = !showSettings;
        renderDrawer();
        return;
      }
      if (t.closest('#ai-btn-clear')) {
        if (abortCtrl) { try { abortCtrl.abort(); } catch (err) {} abortCtrl = null; }
        messages = [];
        saveCourseHistory();
        renderDrawer();
        toast('已清空本科目对话');
        return;
      }
      if (t.closest('#ai-effort-toggle')) {
        effortExpanded = !effortExpanded;
        var eWrap = document.getElementById('ai-effort-wrap');
        if (eWrap) eWrap.innerHTML = renderEffortControlHtml();
        return;
      }
      var copyCodeBtn = t.closest('[data-ai-copy-code]');
      if (copyCodeBtn) {
        var wrap = copyCodeBtn.closest('.ai-code-wrap');
        var codeEl = wrap && wrap.querySelector('code');
        if (codeEl) {
          copyText(codeEl.textContent || '').then(function () {
            copyCodeBtn.textContent = '✓ 已复制';
            setTimeout(function () { copyCodeBtn.textContent = '复制'; }, 1400);
          });
        }
        return;
      }
      var importGradeBtn = t.closest('[data-ai-import-grade]');
      if (importGradeBtn) {
        var gid = importGradeBtn.getAttribute('data-ai-import-grade');
        var gMsg = messages.find(function (m) { return m.id === gid; });
        if (gMsg && window.ExamSprint && window.ExamSprint.power && typeof window.ExamSprint.power.importAiGrade === 'function') {
          var res = window.ExamSprint.power.importAiGrade(gMsg.text || '');
          if (res && res.ok) {
            gMsg.gradeImported = true;
            saveCourseHistory();
            renderDrawer();
            if (window.innerWidth < 1024) setOpen(false);
            toast('🎉 已导入成绩单与薄弱点：' + res.scoreLabel + '！');
          } else {
            toast((res && res.error) || '导入失败：请确认 JSON 格式完整');
          }
        }
        return;
      }
      var retryBtn = t.closest('[data-ai-retry-msg]');
      if (retryBtn) {
        retryAssistantMessage(retryBtn.getAttribute('data-ai-retry-msg'));
        return;
      }
      if (t.closest('#ai-open-settings-inline') || t.closest('[data-ai-open-cfg]')) {
        showSettings = true;
        renderDrawer();
        var ki = document.getElementById(
          (cfg.provider === 'local' || cfg.provider === 'custom') ? 'ai-url-input' : 'ai-key-input'
        );
        if (ki) ki.focus();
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

      if (t.closest('#ai-probe-models')) {
        var pSel0 = document.getElementById('ai-provider-sel');
        var kIn0 = document.getElementById('ai-key-input');
        var mIn0 = document.getElementById('ai-model-input');
        var uIn0 = document.getElementById('ai-url-input');
        if (pSel0) cfg.provider = pSel0.value;
        if (kIn0) cfg.apiKey = kIn0.value.trim();
        if (mIn0) cfg.model = mIn0.value.trim();
        if (uIn0) cfg.baseUrl = uIn0.value.trim();
        saveCfg();
        probeOpenAIModels();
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
          copyText(found.text || '').then(function () {
            copyBtn.textContent = '✓ 已复制';
            setTimeout(function () { if (document.body.contains(copyBtn)) copyBtn.textContent = '📋 复制回答'; }, 1400);
            toast('已复制到剪贴板');
          });
        }
        return;
      }

      var effortBtn = t.closest('[data-ai-effort-idx]');
      if (effortBtn) {
        var eIdx = parseInt(effortBtn.getAttribute('data-ai-effort-idx'), 10);
        var eSpec = syncEffortDom(eIdx);
        cfg.reasoningEffort = eSpec.key;
        saveCfg();
        toast('推理等级：' + eSpec.label + '（' + eSpec.desc + '）');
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
        ta.style.height = '';
        sendQuestion(val);
      }
    });

    // 桌面端右侧抽屉左边缘拖拽调宽（指针安全 + 失焦自动清理 + 键盘左右微调）
    try {
      var savedW = parseInt(localStorage.getItem(WIDTH_KEY), 10);
      if (savedW >= 320 && savedW <= 680) {
        document.documentElement.style.setProperty('--ai-pane-w', savedW + 'px');
      }
    } catch (e) {}
    var resizer = document.getElementById('ai-resizer');
    if (resizer) {
      var applyPaneWidth = function (w) {
        var clamped = Math.max(320, Math.min(680, Math.round(w)));
        document.documentElement.style.setProperty('--ai-pane-w', clamped + 'px');
        return clamped;
      };
      var persistPaneWidth = function () {
        try {
          var curW = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--ai-pane-w'), 10);
          if (curW >= 320 && curW <= 680) localStorage.setItem(WIDTH_KEY, String(curW));
        } catch (err) {}
      };
      var dragActive = false;
      var finishDrag = function () {
        if (!dragActive) return;
        dragActive = false;
        drawer.classList.remove('is-resizing');
        document.body.classList.remove('ai-resizing');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', finishDrag);
        window.removeEventListener('pointercancel', finishDrag);
        window.removeEventListener('blur', finishDrag);
        persistPaneWidth();
      };
      var onPointerMove = function (ev) {
        if (!dragActive) return;
        applyPaneWidth(window.innerWidth - ev.clientX);
      };
      resizer.addEventListener('pointerdown', function (e) {
        if (window.innerWidth < 1024) return;
        e.preventDefault();
        dragActive = true;
        drawer.classList.add('is-resizing');
        document.body.classList.add('ai-resizing');
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', finishDrag);
        window.addEventListener('pointercancel', finishDrag);
        window.addEventListener('blur', finishDrag);
      });
      resizer.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var curW = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--ai-pane-w'), 10) || 400;
        applyPaneWidth(curW + (e.key === 'ArrowLeft' ? 24 : -24));
        persistPaneWidth();
      });
    }

    drawer.addEventListener('input', function (e) {
      if (e.target.id === 'ai-effort-range') {
        var spec = syncEffortDom(e.target.value);
        cfg.reasoningEffort = spec.key;
      }
    });

    drawer.addEventListener('change', function (e) {
      if (e.target.id === 'ai-effort-range') {
        var specE = syncEffortDom(e.target.value);
        cfg.reasoningEffort = specE.key;
        saveCfg();
        toast('推理等级：' + specE.label + '（' + specE.desc + '）');
      } else if (e.target.id === 'ai-provider-sel') {
        // 先保存当前 provider 输入，再切换到目标 provider 的历史配置
        var curKey = document.getElementById('ai-key-input');
        var curModel = document.getElementById('ai-model-input');
        var curUrl = document.getElementById('ai-url-input');
        if (curKey) cfg.apiKey = curKey.value.trim();
        if (curModel) cfg.model = curModel.value.trim();
        if (curUrl) cfg.baseUrl = curUrl.value.trim();
        saveCfg();

        var nextProv = e.target.value;
        var spec = PROVIDERS[nextProv] || PROVIDERS.deepseek;
        var saved = (cfg.profiles && cfg.profiles[nextProv]) || null;
        cfg.provider = nextProv;
        cfg.apiKey = saved ? (saved.apiKey || '') : '';
        cfg.baseUrl = (saved && saved.baseUrl) ? saved.baseUrl : spec.baseUrl;
        cfg.model = (saved && saved.model) ? saved.model : spec.defaultModel;
        probeState = { loading: false, ok: null, msg: '', models: [] };
        saveCfg();
        renderDrawer();
      } else if (e.target.id === 'ai-ctx-chk') {
        includeCtx = !!e.target.checked;
      }
    });

    var composerTa = document.getElementById('ai-input');
    if (composerTa) {
      composerTa.addEventListener('input', function () {
        composerTa.style.height = 'auto';
        composerTa.style.height = Math.min(136, Math.max(40, composerTa.scrollHeight)) + 'px';
      });
      composerTa.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
          e.preventDefault();
          var btn = document.getElementById('ai-btn-send');
          if (btn && !abortCtrl) btn.click();
        }
      });
    }

    // 恢复当前科目对话历史与电脑端打开状态（仅宽屏自动恢复，手机端永不自动弹出遮挡）
    var initCtx = getAppContext();
    activeCourseKey = initCtx.courseId || 'default';
    messages = loadCourseHistory(activeCourseKey);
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
    openSettings: openSettingsPanel,
    isReady: isApiReady,
    getStatusLabel: getStatusLabel,
    askTerm: askTerm,
    askText: sendQuestion,
    syncContext: updateContextBadge
  };

  window.addEventListener('DOMContentLoaded', mountDom);
})();
