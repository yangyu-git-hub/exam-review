/**
 * 期末速通舱 · 超级学习工具箱（零外部依赖，纯原生 JS）
 * 1. Cmd/Ctrl+K 全局极速命令面板（跨 5 科检索章节/简答/术语/实操/快捷动作）
 * 2. 考场真机限时模拟考（智能抽题、全科综合卷、倒计时、答题卡、分模块诊断、一键 AI 批改）
 * 3. FSRS 启发式间隔重复术语闪卡（Space 翻面、1-4 评分自适应排期 + 全览切换，简答题走全览清单）
 * 4. 首页 28 天学习热力图 + 连续打卡天数 + 薄弱模块雷达
 */
(function () {
  'use strict';

  var ES = window.ExamSprint = window.ExamSprint || {};

  function esc(str) {
    if (typeof ES.esc === 'function') return ES.esc(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripMarkup(str) {
    return String(str || '')
      .replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, function (_, a, b) { return b || a; })
      .replace(/\[\[([\s\S]+?)\]\]/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isWrittenQuestion(q) {
    return !!(q && (q.kind === 'calc' || q.kind === 'short'));
  }

  function mockHtmlToText(str) {
    return String(str == null ? '' : str)
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(div|p|li|tr)>/gi, '\n')
      .replace(/<li[^>]*>/gi, '- ')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, function (_, a, b) { return b || a; })
      .replace(/\[\[([\s\S]+?)\]\]/g, '$1')
      .replace(/\r/g, '')
      .replace(/\n[ \t]+/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function copyTextToClipboard(text) {
    if (typeof ES.copyText === 'function') return ES.copyText(text);
    return Promise.resolve(false);
  }

  function resolveComboPaper(course) {
    if (!course) return null;
    var availMcq = (course.quizzes || []).length;
    var availCalc = (course.calcQuestions || []).length;
    var availShort = (course.essays || []).length;
    if (course.comboPaper) {
      var c = course.comboPaper;
      var calcN = Math.min(c.calc || 0, availCalc);
      var shortN = Math.min(c.short || 0, availShort);
      var anaN = Array.isArray(c.analysisQuestions) && c.analysisQuestions.length ? 1 : 0;
      if (calcN > 0 || shortN > 0 || anaN > 0) {
        return {
          mcq: Math.min(c.mcq || 15, availMcq),
          calc: calcN,
          short: shortN,
          analysis: anaN,
          minutes: c.minutes || 60
        };
      }
    }
    if (availMcq > 0 && availShort >= 2) {
      return { mcq: Math.min(14, availMcq), calc: 0, short: Math.min(3, availShort), minutes: 35 };
    }
    return null;
  }

  function downloadTextFile(filename, content) {
    var blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function buildShortMockQuestion(e, pts) {
    var title = String(e.title || '')
      .replace(/^(?:简答\s*\d+|矛盾母题\s*\d+(?:（[^）]*）)?|[一二三四五六七导政]+章?(?:重点|必会)\s*\d+(?:（[^）]*）)?)[：:]\s*/, '');
    return {
      id: 'essay-' + e.id,
      essayId: e.id,
      kind: 'short',
      tag: '简答题',
      question: title,
      rawAnswer: String(e.answer || ''),
      referenceAnswer: String(e.answer || '').replace(/\[\[([\s\S]+?)\]\]/g, '<strong>$1</strong>'),
      scoringTip: e.scoringTip || '',
      points: pts || 10
    };
  }

  function buildAnalysisMockQuestion(aq) {
    return {
      id: aq.id || ('ana-' + Date.now()),
      kind: 'short',
      tag: aq.tag || '材料分析题',
      question: aq.question,
      rawAnswer: String(aq.referenceAnswer || ''),
      referenceAnswer: String(aq.referenceAnswer || '').replace(/\[\[([\s\S]+?)\]\]/g, '<strong>$1</strong>'),
      scoringTip: aq.scoringTip || '',
      points: aq.points || 34
    };
  }

  function normLocalGradeStr(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\s“”"‘’'、，,。；;：:！!？?（）()【】\[\]《》<>·\-—_]/g, '');
  }

  function matchLocalKeyword(kwRaw, normUser) {
    if (!normUser) return 'miss';
    var full = normLocalGradeStr(kwRaw);
    if (!full) return 'exact';
    if (normUser.indexOf(full) >= 0) return 'exact';
    var noParen = normLocalGradeStr(String(kwRaw).replace(/（[^）]*）|\([^)]*\)/g, ''));
    if (noParen.length >= 2 && normUser.indexOf(noParen) >= 0) return 'exact';
    var alts = String(kwRaw).split(/[\/／｜|]/).map(normLocalGradeStr).filter(function (s) { return s.length >= 2; });
    if (alts.length > 1 && alts.some(function (p) { return normUser.indexOf(p) >= 0; })) return 'exact';
    var target = noParen.length >= 3 ? noParen : full;
    if (target.length >= 3) {
      var grams = [];
      for (var i = 0; i < target.length - 1; i++) grams.push(target.slice(i, i + 2));
      var hit = grams.filter(function (g) { return normUser.indexOf(g) >= 0; }).length;
      var ratio = hit / grams.length;
      if (ratio >= 0.82) return 'exact';
      if (ratio >= 0.52) return 'partial';
    }
    return 'miss';
  }

  function autoGradeWrittenLocally(course) {
    if (!mockState || !mockState.submitted) return { ok: false, error: '请先交卷' };
    var itemsById = {};
    var weakPoints = [];
    var gradedCnt = 0;
    mockState.questions.forEach(function (q, idx) {
      if (!isWrittenQuestion(q)) return;
      gradedCnt += 1;
      var qMax = Number(q.points) || 10;
      var userRaw = String((mockState.textAnswers && mockState.textAnswers[idx]) || '').trim();
      var normU = normLocalGradeStr(userRaw);
      var kws = [];
      var srcRaw = q.rawAnswer || '';
      srcRaw.replace(/\[\[([\s\S]+?)\]\]/g, function (_, kw) {
        var cleanKw = String(kw || '').trim();
        if (cleanKw && kws.indexOf(cleanKw) < 0) kws.push(cleanKw);
      });
      if (!kws.length && q.referenceAnswer) {
        String(q.referenceAnswer).replace(/<(?:strong|code)>([^<]{2,26})<\/(?:strong|code)>/gi, function (_, kw) {
          var cleanKw = String(kw || '').trim();
          if (cleanKw && !/^【/.test(cleanKw) && kws.indexOf(cleanKw) < 0) kws.push(cleanKw);
        });
      }
      if (!normU) {
        itemsById[q.id] = {
          score: 0,
          maxScore: qMax,
          verdict: 'wrong',
          comment: '本地秒批：本题未作答（0 分）。',
          missedPoints: kws.slice(0, 8),
          suggestion: '建议点击「背对应简答」或参照下方标准答案先锁死核心采分词。'
        };
        weakPoints.push({
          topic: q.tag || '主观题',
          severity: 'high',
          advice: '主观题未动笔，考场务必按分点写出核心原理名称与方法论术语！',
          essayId: q.essayId || ''
        });
        return;
      }
      var exact = [], partial = [], miss = [];
      kws.forEach(function (kw) {
        var st = matchLocalKeyword(kw, normU);
        if (st === 'exact') exact.push(kw);
        else if (st === 'partial') partial.push(kw);
        else miss.push(kw);
      });
      var refClean = normLocalGradeStr(stripMarkup(q.rawAnswer || q.referenceAnswer || ''));
      var refGrams = [];
      for (var gi = 0; gi < refClean.length - 1; gi += 2) refGrams.push(refClean.slice(gi, gi + 2));
      var covHits = refGrams.filter(function (g) { return normU.indexOf(g) >= 0; }).length;
      var covRatio = refGrams.length ? Math.min(1, (covHits / refGrams.length) * 1.2) : 0.5;
      var kwRatio = kws.length ? ((exact.length + partial.length * 0.6) / kws.length) : covRatio;
      var pct = kws.length ? (kwRatio * 0.78 + covRatio * 0.22) : covRatio;
      if (kws.length && miss.length === 0 && partial.length === 0 && covRatio >= 0.62) pct = Math.max(pct, 0.96);
      var sc = Math.max(0, Math.min(qMax, Math.round(pct * qMax * 2) / 2));
      var vd = sc >= qMax - 0.3 ? 'full' : (sc >= qMax * 0.45 ? 'partial' : 'wrong');
      itemsById[q.id] = {
        score: sc,
        maxScore: qMax,
        verdict: vd,
        comment: '⚡ 本地采分词秒批：精准命中 ' + exact.length + ' / ' + kws.length + ' 个阅卷采分词' + (partial.length ? '（近义命中 ' + partial.length + ' 个）' : '') + '。',
        missedPoints: miss.concat(partial).slice(0, 8),
        suggestion: miss.length ? '重点补齐上方漏掉的标准术语，考场按点给分立涨 ' + fmtScoreNum(Math.max(1, qMax - sc)) + ' 分！' : '核心采分词覆盖非常完整，保持分点条理即可拿满！'
      };
      if (sc < qMax * 0.78) {
        weakPoints.push({
          topic: (q.tag || '简答题') + (q.essayId ? '' : ''),
          severity: sc < qMax * 0.5 ? 'high' : 'mid',
          advice: '本题命中 ' + exact.length + '/' + kws.length + ' 个采分词，漏背：' + miss.slice(0, 4).join('、'),
          essayId: q.essayId || ''
        });
      }
    });
    if (!gradedCnt) return { ok: false, error: '当前考卷不含主观题' };
    mockState.aiGrade = {
      summary: '已完成本地采分词秒批估分（离线零依赖）！如需语义级深度点评，仍可随时点「发给 AI 助教批改」覆盖导入。',
      weakPoints: weakPoints,
      itemsById: itemsById,
      isLocalEstimate: true,
      importedAt: Date.now()
    };
    saveMockToHistory(course, mockState);
    refreshMockStage(course);
    var sum = computeMockScoreSummary(mockState);
    return { ok: true, scoreLabel: fmtScoreNum(sum.totalScore) + ' / ' + fmtScoreNum(sum.totalMax) + ' 分' };
  }

  function fmtScoreNum(n) {
    var v = Math.round((Number(n) || 0) * 10) / 10;
    return Math.abs(v - Math.round(v)) < 0.01 ? String(Math.round(v)) : v.toFixed(1);
  }

  function scoreToneFromPct(pct) {
    if (pct >= 85) return { key: 'excellent', label: '卓越 · 稳拿高分', badge: 'badge-ok', colorA: '#1d7a5f', colorB: '#34b88e' };
    if (pct >= 70) return { key: 'good', label: '优良 · 冲刺满绩', badge: 'badge-ok', colorA: '#0f7699', colorB: '#28a3ca' };
    if (pct >= 60) return { key: 'pass', label: '及格 · 补齐短板', badge: 'badge-warn', colorA: '#d97706', colorB: '#f59e0b' };
    return { key: 'low', label: '告急 · 重点回炉', badge: 'badge-danger', colorA: '#b93a32', colorB: '#e05a50' };
  }

  function buildScoreRingSvg(score, maxScore, opts) {
    opts = opts || {};
    var size = opts.size || 176;
    var strokeW = opts.stroke || 12;
    var cx = size / 2;
    var r = cx - strokeW - 6;
    var outerR = r + strokeW / 2;
    var innerR = r - strokeW / 2;
    var circ = 2 * Math.PI * r;
    var safeMax = Math.max(1, Number(maxScore) || 100);
    var safeScore = Math.max(0, Math.min(safeMax, Number(score) || 0));
    var ratio = safeScore / safeMax;
    var pct = Math.round(ratio * 100);
    var pendingRatio = Math.max(0, Math.min(1 - ratio, (Number(opts.pendingScore) || 0) / safeMax));
    var tone = scoreToneFromPct(opts.tonePct !== undefined ? opts.tonePct : pct);
    var gradId = 'srg-' + Math.random().toString(36).slice(2, 8);
    var targetOffset = circ * (1 - ratio);
    var pendingLen = circ * pendingRatio;
    var pendingStartDeg = -90 + ratio * 360;

    return '<div class="score-ring-wrap ' + (opts.mini ? 'is-mini' : 'is-hero') + '" style="width:' + size + 'px;height:' + size + 'px;">' +
      '<svg class="score-ring-svg" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" aria-label="得分 ' + fmtScoreNum(safeScore) + ' / ' + fmtScoreNum(safeMax) + '">' +
        '<defs>' +
          '<linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="' + tone.colorA + '"/>' +
            '<stop offset="100%" stop-color="' + tone.colorB + '"/>' +
          '</linearGradient>' +
        '</defs>' +
        // 剩余未得分部分：仅清晰双轮廓（空心轨道），质感通透
        '<circle class="score-ring-outline" cx="' + cx + '" cy="' + cx + '" r="' + outerR.toFixed(2) + '" fill="none" stroke-width="' + (opts.mini ? '0.9' : '1.15') + '"/>' +
        '<circle class="score-ring-outline" cx="' + cx + '" cy="' + cx + '" r="' + innerR.toFixed(2) + '" fill="none" stroke-width="' + (opts.mini ? '0.9' : '1.15') + '"/>' +
        // 待 AI 批改占比（柔和虚线轮廓）
        (pendingRatio > 0.005
          ? '<circle class="score-ring-pending" cx="' + cx + '" cy="' + cx + '" r="' + r.toFixed(2) + '" fill="none" stroke-width="' + (strokeW - 2) + '" stroke-dasharray="' + pendingLen.toFixed(2) + ' ' + circ.toFixed(2) + '" transform="rotate(' + pendingStartDeg.toFixed(1) + ' ' + cx + ' ' + cx + ')"/>'
          : '') +
        // 已得分彩色圆环
        '<circle class="score-ring-arc" cx="' + cx + '" cy="' + cx + '" r="' + r.toFixed(2) + '" fill="none" stroke="url(#' + gradId + ')" stroke-width="' + strokeW + '" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + (opts.animate ? circ.toFixed(2) : targetOffset.toFixed(2)) + '" data-target-offset="' + targetOffset.toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cx + ')"/>' +
      '</svg>' +
      '<div class="score-ring-center">' +
        '<div class="score-ring-num-wrap">' +
          '<span class="score-ring-val"' + (opts.animate ? ' data-ring-count="' + fmtScoreNum(safeScore) + '"' : '') + '>' + fmtScoreNum(safeScore) + '</span>' +
          '<span class="score-ring-max">/' + fmtScoreNum(safeMax) + '</span>' +
        '</div>' +
        (opts.subLabel ? '<div class="score-ring-sub tone-' + tone.key + '">' + esc(opts.subLabel) + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  function animateScoreRings(root) {
    if (!root) return;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('.score-ring-arc[data-target-offset]').forEach(function (arc) {
      var target = arc.getAttribute('data-target-offset');
      if (reduceMotion) {
        arc.style.strokeDashoffset = target;
      } else {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            arc.style.strokeDashoffset = target;
          });
        });
      }
    });
    if (!reduceMotion) {
      root.querySelectorAll('.score-ring-val[data-ring-count]').forEach(function (el) {
        var targetNum = parseFloat(el.getAttribute('data-ring-count'));
        if (isNaN(targetNum) || targetNum <= 0) return;
        var hasDec = Math.abs(targetNum - Math.round(targetNum)) >= 0.05;
        var t0 = performance.now();
        var dur = 680;
        (function tick(now) {
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          var cur = eased * targetNum;
          el.textContent = hasDec ? cur.toFixed(1) : String(Math.round(cur));
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = fmtScoreNum(targetNum);
        })(t0);
      });
    }
  }

  function todayKey(offsetDays) {
    var d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function playGentleChime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        var t = ctx.currentTime + idx * 0.16;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    } catch (e) {}
  }

  function formatSec(sec) {
    var s = Math.max(0, Math.floor(sec));
    var mm = String(Math.floor(s / 60)).padStart(2, '0');
    var ss = String(s % 60).padStart(2, '0');
    return mm + ':' + ss;
  }

  // =========================================================================
  // 2. 全局极速命令面板（Cmd/Ctrl + K）
  // =========================================================================
  var cmdkCursor = 0;
  var cmdkResults = [];

  function buildCmdkIndex() {
    var items = [];
    var ctx = ES.getContext ? ES.getContext() : {};
    var curCourseId = ctx.courseId || '';

    // 快捷动作
    items.push({
      group: '快捷动作', icon: '🎙️', title: '打开沉浸式简答背题舱（挖空 / 骨架 / 全默写）', sub: '词卡点选、手打填空、首字唤醒、白纸全默写智能阅卷',
      keywords: 'recite 背题 背简答 挖空 默写 骨架 背诵 必背',
      run: function () { ES.navigate({ tab: 'recite', reciteMode: 'cloze' }); }
    });
    items.push({
      group: '快捷动作', icon: '✍️', title: '开启简答「白纸全默写」考场级自测', sub: '只给题目全默写 + 本地双层采分词命中诊断 + 漏词补敲',
      keywords: 'dictate 全默写 默写 白纸 简答 批改 阅卷',
      run: function () { ES.navigate({ tab: 'recite', reciteMode: 'dictate' }); }
    });
    items.push({
      group: '快捷动作', icon: '🎯', title: '开启限时模拟考（当前科目）', sub: '真机倒计时 + 答题卡 + 分模块诊断',
      keywords: 'mock exam 模拟考 考试 限时 测验',
      run: function () { ES.navigate({ tab: 'practice', practiceSub: 'mock' }); }
    });
    items.push({
      group: '快捷动作', icon: '📄', title: '查看全部简答/必背清单（当前科目）', sub: '一镜到底全览 + 目录速跳 + 一键挖空',
      keywords: 'essay short 简答 简答题 必背 清单 模板 挖空',
      run: function () { ES.navigate({ tab: 'practice', practiceSub: 'essay' }); }
    });
    items.push({
      group: '快捷动作', icon: '🧠', title: '打开术语闪卡复习（间隔重复）', sub: 'Space 翻面，1–4 评分，抗遗忘排期',
      keywords: 'flashcard srs anki fsrs 闪卡 记忆 复习 术语',
      run: function () { ES.navigate({ tab: 'practice', practiceSub: 'flashcards' }); }
    });
    items.push({
      group: '快捷动作', icon: '✨', title: '展开 / 收起右侧 AI 助教', sub: '本机 API 直连或网页并排小窗',
      keywords: 'ai tutor deepseek gemini 助教 问答',
      run: function () { var b = document.getElementById('btn-ai-toggle'); if (b) b.click(); }
    });
    items.push({
      group: '快捷动作', icon: '🌗', title: '切换日间 / 深池夜间模式', sub: '护眼深海蓝灰配色切换',
      keywords: 'dark light theme 深色 浅色 夜间 主题',
      run: function () { if (ES.toggleTheme) ES.toggleTheme(); }
    });

    // 全部 5 门科目（当前科目优先排前面）
    var courses = (ES.courses || []).slice().sort(function (a, b) {
      if (a.id === curCourseId) return -1;
      if (b.id === curCourseId) return 1;
      return 0;
    });

    courses.forEach(function (c) {
      var isCur = c.id === curCourseId;
      items.push({
        group: '科目切换', icon: isCur ? '●' : '📘', title: c.name, sub: c.subtitle,
        keywords: c.id + ' ' + c.name + ' ' + (c.shortName || '') + ' 科目 切换',
        run: function () { ES.navigate({ courseId: c.id, tab: 'home' }); }
      });

      (c.lessons || []).forEach(function (l) {
        items.push({
          group: isCur ? '本科目精讲' : c.shortName + ' · 精讲',
          icon: '📖', title: l.title, sub: l.summary || '',
          keywords: c.shortName + ' ' + l.title + ' ' + (l.summary || ''),
          run: function () { ES.navigate({ courseId: c.id, tab: 'lessons', lessonId: l.id }); }
        });
      });

      (c.labs || []).forEach(function (lb) {
        items.push({
          group: isCur ? '本科目实操/计算' : c.shortName + ' · 实操',
          icon: '🧪', title: lb.shortTitle || lb.title, sub: c.shortName + ' 互动训练营',
          keywords: c.shortName + ' ' + (lb.shortTitle || '') + ' ' + lb.id + ' 实验 计算 实操',
          run: function () { ES.navigate({ courseId: c.id, tab: 'labs', labId: lb.id }); }
        });
      });

      (c.essays || []).forEach(function (es, ei) {
        items.push({
          group: isCur ? '本科目简答/背题舱' : c.shortName + ' · 简答',
          icon: '🎙️', title: (ei + 1) + '. ' + es.title, sub: es.mnemonic ? ('口诀：' + es.mnemonic) : stripMarkup(es.answer).slice(0, 48),
          keywords: c.shortName + ' 简答 简答题 必背 背题 默写 ' + es.title + ' ' + (es.mnemonic || '') + ' ' + stripMarkup(es.answer).slice(0, 120),
          run: function () { ES.navigate({ courseId: c.id, tab: 'recite', reciteMode: 'cloze', essayId: es.id }); }
        });
      });

      (c.glossary || []).forEach(function (g) {
        items.push({
          group: isCur ? '本科目术语' : c.shortName + ' · 术语',
          icon: '🔖', title: g.term + (g.en ? ' · ' + g.en : ''), sub: stripMarkup(g.plain).slice(0, 56),
          keywords: c.shortName + ' ' + g.term + ' ' + (g.en || '') + ' ' + (g.aliases || []).join(' ') + ' ' + stripMarkup(g.plain),
          run: function () { ES.navigate({ courseId: c.id, openTerm: g.term }); }
        });
      });
    });

    return items;
  }

  function renderCmdkList(query) {
    var listEl = document.getElementById('cmdk-list');
    if (!listEl) return;
    var q = (query || '').trim().toLowerCase();
    var all = buildCmdkIndex();

    if (!q) {
      cmdkResults = all.filter(function (it) {
        return it.group === '快捷动作' || it.group === '本科目精讲' || it.group === '本科目实操/计算';
      }).slice(0, 14);
    } else {
      var tokens = q.split(/\s+/).filter(Boolean);
      cmdkResults = all.filter(function (it) {
        var hay = (it.title + ' ' + it.sub + ' ' + it.keywords).toLowerCase();
        return tokens.every(function (tk) { return hay.indexOf(tk) >= 0; });
      }).slice(0, 18);
    }

    if (cmdkCursor >= cmdkResults.length) cmdkCursor = 0;
    if (cmdkCursor < 0) cmdkCursor = Math.max(0, cmdkResults.length - 1);

    if (!cmdkResults.length) {
      listEl.innerHTML = '<div class="cmdk-empty">没有找到匹配内容，试试换个关键词（如 LEFT JOIN、极限、模拟考、闪卡）</div>';
      return;
    }

    var lastGroup = '';
    var html = '';
    cmdkResults.forEach(function (it, idx) {
      if (it.group !== lastGroup) {
        html += '<div class="cmdk-group">' + esc(it.group) + '</div>';
        lastGroup = it.group;
      }
      html += '<button type="button" class="cmdk-item' + (idx === cmdkCursor ? ' active' : '') + '" data-cmdk-idx="' + idx + '">' +
        '<span class="cmdk-icon">' + esc(it.icon) + '</span>' +
        '<span class="cmdk-meta"><span class="cmdk-title">' + esc(it.title) + '</span>' +
        (it.sub ? '<span class="cmdk-sub">' + esc(it.sub) + '</span>' : '') + '</span>' +
        '<span class="cmdk-enter">↵</span>' +
      '</button>';
    });
    listEl.innerHTML = html;

    var act = listEl.querySelector('.cmdk-item.active');
    if (act && typeof act.scrollIntoView === 'function') {
      try { act.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
  }

  function openCmdk() {
    var modal = document.getElementById('cmdk-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    var inp = document.getElementById('cmdk-input');
    cmdkCursor = 0;
    if (inp) {
      inp.value = '';
      renderCmdkList('');
      setTimeout(function () { inp.focus(); }, 16);
    }
  }

  function closeCmdk() {
    var modal = document.getElementById('cmdk-modal');
    if (modal) modal.classList.add('hidden');
  }

  function initCmdk() {
    if (document.getElementById('cmdk-modal')) return;
    var modal = document.createElement('div');
    modal.id = 'cmdk-modal';
    modal.className = 'modal-backdrop cmdk-backdrop hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="cmdk-box">' +
        '<div class="cmdk-input-row">' +
          '<svg viewBox="0 0 24 24" class="cmdk-search-svg"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>' +
          '<input type="text" id="cmdk-input" class="cmdk-input" aria-label="全局搜索" placeholder="全局极速搜索：5 科精讲、简答、术语、实操、模拟考…" autocomplete="off" />' +
          '<kbd class="cmdk-kbd">Esc</kbd>' +
        '</div>' +
        '<div id="cmdk-list" class="cmdk-list"></div>' +
        '<div class="cmdk-foot"><span>↑↓ 选择</span><span>↵ 直达</span><span>⌘K / Ctrl+K 随时呼出</span></div>' +
      '</div>';
    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) { closeCmdk(); return; }
      var row = e.target.closest('[data-cmdk-idx]');
      if (row) {
        var idx = parseInt(row.getAttribute('data-cmdk-idx'), 10);
        var item = cmdkResults[idx];
        closeCmdk();
        if (item && typeof item.run === 'function') item.run();
      }
    });

    var inp = document.getElementById('cmdk-input');
    inp.addEventListener('input', function () {
      cmdkCursor = 0;
      renderCmdkList(inp.value);
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdkCursor = (cmdkCursor + 1) % Math.max(1, cmdkResults.length);
        renderCmdkList(inp.value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdkCursor = (cmdkCursor - 1 + Math.max(1, cmdkResults.length)) % Math.max(1, cmdkResults.length);
        renderCmdkList(inp.value);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var item = cmdkResults[cmdkCursor];
        closeCmdk();
        if (item && typeof item.run === 'function') item.run();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCmdk();
      }
    });

    // 把顶栏搜索图标升级为呼出命令面板（桌面端 Cmd/Ctrl+K 也可呼出）
    var qSearch = document.getElementById('btn-quick-search');
    if (qSearch) {
      qSearch.title = '全局极速搜索 (⌘K / Ctrl+K)';
    }

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        var m = document.getElementById('cmdk-modal');
        if (m && !m.classList.contains('hidden')) closeCmdk();
        else openCmdk();
      }
    });
  }

  // =========================================================================
  // 3. 考场真机限时模拟考（Mock Exam Simulator）
  // =========================================================================
  var mockState = null; // { courseId, questions, answers:{idx:opt}, textAnswers:{idx:text}, flags:{idx:bool}, cursor, totalSec, remainSec, hideTimer, submitted, reviewOnlyWrong, timerId }

  function mockQuestionAnswered(idx) {
    if (!mockState || !mockState.questions) return false;
    var q = mockState.questions[idx];
    if (!q) return false;
    if (isWrittenQuestion(q)) {
      var v = mockState.textAnswers && mockState.textAnswers[idx];
      return !!(v && String(v).trim());
    }
    return mockState.answers[idx] !== undefined;
  }

  function countMockAnswered() {
    if (!mockState || !mockState.questions) return 0;
    var n = 0;
    for (var i = 0; i < mockState.questions.length; i++) {
      if (mockQuestionAnswered(i)) n += 1;
    }
    return n;
  }

  function clearMockTimer() {
    if (mockState && mockState.timerId) {
      clearInterval(mockState.timerId);
      mockState.timerId = null;
    }
  }

  function shuffleArr(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function startMockExam(course, count, mins, prioritizeWeak, writtenSpec) {
    clearMockTimer();
    var all = (course.quizzes || []).slice();
    if (!all.length) {
      if (ES.showToast) ES.showToast('当前科目暂无选择题库');
      return;
    }
    var st = ES.getState ? ES.getState() : {};
    var wrongSet = (st.wrongIds && st.wrongIds[course.id]) || [];
    var ansMap = (st.quizAnswers && st.quizAnswers[course.id]) || {};

    function rankPool(pool) {
      if (!prioritizeWeak) return shuffleArr(pool);
      var w = shuffleArr(pool.filter(function (q) { return wrongSet.indexOf(q.id) >= 0; }));
      var u = shuffleArr(pool.filter(function (q) { return wrongSet.indexOf(q.id) < 0 && !ansMap[q.id]; }));
      var s = shuffleArr(pool.filter(function (q) { return wrongSet.indexOf(q.id) < 0 && !!ansMap[q.id]; }));
      return w.concat(u).concat(s);
    }

    var takeN = Math.min(count, all.length);
    var picked = [];
    var cp = course.comboPaper;
    if (writtenSpec && cp && Array.isArray(cp.mcqFocusTags) && cp.mcqFocusTags.length) {
      var focusQs = rankPool(all.filter(function (q) { return cp.mcqFocusTags.indexOf(q.tag) >= 0; }));
      var restQs = rankPool(all.filter(function (q) { return cp.mcqFocusTags.indexOf(q.tag) < 0; }));
      var focusTake = Math.min(focusQs.length, Math.round(takeN * (cp.mcqFocusRatio || 0.65)));
      var restTake = Math.min(restQs.length, takeN - focusTake);
      picked = focusQs.slice(0, focusTake).concat(restQs.slice(0, restTake));
      if (picked.length < takeN) {
        picked = picked.concat(focusQs.slice(focusTake, focusTake + (takeN - picked.length)));
      }
      picked = shuffleArr(picked);
    } else {
      picked = shuffleArr(rankPool(all).slice(0, takeN));
    }

    // 综合卷：在选择题后追加计算题、简答题与材料分析题（总分精确凑满 100 分，支持离线本地秒批或一键发 AI 批改）
    if (writtenSpec && (writtenSpec.calc || writtenSpec.short || writtenSpec.analysis)) {
      var calcPool = (course.calcQuestions || []).slice();
      var calcTake = Math.min(writtenSpec.calc || 0, calcPool.length);
      var calcPick = calcPool.slice(0, calcTake).map(function (cq) { return Object.assign({}, cq); });

      var allEssays = (course.essays || []).slice();
      var shortTake = Math.min(writtenSpec.short || 0, allEssays.length);
      var shortPts = (cp && cp.shortPoints) ? cp.shortPoints : (calcTake > 0 ? 9 : 10);
      var prioEssays = shuffleArr(allEssays.filter(function (e) { return e.priority === 'core' || e.priority === 'contradiction' || e.priority === 'high'; }));
      var otherEssays = shuffleArr(allEssays.filter(function (e) { return !e.priority || e.priority === 'normal'; }));
      var shortPool = prioEssays.length ? prioEssays.concat(otherEssays) : shuffleArr(allEssays);
      var shortPick = shortPool.slice(0, shortTake).map(function (e) { return buildShortMockQuestion(e, shortPts); });

      var anaPool = (cp && Array.isArray(cp.analysisQuestions)) ? shuffleArr(cp.analysisQuestions) : [];
      var anaTake = Math.min(writtenSpec.analysis || 0, anaPool.length);
      var anaPick = anaPool.slice(0, anaTake).map(buildAnalysisMockQuestion);

      picked = picked.concat(calcPick, shortPick, anaPick);
    }

    mockState = {
      id: 'mock-' + Date.now(),
      courseId: course.id,
      questions: picked,
      answers: {},
      textAnswers: {},
      flags: {},
      cursor: 0,
      totalSec: mins * 60,
      remainSec: mins * 60,
      hideTimer: false,
      submitted: false,
      reviewFilter: 'all', // all | wrong | written
      showJsonBox: false,
      aiGrade: null, // { summary, weakPoints:[], itemsById:{ [qid]: { score, maxScore, verdict, comment, missedPoints:[], suggestion } }, importedAt }
      timerId: null
    };

    mockState.timerId = setInterval(function () {
      if (!mockState || mockState.submitted) { clearMockTimer(); return; }
      mockState.remainSec -= 1;
      var tEl = document.getElementById('mock-timer-val');
      if (tEl && !mockState.hideTimer) {
        tEl.textContent = formatSec(mockState.remainSec);
        tEl.classList.toggle('warn', mockState.remainSec <= 180 && mockState.remainSec > 60);
        tEl.classList.toggle('danger', mockState.remainSec <= 60);
      }
      if (mockState.remainSec <= 0) {
        submitMockExam(course, true);
      }
    }, 1000);

    refreshMockStage(course);
  }

  function submitMockExam(course, autoTimeout) {
    if (!mockState || mockState.submitted) return;
    clearMockTimer();
    mockState.submitted = true;

    // 同步成绩到全局题库与错题本
    var st = ES.getState ? ES.getState() : null;
    if (st && ES.saveState) {
      if (!st.quizAnswers[course.id]) st.quizAnswers[course.id] = {};
      if (!st.wrongIds[course.id]) st.wrongIds[course.id] = [];
      mockState.questions.forEach(function (q, idx) {
        if (isWrittenQuestion(q)) return;
        var sel = mockState.answers[idx];
        if (sel !== undefined) {
          var ok = sel === q.answer;
          st.quizAnswers[course.id][q.id] = { selected: sel, correct: ok };
          if (!ok && st.wrongIds[course.id].indexOf(q.id) < 0) {
            st.wrongIds[course.id].push(q.id);
          }
        }
      });
      ES.saveState();
    }
    if (ES.logActivity) ES.logActivity(Math.max(3, Math.round(mockState.questions.length / 3)));
    saveMockToHistory(course, mockState);
    if (autoTimeout) {
      playGentleChime();
      if (ES.showToast) ES.showToast('⏱️ 时间到，系统已自动交卷！');
    }
    refreshMockStage(course);
  }

  function computeMockScoreSummary(ms) {
    var qs = (ms && ms.questions) || [];
    var mcqTotal = 0, mcqRight = 0, writtenTotal = 0, writtenMax = 0;
    var byTag = {};
    qs.forEach(function (q, idx) {
      if (isWrittenQuestion(q)) {
        writtenTotal += 1;
        writtenMax += Number(q.points) || 10;
        return;
      }
      mcqTotal += 1;
      var ok = ms.answers && ms.answers[idx] === q.answer;
      if (ok) mcqRight += 1;
      var tag = q.tag || '综合';
      if (!byTag[tag]) byTag[tag] = { ok: 0, total: 0, kind: 'mcq' };
      byTag[tag].total += 1;
      if (ok) byTag[tag].ok += 1;
    });

    var hasWritten = writtenTotal > 0;
    var totalMax = hasWritten ? Math.max(100, writtenMax + (mcqTotal > 0 ? Math.max(20, 100 - writtenMax) : 0)) : 100;
    var mcqMax = hasWritten ? Math.max(0, totalMax - writtenMax) : 100;
    var mcqScore = mcqTotal > 0 ? Math.round((mcqRight / mcqTotal) * mcqMax * 10) / 10 : 0;

    var itemsById = (ms && ms.aiGrade && ms.aiGrade.itemsById) || {};
    var writtenGraded = 0;
    var writtenEarned = 0;
    var writtenGradedMax = 0;
    var writtenRows = [];
    qs.forEach(function (q, idx) {
      if (!isWrittenQuestion(q)) return;
      var qMax = Number(q.points) || 10;
      var g = itemsById[q.id];
      if (g && typeof g.score === 'number' && !isNaN(g.score)) {
        var clamped = Math.max(0, Math.min(qMax, g.score));
        writtenGraded += 1;
        writtenEarned += clamped;
        writtenGradedMax += qMax;
        writtenRows.push({
          tag: (q.tag || (q.kind === 'calc' ? '计算题' : '简答题')) + ' #' + (idx + 1),
          ok: clamped,
          total: qMax,
          pct: Math.round((clamped / Math.max(1, qMax)) * 100),
          kind: q.kind,
          essayId: q.essayId || ''
        });
      }
    });
    writtenEarned = Math.round(writtenEarned * 10) / 10;

    var pendingMax = Math.max(0, writtenMax - writtenGradedMax);
    var totalScore = Math.round((mcqScore + writtenEarned) * 10) / 10;
    var isFullyGraded = !hasWritten || writtenGraded >= writtenTotal;
    var gradedMax = mcqMax + writtenGradedMax;
    var effectivePct = gradedMax > 0 ? Math.round((totalScore / gradedMax) * 100) : 0;
    var totalPct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

    var tagRows = Object.keys(byTag).map(function (t) {
      var r = byTag[t];
      return { tag: t, ok: r.ok, total: r.total, pct: Math.round((r.ok / r.total) * 100), kind: 'mcq' };
    }).concat(writtenRows).sort(function (a, b) { return a.pct - b.pct; });

    var aiWeak = (ms && ms.aiGrade && Array.isArray(ms.aiGrade.weakPoints)) ? ms.aiGrade.weakPoints : [];
    var mergedWeak = aiWeak.slice();
    if (!mergedWeak.length) {
      tagRows.filter(function (tr) { return tr.pct < 80; }).slice(0, 4).forEach(function (tr) {
        mergedWeak.push({
          topic: tr.tag,
          severity: tr.pct < 50 ? 'high' : 'mid',
          advice: tr.kind === 'mcq'
            ? '本模块正确率 ' + tr.pct + '%（' + tr.ok + '/' + tr.total + '），建议立刻进入该模块错题扫盲。'
            : '本题得分率 ' + tr.pct + '%（' + fmtScoreNum(tr.ok) + '/' + fmtScoreNum(tr.total) + '），建议对照参考答案补齐缺失得分点。',
          drillTag: tr.kind === 'mcq' ? tr.tag : '',
          essayId: tr.essayId || ''
        });
      });
    }

    return {
      mcqTotal: mcqTotal,
      mcqRight: mcqRight,
      mcqWrong: mcqTotal - mcqRight,
      mcqMax: mcqMax,
      mcqScore: mcqScore,
      writtenTotal: writtenTotal,
      writtenMax: writtenMax,
      writtenGraded: writtenGraded,
      writtenEarned: writtenEarned,
      pendingMax: pendingMax,
      hasWritten: hasWritten,
      isFullyGraded: isFullyGraded,
      totalMax: totalMax,
      totalScore: totalScore,
      totalPct: totalPct,
      effectivePct: effectivePct,
      usedSec: Math.max(0, (ms.totalSec || 0) - (ms.remainSec || 0)),
      tagRows: tagRows,
      weakPoints: mergedWeak,
      summary: (ms && ms.aiGrade && ms.aiGrade.summary) || ''
    };
  }

  function saveMockToHistory(course, ms) {
    if (!course || !ms || !ms.submitted) return;
    var st = ES.getState ? ES.getState() : null;
    if (!st || !ES.saveState) return;
    if (!st.mockHistory) st.mockHistory = {};
    if (!Array.isArray(st.mockHistory[course.id])) st.mockHistory[course.id] = [];
    var sum = computeMockScoreSummary(ms);
    var snap = {
      id: ms.id || ('mock-' + Date.now()),
      courseId: course.id,
      at: Date.now(),
      score: sum.totalScore,
      maxScore: sum.totalMax,
      pct: sum.totalPct,
      isFullyGraded: sum.isFullyGraded,
      hasWritten: sum.hasWritten,
      mcqRight: sum.mcqRight,
      mcqTotal: sum.mcqTotal,
      writtenGraded: sum.writtenGraded,
      writtenTotal: sum.writtenTotal,
      totalSec: ms.totalSec,
      remainSec: ms.remainSec,
      questions: ms.questions,
      answers: ms.answers,
      textAnswers: ms.textAnswers,
      aiGrade: ms.aiGrade || null
    };
    var list = st.mockHistory[course.id];
    var idx = list.findIndex(function (x) { return x.id === snap.id; });
    if (idx >= 0) list[idx] = snap;
    else list.unshift(snap);
    if (list.length > 10) list.length = 10;
    ES.saveState();
  }

  function extractJsonCandidates(rawText) {
    var str = String(rawText || '').trim();
    var cands = [];
    var re = /```(?:exam-grade-json|json)?\s*\n?([\s\S]*?)```/gi;
    var m;
    while ((m = re.exec(str)) !== null) {
      if (m[1] && m[1].trim().indexOf('{') >= 0) cands.push(m[1].trim());
    }
    // 兜底：扫描整个文本中最外层平衡花括号 JSON
    var start = str.indexOf('{');
    while (start >= 0) {
      var depth = 0, inStr = false, escCh = false;
      for (var i = start; i < str.length; i++) {
        var ch = str[i];
        if (escCh) { escCh = false; continue; }
        if (ch === '\\' && inStr) { escCh = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (!inStr) {
          if (ch === '{') depth++;
          else if (ch === '}') {
            depth--;
            if (depth === 0) {
              cands.push(str.slice(start, i + 1));
              break;
            }
          }
        }
      }
      start = str.indexOf('{', start + 1);
    }
    return cands;
  }

  function trySafeJsonParse(chunk) {
    var cleaned = String(chunk || '')
      .replace(/^\uFEFF/, '')
      .replace(/,\s*([}\]])/g, '$1')
      .trim();
    try { return JSON.parse(cleaned); } catch (e) { return null; }
  }

  function parseAiGrade(rawText) {
    var cands = extractJsonCandidates(rawText);
    for (var i = cands.length - 1; i >= 0; i--) {
      var obj = trySafeJsonParse(cands[i]);
      if (!obj || typeof obj !== 'object') continue;
      var rawItems = Array.isArray(obj.items) ? obj.items
        : (Array.isArray(obj.grades) ? obj.grades
          : (Array.isArray(obj.subjective) ? obj.subjective
            : (Array.isArray(obj.questions) ? obj.questions : null)));
      if (!rawItems || !rawItems.length) continue;
      var normItems = rawItems.map(function (it, idx) {
        if (!it || typeof it !== 'object') return null;
        var sc = it.score !== undefined ? Number(it.score)
          : (it.earned !== undefined ? Number(it.earned)
            : (it.points !== undefined ? Number(it.points) : NaN));
        if (isNaN(sc)) return null;
        var mx = it.maxScore !== undefined ? Number(it.maxScore)
          : (it.max !== undefined ? Number(it.max)
            : (it.fullScore !== undefined ? Number(it.fullScore) : null));
        var missed = Array.isArray(it.missedPoints) ? it.missedPoints.map(String).filter(Boolean)
          : (Array.isArray(it.deductions) ? it.deductions.map(String).filter(Boolean)
            : (it.missed ? [String(it.missed)] : []));
        return {
          id: it.id ? String(it.id).trim() : '',
          qNo: it.qNo !== undefined ? Number(it.qNo) : (it.no !== undefined ? Number(it.no) : idx + 1),
          score: sc,
          maxScore: mx,
          verdict: it.verdict ? String(it.verdict).toLowerCase() : '',
          comment: String(it.comment || it.feedback || it.reason || '').trim(),
          missedPoints: missed,
          suggestion: String(it.suggestion || it.advice || '').trim()
        };
      }).filter(Boolean);
      if (!normItems.length) continue;
      var weakRaw = Array.isArray(obj.weakPoints) ? obj.weakPoints
        : (Array.isArray(obj.weaknesses) ? obj.weaknesses : []);
      var normWeak = weakRaw.map(function (w) {
        if (typeof w === 'string') return { topic: w, severity: 'mid', advice: '' };
        if (!w || typeof w !== 'object') return null;
        var sev = String(w.severity || w.level || 'mid').toLowerCase();
        if (sev !== 'high' && sev !== 'mid' && sev !== 'low') sev = /高|严/.test(sev) ? 'high' : (/低|轻/.test(sev) ? 'low' : 'mid');
        return {
          topic: String(w.topic || w.name || w.module || '').trim(),
          severity: sev,
          advice: String(w.advice || w.suggestion || w.tip || '').trim()
        };
      }).filter(function (w) { return w && w.topic; });
      return {
        summary: String(obj.summary || obj.overall || obj.overview || '').trim(),
        weakPoints: normWeak,
        items: normItems
      };
    }
    return null;
  }

  function importAiGrade(rawText, explicitCourse) {
    var parsed = parseAiGrade(rawText);
    if (!parsed) {
      return { ok: false, error: '未在内容中识别到有效的批改 JSON（需包含 items 数组及每题 score）' };
    }
    var ctx = ES.getContext ? ES.getContext() : {};
    var course = explicitCourse || (ES.courses || []).find(function (c) { return c.id === (mockState ? mockState.courseId : ctx.courseId); });
    if (!course) return { ok: false, error: '未找到当前科目' };

    // 若当前没有打开已交卷的模考，自动恢复本科目最近一次含主观题的历史考卷！
    if (!mockState || mockState.courseId !== course.id || !mockState.submitted) {
      var st = ES.getState ? ES.getState() : {};
      var hist = (st.mockHistory && st.mockHistory[course.id]) || [];
      var latest = hist.find(function (h) { return h.hasWritten; }) || hist[0];
      if (!latest) {
        return { ok: false, error: '请先在「模拟考」完成并交卷后再导入 AI 批改结果' };
      }
      mockState = {
        id: latest.id,
        courseId: course.id,
        questions: latest.questions || [],
        answers: latest.answers || {},
        textAnswers: latest.textAnswers || {},
        flags: {},
        cursor: 0,
        totalSec: latest.totalSec || 0,
        remainSec: latest.remainSec || 0,
        hideTimer: false,
        submitted: true,
        reviewFilter: 'all',
        showJsonBox: false,
        aiGrade: latest.aiGrade || null,
        timerId: null
      };
    }

    var writtenQs = mockState.questions.filter(isWrittenQuestion);
    if (!writtenQs.length) {
      return { ok: false, error: '当前试卷不含主观题，系统已完成自动判分' };
    }

    var itemsById = {};
    var usedIds = {};
    parsed.items.forEach(function (it, arrIdx) {
      var matched = null;
      if (it.id) {
        matched = writtenQs.find(function (q) { return q.id === it.id && !usedIds[q.id]; });
      }
      if (!matched && it.qNo >= 1 && it.qNo <= writtenQs.length) {
        var cand = writtenQs[it.qNo - 1];
        if (cand && !usedIds[cand.id]) matched = cand;
      }
      if (!matched && arrIdx < writtenQs.length && !usedIds[writtenQs[arrIdx].id]) {
        matched = writtenQs[arrIdx];
      }
      if (!matched) {
        matched = writtenQs.find(function (q) { return !usedIds[q.id]; });
      }
      if (!matched) return;
      usedIds[matched.id] = true;
      var qMax = Number(matched.points) || Number(it.maxScore) || 10;
      var sc = Math.max(0, Math.min(qMax, Math.round(it.score * 10) / 10));
      var vd = it.verdict;
      if (vd !== 'full' && vd !== 'partial' && vd !== 'wrong') {
        vd = sc >= qMax - 0.01 ? 'full' : (sc > 0 ? 'partial' : 'wrong');
      }
      itemsById[matched.id] = {
        score: sc,
        maxScore: qMax,
        verdict: vd,
        comment: it.comment,
        missedPoints: it.missedPoints || [],
        suggestion: it.suggestion || ''
      };
    });

    if (!Object.keys(itemsById).length) {
      return { ok: false, error: 'JSON 中的题目未能匹配到当前试卷的主观题' };
    }

    mockState.aiGrade = {
      summary: parsed.summary || '',
      weakPoints: parsed.weakPoints || [],
      itemsById: itemsById,
      importedAt: Date.now()
    };
    mockState.showJsonBox = false;
    saveMockToHistory(course, mockState);

    var sum = computeMockScoreSummary(mockState);
    if (ctx.tab !== 'practice' || ctx.practiceSub !== 'mock' || ctx.courseId !== course.id) {
      ES.navigate({ courseId: course.id, tab: 'practice', practiceSub: 'mock' });
    } else {
      refreshMockStage(course);
    }
    return {
      ok: true,
      score: sum.totalScore,
      maxScore: sum.totalMax,
      scoreLabel: fmtScoreNum(sum.totalScore) + ' / ' + fmtScoreNum(sum.totalMax) + ' 分'
    };
  }

  function buildMockExportText(course) {
    if (!mockState) return '';
    var qs = mockState.questions || [];
    var letters = ['A', 'B', 'C', 'D'];
    var sum = computeMockScoreSummary(mockState);
    var lines = [];
    lines.push('# ' + (course.name || '模拟考') + ' · 综合模拟卷（给 AI 批改）');
    lines.push('');
    lines.push('- 导出时间：' + new Date().toLocaleString());
    lines.push('- 用时：' + formatSec(sum.usedSec));
    lines.push('- 选择题：' + sum.mcqRight + '/' + sum.mcqTotal + ' 正确（自动折算 ' + fmtScoreNum(sum.mcqScore) + '/' + fmtScoreNum(sum.mcqMax) + ' 分）');
    lines.push('- 主观题：' + sum.writtenTotal + ' 题，共 ' + fmtScoreNum(sum.writtenMax) + ' 分（请逐题批改，全卷满分 ' + fmtScoreNum(sum.totalMax) + ' 分）');
    lines.push('');
    lines.push('## 给 AI 的批改要求');
    lines.push('请扮演《' + (course.name || '期末考试') + '》阅卷老师。先简明给出逐题点评，并在回复**最后**严格附上一个可直接导入系统的 ```exam-grade-json``` 代码块（严格合法 JSON，无注释、无尾逗号）。');
    lines.push('');

    var mcqNo = 0;
    lines.push('## 一、选择题（系统已自动判分，供分析薄弱点参考）');
    qs.forEach(function (q, idx) {
      if (isWrittenQuestion(q)) return;
      mcqNo += 1;
      var sel = mockState.answers[idx];
      var ok = sel === q.answer;
      lines.push((mcqNo) + '. [' + (ok ? '✓' : '✕') + ' ' + (q.tag || '选择') + '] ' + mockHtmlToText(q.question) + ' | 我选：' + (sel !== undefined ? letters[sel] : '未答') + ' | 正确：' + letters[q.answer]);
    });
    if (!mcqNo) lines.push('（本卷无选择题）');

    var writtenList = [];
    lines.push('');
    lines.push('## 二、主观题（请逐题打分，严格保留每题的 ID 和满分）');
    qs.forEach(function (q, idx) {
      if (!isWrittenQuestion(q)) return;
      writtenList.push(q);
      var qNo = writtenList.length;
      lines.push('');
      lines.push('### 主观第 ' + qNo + ' 题 | ID: `' + q.id + '` | 类型：' + (q.kind === 'calc' ? '计算题' : '简答题') + '（' + (q.tag || '') + '）| 满分：' + (q.points || 10) + ' 分');
      lines.push('【题目】');
      lines.push(mockHtmlToText(q.question));
      var ans = mockState.textAnswers[idx] || '';
      lines.push('【我的作答】');
      lines.push(ans ? ans : '（未作答，请给 0 分）');
      lines.push('【参考答案】');
      lines.push(mockHtmlToText(q.referenceAnswer));
      if (q.scoringTip) {
        lines.push('【评分提示】');
        lines.push(mockHtmlToText(q.scoringTip));
      }
    });

    lines.push('');
    lines.push('---');
    lines.push('## 必须输出的导入 JSON 格式（请放在回复最末尾，使用 ```exam-grade-json 代码块包裹）');
    lines.push('```exam-grade-json');
    lines.push(JSON.stringify({
      schema: 'exam-sprint-grade-v1',
      summary: '用1-2句话总结本卷整体表现、失分主因和冲刺建议',
      weakPoints: [
        { topic: '最薄弱的知识点名称', severity: 'high', advice: '具体可执行的提分建议' }
      ],
      items: writtenList.map(function (q, i) {
        return {
          id: q.id,
          qNo: i + 1,
          score: 0,
          maxScore: Number(q.points) || 10,
          verdict: 'full | partial | wrong',
          comment: '逐题批改点评（指出答对和扣分点）',
          missedPoints: ['漏掉的关键词或步骤'],
          suggestion: '一句话提分纠正建议'
        };
      })
    }, null, 2));
    lines.push('```');
    return lines.join('\n');
  }

  function mockExportFilename(course) {
    var d = new Date();
    function p(n) { return String(n).padStart(2, '0'); }
    var stamp = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
    return (course.shortName || course.name || '模拟考') + '-综合模拟卷-' + stamp + '.md';
  }

  function refreshMockStage(course) {
    var box = document.getElementById('mock-exam-stage');
    if (box) {
      box.innerHTML = buildMockInner(course);
      bindMockEvents(box, course);
    } else if (ES.rerender) {
      ES.rerender();
    }
  }

  function buildMockInner(course) {
    var totalAvail = (course.quizzes || []).length;
    var combo = resolveComboPaper(course);
    var comboParts = [];
    if (combo) {
      if (combo.mcq) comboParts.push(combo.mcq + ' 选择');
      if (combo.calc) comboParts.push(combo.calc + ' 计算');
      if (combo.short) comboParts.push(combo.short + ' 简答');
      if (combo.analysis) comboParts.push(combo.analysis + ' 材料分析');
    }
    var comboHtml = combo
      ? '<button type="button" class="mock-preset-card mock-combo-card" data-mock-start="' + combo.mcq + ',' + combo.minutes + '" data-mock-written="' + combo.calc + ',' + combo.short + ',' + (combo.analysis || 0) + '">' +
          '<div class="mock-preset-num">100分综合仿真卷</div>' +
          '<div class="mock-preset-sub">' + comboParts.join(' + ') + ' · ' + combo.minutes + ' 分钟</div>' +
          '<div class="mock-preset-sub">交卷后支持「⚡ 离线本地采分词秒批」或一键发 AI 助教深度批改</div>' +
        '</button>'
      : '';
    if (!mockState || mockState.courseId !== course.id) {
      clearMockTimer();
      mockState = null;
      var st = ES.getState ? ES.getState() : {};
      var wrongNum = ((st.wrongIds && st.wrongIds[course.id]) || []).length;
      var histList = (st.mockHistory && st.mockHistory[course.id]) || [];
      var histHtml = '';
      if (histList.length) {
        histHtml = '<div class="card score-hist-card">' +
          '<div class="section-title" style="margin-bottom:10px;"><span>📈 历次模拟考成绩档案</span><button type="button" class="mini-btn" id="btn-mock-clear-hist">清空记录</button></div>' +
          '<div class="score-hist-grid">' +
            histList.map(function (h) {
              var d = new Date(h.at || Date.now());
              var dStr = (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
              return '<button type="button" class="score-hist-item" data-mock-open-hist="' + esc(h.id) + '">' +
                buildScoreRingSvg(h.score, h.maxScore || 100, { size: 54, stroke: 5, mini: true }) +
                '<div class="score-hist-meta">' +
                  '<div class="score-hist-title">' + (h.hasWritten ? (h.isFullyGraded ? '综合卷 · AI已批' : '综合卷 · 待导入') : '选择模考') + '</div>' +
                  '<div class="score-hist-sub">' + dStr + ' · 选择 ' + h.mcqRight + '/' + h.mcqTotal + '</div>' +
                '</div>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>';
      }
      return '<div class="card">' +
        '<div class="section-title"><span>🎯 考场真机限时模拟考</span><span class="badge">' + totalAvail + ' 选择题</span></div>' +
        '<p class="muted" style="margin:0 0 14px;font-size:13.5px;">作答过程不剧透答案，交卷后呈现环形总分成绩单与薄弱点雷达；综合卷支持一键发给 AI 助教批改并直接导入结构化 JSON 成绩单。</p>' +
        '<div class="mock-preset-grid">' +
          '<button type="button" class="mock-preset-card" data-mock-start="15,15">' +
            '<div class="mock-preset-num">15 题</div><div class="mock-preset-sub">15 分钟 · 极速热身</div>' +
          '</button>' +
          '<button type="button" class="mock-preset-card" data-mock-start="25,25">' +
            '<div class="mock-preset-num">25 题</div><div class="mock-preset-sub">25 分钟 · 标准模考</div>' +
          '</button>' +
          '<button type="button" class="mock-preset-card" data-mock-start="' + totalAvail + ',' + Math.max(20, totalAvail) + '">' +
            '<div class="mock-preset-num">全套 ' + totalAvail + ' 题</div><div class="mock-preset-sub">' + Math.max(20, totalAvail) + ' 分钟 · 终极通关</div>' +
          '</button>' +
          comboHtml +
        '</div>' +
        '<label class="mock-opt-check"><input type="checkbox" id="mock-prio-weak" checked /> 优先抽取错题本（' + wrongNum + ' 题）与未做题</label>' +
      '</div>' + histHtml;
    }

    var letters = ['A', 'B', 'C', 'D'];
    var qs = mockState.questions;
    var hasWrittenQs = qs.some(isWrittenQuestion);

    // ================= 巨牛逼的成绩诊断报告页（环形占比分 + AI JSON 导入 + 薄弱点雷达） =================
    if (mockState.submitted) {
      var sum = computeMockScoreSummary(mockState);
      var tone = scoreToneFromPct(sum.isFullyGraded ? sum.totalPct : sum.effectivePct);
      var ringSub = sum.isFullyGraded
        ? (sum.totalPct + '% · ' + (sum.totalPct >= 85 ? '优秀' : (sum.totalPct >= 70 ? '优良' : (sum.totalPct >= 60 ? '及格' : '待加强'))))
        : ('客观 ' + fmtScoreNum(sum.mcqScore) + ' · 待批 ' + fmtScoreNum(sum.pendingMax));

      var itemsById = (mockState.aiGrade && mockState.aiGrade.itemsById) || {};
      var filter = mockState.reviewFilter || 'all';
      var wrongWrittenCnt = qs.filter(function (q) {
        if (!isWrittenQuestion(q)) return false;
        var g = itemsById[q.id];
        return !g || g.score < (Number(q.points) || 10);
      }).length;
      var totalLostCnt = sum.mcqWrong + wrongWrittenCnt;

      var html = '<div class="card score-hero-card ' + (sum.isFullyGraded && sum.totalPct >= 85 ? 'is-excellent' : '') + '">' +
        '<div class="score-hero-layout">' +
          '<div class="score-hero-ring-col">' +
            buildScoreRingSvg(sum.totalScore, sum.totalMax, {
              size: 176,
              stroke: 12,
              pendingScore: sum.pendingMax,
              tonePct: sum.isFullyGraded ? sum.totalPct : sum.effectivePct,
              subLabel: ringSub,
              animate: true
            }) +
          '</div>' +
          '<div class="score-hero-info">' +
            '<div class="score-hero-badges">' +
              '<span class="badge ' + (sum.isFullyGraded ? tone.badge : 'badge-warn') + '">' +
                (sum.isFullyGraded ? ('🏆 ' + tone.label) : '⏳ 选择已出分 · 待导入 AI 主观批改') +
              '</span>' +
              '<span class="badge">' + esc(course.shortName || course.name) + ' · 用时 ' + formatSec(sum.usedSec) + '</span>' +
            '</div>' +
            (sum.summary
              ? '<div class="score-ai-summary"><span class="score-ai-summary-tag">AI 阅卷总评</span>' + esc(sum.summary) + '</div>'
              : '<p class="muted" style="margin:8px 0 10px;font-size:13.5px;">' + (sum.hasWritten
                  ? '客观题已自动判分。点击下方「发给 AI 助教」批改主观题后，在右侧回复点一下即可导入完整成绩与薄弱点诊断。'
                  : '本次模拟考已自动入档，答错的题目已同步归入错题本，下方雷达按薄弱程度从低到高排列。') + '</p>') +
            '<div class="score-sub-grid">' +
              '<div class="score-sub-tile">' +
                '<div class="score-sub-label">客观选择题</div>' +
                '<div class="score-sub-val"><strong>' + fmtScoreNum(sum.mcqScore) + '</strong><span>/' + fmtScoreNum(sum.mcqMax) + '</span></div>' +
                '<div class="score-sub-foot">答对 ' + sum.mcqRight + '/' + sum.mcqTotal + ' 题</div>' +
              '</div>' +
              (sum.hasWritten ? (
                '<div class="score-sub-tile">' +
                  '<div class="score-sub-label">主观计算/简答</div>' +
                  '<div class="score-sub-val"><strong>' + (sum.writtenGraded ? fmtScoreNum(sum.writtenEarned) : '—') + '</strong><span>/' + fmtScoreNum(sum.writtenMax) + '</span></div>' +
                  '<div class="score-sub-foot">' + (sum.isFullyGraded ? 'AI 已全量批改' : '已批 ' + sum.writtenGraded + '/' + sum.writtenTotal + ' 题') + '</div>' +
                '</div>'
              ) : '') +
              '<div class="score-sub-tile">' +
                '<div class="score-sub-label">当前得分率</div>' +
                '<div class="score-sub-val"><strong>' + (sum.isFullyGraded ? sum.totalPct : sum.effectivePct) + '%</strong><span>' + (sum.isFullyGraded ? '总卷' : '已批') + '</span></div>' +
                '<div class="score-sub-foot">错题/失分 ' + totalLostCnt + ' 题</div>' +
              '</div>' +
            '</div>' +
            '<div class="btn-row" style="margin:12px 0 0;flex-wrap:wrap;gap:7px;">' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-restart">🎯 再来一套模拟考</button>' +
              (sum.hasWritten ? '<button type="button" class="btn btn-soft btn-sm" id="btn-mock-local-grade">⚡ 本地采分词秒批</button>' : '') +
              (sum.hasWritten ? '<button type="button" class="btn btn-soft btn-sm" id="btn-mock-ask-ai">🤖 发给 AI 助教批改</button>' : '') +
              (sum.hasWritten ? '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-toggle-json">' + (mockState.showJsonBox ? '收起 JSON 导入' : '📥 粘贴导入 AI JSON') + '</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

      // AI 批改与 JSON 导入区（有主观题且未全批或展开导入框时显示）
      if (sum.hasWritten && (!sum.isFullyGraded || mockState.showJsonBox)) {
        html += '<div class="card score-import-card">' +
          '<div class="section-title" style="margin-bottom:8px;"><span>🤖 AI 阅卷 & 一键导入成绩单</span><span class="badge ' + (sum.isFullyGraded ? 'badge-ok' : 'badge-warn') + '">' + (sum.isFullyGraded ? '已导入 ' + sum.writtenGraded + '/' + sum.writtenTotal + ' 题' : '待批 ' + sum.writtenTotal + ' 道主观题') + '</span></div>' +
          '<p class="muted" style="margin:0 0 10px;font-size:13px;">点 <strong>「发给 AI 助教」</strong> 后，AI 会在批改末尾输出 <code>exam-grade-json</code>，在右侧聊天框点一下 <strong>「📊 一键导入模拟考成绩报告」</strong> 即可秒出完整圆环总分！用外部 AI 批改也可直接粘贴整段回复导入。</p>' +
          '<div class="btn-row" style="margin:0;flex-wrap:wrap;gap:7px;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-local-grade-2">⚡ 离线本地采分词秒批估分</button>' +
            '<button type="button" class="btn btn-soft btn-sm" id="btn-mock-ask-ai-2">🤖 发给右侧 AI 助教批改</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-copy-ai">📋 复制整卷（含 JSON 模板）</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-download-ai">⬇️ 导出 .md</button>' +
            (!mockState.showJsonBox ? '<button type="button" class="btn btn-soft btn-sm" id="btn-mock-open-json">📥 粘贴外部 AI 批改 JSON</button>' : '') +
          '</div>' +
          (mockState.showJsonBox ? (
            '<div class="score-json-drawer">' +
              '<textarea id="mock-json-paste" class="text-input" aria-label="粘贴 AI 批改 JSON" spellcheck="false" style="width:100%;min-height:120px;font-family:var(--font-mono);font-size:12px;line-height:1.55;" placeholder="把 AI 返回的整段批改回复或 JSON 粘贴到这里（自动提取 exam-grade-json）…"></textarea>' +
              '<div class="btn-row" style="margin:8px 0 0;">' +
                '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-parse-json">✨ 解析并导入成绩报告</button>' +
                '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-cancel-json">取消</button>' +
              '</div>' +
            '</div>'
          ) : '') +
        '</div>';
      }

      // 薄弱点精准诊断双栏面板
      if (sum.tagRows.length || sum.weakPoints.length) {
        html += '<div class="score-diag-grid">';
        if (sum.tagRows.length) {
          html += '<div class="card score-diag-card">' +
            '<div class="section-title" style="margin-bottom:10px;"><span>📊 分模块得分率雷达</span><span class="badge">从弱到强</span></div>' +
            '<div class="mock-radar-list" style="margin-top:0;padding-top:0;border-top:none;">' +
              sum.tagRows.map(function (tr) {
                var valLabel = tr.kind === 'mcq' ? (tr.ok + '/' + tr.total + '题') : (fmtScoreNum(tr.ok) + '/' + fmtScoreNum(tr.total) + '分');
                return '<div class="mock-radar-row">' +
                  '<div class="mock-radar-label"><span>' + esc(tr.tag) + '</span><span class="mono">' + valLabel + ' (' + tr.pct + '%)</span></div>' +
                  '<div class="mock-radar-track"><div class="mock-radar-fill ' + (tr.pct >= 80 ? 'ok' : (tr.pct >= 60 ? 'mid' : 'low')) + '" style="width:' + tr.pct + '%;"></div></div>' +
                '</div>';
              }).join('') +
            '</div>' +
            (sum.tagRows[0] && sum.tagRows[0].pct < 80 && sum.tagRows[0].kind === 'mcq'
              ? '<div style="margin-top:12px;"><button type="button" class="btn btn-soft btn-sm" data-mock-drill-tag="' + esc(sum.tagRows[0].tag) + '">直击最薄弱模块：' + esc(sum.tagRows[0].tag) + ' →</button></div>'
              : '') +
          '</div>';
        }
        if (sum.weakPoints.length) {
          html += '<div class="card score-diag-card">' +
            '<div class="section-title" style="margin-bottom:10px;"><span>🎯 薄弱点精准诊断</span><span class="badge badge-danger">' + sum.weakPoints.length + ' 项待补</span></div>' +
            '<div class="weak-point-list">' +
              sum.weakPoints.map(function (wp) {
                var sevCls = wp.severity === 'high' ? 'sev-high' : (wp.severity === 'low' ? 'sev-low' : 'sev-mid');
                var sevTxt = wp.severity === 'high' ? '高危失分' : (wp.severity === 'low' ? '提升空间' : '易漏细节');
                return '<div class="weak-point-item ' + sevCls + '">' +
                  '<div class="weak-point-head">' +
                    '<strong class="weak-point-topic">' + esc(wp.topic) + '</strong>' +
                    '<span class="weak-sev-pill ' + sevCls + '">' + sevTxt + '</span>' +
                  '</div>' +
                  (wp.advice ? '<div class="weak-point-advice">' + esc(wp.advice) + '</div>' : '') +
                  '<div class="weak-point-actions">' +
                    '<button type="button" class="mini-btn" data-mock-ai-weak="' + esc(wp.topic) + '">✨ 让 AI 出 2 道巩固题</button>' +
                    (wp.drillTag ? '<button type="button" class="mini-btn" data-mock-drill-tag="' + esc(wp.drillTag) + '">去刷该模块 →</button>' : '') +
                    (wp.essayId ? '<button type="button" class="mini-btn" data-mock-go-essay="' + esc(wp.essayId) + '">背对应简答 →</button>' : '') +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>';
        }
        html += '</div>';
      }

      // 逐题解析筛选栏
      html += '<div class="pill-tabs" style="margin:4px 0 12px;">' +
        '<button type="button" class="pill-tab ' + (filter === 'all' ? 'active' : '') + '" data-mock-filter="all">全部题目 (' + qs.length + ')</button>' +
        '<button type="button" class="pill-tab ' + (filter === 'wrong' ? 'active' : '') + '" data-mock-filter="wrong">仅看失分/扣分 (' + totalLostCnt + ')</button>' +
        (sum.hasWritten ? '<button type="button" class="pill-tab ' + (filter === 'written' ? 'active' : '') + '" data-mock-filter="written">仅看主观题 (' + sum.writtenTotal + ')</button>' : '') +
      '</div>';

      qs.forEach(function (q, idx) {
        if (isWrittenQuestion(q)) {
          var qMax = Number(q.points) || 10;
          var g = itemsById[q.id];
          var isFull = !!(g && g.score >= qMax - 0.01);
          if (filter === 'wrong' && isFull) return;
          var ansText = mockState.textAnswers[idx] || '';
          var vdBadge = g
            ? (g.verdict === 'full' ? '<span class="badge badge-ok">✓ 满分</span>' : (g.verdict === 'wrong' ? '<span class="badge badge-danger">✕ 失分</span>' : '<span class="badge badge-warn">◐ 部分得分</span>'))
            : '<span class="badge badge-warn">待 AI 批改</span>';
          html += '<div class="card score-q-card ' + (g ? ('verdict-' + g.verdict) : '') + '">' +
            '<div class="score-q-head">' +
              '<div style="flex:1;min-width:0;">' +
                '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                  '<span class="badge">第 ' + (idx + 1) + ' 题 · ' + esc(q.tag || (q.kind === 'calc' ? '计算题' : '简答题')) + '</span>' +
                  vdBadge +
                  '<button type="button" class="mini-btn" data-mock-self-grade="' + esc(q.id) + '" data-mock-self-max="' + qMax + '" title="手动微调或自评本题分数">✎ ' + (g ? '调分' : '自评打分') + '</button>' +
                '</div>' +
                '<div style="font-weight:700;font-size:15.5px;line-height:1.5;">' + (ES.renderRichText ? ES.renderRichText(q.question) : esc(q.question)) + '</div>' +
              '</div>' +
              '<div class="score-q-ring">' +
                (g
                  ? buildScoreRingSvg(g.score, qMax, { size: 54, stroke: 5, mini: true })
                  : '<div class="score-q-pending-ring"><span>?</span><small>/' + fmtScoreNum(qMax) + '</small></div>') +
              '</div>' +
            '</div>' +
            (g && (g.comment || (g.missedPoints && g.missedPoints.length) || g.suggestion) ? (
              '<div class="score-ai-feedback">' +
                (g.comment ? '<div class="score-ai-fb-line"><strong>📝 阅卷点评：</strong>' + esc(g.comment) + '</div>' : '') +
                (g.missedPoints && g.missedPoints.length
                  ? '<div class="score-missed-row"><strong>漏掉要点：</strong>' + g.missedPoints.map(function (mp) { return '<span class="score-missed-chip">' + esc(mp) + '</span>'; }).join('') + '</div>'
                  : '') +
                (g.suggestion ? '<div class="score-ai-fb-tip">💡 提分建议：' + esc(g.suggestion) + '</div>' : '') +
              '</div>'
            ) : '') +
            '<div class="score-compare-grid">' +
              '<div class="callout analogy" style="margin:0;"><div class="callout-title">✍️ 我的作答</div><div style="white-space:pre-wrap;line-height:1.7;">' + (ansText ? esc(ansText) : '未作答') + '</div></div>' +
              '<div class="callout exam" style="margin:0;"><div class="callout-title">📌 参考答案</div><div>' + (ES.renderRichText ? ES.renderRichText(q.referenceAnswer) : esc(q.referenceAnswer)) + '</div>' +
                (q.scoringTip ? '<div class="muted" style="margin-top:6px;">评分提示：' + (ES.renderRichText ? ES.renderRichText(q.scoringTip) : esc(q.scoringTip)) + '</div>' : '') +
              '</div>' +
            '</div>' +
          '</div>';
          return;
        }
        if (filter === 'written') return;
        var sel = mockState.answers[idx];
        var ok = sel === q.answer;
        if (filter === 'wrong' && ok) return;
        html += '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<span class="badge ' + (ok ? 'badge-ok' : 'badge-danger') + '">第 ' + (idx + 1) + ' 题 · ' + (ok ? '正确' : (sel === undefined ? '未作答' : '答错')) + '</span>' +
            '<span class="muted" style="font-size:12px;">' + esc(q.tag || '') + '</span>' +
          '</div>' +
          '<div style="font-weight:600;margin-bottom:8px;">' + (ES.renderRichText ? ES.renderRichText(q.question) : esc(q.question)) + '</div>' +
          '<div style="font-size:13.5px;margin-bottom:6px;">你的选择：<strong>' + (sel !== undefined ? letters[sel] + '. ' + stripMarkup(q.options[sel]) : '未作答') + '</strong> ｜ 正确答案：<strong style="color:var(--color-green);">' + letters[q.answer] + '. ' + stripMarkup(q.options[q.answer]) + '</strong></div>' +
          '<div class="callout ' + (ok ? 'exam' : 'trap') + '" style="margin:6px 0 0;">' + (ES.renderRichText ? ES.renderRichText(q.explain) : esc(q.explain)) + '</div>' +
        '</div>';
      });
      return html;
    }

    // 考试进行中
    var q = qs[mockState.cursor];
    var isWritten = isWrittenQuestion(q);
    var sel = isWritten ? undefined : mockState.answers[mockState.cursor];
    var isFlag = !!mockState.flags[mockState.cursor];
    var answeredCnt = countMockAnswered();
    var timerCls = mockState.remainSec <= 60 ? 'danger' : (mockState.remainSec <= 180 ? 'warn' : '');
    var submitLabel = hasWrittenQs ? '交卷' : '交卷估分';
    var nextLabel = mockState.cursor === qs.length - 1
      ? (hasWrittenQs ? '交卷 ✓' : '交卷估分 ✓')
      : '下一题 →';
    var answerHtml;
    if (isWritten) {
      var textVal = mockState.textAnswers[mockState.cursor] || '';
      var charCount = textVal.trim().length;
      answerHtml = '<div class="callout analogy" style="margin:0 0 10px;font-size:13px;">本题为' + (q.kind === 'calc' ? '计算题' : '简答题') + '，不自动判分；写完后交卷，可一键发给 AI 助教逐题批改（Ctrl/⌘ + Enter 切下一题）。</div>' +
        '<div class="input-group">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
            '<label style="margin:0;">你的作答' + (q.kind === 'calc' ? '（写出公式、计算过程和结果）' : '（分点写出关键词）') + '</label>' +
            '<span class="muted mono" id="mock-written-chars" style="font-size:12px;">已写 ' + charCount + ' 字</span>' +
          '</div>' +
          '<textarea id="mock-written-input" class="text-input" style="width:100%;min-height:190px;resize:vertical;line-height:1.7;" placeholder="在这里作答；交卷后可一键发给 AI 批改">' + esc(textVal) + '</textarea>' +
        '</div>';
    } else {
      answerHtml = q.options.map(function (opt, oi) {
        return '<button type="button" class="quiz-option' + (sel === oi ? ' mock-selected' : '') + '" data-mock-opt="' + oi + '">' +
          '<span class="opt-letter">' + letters[oi] + '</span>' +
          '<span>' + (ES.renderRichText ? ES.renderRichText(opt) : esc(opt)) + '</span>' +
        '</button>';
      }).join('');
    }

    return '<div class="card mock-bar-card">' +
      '<div class="mock-top-bar">' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span id="mock-timer-val" class="mock-timer ' + timerCls + '">' + (mockState.hideTimer ? '••:••' : formatSec(mockState.remainSec)) + '</span>' +
          '<button type="button" class="mini-btn" id="btn-mock-hide-timer">' + (mockState.hideTimer ? '显时' : '隐时') + '</button>' +
          '<span class="muted mono" style="font-size:12.5px;" id="mock-answered-count">已答 ' + answeredCnt + '/' + qs.length + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="mini-btn ' + (isFlag ? 'active-flag' : '') + '" id="btn-mock-flag">🚩 ' + (isFlag ? '已标存疑' : '存疑(F)') + '</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-submit">' + submitLabel + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="mock-nav-grid">' +
        qs.map(function (_, i) {
          var cls = 'mock-nav-dot';
          if (i === mockState.cursor) cls += ' current';
          if (mockQuestionAnswered(i)) cls += ' answered';
          if (mockState.flags[i]) cls += ' flagged';
          return '<button type="button" class="' + cls + '" data-mock-jump="' + i + '">' + (i + 1) + '</button>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
        '<span class="badge">' + esc(q.tag || '模拟考题') + (isWritten && q.points ? ' · ' + q.points + ' 分' : '') + '</span>' +
        '<span class="muted mono"><strong>' + (mockState.cursor + 1) + '</strong> / ' + qs.length + '</span>' +
      '</div>' +
      '<div style="font-size:16px;font-weight:700;margin-bottom:10px;">' + (ES.renderRichText ? ES.renderRichText(q.question) : esc(q.question)) + '</div>' +
      (q.code ? '<div class="code-block" style="margin-bottom:12px;">' + esc(q.code) + '</div>' : '') +
      answerHtml +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;">' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-prev">← 上一题</button>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-quit">退出模考</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-next">' + nextLabel + '</button>' +
      '</div>' +
    '</div>';
  }

  function bindMockEvents(box, course) {
    box.querySelectorAll('[data-mock-start]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-mock-start').split(',');
        var prio = document.getElementById('mock-prio-weak');
        var written = b.getAttribute('data-mock-written');
        var writtenSpec = null;
        if (written) {
          var wp = written.split(',');
          writtenSpec = {
            calc: parseInt(wp[0], 10) || 0,
            short: parseInt(wp[1], 10) || 0,
            analysis: parseInt(wp[2], 10) || 0
          };
        }
        startMockExam(course, parseInt(parts[0], 10), parseInt(parts[1], 10), !prio || prio.checked, writtenSpec);
      };
    });
    box.querySelectorAll('[data-mock-opt]').forEach(function (b) {
      b.onclick = function () {
        if (!mockState || mockState.submitted) return;
        mockState.answers[mockState.cursor] = parseInt(b.getAttribute('data-mock-opt'), 10);
        refreshMockStage(course);
      };
    });
    var writtenInput = box.querySelector('#mock-written-input');
    if (writtenInput) {
      writtenInput.oninput = function () {
        if (!mockState || mockState.submitted) return;
        mockState.textAnswers[mockState.cursor] = writtenInput.value;
        var dot = box.querySelector('[data-mock-jump="' + mockState.cursor + '"]');
        if (dot) dot.classList.toggle('answered', !!writtenInput.value.trim());
        var cnt = box.querySelector('#mock-answered-count');
        if (cnt) cnt.textContent = '已答 ' + countMockAnswered() + '/' + mockState.questions.length;
        var chars = box.querySelector('#mock-written-chars');
        if (chars) chars.textContent = '已写 ' + writtenInput.value.trim().length + ' 字';
      };
      writtenInput.onkeydown = function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          var nextB = box.querySelector('#btn-mock-next');
          if (nextB) nextB.click();
        }
      };
    }
    box.querySelectorAll('[data-mock-jump]').forEach(function (b) {
      b.onclick = function () {
        if (!mockState) return;
        mockState.cursor = parseInt(b.getAttribute('data-mock-jump'), 10);
        refreshMockStage(course);
      };
    });
    var prev = box.querySelector('#btn-mock-prev');
    if (prev) prev.onclick = function () {
      mockState.cursor = (mockState.cursor - 1 + mockState.questions.length) % mockState.questions.length;
      refreshMockStage(course);
    };
    var next = box.querySelector('#btn-mock-next');
    if (next) next.onclick = function () {
      if (mockState.cursor === mockState.questions.length - 1) {
        submitMockExam(course, false);
      } else {
        mockState.cursor += 1;
        refreshMockStage(course);
      }
    };
    var flag = box.querySelector('#btn-mock-flag');
    if (flag) flag.onclick = function () {
      mockState.flags[mockState.cursor] = !mockState.flags[mockState.cursor];
      refreshMockStage(course);
    };
    var hideT = box.querySelector('#btn-mock-hide-timer');
    if (hideT) hideT.onclick = function () {
      mockState.hideTimer = !mockState.hideTimer;
      refreshMockStage(course);
    };
    var sub = box.querySelector('#btn-mock-submit');
    if (sub) sub.onclick = function () {
      var unanswered = mockState.questions.length - countMockAnswered();
      var mix = mockState.questions.some(isWrittenQuestion);
      if (unanswered > 0 && !confirm('还有 ' + unanswered + ' 道题未作答，确定现在' + (mix ? '交卷' : '交卷估分') + '吗？')) return;
      submitMockExam(course, false);
    };
    var copyAi = box.querySelector('#btn-mock-copy-ai');
    if (copyAi) copyAi.onclick = function () {
      var text = buildMockExportText(course);
      copyTextToClipboard(text).then(function (ok) {
        if (ok) {
          var prevLabel = copyAi.textContent;
          copyAi.textContent = '✓ 已复制整卷';
          setTimeout(function () { if (document.body.contains(copyAi)) copyAi.textContent = prevLabel; }, 1600);
        }
        if (ES.showToast) ES.showToast(ok ? '已复制整卷与作答，可直接粘贴给 AI 批改' : '复制失败，请改用「导出 .md」');
      });
    };
    var downloadAi = box.querySelector('#btn-mock-download-ai');
    if (downloadAi) downloadAi.onclick = function () {
      downloadTextFile(mockExportFilename(course), buildMockExportText(course));
      if (ES.showToast) ES.showToast('已导出本卷 .md，可发给 AI 批改');
    };
    function triggerAskAiGrade() {
      var text = buildMockExportText(course);
      var wCnt = mockState.questions.filter(isWrittenQuestion).length;
      var mCnt = mockState.questions.length - wCnt;
      if (ES.ai && typeof ES.ai.askText === 'function') {
        ES.ai.askText(text, {
          tag: '模拟考批改',
          displayText: '📄 请帮我批改《' + (course.shortName || course.name) + '》综合模拟卷（' + mCnt + ' 选择 + ' + wCnt + ' 主观题，请输出可导入成绩单 JSON）'
        });
      } else if (ES.showToast) {
        ES.showToast('AI 助教未加载，请用「复制整卷」');
      }
    }
    function triggerLocalGrade() {
      var res = autoGradeWrittenLocally(course);
      if (ES.showToast) ES.showToast(res.ok ? ('⚡ 本地秒批完成：总分 ' + res.scoreLabel) : res.error);
    }
    var localG1 = box.querySelector('#btn-mock-local-grade');
    if (localG1) localG1.onclick = triggerLocalGrade;
    var localG2 = box.querySelector('#btn-mock-local-grade-2');
    if (localG2) localG2.onclick = triggerLocalGrade;

    var askAi = box.querySelector('#btn-mock-ask-ai');
    if (askAi) askAi.onclick = triggerAskAiGrade;
    var askAi2 = box.querySelector('#btn-mock-ask-ai-2');
    if (askAi2) askAi2.onclick = triggerAskAiGrade;

    var togJson = box.querySelector('#btn-mock-toggle-json');
    if (togJson) togJson.onclick = function () {
      mockState.showJsonBox = !mockState.showJsonBox;
      refreshMockStage(course);
    };
    var openJson = box.querySelector('#btn-mock-open-json');
    if (openJson) openJson.onclick = function () {
      mockState.showJsonBox = true;
      refreshMockStage(course);
    };
    var cancelJson = box.querySelector('#btn-mock-cancel-json');
    if (cancelJson) cancelJson.onclick = function () {
      mockState.showJsonBox = false;
      refreshMockStage(course);
    };
    var parseJsonBtn = box.querySelector('#btn-mock-parse-json');
    if (parseJsonBtn) parseJsonBtn.onclick = function () {
      var ta = box.querySelector('#mock-json-paste');
      var raw = ta ? ta.value : '';
      var res = importAiGrade(raw, course);
      if (ES.showToast) ES.showToast(res.ok ? ('🎉 成绩单已生成：' + res.scoreLabel) : res.error);
    };

    box.querySelectorAll('[data-mock-filter]').forEach(function (b) {
      b.onclick = function () {
        mockState.reviewFilter = b.getAttribute('data-mock-filter') || 'all';
        refreshMockStage(course);
      };
    });
    box.querySelectorAll('[data-mock-self-grade]').forEach(function (b) {
      b.onclick = function () {
        var qid = b.getAttribute('data-mock-self-grade');
        var qMax = Number(b.getAttribute('data-mock-self-max')) || 10;
        var curItem = mockState.aiGrade && mockState.aiGrade.itemsById && mockState.aiGrade.itemsById[qid];
        var valStr = prompt('请输入本题得分（0 ~ ' + qMax + ' 分）：', curItem ? String(curItem.score) : String(qMax));
        if (valStr === null) return;
        var sc = Math.max(0, Math.min(qMax, Math.round((parseFloat(valStr) || 0) * 10) / 10));
        if (!mockState.aiGrade) mockState.aiGrade = { summary: '', weakPoints: [], itemsById: {}, importedAt: Date.now() };
        var prev = mockState.aiGrade.itemsById[qid] || {};
        mockState.aiGrade.itemsById[qid] = {
          score: sc,
          maxScore: qMax,
          verdict: sc >= qMax - 0.01 ? 'full' : (sc > 0 ? 'partial' : 'wrong'),
          comment: prev.comment || '手动自评打分',
          missedPoints: prev.missedPoints || [],
          suggestion: prev.suggestion || ''
        };
        saveMockToHistory(course, mockState);
        refreshMockStage(course);
      };
    });
    box.querySelectorAll('[data-mock-ai-weak]').forEach(function (b) {
      b.onclick = function () {
        var topic = b.getAttribute('data-mock-ai-weak');
        if (ES.ai && typeof ES.ai.askText === 'function') {
          ES.ai.askText(
            '我在《' + course.name + '》模拟考中暴露了薄弱点「' + topic + '」。请先用 3 句话帮我扫盲核心考点和易错坑，再出 2 道针对性巩固题考我（答案与解析用 <details><summary>👉 点击查看答案与解析</summary>...</details> 折叠）。',
            { tag: '薄弱点特训', displayText: '🎯 针对薄弱点「' + topic + '」出 2 道巩固题' }
          );
        }
      };
    });
    box.querySelectorAll('[data-mock-go-essay]').forEach(function (b) {
      b.onclick = function () {
        var eid = b.getAttribute('data-mock-go-essay');
        ES.navigate({ tab: 'recite', reciteMode: 'cloze', essayId: eid });
      };
    });
    box.querySelectorAll('[data-mock-open-hist]').forEach(function (b) {
      b.onclick = function () {
        var hid = b.getAttribute('data-mock-open-hist');
        var st = ES.getState ? ES.getState() : {};
        var found = ((st.mockHistory && st.mockHistory[course.id]) || []).find(function (x) { return x.id === hid; });
        if (!found) return;
        clearMockTimer();
        mockState = {
          id: found.id,
          courseId: course.id,
          questions: found.questions || [],
          answers: found.answers || {},
          textAnswers: found.textAnswers || {},
          flags: {},
          cursor: 0,
          totalSec: found.totalSec || 0,
          remainSec: found.remainSec || 0,
          hideTimer: false,
          submitted: true,
          reviewFilter: 'all',
          showJsonBox: false,
          aiGrade: found.aiGrade || null,
          timerId: null
        };
        refreshMockStage(course);
      };
    });
    var clearHist = box.querySelector('#btn-mock-clear-hist');
    if (clearHist) clearHist.onclick = function () {
      if (!confirm('确定清空本科目的历次模拟考成绩档案吗？')) return;
      var st = ES.getState ? ES.getState() : null;
      if (st && st.mockHistory) {
        st.mockHistory[course.id] = [];
        if (ES.saveState) ES.saveState();
      }
      refreshMockStage(course);
    };

    var quit = box.querySelector('#btn-mock-quit');
    if (quit) quit.onclick = function () {
      clearMockTimer();
      mockState = null;
      refreshMockStage(course);
    };
    var restart = box.querySelector('#btn-mock-restart');
    if (restart) restart.onclick = function () {
      clearMockTimer();
      mockState = null;
      refreshMockStage(course);
    };
    box.querySelectorAll('[data-mock-drill-tag]').forEach(function (drillTag) {
      drillTag.onclick = function () {
        var tg = drillTag.getAttribute('data-mock-drill-tag');
        clearMockTimer();
        mockState = null;
        ES.navigate({ tab: 'practice', practiceSub: 'quiz', quizFilter: tg });
      };
    });
    animateScoreRings(box);
  }

  function renderMockExam(course) {
    return '<div id="mock-exam-stage">' + buildMockInner(course) + '</div>';
  }

  // =========================================================================
  // 4. FSRS 启发式间隔重复术语闪卡（简答题已独立为「全览背诵清单」，不再做翻卡）
  // =========================================================================
  var fcFilter = 'due'; // due | glossary | all-list
  var fcFlipped = false;
  var fcIndex = 0;

  function buildFlashcardDeck(course) {
    var st = ES.getState ? ES.getState() : {};
    var srs = st.srs || {};
    var now = Date.now();
    var all = [];

    (course.glossary || []).forEach(function (g) {
      var key = course.id + ':g:' + g.term;
      var rec = srs[key] || { interval: 0, ease: 2.5, reps: 0, dueAt: 0 };
      all.push({
        key: key,
        kind: 'glossary',
        badge: g.category || '核心术语',
        front: g.term,
        frontSub: g.en || '',
        backMain: stripMarkup(g.plain),
        backAnalogy: g.analogy ? stripMarkup(g.analogy) : '',
        backExam: g.exam ? stripMarkup(g.exam) : '',
        rec: rec,
        isDue: !rec.dueAt || rec.dueAt <= now
      });
    });

    return all;
  }

  function getFilteredDeck(course) {
    var all = buildFlashcardDeck(course);
    var list = fcFilter === 'due'
      ? all.filter(function (c) { return c.isDue; })
      : all.slice();
    // 未学 / 到期优先
    list.sort(function (a, b) {
      if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
      return (a.rec.dueAt || 0) - (b.rec.dueAt || 0);
    });
    return { all: all, list: list };
  }

  function gradeFlashcard(course, card, rating) {
    // rating: 1=忘了, 2=模糊, 3=记住, 4=秒杀
    var st = ES.getState ? ES.getState() : null;
    if (!st) return;
    if (!st.srs) st.srs = {};
    var rec = st.srs[card.key] || { interval: 0, ease: 2.5, reps: 0, dueAt: 0 };
    var now = Date.now();
    var DAY = 86400000;

    if (rating === 1) {
      rec.reps = 0;
      rec.interval = 0;
      rec.ease = Math.max(1.3, (rec.ease || 2.5) - 0.2);
      rec.dueAt = now + 10 * 60 * 1000; // 10 分钟后再见
    } else if (rating === 2) {
      rec.reps = Math.max(1, rec.reps);
      rec.interval = Math.max(1, Math.round((rec.interval || 1) * 1.2));
      rec.ease = Math.max(1.4, (rec.ease || 2.5) - 0.1);
      rec.dueAt = now + rec.interval * DAY;
    } else if (rating === 3) {
      rec.reps = (rec.reps || 0) + 1;
      if (rec.reps === 1) rec.interval = 1;
      else if (rec.reps === 2) rec.interval = 3;
      else rec.interval = Math.round(rec.interval * (rec.ease || 2.5));
      rec.dueAt = now + rec.interval * DAY;
    } else {
      rec.reps = (rec.reps || 0) + 1;
      rec.ease = Math.min(3.0, (rec.ease || 2.5) + 0.15);
      rec.interval = rec.reps === 1 ? 4 : Math.round(Math.max(2, rec.interval) * rec.ease * 1.3);
      rec.dueAt = now + rec.interval * DAY;
    }

    st.srs[card.key] = rec;
    if (ES.saveState) ES.saveState();
    if (ES.logActivity) ES.logActivity(1);

    fcFlipped = false;
    if (fcFilter !== 'due') fcIndex += 1;
    refreshFlashcardStage(course);
  }

  function refreshFlashcardStage(course) {
    var box = document.getElementById('flashcard-stage');
    if (box) {
      box.innerHTML = buildFlashcardsInner(course);
      bindFlashcardEvents(box, course);
    } else if (ES.rerender) {
      ES.rerender();
    }
  }

  function buildFlashcardsInner(course) {
    var data = getFilteredDeck(course);
    var dueTotal = data.all.filter(function (c) { return c.isDue; }).length;
    var masteredTotal = data.all.filter(function (c) { return (c.rec.reps || 0) >= 2 && !c.isDue; }).length;
    var essayCnt = (course.essays || []).length;

    var head = '<div class="pill-tabs" style="margin-top:-4px;">' +
      '<button type="button" class="pill-tab ' + (fcFilter === 'due' ? 'active' : '') + '" data-fc-filter="due">待复习术语 (' + dueTotal + ')</button>' +
      '<button type="button" class="pill-tab ' + (fcFilter === 'glossary' ? 'active' : '') + '" data-fc-filter="glossary">全部术语卡 (' + data.all.length + ')</button>' +
      '<button type="button" class="pill-tab ' + (fcFilter === 'all-list' ? 'active' : '') + '" data-fc-filter="all-list">📋 术语速览表</button>' +
      (essayCnt ? '<button type="button" class="pill-tab" data-fc-go-essay="1">📄 全部简答清单 (' + essayCnt + ') →</button>' : '') +
    '</div>';

    if (fcFilter === 'all-list') {
      var fmt = function (s) {
        var e = esc(s);
        if (course.id === 'math-2026' && ES.formatMath) return ES.formatMath(e);
        if (course.id === 'net-2026' && ES.formatNetPowers) return ES.formatNetPowers(e);
        return e;
      };
      return head + '<div class="essay-sheet">' +
        data.all.map(function (c, i) {
          var isMast = (c.rec.reps || 0) >= 2 && !c.isDue;
          return '<div class="fc-list-row' + (isMast ? ' is-mastered' : '') + '">' +
            '<div class="fc-list-head">' +
              '<strong>' + (i + 1) + '. ' + esc(c.front) + (c.frontSub ? ' <span class="muted" style="font-weight:400;font-size:12.5px;">' + esc(c.frontSub) + '</span>' : '') + '</strong>' +
              '<span class="badge ' + (isMast ? 'badge-ok' : '') + '">' + (isMast ? '已稳固' : esc(c.badge)) + '</span>' +
            '</div>' +
            '<div class="fc-list-body">' + fmt(c.backMain) + '</div>' +
          '</div>';
        }).join('') +
      '</div>';
    }

    if (!data.list.length) {
      return head + '<div class="card card-done" style="text-align:center;padding:30px 18px;">' +
        '<div style="font-size:34px;margin-bottom:6px;">🎉</div>' +
        '<h3 style="margin:0 0 6px;">今日到期术语闪卡已全部清空！</h3>' +
        '<p class="muted" style="margin:0 0 14px;">已稳固掌握 ' + masteredTotal + ' / ' + data.all.length + ' 个核心术语，按遗忘曲线到点自动浮现复习。</p>' +
        '<div class="btn-row" style="justify-content:center;">' +
          '<button type="button" class="btn btn-primary btn-sm" data-fc-filter="glossary">继续刷全部术语卡</button>' +
          (essayCnt ? '<button type="button" class="btn btn-outline btn-sm" data-fc-go-essay="1">去背全部简答清单 →</button>' : '') +
        '</div>' +
      '</div>';
    }

    if (fcIndex >= data.list.length) fcIndex = 0;
    if (fcIndex < 0) fcIndex = data.list.length - 1;
    var card = data.list[fcIndex];
    var fmtCard = function (s) {
      var e = esc(s);
      if (course.id === 'math-2026' && ES.formatMath) return ES.formatMath(e);
      if (course.id === 'net-2026' && ES.formatNetPowers) return ES.formatNetPowers(e);
      return e;
    };

    return head +
      '<div class="card fc-card ' + (fcFlipped ? 'flipped' : '') + '" id="fc-main-card">' +
        '<div class="fc-top">' +
          '<span class="badge">' + esc(card.badge) + '</span>' +
          '<span class="muted mono" style="font-size:12.5px;">' + (fcIndex + 1) + ' / ' + data.list.length + ' · 已稳固 ' + masteredTotal + '</span>' +
        '</div>' +
        '<div class="fc-front">' +
          '<div class="fc-term">' + esc(card.front) + '</div>' +
          (card.frontSub ? '<div class="fc-sub">' + esc(card.frontSub) + '</div>' : '') +
        '</div>' +
        (fcFlipped ? (
          '<div class="fc-back">' +
            '<div class="fc-answer">' + fmtCard(card.backMain) + '</div>' +
            (card.backAnalogy ? '<div class="fc-extra analogy">' + fmtCard(card.backAnalogy) + '</div>' : '') +
            (card.backExam ? '<div class="fc-extra exam">' + fmtCard(card.backExam) + '</div>' : '') +
          '</div>' +
          '<div class="fc-grade-row">' +
            '<button type="button" class="fc-grade-btn g1" data-fc-grade="1"><strong>1 · 忘了</strong><span>10分钟</span></button>' +
            '<button type="button" class="fc-grade-btn g2" data-fc-grade="2"><strong>2 · 模糊</strong><span>1天后</span></button>' +
            '<button type="button" class="fc-grade-btn g3" data-fc-grade="3"><strong>3 · 记住</strong><span>' + (card.rec.reps ? Math.max(3, Math.round((card.rec.interval || 1) * (card.rec.ease || 2.5))) : 1) + '天后</span></button>' +
            '<button type="button" class="fc-grade-btn g4" data-fc-grade="4"><strong>4 · 秒杀</strong><span>' + (card.rec.reps ? Math.max(5, Math.round((card.rec.interval || 2) * (card.rec.ease || 2.5) * 1.3)) : 4) + '天后</span></button>' +
          '</div>'
        ) : (
          '<div class="fc-flip-wrap">' +
            '<button type="button" class="btn btn-primary" id="btn-fc-flip">翻转查看解析 (Space)</button>' +
          '</div>'
        )) +
      '</div>';
  }

  function bindFlashcardEvents(box, course) {
    box.querySelectorAll('[data-fc-filter]').forEach(function (b) {
      b.onclick = function () {
        fcFilter = b.getAttribute('data-fc-filter');
        fcIndex = 0;
        fcFlipped = false;
        refreshFlashcardStage(course);
      };
    });
    box.querySelectorAll('[data-fc-go-essay]').forEach(function (b) {
      b.onclick = function () {
        ES.navigate({ tab: 'recite', reciteMode: 'cloze' });
      };
    });
    var flip = box.querySelector('#btn-fc-flip');
    if (flip) flip.onclick = function () {
      fcFlipped = true;
      refreshFlashcardStage(course);
    };
    box.querySelectorAll('[data-fc-grade]').forEach(function (b) {
      b.onclick = function () {
        var data = getFilteredDeck(course);
        var card = data.list[fcIndex];
        if (!card) return;
        gradeFlashcard(course, card, parseInt(b.getAttribute('data-fc-grade'), 10));
      };
    });
  }

  function renderFlashcards(course) {
    return '<div id="flashcard-stage">' + buildFlashcardsInner(course) + '</div>';
  }

  function getDueFlashcardCount(course) {
    if (!course) return 0;
    return buildFlashcardDeck(course).filter(function (c) { return c.isDue; }).length;
  }

  // =========================================================================
  // 5. 首页 28 天学习热力图 + 连胜打卡 + 薄弱模块雷达 + JSON 备份恢复
  // =========================================================================
  function calcStreak(dailyLog) {
    var streak = 0;
    var offset = (dailyLog[todayKey(0)] || 0) > 0 ? 0 : -1;
    while (offset >= -365) {
      if ((dailyLog[todayKey(offset)] || 0) > 0) {
        streak += 1;
        offset -= 1;
      } else {
        break;
      }
    }
    return streak;
  }

  function renderHomeWidgets(course) {
    var host = document.getElementById('home-power-dashboard');
    if (!host || !course) return;
    var st = ES.getState ? ES.getState() : {};
    var log = st.dailyLog || {};
    var streak = calcStreak(log);
    var todayCnt = log[todayKey(0)] || 0;
    var dueFc = getDueFlashcardCount(course);

    // 28 天热力图
    var cells = [];
    for (var d = -27; d <= 0; d++) {
      var k = todayKey(d);
      var v = log[k] || 0;
      var lv = v === 0 ? 0 : (v <= 3 ? 1 : (v <= 8 ? 2 : (v <= 16 ? 3 : 4)));
      cells.push('<span class="hm-cell lv-' + lv + (d === 0 ? ' today' : '') + '" title="' + k + ' · 完成 ' + v + ' 项学习"></span>');
    }

    // 薄弱模块雷达（统计本科目各刷题模块正确率）
    var ansMap = (st.quizAnswers && st.quizAnswers[course.id]) || {};
    var byTag = {};
    (course.quizzes || []).forEach(function (q) {
      var a = ansMap[q.id];
      if (!a) return;
      var t = q.tag || '高频考点';
      if (!byTag[t]) byTag[t] = { ok: 0, tot: 0 };
      byTag[t].tot += 1;
      if (a.correct) byTag[t].ok += 1;
    });
    var tagStats = Object.keys(byTag).map(function (t) {
      var r = byTag[t];
      return { tag: t, ok: r.ok, tot: r.tot, pct: Math.round((r.ok / r.tot) * 100) };
    }).sort(function (a, b) { return a.pct - b.pct; });

    var weakHtml = '';
    if (tagStats.length >= 1) {
      var weakest = tagStats[0];
      weakHtml =
        '<div class="weak-radar-box">' +
          '<div class="weak-radar-head">' +
            '<span>模块正确率诊断</span>' +
            (weakest.pct < 85
              ? '<button type="button" class="mini-btn" data-home-weak="' + esc(weakest.tag) + '">直击薄弱：' + esc(weakest.tag) + ' →</button>'
              : '<span class="badge badge-ok">各模块表现稳健</span>') +
          '</div>' +
          '<div class="weak-bars">' +
            tagStats.slice(0, 5).map(function (ts) {
              return '<div class="weak-bar-item" data-home-weak="' + esc(ts.tag) + '">' +
                '<div class="weak-bar-top"><span>' + esc(ts.tag) + '</span><span class="mono">' + ts.pct + '% (' + ts.ok + '/' + ts.tot + ')</span></div>' +
                '<div class="mock-radar-track"><div class="mock-radar-fill ' + (ts.pct >= 80 ? 'ok' : (ts.pct >= 60 ? 'mid' : 'low')) + '" style="width:' + ts.pct + '%;"></div></div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    host.innerHTML =
      '<div class="card power-card">' +
        '<div class="power-top">' +
          '<div class="power-streak">' +
            '<span class="streak-flame">' + (streak > 0 ? '🔥 连续学习 ' + streak + ' 天' : '🌊 开启今日冲刺') + '</span>' +
            '<span class="muted mono" style="font-size:12.5px;">今日 ' + todayCnt + ' 项</span>' +
          '</div>' +
          '<div class="hm-grid" aria-label="近28天学习热力图">' + cells.join('') + '</div>' +
        '</div>' +
        '<div class="power-quick-row">' +
          '<button type="button" class="power-chip" id="home-go-recite">🎙️ 简答背题舱</button>' +
          '<button type="button" class="power-chip" id="home-go-dictate">✍️ 白纸全默写</button>' +
          '<button type="button" class="power-chip" id="home-go-mock">🎯 限时模拟考</button>' +
          '<button type="button" class="power-chip" id="home-go-fc">🧠 术语闪卡' + (dueFc > 0 ? ' <span class="power-chip-num">' + dueFc + '</span>' : '') + '</button>' +
          '<button type="button" class="power-chip" id="home-go-cmdk">⌘K 速搜</button>' +
        '</div>' +
        weakHtml +
      '</div>';

    var goRecite = document.getElementById('home-go-recite');
    if (goRecite) goRecite.onclick = function () { ES.navigate({ tab: 'recite', reciteMode: 'cloze' }); };
    var goDictate = document.getElementById('home-go-dictate');
    if (goDictate) goDictate.onclick = function () { ES.navigate({ tab: 'recite', reciteMode: 'dictate' }); };
    var goMock = document.getElementById('home-go-mock');
    if (goMock) goMock.onclick = function () { ES.navigate({ tab: 'practice', practiceSub: 'mock' }); };
    var goFc = document.getElementById('home-go-fc');
    if (goFc) goFc.onclick = function () { ES.navigate({ tab: 'practice', practiceSub: 'flashcards' }); };
    var goCmdk = document.getElementById('home-go-cmdk');
    if (goCmdk) goCmdk.onclick = openCmdk;
    host.querySelectorAll('[data-home-weak]').forEach(function (el) {
      el.onclick = function () {
        ES.navigate({ tab: 'practice', practiceSub: 'quiz', quizFilter: el.getAttribute('data-home-weak') });
      };
    });
  }

  // =========================================================================
  // 6. 模拟考 & 闪卡专属键盘快捷键
  // =========================================================================
  function bindPowerKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('#cmdk-modal:not(.hidden), #term-modal:not(.hidden), #course-modal:not(.hidden), #svg-modal:not(.hidden)')) return;
      var el = e.target;
      if (el && el.closest && el.closest('#ai-drawer')) return;
      var tag = (el && el.tagName ? el.tagName : '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el && el.isContentEditable)) return;

      var ctx = ES.getContext ? ES.getContext() : {};
      var course = (ES.courses || []).find(function (c) { return c.id === ctx.courseId; });
      if (!course) return;

      // 模拟考快捷键：A-D/1-4 选答、Enter/→ 下一题、← 上一题、F 标记存疑
      if (ctx.tab === 'practice' && ctx.practiceSub === 'mock' && mockState && !mockState.submitted && mockState.courseId === course.id) {
        var up = e.key.length === 1 ? e.key.toUpperCase() : '';
        var idx = -1;
        var curQ = mockState.questions[mockState.cursor];
        if (up >= 'A' && up <= 'D') idx = up.charCodeAt(0) - 65;
        else if (up >= '1' && up <= '4') idx = up.charCodeAt(0) - 49;
        if (idx >= 0 && !isWrittenQuestion(curQ)) {
          e.preventDefault();
          mockState.answers[mockState.cursor] = idx;
          refreshMockStage(course);
          return;
        }
        if (up === 'F') {
          e.preventDefault();
          mockState.flags[mockState.cursor] = !mockState.flags[mockState.cursor];
          refreshMockStage(course);
          return;
        }
        if (e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault();
          if (mockState.cursor < mockState.questions.length - 1) {
            mockState.cursor += 1;
            refreshMockStage(course);
          } else if (e.key === 'Enter') {
            var subBtn = document.getElementById('btn-mock-submit');
            if (subBtn) subBtn.click();
          }
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          mockState.cursor = (mockState.cursor - 1 + mockState.questions.length) % mockState.questions.length;
          refreshMockStage(course);
          return;
        }
      }

      // 闪卡快捷键：Space/Enter 翻面，1-4 评分
      if (ctx.tab === 'practice' && ctx.practiceSub === 'flashcards') {
        if (!fcFlipped && (e.key === ' ' || e.key === 'Enter')) {
          var flipBtn = document.getElementById('btn-fc-flip');
          if (flipBtn) {
            e.preventDefault();
            flipBtn.click();
          }
          return;
        }
        if (fcFlipped && ['1', '2', '3', '4'].indexOf(e.key) >= 0) {
          var gBtn = document.querySelector('#flashcard-stage [data-fc-grade="' + e.key + '"]');
          if (gBtn) {
            e.preventDefault();
            gBtn.click();
          }
        }
      }
    });
  }

  function onAfterRender(course) {
    if (!course) return;
    if (document.getElementById('home-power-dashboard')) {
      renderHomeWidgets(course);
    }
    var mBox = document.getElementById('mock-exam-stage');
    if (mBox) bindMockEvents(mBox, course);
    var fBox = document.getElementById('flashcard-stage');
    if (fBox) bindFlashcardEvents(fBox, course);
  }

  ES.power = {
    openCmdk: openCmdk,
    closeCmdk: closeCmdk,
    renderMockExam: renderMockExam,
    renderFlashcards: renderFlashcards,
    getDueFlashcardCount: getDueFlashcardCount,
    parseAiGrade: parseAiGrade,
    importAiGrade: importAiGrade,
    onAfterRender: onAfterRender
  };

  window.addEventListener('beforeunload', function (e) {
    if (mockState && !mockState.submitted && countMockAnswered() > 0) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  window.addEventListener('DOMContentLoaded', function () {
    initCmdk();
    bindPowerKeyboard();
  });
})();
