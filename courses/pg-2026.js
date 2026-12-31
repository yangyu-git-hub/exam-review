/**
 * PostgreSQL 数据库（2026 期末零基础速通重构版）
 * 100% 严格对齐官方《PostgreSQL 数据库试卷》全题库：
 *   - 网上书店 4 张核心业务表（customer / book / orders / order_item）+ 2 张辅助表（big_orders / audit_log）
 *   - 第一部分：45 道选择题（每题 2 分，共 90 分题库）
 *   - 第二部分：30 道 SQL 编程题（浓缩为 7 套乐高式万能积木，内置真 PostgreSQL 16 运行室）
 *   - 第三部分：12 道简答题（3 道 ER 图转关系模式 + 9 道两两对比核心题）
 * 含：考前 10 分钟手机一屏救命速看、1 小时极简短卡背题舱、100 分全真综合模拟卷、8 张深浅自适应 SVG 图解、3 个零基础交互模拟器
 */
(function () {
  'use strict';

  var SVG = {
    erBookstore: `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="632" height="202" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #122130)">A卷 · 网上书店 ER 图 → 4 张表全景挂钩图（30 道 SQL 编程题 + 简答 #1 全靠它！）</text>

      <rect x="18" y="54" width="128" height="76" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.8"/>
      <text x="82" y="75" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">顾客 customer (c)</text>
      <text x="82" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text, #122130)">🔑 cust_id (PK)</text>
      <text x="82" y="110" text-anchor="middle" font-size="10" fill="var(--text-muted, #6c655d)">cust_name, phone</text>
      <text x="82" y="123" text-anchor="middle" font-size="10" fill="var(--text-muted, #6c655d)">address</text>

      <line x1="146" y1="92" x2="178" y2="92" stroke="var(--svg-blue, #0f7699)" stroke-width="2"/>
      <text x="161" y="83" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-red, #b8332a)">1</text>
      <polygon points="204,70 230,92 204,114 178,92" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="204" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-amber, #b35012)">下单</text>
      <line x1="230" y1="92" x2="262" y2="92" stroke="var(--svg-blue, #0f7699)" stroke-width="2"/>
      <text x="246" y="83" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-red, #b8332a)">N</text>

      <rect x="262" y="54" width="134" height="76" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.8"/>
      <text x="329" y="75" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">订单 orders (o)</text>
      <text x="329" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text, #122130)">🔑 order_id (PK)</text>
      <text x="329" y="110" text-anchor="middle" font-size="10" fill="var(--text-muted, #6c655d)">order_time, total</text>
      <text x="329" y="123" text-anchor="middle" font-size="10.2" font-weight="700" fill="var(--svg-red, #b8332a)">🔗 cust_id (FK→顾客)</text>

      <line x1="396" y1="92" x2="424" y2="92" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/>
      <text x="410" y="83" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-red, #b8332a)">M</text>
      <polygon points="450,70 476,92 450,114 424,92" fill="var(--surface-red, #f8e4e2)" stroke="var(--svg-red, #b8332a)" stroke-width="1.5"/>
      <text x="450" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-red, #b8332a)">包含</text>
      <line x1="450" y1="114" x2="450" y2="136" stroke="var(--svg-red, #b8332a)" stroke-width="1.5"/>
      <rect x="404" y="136" width="92" height="22" rx="11" fill="var(--surface-red, #f8e4e2)" stroke="var(--svg-red, #b8332a)"/>
      <text x="450" y="151" text-anchor="middle" font-size="10" font-weight="800" fill="var(--svg-red, #b8332a)">数量 buy_num</text>

      <line x1="476" y1="92" x2="504" y2="92" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/>
      <text x="490" y="83" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-red, #b8332a)">N</text>

      <rect x="504" y="54" width="118" height="76" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.8"/>
      <text x="563" y="75" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">图书 book (b)</text>
      <text x="563" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text, #122130)">🔑 isbn (PK)</text>
      <text x="563" y="110" text-anchor="middle" font-size="10" fill="var(--text-muted, #6c655d)">book_name, author</text>
      <text x="563" y="123" text-anchor="middle" font-size="10" fill="var(--text-muted, #6c655d)">price (NUMERIC)</text>

      <rect x="18" y="166" width="604" height="30" rx="8" fill="var(--surface-2, #eae4d9)"/>
      <text x="320" y="185" text-anchor="middle" font-size="11.2" font-weight="700" fill="var(--text, #122130)">💡 M:N「包含」独立拆出第 4 张表：<tspan font-weight="800" fill="var(--svg-red, #b8332a)">order_item (oi)</tspan> —— 复合主键 <tspan font-family="monospace">(order_id FK, isbn FK)</tspan> + <tspan font-family="monospace">buy_num</tspan></text>
    </svg>`,

    erHospitalLib: `<svg viewBox="0 0 640 192" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="310" height="184" rx="13" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="159" y="27" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-green, #1d7a5f)">🏥 B卷 · 医院门诊 ER 图（简答 #5）</text>
      <rect x="18" y="48" width="84" height="48" rx="8" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="60" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-blue, #0f7699)">医生</text>
      <text x="60" y="85" text-anchor="middle" font-size="9.5" fill="var(--text-muted, #6c655d)">医生号PK,姓名,科室</text>
      <line x1="102" y1="72" x2="128" y2="72" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/><text x="115" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-red, #b8332a)">M</text>
      <polygon points="159,50 190,72 159,94 128,72" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <text x="159" y="76" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-green, #1d7a5f)">接诊</text>
      <line x1="190" y1="72" x2="216" y2="72" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/><text x="203" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-red, #b8332a)">N</text>
      <rect x="216" y="48" width="84" height="48" rx="8" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.5"/>
      <text x="258" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-blue, #0f7699)">病人</text>
      <text x="258" y="85" text-anchor="middle" font-size="9.5" fill="var(--text-muted, #6c655d)">病人号PK,姓名,电话</text>
      <rect x="18" y="110" width="282" height="64" rx="9" fill="var(--surface-green, #dfeee4)"/>
      <text x="159" y="130" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-green, #1d7a5f)">M:N 拆第 3 张表「接诊」：</text>
      <text x="159" y="148" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--text, #122130)">接诊(医生号FK, 病人号FK, 就诊日期 [复合PK],</text>
      <text x="159" y="164" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--text, #122130)">诊断结果)</text>

      <rect x="326" y="4" width="310" height="184" rx="13" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="481" y="27" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-amber, #b35012)">🏛️ C卷 · 图书馆借阅 ER 图（简答 #10）</text>
      <rect x="340" y="48" width="84" height="48" rx="8" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="382" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-amber, #b35012)">读者</text>
      <text x="382" y="85" text-anchor="middle" font-size="9.5" fill="var(--text-muted, #6c655d)">读者号PK,姓名,类型</text>
      <line x1="424" y1="72" x2="450" y2="72" stroke="var(--svg-amber, #b35012)" stroke-width="2"/><text x="437" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-red, #b8332a)">M</text>
      <polygon points="481,50 512,72 481,94 450,72" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="481" y="76" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-amber, #b35012)">借阅</text>
      <line x1="512" y1="72" x2="538" y2="72" stroke="var(--svg-amber, #b35012)" stroke-width="2"/><text x="525" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-red, #b8332a)">N</text>
      <rect x="538" y="48" width="84" height="48" rx="8" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <text x="580" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-amber, #b35012)">图书</text>
      <text x="580" y="85" text-anchor="middle" font-size="9.5" fill="var(--text-muted, #6c655d)">书号PK,书名,作者</text>
      <rect x="340" y="110" width="282" height="64" rx="9" fill="var(--surface-warm, #f7e4d4)"/>
      <text x="481" y="130" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-amber, #b35012)">M:N 拆第 3 张表「借阅」：</text>
      <text x="481" y="148" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--text, #122130)">借阅(读者号FK, 书号FK, 借书日期 [复合PK],</text>
      <text x="481" y="164" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--text, #122130)">还书日期)</text>
    </svg>`,

    sqlOrder: `<svg viewBox="0 0 640 182" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="632" height="174" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #122130)">SQL 真正的「7 步逻辑执行顺序」（选择第 7、12、13、28、37、40 题全考它！）</text>

      <rect x="16" y="46" width="76" height="50" rx="9" fill="#0f7699"/><text x="54" y="68" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">① FROM</text><text x="54" y="85" text-anchor="middle" font-size="9.5" fill="#e0f2fe">拿表/JOIN</text>
      <text x="97" y="76" font-size="13" fill="var(--text-muted, #6c655d)">→</text>
      <rect x="108" y="46" width="78" height="50" rx="9" fill="#b8332a"/><text x="147" y="68" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">② WHERE</text><text x="147" y="85" text-anchor="middle" font-size="9.5" fill="#fee2e2">筛原始行</text>
      <text x="191" y="76" font-size="13" fill="var(--text-muted, #6c655d)">→</text>
      <rect x="202" y="46" width="82" height="50" rx="9" fill="#b35012"/><text x="243" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">③ GROUP BY</text><text x="243" y="85" text-anchor="middle" font-size="9.5" fill="#ffedd5">按列分堆</text>
      <text x="289" y="76" font-size="13" fill="var(--text-muted, #6c655d)">→</text>
      <rect x="300" y="46" width="78" height="50" rx="9" fill="#6d4c9e"/><text x="339" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">④ HAVING</text><text x="339" y="85" text-anchor="middle" font-size="9.5" fill="#f3e8ff">筛统计堆</text>
      <text x="383" y="76" font-size="13" fill="var(--text-muted, #6c655d)">→</text>
      <rect x="394" y="46" width="78" height="50" rx="9" fill="#1d7a5f"/><text x="433" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">⑤ SELECT</text><text x="433" y="85" text-anchor="middle" font-size="9.5" fill="#d1fae5">挑列+起别名</text>
      <text x="477" y="76" font-size="13" fill="var(--text-muted, #6c655d)">→</text>
      <rect x="488" y="46" width="72" height="50" rx="9" fill="#0284c7"/><text x="524" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">⑥ ORDER</text><text x="524" y="85" text-anchor="middle" font-size="9.5" fill="#e0f2fe">可用别名!</text>
      <text x="564" y="76" font-size="13" fill="var(--text-muted, #6c655d)">→</text>
      <rect x="574" y="46" width="50" height="50" rx="9" fill="#46687a"/><text x="599" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">⑦ LIMIT</text><text x="599" y="85" text-anchor="middle" font-size="9.5" fill="#e2e8f0">最后截</text>

      <rect x="16" y="110" width="608" height="54" rx="9" fill="var(--surface-warm, #f7e4d4)"/>
      <text x="28" y="131" font-size="11.5" font-weight="700" fill="var(--text, #122130)">🔥 一图秒杀 3 大必考坑：① <tspan font-weight="800" fill="var(--svg-red, #b8332a)">WHERE 在 SELECT 之前</tspan> → WHERE 里绝不能用 SELECT 起的列别名（ORDER BY 可以）！</text>
      <text x="28" y="151" font-size="11.5" font-weight="700" fill="var(--text, #122130)">② <tspan font-weight="800" fill="var(--svg-amber, #b35012)">WHERE 筛分堆前的单行</tspan>（禁写 SUM/COUNT），<tspan font-weight="800" fill="var(--svg-green, #1d7a5f)">HAVING 筛分堆后的统计值</tspan>；③ <tspan font-weight="800">LIMIT 永远最后执行</tspan>！</text>
    </svg>`,

    joinVenn: `<svg viewBox="0 0 640 182" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="6" y="6" width="198" height="170" rx="13" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="105" y="29" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-blue, #0f7699)">INNER JOIN 内连接</text>
      <circle cx="84" cy="86" r="35" fill="var(--surface-2, #eae4d9)" stroke="var(--svg-blue, #0f7699)" stroke-width="2"/>
      <circle cx="126" cy="86" r="35" fill="var(--surface-2, #eae4d9)" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/>
      <ellipse cx="105" cy="86" rx="15" ry="28" fill="#0f7699" opacity="0.78"/>
      <text x="105" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text, #122130)">只留两边都匹配上的交集</text>
      <text x="105" y="160" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">无订单陈七直接被踢掉！</text>

      <rect x="221" y="6" width="198" height="170" rx="13" fill="var(--surface, #fdfcf9)" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/>
      <text x="320" y="29" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-green, #1d7a5f)">LEFT JOIN 左连接 ★编程必考</text>
      <circle cx="299" cy="86" r="35" fill="#1d7a5f" opacity="0.55" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/>
      <circle cx="341" cy="86" r="35" fill="none" stroke="var(--svg-blue, #0f7699)" stroke-width="2"/>
      <text x="320" y="142" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">左表全保留，右表无则补 NULL</text>
      <text x="320" y="160" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--svg-red, #b8332a)">必配 COUNT(右主键) + COALESCE</text>

      <rect x="436" y="6" width="198" height="170" rx="13" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="535" y="29" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-amber, #b35012)">FULL OUTER JOIN 全外连接</text>
      <circle cx="514" cy="86" r="35" fill="#b35012" opacity="0.42" stroke="var(--svg-amber, #b35012)" stroke-width="2"/>
      <circle cx="556" cy="86" r="35" fill="#b35012" opacity="0.42" stroke="var(--svg-amber, #b35012)" stroke-width="2"/>
      <text x="535" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text, #122130)">左右两表所有行全部保留</text>
      <text x="535" y="160" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">哪边没配对上就在哪边填 NULL</text>
    </svg>`,

    sql7Blocks: `<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="632" height="242" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #122130)">🧱 零基础降维打击：30 道 SQL 编程题其实只有「7 套乐高万能积木」！</text>

      <rect x="16" y="42" width="196" height="58" rx="9" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.4"/>
      <text x="26" y="61" font-size="11.5" font-weight="800" fill="var(--svg-blue, #0f7699)">① 单表筛选排序（4题：1/6/15/17）</text>
      <text x="26" y="78" font-size="10.2" fill="var(--text, #122130)">BETWEEN 60 AND 100 ｜ LIKE '王%'</text>
      <text x="26" y="92" font-size="10.2" fill="var(--text, #122130)">EXTRACT(MONTH FROM order_time)=3</text>

      <rect x="222" y="42" width="196" height="58" rx="9" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.4"/>
      <text x="232" y="61" font-size="11.5" font-weight="800" fill="var(--svg-amber, #b35012)">② CASE WHEN 分级（2题：8/12）</text>
      <text x="232" y="78" font-size="10.2" fill="var(--text, #122130)">CASE WHEN x&gt;=150 THEN '大额'</text>
      <text x="232" y="92" font-size="10.2" fill="var(--text, #122130)">WHEN x&gt;=100 ... ELSE ... END AS 别名</text>

      <rect x="428" y="42" width="196" height="58" rx="9" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.6"/>
      <text x="438" y="61" font-size="11.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">③ 含0左连接★（4题：2/4/9/16）</text>
      <text x="438" y="78" font-size="10.2" fill="var(--text, #122130)">LEFT JOIN + GROUP BY 主键, 名称</text>
      <text x="438" y="92" font-size="10.2" font-weight="700" fill="var(--svg-red, #b8332a)">COUNT(右主键) / COALESCE(SUM,0)</text>

      <rect x="16" y="110" width="196" height="58" rx="9" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.4"/>
      <text x="26" y="129" font-size="11.5" font-weight="800" fill="var(--svg-blue, #0f7699)">④ 内连接与HAVING（4题：19/23/24/29）</text>
      <text x="26" y="146" font-size="10.2" fill="var(--text, #122130)">四表 JOIN 串糖葫芦 ｜ SUM(数量*单价)</text>
      <text x="26" y="160" font-size="10.2" fill="var(--text, #122130)">GROUP BY ... HAVING SUM/COUNT &gt;= ...</text>

      <rect x="222" y="110" width="196" height="58" rx="9" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.4"/>
      <text x="232" y="129" font-size="11.5" font-weight="800" fill="var(--svg-amber, #b35012)">⑤ 子查询与EXISTS（5题：10/18/25/27/28）</text>
      <text x="232" y="146" font-size="10.2" fill="var(--text, #122130)">&gt; (SELECT AVG(...)) ｜ 三层 IN 剥洋葱</text>
      <text x="232" y="160" font-size="10.2" fill="var(--text, #122130)">WHERE [NOT] EXISTS (SELECT 1 ...)</text>

      <rect x="428" y="110" width="196" height="58" rx="9" fill="var(--surface-red, #f8e4e2)" stroke="var(--svg-red, #b8332a)" stroke-width="1.4"/>
      <text x="438" y="129" font-size="11.5" font-weight="800" fill="var(--svg-red, #b8332a)">⑥ 视图与PG特色写（7题：3/5/7/11/13/14/26）</text>
      <text x="438" y="146" font-size="10.2" fill="var(--text, #122130)">CREATE VIEW v AS ... ｜ RETURNING</text>
      <text x="438" y="160" font-size="10.2" fill="var(--text, #122130)">ON CONFLICT (order_id,isbn) DO UPDATE</text>

      <rect x="16" y="178" width="608" height="54" rx="9" fill="var(--surface-2, #eae4d9)" stroke="var(--svg-slate, #46687a)" stroke-width="1.4"/>
      <text x="28" y="198" font-size="11.8" font-weight="800" fill="var(--svg-slate, #46687a)">⑦ 高阶大题固定壳（4题：20/21 函数 · 22 触发器 · 30 外键索引）—— 背熟 3 个壳直接默写拿满分：</text>
      <text x="28" y="218" font-size="10.8" font-family="monospace" fill="var(--text, #122130)">RETURNS 类型 AS $$ DECLARE v ...; BEGIN SELECT ... INTO v ...; RETURN v; END; $$ LANGUAGE plpgsql;</text>
    </svg>`,

    triggerFlow: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="632" height="182" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #122130)">触发器 BEFORE vs AFTER 全流程 &amp; NEW / OLD 状态速查图</text>

      <rect x="20" y="46" width="188" height="72" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.8"/>
      <text x="114" y="67" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">① BEFORE 触发器（落盘前安检）</text>
      <text x="114" y="86" text-anchor="middle" font-size="10.8" fill="var(--text, #122130)">✅ 可校验或修改 NEW 字段值</text>
      <text x="114" y="104" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--svg-red, #b8332a)">✅ RETURN NULL 静默拦截取消！</text>

      <text x="218" y="87" font-size="18" fill="var(--svg-blue, #0f7699)">→</text>

      <rect x="242" y="54" width="152" height="56" rx="10" fill="#0f7699"/>
      <text x="318" y="78" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">真正写入数据表</text>
      <text x="318" y="97" text-anchor="middle" font-size="10.5" fill="#e0f2fe">INSERT / UPDATE / DELETE</text>

      <text x="404" y="87" font-size="18" fill="var(--svg-blue, #0f7699)">→</text>

      <rect x="428" y="46" width="192" height="72" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.8"/>
      <text x="524" y="67" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">② AFTER 触发器（事后记账）</text>
      <text x="524" y="86" text-anchor="middle" font-size="10.8" fill="var(--text, #122130)">✅ 适合写 audit_log 审计日志/汇总</text>
      <text x="524" y="104" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">❌ 数据已落盘，不能改 NEW/拦截</text>

      <rect x="20" y="132" width="600" height="40" rx="9" fill="var(--surface-2, #eae4d9)"/>
      <text x="320" y="156" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text, #122130)">TG_OP 铁律：INSERT → <tspan fill="var(--svg-green, #1d7a5f)">NEW有新行 / OLD=NULL</tspan> ｜ DELETE → <tspan fill="var(--svg-red, #b8332a)">OLD有旧行 / NEW=NULL</tspan> ｜ UPDATE → NEW和OLD都有效</text>
    </svg>`,

    mvccSnapshot: `<svg viewBox="0 0 640 198" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="632" height="190" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #122130)">📸 一图秒懂事务隔离：READ COMMITTED（默认）vs REPEATABLE READ（简答 #9 必考）</text>

      <rect x="18" y="44" width="296" height="136" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.6"/>
      <text x="166" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">READ COMMITTED 读已提交（PG 默认）</text>
      <text x="30" y="87" font-size="11" fill="var(--text, #122130)">• 快照机制：<tspan font-weight="800">每条 SELECT 语句各自重拍最新快照</tspan></text>
      <text x="30" y="107" font-size="11" fill="var(--text, #122130)">• 第 1 次读：68 元 → 别人改成 80 元并 COMMIT</text>
      <text x="30" y="127" font-size="11" font-weight="800" fill="var(--svg-red, #b8332a)">• 第 2 次读：读到新值 80 元！（两次结果不同）</text>
      <text x="30" y="148" font-size="10.5" fill="var(--text-muted, #6c655d)">• 防住：脏读 ｜ 未防住：不可重复读、幻读</text>
      <text x="30" y="167" font-size="10.5" font-weight="700" fill="var(--svg-blue, #0f7699)">💡 类比：每次抬头都刷新一次股票实时成交大屏</text>

      <rect x="326" y="44" width="296" height="136" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.6"/>
      <text x="474" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">REPEATABLE READ 可重复读（MVCC 强快照）</text>
      <text x="338" y="87" font-size="11" fill="var(--text, #122130)">• 快照机制：<tspan font-weight="800">整个事务只看第一条语句拍下的旧快照</tspan></text>
      <text x="338" y="107" font-size="11" fill="var(--text, #122130)">• 第 1 次读：68 元 → 别人改成 80 元并 COMMIT</text>
      <text x="338" y="127" font-size="11" font-weight="800" fill="var(--svg-green, #1d7a5f)">• 第 2 次读：依然是旧值 68 元！（两次完全一致）</text>
      <text x="338" y="148" font-size="10.5" font-weight="700" fill="var(--svg-red, #b8332a)">• PG 特强：同时避免「脏读 + 不可重复读 + 幻读」！</text>
      <text x="338" y="167" font-size="10.5" fill="var(--text-muted, #6c655d)">（注：仍可能有写偏斜，SERIALIZABLE 才避所有异常）</text>
    </svg>`,

    permHierarchy: `<svg viewBox="0 0 640 162" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="632" height="154" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #122130)">🔐 PostgreSQL 三级权限层级（简答 #2 必背：连闯三道门缺一不可！）</text>

      <rect x="20" y="46" width="178" height="92" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.8"/>
      <text x="109" y="69" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-blue, #0f7699)">第 1 门：数据库级</text>
      <text x="109" y="92" text-anchor="middle" font-size="11.5" font-family="monospace" font-weight="800" fill="var(--text, #122130)">LOGIN + CONNECT</text>
      <text x="109" y="113" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">登录实例 + 连入目标库</text>
      <text x="109" y="129" text-anchor="middle" font-size="10" font-weight="700" fill="var(--svg-blue, #0f7699)">🏠 类比：刷卡进小区大门</text>

      <text x="208" y="96" font-size="18" fill="var(--svg-amber, #b35012)">→</text>

      <rect x="231" y="46" width="178" height="92" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.8"/>
      <text x="320" y="69" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">第 2 门：模式级 Schema</text>
      <text x="320" y="92" text-anchor="middle" font-size="11.5" font-family="monospace" font-weight="800" fill="var(--text, #122130)">USAGE（建表需 CREATE）</text>
      <text x="320" y="113" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">访问 public 等命名空间</text>
      <text x="320" y="129" text-anchor="middle" font-size="10" font-weight="700" fill="var(--svg-amber, #b35012)">🏢 类比：刷卡进某栋单元楼</text>

      <text x="419" y="96" font-size="18" fill="var(--svg-green, #1d7a5f)">→</text>

      <rect x="442" y="46" width="178" height="92" rx="10" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.8"/>
      <text x="531" y="69" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">第 3 门：表对象级</text>
      <text x="531" y="92" text-anchor="middle" font-size="10.8" font-family="monospace" font-weight="800" fill="var(--text, #122130)">SELECT/INSERT/UPDATE/DELETE</text>
      <text x="531" y="113" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">真正读写具体数据表</text>
      <text x="531" y="129" text-anchor="middle" font-size="10" font-weight="700" fill="var(--svg-green, #1d7a5f)">🚪 类比：拿钥匙开自家房门</text>
    </svg>`,

    erHospitalSingle: `<svg viewBox="0 0 560 156" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="552" height="148" rx="13" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="280" y="26" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">🏥 B卷 · 医院门诊系统 ER 图（简答 #5 原图）</text>
      <rect x="26" y="46" width="142" height="58" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.8"/>
      <text x="97" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-blue, #0f7699)">医生 (doctor)</text>
      <text x="97" y="90" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">医生号, 姓名, 科室</text>
      <line x1="168" y1="75" x2="226" y2="75" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/>
      <text x="197" y="66" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-red, #b8332a)">M</text>
      <polygon points="280,46 334,75 280,104 226,75" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.8"/>
      <text x="280" y="79" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-green, #1d7a5f)">接诊</text>
      <line x1="280" y1="104" x2="280" y2="120" stroke="var(--svg-green, #1d7a5f)" stroke-width="1.5"/>
      <rect x="174" y="120" width="212" height="24" rx="12" fill="var(--surface-green, #dfeee4)" stroke="var(--svg-green, #1d7a5f)"/>
      <text x="280" y="136" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-green, #1d7a5f)">联系属性：就诊日期、诊断结果</text>
      <line x1="334" y1="75" x2="392" y2="75" stroke="var(--svg-green, #1d7a5f)" stroke-width="2"/>
      <text x="363" y="66" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-red, #b8332a)">N</text>
      <rect x="392" y="46" width="142" height="58" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="var(--svg-blue, #0f7699)" stroke-width="1.8"/>
      <text x="463" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-blue, #0f7699)">病人 (patient)</text>
      <text x="463" y="90" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">病人号, 姓名, 电话</text>
    </svg>`,

    erLibrarySingle: `<svg viewBox="0 0 560 156" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="4" y="4" width="552" height="148" rx="13" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="280" y="26" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--svg-amber, #b35012)">🏛️ C卷 · 图书馆借阅系统 ER 图（简答 #10 原图）</text>
      <rect x="26" y="46" width="142" height="58" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.8"/>
      <text x="97" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-amber, #b35012)">读者 (reader)</text>
      <text x="97" y="90" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">读者号, 姓名, 类型</text>
      <line x1="168" y1="75" x2="226" y2="75" stroke="var(--svg-amber, #b35012)" stroke-width="2"/>
      <text x="197" y="66" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-red, #b8332a)">M</text>
      <polygon points="280,46 334,75 280,104 226,75" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.8"/>
      <text x="280" y="79" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--svg-amber, #b35012)">借阅</text>
      <line x1="280" y1="104" x2="280" y2="120" stroke="var(--svg-amber, #b35012)" stroke-width="1.5"/>
      <rect x="174" y="120" width="212" height="24" rx="12" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)"/>
      <text x="280" y="136" text-anchor="middle" font-size="11" font-weight="800" fill="var(--svg-amber, #b35012)">联系属性：借书日期、还书日期</text>
      <line x1="334" y1="75" x2="392" y2="75" stroke="var(--svg-amber, #b35012)" stroke-width="2"/>
      <text x="363" y="66" text-anchor="middle" font-size="12" font-weight="800" fill="var(--svg-red, #b8332a)">N</text>
      <rect x="392" y="46" width="142" height="58" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="var(--svg-amber, #b35012)" stroke-width="1.8"/>
      <text x="463" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="var(--svg-amber, #b35012)">图书 (lib_book)</text>
      <text x="463" y="90" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">书号, 书名, 作者</text>
    </svg>`
  };

  window.ExamSprint.registerCourse({
    id: 'pg-2026',
    name: 'PostgreSQL 数据库',
    shortName: 'PostgreSQL 数据库',
    subtitle: '零基础通俗易懂重构版 · 100%对齐官方试卷（45选择 + 30道书店SQL + 12简答含3张ER图） · 7套万能积木 + 真PG引擎',
    badge: '试卷1:1 · 7套SQL积木 · 真PG运行',

    reciteScopeLabels: {
      all: '全部完整简答',
      contradiction: '🗺️ 3道ER图必考',
      core: '🔥 全部高频',
      hideCh12: true,
      hideCore: true
    },

    erDiagrams: {
      er_bookstore: SVG.erBookstore,
      er_hospital: SVG.erHospitalSingle,
      er_library: SVG.erLibrarySingle
    },

    quizPriorityGroup: {
      id: 'focus_traps',
      label: '🔥 高频易错必刷',
      ids: [
        'pgq01', 'pgq02', 'pgq03', 'pgq05', 'pgq06', 'pgq07',
        'pgq10', 'pgq11', 'pgq12', 'pgq14', 'pgq16', 'pgq18',
        'pgq19', 'pgq20', 'pgq21', 'pgq24', 'pgq28', 'pgq29',
        'pgq30', 'pgq31', 'pgq37', 'pgq39', 'pgq40', 'pgq44'
      ]
    },

    examFocus: {
      examLabel: '试卷全题库 1:1 锁定',
      headline: '零基础稳过作战舱 · 45 选择 + 30 道书店 SQL + 12 道简答全拆透',
      summary: '别怕 SQL 多！整份卷子 30 道编程题 100% 围绕「网上书店 4 张表」，其实只是 7 套乐高积木反复换词；12 道简答题只有「3 道 ER 图套公式 + 9 道二选一对比」。先用 12 张短卡锁死简答，再去 SQL 室真机把 7 套积木跑通，稳冲 85–95+ 分！',
      zones: [
        {
          id: 'pg_er_essay',
          badge: '送分必拿区',
          title: '12 道简答题（3 道 ER 图套公式 + 9 道两两对比）',
          desc: 'A书店(4表) / B医院(3表) / C图书馆(3表) + 三级权限 / PK vs UNIQUE / ACID / 触发器 / 函数vs过程 / RC vs RR / 视图',
          lessons: ['pg1', 'pg4', 'pg5', 'pg6', 'pg7'],
          essayIds: ['pge01', 'pge02', 'pge03', 'pge04', 'pge05', 'pge06', 'pge07', 'pge08', 'pge09', 'pge10', 'pge11', 'pge12'],
          ctaLabel: '1小时短卡速背 →',
          ctaNav: { tab: 'recite', reciteFilter: 'sprint', reciteMode: 'cloze' }
        },
        {
          id: 'pg_sql30',
          badge: '半壁江山区',
          title: '30 道网上书店 SQL 编程题（7 套乐高万能积木）',
          desc: '含 0 左连接 · CASE WHEN · 子查询/EXISTS · 视图/RETURNING/ON CONFLICT · plpgsql 函数 · 触发器 · 外键索引',
          lessons: ['pg2', 'pg3', 'pg4', 'pg5', 'pg6'],
          essayIds: ['pge01', 'pge06', 'pge08', 'pge12'],
          ctaLabel: '真机练 30 道 SQL →',
          ctaNav: { tab: 'labs', labId: 'sql30' }
        },
        {
          id: 'pg_mcq45',
          badge: '90分题库区',
          title: '45 道官方选择题（8 大高频反常识陷阱排雷）',
          desc: '7步执行顺序 · NULL与COUNT · GROUP BY报错 · SERIAL vs IDENTITY · NUMERIC · 外键级联 · RR防三读',
          lessons: ['pg1', 'pg2', 'pg7'],
          essayIds: ['pge03', 'pge04', 'pge07', 'pge09', 'pge11'],
          ctaLabel: '刷 45 道官方选择 →',
          ctaNav: { tab: 'practice' }
        }
      ],
      actions: [
        { label: '⚡ 1小时极简短卡（12张）', cls: 'btn-primary', tab: 'recite', reciteMode: 'cloze', reciteFilter: 'sprint' },
        { label: '🗺️ 3张ER图互动实训', cls: 'btn-soft', tab: 'labs', target: 'erTrainer' },
        { label: '🧱 7套SQL万能积木', cls: 'btn-soft', tab: 'labs', target: 'sqlPatterns' },
        { label: '🎯 100分全真模拟考', cls: 'btn-outline', tab: 'practice', target: 'mock' }
      ],
      syllabusTitle: '试卷全题库 19 大必考考点 1:1 核对表',
      syllabusMatrix: [
        {
          chapter: '🗺️ 一、3 道必考 ER 图转关系模式（简答 #1 / #5 / #10 · 套两条铁律白捡分）',
          items: [
            { code: 'ER1', name: 'A卷·网上书店（顾客 1:N 订单 M:N 图书 → 拆 4 张表）', essayId: 'pge01', contra: true },
            { code: 'ER2', name: 'B卷·医院门诊（医生 M:N 病人「接诊」→ 拆 3 张表）', essayId: 'pge05', contra: true },
            { code: 'ER3', name: 'C卷·图书馆借阅（读者 M:N 图书「借阅」→ 拆 3 张表）', essayId: 'pge10', contra: true }
          ]
        },
        {
          chapter: '🧱 二、表结构、数据类型与 5 大约束（选择 11 题 + 简答 #3 / #11）',
          items: [
            { code: '表1', name: 'PRIMARY KEY 主键 vs UNIQUE 唯一约束三大区别', essayId: 'pge03', hot: true },
            { code: '表2', name: '外键删除策略：ON DELETE CASCADE vs RESTRICT vs SET NULL', essayId: 'pge11', hot: true },
            { code: '表3', name: '金额用 NUMERIC、自增 SERIAL vs IDENTITY、外键引用完整性', quizTag: '5.事务隔离与类型' },
            { code: '表4', name: '网上书店 4 表字段速记、复合主键 (order_id, isbn) 与 CHECK 约束', lessonId: 'pg1' }
          ]
        },
        {
          chapter: '🔎 三、SQL 查询核心、JOIN 含 0 统计与视图（选择 18 题 + SQL 26 题 + 简答 #12）',
          items: [
            { code: '查1', name: '7 步执行顺序（WHERE 禁列别名/聚合，HAVING 筛分组，LIMIT 最后）', lessonId: 'pg2', hot: true },
            { code: '查2', name: 'LEFT JOIN 含 0 统计实操（COUNT(右主键) + COALESCE 变 0）', sqlId: 2, hot: true },
            { code: '查3', name: 'PG 特色写操作：ON CONFLICT (order_id, isbn) 冲突加 1 与 RETURNING', sqlId: 7, hot: true },
            { code: '查4', name: '普通视图 VIEW vs 物化视图 MATERIALIZED VIEW（REFRESH 手动刷）', essayId: 'pge12', hot: true }
          ]
        },
        {
          chapter: '⚙️ 四、函数、存储过程与触发器（选择 7 题 + SQL #20/#21/#22 + 简答 #6/#7/#8）',
          items: [
            { code: '程1', name: 'FUNCTION（必返回/SELECT调）vs PROCEDURE（无返回/CALL调/可COMMIT）', essayId: 'pge08', hot: true },
            { code: '程2', name: 'plpgsql 函数编写实操：get_book_sales / get_cust_total', sqlId: 20, hot: true },
            { code: '程3', name: 'BEFORE 触发器：RETURN NEW（放行）vs RETURN NULL（拦截取消）', essayId: 'pge06', hot: true },
            { code: '程4', name: 'INSERT 触发器 NEW/OLD 含义（OLD=NULL）与审计触发器两步写法', sqlId: 22, hot: true }
          ]
        },
        {
          chapter: '🔐 五、事务 ACID、并发隔离、三级权限与索引（选择 9 题 + SQL #30 + 简答 #2/#4/#9）',
          items: [
            { code: '事1', name: '三级权限层级：登录库 CONNECT → 访问模式 USAGE → 操作表 SELECT', essayId: 'pge02', hot: true },
            { code: '事2', name: '事务 ACID 四大特性（原子性/一致性/隔离性/持久性）与 COMMIT/ROLLBACK', essayId: 'pge04', hot: true },
            { code: '事3', name: 'READ COMMITTED（默认·两次读不同）vs REPEATABLE READ（两次一致·避三读）', essayId: 'pge09', hot: true },
            { code: '事4', name: '为外键 orders.cust_id 创建索引 idx_orders_cust 及注释理由', sqlId: 30, hot: true }
          ]
        }
      ]
    },

    comboPaper: {
      mcq: 20,
      mcqFocusTags: ['1.基础与执行顺序', '2.连接与分组', '4.函数过程触发器', '5.事务隔离与类型'],
      mcqFocusRatio: 0.75,
      calc: 0,
      short: 3,
      shortPoints: 10,
      analysisLabel: 'SQL编程综合',
      minutes: 60,
      analysisQuestions: [
        {
          id: 'pg-ana-1',
          tag: '三、SQL 编程综合大题（A组：含0统计 + 冲突更新 + plpgsql函数）',
          points: 30,
          question: '基于试卷「网上书店」4 张表（<code>customer</code>、<code>book</code>、<code>orders</code>、<code>order_item</code>），请写出以下 3 条标准 PostgreSQL 语句：<br><strong>（1）</strong>查询每位客户的姓名和其购买图书的总数量（<code>buy_num</code> 之和），无订单客户显示 0，按总数量降序排列。（10分）<br><strong>（2）</strong>向 <code>order_item</code> 表插入一条明细 <code>(\'0001\', \'9787115520793\', 1)</code>，若该 <code>(order_id, isbn)</code> 已存在则把 <code>buy_num</code> 加 1。（10分）<br><strong>（3）</strong>创建函数 <code>get_book_sales(p_isbn varchar)</code>，返回指定图书累计销量（<code>buy_num</code> 之和，无销量返回 0），要求 <code>LANGUAGE plpgsql</code>。（10分）',
          referenceAnswer: '<strong>【第1问】</strong><code>SELECT c.cust_name, [[COALESCE]]([[SUM(oi.buy_num)]], 0) AS total_books FROM customer c [[LEFT JOIN]] orders o ON c.cust_id = o.cust_id [[LEFT JOIN order_item]] oi ON o.order_id = oi.order_id [[GROUP BY c.cust_id, c.cust_name]] [[ORDER BY]] total_books [[DESC]];</code><br><strong>【第2问】</strong><code>[[INSERT INTO order_item]] (order_id, isbn, buy_num) VALUES (\'0001\', \'9787115520793\', 1) [[ON CONFLICT (order_id, isbn)]] [[DO UPDATE SET]] buy_num = [[order_item.buy_num + 1]];</code><br><strong>【第3问】</strong><code>[[CREATE OR REPLACE FUNCTION get_book_sales]](p_isbn VARCHAR) [[RETURNS INT]] AS $$ [[DECLARE]] v_sales INT; BEGIN SELECT COALESCE(SUM(buy_num), 0) [[INTO v_sales]] FROM order_item WHERE isbn = p_isbn; [[RETURN v_sales]]; END; $$ [[LANGUAGE plpgsql]];</code>',
          scoringTip: '第1问必写两次 LEFT JOIN + COALESCE(...,0) + GROUP BY；第2问必写 ON CONFLICT (order_id, isbn) DO UPDATE SET；第3问必写 RETURNS INT + DECLARE + SELECT...INTO + RETURN + LANGUAGE plpgsql！'
        },
        {
          id: 'pg-ana-2',
          tag: '三、SQL 编程综合大题（B组：四表视图 + RETURNING + 审计触发器）',
          points: 30,
          question: '基于试卷「网上书店」表结构，请写出以下 3 道高频 PostgreSQL 编程题语句：<br><strong>（1）</strong>创建视图 <code>v_order_detail</code>，显示订单号、客户姓名、书名、单价、购买数量和小计（单价×数量）。（10分）<br><strong>（2）</strong>写一条 UPDATE 语句，把「数据库系统概论」的价格上调 10%（结果保留 2 位小数），并用 <code>RETURNING</code> 返回更新后的书名和新价格。（10分）<br><strong>（3）</strong>创建触发器 <code>trg_log_order</code>，在向 <code>orders</code> 表插入新订单后（<code>AFTER INSERT</code>），自动向审计表 <code>audit_log(order_id, note, changed_at)</code> 写入一条记录。（10分）',
          referenceAnswer: '<strong>【第1问】</strong><code>[[CREATE OR REPLACE VIEW v_order_detail]] AS SELECT o.order_id, c.cust_name, b.book_name, b.price, oi.buy_num, [[b.price * oi.buy_num]] AS subtotal FROM [[order_item]] oi [[JOIN orders]] o ON oi.order_id = o.order_id [[JOIN customer]] c ON o.cust_id = c.cust_id [[JOIN book]] b ON oi.isbn = b.isbn;</code><br><strong>【第2问】</strong><code>[[UPDATE book]] SET price = [[ROUND(price * 1.1, 2)]] WHERE book_name = \'数据库系统概论\' [[RETURNING book_name, price]];</code><br><strong>【第3问】</strong><code>CREATE OR REPLACE FUNCTION fn_log_order() [[RETURNS TRIGGER]] AS $$ BEGIN [[INSERT INTO audit_log]] (order_id, note, changed_at) VALUES ([[NEW.order_id]], \'新订单插入\', CURRENT_TIMESTAMP); [[RETURN NEW]]; END; $$ LANGUAGE plpgsql; [[CREATE TRIGGER trg_log_order]] [[AFTER INSERT ON orders]] [[FOR EACH ROW]] [[EXECUTE FUNCTION]] fn_log_order();</code>',
          scoringTip: '第3问切记 PostgreSQL 触发器分两步写：① 先建 RETURNS TRIGGER 函数（用 NEW.order_id 取新订单号）；② 再 CREATE TRIGGER ... AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION！'
        },
        {
          id: 'pg-ana-3',
          tag: '三、SQL 编程综合大题（C组：CASE分级 + HAVING + NOT EXISTS + 外键索引）',
          points: 30,
          question: '基于试卷「网上书店」表结构，请写出以下 4 道高频 SQL 语句（含注释理由）：<br><strong>（1）</strong>查询每个订单的订单号、消费总额，并用 <code>CASE WHEN</code> 标注金额等级：<code>total&gt;=150</code> 为「大额」，<code>&gt;=100</code> 为「中额」，否则为「小额」。（7分）<br><strong>（2）</strong>按作者统计 <code>book</code> 表中的图书数量和平均价格（保留 1 位小数），只显示图书数量不少于 2 本的作者。（8分）<br><strong>（3）</strong>使用 <code>NOT EXISTS</code>，查询没有下过任何订单的客户的姓名和电话。（8分）<br><strong>（4）</strong>在 <code>orders</code> 表上为 <code>cust_id</code> 字段创建索引 <code>idx_orders_cust</code>，并用 SQL 注释写明创建该索引的理由。（7分）',
          referenceAnswer: '<strong>【第1问】</strong><code>SELECT order_id, total, [[CASE]] [[WHEN total >= 150]] THEN \'大额\' [[WHEN total >= 100]] THEN \'中额\' [[ELSE]] \'小额\' [[END]] AS amount_level FROM orders;</code><br><strong>【第2问】</strong><code>SELECT author, COUNT(*) AS book_count, [[ROUND(AVG(price), 1)]] AS avg_price FROM book [[GROUP BY author]] [[HAVING COUNT(*) >= 2]];</code><br><strong>【第3问】</strong><code>SELECT c.cust_name, c.phone FROM customer c [[WHERE NOT EXISTS]] (SELECT 1 FROM orders o [[WHERE o.cust_id = c.cust_id]]);</code><br><strong>【第4问】</strong><code>-- 理由：1. cust_id 是外键，高频用于[[JOIN 连接]]与按客户筛选；2. PG [[不自动为外键建索引]]，建索引可[[避免全表扫描]]并加速父表删除检查。<br>[[CREATE INDEX idx_orders_cust ON orders(cust_id)]];</code>',
          scoringTip: '第2问过滤分组结果必须用 HAVING COUNT(*) >= 2；第3问相关子查询条件 o.cust_id = c.cust_id 别漏；第4问记得写 -- 注释说明外键 JOIN 与不自动建索引！'
        }
      ]
    },

    uiLabels: {
      labTab: 'SQL室',
      quizSub: '📝 45道选择',
      nextToLabsBtn: '去 SQL 室真机跑通 30 道编程题 →'
    },

    scoreBreakdown: [
      { title: '🧱 30 道书店 SQL 编程室', score: '7套积木通杀', badgeClass: 'badge-danger', desc: '内置真 PostgreSQL 16 + SQL智能补全 + 手机快捷词条 + 三阶带练，跑通即满分！', tab: 'labs', target: 'sql30' },
      { title: '🗺️ 12 道简答（含 3 张 ER 图）', score: '1小时速背', badgeClass: 'badge-ok', desc: 'A书店 / B医院 / C图书馆套 2 条公式直接默写 + 9 道核心对比题短卡闯关', tab: 'recite' },
      { title: '📝 45 道官方选择题库', score: '每题 2 分', badgeClass: 'badge-warn', desc: '支持「🔥 高频易错必刷」一键过滤，每题配大白话拆解与双胞胎题联动记忆', tab: 'practice' },
      { title: '📖 7 讲零基础人话图解', score: '8图+3模拟器', badgeClass: '', desc: '把 7 步执行顺序、LEFT JOIN 补 NULL、RC/RR 快照做成可点按的动态演示！', tab: 'lessons' }
    ],

    tips: [
      {
        style: 'analogy',
        title: '🌱 零基础定心丸：考卷会直接给表结构，无需死背字段名！30 道编程题浓缩只有 7 套积木！',
        text: '<strong>考试卷老师会直接提供表结构，无需死背字段拼写！</strong>只需把这 4 张表当成 4 张联动的 Excel 表混眼熟、看懂主外键关联（<strong>顾客 <code>customer</code></strong>、<strong>图书 <code>book</code></strong>、<strong>订单 <code>orders</code></strong>、<strong>订单明细 <code>order_item</code></strong>）。把精力全放在<strong>「🗄️ SQL室 → 🧱 7套SQL积木」</strong>上，再去<strong>「🏆 30道SQL实操」</strong>真机跑一遍（内置真 PG 16 引擎 + 智能代码补全 + 保姆级中文报错翻译），零基础半天就能全部亲手敲通！'
      },
      {
        style: 'exam',
        title: '🔥 12 道简答题抢分秘籍：3 道 ER 图题其实是在考同一条公式！',
        text: '试卷第 1、5、10 三道大简答题全是画了张 ER 图让你写关系模式：① 遇到 <strong>1:N</strong>（如顾客 1:N 订单），不建新表，把 1 方主键塞进 N 方当{{外键}}；② 遇到 <strong>M:N</strong>（包含 / 接诊 / 借阅），<strong>无脑拆出第 3 张中间表</strong>，把两边{{主键}}拿来合成{{复合主键}}（同时各自标 FK），再把菱形上挂着的属性（数量 / 就诊日期+诊断结果 / 借书日期+还书日期）塞进去就满分！去<strong>「SQL室 → 🗺️ ER图实训」</strong>亲手点一遍永生难忘！'
      }
    ],

    sprintPlan: [
      { day: '第 1 步', tag: '熟表+拿ER分', title: '看第 1–2 讲 + 练通 3 张 ER 图实训 + 刷选择 1–17 题', desc: '熟悉书店 4 张表关联关系（考卷会给表结构，无需死背），掌握 1:N / M:N 转换公式（稳拿 3 道 ER 简答！），玩熟 7 步执行顺序互动演示。', tab: 'lessons', target: 'pg1', lessons: ['pg1', 'pg2'] },
      { day: '第 2 步', tag: '攻克查询SQL', title: '看第 3–4 讲 + 7 套积木工坊 + 真机跑通 SQL 第 1–19、23–29 题', desc: '彻底吃透「LEFT JOIN 含 0 保命公式」、CASE WHEN、EXISTS 子查询、视图与 RETURNING / ON CONFLICT。', tab: 'labs', target: 'sqlPatterns', lessons: ['pg3', 'pg4'] },
      { day: '第 3 步', tag: '函数触发事务', title: '看第 5–7 讲 + 真机跑通 SQL 第 20–22、30 题 + 刷完 45 道选择', desc: '背熟 plpgsql 函数壳、AFTER INSERT 触发器 2 步写法、外键建索引 2 条理由，分清 RC 与 RR 隔离快照。', tab: 'lessons', target: 'pg5', lessons: ['pg5', 'pg6', 'pg7'] },
      { day: '考前冲刺', tag: '短卡+真模考', title: '刷穿「1小时极简短卡(12张)」+ 做一套 100 分全真模拟卷 + 进场看救命页', desc: '白纸全默写抽检 12 道简答，做一套含 30 分 SQL 大题的 100 分仿真卷，考前 10 分钟打开首页红色救命卡！', tab: 'recite', target: 'cloze', checkType: 'mastery' }
    ],

    labs: [
      { id: 'sql30', shortTitle: '🏆 30道SQL实操' },
      { id: 'sqlPatterns', shortTitle: '🧱 7套SQL积木' },
      { id: 'erTrainer', shortTitle: '🗺️ ER图实训' },
      { id: 'sandbox', shortTitle: '⚡ 多库PG沙盒' }
    ],

    // ================= 7 讲零基础通俗易懂保姆级精讲 =================
    lessons: [
      {
        id: 'pg1',
        title: '第 1 讲：零基础看懂书店 4 张表、3 套 ER 图与 5 大约束',
        summary: '4 张 Excel 表秒懂数据库、3 套试卷 ER 图手把手拆表、NUMERIC/SERIAL/IDENTITY、主键 vs UNIQUE、外键 3 种级联策略。',
        scoreHint: '地基必看 · 管3道ER简答+11道选择',
        blocks: [
          {
            type: 'callout', style: 'exam',
            title: '🎯 本讲复习分级（零基础性价比最高的一讲！）',
            text: '<strong>👀 考卷会给表结构 · 熟悉关联即可不需背</strong>：第 1 节 网上书店 4 张表的主外键关系（看懂怎么 JOIN 就够，考卷直接给字段表）。<br><strong>🔥 死背稳拿简答大头</strong>：<strong>第 2 节 3 套 ER 图转关系模式</strong>（简答 #1、#5、#10 白捡分）+ <strong>PK vs UNIQUE 区别（简答 #3）</strong> + <strong>外键 CASCADE vs RESTRICT（简答 #11）</strong>。<br><strong>👀 混眼熟秒杀 11 道选择</strong>：金额用 <mark class="hl-key">NUMERIC</mark>、<code>SERIAL</code> 本质是序列+默认值、<code>IDENTITY</code> 是 SQL 标准、<code>CHECK</code> 管条件、<code>TIMESTAMP</code> 不是数值类型。'
          },
          { type: 'heading', text: '1. 零基础 2 分钟入门：把网上书店想象成 4 张联动的 Excel 表｜👀 考卷会给表结构 · 熟悉关联即可' },
          {
            type: 'callout', style: 'analogy',
            title: '🌱 先把吓人的黑话翻译成人话！',
            text: '• <strong>表（Table）</strong> = 1 张 Excel 工作表；<strong>列（字段）</strong> = 表头；<strong>行（记录/元组）</strong> = 表里的 1 条数据。<br>• <strong>{{主键}}（PRIMARY KEY / PK）</strong> = 每行独一无二的「身份证号」（<strong>绝不重复 + 绝不能为 NULL</strong>，一张表最多只有 1 个主键）。<br>• <strong>{{外键}}（FOREIGN KEY / FK）</strong> = 填在子表里的「对方身份证号挂钩」（比如订单表 <code>orders</code> 里记下 <code>cust_id = \'C001\'</code>，就能顺藤摸瓜去顾客表认出这单是张三买的，且防止瞎填不存在的 <code>C999</code>！）。'
          },
          { type: 'svg', title: 'A卷 · 网上书店 4 张表全景挂钩图（点图可全屏放大）', svg: SVG.erBookstore, caption: '考卷会直接提供表结构，无需死背字段拼写；只需熟悉 <code>orders.cust_id</code>、<code>order_item(order_id, isbn)</code> 这几条连接挂钩！' },
          {
            type: 'table',
            headers: ['表名（常用别名）', '主键 PK / 外键 FK', '其余字段（考卷会提供，熟悉即可）', '内置测试数据彩蛋（专门考你的坑！）'],
            rows: [
              ['<code>customer</code> (<code>c</code>)<br>顾客表', 'PK: <code>cust_id</code>', '<code>cust_name</code>(姓名)<br><code>phone</code>(电话), <code>address</code>(地址)', '共 5 人：C001张三~C004赵六都有单，<strong><mark class="hl-warn">C005 陈七</mark> 故意一单没下</strong>（专考 LEFT JOIN 和 NOT EXISTS！）'],
              ['<code>book</code> (<code>b</code>)<br>图书表', 'PK: <code>isbn</code>', '<code>book_name</code>(书名)<br><code>author</code>(作者), <code>price</code>(单价)', '共 6 本：王珊写了 2 本（考 HAVING>=2），<strong><mark class="hl-warn">《SQL必知必会》</mark> 故意 0 销量</strong>（专考未售出显 0！）'],
              ['<code>orders</code> (<code>o</code>)<br>订单表', 'PK: <code>order_id</code><br>FK: <code>cust_id</code>→customer', '<code>order_time</code>(下单时间)<br><code>total</code>(订单总金额)', '共 5 单：含 3 月订单（考 EXTRACT 月份）、79.5 元小单与 246 元大单（考 CASE WHEN 与子查询）'],
              ['<code>order_item</code> (<code>oi</code>)<br>订单明细表', '复合PK: <code>(order_id, isbn)</code><br>双FK→orders &amp; book', '<code>buy_num</code>(购买数量)', '为什么用<strong>{{复合主键}}</strong>？因为同一笔订单可买多本书，同一本书也可出现在多笔订单，但「(订单号, 书号)」组合唯一！']
            ]
          },
          { type: 'heading', text: '2. 三套必考 ER 图转关系模式（记住 2 条公式通杀简答 #1 / #5 / #10）｜🔥 死背简答大头' },
          {
            type: 'callout', style: 'exam',
            title: '🏆 ER 图转关系模式「两条铁律」（考场照着点人头，一个表都不会漏！）',
            text: '1. <strong>先看长方形（实体）</strong>：有几个长方形，就先写几张基础表，椭圆是它的列，标出各自的 <code>[PK]</code>。<br>2. <strong>再看菱形（联系）</strong>：<br>　• 标着 <mark class="hl-key">1 : N</mark>（如顾客 1 — 下单 — N 订单）→ <strong>不建新表！</strong>把「1」方的主键（顾客编号）抄到「N」方（订单表）屁股后面标上 <code>[FK]</code>！<br>　• 标着 <mark class="hl-key">M : N</mark>（如订单 M — 包含 — N 图书 / 医生接诊病人 / 读者借阅图书）→ <strong>必须单独新建一张中间表！</strong>把两边的主键都拉进来既当 <code>[FK]</code> 又合体当 <code>[复合PK]</code>，最后别忘了把菱形底下挂着的椭圆属性（数量 / 就诊日期+诊断结果 / 借书日期+还书日期）塞进这张新表！'
          },
          { type: 'svg', title: 'B卷（医院门诊）与 C卷（图书馆借阅）ER 图一图秒背', svg: SVG.erHospitalLib, caption: '看完图可以去「🗄️ SQL室 → 🗺️ ER图实训」亲手勾选 PK/FK 练一遍，考场闭眼拿满分！' },
          { type: 'heading', text: '3. 数据类型与 5 大约束（选择高频 11 题全在这）｜👀 混眼熟·单选高频' },
          {
            type: 'list',
            items: [
              '<strong>存钱永远选 {{NUMERIC}}（选择 #22/#45）</strong>：如 <code>NUMERIC(8,2)</code> 表示总共最多 8 位数字、小数点后占 2 位。它是十进制定点数，<strong>一分钱都不差</strong>！千万别选 <code>FLOAT</code> / <code>DOUBLE</code>（二进制浮点会有 <code>0.1+0.2=0.300000004</code> 误差）；另外 <code>TIMESTAMP</code> 是日期时间类型，<strong>不属于数值类型</strong>！',
              '<strong>自增编号列 {{SERIAL}} vs {{IDENTITY}}（选择 #20/#21）</strong>：<br>• <code>SERIAL</code> 不是真正的独立类型，它的本质是 <mark class="hl-key">自动创建的序列（SEQUENCE）+ 默认值 DEFAULT nextval(...)</mark>；<br>• <code>GENERATED ALWAYS AS IDENTITY</code> 是现代 PostgreSQL 推荐的 <mark class="hl-key">SQL 标准写法</mark>，与表强绑定，删表时序列自动清理！',
              '<strong>5 大表约束一句话对号入座（选择 #25/#27/#32/#41 + 简答 #3）</strong>：<br>• <code>NOT NULL</code>：列值不能为空；<br>• <code>UNIQUE</code>（唯一约束）：保证列值全表不重复，<strong>允许 NULL，且一张表可以建多个 UNIQUE</strong>；<br>• <code>PRIMARY KEY</code>（{{主键}}）：<code>UNIQUE + NOT NULL</code> 合体，<strong>绝不允许 NULL，一张表最多只能有 1 个</strong>（多列合体叫{{复合主键}}）；<br>• <code>{{CHECK}}</code>：限制列值必须满足指定条件（如 <code>CHECK (price >= 0)</code>）；<br>• <code>FOREIGN KEY</code>（<code>REFERENCES 父表(主键)</code>）：保证<strong>引用（参照）完整性</strong>——子表填的值必须在父表主键/唯一键里真实存在！',
              '<strong>{{外键}} 3 种删除策略（选择 #16/#29/#43 + 简答 #11 必考！）</strong>：假如想删掉顾客表里的「张三」，订单表里张三的订单怎么办？<br>• <mark class="hl-danger">ON DELETE CASCADE</mark>（级联删 = <strong>连坐</strong>）：删张三时，自动把 <code>orders</code> 表里张三的所有订单<strong>一并删除</strong>；<br>• <mark class="hl-warn">ON DELETE RESTRICT</mark>（限制删 = <strong>拦住报错</strong>）：只要订单表里还有人引用张三，就<strong>禁止删除</strong>张三；<br>• <mark class="hl-key">ON DELETE SET NULL</mark>（置空 = <strong>断绝关系留活口</strong>）：张三删掉，订单保留，但订单里的 <code>cust_id</code> 自动变成 <code>NULL</code>。'
            ]
          },
          {
            type: 'code',
            code: '-- 30 秒逐词读懂试卷标准建表语句（CREATE TABLE）：\nCREATE TABLE orders (\n    order_id   VARCHAR(12)  PRIMARY KEY,               -- 订单号：变长字符串，主键(唯一+非空)\n    order_time TIMESTAMPTZ,                            -- 下单时间：带时区的时间戳\n    total      NUMERIC(10,2) CHECK (total >= 0),       -- 金额：精确小数，CHECK 限制不能为负数\n    cust_id    VARCHAR(10)  REFERENCES customer(cust_id) ON DELETE RESTRICT -- 外键关联顾客表\n);'
          }
        ]
      },
      {
        id: 'pg2',
        title: '第 2 讲：SQL 10 词速成、7 步执行顺序、NULL 陷阱与关系代数',
        summary: '10 个英文词看懂 SQL、可点按的 7 步执行顺序动态演示、WHERE vs HAVING、GROUP BY 报错铁律、NULL 与 COUNT、π/σ/笛卡尔积。',
        scoreHint: '写SQL地基 · 秒杀12道选择题',
        blocks: [
          {
            type: 'callout', style: 'exam',
            title: '🎯 本讲复习分级（搞懂顺序和 NULL，12 道选择题闭眼选！）',
            text: '<strong>🔥 死记硬背核心</strong>：<strong>7 步逻辑执行顺序</strong>（推出 WHERE 不能用别名、不能写聚合）+ <strong>GROUP BY 非聚合列报错铁律</strong> + <strong>NULL 判空与 COUNT(*) vs COUNT(列)</strong>。<br><strong>👀 混眼熟拿分</strong>：关系代数 3 个符号（投影 <code>π</code> 选列、选择 <code>σ</code> 选行、笛卡尔积 <code>m × n</code>）与 <code>DISTINCT author, price</code> 组合去重。'
          },
          { type: 'heading', text: '1. 零基础 SQL 10 词人话速查表（写查询就像填中文句子）｜👀 零基础入门必会' },
          {
            type: 'table',
            headers: ['书写顺序', '关键词', '大白话意思', '书店真题例句（直接照抄）'],
            rows: [
              ['第 1 句', '<code>SELECT</code> / <code>AS</code>', '最后要<strong>展示哪几列</strong>（<code>AS</code> 给列起外号）', '<code>SELECT book_name, price AS 售价</code>'],
              ['第 2 句', '<code>FROM</code>', '去<strong>哪张表</strong>拿数据', '<code>FROM book</code>'],
              ['第 3 句', '<code>WHERE</code>', '分堆前<strong>逐行筛选</strong>（配 <code>BETWEEN</code> / <code>LIKE</code> / <code>IS NULL</code>）', '<code>WHERE price BETWEEN 60 AND 100</code>（含60和100！）'],
              ['第 4 句', '<code>{{GROUP BY}}</code>', '按某列把相同的行<strong>归成一堆</strong>，好算每堆的总和/个数', '<code>GROUP BY author</code>（按每位作者分堆）'],
              ['第 5 句', '<code>{{HAVING}}</code>', '分完堆之后，<strong>筛选整堆的统计结果</strong>（专门写 COUNT/SUM）', '<code>HAVING COUNT(*) >= 2</code>（只留写书≥2本的作者）'],
              ['第 6 句', '<code>ORDER BY</code>', '<strong>排序</strong>：<code>ASC</code> 升序从小到大（默认），<code>DESC</code> 降序从大到小', '<code>ORDER BY price DESC</code>（贵的排前面）'],
              ['第 7 句', '<code>LIMIT</code>', '排完序最后<strong>只截取前几名</strong>', '<code>LIMIT 3</code>（只取前 3 名，编程第 9 题）']
            ]
          },
          { type: 'heading', text: '2. SQL 真正的 7 步执行顺序（你写 SELECT 在最前，数据库其实第 5 步才跑它！）｜🔥 选择必考6题' },
          { type: 'svg', title: 'SQL 真正的逻辑执行顺序流水线', svg: SVG.sqlOrder },
          { type: 'interactive', widgetId: 'sqlFlowWidget' },
          {
            type: 'callout', style: 'trap',
            title: '⚠️ 由执行顺序直接推出来的 3 道高频送命题（选择 #7、#12、#13、#28、#37、#40）',
            text: '1. <strong>为什么 <code>WHERE</code> 里不能用 <code>SELECT</code> 定义的列别名？</strong>（选择 #40）<br>　因为第 ② 步跑 <code>WHERE</code> 时，第 ⑤ 步 <code>SELECT ... AS 别名</code> 还没执行呢，别名根本没出生！但第 ⑥ 步 <code>ORDER BY</code> 在 <code>SELECT</code> 之后，所以 <strong><code>ORDER BY</code> 可以放心用列别名</strong>！<br>2. <strong><code>WHERE</code> vs <code>HAVING</code> 怎么分？</strong>（选择 #28 + SQL #19/#29）<br>　<code>WHERE</code> 在分堆前筛单行（<strong>写 <code>WHERE SUM(total)>=200</code> 必报错！</strong>）；<code>HAVING</code> 在 <code>GROUP BY</code> 之后筛整堆统计值（写 <code>HAVING SUM(total)>=200</code> 才对！）。<br>3. <strong><code>GROUP BY</code> 报错铁律！</strong>（选择 #12/#37 孪生题）<br>　一旦写了 <code>GROUP BY author</code>，每本书已经揉成「每个作者 1 行」了——如果你在 <code>SELECT author, price, COUNT(*)</code> 里硬查单本书的 <code>price</code>，数据库懵了：“王珊有 68 元和 128 元两本书，我填哪个 price？！”<strong>铁律：SELECT 里的非聚合列，必须 100% 出现在 GROUP BY 里，否则直接报错！</strong>'
          },
          { type: 'heading', text: '3. NULL 的反人类脾气 & COUNT(*) vs COUNT(列)｜🔥 必考防坑' },
          {
            type: 'list',
            items: [
              '<strong>{{NULL}} =「不知道」，不是 0 也不是空字符串 <code>\'\'</code>！（选择 #1）</strong><br>问数据库 <code>NULL = NULL</code> 或 <code>\'ABC\' != NULL</code>，它回答的都不是 TRUE（而是 UNKNOWN）！所以查空值<strong>唯一合法写法是 <mark class="hl-key">IS NULL</mark> / <mark class="hl-key">IS NOT NULL</mark></strong>！',
              '<strong><code>COUNT(*)</code> vs <code>COUNT(列名)</code>（选择 #10 + LEFT JOIN 生死线）</strong>：<br>• <mark class="hl-key">COUNT(*)</mark>：<strong>数人头（数所有行）</strong>，哪怕这一行全是 NULL 也照算 1 行；<br>• <mark class="hl-warn">COUNT(列名)</mark>：只数该列<strong>不是 NULL</strong> 的行，遇到 NULL 自动跳过不数！',
              '<strong><code>LIKE</code> 模糊匹配怎么放百分号 <code>%</code>？（SQL #6 / #15）</strong>：<br>• 姓「王」（以王开头）：<code>WHERE author LIKE \'王%\'</code>（王后面跟任意字）；<br>• 地址在「思明区」（中间包含）：<code>WHERE address LIKE \'%思明区%\'</code>（前后都包上 <code>%</code>）。',
              '<strong><code>SELECT {{DISTINCT}} author, price FROM book</code>（选择 #36）</strong>：不是只对 author 去重，而是返回 <strong><code>(author, price)</code> 两列的所有不同组合</strong>！'
            ]
          },
          { type: 'heading', text: '4. 关系代数 3 个必考数学符号（10 秒巧记法）｜👀 混眼熟·选择 #15/#17/#26' },
          {
            type: 'list',
            items: [
              '<strong>投影运算（<mark class="hl-key">π</mark>）= 挑指定的「列」</strong>（对应 <code>SELECT 列名</code>）。<em>巧记：<code>π</code> 长着两根竖直的柱子 → 像刀竖着切表格 → 切出<strong>列</strong>！</em>',
              '<strong>选择运算（<mark class="hl-key">σ</mark>）= 挑满足条件的「行」</strong>（对应 <code>WHERE 条件</code>）。',
              '<strong>笛卡尔积（<mark class="hl-key">R × S</mark>）= 两表无条件硬配对</strong>：R 表有 <code>m</code> 行（元组）、S 表有 <code>n</code> 行，两两配对共得到 <strong><code>m × n</code></strong> 个元组！'
            ]
          }
        ]
      },
      {
        id: 'pg3',
        title: '第 3 讲：多表 JOIN 拼表、含 0 统计保命公式与子查询 / EXISTS',
        summary: '动态模拟陈七在 INNER/LEFT JOIN 里的命运、编程题头号杀手「无订单/未售出显0」公式、7 套 SQL 积木总图、子查询与 EXISTS。',
        scoreHint: 'SQL编程半壁江山 · 管17道SQL+6道选择',
        blocks: [
          {
            type: 'callout', style: 'exam',
            title: '🎯 本讲复习分级（学会这一讲，30 道 SQL 编程题直接拿下大半！）',
            text: '<strong>🔥 肌肉记忆必写</strong>：<strong>「无订单/未售出显示 0」四句保命模板</strong>（SQL #2、#4、#9、#11、#16 全靠它）+ <strong>四表 JOIN 串糖葫芦</strong>（SQL #3、#23）+ <strong><code>EXISTS / NOT EXISTS</code> 模板</strong>（SQL #25、#27）。<br><strong>👀 理解秒懂</strong>：表别名 <code>c / o / oi / b</code>、<code>ON</code> 胶水条件、标量子查询 <code>&gt; (SELECT AVG(...))</code> 与三层 <code>IN</code> 剥洋葱（SQL #28）。'
          },
          { type: 'heading', text: '1. 零基础秒懂 {{JOIN}} 拼表：点下方模拟器亲眼看「C005 陈七」怎么变！｜🔥 编程头号重点' },
          {
            type: 'callout', style: 'analogy',
            title: '🧩 两个让初学者发怵的小细节，其实巨简单：',
            text: '1. <strong><code>FROM customer c</code> 里的 <code>c</code> 是啥？</strong> 给 <code>customer</code> 起个 1 字母绰号！后面写 <code>c.cust_id</code> 就是「顾客表的顾客号」，<code>o.cust_id</code> 就是「订单表的顾客号」，既省打字又防止两张表同名列打架！<br>2. <strong><code>ON c.cust_id = o.cust_id</code> 是啥？</strong> 拼表的「对号胶水」——只有顾客号对得上的两行，才能横向粘成同一行！'
          },
          { type: 'svg', title: 'INNER JOIN vs LEFT JOIN vs FULL OUTER JOIN 维恩图', svg: SVG.joinVenn },
          { type: 'interactive', widgetId: 'joinSimWidget' },
          {
            type: 'callout', style: 'trap',
            title: '🚨 考场救命万能公式：题目只要出现「无订单也要显示 0 / 从未售出显示 0」（SQL #2/#4/#11/#16）',
            text: '<strong>无脑默写这 4 步，错一步都会丢分：</strong><br>① <strong>主角表放最左边，后面全用 <mark class="hl-key">LEFT JOIN</mark></strong>（如查所有客户就 <code>FROM customer c LEFT JOIN orders o ...</code>；查所有书就 <code>FROM book b LEFT JOIN order_item oi ...</code>）；<br>② 如果算<strong>订单笔数</strong>：必须写 <mark class="hl-danger">COUNT(o.order_id)</mark>（数右表主键！<strong>严禁写 <code>COUNT(*)</code></strong>，否则没下单的陈七也会被算成 1 单！）；<br>③ 如果算<strong>总数量/总金额</strong>：必须套备胎函数 <mark class="hl-key">{{COALESCE}}(SUM(oi.buy_num), 0)</mark>（把陈七的 <code>NULL</code> 安全变成 <code>0</code>！）；<br>④ 分组永远把主键和名字一起写上：<code>GROUP BY c.cust_id, c.cust_name</code>（防重名客户被合并，也符合 GROUP BY 铁律）！'
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 2 题满分标准模板（三表连环 LEFT JOIN + COALESCE 变 0）：\nSELECT c.cust_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_books\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nLEFT JOIN order_item oi ON o.order_id = oi.order_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_books DESC;'
          },
          { type: 'heading', text: '2. 30 道 SQL 编程题 = 7 套乐高积木总览图｜🔥 建立全局地图' },
          { type: 'svg', title: '30 道 SQL 编程题 7 套乐高万能积木归类图', svg: SVG.sql7Blocks, caption: '去「🗄️ SQL室 → 🧱 7套SQL积木」可以逐套看填空槽位，并一键跳去对应题号真机练手！' },
          { type: 'heading', text: '3. 子查询（套娃查询）与 {{EXISTS}} / NOT EXISTS（SQL #10/#18/#25/#27/#28）｜🔥 必写5道SQL' },
          {
            type: 'list',
            items: [
              '<strong>① 标量子查询（先算平均数，再比大小 · SQL #10 / #18）</strong>：<br>找「高于全店均价的书」，不能直接写 <code>WHERE price &gt; AVG(price)</code>（WHERE 禁写聚合！），只要加对括号先算出一个均价数字即可：<br><code>WHERE price &gt; (SELECT AVG(price) FROM book)</code>！',
              '<strong>② 多层 <code>IN</code> 剥洋葱子查询（SQL #28：查买过《PostgreSQL 实战》isbn=\'9787115520793\' 的客户）</strong>：<br><code>customer</code> 表和 <code>order_item</code> 表中间隔着 <code>orders</code> 表，从里往外倒推 3 层超清晰：<br>最里层去 <code>order_item</code> 找买过该 isbn 的 <code>order_id</code> → 中间层去 <code>orders</code> 找这些订单的 <code>cust_id</code> → 最外层去 <code>customer</code> 查姓名电话！',
              '<strong>③ <code>{{EXISTS}}</code> / <code>NOT EXISTS</code> 相关子查询（SQL #25 / #27 必考指明要用它！）</strong>：<br>不借用 JOIN，把外层每位顾客 <code>c</code> 拎进括号里查订单表有没有他的单：<br>• 至少下过一单（#25）：<code>WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)</code><br>• 从未下过单（#27）：只加一个 <code>NOT</code> → <code>WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)</code>（注意括号里写 <code>SELECT 1</code> 最规范高效，因为 EXISTS 只关心能不能找到行，不关心查哪列！）。'
            ]
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 27 题：用 NOT EXISTS 揪出从未下过单的顾客（点下方按钮可真机跑出陈七！）\nSELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (\n    SELECT 1\n    FROM orders o\n    WHERE o.cust_id = c.cust_id\n);'
          }
        ]
      },
      {
        id: 'pg4',
        title: '第 4 讲：PostgreSQL 四大特色语法糖、视图与物化视图',
        summary: 'RETURNING 回执子句、ON CONFLICT 购物车加1、CASE WHEN 分级、EXTRACT 抠月份、普通视图 vs 物化视图。',
        scoreHint: '6道选择 + 简答#12 + 9道SQL',
        blocks: [
          {
            type: 'callout', style: 'exam',
            title: '🎯 本讲复习分级（全是 PostgreSQL 招牌语法，好记又高分！）',
            text: '<strong>🔥 必写必背</strong>：<code>{{RETURNING}}</code>（能配 INSERT/UPDATE/DELETE，<strong>绝不能配 SELECT</strong>！）+ <code>{{ON CONFLICT}} (order_id, isbn) DO UPDATE</code>（SQL #7 必考）+ <strong>普通视图 vs 物化视图存储区别（简答 #12）</strong>。<br><strong>👀 套模板即会</strong>：<code>CASE WHEN ... THEN ... ELSE ... END</code>（SQL #8/#12）与 <code>EXTRACT(MONTH FROM order_time) = 3</code>（SQL #17）。'
          },
          { type: 'heading', text: '1. PostgreSQL 四大高频特色语法（直接背例句！）｜🔥 管9道SQL+3道选择' },
          {
            type: 'list',
            items: [
              '<strong>① <code>{{RETURNING}}</code> 回执小票子句（选择 #4/#11/#23 + SQL #5/#13/#26）</strong>：<br>普通 SQL 执行完 <code>UPDATE</code> 或 <code>DELETE</code> 只会冷冰冰告诉你“改了 1 行”，PostgreSQL 只要在末尾加一句 <code>RETURNING 列1, 列2;</code>，立刻把<strong>刚插进去、刚改完的新值、或刚被删掉的那行遗言数据</strong>当场吐出来！<br>⚠️ <strong>必考红线</strong>：只能搭配 <mark class="hl-key">INSERT、UPDATE、DELETE</mark>，<strong>绝对不能搭配 <code>SELECT</code></strong>（SELECT 自己本来就是查数据的）！',
              '<strong>② <code>{{ON CONFLICT}}</code> 冲突自动转更新 UPSERT（SQL #7 购物车加 1 神技！）</strong>：<br>往 <code>order_item</code> 插明细时，如果复合主键 <code>(order_id, isbn)</code> 已经存在，普通 INSERT 会直接报错；加上 <code>ON CONFLICT</code> 就能实现「没买过就新插一行，买过了就把购买数量 +1」：<br><code>ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;</code>（注意加号右边一定要写表名前缀 <code>order_item.buy_num</code> 才不会有歧义！）。',
              '<strong>③ <code>{{CASE WHEN}}</code> 条件贴标签（SQL #8 订单大中小额 / #12 图书高端中端入门）</strong>：<br>就是 SQL 里的 <code>if ... elif ... else</code>，注意<strong>从大到小依次写</strong>，最后<strong>千万别漏写 <code>END AS 列别名</code></strong>！',
              '<strong>④ <code>{{EXTRACT}}(MONTH FROM order_time)</code> 时间戳抠月份（SQL #17）</strong>：<br>查 3 月份订单：<code>WHERE EXTRACT(MONTH FROM order_time) = 3</code>（记住在 WHERE 里不能偷懒写 SELECT 起的别名 <code>order_month = 3</code>，老老实实再写一遍 EXTRACT！）。'
            ]
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 5 题：把《数据库系统概论》涨价 10%（ROUND 保留 2 位小数）并 RETURNING 回执新价格\nUPDATE book\nSET price = ROUND(price * 1.1, 2)\nWHERE book_name = \'数据库系统概论\'\nRETURNING book_name, price;'
          },
          { type: 'heading', text: '2. 普通视图 VIEW vs 物化视图 MATERIALIZED VIEW｜🔥 简答#12 + 选择#2/#3/#38' },
          {
            type: 'callout', style: 'analogy',
            title: '🏠 一秒分清：实时监控窗口 vs 打印出来的纸质快照报表',
            text: '• <strong>普通{{视图}}（VIEW）</strong> = 装在墙上的<strong>透明玻璃窗</strong>（只存一条 SELECT 语句，<strong>不占磁盘存数据</strong>；每次往外看都是基表最新实时画面）。<br>• <strong>{{物化视图}}（MATERIALIZED VIEW）</strong> = 把窗外风景<strong>拍照打印成相片存相册</strong>（把查询结果<strong>物理存储在磁盘上</strong>，翻看速度飞快，但外面修路改了数据，相片<strong>不会自动跟着变</strong>，必须手动喊一声 <code>REFRESH MATERIALIZED VIEW 视图名;</code> 重新洗照片！）。'
          },
          {
            type: 'table',
            headers: ['必考对比点', '普通视图 (VIEW)', '物化视图 (MATERIALIZED VIEW)'],
            rows: [
              ['是否物理存储数据', '❌ <strong>不存储物理数据</strong>（仅存 SQL 查询定义）', '✅ <strong>将查询结果物理存储</strong>在磁盘上（占空间）'],
              ['查询速度与实时性', '每次查询实时重跑底层 SQL，<strong>数据永远最新</strong>', '直接读预计算结果，<strong>查询速度更快</strong>，但数据可能滞后'],
              ['更新机制（选择 #2）', '随基表变化实时体现', '⚠️ <strong>不会随基表自动更新！</strong>需手动执行 <code>REFRESH MATERIALIZED VIEW</code>'],
              ['视图的 3 大目的（选择 #3）', '① 简化复杂查询 ② 隐藏敏感列保安全 ③ 提供逻辑数据独立性', '⚠️ 避坑：创建视图<strong>不能提高数据写入速度</strong>！']
            ]
          }
        ]
      },
      {
        id: 'pg5',
        title: '第 5 讲：函数 FUNCTION vs 存储过程 PROCEDURE 与 plpgsql 万能壳',
        summary: '一张表背穿函数 vs 存储过程三大差异、LANGUAGE sql 内联优化 vs plpgsql、编程第 20/21 题同一套函数外壳直接套。',
        scoreHint: '4道选择 + 简答#8 + SQL #20/#21',
        blocks: [
          {
            type: 'callout', style: 'exam',
            title: '🎯 本讲复习分级（背 1 张对比表 + 1 套函数壳 = 通吃全部函数题！）',
            text: '<strong>🔥 死背必考</strong>：<strong>FUNCTION vs PROCEDURE 三大区别</strong>（简答 #8 + 选择 #6/#14/#19）+ <strong>plpgsql 函数 6 行万能外壳</strong>（SQL #20 和 #21 连结构都一模一样，只换表名列名！）。<br><strong>👀 单选秒选</strong>：<code>LANGUAGE sql</code> 存在<strong>内联优化特性</strong>；<code>LANGUAGE plpgsql</code> 支持变量、分支循环和异常处理（选择 #30）。'
          },
          { type: 'heading', text: '1. 函数 FUNCTION vs 存储过程 PROCEDURE｜🔥 简答#8 + 选择#6/#14/#19' },
          {
            type: 'table',
            headers: ['核心维度', '函数 ({{FUNCTION}})', '存储过程 ({{PROCEDURE}})'],
            rows: [
              ['1. 返回值（简答必写）', '✅ <strong>必须有返回值</strong>（用 <code>RETURNS 类型</code> 声明）', '❌ <strong>没有返回值</strong>（如需传出只能靠 <code>OUT / INOUT</code> 参数）'],
              ['2. 调用方式（简答必写）', '用 <mark class="hl-key">SELECT 函数名(...)</mark> 调用（可嵌在查询里）', '必须用 <mark class="hl-warn">CALL 过程名(...)</mark> 独立语句调用'],
              ['3. 事务控制（选择 #6/#19）', '❌ <strong>绝对不能</strong>在内部执行 <code>COMMIT / ROLLBACK</code>', '✅ <strong>核心优势：可以在内部执行 <code>COMMIT / ROLLBACK</code>！</strong>']
            ]
          },
          {
            type: 'callout', style: 'analogy',
            title: '🧠 顺口溜 10 秒焊死在脑子里：',
            text: '<strong>「函数 SELECT 必有回，过程 CALL 调能提交（COMMIT）；sql 轻量可内联，plpgsql 写循环！」</strong>'
          },
          { type: 'heading', text: '2. 零基础逐词拆解 plpgsql 万能函数壳（SQL 第 20 & 21 题共用同一套！）｜🔥 必写2道SQL' },
          {
            type: 'list',
            items: [
              '<strong>为什么长着两个美元符号 <code>AS $$ ... $$</code>？</strong> 别慌！<code>$$</code> 只是 PostgreSQL 发明的「超级大引号」，用来把整段函数代码包起来，省得里面的单引号还要转义！开头一个 <code>$$</code>，结尾一个 <code>$$ LANGUAGE plpgsql;</code> 成对闭合。',
              '<strong><code>DECLARE</code> 是干嘛的？</strong> 声明一个「临时小盒子」（变量），比如 <code>v_sales INT;</code>（习惯变量加 <code>v_</code>、参数加 <code>p_</code>，绝不会和表的列名撞车！）。',
              '<strong><code>SELECT ... INTO v_sales</code> 是干嘛的？</strong> 把查出来的累计销量塞进 <code>v_sales</code> 盒子里（记得套 <code>COALESCE(SUM(...), 0)</code> 防止没卖出去时返回 NULL），最后 <code>RETURN v_sales;</code> 交卷！'
            ]
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 20 题满分答案（第 21 题只需把 INT 换成 NUMERIC(10,2)、order_item 换成 orders 即可！）：\nCREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    SELECT COALESCE(SUM(buy_num), 0)\n    INTO v_sales\n    FROM order_item\n    WHERE isbn = p_isbn;\n\n    RETURN v_sales;\nEND;\n$$ LANGUAGE plpgsql;\n\n-- 测试调用（FUNCTION 用 SELECT 调！）：\nSELECT get_book_sales(\'9787115520793\') AS pg实战销量,\n       get_book_sales(\'9787115500001\') AS 未售图书销量;'
          }
        ]
      },
      {
        id: 'pg6',
        title: '第 6 讲：触发器 TRIGGER（BEFORE / AFTER / NEW / OLD 两步写法）',
        summary: '安检员 vs 记账员秒懂 BEFORE/AFTER、RETURN NULL 拦截 vs RETURN NEW 放行、INSERT/DELETE 中 NEW 与 OLD 的值、第 22 题两步标准模板。',
        scoreHint: '选择#5/#18/#39 + 简答#6/#7 + SQL#22',
        blocks: [
          {
            type: 'callout', style: 'exam',
            title: '🎯 本讲复习分级（触发器在卷子里考得超集中，性价比拉满！）',
            text: '<strong>🔥 死背简答 + 编程</strong>：① <strong>BEFORE 触发器 <code>RETURN NEW</code> vs <code>RETURN NULL</code> 作用</strong>（简答 #6）；② <strong>INSERT 触发器中 <code>NEW</code> 和 <code>OLD</code> 是什么</strong>（简答 #7 + 选择 #39）；③ <strong>PostgreSQL 触发器「先建函数、再绑表」两步写法</strong>（SQL #22）。'
          },
          { type: 'heading', text: '1. 一图看懂 BEFORE vs AFTER 触发器与 NEW / OLD｜🔥 简答#6/#7 + 选择#5/#18/#39' },
          { type: 'svg', title: '触发器执行时机与 TG_OP 状态表', svg: SVG.triggerFlow },
          {
            type: 'list',
            items: [
              '<strong>BEFORE 触发器 = 进库前的「安检员」（选择 #5/#18 + 简答 #6）</strong>：<br>数据还没真正写进表里！适合做<strong>写入前的数据校验或修改 <code>NEW</code> 中的字段值</strong>：<br>• 写 <mark class="hl-key">RETURN NEW;</mark> → 安检通过<strong>放行</strong>，把（可能被修改过的）<code>NEW</code> 新行真正写入表中；<br>• 写 <mark class="hl-danger">RETURN NULL;</mark> → 安检<strong>静默拦截并取消当前这一行的操作</strong>（跳过不写，也不报错）！',
              '<strong>AFTER 触发器 = 落盘后的「记账员」（选择 #18 + SQL #22）</strong>：<br>数据已经板上钉钉写进表里了，<strong>不能再修改 NEW，也不能拦截操作</strong>！最适合做<strong>写审计日志表（<code>audit_log</code>）、更新汇总表、发通知消息</strong>。',
              '<strong><code>NEW</code> 和 <code>OLD</code> 到底谁有值、谁是 NULL？（简答 #7 + 选择 #39 必考！）</strong>：<br>• 当 <code>TG_OP = \'INSERT\'</code>（新插一行）：无中生有！<strong><code>NEW</code> 代表新插入的那行数据，插入前没有旧行所以 <mark class="hl-danger">OLD 为 NULL</mark></strong>！<br>• 当 <code>TG_OP = \'DELETE\'</code>（删掉旧行）：旧行没了也没有新行！所以 <strong><code>OLD</code> 代表被删掉的旧行，<mark class="hl-danger">NEW 为 NULL</mark></strong>！<br>• 当 <code>TG_OP = \'UPDATE\'</code>（旧行改新行）：改前是 <code>OLD</code>，改后是 <code>NEW</code>，<strong>两者都有效</strong>！'
            ]
          },
          { type: 'heading', text: '2. PostgreSQL 触发器必背「两步法」模板（SQL 第 22 题原题）｜🔥 必写SQL' },
          {
            type: 'callout', style: 'trap',
            title: '⚠️ 新手最常漏的一步：PostgreSQL 不能直接把逻辑塞进 CREATE TRIGGER 里！',
            text: '必须严格分 2 步写：<br><strong>第 1 步（造大脑）</strong>：<code>CREATE OR REPLACE FUNCTION 函数名() RETURNS TRIGGER AS $$ ... $$ LANGUAGE plpgsql;</code><br><strong>第 2 步（装探头）</strong>：<code>CREATE TRIGGER trg_log_order AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION 函数名();</code>（别漏写 <code>FOR EACH ROW</code> 行级触发！）'
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 22 题标准答案：向 orders 插入新订单后，自动往 audit_log 写一条审计记录\n-- 第 1 步：创建返回 TRIGGER 的触发器函数\nCREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    INSERT INTO audit_log (order_id, note, changed_at)\n    VALUES (NEW.order_id, \'新订单插入\', CURRENT_TIMESTAMP);\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\n-- 第 2 步：创建触发器绑定到 orders 表\nCREATE TRIGGER trg_log_order\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION fn_log_order();\n\n-- 测试一下：插一笔新订单 0099，看 audit_log 会不会自动多一行！\nINSERT INTO orders VALUES (\'0099\', CURRENT_TIMESTAMP, 199.00, \'C002\');\nSELECT * FROM audit_log;'
          }
        ]
      },
      {
        id: 'pg7',
        title: '第 7 讲：事务 ACID、并发隔离快照、三级权限与外键索引',
        summary: '转账秒懂 ACID 与 COMMIT/ROLLBACK、动态模拟 RC vs RR 两次读取差异、三级权限三道门、外键建索引 2 条黄金理由。',
        scoreHint: '6道选择 + 简答#2/#4/#9 + SQL#30',
        blocks: [
          {
            type: 'callout', style: 'exam',
            title: '🎯 本讲复习分级（收官大满贯：3 道核心简答 + 1 道索引 SQL + 6 道选择）',
            text: '<strong>🔥 死背简答 + 编程</strong>：① <strong>三级权限层级</strong>（简答 #2：<code>CONNECT → USAGE → SELECT</code>）；② <strong>ACID 四大特性</strong>（简答 #4）；③ <strong>RC vs RR 两次读取同一行的不同结果</strong>（简答 #9 + 选择 #24/#31/#44）；④ <strong>给外键 <code>orders.cust_id</code> 建索引及注释理由</strong>（SQL #30）。'
          },
          { type: 'heading', text: '1. 事务控制与 {{ACID}} 四大特性（拿微信转账 100 元秒记！）｜🔥 简答#4 + 选择#9/#33/#35' },
          {
            type: 'list',
            items: [
              '<strong>三大事务控制语句</strong>：<code>BEGIN;</code>（开启事务） → <mark class="hl-key">{{COMMIT}};</mark>（<strong>提交事务，使所有修改永久生效</strong>，选择 #9） → <mark class="hl-warn">{{ROLLBACK}};</mark>（<strong>回滚撤销当前事务中所有未提交的操作</strong>，选择 #33；<code>SAVEPOINT</code> 是建局部保存点）。',
              '<strong>{{ACID}} 四大特性（简答 #4 四个词缺一不可）</strong>：<br>• <strong>A 原子性（Atomicity）</strong>：最小不可分割单元，<strong>要么全执行，要么全不执行</strong>（选择 #35：A 扣 100 和 B 加 100 不能只成功一半）；<br>• <strong>C 一致性（Consistency）</strong>：事务前后数据库始终处于<strong>合法一致状态</strong>（总金额守恒，不违反 PK/FK/CHECK 约束）；<br>• <strong>I 隔离性（Isolation）</strong>：多个并发事务之间<strong>相互隔离、互不干扰</strong>；<br>• <strong>D 持久性（Durability）</strong>：一旦 <code>COMMIT</code> 提交，修改就<strong>永久落盘保存</strong>，断电宕机也不丢！'
            ]
          },
          { type: 'heading', text: '2. 并发隔离级别：READ COMMITTED（默认）vs REPEATABLE READ｜🔥 简答#9 + 选择#24/#31/#44' },
          { type: 'svg', title: 'READ COMMITTED vs REPEATABLE READ 快照对比图', svg: SVG.mvccSnapshot },
          { type: 'interactive', widgetId: 'isolationSimWidget' },
          {
            type: 'callout', style: 'trap',
            title: '⚠️ 选择第 24、31、44 题三大极易踩坑细节！',
            text: '1. <strong>PostgreSQL 的默认隔离级别是 <mark class="hl-key">{{READ COMMITTED}}（读已提交）</mark></strong>！（千万别跟 MySQL 默认的可重复读搞混，选择 #24）。<br>2. <strong>PostgreSQL 在 <mark class="hl-key">{{REPEATABLE READ}}（可重复读）</mark> 下能避免哪些并发问题？</strong>（选择 #44）<br>　因为 PG 底层用 MVCC 事务级快照，所以<strong>同时避免了「脏读、不可重复读、幻读」全部三项</strong>！（选 C 三个都防！）。<br>3. <strong>那为什么选择 #31 的 D 选项「完全避免了所有并发异常，包括幻读」不能选？</strong><br>　因为虽然防了脏读/不可重复读/幻读，但 RR 下仍可能发生<strong>序列化异常（写偏斜 Write Skew）</strong>，只有最高级别 <code>SERIALIZABLE</code> 才避免<strong>所有</strong>并发异常！所以 #31 选 B（多次读取同一数据结果一致）！'
          },
          { type: 'heading', text: '3. 三级权限层级（简答 #2）与外键建索引理由（SQL #30）｜🔥 必背简答+SQL压轴题' },
          { type: 'svg', title: 'PostgreSQL 三级权限三道门（简答 #2）', svg: SVG.permHierarchy },
          {
            type: 'list',
            items: [
              '<strong>简答 #2 三级权限口诀</strong>：<strong>「一登录库（<code>LOGIN + CONNECT</code>）→ 二进模式（<code>USAGE</code> on Schema）→ 三读写表（<code>SELECT / INSERT / UPDATE / DELETE</code> on Table）」</strong>，三道门逐级检查，缺任何一道都会报 <code>permission denied</code>！',
              '<strong>SQL 第 30 题压轴必写（给 <code>orders.cust_id</code> 建{{索引}}并写明理由）</strong>：<br>• 语法一句话：<code>CREATE INDEX idx_orders_cust ON orders(cust_id);</code>（默认创建 B-Tree 索引）；<br>• 注释写清 <strong>2 条满分理由</strong>：① <code>cust_id</code> 是外键，高频用于 <code>orders</code> 与 <code>customer</code> 表的 <code>JOIN</code> 连接、按客户 <code>WHERE</code> 筛选与分组；② <strong>PostgreSQL 只给主键/UNIQUE 自动建索引，不会自动给外键建索引</strong>，手工建索引可避免全表扫描，并加速父表删除时的外键引用检查！'
            ]
          },
          {
            type: 'code', runnable: true,
            code: '-- 编程第 30 题满分写法（注释理由 + CREATE INDEX 缺一不可）：\n-- 创建理由：\n-- 1. cust_id 是外键，高频用于 orders 与 customer 表的 JOIN 连接及 WHERE 按客户筛选；\n-- 2. PostgreSQL 不会自动为外键列创建索引，手工建 B-Tree 索引可避免全表扫描并加速父表删除检查。\nCREATE INDEX idx_orders_cust ON orders(cust_id);\n\n-- 验证索引是否创建成功：\nSELECT indexname, indexdef FROM pg_indexes WHERE tablename = \'orders\';'
          }
        ]
      }
    ],

    // ================= 全部 12 道官方试卷简答题（带分级、讲次闭环与一小点一行挖空） =================
    essays: [
      {
        id: 'pge01',
        priority: 'contradiction',
        priorityLabel: '🗺️ ER图必考(A卷)',
        chapter: '第1讲 · ER图转关系模式',
        lessonId: 'pg1',
        points: '高频大题',
        title: '简答 1：【ER 图转关系模式】网上书店 ER 图（顾客-订单 1:N，订单-图书 M:N，含「数量」）',
        mnemonic: '口诀：1:N 把顾客号塞进订单当 FK；M:N 拆新表「订单明细」，(订单号,书号) 复合 PK+双 FK，带上数量！',
        scoringTip: '必须完整写出 4 个关系模式，下划线或括号标清每张表的 PK 和全部 3 处 FK，漏写「数量」属性会扣分！',
        answer: '1. <strong>顾客</strong>(<u>[[顾客编号]]</u> [PK], 姓名, 电话, 地址)<br>2. <strong>图书</strong>(<u>[[书号]]</u> [PK], 书名, 作者, 单价)<br>3. <strong>订单</strong>(<u>[[订单号]]</u> [PK], 下单时间, 总金额, [[顾客编号]] [FK→顾客])<br>4. <strong>订单明细（或包含）</strong>(<u>[[订单号]] [FK→订单], [[书号]] [FK→图书]</u> [复合PK], [[数量]])'
      },
      {
        id: 'pge02',
        priority: 'core',
        priorityLabel: '🔐 权限必背',
        chapter: '第7讲 · 三级权限',
        lessonId: 'pg7',
        points: '简答必考',
        title: '简答 2：请简述 PostgreSQL 中「登录数据库 → 访问模式 → 操作表」的三级权限层级',
        mnemonic: '口诀：连闯三道门——① 进库 LOGIN + CONNECT → ② 进模式 USAGE → ③ 操表 SELECT/INSERT/UPDATE/DELETE！',
        scoringTip: '按从外到内三级依次写清对应的英文权限关键字（CONNECT、USAGE、SELECT/DML），强调逐级校验缺一不可。',
        answer: '1. <strong>[[数据库级]]</strong>：用户角色需具备 [[LOGIN]] 登录权限，并拥有目标数据库的 [[CONNECT]] 权限才能连入该数据库。<br>2. <strong>[[模式（Schema）级]]</strong>：需拥有目标模式（如 public）的 [[USAGE]] 权限才能访问模式内的对象（若需建表还需 [[CREATE]] 权限）。<br>3. <strong>[[表对象级]]</strong>：需拥有具体数据表的 [[SELECT]]、[[INSERT]]、[[UPDATE]]、[[DELETE]] 等对应权限，三层权限全部满足才能读写表数据。'
      },
      {
        id: 'pge03',
        priority: 'core',
        priorityLabel: '🧱 约束对比',
        chapter: '第1讲 · 约束对比',
        lessonId: 'pg1',
        points: '简答高频',
        title: '简答 3：PRIMARY KEY 和 UNIQUE 约束有什么区别？',
        mnemonic: '口诀：一比能否 NULL（主键禁 NULL、唯一可 NULL），二比每表个数（1 个 vs 多个），三比实体标识定位！',
        scoringTip: '答出「是否允许 NULL」和「每张表的数量限制」两个核心硬指标即可稳拿满分。',
        answer: '1. <strong>空值限制不同</strong>：[[PRIMARY KEY]] 自动隐含 [[NOT NULL]]，绝对不允许为空；[[UNIQUE]] 约束列[[允许为 NULL]]（PG 默认可存多个 NULL）。<br>2. <strong>每表个数不同</strong>：一张表最多只能有 [[1 个]] PRIMARY KEY（可为多列复合主键）；但可以同时定义[[多个]] UNIQUE 约束。<br>3. <strong>设计定位不同</strong>：PRIMARY KEY 用于唯一标识表中的每一行实体并作为外键首选引用目标；UNIQUE 仅用于防止普通业务列（如手机号、邮箱）出现重复值。'
      },
      {
        id: 'pge04',
        priority: 'core',
        priorityLabel: '💎 事务核心',
        chapter: '第7讲 · 事务 ACID',
        lessonId: 'pg7',
        points: '必背经典',
        title: '简答 4：请简述事务的 ACID 四大特性',
        mnemonic: '口诀：A 原子要么全做要么全不做，C 一致守约束合法转换，I 隔离并发不打架，D 持久提交永落盘！',
        scoringTip: '四个特性名称（中英文）与各自的一句话核心定义准确对应，不要把原子性和一致性写混。',
        answer: '1. <strong>[[原子性（Atomicity）]]</strong>：事务是不可分割的最小工作单元，内部操作[[要么全部执行成功，要么全部回滚不执行]]。<br>2. <strong>[[一致性（Consistency）]]</strong>：事务执行前后，数据库必须从一个[[合法一致的状态]]转换到另一个合法一致的状态，不破坏任何完整性约束。<br>3. <strong>[[隔离性（Isolation）]]</strong>：多个并发执行的事务之间[[相互隔离、互不干扰]]，一个事务未提交的中间状态对其他事务不可见。<br>4. <strong>[[持久性（Durability）]]</strong>：事务一旦 [[COMMIT 提交]]，对数据的修改就[[永久保存]]在数据库中，即使系统崩溃或断电也不会丢失。'
      },
      {
        id: 'pge05',
        priority: 'contradiction',
        priorityLabel: '🗺️ ER图必考(B卷)',
        chapter: '第1讲 · ER图转关系模式',
        lessonId: 'pg1',
        points: '高频大题',
        title: '简答 5：【ER 图转关系模式】医院门诊系统 ER 图（医生-病人 M:N，联系「接诊」含就诊日期、诊断结果）',
        mnemonic: '口诀：M:N 拆出第 3 张表「接诊」，拉入医生号 FK + 病人号 FK + 就诊日期作复合 PK，再放诊断结果！',
        scoringTip: '写出 3 个关系模式，接诊表必须标明两个外键 FK、复合主键 PK，并包含「就诊日期、诊断结果」两个联系属性。',
        answer: '1. <strong>医生</strong>(<u>[[医生号]]</u> [PK], 姓名, 科室)<br>2. <strong>病人</strong>(<u>[[病人号]]</u> [PK], 姓名, 电话)<br>3. <strong>接诊</strong>(<u>[[医生号]] [FK→医生], [[病人号]] [FK→病人], [[就诊日期]]</u> [复合PK], [[诊断结果]])<br>（注：若默认同一病人不重复挂同一医生，复合主键写作 <code>(医生号, 病人号)</code> 亦得分）'
      },
      {
        id: 'pge06',
        priority: 'core',
        priorityLabel: '⚙️ 触发器高频',
        chapter: '第6讲 · 触发器',
        lessonId: 'pg6',
        points: '简答必考',
        title: '简答 6：BEFORE 触发器的 RETURN NULL 和 RETURN NEW 分别有什么作用？',
        mnemonic: '口诀：RETURN NEW = 绿灯放行（把新数据写入表）；RETURN NULL = 红灯静默拦截（取消本行操作且不报错）！',
        scoringTip: '点明前提是行级（FOR EACH ROW）BEFORE 触发器，对比“继续执行写入”与“跳过/取消当前行操作”。',
        answer: '1. <strong>[[RETURN NEW]]</strong>：在行级 BEFORE 触发器中表示[[放行并继续执行]]当前操作，将（可能已被触发器修改过的）[[NEW 行数据]]真正写入目标表。<br>2. <strong>[[RETURN NULL]]</strong>：在行级 BEFORE 触发器中表示[[拦截并取消]]对当前这一行的 INSERT/UPDATE/DELETE 操作（直接跳过写入且不抛错），不影响同语句其他行。'
      },
      {
        id: 'pge07',
        priority: 'core',
        priorityLabel: '⚙️ 触发器高频',
        chapter: '第6讲 · 触发器',
        lessonId: 'pg6',
        points: '简答必考',
        title: '简答 7：在 PostgreSQL 的 INSERT 触发器中，NEW 和 OLD 分别代表什么？OLD 在 INSERT 场景下是什么值？',
        mnemonic: '口诀：INSERT 无中生有只生新行——NEW 代表新插入的那行记录，OLD 在 INSERT 下值为 NULL！',
        scoringTip: '共有两问，第二问务必明确写出「OLD 的值是 NULL（未赋值）」。',
        answer: '1. <strong>[[NEW]] 的含义</strong>：代表本次 INSERT 操作即将插入（BEFORE）或刚刚插入（AFTER）的[[新数据行记录]]，可通过 <code>NEW.列名</code> 读写各字段。<br>2. <strong>[[OLD]] 的含义及值</strong>：OLD 用于存放变更或删除前的旧数据行；但在 [[INSERT]] 场景下插入前根本不存在旧行，因此 <strong>OLD 的值为 [[NULL]]</strong>（未赋值）。'
      },
      {
        id: 'pge08',
        priority: 'core',
        priorityLabel: '⚙️ 函数vs过程',
        chapter: '第5讲 · 函数与过程',
        lessonId: 'pg5',
        points: '简答必考',
        title: '简答 8：FUNCTION 和 PROCEDURE 在返回值上有什么区别？调用方式有何不同？',
        mnemonic: '口诀：函数必有返回用 SELECT 调；过程没有返回用 CALL 调（顺手补一句过程内部还能 COMMIT/ROLLBACK）！',
        scoringTip: '紧扣题干两问（返回值区别 + 调用语句 SELECT vs CALL），再补一句事务控制差异更稳妥。',
        answer: '1. <strong>返回值区别</strong>：[[FUNCTION]]（函数）[[必须有返回值]]（需用 <code>RETURNS</code> 声明返回类型）；[[PROCEDURE]]（存储过程）[[没有返回值]]（如需传出值只能用 OUT/INOUT 参数）。<br>2. <strong>调用方式不同</strong>：FUNCTION 使用 [[SELECT]] 语句调用（可嵌在查询表达式中）；PROCEDURE 必须使用 [[CALL]] 语句单独调用。<br>3. <strong>事务能力补充</strong>：PROCEDURE 支持在内部执行 [[COMMIT / ROLLBACK]] 控制事务，而 FUNCTION 不可以。'
      },
      {
        id: 'pge09',
        priority: 'core',
        priorityLabel: '📸 隔离级别',
        chapter: '第7讲 · 隔离级别',
        lessonId: 'pg7',
        points: '简答高频',
        title: '简答 9：在 READ COMMITTED 和 REPEATABLE READ 隔离级别下，多次读取同一行，若另一事务修改并提交后，两次读取的结果有何不同？',
        mnemonic: '口诀：RC 每句重拍快照 → 第2次读到新值（两次不同）；RR 锁死事务初快照 → 第2次仍读旧值（两次完全一致）！',
        scoringTip: '分别写清两种级别下第二次读到的是“新提交的值（结果不同）”还是“原来的旧值（结果相同）”及快照原因。',
        answer: '1. <strong>[[READ COMMITTED]]（读已提交，PG 默认）</strong>：每条 SELECT 语句都会重新获取最新已提交快照，因此第二次读取会读到另一事务[[修改并提交后的新值]]，前后两次读取结果[[不同]]（出现[[不可重复读]]）。<br>2. <strong>[[REPEATABLE READ]]（可重复读）</strong>：整个事务期间始终复用本事务第一条语句建立的快照，因此第二次读取仍看到[[原来的旧值]]，前后两次读取结果[[完全一致]]。'
      },
      {
        id: 'pge10',
        priority: 'contradiction',
        priorityLabel: '🗺️ ER图必考(C卷)',
        chapter: '第1讲 · ER图转关系模式',
        lessonId: 'pg1',
        points: '高频大题',
        title: '简答 10：【ER 图转关系模式】图书馆借阅系统 ER 图（读者-图书 M:N，联系「借阅」含借书日期、还书日期）',
        mnemonic: '口诀：M:N 拆出第 3 张表「借阅」，拉入读者号 FK + 书号 FK + 借书日期作复合 PK，再放还书日期！',
        scoringTip: '写出 3 个关系模式，借阅表标清两个 FK、复合 PK，并写全「借书日期、还书日期」两个属性。',
        answer: '1. <strong>读者</strong>(<u>[[读者号]]</u> [PK], 姓名, 类型)<br>2. <strong>图书</strong>(<u>[[书号]]</u> [PK], 书名, 作者)<br>3. <strong>借阅</strong>(<u>[[读者号]] [FK→读者], [[书号]] [FK→图书], [[借书日期]]</u> [复合PK], [[还书日期]])<br>（注：若默认同一读者不重借同一本书，复合主键写作 <code>(读者号, 书号)</code> 亦得分）'
      },
      {
        id: 'pge11',
        priority: 'core',
        priorityLabel: '🔗 外键级联',
        chapter: '第1讲 · 外键策略',
        lessonId: 'pg1',
        points: '简答高频',
        title: '简答 11：外键的 ON DELETE CASCADE 和 ON DELETE RESTRICT 有什么区别？',
        mnemonic: '口诀：删父表记录时——CASCADE 是「连坐」把子表关联行一并删掉；RESTRICT 是「拦住报错」有子表引用就不准删！',
        scoringTip: '紧扣“删除父表（主表）被引用行时，数据库对子表相关行的处理行为”作对比。',
        answer: '1. <strong>[[ON DELETE CASCADE]]（级联删除）</strong>：删除父表中的某一行时，数据库会自动把子表中所有引用该父行的[[关联子行一并删除]]。<br>2. <strong>[[ON DELETE RESTRICT]]（限制删除）</strong>：删除父表某一行时，只要子表中[[仍存在引用该行的记录]]，数据库就[[直接报错并拒绝删除]]该父行。'
      },
      {
        id: 'pge12',
        priority: 'core',
        priorityLabel: '🪟 视图对比',
        chapter: '第4讲 · 视图与物化视图',
        lessonId: 'pg4',
        points: '简答必考',
        title: '简答 12：视图和物化视图在数据存储方式上有什么区别？',
        mnemonic: '口诀：普通视图不存数据只存 SQL（每次实时算）；物化视图把结果物理存磁盘（查得快但需手动 REFRESH）！',
        scoringTip: '写清“是否物理存储数据”+“查询时是实时执行底层 SQL 还是读预存快照”+“REFRESH MATERIALIZED VIEW 刷新”。',
        answer: '1. <strong>[[普通视图（VIEW）]]</strong>：[[不物理存储数据]]，仅在系统目录中保存一条 SELECT 查询定义；每次查询时都[[实时执行底层 SQL]] 从基表读取最新数据。<br>2. <strong>[[物化视图（MATERIALIZED VIEW）]]</strong>：像真实表一样将查询结果[[物理存储在磁盘]]上占用空间，查询直接读预存结果因此更快；但数据[[不会随基表自动更新]]，需手动执行 [[REFRESH MATERIALIZED VIEW]] 刷新。'
      }
    ],

    // ================= ⚡ 1 小时极简冲刺短卡（12 张超短默写卡·一小点一行·考场直接抄） =================
    sprintDeck: {
      tabLabel: '⚡ 1小时极简短卡',
      shortTitle: '⚡ 1 小时极简短卡背题舱（12 张极简满分答案）',
      title: '⚡ 考前 1 小时极简冲刺（12 张 2–4 短行采分词卡）',
      subtitle: '砍掉一切废话！每题只留阅卷老师看的那 2–4 行核心采分词：3道ER图套公式 + 9道二选一对比',
      groups: [
        { id: 'all', label: '全部 12 题' },
        { id: 'er3', label: '🗺️ 3道ER图必考 (3)' },
        { id: 'prog4', label: '⚙️ 函数/触发器/视图 (4)' },
        { id: 'tx5', label: '🔐 事务/隔离/约束/权限 (5)' }
      ],
      templateBtnLabel: '🎯 ER图转关系模式 2 条铁律',
      templateHideLabel: '🙈 收起 ER 图铁律',
      templateHtml: '<strong>🗺️ 任何 ER 图转关系模式 2 步拿满分</strong>：<br>1. <strong>1:N 联系</strong>（如顾客 1:N 订单）：<strong>不建新表</strong>，把 1 方主键塞进 N 方标 <code>[FK]</code>。<br>2. <strong>M:N 联系</strong>（包含/接诊/借阅）：<strong>单独新建第 3 张中间表</strong>，拉双方主键做 <code>[复合PK + 双FK]</code>，再把菱形上的属性塞进去！',
      items: [
        {
          id: 'pgsp01',
          syncEssayId: 'pge01',
          sprintGroup: 'er3',
          priority: 'contradiction',
          priorityLabel: '🗺️ ER图 #1',
          chapter: '简答 #1 · A卷网上书店',
          lessonId: 'pg1',
          points: '4张表',
          title: '01 【ER图】网上书店（顾客 1:N 订单 M:N 图书，含数量）',
          mnemonic: '4张表：顾客、图书、订单(带顾客FK)、订单明细(复合PK+数量)',
          answer: '1. 顾客(<u>[[顾客编号]]</u> [PK], 姓名, 电话, 地址)<br>2. 图书(<u>[[书号]]</u> [PK], 书名, 作者, 单价)<br>3. 订单(<u>[[订单号]]</u> [PK], 下单时间, 总金额, [[顾客编号]] [FK])<br>4. 订单明细(<u>[[订单号]] [FK], [[书号]] [FK]</u> [复合PK], [[数量]])',
          scoringTip: '必写 4 行，检查 4 个 PK、3 个 FK 和末尾的「数量」！'
        },
        {
          id: 'pgsp05',
          syncEssayId: 'pge05',
          sprintGroup: 'er3',
          priority: 'contradiction',
          priorityLabel: '🗺️ ER图 #5',
          chapter: '简答 #5 · B卷医院门诊',
          lessonId: 'pg1',
          points: '3张表',
          title: '02 【ER图】医院门诊（医生 M:N 病人，接诊含就诊日期、诊断结果）',
          mnemonic: '3张表：医生、病人、接诊(医生号FK+病人号FK+就诊日期 复合PK, 诊断结果)',
          answer: '1. 医生(<u>[[医生号]]</u> [PK], 姓名, 科室)<br>2. 病人(<u>[[病人号]]</u> [PK], 姓名, 电话)<br>3. 接诊(<u>[[医生号]] [FK], [[病人号]] [FK], [[就诊日期]]</u> [复合PK], [[诊断结果]])',
          scoringTip: 'M:N 必拆出第 3 张「接诊」表，两个 FK + 就诊日期 + 诊断结果！'
        },
        {
          id: 'pgsp10',
          syncEssayId: 'pge10',
          sprintGroup: 'er3',
          priority: 'contradiction',
          priorityLabel: '🗺️ ER图 #10',
          chapter: '简答 #10 · C卷图书馆借阅',
          lessonId: 'pg1',
          points: '3张表',
          title: '03 【ER图】图书馆借阅（读者 M:N 图书，借阅含借书日期、还书日期）',
          mnemonic: '3张表：读者、图书、借阅(读者号FK+书号FK+借书日期 复合PK, 还书日期)',
          answer: '1. 读者(<u>[[读者号]]</u> [PK], 姓名, 类型)<br>2. 图书(<u>[[书号]]</u> [PK], 书名, 作者)<br>3. 借阅(<u>[[读者号]] [FK], [[书号]] [FK], [[借书日期]]</u> [复合PK], [[还书日期]])',
          scoringTip: '和医院门诊一模一样的套路！换几个字直接白捡分！'
        },
        {
          id: 'pgsp06',
          syncEssayId: 'pge06',
          sprintGroup: 'prog4',
          priority: 'core',
          priorityLabel: '⚙️ 触发器 #6',
          chapter: '简答 #6 · BEFORE返回值',
          lessonId: 'pg6',
          points: '2短行',
          title: '04 BEFORE 触发器的 RETURN NULL 和 RETURN NEW 作用',
          mnemonic: 'NEW = 放行落盘；NULL = 静默拦截取消当前行',
          answer: '1. [[RETURN NEW]]：允许当前行操作[[继续执行]]，将（可能已修改的）[[NEW 数据]]写入表中<br>2. [[RETURN NULL]]：[[拦截并取消]]当前这一行的操作（跳过不写入，也不报错）',
          scoringTip: '记住是行级 BEFORE 触发器专属能力！'
        },
        {
          id: 'pgsp07',
          syncEssayId: 'pge07',
          sprintGroup: 'prog4',
          priority: 'core',
          priorityLabel: '⚙️ 触发器 #7',
          chapter: '简答 #7 · INSERT NEW/OLD',
          lessonId: 'pg6',
          points: '2短行',
          title: '05 INSERT 触发器中 NEW 和 OLD 代表什么？OLD 是什么值？',
          mnemonic: 'INSERT 只生新行：NEW=新行记录，OLD=NULL',
          answer: '1. [[NEW]]：代表本次 INSERT 即将或刚刚插入的[[新数据行记录]]<br>2. [[OLD]]：原本代表变更前的旧行；但 INSERT 插入前无旧行，故 OLD 值为 [[NULL]]',
          scoringTip: '顺手记选择 #39：若是 DELETE 触发器则反过来——OLD 有效、NEW 为 NULL！'
        },
        {
          id: 'pgsp08',
          syncEssayId: 'pge08',
          sprintGroup: 'prog4',
          priority: 'core',
          priorityLabel: '⚙️ 函数vs过程 #8',
          chapter: '简答 #8 · FUNCTION vs PROCEDURE',
          lessonId: 'pg5',
          points: '3短行',
          title: '06 FUNCTION 和 PROCEDURE 在返回值与调用方式上的区别',
          mnemonic: '函数有返回用 SELECT；过程无返回用 CALL（可 COMMIT）',
          answer: '1. 返回值：FUNCTION [[必须有返回值]]（RETURNS）；PROCEDURE [[没有返回值]]<br>2. 调用方式：FUNCTION 用 [[SELECT]] 调用；PROCEDURE 用 [[CALL]] 调用<br>3. 事务控制：PROCEDURE 内部可执行 [[COMMIT / ROLLBACK]]，FUNCTION 不能',
          scoringTip: '第 3 条顺手写上，阅卷老师直呼专业！'
        },
        {
          id: 'pgsp12',
          syncEssayId: 'pge12',
          sprintGroup: 'prog4',
          priority: 'core',
          priorityLabel: '🪟 视图 #12',
          chapter: '简答 #12 · 视图存储区别',
          lessonId: 'pg4',
          points: '2短行',
          title: '07 普通视图 VIEW 与物化视图在数据存储方式上的区别',
          mnemonic: '视图只存 SQL 不存数据（实时算）；物化物理存磁盘（需手动 REFRESH）',
          answer: '1. 普通视图：[[不物理存储数据]]，只存 SQL 定义，每次查询[[实时执行底层 SQL]]<br>2. 物化视图：将查询结果[[物理存储在磁盘]]上，查得快但[[不自动更新]]，需手动 [[REFRESH MATERIALIZED VIEW]]',
          scoringTip: '物理存储 vs 不物理存储 + REFRESH MATERIALIZED VIEW 必拿满分！'
        },
        {
          id: 'pgsp02',
          syncEssayId: 'pge02',
          sprintGroup: 'tx5',
          priority: 'core',
          priorityLabel: '🔐 权限 #2',
          chapter: '简答 #2 · 三级权限',
          lessonId: 'pg7',
          points: '3短行',
          title: '08 PostgreSQL「登录数据库 → 访问模式 → 操作表」三级权限',
          mnemonic: 'CONNECT 进库 → USAGE 进模式 → SELECT/INSERT/UPDATE/DELETE 操表',
          answer: '1. [[数据库级]]：需 [[LOGIN]] 登录实例，并有数据库的 [[CONNECT]] 连接权限<br>2. [[模式级（Schema）]]：需拥有该模式的 [[USAGE]] 访问权限（新建对象需 CREATE）<br>3. [[表对象级]]：需拥有具体表的 [[SELECT / INSERT / UPDATE / DELETE]] 读写权限',
          scoringTip: '按顺序写出 CONNECT → USAGE → SELECT 三把钥匙即可满分！'
        },
        {
          id: 'pgsp03',
          syncEssayId: 'pge03',
          sprintGroup: 'tx5',
          priority: 'core',
          priorityLabel: '🧱 约束 #3',
          chapter: '简答 #3 · PK vs UNIQUE',
          lessonId: 'pg1',
          points: '3短行',
          title: '09 PRIMARY KEY（主键）和 UNIQUE（唯一）约束的区别',
          mnemonic: '主键非空且仅 1 个；UNIQUE 可为 NULL 且可有多个',
          answer: '1. 空值：PRIMARY KEY [[不允许为 NULL]]；UNIQUE [[允许为 NULL]]<br>2. 数量：每张表最多 [[1 个]] PRIMARY KEY；但可有[[多个]] UNIQUE 约束<br>3. 作用：主键唯一标识实体行供外键引用；UNIQUE 仅保证普通列值不重复',
          scoringTip: 'NULL + 个数（1 vs 多）是核心采分点！'
        },
        {
          id: 'pgsp04',
          syncEssayId: 'pge04',
          sprintGroup: 'tx5',
          priority: 'core',
          priorityLabel: '💎 事务 #4',
          chapter: '简答 #4 · ACID 四特性',
          lessonId: 'pg7',
          points: '4短行',
          title: '10 简述事务的 ACID 四大特性',
          mnemonic: '原子全或无、一致合法态、隔离不干扰、持久永保存',
          answer: '1. [[原子性（Atomicity）]]：操作[[要么全执行，要么全回滚不执行]]<br>2. [[一致性（Consistency）]]：事务前后数据始终保持[[合法一致状态]]（守约束）<br>3. [[隔离性（Isolation）]]：并发事务之间[[相互隔离、互不干扰]]<br>4. [[持久性（Durability）]]：一旦 [[COMMIT 提交]]，修改[[永久保存]]不丢失',
          scoringTip: '四个词一一对应，30 秒背完！'
        },
        {
          id: 'pgsp09',
          syncEssayId: 'pge09',
          sprintGroup: 'tx5',
          priority: 'core',
          priorityLabel: '📸 隔离 #9',
          chapter: '简答 #9 · RC vs RR 两次读',
          lessonId: 'pg7',
          points: '2短行',
          title: '11 READ COMMITTED 与 REPEATABLE READ 下另一事务提交后两次读同一行差异',
          mnemonic: 'RC 读最新快照（两次不同）；RR 锁事务初快照（两次相同）',
          answer: '1. [[READ COMMITTED]]（默认）：每句取最新快照，第 2 次读到[[新提交的值]]，两次结果[[不同]]<br>2. [[REPEATABLE READ]]：全程复用事务开始快照，第 2 次仍读到[[原来的旧值]]，两次结果[[完全一致]]',
          scoringTip: '写清“新值/不同” vs “旧值/一致”即可满分！'
        },
        {
          id: 'pgsp11',
          syncEssayId: 'pge11',
          sprintGroup: 'tx5',
          priority: 'core',
          priorityLabel: '🔗 外键 #11',
          chapter: '简答 #11 · CASCADE vs RESTRICT',
          lessonId: 'pg1',
          points: '2短行',
          title: '12 外键 ON DELETE CASCADE 和 ON DELETE RESTRICT 的区别',
          mnemonic: 'CASCADE 连坐删子行；RESTRICT 有子行就拒绝删父行',
          answer: '1. [[ON DELETE CASCADE]]（级联）：删父表行时，自动把子表[[引用的关联行一并删除]]<br>2. [[ON DELETE RESTRICT]]（限制）：只要子表[[仍有引用该行的记录]]，就[[报错禁止删除]]父行',
          scoringTip: '再顺手记选择 #16：ON DELETE SET NULL 是把子表外键置为 NULL！'
        }
      ]
    },

    // ================= 🚨 考前 10 分钟考场手机一屏救命速看 =================
    last10Min: {
      bannerTitle: '🚨 考前 10 分钟救命速看（手机一屏全览）',
      bannerSub: '书店4表关联速览(免背) · 3道ER图答案 · SQL编程4大高危骨架 · 选择简答8条铁律',
      hintPrefix: '考题暗号：',
      title: '🚨 PostgreSQL 考前 10 分钟·考场救命速看',
      subtitle: '进考场收手机前只看这一页！考卷会给表结构无需死背，重点抽背 ER 图、4 段 SQL 骨架与 8 条铁律！',
      sections: [
        {
          badge: '👀 考卷会给表结构 · 熟悉主外键关系即可（无需死背拼写）',
          tone: 'accent',
          title: '一、网上书店 4 张表关联速览（看懂哪列连哪列就行，考卷自带表结构）',
          items: [
            { tag: '顾客 customer (c)', text: '主键 cust_id ｜ 姓名 cust_name ｜ 电话 phone ｜ 地址 address' },
            { tag: '图书 book (b)', text: '主键 isbn ｜ 书名 book_name ｜ 作者 author ｜ 单价 price' },
            { tag: '订单 orders (o)', text: '主键 order_id ｜ 时间 order_time ｜ 订单总金额 total ｜ 外键 cust_id→customer' },
            { tag: '明细 order_item (oi)', text: '复合主键+双外键 (order_id, isbn) ｜ 购买数量 buy_num ｜ 辅助表：big_orders、audit_log' }
          ]
        },
        {
          badge: '🥈 白捡大题分 · 3道ER图简答直接默写',
          tone: 'ok',
          title: '二、3 道 ER 图转关系模式标准答案（1:N 塞外键，M:N 拆新表！）',
          items: [
            { tag: '简答#1 网上书店', hint: '顾客1:N订单，订单M:N图书(数量)', text: '顾客([[顾客编号 PK]], 姓名, 电话, 地址)；图书([[书号 PK]], 书名, 作者, 单价)；订单([[订单号 PK]], 下单时间, 总金额, [[顾客编号 FK]])；订单明细([[(订单号FK, 书号FK) 复合PK]], [[数量]])。' },
            { tag: '简答#5 医院门诊', hint: '医生M:N病人，接诊(就诊日期、诊断结果)', text: '医生([[医生号 PK]], 姓名, 科室)；病人([[病人号 PK]], 姓名, 电话)；接诊([[(医生号FK, 病人号FK, 就诊日期) 复合PK]], [[诊断结果]])。' },
            { tag: '简答#10 图书馆借阅', hint: '读者M:N图书，借阅(借书日期、还书日期)', text: '读者([[读者号 PK]], 姓名, 类型)；图书([[书号 PK]], 书名, 作者)；借阅([[(读者号FK, 书号FK, 借书日期) 复合PK]], [[还书日期]])。' }
          ]
        },
        {
          badge: '🥉 编程压轴救命 · 最难背的4段SQL骨架',
          tone: 'accent',
          title: '三、SQL 编程题 4 大易忘语法骨架（考前扫 2 遍刻进脑海）',
          items: [
            { tag: '含 0 左连接统计', hint: '无订单显示0 / 从未售出显示0', text: 'FROM 左表 [[LEFT JOIN]] 右表 ON ... [[GROUP BY 主键, 名称]]；算订单数必写 [[COUNT(o.order_id)]]（禁写 COUNT(*)！），算总和必写 [[COALESCE(SUM(...), 0)]]！' },
            { tag: '冲突更新 & 回执', hint: '已存在则数量+1 / 返回更新或删除行', text: 'INSERT INTO order_item VALUES (...) [[ON CONFLICT (order_id, isbn)]] [[DO UPDATE SET buy_num = order_item.buy_num + 1]]；改删末尾加 [[RETURNING 列1, 列2]]（[[SELECT 禁用]]！）。' },
            { tag: 'plpgsql 函数壳', hint: 'get_book_sales / get_cust_total', text: 'CREATE OR REPLACE FUNCTION 名(p VARCHAR) [[RETURNS INT]] AS $$ [[DECLARE]] v INT; BEGIN SELECT COALESCE(SUM(...),0) [[INTO v]] FROM ...; [[RETURN v]]; END; $$ [[LANGUAGE plpgsql]];' },
            { tag: '触发器2步 & 索引', hint: 'trg_log_order / idx_orders_cust', text: '① FUNCTION fn() [[RETURNS TRIGGER]] ... VALUES ([[NEW.order_id]], ...) RETURN NEW; ② CREATE TRIGGER trg [[AFTER INSERT ON orders]] [[FOR EACH ROW]] [[EXECUTE FUNCTION fn()]]; ｜ [[CREATE INDEX idx_orders_cust ON orders(cust_id)]]（理由：外键常 JOIN + [[PG不自动给外键建索引]]）。' }
          ]
        },
        {
          badge: '⚡ 秒杀选择+简答 · 8条铁律零失误',
          tone: 'warn',
          title: '四、考场最爱挖坑的 8 条一句话铁律',
          items: [
            { tag: '① 7步执行顺序', text: '[[FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT]]（WHERE 里[[不能用列别名]]、[[不能写聚合]]！）。' },
            { tag: '② NULL 与金额自增', text: '判空必写 [[IS NULL]]；金额必选 [[NUMERIC]]；[[SERIAL]] = 序列+默认值，[[IDENTITY]] = SQL标准绑表自动清理。' },
            { tag: '③ PK vs UNIQUE', text: 'PRIMARY KEY [[非空且每表仅 1 个]]；UNIQUE [[允许 NULL 且每表可多个]]；外键 [[CASCADE 连坐删]]、[[RESTRICT 有引用拒删]]、[[SET NULL 置空]]。' },
            { tag: '④ 视图 vs 物化视图', text: '普通视图[[不存物理数据]]（实时算，不提写入速度）；物化视图[[物理存磁盘]]（查得快，需手动 [[REFRESH MATERIALIZED VIEW]]）。' },
            { tag: '⑤ 函数 vs 存储过程', text: 'FUNCTION [[必有返回 + SELECT 调 + 禁 COMMIT]]；PROCEDURE [[无返回 + CALL 调 + 内部可 COMMIT/ROLLBACK]]；[[LANGUAGE sql 可内联优化]]。' },
            { tag: '⑥ 触发器 NEW/OLD', text: 'BEFORE 中 [[RETURN NEW 放行]]、[[RETURN NULL 拦截取消]]；INSERT 时 [[OLD 为 NULL]]，DELETE 时 [[NEW 为 NULL]]。' },
            { tag: '⑦ 隔离级别 RC vs RR', text: 'PG 默认 [[READ COMMITTED]]（两次读不同）；[[REPEATABLE READ]] 两次读一致，在 PG 中同时避免[[脏读、不可重复读和幻读]]！' },
            { tag: '⑧ 三级权限 & 代数', text: '三道门：[[CONNECT]]（库）→ [[USAGE]]（模式）→ [[SELECT/DML]]（表）；关系代数：投影 [[π 选列]]、选择 [[σ 选行]]、笛卡尔积 [[m×n]]。' }
          ]
        }
      ]
    },

    // ================= 词典与速记小抄（个人中心 -> 词典与小抄 随时查阅） =================
    cheatsheet: [
      {
        title: '⚡ 1. 网上书店 4 张核心表 + 2 张辅助表结构速查（考卷会提供，熟悉主外键关联即可，无需背诵）',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>表名（推荐别名）</th><th>主键 PK / 外键 FK</th><th>其余字段（类型）</th></tr></thead>
          <tbody>
            <tr><td><code>customer</code> (<code>c</code>)</td><td><code>cust_id</code> (PK)</td><td><code>cust_name</code>, <code>phone</code>, <code>address</code></td></tr>
            <tr><td><code>book</code> (<code>b</code>)</td><td><code>isbn</code> (PK)</td><td><code>book_name</code>, <code>author</code>, <code>price</code> (NUMERIC(8,2))</td></tr>
            <tr><td><code>orders</code> (<code>o</code>)</td><td><code>order_id</code> (PK), <code>cust_id</code> (FK→customer)</td><td><code>order_time</code> (TIMESTAMPTZ), <code>total</code> (NUMERIC(10,2))</td></tr>
            <tr><td><code>order_item</code> (<code>oi</code>)</td><td><code>(order_id, isbn)</code> (复合PK + 双FK)</td><td><code>buy_num</code> (INT)</td></tr>
            <tr><td><code>big_orders</code></td><td><code>order_id</code> (PK)</td><td><code>total</code>, <code>cust_id</code>（供第 14 题 <code>INSERT...SELECT</code> 写入）</td></tr>
            <tr><td><code>audit_log</code></td><td><code>log_id</code> (IDENTITY 自增PK)</td><td><code>order_id</code>, <code>note</code>, <code>changed_at</code>（供第 22 题触发器写入）</td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 2. 30 道 SQL 编程题 → 7 套乐高万能句型对照表（考前 5 分钟速扫）',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>积木编号（对应真题）</th><th>直接照抄的满分 SQL 骨架</th></tr></thead>
          <tbody>
            <tr><td><strong>① 单表筛选排序</strong><br><span class="muted">#1, #6, #15, #17</span></td><td><code>WHERE price BETWEEN 60 AND 100</code> ｜ <code>WHERE author LIKE '王%'</code> ｜ <code>WHERE address LIKE '%思明区%'</code> ｜ <code>WHERE EXTRACT(MONTH FROM order_time) = 3</code></td></tr>
            <tr><td><strong>② CASE WHEN 等级</strong><br><span class="muted">#8, #12</span></td><td><code>CASE WHEN total &gt;= 150 THEN '大额' WHEN total &gt;= 100 THEN '中额' ELSE '小额' END AS amount_level</code></td></tr>
            <tr><td><strong>③ 含 0 左连接统计★</strong><br><span class="muted">#2, #4, #9, #16</span></td><td><code>FROM 左表 LEFT JOIN 右表 ON ... GROUP BY 左主键, 名称</code><br>算个数：<code>COUNT(o.order_id)</code>（禁 <code>COUNT(*)</code>！）｜ 算总和：<code>COALESCE(SUM(oi.buy_num), 0)</code></td></tr>
            <tr><td><strong>④ 多表内连接 &amp; HAVING</strong><br><span class="muted">#19, #23, #24, #29</span></td><td><code>FROM order_item oi JOIN orders o ... JOIN customer c ... JOIN book b ...</code><br>分组后筛选：<code>GROUP BY author HAVING COUNT(*) &gt;= 2</code>（均价保留1位：<code>ROUND(AVG(price), 1)</code>）</td></tr>
            <tr><td><strong>⑤ 子查询 &amp; EXISTS</strong><br><span class="muted">#10, #18, #25, #27, #28</span></td><td><code>WHERE total &gt; (SELECT AVG(total) FROM orders)</code><br><code>WHERE [NOT] EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)</code></td></tr>
            <tr><td><strong>⑥ 视图 &amp; PG 特色写</strong><br><span class="muted">#3, #5, #7, #11, #13, #14, #26</span></td><td><code>CREATE OR REPLACE VIEW v AS SELECT ...</code> ｜ <code>UPDATE/DELETE ... RETURNING 列1, 列2;</code><br><code>INSERT INTO order_item VALUES (...) ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;</code></td></tr>
            <tr><td><strong>⑦ 函数 / 触发器 / 索引</strong><br><span class="muted">#20, #21, #22, #30</span></td><td>函数：<code>RETURNS INT AS $$ DECLARE v INT; BEGIN SELECT COALESCE(SUM(...),0) INTO v ...; RETURN v; END; $$ LANGUAGE plpgsql;</code><br>触发器：先建 <code>RETURNS TRIGGER</code> 函数，再 <code>CREATE TRIGGER trg AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION fn();</code><br>索引：<code>CREATE INDEX idx_orders_cust ON orders(cust_id);</code>（配外键 JOIN + 不自动建索引注释）</td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 3. 选择题 10 大「逢考必设陷阱」防骗清单',
        html: `<ul style="margin:6px 0 0;padding-left:18px;line-height:1.85;">
          <li>❌ “<code>NULL = NULL</code> 或 <code>'ABC' != NULL</code> 为 TRUE” → 错！任何 <code>= / !=</code> 遇 NULL 都不是 TRUE，必须写 <strong><code>IS NULL</code></strong>！</li>
          <li>❌ “物化视图会随基表自动更新 / 创建视图能提高写入速度” → 全错！物化视图需手动 <strong><code>REFRESH MATERIALIZED VIEW</code></strong>，视图不提写入速度！</li>
          <li>❌ “<code>SELECT ... RETURNING ...</code> 可以使用” → 错！<code>RETURNING</code> 只配 <strong><code>INSERT / UPDATE / DELETE</code></strong>，绝不能配 <code>SELECT</code>！</li>
          <li>❌ “<code>WHERE</code> 子句里可以用 <code>SELECT</code> 定义的列别名或 <code>SUM/COUNT</code>” → 错！<code>WHERE</code> 在 <code>GROUP BY</code> 和 <code>SELECT</code> 之前执行！</li>
          <li>❌ “<code>SELECT author, price, COUNT(*) FROM book GROUP BY author</code> 合法” → 错！<code>price</code> 没进 <code>GROUP BY</code> 也没包聚合函数，直接报错！</li>
          <li>❌ “<code>FUNCTION</code> 可以在内部执行 <code>COMMIT</code>” → 错！只有 <strong><code>PROCEDURE</code>（用 <code>CALL</code> 调）</strong> 才能在内部 <code>COMMIT / ROLLBACK</code>！</li>
          <li>❌ “<code>AFTER</code> 触发器可以修改 <code>NEW</code> 或拦截操作” → 错！改 <code>NEW</code> 和 <code>RETURN NULL</code> 拦截是 <strong><code>BEFORE</code> 触发器</strong>的专属特权！</li>
          <li>❌ “<code>INSERT</code> 触发器里 <code>OLD</code> 有值 / <code>DELETE</code> 触发器里 <code>NEW</code> 有值” → 反了！<code>INSERT</code> 时 <strong><code>OLD = NULL</code></strong>，<code>DELETE</code> 时 <strong><code>NEW = NULL</code></strong>！</li>
          <li>❌ “存金额用 <code>FLOAT</code> / <code>SERIAL</code> 是 SQL 标准 / <code>TIMESTAMP</code> 是数值类型” → 全错！金额用 <strong><code>NUMERIC</code></strong>，<strong><code>IDENTITY</code></strong> 才是 SQL 标准，<code>TIMESTAMP</code> 是时间类型！</li>
          <li>❌ “PG 默认隔离级别是 RR / RR 避免了所有并发异常” → 错！PG 默认是 <strong><code>READ COMMITTED</code></strong>；PG 的 <code>REPEATABLE READ</code> 避免<strong>脏读+不可重复读+幻读</strong>，但仍可能有写偏斜（<code>SERIALIZABLE</code> 才避所有异常）！</li>
        </ul>`
      }
    ],

    // 词典（34 词）与全部 45 道官方选择题由 courses/pg-2026-bank.js 注入
    glossary: [],
    quizzes: []
  });
})();
