/**
 * 高等数学（微积分 + 线性代数）互动速算与 4 套参考卷大题训练营（纯原生 JS，零外部依赖）
 * 0. exam_papers : 4 套期末参考卷 20 道完整计算大题手机直刷卡（套卷筛选 + 易错提示 + 分步详解 + 草稿板）
 * 1. limit_calc  : 极限与洛必达速算训练（随机无限出题 + 教材原题模式 + 手机快捷符号键 + 分步解析）
 * 2. deriv_int   : 导数、积分与定积分闯关器（含考前速查折叠卡 + 题号进度条）
 * 3. det_matrix  : 2/3 阶行列式与精确分数逆矩阵实时演示器（支持手机负号即时算）+ 伴随/行列式性质速算训练
 * 4. rank_system : 矩阵秩、向量相关性与线性方程组判解/通解训练营（直击模拟卷 54 分大头）
 */
(function () {
  'use strict';

  var pendingCalcId = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmt(s) {
    var safe = esc(s);
    return (window.ExamSprint && window.ExamSprint.formatMath)
      ? window.ExamSprint.formatMath(safe)
      : safe;
  }

  function fmtMultiline(s) {
    var lines = String(s == null ? '' : s).split('\n');
    return lines.map(function (line) {
      var isMatrixLine = /^\s*\[.*\]\s*$/.test(line) || /────+→/.test(line);
      var html = fmt(line);
      return isMatrixLine
        ? '<div class="math-matrix-line">' + html + '</div>'
        : '<div class="math-text-line">' + html + '</div>';
    }).join('');
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function fmtFrac(num, den) {
    if (den === 0) return '∞';
    if (num === 0) return '0';
    if (den < 0) { num = -num; den = -den; }
    var g = gcd(num, den);
    num /= g; den /= g;
    return den === 1 ? String(num) : (num + '/' + den);
  }

  // 解析用户输入的有理数（支持分数如 -6/5、小数如 -1.2、全角负号/斜杠）
  function parseNum(raw) {
    var s = String(raw || '').trim()
      .replace(/\s+/g, '')
      .replace(/[−–—]/g, '-')
      .replace(/／/g, '/');
    if (!s) return NaN;
    if (/^[+-]?\d+(\.\d+)?\/[+-]?\d+(\.\d+)?$/.test(s)) {
      var parts = s.split('/');
      var d = parseFloat(parts[1]);
      return d === 0 ? NaN : parseFloat(parts[0]) / d;
    }
    if (/^[+-]?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
    return NaN;
  }

  function numMatch(input, target) {
    var v = parseNum(input);
    return !isNaN(v) && Math.abs(v - target) < 1e-4;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function insertIntoInput(inputEl, tok) {
    if (!inputEl) return;
    if (tok === 'CLR') {
      inputEl.value = '';
      inputEl.focus();
      return;
    }
    if (tok === 'BS') {
      inputEl.value = inputEl.value.slice(0, -1);
      inputEl.focus();
      return;
    }
    var start = typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : inputEl.value.length;
    var end = typeof inputEl.selectionEnd === 'number' ? inputEl.selectionEnd : inputEl.value.length;
    var cur = inputEl.value;
    if (tok === '-' && start === 0 && cur.charAt(0) === '-') {
      inputEl.value = cur.slice(1);
    } else {
      inputEl.value = cur.slice(0, start) + tok + cur.slice(end);
      var nextPos = start + tok.length;
      try { inputEl.setSelectionRange(nextPos, nextPos); } catch (e) {}
    }
    inputEl.focus();
  }

  function buildQuickMathKeys(targetId) {
    var keys = [
      { tok: '-', label: '− 负号' },
      { tok: '/', label: '/ 分数线' },
      { tok: '.', label: '. 小数点' },
      { tok: '1/2', label: '1/2' },
      { tok: '0', label: '0' },
      { tok: 'BS', label: '⌫' },
      { tok: 'CLR', label: '清空' }
    ];
    return '<div class="math-quick-keys" role="group" aria-label="快捷数学符号输入">' +
      keys.map(function (k) {
        return '<button type="button" class="math-pad-key" data-pad-target="' + targetId + '" data-pad-tok="' + esc(k.tok) + '">' + esc(k.label) + '</button>';
      }).join('') +
    '</div>';
  }

  // =========================================================================
  // Lab 0：4 套期末参考卷 20 道完整计算大题手机直刷卡
  // =========================================================================
  function examPapersLab(container, ctx) {
    var mathCourse = (window.ExamSprint.courses || []).find(function (c) { return c.id === 'math-2026'; });
    var all = (mathCourse && mathCourse.calcQuestions) ? mathCourse.calcQuestions : [];
    if (!all.length) {
      container.innerHTML = '<div class="card"><p class="muted">暂无参考卷大题数据。</p></div>';
      return;
    }

    var paperTags = [];
    all.forEach(function (q) {
      if (q.tag && paperTags.indexOf(q.tag) < 0) paperTags.push(q.tag);
    });

    var filterTag = 'all';
    var cursor = 0;
    var showTip = false;
    var showSol = false;

    if (pendingCalcId) {
      var targetIdx = all.findIndex(function (q) { return q.id === pendingCalcId; });
      if (targetIdx >= 0) {
        filterTag = 'all';
        cursor = targetIdx;
      }
      pendingCalcId = null;
    }

    function getFiltered() {
      if (filterTag === 'all') return all;
      if (filterTag === 'unsolved') {
        return all.filter(function (q) { return !(ctx.isSolved && ctx.isSolved('exam_papers', q.id)); });
      }
      return all.filter(function (q) { return q.tag === filterTag; });
    }

    function countSolved() {
      if (!ctx.isSolved) return 0;
      return all.filter(function (q) { return ctx.isSolved('exam_papers', q.id); }).length;
    }

    function render() {
      var list = getFiltered();
      var solvedCnt = countSolved();
      var unsolvedCnt = all.length - solvedCnt;

      var filterHtml = '<div class="pill-tabs math-paper-filters" style="margin-top:0;margin-bottom:10px;">' +
        '<button type="button" class="pill-tab ' + (filterTag === 'all' ? 'active' : '') + '" data-ep-filter="all">全部 (' + all.length + ')</button>' +
        '<button type="button" class="pill-tab ' + (filterTag === 'unsolved' ? 'active' : '') + '" data-ep-filter="unsolved">未掌握 (' + unsolvedCnt + ')</button>' +
        paperTags.map(function (tg) {
          var cnt = all.filter(function (q) { return q.tag === tg; }).length;
          var shortLabel = tg.replace(/·.*$/, '') + ' (' + cnt + ')';
          return '<button type="button" class="pill-tab ' + (filterTag === tg ? 'active' : '') + '" data-ep-filter="' + esc(tg) + '" title="' + esc(tg) + '">' + esc(shortLabel) + '</button>';
        }).join('') +
      '</div>';

      if (!list.length) {
        container.innerHTML = '<div class="card">' +
          '<div class="section-title"><span>📄 4 套参考卷大题精刷</span><span class="badge badge-ok">已掌握 ' + solvedCnt + ' / ' + all.length + '</span></div>' +
          filterHtml +
          '<div style="text-align:center;padding:22px 10px;">' +
            '<div style="font-size:32px;">🎉</div>' +
            '<h3 style="margin:8px 0 6px;">20 道参考卷大题全部掌握！</h3>' +
            '<p class="muted" style="margin:0 0 12px;">点「全部」可以二刷复盘，或去模拟考检验综合手感。</p>' +
            '<button type="button" class="btn btn-primary btn-sm" data-ep-filter="all">回看全部 20 题</button>' +
          '</div></div>';
        return;
      }

      if (cursor >= list.length) cursor = 0;
      if (cursor < 0) cursor = list.length - 1;
      var q = list[cursor];
      var isDone = !!(ctx.isSolved && ctx.isSolved('exam_papers', q.id));

      var dotsHtml = '<div class="math-dot-strip">' +
        list.map(function (item, idx) {
          var dDone = !!(ctx.isSolved && ctx.isSolved('exam_papers', item.id));
          return '<button type="button" class="math-q-dot' + (idx === cursor ? ' current' : '') + (dDone ? ' solved' : '') + '" data-ep-jump="' + idx + '">' + (idx + 1) + '</button>';
        }).join('') +
      '</div>';

      container.innerHTML =
        '<div class="card">' +
          '<div class="section-title"><span>📄 4 套参考卷 20 大题直刷</span><span class="badge badge-ok">已掌握 ' + solvedCnt + ' / ' + all.length + '</span></div>' +
          '<p class="muted" style="margin:0 0 10px;font-size:13px;">手机无纸笔推荐刷法：<strong>先看题想思路 → 点提示防坑 → 展开对步骤</strong>，需要消元/换元随时点「✍️ 草稿板」手写演算！</p>' +
          filterHtml +
          dotsHtml +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0 8px;">' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span class="badge badge-warn">' + esc(q.tag || '参考卷大题') + '</span>' +
              (q.points ? '<span class="badge">' + q.points + ' 分</span>' : '') +
              (isDone ? '<span class="badge badge-ok">✓ 已掌握</span>' : '') +
            '</div>' +
            '<span class="muted mono" style="font-size:12.5px;"><strong>' + (cursor + 1) + '</strong> / ' + list.length + '</span>' +
          '</div>' +
          '<div class="math-calc-block math-calc-stem">' + fmtMultiline(q.question) + '</div>' +
          '<div class="btn-row" style="margin-top:12px;">' +
            (q.scoringTip ? '<button type="button" class="btn ' + (showTip ? 'btn-soft' : 'btn-outline') + ' btn-sm" id="ep-toggle-tip">' + (showTip ? '收起易错提示' : '💡 看易错提示') + '</button>' : '') +
            '<button type="button" class="btn ' + (showSol ? 'btn-soft' : 'btn-primary') + ' btn-sm" id="ep-toggle-sol">' + (showSol ? '🙈 遮盖标准详解' : '📌 展开标准分步详解') + '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-open-scratchpad="1">✍️ 打开草稿板</button>' +
          '</div>' +
          (showTip && q.scoringTip ? '<div class="callout trap" style="margin-top:10px;"><div class="callout-title">⚠️ 考场防扣分提示</div><div>' + fmt(q.scoringTip) + '</div></div>' : '') +
          (showSol ? '<div class="callout exam" style="margin-top:10px;"><div class="callout-title">📌 标准分步详解</div><div class="math-calc-block math-calc-ans">' + fmtMultiline(q.referenceAnswer) + '</div></div>' : '') +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--color-rule-2);">' +
            '<button type="button" class="btn btn-outline btn-sm" id="ep-prev">← 上一题</button>' +
            '<button type="button" class="btn ' + (isDone ? 'btn-soft' : 'btn-primary') + ' btn-sm" id="ep-mark-done">' + (isDone ? '✓ 已掌握（点此切下一题）' : '✓ 标记已掌握') + '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="ep-next">下一题 →</button>' +
          '</div>' +
        '</div>';
    }

    container.addEventListener('click', function (e) {
      var fBtn = e.target.closest('[data-ep-filter]');
      if (fBtn) {
        filterTag = fBtn.getAttribute('data-ep-filter');
        cursor = 0; showTip = false; showSol = false;
        render(); return;
      }
      var jBtn = e.target.closest('[data-ep-jump]');
      if (jBtn) {
        cursor = parseInt(jBtn.getAttribute('data-ep-jump'), 10) || 0;
        showTip = false; showSol = false;
        render(); return;
      }
      if (e.target.id === 'ep-toggle-tip') { showTip = !showTip; render(); return; }
      if (e.target.id === 'ep-toggle-sol') { showSol = !showSol; render(); return; }
      if (e.target.id === 'ep-prev') {
        var listP = getFiltered();
        if (listP.length) cursor = (cursor - 1 + listP.length) % listP.length;
        showTip = false; showSol = false;
        render(); return;
      }
      if (e.target.id === 'ep-next') {
        var listN = getFiltered();
        if (listN.length) cursor = (cursor + 1) % listN.length;
        showTip = false; showSol = false;
        render(); return;
      }
      if (e.target.id === 'ep-mark-done') {
        var listD = getFiltered();
        var curQ = listD[cursor];
        if (!curQ) return;
        var already = !!(ctx.isSolved && ctx.isSolved('exam_papers', curQ.id));
        if (!already) {
          if (ctx.markSolved) ctx.markSolved('exam_papers', curQ.id, all.length);
          if (ctx.showToast) ctx.showToast('已标记掌握「' + (curQ.tag || '本题') + '」✓');
        }
        var nextList = getFiltered();
        if (nextList.length) {
          if (filterTag === 'unsolved') {
            if (cursor >= nextList.length) cursor = 0;
          } else {
            cursor = (cursor + 1) % nextList.length;
          }
        }
        showTip = false; showSol = false;
        render(); return;
      }
    });

    render();
  }

  // =========================================================================
  // Lab 1：极限与洛必达速算训练
  // =========================================================================
  function limitCalcLab(container, ctx) {
    var mode = 'orig'; // orig | rand
    var origIdx = 0;
    var score = { ok: 0, total: 0 };
    var showSteps = false;
    var feedback = null;
    var userVal = '';

    var ORIG_LIST = [
      {
        tag: '等价无穷小 · 第二章填空 7',
        prompt: '计算极限：lim(x→0) (1 - cos 6x) / x² = ?',
        answer: 18,
        answerText: '18',
        hint: '记住 1 - cos□ ~ (1/2)□²，把 □ = 6x 代入！',
        steps: [
          '① 当 x → 0 时，6x → 0，满足等价无穷小条件。',
          '② 套公式 1 - cos(6x) ~ (1/2)·(6x)² = (1/2)·36x² = 18x²。',
          '③ 原式 = lim(x→0) (18x² / x²) = 18。'
        ]
      },
      {
        tag: '乘除等价替换 · 第二章计算 (4)',
        prompt: '计算极限：lim(x→0⁺) [sin 2x · (e^(3x²) - 1)] / [ln(1 - 5x) · tan(x²)] = ?（可填分数如 -6/5）',
        answer: -1.2,
        answerText: '-6/5（或 -1.2）',
        hint: '分子分母全是乘除因子，4 项全部一键替换为等价无穷小！',
        steps: [
          '① sin 2x ~ 2x，e^(3x²) - 1 ~ 3x²。',
          '② ln(1 - 5x) ~ -5x，tan(x²) ~ x²。',
          '③ 原式 = (2x · 3x²) / (-5x · x²) = 6 / (-5) = -6/5。'
        ]
      },
      {
        tag: '抓大头 · 第二章填空 6',
        prompt: '计算极限：lim(x→∞) (5 - 3x) / (5x) = ?（填分数或小数）',
        answer: -0.6,
        answerText: '-3/5（或 -0.6）',
        hint: 'x → ∞ 分式直接抓最高次项系数之比！',
        steps: [
          '① 分子最高次项为 -3x，分母最高次项为 5x（同为 1 次）。',
          '② 扔掉常数 5，取最高次系数比 = -3/5。'
        ]
      },
      {
        tag: '1^∞ 第二重要极限 · 第四章计算 (10)',
        prompt: '计算极限：lim(x→+∞) [(x + 1)/(x - 1)]^x = e^k，求指数 k = ?',
        answer: 2,
        answerText: '2（极限为 e²）',
        hint: '先把底数拆成 1 + □，再套「底数减 1 乘指数」！',
        steps: [
          '① 底数变形：(x+1)/(x-1) = 1 + 2/(x-1)，属于 1^∞ 型。',
          '② 底数减 1 乘指数：k = lim(x→+∞) [2/(x-1)] · x = 2。',
          '③ 故原极限 = e²，k = 2。'
        ]
      },
      {
        tag: '∞ - ∞ 通分洛必达 · 第四章计算 (7)',
        prompt: '计算极限：lim(x→0) [1/x - 1/(eˣ - 1)] = ?（填分数或小数）',
        answer: 0.5,
        answerText: '1/2（或 0.5）',
        hint: '先通分变成 0/0 型，分母 eˣ-1 用等价无穷小换 x，再用洛必达！',
        steps: [
          '① 通分得 (eˣ - 1 - x) / [x(eˣ - 1)]。',
          '② 分母用等价无穷小 eˣ - 1 ~ x，变为 (eˣ - 1 - x) / x²。',
          '③ 0/0 型用洛必达：lim (eˣ - 1) / (2x) = 1/2。'
        ]
      },
      {
        tag: '含参反求系数 · 第二章填空 8',
        prompt: '若 lim(x→1) (x² + ax + b) / (1 - x) = 5，求常数 a 的值 = ?',
        answer: -7,
        answerText: '-7（同时 b = 6）',
        hint: '分母趋于 0 且极限存在 ⇒ 分子在 x=1 必为 0，先消去 b 再约分或洛必达！',
        steps: [
          '① 分母 1 - 1 = 0，故分子 1 + a + b = 0 ⇒ b = -1 - a。',
          '② 对 0/0 型直接洛必达：lim(x→1) (2x + a) / (-1) = -(2 + a) = 5。',
          '③ 解得 a = -7（进而 b = 6）。'
        ]
      }
    ];

    function genRandom() {
      var kind = randInt(1, 4);
      if (kind === 1) {
        var k = pick([2, 4, 6, 8]);
        var d = pick([1, 2, 4]);
        var ans = (k * k) / (2 * d);
        return {
          tag: '随机生成 · 等价无穷小 (1-cos□)',
          prompt: '计算极限：lim(x→0) (1 - cos ' + k + 'x) / (' + (d === 1 ? '' : d) + 'x²) = ?',
          answer: ans,
          answerText: fmtFrac(k * k, 2 * d),
          hint: '1 - cos(' + k + 'x) ~ (1/2)(' + k + 'x)² = ' + (k * k / 2) + 'x²！',
          steps: [
            '① 当 x → 0 时，1 - cos(' + k + 'x) ~ (1/2)·(' + k + 'x)² = ' + (k * k / 2) + 'x²。',
            '② 除以 ' + (d === 1 ? '' : d) + 'x² 得 ' + fmtFrac(k * k, 2 * d) + '。'
          ]
        };
      } else if (kind === 2) {
        var a = pick([2, 3, 4, 5]);
        var b = pick([-3, -2, 2, 3, 4]);
        var c = pick([2, 3, 5]);
        return {
          tag: '随机生成 · 乘除等价无穷小',
          prompt: '计算极限：lim(x→0) [sin(' + a + 'x) · (e^(' + b + 'x) - 1)] / [' + c + 'x · tan(x)] = ?',
          answer: (a * b) / c,
          answerText: fmtFrac(a * b, c),
          hint: '全为乘除项：sin(ax)~ax，e^(bx)-1~bx，tan(x)~x！',
          steps: [
            '① 分子等价替换为 (' + a + 'x)·(' + b + 'x) = ' + (a * b) + 'x²。',
            '② 分母等价替换为 ' + c + 'x · x = ' + c + 'x²。',
            '③ 比值 = ' + fmtFrac(a * b, c) + '。'
          ]
        };
      } else if (kind === 3) {
        var p = pick([-4, -3, -2, 2, 3, 4]);
        var q = pick([2, 3, 5]);
        var signStr = p > 0 ? ' + ' : ' - ';
        var absP = Math.abs(p);
        return {
          tag: '随机生成 · 1^∞ 第二重要极限',
          prompt: '计算极限：lim(x→0) (1' + signStr + (absP === 1 ? '' : absP) + 'x/' + q + ')^(1/x) = e^k，求指数 k = ?',
          answer: p / q,
          answerText: fmtFrac(p, q),
          hint: '套口诀「底数减 1 乘指数」：□ · (1/x)！',
          steps: [
            '① 属于 1^∞ 型，□ = (' + p + '/' + q + ')x，指数 △ = 1/x。',
            '② 相乘得 k = ' + fmtFrac(p, q) + '，故极限为 e^(' + fmtFrac(p, q) + ')。'
          ]
        };
      } else {
        var m = pick([-6, -4, 3, 5, 7]);
        var n = pick([2, 3, 4, 5]);
        var r = randInt(1, 9);
        return {
          tag: '随机生成 · x→∞ 抓大头',
          prompt: '计算极限：lim(x→∞) (' + m + 'x³ + ' + r + 'x² - 1) / (' + n + 'x³ - 2x + 5) = ?',
          answer: m / n,
          answerText: fmtFrac(m, n),
          hint: '分子分母最高次都是 x³，直接取系数比！',
          steps: [
            '① 分子最高次项 ' + m + 'x³，分母最高次项 ' + n + 'x³。',
            '② 低次项全部忽略，系数比 = ' + fmtFrac(m, n) + '。'
          ]
        };
      }
    }

    var cur = ORIG_LIST[0];

    function checkLimitAnswer() {
      var inp = document.getElementById('lm-input');
      userVal = inp ? inp.value : '';
      if (!userVal.trim()) { ctx.showToast('先输入你的计算结果再核对哦！'); return; }
      var ok = numMatch(userVal, cur.answer);
      score.total += 1;
      if (ok) {
        score.ok += 1;
        if (mode === 'orig' && ctx.markSolved) ctx.markSolved('limit_calc', 'orig-' + origIdx, ORIG_LIST.length);
      }
      ctx.recordResult('limit_calc', ok);
      feedback = ok
        ? { ok: true, title: '✅ 算得又快又准！', msg: '标准答案：' + cur.answerText + '。继续下一题保持手感！' }
        : { ok: false, title: '❌ 差一点点，标准答案是：' + cur.answerText, msg: '点下方解析核对一下哪一步符号或系数算错了！' };
      showSteps = true;
      render();
    }

    function render() {
      container.innerHTML =
        '<div class="card">' +
          '<div class="section-title"><span>🎯 极限与洛必达速算训练</span><span class="badge badge-ok">答对 ' + score.ok + ' / ' + score.total + '</span></div>' +
          '<div class="btn-row" style="margin-top:0;margin-bottom:12px;">' +
            '<button type="button" class="btn btn-sm ' + (mode === 'orig' ? 'btn-primary' : 'btn-outline') + '" data-lm-mode="orig">📌 教材练习原题 (' + (origIdx + 1) + '/' + ORIG_LIST.length + ')</button>' +
            '<button type="button" class="btn btn-sm ' + (mode === 'rand' ? 'btn-primary' : 'btn-outline') + '" data-lm-mode="rand">🎲 随机生成新题</button>' +
            '<button type="button" class="btn btn-sm btn-outline" data-open-scratchpad="1">✍️ 草稿板</button>' +
          '</div>' +
          '<span class="badge badge-warn">' + fmt(cur.tag) + '</span>' +
          '<div class="math-exam-stem">' + fmt(cur.prompt) + '</div>' +
          '<div class="muted" style="font-size:13px;margin-bottom:10px;">💡 思路提示：' + fmt(cur.hint) + '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<input type="text" id="lm-input" class="search-bar" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" enterkeyhint="done" style="flex:1;min-width:150px;margin:0;" placeholder="输入数字或分数，如 18、-6/5、0.5" value="' + esc(userVal) + '" />' +
            '<button type="button" class="btn btn-primary btn-sm" id="lm-check">核对答案</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="lm-toggle-step">' + (showSteps ? '收起解析' : '看套路解析') + '</button>' +
            '<button type="button" class="btn btn-soft btn-sm" id="lm-next">下一题 →</button>' +
          '</div>' +
          buildQuickMathKeys('lm-input') +
          (feedback ? '<div class="callout ' + (feedback.ok ? 'exam' : 'trap') + '" style="margin-top:12px;"><div class="callout-title">' + fmt(feedback.title) + '</div><div>' + fmt(feedback.msg) + '</div></div>' : '') +
          (showSteps ? '<div class="callout analogy" style="margin-top:12px;"><div class="callout-title">📝 零基础分步套路</div><div>' + cur.steps.map(fmt).join('<br>') + '</div></div>' : '') +
        '</div>';
    }

    container.addEventListener('keydown', function (e) {
      if (e.target && e.target.id === 'lm-input' && e.key === 'Enter') {
        e.preventDefault();
        checkLimitAnswer();
      }
    });

    container.addEventListener('click', function (e) {
      var padBtn = e.target.closest('[data-pad-tok]');
      if (padBtn) {
        var inpP = document.getElementById(padBtn.getAttribute('data-pad-target'));
        insertIntoInput(inpP, padBtn.getAttribute('data-pad-tok'));
        if (inpP) userVal = inpP.value;
        return;
      }
      var mBtn = e.target.closest('[data-lm-mode]');
      if (mBtn) {
        mode = mBtn.getAttribute('data-lm-mode');
        cur = mode === 'orig' ? ORIG_LIST[origIdx] : genRandom();
        userVal = ''; feedback = null; showSteps = false;
        render(); return;
      }
      if (e.target.id === 'lm-check') { checkLimitAnswer(); return; }
      if (e.target.id === 'lm-toggle-step') {
        var inp2 = document.getElementById('lm-input');
        if (inp2) userVal = inp2.value;
        showSteps = !showSteps;
        render(); return;
      }
      if (e.target.id === 'lm-next') {
        if (mode === 'orig') {
          origIdx = (origIdx + 1) % ORIG_LIST.length;
          cur = ORIG_LIST[origIdx];
        } else {
          cur = genRandom();
        }
        userVal = ''; feedback = null; showSteps = false;
        render(); return;
      }
    });

    render();
  }

  // =========================================================================
  // Lab 2：导数与积分闯关器（含考前速查卡）
  // =========================================================================
  function derivIntLab(container, ctx) {
    var idx = 0;
    var picked = null;
    var showCheat = false;
    var score = { ok: 0, total: 0 };

    var TASKS = [
      {
        tag: '求导避坑 · 第三章计算 1',
        q: '求函数 y = 4/x⁵ - 1/x + e + ln 3 的导数 y\'（注意最后两项！）',
        opts: ['-20/x⁶ + 1/x²', '-20/x⁶ + 1/x² + e + 1/3', '-20/x⁴ - 1/x²', '20/x⁶ + 1/x²'],
        ans: 0,
        steps: '4x⁻⁵ 求导得 -20x⁻⁶；-x⁻¹ 求导得 +x⁻²；e 与 ln 3 都是纯常数，导数全为 0！'
      },
      {
        tag: '隐函数某点导数 · 第三章 §3.4 一.3',
        q: '已知 xy + 1 = e^(x+y)，求 x = 0 处的导数 dy/dx|_{x=0} = ？',
        opts: ['1', '-1', '0', '-2'],
        ans: 1,
        steps: '先代 x=0 得 1=e^y ⇒ y=0；两边求导 y + xy\' = e^(x+y)(1+y\')；直接代 (0,0) 得 0 = 1 + y\' ⇒ y\' = -1！'
      },
      {
        tag: '凑微分反向填空 · 第三章 §3.6',
        q: '要使等式 d( ___ ) = sin(2x) dx 成立，括号里应填入？（不计常数 C）',
        opts: ['cos(2x)', '-cos(2x)', '-(1/2)cos(2x)', '(1/2)cos(2x)'],
        ans: 2,
        steps: '检验求导：[-(1/2)cos 2x]\' = -(1/2)·(-sin 2x)·2 = sin 2x！凑微分漏掉系数 1/2 是头号易错点。'
      },
      {
        tag: '凑微分实战 · 第五章二.10',
        q: '计算不定积分 ∫ [(arcsin x)³ - 1] / √(1 - x²) dx = ？',
        opts: [
          '(arcsin x)⁴ - arcsin x + C',
          '(1/3)(arcsin x)³ - x + C',
          '3(arcsin x)² + C',
          '(1/4)(arcsin x)⁴ - arcsin x + C'
        ],
        ans: 3,
        steps: '一眼看出 dx/√(1-x²) = d(arcsin x)！令 u = arcsin x，原式 = ∫(u³ - 1)du = (1/4)u⁴ - u + C！'
      },
      {
        tag: '分部积分选 u · 第五章四.3',
        q: '用分部积分法计算 ∫ (1/√x)·ln x dx 时，按「反对幂指三」口诀应如何设 u 和 dv？',
        opts: [
          '选 u = ln x，dv = (1/√x)dx = d(2√x)，结果 2√x·ln x - 4√x + C',
          '选 u = 1/√x，dv = ln x dx',
          '直接分别积分再相乘：(2√x)·(x ln x - x) + C',
          '无法使用分部积分法'
        ],
        ans: 0,
        steps: '对数排在幂函数前面！选 u = ln x，把 (1/√x)dx 凑成 d(2√x)，原式 = 2√x·ln x - ∫2√x·(1/x)dx = 2√x·ln x - 4√x + C！'
      },
      {
        tag: '定积分铁律 · 对称区间与牛顿-莱布尼茨',
        q: '计算定积分 ∫₋₂² (x⁵·e^(x²) + 3x² + 1) dx = ？',
        opts: ['16', '20', '12', '0'],
        ans: 1,
        steps: '对称区间 [-2,2] 用「奇零偶倍」：x⁵·e^(x²) 是奇函数积分为 0；剩下偶函数 = 2∫₀² (3x²+1)dx = 2[x³+x]₀² = 2×(8+2) = 20！'
      },
      {
        tag: '优化建模原题 · 第四章 §4.5',
        q: '敌人沿正北逃跑，我军追击距离平方函数为 D(t) = 5t² - 15t + 16.25 (t≥0)，何时相距最近？',
        opts: ['t = 1 min', 't = 2 min', 't = 1.5 min', 't = 3 min'],
        ans: 2,
        steps: '令 D\'(t) = 10t - 15 = 0 ⇒ 唯一驻点 t = 1.5 min，且 D\'\'(t) = 10 > 0，故出发后 1.5 分钟相距最近！'
      }
    ];

    function render() {
      var t = TASKS[idx];
      var letters = ['A', 'B', 'C', 'D'];
      var dotsHtml = '<div class="math-dot-strip">' +
        TASKS.map(function (_, i) {
          var solved = !!(ctx.isSolved && ctx.isSolved('deriv_int', 'di-' + i));
          return '<button type="button" class="math-q-dot' + (i === idx ? ' current' : '') + (solved ? ' solved' : '') + '" data-di-jump="' + i + '">' + (i + 1) + '</button>';
        }).join('') +
      '</div>';

      var html = '<div class="card">' +
        '<div class="section-title"><span>📐 导数与积分真题闯关</span><span class="badge badge-ok">答对 ' + score.ok + ' / ' + score.total + '</span></div>' +
        dotsHtml +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0 10px;flex-wrap:wrap;">' +
          '<span class="badge badge-warn">' + esc(t.tag) + '（' + (idx + 1) + '/' + TASKS.length + '）</span>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="mini-btn" id="di-cheat-btn">' + (showCheat ? '收起速查卡' : '⚡ 口诀速查') + '</button>' +
            '<button type="button" class="mini-btn" data-open-scratchpad="1">✍️ 草稿板</button>' +
          '</div>' +
        '</div>';

      if (showCheat) {
        html += '<div class="callout analogy" style="margin:0 0 12px;font-size:13px;">' +
          '<div class="callout-title">⚡ 考前 10 秒速查</div>' +
          '<div>• <strong>常数导数为 0</strong>：e, ln3, tan(π/8) 全变 0<br>' +
          '• <strong>常用凑微分</strong>：(1/x²)dx=-d(1/x)；dx/√(1-x²)=d(arcsin x)；dx/(1+x²)=d(arctan x)<br>' +
          '• <strong>分部积分选 u</strong>：反 · 对 · 幂 · 指 · 三<br>' +
          '• <strong>定积分</strong>：F(b)-F(a)；换元必换限；[-a,a] 奇零偶倍</div>' +
        '</div>';
      }

      html += '<div class="math-exam-stem">' + fmt(t.q) + '</div>';
      t.opts.forEach(function (op, oi) {
        var cls = 'quiz-option';
        if (picked !== null) {
          if (oi === t.ans) cls += ' correct';
          else if (oi === picked && oi !== t.ans) cls += ' wrong';
        }
        html += '<button type="button" class="' + cls + '" data-di-opt="' + oi + '"' + (picked !== null ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + letters[oi] + '</span><span>' + fmt(op) + '</span>' +
        '</button>';
      });

      if (picked !== null) {
        var isOk = picked === t.ans;
        html += '<div class="callout ' + (isOk ? 'exam' : 'trap') + '" style="margin-top:10px;">' +
          '<div class="callout-title">' + (isOk ? '✅ 回答正确！' : '❌ 选错了，正确答案是 ' + letters[t.ans]) + '</div>' +
          '<div>' + fmt(t.steps) + '</div>' +
        '</div>';
      }

      html += '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;">' +
        '<button type="button" class="btn btn-outline btn-sm" id="di-prev">← 上一题</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="di-next">下一题 →</button>' +
      '</div></div>';

      container.innerHTML = html;
    }

    container.addEventListener('click', function (e) {
      if (e.target.id === 'di-cheat-btn') { showCheat = !showCheat; render(); return; }
      var jBtn = e.target.closest('[data-di-jump]');
      if (jBtn) { idx = parseInt(jBtn.getAttribute('data-di-jump'), 10) || 0; picked = null; render(); return; }
      var opt = e.target.closest('[data-di-opt]');
      if (opt && picked === null) {
        picked = parseInt(opt.getAttribute('data-di-opt'), 10);
        var ok = picked === TASKS[idx].ans;
        score.total += 1;
        if (ok) {
          score.ok += 1;
          if (ctx.markSolved) ctx.markSolved('deriv_int', 'di-' + idx, TASKS.length);
        }
        ctx.recordResult('deriv_int', ok);
        render(); return;
      }
      if (e.target.id === 'di-prev') { idx = (idx - 1 + TASKS.length) % TASKS.length; picked = null; render(); return; }
      if (e.target.id === 'di-next') { idx = (idx + 1) % TASKS.length; picked = null; render(); return; }
    });

    render();
  }

  // =========================================================================
  // Lab 3：行列式与逆矩阵实时演示器 + 模拟卷性质公式速算
  // =========================================================================
  function detMatrixLab(container, ctx) {
    var mat = [
      [2, 0, 1],
      [1, -2, -1],
      [-1, 3, 2]
    ];
    var presetName = '模拟卷三大题 1（|A| = -1）';

    var PRESETS = [
      { name: '模拟卷三大题 1（可逆）', m: [[2, 0, 1], [1, -2, -1], [-1, 3, 2]] },
      { name: '模拟卷六.1 的 A-2E', m: [[-2, 3, 3], [1, -1, 0], [-1, 2, 1]] },
      { name: '模拟卷四.1（t=5 相关）', m: [[1, 1, 1], [1, 2, 3], [1, 3, 5]] },
      { name: '模拟卷四.2 系数阵 C', m: [[1, 1, 1], [1, -1, 1], [-2, -1, 0]] }
    ];

    var fScore = { ok: 0, total: 0 };
    var fUser = '';
    var fFeedback = null;
    function genFormulaQ() {
      var kind = randInt(1, 3);
      if (kind === 1) {
        var k = pick([-3, -2, 2, 3]);
        var da = pick([-2, -1, 2, 3]);
        var db = pick([-2, 2, 3, 4]);
        var ans = Math.pow(k, 3) * da * db;
        return {
          key: 'kABT',
          tag: '模拟卷填空 2 同型 · |kABᵀ|',
          q: '设 A, B 为 3 阶方阵，|A| = ' + da + '，|B| = ' + db + '，求 |' + k + 'ABᵀ| = ?',
          ans: ans,
          ansText: String(ans),
          exp: '3 阶矩阵提系数 ' + k + ' 取 3 次方：(' + k + ')³ · |A| · |Bᵀ| = (' + Math.pow(k, 3) + ') × (' + da + ') × (' + db + ') = ' + ans + '。'
        };
      } else if (kind === 2) {
        var dA = pick([2, 3, -2]);
        var m = pick([2, 3]);
        var numC = 1 + m * dA;
        var denC = m;
        var numAns = Math.pow(numC, 3);
        var denAns = Math.pow(denC, 3) * dA;
        return {
          key: 'adjInv',
          tag: '模拟卷三.2 同型 · |(mA)⁻¹ + A*|',
          q: '已知 3 阶方阵 |A| = ' + dA + '，A* 为伴随矩阵，求 |(' + m + 'A)⁻¹ + A*| = ?（填分数如 125/16）',
          ans: numAns / denAns,
          ansText: fmtFrac(numAns, denAns),
          exp: '由 A* = |A|A⁻¹ = ' + dA + 'A⁻¹，合并得 |(' + fmtFrac(numC, denC) + ')A⁻¹| = (' + fmtFrac(numC, denC) + ')³ · (1/' + dA + ') = ' + fmtFrac(numAns, denAns) + '。'
        };
      } else {
        var a1 = pick([-1, 1, 2]), a2 = pick([1, 2, -2]), a3 = pick([-1, 2, 3]);
        var m1 = pick([2, 3, -2]), m2 = pick([1, -3, 4]), m3 = pick([2, -1, 3]);
        var ans = -a1 * m1 + a2 * m2 - a3 * m3;
        return {
          key: 'cofactor',
          tag: '练习册 P3 坑题 · 余子式转代数余子式',
          q: '3 阶行列式 D 第 2 行元素为 (' + a1 + ', ' + a2 + ', ' + a3 + ')，其对应【余子式】为 (' + m1 + ', ' + m2 + ', ' + m3 + ')，求 D = ?',
          ans: ans,
          ansText: String(ans),
          exp: '第 2 行 (i=2) 符号 (-1)^(2+j) 依次为 (-, +, -)：(-1)×(' + a1 + ')×(' + m1 + ') + (+1)×(' + a2 + ')×(' + m2 + ') + (-1)×(' + a3 + ')×(' + m3 + ') = ' + ans + '！'
        };
      }
    }
    var curQ = {
      key: 'origAdj',
      tag: '模拟卷三.2 原题 · |(2A)⁻¹ + A*|',
      q: '已知 3 阶方阵 |A| = 2，A* 为伴随矩阵，求 |(2A)⁻¹ + A*| = ?（填分数如 125/16）',
      ans: 125 / 16,
      ansText: '125/16',
      exp: 'A* = 2A⁻¹，(2A)⁻¹ = (1/2)A⁻¹，相加得 |(5/2)A⁻¹| = (5/2)³ · (1/2) = (125/8)×(1/2) = 125/16！'
    };

    function calc3x3(m) {
      var a = m[0][0], b = m[0][1], c = m[0][2];
      var d = m[1][0], e = m[1][1], f = m[1][2];
      var g = m[2][0], h = m[2][1], i = m[2][2];
      var c11 = (e * i - f * h), c12 = -(d * i - f * g), c13 = (d * h - e * g);
      var c21 = -(b * i - c * h), c22 = (a * i - c * g), c23 = -(a * h - b * g);
      var c31 = (b * f - c * e), c32 = -(a * f - c * d), c33 = (a * e - b * d);
      var det = a * c11 + b * c12 + c * c13;
      var adj = [
        [c11, c21, c31],
        [c12, c22, c32],
        [c13, c23, c33]
      ];
      return { det: det, c11: c11, c12: c12, c13: c13, adj: adj };
    }

    function buildLiveResultHtml() {
      var res = calc3x3(mat);
      var invHtml = '';
      if (res.det !== 0) {
        invHtml = '<div style="margin-top:8px;"><strong>✅ |A| = ' + res.det + ' ≠ 0 → 矩阵可逆！精确逆矩阵 A⁻¹ = (1/' + res.det + ')A*：</strong></div>' +
          '<div class="code-block" style="margin:6px 0 0;font-size:13px;">' +
          res.adj.map(function (row) {
            return '[ ' + row.map(function (v) { return fmtFrac(v, res.det).padStart(5, ' '); }).join('  ') + ' ]';
          }).join('\n') +
          '</div>';
      } else {
        invHtml = '<div class="callout trap" style="margin:8px 0 0;"><div class="callout-title">❌ |A| = 0 → 矩阵不可逆（奇异 / 列向量线性相关）！</div><div>行列式为 0 说明 R(A) &lt; 3，无法求逆矩阵。</div></div>';
      }
      return '<div class="callout-title">📐 按第 1 行展开实时过程</div>' +
        '<div>|A| = (' + mat[0][0] + ')×(' + res.c11 + ') + (' + mat[0][1] + ')×(' + res.c12 + ') + (' + mat[0][2] + ')×(' + res.c13 + ') = <strong>' + res.det + '</strong></div>' +
        invHtml;
    }

    function checkFormulaAns() {
      var inp = document.getElementById('dm-ans');
      fUser = inp ? inp.value : '';
      if (!fUser.trim()) { ctx.showToast('请输入你的答案！'); return; }
      var ok = numMatch(fUser, curQ.ans);
      fScore.total += 1;
      if (ok) {
        fScore.ok += 1;
        if (ctx.markSolved) ctx.markSolved('det_matrix', curQ.key || 'f', 4);
      }
      ctx.recordResult('det_matrix', ok);
      fFeedback = {
        ok: ok,
        title: ok ? '✅ 完全正确！答案就是 ' + curQ.ansText : '❌ 算错了，正确答案是 ' + curQ.ansText,
        exp: curQ.exp
      };
      render();
    }

    function render() {
      var gridHtml = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:270px;margin:10px auto;">';
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 3; c++) {
          gridHtml += '<input type="text" inputmode="text" autocomplete="off" class="search-bar math-mat-cell" data-mcell="' + r + ',' + c + '" style="margin:0;padding:8px 4px;text-align:center;font-weight:700;border-radius:10px;" value="' + mat[r][c] + '" aria-label="矩阵第' + (r + 1) + '行第' + (c + 1) + '列" />';
        }
      }
      gridHtml += '</div>';

      container.innerHTML =
        '<div class="card">' +
          '<div class="section-title"><span>🔢 3 阶行列式 &amp; 逆矩阵实时验算器</span><span class="badge">边改边算</span></div>' +
          '<div class="muted" style="font-size:12.5px;margin-bottom:8px;">当前矩阵：<strong id="dm-preset-name">' + esc(presetName) + '</strong>（支持直接填负数如 -2）</div>' +
          '<div class="btn-row" style="margin:0 0 8px;">' +
            PRESETS.map(function (p, i) {
              return '<button type="button" class="mini-btn" data-mpreset="' + i + '">' + esc(p.name) + '</button>';
            }).join('') +
          '</div>' +
          gridHtml +
          '<div id="dm-live-result" class="callout analogy" style="margin:10px 0 0;font-size:13px;">' + buildLiveResultHtml() + '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="section-title"><span>⚡ 行列式与伴随公式速算（模拟卷 24 分高频）</span><span class="badge badge-ok">' + fScore.ok + '/' + fScore.total + '</span></div>' +
          '<span class="badge badge-warn">' + fmt(curQ.tag) + '</span>' +
          '<div class="math-exam-stem">' + fmt(curQ.q) + '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<input type="text" id="dm-ans" class="search-bar" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" enterkeyhint="done" style="flex:1;min-width:140px;margin:0;" placeholder="输入数值或分数（如 125/16）" value="' + esc(fUser) + '" />' +
            '<button type="button" class="btn btn-primary btn-sm" id="dm-check">核对答案</button>' +
            '<button type="button" class="btn btn-soft btn-sm" id="dm-next">🎲 随机换一题</button>' +
          '</div>' +
          buildQuickMathKeys('dm-ans') +
          (fFeedback ? '<div class="callout ' + (fFeedback.ok ? 'exam' : 'trap') + '" style="margin-top:10px;"><div class="callout-title">' + fmt(fFeedback.title) + '</div><div>' + fmt(fFeedback.exp) + '</div></div>' : '') +
        '</div>';
    }

    container.addEventListener('input', function (e) {
      var cell = e.target.closest('[data-mcell]');
      if (cell) {
        var rc = cell.getAttribute('data-mcell').split(',');
        var raw = String(cell.value || '').trim().replace(/[−–—]/g, '-');
        if (raw === '' || raw === '-' || raw === '+') return;
        var v = parseFloat(raw);
        if (!isNaN(v)) {
          mat[parseInt(rc[0], 10)][parseInt(rc[1], 10)] = v;
          presetName = '自定义矩阵';
          var pn = document.getElementById('dm-preset-name');
          if (pn) pn.textContent = presetName;
          var liveBox = document.getElementById('dm-live-result');
          if (liveBox) liveBox.innerHTML = buildLiveResultHtml();
        }
      }
    });

    container.addEventListener('change', function (e) {
      var cell = e.target.closest('[data-mcell]');
      if (cell) {
        var rc = cell.getAttribute('data-mcell').split(',');
        var v = parseFloat(String(cell.value || '').trim().replace(/[−–—]/g, '-'));
        var clean = isNaN(v) ? 0 : v;
        mat[parseInt(rc[0], 10)][parseInt(rc[1], 10)] = clean;
        cell.value = String(clean);
        var liveBox = document.getElementById('dm-live-result');
        if (liveBox) liveBox.innerHTML = buildLiveResultHtml();
      }
    });

    container.addEventListener('keydown', function (e) {
      if (e.target && e.target.id === 'dm-ans' && e.key === 'Enter') {
        e.preventDefault();
        checkFormulaAns();
      }
    });

    container.addEventListener('click', function (e) {
      var padBtn = e.target.closest('[data-pad-tok]');
      if (padBtn) {
        var inpP = document.getElementById(padBtn.getAttribute('data-pad-target'));
        insertIntoInput(inpP, padBtn.getAttribute('data-pad-tok'));
        if (inpP) fUser = inpP.value;
        return;
      }
      var pb = e.target.closest('[data-mpreset]');
      if (pb) {
        var p = PRESETS[parseInt(pb.getAttribute('data-mpreset'), 10)];
        mat = p.m.map(function (row) { return row.slice(); });
        presetName = p.name;
        render(); return;
      }
      if (e.target.id === 'dm-check') { checkFormulaAns(); return; }
      if (e.target.id === 'dm-next') {
        curQ = genFormulaQ();
        fUser = ''; fFeedback = null;
        render(); return;
      }
    });

    render();
  }

  // =========================================================================
  // Lab 4：矩阵的秩与线性方程组判解训练营（模拟卷 54 分核心）
  // =========================================================================
  function rankSystemLab(container, ctx) {
    var idx = 0;
    var picked = null;
    var score = { ok: 0, total: 0 };

    var SCENARIOS = [
      {
        tag: '模拟卷五.1 原题 · 含参矩阵求秩',
        matrix: '[ 1   -1     1    2 ]\n[ 0   λ+3   -4   -4 ]\n[ 0   5-λ   μ-1   0 ]',
        q: '矩阵 A 经初等行变换化为上方行阶梯形，问何时 R(A) = 2 ？',
        opts: [
          '当 λ = 5 且 μ = 1 时 R(A) = 2；否则 R(A) = 3',
          '当 λ = 5 或 μ = 1 时 R(A) = 2',
          '当 λ = -3 且 μ = 1 时 R(A) = 2',
          '无论 λ, μ 取何值，R(A) 恒等于 3'
        ],
        ans: 0,
        exp: '第 2 行第 4 列是 -4 ≠ 0，所以前两行恒线性无关；R(A) = 2 当且仅当第 3 行全为 0，即 5 - λ = 0 且 μ - 1 = 0！'
      },
      {
        tag: '模拟卷六.2 原题 · 含参非齐次判解',
        matrix: '[ 1   1         -1        |   1   ]\n[ 0   1        λ+2        |   1   ]\n[ 0   0   -(λ+3)(λ-2)     |  2-λ  ]',
        q: '增广矩阵 Ā = (A | b) 化为上方行阶梯形（未知数 n = 3），当 λ = -3 时方程组解的情况是？',
        opts: [
          '有无穷多解',
          '无解（因为 R(A) = 2 < R(Ā) = 3）',
          '有唯一解',
          '仅有零解'
        ],
        ans: 1,
        exp: '代入 λ = -3：最后一行变成 [0, 0, 0 | 5]，左边全 0 右边非 0 出现矛盾行！故 R(A)=2 < R(Ā)=3，无解！（只有 λ=2 时整行全 0 才有无穷多解）。'
      },
      {
        tag: '模拟卷六.2 续 · 行最简形一键读通解',
        matrix: '[ 1   0  -5  |  0 ]\n[ 0   1   4  |  1 ]\n[ 0   0   0  |  0 ]',
        q: '取 λ = 2 代入化为上方行最简形，选 x₃ 为自由未知量，方程组的完整通解是？',
        opts: [
          'X = (0, 1, 0)ᵀ + k(-5, 4, 1)ᵀ (k∈R)',
          'X = (5, -4, 1)ᵀ + k(0, 1, 0)ᵀ (k∈R)',
          'X = (0, 1, 0)ᵀ + k(5, -4, 1)ᵀ (k∈R)',
          'X = k(5, -4, 1)ᵀ (k∈R)'
        ],
        ans: 2,
        exp: '移项得 x₁ = 5x₃，x₂ = 1 - 4x₃！自由量 x₃ = 0 得特解 (0,1,0)ᵀ；齐次取 x₃ = 1 得基础解系 (5,-4,1)ᵀ，合起来即 X = (0,1,0)ᵀ + k(5,-4,1)ᵀ！'
      },
      {
        tag: '模拟卷五.2 原题 · 极大无关组与线性表示',
        matrix: '  α₁  α₂  α₃  α₄  α₅\n[  1   0   0   1   0 ]\n[  0   1   0   3  -1 ]\n[  0   0   1  -1   1 ]\n[  0   0   0   0   0 ]',
        q: '向量组按列排矩阵化为上方行最简形，则秩、极大无关组与 α₅ 的线性表示分别是？',
        opts: [
          '秩=4，极大无关组 α₁,α₂,α₃,α₄',
          '秩=3，α₅ = α₁ + 3α₂ - α₃',
          '秩=3，α₅ = α₂ - α₃',
          '秩=3，极大无关组 α₁,α₂,α₃，α₅ = -α₂ + α₃'
        ],
        ans: 3,
        exp: '非零行=3 ⇒ 秩=3；主元列 1,2,3 ⇒ 极大无关组 α₁,α₂,α₃；直接照抄第 5 列 (0, -1, 1)ᵀ 得 α₅ = -α₂ + α₃！'
      },
      {
        tag: '模拟卷填空 5/6 · 齐次基础解系与非零解',
        matrix: '  kx +  y + z = 0\n   x + ky - z = 0\n  2x -  y + z = 0',
        q: '若上方 3 元齐次线性方程组有非零解，且此时系数矩阵秩 R(A) = 2，则参数 k 与基础解系个数 s 分别是？',
        opts: [
          'k = 4 或 -1，基础解系含 s = 1 个向量',
          'k = 4 或 -1，基础解系含 s = 2 个向量',
          'k = -4 或 1，基础解系含 s = 1 个向量',
          'k = 0，基础解系含 s = 3 个向量'
        ],
        ans: 0,
        exp: '齐次方阵有非零解 ⇔ |A| = k² - 3k - 4 = (k-4)(k+1) = 0 ⇒ k = 4 或 -1；基础解系个数 s = n - r = 3 - 2 = 1！'
      },
      {
        tag: '练习册第三章 P15 · 非齐次特解反推通解',
        matrix: '四元非齐次 AX = b，已知 R(A) = 3\n特解 α₁ = (1, 2, 3, 4)ᵀ，且另两解满足 α₂ + α₃ = (0, 1, 2, 3)ᵀ',
        q: '不解方程组，直接利用解的结构写出 AX = b 的通解：',
        opts: [
          'X = (0, 1, 2, 3)ᵀ + k(1, 2, 3, 4)ᵀ',
          'X = (1, 2, 3, 4)ᵀ + k(2, 3, 4, 5)ᵀ (k∈R)',
          'X = (1, 2, 3, 4)ᵀ + k(1, 1, 1, 1)ᵀ (k∈R)',
          '信息不足，无法确定通解'
        ],
        ans: 1,
        exp: 's = n - r = 4 - 3 = 1，只需找 1 个非零齐次解！因 A(α₂+α₃-2α₁) = b+b-2b = 0，故 (-2,-3,-4,-5)ᵀ 是齐次解，取反乘 k 加特解 α₁ 即得通解！'
      }
    ];

    function render() {
      var s = SCENARIOS[idx];
      var letters = ['A', 'B', 'C', 'D'];
      var dotsHtml = '<div class="math-dot-strip">' +
        SCENARIOS.map(function (_, i) {
          var solved = !!(ctx.isSolved && ctx.isSolved('rank_system', 'rs-' + i));
          return '<button type="button" class="math-q-dot' + (i === idx ? ' current' : '') + (solved ? ' solved' : '') + '" data-rs-jump="' + i + '">' + (i + 1) + '</button>';
        }).join('') +
      '</div>';

      var html = '<div class="card">' +
        '<div class="section-title"><span>🧩 秩与线性方程组判解训练</span><span class="badge badge-ok">答对 ' + score.ok + ' / ' + score.total + '</span></div>' +
        dotsHtml +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;">' +
          '<span class="badge badge-warn">' + esc(s.tag) + '（' + (idx + 1) + '/' + SCENARIOS.length + '）</span>' +
          '<button type="button" class="mini-btn" data-open-scratchpad="1">✍️ 草稿板</button>' +
        '</div>' +
        '<div class="code-block" style="margin:10px 0;font-size:13px;line-height:1.65;">' + esc(s.matrix) + '</div>' +
        '<div class="math-exam-stem">' + fmt(s.q) + '</div>';

      s.opts.forEach(function (op, oi) {
        var cls = 'quiz-option';
        if (picked !== null) {
          if (oi === s.ans) cls += ' correct';
          else if (oi === picked && oi !== s.ans) cls += ' wrong';
        }
        html += '<button type="button" class="' + cls + '" data-rs-opt="' + oi + '"' + (picked !== null ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + letters[oi] + '</span><span>' + fmt(op) + '</span>' +
        '</button>';
      });

      if (picked !== null) {
        var ok = picked === s.ans;
        html += '<div class="callout ' + (ok ? 'exam' : 'trap') + '" style="margin-top:10px;">' +
          '<div class="callout-title">' + (ok ? '✅ 判定精准！这 9 分稳拿' : '❌ 再看一眼判定条件，正确答案是 ' + letters[s.ans]) + '</div>' +
          '<div>' + fmt(s.exp) + '</div>' +
        '</div>';
      }

      html += '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;">' +
        '<button type="button" class="btn btn-outline btn-sm" id="rs-prev">← 上一题</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="rs-next">下一题 →</button>' +
      '</div></div>';

      container.innerHTML = html;
    }

    container.addEventListener('click', function (e) {
      var jBtn = e.target.closest('[data-rs-jump]');
      if (jBtn) { idx = parseInt(jBtn.getAttribute('data-rs-jump'), 10) || 0; picked = null; render(); return; }
      var opt = e.target.closest('[data-rs-opt]');
      if (opt && picked === null) {
        picked = parseInt(opt.getAttribute('data-rs-opt'), 10);
        var ok = picked === SCENARIOS[idx].ans;
        score.total += 1;
        if (ok) {
          score.ok += 1;
          if (ctx.markSolved) ctx.markSolved('rank_system', 'rs-' + idx, SCENARIOS.length);
        }
        ctx.recordResult('rank_system', ok);
        render(); return;
      }
      if (e.target.id === 'rs-prev') { idx = (idx - 1 + SCENARIOS.length) % SCENARIOS.length; picked = null; render(); return; }
      if (e.target.id === 'rs-next') { idx = (idx + 1) % SCENARIOS.length; picked = null; render(); return; }
    });

    render();
  }

  window.ExamSprint.mathLab = {
    selectCalc: function (id) { pendingCalcId = id; }
  };

  window.ExamSprint.registerLabs('math-2026', {
    exam_papers: examPapersLab,
    limit_calc: limitCalcLab,
    deriv_int: derivIntLab,
    det_matrix: detMatrixLab,
    rank_system: rankSystemLab
  });
})();
