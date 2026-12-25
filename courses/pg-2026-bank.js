/**
 * PostgreSQL 数据库（34 个零基础大白话词典 + 全部 45 道官方试卷选择题深度解析版）
 * 100% 严格核对试卷《PostgreSQL 数据库试卷》第一部分 1～45 题原题题干、选项与标准答案
 */
(function () {
  'use strict';

  var course = (window.ExamSprint.courses || []).find(function (c) { return c.id === 'pg-2026'; });
  if (!course) return;

  // ================= PostgreSQL 零基础专业名词大白话词典（34 词） =================
  course.glossary = [
    {
      term: '主键',
      aliases: ['PRIMARY KEY', 'PK'],
      en: 'Primary Key (PK)',
      category: '零基础入门',
      plain: '一张表里用来唯一锁定每一行的“身份证号”字段：绝对不能重复，也绝对不能为 NULL，每张表最多只能有 1 个主键。',
      analogy: '全班同学可以重名（cust_name 可重复），但学号/身份证号（cust_id）每人独一无二且必填。',
      exam: '简答 #3 必考 PRIMARY KEY vs UNIQUE；ER 图转关系模式必须标出每张表的 PK！',
      related: ['外键', '复合主键', 'UNIQUE']
    },
    {
      term: '外键',
      aliases: ['FOREIGN KEY', 'FK', 'REFERENCES'],
      en: 'Foreign Key (FK)',
      category: '零基础入门',
      plain: '子表里专门用来指向父表主键的“挂钩字段”（建表写作 REFERENCES 父表(主键)），保证引用完整性，防止填入不存在的编号。',
      analogy: '订单表 orders 里的 cust_id 就是挂钩，只能填 customer 表里真正存在的顾客编号（C001~C005），不能瞎填 C999。',
      exam: '1:N 联系把 1 方主键放进 N 方当 FK；简答 #11 考 ON DELETE CASCADE / RESTRICT；SQL #30 考给外键建索引！',
      related: ['主键', '索引']
    },
    {
      term: '复合主键',
      en: 'Composite Primary Key',
      category: '类型与约束',
      plain: '由两个或多个字段合体共同组成的主键，要求这几个字段的“组合”在全表唯一，且其中每一列都不能为 NULL。',
      analogy: '订单明细表里单看订单号会重复、单看书号也会重复，但「(订单号, 书号)」绑在一起就绝对唯一！',
      exam: '选择 #32：order_item 表主键 (order_id, isbn) 属于复合主键；M:N 联系拆出的中间表全用复合主键！',
      related: ['主键', 'CHECK']
    },
    {
      term: 'UNIQUE',
      aliases: ['唯一约束'],
      en: 'UNIQUE Constraint',
      category: '类型与约束',
      plain: '保证某列（或列组合）的值在全表中不重复的约束。与主键不同：UNIQUE 列允许为 NULL，且一张表可以定义多个 UNIQUE。',
      analogy: '员工表里「身份证号」是唯一的主键（必填），而「工位电话」「个人邮箱」都可以加 UNIQUE（不填留空 NULL 也行，填了就不能撞号）。',
      exam: '选择 #41 + 简答 #3（PRIMARY KEY vs UNIQUE 三点区别）。',
      related: ['主键', 'CHECK']
    },
    {
      term: 'CHECK',
      en: 'CHECK Constraint',
      category: '类型与约束',
      plain: '检查约束，用来限制某列存入的数据必须满足指定的布尔条件（例如 price >= 0 或 buy_num > 0）。',
      analogy: '游乐场入口的身高标尺牌：“不满 1.2 米不准入内”，不符合条件的数据直接报错拒收。',
      exam: '选择 #25：CHECK 约束的作用是「限制列值必须满足指定条件」。',
      related: ['UNIQUE', '复合主键']
    },
    {
      term: 'NUMERIC',
      en: 'Exact Decimal Numeric Type',
      category: '类型与约束',
      plain: '十进制定点数精确小数类型，例如 NUMERIC(8,2) 表示总长最多 8 位数字、其中小数占 2 位，完全没有二进制浮点误差。',
      analogy: '银行会计专用算盘，一分钱都不会多也不会少（不像 FLOAT 算 0.1+0.2 会变成 0.300000004）。',
      exam: '选择 #22 必考：存储金额（如 12345.67 元）优先选择 NUMERIC！选择 #45：TIMESTAMP 不是数值类型。',
      related: ['SERIAL', 'IDENTITY']
    },
    {
      term: 'SERIAL',
      en: 'Auto-increment Sequence Shorthand',
      category: '类型与约束',
      plain: 'PostgreSQL 传统自增列语法糖。它并不是真正的独立数据类型，本质是自动创建一个序列（SEQUENCE）并把列默认值设为 nextval(...)。',
      analogy: '政务大厅门口的叫号机（SEQUENCE）+ 自动帮你把吐出来的号码贴进表格默认栏。',
      exam: '选择 #20 原题：SERIAL 本质是「一个自动创建的序列(SEQUENCE) + 默认值」。',
      related: ['IDENTITY', 'NUMERIC']
    },
    {
      term: 'IDENTITY',
      en: 'GENERATED ALWAYS AS IDENTITY',
      category: '类型与约束',
      plain: '符合 SQL 标准的现代自增列写法，序列与表本身强绑定，删除表时自动一并清理，是 PostgreSQL 官方推荐替代 SERIAL 的写法。',
      analogy: '出厂内置在表体里的原装计数器，与表同生共死，跨标准 SQL 数据库通用。',
      exam: '选择 #21 原题：IDENTITY 是 SQL 标准，与表绑定，删除表自动清理。',
      related: ['SERIAL']
    },
    {
      term: 'NULL',
      en: 'Unknown / Missing Value',
      category: '基础与查询',
      plain: '代表“未知”或“缺失”，既不是数字 0，也不是空字符串 ""。任何值跟 NULL 用 = 或 != 比较结果都是 UNKNOWN（不是 TRUE）！',
      analogy: '没交卷同学的空白成绩栏：你问“他的分数等于另一个缺考同学吗？”答案不是“相等”，而是“不知道”。',
      exam: '选择 #1/#10：判空必须用 IS NULL / IS NOT NULL；COUNT(*) 统计所有行，COUNT(列名) 自动忽略 NULL！',
      related: ['COALESCE']
    },
    {
      term: 'COALESCE',
      en: 'COALESCE(val1, val2, ...)',
      category: '基础与查询',
      plain: '从左往右返回第一个不是 NULL 的参数值。考试头号用法 COALESCE(SUM(x), 0)，把无匹配行算出来的 NULL 兜底变成 0！',
      analogy: '备胎顶岗函数：一号选手如果缺席（NULL），二号备胎选手（0）立刻顶上！',
      exam: 'SQL 编程 #2、#9、#11、#16、#20、#21 只要遇到「无订单/未售出显示 0」必套 COALESCE(SUM(...), 0)！',
      related: ['NULL', 'JOIN']
    },
    {
      term: 'DISTINCT',
      en: 'SELECT DISTINCT col1, col2',
      category: '基础与查询',
      plain: '查询结果去重关键字。当后面跟多个列（如 DISTINCT author, price）时，是对这几列拼起来的“整体组合”去重。',
      analogy: '点名册按「(姓氏, 价格)」成对去重：只有作者和价格两项全都一模一样的两行，才会合并成一行。',
      exam: '选择 #36 原题：SELECT DISTINCT author, price FROM book 返回 author 和 price 的所有不同组合。',
      related: ['GROUP BY']
    },
    {
      term: 'LIKE',
      en: 'Pattern Matching (% and _)',
      category: '基础与查询',
      plain: '字符串模糊匹配运算符：% 代表任意 0 个或多个字符，_ 代表恰好 1 个字符。',
      analogy: "'王%' 像抓姓王的人（王字打头后面随便几个字）；'%思明区%' 像全文Ctrl+F搜包含思明区的地址。",
      exam: "SQL #6 姓王作者写 LIKE '王%'；SQL #15 地址在思明区写 LIKE '%思明区%'。",
      related: ['EXTRACT', 'CASE WHEN']
    },
    {
      term: 'CASE WHEN',
      en: 'CASE WHEN ... THEN ... ELSE ... END',
      category: '基础与查询',
      plain: 'SQL 里的多分支条件表达式（相当于 Python 的 if-elif-else），常用于按数值区间生成中文等级标签列。',
      analogy: '自动分拣贴标机：金额 >=150 贴「大额」，>=100 贴「中额」，其余统统贴「小额」，最后用 END AS 起列名。',
      exam: 'SQL #8（订单金额等级）与 SQL #12（图书价格等级 AS price_level）必写，千万别漏结尾的 END！',
      related: ['EXTRACT']
    },
    {
      term: 'EXTRACT',
      en: 'EXTRACT(field FROM timestamp)',
      category: 'PostgreSQL 特色',
      plain: '从日期或时间戳字段中精准提取年份（YEAR）、月份（MONTH）、日期（DAY）等数字部分的函数。',
      analogy: "拿镊子从 '2026-03-18 14:30:00+08' 里把月份数字 3 单独夹出来。",
      exam: 'SQL #17 原题：查询 3 月份订单写 WHERE EXTRACT(MONTH FROM order_time) = 3。',
      related: ['CASE WHEN']
    },
    {
      term: 'JOIN',
      aliases: ['INNER JOIN', 'LEFT JOIN', 'FULL OUTER JOIN', '多表连接'],
      en: 'SQL Table Join (INNER / LEFT / FULL)',
      category: '零基础入门',
      plain: '把两张或多张表按 ON 后面的关联条件（通常是主键=外键）横向拼接。INNER 只留双方匹配交集，LEFT 保留左表全行（右无补 NULL），FULL 保留两表全行。',
      analogy: '拿着订单表上的顾客号 C001，去顾客表把“张三”的姓名电话横向贴到订单右边。',
      exam: '选择 #8/#34/#42 + 编程半壁江山！见「无订单/未售出显 0」必用 LEFT JOIN + COUNT(右表列) + COALESCE！',
      related: ['外键', 'COALESCE']
    },
    {
      term: 'GROUP BY',
      aliases: ['分组'],
      en: 'GROUP BY Aggregation',
      category: '零基础入门',
      plain: '把表里具有相同列值的行折叠归成同一堆，再对每一堆算 COUNT（行数）、SUM（总和）、AVG（平均值）。',
      analogy: '把全校快递按「收件人学号」分堆，再数每堆有几个包裹、总重多少斤。',
      exam: '选择 #12/#37 报错铁律：用了 GROUP BY 后，SELECT 里的所有非聚合普通列必须全部写进 GROUP BY！',
      related: ['HAVING', 'NULL']
    },
    {
      term: 'HAVING',
      en: 'HAVING Clause (Group Filter)',
      category: '零基础入门',
      plain: '专门在 GROUP BY 分堆统计完之后，对每堆的聚合结果（如 SUM/COUNT/AVG）进行二次筛选的子句。',
      analogy: 'WHERE 是进场前安检（踢掉不合格单行）；HAVING 是分组比赛算完总分后，只留总分 >= 200 的小组晋级。',
      exam: '选择 #28 + SQL #19（HAVING SUM(total)>=200）+ SQL #29（HAVING COUNT(*)>=2）！',
      related: ['GROUP BY']
    },
    {
      term: 'EXISTS',
      aliases: ['NOT EXISTS'],
      en: 'EXISTS / NOT EXISTS Correlated Subquery',
      category: '基础与查询',
      plain: '存在性检测子查询：把外层当前行代入括号内查，只要能找到至少 1 行匹配就立刻返回 TRUE（EXISTS），一行都没有则 NOT EXISTS 为 TRUE。',
      analogy: '点名问“张三下过单吗？”去订单本翻到第一笔张三的单就立刻喊“有（EXISTS）”不用往下翻了；整本翻完都没有就是 NOT EXISTS。',
      exam: 'SQL #25（EXISTS 至少下一单）与 SQL #27（NOT EXISTS 从未下单）必背模板：WHERE [NOT] EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)。',
      related: ['JOIN', 'NULL']
    },
    {
      term: '关系代数',
      aliases: ['投影', '选择', '笛卡尔积'],
      en: 'Relational Algebra (π, σ, ×)',
      category: '基础与查询',
      plain: '关系数据库的数学理论基础：投影 π 负责纵向挑列，选择 σ 负责横向挑满足条件的行，笛卡尔积 R×S 把两表行两两配对（共 m×n 行）。',
      analogy: '切蛋糕：π（两根竖腿）是竖着切出想要的几列；σ 是横着片出想要的那几层行。',
      exam: '选择 #15（π 选列）、#17（σ 选行）、#26（笛卡尔积 m×n）三题联动稳拿 6 分！',
      related: ['JOIN']
    },
    {
      term: 'RETURNING',
      en: 'PostgreSQL RETURNING Clause',
      category: 'PostgreSQL 特色',
      plain: 'PostgreSQL 招牌回执子句，加在 INSERT / UPDATE / DELETE 末尾，可当场返回刚插入、刚改后或刚被删掉的行数据，省去再查一次。',
      analogy: 'ATM 机改完密码或取完钱后，当场吐出一张印着最新余额的回执凭条。',
      exam: '选择 #4/#11/#23（可用 INSERT/UPDATE/DELETE，绝不能配 SELECT！）+ SQL #5/#13/#26 必写！',
      related: ['ON CONFLICT']
    },
    {
      term: 'ON CONFLICT',
      aliases: ['UPSERT'],
      en: 'INSERT ... ON CONFLICT DO UPDATE',
      category: 'PostgreSQL 特色',
      plain: 'PostgreSQL 专属“冲突就更新（UPSERT）”语法：插入时若违反主键或唯一约束，不报错中断，而是自动改执行 DO UPDATE SET。',
      analogy: '网购点“加入购物车”：车里没这本书就新增一行，车里已经有这本书就自动把购买数量 +1！',
      exam: 'SQL #7 原题：ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;',
      related: ['RETURNING', '复合主键']
    },
    {
      term: '视图',
      aliases: ['VIEW', '普通视图'],
      en: 'VIEW（普通视图）',
      category: '视图与函数',
      plain: '一张“虚表”，磁盘上不物理存储任何数据行，只保存一条 SELECT 查询语句定义；每次查视图时实时执行底层 SQL。',
      analogy: '桌面上建的“快捷方式图标”：它自己不占空间存电影文件，双击它直接打开原文件夹里的最新内容。',
      exam: '选择 #2/#3 + 简答 #12 + SQL #3/#11：简化查询、保护敏感列、逻辑独立性（注意：绝不提高数据写入速度！）。',
      related: ['物化视图']
    },
    {
      term: '物化视图',
      aliases: ['MATERIALIZED VIEW'],
      en: 'MATERIALIZED VIEW',
      category: '视图与函数',
      plain: '把复杂查询算出来的结果像真表一样物理存储在磁盘上，查询速度极快，但基表数据变了它不会自动更新，需手动 REFRESH。',
      analogy: '把复杂的年度统计表提前打印成纸质手册放手边：翻看秒查，但原账本改了后必须手动重印（REFRESH MATERIALIZED VIEW）。',
      exam: '选择 #2/#38 + 简答 #12：物理存数据、查得更快、不自动更新、用 REFRESH MATERIALIZED VIEW 刷新！',
      related: ['视图']
    },
    {
      term: 'FUNCTION',
      aliases: ['函数'],
      en: 'PostgreSQL Function',
      category: '视图与函数',
      plain: '数据库函数：必须有返回值（RETURNS），用 SELECT 调用；但运行在外层事务中，内部绝不能执行 COMMIT 或 ROLLBACK。',
      analogy: 'Excel 里的公式函数 SUM()：喂进去参数必定算出一个结果吐出来，不能在算一半时自己擅自点保存关机。',
      exam: '选择 #6/#14/#19/#30 + 简答 #8 + SQL #20/#21（LANGUAGE sql 可内联优化；LANGUAGE plpgsql 可写 DECLARE 变量与流程控制）。',
      related: ['PROCEDURE', '触发器']
    },
    {
      term: 'PROCEDURE',
      aliases: ['存储过程'],
      en: 'PostgreSQL Stored Procedure',
      category: '视图与函数',
      plain: 'PostgreSQL 存储过程：没有返回值，必须用 CALL 独立调用；相比函数的核心优势是可以在内部执行 COMMIT / ROLLBACK 分段控制事务！',
      analogy: '财务月底批处理脚本：每跑完 1 万笔账就可以在内部自己盖章 COMMIT 落盘一次。',
      exam: '选择 #6/#14 + 简答 #8 必考对比：CALL 调用、无返回值、内部可 COMMIT / ROLLBACK！',
      related: ['FUNCTION', 'COMMIT']
    },
    {
      term: '触发器',
      aliases: ['TRIGGER', 'BEFORE触发器', 'AFTER触发器'],
      en: 'PostgreSQL Trigger (BEFORE / AFTER)',
      category: '视图与函数',
      plain: '绑在表上的事件监听器：对表做 INSERT/UPDATE/DELETE 前（BEFORE）或后（AFTER）自动触发执行指定函数。PG 必须分“先建 RETURNS TRIGGER 函数 + 再 CREATE TRIGGER”两步写。',
      analogy: 'BEFORE 像进场安检员（可改 NEW 数据，RETURN NULL 直接拦住不让进）；AFTER 像事后监控记账员（写 audit_log 日志）。',
      exam: '选择 #5/#18/#39 + 简答 #6/#7 + SQL #22！牢记 INSERT 时 OLD=NULL，DELETE 时 NEW=NULL！',
      related: ['FUNCTION']
    },
    {
      term: 'COMMIT',
      en: 'Commit Transaction',
      category: '事务与并发',
      plain: '正常结束当前事务，并将事务期间所做的全部增删改操作永久写入磁盘生效。',
      analogy: '网银转账输完验证码点下最终「确认提交」，资金正式划转落盘。',
      exam: '选择 #9：结束当前事务并使修改永久生效的语句是 COMMIT。',
      related: ['ROLLBACK', 'ACID']
    },
    {
      term: 'ROLLBACK',
      en: 'Rollback Transaction',
      category: '事务与并发',
      plain: '回滚并结束当前事务，把当前事务中所有尚未 COMMIT 提交的操作全部撤销，恢复到 BEGIN 前的原状。',
      analogy: '文档改乱了直接按「撤销全部未保存更改」，瞬间回到打开文件那一刻。',
      exam: '选择 #33：撤销当前事务中所有未提交的操作。',
      related: ['COMMIT', 'ACID']
    },
    {
      term: 'ACID',
      en: 'Atomicity, Consistency, Isolation, Durability',
      category: '事务与并发',
      plain: '事务四大特性：原子性（A，要么全做要么全不做）、一致性（C，从合法状态到合法状态守约束）、隔离性（I，并发互不干扰）、持久性（D，提交后永久保存）。',
      analogy: '银行转账铁律：扣款加款同生共死（A）、两边总额不变（C）、千人同时转不串账（I）、成交后断电不丢账（D）。',
      exam: '选择 #35 + 简答 #4 必背满分题！',
      related: ['COMMIT', 'ROLLBACK', 'READ COMMITTED', 'REPEATABLE READ']
    },
    {
      term: 'READ COMMITTED',
      aliases: ['读已提交'],
      en: 'Read Committed (PG Default Isolation)',
      category: '事务与并发',
      plain: 'PostgreSQL 默认事务隔离级别！每条 SQL 语句执行前都会重拍一张最新已提交快照：不会读到未提交脏数据，但同一事务内两次读同一行，若中间别人改了并提交，第二次会读到新值（不可重复读）。',
      analogy: '每次抬头看汇率牌都刷新成当前最新已成交价，前脚看 68、后脚别人成交了再看就变成 80。',
      exam: '选择 #24（PG 默认隔离级别）+ 简答 #9（两次读取结果不同）！',
      related: ['REPEATABLE READ', 'ACID']
    },
    {
      term: 'REPEATABLE READ',
      aliases: ['可重复读'],
      en: 'Repeatable Read Isolation',
      category: '事务与并发',
      plain: '可重复读隔离级别：整个事务从头到尾锁死第一条语句拍下的 MVCC 快照，别人中途怎么修改提交都看不见，多次读同一行结果绝对一致。在 PG 中同时避免了脏读、不可重复读和幻读！',
      analogy: '进考场那一秒给黑板拍了张照片，全程只低头看这张照片，外面黑板擦了重写也完全不影响你。',
      exam: '选择 #31/#44 + 简答 #9！注意 PG 的 RR 避三读，但未避免写偏斜（SERIALIZABLE 才避免所有并发异常）。',
      related: ['READ COMMITTED', 'ACID']
    },
    {
      term: '三级权限',
      aliases: ['CONNECT', 'USAGE'],
      en: 'Database -> Schema -> Table Privileges',
      category: '事务与并发',
      plain: 'PostgreSQL 访问表数据的三道权限关卡：① 数据库级（LOGIN + CONNECT 连库）→ ② 模式级（USAGE 访问 Schema）→ ③ 表级（SELECT/INSERT/UPDATE/DELETE 读写表）。',
      analogy: '进小区大门刷门禁（CONNECT）→ 进单元楼刷梯控（USAGE）→ 开自家防盗门（SELECT），少一把钥匙都进不去！',
      exam: '简答 #2 原题必背！按「数据库 → 模式 → 表」顺序写出 CONNECT、USAGE、SELECT。',
      related: ['索引']
    },
    {
      term: '索引',
      aliases: ['INDEX', 'B-Tree'],
      en: 'CREATE INDEX (B-Tree Index)',
      category: '事务与并发',
      plain: '给表字段建立的快速查找目录（PostgreSQL 默认 B-Tree 索引），避免从头到尾逐行翻找的全表扫描（Seq Scan）。',
      analogy: '新华字典前面的拼音检字表：直接翻到目标页码，不用把整本字典一页页翻一遍。',
      exam: 'SQL #30 必写：CREATE INDEX idx_orders_cust ON orders(cust_id); 理由：外键高频用于 JOIN 与按客户查询 + PG 不会自动给外键建索引！',
      related: ['外键', '主键']
    }
  ];

  // ================= 全部 45 道官方试卷选择题（原题 1:1 + 零基础通俗排雷解析） =================
  course.quizzes = [
    {
      id: 'pgq01', tag: '1.基础与执行顺序',
      question: '【第 1 题】在 SQL 中，以下关于 {{NULL}} 的说法正确的是（ ）。',
      options: ['判断是否为 NULL 必须用 IS NULL', 'COUNT(column) 会计数 NULL 值', 'NULL = NULL 的结果是 TRUE', "'ABC' != NULL 的结果是 TRUE"],
      answer: 0,
      explain: '<strong>人话秒懂</strong>：NULL 代表「未知」，任何值跟它用 <code>=</code> 或 <code>!=</code> 比结果都是 UNKNOWN（不是 TRUE），判空唯一写法是 <strong><code>IS NULL</code></strong>！<br><strong>排雷</strong>：B 错在 <code>COUNT(列名)</code> 会跳过 NULL（<code>COUNT(*)</code> 才计 NULL，见第 10 题）。'
    },
    {
      id: 'pgq02', tag: '3.视图与进阶特性',
      question: '【第 2 题】下列关于{{视图}}和{{物化视图}}的说法，<strong>错误</strong>的是（ ）。',
      options: ['物化视图的数据会随基表自动更新', 'REFRESH MATERIALIZED VIEW 可刷新物化视图', '视图不存储数据，每次查询实时执行底层 SQL', '物化视图将查询结果物理存储'],
      answer: 0,
      explain: '<strong>人话秒懂</strong>：物化视图就像“打印出来的纸质报表”，物理存盘查得快，但原表改了它<strong>不会自动更新</strong>，必须手动喊一声 <code>REFRESH MATERIALIZED VIEW</code>！联动第 38 题 + 简答 #12。'
    },
    {
      id: 'pgq03', tag: '3.视图与进阶特性',
      question: '【第 3 题】创建{{视图}}的主要目的<strong>不包括</strong>（ ）。',
      options: ['提高数据写入速度', '提供逻辑数据独立性', '简化复杂查询', '限制用户只能看到部分列'],
      answer: 0,
      explain: '<strong>人话秒懂</strong>：普通视图只是包了一层 SELECT 快捷方式，<strong>绝不可能提高写入速度</strong>（多表连接视图甚至没法直接写入）；B/C/D 都是视图的三大经典作用。'
    },
    {
      id: 'pgq04', tag: '3.视图与进阶特性',
      question: '【第 4 题】DELETE 语句中使用 {{RETURNING}} 子句后，可以获取什么信息？（ ）',
      options: ['被删除行的数据', '表的总行数', '数据库版本号', '删除操作耗时'],
      answer: 0,
      explain: '<strong>人话秒懂</strong>：<code>RETURNING</code> 就是“操作回执小票”——删行时加 <code>RETURNING order_id, total</code>（编程第 26 题），就能把刚删掉的那些行数据当场吐出来！联动第 11、23 题。'
    },
    {
      id: 'pgq05', tag: '4.函数过程触发器',
      question: '【第 5 题】关于 BEFORE 与 AFTER {{触发器}}，说法正确的是（ ）。',
      options: ['BEFORE 触发器可以修改 NEW 中的数据甚至拦截操作', 'AFTER 触发器可以修改 NEW 中的数据', 'BEFORE 触发器只能用于 INSERT 操作', 'AFTER 触发器可以拦截新增删改操作'],
      answer: 0,
      explain: '<strong>人话秒懂</strong>：BEFORE 是进门前的「安检员」，还没落盘，所以能改 <code>NEW</code> 的字段值，还能 <code>RETURN NULL</code> 直接拦截取消！AFTER 已经写进磁盘了，既不能改 NEW 也不能拦截（联动第 18 题 + 简答 #6）。'
    },
    {
      id: 'pgq06', tag: '4.函数过程触发器',
      question: '【第 6 题】PostgreSQL 存储过程（{{PROCEDURE}}）相比函数（{{FUNCTION}}）的核心优势是（ ）。',
      options: ['执行速度更快', '可以在内部进行 COMMIT/ROLLBACK 事务控制', '可以返回多行结果', '可以使用 SELECT 调用'],
      answer: 1,
      explain: '<strong>秒杀口诀</strong>：<strong>「函数 SELECT 必有回，过程 CALL 调能提交！」</strong>PROCEDURE 最大王牌就是内部能跑 <code>COMMIT / ROLLBACK</code>，而 FUNCTION 绝对不行（联动第 14、19 题 + 简答 #8）。'
    },
    {
      id: 'pgq07', tag: '1.基础与执行顺序',
      question: '【第 7 题】SQL 语句的逻辑执行顺序是（ ）。',
      options: ['SELECT → FROM → WHERE → GROUP BY → ORDER BY', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT', 'WHERE → FROM → SELECT → GROUP BY → HAVING', 'FROM → SELECT → WHERE → GROUP BY → ORDER BY'],
      answer: 1,
      explain: '<strong>必背黄金 7 步</strong>：<strong><code>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</code></strong>！先拿表、筛原始行、分堆、筛统计堆，第 5 步才跑 SELECT 起别名，最后排序截 LIMIT（联动第 13、28、40 题）。'
    },
    {
      id: 'pgq08', tag: '2.连接与分组',
      question: '【第 8 题】FULL OUTER JOIN 的结果包含（ ）。',
      options: ['仅左表所有行', '仅右表所有行', '仅两表都匹配的行', '两表所有行，无匹配处填 NULL'],
      answer: 3,
      explain: '<strong>人话秒懂</strong>：<code>INNER JOIN</code> 只要交集（C）；<code>LEFT JOIN</code> 保左表全行（A）；<code>FULL OUTER JOIN</code> 全外连接最博爱——<strong>左右两表所有行全都要，哪边没配对上就在哪边填 NULL</strong>！'
    },
    {
      id: 'pgq09', tag: '5.事务隔离与类型',
      question: '【第 9 题】PostgreSQL 中，以下哪条语句会结束当前事务并使修改永久生效？（ ）',
      options: ['BEGIN', 'ROLLBACK', 'COMMIT', 'SAVEPOINT'],
      answer: 2,
      explain: '<strong>四个词一次记清</strong>：<code>BEGIN</code> 开启事务；<strong><code>{{COMMIT}}</code> 提交并永久生效</strong>；<code>{{ROLLBACK}}</code> 撤销回滚（第 33 题）；<code>SAVEPOINT</code> 建局部存档点。'
    },
    {
      id: 'pgq10', tag: '2.连接与分组',
      question: '【第 10 题】<code>COUNT(*)</code> 和 <code>COUNT(列名)</code> 的区别是（ ）。',
      options: ['完全相同', 'COUNT(*) 不计 NULL，COUNT(列名) 计 NULL', 'COUNT(*) 计所有行，COUNT(列名) 不计 NULL', 'COUNT(列名) 比 COUNT(*) 快'],
      answer: 2,
      explain: '<strong>人话秒懂</strong>：<code>COUNT(*)</code> 数的是“有几行记录”（哪怕整行空着也算 1 行）；<code>COUNT(列名)</code> 只数该列非空的值，<strong>自动跳过 NULL 不数</strong>！这也是为什么 LEFT JOIN 算无订单客户必须写 <code>COUNT(o.order_id)</code>！'
    },
    {
      id: 'pgq11', tag: '3.视图与进阶特性',
      question: '【第 11 题】在支持 {{RETURNING}} 子句的数据库中，该子句<strong>不能</strong>搭配的语句是（ ）。',
      options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'],
      answer: 2,
      explain: '<strong>人话秒懂</strong>：<code>RETURNING</code> 是给写操作（<code>INSERT / UPDATE / DELETE</code>）吐回执用的；<code>SELECT</code> 自己本来就是返回查询结果的，不能画蛇添足加 RETURNING（联动第 4、23 题）。'
    },
    {
      id: 'pgq12', tag: '2.连接与分组',
      question: '【第 12 题】查询 <code>book</code> 表，以下 <code>{{GROUP BY}}</code> 用法合法的是（ ）。',
      options: ['SELECT author, price, COUNT(*) FROM book GROUP BY author;', 'SELECT author, COUNT(*) FROM book GROUP BY author;', 'SELECT book_name, COUNT(*) FROM book;', 'SELECT author, AVG(price) FROM book GROUP BY book_name;'],
      answer: 1,
      explain: '<strong>GROUP BY 铁律</strong>：SELECT 里出现的非聚合普通列，<strong>必须 100% 出现在 GROUP BY 里</strong>！A 多了 <code>price</code>（第 37 题就考它报错！），C 没写 GROUP BY 却混用普通列和 COUNT，D 按书名分组却查 author，只有 <strong>B</strong> 完全合法！'
    },
    {
      id: 'pgq13', tag: '1.基础与执行顺序',
      question: '【第 13 题】在 SQL 执行顺序中，<code>LIMIT</code> 子句在什么时候执行？（ ）',
      options: ['在 WHERE 过滤之前', '在 GROUP BY 之前', '在所有子句的最后', '在 HAVING 之前'],
      answer: 2,
      explain: '<strong>人话秒懂</strong>：必须把筛选、分组、挑列、<code>ORDER BY</code> 排名全都弄完了，<strong>最后一步</strong>才用 <code>LIMIT</code> 掐尖取前几名！'
    },
    {
      id: 'pgq14', tag: '4.函数过程触发器',
      question: '【第 14 题】以下关于 {{FUNCTION}} 和 {{PROCEDURE}} 的说法，正确的是（ ）。',
      options: ['FUNCTION 可以在内部执行 COMMIT', 'PROCEDURE 不能包含异常处理', '调用 FUNCTION 用 SELECT，调用 PROCEDURE 用 CALL', 'PROCEDURE 必须有返回值'],
      answer: 2,
      explain: '<strong>简答 #8 原版浓缩</strong>：FUNCTION 必须有返回值、用 <strong><code>SELECT</code></strong> 调、内部禁 COMMIT；PROCEDURE 无返回值、用 <strong><code>CALL</code></strong> 调、内部可 COMMIT 且支持异常处理！'
    },
    {
      id: 'pgq15', tag: '1.基础与执行顺序',
      question: '【第 15 题】{{关系代数}}中，投影运算（<code>π</code>）的含义是（ ）。',
      options: ['选取满足条件的行', '选取指定的列', '合并两个表的行', '求两个表的交集'],
      answer: 1,
      explain: '<strong>10秒巧记</strong>：<code>π</code> 长着两根竖直的腿 → 像刀竖着切表格 → <strong>选取指定的「列」</strong>（对应 SELECT 列名）！而横向选满足条件的「行」是第 17 题的选择运算 <code>σ</code>。'
    },
    {
      id: 'pgq16', tag: '5.事务隔离与类型',
      question: '【第 16 题】{{外键}}使用 <code>ON DELETE SET NULL</code> 策略时，删除父表一行后（ ）。',
      options: ['删除父行时一并删除子行', '子表相关行的外键被置为 NULL', '子表有引用时禁止删除父行', '删除子行时一并删除父行'],
      answer: 1,
      explain: '<strong>三兄弟一次背完</strong>：A 是 <code>CASCADE</code>（第 43 题，连坐一起删）；<strong>B 是 <code>SET NULL</code>（子表外键置空）</strong>；C 是 <code>RESTRICT</code>（第 29 题，有引用禁止删父行）！'
    },
    {
      id: 'pgq17', tag: '1.基础与执行顺序',
      question: '【第 17 题】在{{关系代数}}中，从表中选取满足条件的<strong>行</strong>的运算称为（ ）。',
      options: ['投影（π）', '选择（σ）', '连接（⋈）', '并（∪）'],
      answer: 1,
      explain: '<strong>对比记忆</strong>：挑满足条件的<strong>行</strong> = <strong>选择（<code>σ</code>）</strong>（对应 WHERE）；挑指定的<strong>列</strong> = 投影（<code>π</code>）（第 15 题）。'
    },
    {
      id: 'pgq18', tag: '4.函数过程触发器',
      question: '【第 18 题】以下哪种场景适合使用 BEFORE {{触发器}}？（ ）',
      options: ['记录操作审计日志', '在数据写入前校验或修改 NEW 中的值', '操作完成后更新汇总表', '数据变更完成后推送消息提醒'],
      answer: 1,
      explain: '<strong>人话秒懂</strong>：A/C/D 全是“等数据真正写成功之后再干的事”，都该用 <code>AFTER</code> 触发器（如编程第 22 题写审计日志）；只有在<strong>落盘前校验或改写 <code>NEW</code> 字段值</strong>必须用 <code>BEFORE</code>！'
    },
    {
      id: 'pgq19', tag: '4.函数过程触发器',
      question: '【第 19 题】以下关于 {{FUNCTION}} 的说法，<strong>错误</strong>的是（ ）。',
      options: ['FUNCTION 必须有返回值', 'LANGUAGE plpgsql 支持控制流和异常处理', 'FUNCTION 可用 SELECT 调用', 'FUNCTION 可以在内部执行 COMMIT'],
      answer: 3,
      explain: '<strong>送分双胞胎题</strong>（同第 6、14 题）：FUNCTION 运行在外层查询事务里，<strong>绝对不能在内部执行 COMMIT / ROLLBACK</strong>！想在内部 COMMIT 必须用存储过程 PROCEDURE。'
    },
    {
      id: 'pgq20', tag: '5.事务隔离与类型',
      question: '【第 20 题】{{SERIAL}} 类型本质上是什么？（ ）',
      options: ['一个独立的整数列', '一个带 NOT NULL 约束的列', '一个自动创建的序列(SEQUENCE) + 默认值', '一个 UUID 生成器'],
      answer: 2,
      explain: '<strong>必考概念</strong>：PostgreSQL 里并没有真正叫 SERIAL 的底层类型，写 <code>id SERIAL</code> 本质是 PG 自动帮你建了一个 <strong>序列（SEQUENCE）+ 把默认值设为 <code>nextval(...)</code></strong>（外加 NOT NULL）。'
    },
    {
      id: 'pgq21', tag: '5.事务隔离与类型',
      question: '【第 21 题】{{IDENTITY}} 列（<code>GENERATED ALWAYS AS IDENTITY</code>）与 {{SERIAL}} 的区别是（ ）。',
      options: ['IDENTITY 是 SQL 标准，与表绑定，删除表自动清理', 'SERIAL 是 SQL 标准', 'IDENTITY 不能从 1 开始', '两者完全等价'],
      answer: 0,
      explain: '<strong>对比记忆</strong>：<code>SERIAL</code> 是 PG 老式方言语法糖；<strong><code>GENERATED ALWAYS AS IDENTITY</code> 是正式 SQL 标准</strong>，序列与表强绑定，删表自动干净清理，官方更推荐！'
    },
    {
      id: 'pgq22', tag: '5.事务隔离与类型',
      question: '【第 22 题】存储金额（如 12345.67 元）时，应该优先选择的数据类型是（ ）。',
      options: ['FLOAT', 'NUMERIC', 'DOUBLE PRECISION', 'INTEGER'],
      answer: 1,
      explain: '<strong>财务铁律</strong>：<code>FLOAT</code> 和 <code>DOUBLE PRECISION</code> 是不精确的二进制浮点数（算钱会差一分钱！），<code>INTEGER</code> 存不了小数；存金额永远选精确十进制定点数 <strong><code>{{NUMERIC}}</code></strong>（如 <code>NUMERIC(10,2)</code>）！'
    },
    {
      id: 'pgq23', tag: '3.视图与进阶特性',
      question: '【第 23 题】以下哪个 DML 操作可以使用 {{RETURNING}} 子句？（ ）',
      options: ['仅 INSERT', 'INSERT 和 UPDATE', 'INSERT、UPDATE 和 DELETE', '仅 DELETE'],
      answer: 2,
      explain: '<strong>人话秒懂</strong>：增（<code>INSERT</code>）、改（<code>UPDATE</code>）、删（<code>DELETE</code>）三大写操作<strong>统统支持 <code>RETURNING</code></strong>！只有 <code>SELECT</code> 不能用（第 11 题）。'
    },
    {
      id: 'pgq24', tag: '5.事务隔离与类型',
      question: '【第 24 题】PostgreSQL 的默认事务隔离级别是（ ）。',
      options: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      answer: 1,
      explain: '<strong>必背防混</strong>：PostgreSQL 默认隔离级别是 <strong><code>{{READ COMMITTED}}</code>（读已提交）</strong>！（千万别跟 MySQL InnoDB 默认的 Repeatable Read 记混了！）'
    },
    {
      id: 'pgq25', tag: '5.事务隔离与类型',
      question: '【第 25 题】{{CHECK}} 约束的作用是（ ）。',
      options: ['保证列值不为空', '保证引用完整性', '限制列值必须满足指定条件', '保证列值唯一'],
      answer: 2,
      explain: '<strong>四个选项对应四大约束</strong>：A 是 <code>NOT NULL</code>；B 是 <code>FOREIGN KEY</code>（第 27 题）；<strong>C 是 <code>CHECK</code>（如 <code>CHECK(price >= 0)</code>）</strong>；D 是 <code>UNIQUE</code>（第 41 题）。'
    },
    {
      id: 'pgq26', tag: '1.基础与执行顺序',
      question: '【第 26 题】若 R 有 m 个元组、S 有 n 个元组，则笛卡尔积运算 <code>R × S</code> 结果元组数量为（ ）。',
      options: ['m', 'm−n', 'm×n', 'max(m,n)'],
      answer: 2,
      explain: '<strong>人话秒懂</strong>：“元组”就是“行”。笛卡尔积把 R 的每一行和 S 的每一行全部硬配对一遍（像 m 件上衣配 n 条裤子），总配对行数 = <strong><code>m × n</code></strong>！'
    },
    {
      id: 'pgq27', tag: '5.事务隔离与类型',
      question: '【第 27 题】<code>orders</code> 表通过 <code>cust_id varchar(10) REFERENCES customer(cust_id)</code> 建立{{外键}}约束，该约束的作用是（ ）。',
      options: ['保证 cust_id 列值不为空', '保证 cust_id 列值在全表唯一', '保证 cust_id 列值在 customer 表的主键（或唯一键）中存在', '限制 cust_id 列值的取值范围'],
      answer: 2,
      explain: '<strong>人话秒懂</strong>：外键管的是<strong>引用完整性</strong>——订单表里填的客户号，必须在 <code>customer</code> 表里真有其人（不能瞎编一个不存在的客户号）！注意：单写外键不禁止重复（张三可下多单），若没写 NOT NULL 也可为空。'
    },
    {
      id: 'pgq28', tag: '2.连接与分组',
      question: '【第 28 题】以下关于 <code>WHERE</code> 和 <code>{{HAVING}}</code> 的说法，正确的是（ ）。',
      options: ['WHERE 和 HAVING 可以互换使用', 'HAVING 不能和 GROUP BY 一起使用', 'WHERE 过滤原始行，HAVING 过滤分组后的结果', 'HAVING 在 GROUP BY 之前执行'],
      answer: 2,
      explain: '<strong>黄金口诀</strong>：<strong>「分堆前单行安检用 WHERE（禁写聚合），分堆后统计筛选用 HAVING（专写 SUM/COUNT）！」</strong>'
    },
    {
      id: 'pgq29', tag: '5.事务隔离与类型',
      question: '【第 29 题】{{外键}} <code>ON DELETE RESTRICT</code> 策略下的含义是（ ）。',
      options: ['删除父行时一并删除子行', '删除父行时子行外键置 NULL', '子表有引用时禁止删除父行', '删除子行时一并删除父行'],
      answer: 2,
      explain: '<strong>单词直译</strong>：<code>RESTRICT</code> = 限制/拦住！只要子表（如订单表）里还有记录引用这个客户，数据库就<strong>直接报错禁止删父行</strong>（简答 #11 必考对比 CASCADE）。'
    },
    {
      id: 'pgq30', tag: '4.函数过程触发器',
      question: '【第 30 题】PostgreSQL 中 <code>LANGUAGE sql</code> 与 <code>LANGUAGE plpgsql</code> 函数，说法正确的是（ ）。',
      options: ['sql 函数体量更重，仅适合复杂逻辑', '二者功能、性能、使用场景完全一致', 'plpgsql 不支持分支、循环等流程控制语句', 'sql 函数存在内联优化特性'],
      answer: 3,
      explain: '<strong>人话秒懂</strong>：简单纯查询函数写 <code>LANGUAGE sql</code> 更轻量，PG 查询优化器能直接把它<strong>内联（Inline）拆开揉进外层 SQL 里加速</strong>；而需要写 <code>DECLARE</code> 变量、<code>IF/LOOP</code> 分支循环时才用更强的 <code>LANGUAGE plpgsql</code>！'
    },
    {
      id: 'pgq31', tag: '5.事务隔离与类型',
      question: '【第 31 题】关于 PostgreSQL 的 {{REPEATABLE READ}} 隔离级别，以下描述正确的是（ ）。',
      options: ['允许事务读取到其他事务未提交的数据', '事务执行期间多次读取同一数据结果一致，不会出现不可重复读', '会产生脏读问题', '完全避免了所有并发异常，包括幻读'],
      answer: 1,
      explain: '<strong>高能防坑题</strong>：选 <strong>B</strong>！很多同学误选 D——虽然第 44 题考到 PG 的 RR 能避免「脏读、不可重复读和幻读」，但 D 说的是「完全避免了<strong>所有</strong>并发异常」，错在 RR 下仍可能出现<strong>写偏斜（Serialization Anomaly）</strong>，只有 <code>SERIALIZABLE</code> 才避免所有并发异常！'
    },
    {
      id: 'pgq32', tag: '5.事务隔离与类型',
      question: '【第 32 题】<code>order_item</code> 表的主键为 <code>(order_id, isbn)</code>，这属于（ ）。',
      options: ['单列主键', '外键', '复合主键', '唯一约束'],
      answer: 2,
      explain: '<strong>送分题</strong>：由两列或多列合体共同构成的主键，就叫<strong>{{复合主键}}</strong>！'
    },
    {
      id: 'pgq33', tag: '5.事务隔离与类型',
      question: '【第 33 题】{{ROLLBACK}} 语句的作用是（ ）。',
      options: ['提交当前事务', '撤销当前事务中所有未提交的操作', '创建保存点', '关闭数据库连接'],
      answer: 1,
      explain: '<strong>对比第 9 题</strong>：A 是 <code>COMMIT</code>；<strong>B 是 <code>ROLLBACK</code>（时光倒流，撤销本事务未提交操作）</strong>；C 是 <code>SAVEPOINT</code>。'
    },
    {
      id: 'pgq34', tag: '2.连接与分组',
      question: '【第 34 题】对 <code>order_item</code>、<code>orders</code>、<code>book</code> 三表进行 <code>INNER JOIN</code> 时，最终返回的行是（ ）。',
      options: ['三个表的笛卡尔积', '只有三张表都有匹配的行才保留', '左表全部行，其余表补 NULL', '右表全部行，其余表补 NULL'],
      answer: 1,
      explain: '<strong>人话秒懂</strong>：<code>INNER JOIN</code>（内连接）就是严格求交集——不管连两张表还是三张表，<strong>只有每张表都能按 ON 条件匹配上的行才会留下来</strong>（没卖出去的《SQL必知必会》在这一步会被过滤掉）。'
    },
    {
      id: 'pgq35', tag: '5.事务隔离与类型',
      question: '【第 35 题】事务的原子性（Atomicity）含义是（ ）。',
      options: ['事务提交后数据永久保存', '事务之间互不干扰', '事务内操作要么全执行要么全不执行', '事务使数据保持一致状态'],
      answer: 2,
      explain: '<strong>一题复习完整个简答 #4（{{ACID}}）</strong>：A 选项是<strong>持久性 D</strong>；B 选项是<strong>隔离性 I</strong>；<strong>C 选项（要么全做要么全不做）才是原子性 A</strong>；D 选项是<strong>一致性 C</strong>！'
    },
    {
      id: 'pgq36', tag: '1.基础与执行顺序',
      question: '【第 36 题】<code>SELECT {{DISTINCT}} author, price FROM book</code> 的含义是（ ）。',
      options: ['分别对 author 和 price 去重', '返回 author 和 price 的所有不同组合', '只对 author 去重', '等同于 SELECT author, price FROM book'],
      answer: 1,
      explain: '<strong>人话秒懂</strong>：<code>DISTINCT 列1, 列2</code> 会把后面跟着的所有列绑成一个整体——<strong>只有 author 和 price 同时一模一样的行才会被去重合并</strong>，返回所有不同的 <code>(author, price)</code> 组合！'
    },
    {
      id: 'pgq37', tag: '2.连接与分组',
      question: '【第 37 题】在 <code>book</code> 表中，以下查询中哪个会<strong>报错</strong>？（ ）',
      options: [
        'SELECT author, COUNT(*) FROM book GROUP BY author;',
        'SELECT author, price, COUNT(*) FROM book GROUP BY author;',
        'SELECT author, price, COUNT(*) FROM book GROUP BY author, price;',
        'SELECT author, COUNT(*) FROM book GROUP BY author HAVING COUNT(*)>1;'
      ],
      answer: 1,
      explain: '<strong>第 12 题的孪生题</strong>：看 <strong>B</strong>——只按 <code>author</code> 分了堆，却在 SELECT 里硬查非聚合列 <code>price</code>（王珊名下有多本不同价格的书，数据库没法填），当场报错！C 把 <code>price</code> 也加进了 GROUP BY 所以不报错。'
    },
    {
      id: 'pgq38', tag: '3.视图与进阶特性',
      question: '【第 38 题】与普通{{视图}}相比，{{物化视图}}的优点是（ ）。',
      options: ['数据始终是最新的', '查询速度更快，因为结果已预先计算并存储', '不需要占用存储空间', '可以自动更新'],
      answer: 1,
      explain: '<strong>空间换时间</strong>：A 和 C 是普通视图的优点（不占空间、实时最新）；物化视图占磁盘把复杂连接聚合结果提前算好存起来，最大优点就是<strong>查询速度更快</strong>！'
    },
    {
      id: 'pgq39', tag: '4.函数过程触发器',
      question: '【第 39 题】在{{触发器}}函数中，<code>TG_OP</code> 变量的值为 <code>DELETE</code> 时（ ）。',
      options: ['NEW 有效、OLD 为 NULL', 'OLD 有效、NEW 为 NULL', 'NEW 和 OLD 都有效', 'NEW 和 OLD 都为 NULL'],
      answer: 1,
      explain: '<strong>简答 #7 镜像秒杀</strong>：<code>INSERT</code> 是新造一行（<strong>NEW 有效、OLD 为 NULL</strong>）；<code>DELETE</code> 是删掉旧行（只有被删的旧行 <strong>OLD 有效、NEW 为 NULL</strong>）；<code>UPDATE</code> 是旧改新（两者都有效）！'
    },
    {
      id: 'pgq40', tag: '1.基础与执行顺序',
      question: '【第 40 题】在 <code>SELECT</code> 输出项中定义的列别名，下列说法正确的是（ ）。',
      options: ['WHERE 子句中可以直接使用该别名', '该别名在所有子句中都能直接使用', 'WHERE 子句执行在 SELECT 输出项之前，不能使用该别名', 'WHERE 和 SELECT 同时执行，别名可以使用'],
      answer: 2,
      explain: '<strong>第 7 题执行顺序直接秒杀</strong>：<code>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY</code>。跑第 2 步 <code>WHERE</code> 时还没轮到第 5 步 <code>SELECT</code> 起外号呢，所以 WHERE 里不能用列别名（<code>ORDER BY</code> 在 SELECT 后面就可以用）！'
    },
    {
      id: 'pgq41', tag: '5.事务隔离与类型',
      question: '【第 41 题】在 <code>CREATE TABLE</code> 中，用于保证某列的值在全表中不重复的约束是（ ）。',
      options: ['NOT NULL', 'UNIQUE', 'CHECK', 'FOREIGN KEY'],
      answer: 1,
      explain: '<strong>送分题</strong>：保证全表不重复（唯一）就是 <strong><code>{{UNIQUE}}</code></strong>！'
    },
    {
      id: 'pgq42', tag: '2.连接与分组',
      question: '【第 42 题】<code>LEFT JOIN</code> 和 <code>INNER JOIN</code> 的核心区别是（ ）。',
      options: ['LEFT JOIN 保留左表所有行，右表无匹配时填 NULL', 'LEFT JOIN 比 INNER JOIN 快', 'LEFT JOIN 只返回两表都匹配的行', 'LEFT JOIN 只能用于两表连接'],
      answer: 0,
      explain: '<strong>编程题核心地基</strong>：<code>LEFT JOIN</code> 保住左表每一行（像没下单的 C005 陈七），右表匹配不到就自动填 <code>NULL</code>；C 描述的是 <code>INNER JOIN</code>。'
    },
    {
      id: 'pgq43', tag: '5.事务隔离与类型',
      question: '【第 43 题】{{外键}}使用 <code>ON DELETE CASCADE</code> 策略时，删除 <code>customer</code> 表中一行后（ ）。',
      options: ['orders 表中引用该客户的行被一起删除', '子行外键被置为 NULL', '子行保持不变', '子行恢复默认值'],
      answer: 0,
      explain: '<strong>三兄弟收官</strong>（联动第 16、29 题 + 简答 #11）：<code>CASCADE</code> = 级联（连坐）！删父表顾客时，子表 <code>orders</code> 里属于他的订单行会被<strong>自动一并删除</strong>！'
    },
    {
      id: 'pgq44', tag: '5.事务隔离与类型',
      question: '【第 44 题】PostgreSQL 在 {{REPEATABLE READ}} 隔离级别下，可以避免哪些并发问题？（ ）',
      options: ['仅脏读', '脏读和不可重复读', '脏读、不可重复读和幻读', '仅幻读'],
      answer: 2,
      explain: '<strong>PostgreSQL 专属高分考点</strong>：标准 SQL 里 RR 允许幻读，但 <strong>PostgreSQL 的 REPEATABLE READ 基于 MVCC 事务级快照，把「脏读、不可重复读和幻读」三大并发读取问题全防住了</strong>！必选 <strong>C</strong>！'
    },
    {
      id: 'pgq45', tag: '5.事务隔离与类型',
      question: '【第 45 题】以下<strong>不属于</strong> PostgreSQL 数值类型的是（ ）。',
      options: ['NUMERIC', 'FLOAT', 'TIMESTAMP', 'BIGINT'],
      answer: 2,
      explain: '<strong>收官送分题</strong>：<code>NUMERIC</code>（精确小数）、<code>FLOAT</code>（浮点数）、<code>BIGINT</code>（8字节大整数）全是数值类型；<strong><code>TIMESTAMP</code> 是时间戳（日期时间类型）</strong>！'
    }
  ];
})();
