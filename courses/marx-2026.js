/**
 * 马克思主义基本原理（2026 期末零基础速通课程包）
 * 严格对齐：2025-2026第二学期核心知识点提纲 + 《马克思主义基本原理（2023年版）》官方教材
 * 包含：课程概览、4天速通路线、8大零基础保姆级精讲（含8张定制SVG知识图谱）、14道必背简答与分析题模板、考前速记小抄
 */
(function () {
  'use strict';

  var SVG = {
    introMap: `<svg viewBox="0 0 640 295" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="295" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">导论全景图：三大来源 · 三大组成 · 四大基本特征</text>
      <rect x="18" y="42" width="192" height="122" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="114" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">三大直接理论来源</text>
      <text x="30" y="86" font-size="11.5" fill="var(--text, #262320)">① 德国古典哲学</text>
      <text x="30" y="106" font-size="11.5" fill="var(--text, #262320)">② 英国古典政治经济学</text>
      <text x="30" y="126" font-size="11.5" fill="var(--text, #262320)">③ 英法空想社会主义</text>
      <text x="30" y="148" font-size="10.5" fill="var(--text-muted, #6c655d)">+ 三大科学发现：细胞/能量/进化论</text>
      <rect x="224" y="42" width="192" height="122" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="320" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d7a5f">三大基本组成部分</text>
      <text x="236" y="86" font-size="11.5" font-weight="700" fill="var(--text, #262320)">① 马克思主义哲学（世界观）</text>
      <text x="236" y="106" font-size="11.5" font-weight="700" fill="var(--text, #262320)">② 马克思主义政治经济学</text>
      <text x="236" y="126" font-size="11.5" font-weight="700" fill="var(--text, #262320)">③ 科学社会主义（归宿）</text>
      <text x="236" y="148" font-size="10.5" font-weight="700" fill="#1d7a5f">两大发现：唯物史观 + 剩余价值</text>
      <rect x="430" y="42" width="192" height="122" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#b35012" stroke-width="1.5"/>
      <text x="526" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">四大鲜明基本特征</text>
      <text x="442" y="86" font-size="11.5" fill="var(--text, #262320)">• 科学性（科学世界观基础）</text>
      <text x="442" y="106" font-size="11.5" fill="var(--text, #262320)">• 人民性（本质属性·人民至上）</text>
      <text x="442" y="126" font-size="11.5" fill="var(--text, #262320)">• 实践性（首要基本观点）</text>
      <text x="442" y="146" font-size="11.5" fill="var(--text, #262320)">• 发展性（开放·与时俱进）</text>
      <rect x="18" y="178" width="604" height="102" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="320" y="200" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text, #262320)">发展时间轴：1848 公开问世 → 列宁主义 → 中国化时代化「两个结合」</text>
      <text x="34" y="224" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="#0f7699">1848.2《共产党宣言》</tspan>：公开问世标志　｜　<tspan font-weight="800" fill="#1d7a5f">1917 十月革命</tspan>：一国/数国首先胜利，理想变现实</text>
      <text x="34" y="246" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="#b35012">三次飞跃</tspan>：毛泽东思想 → 中国特色社会主义理论体系 → 习近平新时代中国特色社会主义思想（六个必须坚持）</text>
      <text x="34" y="268" font-size="11.5" font-weight="700" fill="#b8332a">• 一句话概括基本特征：科学性与革命性的统一（人民性、实践性、发展性集中体现为革命性）</text>
    </svg>`,

    materialismMap: `<svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="300" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">唯物论核心架构：哲学基本问题 · 物质与意识 · 运动与静止</text>
      <rect x="18" y="42" width="604" height="58" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="320" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">全部哲学的基本问题：思维和存在（物质和意识）的关系问题</text>
      <text x="320" y="86" text-anchor="middle" font-size="11.5" fill="var(--text, #262320)">第一方面（何者第一性）→ <tspan font-weight="800" fill="#1d7a5f">唯物主义 vs 唯心主义</tspan>　｜　第二方面（有无同一性）→ <tspan font-weight="800" fill="#b35012">可知论 vs 不可知论</tspan></text>
      <rect x="18" y="112" width="294" height="106" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="165" y="133" text-anchor="middle" font-size="13" font-weight="800" fill="#1d7a5f">物质与意识的辩证关系</text>
      <text x="30" y="155" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">物质唯一特性</tspan>：客观实在性（列宁定义）</text>
      <text x="30" y="174" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">意识本质</tspan>：人脑机能 + 客观世界的主观映象</text>
      <text x="30" y="193" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">反作用 4 表现</tspan>：目的计划/创造/指导实践/调控生理</text>
      <text x="30" y="210" font-size="10.5" font-weight="700" fill="#b8332a">• 2023高频：AI 是人类智能物化，不能取代人类意识！</text>
      <rect x="328" y="112" width="294" height="106" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#b35012" stroke-width="1.5"/>
      <text x="475" y="133" text-anchor="middle" font-size="13" font-weight="800" fill="#b35012">运动与静止 · 时间与空间</text>
      <text x="340" y="155" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">运动</tspan>：物质根本属性/存在方式（绝对、无条件）</text>
      <text x="340" y="174" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">相对静止</tspan>：位置暂不变 / 根本性质暂不变（相对）</text>
      <text x="340" y="193" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">辩证关系</tspan>：动中有静、静中有动（对立统一）</text>
      <text x="340" y="210" font-size="10.5" font-weight="700" fill="#0f7699">• 时空基本存在形式：时间一维性 · 空间三维性</text>
      <rect x="18" y="230" width="604" height="56" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="320" y="251" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text, #262320)">主观能动性与客观规律性辩证统一（分析题常考方法论）</text>
      <text x="320" y="273" text-anchor="middle" font-size="11.5" fill="var(--text, #262320)">尊重客观规律是前提 + 发挥主观能动性认识利用规律 ｜ 3 条件：从实际出发（前提）+ 实践（根本途径）+ 物质条件</text>
    </svg>`,

    dialecticsMap: `<svg viewBox="0 0 640 315" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="315" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">唯物辩证法总图：两大总特征 + 三大规律（34分分析题头号考点！）</text>
      <rect x="18" y="42" width="294" height="58" rx="9" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">总特征① 普遍联系</text>
      <text x="165" y="84" text-anchor="middle" font-size="11" fill="var(--text, #262320)">客观性 · 普遍性 · 多样性 · 条件性（可改变但守规律）</text>
      <rect x="328" y="42" width="294" height="58" rx="9" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d7a5f">总特征② 永恒发展</text>
      <text x="475" y="84" text-anchor="middle" font-size="11" fill="var(--text, #262320)">实质：新事物产生、旧事物灭亡（合乎历史前进方向）</text>
      <rect x="18" y="112" width="604" height="92" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="#b8332a" stroke-width="1.8"/>
      <text x="320" y="133" text-anchor="middle" font-size="13" font-weight="800" fill="#b8332a">核心与实质：对立统一规律（揭示发展「内在动力」 · 根本方法：矛盾分析法）</text>
      <text x="30" y="155" font-size="11.5" fill="var(--text, #262320)">① <tspan font-weight="800">同一性(相对/依存转化) vs 斗争性(绝对/排斥分离)</tspan> → 斗争性寓于同一性中；在斗争中把握同一、把握和谐</text>
      <text x="30" y="175" font-size="11.5" fill="var(--text, #262320)">② <tspan font-weight="800">普遍性(共性/绝对) vs 特殊性(个性/相对)</tspan> → <tspan font-weight="800" fill="#b8332a">矛盾问题的精髓</tspan>！共性寓于个性；具体问题具体分析</text>
      <text x="30" y="195" font-size="11.5" fill="var(--text, #262320)">③ <tspan font-weight="800">不平衡性（主次矛盾 &amp; 矛盾主次方面）</tspan> → 性质由主要矛盾主要方面决定；坚持<tspan font-weight="800" fill="#0f7699">「两点论」和「重点论」统一</tspan></text>
      <rect x="18" y="216" width="294" height="86" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#b35012" stroke-width="1.5"/>
      <text x="165" y="237" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">量变质变规律（渐进性与飞跃性）</text>
      <text x="30" y="258" font-size="11" fill="var(--text, #262320)">• 度（关节点）→ 坚持<tspan font-weight="800">适度原则</tspan></text>
      <text x="30" y="276" font-size="11" fill="var(--text, #262320)">• 量变是必要准备，质变是必然结果且相互渗透</text>
      <text x="30" y="294" font-size="10.5" font-weight="700" fill="#b35012">• 方法论：日常踏实积累 + 抓住机遇促成质变</text>
      <rect x="328" y="216" width="294" height="86" rx="10" fill="var(--surface-2, #eae4d9)" stroke="#46687a" stroke-width="1.5"/>
      <text x="475" y="237" text-anchor="middle" font-size="12.5" font-weight="800" fill="#46687a">否定之否定规律（前进性与曲折性）</text>
      <text x="340" y="258" font-size="11" fill="var(--text, #262320)">• 辩证否定实质是<tspan font-weight="800">「扬弃」</tspan>（既批判又继承）</text>
      <text x="340" y="276" font-size="11" fill="var(--text, #262320)">• 两次否定三阶段：波浪式前进、螺旋式上升</text>
      <text x="340" y="294" font-size="10.5" font-weight="700" fill="#46687a">• 方法论：科学分析反全盘肯定否定 + 坚定信心</text>
    </svg>`,

    epistemologyMap: `<svg viewBox="0 0 640 305" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="mx4-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#0f7699"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="305" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第二章全景：实践与认识两次飞跃 · 真理与价值辩证统一</text>
      <rect x="20" y="44" width="146" height="72" rx="9" fill="#0f7699"/>
      <text x="93" y="66" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">社会实践</text>
      <text x="93" y="85" text-anchor="middle" font-size="10.5" fill="#e6f4f8">主体·客体·中介</text>
      <text x="93" y="103" text-anchor="middle" font-size="10.5" fill="#e6f4f8">来源/动力/目的/标准</text>
      <line x1="168" y1="80" x2="210" y2="80" stroke="#0f7699" stroke-width="2" marker-end="url(#mx4-arr)"/>
      <text x="189" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="#0f7699">第1次飞跃</text>
      <rect x="214" y="44" width="176" height="72" rx="9" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="302" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="#1d7a5f">感性认识 → 理性认识</text>
      <text x="302" y="84" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">感觉·知觉·表象（现象/直接）</text>
      <text x="302" y="102" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">概念·判断·推理（本质/抽象）</text>
      <line x1="392" y1="80" x2="444" y2="80" stroke="#0f7699" stroke-width="2" marker-end="url(#mx4-arr)"/>
      <text x="418" y="72" text-anchor="middle" font-size="10" font-weight="800" fill="#b8332a">第2次飞跃★</text>
      <rect x="448" y="44" width="172" height="72" rx="9" fill="var(--surface-warm, #f7e4d4)" stroke="#b35012" stroke-width="1.5"/>
      <text x="534" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="#b35012">回到实践（更重要!）</text>
      <text x="534" y="84" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">指导改造世界 + 检验发展真理</text>
      <text x="534" y="102" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b35012">具体的、历史的统一</text>
      <rect x="18" y="130" width="294" height="100" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="165" y="151" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">真理观（求真 · 合规律性）</text>
      <text x="30" y="172" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">客观性</tspan>（本质属性）→ 决定内容<tspan font-weight="800">一元性</tspan></text>
      <text x="30" y="191" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">绝对性与相对性统一</tspan>（反绝对主义/相对主义）</text>
      <text x="30" y="210" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">实践唯一标准</tspan>：真理本性 + 实践<tspan font-weight="800" fill="#b8332a">直接现实性</tspan></text>
      <rect x="328" y="130" width="294" height="100" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="475" y="151" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d7a5f">价值观（求善美 · 合目的性）</text>
      <text x="340" y="172" font-size="11" fill="var(--text, #262320)">• 含义：主客体之间的<tspan font-weight="800">意义关系</tspan></text>
      <text x="340" y="191" font-size="11" fill="var(--text, #262320)">• 四大特性：<tspan font-weight="800">主体性·客观性·多维性·社会历史性</tspan></text>
      <text x="340" y="210" font-size="11" fill="var(--text, #262320)">• 最高评价标准：是否符合<tspan font-weight="800" fill="#1d7a5f">最广大人民根本利益</tspan></text>
      <rect x="18" y="242" width="604" height="50" rx="9" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="320" y="263" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text, #262320)">真理与价值在实践中的辩证统一：成功实践 = 真理尺度(前提) + 价值尺度(动力)</text>
      <text x="320" y="282" text-anchor="middle" font-size="11" fill="var(--text-muted, #6c655d)">实践类型：物质生产实践（最基本）· 社会政治实践 · 科学文化实践 + 派生新形式「虚拟实践」</text>
    </svg>`,

    historyMap: `<svg viewBox="0 0 640 305" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="mx5-up" viewBox="0 0 10 10" refX="5" refY="2" markerWidth="6" markerHeight="6" orient="auto"><path d="M 1 9 L 5 1 L 9 9 z" fill="#1d7a5f"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="305" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">唯物史观大厦图：两大基本矛盾运动规律 + 人民群众主体地位</text>
      <rect x="24" y="44" width="356" height="52" rx="9" fill="var(--surface-warm, #f7e4d4)" stroke="#b35012" stroke-width="1.5"/>
      <text x="202" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">上层建筑（观念上层建筑 + 政治上层建筑[主导·国家政权核心]）</text>
      <text x="202" y="84" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">反作用于经济基础（服务先进经济基础则推动，否则阻碍）</text>
      <text x="202" y="110" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f7699">▲ 决定（规律②：上层建筑一定要适合经济基础状况） ▼ 反作用</text>
      <rect x="24" y="118" width="356" height="52" rx="9" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="202" y="139" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">生产关系 / 经济基础（所有制最基本 · 人与人 · 分配关系）</text>
      <text x="202" y="158" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">反作用于生产力（落后或人为「拔高」都会阻碍生产力）</text>
      <text x="202" y="184" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1d7a5f">▲ 决定（规律①：生产关系一定要适合生产力状况） ▼ 反作用</text>
      <rect x="24" y="192" width="356" height="52" rx="9" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.8"/>
      <text x="202" y="213" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d7a5f">生产力（劳动资料[工具] · 劳动对象 · 劳动者[最活跃] + 科技第一生产力）</text>
      <text x="202" y="232" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">社会进步的最高标准 · 物质生产方式是社会发展的决定力量</text>
      <rect x="396" y="44" width="226" height="200" rx="10" fill="var(--surface-2, #eae4d9)" stroke="#46687a" stroke-width="1.5"/>
      <text x="509" y="66" text-anchor="middle" font-size="12.5" font-weight="800" fill="#46687a">社会意识 &amp; 历史创造者</text>
      <text x="408" y="88" font-size="11" font-weight="800" fill="#0f7699">社会存在 ⇄ 社会意识</text>
      <text x="408" y="106" font-size="10.5" fill="var(--text, #262320)">• 相对独立性：不同步/继承/反作用</text>
      <text x="408" y="128" font-size="11" font-weight="800" fill="#1d7a5f">人民群众决定作用（3点）</text>
      <text x="408" y="146" font-size="10.5" fill="var(--text, #262320)">① 物质财富创造者</text>
      <text x="408" y="163" font-size="10.5" fill="var(--text, #262320)">② 精神财富创造者</text>
      <text x="408" y="180" font-size="10.5" fill="var(--text, #262320)">③ 社会变革的决定力量</text>
      <text x="408" y="202" font-size="11" font-weight="800" fill="#b35012">评价历史人物两大方法</text>
      <text x="408" y="220" font-size="10.5" fill="var(--text, #262320)">• 历史分析方法 + 阶级分析方法</text>
      <text x="408" y="236" font-size="10.5" fill="var(--text-muted, #6c655d)">• 不能改变历史发展总方向</text>
      <rect x="24" y="254" width="598" height="38" rx="8" fill="#122130"/>
      <text x="323" y="278" text-anchor="middle" font-size="11.5" font-weight="700" fill="#faf9f6">党的群众路线：一切为了群众，一切依靠群众，从群众中来，到群众中去 ｜ 人的本质：一切社会关系的总和</text>
    </svg>`,

    polEconMap: `<svg viewBox="0 0 640 310" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="310" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第四章政治经济学：劳动价值论 → 剩余价值论 → 资本积累与垄断</text>
      <rect x="18" y="42" width="294" height="114" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">商品二因素 ⇐ 劳动二重性</text>
      <text x="30" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">使用价值</tspan>(自然属性) ⇐ <tspan font-weight="800">具体劳动</tspan></text>
      <text x="30" y="103" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">价值</tspan>(社会属性) ⇐ <tspan font-weight="800">抽象劳动</tspan></text>
      <text x="30" y="122" font-size="11" fill="var(--text, #262320)">• 价值量 ∝ 社会必要劳动时间，∝ 1/劳动生产率</text>
      <text x="30" y="141" font-size="10.5" font-weight="700" fill="#0f7699">• 货币基本职能：价值尺度 + 流通手段</text>
      <rect x="328" y="42" width="294" height="114" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="#b8332a" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b8332a">资本构成与剩余价值率（必考公式）</text>
      <text x="340" y="85" font-size="12" font-weight="800" fill="var(--text, #262320)">商品价值：W = c(不变) + v(可变) + m(剩余价值)</text>
      <text x="340" y="106" font-size="11.5" font-weight="800" fill="#b8332a">剩余价值率：m' = m / v = 剩余劳动 / 必要劳动</text>
      <text x="340" y="125" font-size="11" fill="var(--text, #262320)">• 资本有机构成 = c : v（由技术构成决定并反映之）</text>
      <text x="340" y="143" font-size="10.5" fill="var(--text-muted, #6c655d)">• c 只转移不增殖；v 买劳动力，是 m 的唯一源泉！</text>
      <rect x="18" y="168" width="294" height="126" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#b35012" stroke-width="1.5"/>
      <text x="165" y="189" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">剩余价值 2 种生产方式</text>
      <text x="30" y="210" font-size="11" fill="var(--text, #262320)">① <tspan font-weight="800">绝对剩余价值</tspan>：必要劳动时间不变，</text>
      <text x="42" y="227" font-size="11" fill="var(--text, #262320)">靠<tspan font-weight="800" fill="#b8332a">延长工作日</tspan>或<tspan font-weight="800" fill="#b8332a">提高劳动强度</tspan></text>
      <text x="30" y="248" font-size="11" fill="var(--text, #262320)">② <tspan font-weight="800">相对剩余价值</tspan>：工作日不变，全社会</text>
      <text x="42" y="265" font-size="11" fill="var(--text, #262320)">生产率提高 → <tspan font-weight="800" fill="#1d7a5f">缩短必要劳动时间</tspan></text>
      <text x="30" y="284" font-size="10.5" font-weight="700" fill="#b35012">※ 单个企业追超额 m → 客观导致相对 m</text>
      <rect x="328" y="168" width="294" height="126" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="475" y="189" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d7a5f">资本积累 &amp; 垄断阶段</text>
      <text x="340" y="210" font-size="11" fill="var(--text, #262320)">• 资本积累(m资本化) → c:v 提高 → <tspan font-weight="800">相对过剩人口</tspan></text>
      <text x="340" y="229" font-size="11" fill="var(--text, #262320)">• 生产/资本集中 → 垄断（<tspan font-weight="800" fill="#b8332a">不消除竞争</tspan>）</text>
      <text x="340" y="248" font-size="11" fill="var(--text, #262320)">• 金融寡头：经济「参与制」+ 政治「个人联合」</text>
      <text x="340" y="267" font-size="11" fill="var(--text, #262320)">• 垄断价格（高/低价）：<tspan font-weight="800">没有否定价值规律</tspan></text>
      <text x="340" y="285" font-size="10.5" font-weight="700" fill="#1d7a5f">• 国家垄断实质：服务私人垄断，未改基本矛盾</text>
    </svg>`,

    modernCapMap: `<svg viewBox="0 0 640 295" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="295" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第五章全景：经济全球化 · 当代资本主义新变化 · 历史地位与趋势</text>
      <rect x="18" y="42" width="294" height="114" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">经济全球化（双刃剑）</text>
      <text x="30" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">三大表现</tspan>：生产 · 贸易 · 金融全球化</text>
      <text x="30" y="103" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">三大动因</tspan>：科技生产力(根本) · 跨国公司 · 体制组织</text>
      <text x="30" y="122" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800" fill="#1d7a5f">积极</tspan>：技术管理 / 就业 / 贸易 / 跨国公司</text>
      <text x="30" y="141" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800" fill="#b8332a">消极</tspan>：收益不平等 / 资源环境 / 危机传导风险</text>
      <rect x="328" y="42" width="294" height="114" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#b35012" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">二战后变化 + 21 世纪四大新特征</text>
      <text x="340" y="84" font-size="11" fill="var(--text, #262320)">• 所有制：<tspan font-weight="800">法人资本所有制</tspan>居主导 + 国家资本</text>
      <text x="340" y="103" font-size="11" fill="var(--text, #262320)">• 根本动因：<tspan font-weight="800">科技革命与生产力发展</tspan></text>
      <text x="340" y="122" font-size="11" font-weight="700" fill="#b8332a">• 实质：制度框架内调整，未改剥削本质与基本矛盾</text>
      <text x="340" y="141" font-size="10.5" fill="var(--text, #262320)">• 21世纪最突出特征：<tspan font-weight="800">国际金融垄断资本主义</tspan></text>
      <rect x="18" y="168" width="604" height="112" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="320" y="189" text-anchor="middle" font-size="13" font-weight="800" fill="#1d7a5f">世界大变局三大乱象 &amp; 资本主义为社会主义代替的四重必然性</text>
      <text x="32" y="212" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="#b8332a">三大矛盾冲突</tspan>：① 经济发展失调（虚拟化/福利/债务） ② 政治体制失灵（否决政治/民主陷阱） ③ 社会融合机制失效</text>
      <text x="32" y="235" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="#0f7699">历史地位</tspan>：历史进步性（科技/动力/民主）+ 自身局限性（基本矛盾/危机/社会冲突） → <tspan font-weight="800">历史过渡性</tspan></text>
      <text x="32" y="258" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="#1d7a5f">必然代替 4 依据</tspan>：① 基本矛盾包含一切冲突萌芽 ② 资本积累否定自身 ③ 国家垄断是前奏 ④ 无产阶级是掘墓人</text>
    </svg>`,

    socCommMap: `<svg viewBox="0 0 640 305" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="305" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第六、七章全景：科学社会主义原则 · 长期性与多样性 · 共产主义理想</text>
      <rect x="18" y="42" width="294" height="122" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#0f7699" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f7699">第六章：科学社会主义与建设规律</text>
      <text x="30" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">把握基本原则 3 指导</tspan>：始终坚持反修正 / 与本国</text>
      <text x="42" y="100" font-size="11" fill="var(--text, #262320)">实际时代特征结合 / 在实践中丰富发展</text>
      <text x="30" y="120" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">长期性 4 原因</tspan>：生产力 / 经济基础与上层建筑 /</text>
      <text x="42" y="136" font-size="11" fill="var(--text, #262320)">国际环境挑战 / 执政党规律认识过程</text>
      <text x="30" y="155" font-size="10.5" font-weight="700" fill="#0f7699">• 多样性 3 原因：生产力阶段 · 历史文化 · 时代实践</text>
      <rect x="328" y="42" width="294" height="122" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="#b8332a" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b8332a">第七章：预见原则与共产主义三大特征</text>
      <text x="340" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">预见 4 原则</tspan>：一般规律 · 剖析旧世界 · 社会主义</text>
      <text x="352" y="100" font-size="11" fill="var(--text, #262320)">实践深化 · 只揭示一般特征不作细节描绘</text>
      <text x="340" y="120" font-size="11" fill="var(--text, #262320)">① 物质财富极大丰富，消费资料<tspan font-weight="800" fill="#b8332a">按需分配</tspan></text>
      <text x="340" y="138" font-size="11" fill="var(--text, #262320)">② 社会关系高度和谐，精神境界极大提高(三大差别消)</text>
      <text x="340" y="155" font-size="11" font-weight="700" fill="#b8332a">③ 每个人自由而全面发展（根本特征）· 必然→自由王国</text>
      <rect x="18" y="178" width="604" height="114" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#1d7a5f" stroke-width="1.5"/>
      <text x="320" y="200" text-anchor="middle" font-size="13" font-weight="800" fill="#1d7a5f">共产主义远大理想 与 中国特色社会主义共同理想 的辩证统一</text>
      <rect x="36" y="212" width="176" height="44" rx="8" fill="var(--surface, #fdfcf9)" stroke="#1d7a5f"/>
      <text x="124" y="230" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f7699">从时间上看</text>
      <text x="124" y="248" text-anchor="middle" font-size="11" fill="var(--text, #262320)">最终理想 vs 阶段性理想</text>
      <rect x="232" y="212" width="176" height="44" rx="8" fill="var(--surface, #fdfcf9)" stroke="#1d7a5f"/>
      <text x="320" y="230" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b35012">从层次上看</text>
      <text x="320" y="248" text-anchor="middle" font-size="11" fill="var(--text, #262320)">最高纲领 vs 最低纲领</text>
      <rect x="428" y="212" width="176" height="44" rx="8" fill="var(--surface, #fdfcf9)" stroke="#1d7a5f"/>
      <text x="516" y="230" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b8332a">从范围上看</text>
      <text x="516" y="248" text-anchor="middle" font-size="11" fill="var(--text, #262320)">全人类理想 vs 全体中国人民</text>
      <text x="320" y="279" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text, #262320)">必由之路：坚持和发展中国特色社会主义 ｜ 既不能离开现实空谈远大理想，也不能丢掉远大理想！</text>
    </svg>`
  };

  window.ExamSprint.registerCourse({
    id: 'marx-2026',
    name: '马克思主义基本原理',
    shortName: '马原',
    badge: '2023版教材 · 期末速通',
    subtitle: '严格对齐期末核心考点提纲 · 8讲图谱 + 多选判断排雷 + 34分分析题工坊',

    uiLabels: {
      labTab: '实训',
      quizSub: '📝 单选精练 (52题)',
      essaySub: '🗣️ 14大必背简答/分析',
      essayTitle: '🗣️ 马原 14 大高频简答 & 34 分分析题核心要点（挖空背熟稳高分）',
      lessonsIntro: '严格对照期末考试提纲全部 35 项考点与《马克思主义基本原理（2023年版）》原书提炼。每讲配有全景图谱、得分关键词与随堂巩固，蓝词随时点看大白话！',
      nextToLabsBtn: '去练多选判断与 34 分分析题工坊 →'
    },

    scoreBreakdown: [
      { title: '一、单项选择题（20题）', score: '20 分', badgeClass: '', desc: '每题 1 分：死抓「本质/根本/唯一/核心/首要」等定位关键词', tab: 'practice' },
      { title: '二、多项选择题（5题）', score: '10 分', badgeClass: 'badge-warn', desc: '每题 2 分：多选漏选均易丢分，去「实训·多选判断排雷」专练！', tab: 'labs' },
      { title: '三、判断题（10题）', score: '20 分', badgeClass: 'badge-warn', desc: '每题 2 分超高性价比！专抓偷换概念（如绝对/相对、直接/间接）', tab: 'labs' },
      { title: '四、简答(16分) + 分析(34分)', score: '50 分', badgeClass: 'badge-ok', desc: '半壁江山！简答 2 题共 16 分 + 材料分析 1 题占 34 分，套原理+方法论模板稳拿 40+！', tab: 'practice' }
    ],

    tips: [
      {
        style: 'exam',
        title: '🔥 抓大放小：判断题（20分）+ 简答分析（50分）= 70 分定胜负！',
        text: '别从头死背 350 页教材！单选每题 1 分，而<strong>判断 1 题 2 分、简答 1 题 8 分、压轴材料分析 1 题就占 34 分</strong>！优先把「实训」里的<strong>多选判断排雷 + 34 分分析题拆解工坊</strong>以及「刷题·14大必背」刷透，保底 75+！'
      },
      {
        style: 'analogy',
        title: '👆 零基础防混淆秘籍：马原只考「逻辑对子」和「方法论」',
        text: '看到蓝词点一下就能看大白话！全书主线其实就是四大块：<strong>唯物辩证法</strong>（{{对立统一规律}}是核心）→ <strong>认识论</strong>（{{实践}}决定认识 + {{真理与价值}}）→ <strong>唯物史观</strong>（{{社会基本矛盾}} + {{人民群众}}）→ <strong>政经与科社</strong>（{{剩余价值}} + {{当代资本主义新变化}} + 共产主义）。'
      }
    ],

    sprintPlan: [
      { day: 'Day 1', tag: '导论+哲学上', title: '拿下导论、唯物论与唯物辩证法三大规律（第 1–3 讲）', desc: '吃透物质意识、运动静止、对立统一/量变质变/否定之否定规律——34 分分析题最高频出处！', tab: 'lessons', target: 'x1', lessons: ['x1', 'x2', 'x3'] },
      { day: 'Day 2', tag: '认识论+史观', title: '吃透实践与认识、真理价值与唯物史观（第 4–5 讲）', desc: '牢记实践 4 大决定作用、真理绝对/相对性、两大社会基本矛盾与人民群众决定作用', tab: 'lessons', target: 'x4', lessons: ['x4', 'x5'] },
      { day: 'Day 3', tag: '政经+科社', title: '扫平政治经济学公式、垄断与科社共产主义（第 6–8 讲）', desc: '搞懂商品二因素/劳动二重性、c/v/m\'、绝对与相对剩余价值、当代资本主义新变化及两大理想关系', tab: 'lessons', target: 'x6', lessons: ['x6', 'x7', 'x8'] },
      { day: 'Day 4', tag: '排雷+押题', title: '刷穿多选判断排雷营 + 14 大必背挖空 + 分析题模板', desc: '用「实训」专治 10 分多选 + 20 分判断 + 34 分分析题，再用 52 道单选清零错题', tab: 'labs', target: 'multi_tf', checkType: 'mastery' }
    ],

    labs: [
      { id: 'multi_tf', shortTitle: '⚡ 多选判断排雷' },
      { id: 'principle_match', shortTitle: '🧭 原理材料匹配' },
      { id: 'pol_econ_calc', shortTitle: '💰 政经公式速算' },
      { id: 'case_analysis', shortTitle: '📝 34分分析工坊' }
    ],

    // ================= 8 大零基础保姆级精讲（覆盖考纲 35 项全部要点） =================
    lessons: [
      {
        id: 'x1',
        title: '第 1 讲（导论）：什么是马克思主义、创立发展与基本特征',
        summary: '对应考纲导论 1–3：科学内涵与立场观点方法、创立背景与标志著作、列宁主义与「两个结合」、四大基本特征。',
        scoreHint: '导论 · 单选/多选/简答高频',
        blocks: [
          { type: 'svg', title: '导论全景图：三大来源 · 三大组成 · 四大特征 · 发展脉络', svg: SVG.introMap, caption: '导论重点记准「三个组成、三大来源、三大科学发现、两个伟大发现、四个特征、一句话概括」！' },
          { type: 'heading', text: '1. 什么是马克思主义（科学内涵 + 基本原理）' },
          {
            type: 'list',
            items: [
              '<strong>科学内涵</strong>：{{马克思主义}}是由马克思、恩格斯创立并为后继者不断发展的科学理论体系，是关于<strong>自然、社会和人类思维发展一般规律</strong>的学说，是关于社会主义必然代替资本主义、最终实现共产主义的学说，是关于无产阶级解放、全人类解放和每个人自由而全面发展的学说。',
              '<strong>三个基本组成部分</strong>：<strong>马克思主义哲学</strong>、<strong>马克思主义政治经济学</strong>、<strong>科学社会主义</strong>（有机统一，构成理论体系主体）。',
              '<strong>{{马克思主义基本原理}}</strong>：是对马克思主义<strong>立场、观点、方法</strong>的集中概括，体现科学性和革命性的统一：<ul><li><strong>基本立场</strong>：以无产阶级解放和全人类解放为己任，以人的自由而全面发展为目标，<strong>以人民为中心</strong>。</li><li><strong>基本观点</strong>：关于世界物质统一性、矛盾规律、实践与认识、社会存在与社会意识、人民群众创造历史、劳动价值论与剩余价值论等科学认识。</li><li><strong>基本方法</strong>：实事求是、辩证分析、社会基本矛盾和主要矛盾分析、历史分析、阶级分析、群众路线等方法。</li></ul>'
            ]
          },
          { type: 'heading', text: '2. 马克思主义的创立与发展' },
          {
            type: 'table',
            headers: ['维度', '2023 版教材核心表述（单选/多选必背）'],
            rows: [
              ['社会根源', '19 世纪 40 年代资本主义生产方式迅速发展，带来两极分化与周期性经济危机（1825 年英国爆发第一次全国性经济危机）'],
              ['阶级基础', '法国里昂工人起义、英国宪章运动、德国西里西亚纺织工人起义 → 现代无产阶级作为<strong>独立政治力量</strong>登上历史舞台'],
              ['直接理论来源', '<strong>德国古典哲学</strong>、<strong>英国古典政治经济学</strong>、<strong>英法空想社会主义</strong>'],
              ['自然科学前提', '19 世纪三大科学发现：<strong>细胞学说</strong>、<strong>能量守恒与转化定律</strong>、<strong>生物进化论</strong>'],
              ['公开问世标志', '<strong>1848 年 2 月《共产党宣言》</strong>发表（世界上第一个无产阶级政党的党纲）'],
              ['两个伟大发现', '<strong>唯物史观</strong>（《德意志意识形态》首次系统阐述）和<strong>剩余价值学说</strong>（《资本论》系统阐述）']
            ]
          },
          {
            type: 'list',
            items: [
              '<strong>列宁主义的发展</strong>：资本主义进入垄断（帝国主义）阶段，经济政治发展不平衡成为绝对规律；列宁提出<strong>社会主义革命可能在一国或数国首先发生并取得胜利</strong>的论断，1917 年领导<strong>十月革命</strong>胜利，使社会主义从理想开始变为现实。',
              '<strong>马克思主义中国化时代化</strong>：本土化（空间维度）与时代化（时间维度）是创新发展基本路径。中国共产党坚持<strong>{{两个结合}}</strong>（同中国具体实际相结合、同中华优秀传统文化相结合），实现三次飞跃：毛泽东思想（第一次历史性飞跃，活的灵魂：实事求是、群众路线、独立自主）→ 中国特色社会主义理论体系 → <strong>习近平新时代中国特色社会主义思想</strong>（当代中国马克思主义、21 世纪马克思主义；世界观和方法论概括为<strong>“六个必须坚持”</strong>：人民至上、自信自立、守正创新、问题导向、系统观念、胸怀天下）。'
            ]
          },
          { type: 'heading', text: '3. 马克思主义的基本特征（简答高频！）' },
          {
            type: 'callout',
            style: 'exam',
            title: '🎯 2023 版教材核心定位（背熟「科·人·实·发」4 字！）',
            text: '马克思主义具有鲜明的<strong>科学性</strong>（科学世界观方法论基础，逻辑严密整体性）、<strong>人民性</strong>（<strong>本质属性</strong>，人民至上是政治立场，以阶级性为深刻基础）、<strong>实践性</strong>（<strong>实践观点是首要和基本观点</strong>，致力于“改变世界”）、<strong>发展性</strong>（不断发展的开放学说，与时俱进）。<br><strong>一句话概括</strong>：<strong>科学性与革命性的统一</strong>（人民性、实践性、发展性集中体现为革命性，革命性建立在科学性基础之上）。'
          }
        ]
      },

      {
        id: 'x2',
        title: '第 2 讲（第一章上 · 唯物论）：哲学基本问题、物质与意识、运动与静止',
        summary: '对应考纲第一章 1–3：哲学基本问题两方面、列宁物质定义与意识能动作用、主观能动性与客观规律性、人工智能边界、运动与静止及审视时空观。',
        scoreHint: '第一章上 · 判断/单选/简答重灾区',
        blocks: [
          { type: 'svg', title: '唯物论核心架构：基本问题 · 物质意识 · 运动静止 · 规律与能动性', svg: SVG.materialismMap, caption: '必分清：物质的「唯一特性」是客观实在性，物质的「根本属性」是运动！' },
          { type: 'heading', text: '1. 哲学的基本问题' },
          {
            type: 'list',
            items: [
              '<strong>表述</strong>：恩格斯首次明确指出，全部哲学特别是近代哲学的重大基本问题是<strong>{{哲学基本问题|思维和存在的关系问题}}</strong>（又称物质和意识的关系问题）。',
              '<strong>第一方面（本原问题）</strong>：存在和思维、物质和意识<strong>何者为第一性</strong> → 划分<strong>唯物主义</strong>与<strong>唯心主义</strong>两大根本对立的哲学派别。',
              '<strong>第二方面（同一性问题）</strong>：思维能否正确反映存在、人能否认识或彻底认识世界 → 划分<strong>可知论</strong>与<strong>不可知论</strong>。'
            ]
          },
          { type: 'heading', text: '2. 物质与意识的概念及其辩证关系' },
          {
            type: 'list',
            items: [
              '<strong>{{物质}}概念（列宁定义）</strong>：“物质是标志<strong>客观实在</strong>的哲学范畴，这种客观实在是人通过感觉感知的，它不依赖于我们的感觉而存在，为我们的感觉所复写、摄影、反映。”<strong>客观实在性是物质的唯一特性</strong>。',
              '<strong>马克思主义物质观 4 大理论意义</strong>：① 坚持唯物主义一元论，同唯心主义一元论和二元论划清界限；② 坚持能动反映论和可知论，批判不可知论；③ 体现唯物论和辩证法的统一，克服形而上学唯物主义缺陷；④ 体现唯物主义自然观与历史观的统一。',
              '<strong>{{意识}}的起源与本质</strong>：起源上既是自然界长期发展的产物（反应特性→刺激感应性→感觉和心理→人类意识），更是<strong>社会历史发展的产物</strong>（<strong>劳动</strong>起决定性作用，<strong>语言</strong>促进意识发展）；本质上是<strong>人脑</strong>这种特殊物质的机能和属性，是<strong>客观世界的主观映象</strong>（内容客观、形式主观）。',
              '<strong>物质与意识的辩证关系</strong>：<ul><li><strong>物质决定意识</strong>（意识依赖于物质）。</li><li><strong>意识对物质具有能动的反作用（{{意识的能动作用}}）</strong>：① 具有<strong>目的性和计划性</strong>；② 具有<strong>创造性</strong>；③ 具有<strong>指导实践改造客观世界</strong>的作用；④ 具有<strong>调控人的行为和生理活动</strong>的作用。</li></ul>',
              '<strong>{{主观能动性与客观规律性}}辩证统一（方法论）</strong>：① 尊重客观规律是正确发挥主观能动性的<strong>前提</strong>；② 只有充分发挥主观能动性，才能正确认识和利用客观规律；③ <strong>实践</strong>是二者统一的基础。正确发挥主观能动性需 3 个条件：<strong>从实际出发</strong>（前提）、<strong>实践</strong>（根本途径）、一定的<strong>物质条件和物质手段</strong>。世界物质统一性原理要求我们坚持<strong>一切从实际出发、实事求是</strong>。'
            ]
          },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 2023 版教材新增高频：人工智能能否拥有人类意识？',
            text: '<strong>不能！</strong>人工智能实质是对人脑组织结构与思维运行机制的模仿，是人类智能的物化，不可能取代或超越人类智能：① 人类意识是<strong>知情意的统一体</strong>，AI 无真实情感、信念、意志；② <strong>社会性</strong>是人类意识固有本质属性，AI 难成独立社会主体；③ 人类<strong>自然语言</strong>依赖情境，AI 难以完全理解语境与以言行事；④ 人脑中<strong>潜意识、直觉思维</strong>等无法完全化约为数字信号。'
          },
          { type: 'heading', text: '3. 运动与静止的概念及其辩证关系' },
          {
            type: 'list',
            items: [
              '<strong>{{运动与静止|运动}}</strong>：标志一切事物和现象的变化及其过程的哲学范畴，是<strong>物质的根本属性和存在方式</strong>。物质和运动不可分割（无离开物质的运动，也无离开运动的物质；设想无物质的运动陷入唯心主义，设想无运动的物质陷入形而上学）。',
              '<strong>相对静止</strong>：物质运动在一定条件下的稳定状态，包括两种状态：① <strong>空间的相对位置暂时不变</strong>；② <strong>事物的根本性质暂时不变</strong>。',
              '<strong>辩证关系</strong>：运动是<strong>绝对的、无条件的</strong>（变动性），静止是<strong>相对的、有条件的</strong>（稳定性）；二者相互依赖、相互渗透、相互包含，<strong>“动中有静、静中有动”</strong>，构成对立统一关系。',
              '<strong>时间与空间</strong>：是运动着的物质的<strong>基本存在形式</strong>。时间具持续性、顺序性，特点是<strong>一维性</strong>（一去不复返）；空间具广延性、伸张性，特点是<strong>三维性</strong>。方法论：想问题办事情要以具体的时间、地点和条件为转移。'
            ]
          }
        ]
      },

      {
        id: 'x3',
        title: '第 3 讲（第一章下 · 唯物辩证法）：联系发展与三大基本规律',
        summary: '对应考纲第一章 4–8：普遍联系与永恒发展、对立统一规律（3 大原理）、量变质变规律、否定之否定规律——34 分分析题最爱考章节！',
        scoreHint: '第一章下 · 34分分析题头号重点',
        blocks: [
          { type: 'svg', title: '唯物辩证法总图：两大总特征 + 三大基本规律与方法论', svg: SVG.dialecticsMap, caption: '记住分工：对立统一揭示「动力」、量变质变揭示「状态/形式」、否定之否定揭示「方向/趋势」！' },
          { type: 'heading', text: '1. 联系的概念、特点及方法论（总特征①）' },
          {
            type: 'list',
            items: [
              '<strong>概念</strong>：{{普遍联系|联系}}是指事物内部各要素之间和事物之间相互影响、相互制约、相互作用的关系。（联系和发展是唯物辩证法的总观点和总特征。）',
              '<strong>四大特点</strong>：① <strong>客观性</strong>（事物固有，不以人意志为转移）；② <strong>普遍性</strong>（事物内部要素相联、任何事物不能孤立存在、整个世界是统一整体）；③ <strong>多样性</strong>（直接/间接、内部/外部、本质/非本质、必然/偶然）；④ <strong>条件性</strong>（条件起支持或制约作用；条件是可以改变的；改变和创造条件必须尊重客观规律，反对无条件论和唯条件论）。',
              '<strong>方法论</strong>：用联系的、系统的观点看问题，善于充分利用有利条件、化不利条件为有利条件。'
            ]
          },
          { type: 'heading', text: '2. 发展的实质及方法论（总特征②）' },
          {
            type: 'list',
            items: [
              '<strong>实质</strong>：发展是前进的、上升的运动，其实质是<strong>{{发展的实质|新事物的产生和旧事物的灭亡}}</strong>。区分新旧事物的标准不在于形式新旧或时间先后，而在于是否<strong>合乎历史前进方向、具有远大前途</strong>。',
              '<strong>新事物不可战胜的原因</strong>：① 适应已经变化了的环境和条件；② 孕育于旧事物“母体”，克服旧事物消极腐朽因素、保留合理因素并增添新内容，本质优越；③ 在社会历史领域符合人民群众根本利益，能得到人民拥护。',
              '<strong>方法论</strong>：用发展的眼光看问题，支持新事物成长，在新时代推进创新驱动发展战略和全面深化改革。'
            ]
          },
          { type: 'heading', text: '3. 对立统一规律（唯物辩证法的实质和核心、根本规律）' },
          {
            type: 'callout',
            style: 'exam',
            title: '🏆 为什么说对立统一规律是唯物辩证法的实质和核心？',
            text: '① 揭示了事物普遍联系的根本内容和变化发展的<strong>内在动力</strong>；② 是贯穿量变质变规律、否定之否定规律及基本范畴的中心线索和“钥匙”；③ 提供了认识和改造世界的根本方法——<strong>矛盾分析方法</strong>。'
          },
          {
            type: 'table',
            headers: ['原理模块', '核心概念与辩证关系', '必背方法论（分析题直接套！）'],
            rows: [
              ['① {{矛盾的同一性和斗争性}}', '<strong>同一性</strong>（相互依存、相互贯通/转化，<strong>有条件、相对的</strong>）；<strong>斗争性</strong>（相互排斥分离，<strong>无条件、绝对的</strong>）。二者相互联结，<strong>斗争性寓于同一性之中</strong>，同一性通过斗争性体现。同一性 3 作用（前提/相互吸取/规定转化趋势）；斗争性 2 作用（促进力量不平衡/决定质变过渡）。', '<strong>在斗争性中把握同一性，在同一性中把握斗争性</strong>；正确把握<strong>和谐</strong>（相对有条件的矛盾特殊形式）；发扬<strong>敢于斗争、善于斗争</strong>精神。'],
              ['② {{矛盾的普遍性和特殊性}}', '<strong>普遍性</strong>（共性：无处不在、无时不有，<strong>绝对</strong>）vs <strong>特殊性</strong>（个性：具体特点，决定事物不同性质，<strong>相对</strong>）。<strong>共性寓于个性之中</strong>，无离开个性的共性，也无离开共性的个性。这是<strong>关于事物矛盾问题的精髓</strong>！', '坚持<strong>具体问题具体分析</strong>；由个别到一般再到个别；是马克思主义基本原理同中国具体实际、中华优秀传统文化相结合的<strong>哲学基础</strong>。'],
              ['③ 矛盾发展的不平衡性', '<strong>主要矛盾</strong>（居支配地位、起决定作用）vs 次要矛盾；同一矛盾中<strong>主要方面</strong>（居支配主导地位）vs 次要方面。<strong>事物的性质是由主要矛盾的主要方面所决定的</strong>。', '坚持<strong>{{两点论和重点论}}的统一</strong>：看问题既要全面（两点论），又要抓重点、主流、大势、牵住“牛鼻子”（重点论），反对均衡论和一点论。']
            ]
          },
          { type: 'heading', text: '4. 量变质变规律 & 否定之否定规律' },
          {
            type: 'list',
            items: [
              '<strong>{{量变质变规律}}</strong>：事物有质、量、<strong>度</strong>（保持质稳定性的数量界限，两端叫<strong>关节点/临界点</strong>）三规定性 → <strong>方法论：掌握适度原则</strong>。量变（数量增减、排列次序变动，连续性）与质变（性质根本变化，连续性中断）辩证关系：① <strong>量变是质变的必要准备</strong>；② <strong>质变是量变的必然结果，并为新的量变开辟道路</strong>；③ <strong>量变和质变相互渗透</strong>（总过程中有部分质变，质变中有量的收缩与扩张）。体现<strong>渐进性和飞跃性的统一</strong>。<strong>方法论</strong>：量变阶段踏实做好日常积累，质变来临果断抓住机遇促成质变。',
              '<strong>{{辩证否定观}}</strong>：① 否定是事物的<strong>自我否定、自我发展</strong>；② 是事物<strong>发展的环节</strong>；③ 是新旧事物<strong>联系的环节</strong>；④ 实质是<strong>“扬弃”</strong>（既批判又继承，克服消极、保留积极）。<strong>方法论</strong>：采取科学分析态度，反对肯定一切或否定一切（如对传统文化坚持创造性转化、创新性发展）。',
              '<strong>{{否定之否定规律}}</strong>：经历<strong>两次否定、三个阶段</strong>（肯定—否定—否定之否定），在更高阶段向出发点“回复”，呈现<strong>波浪式前进或螺旋式上升</strong>总趋势，揭示<strong>前进性与曲折性的统一</strong>。<strong>方法论</strong>：坚信前进总趋势不失信心勇气，同时认真对待前进中的曲折，在应对挑战中推动发展。'
            ]
          }
        ]
      },

      {
        id: 'x4',
        title: '第 4 讲（第二章 · 认识论）：实践、感性与理性认识、真理与价值',
        summary: '对应考纲第二章 1–6：实践本质/结构/类型、实践对认识4决定作用、感性/理性认识辩证关系、真理特性与实践标准、价值特性及真理价值辩证统一。',
        scoreHint: '第二章 · 简答/分析/判断全覆盖',
        blocks: [
          { type: 'svg', title: '第二章认识论与真理价值论全景图', svg: SVG.epistemologyMap, caption: '牢记两条主线：① 实践→感性→理性→实践（循环往复）；② 真理尺度(合规律) + 价值尺度(合目的)统一于实践！' },
          { type: 'heading', text: '1. 实践的本质、基本结构、基本类型' },
          {
            type: 'list',
            items: [
              '<strong>{{实践}}的本质与三大特征</strong>：人类能动地改造世界的社会性的物质活动。特征：① <strong>客观实在性</strong>（要素客观、受规律制约、改变客观世界）；② <strong>自觉能动性</strong>（有目的、有意识，区别于动物本能）；③ <strong>社会历史性</strong>（处于社会关系中，受社会历史条件制约并发展）。',
              '<strong>实践的基本结构（三要素）</strong>：<strong>实践主体</strong>（从事实践的人，自然能力+精神能力[知识性因素首要]；个体/群体/人类主体）、<strong>实践客体</strong>（实践指向的对象，纳入实践范围才成为客体）、<strong>实践中介</strong>（物质性工具系统 + 语言符号工具系统）。主客体关系含实践关系（<strong>最根本</strong>）、认识关系、价值关系；结构演变表现为<strong>主体客体化与客体主体化的双向运动</strong>。',
              '<strong>实践的三种基本类型 + 派生新形式</strong>：① <strong>物质生产实践</strong>（人类<strong>最基本</strong>的实践活动，决定社会基本性质和面貌）；② <strong>社会政治实践</strong>（处理政治关系，阶级社会具阶级性）；③ <strong>科学文化实践</strong>（科学、艺术、教育等创造精神文化产品的活动）；④ 当代派生新形式——<strong>虚拟实践</strong>（数字化中介在虚拟空间双向对象化，具交互性、开放性、间接性）。'
            ]
          },
          { type: 'heading', text: '2. 实践对认识的决定作用（必背 4 条！）' },
          {
            type: 'list',
            items: [
              '<strong>① 实践是认识的来源</strong>（一切真知发源于直接经验；间接经验在他人仍为直接经验）。',
              '<strong>② 实践是认识发展的动力</strong>（实践需要推动认识发展；提供实验仪器资料等手段条件；锻炼提高人的认识能力）。',
              '<strong>③ 实践是认识的目的</strong>（认识世界归根到底是为了改造世界、指导实践）。',
              '<strong>④ 实践是检验认识真理性的唯一标准</strong>（认识真理性只能由客观社会实践的结果判定）。'
            ]
          },
          { type: 'heading', text: '3. 感性认识与理性认识的含义、形式与辩证关系' },
          {
            type: 'table',
            headers: ['认识阶段', '反映内容', '三种形式', '突出特点', '割裂导致的错误'],
            rows: [
              ['{{感性认识}}（初级）', '事物的<strong>现象</strong>、外部联系、各个方面', '<strong>感觉、知觉、表象</strong>', '<strong>直接性、具体性</strong>', '片面夸大感性 → 经验论（<strong>经验主义</strong>）'],
              ['{{理性认识}}（高级）', '事物的<strong>本质</strong>、全体、内部联系和规律', '<strong>概念、判断、推理</strong>', '<strong>抽象性、间接性</strong>', '片面夸大理性能 → 唯理论（<strong>教条主义</strong>）']
            ]
          },
          {
            type: 'list',
            items: [
              '<strong>辩证统一 3 点</strong>：① <strong>理性认识依赖于感性认识</strong>（认识论的唯物论）；② <strong>感性认识有待于发展和深化为理性认识</strong>（认识论的辩证法）；③ <strong>二者相互渗透、相互包含</strong>（感性中有理性，理性中有感性）。',
              '<strong>从感性飞跃到理性的 2 条件</strong>：① 深入实践调查，获取<strong>十分丰富和合乎实际的感性材料</strong>；② 运用理论思维加工制作（<strong>去粗取精、去伪存真、由此及彼、由表及里</strong>）。',
              '<strong>两次飞跃与总规律</strong>：第一次飞跃（感性→理性），第二次飞跃（理性→实践，<strong>更为重要</strong>：认识目的是改造世界，且真理性只能在实践中检验和发展）。认识总规律：实践、认识、再实践、再认识循环往复，实现主观与客观、理论与实践的<strong>具体的、历史的统一</strong>。'
            ]
          },
          { type: 'heading', text: '4. 真理相关（客观性、绝对性与相对性、谬误、检验标准）' },
          {
            type: 'list',
            items: [
              '<strong>{{真理的客观性}}与一元性</strong>：真理是标志主观与客观相符合的哲学范畴。<strong>客观性是真理的本质属性</strong>（内容客观，形式主观；反对实用主义“有用即真理”）。客观性决定<strong>真理的一元性</strong>（同一条件下对特定客体的真理性认识只有一个；内容一元、形式多样）。',
              '<strong>{{真理的绝对性和相对性}}</strong>：同一客观真理的两种属性。<strong>绝对性</strong>指主客观统一的确定性（有客观内容、同谬误有原则界限）和人类认识发展的无限性；<strong>相对性</strong>指一定条件下认识广度和深度的有限性、近似性。二者相互依存、相互包含（绝对性通过相对性表现，相对性中包含绝对性颗粒），永远由相对走向绝对。反对<strong>绝对主义/教条主义</strong>和<strong>相对主义/诡辩论（如马克思主义“过时论”）</strong>。',
              '<strong>真理与谬误</strong>：在确定对象和范围内对立是<strong>绝对的</strong>；超出范围对立是<strong>相对的</strong>，在一定条件下可以<strong>相互转化</strong>（真理超出适用范围或孤立抽取→谬误；总结失败教训、批判谬误→真理）。真理在同谬误相比较、相斗争中发展。',
              '<strong>{{实践是检验真理的唯一标准}}</strong>：由<strong>真理的本性</strong>（主观与客观相符合，需主客观桥梁）和<strong>实践的特点</strong>（<strong>直接现实性</strong>，是主要根据）决定。<strong>逻辑证明</strong>起重要补充作用，但不能取代实践。实践标准是<strong>确定性（绝对性：唯一、最终）与不确定性（相对性：受历史条件制约，不能一次性完结）的统一</strong>。'
            ]
          },
          { type: 'heading', text: '5. 价值的含义、基本特性及真理与价值的辩证统一' },
          {
            type: 'list',
            items: [
              '<strong>{{价值}}含义</strong>：反映主体和客体之间<strong>意义关系</strong>的哲学范畴（客体对主体的意义；反对片面的客观主义和主观主义价值论）。',
              '<strong>价值 4 大基本特性</strong>：① <strong>主体性</strong>（以主体为中心，依赖主体存在与创造，决定价值相对性）；② <strong>客观性</strong>（不依赖主观意识，主体需要和客体属性皆客观，是主体性的前提）；③ <strong>多维性</strong>（同一客体满足主体多方面多层次需要）；④ <strong>社会历史性</strong>（随实践和历史变化）。',
              '<strong>价值评价最高标准</strong>：是否推动社会历史进步、是否维护和满足<strong>最广大人民的需要和根本利益</strong>。',
              '<strong>{{真理与价值的辩证统一}}</strong>：任何成功实践都是<strong>真理尺度（合规律性）</strong>和<strong>价值尺度（合目的性）</strong>的统一：① <strong>价值尺度必须以真理为前提</strong>；② <strong>人类自身需要的内在尺度推动人们不断发现新真理</strong>；③ 二者在实践中达到<strong>具体的、历史的统一</strong>，并由实践验证。'
            ]
          }
        ]
      },

      {
        id: 'x5',
        title: '第 5 讲（第三章 · 唯物史观）：社会存在与意识、基本矛盾与人民群众',
        summary: '对应考纲第三章 1–5：社会存在与社会意识辩证关系、生产力与生产关系规律、经济基础与上层建筑规律、人民群众决定作用与个人历史作用。',
        scoreHint: '第三章 · 简答/分析题核心大章',
        blocks: [
          { type: 'svg', title: '唯物史观大厦图：社会基本矛盾运动规律 + 人民群众主体地位', svg: SVG.historyMap, caption: '记住社会大厦三层结构：生产力 → 生产关系（经济基础） → 上层建筑，以及人民群众的三大决定作用！' },
          { type: 'heading', text: '1. 社会存在与社会意识的含义及辩证关系' },
          {
            type: 'list',
            items: [
              '<strong>社会历史观的基本问题</strong>：{{社会存在与社会意识}}的关系问题（划分唯物史观与唯心史观的根本分野）。',
              '<strong>社会存在（社会物质生活条件）</strong>：包括自然地理环境（永恒必要条件）、人口因素（加速或延缓作用）、<strong>物质生产方式</strong>（生产力和生产关系的统一体，是社会存在和发展的<strong>基础及决定力量</strong>）。',
              '<strong>社会意识（社会精神生活方面）</strong>：按层次分<strong>社会心理</strong>（自发感性）和<strong>社会意识形式</strong>（系统理性）；社会意识形式分为<strong>意识形态</strong>（构成观念上层建筑：政治法律思想[核心主导]、道德、艺术、宗教、哲学）和<strong>非意识形态</strong>（自然科学、语言学、形式逻辑等）。',
              '<strong>辩证关系</strong>：① <strong>社会存在决定社会意识</strong>（客观来源、随其变化）；② <strong>社会意识具有相对独立性</strong>（3 点表现）：<strong>不完全同步性和不平衡性</strong>；内部各种形式<strong>相互影响与历史继承性</strong>；对社会存在具有<strong>能动的反作用</strong>（<strong>突出表现</strong>：先进促进、落后阻碍，通过指导人民群众实践实现）。'
            ]
          },
          { type: 'heading', text: '2. 生产力与生产关系的矛盾运动及其规律' },
          {
            type: 'list',
            items: [
              '<strong>{{生产力}}</strong>：人类在生产实践中形成的改造和影响自然的物质力量。三基本要素：<strong>劳动资料</strong>（其中<strong>生产工具是区分社会经济时代的客观依据</strong>）、<strong>劳动对象</strong>、<strong>劳动者</strong>（<strong>最活跃的因素</strong>）。<strong>科学技术</strong>是先进生产力的集中体现和主要标志，是<strong>第一生产力</strong>。',
              '<strong>{{生产关系}}</strong>：物质生产中形成的不以人意志为转移的经济关系（最基本的社会关系）。包括：<strong>生产资料所有制关系</strong>（<strong>最基本、决定意义</strong>，区分生产方式和经济结构性质的客观依据）、生产中人与人的关系、产品分配关系。',
              '<strong>矛盾运动规律（生产关系一定要适合生产力状况的规律）</strong>：① <strong>生产力决定生产关系</strong>（决定其性质和变化）；② <strong>生产关系反作用于生产力</strong>（适合时推动，落后或人为“拔高”超越都会阻碍）；③ 过程：基本适合 → 基本不适合 → 新的基础上的基本适合。理论意义：确立<strong>生产力发展是“社会进步的最高标准”</strong>；现实意义：社会主义根本任务是解放和发展生产力。'
            ]
          },
          { type: 'heading', text: '3. 经济基础与上层建筑的矛盾运动及其规律' },
          {
            type: 'list',
            items: [
              '<strong>{{经济基础}}</strong>：由社会一定发展阶段生产力决定的<strong>生产关系的总和</strong>（决定社会性质的是占支配地位的生产关系；经济体制是生产关系具体实现形式）。',
              '<strong>{{上层建筑}}</strong>：建立在一定经济基础之上的意识形态（<strong>观念上层建筑</strong>）及政治法律制度、组织和设施（<strong>政治上层建筑</strong>，居<strong>主导地位</strong>，<strong>国家政权是核心</strong>）。国家实质是阶级矛盾不可调和的产物、阶级统治暴力工具；<strong>国体决定政体</strong>，政体服务于国体。',
              '<strong>矛盾运动规律（上层建筑一定要适合经济基础状况的规律）</strong>：① <strong>经济基础决定上层建筑</strong>（产生、性质、变更及方向）；② <strong>上层建筑反作用于经济基础</strong>（为自己经济基础服务；当其为适合生产力发展要求的经济基础服务时起推动作用，否则起阻碍作用）。'
            ]
          },
          { type: 'heading', text: '4. 人民群众与个人在社会历史中的作用' },
          {
            type: 'list',
            items: [
              '<strong>唯物史观立足点</strong>：立足于<strong>现实的人</strong>（马克思名言：<strong>人的本质在其现实性上是一切社会关系的总和</strong>），坚决反对夸大少数英雄作用的英雄史观。',
              '<strong>{{人民群众}}的含义</strong>：历史范畴。从<strong>质</strong>上看，是一切对社会历史发展起推动作用的人；从<strong>量</strong>上看，是社会人口中的绝大多数；<strong>最稳定的主体部分始终是从事物质资料生产的劳动群众</strong>。',
              '<strong>人民群众创造历史的决定作用（必背 3 条）</strong>：① <strong>社会物质财富的创造者</strong>；② <strong>社会精神财富的创造者</strong>；③ <strong>社会变革的决定力量</strong>。（活动受经济[首要决定性]、政治、精神文化条件制约。）',
              '<strong>群众路线</strong>（党的生命线和根本工作路线）：<strong>一切为了群众，一切依靠群众，从群众中来，到群众中去</strong>；坚持以人民为中心的发展思想。',
              '<strong>{{个人在历史中的作用}}</strong>：历史人物（含推动进步的杰出人物）影响深刻甚至决定个别事件结局，但受客观规律制约，<strong>不能决定和改变历史发展的总进程和总方向</strong>；其出现是<strong>必然性与偶然性的统一</strong>（时势造英雄）。评价历史人物必须坚持两大科学方法：<strong>历史分析方法</strong>（置于当时历史条件具体全面考察，不苛求前人）与<strong>阶级分析方法</strong>（置于一定阶级关系中分析阶级局限性）。'
            ]
          }
        ]
      },

      {
        id: 'x6',
        title: '第 6 讲（第四章 · 政治经济学）：商品、货币、剩余价值与垄断',
        summary: '对应考纲第四章 1–8：商品经济条件、商品二因素与劳动二重性、货币与价值规律、资本与剩余价值率、两种生产方式、资本积累与有机构成、垄断核心内容。',
        scoreHint: '第四章 · 单选/判断/计算高频难点',
        blocks: [
          { type: 'svg', title: '政治经济学核心链条：商品 → 货币 → 剩余价值 → 资本积累与垄断', svg: SVG.polEconMap, caption: '政经最爱考对应关系与公式：商品二因素⇐劳动二重性；m\'=m/v；资本有机构成 c:v；垄断不消除竞争也不否定价值规律！' },
          { type: 'heading', text: '1. 商品经济条件、商品二因素与劳动二重性' },
          {
            type: 'list',
            items: [
              '<strong>商品经济产生的 2 个历史条件</strong>：① 存在<strong>社会分工</strong>；② <strong>生产资料和劳动产品属于不同的所有者</strong>。',
              '<strong>{{商品的二因素}}</strong>：<strong>使用价值</strong>（有用性，人与自然关系，<strong>自然属性</strong>，社会财富物质内容，交换价值物质承担者）和<strong>价值</strong>（凝结在商品中的无差别一般人类劳动，商品特有<strong>社会属性</strong>，交换价值的基础）。<strong>辩证关系</strong>：对立性表现为<strong>不可兼得</strong>（卖方让渡使用价值得价值，买方付价值得使用价值）；统一性表现为作为商品必同时具备，使用价值是价值的物质承担者。',
              '<strong>{{劳动的二重性}}</strong>（决定了商品二因素）：<strong>具体劳动</strong>创造使用价值（自然属性），<strong>抽象劳动</strong>形成价值（社会属性）。二者不是两次劳动，而是同一劳动过程不可分割的两个方面。',
              '<strong>价值量与基本矛盾</strong>：商品价值量由<strong>{{社会必要劳动时间}}</strong>决定，与社会必要劳动时间成<strong>正比</strong>，与<strong>劳动生产率成反比</strong>；复杂劳动等于自乘或多倍简单劳动。私有制商品经济的基本矛盾是<strong>私人劳动和社会劳动的矛盾</strong>（产生商品拜物教）。'
            ]
          },
          { type: 'heading', text: '2. 价值形式发展、货币产生与价值规律' },
          {
            type: 'list',
            items: [
              '<strong>价值形式 4 阶段</strong>：简单的或偶然的价值形式 → 总和的或扩大的价值形式 → 一般价值形式 → <strong>货币形式</strong>。',
              '<strong>{{货币}}本质与职能</strong>：固定充当<strong>一般等价物</strong>的商品，本质体现社会关系。5 大职能：<strong>价值尺度</strong>、<strong>流通手段</strong>（<strong>二者最基本</strong>）、贮藏手段、支付手段、世界货币。商品转货币被称为“商品的惊险的跳跃”。',
              '<strong>{{价值规律}}</strong>：基本内容是商品价值量由<strong>社会必要劳动时间</strong>决定，商品交换以价值量为基础实行<strong>等价交换</strong>；表现形式是<strong>商品价格围绕商品价值自发波动</strong>。<ul><li><strong>3 积极作用</strong>：自发调节生产资料和劳动力在各部门分配比例；自发刺激社会生产力发展；自发调节社会收入分配。</li><li><strong>3 消极后果</strong>：导致社会资源浪费；阻碍技术进步（严守经营秘密）；导致收入两极分化。</li></ul>'
            ]
          },
          { type: 'heading', text: '3. 资本、不变/可变资本、剩余价值及其两种生产方式' },
          {
            type: 'list',
            items: [
              '<strong>{{资本}}的本质与劳动力商品</strong>：资本是<strong>能够带来剩余价值的价值</strong>，本质不是物，而是以物为中介的<strong>生产关系</strong>。货币转化为资本的前提是<strong>劳动力成为商品</strong>（2 条件：劳动者人身自由 + 一无所有无生产资料）。劳动力商品的<strong>使用价值是价值的源泉</strong>，能创造比自身价值更大的新价值。',
              '<strong>{{不变资本与可变资本}}</strong>：<strong>不变资本（c）</strong>指购买<strong>生产资料</strong>的资本，只转移原有价值不增殖；<strong>可变资本（v）</strong>指购买<strong>劳动力</strong>的资本，再生产自身价值并创造<strong>{{剩余价值}}（m）</strong>（商品价值 <code>W = c + v + m</code>）。<strong>划分意义</strong>：揭示<strong>雇佣工人的剩余劳动是剩余价值的唯一源泉</strong>，为衡量剥削程度提供科学依据。',
              '<strong>{{剩余价值率}}（剥削程度）</strong>：<code>m\' = m / v = 剩余劳动 / 必要劳动 = 剩余劳动时间 / 必要劳动时间</code>。（对比：利润率 <code>p\' = m / (c+v)</code>，掩盖了剥削程度。）',
              '<strong>剩余价值 2 种基本生产方式</strong>：<ul><li><strong>{{绝对剩余价值}}</strong>：<strong>必要劳动时间不变</strong>，靠<strong>延长工作日长度</strong>或<strong>提高劳动强度</strong>生产。</li><li><strong>{{相对剩余价值}}</strong>：<strong>工作日长度不变</strong>，靠全社会劳动生产率提高 → 生活资料降价 → 劳动力价值降低 → <strong>缩短必要劳动时间</strong>、相对延长剩余劳动时间。</li><li><strong>与{{超额剩余价值}}的关系</strong>：单个企业提高劳动生产率使个别价值低于社会价值的差额叫超额剩余价值；单个资本家主观追求超额剩余价值，客观导致全社会普遍获得相对剩余价值。自动化/机器人仍属不变资本，不创造剩余价值。</li></ul>'
            ]
          },
          { type: 'heading', text: '4. 资本积累、资本有机构成与垄断相关内容' },
          {
            type: 'list',
            items: [
              '<strong>{{资本积累}}</strong>：剩余价值的资本化（源泉是剩余价值，是扩大再生产的源泉，本质是加强对工人的剥削和统治）。后果：导致社会财富占有<strong>两极分化</strong>，是资本主义<strong>失业现象的根源</strong>。',
              '<strong>{{资本的有机构成}}</strong>：技术水平决定的生产资料与劳动力比例是<strong>技术构成</strong>；不变资本与可变资本比例 <code>c:v</code> 是<strong>价值构成</strong>；<strong>由技术构成决定并反映技术构成变化的资本价值构成叫资本的有机构成</strong>。资本有机构成不断提高 → 可变资本相对减少 → 形成<strong>相对过剩人口</strong>（流动、潜在、停滞三种形式）。',
              '<strong>{{垄断}}核心要点（必背 6 条）</strong>：① 自由竞争引起<strong>生产集中和资本集中</strong>，发展到一定阶段必然产生垄断；② <strong>垄断不能消除竞争</strong>，反而使竞争更复杂激烈（目的/手段/范围均有新特点）；③ 工业垄断资本与银行垄断资本融合形成<strong>金融资本</strong>，<strong>金融寡头</strong>在经济上通过<strong>“参与制”</strong>、政治上通过同政府<strong>“个人联合”</strong>实现统治；④ 垄断资本凭借垄断地位通过<strong>垄断价格（垄断高价/垄断低价）</strong>获取高额垄断利润，<strong>没有否定价值规律</strong>（全社会价格总额仍等于价值总额）；⑤ <strong>国家垄断资本主义</strong>是国家政权与私人垄断资本融合（5 形式：国企/合营/参与再生产/宏观调节/微观规制），是垄断资本主义生产关系自身范围内的<strong>部分质变</strong>，实质仍是维护垄断统治，未消除基本矛盾；⑥ <strong>列宁帝国主义 5 特征</strong>（垄断组织起决定作用、金融寡头统治、资本输出特别重要、国际垄断同盟形成、领土瓜分完毕），实质是垄断资本获取高额垄断利润。'
            ]
          }
        ]
      },

      {
        id: 'x7',
        title: '第 7 讲（第五章 · 当代资本主义）：经济全球化、新变化与历史趋势',
        summary: '对应考纲第五章 1–3：经济全球化定义/表现/动因/双刃剑影响、二战后变化与21世纪四大新特征、实质与矛盾冲突、历史地位与被社会主义代替必然性。',
        scoreHint: '第五章 · 简答/分析/多选常客',
        blocks: [
          { type: 'svg', title: '第五章全景：经济全球化 · 当代资本主义新变化 · 历史过渡性', svg: SVG.modernCapMap, caption: '答题黄金逻辑：承认新变化（客观事实）→ 点明 4 原因（科技根本）→ 揭露 2 实质（框架内未变质）→ 指出必然趋势！' },
          { type: 'heading', text: '1. 经济全球化的定义、表现、动因及影响' },
          {
            type: 'list',
            items: [
              '<strong>定义</strong>：{{经济全球化}}是指在生产不断发展、科技加速进步、社会分工和国际分工不断深化、生产社会化和国际化不断提高的情况下，世界各国、各地区经济活动越来越超出某一国家和地区范围而相互联系、相互依存的过程。',
              '<strong>三大表现</strong>：① <strong>生产全球化</strong>（多国协作生产，地球成为大工厂）；② <strong>贸易全球化</strong>（商品和劳务全球自由流动）；③ <strong>金融全球化</strong>（金融市场开放、体系融合、国际资本瞬时流动）。',
              '<strong>三大动因</strong>：① <strong>科学技术的进步和生产力的发展</strong>（物质基础和根本推动力）；② <strong>跨国公司的发展</strong>（适宜的企业组织形式）；③ <strong>各国经济体制的变革和国际经济组织的发展</strong>（体制与组织保障，如 IMF、世界银行、WTO）。',
              '<strong>双重影响（“双刃剑”）</strong>：<ul><li><strong>积极影响（对发展中国家 4 点）</strong>：提供先进技术和管理经验；提供更多就业机会；推动国际贸易发展；促进发展中国家跨国公司发展。</li><li><strong>负面影响（3 点）</strong>：发达国家与发展中国家地位和收益不平等不平衡；加剧发展中国家资源短缺和环境污染；一定程度上增加经济风险（危机传导全球）。</li><li><strong>中国主张</strong>：适应和引导经济全球化，反对保护主义和“脱钩断链”，以人类命运共同体理念推动其朝开放、包容、普惠、平衡、共赢方向发展。</li></ul>'
            ]
          },
          { type: 'heading', text: '2. 正确认识当代资本主义的新变化（高频大题！）' },
          {
            type: 'table',
            headers: ['维度', '2023 版教材权威要点'],
            rows: [
              ['二战后 5 大表现', '① <strong>生产资料所有制</strong>：国家资本所有制发挥重要作用，<strong>法人资本所有制</strong>崛起居主导；② <strong>劳资与分配关系</strong>：职工参与决策、终身雇佣、职工持股 + 社会福利制度；③ <strong>社会阶层与阶级结构</strong>：资本家食利者化、高级职业经理实际控制、知识型服务型白领增加；④ <strong>经济调节与危机形态</strong>：全面干预→新自由主义→产业空心化/高度金融化/债务化；⑤ <strong>政治制度</strong>：多元化、公民权利扩大、加强法治、改良主义政党影响扩大。'],
              ['变化 4 大原因', '① <strong>科学技术革命和生产力的发展</strong>（<strong>根本推动力量</strong>）；② <strong>工人阶级争取自身权利和利益的斗争</strong>（<strong>重要力量</strong>）；③ 社会主义制度初步显示的优越性的影响；④ 主张改良主义政党对资本主义制度的改革。'],
              ['变化 2 点实质', '① 从根本上是<strong>人类社会发展一般规律和资本主义经济规律作用的结果</strong>（为适应生产力发展的自我调节）；② 是在<strong>资本主义制度基本框架内的变化</strong>，<strong>并没有改变资本主义生产关系的根本性质</strong>（私有制、雇佣劳动、追逐剩余价值本质和基本矛盾未变）。'],
              ['21 世纪 4 大新特征', '① <strong>科技创新加速生产方式变化</strong>（数字化、智能化、数据成新要素、数字/智能/共享经济）；② <strong>国际金融垄断资本主义影响日益显现</strong>（<strong>最突出、最鲜明、最主要的特征</strong>；寡头化/国际化/虚拟化空心化）；③ <strong>社会阶级层级结构复杂化、多样化</strong>（阶层固化、内部层级分化）；④ 发达国家凭借超级优势推行<strong>霸权主义和强权政治</strong>（金融盘剥、文化渗透、“数字鸿沟”、单边制裁）。'],
              ['世界大变局 3 乱象', '① <strong>经济发展失调</strong>（虚拟与实体失衡、福利风险、债务沉重）；② <strong>政治体制失灵</strong>（选举难选贤、政党利益凌驾国家利益与“否决政治”、“民主陷阱”、传统精英政治衰落）；③ <strong>社会融合机制失效</strong>（极端思潮抬头、社会流动性退化、群体冲突激化）。']
            ]
          },
          { type: 'heading', text: '3. 资本主义的历史地位及发展趋势' },
          {
            type: 'list',
            items: [
              '<strong>历史地位（{{历史过渡性}}）</strong>：<ul><li><strong>3 大进步性</strong>：① 将科学技术转变为强大生产力；② 追求剩余价值的内在动力与竞争外在压力推动生产力迅速发展；③ 资产阶级意识形态和政治制度战胜封建小生产，推动社会进步。</li><li><strong>3 大局限性</strong>：① 资本主义基本矛盾阻碍生产力发展；② 财富占有两极分化，引发经济危机；③ 资产阶级支配经济政治，不断激化社会矛盾和冲突。</li></ul>',
              '<strong>资本主义为社会主义所代替的历史必然性（4 点）</strong>：① <strong>资本主义基本矛盾</strong>“包含着现代的一切冲突的萌芽”（只有社会主义能根本解决）；② <strong>资本积累</strong>推动基本矛盾激化并最终否定资本主义自身；③ <strong>国家垄断资本主义</strong>是资本社会化更高形式，是社会主义的<strong>前奏</strong>和最充分物质准备；④ 资产阶级与无产阶级矛盾斗争，<strong>无产阶级</strong>作为先进生产力代表和“掘墓人”必将推翻资本主义。'
            ]
          }
        ]
      },

      {
        id: 'x8',
        title: '第 8 讲（第六、七章 · 科社与共产主义）：基本原则、建设规律与远大理想',
        summary: '对应考纲第六章 1–2 + 第七章 1–3：正确把握科学社会主义基本原则、社会主义长期性与多样性、预见未来4原则、共产主义3特征及两大理想关系。',
        scoreHint: '第六、七章 · 简答/分析压轴备选',
        blocks: [
          { type: 'svg', title: '第六、七章全景：科学社会主义基本原则 · 长期性与多样性 · 共产主义理想', svg: SVG.socCommMap, caption: '第七章压轴必背：预见未来 4 原则、共产主义 3 大基本特征、远大理想与共同理想的「时间/层次/范围」三大维度！' },
          { type: 'heading', text: '1. 正确把握科学社会主义基本原则的方法指导' },
          {
            type: 'callout',
            style: 'analogy',
            title: '📌 科学社会主义 10 条基本原则速览（2023 版教材）',
            text: '① 两个必然（资本主义必然灭亡、社会主义必然胜利，须与“两个决不会”联系把握）；② 无产阶级历史使命；③ 无产阶级革命与专政；④ 生产资料公有制与满足全体社会成员需要；⑤ 有计划指导调节与按劳分配；⑥ 合乎自然规律、人与自然和谐共生；⑦ 科学理论指导与社会主义先进文化；⑧ 无产阶级政党领导；⑨ 解放发展生产力、实现共同富裕并向共产主义过渡；⑩ 共产主义是最高理想。'
          },
          {
            type: 'list',
            items: [
              '<strong>正确把握{{科学社会主义基本原则}}的 3 条方法指导</strong>：<ul><li>① <strong>必须始终坚持科学社会主义基本原则</strong>，反对任何背离基本原则的错误倾向（反对修正主义）；</li><li>② <strong>要善于把科学社会主义基本原则与本国实际和时代特征相结合</strong>，创造性地回答和解决社会主义革命、建设、改革中的重大问题（如中国共产党坚持“两个结合”）；</li><li>③ <strong>紧跟时代和实践的发展</strong>，在不断总结新鲜经验中进一步丰富和发展科学社会主义基本原则。</li></ul>',
              '<strong>2023 版高频补充</strong>：中国共产党跳出治乱兴衰历史周期率的两个答案——第一个答案是<strong>人民民主/让人民监督政府</strong>（毛泽东窑洞对），第二个答案是<strong>党的自我革命</strong>（党的二十大）。'
            ]
          },
          { type: 'heading', text: '2. 社会主义建设过程的长期性、发展道路的多样性' },
          {
            type: 'table',
            headers: ['考点', '核心原因 / 要求（简答必背要点）'],
            rows: [
              ['建设过程<strong>长期性</strong>（4 原因）', '① <strong>生产力发展状况的制约</strong>（首先在经济文化相对落后国家胜利，实现现代化需长期奋斗）；<br>② <strong>经济基础和上层建筑发展状况的制约</strong>（巩固公有制、发展民主法治和先进文化任务艰巨）；<br>③ <strong>国际环境的严峻挑战</strong>（长期受发达资本主义国家遏制及“和平演变”压力）；<br>④ <strong>马克思主义执政党对发展道路的探索和对建设规律的认识</strong>需要一个长期过程。'],
              ['发展道路<strong>多样性</strong>（3 原因）', '① 各个国家的<strong>生产力发展状况和社会发展阶段</strong>决定不同特点；<br>② <strong>历史文化传统的差异性</strong>是重要条件；<br>③ <strong>时代和实践的不断发展</strong>是现实原因。'],
              ['探索适合本国道路（3 要求）', '① 坚持<strong>对待马克思主义的科学态度</strong>（运用立场观点方法，反对教条主义）；<br>② 从当时当地历史条件出发，<strong>坚持“走自己的路”</strong>；<br>③ <strong>充分吸收人类一切优秀文明成果</strong>（拒绝封闭，但绝不照搬别国模式）。']
            ]
          },
          { type: 'heading', text: '3. 预见未来社会的方法论原则 & 共产主义社会基本特征' },
          {
            type: 'list',
            items: [
              '<strong>{{预见未来社会的方法论原则}}（4 条，区别于空想社会主义的根本所在）</strong>：① 在揭示<strong>人类社会发展一般规律</strong>的基础上指明社会发展的方向；② 在<strong>剖析资本主义旧世界</strong>的过程中阐发未来新世界的特点；③ 在<strong>社会主义社会发展</strong>中不断深化对未来共产主义社会的认识；④ 立足于揭示未来社会的<strong>一般特征</strong>，而不对各种细节作具体描绘。',
              '<strong>{{共产主义社会的基本特征}}（必背 3 大条）</strong>：<ul><li><strong>① 物质财富极大丰富，消费资料按需分配</strong>：生产力高度发展，实行普遍社会公有制，商品生产消除，实行“各尽所能，<strong>按需分配</strong>”（突破按劳分配局限，实现分配真正平等）。</li><li><strong>② 社会关系高度和谐，人们精神境界极大提高</strong>：<strong>阶级消亡</strong>、<strong>国家（政治国家机器）消亡</strong>（仍保留自我管理的社会管理机构）、<strong>战争消亡</strong>、<strong>“三大差别”</strong>（工农、城乡、脑体对立）消失；人与自然和谐一致；精神境界极大提高。</li><li><strong>③ 实现每个人自由而全面的发展，人类从必然王国向自由王国飞跃</strong>：实现<strong>人的自由而全面的发展</strong>是马克思主义追求的<strong>根本价值目标</strong>，也是共产主义社会的<strong>根本特征</strong>；旧式分工消除，自由时间大大延长，<strong>劳动成为“生活的第一需要”</strong>；人类完全自觉创造自己历史。</li></ul>'
            ]
          },
          { type: 'heading', text: '4. 共产主义远大理想与中国特色社会主义共同理想的关系' },
          {
            type: 'callout',
            style: 'exam',
            title: '🏆 三大维度 + 辩证统一（简答/分析压轴必背！）',
            text: '坚持和发展中国特色社会主义是中华民族最终走向共产主义的<strong>必由之路</strong>。二者关系可从三个维度把握：<br>① <strong>从时间上看</strong>：是<strong>最终理想与阶段性理想</strong>的关系（通过实现一个个阶段性理想迈向最终理想）；<br>② <strong>从层次上看</strong>：是<strong>最高纲领与最低纲领</strong>的关系（共产主义是最高纲领，中国特色社会主义是当前最低/基本纲领要求）；<br>③ <strong>从范围上看</strong>：是<strong>全人类理想与全体中国人民理想</strong>的关系（共性与中国特色个性的统一）。<br><strong>辩证统一要求</strong>：没有远大理想指引，共同理想就失去方向；没有共同理想实现，远大理想就没有现实基础。既不能离开现实工作空谈远大理想，也不能因过程漫长而丢掉远大理想！'
          }
        ]
      }
    ],

    // ================= 14 道必背简答 & 34 分分析题核心要点（支持 [[...]] 挖空背诵） =================
    essays: [
      {
        id: 'xe1',
        title: '必背 1（导论）：马克思主义的鲜明基本特征是什么？如何一句话概括？',
        mnemonic: '口诀：科·人·实·发四特征，一句话叫「科学性与革命性的统一」！',
        answer: '马克思主义具有鲜明的[[科学性]]、[[人民性]]、[[实践性]]、[[发展性]]四大基本特征：① 科学性：正确反映自然、社会和人类思维发展规律，以[[辩证唯物主义和历史唯物主义]]为世界观方法论基础；② 人民性：是马克思主义的[[本质属性]]，[[人民至上]]是政治立场，以阶级性为深刻基础；③ 实践性：[[实践观点]]是首要和基本观点，不仅解释世界更致力于[[改变世界]]；④ 发展性：不断发展的开放学说，具有与时俱进的理论品质。一句话概括：[[科学性与革命性的统一]]（人民性、实践性、发展性集中体现为革命性，革命性建立在科学性基础之上）。',
        scoringTip: '2023 版教材把基本特征明确为“科学性、人民性、实践性、发展性”，千万别漏写最后“科学性与革命性的统一”！'
      },
      {
        id: 'xe2',
        title: '必背 2（唯物论）：简述物质与意识的辩证关系及主观能动性与客观规律性的统一',
        mnemonic: '口诀：物质决定意识，意识反作用四条（目创指调）；尊重规律是前提，实践统一三条件！',
        answer: '物质决定意识，意识是人脑的机能和属性，是[[客观世界的主观映象]]（内容客观、形式主观）。意识对物质具有能动的反作用，表现在：① 具有[[目的性和计划性]]；② 具有[[创造性]]；③ 具有[[指导实践改造客观世界]]的作用；④ 具有[[调控人的行为和生理活动]]的作用。方法论要求坚持尊重客观规律性与发挥主观能动性的辩证统一：[[尊重客观规律]]是正确发挥主观能动性的前提，只有充分发挥主观能动性才能正确认识和利用客观规律，[[实践]]是二者统一的基础。正确发挥主观能动性需具备三条件：[[从实际出发]]（前提）、[[实践]]（根本途径）、一定的[[物质条件和物质手段]]。',
        scoringTip: '若材料涉及“人工智能/ChatGPT”，顺手补一句：AI 是人类智能的物化，不具备知情意统一、社会性、自然语言语境和潜意识，不能取代人类意识！'
      },
      {
        id: 'xe3',
        title: '必背 3（辩证法·高频34分）：矛盾的同一性与斗争性辩证关系原理及方法论',
        mnemonic: '口诀：同一相对（依存+转化），斗争绝对（排斥）；斗争寓于同一，在斗争中把握同一！',
        answer: '矛盾的[[同一性]]指对立面相互依存、相互贯通（一定条件下相互转化），是[[有条件的、相对的]]；矛盾的[[斗争性]]指对立面相互排斥、相互分离，是[[无条件的、绝对的]]。二者相互联结、相辅相成：没有斗争性就没有同一性，没有同一性也没有斗争性；[[斗争性寓于同一性之中]]，同一性通过斗争性体现。同一性是事物存在发展的前提、使双方相互吸取有利因素、规定转化趋势；斗争性促进力量不平衡并为质变创造条件、推动新旧统一体过渡。方法论：坚持[[在斗争性中把握同一性，在同一性中把握斗争性]]；正确把握[[和谐]]（相对有条件的矛盾特殊形式）的作用；发扬[[敢于斗争、善于斗争]]的精神。',
        scoringTip: '材料中出现“危机与机遇转化”“竞争与合作”“人与自然和谐”“发展与安全”时，第一时间套此原理！'
      },
      {
        id: 'xe4',
        title: '必背 4（辩证法·高频34分）：矛盾的普遍性与特殊性辩证关系 + 矛盾不平衡性原理',
        mnemonic: '口诀：共性寓于个性是精髓（具体问题具体分析）；主次矛盾主次方面 → 两点论和重点论统一！',
        answer: '矛盾的普遍性（[[共性]]，无条件绝对）和特殊性（[[个性]]，有条件相对）辩证统一：任何现实事物都是共性与个性的有机统一，[[共性寓于个性之中]]，没有离开个性的共性，也没有离开共性的个性；这是[[关于事物矛盾问题的精髓]]。方法论要求坚持[[具体问题具体分析]]，也是马克思主义基本原理同中国具体实际相结合的哲学基础。同时矛盾发展具有不平衡性：主要矛盾居支配地位、起决定作用；事物的性质是由[[主要矛盾的主要方面]]所决定的。方法论要求坚持[[“两点论”和“重点论”的统一]]，看问题既要全面，又要抓住重点、主流和大势。',
        scoringTip: '材料涉及“因地制宜、试点推广、中国特色、抓住牛鼻子、分清主流支流”时，必答这两个原理！'
      },
      {
        id: 'xe5',
        title: '必背 5（辩证法）：量变质变规律 & 辩证否定观与否定之否定规律',
        mnemonic: '口诀：度要适度，量准备质飞跃互渗透；辩证否定是扬弃，螺旋上升前进兼曲折！',
        answer: '【量变质变规律】度是保持质稳定性的数量界限，要求掌握[[适度原则]]。量变与质变辩证统一：① [[量变是质变的必要准备]]；② [[质变是量变的必然结果]]，并为新的量变开辟道路；③ 量变和质变[[相互渗透]]。方法论：量变阶段踏实做好日常积累，质变来临时果断抓住机遇促成质变。【否定之否定规律】辩证否定观认为否定是事物的[[自我否定]]、发展的环节、联系的环节，实质是[[“扬弃”]]（既批判又继承），要求科学分析、反对肯定一切或否定一切。否定之否定经历两次否定、三个阶段，呈现[[波浪式前进或螺旋式上升]]趋势，揭示[[前进性与曲折性的统一]]，要求坚定前进信心，同时认真对待前进中的曲折。',
        scoringTip: '遇到“日积月累/关键突破/把握分寸”套量变质变；遇到“批判继承传统文化/历经曲折终获成功”套否定之否定！'
      },
      {
        id: 'xe6',
        title: '必背 6（认识论）：实践对认识的决定作用 + 感性认识与理性认识的辩证关系',
        mnemonic: '口诀：实践是源、动、目、标四决定；感性现象直接，理性本质抽象，依赖深化互渗透！',
        answer: '【实践决定认识】① 实践是认识的[[来源]]；② 实践是认识发展的[[动力]]；③ 实践是认识的[[目的]]；④ 实践是[[检验认识真理性的唯一标准]]。【感性与理性认识】感性认识（感觉、知觉、表象）反映现象，具直接性、具体性；理性认识（概念、判断、推理）反映本质和规律，具抽象性、间接性。二者辩证统一：① 理性认识[[依赖于]]感性认识（认识论唯物论）；② 感性认识[[有待于发展和深化]]为理性认识（认识论辩证法）；③ 二者[[相互渗透、相互包含]]。割裂二者会犯[[唯理论（教条主义）]]或[[经验论（经验主义）]]错误。感性上升到理性需获取丰富合乎实际的感性材料，并经[[去粗取精、去伪存真、由此及彼、由表及里]]加工。',
        scoringTip: '材料讲“深入调查研究、从实践中总结理论、再用理论指导实践”时，别忘补上“认识运动的两次飞跃”和“具体的历史的统一”！'
      },
      {
        id: 'xe7',
        title: '必背 7（认识论·高频）：真理的绝对性与相对性 + 为什么实践是检验真理的唯一标准',
        mnemonic: '口诀：真理客观一元，绝对相对相包含；实践唯一标准靠「真理本性 + 直接现实性」！',
        answer: '真理是主观与客观相符合的正确反映，[[客观性]]是本质属性，决定真理内容[[一元性]]。任何真理都是[[绝对性和相对性的统一]]：二者相互依存、相互包含（绝对性通过相对性表现，相对性中包含绝对性颗粒），认识永远由相对走向绝对；反对[[绝对主义（教条主义）]]和[[相对主义（诡辩论）]]。实践之所以是检验真理的唯一标准，是由① [[真理的本性]]（主观符合客观，需沟通主客观的桥梁）和② [[实践的特点]]（实践具有[[直接现实性]]，能把主观变为客观现实，这是主要根据）决定的。实践标准是[[确定性（绝对性）与不确定性（相对性）]]的统一，逻辑证明只能起补充作用。',
        scoringTip: '若材料涉及科学理论不断被修正完善（如物理学发展、理论创新），必考真理的绝对性与相对性、真理与谬误转化！'
      },
      {
        id: 'xe8',
        title: '必背 8（认识论）：真理与价值的辩证统一关系（含价值四大基本特性）',
        mnemonic: '口诀：价值主客多历四特性，成功实践 = 真理尺度(前提) + 价值尺度(动力)！',
        answer: '价值是反映主客体之间[[意义关系]]的哲学范畴，具有[[主体性]]、[[客观性]]、[[多维性]]、[[社会历史性]]四大基本特性；价值评价的最高标准是是否维护和满足[[最广大人民的需要和根本利益]]。任何成功的实践都是[[真理尺度]]（合规律性）和[[价值尺度]]（合目的性）的辩证统一：① [[价值尺度必须以真理为前提]]，脱离真理尺度会偏离正确轨道；② [[人类自身需要的内在尺度]]推动人们不断发现新真理，脱离价值尺度真理缺失主体意义；③ 二者的统一是[[具体的、历史的统一]]，并必须通过[[实践]]来验证。',
        scoringTip: '屠呦呦发现青蒿素、科技向善、生态治理等材料题，用「真理尺度 + 价值尺度」双视角剖析最容易拿高分！'
      },
      {
        id: 'xe9',
        title: '必背 9（唯物史观）：社会存在与社会意识的辩证关系 + 两大社会基本矛盾运动规律',
        mnemonic: '口诀：存在决定意识，意识相对独立三表现；生产力决定生产关系，经济基础决定上层建筑！',
        answer: '【社会存在与社会意识】社会存在（自然地理环境、人口因素、[[物质生产方式]]——决定力量）决定社会意识；社会意识具有[[相对独立性]]：① 与社会存在发展[[不完全同步和不平衡]]；② 内部各种形式相互影响且具[[历史继承性]]；③ 对社会存在具有[[能动的反作用]]（突出表现）。【两大规律】① [[生产力]]（劳动资料/对象/劳动者，科技是第一生产力）决定[[生产关系]]（所有制最基本），生产关系反作用于生产力（落后或人为拔高均阻碍），构成[[生产关系一定要适合生产力状况的规律]]；② [[经济基础]]决定[[上层建筑]]（观念上层建筑+政治上层建筑，国家政权是核心），上层建筑反作用于经济基础，构成[[上层建筑一定要适合经济基础状况的规律]]。',
        scoringTip: '材料涉及“深化改革开放、发展新质生产力、机构改革、法治建设、文化自信”时，套用社会基本矛盾与社会意识能动反作用！'
      },
      {
        id: 'xe10',
        title: '必背 10（唯物史观·高频）：人民群众创造历史的决定作用 & 如何正确评价历史人物',
        mnemonic: '口诀：人民创造物质/精神财富 + 社会变革决定力量；评价个人用「历史分析 + 阶级分析」！',
        answer: '人民群众从质上看是一切推动历史发展的人，从量上是绝大多数，最稳定主体是[[从事物质资料生产的劳动群众]]。人民群众在创造历史中起决定作用：① 是[[社会物质财富的创造者]]；② 是[[社会精神财富的创造者]]；③ 是[[社会变革的决定力量]]。这要求贯彻党的群众路线：[[一切为了群众，一切依靠群众，从群众中来，到群众中去]]。同时唯物史观不否认个人（历史人物/杰出人物）的作用，但历史人物受客观规律制约，[[不能决定和改变历史发展的总进程和总方向]]，其出现体现必然性与偶然性统一。评价历史人物必须坚持[[历史分析方法]]（从当时历史条件全面发展考察，不苛求前人）和[[阶级分析方法]]（置于一定阶级关系中分析局限性）。',
        scoringTip: '凡涉及“江山就是人民、人民至上、以人民为中心、群众智慧”的材料分析题，直接命中此模板！'
      },
      {
        id: 'xe11',
        title: '必背 11（政经）：商品二因素、劳动二重性与价值规律的内容及作用',
        mnemonic: '口诀：具体造使用，抽象成价值；价值量看社必时间等价换，作用三积极三消极！',
        answer: '商品具有[[使用价值]]（自然属性）和[[价值]]（社会属性，无差别一般人类劳动）二因素，二者对立统一（对立：[[不可兼得]]；统一：使用价值是价值的[[物质承担者]]）。这由劳动二重性决定：[[具体劳动]]创造使用价值，[[抽象劳动]]形成价值。价值规律基本内容：商品价值量由[[社会必要劳动时间]]决定，商品交换以价值量为基础实行[[等价交换]]；表现形式是价格围绕价值自发波动。积极作用：① 自发调节[[生产资料和劳动力]]在各部门分配比例；② 自发刺激[[社会生产力]]发展；③ 自发调节[[社会收入分配]]。消极后果：① 社会资源浪费；② 阻碍技术进步；③ 导致[[收入两极分化]]。',
        scoringTip: '问“为什么商品二因素由劳动二重性决定”时，记得补充：具体劳动和抽象劳动是同一劳动过程不可分割的两个方面！'
      },
      {
        id: 'xe12',
        title: '必背 12（政经）：不变资本与可变资本划分意义 + 绝对与相对剩余价值生产',
        mnemonic: '口诀：c 转移不增殖，v 雇人造 m，m\'=m/v 显剥削；绝对靠加时加强，相对靠全社会提效缩必要！',
        answer: '根据在剩余价值生产中的不同作用，资本分为[[不变资本（c）]]（购买生产资料，只转移原有价值不增殖）和[[可变资本（v）]]（购买劳动力，再生产自身价值并创造剩余价值 m）。划分意义：揭示了[[雇佣工人的剩余劳动]]是剩余价值的唯一源泉，并为确定剥削程度即[[剩余价值率 m\' = m/v]]提供了科学依据。剩余价值生产两种基本方法：① [[绝对剩余价值]]：在必要劳动时间不变条件下，通过[[延长工作日长度]]或[[提高劳动强度]]生产；② [[相对剩余价值]]：在工作日长度不变条件下，靠全社会劳动生产率提高降低劳动力价值，从而[[缩短必要劳动时间]]、相对延长剩余劳动时间。单个企业追求[[超额剩余价值]]是主观动机，全社会普遍获得相对剩余价值是客观后果。',
        scoringTip: '如果问“无人工厂/AI 自动化是否推翻剩余价值理论”，答：机器人属不变资本只转移价值，剩余价值仍由总体工人剩余劳动创造！'
      },
      {
        id: 'xe13',
        title: '必背 13（当代资本主义）：当代资本主义新变化的原因、实质、21 世纪新特征与历史趋势',
        mnemonic: '口诀：原因科工社改四条，实质框架内未变质；21世纪科金阶霸四特征，四大必然终被替！',
        answer: '【原因】① [[科学技术革命和生产力的发展]]（根本推动力量）；② [[工人阶级争取自身权利和利益的斗争]]（重要力量）；③ 社会主义制度初步优越性的影响；④ 改良主义政党的改革。【实质】① 人类社会发展一般规律和资本主义经济规律作用的结果；② 是在[[资本主义制度基本框架内]]的变化，[[并没有改变资本主义生产关系的根本性质]]（私有制、雇佣劳动、基本矛盾均未改变）。【21 世纪新特征】① 科技创新加速生产方式向数字化智能化变化；② [[国际金融垄断资本主义]]影响日益显现（最突出最鲜明最主要特征）；③ 社会阶级层级结构复杂化多样化；④ 推行霸权主义和强权政治。【必然趋势】资本主义基本矛盾、资本积累、国家垄断资本主义作为前奏、无产阶级斗争决定了[[资本主义必然为社会主义所代替]]。',
        scoringTip: '注意区分「二战后 5 大表现」（法人资本所有制主导、福利、白领、新自由主义、政治多元）和「21 世纪 4 大新特征」！'
      },
      {
        id: 'xe14',
        title: '必背 14（科社与共产主义）：社会主义长期性与多样性 + 共产主义基本特征及两大理想关系',
        mnemonic: '口诀：长期四因（生基国党），多样三因（生文时）；共产三特征，远大共同看「时间·层次·范围」！',
        answer: '【社会主义长期性 4 原因】① [[生产力发展状况]]制约；② [[经济基础和上层建筑]]发展状况制约；③ [[国际环境]]严峻挑战；④ 执政党对规律认识需长期过程。【多样性 3 原因】生产力发展状况和社会发展阶段、[[历史文化传统差异性]]、时代和实践不断发展。【共产主义三大特征】① [[物质财富极大丰富，消费资料按需分配]]；② [[社会关系高度和谐，人们精神境界极大提高]]（阶级、国家、战争、三大差别消亡）；③ [[实现每个人自由而全面的发展]]（根本特征，劳动成生活第一需要），人类从[[必然王国向自由王国]]飞跃。【远大理想与共同理想关系】坚持和发展中国特色社会主义是必由之路：① 时间上是[[最终理想与阶段性理想]]；② 层次上是[[最高纲领与最低纲领]]；③ 范围上是[[全人类理想与全体中国人民理想]]，二者辩证统一、不可割裂。',
        scoringTip: '若单独考“预见未来社会的方法论原则”，记得答 4 条：一般规律、剖析旧世界、社会主义实践深化、只揭示一般特征不作细节描绘！'
      }
    ],

    // ================= 考前 5 分钟速记小抄 =================
    cheatsheet: [
      {
        title: '⚡ 1. 单选/判断高频「最 / 根本 / 唯一 / 核心」秒杀对照表',
        html: '<div class="table-wrap"><table><thead><tr><th>题干问法（关键词）</th><th>2023 版教材唯一标准答案</th></tr></thead><tbody>' +
          '<tr><td>马克思主义公开问世的标志</td><td><strong>1848 年 2 月《共产党宣言》</strong>发表</td></tr>' +
          '<tr><td>马克思一生的两个伟大发现</td><td><strong>唯物史观</strong> + <strong>剩余价值学说</strong></td></tr>' +
          '<tr><td>马克思主义的本质属性 / 首要基本观点</td><td>本质属性：<strong>人民性</strong> ｜ 首要基本观点：<strong>实践观点</strong></td></tr>' +
          '<tr><td>马克思主义基本特征一句话概括</td><td><strong>科学性与革命性的统一</strong></td></tr>' +
          '<tr><td>物质的唯一特性 vs 根本属性</td><td>唯一特性：<strong>客观实在性</strong> ｜ 根本属性：<strong>运动</strong></td></tr>' +
          '<tr><td>唯物辩证法的总特征 vs 实质和核心</td><td>总特征：<strong>联系和发展</strong> ｜ 实质和核心：<strong>对立统一规律</strong></td></tr>' +
          '<tr><td>关于事物矛盾问题的精髓</td><td><strong>矛盾的共性和个性、绝对和相对的道理</strong></td></tr>' +
          '<tr><td>决定事物性质的是</td><td><strong>主要矛盾的主要方面</strong></td></tr>' +
          '<tr><td>辩证否定的实质</td><td><strong>“扬弃”</strong>（既批判又继承）</td></tr>' +
          '<tr><td>人类最基本的实践活动 / 检验真理唯一标准</td><td><strong>物质生产实践</strong> ｜ <strong>实践</strong>（主要根据：<strong>直接现实性</strong>）</td></tr>' +
          '<tr><td>真理的本质属性 / 价值评价最高标准</td><td><strong>客观性</strong> ｜ 是否符合<strong>最广大人民的需要和根本利益</strong></td></tr>' +
          '<tr><td>区分社会经济时代的客观依据 / 生产力最活跃因素</td><td><strong>生产工具</strong> ｜ <strong>劳动者</strong>（科技是第一生产力）</td></tr>' +
          '<tr><td>生产关系中最基本、决定意义的方面</td><td><strong>生产资料所有制关系</strong></td></tr>' +
          '<tr><td>政治上层建筑的核心 / 社会进步最高标准</td><td><strong>国家政权</strong> ｜ <strong>生产力发展</strong></td></tr>' +
          '<tr><td>剩余价值的唯一源泉 / 资本积累的源泉</td><td><strong>雇佣工人的剩余劳动</strong> ｜ <strong>剩余价值</strong></td></tr>' +
          '<tr><td>当代资本主义最突出最鲜明最主要特征</td><td><strong>国际金融垄断资本主义</strong>影响日益显现</td></tr>' +
          '<tr><td>共产主义社会的根本特征和根本价值目标</td><td><strong>实现人的自由而全面的发展</strong></td></tr>' +
          '</tbody></table></div>'
      },
      {
        title: '⚡ 2. 判断题 10 大经典偷换概念陷阱（每题 2 分，避开稳拿 20 分！）',
        html: '<ul style="margin:6px 0 0;padding-left:18px;line-height:1.85;">' +
          '<li>❌ “客观实在性是物质的根本属性” → 错！客观实在性是<strong>唯一特性</strong>，<strong>运动</strong>才是根本属性。</li>' +
          '<li>❌ “人工智能发展到高级阶段可以拥有人类意识、取代人类” → 错！AI 是人类智能物化，<strong>不能</strong>真正具有人类意识。</li>' +
          '<li>❌ “矛盾的同一性是绝对的，斗争性是相对的” → 错！恰恰相反：<strong>同一性相对、斗争性绝对</strong>；同理，<strong>共性绝对、个性相对</strong>。</li>' +
          '<li>❌ “新事物就是最新出现、形式最新颖的事物” → 错！标准是是否<strong>合乎历史前进方向、具有远大前途</strong>。</li>' +
          '<li>❌ “有用即真理 / 真理是多元的” → 错！这是实用主义主观真理观；真理内容是<strong>客观的、一元的</strong>（仅形式多样）。</li>' +
          '<li>❌ “逻辑证明可以和实践一起作为检验真理的标准” → 错！逻辑证明只是<strong>重要补充</strong>，<strong>实践是唯一标准</strong>。</li>' +
          '<li>❌ “生产关系越先进、公有化程度越高，就越能促进生产力” → 错！人为“拔高”超越生产力水平同样<strong>阻碍</strong>生产力！</li>' +
          '<li>❌ “无人工厂和机器人在生产中也能创造剩余价值” → 错！机器是<strong>不变资本 c</strong>，只转移价值，<strong>剩余劳动</strong>才是唯一源泉。</li>' +
          '<li>❌ “垄断产生后消除了竞争，垄断价格否定了价值规律” → 错！垄断<strong>不消除竞争</strong>，垄断价格<strong>没有否定价值规律</strong>。</li>' +
          '<li>❌ “共产主义社会国家消亡，意味着一切社会管理机构都消失” → 错！消亡的是<strong>政治国家机器</strong>，自我管理的<strong>社会管理机构</strong>依然存在！</li>' +
          '</ul>'
      },
      {
        title: '⚡ 3. 34 分压轴材料分析题「万能 4 步高分答题框架」',
        html: '<div class="table-wrap"><table><thead><tr><th>答题步骤</th><th>怎么写（占分权重）</th><th>必用话术模板</th></tr></thead><tbody>' +
          '<tr><td><strong>第 1 步：亮明原理</strong></td><td>精准写出原理名称 + 核心内容（约 12 分）</td><td>“唯物辩证法 / 认识论 / 唯物史观认为……（准确写清辩证关系 2–3 条）”</td></tr>' +
          '<tr><td><strong>第 2 步：紧扣材料</strong></td><td>把题干材料中的现象翻译成马原术语（约 10 分）</td><td>“材料中，……正体现了……（切忌只背书不贴材料，每条原理配一句材料分析！）”</td></tr>' +
          '<tr><td><strong>第 3 步：展开方法论</strong></td><td>写出该原理对应的方法论要求（约 8 分）</td><td>“这一原理要求我们在实践中坚持……（如两点论与重点论统一、具体问题具体分析、一切从实际出发）”</td></tr>' +
          '<tr><td><strong>第 4 步：拔高收尾</strong></td><td>联系新时代中国实践或青年担当（约 4 分）</td><td>“在新时代推进中国式现代化进程中，我们要自觉运用马克思主义立场观点方法，坚定信心、守正创新……”</td></tr>' +
          '</tbody></table></div>'
      },
      {
        title: '⚡ 4. 政治经济学核心公式一眼通（第四章计算与概念秒杀）',
        html: '<ul style="margin:6px 0 0;padding-left:18px;line-height:1.85;">' +
          '<li><strong>商品价值构成</strong>：<code>W = c + v + m</code>（c 不变资本=生产资料；v 可变资本=工资/劳动力；m 剩余价值）。</li>' +
          '<li><strong>剩余价值率（剥削程度）</strong>：<code>m\' = m / v = 剩余劳动时间 / 必要劳动时间</code>。</li>' +
          '<li><strong>利润率（掩盖剥削）</strong>：<code>p\' = m / (c + v)</code>（永远小于 m\'）。</li>' +
          '<li><strong>资本有机构成</strong>：<code>c : v</code>（由技术构成决定并反映技术构成变化；提高导致相对过剩人口）。</li>' +
          '<li><strong>价值量与生产率</strong>：单位商品价值量与社会必要劳动时间成<strong>正比</strong>，与社会劳动生产率成<strong>反比</strong>；同一时间创造的价值总量不变（若个别生产率提高，单位价值不变、个别价值降低，赚取超额剩余价值）。</li>' +
          '</ul>'
      }
    ],

    // 词典（45 词）与 52 道高频单选由 courses/marx-2026-bank.js 注入
    glossary: [],
    quizzes: []
  });
})();
