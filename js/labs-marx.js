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
  // Lab 1：多项选择题（10分）+ 判断题（20分）专项排雷营（支持「只刷一二三章重点」）
  // =========================================================================
  function multiTfLab(container, ctx) {
    var subMode = 'multi'; // multi | tf
    var scopeMode = 'focus'; // focus (一二三章重点) | all (全书)
    var mIdx = 0;
    var tIdx = 0;
    var mSel = [];
    var mChecked = false;
    var tSel = null;
    var tChecked = false;
    var stats = { multiOk: 0, multiTot: 0, tfOk: 0, tfTot: 0 };

    var MULTI_LIST = [
      {
        focus: true,
        tag: '🔥 第一章 · 对立统一核心地位',
        prompt: '【多选】为什么说对立统一规律是唯物辩证法的实质和核心？',
        options: [
          '它揭示了事物普遍联系的根本内容和变化发展的内在动力',
          '它是贯穿量变质变规律、否定之否定规律及唯物辩证法基本范畴的中心线索和“钥匙”',
          '它提供了人们认识世界和改造世界的根本方法——矛盾分析方法',
          '它可以取代各门具体科学研究一切自然与社会细节问题'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！教材 P43 三大理由原话（简答与 34 分分析题开篇必写）；D 错：哲学提供世界观方法论指导，不能取代具体科学（共性与个性关系）。'
      },
      {
        focus: true,
        tag: '🔥 第一章 · 矛盾同一性与斗争性',
        prompt: '【多选】关于矛盾的同一性和斗争性及其在事物发展中的作用，下列说法正确的有？',
        options: [
          '同一性是有条件的、相对的，斗争性是无条件的、绝对的',
          '斗争性寓于同一性之中，同一性通过斗争性来体现',
          '同一性是事物存在和发展的前提，使双方相互吸取有利因素并规定转化趋势',
          '和谐是矛盾的一种特殊表现形式，体现着矛盾的绝对同一和斗争性的消失'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：教材 P45 明确指出，和谐并不意味着矛盾的绝对同一，和谐是相对的、有条件的，斗争性绝对存在不会消失！'
      },
      {
        focus: true,
        tag: '🔥 第一章 · 矛盾普遍性与特殊性',
        prompt: '【多选】关于矛盾的普遍性和特殊性辩证关系原理，下列表述正确的有？',
        options: [
          '矛盾的共性和个性、绝对和相对的道理，是关于事物矛盾问题的精髓',
          '任何现实存在的事物的矛盾都是共性和个性的有机统一，共性寓于个性之中',
          '它是马克思主义基本原理同中国具体实际相结合、同中华优秀传统文化相结合的哲学基础',
          '它要求我们在实际工作中坚持具体问题具体分析，反对教条主义一刀切'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！这是老师点名的矛盾板块黄金四句话，背熟直接通吃单选、多选、简答和 34 分材料分析！'
      },
      {
        focus: true,
        tag: '🔥 第一章 · 两点论与重点论',
        prompt: '【多选】运用主要矛盾和次要矛盾、矛盾的主要方面和次要方面原理指导实践，必须？',
        options: [
          '坚持“两点论”和“重点论”的统一，既要全面看问题，又要善于抓重点和主流',
          '优先抓住和解决居支配地位、起决定作用的主要矛盾，以此带动其他矛盾解决（牵牛鼻子）',
          '明确事物的性质是由主要矛盾的主要方面所决定的，看清形势主流和大势',
          '把所有矛盾和方面平均对待、均衡用力，防止偏颇'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：“平均对待、均衡用力”是形而上学的「均衡论」（眉毛胡子一把抓），违背了重点论！'
      },
      {
        focus: true,
        tag: '第一章 · 意识能动作用',
        prompt: '【多选】意识对物质具有能动的反作用，其主要表现包括？',
        options: ['意识具有目的性和计划性', '意识具有创造性', '意识具有指导实践改造客观世界的作用', '意识具有调控人的行为和生理活动的作用'],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！记住口诀“目、创、指、调”四条表现，一二章 40 分必考原话。'
      },
      {
        focus: true,
        tag: '第一章 · 主观能动性与客观规律',
        prompt: '【多选】在尊重客观规律基础上正确发挥人的主观能动性，必须具备哪些条件和前提？',
        options: [
          '从实际出发是正确发挥人的主观能动性的前提',
          '实践是正确发挥人的主观能动性的根本途径',
          '正确发挥人的主观能动性还依赖于一定的物质条件和物质手段',
          '在紧急情况下人可以用意志适当改造或废除不利的客观规律'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：规律是客观的，人只能认识和利用规律（改变规律发生作用的条件），绝不能创造、改造或消灭客观规律！'
      },
      {
        focus: true,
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
        focus: true,
        tag: '第一章 · 联系发展与三大规律',
        prompt: '【多选】下列关于唯物辩证法联系、发展及三大规律的表述，正确的有？',
        options: [
          '联系具有客观性、普遍性、多样性、条件性（条件可改变但须尊重客观规律）',
          '新事物不可战胜，因为它适应变化了的环境、本质优越于旧事物且符合人民群众根本利益',
          '量变是质变的必要准备，质变是量变的必然结果，量变和质变相互渗透',
          '辩证否定的实质是“扬弃”，否定之否定揭示事物发展是前进性与曲折性的统一'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！一张卡串起第一章下唯物辩证法除矛盾外的全部核心采分句！'
      },
      {
        focus: true,
        tag: '🔥 第二章 · 实践本质与结构类型',
        prompt: '【多选】关于马克思主义实践观，下列表述完全正确的有？',
        options: [
          '实践具有客观实在性、自觉能动性和社会历史性三大基本特征',
          '实践的基本结构包括实践主体、实践客体和实践中介（物质工具+语言符号工具）',
          '物质生产实践是人类最基本的实践活动，虚拟实践是实践的派生形式',
          '一切客观存在的事物天然就是实践客体'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：教材 P75 易错点——客观事物与实践客体不完全等同，只有被纳入主体实践活动范围的对象才成为实践客体！'
      },
      {
        focus: true,
        tag: '🔥 第二章 · 实践决定认识',
        prompt: '【多选】实践对认识的决定作用表现在哪些方面？',
        options: ['实践是认识的来源', '实践是认识发展的动力', '实践是认识的目的', '实践是检验认识真理性的唯一标准'],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！口诀“源、动、目、标”四决定，背熟应对简答、多选、分析全题型。'
      },
      {
        focus: true,
        tag: '🔥 第二章 · 感性认识与理性认识',
        prompt: '【多选】关于感性认识和理性认识的辩证关系，下列说法正确的有？',
        options: [
          '感性认识有感觉、知觉、表象三种形式，理性认识有概念、判断、推理三种形式',
          '理性认识依赖于感性认识，感性认识有待于发展和深化为理性认识，二者相互渗透',
          '割裂二者统一，片面夸大理性会导致唯理论（教条主义），片面夸大感性会导致经验论（经验主义）',
          '只要占有了大量感性材料，不用理性思考也能自动上升为正确的理性认识'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：从感性上升到理性必须具备两个条件——既要获取丰富合乎实际的感性材料，还必须运用理论思维进行“去粗取精、去伪存真、由此及彼、由表及里”加工！'
      },
      {
        focus: true,
        tag: '🔥 第二章 · 真理与检验标准',
        prompt: '【多选】关于真理及其检验标准，下列说法正确的有？',
        options: [
          '客观性是真理的本质属性，决定真理内容的一元性',
          '任何真理都是绝对性和相对性的辩证统一，认识永远由相对走向绝对',
          '实践之所以是检验真理的唯一标准，是由真理本性和实践直接现实性决定的',
          '逻辑证明可以独立取代实践成为检验真理的第二个标准'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：逻辑证明只起重要补充作用，最终仍须服从实践检验，实践是检验真理的唯一标准。'
      },
      {
        focus: true,
        tag: '🔥 第二章 · 价值特性与两种尺度',
        prompt: '【多选】关于哲学上的「价值」以及真理尺度与价值尺度的关系，正确的有？',
        options: [
          '价值具有主体性、客观性、多维性和社会历史性四个基本特性',
          '价值评价的最高标准是是否推动社会历史进步、是否维护满足最广大人民的根本利益',
          '任何成功的实践都是真理尺度（合规律性）和价值尺度（合目的性）具体的历史的统一',
          '价值尺度必须以真理为前提，人类自身需要的内在尺度又推动人们不断发现新真理'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！完整覆盖第二章第三节价值观与两尺度辩证统一全部考点！'
      },
      {
        focus: true,
        tag: '第三章 · 社会意识相对独立性',
        prompt: '【多选】社会意识的相对独立性主要表现在哪些方面？',
        options: [
          '社会意识与社会存在发展具有不完全同步性和不平衡性',
          '社会意识内部各种形式之间相互影响且各自具有历史继承性',
          '社会意识对社会存在具有能动的反作用（突出表现）',
          '社会意识完全脱离社会存在并最终决定社会存在'
        ],
        answers: [0, 1, 2],
        explain: '选 ABC！D 错：这是唯心史观错误，社会意识从根本上仍受社会存在（特别是物质生产方式）决定。'
      },
      {
        focus: true,
        tag: '第三章 · 两大基本矛盾与人民群众',
        prompt: '【多选】关于唯物史观社会基本矛盾与人民群众历史作用，以下正确的有？',
        options: [
          '生产力是社会进步的最高标准，生产资料所有制关系是生产关系中最基本、决定意义的方面',
          '在整个上层建筑中政治上层建筑居主导地位，国家政权是政治上层建筑的核心',
          '人民群众是社会物质财富的创造者、精神财富的创造者和社会变革的决定力量',
          '评价历史人物要坚持历史分析方法和阶级分析方法，历史人物不能改变历史发展总方向'
        ],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！第三章核心结论一网打尽！'
      },
      {
        focus: false,
        tag: '导论 · 直接理论来源',
        prompt: '【多选】马克思主义创立的三个直接理论来源包括哪些？',
        options: ['德国古典哲学', '英国古典政治经济学', '英法空想社会主义', '现代西方实用主义哲学'],
        answers: [0, 1, 2],
        explain: '三大直接理论来源：德国古典哲学、英国古典政治经济学、英法空想社会主义；自然科学前提是细胞学说、能量守恒与转化定律、生物进化论。'
      },
      {
        focus: false,
        tag: '导论 · 基本特征',
        prompt: '【多选】2023 版教材将马克思主义的鲜明基本特征概括为哪四个方面？',
        options: ['科学性', '人民性', '实践性', '发展性'],
        answers: [0, 1, 2, 3],
        explain: '全选 ABCD！马克思主义具有鲜明的科学性、人民性、实践性、发展性，一句话概括为“科学性与革命性的统一”。'
      },
      {
        focus: false,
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
        focus: false,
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
        focus: false,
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
        focus: false,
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
        focus: false,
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
      { focus: true, tag: '🔥 矛盾核心', prompt: '矛盾的同一性是有条件的、相对的，矛盾的斗争性是无条件的、绝对的。', answer: true, explain: '正确！斗争性寓于同一性之中，同一性通过斗争性来体现，二者结合推动事物变化发展。' },
      { focus: true, tag: '🔥 矛盾核心', prompt: '矛盾的同一性寓于斗争性之中，没有离开斗争性的同一性。', answer: false, explain: '错误！超高频颠倒陷阱：应当是「斗争性寓于同一性之中」，绝不能说反成“同一性寓于斗争性之中”！' },
      { focus: true, tag: '🔥 矛盾核心', prompt: '构建人与自然和谐共生、社会主义和谐社会，意味着最终消除矛盾双方的斗争性。', answer: false, explain: '错误！和谐是矛盾的一种特殊表现形式，是相对的、有条件的，并不意味着矛盾的绝对同一，更不能消除绝对的斗争性！' },
      { focus: true, tag: '🔥 矛盾核心', prompt: '矛盾的普遍性（共性）寓于特殊性（个性）之中，没有离开个性的共性，也没有离开共性的个性。', answer: true, explain: '正确！这是关于事物矛盾问题的精髓（如“水果”的共性寓于苹果、梨等具体个性之中）。' },
      { focus: true, tag: '🔥 矛盾核心', prompt: '在复杂矛盾体系中，事物的性质是由主要矛盾的次要方面决定的。', answer: false, explain: '错误！事物的性质是由「主要矛盾的主要方面」所决定的！' },
      { focus: true, tag: '第一章 · 唯物论', prompt: '客观实在性是物质的根本属性，运动是物质的唯一特性。', answer: false, explain: '错误！经典互换陷阱：客观实在性是物质的「唯一特性」，运动才是物质的「根本属性」和存在方式！' },
      { focus: true, tag: '第一章 · 唯物论', prompt: '意识在内容上是客观的，在形式上是主观的，是客观内容和主观形式的统一。', answer: true, explain: '正确！教材 P33 原话，深刻揭示了意识的本质。' },
      { focus: true, tag: '第一章 · 唯物论', prompt: '承认相对静止的存在就会陷入形而上学的不变论。', answer: false, explain: '错误！辩证唯物主义承认“动中有静、静中有动”（绝对运动与相对静止统一）；把静止绝对化、否认运动才是形而上学不变论，否认相对静止则会陷入相对主义诡辩论！' },
      { focus: true, tag: '第一章 · 唯物论', prompt: '只要充分发挥人的主观能动性，就能突破客观规律的制约创造奇迹。', answer: false, explain: '错误！尊重客观规律是正确发挥主观能动性的前提，人不能违背、创造或消灭客观规律。' },
      { focus: true, tag: '第一章 · 辩证法', prompt: '凡是新近出现、形式新颖的事物都是唯物辩证法所说的新事物。', answer: false, explain: '错误！判断新旧事物不看时间先后和形式新旧，而看是否合乎历史前进方向、具有远大前途。' },
      { focus: true, tag: '第一章 · 辩证法', prompt: '在总的量变过程中包含着阶段性和局部性的部分质变，这体现了量变和质变的相互渗透。', answer: true, explain: '正确！教材 P48 原文：量变和质变是相互渗透的（量变中有部分质变，质变中有旧质在量上的收缩和新质在量上的扩张）。' },
      { focus: true, tag: '第一章 · 辩证法', prompt: '辩证否定是外力强加给事物的全盘抛弃。', answer: false, explain: '错误！辩证否定是事物的自我否定，实质是“扬弃”（既批判又继承），反对肯定一切或否定一切。' },
      { focus: true, tag: '第一章 · 考点3 运动与静止', prompt: '相对静止是指事物在任何方面都绝对不发生运动和变化的状态。', answer: false, explain: '错误！考纲第一章考点3：相对静止是物质运动在一定条件下的稳定状态（仅指空间相对位置暂时不变或事物根本性质暂时不变），“动中有静、静中有动”！' },
      { focus: true, tag: '🔥 第二章 · 认识论', prompt: '虚拟实践是伴随信息化网络化产生的实践派生形式，也是人类最基本的实践活动。', answer: false, explain: '错误！前半句对，后半句错！人类最基本的实践活动始终是「物质生产实践」。' },
      { focus: true, tag: '🔥 第二章 · 认识论', prompt: '一切真知都是从直接经验发源的，就知识的总体说来，无论何种知识都不能离开直接经验。', answer: true, explain: '正确！毛泽东《实践论》及教材 P78 原话：在我为间接经验者，在人则仍为直接经验，源头依然是实践！' },
      { focus: true, tag: '🔥 第二章 · 认识论', prompt: '认识的第二次飞跃（从理性认识到实践）比第一次飞跃（从感性认识到理性认识）更为重要。', answer: true, explain: '正确！因为认识世界的目的是改造世界，且认识的真理性只有在实践中才能得到检验和发展。' },
      { focus: true, tag: '🔥 第二章 · 认识论', prompt: '真理的绝对性和相对性是指世界上存在着“绝对真理”和“相对真理”两种不同的真理。', answer: false, explain: '错误！易错大坑：绝对性和相对性不是两种不同的真理，而是「同一个客观真理的两种属性」！' },
      { focus: true, tag: '🔥 第二章 · 认识论', prompt: '实用主义认为“有用即真理”，这体现了真理与价值的辩证统一。', answer: false, explain: '错误！“有用即真理”混淆了真理与效用，否定了真理的客观性，属于主观真理观！' },
      { focus: true, tag: '🔥 第二章 · 认识论', prompt: '真理与谬误的对立在任何条件下都是绝对的，二者永远不能相互转化。', answer: false, explain: '错误！在确定范围内对立是绝对的，但超出特定范围和条件，真理与谬误可以在一定条件下相互转化。' },
      { focus: true, tag: '第三章 · 唯物史观', prompt: '经济基础是指社会一定发展阶段上生产力和生产关系的总和。', answer: false, explain: '错误！头号文字陷阱：经济基础仅指由一定生产力决定的「生产关系的总和」，不包含生产力！' },
      { focus: true, tag: '第三章 · 唯物史观', prompt: '生产关系落后于生产力会阻碍发展，而人为“拔高”超越生产力水平的生产关系同样会阻碍生产力发展。', answer: true, explain: '正确！教材 P136 原话，这正是生产关系一定要适合生产力状况规律的深刻要求。' },
      { focus: true, tag: '第三章 · 唯物史观', prompt: '杰出历史人物可以决定和改变社会历史发展的总进程和总方向。', answer: false, explain: '错误！历史人物可影响甚至决定个别历史事件结局，但受客观规律制约，不能改变历史发展总进程和总方向。' },
      { focus: false, tag: '导论', prompt: '马克思主义的基本特征，用一句话概括就是科学性与革命性的统一。', answer: true, explain: '正确！人民性、实践性、发展性集中体现为革命性，且革命性建立在科学性基础之上。' },
      { focus: false, tag: '导论', prompt: '列宁根据自由资本主义阶段特点，提出社会主义革命将首先在几个主要资本主义国家同时发生。', answer: false, explain: '错误！“同时发生”是马克思恩格斯在自由资本主义时期的设想；列宁针对帝国主义阶段提出的是“一国或数国首先胜利”论断！' },
      { focus: false, tag: '政治经济学', prompt: '某企业率先提高个别劳动生产率后，生产单位商品的社会必要劳动时间立刻减少，商品社会价值立刻下降。', answer: false, explain: '错误！个别企业提高生产率只降低「个别价值」，商品仍按原「社会价值」出售，从而赚取超额剩余价值；只有全社会劳动生产率提高才会降低社会价值！' },
      { focus: false, tag: '政治经济学', prompt: '货币的本质是固定充当一般等价物的商品，其最基本的两个职能是价值尺度和流通手段。', answer: true, explain: '正确！教材 P188 原文。' },
      { focus: false, tag: '政治经济学', prompt: '垄断产生后消除了自由竞争，国家垄断资本主义的出现从根本上消除了资本主义基本矛盾。', answer: false, explain: '错误！两处皆错：垄断不能消除竞争（反而更激烈）；国家垄断资本主义只是制度框架内部分质变，未消除资本主义基本矛盾！' },
      { focus: false, tag: '科社共产主义', prompt: '在未来共产主义社会，政治国家将会消亡，但自我管理性质的社会管理机构仍然需要存在。', answer: true, explain: '正确！教材 P332 原话：消亡的是阶级压迫工具的政治国家机器，而非社会管理机构！' }
    ];

    function getActiveMulti() {
      return scopeMode === 'focus' ? MULTI_LIST.filter(function (x) { return x.focus; }) : MULTI_LIST;
    }
    function getActiveTf() {
      return scopeMode === 'focus' ? TF_LIST.filter(function (x) { return x.focus; }) : TF_LIST;
    }

    function render() {
      var letters = ['A', 'B', 'C', 'D'];
      var mArr = getActiveMulti();
      var tArr = getActiveTf();
      if (mIdx >= mArr.length) mIdx = 0;
      if (tIdx >= tArr.length) tIdx = 0;

      var html = '<div class="card">' +
        '<div class="section-title"><span>⚡ 多项选择 (10分) & 判断题 (20分) 排雷营</span><span class="badge badge-warn">合计占 30 分</span></div>' +
        '<p class="muted" style="margin:0 0 10px;">每题 2 分高性价比！默认聚焦<strong>老师划重点（一二章+矛盾+第三章）</strong>，也可切到全书扫盲。</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<div class="pill-tabs" style="margin-bottom:0;">' +
            '<button type="button" class="pill-tab ' + (subMode === 'multi' ? 'active' : '') + '" data-mt-mode="multi">☑️ 多选题 (' + mArr.length + '题 · 对 ' + stats.multiOk + '/' + stats.multiTot + ')</button>' +
            '<button type="button" class="pill-tab ' + (subMode === 'tf' ? 'active' : '') + '" data-mt-mode="tf">⚖️ 判断排雷 (' + tArr.length + '题 · 对 ' + stats.tfOk + '/' + stats.tfTot + ')</button>' +
          '</div>' +
          '<div class="pill-tabs" style="margin-bottom:0;">' +
            '<button type="button" class="pill-tab ' + (scopeMode === 'focus' ? 'active' : '') + '" data-mt-scope="focus">🔥 只刷一二三章重点</button>' +
            '<button type="button" class="pill-tab ' + (scopeMode === 'all' ? 'active' : '') + '" data-mt-scope="all">📚 全部章节 (' + (MULTI_LIST.length + TF_LIST.length) + ')</button>' +
          '</div>' +
        '</div>' +
      '</div>';

      if (subMode === 'multi') {
        var q = mArr[mIdx];
        html += '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<span class="badge">' + esc(q.tag) + '</span>' +
            '<span class="muted"><strong>' + (mIdx + 1) + '</strong> / ' + mArr.length + '（可多选，选完点核对或按 Enter）</span>' +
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
        var tq = tArr[tIdx];
        html += '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<span class="badge">' + esc(tq.tag) + '</span>' +
            '<span class="muted"><strong>' + (tIdx + 1) + '</strong> / ' + tArr.length + '（每题 2 分）</span>' +
          '</div>' +
          '<div style="font-size:16px;font-weight:700;margin-bottom:14px;line-height:1.65;">' + esc(tq.prompt) + '</div>' +
          '<div class="tf-grid">';

        [
          { val: true, key: 'A', label: '✓ 正确', sub: '符合教材原意' },
          { val: false, key: 'B', label: '✕ 错误', sub: '存在偷换概念' }
        ].forEach(function (b) {
          var cls = 'tf-btn';
          if (tChecked) {
            if (b.val === tq.answer) cls += ' correct';
            else if (b.val === tSel) cls += ' wrong';
          }
          html += '<button type="button" class="' + cls + '" data-t-ans="' + (b.val ? 'true' : 'false') + '"' + (tChecked ? ' disabled' : '') + '>' +
            '<span class="tf-key">' + b.key + '</span>' +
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
      var mArr = getActiveMulti();
      var tArr = getActiveTf();
      container.querySelectorAll('[data-mt-mode]').forEach(function (el) {
        el.onclick = function () {
          subMode = el.getAttribute('data-mt-mode');
          render();
        };
      });
      container.querySelectorAll('[data-mt-scope]').forEach(function (el) {
        el.onclick = function () {
          scopeMode = el.getAttribute('data-mt-scope');
          mIdx = 0; tIdx = 0; mSel = []; mChecked = false; tSel = null; tChecked = false;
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
        var q = mArr[mIdx];
        var ok = mSel.length === q.answers.length && q.answers.every(function (a) { return mSel.indexOf(a) >= 0; });
        stats.multiTot += 1;
        if (ok) {
          stats.multiOk += 1;
          if (ctx.markSolved) ctx.markSolved('multi_tf', 'm:' + q.prompt.slice(0, 18), MULTI_LIST.length + TF_LIST.length);
        }
        ctx.recordResult('multi_tf', ok);
        render();
      };
      var mClr = container.querySelector('#btn-m-clear');
      if (mClr) mClr.onclick = function () { mSel = []; render(); };
      var mRet = container.querySelector('#btn-m-retry');
      if (mRet) mRet.onclick = function () { mSel = []; mChecked = false; render(); };
      var mPrev = container.querySelector('#btn-m-prev');
      if (mPrev) mPrev.onclick = function () { mIdx = (mIdx - 1 + mArr.length) % mArr.length; mSel = []; mChecked = false; render(); };
      var mNext = container.querySelector('#btn-m-next');
      if (mNext) mNext.onclick = function () { mIdx = (mIdx + 1) % mArr.length; mSel = []; mChecked = false; render(); };

      container.querySelectorAll('[data-t-ans]').forEach(function (el) {
        el.onclick = function () {
          if (tChecked) return;
          tSel = el.getAttribute('data-t-ans') === 'true';
          tChecked = true;
          var tq = tArr[tIdx];
          var ok = tSel === tq.answer;
          stats.tfTot += 1;
          if (ok) {
            stats.tfOk += 1;
            if (ctx.markSolved) ctx.markSolved('multi_tf', 't:' + tq.prompt.slice(0, 18), MULTI_LIST.length + TF_LIST.length);
          }
          ctx.recordResult('multi_tf', ok);
          render();
        };
      });
      var tPrev = container.querySelector('#btn-t-prev');
      if (tPrev) tPrev.onclick = function () { tIdx = (tIdx - 1 + tArr.length) % tArr.length; tSel = null; tChecked = false; render(); };
      var tNext = container.querySelector('#btn-t-next');
      if (tNext) tNext.onclick = function () { tIdx = (tIdx + 1) % tArr.length; tSel = null; tChecked = false; render(); };
      var tRand = container.querySelector('#btn-t-rand');
      if (tRand) tRand.onclick = function () { tIdx = Math.floor(Math.random() * tArr.length); tSel = null; tChecked = false; render(); };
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
      },
      {
        title: '场景 13（矛盾细分①）：中国式现代化的“共同特征”与“中国特色”',
        material: '中国式现代化打破了“现代化=西方化”的迷思，既有工业化、信息化、城镇化等各国现代化的共同特征，更有人口规模巨大、全体人民共同富裕等基于自己国情的鲜明中国特色。',
        options: [
          '矛盾的普遍性（共性）和特殊性（个性）辩证统一原理（矛盾问题的精髓）',
          '假象从反面歪曲表现事物本质原理',
          '唯心主义先验论',
          '绝对运动与相对静止完全割裂'
        ],
        answer: 0,
        methodology: '坚持具体问题具体分析，既遵循现代化一般规律、吸收人类优秀文明成果，又立足本国国情坚持“两个结合”、走自己的路。'
      },
      {
        title: '场景 14（矛盾细分②）：认清经济长期向好“基本面”与局部风险“支流”',
        material: '评价新技术或经济形势时，既看到其赋能千行百业、长期向好的主流与大势（决定性质的方面），也不回避短期衍生风险与局部困难（非主导方面），做到稳字当头、精准施策。',
        options: [
          '主要矛盾完全取代次要矛盾原理',
          '矛盾的主要方面和次要方面辩证关系原理（事物的性质由主要矛盾的主要方面决定）',
          '社会心理与社会意识形式层次论',
          '简单价值形式向货币形式过渡'
        ],
        answer: 1,
        methodology: '坚持“两点论”和“重点论”的统一：分清主流和支流，坚定战略自信把握大势，同时增强忧患意识及时化解苗头性隐患。'
      },
      {
        title: '场景 15（考纲一章7①②）：严守耕地红线与久久为功实现技术跃升',
        material: '保障国家粮食安全必须死守 18 亿亩耕地红线不突破；同时国产装备制造既靠数十年如一日的基础工艺日积月累，又在关键窗口期果断攻关实现跨越式升级。',
        options: [
          '唯心主义无条件论',
          '真理的主观多元论',
          '量变质变规律（把握“度”坚持适度原则 + 量变积累准备与抓住机遇促成质变）',
          '生产资料资本主义私人占有制'
        ],
        answer: 2,
        methodology: '认识和处理问题既要掌握适度原则（守住关节点/底线），又要踏实做好日常量的积累并果断抓住机遇促成质变飞跃。'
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
          if (ok) {
            okCount += 1;
            if (ctx.markSolved) ctx.markSolved('principle_match', cur, CASES.length);
          }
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
  // Lab 4：34 分压轴材料分析题 8 大靶向押题 & 在线试写智能采分工坊（主攻矛盾 + 一二三章！）
  // =========================================================================
  function caseAnalysisLab(container, ctx) {
    var activeCase = 0;
    var showModel = false;
    var showDraftBox = true;
    var drafts = {};
    var gradeResults = {};
    var aiReports = {};
    var aiLoadingId = '';
    var aiLiveChars = 0;
    var checks = {};

    var TOPICS = [
      {
        id: 'ca1',
        title: '押题 1（头号必押 · 纯矛盾全家桶）：“两山”转化、因地制宜与牵住牛鼻子',
        prob: '🔥 老师点名 Top 1（纯矛盾）',
        material: '某地曾因片面追求粗放 GDP 造成生态恶化；后来深入贯彻“绿水青山就是金山银山”理念，关停高耗能企业，立足本地独特山水禀赋因地制宜发展林下经济与生态文旅，把生态短板转化为致富优势；同时统筹污染治理、民生改善与产业升级全局，牢牢扭住绿色产业转型这一关键抓手，带动乡村全面振兴。',
        questions: [
          '（1）运用矛盾的同一性与斗争性辩证关系原理，分析“绿水青山”与“金山银山”何以实现转化？（16 分）',
          '（2）结合矛盾的普遍性与特殊性、矛盾发展不平衡性原理，谈谈该地成功实践的方法论启示。（18 分）'
        ],
        keywords: ['对立统一', '同一性', '相互依存', '相互贯通', '相互转化', '有条件', '相对', '斗争性', '相互排斥', '无条件', '绝对', '斗争性寓于同一性', '和谐', '普遍性', '特殊性', '共性寓于个性', '精髓', '具体问题具体分析', '主要矛盾', '两点论', '重点论'],
        rubric: [
          '开篇点明对立统一规律是唯物辩证法实质和核心；准确写出同一性（相互依存、相互贯通/一定条件转化，相对）与斗争性（相互排斥，绝对），斗争性寓于同一性中',
          '紧扣材料：生态保护与经济发展既对立又统一，通过绿色发展创造条件使生态优势转化为经济优势（在斗争中把握同一，把握和谐）',
          '写出矛盾普遍性与特殊性辩证统一（共性寓于个性之中、矛盾问题的精髓）→ 坚持具体问题具体分析（立足本地山水禀赋因地制宜）',
          '写出主要矛盾与次要矛盾辩证关系 → 坚持“两点论”和“重点论”的统一（统筹环保民生全局，又牵住绿色转型“牛鼻子”）'
        ],
        modelAnswer: '【第 1 问】① 对立统一规律是唯物辩证法的实质和核心。矛盾的同一性指对立面相互依存、相互贯通，在一定条件下相互转化（有条件的、相对的）；斗争性指对立面相互排斥、相互分离（无条件的、绝对的）。二者相互联结，斗争性寓于同一性之中，同一性通过斗争性来体现。② 材料中，“绿水青山”（生态保护）与“金山银山”（经济发展）是对立统一关系：粗放发展使二者尖锐冲突；而在绿色发展理念指引下，保护生态为高质量发展厚植根基，经济发展又反哺生态修复，通过产业转型创造了有利条件，实现了矛盾向积极方向转化。③ 方法论：必须坚持在斗争性中把握同一性，在同一性中把握斗争性，正确把握和谐状态，推动人与自然和谐共生。\n\n【第 2 问】① 矛盾的普遍性（共性）和特殊性（个性）辩证统一，共性寓于个性之中，这是关于事物矛盾问题的精髓，要求坚持具体问题具体分析。该地拒绝千篇一律的粗放模式，立足本地山水禀赋因地制宜发展林下经济和生态文旅。② 矛盾发展具有不平衡性，主要矛盾居支配地位、对事物发展起决定作用，要求坚持“两点论”和“重点论”的统一。该地既统筹治污、民生与产业全局（两点论），又紧紧扭住绿色产业转型这个“牛鼻子”（重点论），从而带动乡村全面振兴。'
      },
      {
        id: 'ca7',
        title: '押题 2（教材思考题原题 · 矛盾精髓）：中国式现代化的共同特征与中国特色',
        prob: '🔥 老师点名 Top 2（矛盾精髓）',
        material: '习近平总书记指出，中国式现代化既有各国现代化的共同特征，更有基于自己国情的中国特色，打破了“现代化=西方化”的迷思。在推进中国式现代化过程中，我国既注重顶层设计，又坚持先在自贸试验区、共同富裕示范区开展试点探索、提炼规律，再结合各地实际分类推广。',
        questions: [
          '（1）运用矛盾的普遍性和特殊性辩证关系原理，阐释“中国式现代化既有各国现代化的共同特征，更有基于自己国情的中国特色”。（18 分）',
          '（2）从唯物辩证法认识秩序与方法论角度，说明改革为何要坚持“先试点、后推广、分类施策”？（16 分）'
        ],
        keywords: ['普遍性', '共性', '无条件', '绝对', '特殊性', '个性', '有条件', '相对', '共性寓于个性', '精髓', '具体问题具体分析', '共同特征', '中国特色', '两个结合', '个别', '一般'],
        rubric: [
          '写出矛盾普遍性（共性，绝对）与特殊性（个性，相对）含义，指出任何现实事物都是共性与个性的有机统一，共性寓于个性之中（矛盾问题的精髓）',
          '紧扣材料阐释：各国现代化的共同特征体现矛盾普遍性（现代化一般规律）；基于中国国情的五大中国特色体现矛盾特殊性，既借鉴有益成果又绝不照搬西方模式',
          '指出该原理是马克思主义基本原理同中国具体实际相结合、同中华优秀传统文化相结合（“两个结合”）的哲学基础',
          '写出“个别 → 一般 → 个别”的科学认识与工作秩序，以及坚持具体问题具体分析、反对教条主义“一刀切”'
        ],
        modelAnswer: '【第 1 问】① 矛盾的普遍性即共性（无条件、绝对），特殊性即个性（有条件、相对）。二者辩证统一：任何现实事物都是共性与个性的有机统一，共性寓于个性之中，没有离开个性的共性，也没有离开共性的个性；这是关于事物矛盾问题的精髓，也是“两个结合”的哲学基础。② 各国现代化的共同特征体现了现代化建设的普遍规律（共性），中国式现代化必然遵循生产力发展与社会进步的一般规律；而我国人口规模巨大、共同富裕等国情决定了必须走具有鲜明中国特色的道路（个性）。③ 中国式现代化把现代化的共性与中国的个性有机融合，既吸收人类优秀文明成果，又打破“现代化=西方化”的教条主义迷思。\n\n【第 2 问】① 矛盾的共性与个性相统一决定了人类认识的一般规律是：由认识个别上升到认识一般，再由认识一般到认识个别的辩证发展过程。“先试点”是通过解剖个别典型提炼普遍规律（个别→一般）；“后推广”是用普遍经验指导各地实践（一般→个别）。② 矛盾特殊性要求我们在推广中必须坚持具体问题具体分析、分类施策，切忌不顾地方差异搞形而上学的“一刀切”。'
      },
      {
        id: 'ca8',
        title: '押题 3（一二章跨章王炸 · 矛盾 + 认识论）：科技自立自强“化危为机”与实践突破',
        prob: '🔥 一二章联考 Top 3',
        material: '面对外部“卡脖子”技术封锁，我国科研企业没有消极退缩，而是把外部封锁压力转化为自主研发的内生动力，集中优势资源攻克高端芯片与工业软件等关键核心技术；研发团队历经上万次极限工况测试与失败复盘，不断修正理论参数并投入产线应用，最终实现国产替代突破。',
        questions: [
          '（1）运用唯物辩证法的矛盾分析方法，说明我国企业是如何实现“化危为机”、突破技术封锁的？（17 分）',
          '（2）结合第二章实践与认识辩证运动规律，分析研发团队历经万次测试实现突破的哲学道理。（17 分）'
        ],
        keywords: ['同一性', '斗争性', '相互转化', '主要矛盾', '两点论', '重点论', '实践', '来源', '动力', '目的', '唯一标准', '感性认识', '理性认识', '第二次飞跃', '具体的、历史的统一'],
        rubric: [
          '运用考纲一章6① 矛盾同一性与斗争性原理（在斗争中把握同一，积极创造条件变外部封锁压力为自主创新动力，发扬斗争精神）',
          '运用考纲一章6③ 主要矛盾原理（坚持两点论与重点论统一，集中力量攻克“卡脖子”关键核心技术这个牛鼻子）',
          '写出考纲二章2 实践对认识的 4 大决定作用（封锁急需提供动力、万次测试提供来源与唯一检验标准、产线应用体现目的）',
          '写出考纲二章3&4 认识两次飞跃（感性→理性、理性→实践第二次飞跃更重要）及循环往复总规律'
        ],
        modelAnswer: '【第 1 问】① 矛盾的同一性和斗争性相互联结、相辅相成，同一性使矛盾双方在一定条件下相互转化，要求我们在斗争性中把握同一性、在同一性中把握斗争性。面对外部封锁，企业发扬敢于斗争、善于斗争精神，通过自主创新创造有利条件，将外部打压的“危”转化为国产研发突破的“机”。② 主要矛盾在矛盾体系中居支配地位、对事物发展起决定作用，要求坚持“两点论”和“重点论”的统一。企业集中优势资源攻克芯片与工业软件等“卡脖子”关键核心技术，牢牢牵住了高质量发展的“牛鼻子”。\n\n【第 2 问】① 实践决定认识：实践是认识的来源、发展的动力、目的和检验认识真理性的唯一标准。产业急需推动技术攻关，上万次工况测试检验并修正理论参数，最终服务于产线应用。② 认识运动经历从感性认识到理性认识、再从理性认识到实践（第二次飞跃更为重要）的过程。③ 真理是绝对性与相对性的统一，真理在同谬误斗争中发展；研发团队遵循“实践、认识、再实践、再认识，循环往复以至无穷”的总规律，推动主客观达到具体的、历史的统一。'
      },
      {
        id: 'ca2',
        title: '押题 4（第二章双核 · 认识论 + 真理价值）：深空探测突破与“科技向善”',
        prob: '🔥 第二章核心押题',
        material: '近年来我国航天探月与生物医药创新捷报频传：科研团队严格遵循天体运行与生命科学规律开展反复在轨试验，不断深化对未知领域的认识；同时国家坚持“科技向善”，出台科技伦理治理规范，确保每一项重大科技成果都服务于增进民生福祉和人类和平发展。',
        questions: [
          '（1）运用真理的绝对性与相对性、实践检验标准原理，说明人类对未知领域的科学认识为何永无止境？（17 分）',
          '（2）运用真理尺度与价值尺度的辩证统一关系，阐明科技创新为什么要坚持“科技向善”？（17 分）'
        ],
        keywords: ['客观性', '绝对性', '相对性', '直接现实性', '唯一标准', '确定性', '不确定性', '真理尺度', '价值尺度', '前提', '最广大人民', '根本利益', '具体的、历史的统一'],
        rubric: [
          '写出真理客观性与绝对性、相对性辩证统一（相互依存包含，永远由相对走向绝对，反对绝对主义和相对主义）',
          '写出实践是检验真理唯一标准（真理本性 + 实践直接现实性），且实践标准是确定性与不确定性的统一，故科学探索永无止境',
          '写出实践受真理尺度（合规律性）与价值尺度（合目的性）共同制约：价值尺度必须以真理为前提，人类需要内在尺度推动发现新真理',
          '点明价值评价的最高标准是是否推动社会进步、是否维护满足最广大人民根本利益，必须在实践中实现两尺度具体的历史的统一'
        ],
        modelAnswer: '【第 1 问】① 真理是对客观事物及其规律的正确反映，具有客观性。任何真理都是绝对性和相对性的辩证统一，绝对性寓于相对性之中，相对性包含绝对性的颗粒，人类认识永远处在由相对性走向绝对性的发展过程中。② 实践是检验真理的唯一标准，这由真理本性和实践直接现实性决定；同时实践标准是确定性（唯一、最终）与不确定性（受历史条件制约）的统一。随着航天与医药实践手段不断提升，人们的认识必然不断拓展深化、永无止境。\n\n【第 2 问】① 任何成功的实践都是真理尺度（合规律性）和价值尺度（合目的性）的辩证统一。② 一方面，价值尺度必须以真理为前提，科技创新必须严格遵循客观自然规律；另一方面，人类自身需要的内在尺度推动人们不断发现新的真理，脱离正确价值导向的科技可能带来失控风险。③ 价值评价的最高标准是是否推动社会历史进步、是否维护和满足最广大人民的需要和根本利益。坚持“科技向善”加强伦理治理，正是确保真理尺度与价值尺度在实践中实现具体的、历史的统一。'
      },
      {
        id: 'ca5',
        title: '押题 5（考纲一章2+7+8 综合）：物质与意识辩证关系 + 量变质变与辩证否定观',
        prob: '⭐ 第一章考纲综合',
        material: '面对数智化转型浪潮，科研与文化工作者从客观国情出发制定周密规划，历经十余年算力与数字技术日积月累，终于实现国风数字文创的跨越式爆发——既剔除古代封建糟粕，又保留中华优秀文化精髓并赋予时代新意；同时严守技术伦理与安全边界，确保技术服务于人。',
        questions: [
          '（1）运用考纲第一章「物质与意识的辩证关系」及主观能动性与客观规律性原理，分析上述实践取得成功的原因。（17 分）',
          '（2）结合「量变质变规律」与「辩证否定观」，谈谈材料对推进技术创新与文化传承的方法论启示。（17 分）'
        ],
        keywords: ['物质决定意识', '主观映象', '目的性和计划性', '创造性', '指导实践', '尊重客观规律', '从实际出发', '量变', '质变', '必要准备', '必然结果', '适度原则', '自我否定', '扬弃', '批判', '继承'],
        rubric: [
          '写出物质决定意识（客观世界主观映象）+ 意识能动反作用 4 表现（目的计划性、创造性、指导实践改造世界、调控行为生理）',
          '写出尊重客观规律是正确发挥主观能动性的前提，从客观国情实际出发、通过实践把规划变为现实（若涉AI可顺带点明AI是人类智能物化）',
          '写出考纲一章7 量变质变规律（量变是必要准备、质变是必然结果；“度”要求掌握适度原则，严守安全边界）',
          '写出考纲一章8① 辩证否定观（自我否定、发展与联系环节，实质是“扬弃”即既批判又继承），反对肯定一切或否定一切'
        ],
        modelAnswer: '【第 1 问】① 物质决定意识，意识是客观世界的主观映象；同时意识对物质具有能动的反作用，具有目的性和计划性、创造性、指导实践改造客观世界以及调控人行为生理的作用。工作者立足客观国情制定周密规划并创造性打造数字文创，正是正确发挥意识能动作用的体现。② 尊重客观规律是正确发挥主观能动性的前提，必须坚持一切从实际出发、实事求是，以实践为根本途径并依托一定物质技术手段，实现主观能动性与客观规律性的辩证统一。\n\n【第 2 问】① 量变质变规律指出，度是保持事物质稳定性的数量界限，要求掌握适度原则（严守技术安全边界）；量变是质变的必要准备，质变是量变的必然结果，要求踏实做好十余年技术积累并抓住机遇促成跨越飞跃。② 辩证否定观认为否定是事物的自我否定，是发展和联系的环节，实质是“扬弃”（既批判又继承），要求采取科学分析态度，反对肯定一切或否定一切，实现中华优秀传统文化创造性转化和创新性发展。'
      },
      {
        id: 'ca3',
        title: '押题 6（一三章跨章王炸 · 矛盾 + 唯物史观）：因地制宜发展新质生产力与全面深化改革',
        prob: '🔥 一三章联考重点',
        material: '发展新质生产力不能搞一种模式、一哄而上，而要根据各地资源禀赋和产业基础分类推进；同时必须进一步全面深化改革，打通束缚新质生产力发展的体制机制堵点（完善产权、要素市场与分配制度，健全配套法律法规），全过程坚持问计于民，让发展成果更多更公平惠及全体人民。',
        questions: [
          '（1）结合矛盾特殊性原理与人类社会基本矛盾运动规律，说明发展新质生产力为何既要“因地制宜”又要“深化改革”？（18 分）',
          '（2）运用唯物史观人民群众创造历史的原理，阐明改革发展为什么要坚持“以人民为中心”？（16 分）'
        ],
        keywords: ['特殊性', '具体问题具体分析', '生产力', '生产关系', '经济基础', '上层建筑', '适合', '人民群众', '物质财富', '精神财富', '社会变革', '决定力量', '群众路线'],
        rubric: [
          '写出矛盾特殊性原理（不同事物矛盾各有特点）→ 坚持具体问题具体分析，因地制宜、分类推进，反对一哄而上',
          '写出生产力与生产关系矛盾运动规律（生产力决定生产关系，生产关系反作用于生产力）→ 完善产权、要素与分配制度以解放生产力',
          '写出经济基础与上层建筑矛盾运动规律（经济基础决定上层建筑，上层建筑服务先进经济基础则推动生产力）→ 健全法律法规与政府治理',
          '写出人民群众是历史创造者（物质财富、精神财富创造者，社会变革决定力量）及党的群众路线（一切为了群众、一切依靠群众，从群众中来、到群众中去）'
        ],
        modelAnswer: '【第 1 问】① 唯物辩证法认为矛盾具有特殊性，要求坚持具体问题具体分析。各地资源禀赋和产业基础不同，决定了发展新质生产力必须因地制宜、分类指导，绝不能搞单一模式。② 唯物史观认为，生产力决定生产关系、生产关系反作用于生产力（生产关系一定要适合生产力状况规律）；经济基础决定上层建筑、上层建筑反作用于经济基础（上层建筑一定要适合经济基础状况规律）。发展新质生产力这一先进生产力，必然要求同步深化经济体制（生产关系）和法律法规治理（上层建筑）改革，破除体制堵点，形成新型生产关系。\n\n【第 2 问】① 唯物史观立足于现实的人，认为人民群众是社会历史的主体和创造者，起决定性作用：人民群众是社会物质财富的创造者、社会精神财富的创造者、社会变革的决定力量。② 这要求我们牢固树立群众观点，贯彻党的群众路线（一切为了群众，一切依靠群众，从群众中来，到群众中去）。问计于民并让成果公平惠及全体人民，正是尊重人民主体地位和首创精神的体现。'
      },
      {
        id: 'ca9',
        title: '押题 7（第三章课后思考题）：伟大精神力量反作用与科技在社会发展中的作用',
        prob: '⭐ 第三章备选押题',
        material: '从脱贫攻坚精神到载人航天精神、科学家精神，先进精神文化始终激励亿万人民攻坚克难；与此同时，“嫦娥”揽月、“奋斗者”探海、高铁飞驰等重大科技成果深刻重塑了我国现代产业体系与社会生活面貌。',
        questions: [
          '（1）运用社会存在与社会意识辩证关系原理，谈谈伟大精神力量在我国社会发展中的重要作用。（17 分）',
          '（2）结合唯物史观，阐述如何全面认识科学技术在社会发展中的作用？（17 分）'
        ],
        keywords: ['社会存在', '社会意识', '物质生产方式', '相对独立性', '不完全同步', '历史继承性', '能动的反作用', '科学技术', '第一生产力', '生产方式', '生活方式', '思维方式'],
        rubric: [
          '写出社会存在（物质生产方式是决定力量）决定社会意识，伟大精神根源于新时代中国特色社会主义伟大实践',
          '写出社会意识相对独立性 3 表现（不同步不平衡、历史继承性、能动反作用是突出表现），先进社会意识凝聚人民力量对社会发展起巨大促进作用',
          '写出科学技术是先进生产力集中体现和第一生产力，对生产方式（劳动资料/对象/劳动者）、生活方式和思维方式产生深刻变革作用',
          '辩证指出科技应用受社会制度和价值导向制约（双刃剑），须通过合理社会制度与人文价值引导使科技造福人民'
        ],
        modelAnswer: '【第 1 问】① 社会存在决定社会意识，物质生产方式是社会发展的基础和决定力量。脱贫攻坚精神、航天精神等都是在我国伟大社会实践中孕育产生的。② 社会意识具有相对独立性（与社会存在不完全同步不平衡、具历史继承性、对社会存在具能动反作用），其中能动反作用是突出表现：先进的社会意识反映社会发展规律，能通过武装和指导人民群众实践对社会发展起巨大促进作用。伟大精神正是激励全国人民推进现代化的强大精神动力。\n\n【第 2 问】① 科学技术是生产力中的重要因素，是先进生产力的集中体现和主要标志，是第一生产力。② 科技革命深刻改变生产方式（提升生产工具、拓展劳动对象、提高劳动者素质）、改变人们的生活方式并促进思维方式变革，是推动社会历史进步的革命力量。③ 同时科技应用具有双重效应，必须依靠社会主义制度优势和以人民为中心的价值导向加以规范引导，使其更好造福人类。'
      },
      {
        id: 'ca4',
        title: '押题 8（后四章防冷门兜底）：当代资本主义新变化实质与人类命运共同体',
        prob: '🛡️ 后四章兜底必看',
        material: '二战后西方国家推行法人资本所有制、职工持股与高福利，但 21 世纪以来欧美频现产业空心化、国际金融资本过度膨胀、债务危机、“否决政治”与社会撕裂，个别国家甚至大搞贸易保护和“脱钩断链”。',
        questions: [
          '（1）如何正确认识当代资本主义新变化的原因、实质与 21 世纪新特征？（18 分）',
          '（2）结合经济全球化的双重影响，评析“脱钩断链”为何违背历史发展规律？（16 分）'
        ],
        keywords: ['科学技术革命', '工人阶级', '基本框架', '根本性质', '国际金融垄断资本主义', '经济发展失调', '政治体制失灵', '社会融合机制失效', '历史过渡性', '生产全球化', '双刃剑', '人类命运共同体'],
        rubric: [
          '写出新变化 4 原因（科技革命和生产力发展是根本推动力量、工人斗争、社会主义影响、改良政党）',
          '点明 2 点实质：一般规律与资本主义经济规律作用的结果；是在资本主义制度基本框架内的变化，未改变资本主义生产关系根本性质和基本矛盾',
          '写出 21 世纪新特征（国际金融垄断资本主义最突出、数字化、阶层分化、霸权主义）及三大乱象（经济失调/政治失灵/社会融合失效），指出其历史过渡性',
          '写出经济全球化三大表现与双刃剑影响，指出“脱钩断链”违背生产力与社会化大生产规律，应以人类命运共同体推动开放包容普惠平衡共赢'
        ],
        modelAnswer: '【第 1 问】① 原因：科技革命和生产力发展（根本推动力量）、工人阶级斗争（重要力量）、社会主义制度优越性影响、改良主义政党改革。② 实质：是在资本主义制度基本框架内的自我调节，并没有改变私有制、雇佣劳动和追逐剩余价值的根本性质，也未消除资本主义基本矛盾。③ 21 世纪呈现数字化转型、国际金融垄断资本主义（最突出最鲜明特征）、阶级层级复杂化和霸权主义新特征，暴露出经济发展失调、政治体制失灵、社会融合机制失效三大矛盾，证明其具有历史过渡性，必然为社会主义所代替。\n\n【第 2 问】① 经济全球化（生产、贸易、金融全球化）是科技进步、生产力发展和社会化大生产的必然结果。② 它是一把“双刃剑”，既促进技术贸易发展，也伴随收益失衡与风险传导，但根源在于资本逐利与全球治理赤字。人为“脱钩断链”违背客观经济规律，唯有秉持人类命运共同体理念，才能引导经济全球化走向开放、包容、普惠、平衡、共赢。'
      }
    ];

    function scoreDraft(t, text) {
      var clean = String(text || '').replace(/\s+/g, '');
      if (!clean) return null;
      var kws = t.keywords || [];
      var hit = [];
      var miss = [];
      kws.forEach(function (kw) {
        var normKw = kw.replace(/[“”"、，,\s]/g, '');
        if (clean.indexOf(normKw) >= 0) {
          hit.push(kw);
        } else {
          // 双字词根近似命中
          var grams = [];
          for (var i = 0; i < normKw.length - 1; i++) grams.push(normKw.slice(i, i + 2));
          var gHit = grams.filter(function (g) { return clean.indexOf(g) >= 0; }).length;
          if (grams.length >= 2 && gHit / grams.length >= 0.7) hit.push(kw);
          else miss.push(kw);
        }
      });
      var kwRatio = kws.length ? (hit.length / kws.length) : 0;
      var lenBonus = Math.min(1, clean.length / 220);
      var rawPts = Math.round((kwRatio * 0.78 + lenBonus * 0.22) * 34);
      if (hit.length === 0) rawPts = Math.min(6, Math.round(lenBonus * 6));
      return {
        score: Math.max(0, Math.min(34, rawPts)),
        hit: hit,
        miss: miss,
        len: clean.length
      };
    }

    function render() {
      var t = TOPICS[activeCase];
      var checkedCount = t.rubric.filter(function (_, i) { return !!checks[t.id + ':' + i]; }).length;
      var curDraft = drafts[t.id] || '';
      var gRes = gradeResults[t.id] || null;

      var html = '<div class="card">' +
        '<div class="section-title"><span>📝 34 分压轴分析题 · 矛盾与一二三章靶向工坊</span><span class="badge badge-warn">老师划重点专版</span></div>' +
        '<p class="muted" style="margin:0 0 10px;">前 6 套全部紧扣老师划重点（<strong>矛盾全家桶 + 一二章 40 分核心 + 第三章联考</strong>）！支持勾选采分点自检，或直接在下方输入你的答题要点实时测算 34 分得分。</p>' +
        '<div class="pill-tabs" style="margin-bottom:0;">';

      TOPICS.forEach(function (item, idx) {
        var solved = ctx.isSolved && ctx.isSolved('case_analysis', item.id);
        html += '<button type="button" class="pill-tab ' + (idx === activeCase ? 'active' : '') + (solved ? ' done' : '') + '" data-ca-tab="' + idx + '">' + (solved ? '✓ ' : (idx < 3 ? '🔥 ' : '')) + '押题 ' + (idx + 1) + '</button>';
      });
      html += '</div></div>';

      html += '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<strong style="font-size:16px;">' + esc(t.title) + '</strong>' +
          '<span class="badge badge-warn">' + esc(t.prob) + '</span>' +
        '</div>' +
        '<div class="callout analogy" style="margin:8px 0;"><div class="callout-title">📄 模拟考场真题材料</div><div>' + esc(t.material) + '</div></div>' +
        '<div class="callout" style="margin:8px 0;"><div class="callout-title">❓ 考场设问（共 34 分）</div><div>' + t.questions.map(function (q) { return '<div style="margin:4px 0;"><strong>' + esc(q) + '</strong></div>'; }).join('') + '</div></div>';

      // 在线试写 & 34分采分词秒批区
      html += '<div class="ca-draft-box" style="margin:12px 0;padding:13px 14px;border:1px solid var(--border);border-radius:12px;background:var(--surface-2);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<strong style="font-size:14.2px;">✍️ 考场实战默写 / 提纲试写（自动检测阅卷采分词）</strong>' +
          '<button type="button" class="mini-btn" id="btn-ca-draft-toggle">' + (showDraftBox ? '收起作答框' : '展开作答框') + '</button>' +
        '</div>';

      if (showDraftBox) {
        var curAiRep = aiReports[t.id] || null;
        var isAiBusy = aiLoadingId === t.id;
        html += '<textarea id="ca-draft-input" rows="4" data-no-enter-jump="1" placeholder="不用写长篇大论，直接默写你想到的【原理名称 + 核心辩证句 + 方法论关键词】即可测算采分率…" style="width:100%;padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text);font-family:inherit;font-size:14px;line-height:1.65;resize:vertical;">' + esc(curDraft) + '</textarea>' +
          '<div class="btn-row" style="margin-top:8px;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-ca-ai-grade"' + (isAiBusy ? ' disabled' : '') + '>' + (isAiBusy ? '⏳ AI 按34分得分点阅卷中…' : '🧑‍🏫 AI 老师按34分得分点精批') + '</button>' +
            '<button type="button" class="btn btn-soft btn-sm" id="btn-ca-grade">⚡ 离线采分词秒批</button>' +
            (curDraft ? '<button type="button" class="btn btn-outline btn-sm" id="btn-ca-clear">清空</button>' : '') +
          '</div>';

        if (isAiBusy) {
          html += '<div class="ai-live-grading-bar" style="margin-top:10px;"><span class="ai-live-dot"></span><span>🧑‍🏫 内置 AI 阅卷老师正在按 4 大阅卷得分点（共 34 分）逐条批改… 已生成 <strong id="ca-ai-live-chars">' + aiLiveChars + '</strong> 字</span></div>';
        }

        if (curAiRep && curAiRep.itemGrade) {
          var ag = curAiRep.itemGrade;
          var rb = (window.ExamSprint.power && window.ExamSprint.power.renderRubricBreakdownHtml)
            ? window.ExamSprint.power.renderRubricBreakdownHtml(ag.rubricPoints)
            : '';
          html += '<div class="card score-q-card verdict-' + esc(ag.verdict || 'partial') + '" style="margin-top:10px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
              '<strong>🧑‍🏫 AI 老师 34 分按点批改结果：' + curAiRep.score + ' / 34 分（已入档我的考试）</strong>' +
              '<button type="button" class="mini-btn" id="btn-ca-go-myexams">📋 查看我的考试 & 薄弱板块 →</button>' +
            '</div>' +
            rb +
            (ag.comment ? '<div class="score-ai-fb-line" style="margin-top:6px;"><strong>📝 老师总评：</strong>' + esc(ag.comment) + '</div>' : '') +
            (ag.suggestion ? '<div class="score-ai-fb-tip" style="margin-top:6px;">💡 提分建议：' + esc(ag.suggestion) + '</div>' : '') +
          '</div>';
        }

        if (gRes) {
          html += '<div class="callout ' + (gRes.score >= 24 ? 'exam' : 'trap') + '" style="margin-top:10px;">' +
            '<div class="callout-title">📊 本地阅卷预估：<strong>' + gRes.score + ' / 34 分</strong>（命中采分词 ' + gRes.hit.length + ' / ' + (gRes.hit.length + gRes.miss.length) + ' 个 · 共 ' + gRes.len + ' 字）</div>' +
            (gRes.hit.length ? '<div style="margin-top:6px;font-size:13px;">✅ <strong>已踩中得分词：</strong>' + gRes.hit.map(function (w) { return '<span class="badge badge-ok" style="margin:2px 4px 2px 0;">✓ ' + esc(w) + '</span>'; }).join('') + '</div>' : '') +
            (gRes.miss.length ? '<div style="margin-top:6px;font-size:13px;">⚠️ <strong>建议补齐关键词：</strong>' + gRes.miss.map(function (w) { return '<span class="badge badge-warn" style="margin:2px 4px 2px 0;">+ ' + esc(w) + '</span>'; }).join('') + '</div>' : '<div style="margin-top:6px;font-size:13px;">🎉 太牛了！本题核心阅卷采分词全部命中！</div>') +
          '</div>';
        }
      }
      html += '</div>';

      html += '<div style="margin:12px 0 8px;display:flex;justify-content:space-between;align-items:center;">' +
          '<strong>✅ 阅卷采分点清单自检（逐条核对）</strong>' +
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
        '<button type="button" class="btn btn-primary btn-sm" id="btn-ca-toggle">' + (showModel ? '🙈 收起满分参考范文' : '👀 展开 34 分标准参考范文') + '</button>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-ca-next-topic">下一套押题 →</button>' +
      '</div>';

      if (showModel) {
        html += '<div class="callout exam" style="margin-top:12px;">' +
          '<div class="callout-title">🏆 34 分考场标准参考答案（直接可背结构）</div>' +
          '<div style="white-space:pre-line;line-height:1.82;">' + esc(t.modelAnswer) + '</div>' +
        '</div>';
      }
      html += '</div>';

      container.innerHTML = html;
      var ta = container.querySelector('#ca-draft-input');
      if (ta) {
        ta.addEventListener('input', function () {
          drafts[t.id] = ta.value;
        });
      }
      var dTog = container.querySelector('#btn-ca-draft-toggle');
      if (dTog) dTog.onclick = function () { showDraftBox = !showDraftBox; render(); };
      var gBtn = container.querySelector('#btn-ca-grade');
      if (gBtn) gBtn.onclick = function () {
        var txt = drafts[t.id] || '';
        if (!txt.trim()) { ctx.showToast('请先在作答框写下你的答题要点或关键词！'); return; }
        var res = scoreDraft(t, txt);
        gradeResults[t.id] = res;
        ctx.recordResult('case_analysis', res && res.score >= 20);
        if (res && res.score >= 22 && ctx.markSolved) ctx.markSolved('case_analysis', t.id, TOPICS.length);
        render();
      };
      var goMeBtn = container.querySelector('#btn-ca-go-myexams');
      if (goMeBtn) goMeBtn.onclick = function () {
        if (window.ExamSprint && window.ExamSprint.navigate) {
          window.ExamSprint.navigate({ tab: 'me', meSub: 'exams' });
        }
      };
      var aiBtn = container.querySelector('#btn-ca-ai-grade');
      if (aiBtn) aiBtn.onclick = function () {
        var txt = (drafts[t.id] || '').trim();
        if (!txt) { ctx.showToast('请先写下你的作答思路或答案草稿，再点 AI 按得分点精批！'); return; }
        var marxCourse = (window.ExamSprint.courses || []).find(function (c) { return c.id === 'marx-2026'; });
        if (marxCourse && window.ExamSprint.power && typeof window.ExamSprint.power.gradeSingleSubjective === 'function') {
          var weights = [8, 9, 9, 8];
          var customRubric = (t.rubric || []).map(function (rStr, ri) {
            return {
              label: '得分点 ' + (ri + 1) + '：' + rStr.slice(0, 22) + (rStr.length > 22 ? '…' : ''),
              max: weights[ri] || Math.round(34 / Math.max(1, t.rubric.length)),
              kws: [],
              refText: rStr
            };
          });
          aiLoadingId = t.id;
          aiLiveChars = 0;
          render();
          window.ExamSprint.power.gradeSingleSubjective(marxCourse, {
            id: 'case-' + t.id,
            tag: '34分材料分析题',
            title: t.title,
            question: '【材料】' + t.material + '\n' + t.questions.join('\n'),
            rawAnswer: t.modelAnswer,
            referenceAnswer: t.modelAnswer,
            customRubric: customRubric,
            points: 34
          }, txt, {
            onProgress: function (chars) {
              aiLiveChars = chars;
              var el = document.getElementById('ca-ai-live-chars');
              if (el) el.textContent = String(chars);
            },
            onSuccess: function (rep) {
              aiLoadingId = '';
              aiReports[t.id] = rep;
              ctx.recordResult('case_analysis', rep.score >= 20);
              if (rep.score >= 22 && ctx.markSolved) ctx.markSolved('case_analysis', t.id, TOPICS.length);
              render();
            },
            onError: function () {
              aiLoadingId = '';
              render();
            }
          });
        } else {
          ctx.showToast('AI 助教未就绪，已为你执行本地采分词秒批！');
          gradeResults[t.id] = scoreDraft(t, txt);
          render();
        }
      };
      var cBtn = container.querySelector('#btn-ca-clear');
      if (cBtn) cBtn.onclick = function () { drafts[t.id] = ''; delete gradeResults[t.id]; delete aiReports[t.id]; render(); };
      var nxBtn = container.querySelector('#btn-ca-next-topic');
      if (nxBtn) nxBtn.onclick = function () { activeCase = (activeCase + 1) % TOPICS.length; showModel = false; render(); };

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
          var allChecked = t.rubric.every(function (_, i) { return !!checks[t.id + ':' + i]; });
          if (checks[key]) ctx.recordResult('case_analysis', true);
          if (allChecked && ctx.markSolved) ctx.markSolved('case_analysis', t.id, TOPICS.length);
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
