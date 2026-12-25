/**
 * 马克思主义基本原理（2026 期末零基础速通课程包）
 * 严格对齐：2025-2026第二学期核心知识点提纲 + 《马克思主义基本原理（2023年版）》官方教材
 * 包含：课程概览、考前36小时冲刺路线、官方考纲38考点1:1核对表、8大零基础保姆级精讲（含9张定制SVG知识图谱）、23道必背简答与分析题模板、考前速记小抄
 */
(function () {
  'use strict';

  var SVG = {
    introMap: `<svg viewBox="0 0 640 295" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="295" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">导论全景图：三大来源 · 三大组成 · 四大基本特征</text>
      <rect x="18" y="42" width="192" height="122" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="114" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">三大直接理论来源</text>
      <text x="30" y="86" font-size="11.5" fill="var(--text, #262320)">① 德国古典哲学</text>
      <text x="30" y="106" font-size="11.5" fill="var(--text, #262320)">② 英国古典政治经济学</text>
      <text x="30" y="126" font-size="11.5" fill="var(--text, #262320)">③ 英法空想社会主义</text>
      <text x="30" y="148" font-size="10.5" fill="var(--text-muted, #6c655d)">+ 三大科学发现：细胞/能量/进化论</text>
      <rect x="224" y="42" width="192" height="122" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="320" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">三大基本组成部分</text>
      <text x="236" y="86" font-size="11.5" font-weight="700" fill="var(--text, #262320)">① 马克思主义哲学（世界观）</text>
      <text x="236" y="106" font-size="11.5" font-weight="700" fill="var(--text, #262320)">② 马克思主义政治经济学</text>
      <text x="236" y="126" font-size="11.5" font-weight="700" fill="var(--text, #262320)">③ 科学社会主义（归宿）</text>
      <text x="236" y="148" font-size="10.5" font-weight="700" fill="var(--svg-green, #1d7a5f)">两大发现：唯物史观 + 剩余价值</text>
      <rect x="430" y="42" width="192" height="122" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="526" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">四大鲜明基本特征</text>
      <text x="442" y="86" font-size="11.5" fill="var(--text, #262320)">• 科学性（科学世界观基础）</text>
      <text x="442" y="106" font-size="11.5" fill="var(--text, #262320)">• 人民性（本质属性·人民至上）</text>
      <text x="442" y="126" font-size="11.5" fill="var(--text, #262320)">• 实践性（首要基本观点）</text>
      <text x="442" y="146" font-size="11.5" fill="var(--text, #262320)">• 发展性（开放·与时俱进）</text>
      <rect x="18" y="178" width="604" height="102" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="320" y="200" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text, #262320)">发展时间轴：1848 公开问世 → 列宁主义 → 中国化时代化「两个结合」</text>
      <text x="34" y="224" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="var(--svg-blue, #0f7699)">1848.2《共产党宣言》</tspan>：公开问世标志　｜　<tspan font-weight="800" fill="var(--svg-green, #1d7a5f)">1917 十月革命</tspan>：一国/数国首先胜利，理想变现实</text>
      <text x="34" y="246" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="var(--svg-amber, #b35012)">三次飞跃</tspan>：毛泽东思想 → 中国特色社会主义理论体系 → 习近平新时代中国特色社会主义思想（六个必须坚持）</text>
      <text x="34" y="268" font-size="11.5" font-weight="700" fill="var(--svg-red, #b8332a)">• 一句话概括基本特征：科学性与革命性的统一（人民性、实践性、发展性集中体现为革命性）</text>
    </svg>`,

    materialismMap: `<svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="300" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">唯物论核心架构：哲学基本问题 · 物质与意识 · 运动与静止</text>
      <rect x="18" y="42" width="604" height="58" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="320" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">全部哲学的基本问题：思维和存在（物质和意识）的关系问题</text>
      <text x="320" y="86" text-anchor="middle" font-size="11.5" fill="var(--text, #262320)">第一方面（何者第一性）→ <tspan font-weight="800" fill="var(--svg-green, #1d7a5f)">唯物主义 vs 唯心主义</tspan>　｜　第二方面（有无同一性）→ <tspan font-weight="800" fill="var(--svg-amber, #b35012)">可知论 vs 不可知论</tspan></text>
      <rect x="18" y="112" width="294" height="106" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="165" y="133" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-green, #1d7a5f)">物质与意识的辩证关系</text>
      <text x="30" y="155" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">物质唯一特性</tspan>：客观实在性（列宁定义）</text>
      <text x="30" y="174" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">意识本质</tspan>：人脑机能 + 客观世界的主观映象</text>
      <text x="30" y="193" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">反作用 4 表现</tspan>：目的计划/创造/指导实践/调控生理</text>
      <text x="30" y="210" font-size="10.5" font-weight="700" fill="var(--svg-red, #b8332a)">• 2023高频：AI 是人类智能物化，不能取代人类意识！</text>
      <rect x="328" y="112" width="294" height="106" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="475" y="133" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-amber, #b35012)">运动与静止 · 时间与空间</text>
      <text x="340" y="155" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">运动</tspan>：物质根本属性/存在方式（绝对、无条件）</text>
      <text x="340" y="174" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">相对静止</tspan>：位置暂不变 / 根本性质暂不变（相对）</text>
      <text x="340" y="193" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800">辩证关系</tspan>：动中有静、静中有动（对立统一）</text>
      <text x="340" y="210" font-size="10.5" font-weight="700" fill="var(--svg-blue, #0f7699)">• 时空基本存在形式：时间一维性 · 空间三维性</text>
      <rect x="18" y="230" width="604" height="56" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="320" y="251" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text, #262320)">主观能动性与客观规律性辩证统一（分析题常考方法论）</text>
      <text x="320" y="273" text-anchor="middle" font-size="11.5" fill="var(--text, #262320)">尊重客观规律是前提 + 发挥主观能动性认识利用规律 ｜ 3 条件：从实际出发（前提）+ 实践（根本途径）+ 物质条件</text>
    </svg>`,

    dialecticsMap: `<svg viewBox="0 0 640 315" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="315" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">唯物辩证法总图：两大总特征 + 三大规律（34分分析题头号考点！）</text>
      <rect x="18" y="42" width="294" height="58" rx="9" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">总特征① 普遍联系</text>
      <text x="165" y="84" text-anchor="middle" font-size="11" fill="var(--text, #262320)">客观性 · 普遍性 · 多样性 · 条件性（可改变但守规律）</text>
      <rect x="328" y="42" width="294" height="58" rx="9" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">总特征② 永恒发展</text>
      <text x="475" y="84" text-anchor="middle" font-size="11" fill="var(--text, #262320)">实质：新事物产生、旧事物灭亡（合乎历史前进方向）</text>
      <rect x="18" y="112" width="604" height="92" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="var(--svg-red, #b8332a)" stroke-width="1.8"/>
      <text x="320" y="133" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-red, #b8332a)">核心与实质：对立统一规律（揭示发展「内在动力」 · 根本方法：矛盾分析法）</text>
      <text x="30" y="155" font-size="11.5" fill="var(--text, #262320)">① <tspan font-weight="800">同一性(相对/依存转化) vs 斗争性(绝对/排斥分离)</tspan> → 斗争性寓于同一性中；在斗争中把握同一、把握和谐</text>
      <text x="30" y="175" font-size="11.5" fill="var(--text, #262320)">② <tspan font-weight="800">普遍性(共性/绝对) vs 特殊性(个性/相对)</tspan> → <tspan font-weight="800" fill="var(--svg-red, #b8332a)">矛盾问题的精髓</tspan>！共性寓于个性；具体问题具体分析</text>
      <text x="30" y="195" font-size="11.5" fill="var(--text, #262320)">③ <tspan font-weight="800">不平衡性（主次矛盾 &amp; 矛盾主次方面）</tspan> → 性质由主要矛盾主要方面决定；坚持<tspan font-weight="800" fill="var(--svg-blue, #0f7699)">「两点论」和「重点论」统一</tspan></text>
      <rect x="18" y="216" width="294" height="86" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="165" y="237" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">量变质变规律（渐进性与飞跃性）</text>
      <text x="30" y="258" font-size="11" fill="var(--text, #262320)">• 度（关节点）→ 坚持<tspan font-weight="800">适度原则</tspan></text>
      <text x="30" y="276" font-size="11" fill="var(--text, #262320)">• 量变是必要准备，质变是必然结果且相互渗透</text>
      <text x="30" y="294" font-size="10.5" font-weight="700" fill="var(--svg-amber, #b35012)">• 方法论：日常踏实积累 + 抓住机遇促成质变</text>
      <rect x="328" y="216" width="294" height="86" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--svg-slate, #46687a)" stroke-width="1.5"/>
      <text x="475" y="237" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-slate, #46687a)">否定之否定规律（前进性与曲折性）</text>
      <text x="340" y="258" font-size="11" fill="var(--text, #262320)">• 辩证否定实质是<tspan font-weight="800">「扬弃」</tspan>（既批判又继承）</text>
      <text x="340" y="276" font-size="11" fill="var(--text, #262320)">• 两次否定三阶段：波浪式前进、螺旋式上升</text>
      <text x="340" y="294" font-size="10.5" font-weight="700" fill="var(--svg-slate, #46687a)">• 方法论：科学分析反全盘肯定否定 + 坚定信心</text>
    </svg>`,

    epistemologyMap: `<svg viewBox="0 0 640 305" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="mx4-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="var(--svg-blue, #0f7699)"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="305" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第二章全景：实践与认识两次飞跃 · 真理与价值辩证统一</text>
      <rect x="20" y="44" width="146" height="72" rx="9" fill="#0f7699"/>
      <text x="93" y="66" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">社会实践</text>
      <text x="93" y="85" text-anchor="middle" font-size="10.5" fill="#e6f4f8">主体·客体·中介</text>
      <text x="93" y="103" text-anchor="middle" font-size="10.5" fill="#e6f4f8">来源/动力/目的/标准</text>
      <line x1="168" y1="80" x2="210" y2="80" stroke="var(--svg-blue, #0f7699)" stroke-width="2" marker-end="url(#mx4-arr)"/>
      <text x="189" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="var(--svg-blue, #0f7699)">第1次飞跃</text>
      <rect x="214" y="44" width="176" height="72" rx="9" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="302" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-green, #1d7a5f)">感性认识 → 理性认识</text>
      <text x="302" y="84" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">感觉·知觉·表象（现象/直接）</text>
      <text x="302" y="102" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">概念·判断·推理（本质/抽象）</text>
      <line x1="392" y1="80" x2="444" y2="80" stroke="var(--svg-blue, #0f7699)" stroke-width="2" marker-end="url(#mx4-arr)"/>
      <text x="418" y="72" text-anchor="middle" font-size="10" font-weight="800" fill="var(--svg-red, #b8332a)">第2次飞跃★</text>
      <rect x="448" y="44" width="172" height="72" rx="9" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="534" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-amber, #b35012)">回到实践（更重要!）</text>
      <text x="534" y="84" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">指导改造世界 + 检验发展真理</text>
      <text x="534" y="102" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--svg-amber, #b35012)">具体的、历史的统一</text>
      <rect x="18" y="130" width="294" height="100" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="165" y="151" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">真理观（求真 · 合规律性）</text>
      <text x="30" y="172" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">客观性</tspan>（本质属性）→ 决定内容<tspan font-weight="800">一元性</tspan></text>
      <text x="30" y="191" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">绝对性与相对性统一</tspan>（反绝对主义/相对主义）</text>
      <text x="30" y="210" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">实践唯一标准</tspan>：真理本性 + 实践<tspan font-weight="800" fill="var(--svg-red, #b8332a)">直接现实性</tspan></text>
      <rect x="328" y="130" width="294" height="100" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="475" y="151" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">价值观（求善美 · 合目的性）</text>
      <text x="340" y="172" font-size="11" fill="var(--text, #262320)">• 含义：主客体之间的<tspan font-weight="800">意义关系</tspan></text>
      <text x="340" y="191" font-size="11" fill="var(--text, #262320)">• 四大特性：<tspan font-weight="800">主体性·客观性·多维性·社会历史性</tspan></text>
      <text x="340" y="210" font-size="11" fill="var(--text, #262320)">• 最高评价标准：是否符合<tspan font-weight="800" fill="var(--svg-green, #1d7a5f)">最广大人民根本利益</tspan></text>
      <rect x="18" y="242" width="604" height="50" rx="9" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="320" y="263" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text, #262320)">真理与价值在实践中的辩证统一：成功实践 = 真理尺度(前提) + 价值尺度(动力)</text>
      <text x="320" y="282" text-anchor="middle" font-size="11" fill="var(--text-muted, #6c655d)">实践类型：物质生产实践（最基本）· 社会政治实践 · 科学文化实践 + 派生新形式「虚拟实践」</text>
    </svg>`,

    historyMap: `<svg viewBox="0 0 640 305" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="mx5-up" viewBox="0 0 10 10" refX="5" refY="2" markerWidth="6" markerHeight="6" orient="auto"><path d="M 1 9 L 5 1 L 9 9 z" fill="var(--svg-green, #1d7a5f)"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="305" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">唯物史观大厦图：两大基本矛盾运动规律 + 人民群众主体地位</text>
      <rect x="24" y="44" width="356" height="52" rx="9" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="202" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">上层建筑（观念上层建筑 + 政治上层建筑[主导·国家政权核心]）</text>
      <text x="202" y="84" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">反作用于经济基础（服务先进经济基础则推动，否则阻碍）</text>
      <text x="202" y="110" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--svg-blue, #0f7699)">▲ 决定（规律②：上层建筑一定要适合经济基础状况） ▼ 反作用</text>
      <rect x="24" y="118" width="356" height="52" rx="9" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="202" y="139" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">生产关系 / 经济基础（所有制最基本 · 人与人 · 分配关系）</text>
      <text x="202" y="158" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">反作用于生产力（落后或人为「拔高」都会阻碍生产力）</text>
      <text x="202" y="184" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">▲ 决定（规律①：生产关系一定要适合生产力状况） ▼ 反作用</text>
      <rect x="24" y="192" width="356" height="52" rx="9" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.8"/>
      <text x="202" y="213" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">生产力（劳动资料[工具] · 劳动对象 · 劳动者[最活跃] + 科技第一生产力）</text>
      <text x="202" y="232" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">社会进步的最高标准 · 物质生产方式是社会发展的决定力量</text>
      <rect x="396" y="44" width="226" height="200" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--svg-slate, #46687a)" stroke-width="1.5"/>
      <text x="509" y="66" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-slate, #46687a)">社会意识 &amp; 历史创造者</text>
      <text x="408" y="88" font-size="11" font-weight="800" fill="var(--svg-blue, #0f7699)">社会存在 ⇄ 社会意识</text>
      <text x="408" y="106" font-size="10.5" fill="var(--text, #262320)">• 相对独立性：不同步/继承/反作用</text>
      <text x="408" y="128" font-size="11" font-weight="800" fill="var(--svg-green, #1d7a5f)">人民群众决定作用（3点）</text>
      <text x="408" y="146" font-size="10.5" fill="var(--text, #262320)">① 物质财富创造者</text>
      <text x="408" y="163" font-size="10.5" fill="var(--text, #262320)">② 精神财富创造者</text>
      <text x="408" y="180" font-size="10.5" fill="var(--text, #262320)">③ 社会变革的决定力量</text>
      <text x="408" y="202" font-size="11" font-weight="800" fill="var(--svg-amber, #b35012)">评价历史人物两大方法</text>
      <text x="408" y="220" font-size="10.5" fill="var(--text, #262320)">• 历史分析方法 + 阶级分析方法</text>
      <text x="408" y="236" font-size="10.5" fill="var(--text-muted, #6c655d)">• 不能改变历史发展总方向</text>
      <rect x="24" y="254" width="598" height="38" rx="8" fill="var(--svg-banner-bg, #122130)" stroke="var(--border, #122130)"/>
      <text x="323" y="278" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--svg-banner-fg, #faf9f6)">党的群众路线：一切为了群众，一切依靠群众，从群众中来，到群众中去 ｜ 人的本质：一切社会关系的总和</text>
    </svg>`,

    polEconMap: `<svg viewBox="0 0 640 310" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="310" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第四章政治经济学：劳动价值论 → 剩余价值论 → 资本积累与垄断</text>
      <rect x="18" y="42" width="294" height="114" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">商品二因素 ⇐ 劳动二重性</text>
      <text x="30" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">使用价值</tspan>(自然属性) ⇐ <tspan font-weight="800">具体劳动</tspan></text>
      <text x="30" y="103" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">价值</tspan>(社会属性) ⇐ <tspan font-weight="800">抽象劳动</tspan></text>
      <text x="30" y="122" font-size="11" fill="var(--text, #262320)">• 价值量 ∝ 社会必要劳动时间，∝ 1/劳动生产率</text>
      <text x="30" y="141" font-size="10.5" font-weight="700" fill="var(--svg-blue, #0f7699)">• 货币基本职能：价值尺度 + 流通手段</text>
      <rect x="328" y="42" width="294" height="114" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="var(--svg-red, #b8332a)" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-red, #b8332a)">资本构成与剩余价值率（必考公式）</text>
      <text x="340" y="85" font-size="12" font-weight="800" fill="var(--text, #262320)">商品价值：W = c(不变) + v(可变) + m(剩余价值)</text>
      <text x="340" y="106" font-size="11.5" font-weight="800" fill="var(--svg-red, #b8332a)">剩余价值率：m' = m / v = 剩余劳动 / 必要劳动</text>
      <text x="340" y="125" font-size="11" fill="var(--text, #262320)">• 资本有机构成 = c : v（由技术构成决定并反映之）</text>
      <text x="340" y="143" font-size="10.5" fill="var(--text-muted, #6c655d)">• c 只转移不增殖；v 买劳动力，是 m 的唯一源泉！</text>
      <rect x="18" y="168" width="294" height="126" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="165" y="189" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">剩余价值 2 种生产方式</text>
      <text x="30" y="210" font-size="11" fill="var(--text, #262320)">① <tspan font-weight="800">绝对剩余价值</tspan>：必要劳动时间不变，</text>
      <text x="42" y="227" font-size="11" fill="var(--text, #262320)">靠<tspan font-weight="800" fill="var(--svg-red, #b8332a)">延长工作日</tspan>或<tspan font-weight="800" fill="var(--svg-red, #b8332a)">提高劳动强度</tspan></text>
      <text x="30" y="248" font-size="11" fill="var(--text, #262320)">② <tspan font-weight="800">相对剩余价值</tspan>：工作日不变，全社会</text>
      <text x="42" y="265" font-size="11" fill="var(--text, #262320)">生产率提高 → <tspan font-weight="800" fill="var(--svg-green, #1d7a5f)">缩短必要劳动时间</tspan></text>
      <text x="30" y="284" font-size="10.5" font-weight="700" fill="var(--svg-amber, #b35012)">※ 单个企业追超额 m → 客观导致相对 m</text>
      <rect x="328" y="168" width="294" height="126" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="475" y="189" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">资本积累 &amp; 垄断阶段</text>
      <text x="340" y="210" font-size="11" fill="var(--text, #262320)">• 资本积累(m资本化) → c:v 提高 → <tspan font-weight="800">相对过剩人口</tspan></text>
      <text x="340" y="229" font-size="11" fill="var(--text, #262320)">• 生产/资本集中 → 垄断（<tspan font-weight="800" fill="var(--svg-red, #b8332a)">不消除竞争</tspan>）</text>
      <text x="340" y="248" font-size="11" fill="var(--text, #262320)">• 金融寡头：经济「参与制」+ 政治「个人联合」</text>
      <text x="340" y="267" font-size="11" fill="var(--text, #262320)">• 垄断价格（高/低价）：<tspan font-weight="800">没有否定价值规律</tspan></text>
      <text x="340" y="285" font-size="10.5" font-weight="700" fill="var(--svg-green, #1d7a5f)">• 国家垄断实质：服务私人垄断，未改基本矛盾</text>
    </svg>`,

    modernCapMap: `<svg viewBox="0 0 640 295" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="295" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第五章全景：经济全球化 · 当代资本主义新变化 · 历史地位与趋势</text>
      <rect x="18" y="42" width="294" height="114" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">经济全球化（双刃剑）</text>
      <text x="30" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">三大表现</tspan>：生产 · 贸易 · 金融全球化</text>
      <text x="30" y="103" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">三大动因</tspan>：科技生产力(根本) · 跨国公司 · 体制组织</text>
      <text x="30" y="122" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800" fill="var(--svg-green, #1d7a5f)">积极</tspan>：技术管理 / 就业 / 贸易 / 跨国公司</text>
      <text x="30" y="141" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800" fill="var(--svg-red, #b8332a)">消极</tspan>：收益不平等 / 资源环境 / 危机传导风险</text>
      <rect x="328" y="42" width="294" height="114" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">二战后变化 + 21 世纪四大新特征</text>
      <text x="340" y="84" font-size="11" fill="var(--text, #262320)">• 所有制：<tspan font-weight="800">法人资本所有制</tspan>居主导 + 国家资本</text>
      <text x="340" y="103" font-size="11" fill="var(--text, #262320)">• 根本动因：<tspan font-weight="800">科技革命与生产力发展</tspan></text>
      <text x="340" y="122" font-size="11" font-weight="700" fill="var(--svg-red, #b8332a)">• 实质：制度框架内调整，未改剥削本质与基本矛盾</text>
      <text x="340" y="141" font-size="10.5" fill="var(--text, #262320)">• 21世纪最突出特征：<tspan font-weight="800">国际金融垄断资本主义</tspan></text>
      <rect x="18" y="168" width="604" height="112" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="320" y="189" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-green, #1d7a5f)">世界大变局三大乱象 &amp; 资本主义为社会主义代替的四重必然性</text>
      <text x="32" y="212" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="var(--svg-red, #b8332a)">三大矛盾冲突</tspan>：① 经济发展失调（虚拟化/福利/债务） ② 政治体制失灵（否决政治/民主陷阱） ③ 社会融合机制失效</text>
      <text x="32" y="235" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="var(--svg-blue, #0f7699)">历史地位</tspan>：历史进步性（科技/动力/民主）+ 自身局限性（基本矛盾/危机/社会冲突） → <tspan font-weight="800">历史过渡性</tspan></text>
      <text x="32" y="258" font-size="11.5" fill="var(--text, #262320)">• <tspan font-weight="800" fill="var(--svg-green, #1d7a5f)">必然代替 4 依据</tspan>：① 基本矛盾包含一切冲突萌芽 ② 资本积累否定自身 ③ 国家垄断是前奏 ④ 无产阶级是掘墓人</text>
    </svg>`,

    socCommMap: `<svg viewBox="0 0 640 305" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="305" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">第六、七章全景：科学社会主义原则 · 长期性与多样性 · 共产主义理想</text>
      <rect x="18" y="42" width="294" height="122" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">第六章：科学社会主义与建设规律</text>
      <text x="30" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">把握基本原则 3 指导</tspan>：始终坚持反修正 / 与本国</text>
      <text x="42" y="100" font-size="11" fill="var(--text, #262320)">实际时代特征结合 / 在实践中丰富发展</text>
      <text x="30" y="120" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">长期性 4 原因</tspan>：生产力 / 经济基础与上层建筑 /</text>
      <text x="42" y="136" font-size="11" fill="var(--text, #262320)">国际环境挑战 / 执政党规律认识过程</text>
      <text x="30" y="155" font-size="10.5" font-weight="700" fill="var(--svg-blue, #0f7699)">• 多样性 3 原因：生产力阶段 · 历史文化 · 时代实践</text>
      <rect x="328" y="42" width="294" height="122" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="var(--svg-red, #b8332a)" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-red, #b8332a)">第七章：预见原则与共产主义三大特征</text>
      <text x="340" y="84" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">预见 4 原则</tspan>：一般规律 · 剖析旧世界 · 社会主义</text>
      <text x="352" y="100" font-size="11" fill="var(--text, #262320)">实践深化 · 只揭示一般特征不作细节描绘</text>
      <text x="340" y="120" font-size="11" fill="var(--text, #262320)">① 物质财富极大丰富，消费资料<tspan font-weight="800" fill="var(--svg-red, #b8332a)">按需分配</tspan></text>
      <text x="340" y="138" font-size="11" fill="var(--text, #262320)">② 社会关系高度和谐，精神境界极大提高(三大差别消)</text>
      <text x="340" y="155" font-size="11" font-weight="700" fill="var(--svg-red, #b8332a)">③ 每个人自由而全面发展（根本特征）· 必然→自由王国</text>
      <rect x="18" y="178" width="604" height="114" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="320" y="200" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-green, #1d7a5f)">共产主义远大理想 与 中国特色社会主义共同理想 的辩证统一</text>
      <rect x="36" y="212" width="176" height="44" rx="8" fill="var(--surface, #fdfcf9)" stroke="var(--svg-green, #1d7a5f)"/>
      <text x="124" y="230" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-blue, #0f7699)">从时间上看</text>
      <text x="124" y="248" text-anchor="middle" font-size="11" fill="var(--text, #262320)">最终理想 vs 阶段性理想</text>
      <rect x="232" y="212" width="176" height="44" rx="8" fill="var(--surface, #fdfcf9)" stroke="var(--svg-green, #1d7a5f)"/>
      <text x="320" y="230" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-amber, #b35012)">从层次上看</text>
      <text x="320" y="248" text-anchor="middle" font-size="11" fill="var(--text, #262320)">最高纲领 vs 最低纲领</text>
      <rect x="428" y="212" width="176" height="44" rx="8" fill="var(--surface, #fdfcf9)" stroke="var(--svg-green, #1d7a5f)"/>
      <text x="516" y="230" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-red, #b8332a)">从范围上看</text>
      <text x="516" y="248" text-anchor="middle" font-size="11" fill="var(--text, #262320)">全人类理想 vs 全体中国人民</text>
      <text x="320" y="279" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text, #262320)">必由之路：坚持和发展中国特色社会主义 ｜ 既不能离开现实空谈远大理想，也不能丢掉远大理想！</text>
    </svg>`,

    contradictionRadarMap: `<svg viewBox="0 0 640 318" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="318" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="26" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">🔥 34分材料分析靶心：「矛盾分析法」材料暗号 → 原理秒锁雷达图</text>
      <rect x="18" y="40" width="296" height="114" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="var(--svg-red, #b8332a)" stroke-width="1.6"/>
      <text x="166" y="61" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-red, #b8332a)">① 矛盾的同一性与斗争性</text>
      <text x="28" y="81" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">材料暗号</tspan>：危与机转化 / 绿水青山变金山银山 /</text>
      <text x="38" y="97" font-size="11" fill="var(--text, #262320)">安全与发展 / 竞争与合作 / 变压力为动力 / 和谐</text>
      <text x="28" y="116" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">核心句</tspan>：同一相对(依存+转化)，斗争绝对，斗争寓于同一</text>
      <text x="28" y="135" font-size="10.8" font-weight="700" fill="var(--svg-red, #b8332a)">• 方法论：在斗争中把握同一 + 创设条件促转化 + 敢于善于斗争</text>
      <rect x="326" y="40" width="296" height="114" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.6"/>
      <text x="474" y="61" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">② 矛盾的普遍性与特殊性（精髓！）</text>
      <text x="336" y="81" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">材料暗号</tspan>：因地制宜 / 先试点后推广 / 分类施策 /</text>
      <text x="346" y="97" font-size="11" fill="var(--text, #262320)">中国式现代化(共同特征+中国特色) / 两个结合</text>
      <text x="336" y="116" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">核心句</tspan>：共性绝对、个性相对，共性寓于个性之中</text>
      <text x="336" y="135" font-size="10.8" font-weight="700" fill="var(--svg-blue, #0f7699)">• 方法论：具体问题具体分析 + 个别→一般→个别认识秩序</text>
      <rect x="18" y="166" width="296" height="100" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="166" y="187" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">③ 主要矛盾 vs 次要矛盾（干事抓重点）</text>
      <text x="28" y="207" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">材料暗号</tspan>：牵“牛鼻子” / 关键核心技术攻关 /</text>
      <text x="38" y="223" font-size="11" fill="var(--text, #262320)">中心任务 / 突破口 / 重中之重 + 统筹兼顾</text>
      <text x="28" y="242" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">核心句</tspan>：主要矛盾居支配地位、对发展起决定作用</text>
      <text x="28" y="258" font-size="10.8" font-weight="700" fill="var(--svg-amber, #b35012)">• 方法论：坚持「两点论」和「重点论」的统一</text>
      <rect x="326" y="166" width="296" height="100" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="474" y="187" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">④ 矛盾主要方面 vs 次要方面（看性质辨形势）</text>
      <text x="336" y="207" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">材料暗号</tspan>：分清主流与支流 / 利弊评估 / 双刃剑 /</text>
      <text x="346" y="223" font-size="11" fill="var(--text, #262320)">经济长期向好基本面未变 / 总体安全与局部风险</text>
      <text x="336" y="242" font-size="11" fill="var(--text, #262320)">• <tspan font-weight="800">核心句</tspan>：事物的性质由主要矛盾的主要方面决定</text>
      <text x="336" y="258" font-size="10.8" font-weight="700" fill="var(--svg-green, #1d7a5f)">• 方法论：看清主流和大势，同时不忽视支流隐患</text>
      <rect x="18" y="276" width="604" height="32" rx="8" fill="var(--svg-banner-bg, #122130)" stroke="var(--border, #122130)"/>
      <text x="320" y="296" text-anchor="middle" font-size="11.3" font-weight="700" fill="var(--svg-banner-fg, #faf9f6)">考场王炸组合：矛盾分析法（第一章） + 实践与认识/真理与价值（第二章） 或 社会基本矛盾/人民群众（第三章）</text>
    </svg>`
  };

  window.ExamSprint.registerCourse({
    id: 'marx-2026',
    name: '马克思主义基本原理',
    shortName: '马原',
    badge: '老师划重点 · 一二章40分 + 矛盾大题',
    subtitle: '决战期末版 · 100%对齐官方考纲38考点 · 主攻一二章(40分)与34分矛盾分析题 · 23道必背母题沉浸背诵舱',

    examFocus: {
      examTimeISO: '2026-12-25T14:00:00+08:00',
      examLabel: '12月25日 下午开考',
      headline: '老师划重点 · 一二章占 40 分 + 34 分材料分析锁定「矛盾」',
      summary: '老师明确划定：客观与简答重点在一、二章（占 40 分），34 分材料分析题重点在一、二章（可能联动第三章），重中之重是「对立统一规律 / 矛盾分析法」！已将官方 Word 考纲 38 项考点 1:1 映射到背题舱，按下方三大靶区突击稳锁 75–85+ 分。',
      zones: [
        {
          id: 'contradiction',
          badge: '34分头号靶心',
          title: '对立统一规律（矛盾分析法全家桶）',
          desc: '同一性与斗争性 · 普遍性与特殊性(精髓) · 主次矛盾与主次方面(两点重点论)',
          lessons: ['x3'],
          essayIds: ['xe15', 'xe3', 'xe4', 'xe16'],
          ctaLabel: '背透 4 道矛盾母题 →',
          ctaNav: { tab: 'recite', reciteFilter: 'contradiction' }
        },
        {
          id: 'ch12',
          badge: '黄金 40 分区',
          title: '第一章唯物辩证法 + 第二章实践真理价值',
          desc: '哲学基本问题/物质意识/运动静止 · 联系发展/三大规律 · 实践结构与四决定 · 真理与价值尺度',
          lessons: ['x2', 'x3', 'x4'],
          essayIds: ['xe15', 'xe3', 'xe4', 'xe16', 'xe5', 'xe17', 'xe2', 'xe19', 'xe20', 'xe18', 'xe21', 'xe6', 'xe7', 'xe8'],
          ctaLabel: '特训一二章 14 题 →',
          ctaNav: { tab: 'recite', reciteFilter: 'ch12' }
        },
        {
          id: 'ch3',
          badge: '跨章联考防线',
          title: '第三章唯物史观（材料分析第二梯队）',
          desc: '社会存在与意识能动反作用 · 生产力/生产关系与经济基础/上层建筑 · 人民群众创造历史',
          lessons: ['x5'],
          essayIds: ['xe9', 'xe10'],
          ctaLabel: '练 34 分押题工坊 →',
          ctaNav: { tab: 'labs', labId: 'case_analysis' }
        }
      ],
      syllabusMatrix: [
        {
          chapter: '绪论（3项）',
          items: [
            { code: '绪1', name: '什么是马克思主义', essayId: 'xe1' },
            { code: '绪2', name: '马克思主义的创立与发展', essayId: 'xe1' },
            { code: '绪3', name: '马克思主义的基本特征', essayId: 'xe1' }
          ]
        },
        {
          chapter: '🔥 第一章 · 唯物论与辩证法（8项 · 一二章40分+矛盾靶心）',
          items: [
            { code: '一1', name: '哲学的基本问题', essayId: 'xe19', hot: true },
            { code: '一2', name: '物质与意识的概念及其辩证关系（含AI）', essayId: 'xe2', hot: true },
            { code: '一3', name: '运动与静止的概念及其辩证关系', essayId: 'xe20', hot: true },
            { code: '一4', name: '联系的概念、特点及方法论', essayId: 'xe17', hot: true },
            { code: '一5', name: '发展的实质及方法论（新事物）', essayId: 'xe17', hot: true },
            { code: '一6①', name: '矛盾同一性和斗争性辩证关系及方法论', essayId: 'xe3', contra: true },
            { code: '一6②', name: '矛盾普遍性和特殊性辩证关系及方法论', essayId: 'xe4', contra: true },
            { code: '一6③', name: '矛盾发展的不平衡性（主次矛盾/方面）', essayId: 'xe16', contra: true },
            { code: '一7', name: '量变质变规律（质量度及辩证关系）', essayId: 'xe5', hot: true },
            { code: '一8', name: '否定之否定规律（辩证否定观与扬弃）', essayId: 'xe5', hot: true }
          ]
        },
        {
          chapter: '🔥 第二章 · 认识论与真理价值（6项 · 一二章40分核心）',
          items: [
            { code: '二1', name: '实践的本质、基本结构、基本类型', essayId: 'xe21', hot: true },
            { code: '二2', name: '实践对认识的决定作用', essayId: 'xe6', hot: true },
            { code: '二3', name: '感性认识与理性认识及两次飞跃', essayId: 'xe6', hot: true },
            { code: '二4', name: '真理相关（客观/绝对相对/实践唯一标准）', essayId: 'xe7', hot: true },
            { code: '二5', name: '价值的含义、基本特征', essayId: 'xe8', hot: true },
            { code: '二6', name: '真理和价值的辩证统一关系', essayId: 'xe8', hot: true }
          ]
        },
        {
          chapter: '⭐ 第三章 · 唯物史观（5项 · 材料分析联考防线）',
          items: [
            { code: '三1', name: '社会存在与社会意识的含义及辩证关系', essayId: 'xe9', hot: true },
            { code: '三2', name: '生产力与生产关系的矛盾运动及其规律', essayId: 'xe9', hot: true },
            { code: '三3', name: '经济基础与上层建筑的矛盾运动及其规律', essayId: 'xe9', hot: true },
            { code: '三4', name: '人民群众在创造历史过程中的决定作用', essayId: 'xe10', hot: true },
            { code: '三5', name: '个人在社会发展中的作用（评价方法）', essayId: 'xe10', hot: true }
          ]
        },
        {
          chapter: '第四章 · 政治经济学（8项）',
          items: [
            { code: '四1', name: '商品经济产生的历史条件', essayId: 'xe11' },
            { code: '四2', name: '商品二因素与劳动二重性', essayId: 'xe11' },
            { code: '四3', name: '价值形式的发展与货币的产生', essayId: 'xe11' },
            { code: '四4', name: '价值规律的内容及作用', essayId: 'xe11' },
            { code: '四5', name: '资本、不变/可变资本及剩余价值率', essayId: 'xe12' },
            { code: '四6', name: '剩余价值的含义及两种生产方式', essayId: 'xe12' },
            { code: '四7', name: '资本积累及资本的有机构成', essayId: 'xe22' },
            { code: '四8', name: '垄断相关内容（金融寡头/垄断价格/国家垄断）', essayId: 'xe22' }
          ]
        },
        {
          chapter: '第五章 · 当代资本主义（3项）',
          items: [
            { code: '五1', name: '经济全球化的定义、表现、动因及影响', essayId: 'xe23' },
            { code: '五2', name: '正确认识当代资本主义的新变化', essayId: 'xe13' },
            { code: '五3', name: '资本主义的历史地位及发展趋势', essayId: 'xe13' }
          ]
        },
        {
          chapter: '第六、七章 · 科学社会主义与共产主义（5项）',
          items: [
            { code: '六1', name: '正确把握科学社会主义基本原则的方法指导', essayId: 'xe14' },
            { code: '六2', name: '社会主义建设过程的长期性、发展道路多样性', essayId: 'xe14' },
            { code: '七1', name: '预见未来社会的方法论原则', essayId: 'xe14' },
            { code: '七2', name: '共产主义社会的基本特征', essayId: 'xe14' },
            { code: '七3', name: '共产主义远大理想与中国特色社会主义共同理想', essayId: 'xe14' }
          ]
        }
      ]
    },

    quizPriorityGroup: {
      id: 'focus_ch12',
      label: '🔥 一二章重点 (40分)',
      tags: ['导论与唯物论', '唯物辩证法', '认识论与真理']
    },

    comboPaper: {
      mcq: 20,
      mcqFocusTags: ['导论与唯物论', '唯物辩证法', '认识论与真理'],
      mcqFocusRatio: 0.65,
      calc: 0,
      short: 2,
      shortPoints: 8,
      minutes: 60,
      analysisQuestions: [
        {
          id: 'mx-ana-1',
          tag: '五、材料分析题（矛盾全家桶）',
          points: 34,
          question: '【材料】某地曾因粗放发展导致生态恶化，后贯彻“绿水青山就是金山银山”理念，立足本地独特山水禀赋因地制宜发展林下经济与生态文旅，把生态短板转化为致富优势；同时统筹治污、民生与产业全局，牢牢扭住绿色产业转型这一关键抓手，带动乡村全面振兴。<br><strong>（1）</strong>运用矛盾的同一性与斗争性辩证关系原理，分析“绿水青山”与“金山银山”何以实现转化？（16分）<br><strong>（2）</strong>结合矛盾的普遍性与特殊性、矛盾发展不平衡性原理，谈谈该地成功实践的方法论启示。（18分）',
          referenceAnswer: '<strong>【第1问】</strong>① 对立统一规律是唯物辩证法的[[实质和核心]]。矛盾的[[同一性]]指对立面[[相互依存、相互贯通]]（一定条件下[[相互转化]]，有条件、相对）；[[斗争性]]指相互排斥分离（无条件、绝对），[[斗争性寓于同一性之中]]。② 生态保护与经济发展既对立又统一，通过绿色转型创造条件促使生态优势转化为经济优势。③ 方法论：[[在斗争性中把握同一性]]，[[在同一性中把握斗争性]]，正确把握[[和谐]]。<br><strong>【第2问】</strong>① 矛盾普遍性（共性）与特殊性（个性）辩证统一，[[共性寓于个性之中]]（[[矛盾问题的精髓]]），要求坚持[[具体问题具体分析]]（立足本地禀赋因地制宜）。② [[主要矛盾]]居支配地位、起决定作用，要求坚持[[“两点论”和“重点论”的统一]]（统筹全局，牵住绿色转型[[“牛鼻子”]]）。',
          scoringTip: '开篇亮出“对立统一规律是唯物辩证法实质和核心”+ 分点“原理 + 材料分析 + 方法论”作答！'
        },
        {
          id: 'mx-ana-2',
          tag: '五、材料分析题（矛盾精髓·中国式现代化）',
          points: 34,
          question: '【材料】习近平总书记指出：“中国式现代化既有各国现代化的共同特征，更有基于自己国情的中国特色。”在推进改革过程中，我国既注重顶层设计，又坚持先在自贸区、示范区试点探索提炼经验，再结合各地实际分类推广。<br><strong>（1）</strong>运用矛盾的普遍性和特殊性辩证关系原理，阐释上述关于中国式现代化的重要论断。（18分）<br><strong>（2）</strong>从认识秩序与方法论角度，说明改革为何要坚持“先试点、后推广、分类施策”？（16分）',
          referenceAnswer: '<strong>【第1问】</strong>① 矛盾的[[普遍性]]即[[共性]]（无条件、绝对），[[特殊性]]即[[个性]]（有条件、相对）。任何现实事物都是共性与个性的有机统一，[[共性寓于个性之中]]，没有离开个性的共性，也没有离开共性的个性；这是[[关于事物矛盾问题的精髓]]，也是马克思主义[[“两个结合”]]的哲学基础。② 各国现代化[[共同特征]]体现普遍规律（共性），基于我国国情的[[中国特色]]体现矛盾特殊性（个性），打破了“现代化=西方化”的教条迷思。<br><strong>【第2问】</strong>① 遵循由[[个别到一般，再由一般到个别]]的科学认识与工作秩序（先试点提炼规律，后推广指导实践）。② 坚持[[具体问题具体分析]]、分类施策，反对形而上学“一刀切”。',
          scoringTip: '教材第一章课后思考题原题！必写“共性寓于个性之中”“关于事物矛盾问题的精髓”“具体问题具体分析”三大金句！'
        },
        {
          id: 'mx-ana-3',
          tag: '五、材料分析题（一二章联考·矛盾+认识论）',
          points: 34,
          question: '【材料】面对外部“卡脖子”技术封锁，我国科研团队把外部封锁压力转化为自主研发动力，集中优势资源攻克高端芯片与工业软件等关键核心技术；历经上万次极限工况测试与失败复盘，不断修正理论参数并投入产线应用，同时严守科技伦理确保成果造福人民。<br><strong>（1）</strong>运用唯物辩证法的矛盾分析方法，说明科研团队是如何实现“化危为机”、突破技术封锁的？（17分）<br><strong>（2）</strong>结合第二章实践与认识规律及真理与价值辩证关系，分析万次测试突破与科技造福人民的哲学依据。（17分）',
          referenceAnswer: '<strong>【第1问】</strong>① 矛盾[[同一性]]与[[斗争性]]相互联结，矛盾双方在一定条件下[[相互转化]]，要求[[在斗争性中把握同一性]]，发扬斗争精神创造条件变封锁“危”为自主创新“机”。② [[主要矛盾]]居支配地位、起决定作用，要求坚持[[“两点论”和“重点论”的统一]]，集中力量攻克“卡脖子”关键核心技术[[“牛鼻子”]]。<br><strong>【第2问】</strong>① 实践决定认识：实践是认识的[[来源]]、[[动力]]、[[目的]]和[[检验认识真理性的唯一标准]]；认识经历感性到理性、理性回到实践（[[第二次飞跃]]更重要）的循环往复过程。② 任何成功实践都是[[真理尺度]]（合规律性，为前提）和[[价值尺度]]（合目的性，维护[[最广大人民]]根本利益）[[具体的、历史的统一]]。',
          scoringTip: '一二章跨章王炸！第1问答“同一斗争转化 + 主要矛盾两点重点论”，第2问答“实践四决定/两次飞跃 + 真理尺度与价值尺度统一”！'
        },
        {
          id: 'mx-ana-4',
          tag: '五、材料分析题（一三章联考·矛盾+唯物史观）',
          points: 34,
          question: '【材料】发展新质生产力不能搞单一模式、一哄而上，而要根据各地资源禀赋和产业基础分类推进；同时必须进一步全面深化改革，打通束缚新质生产力发展的经济体制与法律法规堵点，全过程坚持问计于民，让发展成果更多更公平惠及全体人民。<br><strong>（1）</strong>结合矛盾特殊性原理与社会基本矛盾运动规律，说明发展新质生产力为何既要“因地制宜”又要“深化改革”？（18分）<br><strong>（2）</strong>运用唯物史观人民群众创造历史的原理，阐明改革发展为什么要坚持“以人民为中心”？（16分）',
          referenceAnswer: '<strong>【第1问】</strong>① 矛盾具有[[特殊性]]，要求坚持[[具体问题具体分析]]，根据各地禀赋因地制宜、分类推进。② [[生产力]]决定[[生产关系]]、生产关系反作用于生产力（生产关系一定要适合生产力状况规律）；[[经济基础]]决定[[上层建筑]]、上层建筑反作用于经济基础（上层建筑一定要适合经济基础状况规律），发展新质生产力必然要求同步深化体制机制与法治改革。<br><strong>【第2问】</strong>① [[人民群众]]是历史创造者：是[[社会物质财富的创造者]]、[[社会精神财富的创造者]]、[[社会变革的决定力量]]。② 必须坚持以人民为中心，贯彻党的[[群众路线]]（[[一切为了群众]]，[[一切依靠群众]]，[[从群众中来，到群众中去]]）。',
          scoringTip: '老师提示可能联动第三章！第1问“矛盾特殊性 + 两大社会基本矛盾规律”，第2问“人民群众三大决定作用 + 群众路线”直接拿满！'
        }
      ]
    },

    uiLabels: {
      labTab: '实训',
      quizSub: '📝 单选精练 (68题)',
      essaySub: '🗣️ 23大必背清单',
      essayTitle: '🗣️ 马原 23 大高频简答 & 34 分矛盾分析母题（100%对齐官方考纲）',
      lessonsIntro: '紧扣老师划重点（一二章占 40 分 + 材料分析主考矛盾/一二三章）与官方考纲 38 项核心知识点提炼。每讲支持直跳「背题舱」单题默写！',
      nextToLabsBtn: '去练多选判断与 34 分矛盾分析工坊 →'
    },

    scoreBreakdown: [
      { title: '🎯 一、二章核心区（老师点名）', score: '占 40 分+', badgeClass: 'badge-ok', desc: '唯物论 + 辩证法(矛盾) + 认识论真理价值！单选/多选/判断/简答最大票仓，先去「背题」拿下！', tab: 'recite' },
      { title: '🔥 五、材料分析题（1题定乾坤）', score: '34 分', badgeClass: 'badge-ok', desc: '老师划重点：一二章（或联考第三章），重点是「矛盾」！去「实训·34分分析工坊」练透 8 大押题', tab: 'labs', target: 'case_analysis' },
      { title: '⚖️ 二、多选(10分) + 三、判断(20分)', score: '30 分', badgeClass: 'badge-warn', desc: '每题 2 分高性价比！支持「只刷一二三章重点」，专破绝对/相对、唯一特性/根本属性偷换', tab: 'labs', target: 'multi_tf' },
      { title: '✍️ 一、单选(20分) + 四、简答(16分)', score: '36 分', badgeClass: '', desc: '单选 20 题抓定位词连刷；简答 2 题共 16 分用「背题舱」挖空+白纸全默写直接锁分！', tab: 'practice' }
    ],

    tips: [
      {
        style: 'exam',
        title: '🚨 考前 36 小时紧急夺分策略：死磕「矛盾 + 一二章 + 第三章」= 保底 80 分！',
        text: '时间紧迫千万别平均用力！老师已明牌：<strong>一二章占 40 分，34 分材料分析重点在一二章（可能含第三章）且核心是{{对立统一规律|矛盾}}</strong>！第一步先去底部<strong>「背题」</strong>把标有 <strong>🔥 矛盾核心 / 一二章重点</strong> 的 16 道母题用「交互挖空 → 骨架唤醒 → 白纸全默写」过一遍，再去<strong>「实训 · 34分分析工坊」</strong>套熟矛盾四步答题模板！'
      },
      {
        style: 'analogy',
        title: '🧭 34 分「矛盾」大题防漏秘籍：考场拿到材料先对号入座这 3 把钥匙',
        text: '凡考矛盾，逃不出这三剑客：① 讲转化/相辅相成/化危为机/和谐 → 答<strong>{{矛盾的同一性和斗争性}}</strong>；② 讲因地制宜/试点推广/中国特色与共同特征 → 答<strong>{{矛盾的普遍性和特殊性}}</strong>（精髓+具体问题具体分析）；③ 讲抓关键牛鼻子/统筹兼顾/看主流大势 → 答<strong>主次矛盾与矛盾主次方面（{{两点论和重点论}}统一）</strong>。若材料带“实践调研/科技创新”就叠加第二章{{实践}}与{{真理与价值}}；带“改革/民生”就叠加第三章{{社会基本矛盾}}与{{人民群众}}！'
      }
    ],

    sprintPlan: [
      { day: '今晚突击', tag: '一章+矛盾核', title: '死磕第一章唯物论与「对立统一规律」全套（第 2–3 讲）', desc: '先啃下 34 分大题头号靶心「矛盾三大原理+新事物+扬弃」及物质意识 AI 边界，顺手背完本讲核心简答！', tab: 'lessons', target: 'x3', lessons: ['x2', 'x3'] },
      { day: '明日白天', tag: '二章+三章', title: '拿下第二章认识论（凑满一二章40分）与第三章唯物史观（第 4–5 讲）', desc: '吃透实践四决定、两次飞跃、真理绝对/相对性、真理与价值尺度，外加社会基本矛盾与人民群众联考防线', tab: 'lessons', target: 'x4', lessons: ['x4', 'x5'] },
      { day: '明日晚间', tag: '客观题排雷', title: '速扫导论与政经科社高频词（第 1、6–8 讲）+ 30 分多选判断排雷', desc: '客观题抓定位词（c/v/m\'、法人资本、国际金融垄断、按需分配），刷穿多选判断排雷营不丢冤枉分', tab: 'labs', target: 'multi_tf', lessons: ['x1', 'x6', 'x7', 'x8'] },
      { day: '考前上午', tag: '全默写押题', title: '背题舱「白纸全默写」抽检重点母题 + 34 分矛盾押题工坊定型', desc: '只看题干全默写检验采分词命中率，把矛盾四步万能套话刻进肌肉记忆，自信上考场！', tab: 'recite', target: 'dictate', checkType: 'mastery' }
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
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（1.5天零基础版：客观题为主，只背第 3 节）', text: '<strong>🔥 死背拿大题分</strong>：<strong>第 3 节 基本特征</strong>（科·人·实·发 4 特征 + 一句话「科学性与革命性的统一」，8分简答高频）。<br><strong>👀 看眼熟拿选择题分</strong>：第 1–2 节只需记住定位词——三大组成、三大直接来源、三大科学发现、两大伟大发现（唯物史观+剩余价值）、1848《共产党宣言》、列宁一国胜利、「两个结合」与「六个必须坚持」，<strong>不用死背整段</strong>。<br><strong>⏭️ 了解即可</strong>：创立的社会根源与三次工人运动细节，扫一眼防多选即可。' },
          { type: 'svg', title: '导论全景图：三大来源 · 三大组成 · 四大特征 · 发展脉络', svg: SVG.introMap, caption: '导论重点记准「三个组成、三大来源、三大科学发现、两个伟大发现、四个特征、一句话概括」！' },
          { type: 'heading', text: '1. 什么是马克思主义（科学内涵 + 基本原理）｜👀 混眼熟·单选/多选' },
          {
            type: 'list',
            items: [
              '<strong>科学内涵</strong>：{{马克思主义}}是由马克思、恩格斯创立并为后继者不断发展的科学理论体系，是关于<strong>自然、社会和人类思维发展一般规律</strong>的学说，是关于社会主义必然代替资本主义、最终实现共产主义的学说，是关于无产阶级解放、全人类解放和每个人自由而全面发展的学说。',
              '<strong>三个基本组成部分</strong>：<strong>马克思主义哲学</strong>、<strong>马克思主义政治经济学</strong>、<strong>科学社会主义</strong>（有机统一，构成理论体系主体）。',
              '<strong>{{马克思主义基本原理}}</strong>：是对马克思主义<strong>立场、观点、方法</strong>的集中概括，体现科学性和革命性的统一：<ul><li><strong>基本立场</strong>：以无产阶级解放和全人类解放为己任，以人的自由而全面发展为目标，<strong>以人民为中心</strong>。</li><li><strong>基本观点</strong>：关于世界物质统一性、矛盾规律、实践与认识、社会存在与社会意识、人民群众创造历史、劳动价值论与剩余价值论等科学认识。</li><li><strong>基本方法</strong>：实事求是、辩证分析、社会基本矛盾和主要矛盾分析、历史分析、阶级分析、群众路线等方法。</li></ul>'
            ]
          },
          { type: 'heading', text: '2. 马克思主义的创立与发展｜👀 混眼熟·单选/判断' },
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
          { type: 'heading', text: '3. 马克思主义的基本特征｜🔥 必背·8分简答高频' },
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
        summary: '【一二章 40 分核心】哲学基本问题两方面、列宁物质定义与意识能动作用、主观能动性与客观规律性、AI 四大边界（教材课后思考题原题）、运动静止与时空观。',
        scoreHint: '🔥 第一章上 · 老师划重点(40分区)',
        blocks: [
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（一二章 40 分区：第 2 节必背，第 1/3 节抓客观题陷阱）', text: '<strong>🔥 死背拿大题分</strong>：<strong>第 2 节 物质与意识辩证关系</strong>（意识能动 4 表现 + 尊重客观规律与发挥主观能动性 3 条件）+ <strong>AI 为何不能取代人类意识（4 条）</strong>，简答和分析题高频！<br><strong>👀 看眼熟拿选择题分</strong>：第 1 节<strong>哲学基本问题两方面</strong>（第一性分唯物唯心、同一性分可知不可知）与第 3 节<strong>运动与静止/时空</strong>（运动是根本属性/绝对，客观实在性是唯一特性，时间一维/空间三维）——单选和 2 分判断题超爱偷换概念，看熟加粗词稳拿分！' },
          { type: 'svg', title: '唯物论核心架构：基本问题 · 物质意识 · 运动静止 · 规律与能动性', svg: SVG.materialismMap, caption: '必分清：物质的「唯一特性」是客观实在性，物质的「根本属性」是运动！' },
          { type: 'heading', text: '1. 哲学的基本问题｜👀 混眼熟·单选/判断' },
          {
            type: 'list',
            items: [
              '<strong>表述</strong>：恩格斯首次明确指出，全部哲学特别是近代哲学的重大基本问题是<strong>{{哲学基本问题|思维和存在的关系问题}}</strong>（又称物质和意识的关系问题）。',
              '<strong>第一方面（本原问题）</strong>：存在和思维、物质和意识<strong>何者为第一性</strong> → 划分<strong>唯物主义</strong>与<strong>唯心主义</strong>两大根本对立的哲学派别。',
              '<strong>第二方面（同一性问题）</strong>：思维能否正确反映存在、人能否认识或彻底认识世界 → 划分<strong>可知论</strong>与<strong>不可知论</strong>。'
            ]
          },
          { type: 'heading', text: '2. 物质与意识的概念及其辩证关系（含 AI 边界）｜🔥 必背·一二章核心大题' },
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
          { type: 'heading', text: '3. 运动与静止的概念及其辩证关系｜👀 混眼熟·判断易错陷阱' },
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
        title: '第 3 讲（第一章下 · 唯物辩证法）：联系发展、矛盾分析法与三大规律',
        summary: '【老师钦点 34 分分析题靶心 + 一二章 40 分核心】普遍联系与新事物不可战胜、对立统一规律（矛盾三大原理深度拆解 + 材料暗号雷达）、量变质变、辩证否定与六大思维能力。',
        scoreHint: '🔥 第一章下 · 34分矛盾大题头号重点',
        blocks: [
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（全书含金量最高！34 分材料分析头号靶心）', text: '<strong>🔥 死背拿 34 分大题</strong>：<strong>第 3 节 对立统一规律（矛盾分析法全家桶）</strong>——实质和核心 3 点 + 同一性与斗争性 + 普遍性与特殊性（精髓）+ 主次矛盾与主次方面（两点论和重点论统一），<strong>背透直接稳锁大题</strong>；其次背<strong>第 4 节 量变质变（度/适度原则）与辩证否定（扬弃）/否定之否定</strong>。<br><strong>👀 看眼熟兼防简答</strong>：第 1–2 节 联系 4 特点、发展实质与新事物不可战胜 3 原因（记关键词，出选择秒杀，出简答能扩写）。<br><strong>⏭️ 了解即可</strong>：第 5 节 五对范畴 & 六大科学思维能力，看一眼混眼熟，写 34 分大题结尾随手带一句当加分句。' },
          { type: 'svg', title: '唯物辩证法总图：两大总特征 + 三大基本规律与方法论', svg: SVG.dialecticsMap, caption: '记住分工：对立统一揭示「动力」、量变质变揭示「状态/形式」、否定之否定揭示「方向/趋势」！' },
          { type: 'heading', text: '1. 联系的概念、特点及方法论（总特征①）｜👀 混眼熟·简答备选' },
          {
            type: 'list',
            items: [
              '<strong>概念</strong>：{{普遍联系|联系}}是指事物内部各要素之间和事物之间相互影响、相互制约、相互作用的关系。（联系和发展是唯物辩证法的总观点和总特征。）',
              '<strong>四大特点</strong>：① <strong>客观性</strong>（事物固有，不以人意志为转移）；② <strong>普遍性</strong>（事物内部要素相联、任何事物不能孤立存在、整个世界是统一整体）；③ <strong>多样性</strong>（直接/间接、内部/外部、本质/非本质、必然/偶然）；④ <strong>条件性</strong>（条件起支持或制约作用；条件是可以改变的；改变和创造条件必须尊重客观规律，反对无条件论和唯条件论）。',
              '<strong>方法论</strong>：用联系的、系统的观点看问题，善于充分利用有利条件、化不利条件为有利条件。'
            ]
          },
          { type: 'heading', text: '2. 发展的实质及方法论（总特征②）｜👀 混眼熟·简答备选' },
          {
            type: 'list',
            items: [
              '<strong>实质</strong>：发展是前进的、上升的运动，其实质是<strong>{{发展的实质|新事物的产生和旧事物的灭亡}}</strong>。区分新旧事物的标准不在于形式新旧或时间先后，而在于是否<strong>合乎历史前进方向、具有远大前途</strong>。',
              '<strong>新事物不可战胜的原因</strong>：① 适应已经变化了的环境和条件；② 孕育于旧事物“母体”，克服旧事物消极腐朽因素、保留合理因素并增添新内容，本质优越；③ 在社会历史领域符合人民群众根本利益，能得到人民拥护。',
              '<strong>方法论</strong>：用发展的眼光看问题，支持新事物成长，在新时代推进创新驱动发展战略和全面深化改革。'
            ]
          },
          { type: 'heading', text: '3. 对立统一规律（唯物辩证法的实质和核心）｜🔥 死背·34分大题头号靶心' },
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
          { type: 'svg', title: '考场救命图：34分材料分析「矛盾大家族」材料暗号 → 原理秒锁雷达', svg: SVG.contradictionRadarMap, caption: '老师点名材料题考矛盾！考场先圈出材料关键词，按这张图把「同一斗争 / 普遍特殊 / 主次矛盾 / 主次方面」精准对号入座，绝不跑偏！' },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 矛盾题最易丢分的 2 组概念辨析（单选/判断/分析题必防！）',
            text: '① <strong>「办事情」vs「看问题」</strong>：材料讲<strong>解决问题、抓中心工作、攻克关键核心技术、牵牛鼻子</strong> → 用<strong>主要矛盾与次要矛盾</strong>；材料讲<strong>定性质、辨形势、看主流与支流、评估双刃剑利弊</strong> → 用<strong>矛盾的主要方面与次要方面</strong>（二者统称坚持两点论和重点论统一）！<br>② <strong>内因与外因 / 对抗与非对抗</strong>：事物发展的根本原因在<strong>事物内部矛盾（内因是根据，外因是条件，外因通过内因而起作用）</strong>——如“科技自立自强”强调把发展基点放在自己力量上；矛盾斗争形式分为<strong>对抗性矛盾</strong>和<strong>非对抗性矛盾</strong>，必须针对不同性质矛盾采取不同解决方法。'
          },
          { type: 'heading', text: '4. 量变质变规律 & 否定之否定规律｜🔥 必背·简答/分析高频' },
          {
            type: 'list',
            items: [
              '<strong>{{量变质变规律}}</strong>：事物有质、量、<strong>度</strong>（保持质稳定性的数量界限，两端叫<strong>关节点/临界点</strong>）三规定性 → <strong>方法论：掌握适度原则</strong>。量变（数量增减、排列次序变动，连续性）与质变（性质根本变化，连续性中断）辩证关系：① <strong>量变是质变的必要准备</strong>；② <strong>质变是量变的必然结果，并为新的量变开辟道路</strong>；③ <strong>量变和质变相互渗透</strong>（总过程中有部分质变，质变中有量的收缩与扩张）。体现<strong>渐进性和飞跃性的统一</strong>。<strong>方法论</strong>：量变阶段踏实做好日常积累，质变来临果断抓住机遇促成质变。',
              '<strong>{{辩证否定观}}</strong>：① 否定是事物的<strong>自我否定、自我发展</strong>；② 是事物<strong>发展的环节</strong>；③ 是新旧事物<strong>联系的环节</strong>；④ 实质是<strong>“扬弃”</strong>（既批判又继承，克服消极、保留积极）。<strong>方法论</strong>：采取科学分析态度，反对肯定一切或否定一切（如对传统文化坚持创造性转化、创新性发展）。',
              '<strong>{{否定之否定规律}}</strong>：经历<strong>两次否定、三个阶段</strong>（肯定—否定—否定之否定），在更高阶段向出发点“回复”，呈现<strong>波浪式前进或螺旋式上升</strong>总趋势，揭示<strong>前进性与曲折性的统一</strong>。<strong>方法论</strong>：坚信前进总趋势不失信心勇气，同时认真对待前进中的曲折，在应对挑战中推动发展。'
            ]
          },
          { type: 'heading', text: '5. 五对基本范畴 & 六大科学思维能力｜⏭️ 了解即可·分析题加分句' },
          {
            type: 'list',
            items: [
              '<strong>唯物辩证法五对基本范畴</strong>：① <strong>内容与形式</strong>（内容决定形式，形式反作用于内容，反对形式主义）；② <strong>本质与现象</strong>（本质决定现象，现象表现本质，真象正面表现、<strong>假象也是客观的</strong>从反面歪曲表现本质 → 透过现象看本质）；③ <strong>原因与结果</strong>（前后相继、彼此制约，辩证互转 → 凡事预则立）；④ <strong>必然与偶然</strong>（必然寓于偶然之中并通过大量偶然表现出来 → 立足必然，抓住机遇）；⑤ <strong>现实与可能</strong>（区分可能与不可能、现实可能与抽象可能 → 立足现实，创造条件把美好可能变为现实）。',
              '<strong>增强六大科学思维能力（分析题收尾升华神句！）</strong>：<strong>辩证思维能力</strong>、<strong>历史思维能力</strong>、<strong>系统思维能力</strong>（坚持系统观念：全局性、整体性、协同性）、<strong>战略思维能力</strong>、<strong>底线思维能力</strong>（居安思危、防范化解重大风险，把握质变关节点）、<strong>创新思维能力</strong>（破除迷信超越陈规，解决深层次矛盾和问题根本在于创新）。'
            ]
          }
        ]
      },

      {
        id: 'x4',
        title: '第 4 讲（第二章 · 认识论）：实践、感性与理性认识、真理与价值',
        summary: '【一二章 40 分核心 + 材料分析高频联考】实践本质/结构/虚拟实践、实践四决定、感性理性与两次飞跃、真理特性与实践标准、价值四特性及真理价值尺度统一。',
        scoreHint: '🔥 第二章 · 老师划重点(40分区)',
        blocks: [
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（一二章 40 分核心 + 34 分大题跨章热门，第 2–5 节重点背）', text: '<strong>🔥 死背拿大题分</strong>：<strong>第 2–3 节</strong> 实践对认识 4 决定 + 感性/理性辩证关系与两次飞跃；<strong>第 4 节</strong> 真理客观性/绝对性与相对性 + 实践是检验真理唯一标准（真理本性+直接现实性）；<strong>第 5 节</strong> 价值 4 特性 + <strong>真理尺度与价值尺度辩证统一</strong>（常和第一章矛盾联考 34 分大题！）。<br><strong>👀 看眼熟拿选择题分</strong>：<strong>第 1 节</strong> 实践 3 特征、3 结构（主体/客体/中介）、3 基本类型（物质生产最基本）+ 虚拟实践，抓加粗定位词做单选/多选即可。' },
          { type: 'svg', title: '第二章认识论与真理价值论全景图', svg: SVG.epistemologyMap, caption: '牢记两条主线：① 实践→感性→理性→实践（循环往复）；② 真理尺度(合规律) + 价值尺度(合目的)统一于实践！' },
          { type: 'heading', text: '1. 实践的本质、基本结构、基本类型｜👀 混眼熟·单选/多选' },
          {
            type: 'list',
            items: [
              '<strong>{{实践}}的本质与三大特征</strong>：人类能动地改造世界的社会性的物质活动。特征：① <strong>客观实在性</strong>（要素客观、受规律制约、改变客观世界）；② <strong>自觉能动性</strong>（有目的、有意识，区别于动物本能）；③ <strong>社会历史性</strong>（处于社会关系中，受社会历史条件制约并发展）。',
              '<strong>实践的基本结构（三要素）</strong>：<strong>实践主体</strong>（从事实践的人，自然能力+精神能力[知识性因素首要]；个体/群体/人类主体）、<strong>实践客体</strong>（实践指向的对象，纳入实践范围才成为客体）、<strong>实践中介</strong>（物质性工具系统 + 语言符号工具系统）。主客体关系含实践关系（<strong>最根本</strong>）、认识关系、价值关系；结构演变表现为<strong>主体客体化与客体主体化的双向运动</strong>。',
              '<strong>实践的三种基本类型 + 派生新形式</strong>：① <strong>物质生产实践</strong>（人类<strong>最基本</strong>的实践活动，决定社会基本性质和面貌）；② <strong>社会政治实践</strong>（处理政治关系，阶级社会具阶级性）；③ <strong>科学文化实践</strong>（科学、艺术、教育等创造精神文化产品的活动）；④ 当代派生新形式——<strong>虚拟实践</strong>（数字化中介在虚拟空间双向对象化，具交互性、开放性、间接性）。'
            ]
          },
          { type: 'heading', text: '2. 实践对认识的决定作用（4 条）｜🔥 必背·简答/分析核心' },
          {
            type: 'list',
            items: [
              '<strong>① 实践是认识的来源</strong>（一切真知发源于直接经验；间接经验在他人仍为直接经验）。',
              '<strong>② 实践是认识发展的动力</strong>（实践需要推动认识发展；提供实验仪器资料等手段条件；锻炼提高人的认识能力）。',
              '<strong>③ 实践是认识的目的</strong>（认识世界归根到底是为了改造世界、指导实践）。',
              '<strong>④ 实践是检验认识真理性的唯一标准</strong>（认识真理性只能由客观社会实践的结果判定）。'
            ]
          },
          { type: 'heading', text: '3. 感性认识与理性认识的含义、形式与辩证关系｜🔥 必背·简答/分析核心' },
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
          { type: 'heading', text: '4. 真理相关（客观/绝对相对/实践唯一标准）｜🔥 必背·简答/判断高频' },
          {
            type: 'list',
            items: [
              '<strong>{{真理的客观性}}与一元性</strong>：真理是标志主观与客观相符合的哲学范畴。<strong>客观性是真理的本质属性</strong>（内容客观，形式主观；反对实用主义“有用即真理”）。客观性决定<strong>真理的一元性</strong>（同一条件下对特定客体的真理性认识只有一个；内容一元、形式多样）。',
              '<strong>{{真理的绝对性和相对性}}</strong>：同一客观真理的两种属性。<strong>绝对性</strong>指主客观统一的确定性（有客观内容、同谬误有原则界限）和人类认识发展的无限性；<strong>相对性</strong>指一定条件下认识广度和深度的有限性、近似性。二者相互依存、相互包含（绝对性通过相对性表现，相对性中包含绝对性颗粒），永远由相对走向绝对。反对<strong>绝对主义/教条主义</strong>和<strong>相对主义/诡辩论（如马克思主义“过时论”）</strong>。',
              '<strong>真理与谬误</strong>：在确定对象和范围内对立是<strong>绝对的</strong>；超出范围对立是<strong>相对的</strong>，在一定条件下可以<strong>相互转化</strong>（真理超出适用范围或孤立抽取→谬误；总结失败教训、批判谬误→真理）。真理在同谬误相比较、相斗争中发展。',
              '<strong>{{实践是检验真理的唯一标准}}</strong>：由<strong>真理的本性</strong>（主观与客观相符合，需主客观桥梁）和<strong>实践的特点</strong>（<strong>直接现实性</strong>，是主要根据）决定。<strong>逻辑证明</strong>起重要补充作用，但不能取代实践。实践标准是<strong>确定性（绝对性：唯一、最终）与不确定性（相对性：受历史条件制约，不能一次性完结）的统一</strong>。'
            ]
          },
          { type: 'heading', text: '5. 价值的含义、基本特性及真理与价值的辩证统一｜🔥 必背·34分跨章热门' },
          {
            type: 'list',
            items: [
              '<strong>{{价值}}含义</strong>：反映主体和客体之间<strong>意义关系</strong>的哲学范畴（客体对主体的意义；反对片面的客观主义和主观主义价值论）。',
              '<strong>价值 4 大基本特性</strong>：① <strong>主体性</strong>（以主体为中心，依赖主体存在与创造，决定价值相对性）；② <strong>客观性</strong>（不依赖主观意识，主体需要和客体属性皆客观，是主体性的前提）；③ <strong>多维性</strong>（同一客体满足主体多方面多层次需要）；④ <strong>社会历史性</strong>（随实践和历史变化）。',
              '<strong>价值评价最高标准</strong>：是否推动社会历史进步、是否维护和满足<strong>最广大人民的需要和根本利益</strong>。',
              '<strong>{{真理与价值的辩证统一}}</strong>：任何成功实践都是<strong>真理尺度（合规律性）</strong>和<strong>价值尺度（合目的性）</strong>的统一：① <strong>价值尺度必须以真理为前提</strong>；② <strong>人类自身需要的内在尺度推动人们不断发现新真理</strong>；③ 二者在实践中达到<strong>具体的、历史的统一</strong>，并由实践验证。'
            ]
          },
          {
            type: 'callout',
            style: 'exam',
            title: '🔗 一、二章跨章联考预警（34 分材料分析极爱这么出！）',
            text: '当材料同时出现<strong>“直面风险挑战/抓关键突破/因地制宜”</strong>与<strong>“深入实践试验/理论创新/造福人民”</strong>时：<br>• <strong>第 (1) 问（第一章辩证法）</strong>：答<strong>矛盾同一性与斗争性转化 / 普遍性与特殊性 / 两点论与重点论统一</strong>；<br>• <strong>第 (2) 问（第二章认识论）</strong>：答<strong>实践决定认识 + 认识两次飞跃与循环往复总规律</strong>，或<strong>真理尺度与价值尺度的具体的历史的统一</strong>！'
          }
        ]
      },

      {
        id: 'x5',
        title: '第 5 讲（第三章 · 唯物史观）：社会存在与意识、基本矛盾与人民群众',
        summary: '【34 分分析题跨章备选】社会存在与社会意识相对独立性（精神反作用）、生产力与生产关系、经济基础与上层建筑规律、科技作用、人民群众创造历史与个人作用。',
        scoreHint: '⭐ 第三章 · 材料分析联考重点',
        blocks: [
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（34 分分析题跨章第二梯队：背熟 4 条主干规律即可）', text: '<strong>🔥 必背防跨章大题</strong>：只需背清 4 句核心骨架——① 社会存在决定社会意识 + 社会意识相对独立性（尤其<strong>先进社会意识的能动反作用</strong>）；② <strong>生产力决定生产关系</strong>规律；③ <strong>经济基础决定上层建筑</strong>规律；④ <strong>人民群众创造历史 3 决定作用</strong>（物质/精神财富/社会变革）+ 群众路线。<br><strong>👀 看眼熟拿选择题分</strong>：生产工具（区分时代依据）、劳动者（最活跃）、所有制（最基本）、国家政权（政治上层建筑核心）、评价历史人物 2 方法（历史分析+阶级分析），看眼熟即可秒选。' },
          { type: 'svg', title: '唯物史观大厦图：社会基本矛盾运动规律 + 人民群众主体地位', svg: SVG.historyMap, caption: '记住社会大厦三层结构：生产力 → 生产关系（经济基础） → 上层建筑，以及人民群众的三大决定作用！' },
          { type: 'heading', text: '1. 社会存在与社会意识的含义及辩证关系｜🔥 必背·分析题联考' },
          {
            type: 'list',
            items: [
              '<strong>社会历史观的基本问题</strong>：{{社会存在与社会意识}}的关系问题（划分唯物史观与唯心史观的根本分野）。',
              '<strong>社会存在（社会物质生活条件）</strong>：包括自然地理环境（永恒必要条件）、人口因素（加速或延缓作用）、<strong>物质生产方式</strong>（生产力和生产关系的统一体，是社会存在和发展的<strong>基础及决定力量</strong>）。',
              '<strong>社会意识（社会精神生活方面）</strong>：按层次分<strong>社会心理</strong>（自发感性）和<strong>社会意识形式</strong>（系统理性）；社会意识形式分为<strong>意识形态</strong>（构成观念上层建筑：政治法律思想[核心主导]、道德、艺术、宗教、哲学）和<strong>非意识形态</strong>（自然科学、语言学、形式逻辑等）。',
              '<strong>辩证关系</strong>：① <strong>社会存在决定社会意识</strong>（客观来源、随其变化）；② <strong>社会意识具有相对独立性</strong>（3 点表现）：<strong>不完全同步性和不平衡性</strong>；内部各种形式<strong>相互影响与历史继承性</strong>；对社会存在具有<strong>能动的反作用</strong>（<strong>突出表现</strong>：先进促进、落后阻碍，通过指导人民群众实践实现）。'
            ]
          },
          { type: 'heading', text: '2. 生产力与生产关系的矛盾运动及其规律｜🔥 必背·分析题联考' },
          {
            type: 'list',
            items: [
              '<strong>{{生产力}}</strong>：人类在生产实践中形成的改造和影响自然的物质力量。三基本要素：<strong>劳动资料</strong>（其中<strong>生产工具是区分社会经济时代的客观依据</strong>）、<strong>劳动对象</strong>、<strong>劳动者</strong>（<strong>最活跃的因素</strong>）。<strong>科学技术</strong>是先进生产力的集中体现和主要标志，是<strong>第一生产力</strong>。',
              '<strong>{{生产关系}}</strong>：物质生产中形成的不以人意志为转移的经济关系（最基本的社会关系）。包括：<strong>生产资料所有制关系</strong>（<strong>最基本、决定意义</strong>，区分生产方式和经济结构性质的客观依据）、生产中人与人的关系、产品分配关系。',
              '<strong>矛盾运动规律（生产关系一定要适合生产力状况的规律）</strong>：① <strong>生产力决定生产关系</strong>（决定其性质和变化）；② <strong>生产关系反作用于生产力</strong>（适合时推动，落后或人为“拔高”超越都会阻碍）；③ 过程：基本适合 → 基本不适合 → 新的基础上的基本适合。理论意义：确立<strong>生产力发展是“社会进步的最高标准”</strong>；现实意义：社会主义根本任务是解放和发展生产力。'
            ]
          },
          { type: 'heading', text: '3. 经济基础与上层建筑的矛盾运动及其规律｜🔥 必背·分析题联考' },
          {
            type: 'list',
            items: [
              '<strong>{{经济基础}}</strong>：由社会一定发展阶段生产力决定的<strong>生产关系的总和</strong>（决定社会性质的是占支配地位的生产关系；经济体制是生产关系具体实现形式）。',
              '<strong>{{上层建筑}}</strong>：建立在一定经济基础之上的意识形态（<strong>观念上层建筑</strong>）及政治法律制度、组织和设施（<strong>政治上层建筑</strong>，居<strong>主导地位</strong>，<strong>国家政权是核心</strong>）。国家实质是阶级矛盾不可调和的产物、阶级统治暴力工具；<strong>国体决定政体</strong>，政体服务于国体。',
              '<strong>矛盾运动规律（上层建筑一定要适合经济基础状况的规律）</strong>：① <strong>经济基础决定上层建筑</strong>（产生、性质、变更及方向）；② <strong>上层建筑反作用于经济基础</strong>（为自己经济基础服务；当其为适合生产力发展要求的经济基础服务时起推动作用，否则起阻碍作用）。'
            ]
          },
          { type: 'heading', text: '4. 人民群众与个人在社会历史中的作用｜🔥 必背·简答/分析高频' },
          {
            type: 'list',
            items: [
              '<strong>唯物史观立足点</strong>：立足于<strong>现实的人</strong>（马克思名言：<strong>人的本质在其现实性上是一切社会关系的总和</strong>），坚决反对夸大少数英雄作用的英雄史观。',
              '<strong>{{人民群众}}的含义</strong>：历史范畴。从<strong>质</strong>上看，是一切对社会历史发展起推动作用的人；从<strong>量</strong>上看，是社会人口中的绝大多数；<strong>最稳定的主体部分始终是从事物质资料生产的劳动群众</strong>。',
              '<strong>人民群众创造历史的决定作用（必背 3 条）</strong>：① <strong>社会物质财富的创造者</strong>；② <strong>社会精神财富的创造者</strong>；③ <strong>社会变革的决定力量</strong>。（活动受经济[首要决定性]、政治、精神文化条件制约。）',
              '<strong>群众路线</strong>（党的生命线和根本工作路线）：<strong>一切为了群众，一切依靠群众，从群众中来，到群众中去</strong>；坚持以人民为中心的发展思想。',
              '<strong>{{个人在历史中的作用}}</strong>：历史人物（含推动进步的杰出人物）影响深刻甚至决定个别事件结局，但受客观规律制约，<strong>不能决定和改变历史发展的总进程和总方向</strong>；其出现是<strong>必然性与偶然性的统一</strong>（时势造英雄）。评价历史人物必须坚持两大科学方法：<strong>历史分析方法</strong>（置于当时历史条件具体全面考察，不苛求前人）与<strong>阶级分析方法</strong>（置于一定阶级关系中分析阶级局限性）。'
            ]
          },
          {
            type: 'callout',
            style: 'exam',
            title: '📌 教材第三章课后思考题 3 大热门分析角度（防突袭必看！）',
            text: '① <strong>精神力量反作用</strong>（如脱贫攻坚精神/航天精神）：社会存在决定社会意识，<strong>先进的社会意识对社会存在具有巨大促进作用</strong>（凝聚人心、指引实践）；<br>② <strong>科学技术在社会发展中的作用</strong>：科技是<strong>第一生产力</strong>，推动生产方式、生活方式、思维方式深刻变革，但科技应用是一把“双刃剑”，需合理制度与价值引导；<br>③ <strong>“江山就是人民，人民就是江山”</strong>：直击<strong>人民群众是历史创造者（物质财富+精神财富+社会变革决定力量）</strong>与<strong>党的群众路线</strong>！'
          }
        ]
      },

      {
        id: 'x6',
        title: '第 6 讲（第四章 · 政治经济学）：商品、货币、剩余价值与垄断',
        summary: '对应考纲第四章 1–8：商品经济条件、商品二因素与劳动二重性、货币与价值规律、资本与剩余价值率、两种生产方式、资本积累与有机构成、垄断核心内容。',
        scoreHint: '第四章 · 单选/判断/计算高频难点',
        blocks: [
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（单选/判断/速算为主，不用死背长段，抓对应关系与公式！）', text: '<strong>👀 重点看眼熟（客观题拿分核心）</strong>：商品二因素⇐劳动二重性（使用价值⇐具体劳动，价值⇐抽象劳动）；货币 2 基本职能（价值尺度+流通手段）；<strong>c/v 划分与剩余价值率 m\'=m/v</strong>；机器人不创造剩余价值；<strong>垄断不消除竞争、垄断价格未否定价值规律</strong>、金融寡头「参与制+个人联合」。<br><strong>🔥 简答只背 2 组骨架</strong>：第 3 节「不变/可变资本划分意义」与「绝对 vs 相对剩余价值区别」（去实训·政经速算练 3 分钟就会）。<br><strong>⏭️ 了解即可</strong>：价值形式 4 阶段、国家垄断 5 形式、帝国主义 5 特征细节。' },
          { type: 'svg', title: '政治经济学核心链条：商品 → 货币 → 剩余价值 → 资本积累与垄断', svg: SVG.polEconMap, caption: '政经最爱考对应关系与公式：商品二因素⇐劳动二重性；m\'=m/v；资本有机构成 c:v；垄断不消除竞争也不否定价值规律！' },
          { type: 'heading', text: '1. 商品经济条件、商品二因素与劳动二重性｜👀 混眼熟·单选/简答备选' },
          {
            type: 'list',
            items: [
              '<strong>商品经济产生的 2 个历史条件</strong>：① 存在<strong>社会分工</strong>；② <strong>生产资料和劳动产品属于不同的所有者</strong>。',
              '<strong>{{商品的二因素}}</strong>：<strong>使用价值</strong>（有用性，人与自然关系，<strong>自然属性</strong>，社会财富物质内容，交换价值物质承担者）和<strong>价值</strong>（凝结在商品中的无差别一般人类劳动，商品特有<strong>社会属性</strong>，交换价值的基础）。<strong>辩证关系</strong>：对立性表现为<strong>不可兼得</strong>（卖方让渡使用价值得价值，买方付价值得使用价值）；统一性表现为作为商品必同时具备，使用价值是价值的物质承担者。',
              '<strong>{{劳动的二重性}}</strong>（决定了商品二因素）：<strong>具体劳动</strong>创造使用价值（自然属性），<strong>抽象劳动</strong>形成价值（社会属性）。二者不是两次劳动，而是同一劳动过程不可分割的两个方面。',
              '<strong>价值量与基本矛盾</strong>：商品价值量由<strong>{{社会必要劳动时间}}</strong>决定，与社会必要劳动时间成<strong>正比</strong>，与<strong>劳动生产率成反比</strong>；复杂劳动等于自乘或多倍简单劳动。私有制商品经济的基本矛盾是<strong>私人劳动和社会劳动的矛盾</strong>（产生商品拜物教）。'
            ]
          },
          { type: 'heading', text: '2. 价值形式发展、货币产生与价值规律｜👀 混眼熟·单选/判断' },
          {
            type: 'list',
            items: [
              '<strong>价值形式 4 阶段</strong>：简单的或偶然的价值形式 → 总和的或扩大的价值形式 → 一般价值形式 → <strong>货币形式</strong>。',
              '<strong>{{货币}}本质与职能</strong>：固定充当<strong>一般等价物</strong>的商品，本质体现社会关系。5 大职能：<strong>价值尺度</strong>、<strong>流通手段</strong>（<strong>二者最基本</strong>）、贮藏手段、支付手段、世界货币。商品转货币被称为“商品的惊险的跳跃”。',
              '<strong>{{价值规律}}</strong>：基本内容是商品价值量由<strong>社会必要劳动时间</strong>决定，商品交换以价值量为基础实行<strong>等价交换</strong>；表现形式是<strong>商品价格围绕商品价值自发波动</strong>。<ul><li><strong>3 积极作用</strong>：自发调节生产资料和劳动力在各部门分配比例；自发刺激社会生产力发展；自发调节社会收入分配。</li><li><strong>3 消极后果</strong>：导致社会资源浪费；阻碍技术进步（严守经营秘密）；导致收入两极分化。</li></ul>'
            ]
          },
          { type: 'heading', text: '3. 资本、不变/可变资本与剩余价值生产｜🔥 必背公式+区别·高频考点' },
          {
            type: 'list',
            items: [
              '<strong>{{资本}}的本质与劳动力商品</strong>：资本是<strong>能够带来剩余价值的价值</strong>，本质不是物，而是以物为中介的<strong>生产关系</strong>。货币转化为资本的前提是<strong>劳动力成为商品</strong>（2 条件：劳动者人身自由 + 一无所有无生产资料）。劳动力商品的<strong>使用价值是价值的源泉</strong>，能创造比自身价值更大的新价值。',
              '<strong>{{不变资本与可变资本}}</strong>：<strong>不变资本（c）</strong>指购买<strong>生产资料</strong>的资本，只转移原有价值不增殖；<strong>可变资本（v）</strong>指购买<strong>劳动力</strong>的资本，再生产自身价值并创造<strong>{{剩余价值}}（m）</strong>（商品价值 <code>W = c + v + m</code>）。<strong>划分意义</strong>：揭示<strong>雇佣工人的剩余劳动是剩余价值的唯一源泉</strong>，为衡量剥削程度提供科学依据。',
              '<strong>{{剩余价值率}}（剥削程度）</strong>：<code>m\' = m / v = 剩余劳动 / 必要劳动 = 剩余劳动时间 / 必要劳动时间</code>。（对比：利润率 <code>p\' = m / (c+v)</code>，掩盖了剥削程度。）',
              '<strong>剩余价值 2 种基本生产方式</strong>：<ul><li><strong>{{绝对剩余价值}}</strong>：<strong>必要劳动时间不变</strong>，靠<strong>延长工作日长度</strong>或<strong>提高劳动强度</strong>生产。</li><li><strong>{{相对剩余价值}}</strong>：<strong>工作日长度不变</strong>，靠全社会劳动生产率提高 → 生活资料降价 → 劳动力价值降低 → <strong>缩短必要劳动时间</strong>、相对延长剩余劳动时间。</li><li><strong>与{{超额剩余价值}}的关系</strong>：单个企业提高劳动生产率使个别价值低于社会价值的差额叫超额剩余价值；单个资本家主观追求超额剩余价值，客观导致全社会普遍获得相对剩余价值。自动化/机器人仍属不变资本，不创造剩余价值。</li></ul>'
            ]
          },
          { type: 'heading', text: '4. 资本积累、资本有机构成与垄断相关内容｜👀 混眼熟·判断排雷' },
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
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（客观题抓关键词，大题只背「新变化原因+实质」）', text: '<strong>🔥 简答只背这一块</strong>：第 2 节 <strong>当代资本主义新变化的 4 原因（科技根本、工人斗争重要）+ 2 实质（制度框架内调整，未改变剥削本质和基本矛盾）</strong>。<br><strong>👀 看眼熟拿选择题分</strong>：第 1 节 经济全球化 <strong>3 表现（生产/贸易/金融）与 3 动因（科技/跨国公司/体制组织）</strong>；第 2 节 <strong>法人资本所有制</strong>居主导、21 世纪最突出特征是<strong>国际金融垄断资本主义</strong>、世界大变局 3 乱象（经济失调/政治失灵/社会融合失效）。<br><strong>⏭️ 了解即可</strong>：第 3 节 历史地位与 4 重必然性，顺眼看一遍能做选择题排除即可。' },
          { type: 'svg', title: '第五章全景：经济全球化 · 当代资本主义新变化 · 历史过渡性', svg: SVG.modernCapMap, caption: '答题黄金逻辑：承认新变化（客观事实）→ 点明 4 原因（科技根本）→ 揭露 2 实质（框架内未变质）→ 指出必然趋势！' },
          { type: 'heading', text: '1. 经济全球化的定义、表现、动因及影响｜👀 混眼熟·多选高频' },
          {
            type: 'list',
            items: [
              '<strong>定义</strong>：{{经济全球化}}是指在生产不断发展、科技加速进步、社会分工和国际分工不断深化、生产社会化和国际化不断提高的情况下，世界各国、各地区经济活动越来越超出某一国家和地区范围而相互联系、相互依存的过程。',
              '<strong>三大表现</strong>：① <strong>生产全球化</strong>（多国协作生产，地球成为大工厂）；② <strong>贸易全球化</strong>（商品和劳务全球自由流动）；③ <strong>金融全球化</strong>（金融市场开放、体系融合、国际资本瞬时流动）。',
              '<strong>三大动因</strong>：① <strong>科学技术的进步和生产力的发展</strong>（物质基础和根本推动力）；② <strong>跨国公司的发展</strong>（适宜的企业组织形式）；③ <strong>各国经济体制的变革和国际经济组织的发展</strong>（体制与组织保障，如 IMF、世界银行、WTO）。',
              '<strong>双重影响（“双刃剑”）</strong>：<ul><li><strong>积极影响（对发展中国家 4 点）</strong>：提供先进技术和管理经验；提供更多就业机会；推动国际贸易发展；促进发展中国家跨国公司发展。</li><li><strong>负面影响（3 点）</strong>：发达国家与发展中国家地位和收益不平等不平衡；加剧发展中国家资源短缺和环境污染；一定程度上增加经济风险（危机传导全球）。</li><li><strong>中国主张</strong>：适应和引导经济全球化，反对保护主义和“脱钩断链”，以人类命运共同体理念推动其朝开放、包容、普惠、平衡、共赢方向发展。</li></ul>'
            ]
          },
          { type: 'heading', text: '2. 正确认识当代资本主义的新变化｜🔥 必背原因与实质·简答备选' },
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
          { type: 'heading', text: '3. 资本主义的历史地位及发展趋势｜⏭️ 了解即可·单选/判断' },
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
          { type: 'callout', style: 'exam', title: '🎯 本讲复习分级（1.5天冲刺：只背第 3–4 节口诀，第 1–2 节看眼熟）', text: '<strong>🔥 必背防简答压轴</strong>：<strong>第 3 节 共产主义 3 大基本特征</strong>（物质财富极大丰富按需分配 / 社会关系高度和谐、政治国家消亡 / 每个人自由而全面发展[根本特征]）+ <strong>第 4 节 远大理想与共同理想 3 维度</strong>（时间：最终vs阶段；层次：最高vs最低；范围：全人类vs全体中国人民）。<br><strong>👀 看眼熟拿选择题分</strong>：第 1 节 把握基本原则 3 指导、跳出周期率 2 答案（人民民主 + 党的自我革命）；第 2 节 长期性 4 原因、多样性 3 原因；第 3 节 预见未来 4 原则（<strong>只揭示一般特征，不对细节作具体描绘</strong>）与「消亡的是政治国家机器，社会管理机构仍保留」。<br><strong>⏭️ 了解即可</strong>：科学社会主义 10 条基本原则细目。' },
          { type: 'svg', title: '第六、七章全景：科学社会主义基本原则 · 长期性与多样性 · 共产主义理想', svg: SVG.socCommMap, caption: '第七章压轴必背：预见未来 4 原则、共产主义 3 大基本特征、远大理想与共同理想的「时间/层次/范围」三大维度！' },
          { type: 'heading', text: '1. 正确把握科学社会主义基本原则的方法指导｜👀 混眼熟·多选/判断' },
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
          { type: 'heading', text: '2. 社会主义建设过程的长期性、发展道路的多样性｜👀 混眼熟·简答备选' },
          {
            type: 'table',
            headers: ['考点', '核心原因 / 要求（简答必背要点）'],
            rows: [
              ['建设过程<strong>长期性</strong>（4 原因）', '① <strong>生产力发展状况的制约</strong>（首先在经济文化相对落后国家胜利，实现现代化需长期奋斗）；<br>② <strong>经济基础和上层建筑发展状况的制约</strong>（巩固公有制、发展民主法治和先进文化任务艰巨）；<br>③ <strong>国际环境的严峻挑战</strong>（长期受发达资本主义国家遏制及“和平演变”压力）；<br>④ <strong>马克思主义执政党对发展道路的探索和对建设规律的认识</strong>需要一个长期过程。'],
              ['发展道路<strong>多样性</strong>（3 原因）', '① 各个国家的<strong>生产力发展状况和社会发展阶段</strong>决定不同特点；<br>② <strong>历史文化传统的差异性</strong>是重要条件；<br>③ <strong>时代和实践的不断发展</strong>是现实原因。'],
              ['探索适合本国道路（3 要求）', '① 坚持<strong>对待马克思主义的科学态度</strong>（运用立场观点方法，反对教条主义）；<br>② 从当时当地历史条件出发，<strong>坚持“走自己的路”</strong>；<br>③ <strong>充分吸收人类一切优秀文明成果</strong>（拒绝封闭，但绝不照搬别国模式）。']
            ]
          },
          { type: 'heading', text: '3. 预见未来原则 & 共产主义社会基本特征｜🔥 必背·简答/判断高频' },
          {
            type: 'list',
            items: [
              '<strong>{{预见未来社会的方法论原则}}（4 条，区别于空想社会主义的根本所在）</strong>：① 在揭示<strong>人类社会发展一般规律</strong>的基础上指明社会发展的方向；② 在<strong>剖析资本主义旧世界</strong>的过程中阐发未来新世界的特点；③ 在<strong>社会主义社会发展</strong>中不断深化对未来共产主义社会的认识；④ 立足于揭示未来社会的<strong>一般特征</strong>，而不对各种细节作具体描绘。',
              '<strong>{{共产主义社会的基本特征}}（必背 3 大条）</strong>：<ul><li><strong>① 物质财富极大丰富，消费资料按需分配</strong>：生产力高度发展，实行普遍社会公有制，商品生产消除，实行“各尽所能，<strong>按需分配</strong>”（突破按劳分配局限，实现分配真正平等）。</li><li><strong>② 社会关系高度和谐，人们精神境界极大提高</strong>：<strong>阶级消亡</strong>、<strong>国家（政治国家机器）消亡</strong>（仍保留自我管理的社会管理机构）、<strong>战争消亡</strong>、<strong>“三大差别”</strong>（工农、城乡、脑体对立）消失；人与自然和谐一致；精神境界极大提高。</li><li><strong>③ 实现每个人自由而全面的发展，人类从必然王国向自由王国飞跃</strong>：实现<strong>人的自由而全面的发展</strong>是马克思主义追求的<strong>根本价值目标</strong>，也是共产主义社会的<strong>根本特征</strong>；旧式分工消除，自由时间大大延长，<strong>劳动成为“生活的第一需要”</strong>；人类完全自觉创造自己历史。</li></ul>'
            ]
          },
          { type: 'heading', text: '4. 共产主义远大理想与中国特色社会主义共同理想｜🔥 必背·简答压轴备选' },
          {
            type: 'callout',
            style: 'exam',
            title: '🏆 三大维度 + 辩证统一（简答/分析压轴必背！）',
            text: '坚持和发展中国特色社会主义是中华民族最终走向共产主义的<strong>必由之路</strong>。二者关系可从三个维度把握：<br>① <strong>从时间上看</strong>：是<strong>最终理想与阶段性理想</strong>的关系（通过实现一个个阶段性理想迈向最终理想）；<br>② <strong>从层次上看</strong>：是<strong>最高纲领与最低纲领</strong>的关系（共产主义是最高纲领，中国特色社会主义是当前最低/基本纲领要求）；<br>③ <strong>从范围上看</strong>：是<strong>全人类理想与全体中国人民理想</strong>的关系（共性与中国特色个性的统一）。<br><strong>辩证统一要求</strong>：没有远大理想指引，共同理想就失去方向；没有共同理想实现，远大理想就没有现实基础。既不能离开现实工作空谈远大理想，也不能因过程漫长而丢掉远大理想！'
          }
        ]
      }
    ],

    // ================= 23 道必背简答 & 34 分矛盾分析母题（100%对齐官方考纲 · 支持多模式沉浸背题舱） =================
    essays: [
      {
        id: 'xe15',
        priority: 'contradiction',
        chapter: '第一章 · 矛盾靶心',
        lessonId: 'x3',
        points: '8-16分',
        title: '矛盾母题 1：为什么说对立统一规律是唯物辩证法的实质和核心？',
        mnemonic: '口诀：揭示联系内容与发展「内在动力」；贯穿其他规律的「中心线索与钥匙」；提供根本方法「矛盾分析法」！',
        answer: '对立统一规律是唯物辩证法的[[实质和核心]]，是事物发展的[[根本规律]]：① 对立统一规律揭示了事物[[普遍联系的根本内容]]和变化发展的[[内在动力]]，从根本上回答了事物为什么会发展的问题；② 对立统一规律是贯穿[[量变质变规律]]、[[否定之否定规律]]以及唯物辩证法基本范畴的[[中心线索]]，也是理解这些规律和范畴的[[“钥匙”]]；③ 对立统一规律提供了人们认识世界和改造世界的根本方法——[[矛盾分析方法]]。',
        scoringTip: '老师点名考矛盾！无论是 8 分简答还是 34 分材料分析题第一段开篇亮原理，写上这三句话立刻拉满专业度！'
      },
      {
        id: 'xe3',
        priority: 'contradiction',
        chapter: '第一章 · 矛盾靶心',
        lessonId: 'x3',
        points: '16-34分',
        title: '矛盾母题 2（34分头号）：矛盾的同一性与斗争性辩证关系原理及方法论',
        mnemonic: '口诀：同一相对（依存+转化），斗争绝对（排斥）；斗争寓于同一，在斗争中把握同一，把握和谐敢于斗争！',
        answer: '① 概念：矛盾的[[同一性]]指对立面[[相互依存、相互贯通]]（在一定条件下[[相互转化]]），是[[有条件的、相对的]]；矛盾的[[斗争性]]指对立面[[相互排斥、相互分离]]，是[[无条件的、绝对的]]。② 辩证关系：二者相互联结、相辅相成，[[斗争性寓于同一性之中]]，同一性通过斗争性来体现，二者结合推动事物变化发展（同一性提供前提、相互吸取有利因素、规定转化趋势；斗争性促进力量变化并决定质变过渡）。③ 方法论：要求[[在斗争性中把握同一性]]，[[在同一性中把握斗争性]]；积极创造条件促使矛盾向有利方向转化；正确把握[[和谐]]（相对有条件的矛盾特殊形式）的作用；发扬[[敢于斗争、善于斗争]]的精神。',
        scoringTip: '材料出现“危与机转化”“绿水青山与金山银山”“保护与开发”“安全与发展”“竞争与合作”时，第一时间套此模板！'
      },
      {
        id: 'xe4',
        priority: 'contradiction',
        chapter: '第一章 · 矛盾靶心',
        lessonId: 'x3',
        points: '16-34分',
        title: '矛盾母题 3（34分头号）：矛盾的普遍性与特殊性辩证关系原理及方法论（中国式现代化哲学依据）',
        mnemonic: '口诀：普遍共性绝对，特殊个性相对；共性寓于个性是「矛盾问题精髓」→ 具体问题具体分析 + 两个结合！',
        answer: '① 内涵：矛盾的普遍性即矛盾的[[共性]]（无处不在、无时不有，[[无条件的、绝对的]]）；矛盾的特殊性即矛盾的[[个性]]（不同事物及阶段各有特点，决定事物不同性质，[[有条件的、相对的]]）。② 辩证关系：任何现实事物都是共性与个性的有机统一，[[共性寓于个性之中]]，没有离开个性的共性，也没有离开共性的个性，在一定条件下可以相互转化；这是[[关于事物矛盾问题的精髓]]。③ 方法论：坚持[[具体问题具体分析]]，遵循“个别—一般—个别”的认识秩序；它是马克思主义基本原理[[同中国具体实际相结合]]、[[同中华优秀传统文化相结合]]的哲学基础（如中国式现代化既有各国现代化的[[共同特征]]，更有基于自己国情的[[中国特色]]）。',
        scoringTip: '教材第一章课后思考题第 3 题原题母题！材料出现“因地制宜、试点推广、分类指导、中国式现代化、两个结合”必答！'
      },
      {
        id: 'xe16',
        priority: 'contradiction',
        chapter: '第一章 · 矛盾靶心',
        lessonId: 'x3',
        points: '16-34分',
        title: '矛盾母题 4（34分头号）：矛盾发展的不平衡性原理（主次矛盾与矛盾主次方面）及方法论',
        mnemonic: '口诀：办事情抓主要矛盾（牛鼻子），看性质抓主要矛盾主要方面（主流大势）→ 坚持两点论和重点论统一！',
        answer: '① 主次矛盾：在复杂事物矛盾体系中，[[主要矛盾]]居支配地位、对事物发展起[[决定作用]]，次要矛盾居从属地位，二者相互影响并在一定条件下转化。② 矛盾主次方面：每一矛盾内部，矛盾的主要方面居支配地位、起主导作用；事物的性质是由[[主要矛盾的主要方面]]所决定的。③ 方法论：必须坚持[[“两点论”和“重点论”的统一]]——看问题、办事情既要全面统筹兼顾（两点论，不忽视次要矛盾和支流隐患），又要善于抓重点、牵住[[“牛鼻子”]]、认清[[主流和大势]]（重点论），反对形而上学的均衡论和一点论。',
        scoringTip: '注意区分：材料讲“关键核心技术攻关/中心任务/总抓手”侧重主要矛盾；讲“分清主流支流/评估利弊/经济基本面”侧重矛盾主要方面！'
      },
      {
        id: 'xe5',
        priority: 'core',
        chapter: '第一章 · 一二章重点',
        lessonId: 'x3',
        points: '8-17分',
        title: '一章重点 5：量变质变规律 & 辩证否定观（“扬弃”）与否定之否定规律',
        mnemonic: '口诀：度守适度，量准备质结果互渗透；辩证否定实质是扬弃，螺旋上升前进兼曲折！',
        answer: '① 量变质变规律：质是一事物区别于其他事物的[[内在规定性]]，量是事物的规模、程度、速度等可以用[[数量关系]]表示的规定性，度是保持事物质的稳定性的[[数量界限]]，要求掌握[[适度原则]]；量变是事物数量的增减和场所的变更，质变是事物[[性质的根本变化]]；[[量变是质变的必要准备]]，[[质变是量变的必然结果]]并为新量变开辟道路，二者[[相互渗透]]（渐进性与飞跃性统一），要求踏实做好日常积累并果断抓住机遇促成质变。② 辩证否定观：否定是事物的[[自我否定]]，是发展的环节和联系的环节，实质是[[“扬弃”]]（既批判又继承），要求采取科学分析态度，反对肯定一切或否定一切。③ 否定之否定规律：经历两次否定、三个阶段，呈现[[波浪式前进或螺旋式上升]]趋势，揭示事物发展[[前进性与曲折性的统一]]，要求既坚定前进信心，又认真对待前进中的曲折。',
        scoringTip: '材料涉及“久久为功/关键跃升/底线红线”套量变质变；涉及“传统文化创造性转化创新性发展/历经挫折突围”套辩证否定与否定之否定！'
      },
      {
        id: 'xe17',
        priority: 'core',
        chapter: '第一章 · 一二章重点',
        lessonId: 'x3',
        points: '8-16分',
        title: '一章重点 6：普遍联系的四大特点及发展的实质（为什么新事物是不可战胜的？）',
        mnemonic: '口诀：联系客普多条（系统观念化条件）；发展实质新替旧，环境母体人民拥！',
        answer: '① 联系的特点与方法论：联系具有[[客观性]]、[[普遍性]]、[[多样性]]、[[条件性]]（条件可改变但须尊重客观规律），要求坚持[[系统观念]]，用普遍联系的眼光看问题，善于化不利条件为有利条件。② 发展的实质及方法论：发展是前进的、上升的运动，实质是[[新事物的产生]]和[[旧事物的灭亡]]（区分标志是是否[[合乎历史前进方向]]、[[具有远大前途]]）；要求坚持[[用发展的眼光看问题]]，大力支持新事物成长。③ 新事物不可战胜的三大原因：一是适应已经变化了的[[环境和条件]]；二是在旧事物“母体”中孕育，既克服消极腐朽因素又保留合理因素并增添新内容，[[在本质上优越于旧事物]]；三是在社会历史领域符合[[人民群众的根本利益]]，能够得到人民群众拥护。',
        scoringTip: '遇到“新质生产力、新能源汽车/新兴产业突破重围、构建人类命运共同体/系统协同治理”时，直接调用此题！'
      },
      {
        id: 'xe2',
        priority: 'core',
        chapter: '第一章 · 一二章重点',
        lessonId: 'x2',
        points: '8-17分',
        title: '一章重点 7：物质与意识的辩证关系及主观能动性与客观规律性的辩证统一',
        mnemonic: '口诀：物质决定意识，意识反作用四条（目创指调）；尊重规律是前提，实践统一三条件！',
        answer: '① 概念与物质决定意识：物质是标志[[客观实在]]的哲学范畴，其唯一特性是[[客观实在性]]；意识是[[人脑的机能和属性]]，是[[客观世界的主观映象]]（内容客观、形式主观），物质决定意识。② 意识对物质具有能动的反作用：具有[[目的性和计划性]]；具有[[创造性]]；具有[[指导实践改造客观世界]]的作用；具有[[调控人的行为和生理活动]]的作用。③ 方法论：坚持一切从实际出发、实事求是，把尊重客观规律与发挥主观能动性统一起来——[[尊重客观规律]]是正确发挥主观能动性的前提，充分发挥主观能动性才能认识和利用规律，[[实践]]是二者统一的基础（三条件：[[从实际出发]]、[[实践]]、依赖一定的[[物质条件和物质手段]]）。',
        scoringTip: '第一章唯物论压舱石简答题！四条意识能动作用“目的计划、创造、指导实践、调控行为生理”务必一字不差背准！'
      },
      {
        id: 'xe19',
        priority: 'core',
        chapter: '第一章 · 一二章重点',
        lessonId: 'x2',
        points: '8分',
        title: '一章重点 8（考纲一1）：哲学的基本问题及其两个方面是什么？',
        mnemonic: '口诀：思维和存在（物质和意识）关系问题；一问第一性分唯物唯心，二问同一性分可知不可知！',
        answer: '恩格斯首次明确指出，全部哲学特别是近代哲学的重大基本问题是[[思维和存在的关系问题]]（又称物质和意识的关系问题），包括两个方面：① 第一方面（本原问题）：存在和思维、物质和意识[[何者为第一性]]的问题，对这一问题的不同回答划分了[[唯物主义和唯心主义]]两大根本对立的哲学派别；② 第二方面（同一性问题）：思维能否正确反映存在、人能否认识或彻底认识世界的问题，对这一问题的不同回答划分了[[可知论和不可知论]]。',
        scoringTip: '官方考纲第一章第 1 项原题！单选/判断/简答高频送分题，切记第一方面分唯物唯心，第二方面分可知不可知！'
      },
      {
        id: 'xe20',
        priority: 'core',
        chapter: '第一章 · 一二章重点',
        lessonId: 'x2',
        points: '8分',
        title: '一章重点 9（考纲一3）：运动与静止的概念及其辩证关系（含时空观）',
        mnemonic: '口诀：运动是根本属性（绝对无条件），静止两态（位置/根本性质暂不变，相对有条件），动中有静静中有动！',
        answer: '① 概念：运动是标志一切事物和现象的变化及其过程的哲学范畴，是物质的[[根本属性和存在方式]]（物质与运动不可分割）；相对静止是物质运动在一定条件下的稳定状态，包括空间的[[相对位置暂时不变]]和事物的[[根本性质暂时不变]]两种状态。② 辩证关系：运动是[[绝对的、无条件的]]，静止是[[相对的、有条件的]]；二者相互依赖、相互渗透、相互包含，即[[“动中有静、静中有动”]]，构成对立统一关系。③ 补充：时间和空间是运动着的物质的基本存在形式，时间具有[[一维性]]，空间具有[[三维性]]，要求一切以时间、地点和条件为转移。',
        scoringTip: '官方考纲第一章第 3 项原题！判断题最爱偷换「客观实在性是唯一特性，运动是根本属性」，务必分清！'
      },
      {
        id: 'xe18',
        priority: 'core',
        chapter: '第一章 · 一二章重点',
        lessonId: 'x2',
        points: '8-17分',
        title: '一章重点 10（教材思考题）：如何理解人类意识与人工智能（AI）的关系？为何AI不能取代人类意识？',
        mnemonic: '口诀：AI 是人类智能物化；四不能代——无知情意、无社会性、缺自然语境、潜意识直觉难化约！',
        answer: '人工智能实质上是对人脑组织结构与思维运行机制的模仿，是[[人类智能的物化]]和意识能动性的特殊表现，但它[[不能真正具有人类的意识]]，不可能取代或超越人类智能：① 人类意识是[[知情意的统一体]]，而 AI 不具备真实的情感、信念、意志；② [[社会性]]是人的意识所固有的本质属性，AI 难以成为具有自律意识和社会责任感的独立社会主体；③ 人类的[[自然语言]]依赖复杂社会情境，AI 难以完全理解真实语境与以言行事的实践功能；④ 人脑中许多[[潜意识、直觉思维]]无法完全化约为数字信号。我们既要发挥 AI 延伸人类能力的积极作用，又要加强风险研判和伦理规范。',
        scoringTip: '2023 版教材第一章课后思考题第 2 题原题！结合大模型热点极易考 8 分简答或材料分析题一问！'
      },
      {
        id: 'xe21',
        priority: 'core',
        chapter: '第二章 · 一二章重点',
        lessonId: 'x4',
        points: '8分',
        title: '二章重点 11（考纲二1）：实践的本质、基本特征、基本结构与基本类型',
        mnemonic: '口诀：本质改造世界的社会物质活动，三特征客自历，三结构主客中，三类型物政科（+虚拟实践）！',
        answer: '① 本质与特征：实践是人类能动地改造世界的社会性的[[物质活动]]，具有[[客观实在性]]、[[自觉能动性]]、[[社会历史性]]三大基本特征。② 基本结构：由[[实践主体]]（从事实践活动的人）、[[实践客体]]（实践指向的对象）和[[实践中介]]（物质工具与语言符号工具系统）构成，主客体之间最根本的是实践关系，表现为[[主体客体化与客体主体化]]的双向运动。③ 基本类型：包括[[物质生产实践]]（人类最基本的实践活动）、[[社会政治实践]]、[[科学文化实践]]三种基本类型，以及当代派生的新形式[[虚拟实践]]。',
        scoringTip: '官方考纲第二章第 1 项原题！单选/多选/简答全覆盖，尤其记住「物质生产实践最基本」和「虚拟实践」！'
      },
      {
        id: 'xe6',
        priority: 'core',
        chapter: '第二章 · 一二章重点',
        lessonId: 'x4',
        points: '8-17分',
        title: '二章重点 12：实践对认识的决定作用 + 感性认识与理性认识的辩证关系及两次飞跃',
        mnemonic: '口诀：实践是源、动、目、标四决定；感性现象理性本质，依赖深化互渗透；第二次飞跃回实践更重要！',
        answer: '① 实践决定认识：实践是认识的[[来源]]、认识发展的[[动力]]、认识的[[目的]]、[[检验认识真理性的唯一标准]]。② 感性与理性认识：感性认识（感觉、知觉、表象）反映现象；理性认识（概念、判断、推理）反映本质规律。二者辩证统一：理性认识[[依赖于]]感性认识，感性认识[[有待于发展和深化]]为理性认识，二者[[相互渗透、相互包含]]（割裂会犯[[唯理论/教条主义]]或[[经验论/经验主义]]错误）。③ 两次飞跃与总规律：感性飞跃到理性需获取丰富合乎实际的感性材料并经[[去粗取精、去伪存真]]、[[由此及彼、由表及里]]加工；从理性认识到实践的[[第二次飞跃更为重要]]（改造世界+检验发展真理）。认识遵循“实践、认识、再实践、再认识”循环往复总规律，实现主客观[[具体的、历史的统一]]。',
        scoringTip: '第二章头号核心大题！材料讲“调查研究、科学实验、在实践中反复迭代完善政策理论”必答此题！'
      },
      {
        id: 'xe7',
        priority: 'core',
        chapter: '第二章 · 一二章重点',
        lessonId: 'x4',
        points: '8-17分',
        title: '二章重点 13：真理的客观性、绝对性与相对性 + 为什么实践是检验真理的唯一标准？',
        mnemonic: '口诀：真理客观一元，绝对相对相包含；唯一标准靠「真理本性 + 实践直接现实性」，确定不确定相统一！',
        answer: '① 真理属性：真理是主观对客观事物及其规律的正确反映，[[客观性]]是本质属性，决定真理内容[[一元性]]。任何真理都是[[绝对性和相对性的辩证统一]]，二者相互依存、相互包含（绝对性通过相对性表现，相对性中包含绝对性的颗粒），认识永远由相对走向绝对；必须反对[[绝对主义（教条主义）]]和[[相对主义（诡辩论）]]。② 检验标准：实践是检验真理的唯一标准，这是由[[真理的本性]]（主观与客观相符合，需沟通主客观的桥梁）和[[实践的特点]]（实践具有[[直接现实性]]，能把主观认识变为客观现实，这是主要根据）决定的。实践标准是[[确定性]]（绝对性）与[[不确定性]]（相对性）的统一，逻辑证明只起重要补充作用。',
        scoringTip: '如果问真理与谬误的关系，补一句：确定范围内对立绝对，超出一定条件和范围真理与谬误可以相互转化！'
      },
      {
        id: 'xe8',
        priority: 'core',
        chapter: '第二章 · 一二章重点',
        lessonId: 'x4',
        points: '8-17分',
        title: '二章重点 14：价值的四大基本特性 + 真理尺度与价值尺度的辩证统一关系',
        mnemonic: '口诀：价值主客多历四特性，人民利益最高标；成功实践 = 真理尺度(前提) + 价值尺度(动力)！',
        answer: '① 价值及其特性：价值是反映主体和客体之间[[意义关系]]的哲学范畴，具有[[主体性]]、[[客观性]]、[[多维性]]、[[社会历史性]]四大基本特性；价值评价的最高标准是是否推动社会进步、是否维护和满足[[最广大人民]]的需要和[[根本利益]]。② 真理与价值辩证统一：人们的实践活动受[[真理尺度]]（合规律性）和[[价值尺度]]（合目的性）共同制约。一方面，[[价值尺度必须以真理为前提]]，脱离真理尺度会偏离正确轨道；另一方面，[[人类自身需要的内在尺度]]推动人们不断发现新的真理。二者的统一是[[具体的、历史的统一]]，并在社会实践中不断验证和发展。',
        scoringTip: '“科技向善”、AI伦理、生态保护、医药研发（屠呦呦青蒿素）等材料题，必用「真理尺度 + 价值尺度」双轮驱动作答！'
      },
      {
        id: 'xe9',
        priority: 'high',
        chapter: '第三章 · 史观联考',
        lessonId: 'x5',
        points: '8-18分',
        title: '三章重点 15：社会存在与社会意识的辩证关系 + 人类社会两大基本矛盾运动规律',
        mnemonic: '口诀：生产方式决定社会存在，意识相对独立三表现（突出在反作用）；生产力决定生产关系，经济基础决定上层建筑！',
        answer: '① 社会存在与社会意识：社会存在（其中[[物质生产方式]]是基础和决定力量）决定社会意识；社会意识具有[[相对独立性]]，表现为与社会存在发展[[不完全同步性和不平衡性]]、内部相互影响且具[[历史继承性]]、对社会存在具有[[能动的反作用]]（突出表现：先进促进、落后阻碍）。② 两大基本矛盾规律：一是[[生产力]]（科技是第一生产力，劳动者最活跃）决定[[生产关系]]（所有制最基本），生产关系反作用于生产力（落后或人为拔高均阻碍），即生产关系一定要适合[[生产力状况]]的规律；二是[[经济基础]]（生产关系总和）决定[[上层建筑]]（政治上层建筑居主导，国家政权是核心），上层建筑反作用于经济基础，即上层建筑一定要适合[[经济基础状况]]的规律。',
        scoringTip: '老师提示分析题可能有第三章！若材料讲“进一步全面深化改革、发展新质生产力、文化/精神力量”，直接与第一章矛盾原理联合作答！'
      },
      {
        id: 'xe10',
        priority: 'high',
        chapter: '第三章 · 史观联考',
        lessonId: 'x5',
        points: '8-16分',
        title: '三章重点 16：人民群众创造历史的决定作用（群众路线）& 评价历史人物的科学方法',
        mnemonic: '口诀：人民创造物质/精神财富 + 社会变革决定力量；评价历史人物坚持「历史分析 + 阶级分析」！',
        answer: '① 人民群众决定作用：人民群众从质上看是一切推动社会历史发展的人，从量上看是绝大多数，最稳定主体是从事[[物质资料生产]]的劳动群众。人民群众是[[社会物质财富的创造者]]、[[社会精神财富的创造者]]、[[社会变革的决定力量]]。方法论要求坚持以人民为中心，贯彻党的群众路线：[[一切为了群众]]，[[一切依靠群众]]，[[从群众中来，到群众中去]]。② 个人作用与评价方法：历史人物对历史有深刻影响，但受客观规律制约，不能决定和改变历史发展的[[总进程和总方向]]。评价历史人物必须坚持[[历史分析方法]]（从特定历史条件出发，不苛求前人）和[[阶级分析方法]]（置于一定阶级关系中考察）。',
        scoringTip: '教材第三章课后思考题第 4 题“江山就是人民，人民就是江山”直接对应本题！'
      },
      {
        id: 'xe1',
        priority: 'normal',
        chapter: '导论 · 基础必会',
        lessonId: 'x1',
        points: '8分',
        title: '导论必会 17（考纲绪1-3）：什么是马克思主义？其创立与发展及鲜明基本特征',
        mnemonic: '口诀：马恩创立三组成（哲·政经·科社）；三来源德哲英经英法空想，1848《宣言》问世；科·人·实·发四特征！',
        answer: '① 什么是马克思主义：马克思主义是由马克思、恩格斯创立并为后继者不断发展的科学理论体系，是关于自然、社会和人类思维发展[[一般规律]]的学说，是关于社会主义必然代替资本主义、最终实现共产主义的学说，是关于无产阶级解放、全人类解放和每个人自由而全面发展的学说；由[[马克思主义哲学]]、[[马克思主义政治经济学]]、[[科学社会主义]]三个基本部分构成。② 创立与发展：19世纪40年代创立，直接理论来源是德国古典哲学、英国古典政治经济学、英法空想社会主义；1848年2月[[《共产党宣言》]]发表标志着马克思主义公开问世；[[唯物史观]]和[[剩余价值学说]]是马克思一生的两个伟大发现；列宁创立列宁主义，中国共产党坚持“两个结合”不断推进马克思主义中国化时代化（毛泽东思想、中国特色社会主义理论体系、习近平新时代中国特色社会主义思想）。③ 基本特征：[[科学性]]（以辩证唯物主义和历史唯物主义为世界观方法论基础）、[[人民性]]（是马克思主义的[[本质属性]]，人民至上）、[[实践性]]（[[实践观点]]是首要和基本观点，致力于改变世界）、[[发展性]]（与时俱进的开放学说）；一句话概括：[[科学性与革命性的统一]]。',
        scoringTip: '覆盖官方考纲绪论全部 3 项！单选最爱考「1848《共产党宣言》公开问世」「两个伟大发现」「人民性是本质属性，实践观点是首要和基本观点」！'
      },
      {
        id: 'xe11',
        priority: 'normal',
        chapter: '第四章 · 政经核心',
        lessonId: 'x6',
        points: '8分',
        title: '政经必会 18：商品经济条件、商品二因素与劳动二重性、货币与价值规律',
        mnemonic: '口诀：分工+不同所有者生商品；具体造使用抽象成价值；货币基本两职能，价值规律三积极三消极！',
        answer: '① 商品经济条件与二因素：商品经济产生需[[社会分工]]和生产资料和劳动产品属于[[不同的所有者]]两个条件。商品具有[[使用价值]]（自然属性，物质承担者）和[[价值]]（社会属性，无差别一般人类劳动），二者对立统一；由劳动二重性决定——[[具体劳动]]创造使用价值，[[抽象劳动]]形成价值。② 货币与价值规律：价值形式经历简单的（偶然的）→扩大的→一般的→[[货币形式]]的发展，货币是固定充当[[一般等价物]]的商品，最基本职能是[[价值尺度和流通手段]]。价值规律内容是商品价值量由[[社会必要劳动时间]]决定并实行[[等价交换]]，表现为价格围绕价值自发波动。③ 作用：积极作用是自发调节资源分配、刺激[[社会生产力]]发展、调节收入分配；消极后果是资源浪费、阻碍技术进步、导致[[收入两极分化]]。',
        scoringTip: '私有制商品经济的基本矛盾是“私人劳动和社会劳动的矛盾”，价值形式历经简单→扩大→一般→货币四阶段！'
      },
      {
        id: 'xe12',
        priority: 'normal',
        chapter: '第四章 · 政经核心',
        lessonId: 'x6',
        points: '8分',
        title: '政经必会 19：不变资本与可变资本划分意义 + 绝对与相对剩余价值生产',
        mnemonic: '口诀：c 转移不增殖，v 雇人造 m，m\'=m/v 显剥削；绝对靠加时加强，相对靠全社会提效缩必要！',
        answer: '① 资本划分及意义：[[不变资本（c）]]购买生产资料，只转移原有价值不增殖；[[可变资本（v）]]购买劳动力，再生产自身价值并创造剩余价值 m。划分揭示了[[雇佣工人的剩余劳动]]是剩余价值的唯一源泉，并为衡量剥削程度即[[剩余价值率]]（<code>m\' = m / v</code>）提供科学依据。② 两种生产方式：[[绝对剩余价值]]在必要劳动时间不变下靠[[延长工作日长度]]或[[提高劳动强度]]生产；[[相对剩余价值]]在工作日不变下靠全社会劳动生产率提高降低劳动力价值，从而[[缩短必要劳动时间]]。单个企业追求[[超额剩余价值]]客观导致全社会获得相对剩余价值。',
        scoringTip: '机器人与自动化“无人工厂”仍属不变资本 c，不创造新价值，雇佣工人剩余劳动仍是唯一源泉！'
      },
      {
        id: 'xe22',
        priority: 'normal',
        chapter: '第四章 · 政经核心',
        lessonId: 'x6',
        points: '8分',
        title: '政经必会 20（考纲四7-8）：资本积累、资本有机构成与垄断核心内容',
        mnemonic: '口诀：m资本化→c:v提高→相对过剩人口；集中生垄断（不消竞争），寡头参与制+个人联合，垄断价格未否价值规律！',
        answer: '① 资本积累与有机构成：[[资本积累]]是剩余价值的资本化（两极分化与失业的根源）；由技术构成决定并反映技术构成变化的资本价值构成（c:v）叫[[资本的有机构成]]，其不断提高导致可变资本相对减少，形成[[相对过剩人口]]。② 垄断核心内容：自由竞争引起[[生产集中和资本集中]]产生垄断，但[[垄断不能消除竞争]]；金融寡头在经济上通过[[“参与制”]]、政治上通过[[“个人联合”]]实现统治；垄断资本通过[[垄断价格]]（垄断高价与垄断低价）获取垄断利润，但[[没有否定价值规律]]；国家垄断资本主义是生产关系自身范围内的部分质变，未改变基本矛盾。',
        scoringTip: '官方考纲第四章第 7、8 项合集！判断题超爱考「垄断消除竞争(错)」「垄断价格否定价值规律(错)」！'
      },
      {
        id: 'xe23',
        priority: 'normal',
        chapter: '第五章 · 当代资本主义',
        lessonId: 'x7',
        points: '8分',
        title: '五章必会 21（考纲五1）：经济全球化的定义、表现、动因及双重影响',
        mnemonic: '口诀：三表现生贸金，三动因科跨体；积极促技就贸跨，消极不均环风传！',
        answer: '① 定义与表现：经济全球化是指世界各国、各地区的经济活动越来越超出一国和地区的范围而[[相互联系、相互依存]]的过程，主要表现为[[生产全球化]]、[[贸易全球化]]和[[金融全球化]]。② 动因：一是[[科学技术的进步]]和[[生产力的发展]]（物质基础和根本推动力）；二是[[跨国公司的发展]]（适宜的企业组织形式）；三是[[各国经济体制的变革]]和[[国际经济组织的发展]]（体制与组织保障）。③ 双重影响：积极影响是为发展中国家提供先进技术管理经验、更多就业机会、推动国际贸易及跨国公司发展；负面影响是发达国家与发展中国家[[地位和收益不平等]]、加剧资源短缺与环境污染、增加[[经济危机全球传导风险]]。',
        scoringTip: '官方考纲第五章第 1 项原题！多选题最爱考三大表现（生产/贸易/金融）与三大动因（科技/跨国公司/体制组织）！'
      },
      {
        id: 'xe13',
        priority: 'normal',
        chapter: '第五章 · 当代资本主义',
        lessonId: 'x7',
        points: '8分',
        title: '五章必会 22（考纲五2-3）：当代资本主义新变化（表现/原因/实质/新特征）与资本主义的历史地位及趋势',
        mnemonic: '口诀：原因科工社改四条，实质框架内未变质；21世纪国际金融垄断最突出，四大必然终被替！',
        answer: '① 表现（二战后五方面）：生产资料所有制（[[法人资本所有制]]崛起并居主导）、劳资关系和分配关系（职工参与、社会福利）、社会阶层和阶级结构（知识型服务型劳动者增加）、经济调节机制和经济危机形态（[[国家干预]]）、政治制度（多元化）。② 原因：[[科学技术革命]]和生产力的发展（根本推动力量）、工人阶级[[争取自身权利和利益]]的斗争（重要力量）、社会主义制度优越性影响、改良主义政党改革。③ 实质：是社会发展一般规律和资本主义经济规律作用的结果，是在[[资本主义制度基本框架内]]的变化，[[并没有改变]]资本主义生产关系的根本性质和基本矛盾。④ 21世纪新特征：科技创新数字化智能化、[[国际金融垄断资本主义]]影响日益显现（最突出最鲜明特征）、阶级层级复杂化、推行霸权主义（暴露经济失调、政治失灵、社会融合失效）。⑤ 历史地位与趋势：资本主义具有[[历史进步性]]和[[自身局限性]]，决定了其[[历史过渡性]]；基本矛盾决定了资本主义[[必然为社会主义所代替]]（这是一个长期、曲折的过程）。',
        scoringTip: '二战后所有制变化记住「法人资本所有制崛起并居主导地位」；21世纪最突出特征记住「国际金融垄断资本主义」！'
      },
      {
        id: 'xe14',
        priority: 'normal',
        chapter: '第六七章 · 科社共产主义',
        lessonId: 'x8',
        points: '8分',
        title: '六七章必会 23：把握科社原则、长期性与多样性 + 共产主义特征及两大理想关系',
        mnemonic: '口诀：原则坚结发，长期四因多样三因；预见不画细节，共产三特征，远大共同看「时间·层次·范围」！',
        answer: '① 科学社会主义原则与建设规律：把握基本原则要始终坚持、与[[本国实际和时代特征]]相结合、在实践中丰富发展；建设长期性受生产力发展状况、经济基础与上层建筑、国际环境及执政党规律认识制约；道路多样性由各国生产力阶段、[[历史文化传统差异性]]和时代实践决定。② 预见原则与共产主义三大特征：预见未来要在揭示[[人类社会发展一般规律]]基础上指明方向、在剖析资本主义旧世界中阐发新世界特点、在社会主义发展中深化认识，立足揭示[[一般特征]]而不对细节作具体描绘；基本特征是[[物质财富极大丰富]]、[[消费资料按需分配]]，[[社会关系高度和谐]]、[[人们精神境界极大提高]]，实现每个人[[自由而全面的发展]]（根本特征），人类从[[必然王国向自由王国]]飞跃。③ 两大理想关系：时间上是[[最终理想与阶段性理想]]，层次上是[[最高纲领与最低纲领]]，范围上是[[全人类]]理想与[[全体中国人民]]理想，二者辩证统一。',
        scoringTip: '覆盖第六、七章全部 5 项官方考纲考点！记住共产主义消亡的是「政治国家机器」，社会管理机构仍保留！'
      }
    ],

    // ================= 🔥 考前 2 小时极简冲刺背诵舱（14 张最短按点默写卡·一小点一行） =================
    sprintDeck: {
      title: '⚡ 考前 2 小时极简冲刺（14 张极简分行默写卡）',
      subtitle: '一小点一行、字数再压缩 40%！导论(1) + 第2讲(2) + 🔥第3讲三大规律与矛盾(5) + 第4讲(3) + 第5讲备选(3)',
      groups: [
        { id: 'all', label: '全部 14 题' },
        { id: 'ch1b', label: '🔥 第3讲·三大规律与矛盾 (5)' },
        { id: 'intro_ch1a', label: '导论+第2讲 (3)' },
        { id: 'ch2', label: '第4讲·认识论 (3)' },
        { id: 'ch3', label: '第5讲·备选 (3)' }
      ],
      templateHtml: '<strong>🎯 34分分析题 4 步直接套写</strong>：<br>1. <strong>亮原理</strong>：抄本卡加粗核心句<br>2. <strong>贴材料</strong>：“材料中……正体现了……”<br>3. <strong>写方法论</strong>：“要求在实践中坚持……”<br>4. <strong>1句收尾</strong>：“推进中国式现代化，坚定信心、守正创新。”',
      items: [
        {
          id: 'sp1',
          sprintGroup: 'intro_ch1a',
          priority: 'core',
          chapter: '导论 · 必背1',
          lessonId: 'x1',
          points: '8分',
          title: '01 导论：马克思主义的基本特征',
          mnemonic: '口诀：科·人·实·发 + 科学性与革命性的统一',
          answer: '1. [[科学性]]：揭示自然、社会和思维发展规律<br>2. [[人民性]]：[[本质属性]]，[[人民至上]]是政治立场<br>3. [[实践性]]：[[实践观点]]首要基本，致力于[[改变世界]]<br>4. [[发展性]]：开放学说，[[与时俱进]]<br>5. 一句话：[[科学性与革命性的统一]]',
          scoringTip: '只背 5 短行，30 秒背完直接默写！'
        },
        {
          id: 'sp2',
          sprintGroup: 'intro_ch1a',
          priority: 'core',
          chapter: '第2讲 · 唯物论',
          lessonId: 'x2',
          points: '8-17分',
          title: '02 第2讲：物质与意识辩证关系 & 规律与能动性',
          mnemonic: '口诀：物质决定意识；能动4条(目创指调)；尊重规律是前提，实践是基础',
          answer: '1. [[物质决定意识]]：物质唯一特性是[[客观实在性]]，意识是[[客观世界的主观映象]]<br>2. 意识能动反作用：① 具有[[目的性和计划性]]；② 具有[[创造性]]；③ [[指导实践改造客观世界]]；④ [[调控人的行为和生理活动]]<br>3. 方法论：坚持[[一切从实际出发、实事求是]]；[[尊重客观规律]]是发挥主观能动性的前提，[[实践]]是统一基础',
          scoringTip: '附 2 句防漏：哲学基本问题=思维与存在(第一性分唯物唯心/同一性分可知不可知)；运动绝对、静止相对，动中有静静中有动。'
        },
        {
          id: 'sp3',
          sprintGroup: 'intro_ch1a',
          priority: 'core',
          chapter: '第2讲 · AI高频',
          lessonId: 'x2',
          points: '8分',
          title: '03 第2讲：AI 为什么不能取代人类意识？',
          mnemonic: '口诀：AI是人类智能物化；4不能代：知情意、社会性、自然语言、潜意识直觉',
          answer: '1. 本质：AI 是[[人类智能的物化]]，不能真正具有人类意识<br>2. 四条理由：① 人类意识是[[知情意的统一体]]，AI 无真实情感意志；② [[社会性]]是人类意识本质属性，AI 非独立社会主体；③ 人类[[自然语言]]依赖情境，AI 难解真实语境；④ 人脑[[潜意识、直觉思维]]无法完全化约为数字信号',
          scoringTip: '2023 版教材原题，2 块记清直接拿满 8 分！'
        },
        {
          id: 'sp4',
          sprintGroup: 'ch1b',
          priority: 'contradiction',
          chapter: '🔥第3讲·规律一(开始/动力)',
          lessonId: 'x3',
          points: '34分靶心',
          title: '04 规律一·矛盾①：对立统一地位 + 同一性与斗争性',
          mnemonic: '口诀：同一互依互转相对，斗争排斥绝对；相互联结、斗争寓于同一中 → 对立中把握统一、统一中把握对立，促进转化！',
          answer: '地位：对立统一是唯物辩证法的[[实质和核心]]、发展[[内在动力]]，[[矛盾分析方法]]是根本方法<br>1. 内涵：[[同一性]]是相互依存、一定条件下相互转化（[[有条件、相对]]）；[[斗争性]]是相互排斥、相互分离（[[无条件、绝对]]）<br>2. 关系：[[相互联结、相互制约]]，无斗争就无同一，[[斗争性寓于同一性之中]]<br>3. 方法论：[[对立中把握统一，统一中把握对立]]，创造条件[[促进事物转化]]',
          scoringTip: '触发词：危中有机、绿水青山与金山银山、安全与发展、合作与竞争。'
        },
        {
          id: 'sp5',
          sprintGroup: 'ch1b',
          priority: 'contradiction',
          chapter: '🔥第3讲·规律一(开始/动力)',
          lessonId: 'x3',
          points: '34分靶心',
          title: '05 规律一·矛盾②：矛盾的普遍性与特殊性（精髓）',
          mnemonic: '口诀：共性绝对、个性相对，共性寓于个性之中(精髓) → 具体问题具体分析 + 两个结合',
          answer: '1. 内涵：[[普遍性]]即共性（无处不在、无时不有，[[绝对]]）；[[特殊性]]即个性（各自特点、决定不同性质，[[相对]]）<br>2. 关系：[[共性寓于个性之中]]，是[[关于事物矛盾问题的精髓]]<br>3. 方法论：坚持[[具体问题具体分析]]（个别—一般—个别）；是马克思主义同中国实际和传统文化[[“两个结合”]]的哲学基础',
          scoringTip: '触发词：因地制宜、试点推广、分类指导、中国式现代化、两个结合。'
        },
        {
          id: 'sp6',
          sprintGroup: 'ch1b',
          priority: 'contradiction',
          chapter: '🔥第3讲·规律一(开始/动力)',
          lessonId: 'x3',
          points: '34分靶心',
          title: '06 规律一·矛盾③：主次矛盾与主次方面（不平衡性）',
          mnemonic: '口诀：办事情抓主要矛盾，定性质看主要矛盾的主要方面 → 两点论和重点论统一',
          answer: '1. 主次矛盾：[[主要矛盾]]居支配地位、起[[决定作用]]，主次一定条件下转化<br>2. 主次方面：事物的性质由[[主要矛盾的主要方面]]决定<br>3. 方法论：坚持[[“两点论”和“重点论”的统一]]——既全面统筹，又抓重点牵[[“牛鼻子”]]、看主流大势',
          scoringTip: '触发词：攻克核心技术/中心工作(主矛)、分清主流支流/评估双刃剑利弊(主方面)。'
        },
        {
          id: 'sp7',
          sprintGroup: 'ch1b',
          priority: 'contradiction',
          chapter: '🔥第3讲·规律二(过程/状态)',
          lessonId: 'x3',
          points: '8-17分',
          title: '07 规律二（过程/状态）：量变质变规律',
          mnemonic: '口诀：守度讲适度；量准备、质结果、互渗透 → 日常积累 + 抓机遇促质变',
          answer: '1. [[度]]：保持质稳定性的数量界限 → 掌握[[适度原则]]<br>2. 辩证关系：① [[量变是质变的必要准备]]；② [[质变是量变的必然结果]]并为新量变开辟道路；③ 二者[[相互渗透]]（[[渐进性与飞跃性]]统一）<br>3. 方法论：量变阶段踏实做好[[日常积累]]，质变来临时果断[[抓住机遇促成质变]]',
          scoringTip: '对应「过程 = 量变质变经过」！触发词：久久为功、关键跃升、守住底线红线。'
        },
        {
          id: 'sp8',
          sprintGroup: 'ch1b',
          priority: 'contradiction',
          chapter: '🔥第3讲·规律三(结果/趋势)',
          lessonId: 'x3',
          points: '8-17分',
          title: '08 规律三（结果/趋势）：辩证否定与否定之否定',
          mnemonic: '口诀：自我/发展/联系/实质扬弃；肯定→否定→否定之否定，螺旋上升(前进兼曲折)',
          answer: '1. 辩证否定观：事物的[[自我否定]]，是[[发展的环节]]和[[联系的环节]]，实质是[[“扬弃”]]（既批判又继承）→ 采取[[科学分析的态度]]，反对肯定一切或否定一切<br>2. 否定之否定：经历[[肯定—否定—否定之否定]]（两次否定、三阶段），呈现[[波浪式前进或螺旋式上升]]，揭示[[前进性与曲折性的统一]]<br>3. 方法论：坚定前进信心，认真对待前进中的曲折',
          scoringTip: '对应「结果 = 从肯定到否定到否定之否定」！顺手记：发展实质=新事物产生旧事物灭亡。'
        },
        {
          id: 'sp9',
          sprintGroup: 'ch2',
          priority: 'core',
          chapter: '第4讲 · 认识论①',
          lessonId: 'x4',
          points: '8-17分',
          title: '09 第4讲：实践四决定 + 感性与理性认识',
          mnemonic: '口诀：实践源动目标；感性现象理性本质，依赖/深化/互渗透，第二次飞跃更重要',
          answer: '1. 实践决定认识：① [[来源]]；② [[动力]]；③ [[目的]]；④ [[检验真理的唯一标准]]<br>2. 感性与理性：感性（感觉/知觉/表象）看现象，理性（概念/判断/推理）看本质；① 理性[[依赖于]]感性；② 感性[[有待于发展和深化]]为理性；③ 二者[[相互渗透、相互包含]]<br>3. 两次飞跃：感性→理性（去粗取精、去伪存真、由此及彼、由表及里）；[[第二次飞跃（理性→实践）更重要]]',
          scoringTip: '触发词：调查研究、科学实验、理论回到实践指导工作。'
        },
        {
          id: 'sp10',
          sprintGroup: 'ch2',
          priority: 'core',
          chapter: '第4讲 · 认识论②',
          lessonId: 'x4',
          points: '8-17分',
          title: '10 第4讲：真理特性 + 实践是检验真理唯一标准',
          mnemonic: '口诀：客观一元，绝对相对相包含；唯一标准=真理本性+实践直接现实性',
          answer: '1. 真理属性：[[客观性]]是本质属性（内容[[一元性]]）；绝对性与相对性相互依存包含，反对[[绝对主义（教条主义）]]和[[相对主义（诡辩论）]]<br>2. 实践是唯一标准：① 由[[真理的本性]]（主观符合客观）决定；② 由实践具有[[直接现实性]]（主要根据）决定<br>3. 实践标准：[[确定性与不确定性]]的统一，逻辑证明只起补充作用',
          scoringTip: '逻辑证明不能取代实践；真理和谬误超出一定范围可以相互转化。'
        },
        {
          id: 'sp11',
          sprintGroup: 'ch2',
          priority: 'core',
          chapter: '第4讲 · 认识论③',
          lessonId: 'x4',
          points: '8-17分',
          title: '11 第4讲：真理尺度与价值尺度的辩证统一（含价值特性）',
          mnemonic: '口诀：实践双尺度——真理遵客观规律、价值满人民根本利益；成功实践是二者辩证统一！',
          answer: '1. [[真理尺度]]：实践活动必须遵循[[客观规律]]（合规律性）<br>2. [[价值尺度]]：实践活动要满足人的需要、符合[[最广大人民的根本利益]]（合目的性）<br>3. 辩证统一：任何成功的实践都是[[真理尺度与价值尺度的辩证统一]]；[[价值尺度必须以真理为前提]]，二者在实践中达到[[具体的、历史的统一]]<br>4. 价值特性：① [[主体性]]；② [[客观性]]；③ [[多维性]]；④ [[社会历史性]]',
          scoringTip: '记住核心逻辑：两个尺度都靠实践——真理=遵循客观规律，价值=满足人民根本利益，任何成功实践=二者辩证统一！'
        },
        {
          id: 'sp12',
          sprintGroup: 'ch3',
          priority: 'high',
          chapter: '第5讲 · 备选①',
          lessonId: 'x5',
          points: '备选',
          title: '12 第5讲（备选）：社会存在与社会意识',
          mnemonic: '口诀：生产方式决定社会存在；相对独立3点，突出在能动反作用',
          answer: '1. [[社会存在决定社会意识]]（[[物质生产方式]]是决定力量）<br>2. 社会意识具有[[相对独立性]]：① 发展[[不完全同步和不平衡]]；② 内部相互影响且具[[历史继承性]]；③ 具有[[能动的反作用]]（突出：先进促进、落后阻碍）',
          scoringTip: '触发词：航天精神、脱贫攻坚精神、文化自信。'
        },
        {
          id: 'sp13',
          sprintGroup: 'ch3',
          priority: 'high',
          chapter: '第5讲 · 备选②',
          lessonId: 'x5',
          points: '备选',
          title: '13 第5讲（备选）：人类社会两大基本矛盾规律',
          mnemonic: '口诀：生产力决定生产关系；经济基础决定上层建筑(政权核心)',
          answer: '1. [[生产关系一定要适合生产力状况]]：[[生产力]]（科技第一生产力）决定[[生产关系]]（所有制最基本），生产关系反作用于生产力<br>2. [[上层建筑一定要适合经济基础状况]]：[[经济基础]]决定[[上层建筑]]（[[国家政权]]是核心），上层建筑反作用于经济基础',
          scoringTip: '触发词：全面深化改革、新质生产力、完善制度法治。'
        },
        {
          id: 'sp14',
          sprintGroup: 'ch3',
          priority: 'high',
          chapter: '第5讲 · 备选③',
          lessonId: 'x5',
          points: '备选',
          title: '14 第5讲（备选）：人民群众决定作用 & 群众路线',
          mnemonic: '口诀：物质财富+精神财富+社会变革；群众路线两一切+从来到去',
          answer: '1. 决定作用：人民群众是① [[社会物质财富的创造者]]；② [[社会精神财富的创造者]]；③ [[社会变革的决定力量]]<br>2. 群众路线：[[一切为了群众]]，[[一切依靠群众]]，[[从群众中来，到群众中去]]',
          scoringTip: '只有 2 条！触发词：江山就是人民、以人民为中心。'
        }
      ]
    },

    // ================= 🚨 考前 10 分钟考场手机一屏救命速看 =================
    last10Min: {
      title: '🚨 考前 10 分钟·考场救命速看',
      subtitle: '坐进考场只看这一页！反复扫 3 遍加粗词（点任意加粗词可遮盖自查）',
      sections: [
        {
          badge: '🥇 头号救命 · 管 34 分压轴大题',
          tone: 'danger',
          title: '一、矛盾三剑客（大题看到材料先抄帽子，再挑 1–2 条套！）',
          items: [
            { tag: '必抄帽子', text: '对立统一规律是唯物辩证法的[[实质和核心]]、发展[[内在动力]]，[[矛盾分析方法]]是认识和改造世界的根本方法。' },
            { tag: '① 同一与斗争', hint: '危中有机 / 保护与发展 / 合作竞争', text: '同一性（互依互转、[[相对]]），斗争性（排斥分离、[[绝对]]）；[[相互联结、相互制约]]，[[斗争性寓于同一性之中]] → [[对立中把握统一，统一中把握对立]]，创造条件[[促进事物转化]]。' },
            { tag: '② 普遍与特殊', hint: '因地制宜 / 试点推广 / 中国式现代化', text: '[[共性（绝对）寓于个性（相对）之中]]，是[[关于事物矛盾问题的精髓]] → 坚持[[具体问题具体分析]]，是[[“两个结合”]]的哲学基础。' },
            { tag: '③ 主次矛盾与方面', hint: '核心技术 / 中心工作 / 看主流利弊', text: '[[主要矛盾]]起[[决定作用]]（主次可转化）；[[主要矛盾的主要方面]]决定事物性质 → 坚持[[两点论和重点论的统一]]（两点论=全面统筹；重点论=抓重点牵[[“牛鼻子”]]、看主流大势）。' }
          ]
        },
        {
          badge: '🥈 第二重要 · 管 16 分简答 + 大题第 2 问',
          tone: 'accent',
          title: '二、一二章 + 导论最值钱 6 句话',
          items: [
            { tag: '导论·基本特征', text: '[[科学性]]、[[人民性]]（本质属性/人民至上）、[[实践性]]（首要基本观点/改变世界）、[[发展性]]（与时俱进）→ 一句话：[[科学性与革命性的统一]]。' },
            { tag: '物质与意识', text: '[[物质决定意识]]（[[客观实在性]]是唯一特性）；意识能动 4 条：[[目的性和计划性]]、[[创造性]]、[[指导实践改造客观世界]]、[[调控人的行为和生理活动]]；[[尊重客观规律]]是前提，[[实践]]是基础，坚持[[一切从实际出发]]。' },
            { tag: '量变质变(过程)', text: '守[[度]]（[[适度原则]]）；[[量变是质变的必要准备]]，[[质变是量变的必然结果]]，二者[[相互渗透]] → 做好[[日常积累]] + [[抓住机遇促成质变]]。' },
            { tag: '否定之否定(结果)', text: '辩证否定实质是[[“扬弃”]]（既批判又继承）→ 科学分析；经历[[肯定—否定—否定之否定]]，[[波浪式前进/螺旋式上升]]（[[前进性与曲折性统一]]）。' },
            { tag: '实践与认识', text: '实践决定认识 4 字：[[来源]]、[[动力]]、[[目的]]、[[检验真理唯一标准]]（靠[[直接现实性]]）；感性看现象、理性看本质（依赖/深化/互渗透）；[[第二次飞跃（理性→实践）更重要]]。' },
            { tag: '真理与价值', text: '[[真理尺度]]=实践遵循[[客观规律]]；[[价值尺度]]=实践满足需要、符合[[最广大人民根本利益]]；任何成功实践都是[[真理尺度与价值尺度的辩证统一]]（价值以真理为前提，[[具体的历史的统一]]）。' }
          ]
        },
        {
          badge: '🥉 最后 3 分钟 · 每题 2 分白捡 10 分',
          tone: 'warn',
          title: '三、判断题 6 大必避坑（看到直接判 ❌！）',
          items: [
            { tag: '❌ 坑1', text: '“客观实在性是物质的根本属性” → 错！[[唯一特性]]=客观实在性，[[根本属性]]=运动。' },
            { tag: '❌ 坑2', text: '“AI 能拥有人类意识 / 取代人类” → 错！AI 是[[人类智能物化]]，无知情意/社会性/自然语境/潜意识直觉。' },
            { tag: '❌ 坑3', text: '“同一性绝对、斗争性相对” → 错！记死：[[斗争绝对、同一相对]]；[[共性绝对、个性相对]]；主次矛盾[[可转化]]。' },
            { tag: '❌ 坑4', text: '“逻辑证明和实践都是检验真理的标准” → 错！[[实践是唯一标准]]，逻辑证明只是补充。' },
            { tag: '❌ 坑5', text: '“机器人 / 无人工厂能创造剩余价值” → 错！机器是不变资本 c，[[雇佣工人剩余劳动]]是唯一源泉。' },
            { tag: '❌ 坑6', text: '“垄断消除竞争 / 垄断价格否定价值规律” → 错！垄断[[不消除竞争]]，垄断价格[[未否定价值规律]]。' }
          ]
        },
        {
          badge: '💡 考场保底公式',
          tone: 'ok',
          title: '四、34 分分析题 3 步套写（分 1. 2. 3. 写满必给分！）',
          items: [
            { tag: '第 1 步·亮原理', text: '抄上面加粗原理名称 + 核心句（字写大点、分点标号）。' },
            { tag: '第 2 步·贴材料', text: '抄一句题干原话接上：“[[材料中……正体现了……]]”。' },
            { tag: '第 3 步·方法论收尾', text: '“这一原理要求我们在实践中坚持[[……]]；在新时代推进[[中国式现代化]]进程中，坚定信心、守正创新。”' }
          ]
        }
      ]
    },

    // ================= 考前 5 分钟速记小抄 =================
    cheatsheet: [
      {
        title: '🔥 0. 老师划重点：34 分「矛盾分析法」考场直接默写万能模板（看到矛盾题直接抄框架！）',
        html: '<div class="callout exam" style="margin:4px 0 10px;">' +
          '<div class="callout-title">🎯 考场三步绝杀公式：总括地位（3分） + 匹配三大子原理（20分） + 紧扣材料与新时代升华（11分）</div>' +
          '<div><strong>【开篇必写黄金帽】</strong>对立统一规律是唯物辩证法的<strong>实质和核心</strong>，揭示了事物普遍联系的根本内容和变化发展的<strong>内在动力</strong>，矛盾分析方法是我们认识世界和改造世界的根本方法。</div>' +
        '</div>' +
        '<div class="table-wrap"><table><thead><tr><th>材料怎么说（触发词）</th><th>你立刻默写的原理 + 方法论标准句</th></tr></thead><tbody>' +
          '<tr><td><strong>危中有机、绿水青山与金山银山、安全与发展、合作与竞争</strong></td><td>① <strong>矛盾的同一性和斗争性辩证统一</strong>：同一性（相互依存、一定条件下相互转化，相对）与斗争性（相互排斥，绝对）相互联结，<strong>斗争性寓于同一性之中</strong>。→ <strong>方法论</strong>：在斗争性中把握同一性，在同一性中把握斗争性，积极创造条件促成矛盾向有利方向转化，发扬敢于斗争、善于斗争精神。</td></tr>' +
          '<tr><td><strong>因地制宜、试点推广、分类指导、中国式现代化、两个结合</strong></td><td>② <strong>矛盾的普遍性和特殊性辩证统一（矛盾问题的精髓）</strong>：共性（无条件绝对）与个性（有条件相对）有机统一，<strong>共性寓于个性之中</strong>。→ <strong>方法论</strong>：坚持<strong>具体问题具体分析</strong>，把普遍原理与具体实际相结合，遵循“个别—一般—个别”工作规律。</td></tr>' +
          '<tr><td><strong>牵住“牛鼻子”、攻克卡脖子核心技术、统筹兼顾、认清主流大势</strong></td><td>③ <strong>矛盾发展的不平衡性</strong>：主要矛盾居支配地位、起决定作用；事物的性质由<strong>主要矛盾的主要方面</strong>决定。→ <strong>方法论</strong>：坚持<strong>“两点论”和“重点论”的统一</strong>，既统筹全局兼顾次要方面，又集中力量抓关键重点、把握主流大势。</td></tr>' +
          '<tr><td><strong>跨第二章（调研试验/科技向善）或第三章（深化改革/人民至上）</strong></td><td>④ <strong>跨章王炸衔接</strong>：若结合第二章，补<strong>实践决定认识（源动目标）+ 两次飞跃 + 真理尺度与价值尺度具体的历史的统一</strong>；若结合第三章，补<strong>生产关系适合生产力、上层建筑适合经济基础规律 + 人民群众是历史创造者（群众路线）</strong>！</td></tr>' +
        '</tbody></table></div>'
      },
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

    // 词典（55 词）与 68 道高频单选由 courses/marx-2026-bank.js 注入
    glossary: [],
    quizzes: []
  });
})();
