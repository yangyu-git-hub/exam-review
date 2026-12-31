/**
 * 期末速通舱 · 王牌沉浸式简答背题舱（Recitation Studio）
 * 零外部依赖 · 全 5 科通用 · 专为考前极限突击背诵简答/论述/分析母题打造
 *
 * 四大递进式主动回忆模式：
 * 1. cloze    : 🧩 交互挖空闯关（支持「词卡点选」「键盘手打填空」「遮罩盲背」三种子模式 + 错空重练）
 * 2. skeleton : 🦴 骨架首字唤醒（拆解分点骨架与首字线索，按 Space / 点击逐条揭晓自评）
 * 3. dictate  : ✍️ 白纸全默写（只给题目考场全默写 + 本地双层采分词智能阅卷 + 标答差异高亮 + 漏词敲击订正 + AI 精批）
 * 4. sheet    : 📑 分级全览清单（4 档遮盖密度：全文高亮 / 采分词挖空 / 75%重度盲背 / 仅题干自测 + 语音听背）
 */
(function () {
  'use strict';

  var ES = window.ExamSprint = window.ExamSprint || {};

  // 会话态配置
  var studioMode = 'cloze';       // cloze | skeleton | dictate | sheet | last10
  var clozeStyle = 'chips';       // chips (词卡点选) | typing (手打填空) | peek (遮罩点按)
  var scopeFilter = 'all';        // sprint | all | contradiction | core | todo | starred | done | lesson:<id>
  var sprintSub = 'all';          // all | ch1b | intro_ch1a | ch2 | ch3
  var userPickedScope = false;    // 用户手动切过范围后不再强制切回 sprint
  var showSprintTemplate = false; // 是否展开 34 分分析题 4 步套话
  var last10Masked = false;       // 考前10分钟速看页：是否遮盖加粗关键词自查
  var sheetDensity = 1;           // 0=全文展开, 1=采分词挖空, 2=75%重度盲背, 3=仅看题干
  var searchQuery = '';
  var curEssayId = null;

  function getSprintItems(course) {
    return (course && course.sprintDeck && Array.isArray(course.sprintDeck.items))
      ? course.sprintDeck.items
      : [];
  }

  function getAllReciteItems(course) {
    return ((course && course.essays) || []).concat(getSprintItems(course));
  }

  var lastCourseIdForScope = '';
  function syncDefaultScopeForCourse(course) {
    var cid = (course && course.id) || '';
    if (cid !== lastCourseIdForScope) {
      lastCourseIdForScope = cid;
      userPickedScope = false;
      sprintSub = 'all';
    }
    var sprintItems = getSprintItems(course);
    if (sprintItems.length) {
      if (!userPickedScope && scopeFilter === 'all') {
        scopeFilter = 'sprint';
      }
      var grps = (course && course.sprintDeck && course.sprintDeck.groups) || [];
      if (sprintSub !== 'all' && !grps.some(function (g) { return g.id === sprintSub; })) {
        sprintSub = 'all';
      }
    } else if (scopeFilter === 'sprint') {
      scopeFilter = 'all';
    }
  }

  // 各模式单题交互会话缓存 { '<courseId>:<essayId>': { ... } }
  var clozeSessions = {};
  var skeletonSessions = {};
  var dictateSessions = {};
  var dictateTimerId = null;
  var activeTtsId = null;

  function esc(str) {
    if (typeof ES.esc === 'function') return ES.esc(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    if (typeof ES.showToast === 'function') ES.showToast(msg);
  }

  function getState() {
    return typeof ES.getState === 'function' ? ES.getState() : {};
  }

  function saveState() {
    if (typeof ES.saveState === 'function') ES.saveState();
  }

  function ensureReciteBuckets(cid) {
    var st = getState();
    if (!st.masteredEssays) st.masteredEssays = {};
    if (!st.masteredEssays[cid]) st.masteredEssays[cid] = {};
    if (!st.starredEssays) st.starredEssays = {};
    if (!st.starredEssays[cid]) st.starredEssays[cid] = {};
    if (!st.reciteStats) st.reciteStats = {};
    if (!st.reciteStats[cid]) st.reciteStats[cid] = {}; // { essayId: { bestScore, attempts, lastMode, weak } }
    return st;
  }

  function stripCleanText(htmlOrMarkup) {
    return String(htmlOrMarkup || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(div|p|li|ul|ol)>/gi, '\n')
      .replace(/&nbsp;/gi, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, function (_, a, b) { return b || a; })
      .replace(/\[\[([\s\S]+?)\]\]/g, '$1')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function formatInlineKeyword(course, kwRaw) {
    var e = esc(kwRaw);
    if (course && course.id === 'math-2026' && typeof ES.formatMath === 'function') return ES.formatMath(e);
    if (course && course.id === 'net-2026' && typeof ES.formatNetPowers === 'function') return ES.formatNetPowers(e);
    return e;
  }

  function formatRichSegment(course, seg) {
    if (!seg) return '';
    if (typeof ES.renderRichText === 'function') return ES.renderRichText(seg);
    return seg;
  }

  // 把带 <br> 的分点答案渲染成「一小点一行」的清爽条列，告别密集长段落
  function formatPointLinesHtml(rawHtml) {
    if (!/<br\s*\/?>/i.test(rawHtml)) return rawHtml;
    var lines = String(rawHtml).split(/<br\s*\/?>/i).map(function (s) { return s.trim(); }).filter(Boolean);
    if (lines.length < 2) return rawHtml;
    return '<div class="recite-pt-list">' +
      lines.map(function (ln) { return '<div class="recite-pt-row">' + ln + '</div>'; }).join('') +
    '</div>';
  }

  // 解析简答答案中的 [[采分词]] 与普通文本片段
  function parseEssayTokens(answerRaw) {
    var parts = String(answerRaw || '').split(/(\[\[[\s\S]+?\]\])/g);
    var tokens = [];
    var blanks = [];
    parts.forEach(function (seg) {
      if (!seg) return;
      if (seg.slice(0, 2) === '[[' && seg.slice(-2) === ']]') {
        var kw = seg.slice(2, -2).trim();
        var bIdx = blanks.length;
        blanks.push(kw);
        tokens.push({ type: 'blank', index: bIdx, text: kw });
      } else {
        tokens.push({ type: 'html', html: seg });
      }
    });
    return { tokens: tokens, blanks: blanks };
  }

  // 拆解答案为骨架分点（支持 ①②③、<br>1.、<br>•、【...】 或按分号/句号切分）
  function splitIntoSkeletonSteps(answerRaw) {
    var raw = String(answerRaw || '').trim();
    if (!raw) return [];

    // 1) 优先按 <br> 换行分段（计网/Python/PG 常见）
    var brParts = raw.split(/<br\s*\/?>/i).map(function (s) { return s.trim(); }).filter(Boolean);
    if (brParts.length >= 3) {
      return brParts.map(function (seg, idx) {
        return buildStepMeta(seg, idx);
      });
    }

    // 2) 按 ①②③④⑤⑥⑦⑧ 或 【...】 切分（马原/高数常见）
    var circledRe = /(?=[①②③④⑤⑥⑦⑧⑨⑩]|【[^】]{2,12}】)/g;
    var cParts = raw.split(circledRe).map(function (s) { return s.trim(); }).filter(Boolean);
    if (cParts.length >= 2) {
      // 若每大点很长，还可按分号在超长段内保持清晰，但 2-6 条最适合逐条背诵
      return cParts.map(function (seg, idx) {
        return buildStepMeta(seg, idx);
      });
    }

    // 3) 兜底按句号或分号切分
    var sParts = raw.split(/(?<=[。；;])/).map(function (s) { return s.trim(); }).filter(Boolean);
    return (sParts.length ? sParts : [raw]).map(function (seg, idx) {
      return buildStepMeta(seg, idx);
    });
  }

  function buildStepMeta(segHtml, idx) {
    var parsed = parseEssayTokens(segHtml);
    var clean = stripCleanText(segHtml).replace(/\s+/g, ' ').trim();
    // 提取前导锚点（如 "① 概念：" / "1. 应用层：" / "【原因】" 或前 5 个字）
    var anchor = '';
    var bodyRest = clean;
    var sheetRest = clean;
    var mColon = clean.match(/^([①②③④⑤⑥⑦⑧⑨⑩0-9.、•\s]*[^：:。；;]{2,16}[：:])(.*)$/);
    var mBracket = clean.match(/^(【[^】]+】)(.*)$/);
    if (mColon) {
      anchor = mColon[1].trim();
      bodyRest = (mColon[2] || '').trim();
      sheetRest = bodyRest;
    } else if (mBracket) {
      anchor = mBracket[1].trim();
      bodyRest = (mBracket[2] || '').trim();
      sheetRest = bodyRest;
    } else {
      var leadMatch = clean.match(/^([①②③④⑤⑥⑦⑧⑨⑩]|\d+[.、])/);
      var prefix = leadMatch ? leadMatch[0] + ' ' : '';
      var stripped = leadMatch ? clean.slice(leadMatch[0].length).trim() : clean;
      var headLen = Math.min(5, stripped.length);
      anchor = prefix + stripped.slice(0, headLen) + '…';
      bodyRest = stripped;
      sheetRest = stripped.slice(headLen);
    }
    var firstChars = parsed.blanks.map(function (b) {
      var c = b.replace(/^[“"（(【\s]+/, '');
      return c ? (c.charAt(0) + '…') : '';
    }).filter(Boolean);

    return {
      idx: idx,
      html: segHtml,
      clean: clean,
      anchor: anchor,
      restText: sheetRest,
      charLen: bodyRest.length || clean.length,
      blankCount: parsed.blanks.length,
      firstCharHints: firstChars.slice(0, 4)
    };
  }

  // 文本归一化（忽略中英文标点、引号、括号与多余空格，便于手打填空与全默写宽容比对）
  function normalizeCompare(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\s“”"‘’'、，,。；;：:！!？?（）()【】\[\]《》<>·\-—_]/g, '');
  }

  // 判断单个关键词命中等级：'exact' | 'partial' | 'miss'
  function matchKeywordInText(kwRaw, normUserText) {
    if (!normUserText) return 'miss';
    var fullNorm = normalizeCompare(kwRaw);
    if (!fullNorm) return 'exact';
    if (normUserText.indexOf(fullNorm) >= 0) return 'exact';

    // 处理带括号补充或斜杠并列的采分词，如 "绝对主义（教条主义）" / "唯理论/教条主义" / "不变资本（c）"
    var strippedParen = normalizeCompare(String(kwRaw).replace(/（[^）]*）|\([^)]*\)/g, ''));
    if (strippedParen.length >= 2 && normUserText.indexOf(strippedParen) >= 0) return 'exact';

    var altParts = String(kwRaw).split(/[\/／｜|]/).map(normalizeCompare).filter(function (s) { return s.length >= 2; });
    if (altParts.length > 1 && altParts.some(function (p) { return normUserText.indexOf(p) >= 0; })) {
      return 'exact';
    }

    // 双字词根（Bigram）覆盖度检测：容许语序微调或助词省略（如“有条件相对”匹配“有条件的、相对的”）
    var target = strippedParen.length >= 3 ? strippedParen : fullNorm;
    if (target.length >= 3) {
      var grams = [];
      for (var i = 0; i < target.length - 1; i++) {
        grams.push(target.slice(i, i + 2));
      }
      var hitG = grams.filter(function (g) { return normUserText.indexOf(g) >= 0; }).length;
      var ratio = hitG / grams.length;
      if (ratio >= 0.82) return 'exact';
      if (ratio >= 0.52) return 'partial';
    } else if (target.length === 2) {
      if (normUserText.indexOf(target.charAt(0)) >= 0 && normUserText.indexOf(target.charAt(1)) >= 0) {
        return 'partial';
      }
    }
    return 'miss';
  }

  // 手打单空校验（比全文检索更聚焦于该空输入值）
  function checkSingleTypedBlank(userVal, targetKw) {
    var u = normalizeCompare(userVal);
    if (!u) return 'miss';
    var t = normalizeCompare(targetKw);
    if (u === t) return 'exact';
    var tNoParen = normalizeCompare(String(targetKw).replace(/（[^）]*）|\([^)]*\)/g, ''));
    if (tNoParen && u === tNoParen) return 'exact';
    // 若用户多打了外围字或命中并列词之一
    var res = matchKeywordInText(targetKw, u);
    if (res === 'exact') return 'exact';
    if (t.indexOf(u) >= 0 && u.length >= Math.max(2, Math.ceil(t.length * 0.65))) return 'partial';
    return res;
  }

  // 白纸全默写双层智能阅卷引擎
  function evaluateFullDictation(es, userText) {
    var cleanUser = String(userText || '').trim();
    var normUser = normalizeCompare(cleanUser);
    var parsed = parseEssayTokens(es.answer);

    // 去重采分词列表
    var uniqKws = [];
    parsed.blanks.forEach(function (b) {
      if (uniqKws.indexOf(b) < 0) uniqKws.push(b);
    });

    var details = uniqKws.map(function (kw) {
      return { kw: kw, status: matchKeywordInText(kw, normUser) };
    });

    var exactList = details.filter(function (d) { return d.status === 'exact'; }).map(function (d) { return d.kw; });
    var partialList = details.filter(function (d) { return d.status === 'partial'; }).map(function (d) { return d.kw; });
    var missList = details.filter(function (d) { return d.status === 'miss'; }).map(function (d) { return d.kw; });

    var kwTotal = Math.max(1, uniqKws.length);
    var kwWeighted = (exactList.length + partialList.length * 0.6) / kwTotal;

    // 第二层：全句双字词根结构覆盖率（防止无挖空句子完全没写）
    var refClean = normalizeCompare(stripCleanText(es.answer));
    var refGrams = [];
    for (var i = 0; i < refClean.length - 1; i += 2) {
      refGrams.push(refClean.slice(i, i + 2));
    }
    var covHits = refGrams.filter(function (g) { return normUser.indexOf(g) >= 0; }).length;
    var covRatio = refGrams.length ? Math.min(1, (covHits / refGrams.length) * 1.18) : kwWeighted;

    var finalPct = Math.round((kwWeighted * 0.76 + covRatio * 0.24) * 100);
    if (!normUser) finalPct = 0;
    else if (missList.length === 0 && partialList.length === 0 && covRatio >= 0.65) finalPct = Math.max(finalPct, 96);
    finalPct = Math.max(0, Math.min(100, finalPct));

    return {
      scorePct: finalPct,
      details: details,
      exact: exactList,
      partial: partialList,
      miss: missList,
      charCount: cleanUser.replace(/\s+/g, '').length,
      refCharCount: stripCleanText(es.answer).replace(/\s+/g, '').length
    };
  }

  // 检查课程是否包含特定优先级元数据（如马原的 2小时极简冲刺、矛盾核心与老师重点）
  function getCourseScopeOptions(course) {
    syncDefaultScopeForCourse(course);
    var essays = (course && course.essays) || [];
    var sprintItems = getSprintItems(course);
    var st = ensureReciteBuckets(course.id);
    var mast = st.masteredEssays[course.id];
    var star = st.starredEssays[course.id];

    var hasContra = essays.some(function (e) { return e.priority === 'contradiction'; });
    var hasCore = essays.some(function (e) { return e.priority === 'contradiction' || e.priority === 'core' || e.priority === 'high'; });

    var scopeLabels = (course && course.reciteScopeLabels) || {};
    var opts = [];
    if (sprintItems.length) {
      var spDone = sprintItems.filter(function (e) { return !!mast[e.id]; }).length;
      var spLbl = (course.sprintDeck && course.sprintDeck.tabLabel) || '⚡ 2小时极简冲刺';
      opts.push({ id: 'sprint', label: spLbl + ' (' + spDone + '/' + sprintItems.length + ')', isSprint: true });
    }
    opts.push({ id: 'all', label: (sprintItems.length ? (scopeLabels.all || '全部完整母题') + ' (' : '全部 (') + essays.length + ')' });
    if (hasContra) {
      var cCnt = essays.filter(function (e) { return e.priority === 'contradiction'; }).length;
      opts.push({ id: 'contradiction', label: (scopeLabels.contradiction || '🔥 矛盾靶心') + ' (' + cCnt + ')' });
    }
    var ch12Cnt = essays.filter(function (e) { return e.priority === 'contradiction' || e.priority === 'core'; }).length;
    if (!scopeLabels.hideCh12 && hasContra && ch12Cnt > 0 && essays.some(function (e) { return e.priority === 'high'; })) {
      opts.push({ id: 'ch12', label: (scopeLabels.ch12 || '📘 一二章') + ' (' + ch12Cnt + ')' });
    }
    if (hasCore && !scopeLabels.hideCore) {
      var kCnt = essays.filter(function (e) { return e.priority === 'contradiction' || e.priority === 'core' || e.priority === 'high'; }).length;
      opts.push({ id: 'core', label: (scopeLabels.core || '🎯 老师重点') + ' (' + kCnt + ')' });
    }
    if (scopeFilter.indexOf('lesson:') === 0) {
      var lid = scopeFilter.slice(7);
      var lCnt = essays.filter(function (e) { return e.lessonId === lid; }).length;
      var lObj = (course.lessons || []).find(function (l) { return l.id === lid; });
      var shortL = lObj ? lObj.title.split('：')[0] : '本讲';
      opts.push({ id: scopeFilter, label: '📖 ' + shortL + ' (' + lCnt + ')' });
    }
    var todoCnt = essays.filter(function (e) { return !mast[e.id]; }).length;
    var starCnt = getAllReciteItems(course).filter(function (e) { return !!star[e.id]; }).length;
    var doneCnt = essays.length - todoCnt;
    opts.push({ id: 'todo', label: '待背熟 (' + todoCnt + ')' });
    if (starCnt > 0 || scopeFilter === 'starred') {
      opts.push({ id: 'starred', label: '★ 重点收藏 (' + starCnt + ')' });
    }
    opts.push({ id: 'done', label: '✓ 已背熟 (' + doneCnt + ')' });
    return opts;
  }

  function getFilteredEssays(course) {
    syncDefaultScopeForCourse(course);
    var essays = (course && course.essays) || [];
    var sprintItems = getSprintItems(course);
    var st = ensureReciteBuckets(course.id);
    var mast = st.masteredEssays[course.id];
    var star = st.starredEssays[course.id];
    var q = searchQuery.trim().toLowerCase();

    // 专属「⚡ 2小时极简冲刺」卡组（14 张最短按点默写卡）
    if (scopeFilter === 'sprint' && sprintItems.length) {
      return sprintItems.filter(function (e) {
        if (sprintSub !== 'all' && e.sprintGroup !== sprintSub) return false;
        if (q) {
          var h = (e.title + ' ' + (e.chapter || '') + ' ' + (e.mnemonic || '') + ' ' + stripCleanText(e.answer)).toLowerCase();
          if (h.indexOf(q) < 0) return false;
        }
        return true;
      });
    }

    // 若当前 filter 在本科目不存在（如从马原切到计网），自动回退到 all
    if ((scopeFilter === 'contradiction' || scopeFilter === 'core' || scopeFilter === 'ch12') &&
        !essays.some(function (e) { return !!e.priority; })) {
      scopeFilter = 'all';
    }
    if (scopeFilter.indexOf('lesson:') === 0) {
      var lid = scopeFilter.slice(7);
      if (!essays.some(function (e) { return e.lessonId === lid; })) {
        scopeFilter = 'all';
      }
    }

    var baseList = scopeFilter === 'starred' ? getAllReciteItems(course) : essays;
    return baseList.filter(function (e) {
      if (scopeFilter === 'contradiction' && e.priority !== 'contradiction') return false;
      if (scopeFilter === 'core' && e.priority !== 'contradiction' && e.priority !== 'core' && e.priority !== 'high') return false;
      if (scopeFilter === 'ch12' && e.priority !== 'contradiction' && e.priority !== 'core') return false;
      if (scopeFilter.indexOf('lesson:') === 0 && e.lessonId !== scopeFilter.slice(7)) return false;
      if (scopeFilter === 'todo' && mast[e.id]) return false;
      if (scopeFilter === 'done' && !mast[e.id]) return false;
      if (scopeFilter === 'starred' && !star[e.id]) return false;
      if (q) {
        var hay = (e.title + ' ' + (e.chapter || '') + ' ' + (e.mnemonic || '') + ' ' + stripCleanText(e.answer)).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function resolveActiveEssay(course, filtered) {
    if (!filtered.length) return null;
    var found = filtered.find(function (e) { return e.id === curEssayId; });
    if (found) return found;
    var st = ensureReciteBuckets(course.id);
    var mast = st.masteredEssays[course.id];
    var firstTodo = filtered.find(function (e) { return !mast[e.id]; });
    var pick = firstTodo || filtered[0];
    curEssayId = pick.id;
    return pick;
  }

  // 智能抽下一道最该背的题（优先：老师重点未背熟 > 薄弱低分 > 普通未背熟 > 随机）
  function pickSmartNextEssay(course, filtered, excludeId) {
    var pool = filtered.length > 1
      ? filtered.filter(function (e) { return e.id !== excludeId; })
      : filtered.slice();
    if (!pool.length) return null;
    var st = ensureReciteBuckets(course.id);
    var mast = st.masteredEssays[course.id];
    var star = st.starredEssays[course.id];
    var rStats = st.reciteStats[course.id];

    var scored = pool.map(function (e) {
      var w = 10;
      if (!mast[e.id]) w += 40;
      if (e.priority === 'contradiction') w += 32;
      else if (e.priority === 'core') w += 22;
      else if (e.priority === 'high') w += 14;
      if (star[e.id]) w += 18;
      var rs = rStats[e.id];
      if (rs && rs.weak) w += 25;
      if (rs && typeof rs.bestScore === 'number' && rs.bestScore < 80) w += 16;
      w += Math.random() * 14;
      return { e: e, w: w };
    }).sort(function (a, b) { return b.w - a.w; });

    return scored[0].e;
  }

  // 语音朗读助背（原生 Web Speech API，零外部依赖）
  function stopTts() {
    activeTtsId = null;
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function toggleTts(es) {
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      toast('当前浏览器不支持离线语音朗读');
      return;
    }
    if (activeTtsId === es.id) {
      stopTts();
      refreshStudioDom();
      return;
    }
    stopTts();
    var text = es.title + '。' +
      (es.mnemonic ? ('记忆口诀：' + es.mnemonic + '。') : '') +
      '标准答案：' + stripCleanText(es.answer);
    try {
      var utter = new window.SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 1.12;
      activeTtsId = es.id;
      utter.onend = function () {
        if (activeTtsId === es.id) {
          activeTtsId = null;
          refreshStudioDom();
        }
      };
      utter.onerror = function () {
        activeTtsId = null;
      };
      window.speechSynthesis.speak(utter);
      toast('🔊 正在语音朗读助背（再次点击可停止）');
      refreshStudioDom();
    } catch (e) {
      activeTtsId = null;
      toast('语音启动失败');
    }
  }

  // 构建交互挖空词卡池（正确词打乱 + 同科目智能干扰词）
  function getClozeSession(course, es) {
    var key = course.id + ':' + es.id;
    var parsed = parseEssayTokens(es.answer);
    var cur = clozeSessions[key];
    if (cur && cur.blankCount === parsed.blanks.length) return cur;

    // 组建词卡池：本道题所有挖空 + 最多 2 个同科目其他题目的短关键词作干扰
    var chips = parsed.blanks.map(function (txt, idx) {
      return { id: 'ans-' + idx, text: txt, isDistractor: false };
    });

    var otherPool = [];
    var distractorSrc = (scopeFilter === 'sprint' && getSprintItems(course).length) ? getSprintItems(course) : (course.essays || []);
    distractorSrc.forEach(function (other) {
      if (other.id === es.id) return;
      parseEssayTokens(other.answer).blanks.forEach(function (b) {
        if (b.length <= 14 && parsed.blanks.indexOf(b) < 0 && otherPool.indexOf(b) < 0) {
          otherPool.push(b);
        }
      });
    });
    for (var i = otherPool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = otherPool[i]; otherPool[i] = otherPool[j]; otherPool[j] = tmp;
    }
    var distCount = parsed.blanks.length <= 8 ? Math.min(2, otherPool.length) : Math.min(1, otherPool.length);
    for (var d = 0; d < distCount; d++) {
      chips.push({ id: 'dist-' + d, text: otherPool[d], isDistractor: true });
    }
    // 洗牌
    for (var k = chips.length - 1; k > 0; k--) {
      var r = Math.floor(Math.random() * (k + 1));
      var t = chips[k]; chips[k] = chips[r]; chips[r] = t;
    }

    var session = {
      blankCount: parsed.blanks.length,
      blanks: parsed.blanks,
      chips: chips,
      chipSlots: parsed.blanks.map(function () { return null; }), // chipIdx
      activeSlot: 0,
      typedVals: parsed.blanks.map(function () { return ''; }),
      peekRevealed: {}, // { idx: true }
      showMnemonic: false,
      checked: false,
      results: [] // ['exact'|'partial'|'miss']
    };
    clozeSessions[key] = session;
    return session;
  }

  function getSkeletonSession(course, es) {
    var key = course.id + ':' + es.id;
    var steps = splitIntoSkeletonSteps(es.answer);
    var cur = skeletonSessions[key];
    if (cur && cur.stepCount === steps.length) return cur;
    var session = {
      stepCount: steps.length,
      revealed: {}, // { stepIdx: true }
      marks: {},    // { stepIdx: 'ok' | 'weak' }
      showMnemonic: true
    };
    skeletonSessions[key] = session;
    return session;
  }

  function getDictateSession(course, es) {
    var key = course.id + ':' + es.id;
    if (!dictateSessions[key]) {
      dictateSessions[key] = {
        text: '',
        showMnemonic: false,
        showFirstCharCue: false,
        submitted: false,
        result: null,
        retypeText: '',
        startedAt: Date.now(),
        elapsedSec: 0
      };
    }
    return dictateSessions[key];
  }

  function syncDictateTimer(course, es) {
    if (dictateTimerId) {
      clearInterval(dictateTimerId);
      dictateTimerId = null;
    }
    if (studioMode !== 'dictate' || !course || !es) return;
    var ds = getDictateSession(course, es);
    if (ds.submitted) return;
    dictateTimerId = setInterval(function () {
      var el = document.getElementById('recite-dictate-timer');
      if (!el) {
        clearInterval(dictateTimerId);
        dictateTimerId = null;
        return;
      }
      ds.elapsedSec += 1;
      var mm = String(Math.floor(ds.elapsedSec / 60)).padStart(2, '0');
      var ss = String(ds.elapsedSec % 60).padStart(2, '0');
      el.textContent = mm + ':' + ss;
    }, 1000);
  }

  // 双向同步：短卡（含 syncEssayId）与对应完整简答共享已背熟状态，确保首页与核对表进度一致
  function setEssayMastery(course, essayId, flag) {
    if (!course || !essayId) return;
    var st = ensureReciteBuckets(course.id);
    var mast = st.masteredEssays[course.id];
    mast[essayId] = !!flag;
    getSprintItems(course).forEach(function (sp) {
      if (sp.id === essayId && sp.syncEssayId) {
        mast[sp.syncEssayId] = !!flag;
      } else if (sp.syncEssayId === essayId) {
        mast[sp.id] = !!flag;
      }
    });
  }

  function recordReciteOutcome(course, es, scorePct, markMastered, isWeak) {
    var st = ensureReciteBuckets(course.id);
    var rec = st.reciteStats[course.id][es.id] || { bestScore: 0, attempts: 0, lastMode: studioMode, weak: false };
    rec.attempts = (rec.attempts || 0) + 1;
    rec.lastMode = studioMode;
    if (typeof scorePct === 'number') {
      rec.bestScore = Math.max(rec.bestScore || 0, scorePct);
    }
    rec.weak = !!isWeak;
    st.reciteStats[course.id][es.id] = rec;

    if (markMastered === true) {
      setEssayMastery(course, es.id, true);
      rec.weak = false;
    } else if (markMastered === false) {
      setEssayMastery(course, es.id, false);
    }
    if (typeof ES.logActivity === 'function') ES.logActivity(2);
    else saveState();
  }

  // ================= 视图构建 =================
  function renderPriorityBadge(es) {
    if (es.priorityLabel) {
      var bCls = es.priority === 'contradiction' ? 'badge-danger' : (es.priority === 'core' ? 'badge-warn' : 'badge-ok');
      return '<span class="badge ' + bCls + ' recite-prio-badge">' + esc(es.priorityLabel) + (es.points ? ' · ' + esc(es.points) : '') + '</span>';
    }
    if (es.priority === 'contradiction') {
      return '<span class="badge badge-danger recite-prio-badge">🔥 34分矛盾靶心' + (es.points ? ' · ' + esc(es.points) : '') + '</span>';
    }
    if (es.priority === 'core') {
      return '<span class="badge badge-warn recite-prio-badge">🎯 一二章40分核心' + (es.points ? ' · ' + esc(es.points) : '') + '</span>';
    }
    if (es.priority === 'high') {
      return '<span class="badge badge-ok recite-prio-badge">⭐ 第三章联考重点' + (es.points ? ' · ' + esc(es.points) : '') + '</span>';
    }
    if (es.chapter) {
      return '<span class="badge">' + esc(es.chapter) + (es.points ? ' · ' + esc(es.points) : '') + '</span>';
    }
    return '<span class="badge">核心必背</span>';
  }

  function renderStudioView(course) {
    if (!course) return '<div class="card">课程加载中…</div>';
    var essays = course.essays || [];
    if (!essays.length) {
      return '<div class="card" style="text-align:center;padding:32px 18px;"><h3>本科目暂无简答背诵题库</h3></div>';
    }

    var st = ensureReciteBuckets(course.id);
    var mast = st.masteredEssays[course.id];
    var star = st.starredEssays[course.id];
    var rStats = st.reciteStats[course.id];

    var scopeOpts = getCourseScopeOptions(course);
    var hasLast10 = !!(course.last10Min && Array.isArray(course.last10Min.sections) && course.last10Min.sections.length);
    if (!hasLast10 && studioMode === 'last10') studioMode = 'cloze';
    var sprintItems = getSprintItems(course);
    var isSprintMode = scopeFilter === 'sprint' && sprintItems.length > 0;
    var progressPool = isSprintMode ? sprintItems : essays;
    var doneTotal = progressPool.filter(function (e) { return !!mast[e.id]; }).length;
    var pct = Math.round((doneTotal / Math.max(1, progressPool.length)) * 100);
    var filtered = getFilteredEssays(course);
    var activeEs = resolveActiveEssay(course, filtered);

    var html = '<div id="recite-studio-root">';

    // 考前 10 分钟手机一屏救命速看专页（零干扰、大字号、点词自查）
    if (studioMode === 'last10' && hasLast10) {
      html += renderLast10Mode(course);
      html += '</div>';
      return html;
    }

    // 1. 顶部驾驶舱：模式分段切换 + 范围筛选 + 掌握进度
    var l10Cfg = course.last10Min || {};
    var spCfg = course.sprintDeck || {};
    html += '<div class="card recite-header-card">' +
      (hasLast10 ? (
        '<button type="button" class="last10-entry-banner is-compact" data-recite-mode="last10">' +
          '<span class="last10-entry-left">' +
            '<span class="last10-entry-title">' + esc(l10Cfg.bannerTitle || '🚨 考前 10 分钟救命速看（手机一屏全览）') + '</span>' +
            '<span class="last10-entry-sub">' + esc(l10Cfg.bannerSub || '矛盾三剑客 · 简答6句 · 判断6大坑 · 大题套话') + '</span>' +
          '</span>' +
          '<span class="last10-entry-go">秒看 →</span>' +
        '</button>'
      ) : '') +
      '<div class="recite-top-bar">' +
        '<div>' +
          '<div class="recite-title-row">' +
            '<h2 class="recite-main-title">' + esc(isSprintMode ? (spCfg.shortTitle || '⚡ 2小时极简冲刺背题舱') : '沉浸式简答背题舱') + '</h2>' +
            '<span class="badge ' + (doneTotal === progressPool.length ? 'badge-ok' : (isSprintMode ? 'badge-danger' : '')) + '">已背熟 ' + doneTotal + ' / ' + progressPool.length + ' (' + pct + '%)</span>' +
          '</div>' +
          '<p class="muted recite-sub-desc">' + (isSprintMode
            ? esc(spCfg.subtitle || '')
            : '先用「交互挖空」锁死采分词 → 再用「骨架唤醒」顺逻辑 → 最后「白纸全默写」考场级通关！') + '</p>' +
        '</div>' +
        '<button type="button" class="btn btn-soft btn-sm" id="btn-recite-smart-pick" title="按老师重点与薄弱度智能抽题">🎲 智能抽背</button>' +
      '</div>' +
      '<div class="essay-progress-track" style="margin:8px 0 12px;"><div class="essay-progress-fill" style="width:' + pct + '%;"></div></div>' +

      // 四大核心背诵模式切换器（Refract 分段胶囊）
      '<div class="recite-mode-grid" role="tablist" aria-label="背诵模式切换">' +
        '<button type="button" role="tab" aria-selected="' + (studioMode === 'cloze') + '" class="recite-mode-tab ' + (studioMode === 'cloze' ? 'active' : '') + '" data-recite-mode="cloze">' +
          '<span class="rm-label">🧩 交互挖空</span><span class="rm-sub">选词 / 手打填空</span>' +
        '</button>' +
        '<button type="button" role="tab" aria-selected="' + (studioMode === 'skeleton') + '" class="recite-mode-tab ' + (studioMode === 'skeleton' ? 'active' : '') + '" data-recite-mode="skeleton">' +
          '<span class="rm-label">🦴 骨架唤醒</span><span class="rm-sub">首字提示逐条背</span>' +
        '</button>' +
        '<button type="button" role="tab" aria-selected="' + (studioMode === 'dictate') + '" class="recite-mode-tab ' + (studioMode === 'dictate' ? 'active' : '') + '" data-recite-mode="dictate">' +
          '<span class="rm-label">✍️ 白纸全默写</span><span class="rm-sub">只给题·智能阅卷</span>' +
        '</button>' +
        '<button type="button" role="tab" aria-selected="' + (studioMode === 'sheet') + '" class="recite-mode-tab ' + (studioMode === 'sheet' ? 'active' : '') + '" data-recite-mode="sheet">' +
          '<span class="rm-label">📑 分级清单</span><span class="rm-sub">一镜全览·4档遮盖</span>' +
        '</button>' +
      '</div>' +

      // 范围筛选胶囊条
      '<div class="recite-scope-row">' +
        '<div class="pill-tabs" style="margin-bottom:0;padding-bottom:2px;">' +
          scopeOpts.map(function (op) {
            return '<button type="button" class="pill-tab ' + (op.isSprint ? 'is-sprint ' : '') + (scopeFilter === op.id ? 'active' : '') + '" data-recite-scope="' + esc(op.id) + '">' + esc(op.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      (isSprintMode ? (
        '<div class="recite-sprint-bar">' +
          '<div class="recite-sprint-subpills">' +
            (course.sprintDeck.groups || []).map(function (g) {
              return '<button type="button" class="recite-sub-pill ' + (sprintSub === g.id ? 'active' : '') + '" data-sprint-sub="' + esc(g.id) + '">' + esc(g.label) + '</button>';
            }).join('') +
          '</div>' +
          (spCfg.templateHtml
            ? '<button type="button" class="mini-btn" id="btn-sprint-tpl">' + esc(showSprintTemplate ? (spCfg.templateHideLabel || '🙈 收起34分套话') : (spCfg.templateBtnLabel || '🎯 34分分析题4步套话')) + '</button>'
            : '') +
        '</div>' +
        (showSprintTemplate && spCfg.templateHtml
          ? '<div class="recite-sprint-tpl">' + spCfg.templateHtml + '</div>'
          : '')
      ) : '') +
    '</div>';

    if (!filtered.length) {
      html += '<div class="card" style="text-align:center;padding:30px 18px;">' +
        '<div style="font-size:32px;margin-bottom:6px;">🎉</div>' +
        '<h3 style="margin:0 0 6px;">当前筛选范围内已没有待背题目！</h3>' +
        '<p class="muted" style="margin:0 0 14px;">可以切换到「全部」或开启「白纸全默写」进行考前终极抽查。</p>' +
        '<button type="button" class="btn btn-primary btn-sm" data-recite-scope="' + (sprintItems.length ? 'sprint' : 'all') + '">' + (sprintItems.length ? ('回到极简冲刺全部 ' + sprintItems.length + ' 题') : '查看全部简答题') + '</button>' +
      '</div></div>';
      return html;
    }

    // 2. 分模式主体渲染
    if (studioMode === 'sheet') {
      html += renderSheetMode(course, filtered, mast, star, rStats);
    } else if (activeEs) {
      html += renderQuestionStrip(course, progressPool, filtered, activeEs, mast, star, rStats);
      if (studioMode === 'cloze') {
        html += renderClozeMode(course, activeEs, filtered, mast, star, rStats);
      } else if (studioMode === 'skeleton') {
        html += renderSkeletonMode(course, activeEs, filtered, mast, star, rStats);
      } else if (studioMode === 'dictate') {
        html += renderDictateMode(course, activeEs, filtered, mast, star, rStats);
      }
    }

    html += '</div>';
    return html;
  }

  // 单题模式顶部题号快速跳转条
  function renderQuestionStrip(course, allEssays, filtered, activeEs, mast, star, rStats) {
    var curPos = filtered.findIndex(function (e) { return e.id === activeEs.id; });
    var html = '<div class="recite-q-strip" aria-label="题目快速切换">';
    filtered.forEach(function (e, idx) {
      var globalIdx = allEssays.findIndex(function (x) { return x.id === e.id; });
      var isAct = e.id === activeEs.id;
      var isDone = !!mast[e.id];
      var isStar = !!star[e.id];
      var isWeak = rStats[e.id] && rStats[e.id].weak;
      var shortT = String(e.title || '').replace(/^[^：:]+[：:]\s*/, '');
      if (shortT.length > 10) shortT = shortT.slice(0, 10) + '…';
      html += '<button type="button" class="recite-q-pill' +
        (isAct ? ' active' : '') +
        (isDone ? ' done' : '') +
        (isWeak ? ' weak' : '') +
        '" data-recite-pick="' + esc(e.id) + '" title="' + esc(e.title) + '">' +
        '<span class="rqp-num">' + (isDone ? '✓' : String(globalIdx + 1).padStart(2, '0')) + '</span>' +
        '<span class="rqp-txt">' + (isStar ? '★ ' : '') + esc(shortT) + '</span>' +
      '</button>';
    });
    html += '<span class="recite-q-pos muted mono">' + (curPos + 1) + '/' + filtered.length + '</span>';
    html += '</div>';
    return html;
  }

  // 单题公共头部（题干 + 重点徽标 + 收藏 + 语音听背 + 问 AI）
  function renderSingleCardHeader(course, es, mast, star, rStats, extraRightHtml) {
    var isDone = !!mast[es.id];
    var isStar = !!star[es.id];
    var isSpeaking = activeTtsId === es.id;
    var rs = rStats[es.id];

    return '<div class="recite-card-top">' +
      '<div class="recite-badges-wrap">' +
        renderPriorityBadge(es) +
        (isDone ? '<span class="badge badge-ok">✓ 已背熟</span>' : '') +
        (rs && rs.bestScore ? '<span class="badge">最高默写 ' + rs.bestScore + '%</span>' : '') +
      '</div>' +
      '<div class="recite-tool-btns">' +
        (extraRightHtml || '') +
        '<button type="button" class="mini-btn' + (isStar ? ' is-starred' : '') + '" data-recite-star="' + esc(es.id) + '" title="加入重点收藏">' + (isStar ? '★ 已收藏' : '☆ 收藏') + '</button>' +
        '<button type="button" class="mini-btn' + (isSpeaking ? ' is-speaking' : '') + '" data-recite-tts="' + esc(es.id) + '" title="语音朗读助背">' + (isSpeaking ? '⏹ 停止' : '🔊 听背') + '</button>' +
        '<button type="button" class="mini-btn" data-recite-ai="' + esc(es.id) + '" title="让 AI 助教变式追问或助记">✨ 问AI</button>' +
      '</div>' +
    '</div>' +
    '<h3 class="recite-question-title">' + esc(es.title) + '</h3>';
  }

  // 单题公共底部掌握度自评与翻题栏
  function renderMasteryFooter(es, mast) {
    var isDone = !!mast[es.id];
    return '<div class="recite-mastery-bar">' +
      '<div class="recite-rate-group">' +
        '<button type="button" class="btn btn-outline btn-sm recite-rate-btn weak" data-recite-rate="weak">😖 还不熟 · 稍后重抽</button>' +
        '<button type="button" class="btn btn-soft btn-sm recite-rate-btn good" data-recite-rate="good">🤔 大体背出 · 下一题</button>' +
        '<button type="button" class="btn ' + (isDone ? 'btn-success' : 'btn-primary') + ' btn-sm recite-rate-btn master" data-recite-rate="master">' + (isDone ? '👑 已滚瓜烂熟 · 下一题 →' : '👑 滚瓜烂熟 · 标记背熟 →') + '</button>' +
      '</div>' +
      '<div class="recite-nav-mini">' +
        '<button type="button" class="mini-btn" id="btn-recite-prev" title="快捷键 ←">← 上一题</button>' +
        '<button type="button" class="mini-btn" id="btn-recite-next" title="快捷键 →">下一题 →</button>' +
      '</div>' +
    '</div>';
  }

  // ==================== 模式 1：🧩 交互挖空闯关 ====================
  function renderClozeMode(course, es, filtered, mast, star, rStats) {
    var sess = getClozeSession(course, es);
    var parsed = parseEssayTokens(es.answer);

    var styleSwitch = '<div class="recite-submode-pills">' +
      '<button type="button" class="recite-sub-pill ' + (clozeStyle === 'chips' ? 'active' : '') + '" data-cloze-style="chips">⚡ 词卡点选</button>' +
      '<button type="button" class="recite-sub-pill ' + (clozeStyle === 'typing' ? 'active' : '') + '" data-cloze-style="typing">⌨️ 手打填空</button>' +
      '<button type="button" class="recite-sub-pill ' + (clozeStyle === 'peek' ? 'active' : '') + '" data-cloze-style="peek">🙈 遮罩盲背</button>' +
    '</div>';

    var html = '<div class="card recite-stage-card" data-enter-scope="1">' +
      renderSingleCardHeader(course, es, mast, star, rStats, '') +
      '<div class="recite-bar-between">' +
        styleSwitch +
        (es.mnemonic ? '<button type="button" class="mini-btn" id="btn-cloze-mnemonic">' + (sess.showMnemonic ? '🙈 隐藏口诀' : '💡 看记忆口诀') + '</button>' : '') +
      '</div>' +
      (sess.showMnemonic && es.mnemonic ? '<div class="essay-mnemonic" style="margin-top:8px;"><span class="essay-mnemonic-tag">口诀</span><span>' + esc(es.mnemonic) + '</span></div>' : '');

    // 构建挖空正文
    var bodyHtml = parsed.tokens.map(function (tk) {
      if (tk.type === 'html') return formatRichSegment(course, tk.html);
      var i = tk.index;
      var kw = tk.text;

      if (clozeStyle === 'peek') {
        var rev = !!sess.peekRevealed[i];
        return '<span class="cloze ' + (rev ? '' : 'masked') + '" data-recite-peek="' + i + '" title="点击或按空格逐个揭开">' + formatInlineKeyword(course, kw) + '</span>';
      }

      if (clozeStyle === 'chips') {
        var cIdx = sess.chipSlots[i];
        var chipObj = (cIdx !== null && cIdx !== undefined) ? sess.chips[cIdx] : null;
        var isActive = !sess.checked && sess.activeSlot === i;
        var cls = 'recite-slot';
        if (isActive) cls += ' active';
        if (chipObj) cls += ' filled';
        if (sess.checked) {
          cls += (sess.results[i] === 'exact') ? ' is-correct' : ' is-wrong';
        }
        var label = chipObj ? formatInlineKeyword(course, chipObj.text) : ('空 ' + (i + 1));
        var corrTip = (sess.checked && sess.results[i] !== 'exact')
          ? ' <span class="recite-slot-ans">→ ' + formatInlineKeyword(course, kw) + '</span>'
          : '';
        return '<button type="button" class="' + cls + '" data-recite-slot="' + i + '">' +
          '<span class="recite-slot-idx">' + (i + 1) + '</span>' +
          '<span>' + label + '</span>' +
        '</button>' + corrTip;
      }

      // typing 手打填空
      var val = sess.typedVals[i] || '';
      var widthCh = Math.max(5, Math.min(22, kw.length + 2));
      var tCls = 'recite-inline-input';
      if (sess.checked) {
        tCls += sess.results[i] === 'exact' ? ' is-correct' : (sess.results[i] === 'partial' ? ' is-partial' : ' is-wrong');
      }
      var hintAttr = '空' + (i + 1) + ' (' + kw.length + '字)';
      var afterAns = (sess.checked && sess.results[i] !== 'exact')
        ? '<span class="recite-slot-ans">正解：' + formatInlineKeyword(course, kw) + '</span>'
        : '';
      return '<span class="recite-input-wrap">' +
        '<input type="text" class="' + tCls + '" data-recite-input="' + i + '" data-no-enter-jump="1" enterkeyhint="' + (i < sess.blankCount - 1 ? 'next' : 'done') + '" value="' + esc(val) + '"' +
        (sess.checked ? ' readonly' : '') +
        ' placeholder="' + esc(hintAttr) + '" style="width:' + (widthCh * 1.05 + 1.6).toFixed(1) + 'em;" autocomplete="off" />' +
        afterAns +
      '</span>';
    }).join('');

    html += '<div class="recite-passage">' + formatPointLinesHtml(bodyHtml) + '</div>';

    // 子模式专属操作区
    if (clozeStyle === 'chips') {
      if (!sess.checked) {
        var usedSet = {};
        sess.chipSlots.forEach(function (ci) { if (ci !== null && ci !== undefined) usedSet[ci] = true; });
        var remainCnt = sess.chipSlots.filter(function (ci) { return ci === null || ci === undefined; }).length;
        var activeNum = Math.min(sess.blankCount, Math.max(1, (sess.activeSlot || 0) + 1));
        html += '<div class="recite-chip-tray">' +
          '<div class="recite-tray-bar">' +
            '<div class="recite-tray-head muted">' +
              (remainCnt > 0
                ? '当前待填：<strong>空 ' + activeNum + '</strong>（剩 ' + remainCnt + ' 空，选完自动跳下一空；点已填空可撤回）'
                : '全部空位已填满，可直接核对或点击上方空位微调') +
            '</div>' +
            (remainCnt > 0 ? '<button type="button" class="mini-btn" id="btn-recite-goto-slot">↑ 回到空 ' + activeNum + '</button>' : '') +
          '</div>' +
          '<div class="recite-chips-wrap">' +
            sess.chips.map(function (ch, cIdx) {
              var used = !!usedSet[cIdx];
              return '<button type="button" class="word-chip' + (used ? ' used' : '') + '" data-recite-chip="' + cIdx + '"' + (used ? ' disabled' : '') + '>' +
                (cIdx < 9 ? '<span class="recite-chip-key">' + (cIdx + 1) + '</span>' : '') +
                formatInlineKeyword(course, ch.text) +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="btn-row" style="margin-top:10px;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-recite-cloze-check">✓ 核对全部填空</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-recite-cloze-reset">清空重填</button>' +
          '</div>' +
        '</div>';
      }
    } else if (clozeStyle === 'typing') {
      if (!sess.checked) {
        html += '<div class="btn-row" style="margin-top:12px;">' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-recite-cloze-check">✓ 提交批改手打填空 (Enter)</button>' +
          '<button type="button" class="btn btn-soft btn-sm" id="btn-recite-type-hint">💡 提示当前空首字</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-recite-cloze-reset">清空重打</button>' +
        '</div>';
      }
    } else {
      // peek 遮罩盲背控制栏
      var revCnt = Object.keys(sess.peekRevealed).filter(function (k) { return sess.peekRevealed[k]; }).length;
      html += '<div class="btn-row" style="margin-top:12px;">' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-peek-step">👀 逐个揭晓下一空 (' + revCnt + '/' + sess.blankCount + ' · Space)</button>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-peek-all">' + (revCnt >= sess.blankCount ? '🙈 重新全部遮盖' : '📖 一次性全部展开') + '</button>' +
      '</div>';
    }

    // 批改反馈面板（chips / typing）
    if (sess.checked && clozeStyle !== 'peek') {
      var exactCnt = sess.results.filter(function (r) { return r === 'exact'; }).length;
      var partialCnt = sess.results.filter(function (r) { return r === 'partial'; }).length;
      var pctScore = Math.round(((exactCnt + partialCnt * 0.6) / Math.max(1, sess.blankCount)) * 100);
      var allRight = exactCnt === sess.blankCount;
      var hitDetail = partialCnt > 0
        ? ('精准命中 ' + exactCnt + ' · 近义 ' + partialCnt + ' / 共 ' + sess.blankCount + ' 空（得分率 ' + pctScore + '%）')
        : ('命中 ' + exactCnt + ' / ' + sess.blankCount + ' 空（得分率 ' + pctScore + '%）');
      html += '<div class="callout ' + (allRight ? 'exam' : (pctScore >= 70 ? 'analogy' : 'trap')) + '" style="margin-top:12px;">' +
        '<div class="callout-title">' +
          (allRight ? '🎉 满分全对！' + sess.blankCount + ' 个核心采分词一字不差！' : '📊 ' + hitDetail) +
        '</div>' +
        (es.scoringTip ? '<div style="font-size:13px;margin-top:4px;">💡 <strong>阅卷给分提示：</strong>' + esc(es.scoringTip) + '</div>' : '') +
        '<div class="btn-row" style="margin-top:8px;">' +
          (!allRight ? '<button type="button" class="btn btn-primary btn-sm" id="btn-recite-retry-wrong">↻ 只重填错空</button>' : '') +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-recite-cloze-reset">↻ 全部重做一遍</button>' +
          '<button type="button" class="btn btn-soft btn-sm" data-recite-mode="dictate">✍️ 进阶：去白纸全默写本题 →</button>' +
        '</div>' +
      '</div>';
    }

    html += renderMasteryFooter(es, mast) + '</div>';
    return html;
  }

  // ==================== 模式 2：🦴 骨架首字唤醒 ====================
  function renderSkeletonMode(course, es, filtered, mast, star, rStats) {
    var sess = getSkeletonSession(course, es);
    var steps = splitIntoSkeletonSteps(es.answer);
    var revCount = steps.filter(function (_, i) { return !!sess.revealed[i]; }).length;

    var html = '<div class="card recite-stage-card">' +
      renderSingleCardHeader(course, es, mast, star, rStats, '') +
      '<div class="recite-bar-between">' +
        '<span class="muted" style="font-size:13px;">对着每条「逻辑锚点 + 首字线索」先自己在心里背出全文，再点击或按 <kbd class="recite-kbd">Space</kbd> 逐条核对！</span>' +
        (es.mnemonic ? '<button type="button" class="mini-btn" id="btn-skel-mnemonic">' + (sess.showMnemonic ? '🙈 藏口诀' : '💡 看口诀') + '</button>' : '') +
      '</div>' +
      (sess.showMnemonic && es.mnemonic ? '<div class="essay-mnemonic" style="margin-top:8px;"><span class="essay-mnemonic-tag">口诀</span><span>' + esc(es.mnemonic) + '</span></div>' : '');

    html += '<div class="recite-skeleton-list">';
    steps.forEach(function (stStep, idx) {
      var isRev = !!sess.revealed[idx];
      var mark = sess.marks[idx] || '';
      var formattedStep = String(stStep.html).split(/(\[\[[\s\S]+?\]\])/g).map(function (seg) {
        if (!seg) return '';
        if (seg.slice(0, 2) === '[[' && seg.slice(-2) === ']]') {
          return '<span class="cloze">' + formatInlineKeyword(course, seg.slice(2, -2)) + '</span>';
        }
        return formatRichSegment(course, seg);
      }).join('');

      html += '<div class="recite-skel-item' + (isRev ? ' revealed' : '') + (mark === 'ok' ? ' mark-ok' : (mark === 'weak' ? ' mark-weak' : '')) + '">' +
        '<div class="recite-skel-head" data-skel-toggle="' + idx + '" role="button" tabindex="0">' +
          '<span class="recite-skel-num">' + (idx + 1) + '</span>' +
          '<div class="recite-skel-cue">' +
            '<strong>' + esc(stStep.anchor) + '</strong>' +
            (!isRev ? (
              '<span class="recite-skel-meta">（约 ' + stStep.charLen + ' 字' +
              (stStep.firstCharHints.length ? ' · 采分词首字：' + esc(stStep.firstCharHints.join(' / ')) : '') +
              '）</span>'
            ) : '') +
          '</div>' +
          '<span class="recite-skel-action">' + (isRev ? '收起' : '揭晓 ▾') + '</span>' +
        '</div>' +
        (isRev ? (
          '<div class="recite-skel-body">' +
            '<div class="recite-skel-text">' + formattedStep + '</div>' +
            '<div class="recite-skel-selfcheck">' +
              '<button type="button" class="mini-btn' + (mark === 'ok' ? ' is-done' : '') + '" data-skel-mark="' + idx + ':ok">✓ 这条背准了</button>' +
              '<button type="button" class="mini-btn' + (mark === 'weak' ? ' is-warn' : '') + '" data-skel-mark="' + idx + ':weak">⚠️ 刚才卡壳了</button>' +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>';
    });
    html += '</div>';

    html += '<div class="btn-row" style="margin-top:12px;">' +
      (revCount < steps.length
        ? '<button type="button" class="btn btn-primary btn-sm" id="btn-skel-next">👀 揭晓下一要点 (' + revCount + '/' + steps.length + ' · Space)</button>'
        : '<button type="button" class="btn btn-soft btn-sm" data-recite-mode="dictate">✍️ 骨架已顺！去白纸全默写终极通关 →</button>') +
      '<button type="button" class="btn btn-outline btn-sm" id="btn-skel-all">' + (revCount >= steps.length ? '🙈 全部合上重背' : '📖 展开全部要点') + '</button>' +
    '</div>';

    if (es.scoringTip && revCount >= steps.length) {
      html += '<div class="essay-scoring-tip" style="margin-top:10px;">💡 阅卷给分点：' + esc(es.scoringTip) + '</div>';
    }

    html += renderMasteryFooter(es, mast) + '</div>';
    return html;
  }

  // ==================== 模式 3：✍️ 白纸全默写 & 智能阅卷 ====================
  function renderDictateMode(course, es, filtered, mast, star, rStats) {
    var ds = getDictateSession(course, es);
    var parsed = parseEssayTokens(es.answer);
    var uniqKws = [];
    parsed.blanks.forEach(function (b) { if (uniqKws.indexOf(b) < 0) uniqKws.push(b); });

    var mm = String(Math.floor(ds.elapsedSec / 60)).padStart(2, '0');
    var ss = String(ds.elapsedSec % 60).padStart(2, '0');
    var timerBadge = '<span class="badge mono" id="recite-dictate-timer" title="本题默写用时">' + mm + ':' + ss + '</span>';

    var html = '<div class="card recite-stage-card">' +
      renderSingleCardHeader(course, es, mast, star, rStats, timerBadge) +
      '<div class="recite-dictate-rescue">' +
        '<span class="muted" style="font-size:12.8px;">考场真刀真枪：只看题目写出核心原理与方法论（支持手机键盘语音听写输入）</span>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          (es.mnemonic ? '<button type="button" class="mini-btn" id="btn-dictate-cue-mnem">' + (ds.showMnemonic ? '🙈 藏口诀' : '💡 卡壳偷看口诀') + '</button>' : '') +
          (uniqKws.length ? '<button type="button" class="mini-btn" id="btn-dictate-cue-first">' + (ds.showFirstCharCue ? '🙈 藏首字' : '🔑 提示 ' + uniqKws.length + ' 个采分词首字') + '</button>' : '') +
        '</div>' +
      '</div>';

    if (ds.showMnemonic && es.mnemonic) {
      html += '<div class="essay-mnemonic" style="margin-top:8px;"><span class="essay-mnemonic-tag">口诀救援</span><span>' + esc(es.mnemonic) + '</span></div>';
    }
    if (ds.showFirstCharCue && uniqKws.length) {
      var firstCues = uniqKws.map(function (kw, idx) {
        var cleanKw = kw.replace(/^[“"（(【\s]+/, '');
        return '<span class="recite-cue-chip">' + (idx + 1) + '. ' + esc(cleanKw.charAt(0)) + '…(' + kw.length + '字)</span>';
      }).join('');
      html += '<div class="recite-cue-box">' + firstCues + '</div>';
    }

    var charNow = String(ds.text || '').replace(/\s+/g, '').length;
    var refLen = stripCleanText(es.answer).replace(/\s+/g, '').length;

    html += '<div class="recite-paper-wrap">' +
      '<textarea id="recite-dictate-ta" class="recite-paper-ta" rows="6" data-no-enter-jump="1" placeholder="在这里直接默写答案（无需追求标点一模一样，写出关键采分术语与分点逻辑即可；按 Ctrl/⌘ + Enter 一键交卷批改）…">' + esc(ds.text) + '</textarea>' +
      '<div class="recite-paper-foot">' +
        '<span class="muted mono" id="recite-dictate-count">已写 ' + charNow + ' 字（标答约 ' + refLen + ' 字 · 含 ' + uniqKws.length + ' 个核心采分词）</span>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          (ds.text ? '<button type="button" class="btn btn-outline btn-sm" id="btn-dictate-clear">清空重写</button>' : '') +
          '<button type="button" class="btn btn-soft btn-sm" id="btn-dictate-ai-grade-top"' + (ds.aiLoading ? ' disabled' : '') + '>' + (ds.aiLoading ? '⏳ AI 逐点阅卷中…' : '🧑‍🏫 AI 按得分点精批') + '</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-dictate-submit">🎯 本地秒批 (⌘↵)</button>' +
        '</div>' +
      '</div>' +
    '</div>';

    if (ds.aiLoading) {
      html += '<div class="ai-live-grading-bar" style="margin-top:10px;"><span class="ai-live-dot"></span><span>🧑‍🏫 内置 AI 阅卷老师正在逐个得分点批改本题并同步至「我的考试」… 已生成 <strong id="recite-ai-live-chars">' + (ds.aiChars || 0) + '</strong> 字</span></div>';
    }

    if (ds.aiReport && ds.aiReport.itemGrade) {
      var agItem = ds.aiReport.itemGrade;
      var rbHtml = (ES.power && typeof ES.power.renderRubricBreakdownHtml === 'function')
        ? ES.power.renderRubricBreakdownHtml(agItem.rubricPoints)
        : '';
      html += '<div class="card score-q-card verdict-' + esc(agItem.verdict || 'partial') + '" style="margin-top:12px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<div>' +
            '<span class="badge badge-ok">✓ 已自动归档至「我的考试」</span> ' +
            '<strong style="font-size:15px;">🧑‍🏫 AI 阅卷老师按得分点批改单：' + ds.aiReport.score + ' / ' + ds.aiReport.maxScore + ' 分</strong>' +
          '</div>' +
          '<button type="button" class="btn btn-soft btn-sm" id="btn-dictate-go-myexams">📋 去「我的考试」看薄弱点与重点复习 →</button>' +
        '</div>' +
        rbHtml +
        (agItem.comment ? '<div class="score-ai-fb-line" style="margin-top:8px;"><strong>📝 老师总评：</strong>' + esc(agItem.comment) + '</div>' : '') +
        (agItem.suggestion ? '<div class="score-ai-fb-tip" style="margin-top:6px;">💡 提分建议：' + esc(agItem.suggestion) + '</div>' : '') +
      '</div>';
    }

    // 智能阅卷报告区
    if (ds.submitted && ds.result) {
      var r = ds.result;
      var toneCls = r.scorePct >= 82 ? 'exam' : (r.scorePct >= 58 ? 'analogy' : 'trap');
      var verdict = r.scorePct >= 88
        ? '🏆 考场学霸级！核心采分词几乎全中！'
        : (r.scorePct >= 68
          ? '👍 主干扎实！把下方标红漏词补齐就是满分！'
          : '💪 暴露出记忆盲区啦！对照下方红字马上敲一遍锁死它！');

      html += '<div class="recite-report-box">' +
        '<div class="callout ' + toneCls + '" style="margin:12px 0 10px;">' +
          '<div class="recite-score-banner">' +
            '<div>' +
              '<div class="callout-title" style="margin-bottom:2px;">' + verdict + '</div>' +
              '<div style="font-size:13px;">精准命中 <strong>' + r.exact.length + '</strong> · 近义命中 <strong>' + r.partial.length + '</strong> · 漏背 <strong>' + r.miss.length + '</strong>（共 ' + r.details.length + ' 个阅卷采分词）</div>' +
            '</div>' +
            '<div class="recite-big-score">' + r.scorePct + '<span>分</span></div>' +
          '</div>' +
        '</div>';

      // 采分词命中雷达胶囊
      html += '<div class="recite-kw-radar">' +
        r.details.map(function (d) {
          if (d.status === 'exact') {
            return '<span class="recite-kw-pill hit">✓ ' + formatInlineKeyword(course, d.kw) + '</span>';
          }
          if (d.status === 'partial') {
            return '<span class="recite-kw-pill partial">~ ' + formatInlineKeyword(course, d.kw) + '</span>';
          }
          return '<span class="recite-kw-pill miss">✗ ' + formatInlineKeyword(course, d.kw) + '</span>';
        }).join('') +
      '</div>';

      // 漏词肌肉记忆即时补敲槽
      var needFix = r.miss.concat(r.partial);
      if (needFix.length > 0) {
        var normRetype = normalizeCompare(ds.retypeText || '');
        var fixedCnt = needFix.filter(function (kw) { return matchKeywordInText(kw, normRetype) === 'exact'; }).length;
        html += '<div class="recite-fix-box">' +
          '<div class="recite-fix-head">' +
            '<strong>🔥 漏词即时补敲锁死记忆（已补齐 <span id="recite-fix-cnt">' + fixedCnt + '/' + needFix.length + '</span>）：</strong>' +
            '<div id="recite-fix-chips" class="recite-fix-chips">' +
              needFix.map(function (kw) {
                var ok = matchKeywordInText(kw, normRetype) === 'exact';
                return '<span class="recite-kw-pill ' + (ok ? 'hit' : 'miss') + '" data-fix-kw="' + esc(kw) + '">' + (ok ? '✓ ' : '待补：') + formatInlineKeyword(course, kw) + '</span>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<input type="text" id="recite-fix-input" class="search-bar" style="margin:6px 0 0;" data-no-enter-jump="1" autocomplete="off" placeholder="把上面标红的漏词顺手在这里敲一遍，红标会自动变绿 ✓…" value="' + esc(ds.retypeText || '') + '" />' +
        '</div>';
      }

      // 标准答案对照（命中绿底 vs 漏背珊瑚红高亮）
      var statusMap = {};
      r.details.forEach(function (d) { statusMap[d.kw] = d.status; });
      var diffAnsHtml = parsed.tokens.map(function (tk) {
        if (tk.type === 'html') return formatRichSegment(course, tk.html);
        var stKey = statusMap[tk.text] || 'miss';
        return '<span class="recite-diff-kw ' + stKey + '">' + formatInlineKeyword(course, tk.text) + '</span>';
      }).join('');

      html += '<div class="recite-ref-compare">' +
        '<div class="recite-ref-head">' +
          '<strong>📖 标准答案采分对照（绿=已写出 · 红=漏背需重点记）</strong>' +
          '<button type="button" class="btn btn-soft btn-sm" id="btn-dictate-ai-grade"' + (ds.aiLoading ? ' disabled' : '') + '>' + (ds.aiLoading ? '⏳ AI 逐点阅卷中…' : '🧑‍🏫 请 AI 老师按得分点精批并入档') + '</button>' +
        '</div>' +
        '<div class="essay-answer-text" style="margin-top:8px;">' + formatPointLinesHtml(diffAnsHtml) + '</div>' +
        (es.scoringTip ? '<div class="essay-scoring-tip">💡 给分点：' + esc(es.scoringTip) + '</div>' : '') +
      '</div>';

      html += '</div>';
    }

    html += renderMasteryFooter(es, mast) + '</div>';
    return html;
  }

  // ==================== 模式 5：🚨 考前 10 分钟手机一屏救命速看 ====================
  function renderLast10Mode(course) {
    var cfg = course.last10Min;
    var html = '<div class="card last10-head-card">' +
      '<div class="last10-head-top">' +
        '<div>' +
          '<h2 class="recite-main-title" style="margin:0;">' + esc(cfg.title || '🚨 考前 10 分钟速看') + '</h2>' +
          '<p class="muted" style="margin:4px 0 0;font-size:13px;">' + esc(cfg.subtitle || '') + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="btn-row" style="margin-top:10px;">' +
        '<button type="button" class="btn ' + (last10Masked ? 'btn-primary' : 'btn-soft') + ' btn-sm" id="btn-last10-mask">' + (last10Masked ? '👀 显示全部加粗词' : '🙈 遮盖加粗词自查') + '</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-recite-mode="cloze">← 回背题舱练习</button>' +
      '</div>' +
    '</div>';

    (cfg.sections || []).forEach(function (sec) {
      var bCls = sec.tone === 'danger' ? 'badge-danger' : (sec.tone === 'ok' ? 'badge-ok' : (sec.tone === 'warn' ? 'badge-warn' : 'badge-accent'));
      html += '<section class="card last10-sec-card tone-' + esc(sec.tone || 'accent') + '">' +
        '<div class="last10-sec-head">' +
          '<span class="badge ' + bCls + '">' + esc(sec.badge || '') + '</span>' +
          '<h3 class="last10-sec-title">' + formatInlineKeyword(course, sec.title || '') + '</h3>' +
        '</div>' +
        '<div class="last10-item-list">' +
          (sec.items || []).map(function (it) {
            var parsed = parseEssayTokens(it.text || '');
            var txtHtml = parsed.tokens.map(function (tk) {
              if (tk.type === 'html') return formatRichSegment(course, tk.html);
              return '<span class="l10-kw' + (last10Masked ? ' masked' : '') + '" data-l10-kw="1">' + formatInlineKeyword(course, tk.text) + '</span>';
            }).join('');
            return '<div class="last10-item">' +
              '<div class="last10-item-meta">' +
                '<strong class="last10-item-tag">' + formatInlineKeyword(course, it.tag || '') + '</strong>' +
                (it.hint ? '<span class="last10-item-hint">' + esc(cfg.hintPrefix !== undefined ? cfg.hintPrefix : '材料词：') + esc(it.hint) + '</span>' : '') +
              '</div>' +
              '<div class="last10-item-text">' + txtHtml + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</section>';
    });
    return html;
  }

  // ==================== 模式 4：📑 分级全览清单 ====================
  function renderSheetMode(course, filtered, mast, star, rStats) {
    var html = '<div class="card essay-toolbar-card">' +
      '<div class="recite-sheet-controls">' +
        '<div class="recite-density-bar" role="group" aria-label="挖空遮盖强度">' +
          '<span class="muted" style="font-size:12.5px;font-weight:600;margin-right:4px;">遮盖强度：</span>' +
          '<button type="button" class="recite-sub-pill ' + (sheetDensity === 0 ? 'active' : '') + '" data-sheet-density="0">👀 全文高亮</button>' +
          '<button type="button" class="recite-sub-pill ' + (sheetDensity === 1 ? 'active' : '') + '" data-sheet-density="1">🙈 挖空采分词</button>' +
          '<button type="button" class="recite-sub-pill ' + (sheetDensity === 2 ? 'active' : '') + '" data-sheet-density="2">🔥 75%重度盲背</button>' +
          '<button type="button" class="recite-sub-pill ' + (sheetDensity === 3 ? 'active' : '') + '" data-sheet-density="3">📋 仅题干抽背</button>' +
        '</div>' +
        '<input type="search" id="recite-sheet-search" class="search-bar essay-search-input" placeholder="搜题干 / 口诀 / 关键词…" value="' + esc(searchQuery) + '" autocomplete="off" />' +
      '</div>' +
    '</div>';

    html += '<div class="essay-sheet">';
    filtered.forEach(function (es, idx) {
      var isDone = !!mast[es.id];
      var isStar = !!star[es.id];
      var parsed = parseEssayTokens(es.answer);

      var bodyContent = '';
      if (sheetDensity < 3) {
        if (sheetDensity === 2) {
          // 75% 重度盲背：按分点仅保留锚点，后半句整段涂黑可点开（严格转义防 < / > 破坏 DOM）
          var steps = splitIntoSkeletonSteps(es.answer);
          bodyContent = steps.map(function (stStep) {
            return '<div style="margin:4px 0;"><strong>' + esc(stStep.anchor) + '</strong> ' +
              '<span class="cloze masked recite-heavy-mask" data-sheet-toggle-mask="1">' + formatInlineKeyword(course, stStep.restText) + '</span></div>';
          }).join('');
        } else {
          bodyContent = formatPointLinesHtml(parsed.tokens.map(function (tk) {
            if (tk.type === 'html') return formatRichSegment(course, tk.html);
            return '<span class="cloze' + (sheetDensity === 1 ? ' masked' : '') + '" data-sheet-toggle-mask="1">' + formatInlineKeyword(course, tk.text) + '</span>';
          }).join(''));
        }
      }

      html += '<section class="essay-row' + (isDone ? ' is-mastered' : '') + '">' +
        '<div class="essay-row-head">' +
          '<div style="flex:1;min-width:0;">' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">' +
              '<span class="essay-row-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
              renderPriorityBadge(es) +
            '</div>' +
            '<div class="essay-row-title">' + esc(es.title) + '</div>' +
          '</div>' +
          '<div class="essay-row-actions">' +
            '<button type="button" class="mini-btn" data-sheet-drill="' + esc(es.id) + '" data-drill-target="cloze" title="交互挖空特训本题">🧩 挖空练</button>' +
            '<button type="button" class="mini-btn" data-sheet-drill="' + esc(es.id) + '" data-drill-target="dictate" title="白纸全默写本题">✍️ 全默写</button>' +
            '<button type="button" class="mini-btn' + (isStar ? ' is-starred' : '') + '" data-recite-star="' + esc(es.id) + '">' + (isStar ? '★' : '☆') + '</button>' +
            '<button type="button" class="mini-btn' + (isDone ? ' is-done' : '') + '" data-recite-toggle-done="' + esc(es.id) + '">' + (isDone ? '✓ 已熟' : '☐ 背熟') + '</button>' +
          '</div>' +
        '</div>' +
        (sheetDensity < 3 ? (
          '<div class="essay-row-body" style="padding-left:0;">' +
            (es.mnemonic ? '<div class="essay-mnemonic"><span class="essay-mnemonic-tag">口诀</span><span>' + esc(es.mnemonic) + '</span></div>' : '') +
            '<div class="essay-answer-text">' + bodyContent + '</div>' +
            (es.scoringTip ? '<div class="essay-scoring-tip">💡 给分点：' + esc(es.scoringTip) + '</div>' : '') +
          '</div>'
        ) : '') +
      '</section>';
    });
    html += '</div>';
    return html;
  }

  // ================= 局部平滑刷新与事件绑定 =================
  function getCurrentCourse() {
    var ctx = ES.getContext ? ES.getContext() : {};
    return (ES.courses || []).find(function (c) { return c.id === ctx.courseId; }) || (ES.courses && ES.courses[0]) || null;
  }

  function refreshStudioDom(preserveFocusSelector, opts) {
    opts = opts || {};
    var root = document.getElementById('recite-studio-root');
    var course = getCurrentCourse();
    if (!root || !course) {
      if (ES.rerender) ES.rerender();
      return;
    }
    var prevScrollY = window.scrollY || window.pageYOffset || 0;
    var oldStrip = root.querySelector('.recite-q-strip');
    var prevStripLeft = oldStrip ? oldStrip.scrollLeft : 0;

    var outer = root.parentElement;
    outer.innerHTML = renderStudioView(course);
    bindStudioEvents(outer, course);
    var filtered = getFilteredEssays(course);
    var activeEs = resolveActiveEssay(course, filtered);
    syncDictateTimer(course, activeEs);
    if (ES.ai && typeof ES.ai.syncContext === 'function') ES.ai.syncContext();

    // 仅横向维护题号条位置，绝不调用 scrollIntoView 导致页面纵向跳回顶部
    var newStrip = outer.querySelector('.recite-q-strip');
    var actPill = newStrip ? newStrip.querySelector('.recite-q-pill.active') : null;
    if (newStrip) {
      if (opts.centerPill && actPill) {
        var targetLeft = actPill.offsetLeft - (newStrip.clientWidth - actPill.clientWidth) / 2;
        newStrip.scrollLeft = Math.max(0, targetLeft);
      } else {
        newStrip.scrollLeft = prevStripLeft;
      }
    }

    if (preserveFocusSelector) {
      var target = outer.querySelector(preserveFocusSelector);
      if (target) {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        if (typeof target.setSelectionRange === 'function') {
          var len = (target.value || '').length;
          try { target.setSelectionRange(len, len); } catch (e) {}
        }
      }
    }

    var curScrollY = window.scrollY || window.pageYOffset || 0;
    if (Math.abs(curScrollY - prevScrollY) > 1) {
      window.scrollTo(0, prevScrollY);
    }

    if (opts.pulseChipIdx !== undefined && opts.pulseChipIdx !== null) {
      var retChip = outer.querySelector('[data-recite-chip="' + opts.pulseChipIdx + '"]');
      if (retChip) {
        retChip.classList.add('chip-returned');
        setTimeout(function () { retChip.classList.remove('chip-returned'); }, 650);
      }
    }

    if (opts.revealSelector && ES.scrollIntoComfortZone) {
      var revEl = outer.querySelector(opts.revealSelector);
      if (revEl) {
        requestAnimationFrame(function () {
          ES.scrollIntoComfortZone(revEl, { ratio: 0.28 });
        });
      }
    }
  }

  function stepEssay(course, delta) {
    var filtered = getFilteredEssays(course);
    if (!filtered.length) return;
    stopTts();
    var idx = filtered.findIndex(function (e) { return e.id === curEssayId; });
    if (idx < 0) idx = 0;
    var nextIdx = (idx + delta + filtered.length) % filtered.length;
    curEssayId = filtered[nextIdx].id;
    refreshStudioDom(null, { centerPill: true });
  }

  function gradeClozeNow(course, es) {
    var sess = getClozeSession(course, es);
    if (clozeStyle === 'chips') {
      var hasEmpty = sess.chipSlots.some(function (v) { return v === null || v === undefined; });
      if (hasEmpty) {
        toast('还有空位没填完，点击词卡即可填入！');
        return;
      }
      sess.results = sess.blanks.map(function (kw, idx) {
        var chip = sess.chips[sess.chipSlots[idx]];
        return (chip && chip.text === kw) ? 'exact' : 'miss';
      });
    } else if (clozeStyle === 'typing') {
      var anyTyped = sess.typedVals.some(function (v) { return String(v || '').trim().length > 0; });
      if (!anyTyped) {
        toast('请至少输入一个空的关键词再提交批改！');
        return;
      }
      sess.results = sess.blanks.map(function (kw, idx) {
        return checkSingleTypedBlank(sess.typedVals[idx], kw);
      });
    }
    sess.checked = true;
    var exactCnt = sess.results.filter(function (r) { return r === 'exact'; }).length;
    var partialCnt = sess.results.filter(function (r) { return r === 'partial'; }).length;
    var pct = Math.round(((exactCnt + partialCnt * 0.6) / Math.max(1, sess.blankCount)) * 100);
    recordReciteOutcome(course, es, pct, null, pct < 70);
    refreshStudioDom();
  }

  function submitDictateNow(course, es) {
    var ds = getDictateSession(course, es);
    if (!String(ds.text || '').trim()) {
      toast('请先默写你的答案要点再点交卷批改！');
      var ta = document.getElementById('recite-dictate-ta');
      if (ta) ta.focus();
      return;
    }
    ds.result = evaluateFullDictation(es, ds.text);
    ds.submitted = true;
    if (dictateTimerId) { clearInterval(dictateTimerId); dictateTimerId = null; }
    var pct = ds.result.scorePct;
    recordReciteOutcome(course, es, pct, pct >= 90 ? true : null, pct < 65);
    if (pct >= 90) toast('🏆 默写得分 ' + pct + '%，已自动为你点亮「已背熟」！');
    refreshStudioDom();
  }

  function bindStudioEvents(host, course) {
    var root = host.querySelector('#recite-studio-root');
    if (!root) return;

    var filtered = getFilteredEssays(course);
    var activeEs = resolveActiveEssay(course, filtered);

    root.onclick = function (e) {
      var t = e.target;

      // 术语气泡不拦截（交由全局 engine 处理）
      if (t.closest('[data-term]')) return;

      // 考前 10 分钟速看页交互（一键遮盖/点词揭晓）
      if (t.closest('#btn-last10-mask')) {
        last10Masked = !last10Masked;
        refreshStudioDom();
        return;
      }
      var l10Kw = t.closest('[data-l10-kw]');
      if (l10Kw) {
        l10Kw.classList.toggle('masked');
        return;
      }

      // 切换四大模式
      var modeBtn = t.closest('[data-recite-mode]');
      if (modeBtn) {
        stopTts();
        studioMode = modeBtn.getAttribute('data-recite-mode');
        refreshStudioDom(studioMode === 'dictate' ? '#recite-dictate-ta' : (studioMode === 'cloze' && clozeStyle === 'typing' ? '[data-recite-input="0"]' : null));
        return;
      }

      // 切换范围
      var scBtn = t.closest('[data-recite-scope]');
      if (scBtn) {
        stopTts();
        scopeFilter = scBtn.getAttribute('data-recite-scope');
        userPickedScope = true;
        if (scopeFilter === 'sprint') sprintSub = 'all';
        curEssayId = null;
        refreshStudioDom();
        return;
      }

      // 冲刺舱子阶段筛选 & 34分套话开关
      var spSubBtn = t.closest('[data-sprint-sub]');
      if (spSubBtn) {
        stopTts();
        sprintSub = spSubBtn.getAttribute('data-sprint-sub') || 'all';
        curEssayId = null;
        refreshStudioDom(null, { centerPill: true });
        return;
      }
      if (t.closest('#btn-sprint-tpl')) {
        showSprintTemplate = !showSprintTemplate;
        refreshStudioDom();
        return;
      }

      // 智能抽题
      if (t.closest('#btn-recite-smart-pick')) {
        stopTts();
        if (studioMode === 'sheet') studioMode = 'cloze';
        var pool = getFilteredEssays(course);
        var picked = pickSmartNextEssay(course, pool, curEssayId);
        if (picked) {
          curEssayId = picked.id;
          toast('🎲 已抽选高优先级题目：' + picked.title.slice(0, 18) + '…');
          refreshStudioDom(null, { centerPill: true });
        }
        return;
      }

      // 题号条选单题
      var pickBtn = t.closest('[data-recite-pick]');
      if (pickBtn) {
        stopTts();
        curEssayId = pickBtn.getAttribute('data-recite-pick');
        refreshStudioDom(null, { centerPill: true });
        return;
      }

      // 收藏切换
      var starBtn = t.closest('[data-recite-star]');
      if (starBtn) {
        var sid = starBtn.getAttribute('data-recite-star');
        var st = ensureReciteBuckets(course.id);
        st.starredEssays[course.id][sid] = !st.starredEssays[course.id][sid];
        saveState();
        toast(st.starredEssays[course.id][sid] ? '★ 已加入重点收藏' : '已取消重点收藏');
        refreshStudioDom();
        return;
      }

      // 语音听背
      var ttsBtn = t.closest('[data-recite-tts]');
      if (ttsBtn) {
        var tid = ttsBtn.getAttribute('data-recite-tts');
        var tEs = getAllReciteItems(course).find(function (x) { return x.id === tid; });
        if (tEs) toggleTts(tEs);
        return;
      }

      // 问 AI 变式追问
      var aiBtn = t.closest('[data-recite-ai]');
      if (aiBtn) {
        var aid = aiBtn.getAttribute('data-recite-ai');
        var aEs = getAllReciteItems(course).find(function (x) { return x.id === aid; });
        if (aEs && ES.ai && typeof ES.ai.askText === 'function') {
          var prompt = '我正在突击背诵《' + course.name + '》这道核心大题：\n' +
            '【题目】' + aEs.title + '\n' +
            '【标准答案】\n' + stripCleanText(aEs.answer) + '\n\n' +
            '请用极简高效的方式帮我：① 提炼 15 字以内的“瞬时记忆锚点”；② 标出阅卷老师扫一眼就给分的 4–6 个核心词；③ 模拟考场出 1 道结合现实材料的设问考考我（参考答案用 <details> 折叠）。';
          ES.ai.askText(prompt, { tag: '背题助记', displayText: '✨ 帮我极速背熟并抽查：' + aEs.title });
        } else {
          toast('请先展开右上角 AI 助教配置 API');
        }
        return;
      }

      // 清单模式交互
      var densBtn = t.closest('[data-sheet-density]');
      if (densBtn) {
        sheetDensity = parseInt(densBtn.getAttribute('data-sheet-density'), 10) || 0;
        refreshStudioDom();
        return;
      }
      var maskSpan = t.closest('[data-sheet-toggle-mask]');
      if (maskSpan) {
        maskSpan.classList.toggle('masked');
        return;
      }
      var drillGo = t.closest('[data-sheet-drill]');
      if (drillGo) {
        curEssayId = drillGo.getAttribute('data-sheet-drill');
        studioMode = drillGo.getAttribute('data-drill-target') || 'cloze';
        refreshStudioDom(studioMode === 'dictate' ? '#recite-dictate-ta' : null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      var togDone = t.closest('[data-recite-toggle-done]');
      if (togDone) {
        var did = togDone.getAttribute('data-recite-toggle-done');
        var stD = ensureReciteBuckets(course.id);
        var nextDone = !stD.masteredEssays[course.id][did];
        setEssayMastery(course, did, nextDone);
        if (nextDone && ES.logActivity) ES.logActivity(2);
        else saveState();
        refreshStudioDom();
        return;
      }

      if (!activeEs) return;

      // 上一题 / 下一题 / 底部三档掌握度
      if (t.closest('#btn-recite-prev')) { stepEssay(course, -1); return; }
      if (t.closest('#btn-recite-next')) { stepEssay(course, 1); return; }
      var rateBtn = t.closest('[data-recite-rate]');
      if (rateBtn) {
        var rKind = rateBtn.getAttribute('data-recite-rate');
        if (rKind === 'weak') {
          recordReciteOutcome(course, activeEs, null, false, true);
          toast('已加入高频强化队列，稍后优先抽查 💪');
        } else if (rKind === 'good') {
          recordReciteOutcome(course, activeEs, 80, null, false);
          toast('不错！继续下一题保持手感 👍');
        } else if (rKind === 'master') {
          recordReciteOutcome(course, activeEs, 100, true, false);
          toast('👑 已标记「滚瓜烂熟」！总进度 +1');
        }
        stopTts();
        var nextPool = getFilteredEssays(course);
        var nextPick = pickSmartNextEssay(course, nextPool, activeEs.id);
        if (nextPick) curEssayId = nextPick.id;
        refreshStudioDom();
        return;
      }

      // ===== 交互挖空子模式事件 =====
      var csBtn = t.closest('[data-cloze-style]');
      if (csBtn) {
        clozeStyle = csBtn.getAttribute('data-cloze-style');
        refreshStudioDom(clozeStyle === 'typing' ? '[data-recite-input="0"]' : null);
        return;
      }
      if (t.closest('#btn-cloze-mnemonic')) {
        var cs0 = getClozeSession(course, activeEs);
        cs0.showMnemonic = !cs0.showMnemonic;
        refreshStudioDom();
        return;
      }
      var peekEl = t.closest('[data-recite-peek]');
      if (peekEl) {
        var pIdx = parseInt(peekEl.getAttribute('data-recite-peek'), 10);
        var csP = getClozeSession(course, activeEs);
        csP.peekRevealed[pIdx] = !csP.peekRevealed[pIdx];
        refreshStudioDom();
        return;
      }
      if (t.closest('#btn-peek-step')) {
        var csStep = getClozeSession(course, activeEs);
        for (var pi = 0; pi < csStep.blankCount; pi++) {
          if (!csStep.peekRevealed[pi]) {
            csStep.peekRevealed[pi] = true;
            break;
          }
        }
        refreshStudioDom();
        return;
      }
      if (t.closest('#btn-peek-all')) {
        var csAll = getClozeSession(course, activeEs);
        var cntNow = Object.keys(csAll.peekRevealed).filter(function (k) { return csAll.peekRevealed[k]; }).length;
        if (cntNow >= csAll.blankCount) csAll.peekRevealed = {};
        else {
          for (var pa = 0; pa < csAll.blankCount; pa++) csAll.peekRevealed[pa] = true;
        }
        refreshStudioDom();
        return;
      }
      if (t.closest('#btn-recite-goto-slot')) {
        var csG = getClozeSession(course, activeEs);
        var gSlot = root.querySelector('[data-recite-slot="' + (csG.activeSlot || 0) + '"]');
        if (gSlot && ES.scrollIntoComfortZone) ES.scrollIntoComfortZone(gSlot, { force: true, ratio: 0.26 });
        return;
      }
      var slotBtn = t.closest('[data-recite-slot]');
      if (slotBtn) {
        var sIdx = parseInt(slotBtn.getAttribute('data-recite-slot'), 10);
        var csS = getClozeSession(course, activeEs);
        if (csS.checked) return;
        var prevChipIdx = null;
        if (csS.chipSlots[sIdx] !== null && csS.chipSlots[sIdx] !== undefined) {
          prevChipIdx = csS.chipSlots[sIdx];
          csS.chipSlots[sIdx] = null;
        }
        csS.activeSlot = sIdx;
        refreshStudioDom(null, { pulseChipIdx: prevChipIdx });
        return;
      }
      var chipBtn = t.closest('[data-recite-chip]');
      if (chipBtn) {
        var cIdx = parseInt(chipBtn.getAttribute('data-recite-chip'), 10);
        var csC = getClozeSession(course, activeEs);
        if (csC.checked) return;
        var target = csC.activeSlot;
        if (target < 0 || target >= csC.blankCount || (csC.chipSlots[target] !== null && csC.chipSlots[target] !== undefined)) {
          target = csC.chipSlots.indexOf(null);
          if (target < 0) target = 0;
        }
        csC.chipSlots[target] = cIdx;
        var nextEmpty = -1;
        for (var ne = target + 1; ne < csC.blankCount; ne++) {
          if (csC.chipSlots[ne] === null || csC.chipSlots[ne] === undefined) { nextEmpty = ne; break; }
        }
        if (nextEmpty < 0) nextEmpty = csC.chipSlots.indexOf(null);
        csC.activeSlot = nextEmpty >= 0 ? nextEmpty : target;
        refreshStudioDom(null, {
          revealSelector: nextEmpty >= 0 ? '[data-recite-slot="' + nextEmpty + '"]' : '#btn-recite-cloze-check'
        });
        return;
      }
      if (t.closest('#btn-recite-cloze-check')) {
        gradeClozeNow(course, activeEs);
        return;
      }
      if (t.closest('#btn-recite-cloze-reset')) {
        delete clozeSessions[course.id + ':' + activeEs.id];
        refreshStudioDom(clozeStyle === 'typing' ? '[data-recite-input="0"]' : null);
        return;
      }
      if (t.closest('#btn-recite-retry-wrong')) {
        var csW = getClozeSession(course, activeEs);
        var firstWrong = -1;
        csW.results.forEach(function (res, i) {
          if (res !== 'exact') {
            if (firstWrong < 0) firstWrong = i;
            if (clozeStyle === 'chips') csW.chipSlots[i] = null;
            else csW.typedVals[i] = '';
          }
        });
        csW.checked = false;
        csW.results = [];
        csW.activeSlot = firstWrong >= 0 ? firstWrong : 0;
        refreshStudioDom(clozeStyle === 'typing' && firstWrong >= 0 ? '[data-recite-input="' + firstWrong + '"]' : null);
        return;
      }
      if (t.closest('#btn-recite-type-hint')) {
        var csH = getClozeSession(course, activeEs);
        var focusIdx = csH.activeSlot || 0;
        for (var hi = 0; hi < csH.blankCount; hi++) {
          if (!String(csH.typedVals[hi] || '').trim()) { focusIdx = hi; break; }
        }
        var targetKw = csH.blanks[focusIdx] || '';
        var curTyped = csH.typedVals[focusIdx] || '';
        var nextLen = Math.min(targetKw.length, curTyped.length + 1);
        csH.typedVals[focusIdx] = targetKw.slice(0, Math.max(1, nextLen));
        refreshStudioDom('[data-recite-input="' + focusIdx + '"]');
        return;
      }

      // ===== 骨架首字唤醒事件 =====
      if (t.closest('#btn-skel-mnemonic')) {
        var sk0 = getSkeletonSession(course, activeEs);
        sk0.showMnemonic = !sk0.showMnemonic;
        refreshStudioDom();
        return;
      }
      var skMark = t.closest('[data-skel-mark]');
      if (skMark) {
        e.stopPropagation();
        var pair = skMark.getAttribute('data-skel-mark').split(':');
        var skM = getSkeletonSession(course, activeEs);
        var mIdx = parseInt(pair[0], 10);
        skM.marks[mIdx] = skM.marks[mIdx] === pair[1] ? '' : pair[1];
        if (pair[1] === 'weak') recordReciteOutcome(course, activeEs, null, null, true);
        refreshStudioDom();
        return;
      }
      var skTog = t.closest('[data-skel-toggle]');
      if (skTog) {
        var stIdx = parseInt(skTog.getAttribute('data-skel-toggle'), 10);
        var skT = getSkeletonSession(course, activeEs);
        skT.revealed[stIdx] = !skT.revealed[stIdx];
        refreshStudioDom();
        return;
      }
      if (t.closest('#btn-skel-next')) {
        var skN = getSkeletonSession(course, activeEs);
        for (var si = 0; si < skN.stepCount; si++) {
          if (!skN.revealed[si]) { skN.revealed[si] = true; break; }
        }
        refreshStudioDom();
        return;
      }
      if (t.closest('#btn-skel-all')) {
        var skA = getSkeletonSession(course, activeEs);
        var revN = Object.keys(skA.revealed).filter(function (k) { return skA.revealed[k]; }).length;
        if (revN >= skA.stepCount) {
          skA.revealed = {};
          skA.marks = {};
        } else {
          for (var sa = 0; sa < skA.stepCount; sa++) skA.revealed[sa] = true;
        }
        refreshStudioDom();
        return;
      }

      // ===== 白纸全默写事件 =====
      if (t.closest('#btn-dictate-cue-mnem')) {
        var dm = getDictateSession(course, activeEs);
        dm.showMnemonic = !dm.showMnemonic;
        refreshStudioDom('#recite-dictate-ta');
        return;
      }
      if (t.closest('#btn-dictate-cue-first')) {
        var df = getDictateSession(course, activeEs);
        df.showFirstCharCue = !df.showFirstCharCue;
        refreshStudioDom('#recite-dictate-ta');
        return;
      }
      if (t.closest('#btn-dictate-clear')) {
        delete dictateSessions[course.id + ':' + activeEs.id];
        refreshStudioDom('#recite-dictate-ta');
        return;
      }
      if (t.closest('#btn-dictate-submit')) {
        submitDictateNow(course, activeEs);
        return;
      }
      if (t.closest('#btn-dictate-go-myexams')) {
        if (ES.navigate) ES.navigate({ tab: 'me', meSub: 'exams' });
        return;
      }
      if (t.closest('#btn-dictate-ai-grade') || t.closest('#btn-dictate-ai-grade-top')) {
        var dsAi = getDictateSession(course, activeEs);
        if (!String(dsAi.text || '').trim()) {
          toast('请先在作答框默写你的答案，再请 AI 阅卷老师按得分点批改！');
          var taFocus = document.getElementById('recite-dictate-ta');
          if (taFocus) taFocus.focus();
          return;
        }
        if (!dsAi.submitted) {
          dsAi.result = evaluateFullDictation(activeEs, dsAi.text);
          dsAi.submitted = true;
          if (dictateTimerId) { clearInterval(dictateTimerId); dictateTimerId = null; }
        }
        if (ES.power && typeof ES.power.gradeSingleSubjective === 'function') {
          var maxPts = 10;
          if (activeEs.points) {
            var pNums = String(activeEs.points).match(/\d+/g);
            if (pNums && pNums.length) maxPts = parseInt(pNums[0], 10) || 10;
          }
          dsAi.aiLoading = true;
          dsAi.aiChars = 0;
          refreshStudioDom();
          ES.power.gradeSingleSubjective(course, {
            id: 'essay-' + activeEs.id,
            essayId: activeEs.id,
            tag: activeEs.chapter || '简答题',
            title: activeEs.title,
            question: activeEs.title,
            rawAnswer: activeEs.answer,
            scoringTip: activeEs.scoringTip || '',
            points: maxPts,
            elapsedSec: dsAi.elapsedSec || 0
          }, dsAi.text, {
            onProgress: function (chars) {
              dsAi.aiChars = chars;
              var cEl = document.getElementById('recite-ai-live-chars');
              if (cEl) cEl.textContent = String(chars);
            },
            onSuccess: function (rep) {
              dsAi.aiLoading = false;
              dsAi.aiReport = rep;
              var aiPct = Math.round((rep.score / Math.max(1, rep.maxScore)) * 100);
              recordReciteOutcome(course, activeEs, aiPct, aiPct >= 88 ? true : null, aiPct < 65);
              refreshStudioDom();
            },
            onError: function () {
              dsAi.aiLoading = false;
              refreshStudioDom();
            }
          });
        } else if (ES.ai && typeof ES.ai.openSettings === 'function') {
          ES.ai.openSettings();
        } else {
          toast('请先在右上角 AI 助教配置 API Key');
        }
        return;
      }
    };

    // 输入监听（避免打字时重渲染导致中文拼音输入法 IME 断字）
    root.addEventListener('compositionend', function (e) {
      if (e.target && e.target.id === 'recite-sheet-search') {
        searchQuery = e.target.value;
        refreshStudioDom('#recite-sheet-search');
      }
    });
    root.oninput = function (e) {
      var t = e.target;
      if (t.id === 'recite-sheet-search') {
        searchQuery = t.value;
        if (e.isComposing) return;
        refreshStudioDom('#recite-sheet-search');
        return;
      }
      if (!activeEs) return;
      if (t.hasAttribute('data-recite-input')) {
        var bIdx = parseInt(t.getAttribute('data-recite-input'), 10);
        var csI = getClozeSession(course, activeEs);
        csI.typedVals[bIdx] = t.value;
        csI.activeSlot = bIdx;
        return;
      }
      if (t.id === 'recite-dictate-ta') {
        var dsI = getDictateSession(course, activeEs);
        dsI.text = t.value;
        var cntEl = document.getElementById('recite-dictate-count');
        if (cntEl) {
          var cLen = t.value.replace(/\s+/g, '').length;
          var rLen = stripCleanText(activeEs.answer).replace(/\s+/g, '').length;
          var uKws = [];
          parseEssayTokens(activeEs.answer).blanks.forEach(function (b) { if (uKws.indexOf(b) < 0) uKws.push(b); });
          cntEl.textContent = '已写 ' + cLen + ' 字（标答约 ' + rLen + ' 字 · 含 ' + uKws.length + ' 个核心采分词）';
        }
        return;
      }
      if (t.id === 'recite-fix-input') {
        var dsF = getDictateSession(course, activeEs);
        dsF.retypeText = t.value;
        var normRt = normalizeCompare(t.value);
        var chipsBox = document.getElementById('recite-fix-chips');
        var cntSpan = document.getElementById('recite-fix-cnt');
        if (chipsBox) {
          var tot = 0, okN = 0;
          chipsBox.querySelectorAll('[data-fix-kw]').forEach(function (el) {
            tot += 1;
            var kw = el.getAttribute('data-fix-kw');
            var hit = matchKeywordInText(kw, normRt) === 'exact';
            if (hit) okN += 1;
            el.className = 'recite-kw-pill ' + (hit ? 'hit' : 'miss');
            el.innerHTML = (hit ? '✓ ' : '待补：') + formatInlineKeyword(course, kw);
          });
          if (cntSpan) cntSpan.textContent = okN + '/' + tot;
        }
      }
    };

    // 手打填空框内按 Enter 跳下一空或提交；默写框内 Ctrl/Cmd+Enter 交卷
    root.onkeydown = function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      var t = e.target;
      if (t && t.id === 'recite-dictate-ta') {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && activeEs) {
          e.preventDefault();
          submitDictateNow(course, activeEs);
        }
        return;
      }
      if (t && t.hasAttribute && t.hasAttribute('data-recite-input') && activeEs) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          var curI = parseInt(t.getAttribute('data-recite-input'), 10);
          var nextInp = root.querySelector('[data-recite-input="' + (curI + 1) + '"]');
          if (nextInp && !nextInp.readOnly) {
            nextInp.focus();
            nextInp.select();
          } else {
            var sess = getClozeSession(course, activeEs);
            if (!sess.checked) gradeClozeNow(course, activeEs);
            else stepEssay(course, 1);
          }
        }
      }
    };
  }

  // 全局桌面键盘快捷键（仅在 activeTab === 'recite' 且不在输入框内时生效）
  function bindGlobalReciteKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('#term-modal:not(.hidden), #course-modal:not(.hidden), #svg-modal:not(.hidden)')) return;
      var el = e.target;
      if (el && el.closest && el.closest('#ai-drawer')) return;
      var tag = (el && el.tagName ? el.tagName : '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el && el.isContentEditable)) return;

      var ctx = ES.getContext ? ES.getContext() : {};
      if (ctx.tab !== 'recite') return;
      var course = getCurrentCourse();
      if (!course) return;
      var filtered = getFilteredEssays(course);
      var activeEs = resolveActiveEssay(course, filtered);
      if (!activeEs || studioMode === 'sheet') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepEssay(course, 1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEssay(course, -1);
        return;
      }

      // 词卡点选模式按数字键 1-9 直接选词卡，Backspace 撤回上一空，Enter 核对/下一题
      if (studioMode === 'cloze' && clozeStyle === 'chips') {
        var cs = getClozeSession(course, activeEs);
        if (!cs.checked) {
          var code = e.key.charCodeAt(0);
          if (e.key.length === 1 && code >= 49 && code <= 57) {
            var cIdx = code - 49;
            var chipBtn = document.querySelector('#recite-studio-root [data-recite-chip="' + cIdx + '"]:not(:disabled)');
            if (chipBtn) { e.preventDefault(); chipBtn.click(); return; }
          }
          if (e.key === 'Backspace') {
            for (var si = cs.blankCount - 1; si >= 0; si--) {
              if (cs.chipSlots[si] !== null && cs.chipSlots[si] !== undefined) {
                e.preventDefault();
                cs.chipSlots[si] = null;
                cs.activeSlot = si;
                refreshStudioDom();
                return;
              }
            }
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            gradeClozeNow(course, activeEs);
            return;
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          stepEssay(course, 1);
          return;
        }
      }

      // 遮罩盲背模式或骨架唤醒模式：按 Space 逐个/逐条揭晓
      if (e.key === ' ') {
        if (studioMode === 'cloze' && clozeStyle === 'peek') {
          var stepBtn = document.getElementById('btn-peek-step');
          if (stepBtn) { e.preventDefault(); stepBtn.click(); }
          return;
        }
        if (studioMode === 'skeleton') {
          var skBtn = document.getElementById('btn-skel-next');
          if (skBtn) { e.preventDefault(); skBtn.click(); }
        }
      }
    });
  }

  // 供外部导航传入定制状态（如首页“背一二章核心”、精讲底部“背本讲简答”、清单“去全默写”）
  function configureStudio(opts) {
    opts = opts || {};
    stopTts();
    if (opts.mode && ['cloze', 'skeleton', 'dictate', 'sheet', 'last10'].indexOf(opts.mode) >= 0) {
      studioMode = opts.mode;
    }
    if (opts.clozeStyle && ['chips', 'typing', 'peek'].indexOf(opts.clozeStyle) >= 0) {
      clozeStyle = opts.clozeStyle;
    }
    if (opts.filter) {
      scopeFilter = opts.filter;
      userPickedScope = true;
      if (scopeFilter === 'sprint') sprintSub = 'all';
      curEssayId = null;
    }
    if (opts.essayId) {
      curEssayId = opts.essayId;
      // 若目标题目在冲刺卡组里，自动切入冲刺卡组；否则若被当前筛选隐藏则回退到「全部」
      var cNow = getCurrentCourse();
      if (cNow) {
        if (getSprintItems(cNow).some(function (e) { return e.id === opts.essayId; })) {
          scopeFilter = 'sprint';
          sprintSub = 'all';
          searchQuery = '';
          userPickedScope = true;
        } else if (!getFilteredEssays(cNow).some(function (e) { return e.id === opts.essayId; })) {
          scopeFilter = 'all';
          searchQuery = '';
          userPickedScope = true;
        }
      }
    }
  }

  function mountAfterRender(course) {
    var root = document.getElementById('recite-studio-root');
    if (!root || !course) {
      if (dictateTimerId) { clearInterval(dictateTimerId); dictateTimerId = null; }
      return;
    }
    bindStudioEvents(root.parentElement || document, course);
    var filtered = getFilteredEssays(course);
    var activeEs = resolveActiveEssay(course, filtered);
    syncDictateTimer(course, activeEs);
    if (ES.ai && typeof ES.ai.syncContext === 'function') ES.ai.syncContext();
  }

  function getContextInfo(course) {
    var c = course || getCurrentCourse();
    if (!c) return { mode: studioMode, filter: scopeFilter, essayId: '', essayTitle: '' };
    var filtered = getFilteredEssays(c);
    var activeEs = studioMode === 'sheet' ? null : resolveActiveEssay(c, filtered);
    var modeMap = { cloze: '交互挖空', skeleton: '骨架唤醒', dictate: '白纸全默写', sheet: '分级清单', last10: '考前10分钟速看' };
    return {
      mode: studioMode,
      modeLabel: modeMap[studioMode] || '背题舱',
      filter: scopeFilter,
      essayId: activeEs ? activeEs.id : '',
      essayTitle: activeEs ? activeEs.title : ''
    };
  }

  ES.recite = {
    render: renderStudioView,
    configure: configureStudio,
    onAfterRender: mountAfterRender,
    getContextInfo: getContextInfo,
    stopTts: stopTts
  };

  window.addEventListener('DOMContentLoaded', function () {
    bindGlobalReciteKeyboard();
  });
})();
