/**
 * 期末速通舱 · 超级学习工具箱（零外部依赖，纯原生 JS）
 * 包含高星交互学习站点核心体验：
 * 1. Cmd/Ctrl+K 全局极速命令面板（跨 5 科检索章节/术语/实操/快捷动作）
 * 2. 考场真机限时模拟考（智能抽题、倒计时、答题卡导航、存疑标记、分模块诊断报告）
 * 3. FSRS 启发式间隔重复闪卡（Space 翻面、1-4 评分自适应排期）
 * 4. 28 天学习热力图 + 连续打卡天数 + 薄弱模块雷达 + JSON 进度导入导出
 * 5. 极简顶栏专注番茄钟 + 沉浸专注模式（Web Audio 轻柔提示音）
 */
(function () {
  'use strict';

  var ES = window.ExamSprint = window.ExamSprint || {};

  function esc(str) {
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
      group: '快捷动作', icon: '🎯', title: '开启限时模拟考（当前科目）', sub: '真机倒计时 + 答题卡 + 分模块诊断',
      keywords: 'mock exam 模拟考 考试 限时 测验',
      run: function () { ES.navigate({ tab: 'practice', practiceSub: 'mock' }); }
    });
    items.push({
      group: '快捷动作', icon: '🧠', title: '打开记忆闪卡复习（间隔重复）', sub: 'Space 翻面，1–4 评分，抗遗忘排期',
      keywords: 'flashcard srs anki fsrs 闪卡 记忆 复习',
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
          '<input type="text" id="cmdk-input" class="cmdk-input" placeholder="全局极速搜索：5 科精讲、术语、实操、模拟考、闪卡…" autocomplete="off" />' +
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
  var mockState = null; // { courseId, questions, answers:{idx:opt}, flags:{idx:bool}, cursor, totalSec, remainSec, hideTimer, submitted, reviewOnlyWrong, timerId }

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

  function startMockExam(course, count, mins, prioritizeWeak) {
    clearMockTimer();
    var all = (course.quizzes || []).slice();
    if (!all.length) {
      if (ES.showToast) ES.showToast('当前科目暂无选择题库');
      return;
    }
    var st = ES.getState ? ES.getState() : {};
    var wrongSet = (st.wrongIds && st.wrongIds[course.id]) || [];
    var ansMap = (st.quizAnswers && st.quizAnswers[course.id]) || {};

    var picked = [];
    if (prioritizeWeak) {
      var wrongs = shuffleArr(all.filter(function (q) { return wrongSet.indexOf(q.id) >= 0; }));
      var unseen = shuffleArr(all.filter(function (q) { return wrongSet.indexOf(q.id) < 0 && !ansMap[q.id]; }));
      var seen = shuffleArr(all.filter(function (q) { return wrongSet.indexOf(q.id) < 0 && !!ansMap[q.id]; }));
      picked = wrongs.concat(unseen).concat(seen).slice(0, Math.min(count, all.length));
      picked = shuffleArr(picked);
    } else {
      picked = shuffleArr(all).slice(0, Math.min(count, all.length));
    }

    mockState = {
      courseId: course.id,
      questions: picked,
      answers: {},
      flags: {},
      cursor: 0,
      totalSec: mins * 60,
      remainSec: mins * 60,
      hideTimer: false,
      submitted: false,
      reviewOnlyWrong: false,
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
    if (autoTimeout) {
      playGentleChime();
      if (ES.showToast) ES.showToast('⏱️ 时间到，系统已自动交卷！');
    }
    refreshMockStage(course);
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
    if (!mockState || mockState.courseId !== course.id) {
      clearMockTimer();
      mockState = null;
      var st = ES.getState ? ES.getState() : {};
      var wrongNum = ((st.wrongIds && st.wrongIds[course.id]) || []).length;
      return '<div class="card">' +
        '<div class="section-title"><span>🎯 考场真机限时模拟考</span><span class="badge">' + totalAvail + ' 题库</span></div>' +
        '<p class="muted" style="margin:0 0 14px;font-size:13.5px;">作答过程不提前剧透答案，交卷后一次性出分、自动生成各模块薄弱诊断，并自动将错题收入错题本。</p>' +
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
        '</div>' +
        '<label class="mock-opt-check"><input type="checkbox" id="mock-prio-weak" checked /> 优先抽取错题本（' + wrongNum + ' 题）与未做题</label>' +
      '</div>';
    }

    var letters = ['A', 'B', 'C', 'D'];
    var qs = mockState.questions;

    // 交卷成绩诊断报告
    if (mockState.submitted) {
      var rightCnt = 0;
      var byTag = {};
      qs.forEach(function (q, idx) {
        var sel = mockState.answers[idx];
        var ok = sel === q.answer;
        if (ok) rightCnt += 1;
        var tag = q.tag || '综合';
        if (!byTag[tag]) byTag[tag] = { ok: 0, total: 0 };
        byTag[tag].total += 1;
        if (ok) byTag[tag].ok += 1;
      });
      var score = Math.round((rightCnt / Math.max(1, qs.length)) * 100);
      var usedSec = mockState.totalSec - mockState.remainSec;
      var tagRows = Object.keys(byTag).map(function (t) {
        var r = byTag[t];
        var p = Math.round((r.ok / r.total) * 100);
        return { tag: t, ok: r.ok, total: r.total, pct: p };
      }).sort(function (a, b) { return a.pct - b.pct; });

      var html = '<div class="card ' + (score >= 80 ? 'card-done' : '') + '">' +
        '<div class="mock-score-head">' +
          '<div>' +
            '<div class="badge ' + (score >= 80 ? 'badge-ok' : (score >= 60 ? 'badge-warn' : 'badge-danger')) + '">' +
              (score >= 85 ? '🏆 稳过线 · 高分水平' : (score >= 60 ? '✓ 达到及格线，补短板冲高分' : '⚠️ 需重点回炉薄弱模块')) +
            '</div>' +
            '<div class="mock-score-big">' + score + '<span style="font-size:16px;font-weight:500;"> 分</span></div>' +
            '<div class="muted" style="font-size:13px;">答对 ' + rightCnt + ' / ' + qs.length + ' 题 · 用时 ' + formatSec(usedSec) + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-restart">再来一套模拟考</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-toggle-wrong">' + (mockState.reviewOnlyWrong ? '显示全部题解析' : '只看错题 (' + (qs.length - rightCnt) + ')') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="mock-radar-list">' +
          tagRows.map(function (tr) {
            return '<div class="mock-radar-row">' +
              '<div class="mock-radar-label"><span>' + esc(tr.tag) + '</span><span class="mono">' + tr.ok + '/' + tr.total + ' (' + tr.pct + '%)</span></div>' +
              '<div class="mock-radar-track"><div class="mock-radar-fill ' + (tr.pct >= 80 ? 'ok' : (tr.pct >= 60 ? 'mid' : 'low')) + '" style="width:' + tr.pct + '%;"></div></div>' +
            '</div>';
          }).join('') +
        '</div>' +
        (tagRows.length && tagRows[0].pct < 80
          ? '<div style="margin-top:12px;"><button type="button" class="btn btn-soft btn-sm" data-mock-drill-tag="' + esc(tagRows[0].tag) + '">直击最薄弱模块：' + esc(tagRows[0].tag) + ' →</button></div>'
          : '') +
      '</div>';

      qs.forEach(function (q, idx) {
        var sel = mockState.answers[idx];
        var ok = sel === q.answer;
        if (mockState.reviewOnlyWrong && ok) return;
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
    var sel = mockState.answers[mockState.cursor];
    var isFlag = !!mockState.flags[mockState.cursor];
    var answeredCnt = Object.keys(mockState.answers).length;
    var timerCls = mockState.remainSec <= 60 ? 'danger' : (mockState.remainSec <= 180 ? 'warn' : '');

    return '<div class="card mock-bar-card">' +
      '<div class="mock-top-bar">' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<span id="mock-timer-val" class="mock-timer ' + timerCls + '">' + (mockState.hideTimer ? '••:••' : formatSec(mockState.remainSec)) + '</span>' +
          '<button type="button" class="mini-btn" id="btn-mock-hide-timer">' + (mockState.hideTimer ? '显时' : '隐时') + '</button>' +
          '<span class="muted mono" style="font-size:12.5px;">已答 ' + answeredCnt + '/' + qs.length + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="mini-btn ' + (isFlag ? 'active-flag' : '') + '" id="btn-mock-flag">🚩 ' + (isFlag ? '已标存疑' : '存疑(F)') + '</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-submit">交卷估分</button>' +
        '</div>' +
      '</div>' +
      '<div class="mock-nav-grid">' +
        qs.map(function (_, i) {
          var cls = 'mock-nav-dot';
          if (i === mockState.cursor) cls += ' current';
          if (mockState.answers[i] !== undefined) cls += ' answered';
          if (mockState.flags[i]) cls += ' flagged';
          return '<button type="button" class="' + cls + '" data-mock-jump="' + i + '">' + (i + 1) + '</button>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
        '<span class="badge">' + esc(q.tag || '模拟考题') + '</span>' +
        '<span class="muted mono"><strong>' + (mockState.cursor + 1) + '</strong> / ' + qs.length + '</span>' +
      '</div>' +
      '<div style="font-size:16px;font-weight:700;margin-bottom:10px;">' + (ES.renderRichText ? ES.renderRichText(q.question) : esc(q.question)) + '</div>' +
      (q.code ? '<div class="code-block" style="margin-bottom:12px;">' + esc(q.code) + '</div>' : '') +
      q.options.map(function (opt, oi) {
        return '<button type="button" class="quiz-option' + (sel === oi ? ' mock-selected' : '') + '" data-mock-opt="' + oi + '">' +
          '<span class="opt-letter">' + letters[oi] + '</span>' +
          '<span>' + (ES.renderRichText ? ES.renderRichText(opt) : esc(opt)) + '</span>' +
        '</button>';
      }).join('') +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;">' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-prev">← 上一题</button>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-mock-quit">退出模考</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-mock-next">' + (mockState.cursor === qs.length - 1 ? '交卷估分 ✓' : '下一题 →') + '</button>' +
      '</div>' +
    '</div>';
  }

  function bindMockEvents(box, course) {
    box.querySelectorAll('[data-mock-start]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-mock-start').split(',');
        var prio = document.getElementById('mock-prio-weak');
        startMockExam(course, parseInt(parts[0], 10), parseInt(parts[1], 10), !prio || prio.checked);
      };
    });
    box.querySelectorAll('[data-mock-opt]').forEach(function (b) {
      b.onclick = function () {
        if (!mockState || mockState.submitted) return;
        mockState.answers[mockState.cursor] = parseInt(b.getAttribute('data-mock-opt'), 10);
        refreshMockStage(course);
      };
    });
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
      var unanswered = mockState.questions.length - Object.keys(mockState.answers).length;
      if (unanswered > 0 && !confirm('还有 ' + unanswered + ' 道题未作答，确定现在交卷估分吗？')) return;
      submitMockExam(course, false);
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
    var togWrong = box.querySelector('#btn-mock-toggle-wrong');
    if (togWrong) togWrong.onclick = function () {
      mockState.reviewOnlyWrong = !mockState.reviewOnlyWrong;
      refreshMockStage(course);
    };
    var drillTag = box.querySelector('[data-mock-drill-tag]');
    if (drillTag) drillTag.onclick = function () {
      var tg = drillTag.getAttribute('data-mock-drill-tag');
      clearMockTimer();
      mockState = null;
      ES.navigate({ tab: 'practice', practiceSub: 'quiz', quizFilter: tg });
    };
  }

  function renderMockExam(course) {
    return '<div id="mock-exam-stage">' + buildMockInner(course) + '</div>';
  }

  // =========================================================================
  // 4. FSRS 启发式间隔重复闪卡（Active Recall Flashcards）
  // =========================================================================
  var fcFilter = 'due'; // due | glossary | essay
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

    (course.essays || []).forEach(function (es) {
      var key = course.id + ':e:' + es.id;
      var rec = srs[key] || { interval: 0, ease: 2.5, reps: 0, dueAt: 0 };
      all.push({
        key: key,
        kind: 'essay',
        badge: '必背简答 / 模板',
        front: es.title,
        frontSub: '尝试先在脑海里复述核心得分点',
        backMain: stripMarkup(es.answer),
        backAnalogy: es.mnemonic ? '🧠 ' + es.mnemonic : '',
        backExam: es.scoringTip ? '🎯 ' + es.scoringTip : '',
        rec: rec,
        isDue: !rec.dueAt || rec.dueAt <= now
      });
    });

    return all;
  }

  function getFilteredDeck(course) {
    var all = buildFlashcardDeck(course);
    var list = all;
    if (fcFilter === 'due') {
      list = all.filter(function (c) { return c.isDue; });
    } else if (fcFilter === 'glossary') {
      list = all.filter(function (c) { return c.kind === 'glossary'; });
    } else if (fcFilter === 'essay') {
      list = all.filter(function (c) { return c.kind === 'essay'; });
    }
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

    var head = '<div class="pill-tabs" style="margin-top:-4px;">' +
      '<button type="button" class="pill-tab ' + (fcFilter === 'due' ? 'active' : '') + '" data-fc-filter="due">待复习 (' + dueTotal + ')</button>' +
      '<button type="button" class="pill-tab ' + (fcFilter === 'glossary' ? 'active' : '') + '" data-fc-filter="glossary">术语卡 (' + (course.glossary || []).length + ')</button>' +
      '<button type="button" class="pill-tab ' + (fcFilter === 'essay' ? 'active' : '') + '" data-fc-filter="essay">简答模板 (' + (course.essays || []).length + ')</button>' +
    '</div>';

    if (!data.list.length) {
      return head + '<div class="card card-done" style="text-align:center;padding:30px 18px;">' +
        '<div style="font-size:34px;margin-bottom:6px;">🎉</div>' +
        '<h3 style="margin:0 0 6px;">今日到期闪卡已全部清空！</h3>' +
        '<p class="muted" style="margin:0 0 14px;">已稳固掌握 ' + masteredTotal + ' / ' + data.all.length + ' 张卡片，按遗忘曲线到点自动浮现复习。</p>' +
        '<button type="button" class="btn btn-primary btn-sm" data-fc-filter="glossary">继续刷全部术语卡</button>' +
      '</div>';
    }

    if (fcIndex >= data.list.length) fcIndex = 0;
    if (fcIndex < 0) fcIndex = data.list.length - 1;
    var card = data.list[fcIndex];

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
            '<div class="fc-answer">' + (course.id === 'math-2026' && ES.formatMath ? ES.formatMath(esc(card.backMain)) : esc(card.backMain)) + '</div>' +
            (card.backAnalogy ? '<div class="fc-extra analogy">' + (course.id === 'math-2026' && ES.formatMath ? ES.formatMath(esc(card.backAnalogy)) : esc(card.backAnalogy)) + '</div>' : '') +
            (card.backExam ? '<div class="fc-extra exam">' + (course.id === 'math-2026' && ES.formatMath ? ES.formatMath(esc(card.backExam)) : esc(card.backExam)) + '</div>' : '') +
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
          '<button type="button" class="power-chip" id="home-go-mock">🎯 限时模拟考</button>' +
          '<button type="button" class="power-chip" id="home-go-fc">🧠 闪卡复习' + (dueFc > 0 ? ' <span class="power-chip-num">' + dueFc + '</span>' : '') + '</button>' +
          '<button type="button" class="power-chip" id="home-go-cmdk">⌘K 全局速搜</button>' +
        '</div>' +
        weakHtml +
      '</div>';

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
        if (up >= 'A' && up <= 'D') idx = up.charCodeAt(0) - 65;
        else if (up >= '1' && up <= '4') idx = up.charCodeAt(0) - 49;
        if (idx >= 0) {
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
    onAfterRender: onAfterRender
  };

  window.addEventListener('DOMContentLoaded', function () {
    initCmdk();
    bindPowerKeyboard();
  });
})();
