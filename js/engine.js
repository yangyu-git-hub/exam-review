/**
 * 期末速通舱 · 多科目零基础学习引擎（零外部依赖，纯原生 JS）
 * 支持：多科目切换、3-5天冲刺计划、零基础精讲+SVG图解、全文术语点击气泡解释、
 *      42分计算题交互训练营、选择填空刷题+错题本、简答题挖空背诵、词典检索、本地进度存储
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'exam_sprint_state_v1';
  var state = loadState();
  var activeTab = 'home';
  var activeLessonId = null;
  var activeLabId = null;
  var activePracticeSub = 'quiz'; // quiz | mock
  var activeMeSub = 'overview'; // overview | exams | wrong | saved | reference
  var activeRefMode = 'glossary'; // glossary | cheatsheet
  var quizFilter = 'all';
  var quizCursor = 0;
  var quizAutoNext = false;
  var quizAutoTimer = null;
  var showSyllabusMatrix = false;
  var DEFAULT_EXAM_DONE = { 'net-2026': true, 'marx-2026': true };
  var termHistory = [];
  var drillSessions = {}; // { 'courseId:lessonId': { cursor, drafts: {} } }

  function defaultState() {
    return {
      theme: 'light',
      courseId: '',
      doneLessons: {},      // { courseId: { lessonId: true } }
      drillDone: {},        // { courseId: { drillId: true } }
      quizAnswers: {},      // { courseId: { qId: { selected, correct } } }
      wrongIds: {},         // { courseId: [qId, ...] }
      masteredEssays: {},   // { courseId: { essayId: true } }
      labStats: {},         // { courseId: { labId: { correct: 0, total: 0 } } }
      labSolved: {},        // { courseId: { labId: { keys: { itemKey: true }, total: N } } }
      lastLesson: {},       // { courseId: lessonId }
      lastSprintLesson: {}, // { 'courseId:sprintIdx': lessonId }
      dailyLog: {},         // { 'YYYY-MM-DD': activityCount }
      courseStatus: {},     // { courseId: { examDone: bool, reviewDone: bool } }
      mockHistory: {},      // { courseId: [ { id, at, score, maxScore, ... } ] }
      starredEssays: {},    // { courseId: { essayId: true } }
      reciteStats: {}       // { courseId: { essayId: { bestScore, attempts, lastMode, weak } } }
    };
  }

  function calcCourseProgress(course) {
    if (!course) return { doneLessons: 0, totalLessons: 0, essayDone: 0, totalEssays: 0, pct: 0 };
    ensureCourseBuckets(course.id);
    var doneLessons = Object.keys(state.doneLessons[course.id]).filter(function (k) { return state.doneLessons[course.id][k]; }).length;
    var totalLessons = (course.lessons || []).length;
    var essayDone = Object.keys(state.masteredEssays[course.id]).filter(function (k) { return state.masteredEssays[course.id][k]; }).length;
    var totalEssays = (course.essays || []).length;
    var pct = Math.round(((doneLessons + essayDone) / Math.max(1, totalLessons + totalEssays)) * 100);
    return { doneLessons: doneLessons, totalLessons: totalLessons, essayDone: essayDone, totalEssays: totalEssays, pct: pct };
  }

  function getCourseStatus(course) {
    var cid = typeof course === 'string' ? course : (course && course.id);
    if (!cid) return { examDone: false, reviewDone: false, autoReviewDone: false, pct: 0 };
    if (!state.courseStatus) state.courseStatus = {};
    var rec = state.courseStatus[cid] || {};
    var courseObj = typeof course === 'object' ? course : (window.ExamSprint.courses || []).find(function (c) { return c.id === cid; });
    var prog = calcCourseProgress(courseObj);
    var examDone = rec.examDone !== undefined ? !!rec.examDone : !!DEFAULT_EXAM_DONE[cid];
    var autoReviewDone = prog.pct >= 100 && (prog.totalLessons + prog.totalEssays) > 0;
    var reviewDone = rec.reviewDone !== undefined ? !!rec.reviewDone : (examDone || autoReviewDone);
    return { examDone: examDone, reviewDone: reviewDone, autoReviewDone: autoReviewDone, pct: prog.pct };
  }

  function toggleCourseStatus(cid, field) {
    if (!cid) return;
    if (!state.courseStatus) state.courseStatus = {};
    var cur = getCourseStatus(cid);
    var next = { examDone: cur.examDone, reviewDone: cur.reviewDone };
    if (field === 'examDone') {
      next.examDone = !cur.examDone;
      if (next.examDone) next.reviewDone = true;
    } else if (field === 'reviewDone') {
      next.reviewDone = !cur.reviewDone;
      if (!next.reviewDone && next.examDone) next.examDone = false;
    }
    state.courseStatus[cid] = next;
    saveState();
    return next;
  }

  function logActivity(weight) {
    if (!state.dailyLog) state.dailyLog = {};
    var d = new Date();
    var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    state.dailyLog[k] = (state.dailyLog[k] || 0) + (weight || 1);
    saveState();
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getCourse() {
    var list = window.ExamSprint.courses || [];
    if (!list.length) return null;
    if (!state.pgFocusAfterMarx && state.courseId === 'marx-2026' && getCourseStatus('marx-2026').examDone) {
      var pgTarget = list.find(function (c) { return c.id === 'pg-2026' && !getCourseStatus(c).examDone; });
      if (pgTarget) {
        state.courseId = pgTarget.id;
        state.pgFocusAfterMarx = true;
        saveState();
      }
    }
    var found = list.find(function (c) { return c.id === state.courseId; });
    if (!found) {
      var pgPending = list.find(function (c) { return c.id === 'pg-2026' && !getCourseStatus(c).examDone; });
      found = pgPending || list.find(function (c) { return !getCourseStatus(c).examDone; }) || list[0];
      state.courseId = found.id;
      saveState();
    }
    return found;
  }

  function ensureCourseBuckets(cid) {
    if (!state.doneLessons[cid]) state.doneLessons[cid] = {};
    if (!state.drillDone[cid]) state.drillDone[cid] = {};
    if (!state.quizAnswers[cid]) state.quizAnswers[cid] = {};
    if (!state.wrongIds[cid]) state.wrongIds[cid] = [];
    if (!state.masteredEssays[cid]) state.masteredEssays[cid] = {};
    if (!state.labStats[cid]) state.labStats[cid] = {};
    if (!state.labSolved) state.labSolved = {};
    if (!state.labSolved[cid]) state.labSolved[cid] = {};
    if (!state.lastLesson) state.lastLesson = {};
    if (!state.lastSprintLesson) state.lastSprintLesson = {};
    if (!state.dailyLog) state.dailyLog = {};
    if (!state.courseStatus) state.courseStatus = {};
    if (!state.mockHistory) state.mockHistory = {};
    if (!state.mockHistory[cid]) state.mockHistory[cid] = [];
  }

  function getLabProgress(courseId, labId) {
    ensureCourseBuckets(courseId);
    var rec = state.labSolved[courseId][labId];
    if (!rec || !rec.keys) return { count: 0, total: 0, allDone: false };
    var count = Object.keys(rec.keys).filter(function (k) { return !!rec.keys[k]; }).length;
    var total = rec.total || 0;
    return { count: count, total: total, allDone: total > 0 && count >= total };
  }

  function syncLabTabPills(course) {
    if (!course || !course.labs) return;
    course.labs.forEach(function (l) {
      var btn = document.querySelector('.pill-tab[data-select-lab="' + l.id + '"]');
      if (!btn) return;
      var prog = getLabProgress(course.id, l.id);
      btn.classList.toggle('done', prog.allDone);
      if (prog.allDone) {
        btn.textContent = '✓ ' + l.shortTitle;
      } else if (prog.total > 0 && prog.count > 0) {
        btn.textContent = l.shortTitle + ' (' + prog.count + '/' + prog.total + ')';
      } else {
        btn.textContent = l.shortTitle;
      }
    });
  }

  function recordLastLesson(course, lessonId) {
    if (!course || !lessonId) return;
    ensureCourseBuckets(course.id);
    state.lastLesson[course.id] = lessonId;
    (course.sprintPlan || []).forEach(function (d, idx) {
      if (d.lessons && d.lessons.indexOf(lessonId) >= 0) {
        state.lastSprintLesson[course.id + ':' + idx] = lessonId;
      }
    });
    saveState();
  }

  function getSprintStatus(course, d) {
    ensureCourseBuckets(course.id);
    if (d.lessons && d.lessons.length) {
      var doneMap = state.doneLessons[course.id] || {};
      var done = d.lessons.filter(function (lid) { return !!doneMap[lid]; }).length;
      var total = d.lessons.length;
      var isDone = done >= total;
      return {
        isDone: isDone,
        badge: isDone ? '已学完' : (done > 0 ? done + '/' + total : '')
      };
    }
    if (d.checkType === 'mastery') {
      var totalEssays = (course.essays || []).length;
      var essayDone = Object.keys(state.masteredEssays[course.id] || {}).filter(function (k) {
        return state.masteredEssays[course.id][k];
      }).length;
      var answered = Object.keys(state.quizAnswers[course.id] || {}).length;
      var wrongCount = (state.wrongIds[course.id] || []).length;
      var ok = totalEssays > 0 && essayDone >= totalEssays && answered > 0 && wrongCount === 0;
      return {
        isDone: ok,
        badge: ok ? '已学完' : (essayDone > 0 ? '简答 ' + essayDone + '/' + totalEssays : '')
      };
    }
    return { isDone: false, badge: '' };
  }

  // ================= 随堂巩固练习（卡片填词 / 是非判断 / 速测单选） =================
  function getLessonDrills(courseId, lessonId) {
    var map = (window.ExamSprint.lessonDrills && window.ExamSprint.lessonDrills[courseId]) || {};
    return map[lessonId] || [];
  }

  function getClozeBank(drill) {
    var raw = (drill.answers || []).concat(drill.distractors || []);
    var seed = 0;
    for (var i = 0; i < drill.id.length; i++) {
      seed = ((seed * 31) + drill.id.charCodeAt(i)) >>> 0;
    }
    var arr = raw.map(function (text, idx) { return { text: text, origIdx: idx }; });
    for (var j = arr.length - 1; j > 0; j--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      var k = seed % (j + 1);
      var tmp = arr[j]; arr[j] = arr[k]; arr[k] = tmp;
    }
    return arr;
  }

  function getDrillSession(courseId, lessonId, drills) {
    var key = courseId + ':' + lessonId;
    if (!drillSessions[key]) {
      var doneMap = state.drillDone[courseId] || {};
      var firstTodo = 0;
      for (var i = 0; i < drills.length; i++) {
        if (!doneMap[drills[i].id]) { firstTodo = i; break; }
      }
      drillSessions[key] = { cursor: firstTodo, drafts: {} };
    }
    return drillSessions[key];
  }

  function getDrillDraft(session, drill) {
    if (!session.drafts[drill.id]) {
      if (drill.type === 'cloze') {
        var slots = [];
        for (var i = 0; i < (drill.answers || []).length; i++) slots.push(null);
        session.drafts[drill.id] = { slots: slots, activeSlot: 0, checked: false, passed: false };
      } else {
        session.drafts[drill.id] = { selected: null, checked: false, passed: false };
      }
    }
    return session.drafts[drill.id];
  }

  function renderLessonDrillInner(course, lesson) {
    var drills = getLessonDrills(course.id, lesson.id);
    if (!drills.length) return '';
    ensureCourseBuckets(course.id);
    var doneMap = state.drillDone[course.id];
    var session = getDrillSession(course.id, lesson.id, drills);
    if (session.cursor < 0) session.cursor = 0;
    if (session.cursor >= drills.length) session.cursor = drills.length - 1;

    var passedCount = drills.filter(function (d) { return !!doneMap[d.id]; }).length;
    var allPassed = passedCount === drills.length;
    var drill = drills[session.cursor];
    var draft = getDrillDraft(session, drill);
    var typeLabel = drill.type === 'cloze' ? '卡片填词' : (drill.type === 'tf' ? '是非判断' : '速测单选');

    var html = '<div class="drill-head">' +
      '<div>' +
        '<div class="drill-title">本讲随堂巩固</div>' +
        '<div class="muted" style="font-size:12.5px;margin-top:2px;">刚看完趁热练一练：点词卡填空 + 判断单选即刻检验</div>' +
      '</div>' +
      '<span class="badge ' + (allPassed ? 'badge-ok' : 'badge-warn') + '">' +
        (allPassed ? '✓ 全部通关 ' + passedCount + '/' + drills.length : '已通关 ' + passedCount + '/' + drills.length) +
      '</span>' +
    '</div>';

    // 顶部题号步骤胶囊
    html += '<div class="drill-steps" role="tablist" aria-label="巩固题切换">';
    drills.forEach(function (d, i) {
      var isAct = i === session.cursor;
      var isOk = !!doneMap[d.id];
      var shortType = d.type === 'cloze' ? '填词' : (d.type === 'tf' ? '判断' : '单选');
      html += '<button type="button" class="drill-step ' + (isAct ? 'active' : '') + ' ' + (isOk ? 'passed' : '') + '" data-drill-jump="' + i + '">' +
        '<span class="drill-step-num">' + (isOk ? '✓' : (i + 1)) + '</span>' +
        '<span>' + shortType + '</span>' +
      '</button>';
    });
    html += '</div>';

    // 题干主区
    html += '<div class="drill-stage">';
    html += '<div class="drill-meta-row">' +
      '<span class="drill-type-tag">' + typeLabel + '</span>' +
      '<span class="muted mono" style="font-size:12.5px;">第 ' + (session.cursor + 1) + ' / ' + drills.length + ' 题</span>' +
    '</div>';

    var fmtDrill = function (s) {
      var e = esc(s);
      if (course.id === 'math-2026') return formatMathExpression(e);
      if (course.id === 'net-2026') return formatNetPowers(e);
      return e;
    };

    if (drill.type === 'cloze') {
      var bank = getClozeBank(drill);
      var usedChips = {};
      draft.slots.forEach(function (ci) { if (ci !== null && ci !== undefined) usedChips[ci] = true; });
      var allFilled = draft.slots.every(function (ci) { return ci !== null && ci !== undefined; });

      // 渲染带空位按钮的句子
      var parts = drill.prompt.split(/(\{\{\d+\}\})/g);
      html += '<div class="drill-cloze-sentence">';
      parts.forEach(function (part) {
        var m = part.match(/^\{\{(\d+)\}\}$/);
        if (!m) {
          html += '<span>' + fmtDrill(part) + '</span>';
          return;
        }
        var sIdx = parseInt(m[1], 10);
        var chipIdx = draft.slots[sIdx];
        var hasVal = chipIdx !== null && chipIdx !== undefined && bank[chipIdx];
        var valText = hasVal ? bank[chipIdx].text : '';
        var cls = 'blank-slot';
        if (hasVal) cls += ' filled';
        if (!draft.checked && draft.activeSlot === sIdx) cls += ' active';
        if (draft.checked) {
          var isSlotRight = hasVal && valText === drill.answers[sIdx];
          cls += isSlotRight ? ' correct' : ' wrong';
        }
        html += '<button type="button" class="' + cls + '" data-drill-slot="' + sIdx + '"' + (draft.checked ? ' disabled' : '') + '>' +
          (hasVal ? fmtDrill(valText) : '<span class="blank-placeholder">空 ' + (sIdx + 1) + '</span>') +
        '</button>';
        if (draft.checked && (!hasVal || valText !== drill.answers[sIdx])) {
          html += '<span class="blank-fix">→ ' + fmtDrill(drill.answers[sIdx]) + '</span>';
        }
      });
      html += '</div>';

      // 词卡池
      var chipKeys = 'ABCDEFGH';
      html += '<div class="drill-bank-label">' +
        (draft.checked ? '核对结果' : '选词填空') +
      '</div>';
      html += '<div class="word-bank">';
      bank.forEach(function (item, cIdx) {
        var isUsed = !!usedChips[cIdx];
        var keyLabel = chipKeys[cIdx] || String(cIdx + 1);
        html += '<button type="button" class="word-chip ' + (isUsed ? 'used' : '') + '" data-drill-chip="' + cIdx + '"' + ((isUsed || draft.checked) ? ' disabled' : '') + '>' +
          '<span class="chip-key">' + keyLabel + '</span>' +
          '<span>' + fmtDrill(item.text) + '</span>' +
        '</button>';
      });
      html += '</div>';

      // 操作按钮栏
      if (!draft.checked) {
        html += '<div class="drill-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" data-drill-check="1"' + (allFilled ? '' : ' data-need-fill="1"') + '>核对答案</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-drill-clear="1">清空重填</button>' +
        '</div>';
      }
    } else if (drill.type === 'tf') {
      html += '<div class="drill-question">' + fmtDrill(drill.prompt) + '</div>';
      html += '<div class="tf-grid">';
      [
        { val: true, key: 'A', label: '✓ 正确', sub: '说法无误' },
        { val: false, key: 'B', label: '✕ 错误', sub: '存在陷阱' }
      ].forEach(function (btn) {
        var cls = 'tf-btn';
        if (draft.checked) {
          if (btn.val === drill.answer) cls += ' correct';
          else if (btn.val === draft.selected) cls += ' wrong';
        }
        html += '<button type="button" class="' + cls + '" data-drill-tf="' + (btn.val ? 'true' : 'false') + '"' + (draft.checked ? ' disabled' : '') + '>' +
          '<span class="tf-key">' + btn.key + '</span>' +
          '<span class="tf-btn-main">' + btn.label + '</span>' +
          '<span class="tf-btn-sub">' + btn.sub + '</span>' +
        '</button>';
      });
      html += '</div>';
    } else {
      html += '<div class="drill-question">' + fmtDrill(drill.prompt) + '</div>';
      var letters = ['A', 'B', 'C', 'D'];
      drill.options.forEach(function (opt, oi) {
        var cls = 'option-btn drill-opt';
        if (draft.checked) {
          if (oi === drill.answer) cls += ' correct';
          else if (oi === draft.selected) cls += ' wrong';
        }
        html += '<button type="button" class="' + cls + '" data-drill-mcq="' + oi + '"' + (draft.checked ? ' disabled' : '') + '>' +
          '<span class="option-letter">' + letters[oi] + '</span>' +
          '<span>' + fmtDrill(opt) + '</span>' +
        '</button>';
      });
    }

    // 即时解析与下一题
    if (draft.checked) {
      html += '<div class="drill-feedback ' + (draft.passed ? 'ok' : 'bad') + '">' +
        '<div class="drill-feedback-title">' + (draft.passed ? '✓ 回答正确！掌握得很牢' : '✕ 差一点，看下解析再巩固一遍') + '</div>' +
        '<div class="drill-feedback-text">' + fmtDrill(drill.explain) + '</div>' +
      '</div>';

      html += '<div class="drill-actions">' +
        (!draft.passed ? '<button type="button" class="btn btn-outline btn-sm" data-drill-retry="1">再试一次</button>' : '<button type="button" class="btn btn-outline btn-sm" data-drill-retry="1">再练一遍</button>') +
        (session.cursor < drills.length - 1
          ? '<button type="button" class="btn btn-primary btn-sm" data-drill-next="1">下一题 →</button>'
          : (allPassed && !state.doneLessons[course.id][lesson.id]
            ? '<button type="button" class="btn btn-success btn-sm" id="btn-drill-mark-done" data-lesson-id="' + esc(lesson.id) + '">✓ 通关！标记本讲已学完</button>'
            : '')) +
      '</div>';
    }

    html += '</div>';

    if (allPassed) {
      html += '<div class="drill-complete-bar">' +
        '<span>本讲 ' + drills.length + ' 道随堂巩固已全部通关！</span>' +
        (!state.doneLessons[course.id][lesson.id]
          ? '<button type="button" class="btn btn-success btn-sm" id="btn-drill-mark-done-bar" data-lesson-id="' + esc(lesson.id) + '">一键打卡学完</button>'
          : '<span class="badge badge-ok">已打卡</span>') +
      '</div>';
    }

    return html;
  }

  // Apple HIG / Material 3 人体工学滚动：仅当目标落在视口安全带之外时才轻柔滑入上 28% 舒适区
  function scrollIntoComfortZone(el, opts) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return;
    opts = opts || {};
    var vv = window.visualViewport;
    var viewH = (vv && vv.height) ? vv.height : (window.innerHeight || document.documentElement.clientHeight || 800);
    var topbar = document.querySelector('.topbar');
    var topSafe = (topbar ? topbar.offsetHeight : 56) + 18;
    var bottomSafe = opts.forInput ? Math.max(topSafe + 60, viewH * 0.48) : Math.max(topSafe + 80, viewH * 0.64);
    var rect = el.getBoundingClientRect();
    if (!opts.force && rect.top >= topSafe && rect.bottom <= bottomSafe) return;
    var ratio = typeof opts.ratio === 'number' ? opts.ratio : (opts.forInput ? 0.25 : 0.28);
    var desiredTop = Math.max(topSafe, Math.round(viewH * ratio));
    var targetY = Math.max(0, Math.round((window.scrollY || window.pageYOffset || 0) + rect.top - desiredTop));
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      window.scrollTo({ top: targetY, behavior: (reduce || opts.instant) ? 'auto' : 'smooth' });
    } catch (err) {
      window.scrollTo(0, targetY);
    }
  }

  // 移动端软键盘（IME）防遮挡：VisualViewport + focusin/focusout
  function initKeyboardErgonomics() {
    var rootStyle = document.documentElement.style;
    var blurTimer = null;
    var rafId = 0;

    function isTextInput(el) {
      if (!el) return false;
      var tag = (el.tagName || '').toUpperCase();
      if (tag === 'TEXTAREA') return true;
      if (tag === 'INPUT') {
        var tp = (el.type || 'text').toLowerCase();
        return ['text', 'search', 'email', 'url', 'tel', 'number', 'password'].indexOf(tp) >= 0;
      }
      return !!el.isContentEditable;
    }

    function isCoarseMobileViewport() {
      var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      return !!(coarse && (window.innerWidth || 1024) <= 900);
    }

    function syncViewportInset() {
      rafId = 0;
      var vv = window.visualViewport;
      if (!vv) {
        rootStyle.setProperty('--kb-inset', '0px');
        return;
      }
      var layoutH = window.innerHeight || document.documentElement.clientHeight || vv.height;
      var inset = Math.max(0, Math.round(layoutH - vv.height - (vv.offsetTop || 0)));
      rootStyle.setProperty('--kb-inset', inset + 'px');
      if (inset > 90 && isTextInput(document.activeElement) && document.activeElement.closest && document.activeElement.closest('#main-content')) {
        document.body.classList.add('kb-open');
        scrollIntoComfortZone(document.activeElement, { forInput: true, ratio: 0.25 });
      } else if (inset <= 40 && !isCoarseMobileViewport()) {
        document.body.classList.remove('kb-open');
      }
    }

    function scheduleSync() {
      if (!rafId) rafId = requestAnimationFrame(syncViewportInset);
    }

    document.addEventListener('focusin', function (e) {
      if (!isTextInput(e.target)) return;
      if (blurTimer) { clearTimeout(blurTimer); blurTimer = null; }
      if (e.target.closest && e.target.closest('#main-content') && isCoarseMobileViewport()) {
        document.body.classList.add('kb-open');
        setTimeout(function () {
          if (document.activeElement === e.target) {
            scrollIntoComfortZone(e.target, { forInput: true, ratio: 0.25 });
          }
        }, 120);
      }
    });

    document.addEventListener('focusout', function () {
      if (blurTimer) clearTimeout(blurTimer);
      blurTimer = setTimeout(function () {
        blurTimer = null;
        if (!isTextInput(document.activeElement)) {
          document.body.classList.remove('kb-open');
          rootStyle.setProperty('--kb-inset', '0px');
        }
      }, 90);
    });

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleSync);
      window.visualViewport.addEventListener('scroll', scheduleSync);
    }
  }

  function refreshLessonDrill(course, lessonId, opts) {
    opts = opts || {};
    var box = document.getElementById('lesson-drill-box');
    if (!box) return;
    var lesson = course.lessons.find(function (l) { return l.id === lessonId; });
    if (!lesson) return;
    var prevScrollY = window.scrollY || window.pageYOffset || 0;
    box.innerHTML = renderLessonDrillInner(course, lesson);
    var curScrollY = window.scrollY || window.pageYOffset || 0;
    if (Math.abs(curScrollY - prevScrollY) > 1) {
      window.scrollTo(0, prevScrollY);
    }
    if (opts.pulseChipIdx !== undefined && opts.pulseChipIdx !== null) {
      var retChip = box.querySelector('[data-drill-chip="' + opts.pulseChipIdx + '"]');
      if (retChip) {
        retChip.classList.add('chip-returned');
        setTimeout(function () { retChip.classList.remove('chip-returned'); }, 650);
      }
    }
    if (opts.revealSelector) {
      var revEl = box.querySelector(opts.revealSelector);
      if (revEl) {
        requestAnimationFrame(function () {
          scrollIntoComfortZone(revEl, { ratio: 0.28 });
        });
      }
    }
  }

  // 统一剪贴板复制工具（供 engine / power-tools / ai-tutor 共享）
  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = String(text == null ? '' : text);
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
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(String(text == null ? '' : text))
        .then(function () { return true; })
        .catch(fallback);
    }
    return Promise.resolve(fallback());
  }

  // 安全转义 HTML（用于纯文本）
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 零依赖原生 HTML5 MathML (<math>) 试卷级公式排版引擎（高数科目自动启用）
  // 使用浏览器原生 MathML Core + STIX Two Math / Cambria Math 字体渲染：
  // 极限下标正下方、高挑积分号与上下限、无缝横线根号、真正缩小右上角次方、上下叠式分数、真 2D 矩阵/行列式
  var MATH_SUB_MAP = {
    '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9',
    '₊':'+','₋':'-','₌':'=','₍':'(','₎':')',
    'ₐ':'a','ₑ':'e','ₕ':'h','ᵢ':'i','ⱼ':'j','ₖ':'k','ₗ':'l','ₘ':'m','ₙ':'n',
    'ₒ':'o','ₚ':'p','ᵣ':'r','ₛ':'s','ₜ':'t','ᵤ':'u','ᵥ':'v','ₓ':'x','ᵧ':'y'
  };
  var MATH_SUP_MAP = {
    '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9',
    '⁺':'+','⁻':'-','⁼':'=','⁽':'(','⁾':')',
    'ᵃ':'a','ᵇ':'b','ᶜ':'c','ᵈ':'d','ᵉ':'e','ᶠ':'f','ᵍ':'g','ʰ':'h','ⁱ':'i','ʲ':'j',
    'ᵏ':'k','ˡ':'l','ᵐ':'m','ⁿ':'n','ᵒ':'o','ᵖ':'p','ʳ':'r','ˢ':'s','ᵗ':'t','ᵘ':'u',
    'ᵛ':'v','ʷ':'w','ˣ':'x','ʸ':'y','ᶻ':'z','ᵀ':'T'
  };
  var UNI_SUB_RE = /^[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ]+/;
  var UNI_SUP_RE = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵀ]+/;

  function decodeMathSub(str) {
    return String(str || '').replace(/./g, function (c) { return MATH_SUB_MAP[c] || c; });
  }
  function decodeMathSup(str) {
    return String(str || '').replace(/./g, function (c) { return MATH_SUP_MAP[c] || c; });
  }
  function isMathAtomChar(ch) {
    return /[0-9a-zA-ZπξαβμλΔδφψτη∞□△|√'′²³⁴⁵⁶⁷⁸⁹⁰¹ⁿᵖˣᵗᵧₓ₀₁₂₃₄₅₆₇₈₉^._\u2080-\u209c\u1d62-\u1d6a]/.test(ch);
  }
  function findBalancedClose(s, openIdx, openCh, closeCh) {
    var depth = 0;
    for (var i = openIdx; i < s.length; i++) {
      if (s[i] === openCh) depth++;
      else if (s[i] === closeCh) {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  }
  function findBalancedOpen(s, closeIdx, openCh, closeCh) {
    var depth = 0;
    for (var i = closeIdx; i >= 0; i--) {
      if (s[i] === closeCh) depth++;
      else if (s[i] === openCh) {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  }

  // 把纯数学片段（可含 \uE000/\uE002 占位令牌）转为标准 MathML 元素序列
  function mlNodesFromFrag(frag, tokens) {
    var out = [];
    var i = 0;
    while (i < frag.length) {
      var ch = frag[i];
      if (ch === '\uE000' || ch === '\uE002') {
        var endCh = ch === '\uE000' ? '\uE001' : '\uE003';
        var endIdx = frag.indexOf(endCh, i + 1);
        if (endIdx > i) {
          var tid = parseInt(frag.slice(i + 1, endIdx), 10);
          if (!isNaN(tid) && tokens[tid]) out.push(tokens[tid]);
          i = endIdx + 1;
          continue;
        }
      }
      if (/\s/.test(ch)) { i++; continue; }
      // HTML 实体（如 &lt; &gt; &amp;）保持完整
      if (ch === '&') {
        var entM = frag.slice(i).match(/^&(lt|gt|amp|quot|#\d+|#x[0-9a-fA-F]+);/);
        if (entM) {
          out.push('<mo>' + entM[0] + '</mo>');
          i += entM[0].length;
          continue;
        }
      }
      // 数字
      var numM = frag.slice(i).match(/^\d+(?:\.\d+)?/);
      if (numM) {
        out.push('<mn>' + numM[0] + '</mn>');
        i += numM[0].length;
        continue;
      }
      // 常见正体数学函数名（MathML Core 多字符 <mi> 自动排正体）
      var fnM = frag.slice(i).match(/^(arcsin|arccos|arctan|sin|cos|tan|cot|sec|csc|ln|log|lim)(?![a-zA-Z])/);
      if (fnM) {
        out.push('<mi>' + fnM[1] + '</mi>');
        i += fnM[1].length;
        var restAfterFn = frag.slice(i);
        if (/^\s*[0-9a-zA-Zα-ωΑ-Ωπξ□△\uE000]/.test(restAfterFn)) {
          out.push('<mspace width="0.14em"/>');
        }
        continue;
      }
      // 微分算子 dx / dy / dt / du / dv（必须拆成独立元素，确保 <mfrac> 的 <mrow> 包装永远精准）
      var diffM = frag.slice(i).match(/^d([xytuv])(?![a-zA-Z])/);
      if (diffM) {
        if (out.length > 0) {
          var prevEl = out[out.length - 1];
          if (prevEl !== '<mo>(</mo>' && prevEl !== '<mo>[</mo>' && prevEl !== '<mo>=</mo>' && prevEl !== '<mo>+</mo>' && prevEl !== '<mo>−</mo>') {
            out.push('<mspace width="0.16em"/>');
          }
        }
        out.push('<mi>d</mi>');
        out.push('<mi>' + diffM[1] + '</mi>');
        i += 2;
        continue;
      }
      // 中文下标/说明词（如 y上、y下）
      var cnM = frag.slice(i).match(/^[\u4e00-\u9fff]+/);
      if (cnM) {
        out.push('<mtext>' + cnM[0] + '</mtext>');
        i += cnM[0].length;
        continue;
      }
      // 单个数学字母 / 希腊字母 / 占位方块
      if (/[a-zA-Zα-ωΑ-ΩπξμλΔδφψτη□△]/.test(ch)) {
        out.push('<mi>' + ch + '</mi>');
        i++;
        continue;
      }
      // 运算符与界定符
      if (ch === '-') {
        out.push('<mo>−</mo>');
        i++;
        continue;
      }
      if (ch === 'Σ' || ch === '∑') {
        out.push('<mo largeop="true">∑</mo>');
        i++;
        continue;
      }
      out.push('<mo>' + ch + '</mo>');
      i++;
    }
    return out;
  }

  function mlWrap(nodes) {
    if (!nodes || !nodes.length) return '<mrow></mrow>';
    if (nodes.length === 1) return nodes[0];
    return '<mrow>' + nodes.join('') + '</mrow>';
  }

  // 把一段纯数学文本编译为单个 MathML 元素（共享 tokens 数组，防止嵌套根号/上标丢失）
  function compileMathSubExpr(rawStr, inScript, sharedTokens) {
    var res = parseMathPasses(rawStr, !!inScript, sharedTokens);
    var nodes = mlNodesFromFrag(res.text, res.tokens);
    return mlWrap(nodes);
  }

  // 在当前字符串 s 的 pos 位置向左扫描一个紧邻的底数（供上标/下标使用）
  function scanScriptBase(s, pos) {
    if (pos <= 0) return null;
    var ch = s[pos - 1];
    // 1. 刚生成的 MathML 值令牌 \uE000id\uE001
    if (ch === '\uE001') {
      var ts = s.lastIndexOf('\uE000', pos - 1);
      if (ts >= 0) return { start: ts, raw: s.slice(ts, pos), isWrapped: false };
    }
    // 2. 括号组 (...) 或 [...]
    if (ch === ')' || ch === ']') {
      var openB = ch === ')' ? '(' : '[';
      var oIdx = findBalancedOpen(s, pos - 1, openB, ch);
      if (oIdx >= 0) {
        // 如果括号前紧跟单字母函数名如 u(x)^v(x)，连同函数名一起作为底数
        var fStart = oIdx;
        if (openB === '(' && fStart > 0 && /[a-zA-Zφψ]/.test(s[fStart - 1])) {
          var prevFnStart = fStart - 1;
          while (prevFnStart > 0 && /[a-zA-Z]/.test(s[prevFnStart - 1])) prevFnStart--;
          var fname = s.slice(prevFnStart, fStart);
          if (/^(u|v|f|g|φ|ψ|sin|cos|tan|ln|arcsin|arctan)$/i.test(fname)) {
            return { start: prevFnStart, raw: s.slice(prevFnStart, pos), isWrapped: false };
          }
        }
        return { start: oIdx, raw: s.slice(oIdx, pos), isWrapped: true, openB: openB, closeB: ch };
      }
    }
    // 3. 短绝对值/行列式 |A|^(n-1)
    if (ch === '|') {
      var barOpen = s.lastIndexOf('|', pos - 2);
      if (barOpen >= 0 && pos - barOpen <= 10 && !/[\u4e00-\u9fff]/.test(s.slice(barOpen, pos))) {
        return { start: barOpen, raw: s.slice(barOpen, pos), isWrapped: false };
      }
    }
    // 4. 三角/对数函数名带幂，如 sin²x、cos²x、sec²x、csc²x
    var beforeStr = s.slice(Math.max(0, pos - 7), pos);
    var fnBase = beforeStr.match(/(arcsin|arccos|arctan|sin|cos|tan|cot|sec|csc|ln|log)$/);
    if (fnBase) {
      return { start: pos - fnBase[1].length, raw: fnBase[1], isWrapped: false };
    }
    // 5. 带撇号导数底数如 f'₋(0)、y'ₜ、x'ₜ
    if (ch === "'" || ch === '′') {
      var pStart = pos - 1;
      while (pStart > 0 && (s[pStart - 1] === "'" || s[pStart - 1] === '′')) pStart--;
      if (pStart > 0 && /[a-zA-Zα-ωΑ-Ω]/.test(s[pStart - 1])) {
        return { start: pStart - 1, raw: s.slice(pStart - 1, pos), isWrapped: false };
      }
    }
    // 6. 汉字底数（极少数如 y上² → 取 上 或整个 y上）
    if (ch === '上' || ch === '下' || ch === '左' || ch === '右') {
      if (pos >= 2 && /[xy]/.test(s[pos - 2])) {
        return { start: pos - 2, raw: s.slice(pos - 2, pos), isWrapped: false };
      }
    }
    // 7. 数字底数（如 10、3、1、5、0）
    if (/[0-9]/.test(ch)) {
      var dStart = pos - 1;
      while (dStart > 0 && /[0-9.]/.test(s[dStart - 1])) dStart--;
      return { start: dStart, raw: s.slice(dStart, pos), isWrapped: false };
    }
    // 8. 单个数学字母 / 希腊字母 / 占位方块
    if (/[a-zA-Zα-ωΑ-ΩπξμλΔδφψτη□△∞]/.test(ch)) {
      return { start: pos - 1, raw: ch, isWrapped: false };
    }
    return null;
  }

  function parseMathPasses(rawText, inScript, sharedTokens) {
    var tokens = sharedTokens || [];
    // \uE000<id>\uE001 = 值原子（可参与分数/上下标）；\uE002<id>\uE003 = 算符边界（lim / ∫ 等，不被吞进分数）
    function holdVal(ml) {
      var id = tokens.length;
      tokens.push(ml);
      return '\uE000' + id + '\uE001';
    }
    function holdOp(ml) {
      var id = tokens.length;
      tokens.push(ml);
      return '\uE002' + id + '\uE003';
    }
    function buildBaseML(baseInfo) {
      if (baseInfo.isWrapped) {
        var innerRaw = baseInfo.raw.slice(1, -1);
        var innerRes = parseMathPasses(innerRaw, inScript, tokens);
        var innerNodes = mlNodesFromFrag(innerRes.text, tokens);
        return '<mrow><mo>' + baseInfo.openB + '</mo>' + innerNodes.join('') + '<mo>' + baseInfo.closeB + '</mo></mrow>';
      }
      var nodes = mlNodesFromFrag(baseInfo.raw, tokens);
      return mlWrap(nodes);
    }

    var s = rawText;

    // Pass 1：行内分号 2D 矩阵 [...] 与行列式 |...|
    if (!inScript && s.indexOf(';') >= 0) {
      s = s.replace(/(\[[^\[\]\u4e00-\u9fff;<>]+;[^\[\]\u4e00-\u9fff<>]+\]|\|[^|\u4e00-\u9fff;<>]+;[^|\u4e00-\u9fff<>]+\|)/g, function (m) {
        var isDet = m[0] === '|';
        var inner = m.slice(1, -1).trim();
        var rawRows = inner.split(/\s*;\s*/).filter(Boolean);
        if (rawRows.length < 2) return m;
        var parsed = rawRows.map(function (r) {
          return r.indexOf(',') >= 0 ? r.split(/\s*,\s*/) : r.trim().split(/\s+/);
        });
        var cols = parsed[0].length;
        if (cols < 2 || !parsed.every(function (r) { return r.length === cols; })) return m;
        var rowsML = parsed.map(function (row) {
          return '<mtr>' + row.map(function (cell) {
            return '<mtd>' + compileMathSubExpr(cell.trim(), true, tokens) + '</mtd>';
          }).join('') + '</mtr>';
        }).join('');
        var lDel = isDet ? '|' : '[';
        var rDel = isDet ? '|' : ']';
        return holdVal('<mrow><mo>' + lDel + '</mo><mtable>' + rowsML + '</mtable><mo>' + rDel + '</mo></mrow>');
      });
    }

    // Pass 2：不定积分与定积分（高挑原生 ∫ + 上下限 <msubsup>，兼容 _{...}/_(...) 与 ^{...}/^(...)/^atom 及 Unicode 上下标）
    if (s.indexOf('∫') >= 0) {
      var readIntUpper = function (str, pos) {
        if (str.slice(pos, pos + 2) === '^{' || str.slice(pos, pos + 2) === '^(') {
          var oC = str[pos + 1], cC = oC === '{' ? '}' : ')';
          var endU = findBalancedClose(str, pos + 1, oC, cC);
          if (endU > pos + 1) {
            return { ml: compileMathSubExpr(str.slice(pos + 2, endU), true, tokens), next: endU + 1 };
          }
        } else if (str[pos] === '^') {
          var atU = str.slice(pos + 1).match(/^([+\-−]?(?:∞|π|e|[a-zA-Zα-ωΑ-Ω]|[0-9]+))/);
          if (atU) {
            return { ml: compileMathSubExpr(atU[1], true, tokens), next: pos + 1 + atU[1].length };
          }
        } else {
          var supM = str.slice(pos).match(/^([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ]+∞|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ]+|∞)/);
          if (supM) {
            return { ml: compileMathSubExpr(decodeMathSup(supM[1]), true, tokens), next: pos + supM[1].length };
          }
        }
        return null;
      };
      var outInt = '';
      var iInt = 0;
      while (iInt < s.length) {
        if (s[iInt] !== '∫') { outInt += s[iInt++]; continue; }
        var p = iInt + 1;
        var loML = '', upML = '';
        if (s.slice(p, p + 2) === '_{' || s.slice(p, p + 2) === '_(') {
          var oL = s[p + 1], cL = oL === '{' ? '}' : ')';
          var endLo = findBalancedClose(s, p + 1, oL, cL);
          if (endLo > p + 1) {
            loML = compileMathSubExpr(s.slice(p + 2, endLo), true, tokens);
            p = endLo + 1;
            var upRes1 = readIntUpper(s, p);
            if (upRes1) { upML = upRes1.ml; p = upRes1.next; }
          }
        } else {
          var subM = s.slice(p).match(UNI_SUB_RE);
          if (subM) {
            loML = compileMathSubExpr(decodeMathSub(subM[0]), true, tokens);
            p += subM[0].length;
            var upRes2 = readIntUpper(s, p);
            if (upRes2) { upML = upRes2.ml; p = upRes2.next; }
          }
        }
        var intML = (loML || upML)
          ? '<msubsup><mo largeop="true">∫</mo>' + (loML || '<mrow></mrow>') + (upML || '<mrow></mrow>') + '</msubsup><mspace width="0.16em"/>'
          : '<mo largeop="true">∫</mo><mspace width="0.12em"/>';
        outInt += holdOp(intML);
        iInt = p;
      }
      s = outInt;
    }

    // Pass 3：极限 lim(x→0⁺) 把趋近条件用 <munder> 精准排到 lim 正下方
    if (s.indexOf('lim') >= 0) {
      var outLim = '';
      var iLim = 0;
      while (iLim < s.length) {
        if (
          s.slice(iLim, iLim + 3) === 'lim' &&
          (iLim === 0 || !/[a-zA-Z]/.test(s[iLim - 1])) &&
          (iLim + 3 >= s.length || !/[a-zA-Z]/.test(s[iLim + 3]))
        ) {
          var q = iLim + 3;
          while (q < s.length && s[q] === ' ') q++;
          if (s[q] === '(') {
            var endP = findBalancedClose(s, q, '(', ')');
            if (endP > q) {
              var subRaw = s.slice(q + 1, endP).trim();
              if (subRaw.indexOf('→') >= 0 || subRaw.indexOf('->') >= 0) {
                var subNorm = subRaw.replace(/->/g, '→');
                var subML = compileMathSubExpr(subNorm, true, tokens);
                outLim += holdOp('<munder><mo movablelimits="false">lim</mo>' + subML + '</munder><mspace width="0.18em"/>');
                iLim = endP + 1;
                continue;
              }
            }
          }
          outLim += holdOp('<mo>lim</mo><mspace width="0.14em"/>');
          iLim += 3;
          continue;
        }
        outLim += s[iLim++];
      }
      s = outLim;
    }

    // Pass 4：牛顿-莱布尼茨括号上下限 [expr]₀² / [uv]ₐᵇ / [expr]_(a)^(b) / [expr]_{a}^{b} / [expr]₀^π
    if (s.indexOf(']') >= 0) {
      var outBrk = '';
      var iBrk = 0;
      while (iBrk < s.length) {
        if (s[iBrk] === '[') {
          var endBrk = findBalancedClose(s, iBrk, '[', ']');
          if (endBrk > iBrk) {
            var posB = endBrk + 1;
            var loBML = '', upBML = '';
            if (s.slice(posB, posB + 2) === '_(' || s.slice(posB, posB + 2) === '_{') {
              var oBL = s[posB + 1], cBL = oBL === '{' ? '}' : ')';
              var endBLo = findBalancedClose(s, posB + 1, oBL, cBL);
              if (endBLo > posB + 1) {
                loBML = compileMathSubExpr(s.slice(posB + 2, endBLo), true, tokens);
                posB = endBLo + 1;
              }
            } else {
              var bSub = s.slice(posB).match(UNI_SUB_RE);
              if (bSub) {
                loBML = compileMathSubExpr(decodeMathSub(bSub[0]), true, tokens);
                posB += bSub[0].length;
              }
            }
            if (loBML) {
              if (s.slice(posB, posB + 2) === '^(' || s.slice(posB, posB + 2) === '^{') {
                var oBU = s[posB + 1], cBU = oBU === '{' ? '}' : ')';
                var endBUp = findBalancedClose(s, posB + 1, oBU, cBU);
                if (endBUp > posB + 1) {
                  upBML = compileMathSubExpr(s.slice(posB + 2, endBUp), true, tokens);
                  posB = endBUp + 1;
                }
              } else if (s[posB] === '^') {
                var atBU = s.slice(posB + 1).match(/^([+\-−]?(?:∞|π|e|[a-zA-Zα-ωΑ-Ω]|[0-9]+))/);
                if (atBU) {
                  upBML = compileMathSubExpr(atBU[1], true, tokens);
                  posB += 1 + atBU[1].length;
                }
              } else {
                var bSup = s.slice(posB).match(UNI_SUP_RE);
                if (bSup) {
                  upBML = compileMathSubExpr(decodeMathSup(bSup[0]), true, tokens);
                  posB += bSup[0].length;
                }
              }
            }
            if (loBML && upBML) {
              var innerBrkML = compileMathSubExpr(s.slice(iBrk + 1, endBrk), false, tokens);
              outBrk += holdVal('<msubsup><mrow><mo>[</mo>' + innerBrkML + '<mo>]</mo></mrow>' + loBML + upBML + '</msubsup>');
              iBrk = posB;
              continue;
            }
          }
        }
        outBrk += s[iBrk++];
      }
      s = outBrk;
    }

    // Pass 5：根号 √(...) / √x / ∛(...)（原生 <msqrt> 与 <mroot> 无缝横线）
    if (s.indexOf('√') >= 0 || s.indexOf('∛') >= 0) {
      var outRt = '';
      var iRt = 0;
      while (iRt < s.length) {
        var chR = s[iRt];
        if (chR !== '√' && chR !== '∛') { outRt += chR; iRt++; continue; }
        var isCube = chR === '∛';
        if (s[iRt + 1] === '(') {
          var endR = findBalancedClose(s, iRt + 1, '(', ')');
          if (endR > iRt + 1) {
            var bodyML = compileMathSubExpr(s.slice(iRt + 2, endR), inScript, tokens);
            outRt += holdVal(isCube ? ('<mroot>' + bodyML + '<mn>3</mn></mroot>') : ('<msqrt>' + bodyML + '</msqrt>'));
            iRt = endR + 1;
            continue;
          }
        }
        var atomR = s.slice(iRt + 1).match(/^([0-9a-zA-Zπ□]+(?:[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)/);
        if (atomR) {
          var atomML = compileMathSubExpr(atomR[1], inScript, tokens);
          outRt += holdVal(isCube ? ('<mroot>' + atomML + '<mn>3</mn></mroot>') : ('<msqrt>' + atomML + '</msqrt>'));
          iRt += 1 + atomR[1].length;
          continue;
        }
        outRt += chR;
        iRt++;
      }
      s = outRt;
    }

    // Pass 6：显式下标 _{...} 与 Unicode 下标（如 x₀、aᵢⱼ、Vₓ、y'ₜ、A_{m×n}）
    if (s.indexOf('_{') >= 0 || /[₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ]/.test(s)) {
      var outSub = '';
      var iSub = 0;
      while (iSub < s.length) {
        // 跳过 |_{...} 留给 Pass 8 求值竖线处理
        if (s.slice(iSub, iSub + 2) === '_{' && (iSub === 0 || s[iSub - 1] !== '|')) {
          var endS = findBalancedClose(s, iSub + 1, '{', '}');
          var baseS = endS > 0 ? scanScriptBase(outSub, outSub.length) : null;
          if (endS > 0 && baseS) {
            var subML = compileMathSubExpr(s.slice(iSub + 2, endS), true, tokens);
            outSub = outSub.slice(0, baseS.start) + holdVal('<msub>' + buildBaseML(baseS) + subML + '</msub>');
            iSub = endS + 1;
            continue;
          }
        }
        var uSubM = s.slice(iSub).match(UNI_SUB_RE);
        if (uSubM) {
          var baseUS = scanScriptBase(outSub, outSub.length);
          if (baseUS) {
            var uSubML = compileMathSubExpr(decodeMathSub(uSubM[0]), true, tokens);
            outSub = outSub.slice(0, baseUS.start) + holdVal('<msub>' + buildBaseML(baseUS) + uSubML + '</msub>');
            iSub += uSubM[0].length;
            continue;
          }
        }
        outSub += s[iSub++];
      }
      s = outSub;
    }

    // Pass 7：全部次方 / 上标（同时覆盖 ^(...)、^{...}、^atom 以及 Unicode 上标 x²、x⁵、eˣ、A⁻¹、Bᵀ、(5x-2)¹²）
    if (s.indexOf('^') >= 0 || /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵀ]/.test(s)) {
      var outSup = '';
      var iSup = 0;
      while (iSup < s.length) {
        if (s[iSup] === '^') {
          var baseP = scanScriptBase(outSup, outSup.length);
          if (baseP) {
            var nCh = s[iSup + 1];
            var expRaw = null, nextIdx = iSup + 1;
            if (nCh === '(' || nCh === '{') {
              var endE = findBalancedClose(s, iSup + 1, nCh, nCh === '(' ? ')' : '}');
              if (endE > iSup + 1) {
                expRaw = s.slice(iSup + 2, endE);
                nextIdx = endE + 1;
              }
            } else {
              var fnE = s.slice(iSup + 1).match(/^([a-zA-Z]\([a-zA-Z0-9]\))/);
              if (fnE) {
                expRaw = fnE[1];
                nextIdx = iSup + 1 + fnE[1].length;
              } else {
                var atE = s.slice(iSup + 1).match(/^([+-]?(?:∞|□|△|[a-zA-Zα-ωΑ-Ω]|[0-9]+))/);
                if (atE) {
                  expRaw = atE[1];
                  nextIdx = iSup + 1 + atE[1].length;
                }
              }
            }
            if (expRaw !== null) {
              var expML = compileMathSubExpr(expRaw, true, tokens);
              outSup = outSup.slice(0, baseP.start) + holdVal('<msup>' + buildBaseML(baseP) + expML + '</msup>');
              iSup = nextIdx;
              continue;
            }
          }
        }
        var uSupM = s.slice(iSup).match(UNI_SUP_RE);
        if (uSupM) {
          var baseUP = scanScriptBase(outSup, outSup.length);
          if (baseUP) {
            var decSup = decodeMathSup(uSupM[0]);
            var uSupML = compileMathSubExpr(decSup, true, tokens);
            outSup = outSup.slice(0, baseUP.start) + holdVal('<msup>' + buildBaseML(baseUP) + uSupML + '</msup>');
            iSup += uSupM[0].length;
            continue;
          }
        }
        outSup += s[iSup++];
      }
      s = outSup;
    }

    // Pass 8：上下叠式分数（<mfrac>）
    if (!inScript && s.indexOf('/') >= 0) {
      for (var guard = 0; guard < 28; guard++) {
        var replaced = false;
        for (var i = 0; i < s.length; i++) {
          if (s[i] !== '/') continue;
          // 跳过表格双空格分隔符（如 "sin x  /  cos x"）
          if ((i >= 2 && s[i - 1] === ' ' && s[i - 2] === ' ') || (i + 2 < s.length && s[i + 1] === ' ' && s[i + 2] === ' ')) continue;

          // 向左扫描分子
          var lEnd = i;
          if (lEnd > 0 && s[lEnd - 1] === ' ') lEnd--;
          if (lEnd <= 0) continue;
          var lStart = lEnd;
          var numRaw = '';
          var prevCh = s[lEnd - 1];

          if (prevCh === ']' || prevCh === ')') {
            var closeB = prevCh, openB = prevCh === ']' ? '[' : '(';
            var oL = findBalancedOpen(s, lEnd - 1, openB, closeB);
            if (oL < 0) continue;
            var fnStart = oL;
            while (fnStart > 0 && /[a-zA-Z√]/.test(s[fnStart - 1])) fnStart--;
            var fnName = s.slice(fnStart, oL);
            if (openB === '(' && /^(sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|ln|log|f|g|φ|ψ|√)$/i.test(fnName)) {
              lStart = fnStart;
              numRaw = s.slice(lStart, lEnd);
            } else {
              lStart = oL;
              numRaw = s.slice(oL + 1, lEnd - 1).trim();
            }
          } else {
            var p3 = lEnd;
            while (p3 > 0) {
              if (s[p3 - 1] === '\uE001') {
                var ts3 = s.lastIndexOf('\uE000', p3 - 1);
                if (ts3 >= 0) { p3 = ts3; continue; }
                break;
              }
              if (isMathAtomChar(s[p3 - 1])) { p3--; continue; }
              break;
            }
            if (p3 === lEnd) continue;
            if (p3 > 0 && s[p3 - 1] === '-' && (p3 === 1 || /[\s=,(（\[【：:;，、~\uE003]/.test(s[p3 - 2]))) {
              p3--;
            }
            lStart = p3;
            numRaw = s.slice(lStart, lEnd);
          }

          // 向右扫描分母
          var rStart = i + 1;
          if (rStart < s.length && s[rStart] === ' ') rStart++;
          if (rStart >= s.length) continue;
          var rEnd = rStart;
          var denRaw = '';
          var nextCh = s[rStart];

          if (nextCh === '[' || nextCh === '(') {
            var openR = nextCh, closeR = nextCh === '[' ? ']' : ')';
            var endR2 = findBalancedClose(s, rStart, openR, closeR);
            if (endR2 < 0) continue;
            rEnd = endR2 + 1;
            denRaw = s.slice(rStart + 1, endR2).trim();
          } else {
            var pr2 = rStart;
            while (pr2 < s.length) {
              if (s.slice(pr2, pr2 + 3) === '|_{') break;
              if (s[pr2] === '\uE000') {
                var te2 = s.indexOf('\uE001', pr2 + 1);
                if (te2 > pr2) { pr2 = te2 + 1; continue; }
                break;
              }
              if (isMathAtomChar(s[pr2])) { pr2++; continue; }
              break;
            }
            if (pr2 < s.length && s[pr2] === '(' && /(?:√|ln|sin|cos|tan|arcsin|arctan|f'|f|g)$/i.test(s.slice(rStart, pr2))) {
              var endFn = findBalancedClose(s, pr2, '(', ')');
              if (endFn > pr2) pr2 = endFn + 1;
            }
            if (pr2 === rStart) continue;
            rEnd = pr2;
            denRaw = s.slice(rStart, rEnd);
          }

          if (!numRaw || !denRaw) continue;
          if (/[<>]/.test(numRaw) || /[<>]/.test(denRaw)) continue;
          if ((numRaw === '0' && denRaw === '0') || (numRaw === '∞' && denRaw === '∞')) continue;
          if (/^(p|X|A)$/i.test(numRaw) && /^(q|Y|B)$/i.test(denRaw)) continue;
          if (/^(sin|cos|tan|cot|sec|csc|ln|log|arcsin|arccos|arctan|lim)$/i.test(denRaw)) continue;
          if (/[\u4e00-\u9fff]/.test(numRaw) || /[\u4e00-\u9fff]/.test(denRaw)) continue;

          var afterCtx = s.slice(rEnd, rEnd + 3);
          var beforeCtx = s.slice(Math.max(0, lStart - 5), lStart);
          if (/^\s*(阶|题|讲|分|项)/.test(afterCtx) || /(第|共|对|错|如|填空|大题|练习|习题)\s*$/.test(beforeCtx)) continue;

          var numML = mlWrap(mlNodesFromFrag(numRaw, tokens));
          var denML = mlWrap(mlNodesFromFrag(denRaw, tokens));
          var fracML = '<mfrac>' + numML + denML + '</mfrac>';

          // 外围多余括号如 (1/2)□² 去掉外括号；函数参数如 arctan(x/2) 保留原生伸缩括号
          if (lStart > 0 && rEnd < s.length && ((s[lStart - 1] === '(' && s[rEnd] === ')') || (s[lStart - 1] === '[' && s[rEnd] === ']'))) {
            var oWrap = s[lStart - 1], cWrap = s[rEnd];
            var chBeforeParen = lStart >= 2 ? s[lStart - 2] : '';
            var isFnArg = oWrap === '(' && /[a-zA-Z√]$/.test(chBeforeParen);
            if (oWrap === '(' && !isFnArg) {
              lStart -= 1;
              rEnd += 1;
            } else if (isFnArg) {
              lStart -= 1;
              rEnd += 1;
              fracML = '<mrow><mo>' + oWrap + '</mo>' + fracML + '<mo>' + cWrap + '</mo></mrow>';
            }
          }

          s = s.slice(0, lStart) + holdVal(fracML) + s.slice(rEnd);
          replaced = true;
          break;
        }
        if (!replaced) break;
      }
    }

    // Pass 9：求值竖线 dy/dx|_{x=0}（自动与前方的分数或表达式组合成等高竖线）
    if (s.indexOf('|_{') >= 0) {
      var outEv = '';
      var iEv = 0;
      while (iEv < s.length) {
        if (s.slice(iEv, iEv + 3) === '|_{') {
          var endEv = findBalancedClose(s, iEv + 2, '{', '}');
          if (endEv > 0) {
            var evSubML = compileMathSubExpr(s.slice(iEv + 3, endEv), true, tokens);
            var prevTok = scanScriptBase(outEv, outEv.length);
            if (prevTok && prevTok.raw[0] === '\uE000') {
              outEv = outEv.slice(0, prevTok.start) + holdVal('<msub><mrow>' + buildBaseML(prevTok) + '<mo stretchy="true">|</mo></mrow>' + evSubML + '</msub>');
            } else {
              outEv += holdOp('<msub><mo stretchy="true">|</mo>' + evSubML + '</msub>');
            }
            iEv = endEv + 1;
            continue;
          }
        }
        outEv += s[iEv++];
      }
      s = outEv;
    }

    return { text: s, tokens: tokens };
  }

  function formatMathText(rawText) {
    if (!rawText) return '';
    var res = parseMathPasses(rawText, false);
    var s = res.text;
    var tokens = res.tokens;
    if (!tokens.length) {
      // 无结构令牌时，仅顺手把连加号 Σ 转为标准数学符号
      return s.replace(/Σ(?=\s|[a-zA-Z0-9])/g, '<math class="m-inline"><mo largeop="true">∑</mo></math>');
    }

    // 把文本拆成「普通文字」与「MathML 令牌」片段，相邻令牌之间若仅夹杂纯数学粘连（空格、+ - = · dx 等）则合并入同一个 <math> 保证中轴线严丝合缝对齐！
    var segs = s.split(/([\uE000\uE002]\d+[\uE001\uE003])/g);
    var isMathGlue = function (str) {
      if (!str) return true;
      if (/[\u4e00-\u9fff。，；：！？（）【】「」《》、…]/.test(str)) return false;
      if (str.length > 26) return false;
      return /^[\s0-9a-zA-Zα-ωΑ-ΩπξμλΔδφψτη∞□△+\-−=≠≤≥<>·×÷~≈→⇒⇔±,()\[\]|'′*?!&lt;gt;]+$/.test(str);
    };

    var outHtml = '';
    var pendingPrefix = '';
    var i = 0;
    while (i < segs.length) {
      var seg = segs[i];
      if (!seg) { i++; continue; }
      if (seg[0] === '\uE000' || seg[0] === '\uE002') {
        var groupFrag = pendingPrefix + seg;
        pendingPrefix = '';
        var j = i + 1;
        while (j + 1 < segs.length && isMathGlue(segs[j]) && (segs[j + 1][0] === '\uE000' || segs[j + 1][0] === '\uE002')) {
          groupFrag += segs[j] + segs[j + 1];
          j += 2;
        }
        // 若 groupFrag 内部有未闭合的 ( 或 [，先把紧随的闭合括号及微分尾巴一并吸收进同一个 <math>
        if (j < segs.length && segs[j]) {
          var openP = (groupFrag.match(/\(/g) || []).length - (groupFrag.match(/\)/g) || []).length;
          var openB = (groupFrag.match(/\[/g) || []).length - (groupFrag.match(/\]/g) || []).length;
          while ((openP > 0 || openB > 0) && segs[j]) {
            var closeM = segs[j].match(/^([^\u4e00-\u9fff。，；：！？（）【】]*?[\)\]])/);
            if (!closeM) break;
            var chunk = closeM[1];
            var lastCh = chunk[chunk.length - 1];
            if ((lastCh === ')' && openP > 0) || (lastCh === ']' && openB > 0)) {
              groupFrag += chunk;
              segs[j] = segs[j].slice(chunk.length);
              if (lastCh === ')') openP--;
              else openB--;
            } else {
              break;
            }
          }
          // 顺手吸收紧跟在公式后面的完整被积函数/微分尾巴（如 " sin t dt"、" f(t)dt"、" dx"、" + e + ln 3"、" + C"、" = ?"）
          var tailM = segs[j].match(/^(\s*(?:(?:(?:arcsin|arccos|arctan|sin|cos|tan|ln|log)\s*[0-9a-zA-Z()]+|[a-zA-Z]\([a-zA-Z0-9]\))\s*d[xytuv](?![a-zA-Z])|d[xytuv](?![a-zA-Z])|(?:[+\-−]\s*(?:(?:arcsin|arccos|arctan|sin|cos|tan|ln|log)\s*[0-9a-zA-Z]+|[0-9a-zA-Z]+))+|\s*=\s*\?)(?:\s*(?:d[xytuv](?![a-zA-Z])|\+\s*C(?![a-zA-Z])|=\s*\?))*)/);
          if (tailM && tailM[1] && !/[\u4e00-\u9fff]/.test(tailM[1])) {
            groupFrag += tailM[1];
            segs[j] = segs[j].slice(tailM[1].length);
          }
        }
        var mlBody = mlNodesFromFrag(groupFrag, tokens).join('');
        outHtml += '<math class="m-inline">' + mlBody + '</math>';
        i = j;
      } else {
        // 检查该文本末尾是否紧挨着数学公式前缀（如 "y = "、"2"、"π"、"cos "、"ln"）可顺滑并入下一个 <math>
        var nextIsTok = i + 1 < segs.length && segs[i + 1] && (segs[i + 1][0] === '\uE000' || segs[i + 1][0] === '\uE002');
        if (nextIsTok) {
          var prefM = seg.match(/((?:arcsin|arccos|arctan|sin|cos|tan|ln|log)\s*|[0-9]+(?:\.[0-9]+)?|π|[+\-−]\s*)$/);
          if (prefM && prefM[1] && !/(?:第|共|章|讲|题|填|选|例|式|为|是|如)\s*$/.test(seg.slice(0, seg.length - prefM[1].length))) {
            var keep = seg.slice(0, seg.length - prefM[1].length);
            pendingPrefix = prefM[1];
            outHtml += keep;
            i++;
            continue;
          }
        }
        outHtml += seg.replace(/Σ(?=\s|[a-zA-Z0-9])/g, '<math class="m-inline"><mo largeop="true">∑</mo></math>');
        i++;
      }
    }
    return outHtml;
  }

  function formatMathExpression(html) {
    if (!html) return html;
    var str = String(html);
    if (!/[\/∫√∛^_Σ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵀ₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵧ]|lim/.test(str) && str.indexOf(';') < 0) return html;
    var parts = str.split(/(<svg[\s\S]*?<\/svg>|<[^>]+>)/g);
    return parts.map(function (seg) {
      if (!seg || seg[0] === '<') return seg;
      return formatMathText(seg);
    }).join('');
  }

  // 计算机网络专用次方上标排版（把 2^主机位、2^(k−1)、2^k、10^8 等统一放到右上角缩小显示，不干扰代码类科目）
  function formatNetPowers(html) {
    if (!html) return html;
    var str = String(html);
    if (str.indexOf('^') < 0 && !/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(str)) return html;
    var supNumMap = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9' };
    var parts = str.split(/(<svg[\s\S]*?<\/svg>|<[^>]+>)/g);
    return parts.map(function (seg) {
      if (!seg || seg[0] === '<') return seg;
      var s = seg.replace(/(\d+)\^\(([^)]+)\)/g, '$1<sup class="pow-sup">$2</sup>');
      s = s.replace(/(\d+)\^([0-9a-zA-Z\u4e00-\u9fff]+)/g, '$1<sup class="pow-sup">$2</sup>');
      s = s.replace(/(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, function (_, base, sup) {
        var dec = sup.replace(/./g, function (c) { return supNumMap[c] || c; });
        return base + '<sup class="pow-sup">' + dec + '</sup>';
      });
      return s;
    }).join('');
  }

  // 把文本里的 {{术语}} 渲染成可点击的气泡按钮（高数自动启用 MathML，计网自动启用次方上标）
  function renderRichText(htmlOrText) {
    if (!htmlOrText) return '';
    var out = String(htmlOrText).replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, function (_, termKey, display) {
      var key = termKey.trim();
      var label = (display || termKey).trim();
      return '<button type="button" class="term-link" data-term="' + esc(key) + '">' + esc(label) + '</button>';
    });
    if (state && state.courseId === 'math-2026') {
      out = formatMathExpression(out);
    } else if (state && state.courseId === 'net-2026') {
      out = formatNetPowers(out);
    }
    return out;
  }

  // 轻提示 Toast
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 2200);
  }

  // 主题切换（使用精密线框 SVG 图标）
  var ICON_SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.05" y2="7.05"/><line x1="16.95" y1="16.95" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.05" y2="16.95"/><line x1="16.95" y1="7.05" x2="19.07" y2="4.93"/></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  var LAB_SVG_MAP = {
    'net-2026': '<svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="15" x2="8.01" y2="15"/><line x1="12" y1="15" x2="12.01" y2="15"/><line x1="16" y1="15" x2="16.01" y2="15"/></svg>',
    'py-2026': '<svg viewBox="0 0 24 24"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    'pg-2026': '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/></svg>',
    'math-2026': '<svg viewBox="0 0 24 24"><path d="M18 4H6l7 8-7 8h12"/></svg>',
    'marx-2026': '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
  };

  var COURSE_SHAPES = { 'net-2026': 'disc', 'py-2026': 'diamond', 'pg-2026': 'triangle', 'math-2026': 'square', 'marx-2026': 'star' };

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    var btn = document.getElementById('btn-theme-toggle');
    if (btn) btn.innerHTML = state.theme === 'dark' ? ICON_SUN : ICON_MOON;
    var meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#0e1720' : '#faf9f6');
  }

  // ================= 术语弹窗（Bottom Sheet） =================
  function findTerm(course, key) {
    if (!course || !course.glossary) return null;
    var k = key.trim().toLowerCase();
    return course.glossary.find(function (g) {
      if (g.term.toLowerCase() === k) return true;
      if (g.aliases && g.aliases.some(function (a) { return a.toLowerCase() === k; })) return true;
      return false;
    });
  }

  function openTermModal(key, pushHistory) {
    var course = getCourse();
    var item = findTerm(course, key);
    if (!item) {
      showToast('未在词典中找到：' + key);
      return;
    }
    if (pushHistory !== false) {
      var modal = document.getElementById('term-modal');
      var curTitle = document.getElementById('term-modal-title').getAttribute('data-current-term');
      if (!modal.classList.contains('hidden') && curTitle && curTitle !== item.term) {
        termHistory.push(curTitle);
      }
    }
    var backBtn = document.getElementById('btn-term-back');
    if (termHistory.length > 0) backBtn.classList.remove('hidden');
    else backBtn.classList.add('hidden');

    document.getElementById('term-modal-badge').textContent = item.category || '核心术语';
    var titleEl = document.getElementById('term-modal-title');
    titleEl.textContent = item.term;
    titleEl.setAttribute('data-current-term', item.term);
    document.getElementById('term-modal-en').textContent = item.en || '';

    var bodyHtml = '';
    bodyHtml += '<div class="callout"><div class="callout-title">💬 一句大白话</div><div>' + renderRichText(item.plain) + '</div></div>';
    if (item.analogy) {
      bodyHtml += '<div class="callout analogy"><div class="callout-title">🏠 生活类比</div><div>' + renderRichText(item.analogy) + '</div></div>';
    }
    if (item.exam) {
      bodyHtml += '<div class="callout exam"><div class="callout-title">🎯 考试怎么考</div><div>' + renderRichText(item.exam) + '</div></div>';
    }
    if (item.trap) {
      bodyHtml += '<div class="callout trap"><div class="callout-title">⚠️ 零基础避坑</div><div>' + renderRichText(item.trap) + '</div></div>';
    }
    bodyHtml += '<div class="term-ai-bar">' +
      '<button type="button" class="btn btn-primary btn-sm" data-ai-ask-term="' + esc(item.term) + '" data-ai-kind="explain">✨ 问 AI 深度讲</button>' +
      '<button type="button" class="btn btn-soft btn-sm" data-ai-ask-term="' + esc(item.term) + '" data-ai-kind="quiz">🎯 出道考题考我</button>' +
    '</div>';
    if (item.related && item.related.length) {
      bodyHtml += '<div class="mt-12"><div class="muted" style="font-weight:700;margin-bottom:6px;">相关术语</div><div class="related-terms">';
      item.related.forEach(function (r) {
        bodyHtml += '<button type="button" class="chip" data-term="' + esc(r) + '">' + esc(r) + '</button>';
      });
      bodyHtml += '</div></div>';
    }

    var bodyEl = document.getElementById('term-modal-body');
    bodyEl.innerHTML = bodyHtml;
    bodyEl.classList.remove('page-turn');
    void bodyEl.offsetWidth;
    bodyEl.classList.add('page-turn');
    document.getElementById('term-modal').classList.remove('hidden');
  }

  function closeTermModal() {
    document.getElementById('term-modal').classList.add('hidden');
    termHistory = [];
  }

  // ================= 科目切换弹窗（含全局已考完 / 已复习完进度看板） =================
  function renderCourseModalBody() {
    var courses = (window.ExamSprint.courses || []).slice().sort(function (a, b) {
      var sa = getCourseStatus(a);
      var sb = getCourseStatus(b);
      var ra = sa.examDone ? 2 : (sa.reviewDone ? 1 : 0);
      var rb = sb.examDone ? 2 : (sb.reviewDone ? 1 : 0);
      return ra - rb;
    });
    var cur = getCourse();
    var totalC = courses.length;
    var examDoneCnt = courses.filter(function (c) { return getCourseStatus(c).examDone; }).length;
    var reviewOnlyCnt = courses.filter(function (c) { var s = getCourseStatus(c); return !s.examDone && s.reviewDone; }).length;
    var todoCnt = totalC - examDoneCnt - reviewOnlyCnt;
    var examPct = totalC ? Math.round((examDoneCnt / totalC) * 100) : 0;
    var revPct = totalC ? Math.round((reviewOnlyCnt / totalC) * 100) : 0;

    var html = '<div class="course-overview-bar">' +
      '<div class="course-overview-stats">' +
        '<span class="course-ov-pill done">🎓 已考完 <strong>' + examDoneCnt + '</strong></span>' +
        '<span class="course-ov-pill reviewed">✓ 已复习完 <strong>' + reviewOnlyCnt + '</strong></span>' +
        '<span class="course-ov-pill active">🔥 备考中 <strong>' + todoCnt + '</strong></span>' +
      '</div>' +
      '<div class="course-ov-track">' +
        '<div class="course-ov-seg seg-exam" style="width:' + examPct + '%;"></div>' +
        '<div class="course-ov-seg seg-rev" style="width:' + revPct + '%;"></div>' +
      '</div>' +
    '</div>';

    courses.forEach(function (c) {
      var active = cur && c.id === cur.id;
      var st = getCourseStatus(c);
      var statusBadge = st.examDone
        ? '<span class="badge badge-exam-done">🎓 已考完</span>'
        : (st.reviewDone
          ? '<span class="badge badge-ok">✓ 已复习完</span>'
          : '<span class="badge badge-warn">备考中 ' + st.pct + '%</span>');
      html += '<div class="lesson-item course-switch-item ' + (active ? 'done' : '') + (st.examDone ? ' course-archived' : '') + '" data-switch-course="' + esc(c.id) + '" role="button" tabindex="0">' +
        '<div class="lesson-num">' + (st.examDone ? '🎓' : (st.reviewDone ? '✓' : (active ? '●' : '📘'))) + '</div>' +
        '<div class="lesson-meta">' +
          '<div class="lesson-head-row"><h4>' + esc(c.name) + (active ? ' <span class="course-cur-tag">当前</span>' : '') + '</h4>' + statusBadge + '</div>' +
          '<p>' + esc(c.subtitle) + '</p>' +
          '<div class="course-status-toggles">' +
            '<button type="button" class="mini-btn' + (st.reviewDone ? ' is-done' : '') + '" data-course-status-id="' + esc(c.id) + '" data-course-status-field="reviewDone">' + (st.reviewDone ? '✓ 已复习完' : '☐ 标记复习完') + '</button>' +
            '<button type="button" class="mini-btn' + (st.examDone ? ' is-exam-done' : '') + '" data-course-status-id="' + esc(c.id) + '" data-course-status-field="examDone">' + (st.examDone ? '🎓 已考完' : '☐ 标记已考完') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    });
    document.getElementById('course-modal-body').innerHTML = html;
  }

  function openCourseModal() {
    renderCourseModalBody();
    document.getElementById('course-modal').classList.remove('hidden');
  }

  // ================= 视图渲染：1. 首页冲刺看板 =================
  function renderHome(course) {
    ensureCourseBuckets(course.id);
    var doneCount = Object.keys(state.doneLessons[course.id]).filter(function (k) { return state.doneLessons[course.id][k]; }).length;
    var totalLessons = course.lessons.length;
    var answered = Object.keys(state.quizAnswers[course.id]).length;
    var correctQuiz = Object.values(state.quizAnswers[course.id]).filter(function (v) { return v.correct; }).length;
    var essayDone = Object.keys(state.masteredEssays[course.id]).filter(function (k) { return state.masteredEssays[course.id][k]; }).length;
    var totalEssays = (course.essays || []).length;
    var pct = Math.round(((doneCount + essayDone) / Math.max(1, totalLessons + totalEssays)) * 100);
    var cStatus = getCourseStatus(course);
    var allCourses = window.ExamSprint.courses || [];
    var totalExamDone = allCourses.filter(function (c) { return getCourseStatus(c).examDone; }).length;
    var totalReviewDone = allCourses.filter(function (c) { var s = getCourseStatus(c); return !s.examDone && s.reviewDone; }).length;
    var statusBannerText = cStatus.examDone
      ? '🎓 本科已考完归档 · 辛苦啦！'
      : (cStatus.reviewDone ? '✨ 本科已复习完 · 静待自信上考场' : (course.badge || '3-5 天零基础冲刺'));

    var shape = COURSE_SHAPES[course.id] || 'disc';
    var contourSvg = '<svg class="hero-contours" viewBox="0 0 600 180" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="rf-pool" cx="85%" cy="40%" r="65%">' +
          '<stop offset="0%" stop-color="var(--color-shade-2)" stop-opacity="0.48"/>' +
          '<stop offset="55%" stop-color="var(--color-shade)" stop-opacity="0.28"/>' +
          '<stop offset="100%" stop-color="var(--color-shade)" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="600" height="180" fill="url(#rf-pool)"/>' +
      '<path d="M270 18 C 340 48, 390 10, 470 46 S 560 72, 620 34" fill="none" stroke="var(--color-light)" stroke-width="2.2" opacity="0.82"/>' +
      '<path d="M295 78 C 365 44, 420 102, 495 72 S 570 98, 625 80" fill="none" stroke="var(--color-light)" stroke-width="1.8" opacity="0.72"/>' +
      '<path d="M320 142 C 395 104, 455 156, 535 124 S 590 144, 625 130" fill="none" stroke="var(--color-light)" stroke-width="2" opacity="0.65"/>' +
      '<path d="M380 -10 C 405 56, 455 86, 430 190" fill="none" stroke="var(--color-light)" stroke-width="1.4" opacity="0.58"/>' +
      '<path d="M510 -10 C 485 64, 545 102, 520 190" fill="none" stroke="var(--color-light)" stroke-width="1.6" opacity="0.62"/>' +
    '</svg>';

    var html = '<div class="view-stage">';
    html += '<div class="card hero-card' + (cStatus.examDone ? ' hero-exam-done' : (cStatus.reviewDone ? ' hero-review-done' : '')) + '">' +
      '<div class="hero-head">' +
        contourSvg +
        '<div class="hero-head-inner">' +
          '<div class="hero-top-row">' +
            '<div class="hero-eyebrow"><span class="hero-pin-shape" data-shape="' + shape + '"></span><span>' + esc(statusBannerText) + '</span></div>' +
            '<div class="hero-pct-big" data-count-pct="' + pct + '">' + pct + '%</div>' +
          '</div>' +
          '<h1>' + esc(course.name) + '</h1>' +
          '<p>' + esc(course.subtitle) + '</p>' +
          '<div class="progress-bar"><div class="progress-fill" data-fill-pct="' + pct + '" style="width:0%;"></div></div>' +
          '<div class="hero-status-bar">' +
            '<div class="hero-status-actions">' +
              '<button type="button" class="hero-status-pill' + (cStatus.reviewDone ? ' active-review' : '') + '" data-hero-status="reviewDone">' + (cStatus.reviewDone ? '✓ 已复习完' : '☐ 标记已复习完') + '</button>' +
              '<button type="button" class="hero-status-pill' + (cStatus.examDone ? ' active-exam' : '') + '" data-hero-status="examDone">' + (cStatus.examDone ? '🎓 已考完' : '☐ 标记已考完') + '</button>' +
            '</div>' +
            '<button type="button" class="hero-sprint-summary" id="btn-hero-open-courses" title="点击查看全部科目考完/复习进度">期末总进度：已考 ' + totalExamDone + '/' + allCourses.length + (totalReviewDone > 0 ? ' · 已复习 ' + totalReviewDone : '') + ' ▸</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="hero-stats">' +
        '<div class="hero-stat"><div class="hero-stat-label">精讲已学</div><div class="hero-stat-num">' + doneCount + ' / ' + totalLessons + '</div></div>' +
        '<div class="hero-stat"><div class="hero-stat-label">刷题正确</div><div class="hero-stat-num">' + correctQuiz + ' / ' + (answered || course.quizzes.length) + '</div></div>' +
        '<div class="hero-stat"><div class="hero-stat-label">核心掌握</div><div class="hero-stat-num">' + essayDone + ' / ' + totalEssays + '</div></div>' +
      '</div>' +
    '</div>';

    // 考前 10 分钟手机一屏救命速看直达卡（放最显眼位置，进考场秒点）
    if (course.last10Min && !cStatus.examDone) {
      var l10 = course.last10Min;
      html += '<button type="button" class="last10-entry-banner" data-jump-tab="recite" data-recite-go-mode="last10">' +
        '<span class="last10-entry-left">' +
          '<span class="last10-entry-title">' + esc(l10.bannerTitle || '🚨 考前 10 分钟救命速看（手机一屏全览）') + '</span>' +
          '<span class="last10-entry-sub">' + esc(l10.bannerSub || '矛盾三剑客(34分) · 简答6句 · 判断6大坑 · 大题3步套话') + '</span>' +
        '</span>' +
        '<span class="last10-entry-go">秒看 →</span>' +
      '</button>';
    }

    // 学习热力图 + 连胜打卡 + 薄弱模块雷达 + 快捷模考/闪卡
    html += '<div id="home-power-dashboard"></div>';

    // 考前决战重点作战舱（针对有老师明确划重点与开考倒计时的科目，如马原一二章40分+矛盾大题）
    if (course.examFocus && !cStatus.examDone) {
      var ef = course.examFocus;
      var remainHtml = '';
      if (ef.examTimeISO) {
        var diffMs = new Date(ef.examTimeISO).getTime() - Date.now();
        if (diffMs > 0) {
          var totalHrs = Math.floor(diffMs / 3600000);
          var remMins = Math.floor((diffMs % 3600000) / 60000);
          var urgentCls = totalHrs <= 48 ? 'badge-danger' : 'badge-warn';
          remainHtml = '<span class="badge ' + urgentCls + ' mono" id="exam-countdown-badge" data-exam-iso="' + esc(ef.examTimeISO) + '">⏳ 距开考仅剩 ' + totalHrs + 'h ' + remMins + 'm</span>';
        } else if (diffMs > -4 * 3600000) {
          remainHtml = '<span class="badge badge-ok" id="exam-countdown-badge" data-exam-iso="' + esc(ef.examTimeISO) + '">🔥 考试进行中 · 稳住必胜</span>';
        } else if (ef.examLabel) {
          remainHtml = '<span class="badge badge-warn">' + esc(ef.examLabel) + '</span>';
        }
      }

      html += '<div class="card exam-focus-card">' +
        '<div class="exam-focus-head">' +
          '<div class="exam-focus-title-wrap">' +
            '<span class="exam-focus-dot" aria-hidden="true"></span>' +
            '<strong>' + esc(ef.headline || '考前重点突击区') + '</strong>' +
          '</div>' +
          remainHtml +
        '</div>' +
        (ef.summary ? '<p class="exam-focus-summary">' + esc(ef.summary) + '</p>' : '') +
        '<div class="exam-focus-zones">';

      (ef.zones || []).forEach(function (z) {
        var zLessons = z.lessons || [];
        var zEssays = z.essayIds || [];
        var zDoneL = zLessons.filter(function (lid) { return !!state.doneLessons[course.id][lid]; }).length;
        var zDoneE = zEssays.filter(function (eid) { return !!state.masteredEssays[course.id][eid]; }).length;
        var zTot = Math.max(1, zLessons.length + zEssays.length);
        var zPct = Math.round(((zDoneL + zDoneE) / zTot) * 100);
        var navAttr = '';
        if (z.ctaNav) {
          if (z.ctaNav.tab) navAttr += ' data-jump-tab="' + esc(z.ctaNav.tab) + '"';
          if (z.ctaNav.labId) navAttr += ' data-jump-target="' + esc(z.ctaNav.labId) + '"';
          if (z.ctaNav.reciteFilter) navAttr += ' data-recite-filter="' + esc(z.ctaNav.reciteFilter) + '"';
          if (z.ctaNav.reciteMode) navAttr += ' data-recite-go-mode="' + esc(z.ctaNav.reciteMode) + '"';
          if (z.ctaNav.quizFilter) navAttr += ' data-quiz-go-filter="' + esc(z.ctaNav.quizFilter) + '"';
        }

        html += '<div class="exam-zone-row">' +
          '<div class="exam-zone-main">' +
            '<div class="exam-zone-top">' +
              '<span class="badge ' + (zPct >= 100 ? 'badge-ok' : 'badge-warn') + '">' + esc(z.badge || '核心') + '</span>' +
              '<strong>' + esc(z.title) + '</strong>' +
              '<span class="muted mono" style="font-size:12px;margin-left:auto;">简答 ' + zDoneE + '/' + zEssays.length + ' · 精讲 ' + zDoneL + '/' + zLessons.length + '</span>' +
            '</div>' +
            '<div class="exam-zone-desc muted">' + esc(z.desc || '') + '</div>' +
            '<div class="essay-progress-track" style="margin-top:6px;height:5px;"><div class="essay-progress-fill" style="width:' + zPct + '%;"></div></div>' +
          '</div>' +
          (z.ctaLabel ? '<button type="button" class="btn btn-primary btn-sm exam-zone-cta"' + navAttr + '>' + esc(z.ctaLabel) + '</button>' : '') +
        '</div>';
      });

      function isSyllabusItemDone(it) {
        if (it.sqlId) {
          var rec = state.labSolved[course.id] && state.labSolved[course.id].sql30;
          return !!(rec && rec.keys && rec.keys['p' + it.sqlId]);
        }
        if (it.lessonId) return !!state.doneLessons[course.id][it.lessonId];
        if (it.labId) return getLabProgress(course.id, it.labId).allDone;
        if (it.quizTag) {
          var tQs = (course.quizzes || []).filter(function (q) { return q.tag === it.quizTag; });
          var aMap = state.quizAnswers[course.id] || {};
          return tQs.length > 0 && tQs.every(function (q) { return aMap[q.id] && aMap[q.id].correct; });
        }
        return !!(it.essayId && state.masteredEssays[course.id][it.essayId]);
      }

      var smTotal = 0, smDone = 0;
      if (ef.syllabusMatrix) {
        ef.syllabusMatrix.forEach(function (grp) {
          (grp.items || []).forEach(function (it) {
            smTotal += 1;
            if (isSyllabusItemDone(it)) smDone += 1;
          });
        });
      }

      var focusActionsHtml = '';
      if (Array.isArray(ef.actions) && ef.actions.length) {
        focusActionsHtml = ef.actions.map(function (act) {
          var attrs = '';
          if (act.tab) attrs += ' data-jump-tab="' + esc(act.tab) + '"';
          if (act.target) attrs += ' data-jump-target="' + esc(act.target) + '"';
          if (act.reciteMode) attrs += ' data-recite-go-mode="' + esc(act.reciteMode) + '"';
          if (act.reciteFilter) attrs += ' data-recite-filter="' + esc(act.reciteFilter) + '"';
          if (act.quizFilter) attrs += ' data-quiz-go-filter="' + esc(act.quizFilter) + '"';
          return '<button type="button" class="btn ' + esc(act.cls || 'btn-soft') + ' btn-sm"' + attrs + '>' + esc(act.label) + '</button>';
        }).join('');
      } else {
        focusActionsHtml =
          (course.sprintDeck && course.sprintDeck.items && course.sprintDeck.items.length
            ? '<button type="button" class="btn btn-primary btn-sm" data-jump-tab="recite" data-recite-go-mode="cloze" data-recite-filter="sprint">⚡ 2小时极简冲刺（只背 ' + course.sprintDeck.items.length + ' 张短卡）</button>'
            : '') +
          '<button type="button" class="btn ' + (course.sprintDeck ? 'btn-soft' : 'btn-primary') + ' btn-sm" data-jump-tab="recite" data-recite-go-mode="dictate" data-recite-filter="contradiction">✍️ 白纸全默写「矛盾」4 母题</button>' +
          '<button type="button" class="btn btn-soft btn-sm" data-jump-tab="recite" data-recite-go-mode="cloze" data-recite-filter="ch12">🧩 交互挖空刷一二章 14 题</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-jump-tab="practice" data-jump-target="quiz" data-quiz-go-filter="focus_ch12">⚡ 刷一二章 40 分单选</button>';
      }
      var smTitle = ef.syllabusTitle || ('官方考纲 ' + smTotal + ' 考点 1:1 核对表');

      var smDoneWord = (ef.syllabusMatrix || []).some(function (g) {
        return (g.items || []).some(function (it) { return it.sqlId || it.lessonId || it.labId || it.quizTag; });
      }) ? '已过' : '已背';

      html += '</div>' +
        '<div class="btn-row" style="margin-top:12px;">' +
          focusActionsHtml +
          (ef.syllabusMatrix ? '<button type="button" class="btn btn-outline btn-sm" id="btn-toggle-syllabus-matrix">' + (showSyllabusMatrix ? '🙈 收起' + esc(smTitle) + '（' + smDoneWord + ' ' + smDone + '/' + smTotal + '）' : '📋 展开' + esc(smTitle) + '（' + smDoneWord + ' ' + smDone + '/' + smTotal + '）') + '</button>' : '') +
        '</div>';

      if (ef.syllabusMatrix && showSyllabusMatrix) {
        html += '<div class="syllabus-matrix-box">';
        ef.syllabusMatrix.forEach(function (grp) {
          html += '<div class="sm-group">' +
            '<div class="sm-group-title">' + esc(grp.chapter) + '</div>' +
            '<div class="sm-items">';
          (grp.items || []).forEach(function (it) {
            var isDone = isSyllabusItemDone(it);
            var tagCls = it.contra ? 'is-contra' : (it.hot ? 'is-hot' : '');
            var navAttrs = '';
            var goLabel = isDone ? '已掌握' : '去背 →';
            if (it.sqlId) {
              navAttrs = 'data-jump-tab="labs" data-jump-target="sql30" data-pg-sql-id="' + esc(it.sqlId) + '"';
              goLabel = isDone ? '已通关' : '练 SQL →';
            } else if (it.lessonId) {
              navAttrs = 'data-jump-tab="lessons" data-jump-target="' + esc(it.lessonId) + '"';
              goLabel = isDone ? '已学完' : '看精讲 →';
            } else if (it.labId) {
              navAttrs = 'data-jump-tab="labs" data-jump-target="' + esc(it.labId) + '"';
              goLabel = isDone ? '已通关' : '去实训 →';
            } else if (it.quizTag) {
              navAttrs = 'data-jump-tab="practice" data-jump-target="quiz" data-quiz-go-filter="' + esc(it.quizTag) + '"';
              goLabel = isDone ? '已全对' : '刷选择 →';
            } else {
              navAttrs = 'data-jump-tab="recite" data-recite-go-mode="cloze" data-recite-filter="all" data-recite-essay="' + esc(it.essayId || '') + '"';
              goLabel = isDone ? '已背熟' : '去背 →';
            }
            html += '<button type="button" class="sm-item ' + tagCls + (isDone ? ' done' : '') + '" ' + navAttrs + '>' +
              '<span class="sm-check">' + (isDone ? '✓' : esc(it.code)) + '</span>' +
              '<span class="sm-name">' + esc(it.name) + '</span>' +
              '<span class="sm-go">' + goLabel + '</span>' +
            '</button>';
          });
          html += '</div></div>';
        });
        html += '</div>';
      }

      html += '</div>';
    }

    // 分值结构速览
    if (course.scoreBreakdown && course.scoreBreakdown.length) {
      html += '<div class="card">' +
        '<div class="section-title"><span>考试分值结构（先拿大头）</span><span class="badge">满分 100 分</span></div>' +
        '<div class="grid-2">';
      course.scoreBreakdown.forEach(function (sb) {
        html += '<div class="score-tile stagger-item" data-jump-tab="' + esc(sb.tab) + '"' + (sb.target ? ' data-jump-target="' + esc(sb.target) + '"' : '') + ' role="button" tabindex="0">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;"><strong>' + esc(sb.title) + '</strong><span class="badge ' + esc(sb.badgeClass || '') + '">' + esc(sb.score) + '</span></div>' +
          '<div class="muted" style="margin-top:6px;font-size:12.8px;line-height:1.5;">' + esc(sb.desc) + '</div>' +
        '</div>';
      });
      html += '</div></div>';
    }

    // 零基础使用秘籍
    if (course.tips && course.tips.length) {
      html += '<div class="card"><div class="section-title"><span>👩‍🏫 老师给零基础的冲刺叮嘱</span></div>';
      course.tips.forEach(function (tp, idx) {
        html += '<div class="callout ' + esc(tp.style || 'analogy') + '" style="margin:' + (idx === 0 ? '6px 0;' : '8px 0 0;') + '"><div class="callout-title">' + esc(tp.title) + '</div><div>' + renderRichText(tp.text) + '</div></div>';
      });
      html += '</div>';
    }

    // 4天速通路线图
    if (course.sprintPlan && course.sprintPlan.length) {
      html += '<div class="card"><div class="section-title"><span>4 天速通路线图</span></div>';
      course.sprintPlan.forEach(function (d, sIdx) {
        var st = getSprintStatus(course, d);
        html += '<div class="day-card stagger-item' + (st.isDone ? ' done' : '') + '" data-sprint-idx="' + sIdx + '" data-jump-tab="' + esc(d.tab) + '" data-jump-target="' + esc(d.target || '') + '" role="button" tabindex="0">' +
          '<div class="day-badge"><span>' + (st.isDone ? '✓ ' : '') + esc(d.day) + '</span><span style="font-size:11px;font-weight:500;">' + esc(d.tag) + '</span></div>' +
          '<div class="day-body">' +
            '<div class="day-head-row"><h4>' + esc(d.title) + '</h4>' + (st.badge ? '<span class="badge ' + (st.isDone ? 'badge-ok' : '') + '">' + esc(st.badge) + '</span>' : '') + '</div>' +
            '<p>' + esc(d.desc) + '</p>' +
          '</div>' +
        '</div>';
      });
      html += '</div>';
    }

    html += '</div>';

    return html;
  }

  // ================= 视图渲染：2. 保姆级精讲 =================
  function renderLessons(course) {
    ensureCourseBuckets(course.id);
    if (activeLessonId) {
      var lesson = course.lessons.find(function (l) { return l.id === activeLessonId; });
      if (lesson) return renderLessonDetail(course, lesson);
    }

    var html = '<div class="card"><div class="section-title"><span>📖 章节精讲</span><span class="badge">' + course.lessons.length + ' 讲</span></div>';

    course.lessons.forEach(function (l, idx) {
      var isDone = !!state.doneLessons[course.id][l.id];
      var drills = getLessonDrills(course.id, l.id);
      var drillOk = drills.filter(function (d) { return !!state.drillDone[course.id][d.id]; }).length;
      var drillBadge = drills.length
        ? '<span class="badge ' + (drillOk === drills.length ? 'badge-ok' : '') + '">巩固 ' + drillOk + '/' + drills.length + '</span>'
        : '';
      html += '<div class="lesson-item stagger-item ' + (isDone ? 'done' : '') + '" data-open-lesson="' + esc(l.id) + '" role="button" tabindex="0">' +
        '<div class="lesson-num">' + (isDone ? '✓' : (idx + 1)) + '</div>' +
        '<div class="lesson-meta">' +
          '<h4>' + esc(l.title) + '</h4>' +
          '<p>' + esc(l.summary) + '</p>' +
          '<div class="lesson-tags"><span class="badge ' + (isDone ? 'badge-ok' : 'badge-warn') + '">' + esc(l.scoreHint || '重点') + '</span>' + drillBadge + (isDone ? '<span class="badge badge-ok">已学完</span>' : '') + '</div>' +
        '</div>' +
        '<span class="lesson-arrow" aria-hidden="true">›</span>' +
      '</div>';
    });

    html += '</div>';
    return html;
  }

  function renderLessonDetail(course, lesson) {
    var idx = course.lessons.findIndex(function (l) { return l.id === lesson.id; });
    var isDone = !!state.doneLessons[course.id][lesson.id];
    var prevLesson = idx > 0 ? course.lessons[idx - 1] : null;
    var nextLesson = idx < course.lessons.length - 1 ? course.lessons[idx + 1] : null;

    var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
      '<button type="button" class="btn btn-outline btn-sm" id="btn-back-lessons">← 全部章节</button>' +
      '<span class="badge ' + (isDone ? 'badge-ok' : '') + '">' + (isDone ? '✅ 本讲已学完' : '第 ' + (idx + 1) + ' / ' + course.lessons.length + ' 讲') + '</span>' +
    '</div>';

    html += '<article class="card lesson-article">' +
      '<span class="badge badge-warn">' + esc(lesson.scoreHint || '期末高频') + '</span>' +
      '<h2>' + esc(lesson.title) + '</h2>' +
      '<p class="muted">' + esc(lesson.summary) + '</p>';

    // 解析小节标题的「｜🔥/👀/⏭️」分级徽章
    function parseHeadingTier(raw) {
      var str = String(raw || '');
      var parts = str.split('｜');
      var main = parts[0].trim();
      var tag = parts.length > 1 ? parts.slice(1).join('｜').trim() : '';
      var tier = '';
      if (tag.indexOf('🔥') >= 0) tier = 'must';
      else if (tag.indexOf('👀') >= 0) tier = 'skim';
      else if (tag.indexOf('⏭️') >= 0) tier = 'opt';
      return { main: main, tag: tag, tier: tier };
    }

    // 提取本讲小节标题生成顶部极速锚点导航条（长文阅读秒跳重点）
    var headings = [];
    lesson.blocks.forEach(function (b, bIdx) {
      if (b.type === 'heading') {
        var parsed = parseHeadingTier(b.text);
        headings.push({ id: 'lsec-' + bIdx, text: parsed.main, tier: parsed.tier });
      }
    });
    var lessonEssays = (course.essays || []).filter(function (es) { return es.lessonId === lesson.id; });
    var lessonDrills = getLessonDrills(course.id, lesson.id);

    if (headings.length >= 2) {
      html += '<nav class="lesson-sec-nav" aria-label="本讲小节速跳">';
      headings.forEach(function (h) {
        var shortH = String(h.text).replace(/（[^）]*）|\([^)]*\)/g, '').trim();
        if (shortH.length > 15) shortH = shortH.slice(0, 15) + '…';
        var dot = h.tier === 'must' ? '🔥 ' : (h.tier === 'skim' ? '👀 ' : (h.tier === 'opt' ? '⏭️ ' : ''));
        var tCls = h.tier ? (' sec-chip-' + h.tier) : '';
        html += '<button type="button" class="lesson-sec-chip' + tCls + '" data-scroll-sec="' + h.id + '">' + dot + esc(shortH) + '</button>';
      });
      if (lessonDrills.length) {
        html += '<button type="button" class="lesson-sec-chip accent" data-scroll-sec="lesson-drill-box">⚡ 随堂巩固</button>';
      }
      if (lessonEssays.length) {
        html += '<button type="button" class="lesson-sec-chip accent" data-scroll-sec="lesson-recite-bridge">🎙️ 本讲必背 (' + lessonEssays.length + ')</button>';
      }
      html += '</nav>';
    }

    // 渲染各个内容区块（带分层颜色标识，避免长文阅读像“天书”）
    var curTier = '';
    lesson.blocks.forEach(function (b, bIdx) {
      if (b.type === 'heading') {
        var ph = parseHeadingTier(b.text);
        curTier = ph.tier;
        var hCls = ph.tier ? (' class="sec-heading tier-' + ph.tier + '"') : '';
        var pill = ph.tag ? (' <span class="tier-pill tier-' + (ph.tier || 'skim') + '">' + esc(ph.tag) + '</span>') : '';
        html += '<h3 id="lsec-' + bIdx + '"' + hCls + '><span class="sec-heading-text">' + esc(ph.main) + '</span>' + pill + '</h3>';
      } else if (b.type === 'text') {
        html += '<p>' + renderRichText(b.text) + '</p>';
      } else if (b.type === 'list') {
        var ulCls = 'lesson-rich-list' + (curTier ? (' tier-' + curTier) : '');
        html += '<ul class="' + ulCls + '">';
        b.items.forEach(function (it) {
          html += '<li>' + renderRichText(it) + '</li>';
        });
        html += '</ul>';
      } else if (b.type === 'callout') {
        var calloutTitle = state.courseId === 'math-2026' ? formatMathExpression(esc(b.title)) : esc(b.title);
        html += '<div class="callout ' + esc(b.style || '') + '"><div class="callout-title">' + calloutTitle + '</div><div>' + renderRichText(b.text) + '</div></div>';
      } else if (b.type === 'svg') {
        html += '<div class="diagram-box" data-zoomable-svg="1" data-svg-title="' + esc(b.title) + '"><div class="diagram-title"><span>' + esc(b.title) + '</span></div><div class="diagram-svg-wrap">' + b.svg + '</div>' + (b.caption ? '<div class="muted" style="margin-top:8px;font-size:12.5px;">' + renderRichText(b.caption) + '</div>' : '') + '</div>';
      } else if (b.type === 'table') {
        html += '<div class="table-wrap"><table><thead><tr>';
        b.headers.forEach(function (h) { html += '<th>' + esc(h) + '</th>'; });
        html += '</tr></thead><tbody>';
        b.rows.forEach(function (r) {
          html += '<tr>';
          r.forEach(function (cell) { html += '<td>' + renderRichText(cell) + '</td>'; });
          html += '</tr>';
        });
        html += '</tbody></table></div>';
      } else if (b.type === 'interactive') {
        html += '<div class="diagram-box" data-widget="' + esc(b.widgetId) + '" id="widget-' + esc(b.widgetId) + '-' + bIdx + '"></div>';
      } else if (b.type === 'cli') {
        html += '<div class="cli-card">' + b.html + '</div>';
      } else if (b.type === 'code') {
        html += '<div class="code-block">' + esc(b.code) + '</div>';
        if (b.runnable) {
          html += '<div style="margin:-4px 0 12px;"><button type="button" class="btn btn-soft btn-sm" data-run-snippet="' + esc(b.code) + '">▶️ 送进运行室亲自跑一遍</button></div>';
        }
      }
    });

    // 本讲随堂巩固（卡片填词 + 是非判断 + 速测单选）
    if (lessonDrills.length) {
      html += '<section class="drill-card" id="lesson-drill-box" data-drill-lesson="' + esc(lesson.id) + '">' +
        renderLessonDrillInner(course, lesson) +
      '</section>';
    }

    // 学背无缝闭环：直接把本讲关联的必考简答/母题送进「背题舱」挖空或白纸默写
    if (lessonEssays.length) {
      var mastL = state.masteredEssays[course.id] || {};
      var doneLE = lessonEssays.filter(function (e) { return !!mastL[e.id]; }).length;
      html += '<section class="lesson-recite-bridge" id="lesson-recite-bridge">' +
        '<div class="lrb-head">' +
          '<div>' +
            '<strong>🎙️ 本讲配套必背简答 / 大题母题</strong>' +
            '<span class="muted" style="font-size:12.5px;margin-left:8px;">趁热打铁背掉，考场提笔就有！（已背熟 ' + doneLE + '/' + lessonEssays.length + '）</span>' +
          '</div>' +
          '<div class="btn-row" style="margin:0;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-jump-tab="recite" data-recite-go-mode="cloze" data-recite-filter="lesson:' + esc(lesson.id) + '">🧩 交互挖空背本讲</button>' +
            '<button type="button" class="btn btn-soft btn-sm" data-jump-tab="recite" data-recite-go-mode="dictate" data-recite-filter="lesson:' + esc(lesson.id) + '">✍️ 白纸默写本讲</button>' +
          '</div>' +
        '</div>' +
        '<div class="lrb-list">' +
          lessonEssays.map(function (es) {
            var ok = !!mastL[es.id];
            return '<button type="button" class="lrb-item' + (ok ? ' done' : '') + '" data-jump-tab="recite" data-recite-go-mode="cloze" data-recite-essay="' + esc(es.id) + '">' +
              '<span class="lrb-status">' + (ok ? '✓' : '▸') + '</span>' +
              '<span class="lrb-title">' + esc(es.title) + '</span>' +
              '<span class="lrb-go">去背 →</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</section>';
    }

    html += '<div class="btn-row" style="margin-top:20px;padding-top:14px;border-top:1px solid var(--border);">' +
      '<button type="button" class="btn ' + (isDone ? 'btn-outline' : 'btn-success') + ' btn-block" id="btn-toggle-lesson-done" data-lesson-id="' + esc(lesson.id) + '">' +
        (isDone ? '✅ 已标记学完（点击取消）' : '🎉 我看懂了！标记本讲已学完') +
      '</button>' +
    '</div>';

    html += '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;">' +
      (prevLesson ? '<button type="button" class="btn btn-soft btn-sm" data-open-lesson="' + esc(prevLesson.id) + '">← 上一讲</button>' : '<span></span>') +
      (nextLesson ? '<button type="button" class="btn btn-primary btn-sm" data-open-lesson="' + esc(nextLesson.id) + '">下一讲 →</button>' : '<button type="button" class="btn btn-primary btn-sm" data-jump-tab="labs">' + esc((course.uiLabels && course.uiLabels.nextToLabsBtn) || '去练 42 分计算题 →') + '</button>') +
    '</div>';

    html += '</article>';
    return html;
  }

  // ================= 视图渲染：3. 42分计算题训练营 =================
  function renderLabs(course) {
    var labSpecs = course.labs || [];
    if (!labSpecs.length) {
      return '<div class="card"><p class="muted">本科目暂无互动计算实验室。</p></div>';
    }
    if (!activeLabId || !labSpecs.some(function (l) { return l.id === activeLabId; })) {
      activeLabId = labSpecs[0].id;
    }

    var html = '<div class="pill-tabs">';
    labSpecs.forEach(function (l) {
      var prog = getLabProgress(course.id, l.id);
      var label = prog.allDone
        ? ('✓ ' + l.shortTitle)
        : (prog.total > 0 && prog.count > 0 ? (l.shortTitle + ' (' + prog.count + '/' + prog.total + ')') : l.shortTitle);
      html += '<button type="button" class="pill-tab' + (l.id === activeLabId ? ' active' : '') + (prog.allDone ? ' done' : '') + '" data-select-lab="' + esc(l.id) + '">' + esc(label) + '</button>';
    });
    html += '</div>';

    html += '<div id="lab-stage"></div>';
    return html;
  }

  function mountActiveLab(course) {
    var stage = document.getElementById('lab-stage');
    if (!stage) return;
    var courseLabs = window.ExamSprint.labs[course.id];
    if (courseLabs && typeof courseLabs[activeLabId] === 'function') {
      courseLabs[activeLabId](stage, {
        renderRichText: renderRichText,
        showToast: showToast,
        recordResult: function (labId, ok) {
          ensureCourseBuckets(course.id);
          var s = state.labStats[course.id][labId] || { correct: 0, total: 0 };
          s.total += 1;
          if (ok) s.correct += 1;
          state.labStats[course.id][labId] = s;
          logActivity(1);
        },
        markSolved: function (labId, itemKey, totalCount) {
          ensureCourseBuckets(course.id);
          var rec = state.labSolved[course.id][labId] || { keys: {}, total: totalCount || 0 };
          if (!rec.keys) rec.keys = {};
          if (itemKey != null) rec.keys[String(itemKey)] = true;
          if (totalCount) rec.total = totalCount;
          state.labSolved[course.id][labId] = rec;
          logActivity(2);
          syncLabTabPills(course);
        },
        isSolved: function (labId, itemKey) {
          ensureCourseBuckets(course.id);
          var rec = state.labSolved[course.id][labId];
          return !!(rec && rec.keys && rec.keys[String(itemKey)]);
        },
        getLabProgress: function (labId) {
          return getLabProgress(course.id, labId);
        }
      });
    } else {
      stage.innerHTML = '<div class="card">模块加载中…</div>';
    }
  }

  // ================= 视图渲染：4. 刷题 & 模拟考 =================
  function renderPractice(course) {
    ensureCourseBuckets(course.id);
    if (activePracticeSub !== 'quiz' && activePracticeSub !== 'mock') {
      activePracticeSub = 'quiz';
    }
    var ui = course.uiLabels || {};
    var html = '<div class="pill-tabs">' +
      '<button type="button" class="pill-tab ' + (activePracticeSub === 'quiz' ? 'active' : '') + '" data-practice-sub="quiz">' + esc(ui.quizSub || '📝 单选精练') + '</button>' +
      '<button type="button" class="pill-tab ' + (activePracticeSub === 'mock' ? 'active' : '') + '" data-practice-sub="mock">🎯 模拟考</button>' +
    '</div>';

    if (activePracticeSub === 'mock') {
      html += (window.ExamSprint.power && window.ExamSprint.power.renderMockExam)
        ? window.ExamSprint.power.renderMockExam(course)
        : '<div class="card">模拟考加载中…</div>';
    } else {
      html += renderQuizView(course, false);
    }
    return html;
  }

  function getQuizModuleTags(course) {
    var tags = [];
    (course.quizzes || []).forEach(function (q) {
      if (q.tag && tags.indexOf(q.tag) < 0) tags.push(q.tag);
    });
    return tags;
  }

  function matchesQuizPriority(pg, q) {
    if (!pg || !q) return false;
    if (Array.isArray(pg.ids) && pg.ids.length) return pg.ids.indexOf(q.id) >= 0;
    return Array.isArray(pg.tags) && pg.tags.indexOf(q.tag) >= 0;
  }

  function getQuizList(course, onlyWrong) {
    var all = course.quizzes || [];
    if (onlyWrong) {
      return all.filter(function (q) { return state.wrongIds[course.id].indexOf(q.id) >= 0; });
    }
    var pg = course.quizPriorityGroup;
    if (pg && quizFilter === pg.id) {
      return all.filter(function (q) { return matchesQuizPriority(pg, q); });
    }
    var moduleTags = getQuizModuleTags(course);
    if (quizFilter !== 'all' && moduleTags.indexOf(quizFilter) < 0) {
      quizFilter = 'all';
    }
    return quizFilter === 'all' ? all : all.filter(function (q) { return q.tag === quizFilter; });
  }

  function jumpToFirstUnansweredQuiz(course) {
    if (!course) { quizCursor = 0; return; }
    ensureCourseBuckets(course.id);
    var list = getQuizList(course, false);
    var ansMap = state.quizAnswers[course.id] || {};
    var firstTodo = -1;
    for (var i = 0; i < list.length; i++) {
      if (!ansMap[list[i].id]) { firstTodo = i; break; }
    }
    quizCursor = firstTodo >= 0 ? firstTodo : 0;
  }

  function stepQuiz(course, delta) {
    if (!course) return;
    ensureCourseBuckets(course.id);
    var onlyWrong = (activeTab === 'me' && activeMeSub === 'wrong');
    var list = getQuizList(course, onlyWrong);
    if (!list.length) return;

    if (onlyWrong || quizFilter === 'all') {
      quizCursor = (quizCursor + delta + list.length) % list.length;
      render();
      return;
    }

    var moduleTags = getQuizModuleTags(course);
    var curTagIdx = moduleTags.indexOf(quizFilter);

    if (delta > 0) {
      if (quizCursor < list.length - 1) {
        quizCursor += 1;
      } else if (moduleTags.length > 1 && curTagIdx >= 0) {
        var nextTagIdx = (curTagIdx + 1) % moduleTags.length;
        quizFilter = moduleTags[nextTagIdx];
        jumpToFirstUnansweredQuiz(course);
        showToast(nextTagIdx === 0
          ? '全部模块已刷完一轮，回到：' + quizFilter
          : '已进入下一模块：' + quizFilter);
      } else {
        quizCursor = 0;
      }
    } else if (delta < 0) {
      if (quizCursor > 0) {
        quizCursor -= 1;
      } else if (moduleTags.length > 1 && curTagIdx > 0) {
        quizFilter = moduleTags[curTagIdx - 1];
        var prevList = getQuizList(course, false);
        quizCursor = Math.max(0, prevList.length - 1);
        showToast('已返回上一模块：' + quizFilter);
      } else {
        quizCursor = list.length - 1;
      }
    }

    render();
    var actFilter = document.querySelector('#main-content [data-quiz-filter].active');
    if (actFilter && actFilter.parentElement) {
      var pBar = actFilter.parentElement;
      pBar.scrollLeft = Math.max(0, actFilter.offsetLeft - (pBar.clientWidth - actFilter.clientWidth) / 2);
    }
  }

  function renderQuizView(course, onlyWrong) {
    var all = course.quizzes || [];
    var moduleTags = getQuizModuleTags(course);
    var pg = course.quizPriorityGroup;
    var list = getQuizList(course, onlyWrong);
    var ansMap = state.quizAnswers[course.id] || {};

    var html = '';
    if (!onlyWrong) {
      var tags = ['all'];
      if (pg && pg.id) tags.push(pg.id);
      tags = tags.concat(moduleTags);
      html += '<div class="pill-tabs" style="margin-top:-4px;">';
      tags.forEach(function (t) {
        var tList = t === 'all'
          ? all
          : (pg && t === pg.id
            ? all.filter(function (q) { return matchesQuizPriority(pg, q); })
            : all.filter(function (q) { return q.tag === t; }));
        var tDone = tList.length > 0 && tList.every(function (q) { return ansMap[q.id] && ansMap[q.id].correct; });
        var label = t === 'all'
          ? '全部 (' + all.length + ')'
          : (pg && t === pg.id ? pg.label + ' (' + tList.length + ')' : t);
        html += '<button type="button" class="pill-tab ' + (quizFilter === t ? 'active' : '') + (tDone ? ' done' : '') + '" data-quiz-filter="' + esc(t) + '">' + (tDone ? '✓ ' : '') + esc(label) + '</button>';
      });
      html += '</div>';
    }

    if (!list.length) {
      return html + '<div class="card" style="text-align:center;padding:28px 16px;">' +
        '<div style="font-size:36px;">🎉</div>' +
        '<h3>' + (onlyWrong ? '错题本空空如也！' : '当前分类暂无题目') + '</h3>' +
        '<p class="muted" style="margin:0 0 12px;">' + (onlyWrong ? '做错的选择题会自动收录到这里，方便考前精准扫盲。' : '') + '</p>' +
        (onlyWrong ? '<button type="button" class="btn btn-primary btn-sm" data-me-go-quiz="1">📝 去刷选择题 →</button>' : '') +
      '</div>';
    }

    if (quizCursor >= list.length) quizCursor = 0;
    if (quizCursor < 0) quizCursor = list.length - 1;
    var q = list[quizCursor];
    var saved = ansMap[q.id];
    var letters = ['A', 'B', 'C', 'D'];
    var curTagIdx = moduleTags.indexOf(quizFilter);
    var nextLabel = '下一题 →';
    if (!onlyWrong && quizFilter !== 'all' && !(pg && quizFilter === pg.id) && quizCursor === list.length - 1 && moduleTags.length > 1) {
      nextLabel = (curTagIdx >= 0 && curTagIdx < moduleTags.length - 1) ? '下一模块 →' : '回首模块 →';
    }
    var answeredInList = list.filter(function (item) { return !!ansMap[item.id]; }).length;

    html += '<div class="card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<span class="badge">' + esc(q.tag || '高频考点') + '</span>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="mini-btn' + (quizAutoNext ? ' is-done' : '') + '" id="btn-quiz-autonext" title="开启后答对自动滑向下一题，答错停下看解析">' + (quizAutoNext ? '⚡ 连刷已开' : '⚡ 答对自动下一题') + '</button>' +
          (!onlyWrong && answeredInList > 0 ? '<button type="button" class="mini-btn" id="btn-quiz-reset-filter" title="清空当前分类作答记录重刷一遍">↻ 重刷本组</button>' : '') +
          '<span class="muted mono"><strong>' + (quizCursor + 1) + '</strong> / ' + list.length + '</span>' +
        '</div>' +
      '</div>' +
      '<div style="font-size:16px;font-weight:700;margin-bottom:10px;">' + renderRichText(q.question) + '</div>' +
      (q.code ? '<div class="code-block" style="margin-bottom:12px;">' + esc(q.code) + '</div>' : '');

    q.options.forEach(function (opt, idx) {
      var cls = 'quiz-option';
      if (saved) {
        if (idx === q.answer) cls += ' correct';
        else if (idx === saved.selected && idx !== q.answer) cls += ' wrong';
      }
      html += '<button type="button" class="' + cls + '" data-answer-q="' + esc(q.id) + '" data-opt-idx="' + idx + '">' +
        '<span class="opt-letter">' + letters[idx] + '</span>' +
        '<span>' + renderRichText(opt) + '</span>' +
      '</button>';
    });

    if (saved) {
      var isOk = saved.correct;
      html += '<div class="callout ' + (isOk ? 'exam' : 'trap') + '">' +
        '<div class="callout-title">' + (isOk ? '✅ 回答正确！' : '❌ 答错了，正确答案是 ' + letters[q.answer]) + '</div>' +
        '<div>' + renderRichText(q.explain) + '</div>' +
        (q.runCode ? '<div class="mt-8"><button type="button" class="btn btn-soft btn-sm" data-run-snippet="' + esc(q.runCode) + '">▶️ 去 Python 运行室亲自跑这题代码</button></div>' : '') +
      '</div>';
    }

    html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;">' +
      '<button type="button" class="btn btn-outline btn-sm" id="btn-quiz-prev">← 上一题</button>' +
      (onlyWrong ? '<button type="button" class="btn btn-soft btn-sm" data-remove-wrong="' + esc(q.id) + '">✓ 已会，移出错题</button>' : '<button type="button" class="btn btn-outline btn-sm" id="btn-quiz-random">🎲 随机一题</button>') +
      '<button type="button" class="btn btn-primary btn-sm" id="btn-quiz-next">' + nextLabel + '</button>' +
    '</div></div>';

    return html;
  }

  function renderCheatsheetView(course) {
    var html = '';
    (course.cheatsheet || []).forEach(function (sec) {
      html += '<div class="card"><div class="section-title"><span>' + esc(sec.title) + '</span></div>' + renderRichText(sec.html) + '</div>';
    });
    return html;
  }

  // ================= 视图渲染：5. 全局专业名词词典 =================
  var glossaryQuery = '';
  var glossaryCat = '全部';

  function renderGlossary(course) {
    var items = course.glossary || [];
    var cats = ['全部'];
    items.forEach(function (g) {
      if (g.category && cats.indexOf(g.category) < 0) cats.push(g.category);
    });

    var q = glossaryQuery.trim().toLowerCase();
    var filtered = items.filter(function (g) {
      var catOk = glossaryCat === '全部' || g.category === glossaryCat;
      if (!catOk) return false;
      if (!q) return true;
      return (g.term + ' ' + (g.en || '') + ' ' + (g.plain || '') + ' ' + (g.aliases || []).join(' ')).toLowerCase().indexOf(q) >= 0;
    });

    var html = '<div class="card">' +
      '<div class="section-title"><span>💡 零基础大白话词典</span><span class="badge">' + items.length + ' 词</span></div>' +
      '<input type="search" id="glossary-search" class="search-bar" aria-label="搜索专业名词" autocomplete="off" placeholder="搜索任何看不懂的专业名词或公式概念…" value="' + esc(glossaryQuery) + '" />' +
      '<div class="pill-tabs" style="padding-bottom:2px;margin-bottom:0;">';
    cats.forEach(function (c) {
      html += '<button type="button" class="pill-tab ' + (glossaryCat === c ? 'active' : '') + '" data-glossary-cat="' + esc(c) + '">' + esc(c) + '</button>';
    });
    html += '</div></div>';

    if (!filtered.length) {
      html += '<div class="card" style="text-align:center;"><p class="muted">没有找到匹配的词条，试试换个关键词。</p></div>';
    } else {
      filtered.forEach(function (g) {
        html += '<div class="card" style="padding:13px 15px;margin-bottom:10px;cursor:pointer;" data-term="' + esc(g.term) + '" role="button" tabindex="0">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<strong style="font-size:15.5px;color:var(--primary);">' + esc(g.term) + '</strong>' +
            '<span class="badge">' + esc(g.category || '术语') + '</span>' +
          '</div>' +
          (g.en ? '<div class="term-en" style="margin:2px 0 5px;">' + esc(g.en) + '</div>' : '') +
          '<div style="font-size:14px;">' + (function () {
            var plainEsc = esc(g.plain.replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, function (_, a, b) { return b || a; }));
            if (course.id === 'math-2026') return formatMathExpression(plainEsc);
            if (course.id === 'net-2026') return formatNetPowers(plainEsc);
            return plainEsc;
          })() + '</div>' +
        '</div>';
      });
    }
    return html;
  }

  // ================= 视图渲染：5. 我的（个人档案与复盘中心） =================
  function renderMeOverview(course) {
    var courses = window.ExamSprint.courses || [];
    var totalExamDone = 0;
    var cardsHtml = courses.map(function (c) {
      var p = calcCourseProgress(c);
      var st = getCourseStatus(c);
      if (st.examDone) totalExamDone += 1;
      var isCur = c.id === course.id;
      var wrongCnt = (state.wrongIds[c.id] || []).length;
      var examCnt = (window.ExamSprint.power && window.ExamSprint.power.getCourseExamCount)
        ? window.ExamSprint.power.getCourseExamCount(c.id)
        : ((state.mockHistory && state.mockHistory[c.id]) ? state.mockHistory[c.id].length : 0);
      var statusBadge = st.examDone
        ? '<span class="badge badge-ok">🎓 已考完</span>'
        : (st.reviewDone ? '<span class="badge badge-accent">✓ 已复习完</span>' : '<span class="badge">备考中 ' + p.pct + '%</span>');
      return '<div class="me-course-card' + (isCur ? ' is-current' : '') + (st.examDone ? ' is-exam-done' : '') + '" data-me-switch-course="' + esc(c.id) + '" role="button" tabindex="0">' +
        '<div class="me-course-top">' +
          '<div class="me-course-title">' + esc(c.shortName || c.name) + (isCur ? ' <span class="badge badge-accent">当前</span>' : '') + '</div>' +
          statusBadge +
        '</div>' +
        '<div class="me-course-meta muted mono">进度 ' + p.pct + '% · 精讲 ' + p.doneLessons + '/' + p.totalLessons + ' · 错题 ' + wrongCnt + ' · 考试 ' + examCnt + ' 场</div>' +
        '<div class="progress-track" style="margin:8px 0 10px;"><div class="progress-fill" style="width:' + p.pct + '%;"></div></div>' +
        '<div class="me-course-actions">' +
          '<button type="button" class="mini-btn' + (st.reviewDone ? ' is-done' : '') + '" data-course-status-id="' + esc(c.id) + '" data-course-status-field="reviewDone">' + (st.reviewDone ? '✓ 已复习完' : '☐ 标记复习完') + '</button>' +
          '<button type="button" class="mini-btn' + (st.examDone ? ' is-done' : '') + '" data-course-status-id="' + esc(c.id) + '" data-course-status-field="examDone">' + (st.examDone ? '🎓 已考完' : '☐ 标记已考完') + '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="card">' +
      '<div class="section-title"><span>📚 全科复习与考试总览</span><span class="badge badge-ok">已考 ' + totalExamDone + ' / ' + courses.length + ' 科</span></div>' +
      '<div class="me-course-grid">' + cardsHtml + '</div>' +
    '</div>' +
    '<div id="me-power-dashboard"></div>' +
    '<div class="card">' +
      '<div class="section-title"><span>💾 本地数据备份与管理</span><span class="badge">离线本地存储</span></div>' +
      '<p class="muted" style="margin:0 0 12px;font-size:13px;">所有刷题进度、错题本、AI 批改档案与收藏均保存在本机浏览器。建议考前导出一份 JSON 备份，换设备也能一键恢复。</p>' +
      '<div class="me-backup-row">' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-export-backup">⬇️ 导出全部进度 (JSON)</button>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-import-backup">⬆️ 导入恢复备份</button>' +
        '<input type="file" id="input-import-backup" accept="application/json,.json" style="display:none;" />' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-reset-progress">🗑️ 清空本科目进度与错题</button>' +
      '</div>' +
    '</div>';
  }

  function renderMeSaved(course) {
    ensureCourseBuckets(course.id);
    var starMap = (state.starredEssays && state.starredEssays[course.id]) || {};
    var rStats = (state.reciteStats && state.reciteStats[course.id]) || {};
    var mastMap = state.masteredEssays[course.id] || {};
    var essays = (course.essays || []).concat((course.sprintDeck && course.sprintDeck.items) || []);
    var savedEssays = essays.filter(function (es) {
      return !!(starMap[es.id] || (rStats[es.id] && rStats[es.id].weak));
    });

    var savedHtml = '<div class="card">' +
      '<div class="section-title"><span>⭐ 收藏与薄弱必背题（' + esc(course.shortName || course.name) + '）</span><span class="badge">' + savedEssays.length + ' 题</span></div>';
    if (!savedEssays.length) {
      savedHtml += '<p class="muted" style="margin:0 0 12px;font-size:13.5px;">暂无收藏或标为薄弱的必背母题。去「背题」舱点击 ☆ 收藏，或白纸默写得分偏低 / 标记需重背的题目会自动汇集到这里重点攻坚。</p>' +
        '<button type="button" class="btn btn-primary btn-sm" data-jump-tab="recite" data-recite-go-mode="cloze">🎙️ 前往简答背题舱 →</button>';
    } else {
      savedHtml += '<div class="me-saved-list">' + savedEssays.map(function (es) {
        var isStar = !!starMap[es.id];
        var rs = rStats[es.id] || {};
        var isWeak = !!rs.weak;
        var isMast = !!mastMap[es.id];
        var displayTitle = es.title || es.question || '必背简答题';
        return '<div class="me-saved-row">' +
          '<div class="me-saved-info">' +
            '<div class="me-saved-title">' + esc(displayTitle) + '</div>' +
            '<div class="me-saved-tags">' +
              (es.chapter ? '<span class="badge">' + esc(es.chapter) + '</span>' : '') +
              (isStar ? '<span class="badge badge-accent">⭐ 已收藏</span>' : '') +
              (isWeak ? '<span class="badge badge-danger">⚠️ 薄弱待背' + (rs.bestScore ? ' · 最高 ' + rs.bestScore + '%' : '') + '</span>' : '') +
              (isMast ? '<span class="badge badge-ok">✓ 已背熟</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="me-saved-btns">' +
            '<button type="button" class="btn btn-primary btn-sm" data-me-jump-recite="' + esc(es.id) + '">🧩 挖空练</button>' +
            '<button type="button" class="btn btn-soft btn-sm" data-me-jump-dictate="' + esc(es.id) + '">✍️ 全默写</button>' +
            (isWeak ? '<button type="button" class="mini-btn" data-me-unweak="' + esc(es.id) + '">✓ 解除薄弱</button>' : '') +
            (isStar ? '<button type="button" class="mini-btn" data-me-unstar="' + esc(es.id) + '">取消收藏</button>' : '') +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    }
    savedHtml += '</div>';
    return savedHtml;
  }

  function renderMeReference(course) {
    var hasCheat = !!(course.cheatsheet && course.cheatsheet.length);
    var hasGloss = !!(course.glossary && course.glossary.length);
    if (!hasCheat) activeRefMode = 'glossary';
    else if (!hasGloss) activeRefMode = 'cheatsheet';

    var switchBar = (hasCheat && hasGloss)
      ? '<div class="me-ref-switch" role="tablist" aria-label="速记小抄与术语词典切换">' +
          '<button type="button" class="me-ref-btn ' + (activeRefMode === 'cheatsheet' ? 'active' : '') + '" data-me-ref-mode="cheatsheet">⚡ 考前速记小抄 (' + course.cheatsheet.length + ' 组)</button>' +
          '<button type="button" class="me-ref-btn ' + (activeRefMode === 'glossary' ? 'active' : '') + '" data-me-ref-mode="glossary">💡 零基础大白话词典 (' + course.glossary.length + ' 词)</button>' +
        '</div>'
      : '';

    var body = activeRefMode === 'cheatsheet' && hasCheat
      ? renderCheatsheetView(course)
      : renderGlossary(course);
    return switchBar + body;
  }

  function renderMe(course) {
    ensureCourseBuckets(course.id);
    if (['overview', 'exams', 'wrong', 'saved', 'reference'].indexOf(activeMeSub) < 0) {
      activeMeSub = 'overview';
    }
    var wrongCount = state.wrongIds[course.id].length;
    var examCnt = (window.ExamSprint.power && window.ExamSprint.power.getCourseExamCount)
      ? window.ExamSprint.power.getCourseExamCount(course.id)
      : ((state.mockHistory && state.mockHistory[course.id]) ? state.mockHistory[course.id].length : 0);
    var starMap = (state.starredEssays && state.starredEssays[course.id]) || {};
    var rStats = (state.reciteStats && state.reciteStats[course.id]) || {};
    var allRecite = (course.essays || []).concat((course.sprintDeck && course.sprintDeck.items) || []);
    var savedCnt = allRecite.filter(function (es) {
      return !!(starMap[es.id] || (rStats[es.id] && rStats[es.id].weak));
    }).length;

    var html = '<div class="pill-tabs">' +
      '<button type="button" class="pill-tab ' + (activeMeSub === 'overview' ? 'active' : '') + '" data-me-sub="overview">📊 总览与进度</button>' +
      '<button type="button" class="pill-tab ' + (activeMeSub === 'exams' ? 'active' : '') + '" data-me-sub="exams">📋 我的考试' + (examCnt > 0 ? ' (' + examCnt + ')' : '') + '</button>' +
      '<button type="button" class="pill-tab ' + (activeMeSub === 'wrong' ? 'active' : '') + '" data-me-sub="wrong">❌ 错题本' + (wrongCount > 0 ? ' (' + wrongCount + ')' : '') + '</button>' +
      '<button type="button" class="pill-tab ' + (activeMeSub === 'saved' ? 'active' : '') + '" data-me-sub="saved">⭐ 收藏与薄弱' + (savedCnt > 0 ? ' (' + savedCnt + ')' : '') + '</button>' +
      '<button type="button" class="pill-tab ' + (activeMeSub === 'reference' ? 'active' : '') + '" data-me-sub="reference">📖 小抄与词典</button>' +
    '</div>';

    if (activeMeSub === 'exams') {
      html += (window.ExamSprint.power && window.ExamSprint.power.renderMyExams)
        ? window.ExamSprint.power.renderMyExams(course)
        : '<div class="card">我的考试加载中…</div>';
    } else if (activeMeSub === 'wrong') {
      html += renderQuizView(course, true);
    } else if (activeMeSub === 'saved') {
      html += renderMeSaved(course);
    } else if (activeMeSub === 'reference') {
      html += renderMeReference(course);
    } else {
      html += renderMeOverview(course);
    }
    return html;
  }

  // ================= 渲染主循环 =================
  function render() {
    var course = getCourse();
    if (!course) {
      document.getElementById('main-content').innerHTML = '<div class="card">未加载到任何课程数据。</div>';
      return;
    }

    var cSt = getCourseStatus(course);
    var topSuffix = cSt.examDone ? ' · 已考完' : (cSt.reviewDone ? ' · 已复习完' : '');
    document.getElementById('topbar-course-name').textContent = (course.shortName || course.name) + topSuffix;
    var dotEl = document.getElementById('topbar-course-dot');
    if (dotEl) dotEl.setAttribute('data-shape', COURSE_SHAPES[course.id] || 'disc');
    var ui = course.uiLabels || {};
    document.querySelectorAll('.nav-item').forEach(function (btn) {
      var tab = btn.getAttribute('data-tab');
      var isAct = tab === activeTab;
      btn.classList.toggle('active', isAct);
      if (isAct) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
      if (tab === 'labs') {
        btn.querySelector('.nav-icon').innerHTML = LAB_SVG_MAP[course.id] || LAB_SVG_MAP['py-2026'];
        btn.querySelector('.nav-label').textContent = ui.labTab || '计算';
      }
    });

    document.body.classList.toggle('is-math-course', course.id === 'math-2026');
    var main = document.getElementById('main-content');
    if (activeTab === 'home') main.innerHTML = renderHome(course);
    else if (activeTab === 'lessons') main.innerHTML = '<div class="view-stage">' + renderLessons(course) + '</div>';
    else if (activeTab === 'labs') main.innerHTML = '<div class="view-stage">' + renderLabs(course) + '</div>';
    else if (activeTab === 'recite') {
      main.innerHTML = '<div class="view-stage">' +
        (window.ExamSprint.recite ? window.ExamSprint.recite.render(course) : '<div class="card">背题舱加载中…</div>') +
      '</div>';
    }
    else if (activeTab === 'practice') main.innerHTML = '<div class="view-stage">' + renderPractice(course) + '</div>';
    else if (activeTab === 'me') main.innerHTML = '<div class="view-stage">' + renderMe(course) + '</div>';

    // 更新顶栏阅读进度条状态
    updateReadingProgressBar();

    // Furrow 首页动效：进度条展开 + 等宽数字平滑计数
    if (activeTab === 'home') {
      var fillEl = main.querySelector('[data-fill-pct]');
      var numEl = main.querySelector('[data-count-pct]');
      var targetPct = fillEl ? parseInt(fillEl.getAttribute('data-fill-pct'), 10) || 0 : 0;
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (fillEl) {
        if (reduceMotion) fillEl.style.width = targetPct + '%';
        else requestAnimationFrame(function () { requestAnimationFrame(function () { fillEl.style.width = targetPct + '%'; }); });
      }
      if (numEl && !reduceMotion && targetPct > 0) {
        var t0 = performance.now();
        var dur = 520;
        (function tick(now) {
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          numEl.textContent = Math.round(eased * targetPct) + '%';
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      }
    }

    // 挂载精讲中的交互小组件
    if (activeTab === 'lessons' && activeLessonId) {
      var widgets = window.ExamSprint.labs[course.id];
      if (widgets) {
        main.querySelectorAll('[data-widget]').forEach(function (el) {
          var wid = el.getAttribute('data-widget');
          if (typeof widgets[wid] === 'function') {
            widgets[wid](el, { renderRichText: renderRichText, showToast: showToast });
          }
        });
      }
    }

    // 挂载计算训练器
    if (activeTab === 'labs') {
      mountActiveLab(course);
    }

    // 挂载沉浸式简答背题舱交互与计时器
    if (activeTab === 'recite' && window.ExamSprint && window.ExamSprint.recite && typeof window.ExamSprint.recite.onAfterRender === 'function') {
      window.ExamSprint.recite.onAfterRender(course);
    } else if (window.ExamSprint && window.ExamSprint.recite && typeof window.ExamSprint.recite.stopTts === 'function') {
      window.ExamSprint.recite.stopTts();
    }

    // 挂载超级工具箱动态模块（首页热力图 / 模拟考 / 记忆闪卡）
    if (window.ExamSprint && window.ExamSprint.power && typeof window.ExamSprint.power.onAfterRender === 'function') {
      window.ExamSprint.power.onAfterRender(course);
    }

    // 同步右侧 AI 助教上下文（科目 / 章节 / 实操）
    if (window.ExamSprint && window.ExamSprint.ai && typeof window.ExamSprint.ai.syncContext === 'function') {
      window.ExamSprint.ai.syncContext();
    }
  }

  function updateReadingProgressBar() {
    var bar = document.getElementById('reading-progress-bar');
    if (!bar) return;
    if (activeTab !== 'lessons' || !activeLessonId) {
      bar.style.transform = 'scaleX(0)';
      bar.style.opacity = '0';
      return;
    }
    var docEl = document.documentElement;
    var scrollTop = window.scrollY || docEl.scrollTop || 0;
    var maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    var ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
    bar.style.opacity = '1';
    bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }

  // ================= 全局事件委托 =================
  function bindEvents() {
    window.addEventListener('scroll', updateReadingProgressBar, { passive: true });
    window.addEventListener('resize', updateReadingProgressBar, { passive: true });

    // 底部导航
    document.querySelector('.bottom-nav').addEventListener('click', function (e) {
      var btn = e.target.closest('.nav-item');
      if (!btn) return;
      var nextTab = btn.getAttribute('data-tab');
      activeTab = nextTab;
      if (activeTab === 'practice' && activePracticeSub === 'quiz') {
        jumpToFirstUnansweredQuiz(getCourse());
      }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 顶部按钮
    document.getElementById('btn-theme-toggle').addEventListener('click', function () {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    document.getElementById('btn-course-switch').addEventListener('click', openCourseModal);
    document.getElementById('btn-course-close').addEventListener('click', function () {
      document.getElementById('course-modal').classList.add('hidden');
    });
    document.getElementById('course-modal').addEventListener('click', function (e) {
      if (e.target.id === 'course-modal') {
        document.getElementById('course-modal').classList.add('hidden');
        return;
      }
      var stBtn = e.target.closest('[data-course-status-id]');
      if (stBtn) {
        e.stopPropagation();
        var scid = stBtn.getAttribute('data-course-status-id');
        var sfield = stBtn.getAttribute('data-course-status-field');
        var nextSt = toggleCourseStatus(scid, sfield);
        renderCourseModalBody();
        render();
        showToast(sfield === 'examDone'
          ? (nextSt.examDone ? '🎓 已标记为「已考完」' : '已恢复为待考状态')
          : (nextSt.reviewDone ? '✓ 已标记为「已复习完」' : '已取消「已复习完」标记'));
        return;
      }
      var sw = e.target.closest('[data-switch-course]');
      if (sw) {
        state.courseId = sw.getAttribute('data-switch-course');
        activeLessonId = null;
        activeLabId = null;
        quizFilter = 'all';
        quizCursor = 0;
        if (activeTab === 'practice' && activePracticeSub === 'quiz') {
          jumpToFirstUnansweredQuiz(getCourse());
        }
        saveState();
        document.getElementById('course-modal').classList.add('hidden');
        render();
        showToast('已切换科目');
      }
    });

    // 术语弹窗关闭与返回
    document.getElementById('btn-term-close').addEventListener('click', closeTermModal);
    document.getElementById('btn-term-back').addEventListener('click', function () {
      if (termHistory.length > 0) {
        var prev = termHistory.pop();
        openTermModal(prev, false);
      }
    });
    document.getElementById('term-modal').addEventListener('click', function (e) {
      if (e.target.id === 'term-modal') {
        closeTermModal();
        return;
      }
      var aiTermBtn = e.target.closest('[data-ai-ask-term]');
      if (aiTermBtn && window.ExamSprint && window.ExamSprint.ai) {
        var tKey = aiTermBtn.getAttribute('data-ai-ask-term');
        var tItem = findTerm(getCourse(), tKey);
        if (tItem) {
          window.ExamSprint.ai.askTerm(tItem, aiTermBtn.getAttribute('data-ai-kind') || 'explain');
        }
        return;
      }
      var termEl = e.target.closest('[data-term]');
      if (termEl) {
        openTermModal(termEl.getAttribute('data-term'), true);
      }
    });

    // SVG 原理图全屏放大查看器
    var svgZoomScale = 1.6;
    function applySvgZoom() {
      var st = document.getElementById('svg-zoom-stage');
      var svgEl = st && st.querySelector('svg');
      if (svgEl) {
        svgEl.style.width = Math.round(svgZoomScale * 100) + '%';
        svgEl.style.maxWidth = 'none';
      }
      var rst = document.getElementById('btn-svg-zoom-reset');
      if (rst) rst.textContent = Math.round(svgZoomScale * 100) + '%';
    }
    var svgModal = document.getElementById('svg-modal');
    if (svgModal) {
      document.getElementById('btn-svg-close').addEventListener('click', function () { svgModal.classList.add('hidden'); });
      svgModal.addEventListener('click', function (e) { if (e.target.id === 'svg-modal') svgModal.classList.add('hidden'); });
      document.getElementById('btn-svg-zoom-in').addEventListener('click', function () { svgZoomScale = Math.min(3.0, +(svgZoomScale + 0.35).toFixed(2)); applySvgZoom(); });
      document.getElementById('btn-svg-zoom-out').addEventListener('click', function () { svgZoomScale = Math.max(1.0, +(svgZoomScale - 0.35).toFixed(2)); applySvgZoom(); });
      document.getElementById('btn-svg-zoom-reset').addEventListener('click', function () { svgZoomScale = 1.6; applySvgZoom(); });
    }

    // 主区域点击委托
    document.getElementById('main-content').addEventListener('click', function (e) {
      var course = getCourse();
      if (!course) return;
      ensureCourseBuckets(course.id);

      // 1. 术语点击（优先级最高，防止穿透卡片点击）
      var termBtn = e.target.closest('[data-term]');
      if (termBtn) {
        e.stopPropagation();
        openTermModal(termBtn.getAttribute('data-term'), true);
        return;
      }

      // 1.1 首页科目「已复习完 / 已考完」状态一键切换
      var heroStBtn = e.target.closest('[data-hero-status]');
      if (heroStBtn) {
        var hField = heroStBtn.getAttribute('data-hero-status');
        var nextH = toggleCourseStatus(course.id, hField);
        render();
        showToast(hField === 'examDone'
          ? (nextH.examDone ? '🎓 恭喜！已标记《' + course.shortName + '》为「已考完」' : '已取消「已考完」状态')
          : (nextH.reviewDone ? '✨ 太棒了！已标记《' + course.shortName + '》为「已复习完」' : '已取消「已复习完」状态'));
        return;
      }
      if (e.target.closest('#btn-hero-open-courses')) {
        openCourseModal();
        return;
      }
      if (e.target.closest('#btn-toggle-syllabus-matrix')) {
        showSyllabusMatrix = !showSyllabusMatrix;
        render();
        return;
      }

      // 1.2 点击高清 SVG 原理图弹出全屏缩放查看
      var zoomBox = e.target.closest('[data-zoomable-svg]');
      if (zoomBox && svgModal) {
        var svgNode = zoomBox.querySelector('svg');
        if (svgNode) {
          document.getElementById('svg-modal-title').textContent = zoomBox.getAttribute('data-svg-title') || '原理图放大查看';
          var st = document.getElementById('svg-zoom-stage');
          st.innerHTML = svgNode.outerHTML;
          svgZoomScale = window.innerWidth <= 520 ? 1.7 : 1.2;
          applySvgZoom();
          svgModal.classList.remove('hidden');
          return;
        }
      }

      // 1.5 把代码片段一键送入 Python 运行室
      var runSnip = e.target.closest('[data-run-snippet]');
      if (runSnip) {
        window.ExamSprint.pendingSnippet = runSnip.getAttribute('data-run-snippet');
        activeTab = 'labs';
        activeLabId = 'sandbox';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('已载入代码到运行室，点「▶ 运行代码」即可验证！');
        return;
      }

      // 1.6 章节内小节速跳胶囊（平滑锚点定位，避开顶栏遮挡）
      var secBtn = e.target.closest('[data-scroll-sec]');
      if (secBtn) {
        var secEl = document.getElementById(secBtn.getAttribute('data-scroll-sec'));
        if (secEl) {
          var topY = secEl.getBoundingClientRect().top + window.scrollY - 72;
          window.scrollTo({ top: Math.max(0, topY), behavior: 'smooth' });
        }
        return;
      }

      // 2. 首页快捷跳转（冲刺卡片智能续学：优先回上次学到/下一节未学完的讲）
      var jump = e.target.closest('[data-jump-tab]');
      if (jump) {
        var sprintIdxAttr = jump.getAttribute('data-sprint-idx');
        if (sprintIdxAttr !== null && course.sprintPlan) {
          var sIdx = parseInt(sprintIdxAttr, 10);
          var sp = course.sprintPlan[sIdx];
          if (sp && sp.lessons && sp.lessons.length) {
            var doneMap = state.doneLessons[course.id] || {};
            var unfinished = sp.lessons.filter(function (lid) { return !doneMap[lid]; });
            var savedInSprint = state.lastSprintLesson[course.id + ':' + sIdx];
            var savedGlobal = state.lastLesson[course.id];
            if (unfinished.length > 0) {
              activeTab = 'lessons';
              if (savedInSprint && unfinished.indexOf(savedInSprint) >= 0) {
                activeLessonId = savedInSprint;
              } else if (savedGlobal && unfinished.indexOf(savedGlobal) >= 0) {
                activeLessonId = savedGlobal;
              } else {
                activeLessonId = unfinished[0];
              }
              recordLastLesson(course, activeLessonId);
              render();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              return;
            }
            // 本阶段精讲已全部学完：若附带实操/刷题/背题目标则直达；否则回到本阶段上次学到的章节
            if (sp.tab === 'labs' && sp.target) {
              activeTab = 'labs';
              activeLabId = sp.target;
            } else if (sp.tab === 'recite') {
              activeTab = 'recite';
              if (window.ExamSprint.recite && sp.target) {
                window.ExamSprint.recite.configure({ mode: sp.target });
              }
            } else if (sp.tab === 'practice' && sp.target) {
              activeTab = 'practice';
              activePracticeSub = sp.target;
              if (activePracticeSub === 'quiz') jumpToFirstUnansweredQuiz(course);
            } else {
              activeTab = 'lessons';
              activeLessonId = (savedInSprint && sp.lessons.indexOf(savedInSprint) >= 0)
                ? savedInSprint
                : sp.lessons[sp.lessons.length - 1];
              recordLastLesson(course, activeLessonId);
            }
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
        }
        activeTab = jump.getAttribute('data-jump-tab');
        var target = jump.getAttribute('data-jump-target');
        if (activeTab === 'lessons' && target) {
          activeLessonId = target;
          recordLastLesson(course, activeLessonId);
        }
        if (activeTab === 'labs' && target) activeLabId = target;
        if (activeTab === 'labs' && jump.hasAttribute('data-pg-sql-id') && window.ExamSprint.pgLab && window.ExamSprint.pgLab.selectProblem) {
          window.ExamSprint.pgLab.selectProblem(parseInt(jump.getAttribute('data-pg-sql-id'), 10));
        }
        if (activeTab === 'recite' && window.ExamSprint.recite) {
          var rCfg = {};
          if (jump.hasAttribute('data-recite-go-mode')) rCfg.mode = jump.getAttribute('data-recite-go-mode');
          else if (target && ['cloze', 'skeleton', 'dictate', 'sheet', 'last10'].indexOf(target) >= 0) rCfg.mode = target;
          if (jump.hasAttribute('data-recite-filter')) rCfg.filter = jump.getAttribute('data-recite-filter');
          if (jump.hasAttribute('data-recite-essay')) rCfg.essayId = jump.getAttribute('data-recite-essay');
          window.ExamSprint.recite.configure(rCfg);
        }
        if (activeTab === 'practice') {
          if (target) activePracticeSub = target;
          if (jump.hasAttribute('data-quiz-go-filter')) {
            if (!target) activePracticeSub = 'quiz';
            quizFilter = jump.getAttribute('data-quiz-go-filter');
          }
          if (activePracticeSub === 'quiz') jumpToFirstUnansweredQuiz(course);
        }
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // 3. 打开章节
      var openL = e.target.closest('[data-open-lesson]');
      if (openL) {
        activeLessonId = openL.getAttribute('data-open-lesson');
        recordLastLesson(course, activeLessonId);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (e.target.id === 'btn-back-lessons') {
        activeLessonId = null;
        render();
        return;
      }

      // 4. 标记章节完成
      var toggleDone = e.target.closest('#btn-toggle-lesson-done');
      if (toggleDone) {
        var lid = toggleDone.getAttribute('data-lesson-id');
        state.doneLessons[course.id][lid] = !state.doneLessons[course.id][lid];
        if (state.doneLessons[course.id][lid]) logActivity(3);
        else saveState();
        showToast(state.doneLessons[course.id][lid] ? '太棒了！本讲已打卡 🎉' : '已取消完成标记');
        render();
        return;
      }

      // 4.5 随堂巩固交互（局部刷新 #lesson-drill-box，零滚动跳动）
      var drillBox = e.target.closest('#lesson-drill-box');
      if (drillBox) {
        var dLessonId = drillBox.getAttribute('data-drill-lesson');
        var drills = getLessonDrills(course.id, dLessonId);
        if (drills.length) {
          var session = getDrillSession(course.id, dLessonId, drills);
          var curDrill = drills[session.cursor];
          var draft = getDrillDraft(session, curDrill);

          var markDoneBtn = e.target.closest('#btn-drill-mark-done, #btn-drill-mark-done-bar');
          if (markDoneBtn) {
            state.doneLessons[course.id][dLessonId] = true;
            saveState();
            showToast('本讲已学完并打卡！');
            render();
            return;
          }

          var jumpBtn = e.target.closest('[data-drill-jump]');
          if (jumpBtn) {
            session.cursor = parseInt(jumpBtn.getAttribute('data-drill-jump'), 10) || 0;
            refreshLessonDrill(course, dLessonId);
            return;
          }

          var nextBtn = e.target.closest('[data-drill-next]');
          if (nextBtn) {
            if (session.cursor < drills.length - 1) session.cursor += 1;
            refreshLessonDrill(course, dLessonId);
            return;
          }

          var slotBtn = e.target.closest('[data-drill-slot]');
          if (slotBtn && curDrill.type === 'cloze' && !draft.checked) {
            var sIdx = parseInt(slotBtn.getAttribute('data-drill-slot'), 10);
            var prevChip = null;
            if (draft.slots[sIdx] !== null && draft.slots[sIdx] !== undefined) {
              prevChip = draft.slots[sIdx];
              draft.slots[sIdx] = null;
            }
            draft.activeSlot = sIdx;
            refreshLessonDrill(course, dLessonId, { pulseChipIdx: prevChip });
            return;
          }

          var chipBtn = e.target.closest('[data-drill-chip]');
          if (chipBtn && curDrill.type === 'cloze' && !draft.checked) {
            var cIdx = parseInt(chipBtn.getAttribute('data-drill-chip'), 10);
            var targetSlot = draft.activeSlot;
            if (targetSlot < 0 || targetSlot >= draft.slots.length || (draft.slots[targetSlot] !== null && draft.slots[targetSlot] !== undefined)) {
              var firstEmpty = draft.slots.indexOf(null);
              targetSlot = firstEmpty >= 0 ? firstEmpty : 0;
            }
            draft.slots[targetSlot] = cIdx;
            var nextEmpty = -1;
            for (var ne = targetSlot + 1; ne < draft.slots.length; ne++) {
              if (draft.slots[ne] === null || draft.slots[ne] === undefined) { nextEmpty = ne; break; }
            }
            if (nextEmpty < 0) nextEmpty = draft.slots.indexOf(null);
            draft.activeSlot = nextEmpty >= 0 ? nextEmpty : targetSlot;
            refreshLessonDrill(course, dLessonId, {
              revealSelector: nextEmpty >= 0 ? '[data-drill-slot="' + nextEmpty + '"]' : '[data-drill-check="1"]'
            });
            return;
          }

          var clearBtn = e.target.closest('[data-drill-clear]');
          if (clearBtn && curDrill.type === 'cloze') {
            draft.slots = draft.slots.map(function () { return null; });
            draft.activeSlot = 0;
            draft.checked = false;
            draft.passed = false;
            refreshLessonDrill(course, dLessonId);
            return;
          }

          var checkBtn = e.target.closest('[data-drill-check]');
          if (checkBtn && curDrill.type === 'cloze') {
            var hasEmpty = draft.slots.some(function (v) { return v === null || v === undefined; });
            if (hasEmpty) {
              showToast('还有空位没填完，点击下方词卡即可填入！');
              return;
            }
            var bank = getClozeBank(curDrill);
            var okCloze = curDrill.answers.every(function (ans, idx) {
              return bank[draft.slots[idx]] && bank[draft.slots[idx]].text === ans;
            });
            draft.checked = true;
            draft.passed = okCloze;
            if (okCloze) {
              state.drillDone[course.id][curDrill.id] = true;
              logActivity(1);
              if (drills.every(function (d) { return !!state.drillDone[course.id][d.id]; })) {
                showToast('太棒了！本讲全部随堂巩固通关！');
              }
            }
            refreshLessonDrill(course, dLessonId);
            return;
          }

          var tfBtn = e.target.closest('[data-drill-tf]');
          if (tfBtn && curDrill.type === 'tf' && !draft.checked) {
            var val = tfBtn.getAttribute('data-drill-tf') === 'true';
            draft.selected = val;
            draft.checked = true;
            draft.passed = (val === curDrill.answer);
            if (draft.passed) {
              state.drillDone[course.id][curDrill.id] = true;
              saveState();
              if (drills.every(function (d) { return !!state.drillDone[course.id][d.id]; })) {
                showToast('太棒了！本讲全部随堂巩固通关！');
              }
            }
            refreshLessonDrill(course, dLessonId);
            return;
          }

          var mcqBtn = e.target.closest('[data-drill-mcq]');
          if (mcqBtn && curDrill.type === 'mcq' && !draft.checked) {
            var oi = parseInt(mcqBtn.getAttribute('data-drill-mcq'), 10);
            draft.selected = oi;
            draft.checked = true;
            draft.passed = (oi === curDrill.answer);
            if (draft.passed) {
              state.drillDone[course.id][curDrill.id] = true;
              saveState();
              if (drills.every(function (d) { return !!state.drillDone[course.id][d.id]; })) {
                showToast('太棒了！本讲全部随堂巩固通关！');
              }
            }
            refreshLessonDrill(course, dLessonId);
            return;
          }

          var retryBtn = e.target.closest('[data-drill-retry]');
          if (retryBtn) {
            if (curDrill.type === 'cloze') {
              draft.slots = draft.slots.map(function () { return null; });
              draft.activeSlot = 0;
            } else {
              draft.selected = null;
            }
            draft.checked = false;
            draft.passed = false;
            refreshLessonDrill(course, dLessonId);
            return;
          }
        }
      }

      // 5. 切换计算实验
      var labTab = e.target.closest('[data-select-lab]');
      if (labTab) {
        activeLabId = labTab.getAttribute('data-select-lab');
        render();
        return;
      }

      // 6. 刷题子页签
      var pSub = e.target.closest('[data-practice-sub]');
      if (pSub) {
        activePracticeSub = pSub.getAttribute('data-practice-sub');
        if (activePracticeSub === 'quiz') jumpToFirstUnansweredQuiz(course);
        else quizCursor = 0;
        render();
        return;
      }

      // 7. 题库分类筛选
      var qf = e.target.closest('[data-quiz-filter]');
      if (qf) {
        quizFilter = qf.getAttribute('data-quiz-filter');
        jumpToFirstUnansweredQuiz(course);
        render();
        return;
      }

      // 7.5 极速连刷开关 & 当前分类重刷
      if (e.target.id === 'btn-quiz-autonext') {
        quizAutoNext = !quizAutoNext;
        if (quizAutoTimer) { clearTimeout(quizAutoTimer); quizAutoTimer = null; }
        showToast(quizAutoNext ? '⚡ 已开启极速连刷：答对自动进下一题，答错停下看解析！' : '已关闭答对自动跳题');
        render();
        return;
      }
      if (e.target.id === 'btn-quiz-reset-filter') {
        var curList = getQuizList(course, false);
        curList.forEach(function (item) {
          delete state.quizAnswers[course.id][item.id];
        });
        quizCursor = 0;
        saveState();
        showToast('已重置当前分组 ' + curList.length + ' 题作答记录');
        render();
        return;
      }

      // 8. 回答选择题
      var ansBtn = e.target.closest('[data-answer-q]');
      if (ansBtn) {
        if (quizAutoTimer) { clearTimeout(quizAutoTimer); quizAutoTimer = null; }
        var qid = ansBtn.getAttribute('data-answer-q');
        var optIdx = parseInt(ansBtn.getAttribute('data-opt-idx'), 10);
        var qObj = course.quizzes.find(function (x) { return x.id === qid; });
        if (!qObj) return;
        var ok = optIdx === qObj.answer;
        state.quizAnswers[course.id][qid] = { selected: optIdx, correct: ok };
        var wArr = state.wrongIds[course.id];
        if (!ok && wArr.indexOf(qid) < 0) wArr.push(qid);
        logActivity(1);
        render();
        if (ok && quizAutoNext && ((activeTab === 'practice' && activePracticeSub === 'quiz') || (activeTab === 'me' && activeMeSub === 'wrong'))) {
          quizAutoTimer = setTimeout(function () {
            quizAutoTimer = null;
            if ((activeTab === 'practice' && activePracticeSub === 'quiz') || (activeTab === 'me' && activeMeSub === 'wrong')) {
              stepQuiz(course, 1);
            }
          }, 480);
        }
        return;
      }

      if (e.target.id === 'btn-quiz-prev') { stepQuiz(course, -1); return; }
      if (e.target.id === 'btn-quiz-next') { stepQuiz(course, 1); return; }
      if (e.target.id === 'btn-quiz-random') {
        var rOnlyWrong = (activeTab === 'me' && activeMeSub === 'wrong');
        var rList = getQuizList(course, rOnlyWrong);
        if (rList.length > 1) {
          var nextRand = quizCursor;
          while (nextRand === quizCursor) nextRand = Math.floor(Math.random() * rList.length);
          quizCursor = nextRand;
        } else {
          quizCursor = 0;
        }
        render();
        return;
      }

      var rmWrong = e.target.closest('[data-remove-wrong]');
      if (rmWrong) {
        var wid = rmWrong.getAttribute('data-remove-wrong');
        state.wrongIds[course.id] = state.wrongIds[course.id].filter(function (x) { return x !== wid; });
        saveState();
        showToast('已移出错题本 👍');
        render();
        return;
      }

      // 9. 「我的」子页切换 / 全科状态打卡与科目切换 / 收藏与薄弱管理 / 本地 JSON 备份导出导入
      var meSubBtn = e.target.closest('[data-me-sub]');
      if (meSubBtn) {
        activeMeSub = meSubBtn.getAttribute('data-me-sub');
        quizCursor = 0;
        render();
        return;
      }

      var meRefBtn = e.target.closest('[data-me-ref-mode]');
      if (meRefBtn) {
        activeRefMode = meRefBtn.getAttribute('data-me-ref-mode') || 'glossary';
        render();
        return;
      }

      if (e.target.closest('[data-me-go-quiz]')) {
        window.ExamSprint.navigate({ tab: 'practice', practiceSub: 'quiz' });
        return;
      }

      var meCourseStatusBtn = e.target.closest('[data-course-status-id]');
      if (meCourseStatusBtn) {
        e.stopPropagation();
        var scid = meCourseStatusBtn.getAttribute('data-course-status-id');
        var sfield = meCourseStatusBtn.getAttribute('data-course-status-field');
        var nextSt = toggleCourseStatus(scid, sfield);
        render();
        showToast(sfield === 'examDone'
          ? (nextSt.examDone ? '🎓 已标记为「已考完」' : '已恢复为待考状态')
          : (nextSt.reviewDone ? '✓ 已标记为「已复习完」' : '已取消「已复习完」标记'));
        return;
      }

      var meSw = e.target.closest('[data-me-switch-course]');
      if (meSw) {
        var nextCid = meSw.getAttribute('data-me-switch-course');
        if (nextCid && nextCid !== state.courseId) {
          state.courseId = nextCid;
          activeLessonId = null;
          activeLabId = null;
          quizFilter = 'all';
          quizCursor = 0;
          saveState();
          render();
          showToast('已切换科目');
        }
        return;
      }

      var meJumpRecite = e.target.closest('[data-me-jump-recite]');
      if (meJumpRecite) {
        window.ExamSprint.navigate({ tab: 'recite', reciteMode: 'cloze', essayId: meJumpRecite.getAttribute('data-me-jump-recite') });
        return;
      }

      var meJumpDictate = e.target.closest('[data-me-jump-dictate]');
      if (meJumpDictate) {
        window.ExamSprint.navigate({ tab: 'recite', reciteMode: 'dictate', essayId: meJumpDictate.getAttribute('data-me-jump-dictate') });
        return;
      }

      var meUnweak = e.target.closest('[data-me-unweak]');
      if (meUnweak) {
        var widEs = meUnweak.getAttribute('data-me-unweak');
        if (state.reciteStats && state.reciteStats[course.id] && state.reciteStats[course.id][widEs]) {
          state.reciteStats[course.id][widEs].weak = false;
          saveState();
          showToast('已解除薄弱标记');
          render();
        }
        return;
      }

      var meUnstar = e.target.closest('[data-me-unstar]');
      if (meUnstar) {
        var uid = meUnstar.getAttribute('data-me-unstar');
        if (state.starredEssays && state.starredEssays[course.id]) {
          delete state.starredEssays[course.id][uid];
          saveState();
          showToast('已取消收藏');
          render();
        }
        return;
      }

      if (e.target.id === 'btn-export-backup') {
        try {
          var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = '期末速通备份-' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          showToast('已导出本地进度备份 JSON');
        } catch (err) {
          showToast('导出失败：' + err.message);
        }
        return;
      }

      if (e.target.id === 'btn-import-backup') {
        var fInp = document.getElementById('input-import-backup');
        if (fInp) fInp.click();
        return;
      }

      // 10. 词典分类
      var gCat = e.target.closest('[data-glossary-cat]');
      if (gCat) {
        glossaryCat = gCat.getAttribute('data-glossary-cat');
        render();
        return;
      }

      // 11. 清空本科目进度
      if (e.target.id === 'btn-reset-progress') {
        if (confirm('确定清空当前科目的所有刷题、背题打卡与错题记录吗？（历史模拟考成绩可在「我的考试」单独管理）')) {
          state.doneLessons[course.id] = {};
          state.drillDone[course.id] = {};
          state.quizAnswers[course.id] = {};
          state.wrongIds[course.id] = [];
          state.masteredEssays[course.id] = {};
          if (state.reciteStats) state.reciteStats[course.id] = {};
          state.labStats[course.id] = {};
          state.labSolved[course.id] = {};
          delete state.lastLesson[course.id];
          Object.keys(state.lastSprintLesson || {}).forEach(function (k) {
            if (k.indexOf(course.id + ':') === 0) delete state.lastSprintLesson[k];
          });
          drillSessions = {};
          saveState();
          showToast('已重置本科目进度');
          render();
        }
        return;
      }
    });

    // 词典实时搜索（兼容中文拼音输入法 IME 防断字）& 输入修改后重置「已核对」状态
    var mainEl = document.getElementById('main-content');
    function syncGlossarySearchDom(el) {
      glossaryQuery = el.value;
      var pos = typeof el.selectionStart === 'number' ? el.selectionStart : glossaryQuery.length;
      render();
      var inp = document.getElementById('glossary-search');
      if (inp) {
        try { inp.focus({ preventScroll: true }); } catch (err) { inp.focus(); }
        try { inp.setSelectionRange(pos, pos); } catch (err) {}
      }
    }

    mainEl.addEventListener('change', function (e) {
      if (e.target.id === 'input-import-backup' && e.target.files && e.target.files[0]) {
        var fileObj = e.target.files[0];
        e.target.value = '';
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var rawStr = String(reader.result || '');
            var parsed = JSON.parse(rawStr || '{}');
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('格式无效');
            if ((parsed.schema === 'exam-sprint-grade-v2' || Array.isArray(parsed.items)) && !parsed.quizAnswers && window.ExamSprint.power && window.ExamSprint.power.importAiGrade) {
              var gRes = window.ExamSprint.power.importAiGrade(rawStr);
              showToast(gRes.ok ? ('✓ 已识别为 AI 批改成绩单并导入：' + gRes.scoreLabel) : gRes.error);
              return;
            }
            state = Object.assign(defaultState(), parsed);
            saveState();
            applyTheme();
            render();
            showToast('✓ 已恢复备份进度与档案');
          } catch (err) {
            showToast('导入失败：JSON 格式无效');
          }
        };
        reader.readAsText(fileObj);
      }
    });
    mainEl.addEventListener('compositionend', function (e) {
      if (e.target && e.target.id === 'glossary-search') {
        syncGlossarySearchDom(e.target);
      }
    });
    mainEl.addEventListener('input', function (e) {
      if (e.target.id === 'glossary-search') {
        glossaryQuery = e.target.value;
        if (e.isComposing) return;
        syncGlossarySearchDom(e.target);
        return;
      }

      var card = e.target.closest && (e.target.closest('[data-enter-scope]') || e.target.closest('.card'));
      if (card) {
        card.dataset.enterChecked = '';
        card.dataset.enterDirty = '1';
      }
    });

    mainEl.addEventListener('change', function (e) {
      var card = e.target.closest && (e.target.closest('[data-enter-scope]') || e.target.closest('.card'));
      if (card) {
        card.dataset.enterChecked = '';
        card.dataset.enterDirty = '1';
      }
    });

    mainEl.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('button');
      if (!btn) return;
      var isCheck = btn.hasAttribute('data-enter-submit') ||
        (btn.id && btn.id.indexOf('check') >= 0) ||
        (btn.classList.contains('btn-primary') && /核对|批改|检查|提交|验证/.test(btn.textContent || ''));
      if (isCheck) {
        var card = btn.closest('[data-enter-scope]') || btn.closest('.card');
        if (card) {
          card.dataset.enterChecked = '1';
          card.dataset.enterDirty = '';
        }
      }
    });

    // ================= 电脑端全站键盘流式体验（A-H / 1-8 选答、回车提交→再回车下一题、方向键切题） =================
    function isElInViewport(el) {
      if (!el) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 80 && r.top < (window.innerHeight - 40);
    }

    function findScopeSubmitBtn(scope) {
      if (!scope) return null;
      var btn = scope.querySelector('[data-enter-submit]:not([disabled])') ||
        scope.querySelector('[data-drill-check="1"]:not([disabled])') ||
        scope.querySelector('button[id*="check"]:not([disabled])');
      if (btn) return btn;
      var primaryBtns = scope.querySelectorAll('button.btn-primary:not([disabled])');
      for (var bi = 0; bi < primaryBtns.length; bi++) {
        if (/核对|批改|检查|提交|验证/.test(primaryBtns[bi].textContent || '')) {
          return primaryBtns[bi];
        }
      }
      return null;
    }

    function hasVisibleFeedback(scope) {
      if (!scope) return false;
      return !!scope.querySelector('.callout.exam, .callout.trap, .drill-feedback');
    }

    function focusFirstFillableInput(root, preferredSel) {
      setTimeout(function () {
        if (preferredSel) {
          var pref = document.querySelector(preferredSel);
          if (pref && pref.offsetParent !== null) {
            pref.focus();
            if (typeof pref.select === 'function') { try { pref.select(); } catch (err) {} }
            return;
          }
        }
        var host = root && document.body.contains(root) ? root : document.getElementById('lab-stage');
        if (!host) return;
        var inp = host.querySelector(
          '#delay-q-card input, #sub-q-card input, #rip-q-card input, #tcpw-q-card input, ' +
          'input:not([type="hidden"]):not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="search"]):not([disabled]):not([data-no-enter-jump])'
        );
        if (inp && inp.offsetParent !== null) {
          inp.focus();
          if (typeof inp.select === 'function') {
            try { inp.select(); } catch (err) {}
          }
        }
      }, 16);
    }

    function advanceLabQuestion(scope, delta) {
      var stage = document.getElementById('lab-stage');
      if (!stage) return false;

      // 1) 显式上一题/下一题按钮（高数/马原/Python/PG 各实训营）
      var explicitSel = delta > 0
        ? '#btn-m-next, #btn-t-next, #btn-pm-next, #btn-pe-next, #lm-next, #di-next, #dm-next, #rs-next, #btn-py-next, #btn-pg-next'
        : '#btn-m-prev, #btn-t-prev, #btn-pm-prev, #btn-pe-prev, #di-prev, #rs-prev, #btn-py-prev, #btn-pg-prev';
      var explicitBtn = (scope && scope.querySelector(explicitSel)) || stage.querySelector(explicitSel);
      if (explicitBtn && !explicitBtn.disabled) {
        var focusSel = explicitBtn.id === 'lm-next' ? '#lm-input' : (explicitBtn.id === 'dm-next' ? '#dm-ans' : null);
        explicitBtn.click();
        if (focusSel) focusFirstFillableInput(stage, focusSel);
        return true;
      }

      // 2) 计网计算营预设题组 + 随机题（跳过无预设的拥塞控制自测卡）
      if (scope && scope.id === 'tcpcc-q-card') return false;
      var presets = Array.prototype.slice.call(
        stage.querySelectorAll('[data-delay-preset], [data-sub-preset], [data-rip-preset], [data-tcpw-preset]')
      );
      if (!presets.length) return false;
      var randBtn = stage.querySelector('#btn-delay-rand, #btn-sub-rand, #btn-rip-rand, #btn-tcpw-rand');
      var activeIdx = -1;
      for (var i = 0; i < presets.length; i++) {
        if (presets[i].classList.contains('btn-primary')) { activeIdx = i; break; }
      }
      var targetBtn = null;
      if (delta > 0) {
        if (activeIdx >= 0 && activeIdx < presets.length - 1) targetBtn = presets[activeIdx + 1];
        else targetBtn = randBtn || presets[0];
      } else {
        if (activeIdx > 0) targetBtn = presets[activeIdx - 1];
        else if (activeIdx === -1) targetBtn = presets[presets.length - 1];
        else targetBtn = presets[presets.length - 1];
      }
      if (targetBtn) {
        targetBtn.click();
        focusFirstFillableInput(stage);
        return true;
      }
      return false;
    }

    function keyToIndex(key, maxLen) {
      if (!key || key.length !== 1) return -1;
      var up = key.toUpperCase();
      var code = up.charCodeAt(0);
      if (code >= 65 && code < 65 + maxLen) return code - 65; // A..H
      if (code >= 49 && code < 49 + maxLen) return code - 49; // 1..8
      return -1;
    }

    function isSafeEnterTarget(el) {
      if (!el || el === document.body || el === document.documentElement) return true;
      if (!el.closest || !el.closest('#main-content')) return false;
      var tag = (el.tagName || '').toUpperCase();
      if (tag !== 'BUTTON' && tag !== 'A') return true;
      return el.matches(
        '.quiz-option, .option-btn, .tf-btn, .word-chip, .blank-slot, ' +
        '[data-drill-check], [data-drill-next], [data-drill-retry], ' +
        '#btn-quiz-next, #btn-quiz-prev, #btn-m-check, #btn-m-next, #btn-t-next, ' +
        '#btn-pm-next, #btn-pe-next, #lm-check, #lm-next, #di-next, #dm-check, #dm-next, #rs-next, ' +
        'button[id*="check"]'
      );
    }

    document.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;

      // 无障碍键盘激活：聚焦在 role="button"[tabindex="0"] 卡片上按 Enter / Space 直接触发点击
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        e.target.click();
        return;
      }

      // Esc 快捷关闭弹窗
      if (e.key === 'Escape') {
        var sm = document.getElementById('svg-modal');
        if (sm && !sm.classList.contains('hidden')) { sm.classList.add('hidden'); return; }
        var tm = document.getElementById('term-modal');
        if (tm && !tm.classList.contains('hidden')) { closeTermModal(); return; }
        var cm = document.getElementById('course-modal');
        if (cm && !cm.classList.contains('hidden')) { cm.classList.add('hidden'); return; }
        return;
      }

      // 弹窗开启或在右侧 AI 助教面板内时，不拦截快捷键
      var openModal = document.querySelector('#term-modal:not(.hidden), #course-modal:not(.hidden), #svg-modal:not(.hidden)');
      if (openModal) return;
      var el = e.target;
      if (el && el.closest && el.closest('#ai-drawer')) return;

      var tag = (el && el.tagName ? el.tagName : '').toUpperCase();
      var isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el && el.isContentEditable);

      // ===== 路径 1：填空 / 计算输入框内按 Enter（跳下一空 → 提交答案 → 再回车下一题） =====
      if (isEditable) {
        if (e.key !== 'Enter' || e.shiftKey) return;
        if (!el.closest || !el.closest('#main-content')) return;

        var isEligible = false;
        if (tag === 'INPUT') {
          var iType = (el.getAttribute('type') || 'text').toLowerCase();
          if (el.id !== 'glossary-search' && !el.hasAttribute('data-no-enter-jump') &&
              ['text', 'number', 'decimal', 'tel', 'url', 'email'].indexOf(iType) >= 0) {
            isEligible = true;
          }
        } else if (tag === 'SELECT') {
          if (el.closest('table') && el.value !== '') {
            isEligible = true;
          }
        }
        if (!isEligible) return;

        var scope = el.closest('[data-enter-scope]') || el.closest('.card');
        if (!scope) return;

        var candidates = Array.prototype.slice.call(
          scope.querySelectorAll(
            'input:not([type="hidden"]):not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="search"]):not([disabled]):not([data-no-enter-jump]), ' +
            'table select:not([disabled]):not([data-no-enter-jump])'
          )
        ).filter(function (node) {
          return node.offsetParent !== null;
        });

        var idx = candidates.indexOf(el);
        if (idx < 0) return;

        e.preventDefault();

        // 还有下一个要填的窗口 → 聚焦到下一个窗口
        if (idx < candidates.length - 1) {
          var nextNode = candidates[idx + 1];
          var nextSelector = nextNode.id
            ? '#' + nextNode.id
            : (nextNode.hasAttribute('data-mcell') ? '[data-mcell="' + nextNode.getAttribute('data-mcell') + '"]' : null);

          var triggersRerender = el.hasAttribute('data-mcell') ||
            el.id === 'pe-c' || el.id === 'pe-v' || el.id === 'pe-m' ||
            el.id === 'in-cc-th' || el.id === 'in-cc-to';
          if (triggersRerender) {
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }

          var focusTarget = (triggersRerender && nextSelector)
            ? document.querySelector(nextSelector)
            : nextNode;
          if (focusTarget) {
            focusTarget.focus();
            if (focusTarget.tagName.toUpperCase() === 'INPUT' && typeof focusTarget.select === 'function') {
              try { focusTarget.select(); } catch (err) {}
            }
          }
          return;
        }

        // 已经是最后一个输入框：若已提交批改且未修改输入 → 第二次按回车直接进入下一题
        if (scope.dataset.enterChecked === '1' && hasVisibleFeedback(scope)) {
          if (advanceLabQuestion(scope, 1)) return;
        }

        // 首次按回车 → 自动提交核对答案
        var submitBtn = findScopeSubmitBtn(scope);
        if (submitBtn) {
          submitBtn.click();
          if (document.body.contains(scope)) {
            scope.dataset.enterChecked = '1';
            scope.dataset.enterDirty = '';
          }
        } else {
          el.dispatchEvent(new Event('change', { bubbles: true }));
          el.blur();
        }
        return;
      }

      // ===== 路径 2：非输入框状态的桌面快捷键 =====
      var course = getCourse();
      if (!course) return;
      var key = e.key;

      // 2A) 刷题页（选择题 / 错题本）：A-D/1-4 直接选答，Enter 下一题（模块末自动进下一模块），←/→ 切题
      if ((activeTab === 'practice' && activePracticeSub === 'quiz') || (activeTab === 'me' && activeMeSub === 'wrong')) {
        var optIdx = keyToIndex(key, 4);
        if (optIdx >= 0) {
          var qOptBtn = mainEl.querySelector('[data-answer-q][data-opt-idx="' + optIdx + '"]');
          if (qOptBtn) {
            e.preventDefault();
            qOptBtn.click();
          }
          return;
        }
        if (key === 'Enter' && !e.shiftKey && isSafeEnterTarget(el)) {
          var qCard = mainEl.querySelector('.card');
          if (qCard && hasVisibleFeedback(qCard)) {
            e.preventDefault();
            stepQuiz(course, 1);
          }
          return;
        }
        if (key === 'ArrowRight') { e.preventDefault(); stepQuiz(course, 1); return; }
        if (key === 'ArrowLeft') { e.preventDefault(); stepQuiz(course, -1); return; }
        return;
      }

      // 2B) 精讲页 · 随堂巩固（当巩固卡在视口内时激活）：卡片填词 A-H + Backspace 撤销 + Enter 核对/下一题；判断 A/B；单选 A-D
      if (activeTab === 'lessons') {
        var drillBox = document.getElementById('lesson-drill-box');
        if (!drillBox || !isElInViewport(drillBox)) return;
        var dLessonId = drillBox.getAttribute('data-drill-lesson');
        var drills = getLessonDrills(course.id, dLessonId);
        if (!drills.length) return;
        var session = getDrillSession(course.id, dLessonId, drills);
        var curDrill = drills[session.cursor];
        var draft = getDrillDraft(session, curDrill);

        if (curDrill.type === 'cloze') {
          if (!draft.checked) {
            var cIdx = keyToIndex(key, 8);
            if (cIdx >= 0) {
              var chip = drillBox.querySelector('[data-drill-chip="' + cIdx + '"]:not(:disabled)');
              if (chip) {
                e.preventDefault();
                chip.click();
              }
              return;
            }
            if (key === 'Backspace') {
              var clearIdx = -1;
              if (draft.slots[draft.activeSlot] !== null && draft.slots[draft.activeSlot] !== undefined) {
                clearIdx = draft.activeSlot;
              } else {
                for (var si = draft.slots.length - 1; si >= 0; si--) {
                  if (draft.slots[si] !== null && draft.slots[si] !== undefined) { clearIdx = si; break; }
                }
              }
              if (clearIdx >= 0) {
                e.preventDefault();
                draft.slots[clearIdx] = null;
                draft.activeSlot = clearIdx;
                refreshLessonDrill(course, dLessonId);
              }
              return;
            }
            if (key === 'Enter' && !e.shiftKey && isSafeEnterTarget(el)) {
              var dChk = drillBox.querySelector('[data-drill-check="1"]');
              if (dChk) {
                e.preventDefault();
                dChk.click();
              }
              return;
            }
          } else {
            if (key === 'Enter' && !e.shiftKey && isSafeEnterTarget(el)) {
              var nextAction = drillBox.querySelector('[data-drill-next="1"]') ||
                drillBox.querySelector('#btn-drill-mark-done') ||
                (!draft.passed ? drillBox.querySelector('[data-drill-retry="1"]') : null);
              if (nextAction) {
                e.preventDefault();
                nextAction.click();
              }
              return;
            }
            if (key === 'r' || key === 'R') {
              var dRet = drillBox.querySelector('[data-drill-retry="1"]');
              if (dRet) { e.preventDefault(); dRet.click(); }
              return;
            }
          }
        } else if (curDrill.type === 'tf') {
          if (!draft.checked) {
            var upTf = key.length === 1 ? key.toUpperCase() : '';
            if (upTf === 'A' || upTf === '1' || upTf === 'T') {
              var tBtn = drillBox.querySelector('[data-drill-tf="true"]:not(:disabled)');
              if (tBtn) { e.preventDefault(); tBtn.click(); }
              return;
            }
            if (upTf === 'B' || upTf === '2' || upTf === 'F') {
              var fBtn = drillBox.querySelector('[data-drill-tf="false"]:not(:disabled)');
              if (fBtn) { e.preventDefault(); fBtn.click(); }
              return;
            }
          } else {
            if (key === 'Enter' && !e.shiftKey && isSafeEnterTarget(el)) {
              var nextTf = drillBox.querySelector('[data-drill-next="1"]') ||
                drillBox.querySelector('#btn-drill-mark-done') ||
                (!draft.passed ? drillBox.querySelector('[data-drill-retry="1"]') : null);
              if (nextTf) { e.preventDefault(); nextTf.click(); }
              return;
            }
            if (key === 'r' || key === 'R') {
              var rTf = drillBox.querySelector('[data-drill-retry="1"]');
              if (rTf) { e.preventDefault(); rTf.click(); }
              return;
            }
          }
        } else {
          if (!draft.checked) {
            var mIdx = keyToIndex(key, 4);
            if (mIdx >= 0) {
              var mBtn = drillBox.querySelector('[data-drill-mcq="' + mIdx + '"]:not(:disabled)');
              if (mBtn) { e.preventDefault(); mBtn.click(); }
              return;
            }
          } else {
            if (key === 'Enter' && !e.shiftKey && isSafeEnterTarget(el)) {
              var nextMcq = drillBox.querySelector('[data-drill-next="1"]') ||
                drillBox.querySelector('#btn-drill-mark-done') ||
                (!draft.passed ? drillBox.querySelector('[data-drill-retry="1"]') : null);
              if (nextMcq) { e.preventDefault(); nextMcq.click(); }
              return;
            }
            if (key === 'r' || key === 'R') {
              var rMcq = drillBox.querySelector('[data-drill-retry="1"]');
              if (rMcq) { e.preventDefault(); rMcq.click(); }
              return;
            }
          }
        }

        if (key === 'ArrowRight' && session.cursor < drills.length - 1) {
          e.preventDefault();
          session.cursor += 1;
          refreshLessonDrill(course, dLessonId);
          return;
        }
        if (key === 'ArrowLeft' && session.cursor > 0) {
          e.preventDefault();
          session.cursor -= 1;
          refreshLessonDrill(course, dLessonId);
          return;
        }
        return;
      }

      // 2C) 实训 / 计算页（5 科通用：A-D/1-4 选单选多选、A/B 判是非、Enter 提交→再 Enter 下一题、←/→ 切题）
      if (activeTab === 'labs') {
        var stage = document.getElementById('lab-stage');
        if (!stage) return;

        // 是非判断排雷（马原）
        var tfBtns = stage.querySelectorAll('[data-t-ans]:not(:disabled)');
        if (tfBtns.length) {
          var upLab = key.length === 1 ? key.toUpperCase() : '';
          if (upLab === 'A' || upLab === '1' || upLab === 'T') {
            var lt = stage.querySelector('[data-t-ans="true"]:not(:disabled)');
            if (lt) { e.preventDefault(); lt.click(); return; }
          }
          if (upLab === 'B' || upLab === '2' || upLab === 'F') {
            var lf = stage.querySelector('[data-t-ans="false"]:not(:disabled)');
            if (lf) { e.preventDefault(); lf.click(); return; }
          }
        }

        // 单选 / 多选选项按钮（高数导数/矩阵秩、马原多选/原理匹配/政经）
        var optIdxLab = keyToIndex(key, 4);
        if (optIdxLab >= 0) {
          var labOptSel = '[data-m-opt="' + optIdxLab + '"]:not(:disabled), ' +
            '[data-pm-opt="' + optIdxLab + '"]:not(:disabled), ' +
            '[data-pe-opt="' + optIdxLab + '"]:not(:disabled), ' +
            '[data-di-opt="' + optIdxLab + '"]:not(:disabled), ' +
            '[data-rs-opt="' + optIdxLab + '"]:not(:disabled)';
          var labOptBtn = stage.querySelector(labOptSel);
          if (labOptBtn) {
            e.preventDefault();
            labOptBtn.click();
            return;
          }
        }

        if (key === 'Enter' && !e.shiftKey && isSafeEnterTarget(el)) {
          // 多选题未提交 → 首次回车提交
          var multiCheck = stage.querySelector('#btn-m-check:not(:disabled)');
          if (multiCheck) {
            e.preventDefault();
            multiCheck.click();
            return;
          }

          var curCard = (el && el.closest && el.closest('#lab-stage .card')) ||
            (stage.querySelector('button[id*="check"]') && stage.querySelector('button[id*="check"]').closest('.card')) ||
            (stage.querySelector('#btn-m-next, #btn-t-next, #btn-pm-next, #btn-pe-next, #di-next, #rs-next') &&
             stage.querySelector('#btn-m-next, #btn-t-next, #btn-pm-next, #btn-pe-next, #di-next, #rs-next').closest('.card'));

          if (curCard) {
            var cardSubmit = findScopeSubmitBtn(curCard);
            var feedbackShown = hasVisibleFeedback(curCard);
            var isNetCard = curCard.id === 'delay-q-card' || curCard.id === 'sub-q-card' || curCard.id === 'rip-q-card' || curCard.id === 'tcpw-q-card';
            var canAdvance = feedbackShown && curCard.dataset.enterDirty !== '1' && (!isNetCard || curCard.dataset.enterChecked === '1');
            // 已显示批改反馈且未改写 → 第二次按回车进入下一题
            if (canAdvance) {
              if (advanceLabQuestion(curCard, 1)) {
                e.preventDefault();
                return;
              }
            }
            // 未显示反馈且存在提交按钮 → 首次按回车提交答案
            if (cardSubmit) {
              e.preventDefault();
              cardSubmit.click();
              if (document.body.contains(curCard)) {
                curCard.dataset.enterChecked = '1';
                curCard.dataset.enterDirty = '';
              }
              return;
            }
          }
          return;
        }

        if (key === 'r' || key === 'R') {
          var mRetry = stage.querySelector('#btn-m-retry');
          if (mRetry) { e.preventDefault(); mRetry.click(); return; }
        }

        if (key === 'ArrowRight' || key === 'ArrowLeft') {
          var navCard = el && el.closest && el.closest('#lab-stage .card');
          if (advanceLabQuestion(navCard, key === 'ArrowRight' ? 1 : -1)) {
            e.preventDefault();
          }
        }
      }
    });
  }

  // 暴露只读上下文与工具函数给右侧 AI 助教与超级工具箱模块
  window.ExamSprint = window.ExamSprint || {};
  window.ExamSprint.esc = esc;
  window.ExamSprint.copyText = copyText;
  window.ExamSprint.scrollIntoComfortZone = scrollIntoComfortZone;
  window.ExamSprint.showToast = showToast;
  window.ExamSprint.closeTermModal = closeTermModal;
  window.ExamSprint.renderRichText = renderRichText;
  window.ExamSprint.formatMath = formatMathExpression;
  window.ExamSprint.formatNetPowers = formatNetPowers;
  window.ExamSprint.logActivity = logActivity;
  window.ExamSprint.getState = function () { return state; };
  window.ExamSprint.getCourseStatus = getCourseStatus;
  window.ExamSprint.saveState = saveState;
  window.ExamSprint.rerender = render;
  window.ExamSprint.toggleTheme = function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  };
  window.ExamSprint.navigate = function (opts) {
    opts = opts || {};
    if (opts.courseId && opts.courseId !== state.courseId) {
      state.courseId = opts.courseId;
      activeLessonId = null;
      activeLabId = null;
      quizFilter = 'all';
      quizCursor = 0;
      saveState();
    }
    var course = getCourse();
    if (opts.openTerm) {
      render();
      openTermModal(opts.openTerm, false);
      return;
    }
    // 兼容旧路由自动归一化到 v36 信息架构
    var targetTab = opts.tab;
    var targetPracticeSub = opts.practiceSub;
    var targetMeSub = opts.meSub;
    if (opts.refMode) activeRefMode = opts.refMode;
    if (targetTab === 'glossary') {
      targetTab = 'me';
      targetMeSub = targetMeSub || 'reference';
      activeRefMode = opts.refMode || 'glossary';
    } else if (targetTab === 'practice') {
      if (targetPracticeSub === 'exams') { targetTab = 'me'; targetMeSub = 'exams'; targetPracticeSub = undefined; }
      else if (targetPracticeSub === 'wrong') { targetTab = 'me'; targetMeSub = 'wrong'; targetPracticeSub = undefined; }
      else if (targetPracticeSub === 'essay') { targetTab = 'recite'; targetPracticeSub = undefined; }
      else if (targetPracticeSub === 'commands') { targetTab = 'me'; targetMeSub = 'reference'; activeRefMode = 'cheatsheet'; targetPracticeSub = undefined; }
    }
    if (targetTab) activeTab = targetTab;
    if (opts.lessonId !== undefined) {
      activeLessonId = opts.lessonId;
      if (course && activeLessonId) recordLastLesson(course, activeLessonId);
    }
    if (opts.labId !== undefined) activeLabId = opts.labId;
    if (opts.pgSqlId !== undefined && window.ExamSprint.pgLab && window.ExamSprint.pgLab.selectProblem) {
      window.ExamSprint.pgLab.selectProblem(opts.pgSqlId);
    }
    if (opts.mathCalcId !== undefined && window.ExamSprint.mathLab && window.ExamSprint.mathLab.selectCalc) {
      window.ExamSprint.mathLab.selectCalc(opts.mathCalcId);
    }
    if (targetPracticeSub !== undefined) activePracticeSub = targetPracticeSub;
    if (targetMeSub !== undefined) activeMeSub = targetMeSub;
    if (opts.quizFilter !== undefined) quizFilter = opts.quizFilter;
    if (activeTab === 'recite' && window.ExamSprint.recite) {
      window.ExamSprint.recite.configure({
        mode: opts.reciteMode,
        filter: opts.reciteFilter,
        clozeStyle: opts.reciteStyle,
        essayId: opts.essayId
      });
    }
    if (activeTab === 'practice' && activePracticeSub === 'quiz' && course) {
      if (opts.quizId) {
        quizFilter = 'all';
        var qList = getQuizList(course, false);
        var qIdx = qList.findIndex(function (q) { return q.id === opts.quizId; });
        quizCursor = qIdx >= 0 ? qIdx : 0;
      } else {
        jumpToFirstUnansweredQuiz(course);
      }
    }
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  window.ExamSprint.getContext = function () {
    var c = getCourse();
    var lesson = (c && activeLessonId && c.lessons)
      ? c.lessons.find(function (l) { return l.id === activeLessonId; })
      : null;
    var lab = (c && activeLabId && c.labs)
      ? c.labs.find(function (l) { return l.id === activeLabId; })
      : null;
    var reciteInfo = (activeTab === 'recite' && window.ExamSprint.recite && typeof window.ExamSprint.recite.getContextInfo === 'function')
      ? window.ExamSprint.recite.getContextInfo(c)
      : null;
    return {
      courseId: c ? c.id : '',
      courseName: c ? c.name : '',
      courseSubtitle: c ? c.subtitle : '',
      tab: activeTab,
      practiceSub: activePracticeSub,
      meSub: activeMeSub,
      lessonId: lesson ? lesson.id : '',
      lessonTitle: lesson ? lesson.title : '',
      lessonSummary: lesson ? lesson.summary : '',
      labId: lab ? lab.id : '',
      labTitle: lab ? (lab.shortTitle || lab.title || '') : '',
      reciteModeLabel: reciteInfo ? reciteInfo.modeLabel : '',
      reciteEssayTitle: reciteInfo ? reciteInfo.essayTitle : ''
    };
  };

  setInterval(function () {
    var cd = document.getElementById('exam-countdown-badge');
    if (!cd) return;
    var iso = cd.getAttribute('data-exam-iso');
    if (!iso) return;
    var diffMs = new Date(iso).getTime() - Date.now();
    if (diffMs > 0) {
      var totalHrs = Math.floor(diffMs / 3600000);
      var remMins = Math.floor((diffMs % 3600000) / 60000);
      cd.textContent = '⏳ 距开考仅剩 ' + totalHrs + 'h ' + remMins + 'm';
    } else if (diffMs > -4 * 3600000) {
      cd.className = 'badge badge-ok';
      cd.textContent = '🔥 考试进行中 · 稳住必胜';
    }
  }, 30000);

  window.addEventListener('DOMContentLoaded', function () {
    applyTheme();
    bindEvents();
    initKeyboardErgonomics();
    render();
  });
})();
