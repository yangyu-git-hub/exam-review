/**
 * 马克思主义基本原理 · 4 大期末实战训练营（纯原生 JS，零外部依赖）
 * 1. multi_tf        : 多项选择题（10分）+ 判断题（20分）高频排雷专项训练
 * 2. principle_match : 材料—原理精准匹配训练（直击 34 分分析题第一步）
 * 3. pol_econ_calc   : 政治经济学核心公式实时计算器（W/m'/p'/c:v）+ 10 道实战题
 * 4. case_analysis   : 34 分压轴材料分析题 6 大押题拆解与得分点自检工坊
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================================
  // Lab 1：多项选择题（10分）+ 判断题（20分）专项排雷营
  // =========================================================================
  function multiTfLab(container, ctx) {
    var subMode = 'multi'; // multi | tf
    var mIdx = 0;
    var tIdx = 0;
    var mSel = [];
    var mChecked = false;
    var tSel = null;
    var tChecked = false;
    var stats = { multiOk: 0, multiTot: 0, tfOk: 0, tfTot: 0 };

    var MULTI_LIST = [
      {
        tag: '导论 · 直接理论来源',
        prompt: '【多选】马克思主义创立的三个直接理论来源包括哪些？',
        options: ['德国古典哲学', '英国古典政治经济学', '英法空想社会主义', '现代西方实用主义哲学'],
        answers: [0, 1, 2],
        explain: '三大直接理论来源：德国古典哲学、英国古典政治经济学、英法空想社会主义；自然科学前提是细胞学说、能量守恒与转化定律、生物进化论。'
      },
      {
        tag: '导论 · 基本特征',
        prompt: '【多选】2023 版教材将马克思主义的鲜明基本特征概括为哪四个方面？',
        options: ['科学性', '人民性', '实践性', '发展性'],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！马克思主义具有鲜明的科学性、人民性、实践性、发展性，一句话概括为“科学性与革命性的统一”。'
      },
      {
        tag: '第一章 · 意识能动作用',
        prompt: '【多选】意识对物质具有能动的反作用，其主要表现包括？',
        options: ['意识具有目的性和计划性', '意识具有创造性', '意识具有指导实践改造客观世界的作用', '意识具有调控人的行为和生理活动的作用'],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！记住口诀“目、创、指、调”四条表现，分析题和简答题常考原话。'
      },
      {
        tag: '第一章 · 人工智能',
        prompt: '【多选】关于人工智能（AI）与人类意识的关系，下列说法正确的有？',
        options: [
          '人工智能实质上是对人脑组织结构与思维运行机制的模仿，是人类智能的物化',
          '人类意识是知情意的统一体，人工智能不具备情感、信念、意志',
          '社会性是人类意识固有本质属性，AI 难以成为独立社会主体',
          '人工智能一旦算力足够强大，就会真正产生人类意识并取代人类'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：即使算力最强大的智能机器也达不到人类智能层级，无法真正具有人类意识，不可能取代或超越人类智能。'
      },
      {
        tag: '第一章 · 联系与矛盾',
        prompt: '【多选】下列关于唯物辩证法联系的特点和矛盾属性的表述，正确的有？',
        options: [
          '联系具有客观性、普遍性、多样性、条件性',
          '矛盾的同一性是有条件的、相对的，斗争性是无条件的、绝对的',
          '矛盾的共性寓于个性之中，没有离开个性的共性',
          '辩证否定的实质是“扬弃”，即既批判又继承'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！这四句几乎囊括第一章下唯物辩证法最高频的客观题得分点！'
      },
      {
        tag: '第二章 · 实践决定认识',
        prompt: '【多选】实践对认识的决定作用表现在哪些方面？',
        options: ['实践是认识的来源', '实践是认识发展的动力', '实践是认识的目的', '实践是检验认识真理性的唯一标准'],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！口诀“源、动、目、标”四决定，背熟应对简答、多选、分析全题型。'
      },
      {
        tag: '第二章 · 价值基本特性',
        prompt: '【多选】哲学意义上的「价值」具有哪四个基本特性？',
        options: ['主体性', '客观性', '多维性', '社会历史性'],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！记住四字口诀“主、客、多、历”，且价值的主体性以价值的客观性为前提。'
      },
      {
        tag: '第二章 · 真理与检验标准',
        prompt: '【多选】关于真理及其检验标准，下列说法正确的有？',
        options: [
          '客观性是真理的本质属性，决定真理内容的一元性',
          '任何真理都是绝对性和相对性的辩证统一',
          '实践之所以是检验真理的唯一标准，是由真理本性和实践直接现实性决定的',
          '逻辑证明可以独立取代实践成为检验真理的第二个标准'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：逻辑证明只起重要补充作用，最终仍须服从实践检验，实践是检验真理的唯一标准。'
      },
      {
        tag: '第三章 · 社会意识相对独立性',
        prompt: '【多选】社会意识的相对独立性主要表现在哪些方面？',
        options: [
          '社会意识与社会存在发展具有不完全同步性和不平衡性',
          '社会意识内部各种形式之间相互影响且各自具有历史继承性',
          '社会意识对社会存在具有能动的反作用（突出表现）',
          '社会意识完全脱离社会存在并最终决定社会存在'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：这是唯心史观错误，社会意识从根本上仍受社会存在决定。'
      },
      {
        tag: '第三章 · 人民群众与历史人物',
        prompt: '【多选】关于人民群众和个人在历史中的作用，以下正确的有？',
        options: [
          '人民群众是社会物质财富的创造者、精神财富的创造者和社会变革的决定力量',
          '党的群众路线是一切为了群众、一切依靠群众，从群众中来、到群众中去',
          '历史人物可以决定个别历史事件结局，但不能改变历史发展总方向',
          '评价历史人物要坚持历史分析方法和阶级分析方法'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！精准概括第三章第三节全部考试核心！'
      },
      {
        tag: '第四章 · 价值规律的作用',
        prompt: '【多选】价值规律在市场配置资源过程中的积极作用包括？',
        options: [
          '自发地调节生产资料和劳动力在社会各生产部门间的分配比例',
          '自发地刺激社会生产力的发展',
          '自发地调节社会收入的分配',
          '自发地彻底消除贫富两极分化和资源浪费'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：价值规律的自发调节恰恰会带来资源浪费、阻碍技术扩散、收入两极分化三大消极后果。'
      },
      {
        tag: '第四章 · 劳动力成为商品与剩余价值',
        prompt: '【多选】关于劳动力商品与剩余价值生产，下列说法正确的有？',
        options: [
          '劳动力成为商品需要劳动者人身自由且没有任何生产资料和生活资料来源',
          '劳动力商品的使用价值是价值的源泉，能创造比自身价值更大的新价值',
          '延长工作日长度和提高劳动强度都属于绝对剩余价值生产方法',
          '在自动化“无人工厂”中，工业机器人取代工人成为剩余价值的源泉'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：工业机器人和自动化生产线本质仍是不变资本（c），只转移价值，雇佣工人的剩余劳动仍是剩余价值唯一源泉。'
      },
      {
        tag: '第五章 · 经济全球化与新变化',
        prompt: '【多选】21 世纪以来，当代资本主义变化呈现出哪些新特征？',
        options: [
          '科技创新加速资本主义生产方式向数字化、智能化变化',
          '国际金融垄断资本主义影响日益显现（最突出最鲜明特征）',
          '社会阶级层级结构呈现复杂性、多样化',
          '发达资本主义国家凭借经济、科技、文化优势推行霸权主义和强权政治'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！这是 2023 版教材第五章第二节「当代资本主义变化的新特征」四大核心要点！'
      },
      {
        tag: '第六章 · 社会主义建设规律',
        prompt: '【多选】社会主义发展道路之所以呈现多样性，其原因包括？',
        options: [
          '各个国家的生产力发展状况和社会发展阶段不同',
          '历史文化传统的差异性',
          '时代和实践的不断发展',
          '马克思主义基本原理不再具有普遍指导意义'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：发展道路多样不等于背离基本原则，必须把科学社会主义基本原则与本国实际和时代特征相结合。'
      },
      {
        tag: '第七章 · 共产主义与两大理想',
        prompt: '【多选】关于共产主义社会的基本特征以及远大理想与共同理想的关系，说法正确的有？',
        options: [
          '物质财富极大丰富，消费资料实行“各尽所能，按需分配”',
          '阶级、政治国家机器、战争和“三大差别”归于消失',
          '实现每个人自由而全面的发展是共产主义社会的根本特征',
          '远大理想与共同理想是最终与阶段性、最高与最低纲领、全人类与全体中国人民理想的统一'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！直接涵盖第七章最后两大核心考点！'
      }
    ];

    var TF_LIST = [
      { tag: '导论', prompt: '马克思主义的基本特征，用一句话概括就是科学性与革命性的统一。', answer: true, explain: '正确！人民性、实践性、发展性集中体现为革命性，且革命性建立在科学性基础之上。' },
      { tag: '导论', prompt: '列宁根据自由资本主义阶段特点，提出社会主义革命将首先在几个主要资本主义国家同时发生。', answer: false, explain: '错误！“同时发生”是马克思恩格斯在自由资本主义时期的设想；列宁针对帝国主义阶段提出的是“一国或数国首先胜利”论断！' },
      { tag: '唯物论', prompt: '客观实在性是物质的根本属性，运动是物质的唯一特性。', answer: false, explain: '错误！经典互换陷阱：客观实在性是物质的「唯一特性」，运动才是物质的「根本属性」和存在方式！' },
      { tag: '唯物论', prompt: '意识在内容上是客观的，在形式上是主观的，是客观内容和主观形式的统一。', answer: true, explain: '正确！教材 P33 原话，深刻揭示了意识的本质。' },
      { tag: '唯物论', prompt: '只要充分发挥人的主观能动性，就能突破客观规律的制约创造奇迹。', answer: false, explain: '错误！尊重客观规律是正确发挥主观能动性的前提，人不能违背、创造或消灭客观规律。' },
      { tag: '辩证法', prompt: '凡是新近出现、形式新颖的事物都是唯物辩证法所说的新事物。', answer: false, explain: '错误！判断新旧事物不看时间先后和形式新旧，而看是否合乎历史前进方向、具有远大前途。' },
      { tag: '辩证法', prompt: '矛盾的同一性是有条件的、相对的，矛盾的斗争性是无条件的、绝对的。', answer: true, explain: '正确！斗争性寓于同一性之中，二者结合推动事物变化发展。' },
      { tag: '辩证法', prompt: '事物的性质是由主要矛盾的次要方面决定的。', answer: false, explain: '错误！事物的性质是由「主要矛盾的主要方面」所决定的！' },
      { tag: '辩证法', prompt: '辩证否定是外力强加给事物的全盘抛弃。', answer: false, explain: '错误！辩证否定是事物的自我否定，实质是“扬弃”（既批判又继承），反对肯定一切或否定一切。' },
      { tag: '认识论', prompt: '虚拟实践是伴随信息化网络化产生的实践派生形式，也是人类最基本的实践活动。', answer: false, explain: '错误！前半句对，后半句错！人类最基本的实践活动始终是「物质生产实践」。' },
      { tag: '认识论', prompt: '认识的第二次飞跃（从理性认识到实践）比第一次飞跃（从感性认识到理性认识）更为重要。', answer: true, explain: '正确！因为认识世界的目的是改造世界，且认识的真理性只有在实践中才能得到检验和发展。' },
      { tag: '认识论', prompt: '实用主义认为“有用即真理”，这体现了真理与价值的辩证统一。', answer: false, explain: '错误！“有用即真理”混淆了真理与效用，否定了真理的客观性，属于主观真理观！' },
      { tag: '认识论', prompt: '真理与谬误的对立在任何条件下都是绝对的，二者永远不能相互转化。', answer: false, explain: '错误！在确定范围内对立是绝对的，但超出特定范围和条件，真理与谬误可以在一定条件下相互转化。' },
      { tag: '唯物史观', prompt: '经济基础是指社会一定发展阶段上生产力和生产关系的总和。', answer: false, explain: '错误！头号文字陷阱：经济基础仅指由一定生产力决定的「生产关系的总和」，不包含生产力！' },
      { tag: '唯物史观', prompt: '生产关系落后于生产力会阻碍发展，而人为“拔高”超越生产力水平的生产关系同样会阻碍生产力发展。', answer: true, explain: '正确！教材 P136 原话，这正是生产关系一定要适合生产力状况规律的深刻要求。' },
      { tag: '唯物史观', prompt: '杰出历史人物可以决定和改变社会历史发展的总进程和总方向。', answer: false, explain: '错误！历史人物可影响甚至决定个别历史事件结局，但受客观规律制约，不能改变历史发展总进程和总方向。' },
      { tag: '政治经济学', prompt: '某企业率先提高个别劳动生产率后，生产单位商品的社会必要劳动时间立刻减少，商品社会价值立刻下降。', answer: false, explain: '错误！个别企业提高生产率只降低「个别价值」，商品仍按原「社会价值」出售，从而赚取超额剩余价值；只有全社会劳动生产率提高才会降低社会价值！' },
      { tag: '政治经济学', prompt: '货币的本质是固定充当一般等价物的商品，其最基本的两个职能是价值尺度和流通手段。', answer: true, explain: '正确！教材 P188 原文。' },
      { tag: '政治经济学', prompt: '垄断产生后消除了自由竞争，国家垄断资本主义的出现从根本上消除了资本主义基本矛盾。', answer: false, explain: '错误！两处皆错：垄断不能消除竞争（反而更激烈）；国家垄断资本主义只是制度框架内部分质变，未消除资本主义基本矛盾！' },
      { tag: '科社共产主义', prompt: '在未来共产主义社会，政治国家将会消亡，但自我管理性质的社会管理机构仍然需要存在。', answer: true, explain: '正确！教材 P332 原话：消亡的是阶级压迫工具的政治国家机器，而非社会管理机构！' }
    ];

    function render() {
      var letters = ['A', 'B', 'C', 'D'];
      var html = '<div class="card">' +
        '<div class="section-title"><span>⚡ 多项选择 (10分) & 判断题 (20分) 排雷营</span><span class="badge badge-warn">合计占 30 分</span></div>' +
        '<p class="muted" style="margin:0 0 10px;">期末试卷多选 5 题（10分）+ 判断 10 题（20分），每题都是 2 分大块头！切换下方模式刷穿全部高频陷阱。</p>' +
        '<div class="pill-tabs" style="margin-bottom:0;">' +
          '<button type="button" class="pill-tab ' + (subMode === 'multi' ? 'active' : '') + '" data-mt-mode="multi">☑️ 多选题专项 (15题 · 对 ' + stats.multiOk + '/' + stats.multiTot + ')</button>' +
          '<button type="button" class="pill-tab ' + (subMode === 'tf' ? 'active' : '') + '" data-mt-mode="tf">⚖️ 判断题排雷 (20题 · 对 ' + stats.tfOk + '/' + stats.tfTot + ')</button>' +
        '</div>' +
      '</div>';

      if (subMode === 'multi') {
        var q = MULTI_LIST[mIdx];
        html += '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<span class="badge">' + esc(q.tag) + '</span>' +
            '<span class="muted"><strong>' + (mIdx + 1) + '</strong> / ' + MULTI_LIST.length + '（可多选，选完点核对）</span>' +
          '</div>' +
          '<div style="font-size:15.5px;font-weight:700;margin-bottom:12px;">' + esc(q.prompt) + '</div>';

        q.options.forEach(function (opt, idx) {
          var picked = mSel.indexOf(idx) >= 0;
          var isAns = q.answers.indexOf(idx) >= 0;
          var cls = 'quiz-option';
          if (!mChecked && picked) cls += ' selected';
          if (mChecked) {
            if (isAns && picked) cls += ' correct';
            else if (!isAns && picked) cls += ' wrong';
            else if (isAns && !picked) cls += ' correct';
          }
          var mark = mChecked
            ? (isAns ? (picked ? '✓' : '漏') : (picked ? '✕' : letters[idx]))
            : (picked ? '☑' : letters[idx]);
          html += '<button type="button" class="' + cls + '" data-m-opt="' + idx + '"' + (mChecked ? ' disabled' : '') + ' style="' + (!mChecked && picked ? 'border-color:var(--primary);background:var(--primary-soft);' : '') + '">' +
            '<span class="opt-letter">' + mark + '</span>' +
            '<span>' + esc(opt) + '</span>' +
          '</button>';
        });

        if (!mChecked) {
          html += '<div class="btn-row">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-m-check">核对多选答案</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-m-clear">清空选项</button>' +
          '</div>';
        } else {
          var ok = mSel.length === q.answers.length && q.answers.every(function (a) { return mSel.indexOf(a) >= 0; });
          var ansStr = q.answers.map(function (a) { return letters[a]; }).join('');
          html += '<div class="callout ' + (ok ? 'exam' : 'trap') + '">' +
            '<div class="callout-title">' + (ok ? '✅ 全对！多选稳拿 2 分' : '❌ 存在错选或漏选，正确答案是 ' + ansStr) + '</div>' +
            '<div>' + esc(q.explain) + '</div>' +
          '</div>';
        }

        html += '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;">' +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-m-prev">← 上一题</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-m-retry">↻ 重做本题</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-m-next">下一题 →</button>' +
        '</div></div>';
      } else {
        var tq = TF_LIST[tIdx];
        html += '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<span class="badge">' + esc(tq.tag) + '</span>' +
            '<span class="muted"><strong>' + (tIdx + 1) + '</strong> / ' + TF_LIST.length + '（每题 2 分）</span>' +
          '</div>' +
          '<div style="font-size:16px;font-weight:700;margin-bottom:14px;line-height:1.65;">' + esc(tq.prompt) + '</div>' +
          '<div class="tf-grid">';

        [
          { val: true, label: '✓ 正确', sub: '符合教材原意' },
          { val: false, label: '✕ 错误', sub: '存在偷换概念' }
        ].forEach(function (b) {
          var cls = 'tf-btn';
          if (tChecked) {
            if (b.val === tq.answer) cls += ' correct';
            else if (b.val === tSel) cls += ' wrong';
          }
          html += '<button type="button" class="' + cls + '" data-t-ans="' + (b.val ? 'true' : 'false') + '"' + (tChecked ? ' disabled' : '') + '>' +
            '<span class="tf-btn-main">' + b.label + '</span>' +
            '<span class="tf-btn-sub">' + b.sub + '</span>' +
          '</button>';
        });
        html += '</div>';

        if (tChecked) {
          var tOk = tSel === tq.answer;
          html += '<div class="callout ' + (tOk ? 'exam' : 'trap') + '" style="margin-top:12px;">' +
            '<div class="callout-title">' + (tOk ? '✅ 排雷成功！+2 分' : '❌ 踩坑啦！本题应判：' + (tq.answer ? '正确' : '错误')) + '</div>' +
            '<div>' + esc(tq.explain) + '</div>' +
          '</div>';
        }

        html += '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;">' +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-t-prev">← 上一题</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-t-rand">🎲 随机抽题</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-t-next">下一题 →</button>' +
        '</div></div>';
      }

      container.innerHTML = html;
      bind();
    }

    function bind() {
      container.querySelectorAll('[data-mt-mode]').forEach(function (el) {
        el.onclick = function () {
          subMode = el.getAttribute('data-mt-mode');
          render();
        };
      });
      container.querySelectorAll('[data-m-opt]').forEach(function (el) {
        el.onclick = function () {
          if (mChecked) return;
          var idx = parseInt(el.getAttribute('data-m-opt'), 10);
          var pos = mSel.indexOf(idx);
          if (pos >= 0) mSel.splice(pos, 1);
          else mSel.push(idx);
          mSel.sort();
          render();
        };
      });
      var mChk = container.querySelector('#btn-m-check');
      if (mChk) mChk.onclick = function () {
        if (!mSel.length) { ctx.showToast('请至少选择一个选项！'); return; }
        mChecked = true;
        var q = MULTI_LIST[mIdx];
        var ok = mSel.length === q.answers.length && q.answers.every(function (a) { return mSel.indexOf(a) >= 0; });
        stats.multiTot += 1;
        if (ok) stats.multiOk += 1;
        ctx.recordResult('multi_tf', ok);
        render();
      };
      var mClr = container.querySelector('#btn-m-clear');
      if (mClr) mClr.onclick = function () { mSel = []; render(); };
      var mRet = container.querySelector('#btn-m-retry');
      if (mRet) mRet.onclick = function () { mSel = []; mChecked = false; render(); };
      var mPrev = container.querySelector('#btn-m-prev');
      if (mPrev) mPrev.onclick = function () { mIdx = (mIdx - 1 + MULTI_LIST.length) % MULTI_LIST.length; mSel = []; mChecked = false; render(); };
      var mNext = container.querySelector('#btn-m-next');
      if (mNext) mNext.onclick = function () { mIdx = (mIdx + 1) % MULTI_LIST.length; mSel = []; mChecked = false; render(); };

      container.querySelectorAll('[data-t-ans]').forEach(function (el) {
        el.onclick = function () {
          if (tChecked) return;
          tSel = el.getAttribute('data-t-ans') === 'true';
          tChecked = true;
          var ok = tSel === TF_LIST[tIdx].answer;
          stats.tfTot += 1;
          if (ok) stats.tfOk += 1;
          ctx.recordResult('multi_tf', ok);
          render();
        };
      });
      var tPrev = container.querySelector('#btn-t-prev');
      if (tPrev) tPrev.onclick = function () { tIdx = (tIdx - 1 + TF_LIST.length) % TF_LIST.length; tSel = null; tChecked = false; render(); };
      var tNext = container.querySelector('#btn-t-next');
      if (tNext) tNext.onclick = function () { tIdx = (tIdx + 1) % TF_LIST.length; tSel = null; tChecked = false; render(); };
      var tRand = container.querySelector('#btn-t-rand');
      if (tRand) tRand.onclick = function () { tIdx = Math.floor(Math.random() * TF_LIST.length); tSel = null; tChecked = false; render(); };
    }

    render();
  }

  // =========================================================================
  // Lab 2：材料—原理精准匹配器（34 分分析题第一步不跑偏！）
  // =========================================================================
  function principleMatchLab(container, ctx) {
    var cur = 0;
    var selected = null;
    var okCount = 0;
    var totCount = 0;

    var CASES = [
      {
        title: '场景 1：危机中育新机、变局中开新局',
        material: '面对复杂严峻的外部挑战，中国企业一方面直面“卡脖子”封锁（风险与困难），另一方面借机倒逼自主研发突破芯片与操作系统技术（机遇），实现了化危为机。',
        options: [
          '矛盾的同一性和斗争性辩证关系（对立面在一定条件下相互转化）',
          '价值形式演变的四个阶段',
          '社会意识与社会存在完全同步原理',
          '相对过剩人口的三种形式'
        ],
        answer: 0,
        methodology: '在斗争性中把握同一性，在同一性中把握斗争性；创造有利条件促使矛盾向积极方向转化，发扬敢于斗争、善于斗争精神。'
      },
      {
        title: '场景 2：因地制宜发展新质生产力 + 先试点后推广',
        material: '中央强调发展新质生产力要防止一哄而上、泡沫化，也不要搞一种模式，而是坚持从本地实际出发，先立后破、因地制宜、分类指导，总结自贸区试点经验后再向全国推广。',
        options: [
          '绝对剩余价值与相对剩余价值原理',
          '矛盾的普遍性和特殊性辩证关系（具体问题具体分析、共性寓于个性）',
          '时间的一维性与空间的三维性',
          '政治上层建筑决定经济基础'
        ],
        answer: 1,
        methodology: '坚持具体问题具体分析，把共性指导与本地个性实际相结合，遵循“个别 → 一般 → 个别”的科学认识与工作方法。'
      },
      {
        title: '场景 3：牵住“牛鼻子”与统筹兼顾',
        material: '推进生态文明建设既要全面治理大气、水、土壤污染，又要紧紧扭住减污降碳这个总抓手，同时在评价发展成就时看清成绩是主流、问题是支流。',
        options: [
          '量变质变规律与适度原则',
          '否定之否定规律',
          '矛盾发展不平衡性（主要矛盾与矛盾主要方面 → 两点论和重点论统一）',
          '哲学基本问题的第二方面'
        ],
        answer: 2,
        methodology: '坚持“两点论”和“重点论”的统一：既要统筹全局全面看问题，又要抓住主要矛盾和主流大势，反对眉毛胡子一把抓。'
      },
      {
        title: '场景 4：屠呦呦团队研制青蒿素拯救生命',
        material: '屠呦呦团队翻阅古籍、开展数百次科学实验，按化学提取规律终于低温萃取出有效青蒿素（合规律），其初心与最终目的是挽救全球数百万疟疾患者的生命（合目的）。',
        options: [
          '唯理论与经验论的对立',
          '资本积累与资本有机构成提高',
          '国家垄断资本主义的宏观调节',
          '真理尺度与价值尺度在实践中的辩证统一'
        ],
        answer: 3,
        methodology: '任何成功实践都是真理尺度（前提）和价值尺度（动力）的具体历史统一，坚持科学求真与人民至上的有机融合。'
      },
      {
        title: '场景 5：中华优秀传统文化「创造性转化、创新性发展」',
        material: '故宫文创、国风动漫、非遗数字化让古老传统焕发现代生机：既没有全盘照搬古代礼教糟粕，也没有割断历史全盘西化，而是古为今用、推陈出新。',
        options: [
          '辩证否定观（实质是“扬弃”，既批判又继承）',
          '价值规律的自发调节作用',
          '运动与静止的绝对对立',
          '阶级分析方法'
        ],
        answer: 0,
        methodology: '对一切事物采取科学分析态度，克服消极腐朽因素、保留积极合理因素并赋予时代新内容，反对肯定一切或否定一切。'
      },
      {
        title: '场景 6：生成式 AI 大模型爆火引发的哲学思考',
        material: 'AI 可以几秒钟写代码、画插画甚至下围棋击败世界冠军，但它没有真实的喜怒哀乐、道德责任感与社会生活体验，仍需由人类设定价值对齐与伦理边界。',
        options: [
          'AI 已经彻底具备人类意识并能取代人类',
          '意识的本质与人工智能边界（AI 是人类智能物化，无知情意统一与社会性）',
          '感性认识永远不需要上升到理性认识',
          '社会存在由人工智能决定'
        ],
        answer: 1,
        methodology: '肯定 AI 延伸了人类认识与实践能力，同时清醒认识其只是人类智能物化、不能取代人类意识，必须加强风险研判与伦理规范。'
      },
      {
        title: '场景 7：新能源汽车历经曲折最终领跑全球',
        material: '中国新能源车企早期遭遇续航焦虑、技术封锁、市场质疑等重重挫折，但顺应绿色低碳历史大势，经过多年迭代攻坚终于迎来产销量全球第一的飞跃。',
        options: [
          '资本的循环与周转',
          '社会存在中的人口因素决定论',
          '发展的实质（新事物不可战胜）+ 否定之否定规律（前进性与曲折性统一）',
          '实用主义“有用即真理”'
        ],
        answer: 2,
        methodology: '用发展的眼光支持合乎历史方向的新事物，既要坚信总趋势是前进的、保持定力信心，又要正视前进中的曲折并勇于攻坚。'
      },
      {
        title: '场景 8：调查研究 + 理论创新永无止境',
        material: '大兴调查研究之风，深入基层获取一手鲜活数据，经过去粗取精提炼出科学政策方案，再到实践中检验并根据新情况持续修订完善。',
        options: [
          '绝对主义与独断论真理观',
          '商品二因素与劳动二重性',
          '资本有机构成提高导致失业',
          '实践决定认识 + 感性认识到理性认识再回到实践的两次飞跃与总规律'
        ],
        answer: 3,
        methodology: '坚持实践第一观点，大兴调查研究实现感性到理性飞跃，更注重把理论付诸实践检验和发展，实现主客观具体的历史的统一。'
      },
      {
        title: '场景 9：深化经济体制改革与机构法治改革协同推进',
        material: '为适应数字经济和人工智能等先进生产力发展，我国不断完善数据要素市场化配置与产权制度（调整生产关系），并同步制定数据安全法、优化政府治理机构（调整上层建筑）。',
        options: [
          '人类社会两大基本矛盾运动规律（生产关系适合生产力 + 上层建筑适合经济基础）',
          '哲学基本问题第一方面',
          '货币的支付手段职能',
          '空想社会主义细节描绘法'
        ],
        answer: 0,
        methodology: '把解放和发展生产力作为根本任务，通过全面深化改革自觉调整不适应生产力发展的生产关系与上层建筑环节。'
      },
      {
        title: '场景 10：“枫桥经验”与基层群众共商共治',
        material: '坚持“小事不出村、大事不出镇、矛盾不上交”，充分听取群众意见、发动社区居民共同制定自治公约、让改革发展成果惠及全体人民。',
        options: [
          '英雄史观与精英治国论',
          '人民群众是历史创造者的原理 + 党的群众路线',
          '商品拜物教原理',
          '垄断利润与垄断高价'
        ],
        answer: 1,
        methodology: '牢固树立马克思主义群众观点，坚持一切为了群众、一切依靠群众，从群众中来、到群众中去，尊重人民主体地位和首创精神。'
      },
      {
        title: '场景 11：欧美政府债务危机、“否决政治”与街头抗议频发',
        material: '部分西方发达国家制造业空心化、金融资本过度膨胀、两党极化互相掣肘导致民生法案难产、贫富差距创数十年新高，社会撕裂加剧。',
        options: [
          '社会主义建设过程的长期性',
          '价值规律的积极调节作用',
          '当代资本主义新变化的实质（未变质）+ 世界大变局下三大矛盾冲突',
          '共产主义按需分配原则'
        ],
        answer: 2,
        methodology: '透过当代资本主义表面繁荣与制度修补，洞察经济发展失调、政治体制失灵、社会融合失效的总根源在于资本主义基本矛盾。'
      },
      {
        title: '场景 12：青年把个人奋斗融入中国式现代化与民族复兴',
        material: '新时代青年既脚踏实地投身乡村振兴、科技攻关等中国式现代化火热实践，又胸怀人类解放的崇高信仰，在接力奋斗中成长成才。',
        options: [
          '相对主义与诡辩论',
          '不变资本与可变资本的划分',
          '自然地理环境决定论',
          '共产主义远大理想与中国特色社会主义共同理想的辩证统一'
        ],
        answer: 3,
        methodology: '把握时间、层次、范围三大维度，把远大理想同共同理想、同正在做的事情统一起来，既不空谈理想也不丢掉远大方向。'
      }
    ];

    function render() {
      var c = CASES[cur];
      var letters = ['A', 'B', 'C', 'D'];
      var html = '<div class="card">' +
        '<div class="section-title"><span>🧭 材料—原理精准匹配器</span><span class="badge badge-ok">正确 ' + okCount + '/' + totCount + '</span></div>' +
        '<p class="muted" style="margin:0;">34 分分析题最怕「原理答偏」！读完下方真实考题风格材料，立刻选出最精准的马原核心原理，答完自动解锁得分方法论。</p>' +
      '</div>';

      html += '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<span class="badge badge-warn">' + esc(c.title) + '</span>' +
          '<span class="muted"><strong>' + (cur + 1) + '</strong> / ' + CASES.length + '</span>' +
        '</div>' +
        '<div class="callout analogy" style="margin:8px 0 12px;"><div class="callout-title">📄 考题材料摘要</div><div>' + esc(c.material) + '</div></div>';

      c.options.forEach(function (opt, idx) {
        var cls = 'quiz-option';
        if (selected !== null) {
          if (idx === c.answer) cls += ' correct';
          else if (idx === selected) cls += ' wrong';
        }
        html += '<button type="button" class="' + cls + '" data-pm-opt="' + idx + '"' + (selected !== null ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + letters[idx] + '</span>' +
          '<span>' + esc(opt) + '</span>' +
        '</button>';
      });

      if (selected !== null) {
        var isOk = selected === c.answer;
        html += '<div class="callout ' + (isOk ? 'exam' : 'trap') + '">' +
          '<div class="callout-title">' + (isOk ? '✅ 精准命中得分原理！' : '❌ 偏题啦！应紧扣 ' + letters[c.answer]) + '</div>' +
          '<div><strong>💡 配套必写方法论：</strong>' + esc(c.methodology) + '</div>' +
        '</div>';
      }

      html += '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;">' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-pm-prev">← 上一场景</button>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-pm-rand">🎲 随机场景</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-pm-next">下一场景 →</button>' +
      '</div></div>';

      container.innerHTML = html;
      container.querySelectorAll('[data-pm-opt]').forEach(function (btn) {
        btn.onclick = function () {
          if (selected !== null) return;
          selected = parseInt(btn.getAttribute('data-pm-opt'), 10);
          var ok = selected === c.answer;
          totCount += 1;
          if (ok) okCount += 1;
          ctx.recordResult('principle_match', ok);
          render();
        };
      });
      container.querySelector('#btn-pm-prev').onclick = function () { cur = (cur - 1 + CASES.length) % CASES.length; selected = null; render(); };
      container.querySelector('#btn-pm-next').onclick = function () { cur = (cur + 1) % CASES.length; selected = null; render(); };
      container.querySelector('#btn-pm-rand').onclick = function () { cur = Math.floor(Math.random() * CASES.length); selected = null; render(); };
    }

    render();
  }

  // =========================================================================
  // Lab 3：政治经济学核心公式计算器 & 10 道概念/计算闯关
  // =========================================================================
  function polEconCalcLab(container, ctx) {
    var cVal = 80;
    var vVal = 20;
    var mVal = 30;
    var qIdx = 0;
    var qSel = null;
    var okCount = 0;
    var totCount = 0;

    var PROBLEMS = [
      {
        tag: '剩余价值率 vs 利润率',
        prompt: '某资本家投资 200 万元办厂，其中 160 万元买机器厂房原料，40 万元发工人工资，一年获得剩余价值 60 万元。该厂的剩余价值率 m\' 与利润率 p\' 分别是？',
        options: ['m\' = 150%，p\' = 30%', 'm\' = 30%，p\' = 150%', 'm\' = 37.5%，p\' = 30%', 'm\' = 150%，p\' = 37.5%'],
        answer: 0,
        explain: 'c = 160，v = 40，m = 60。剩余价值率 m\' = m/v = 60/40 = 150%（反映真实剥削程度）；利润率 p\' = m/(c+v) = 60/200 = 30%（掩盖了剥削）。'
      },
      {
        tag: '活劳动形式算 m\'',
        prompt: '工人每日工作 10 小时，其中前 4 小时创造的价值恰好补偿其劳动力价值，后 6 小时无偿为资本家生产剩余价值。该厂的剩余价值率是？',
        options: ['40%', '150%', '60%', '250%'],
        answer: 1,
        explain: '必要劳动时间 = 4 小时，剩余劳动时间 = 6 小时，m\' = 剩余劳动时间 / 必要劳动时间 = 6 / 4 = 150%！'
      },
      {
        tag: '不变资本 vs 可变资本',
        prompt: '一家服装厂的下列支出中，唯一属于「可变资本（v）」的是？',
        options: ['采购布料和拉链的 50 万元', '购买智能裁剪机的 80 万元', '支付给缝纫工人的工资 30 万元', '缴纳厂房租金与电费的 15 万元'],
        answer: 2,
        explain: '只有购买劳动力的资本（工资）才是可变资本 v；布料、机器、厂房、电费均属生产资料，是不变资本 c！'
      },
      {
        tag: '资本有机构成计算',
        prompt: '某企业投入不变资本 180 万元、可变资本 20 万元，因引入自动化技术，资本有机构成（c : v）由 4 : 1 提高到多少？',
        options: ['2 : 1', '5 : 1', '10 : 1', '9 : 1'],
        answer: 3,
        explain: 'c : v = 180 : 20 = 9 : 1。资本有机构成提高意味着可变资本比重相对下降，导致相对过剩人口（失业）增加！'
      },
      {
        tag: '绝对 vs 相对 vs 超额剩余价值',
        prompt: '某快递公司维持 8 小时工作制不变，但通过算法系统把每位快递员每小时派件指标强行提高 50%，使工人神经高度紧张、体力成倍透支。这种榨取剩余价值的方法属于？',
        options: ['绝对剩余价值生产', '相对剩余价值生产', '超额剩余价值生产', '资本有机构成降低'],
        answer: 0,
        explain: '易错大坑！教材 P210 明确指出：提高劳动强度让工人在同样时间内耗费更多脑力体力，与延长工作日无本质区别，同样属于「绝对剩余价值生产」！'
      },
      {
        tag: '超额剩余价值触发条件',
        prompt: '某鞋厂率先引进先进 3D 针织机，单双鞋个别劳动时间从全行业平均 2 小时降到 1 小时，但全行业技术尚未普及。该鞋厂多赚的差额属于？',
        options: ['绝对剩余价值', '超额剩余价值', '垄断低价利润', '固定资本折旧'],
        answer: 1,
        explain: '个别企业率先提高劳动生产率，使商品个别价值低于社会价值所获得的差额就是「超额剩余价值」；等全行业普及后它就消失，转化为普遍的相对剩余价值。'
      },
      {
        tag: '劳动生产率与价值量',
        prompt: '若全社会生产智能手机的劳动生产率提高 1 倍（其他条件不变），则单位智能手机的价值量与同一时间内创造的价值总量分别如何变化？',
        options: ['单位价值量不变，价值总量翻倍', '单位价值量翻倍，价值总量不变', '单位价值量减半，价值总量不变', '单位价值量减半，价值总量减半'],
        answer: 2,
        explain: '单位商品价值量与社会劳动生产率成反比（生产率翻倍→单位价值减半）；但同一时间内耗费的社会总劳动时间没变，所以「价值总量不变」（使用价值总量翻倍）！'
      },
      {
        tag: '货币五大职能识别',
        prompt: '月底公司用银行转账给员工发工资、小王分期偿还助学贷款并缴纳个人所得税，在这些场景中货币执行的职能是？',
        options: ['价值尺度', '流通手段', '贮藏手段', '支付手段'],
        answer: 3,
        explain: '钱货分离（赊账、还债、交税、发工资、付房租）执行的是「支付手段」；一手交钱一手交货是「流通手段」；超市标价 19.9 元是「价值尺度」。'
      },
      {
        tag: '商品总价值 W 构成',
        prompt: '已知某批商品生产中消耗不变资本 c = 60 万，支付可变资本 v = 40 万，剩余价值率 m\' = 125%，则该批商品的总价值 W = c + v + m 是多少？',
        options: ['150 万元', '140 万元', '110 万元', '175 万元'],
        answer: 0,
        explain: '先由 m\' = m/v 得 m = 40 × 125% = 50 万元；再套 W = c + v + m = 60 + 40 + 50 = 150 万元！'
      },
      {
        tag: '自动化与剩余价值源泉',
        prompt: '高度自动化的“黑灯工厂”里几乎看不到一线搬运工，却依然产生巨额利润。马克思主义政治经济学对此的科学解释是？',
        options: [
          '说明机器和算法已取代人类劳动创造新价值',
          '自动化设备仍是不变资本只转移价值，“总体工人”中科研设计等复杂脑力劳动的剩余劳动仍是剩余价值唯一源泉',
          '说明劳动价值论在当代已经过时',
          '利润全部来自流通领域的等价交换'
        ],
        answer: 1,
        explain: '教材 P212 权威解答：机器人、无人工厂仍是不变资本实物形式，不创造新价值；“总体工人”中脑力劳动复杂程度更高，其剩余劳动仍是剩余价值唯一源泉！'
      }
    ];

    function render() {
      var c = Math.max(0, Number(cVal) || 0);
      var v = Math.max(1, Number(vVal) || 1);
      var m = Math.max(0, Number(mVal) || 0);
      var W = c + v + m;
      var mRate = ((m / v) * 100).toFixed(1);
      var pRate = ((m / (c + v)) * 100).toFixed(1);
      var orgRatio = (c / v).toFixed(2);
      var q = PROBLEMS[qIdx];
      var letters = ['A', 'B', 'C', 'D'];

      var html = '<div class="card">' +
        '<div class="section-title"><span>💰 政经核心公式实时演示器（W · m\' · p\' · c:v）</span><span class="badge">第四章秒懂</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;">' +
          '<label style="font-size:12.5px;font-weight:700;">不变资本 c (生产资料)<input type="number" id="pe-c" min="0" value="' + c + '" style="width:100%;margin-top:4px;padding:7px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);"></label>' +
          '<label style="font-size:12.5px;font-weight:700;">可变资本 v (工人工资)<input type="number" id="pe-v" min="1" value="' + v + '" style="width:100%;margin-top:4px;padding:7px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);"></label>' +
          '<label style="font-size:12.5px;font-weight:700;">剩余价值 m (无偿占有)<input type="number" id="pe-m" min="0" value="' + m + '" style="width:100%;margin-top:4px;padding:7px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);"></label>' +
        '</div>' +
        '<div class="grid-2" style="margin-top:6px;">' +
          '<div class="callout" style="margin:0;padding:10px 12px;"><div class="callout-title">商品总价值 W = c + v + m</div><div style="font-size:17px;font-weight:800;">' + W + ' 万元</div><div class="muted" style="font-size:12px;">新创造价值 (v+m) = ' + (v + m) + ' 万元</div></div>' +
          '<div class="callout trap" style="margin:0;padding:10px 12px;"><div class="callout-title">剩余价值率 m\' = m / v（真实剥削）</div><div style="font-size:17px;font-weight:800;">' + mRate + '%</div><div class="muted" style="font-size:12px;">对比利润率 p\' = m/(c+v) = ' + pRate + '%（掩盖剥削）</div></div>' +
        '</div>' +
        '<div class="muted" style="margin-top:8px;font-size:12.5px;">📊 当前资本价值构成 <strong>c : v = ' + orgRatio + ' : 1</strong>（若由技术进步引起，即为<strong>资本有机构成</strong>，比值越高越容易产生相对过剩人口）。</div>' +
      '</div>';

      html += '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<span class="badge badge-warn">' + esc(q.tag) + '</span>' +
          '<span class="muted">实战题 <strong>' + (qIdx + 1) + '</strong> / ' + PROBLEMS.length + ' · 已对 ' + okCount + '/' + totCount + '</span>' +
        '</div>' +
        '<div style="font-size:15.5px;font-weight:700;margin-bottom:12px;">' + esc(q.prompt) + '</div>';

      q.options.forEach(function (opt, idx) {
        var cls = 'quiz-option';
        if (qSel !== null) {
          if (idx === q.answer) cls += ' correct';
          else if (idx === qSel) cls += ' wrong';
        }
        html += '<button type="button" class="' + cls + '" data-pe-opt="' + idx + '"' + (qSel !== null ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + letters[idx] + '</span>' +
          '<span>' + esc(opt) + '</span>' +
        '</button>';
      });

      if (qSel !== null) {
        var ok = qSel === q.answer;
        html += '<div class="callout ' + (ok ? 'exam' : 'trap') + '">' +
          '<div class="callout-title">' + (ok ? '✅ 算得又快又准！' : '❌ 答错了，正确选项是 ' + letters[q.answer]) + '</div>' +
          '<div>' + esc(q.explain) + '</div>' +
        '</div>';
      }

      html += '<div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;">' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-pe-prev">← 上一题</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-pe-next">下一题 →</button>' +
      '</div></div>';

      container.innerHTML = html;
      container.querySelector('#pe-c').onchange = function (e) { cVal = e.target.value; render(); };
      container.querySelector('#pe-v').onchange = function (e) { vVal = e.target.value; render(); };
      container.querySelector('#pe-m').onchange = function (e) { mVal = e.target.value; render(); };
      container.querySelectorAll('[data-pe-opt]').forEach(function (btn) {
        btn.onclick = function () {
          if (qSel !== null) return;
          qSel = parseInt(btn.getAttribute('data-pe-opt'), 10);
          var ok = qSel === q.answer;
          totCount += 1;
          if (ok) okCount += 1;
          ctx.recordResult('pol_econ_calc', ok);
          render();
        };
      });
      container.querySelector('#btn-pe-prev').onclick = function () { qIdx = (qIdx - 1 + PROBLEMS.length) % PROBLEMS.length; qSel = null; render(); };
      container.querySelector('#btn-pe-next').onclick = function () { qIdx = (qIdx + 1) % PROBLEMS.length; qSel = null; render(); };
    }

    render();
  }

  // =========================================================================
  // Lab 4：34 分压轴材料分析题 6 大高频押题拆解工坊
  // =========================================================================
  function caseAnalysisLab(container, ctx) {
    var activeCase = 0;
    var showModel = false;
    var checks = {};

    var TOPICS = [
      {
        id: 'ca1',
        title: '押题 1：对立统一规律（矛盾分析法 · 最高概率！）',
        prob: '🔥 出题概率 Top 1',
        material: '某地曾因片面追求 GDP 造成生态破坏；后来贯彻“绿水青山就是金山银山”理念，既关停高污染企业又因地制宜发展生态旅游和林下经济，把生态短板转化为致富优势，同时抓住产业转型这个关键抓手，带动乡村振兴全面提速。',
        questions: [
          '（1）运用矛盾的同一性与斗争性辩证关系，分析“绿水青山”与“金山银山”何以实现转化？（16 分）',
          '（2）结合矛盾普遍性与特殊性、矛盾不平衡性原理，谈谈该地做法给我们的启示。（18 分）'
        ],
        rubric: [
          '准确写出同一性（相互依存、相互贯通/一定条件转化，相对）与斗争性（相互排斥，绝对），斗争性寓于同一性中',
          '结合材料：保护生态与经济发展既对立又统一，通过绿色发展条件把生态优势转化为经济优势',
          '写出矛盾普遍性与特殊性（共性寓于个性、具体问题具体分析）→ 因地制宜发展生态旅游',
          '写出主要矛盾与次要矛盾 → 坚持「两点论和重点论统一」，抓产业转型“牛鼻子”带动全面振兴'
        ],
        modelAnswer: '【第 1 问】① 矛盾的同一性指对立面相互依存、相互贯通，在一定条件下可以相互转化（相对、有条件）；斗争性指对立面相互排斥、相互分离（绝对、无条件）。二者相辅相成，斗争性寓于同一性之中，同一性通过斗争性体现。② 材料中，生态环境保护与经济发展是一对矛盾：片面追求 GDP 导致二者对立冲突；而在绿色发展理念指导下，二者相互依存、相互促进，通过产业转型创造了有利条件，使“绿水青山”转化为“金山银山”。③ 方法论：坚持在斗争性中把握同一性，在同一性中把握斗争性，正确把握和谐状态，推动人与自然和谐共生。\n\n【第 2 问】① 矛盾的普遍性与特殊性辩证统一，共性寓于个性之中，要求坚持具体问题具体分析。该地没有照搬粗放老路，而是立足本地资源禀赋因地制宜发展生态旅游和林下经济。② 矛盾发展具有不平衡性，主要矛盾居支配地位、起决定作用，要求坚持“两点论”和“重点论”的统一。该地既统筹环保与民生全局，又牢牢扭住产业转型这个“牛鼻子”，带动乡村全面振兴。'
      },
      {
        id: 'ca2',
        title: '押题 2：实践与认识 + 真理与价值（科技创新与人工智能）',
        prob: '🔥 出题概率 Top 2',
        material: '近年来我国航天探月与人工智能大模型取得重大突破：科研团队立足国家重大需求反复开展模拟与在轨试验，不断修正早期技术假设、完善理论模型；同时坚持“科技向善”，出台伦理治理规范，确保技术进步造福最广大人民群众。',
        questions: [
          '（1）运用实践与认识辩证运动规律，说明科研团队是如何不断取得技术突破的？（17 分）',
          '（2）结合真理与价值的辩证统一关系，谈谈为什么要坚持“科技向善”？（17 分）'
        ],
        rubric: [
          '写出实践对认识的 4 大决定作用（来源、动力、目的、检验真理唯一标准）',
          '写出认识的两次飞跃（感性→理性；理性→实践更重要）与总规律（实践、认识、再实践、再认识循环往复，具体的历史统一）',
          '写出真理的绝对性与相对性统一、真理与谬误转化（在纠错中发展真理）',
          '写出真理尺度（合规律性，前提）与价值尺度（合目的性，动力）辩证统一，价值评价最高标准是维护最广大人民根本利益'
        ],
        modelAnswer: '【第 1 问】① 实践决定认识：实践是认识的来源、发展的动力、目的和检验真理的唯一标准。国家重大需求推动科研攻关，试验数据检验并修正假设。② 认识发展要经历“感性认识→理性认识”和“理性认识→实践”两次飞跃，且第二次飞跃更为重要。③ 认识总规律是“实践、认识、再实践、再认识，循环往复以至无穷”，真理具有绝对性与相对性，科研团队在反复试验和纠错中不断推动主客观达到具体的、历史的统一。\n\n【第 2 问】① 任何成功的实践都是真理尺度（合规律性）与价值尺度（合目的性）的辩证统一。② 一方面，价值尺度必须以真理为前提，科技创新必须遵循客观科学规律；另一方面，人类自身需要的内在尺度推动人们不断发现新真理，脱离正确价值导向的科技可能带来失控风险。③ 价值评价的最高标准是是否推动社会历史进步、是否维护和满足最广大人民的根本利益，因此必须坚持“科技向善”，加强伦理规范，使真理尺度与价值尺度在实践中实现具体的历史的统一。'
      },
      {
        id: 'ca3',
        title: '押题 3：唯物史观（社会基本矛盾 + 人民群众创造历史）',
        prob: '🔥 出题概率 Top 3',
        material: '面对新一轮科技革命，我国提出大力发展新质生产力，同步深化要素市场化配置与分配制度改革、推进法治建设与政府职能转变；全过程坚持“问计于民、问需于民”，把增进民生福祉作为改革出发点和落脚点。',
        questions: [
          '（1）运用社会基本矛盾运动规律，阐明发展新质生产力为什么要同步推进经济体制和上层建筑改革？（18 分）',
          '（2）运用人民群众是历史创造者原理，说明改革为何必须坚持“以人民为中心”？（16 分）'
        ],
        rubric: [
          '写出生产力决定生产关系、生产关系反作用于生产力（生产关系一定要适合生产力状况规律）',
          '写出经济基础决定上层建筑、上层建筑反作用于经济基础（上层建筑一定要适合经济基础状况规律）',
          '写出人民群众创造历史的 3 大决定作用（物质财富、精神财富、社会变革决定力量）',
          '写出党的群众路线（一切为了群众、一切依靠群众，从群众中来、到群众中去）'
        ],
        modelAnswer: '【第 1 问】① 生产力决定生产关系，生产关系对生产力具有能动反作用（适合则推动、不适合则阻碍），构成生产关系一定要适合生产力状况的规律。发展新质生产力这一先进生产力，必然要求深化要素市场化和分配制度等生产关系改革，破除体制机制障碍。② 经济基础决定上层建筑，上层建筑反作用于经济基础，当上层建筑为适合生产力发展要求的经济基础服务时起推动作用。推进法治建设与政府职能转变，正是完善上层建筑以巩固经济基础、保障生产力跃升的必然要求。\n\n【第 2 问】① 唯物史观认为，人民群众是社会历史的主体和历史的创造者，在创造历史中起决定性作用：人民群众是社会物质财富的创造者、社会精神财富的创造者、社会变革的决定力量。② 这要求我们坚持马克思主义群众观点，贯彻党的群众路线（一切为了群众、一切依靠群众，从群众中来、到群众中去）。改革“问计于民、问需于民”并以增进民生福祉为落脚点，充分尊重人民主体地位和首创精神，汇聚推动改革的磅礴力量。'
      },
      {
        id: 'ca4',
        title: '押题 4：当代资本主义新变化与经济全球化（第五章热点）',
        prob: '⭐ 重点备考',
        material: '二战后西方国家推行职工持股、社会福利、法人资本所有制并迎来科技繁荣，但 21 世纪以来欧美频现制造业空心化、金融泡沫破裂、债务高企、“否决政治”与贫富撕裂，部分国家甚至大搞“脱钩断链”和单边制裁。',
        questions: [
          '（1）如何正确认识当代资本主义新变化的原因、实质与 21 世纪新特征？（18 分）',
          '（2）结合经济全球化的双重影响，评析“脱钩断链”为何违背历史潮流？（16 分）'
        ],
        rubric: [
          '写出二战后新变化的 4 大原因（科技革命生产力是根本推动力量、工人斗争、社会主义影响、改良政党）',
          '点明 2 点实质：一般规律与资本主义经济规律作用的结果；在资本主义制度基本框架内调整，未改变剥削本质与基本矛盾',
          '点明 21 世纪新特征（国际金融垄断资本主义最突出、数字化、阶层分化、霸权主义）及三大矛盾冲突（经济失调/政治失灵/社会融合失效）',
          '写出经济全球化本质（生产力与社会化大生产必然要求）、双刃剑影响及中国主张（人类命运共同体、反对保护主义与脱钩断链）'
        ],
        modelAnswer: '【第 1 问】① 原因：科技革命和生产力发展（根本推动力量）、工人阶级斗争（重要力量）、社会主义优越性影响、改良主义政党改革。② 实质：一方面是人类社会发展一般规律和资本主义经济规律作用的结果；另一方面是在资本主义制度基本框架内的自我调节，并没有改变私有制、雇佣劳动和追逐剩余价值的根本性质，也没有消除资本主义基本矛盾。③ 21 世纪呈现出科技创新数字化、国际金融垄断资本主义（最突出最鲜明特征）、阶级层级复杂化和推行霸权主义四大新特征，并在大变局下暴露出经济发展失调、政治体制失灵、社会融合机制失效三大乱象，证明资本主义仍具有历史过渡性，终将被社会主义代替。\n\n【第 2 问】① 经济全球化是生产力发展和社会化大生产的客观要求与必然结果，表现为生产、贸易、金融全球化。② 它是一把“双刃剑”，既带来技术、就业和贸易红利，也存在收益不平等、环境压力与危机传导风险，但困扰世界的问题并非全球化本身造成，而是资本过度逐利与全球治理缺失所致。③ 人为“脱钩断链”违背经济规律和历史潮流；应适应和引导经济全球化，以构建人类命运共同体理念推动其朝开放、包容、普惠、平衡、共赢方向发展。'
      },
      {
        id: 'ca5',
        title: '押题 5：物质意识与人工智能 + 量变质变与辩证否定',
        prob: '⭐ 重点备考',
        material: '从最初的规则专家系统到如今的多模态大语言模型，人工智能经历了数十年算力与数据的默默积累，终于迎来涌现式突破；但专家强调，AI 再聪明也不能替代人类价值判断，我们在拥抱技术时既要守住安全底线，又要批判继承传统工作方式。',
        questions: [
          '（1）结合 2023 版教材关于「意识与人工智能」的观点，说明为什么 AI 不能取代人类意识？（17 分）',
          '（2）运用量变质变规律与辩证否定观，谈谈如何科学对待技术变革？（17 分）'
        ],
        rubric: [
          '写出 AI 本质是人类智能的物化，是对人脑结构与思维运行机制的模仿',
          '写出 AI 不能取代人类意识的 4 点理由：知情意统一体、社会性、自然语言语境、潜意识与直觉无法完全化约',
          '写出量变质变规律（量变是必要准备、质变是必然结果、坚持适度原则守住安全底线）',
          '写出辩证否定观（实质是“扬弃”，科学分析，反对盲目排斥或全盘放任）'
        ],
        modelAnswer: '【第 1 问】人工智能实质上是对人脑组织结构与思维运行机制的模仿，是人类智能的物化和意识能动性的特殊表现，但永远不能取代或超越人类智能：① 人类意识是知情意的统一体，AI 不具备情感、信念、意志；② 社会性是人类意识固有的本质属性，AI 难以成为具有自律意识和社会责任感的独立社会主体；③ 人类自然语言依赖复杂情境，AI 难以完全理解真实语境与以言行事的实践功能；④ 人脑中的潜意识、直觉思维等无法完全化约为数字信号。\n\n【第 2 问】① 量变质变规律表明，量变是质变的必要准备，质变是量变的必然结果；“度”要求坚持适度原则。AI 经过数十年算力数据量变积累才实现涌现质变，同时应用必须守住伦理安全之“度”。② 辩证否定观认为否定的实质是“扬弃”（既批判又继承），要求我们采取科学分析态度，既要吸收 AI 提升效率的积极成果，又要防范失控风险，反对简单肯定一切或否定一切。'
      },
      {
        id: 'ca6',
        title: '押题 6：科学社会主义基本原则与两大理想关系（第六、七章）',
        prob: '⭐ 重点备考',
        material: '中国共产党百年奋斗始终把马克思主义基本原理同中国具体实际相结合、同中华优秀传统文化相结合，既没有丢掉科学社会主义老祖宗，又创造性地走出了中国式现代化新道路，引导当代青年把个人理想融入共同理想与远大理想之中。',
        questions: [
          '（1）结合「正确把握科学社会主义基本原则的方法指导」与「社会主义发展道路的多样性」，说明中国式现代化为何能取得成功？（18 分）',
          '（2）阐述共产主义远大理想与中国特色社会主义共同理想的辩证关系，青年应如何践行？（16 分）'
        ],
        rubric: [
          '写出正确把握科学社会主义基本原则 3 指导：始终坚持反背离、与本国实际时代特征结合、紧跟实践丰富发展',
          '写出社会主义发展道路多样性的 3 原因（生产力阶段、历史文化传统、时代实践）与探索 3 要求（科学态度、走自己的路、吸收优秀文明不照搬）',
          '写出远大理想与共同理想的 3 大维度：时间（最终与阶段性）、层次（最高与最低纲领）、范围（全人类与全体中国人民）',
          '写出辩证统一要求：既不离开现实空谈远大理想，也不丢掉远大理想，坚持和发展中特是必由之路'
        ],
        modelAnswer: '【第 1 问】① 正确把握科学社会主义基本原则必须坚持三条指导：始终坚持基本原则不动摇（反对背离和修正主义）；善于把基本原则同本国实际和时代特征相结合；在总结实践新鲜经验中丰富发展基本原则。② 社会主义发展道路具有多样性，这是由各国生产力发展状况与社会发展阶段、历史文化传统差异性以及时代实践不断发展决定的。探索本国道路必须坚持科学态度对待马克思主义、立足国情“走自己的路”、充分吸收人类一切优秀文明成果而不照搬别国模式。中国式现代化正是坚持“两个结合”、守正创新的生动体现。\n\n【第 2 问】① 坚持和发展中国特色社会主义是中华民族最终走向共产主义的必由之路。② 从时间上看，二者是最终理想与阶段性理想的关系；从层次上看，是最高纲领与最低纲领的关系；从范围上看，是全人类理想与全体中国人民理想的关系。③ 二者辩证统一：没有远大理想指引，共同理想就会失去方向；没有共同理想实现，远大理想就没有现实基础。新时代青年既要脚踏实地投身当前现代化建设，又要坚定共产主义崇高信念，拒绝空谈与动摇。'
      }
    ];

    function render() {
      var t = TOPICS[activeCase];
      var checkedCount = t.rubric.filter(function (_, i) { return !!checks[t.id + ':' + i]; }).length;
      var html = '<div class="card">' +
        '<div class="section-title"><span>📝 34 分压轴分析题拆解工坊</span><span class="badge badge-warn">全卷最大分值</span></div>' +
        '<p class="muted" style="margin:0 0 10px;">点下方切换 6 大最高概率压轴专题：先看材料默想答题要点，逐项勾选自检得分点，再展开满分参考范文核对！</p>' +
        '<div class="pill-tabs" style="margin-bottom:0;">';

      TOPICS.forEach(function (item, idx) {
        html += '<button type="button" class="pill-tab ' + (idx === activeCase ? 'active' : '') + '" data-ca-tab="' + idx + '">专题 ' + (idx + 1) + '</button>';
      });
      html += '</div></div>';

      html += '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<strong style="font-size:16px;">' + esc(t.title) + '</strong>' +
          '<span class="badge badge-warn">' + esc(t.prob) + '</span>' +
        '</div>' +
        '<div class="callout analogy" style="margin:8px 0;"><div class="callout-title">📄 模拟真题材料</div><div>' + esc(t.material) + '</div></div>' +
        '<div class="callout" style="margin:8px 0;"><div class="callout-title">❓ 设问（共 34 分）</div><div>' + t.questions.map(function (q) { return '<div style="margin:4px 0;"><strong>' + esc(q) + '</strong></div>'; }).join('') + '</div></div>' +
        '<div style="margin:12px 0 8px;display:flex;justify-content:space-between;align-items:center;">' +
          '<strong>✅ 阅卷采分点自检（先默想再勾选）</strong>' +
          '<span class="badge ' + (checkedCount === t.rubric.length ? 'badge-ok' : '') + '">' + checkedCount + ' / ' + t.rubric.length + ' 点</span>' +
        '</div>';

      t.rubric.forEach(function (r, rIdx) {
        var isCk = !!checks[t.id + ':' + rIdx];
        html += '<button type="button" class="quiz-option ' + (isCk ? 'correct' : '') + '" data-ca-ck="' + rIdx + '">' +
          '<span class="opt-letter">' + (isCk ? '✓' : (rIdx + 1)) + '</span>' +
          '<span>' + esc(r) + '</span>' +
        '</button>';
      });

      html += '<div class="btn-row">' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-ca-toggle">' + (showModel ? '🙈 收起满分参考范文' : '👀 展开满分参考范文') + '</button>' +
      '</div>';

      if (showModel) {
        html += '<div class="callout exam" style="margin-top:12px;">' +
          '<div class="callout-title">🏆 34 分标准参考答案（直接可背结构）</div>' +
          '<div style="white-space:pre-line;line-height:1.8;">' + esc(t.modelAnswer) + '</div>' +
        '</div>';
      }
      html += '</div>';

      container.innerHTML = html;
      container.querySelectorAll('[data-ca-tab]').forEach(function (el) {
        el.onclick = function () {
          activeCase = parseInt(el.getAttribute('data-ca-tab'), 10);
          showModel = false;
          render();
        };
      });
      container.querySelectorAll('[data-ca-ck]').forEach(function (el) {
        el.onclick = function () {
          var key = t.id + ':' + el.getAttribute('data-ca-ck');
          checks[key] = !checks[key];
          if (checks[key]) ctx.recordResult('case_analysis', true);
          render();
        };
      });
      container.querySelector('#btn-ca-toggle').onclick = function () {
        showModel = !showModel;
        render();
      };
    }

    render();
  }

  window.ExamSprint.registerLabs('marx-2026', {
    multi_tf: multiTfLab,
    principle_match: principleMatchLab,
    pol_econ_calc: polEconCalcLab,
    case_analysis: caseAnalysisLab
  });
})();
