/**
 * PostgreSQL 数据库（期末速通课程包）
 * 第一部分：课程概览、4天速通路线、7讲零基础保姆级精讲（含8张定制SVG图解：含3张ER图）、12道必考简答挖空背诵、考前速记小抄
 */
(function () {
  'use strict';

  var SVG = {
    erBookstore: `<svg viewBox="0 0 600 185" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="584" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="30" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">A卷 · 网上书店 ER 图 → 4 张表（1:N 加外键，M:N 拆新表！）</text>

      <rect x="20" y="64" width="118" height="62" rx="8" fill="var(--surface-blue)" stroke="#2563EB" stroke-width="1.8"/>
      <text x="79" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="#2563EB">顾客 customer</text>
      <text x="79" y="106" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">cust_id(PK), 姓名</text>
      <text x="79" y="120" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">phone, address</text>

      <line x1="138" y1="95" x2="174" y2="95" stroke="#2563EB" stroke-width="2"/>
      <text x="155" y="86" text-anchor="middle" font-size="11.5" font-weight="800" fill="#DC2626">1</text>
      <polygon points="198,74 224,95 198,116 172,95" fill="var(--surface-warm)" stroke="#D97706" stroke-width="1.5"/>
      <text x="198" y="99" text-anchor="middle" font-size="11" font-weight="800" fill="#D97706">下单</text>
      <line x1="224" y1="95" x2="256" y2="95" stroke="#2563EB" stroke-width="2"/>
      <text x="240" y="86" text-anchor="middle" font-size="11.5" font-weight="800" fill="#DC2626">N</text>

      <rect x="256" y="64" width="122" height="62" rx="8" fill="var(--surface-green)" stroke="#059669" stroke-width="1.8"/>
      <text x="317" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="#059669">订单 orders</text>
      <text x="317" y="106" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">order_id(PK), time</text>
      <text x="317" y="120" text-anchor="middle" font-size="10.5" fill="#DC2626">total, cust_id(FK)</text>

      <line x1="378" y1="95" x2="404" y2="95" stroke="#059669" stroke-width="2"/>
      <text x="391" y="86" text-anchor="middle" font-size="11.5" font-weight="800" fill="#DC2626">M</text>
      <polygon points="428,74 454,95 428,116 402,95" fill="var(--purple-soft)" stroke="#7C3AED" stroke-width="1.5"/>
      <text x="428" y="99" text-anchor="middle" font-size="11" font-weight="800" fill="#7C3AED">包含</text>
      <line x1="428" y1="116" x2="428" y2="136" stroke="#7C3AED" stroke-width="1.5"/>
      <rect x="380" y="136" width="96" height="24" rx="12" fill="var(--purple-soft)" stroke="#7C3AED"/>
      <text x="428" y="152" text-anchor="middle" font-size="10.5" font-weight="800" fill="#7C3AED">数量 buy_num</text>

      <line x1="454" y1="95" x2="480" y2="95" stroke="#059669" stroke-width="2"/>
      <text x="467" y="86" text-anchor="middle" font-size="11.5" font-weight="800" fill="#DC2626">N</text>

      <rect x="480" y="64" width="102" height="62" rx="8" fill="var(--surface-warm)" stroke="#D97706" stroke-width="1.8"/>
      <text x="531" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="#D97706">图书 book</text>
      <text x="531" y="106" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">isbn(PK), 书名</text>
      <text x="531" y="120" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">author, price</text>

      <text x="24" y="156" font-size="11" font-weight="700" fill="var(--text)">💡 M:N「包含」拆出第 4 张表：<tspan font-family="monospace" fill="#7C3AED">order_item(order_id FK, isbn FK, buy_num)</tspan></text>
    </svg>`,

    erHospitalLib: `<svg viewBox="0 0 600 180" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="286" height="164" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="151" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#059669">B卷 · 医院门诊 ER 图（简答 #5）</text>
      <rect x="20" y="54" width="76" height="44" rx="7" fill="var(--surface-blue)" stroke="#2563EB"/>
      <text x="58" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#2563EB">医生</text>
      <text x="58" y="90" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">医生号,姓名,科室</text>
      <line x1="96" y1="76" x2="122" y2="76" stroke="#059669" stroke-width="2"/><text x="109" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#DC2626">M</text>
      <polygon points="151,54 180,76 151,98 122,76" fill="var(--surface-green)" stroke="#059669" stroke-width="1.5"/>
      <text x="151" y="80" text-anchor="middle" font-size="11" font-weight="800" fill="#059669">接诊</text>
      <line x1="180" y1="76" x2="206" y2="76" stroke="#059669" stroke-width="2"/><text x="193" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#DC2626">N</text>
      <rect x="206" y="54" width="76" height="44" rx="7" fill="var(--surface-blue)" stroke="#2563EB"/>
      <text x="244" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#2563EB">病人</text>
      <text x="244" y="90" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">病人号,姓名,电话</text>
      <rect x="34" y="114" width="234" height="44" rx="8" fill="var(--surface-green)"/>
      <text x="151" y="133" text-anchor="middle" font-size="11" font-weight="800" fill="#059669">拆出表：接诊(医生号FK, 病人号FK,</text>
      <text x="151" y="149" text-anchor="middle" font-size="11" font-weight="800" fill="#059669">就诊日期, 诊断结果)</text>

      <rect x="306" y="8" width="286" height="164" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="449" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#D97706">C卷 · 图书馆借阅 ER 图（简答 #10）</text>
      <rect x="318" y="54" width="76" height="44" rx="7" fill="var(--surface-warm)" stroke="#D97706"/>
      <text x="356" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#D97706">读者</text>
      <text x="356" y="90" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">读者号,姓名,类型</text>
      <line x1="394" y1="76" x2="420" y2="76" stroke="#D97706" stroke-width="2"/><text x="407" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#DC2626">M</text>
      <polygon points="449,54 478,76 449,98 420,76" fill="var(--surface-warm)" stroke="#D97706" stroke-width="1.5"/>
      <text x="449" y="80" text-anchor="middle" font-size="11" font-weight="800" fill="#D97706">借阅</text>
      <line x1="478" y1="76" x2="504" y2="76" stroke="#D97706" stroke-width="2"/><text x="491" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#DC2626">N</text>
      <rect x="504" y="54" width="76" height="44" rx="7" fill="var(--surface-warm)" stroke="#D97706"/>
      <text x="542" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#D97706">图书</text>
      <text x="542" y="90" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">书号,书名,作者</text>
      <rect x="332" y="114" width="234" height="44" rx="8" fill="var(--surface-warm)"/>
      <text x="449" y="133" text-anchor="middle" font-size="11" font-weight="800" fill="#D97706">拆出表：借阅(读者号FK, 书号FK,</text>
      <text x="449" y="149" text-anchor="middle" font-size="11" font-weight="800" fill="#D97706">借书日期, 还书日期)</text>
    </svg>`,

    sqlOrder: `<svg viewBox="0 0 600 175" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="584" height="158" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="31" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">SQL 真正的「逻辑执行顺序」（选择第 7、13、28、40 题全考它！）</text>

      <rect x="18" y="50" width="70" height="46" rx="8" fill="#2563EB"/><text x="53" y="70" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">① FROM</text><text x="53" y="86" text-anchor="middle" font-size="9.5" fill="#DBEAFE">找表/JOIN</text>
      <text x="95" y="78" font-size="13" fill="var(--text-muted)">→</text>
      <rect x="103" y="50" width="72" height="46" rx="8" fill="#DC2626"/><text x="139" y="70" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">② WHERE</text><text x="139" y="86" text-anchor="middle" font-size="9.5" fill="#FEE2E2">滤原始行</text>
      <text x="182" y="78" font-size="13" fill="var(--text-muted)">→</text>
      <rect x="190" y="50" width="76" height="46" rx="8" fill="#D97706"/><text x="228" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">③ GROUP</text><text x="228" y="86" text-anchor="middle" font-size="9.5" fill="#FEF3C7">按列分组</text>
      <text x="273" y="78" font-size="13" fill="var(--text-muted)">→</text>
      <rect x="281" y="50" width="74" height="46" rx="8" fill="#7C3AED"/><text x="318" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">④ HAVING</text><text x="318" y="86" text-anchor="middle" font-size="9.5" fill="#EDE9FE">滤分组后</text>
      <text x="362" y="78" font-size="13" fill="var(--text-muted)">→</text>
      <rect x="370" y="50" width="72" height="46" rx="8" fill="#059669"/><text x="406" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">⑤ SELECT</text><text x="406" y="86" text-anchor="middle" font-size="9.5" fill="#D1FAE5">起列别名!</text>
      <text x="449" y="78" font-size="13" fill="var(--text-muted)">→</text>
      <rect x="457" y="50" width="66" height="46" rx="8" fill="#0284C7"/><text x="490" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">⑥ ORDER</text><text x="490" y="86" text-anchor="middle" font-size="9.5" fill="#E0F2FE">排序</text>
      <text x="528" y="78" font-size="13" fill="var(--text-muted)">→</text>
      <rect x="534" y="50" width="52" height="46" rx="8" fill="#475569"/><text x="560" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">⑦ LIMIT</text><text x="560" y="86" text-anchor="middle" font-size="9.5" fill="#E2E8F0">最后!</text>

      <rect x="18" y="110" width="568" height="44" rx="8" fill="var(--surface-warm)"/>
      <text x="30" y="128" font-size="11.5" font-weight="700" fill="var(--text)">🔥 一图秒杀 3 道高频题：① <tspan fill="#DC2626">WHERE 在 SELECT 之前</tspan>，所以 WHERE 里不能用 SELECT 定义的列别名！</text>
      <text x="30" y="146" font-size="11.5" font-weight="700" fill="var(--text)">② <tspan fill="#7C3AED">WHERE 滤原始行，HAVING 滤分组后</tspan>；③ <tspan fill="#475569">LIMIT 永远排在最后执行</tspan>！</text>
    </svg>`,

    joinVenn: `<svg viewBox="0 0 600 175" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="184" height="158" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="100" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#2563EB">INNER JOIN 内连接</text>
      <circle cx="80" cy="84" r="34" fill="var(--surface-2)" stroke="#2563EB" stroke-width="2"/>
      <circle cx="120" cy="84" r="34" fill="var(--surface-2)" stroke="#059669" stroke-width="2"/>
      <ellipse cx="100" cy="84" rx="14" ry="27" fill="#2563EB" opacity="0.75"/>
      <text x="100" y="138" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">只保留两边都匹配的行</text>
      <text x="100" y="155" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">无订单客户会被丢掉！</text>

      <rect x="208" y="8" width="184" height="158" rx="12" fill="var(--surface)" stroke="#059669" stroke-width="1.5"/>
      <text x="300" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#059669">LEFT JOIN 左连接 ★必考</text>
      <circle cx="280" cy="84" r="34" fill="#059669" opacity="0.55" stroke="#059669" stroke-width="2"/>
      <circle cx="320" cy="84" r="34" fill="none" stroke="#2563EB" stroke-width="2"/>
      <text x="300" y="138" text-anchor="middle" font-size="11.5" font-weight="700" fill="#059669">保留左表全行，右无补 NULL</text>
      <text x="300" y="155" text-anchor="middle" font-size="10.5" fill="#DC2626">配 COALESCE(...,0) 与 COUNT(右列)</text>

      <rect x="408" y="8" width="184" height="158" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="500" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#7C3AED">FULL OUTER JOIN</text>
      <circle cx="480" cy="84" r="34" fill="#7C3AED" opacity="0.45" stroke="#7C3AED" stroke-width="2"/>
      <circle cx="520" cy="84" r="34" fill="#7C3AED" opacity="0.45" stroke="#7C3AED" stroke-width="2"/>
      <text x="500" y="138" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">左右两表所有行全保留</text>
      <text x="500" y="155" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">任意一边无匹配处填 NULL</text>
    </svg>`,

    triggerFlow: `<svg viewBox="0 0 600 185" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="584" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="31" text-anchor="middle" font-size="13.5" font-weight="800" fill="#D97706">触发器 BEFORE vs AFTER 与 NEW / OLD 速查图</text>

      <rect x="20" y="48" width="175" height="66" rx="9" fill="var(--surface-warm)" stroke="#D97706" stroke-width="1.8"/>
      <text x="107" y="69" text-anchor="middle" font-size="12.5" font-weight="800" fill="#D97706">① BEFORE 触发器</text>
      <text x="107" y="87" text-anchor="middle" font-size="10.5" fill="var(--text)">✅ 可修改 NEW 字段值</text>
      <text x="107" y="103" text-anchor="middle" font-size="10.5" fill="#DC2626">✅ RETURN NULL 可拦截操作!</text>

      <text x="206" y="85" font-size="18" fill="var(--primary)">→</text>

      <rect x="226" y="54" width="140" height="54" rx="9" fill="#2563EB"/>
      <text x="296" y="77" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">真正写入数据库</text>
      <text x="296" y="96" text-anchor="middle" font-size="10.5" fill="#DBEAFE">INSERT / UPDATE / DELETE</text>

      <text x="377" y="85" font-size="18" fill="var(--primary)">→</text>

      <rect x="398" y="48" width="182" height="66" rx="9" fill="var(--surface-green)" stroke="#059669" stroke-width="1.8"/>
      <text x="489" y="69" text-anchor="middle" font-size="12.5" font-weight="800" fill="#059669">② AFTER 触发器</text>
      <text x="489" y="87" text-anchor="middle" font-size="10.5" fill="var(--text)">✅ 适合写审计日志/汇总表</text>
      <text x="489" y="103" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">❌ 不能再改 NEW 或拦截</text>

      <rect x="20" y="126" width="560" height="38" rx="8" fill="var(--surface-2)"/>
      <text x="300" y="149" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text)">TG_OP 速记：INSERT → <tspan fill="#059669">NEW有效 / OLD=NULL</tspan> ｜ DELETE → <tspan fill="#DC2626">OLD有效 / NEW=NULL</tspan> ｜ UPDATE → 两者都有效</text>
    </svg>`,

    permHierarchy: `<svg viewBox="0 0 600 155" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="584" height="138" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="30" text-anchor="middle" font-size="13.5" font-weight="800" fill="#7C3AED">PostgreSQL 三级权限层级（简答 #2 必背：三道门缺一不可！）</text>

      <rect x="24" y="48" width="166" height="78" rx="10" fill="var(--surface-blue)" stroke="#2563EB" stroke-width="1.8"/>
      <text x="107" y="70" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2563EB">第 1 门：数据库级</text>
      <text x="107" y="90" text-anchor="middle" font-size="11" font-family="monospace" font-weight="800" fill="var(--text)">LOGIN + CONNECT</text>
      <text x="107" y="110" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">类比：进小区大门</text>

      <text x="200" y="91" font-size="18" fill="#7C3AED">→</text>

      <rect x="218" y="48" width="166" height="78" rx="10" fill="var(--purple-soft)" stroke="#7C3AED" stroke-width="1.8"/>
      <text x="301" y="70" text-anchor="middle" font-size="12.5" font-weight="800" fill="#7C3AED">第 2 门：模式级 Schema</text>
      <text x="301" y="90" text-anchor="middle" font-size="11" font-family="monospace" font-weight="800" fill="var(--text)">USAGE / CREATE</text>
      <text x="301" y="110" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">类比：进某栋单元楼</text>

      <text x="394" y="91" font-size="18" fill="#7C3AED">→</text>

      <rect x="412" y="48" width="166" height="78" rx="10" fill="var(--surface-green)" stroke="#059669" stroke-width="1.8"/>
      <text x="495" y="70" text-anchor="middle" font-size="12.5" font-weight="800" fill="#059669">第 3 门：表对象级</text>
      <text x="495" y="90" text-anchor="middle" font-size="10.5" font-family="monospace" font-weight="800" fill="var(--text)">SELECT/INSERT/UPDATE</text>
      <text x="495" y="110" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">类比：开自家房间门拿东西</text>
    </svg>`
  };

  window.ExamSprint.registerCourse({
    id: 'pg-2026',
    name: 'PostgreSQL 数据库（期末速通）',
    shortName: 'PostgreSQL 数据库',
    subtitle: '零基础 3–5 天冲刺版 · 45 道选择题 + 30 道可运行 SQL 编程题 + 12 道简答题（含 3 张 ER 图）',
    badge: '45选择 · 30道SQL · 12简答 · 真PG运行',
    uiLabels: {
      labIcon: '🗄️',
      labTab: 'SQL室',
      quizSub: '📝 45道选择',
      essaySub: '🗣️ 12道简答',
      essayTitle: '🗣️ PostgreSQL 必背 12 道简答题（含 3 道 ER 图转关系模式）'
    },

    scoreBreakdown: [
      { title: '📝 45 道官方选择题', score: '90 分题库', badgeClass: 'badge-warn', desc: 'NULL、执行顺序、JOIN、视图/物化视图、函数/过程、触发器、事务隔离', tab: 'practice' },
      { title: '🗄️ 30 道 SQL 编程室', score: '真 PG 运行', badgeClass: 'badge-danger', desc: '内置网上书店 4 张表 + 真 PostgreSQL (PGlite) 实时执行与结果表预览', tab: 'labs' },
      { title: '🗣️ 12 道必背简答', score: '含 3 张 ER 图', badgeClass: 'badge-ok', desc: 'A 书店 / B 医院 / C 图书馆 ER 转关系模式 + ACID/权限/触发器挖空背', tab: 'practice' },
      { title: '📖 7 讲零基础图解', score: '6 张 SVG 图', badgeClass: '', desc: '把执行顺序、LEFT JOIN、触发器、事务隔离全画成高清图解', tab: 'lessons' }
    ],

    tips: [
      {
        style: 'analogy',
        title: '🗄️ 零基础学 SQL 秘诀：先记住「网上书店 4 张表」，30 道编程题全围着它转！',
        text: '<code>customer</code>（顾客）、<code>book</code>（图书）、<code>orders</code>（订单）、<code>order_item</code>（订单明细）。去「🗄️ SQL室」直接运行真实 PostgreSQL，每跑一条 SQL 立刻看到真实的查询结果表格！'
      },
      {
        style: 'exam',
        title: '🔥 三套 ER 图（A 书店 / B 医院 / C 图书馆）其实就两条转换铁律！',
        text: '① <strong>1:N 联系</strong>：把「1」方的主键塞进「N」方当外键；② <strong>M:N 联系</strong>：必须<strong>单独拆出一张新表</strong>，把双方主键拿来做外键/复合主键，再把联系上的属性（数量/就诊日期/借书日期）放进去！'
      }
    ],

    sprintPlan: [
      { day: 'Day 1', tag: '表与查询', title: '看懂第 1–2 讲 + 刷选择 1–20 + 跑 SQL 第 1–10 题', desc: '掌握 4 张表结构、数据类型(NUMERIC/SERIAL/IDENTITY)、NULL、执行顺序与 LEFT JOIN/GROUP BY。', tab: 'lessons', target: 'pg1', lessons: ['pg1', 'pg2'] },
      { day: 'Day 2', tag: 'DML与子查询', title: '看懂第 3–4 讲 + 刷选择 21–35 + 跑 SQL 第 11–19、23–29 题', desc: 'RETURNING、ON CONFLICT、CASE WHEN、EXTRACT、视图/物化视图、EXISTS/NOT EXISTS。', tab: 'labs', target: 'sql30', lessons: ['pg3', 'pg4'] },
      { day: 'Day 3', tag: '进阶大杀器', title: '看懂第 5–7 讲 + 刷选择 36–45 + 跑 SQL 第 20–22、30 题', desc: 'plpgsql 函数 vs 存储过程、BEFORE/AFTER 触发器、事务 ACID 与隔离级别、三级权限与索引。', tab: 'lessons', target: 'pg5', lessons: ['pg5', 'pg6', 'pg7'] },
      { day: 'Day 4', tag: '全通关', title: '清空 45 题错题本 + 挖空背熟 12 道简答（含 3 张 ER 图）', desc: '把 3 张 ER 图转关系模式默写一遍，考前过一遍速记小抄，稳过！', tab: 'practice', target: 'essay', checkType: 'mastery' }
    ],

    labs: [
      { id: 'sql30', shortTitle: '🏆 30道SQL编程实操' },
      { id: 'sandbox', shortTitle: '⚡ 自由 PostgreSQL 沙盒' }
    ],

    // ================= 7 讲零基础保姆级精讲 =================
    lessons: [
      {
        id: 'pg1',
        title: '第 1 讲：零基础看懂 4 张表、ER 图与数据约束',
        summary: '表/行/列/PK/FK 大白话、网上书店 4 表真实数据快照、建表语法逐词翻译、3 张 ER 图与 5 大约束',
        scoreHint: '零基础地基 + 3道ER简答',
        blocks: [
          { type: 'heading', text: '0. 零基础 2 分钟入门：表、行、列、主键、外键到底是什么？' },
          {
            type: 'callout', style: 'analogy',
            title: '🌱 先忘掉专业术语：把数据库想象成 1 个装着 4 张 Excel 工作表的文件夹！',
            text: '• <strong>表（Table）</strong> = 1 张 Excel 表（如顾客表 <code>customer</code>、订单表 <code>orders</code>）。<br>• <strong>列（Column / 字段）</strong> = 表头名称（如 <code>cust_name</code> 姓名、<code>price</code> 单价）。<br>• <strong>行（Row / 记录）</strong> = 表格里的 1 条具体数据（如「C001 张三」就是 1 行）。<br>• <strong>{{主键}}（PK）</strong> = 每行独一无二的「身份证号」（绝不重复、绝不能为空，如 <code>cust_id</code>）。<br>• <strong>{{外键}}（FK）</strong> = 用来把两张表挂钩的「对方身份证号」（如订单表里填上 <code>cust_id = \'C001\'</code>，就知道这单是张三下的！）。'
          },
          {
            type: 'table',
            headers: ['表名（小名）', '每行代表什么', '真实数据样例（30 道 SQL 题全用这套数据！）', '主键 / 外键'],
            rows: [
              ['<code>customer</code> (<code>c</code>)', '1 位顾客（共 5 人）', 'C001 张三(思明区)、C002 李四(思明区)、C003 王五(湖里区)、C004 赵六(集美区)、<strong>C005 陈七(未下单!)</strong>', 'PK: <code>cust_id</code>'],
              ['<code>book</code> (<code>b</code>)', '1 本图书（共 6 本）', 'PostgreSQL实战(89)、数据库系统概论(68)、CSAPP(139)、Python(79.5)、算法导论(128)、<strong>SQL必知必会(49·未售出!)</strong>', 'PK: <code>isbn</code>'],
              ['<code>orders</code> (<code>o</code>)', '1 笔订单（共 5 单）', '0001(3月·246元·C001)、0002(3月·136元·C001)、0003(4月·168.5元·C002)、0004(3月·79.5元·C003)、0005(5月·128元·C004)', 'PK: <code>order_id</code><br>FK: <code>cust_id</code>→customer'],
              ['<code>order_item</code> (<code>oi</code>)', '订单里的某本书（共 7 行）', '0001买2本PG实战+1本概论；0002买2本概论；0003买1本PG+1本Python；0004买1本Python；0005买1本算法导论', '复合PK: <code>(order_id, isbn)</code><br>双FK→orders & book']
            ]
          },
          {
            type: 'code',
            code: '-- 逐词看懂一条真实的建表语句（CREATE TABLE）：\nCREATE TABLE orders (\n    order_id   VARCHAR(12)  PRIMARY KEY,               -- 订单号：最长12字字符串，主键(唯一且非空)\n    order_time TIMESTAMPTZ,                            -- 下单时间：带时区的时间戳\n    total      NUMERIC(10,2) CHECK (total >= 0),       -- 金额：精确小数(共10位含2位小数)，检查必须>=0\n    cust_id    VARCHAR(10)  REFERENCES customer(cust_id) -- 外键：必须存在于 customer 表的 cust_id 中！\n);'
          },
          { type: 'heading', text: '1. 三套必考 ER 图转关系模式（1:N 加外键，M:N 拆新表）' },
          { type: 'svg', title: 'A卷 · 网上书店 ER 图（4 张核心业务表全景）', svg: SVG.erBookstore },
          { type: 'svg', title: 'B卷（医院门诊）与 C卷（图书馆借阅）ER 图一图秒背', svg: SVG.erHospitalLib },
          { type: 'heading', text: '2. 数据类型与 5 大约束（选择必考！）' },
          {
            type: 'list',
            items: [
              '<strong>存金额首选 {{NUMERIC}}：</strong>如 <code>NUMERIC(8,2)</code>（总长 8 位、小数 2 位），定点数绝对精确，不会像 <code>FLOAT</code> 出现 <code>0.1+0.2=0.300000004</code> 的误差！<code>TIMESTAMP</code> 是时间类型，不是数值类型。',
              '<strong>自增列 {{SERIAL}} vs {{IDENTITY}}：</strong>不用自己手填 1,2,3 编号！<code>SERIAL</code> 本质是「自动创建的序列(SEQUENCE) + 默认值」；<code>GENERATED ALWAYS AS IDENTITY</code> 是 <strong>SQL 标准</strong>，与表强绑定，删表自动清理。',
              '<strong>{{主键}} PK vs 唯一约束 UNIQUE（简答 #3）：</strong>主键 = 唯一 + 非空（每表只能 1 个，可由多列组成{{复合主键}}如 <code>(order_id, isbn)</code>）；<code>UNIQUE</code> 允许 NULL，且每表可以有多个！',
              '<strong>{{CHECK}} 约束：</strong>给数据加安检规则，限制列值必须满足条件（如 <code>price >= 0</code>）。',
              '<strong>{{外键}} 3 种删除策略（简答 #11 + 选择 16/29/43）：</strong>删掉顾客表里的「张三」时，订单表里张三的订单怎么办？<br>• <code>ON DELETE CASCADE</code>（级联删）：连坐！把张三的订单一并删掉；<br>• <code>ON DELETE RESTRICT</code>（拒绝删）：拦截！只要张三还有订单就不准删张三；<br>• <code>ON DELETE SET NULL</code>（置空）：保留订单，但把订单里的 <code>cust_id</code> 清成 NULL。'
            ]
          }
        ]
      },
      {
        id: 'pg2',
        title: '第 2 讲：SQL 英文词典、执行顺序、NULL 与关系代数',
        summary: '每个 SQL 关键词人话翻译、6步互动执行演示、WHERE vs HAVING、NULL 陷阱、COUNT(*) vs COUNT(列)、关系代数',
        scoreHint: '写 SQL 必会地基 + 12道选择',
        blocks: [
          { type: 'heading', text: '1. 零基础 SQL 英文词典：背完这 10 个词就能看懂 90% 的题！' },
          {
            type: 'table',
            headers: ['SQL 关键词', '大白话含义', '最简例句（直接照着套）'],
            rows: [
              ['<code>SELECT</code>', '你要查/显示<strong>哪几列</strong>（<code>*</code> 代表全部列）', '<code>SELECT book_name, price</code>'],
              ['<code>FROM</code>', '去<strong>哪张表</strong>里查', '<code>FROM book</code>'],
              ['<code>WHERE</code>', '按什么条件<strong>筛选行</strong>（分堆之前筛）', '<code>WHERE price BETWEEN 60 AND 100</code>'],
              ['<code>LIKE</code>', '模糊匹配文字（<code>%</code> 匹配任意多字）', '<code>WHERE author LIKE \'王%\'</code>（姓王）｜<code>\'%思明区%\'</code>（包含）'],
              ['<code>AS</code>', '给列或表起个<strong>小名（别名）</strong>', '<code>SUM(total) AS total_spent</code>'],
              ['<code>{{GROUP BY}}</code>', '按某列把行<strong>分堆</strong>，再统计每堆的 COUNT/SUM/AVG', '<code>GROUP BY cust_id</code>'],
              ['<code>{{HAVING}}</code>', '分完堆之后，<strong>筛选统计结果</strong>（可写 SUM/COUNT）', '<code>HAVING SUM(total) >= 200</code>'],
              ['<code>ORDER BY</code>', '排序（<code>ASC</code> 升序默认，<code>DESC</code> 降序从大到小）', '<code>ORDER BY price DESC</code>'],
              ['<code>LIMIT</code>', '最后只取<strong>前几行</strong>', '<code>LIMIT 3</code>（取前 3 名）'],
              ['<code>INSERT / UPDATE / DELETE</code>', '增（插新行）/ 改（<code>SET 列=新值</code>）/ 删（千万别忘写 <code>WHERE</code>!）', '<code>UPDATE book SET price = price + 5 WHERE isbn = ...;</code>']
            ]
          },
          { type: 'heading', text: '2. SQL 真正的执行顺序（互动演示：点一步看数据怎么变！）' },
          { type: 'svg', title: 'SQL 真正的逻辑执行顺序（背死这 7 步，秒杀 6 道选择题！）', svg: SVG.sqlOrder },
          { type: 'widget', widget: 'sqlFlowWidget' },
          {
            type: 'callout', style: 'exam',
            title: '🎯 一句话分清 WHERE 和 HAVING（考试最爱考！）',
            text: '• <strong><code>WHERE</code></strong>：在分堆（<code>GROUP BY</code>）<strong>之前</strong>过滤每一条原始行 → <strong>绝不能写 <code>SUM/COUNT/AVG</code></strong>，也不能用 <code>SELECT</code> 里起的列别名！<br>• <strong><code>HAVING</code></strong>：在分堆（<code>GROUP BY</code>）<strong>之后</strong>过滤整堆的统计值 → 专门用来写 <code>HAVING COUNT(*) >= 2</code> 或 <code>HAVING SUM(total) >= 200</code>！'
          },
          { type: 'heading', text: '3. NULL 与聚合函数 4 大铁律' },
          {
            type: 'list',
            items: [
              '<strong>{{NULL}} 不是 0 也不是空字符串，它代表「未知」！</strong>所以 <code>NULL = NULL</code> 和 <code>\'ABC\' != NULL</code> 结果都不是 TRUE，判断 NULL 必须写 <strong><code>IS NULL</code> / <code>IS NOT NULL</code></strong>！',
              '<strong><code>COUNT(*)</code> vs <code>COUNT(列名)</code>：</strong><code>COUNT(*)</code> 数所有行（就算整行是 NULL 也算 1 行）；<code>COUNT(列名)</code> <strong>跳过 NULL 不数</strong>！',
              '<strong><code>{{GROUP BY}}</code> 铁律（选择 12/37 必考）：</strong>用了 <code>GROUP BY</code> 后，<code>SELECT</code> 里出现的普通列<strong>必须全部写在 <code>GROUP BY</code> 里</strong>，否则必须包在聚合函数（<code>COUNT/SUM/AVG</code>）里，不然 PostgreSQL 直接报错！',
              '<strong><code>SELECT DISTINCT author, price</code>：</strong>对两列的<strong>整个组合</strong>去重（返回所有不同组合）。'
            ]
          },
          { type: 'heading', text: '4. 关系代数 3 个必背符号' },
          {
            type: 'list',
            items: [
              '<strong>投影（<code>π</code>）：</strong>挑「列」（纵向切，对应 <code>SELECT 列名</code>）。巧记：π 像两根竖腿 → 切<strong>列</strong>！',
              '<strong>选择（<code>σ</code>）：</strong>挑「满足条件的行」（横向切，对应 <code>WHERE</code>）。',
              '<strong>笛卡尔积（<code>R × S</code>）：</strong>R 有 m 行、S 有 n 行，结果有 <strong><code>m × n</code></strong> 行！'
            ]
          }
        ]
      },
      {
        id: 'pg3',
        title: '第 3 讲：多表 JOIN 拼表拆解、子查询与 EXISTS',
        summary: '表别名 c/o/oi 是啥、INNER vs LEFT JOIN 真实行演变、COALESCE 防 NULL、标量子查询与 EXISTS',
        scoreHint: 'SQL 编程题半壁江山！',
        blocks: [
          { type: 'heading', text: '1. 零基础秒懂 {{JOIN}}：为什么写 c.cust_id？两张表到底怎么拼？' },
          {
            type: 'callout', style: 'analogy',
            title: '🧩 先看懂两个最让小白懵逼的写法：表别名 & ON 条件',
            text: '• <strong><code>FROM customer c</code></strong>：给 <code>customer</code> 起个单字母小名 <code>c</code>，省得每次打全名！<code>c.cust_id</code> 就是「顾客表里的 cust_id」，<code>o.cust_id</code> 就是「订单表里的 cust_id」。<br>• <strong><code>ON c.cust_id = o.cust_id</code></strong>：告诉数据库「用哪两列当胶水把两张表粘在一起」——把顾客编号相同的两行横向拼成一行！'
          },
          { type: 'svg', title: '三种核心 JOIN 维恩对比图', svg: SVG.joinVenn },
          {
            type: 'table',
            headers: ['拿「C005 陈七（没下过单）」做实验', 'INNER JOIN 结果', 'LEFT JOIN 结果（必考！）'],
            rows: [
              ['拼表后陈七还在不在？', '❌ 直接被<strong>丢掉</strong>（右表找不到匹配订单）', '✅ <strong>保留陈七</strong>，右表 <code>o.order_id / o.total</code> 自动补 <code>NULL</code>'],
              ['用 <code>COUNT(*)</code> 数订单数', '查不到陈七', '❌ <strong>踩坑！错算成 1</strong>（因为陈七那一行存在，虽然右边是 NULL）'],
              ['用 <code>COUNT(o.order_id)</code> 数订单数', '查不到陈七', '✅ <strong>正确算出 0</strong>（<code>COUNT(列)</code> 自动忽略 NULL！）'],
              ['用 <code>SUM(o.total)</code> 算消费总额', '查不到陈七', '⚠️ 算出 <code>NULL</code> → 必须套 <strong><code>{{COALESCE}}(SUM(o.total), 0)</code></strong> 变成 <strong>0</strong>！']
            ]
          },
          {
            type: 'callout', style: 'trap',
            title: '⚠️ 编程第 2、4、11、16 题万能公式（凡见「无订单/未售出显示 0」直接照套！）',
            text: '① <strong>要全部保留的表放左边</strong>，用 <code>LEFT JOIN</code> 连右表；<br>② 算<strong>个数</strong>永远写 <code>COUNT(右表主键)</code>，绝不写 <code>COUNT(*)</code>；<br>③ 算<strong>总和</strong>永远套一层 <code>COALESCE(SUM(...), 0)</code>；<br>④ <code>GROUP BY</code> 必须把左表主键和姓名都写上（<code>GROUP BY c.cust_id, c.cust_name</code>）。'
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 4 题示例：查每位客户姓名和订单数（无订单显示 0）\nSELECT c.cust_name, COUNT(o.order_id) AS order_count\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY order_count DESC;'
          },
          { type: 'heading', text: '2. 子查询（套娃查询）与 {{EXISTS}} / NOT EXISTS（SQL 第 10、18、25、27、28 题！）' },
          {
            type: 'list',
            items: [
              '<strong>标量子查询（先算 1 个数，再拿去比大小）：</strong>比如「找高于平均金额的订单」，括号里先算出全店均价 <code>(SELECT AVG(total) FROM orders)</code>，外层再写 <code>WHERE total > (...)</code>（第 10、18 题）。',
              '<strong>多层 <code>IN</code> 子查询（从最里层往外剥洋葱）：</strong>比如查买过《PG实战》的客户（第 28 题）：① 先去 <code>order_item</code> 查包含该书的 <code>order_id</code> → ② 再去 <code>orders</code> 查这些订单属于哪些 <code>cust_id</code> → ③ 最后去 <code>customer</code> 查姓名电话！',
              '<strong><code>{{EXISTS}}</code> / <code>NOT EXISTS</code> 相关子查询（第 25、27 题）：</strong>把外层 <code>customer c</code> 的每一位顾客逐个拎进括号里问一句：「去 <code>orders o</code> 里找有没有 <code>o.cust_id = c.cust_id</code> 的行？」——找得到至少 1 行 <code>EXISTS</code> 为真，一行都找不到 <code>NOT EXISTS</code> 为真！'
            ]
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 27 题示例：用 NOT EXISTS 找出从未下过单的客户（结果应为 C005 陈七）\nSELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (\n    SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id\n);'
          }
        ]
      },
      {
        id: 'pg4',
        title: '第 4 讲：PostgreSQL 特色 DML、视图与物化视图',
        summary: 'RETURNING 子句、ON CONFLICT (UPSERT)、CASE WHEN、EXTRACT、普通视图 vs 物化视图',
        scoreHint: '6道选择 + 简答12 + 多道SQL',
        blocks: [
          { type: 'heading', text: '1. PostgreSQL 考试最爱的 4 个语法糖' },
          {
            type: 'list',
            items: [
              '<strong><code>{{RETURNING}}</code> 子句：</strong>只能搭配 <strong><code>INSERT</code>、<code>UPDATE</code>、<code>DELETE</code></strong>（绝对不能搭配 <code>SELECT</code>！），能直接把刚插入、刚改完或刚删掉的行返回给你看！',
              '<strong><code>{{ON CONFLICT}}</code>（冲突更新）：</strong>插入数据时若主键/唯一键冲突，自动转为 <code>DO UPDATE SET ...</code>（见编程第 7 题）。',
              '<strong><code>CASE WHEN ... THEN ... ELSE ... END</code>：</strong>SQL 里的 <code>if-elif-else</code>，用来打等级标签（大额/中额/小额，高端/中端/入门）。',
              '<strong><code>EXTRACT(MONTH FROM order_time)</code>：</strong>从时间戳里精准抠出月份（编程第 17 题）。'
            ]
          },
          { type: 'heading', text: '2. 普通视图 vs 物化视图（简答 #12 + 选择 2/3/38）' },
          {
            type: 'table',
            headers: ['对比维度', '{{视图}} (VIEW)', '{{物化视图}} (MATERIALIZED VIEW)'],
            rows: [
              ['数据存储方式', '<strong>不物理存储数据</strong>，只存一条 SQL 定义，每次查询实时重算', '<strong>把查询结果物理存储在磁盘上</strong>，像一张快照表'],
              ['数据实时性', '始终反映基表最新数据', '⚠️ <strong>不会随基表自动更新！</strong>必须手工执行 <code>REFRESH MATERIALIZED VIEW</code>'],
              ['优点与用途', '简化复杂查询、隐藏敏感列、提供逻辑独立性（⚠️ <strong>不提高写入速度</strong>）', '跳过重复复杂计算，<strong>查询速度极快</strong>']
            ]
          }
        ]
      },
      {
        id: 'pg5',
        title: '第 5 讲：函数 FUNCTION vs 存储过程 PROCEDURE',
        summary: 'SELECT vs CALL 调用、事务控制 COMMIT/ROLLBACK、sql 内联优化 vs plpgsql 流程控制（SQL 第 20/21 题）',
        scoreHint: '4道选择 + 简答8 + 2道SQL',
        blocks: [
          {
            type: 'table',
            headers: ['对比项', '函数 ({{FUNCTION}})', '存储过程 ({{PROCEDURE}})'],
            rows: [
              ['返回值', '<strong>必须有返回值</strong>（<code>RETURNS ...</code>）', '<strong>没有返回值</strong>（可用 OUT/INOUT 参数传出）'],
              ['调用方式', '用 <strong><code>SELECT 函数名(...)</code></strong> 调用', '用 <strong><code>CALL 过程名(...)</code></strong> 调用'],
              ['内部事务控制', '❌ <strong>不能</strong>在内部执行 <code>COMMIT / ROLLBACK</code>', '✅ 核心优势：<strong>可以在内部执行 <code>COMMIT / ROLLBACK</code></strong>！']
            ]
          },
          {
            type: 'callout', style: 'exam',
            title: '🎯 LANGUAGE sql vs LANGUAGE plpgsql（选择第 30 题）',
            text: '• <code>LANGUAGE sql</code> 轻量级，PostgreSQL 优化器可以对它进行<strong>内联优化</strong>（把函数体直接嵌进外层 SQL 一起优化）。<br>• <code>LANGUAGE plpgsql</code> 支持 <code>DECLARE</code> 变量、<code>IF/LOOP</code> 分支循环和异常处理（编程第 20、21 题要求用它！）。'
          },
          { type: 'heading', text: '2. 必背 plpgsql 函数模板（逐行中文翻译，第 20/21 题直接套！）' },
          {
            type: 'list',
            items: [
              '<strong>小白看懂这 4 个生词：</strong><code>AS $$ ... $$</code> 就是把函数代码包起来的边界引号；<code>DECLARE</code> 用来先造一个空盒子（变量 <code>v_sales</code>）；<code>SELECT ... INTO v_sales</code> 把查出来的数字塞进盒子；<code>RETURN v_sales</code> 把结果交出去！',
              '<strong>避坑：</strong>变量名加 <code>v_</code>（如 <code>v_sales</code>）、参数名加 <code>p_</code>（如 <code>p_isbn</code>），绝对不会和表里的列名重名报错！'
            ]
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 20 题标准模板（逐行中文注释）：\nCREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR) -- 1.函数名 + 输入参数(书号)\nRETURNS INT AS $$                                          -- 2.声明返回整数，$$ 开始函数体\nDECLARE\n    v_sales INT;                                           -- 3.造一个临时整数盒子存销量\nBEGIN\n    SELECT COALESCE(SUM(buy_num), 0)                       -- 4.统计销量(没卖出时用0代替NULL)\n    INTO v_sales                                           --   把结果装进 v_sales 盒子里\n    FROM order_item\n    WHERE isbn = p_isbn;\n    RETURN v_sales;                                        -- 5.返回盒子里的数字\nEND;\n$$ LANGUAGE plpgsql;                                       -- 6.结束函数体，声明用 plpgsql 语言\n\nSELECT get_book_sales(\'9787115520793\') AS 实战销量, get_book_sales(\'9787115500001\') AS 未售销量;'
          }
        ]
      },
      {
        id: 'pg6',
        title: '第 6 讲：触发器 TRIGGER（BEFORE / AFTER / NEW / OLD）',
        summary: '触发器两步写法、BEFORE 改 NEW 与 RETURN NULL 拦截、AFTER 审计日志、TG_OP（SQL 第 22 题）',
        scoreHint: '选择 5/18/39 + 简答 6/7 + SQL 22',
        blocks: [
          { type: 'svg', title: 'BEFORE vs AFTER 触发器全流程与 NEW/OLD 状态', svg: SVG.triggerFlow },
          {
            type: 'list',
            items: [
              '<strong>大白话理解{{触发器}}：</strong>就像给表装了一个自动监控摄像头——只要有人 <code>INSERT</code> 插一条新订单，数据库立刻自动帮你往审计日志表 <code>audit_log</code> 记一笔（不用你手动再写一次 INSERT）。',
              '<strong>PostgreSQL 写触发器永远分 2 步：</strong>① 先写一个返回 <code>RETURNS TRIGGER</code> 的触发器函数（用 <code>NEW.order_id</code> 拿刚插入那行的订单号）；② 再用 <code>CREATE TRIGGER 名字 AFTER INSERT ON 表 FOR EACH ROW EXECUTE FUNCTION 函数名();</code> 绑定到表上（<code>FOR EACH ROW</code> = 每插 1 行就自动触发 1 次）！',
              '<strong>简答 #6 必背：</strong>在 <code>BEFORE</code> 行级触发器中，<code>RETURN NEW</code> 表示<strong>放行继续执行</strong>（并应用对 NEW 的修改）；<code>RETURN NULL</code> 表示<strong>静默拦截取消</strong>当前这一行的操作！',
              '<strong>简答 #7 必背：</strong>在 <code>INSERT</code> 触发器中，<code>NEW</code> 代表即将/刚刚插入的<strong>新行记录</strong>，而因为插入前不存在旧行，所以 <strong><code>OLD</code> 的值为 <code>NULL</code></strong>！'
            ]
          }
        ]
      },
      {
        id: 'pg7',
        title: '第 7 讲：事务 ACID、隔离级别、三级权限与索引',
        summary: 'BEGIN/COMMIT/ROLLBACK、ACID、RC vs RR 并发对比、三级权限层级、外键索引理由（SQL 第 30 题）',
        scoreHint: '6道选择 + 3道简答 + 索引',
        blocks: [
          { type: 'svg', title: 'PostgreSQL 三级权限层级图（简答 #2 必背）', svg: SVG.permHierarchy },
          { type: 'heading', text: '1. 事务控制与 ACID 四大特性（简答 #4）' },
          {
            type: 'list',
            items: [
              '<strong>三大事务语句：</strong><code>BEGIN</code> 开启事务 → <code>{{COMMIT}}</code> 提交使修改永久生效 → <code>{{ROLLBACK}}</code> 撤销当前事务中所有未提交的操作。',
              '<strong>{{ACID}} 速记：</strong><strong>A 原子性</strong>（要么全做要么全不做）、<strong>C 一致性</strong>（数据从合法状态到合法状态，守恒不破约束）、<strong>I 隔离性</strong>（并发事务互不干扰）、<strong>D 持久性</strong>（一旦提交永久落盘，断电也不丢）。'
            ]
          },
          { type: 'heading', text: '2. READ COMMITTED（默认）vs REPEATABLE READ（简答 #9 + 选择 24/31/44）' },
          {
            type: 'callout', style: 'exam',
            title: '🎯 考场必背对比（另一事务修改同一行并提交后）',
            text: '• <strong><code>{{READ COMMITTED}}</code>（PostgreSQL 默认隔离级别）：</strong>每条 SQL 语句各自拍一张最新快照 → 第 2 次读会看到别人<strong>刚提交的新值</strong>（两次读的结果<strong>不同</strong>，存在不可重复读）。<br>• <strong><code>{{REPEATABLE READ}}</code>（可重复读）：</strong>整个事务开始时拍一张固定快照 → 整个事务期间多次读同一行结果<strong>完全一致</strong>（看不到别人后提交的修改）；且 PostgreSQL 的 RR 基于 MVCC 快照，同时避免了<strong>脏读、不可重复读和幻读</strong>！（但仍可能存在写偏斜异常，需 <code>SERIALIZABLE</code> 才避免所有并发异常）。'
          },
          { type: 'heading', text: '3. {{索引}}（INDEX）与外键建索引理由（SQL 第 30 题必背！）' },
          {
            type: 'list',
            items: [
              '<strong>建索引语法：</strong><code>CREATE INDEX 索引名 ON 表名(列名);</code>（例：<code>CREATE INDEX idx_orders_cust ON orders(cust_id);</code>，默认建 <strong>B-Tree 索引</strong>）。',
              '<strong>为什么给外键 <code>orders.cust_id</code> 建索引？（第 30 题注释踩分 3 点）：</strong><br>① <code>cust_id</code> 是外键，高频用于与 <code>customer</code> 表的 <code>JOIN</code> 连接、按客户 <code>WHERE</code> 筛选和 <code>GROUP BY</code> 分组；<br>② <strong>PostgreSQL 不会自动为外键列创建索引</strong>（只会给主键和 UNIQUE 自动建）；<br>③ 手工建索引可避免全表扫描，同时加速父表删除记录时的外键完整性检查。',
              '<strong>三级权限授权速览（配简答 #2）：</strong><code>GRANT CONNECT ON DATABASE 库名 TO 角色;</code> → <code>GRANT USAGE ON SCHEMA public TO 角色;</code> → <code>GRANT SELECT ON TABLE 表名 TO 角色;</code>（撤权把 <code>GRANT ... TO</code> 换成 <code>REVOKE ... FROM</code>）。'
            ]
          }
        ]
      }
    ],

    // ================= 全部 12 道必考简答题（带 [[关键词]] 挖空背诵） =================
    essays: [
      {
        id: 'pge01',
        title: '简答 1：【ER 图转关系模式】网上书店系统（顾客 1:N 订单 M:N 图书）',
        mnemonic: '1:N 把 1 方主键塞给 N 方当 FK；M:N 单独拆表「订单明细」，合体复合主键 + 带上「数量」！',
        scoringTip: '必须写出 4 个关系模式，并明确标出每个表的 PK 和 FK！',
        answer: '共转换为 4 个关系模式：<br>1. <strong>顾客</strong>(<u>[[顾客编号]]</u> [PK], 姓名, 电话, 地址)<br>2. <strong>图书</strong>(<u>[[书号]]</u> [PK], 书名, 作者, 单价)<br>3. <strong>订单</strong>(<u>[[订单号]]</u> [PK], 下单时间, 总金额, [[顾客编号]] [FK→顾客])<br>4. <strong>订单明细/包含</strong>(<u>[[订单号]] [FK→订单], [[书号]] [FK→图书]</u> [复合PK], [[数量]])'
      },
      {
        id: 'pge02',
        title: '简答 2：简述 PostgreSQL 中「登录数据库 → 访问模式 → 操作表」的三级权限层级',
        mnemonic: '三道门：进库 CONNECT → 进模式 USAGE → 操表 SELECT/INSERT/UPDATE/DELETE，缺一不可！',
        scoringTip: '按从大到小三级写清权限关键字（LOGIN/CONNECT、USAGE、表级 DML 权限）。',
        answer: 'PostgreSQL 采用严格的三级权限控制，访问表数据必须逐级通过：<br>1. <strong>[[数据库级]]</strong>：角色首先需具有 [[LOGIN]] 权限登录实例，并具备目标数据库的 [[CONNECT]] 权限才能连入数据库。<br>2. <strong>[[模式（Schema）级]]</strong>：需具备目标模式（如 public）的 [[USAGE]] 权限才能“看见并进入”模式内的对象（新建对象还需 [[CREATE]] 权限）。<br>3. <strong>[[表对象级]]</strong>：需具备具体表的 [[SELECT]]、[[INSERT]]、[[UPDATE]]、[[DELETE]] 等操作权限才能读写数据。'
      },
      {
        id: 'pge03',
        title: '简答 3：PRIMARY KEY（主键）和 UNIQUE（唯一）约束有什么区别？',
        mnemonic: '记住三点区别：能否 NULL、每表个数、实体标识作用！',
        scoringTip: '非空性 + 个数限制 + NULL 行为这三点写全即满分。',
        answer: '1. <strong>是否允许 NULL</strong>：[[PRIMARY KEY]] 自动隐含 [[NOT NULL]]，绝对不允许为空；[[UNIQUE]] 列[[允许为 NULL]]（PostgreSQL 默认允许多个 NULL）。<br>2. <strong>每表数量限制</strong>：一张表最多只能有 [[1 个]] PRIMARY KEY（可为复合主键）；但可以有[[多个]] UNIQUE 约束。<br>3. <strong>语义作用</strong>：PRIMARY KEY 用于唯一标识表中的每一行实体并常被外键引用；UNIQUE 仅用于保证某列或列组合的值不重复。'
      },
      {
        id: 'pge04',
        title: '简答 4：请简述事务的 ACID 四大特性',
        mnemonic: '原子全或无、一致守规则、隔离不打架、持久永落盘！',
        scoringTip: '四个英文首字母及中文名称与定义一一对应。',
        answer: '1. <strong>[[原子性（Atomicity）]]</strong>：事务是不可分割的最小工作单元，内部所有操作[[要么全部执行成功，要么全部回滚不执行]]。<br>2. <strong>[[一致性（Consistency）]]</strong>：事务执行前后，数据库必须从一个[[合法一致的状态]]转换到另一个合法一致的状态，不破坏主键、外键、CHECK 等完整性约束。<br>3. <strong>[[隔离性（Isolation）]]</strong>：多个并发执行的事务之间[[相互隔离、互不干扰]]，中间状态对其他事务不可见。<br>4. <strong>[[持久性（Durability）]]</strong>：事务一旦 [[COMMIT 提交]]，对数据库的修改就[[永久保存]]，即使系统宕机断电也不会丢失。'
      },
      {
        id: 'pge05',
        title: '简答 5：【ER 图转关系模式】医院门诊系统（医生 M:N 病人，联系「接诊」）',
        mnemonic: 'M:N 拆出第三张表「接诊」，放入双方主键作外键，再加上「就诊日期、诊断结果」！',
        scoringTip: '3 个关系模式，接诊表标清两个 FK 与复合 PK。',
        answer: '共转换为 3 个关系模式：<br>1. <strong>医生</strong>(<u>[[医生号]]</u> [PK], 姓名, 科室)<br>2. <strong>病人</strong>(<u>[[病人号]]</u> [PK], 姓名, 电话)<br>3. <strong>接诊</strong>(<u>[[医生号]] [FK→医生], [[病人号]] [FK→病人], [[就诊日期]]</u> [复合PK], [[诊断结果]])<br><span class="muted">（注：若不考虑复诊，复合主键也可写为 (医生号, 病人号)）</span>'
      },
      {
        id: 'pge06',
        title: '简答 6：BEFORE 触发器的 RETURN NULL 和 RETURN NEW 分别有什么作用？',
        mnemonic: 'RETURN NEW = 放行（带着修改后的新数据继续执行）；RETURN NULL = 拦截取消！',
        scoringTip: '写清“放行并应用修改”与“阻止/跳过当前行操作且不报错”。',
        answer: '在行级 BEFORE 触发器（如 BEFORE INSERT / UPDATE）中：<br>• <strong>[[RETURN NEW]]</strong>：表示允许本次操作[[继续执行]]，并将（可能已被触发器修改过的）[[NEW 记录]]真正写入表中。<br>• <strong>[[RETURN NULL]]</strong>：表示[[拦截并取消]]当前这一行的操作（跳过写入，不抛出异常），但不会影响同一条 SQL 中其他行的处理。'
      },
      {
        id: 'pge07',
        title: '简答 7：在 PostgreSQL 的 INSERT 触发器中，NEW 和 OLD 分别代表什么？OLD 是什么值？',
        mnemonic: 'INSERT 只生新行没有旧行：NEW = 新插入的行，OLD = NULL！',
        scoringTip: '直接点明 NEW 的含义和 OLD 为 NULL（未赋值）。',
        answer: '• <strong>[[NEW]]</strong>：代表本次 INSERT 操作即将插入（BEFORE）或刚刚插入（AFTER）的[[新数据行记录]]，可通过 <code>NEW.列名</code> 访问各字段值。<br>• <strong>[[OLD]]</strong>：原本用于代表变更前的旧行记录；但在 [[INSERT]] 场景下插入前不存在旧行，因此 <strong>OLD 为 [[NULL]]</strong>（未赋值）。'
      },
      {
        id: 'pge08',
        title: '简答 8：FUNCTION 和 PROCEDURE 在返回值与调用方式上有什么区别？',
        mnemonic: '函数有返回用 SELECT 调；过程无返回用 CALL 调（还能内部 COMMIT）！',
        scoringTip: '返回值 + 调用关键字 + 可顺带补充事务控制优势。',
        answer: '1. <strong>返回值区别</strong>：[[FUNCTION]] [[必须有返回值]]（通过 <code>RETURNS</code> 声明）；[[PROCEDURE]] [[没有返回值]]（如需传出数据只能使用 OUT/INOUT 参数）。<br>2. <strong>调用方式区别</strong>：FUNCTION 使用 [[SELECT]] 语句调用（可嵌入查询表达式中）；PROCEDURE 必须使用 [[CALL]] 语句单独调用。<br>3. <strong>补充核心差异</strong>：PROCEDURE 支持在内部执行 [[COMMIT / ROLLBACK]] 事务控制，而 FUNCTION 不允许。'
      },
      {
        id: 'pge09',
        title: '简答 9：READ COMMITTED 与 REPEATABLE READ 下，另一事务修改并提交后两次读同一行有何不同？',
        mnemonic: 'RC 读最新快照（两次不同）；RR 锁死事务开始快照（两次完全相同）！',
        scoringTip: '明确写出两种隔离级别各自的两次读取结果差异及原因（语句级快照 vs 事务级快照）。',
        answer: '• <strong>在 [[READ COMMITTED]]（读已提交，PG 默认）下</strong>：每条查询语句都读取最新已提交快照，因此第二次读取会看到另一事务[[新提交的值]]，两次读取结果[[不同]]（存在[[不可重复读]]）。<br>• <strong>在 [[REPEATABLE READ]]（可重复读）下</strong>：整个事务只使用事务开始时的同一份快照，因此第二次读取看到的仍是[[原来的旧值]]，两次读取结果[[完全一致]]（避免了不可重复读）。'
      },
      {
        id: 'pge10',
        title: '简答 10：【ER 图转关系模式】图书馆借阅系统（读者 M:N 图书，联系「借阅」）',
        mnemonic: 'M:N 拆出第三张表「借阅」，放入读者号 FK、书号 FK，加上借书日期与还书日期！',
        scoringTip: '3 个关系模式，借阅表标出两个 FK 和复合 PK。',
        answer: '共转换为 3 个关系模式：<br>1. <strong>读者</strong>(<u>[[读者号]]</u> [PK], 姓名, 类型)<br>2. <strong>图书</strong>(<u>[[书号]]</u> [PK], 书名, 作者)<br>3. <strong>借阅</strong>(<u>[[读者号]] [FK→读者], [[书号]] [FK→图书], [[借书日期]]</u> [复合PK], [[还书日期]])<br><span class="muted">（注：若不考虑同一读者重借同一本书，复合主键也可写为 (读者号, 书号)）</span>'
      },
      {
        id: 'pge11',
        title: '简答 11：外键的 ON DELETE CASCADE 和 ON DELETE RESTRICT 有什么区别？',
        mnemonic: 'CASCADE 连坐一起删；RESTRICT 有人引用就拦住不让删！',
        scoringTip: '对比删除父表记录时对子表的不同处理策略。',
        answer: '当删除父表（被引用的主表）中的某一行时：<br>• <strong>[[ON DELETE CASCADE]]（级联删除）</strong>：数据库会自动将子表中所有外键引用该父行的[[相关记录一并删除]]。<br>• <strong>[[ON DELETE RESTRICT]]（限制删除）</strong>：如果子表中[[仍存在引用该父行的记录]]，数据库会直接[[拒绝并报错，禁止删除]]该父行。'
      },
      {
        id: 'pge12',
        title: '简答 12：视图（VIEW）和物化视图（MATERIALIZED VIEW）在数据存储方式上有什么区别？',
        mnemonic: '普通视图只存 SQL 不存数据（实时算）；物化视图物理存结果（快但需手动 REFRESH）！',
        scoringTip: '是否物理存储 + 查询机制 + 更新方式三点写清即满分。',
        answer: '• <strong>[[普通视图（VIEW）]]</strong>：[[不物理存储数据]]，只保存一条 SELECT 查询语句的定义；每次查询视图时都会[[实时执行底层 SQL]] 从基表获取最新数据。<br>• <strong>[[物化视图（MATERIALIZED VIEW）]]</strong>：会将查询结果[[物理存储]]在磁盘中占用空间，查询时直接读预存结果速度更快，但数据[[不会随基表自动更新]]，需要执行 [[REFRESH MATERIALIZED VIEW]] 手动刷新。'
      }
    ],

    // ================= 考前 10 分钟速记小抄 =================
    cheatsheet: [
      {
        title: '⚡ 1. 网上书店 4 张表字段速查（写 SQL 编程题随时翻）',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>表名</th><th>主键 / 外键</th><th>其余常用字段</th></tr></thead>
          <tbody>
            <tr><td><code>customer</code></td><td><code>cust_id</code> (PK)</td><td><code>cust_name</code>, <code>phone</code>, <code>address</code></td></tr>
            <tr><td><code>book</code></td><td><code>isbn</code> (PK)</td><td><code>book_name</code>, <code>author</code>, <code>price</code></td></tr>
            <tr><td><code>orders</code></td><td><code>order_id</code> (PK), <code>cust_id</code> (FK)</td><td><code>order_time</code>, <code>total</code></td></tr>
            <tr><td><code>order_item</code></td><td><code>(order_id, isbn)</code> (复合PK+FK)</td><td><code>buy_num</code></td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 2. PostgreSQL 考场秒杀 10 条铁律',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>考点</th><th>一句话铁律</th></tr></thead>
          <tbody>
            <tr><td>执行顺序</td><td><code>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</code></td></tr>
            <tr><td>NULL 与 COUNT</td><td>判空用 <code>IS NULL</code>；<code>COUNT(*)</code> 计 NULL，<code>COUNT(列)</code> 不计 NULL</td></tr>
            <tr><td>含 0 统计</td><td><code>LEFT JOIN</code> + <code>COUNT(右表列)</code> + <code>COALESCE(SUM(...), 0)</code></td></tr>
            <tr><td>RETURNING</td><td>可用于 <code>INSERT / UPDATE / DELETE</code>，不能用于 <code>SELECT</code></td></tr>
            <tr><td>冲突更新</td><td><code>ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1</code></td></tr>
            <tr><td>金额 / 自增</td><td>金额用 <code>NUMERIC</code>；<code>IDENTITY</code> 是 SQL 标准，<code>SERIAL</code> = 序列+默认值</td></tr>
            <tr><td>函数 vs 过程</td><td>FUNCTION 必返回/<code>SELECT</code> 调/不可 COMMIT；PROCEDURE 无返回/<code>CALL</code> 调/可 COMMIT</td></tr>
            <tr><td>触发器</td><td>BEFORE 可改 NEW / <code>RETURN NULL</code> 拦截；INSERT 时 OLD=NULL，DELETE 时 NEW=NULL</td></tr>
            <tr><td>隔离级别</td><td>PG 默认 <code>READ COMMITTED</code>；<code>REPEATABLE READ</code> 避免脏读+不可重复读+幻读</td></tr>
            <tr><td>关系代数</td><td>投影 <code>π</code>=选列；选择 <code>σ</code>=选行；笛卡尔积 <code>R×S</code>=<code>m×n</code> 行</td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 3. 30 道 SQL 编程题浓缩 6 大万能句型（考前 5 分钟速扫）',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>题型</th><th>直接照抄的万能骨架</th></tr></thead>
          <tbody>
            <tr><td>① 范围/模糊/月份</td><td><code>WHERE price BETWEEN 60 AND 100</code> ｜ <code>LIKE '王%'</code> ｜ <code>EXTRACT(MONTH FROM order_time) = 3</code></td></tr>
            <tr><td>② 含 0 统计（高频）</td><td><code>LEFT JOIN ... GROUP BY 主键, 名称</code> + <code>COUNT(右表主键)</code> / <code>COALESCE(SUM(...), 0)</code></td></tr>
            <tr><td>③ 等级标签</td><td><code>CASE WHEN x &gt;= 150 THEN '大额' WHEN x &gt;= 100 THEN '中额' ELSE '小额' END AS 别名</code></td></tr>
            <tr><td>④ 子查询 / EXISTS</td><td><code>WHERE price &gt; (SELECT AVG(price) FROM book)</code> ｜ <code>WHERE [NOT] EXISTS (SELECT 1 FROM orders o WHERE o.cust_id=c.cust_id)</code></td></tr>
            <tr><td>⑤ 改删回执 / 冲突更新</td><td><code>UPDATE/DELETE ... RETURNING ...</code> ｜ <code>INSERT ... ON CONFLICT (order_id, isbn) DO UPDATE SET ...</code></td></tr>
            <tr><td>⑥ 视图/函数/触发器/索引</td><td><code>CREATE OR REPLACE VIEW v AS ...</code> ｜ <code>RETURNS INT AS $$ ... $$ LANGUAGE plpgsql;</code> ｜ <code>CREATE INDEX idx ON 表(列);</code></td></tr>
          </tbody>
        </table></div>`
      }
    ],

    glossary: [],
    quizzes: []
  });
})();
