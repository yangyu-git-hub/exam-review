/**
 * PostgreSQL 数据库（词典与全 45 道官方选择题库）
 */
(function () {
  'use strict';

  var course = (window.ExamSprint.courses || []).find(function (c) { return c.id === 'pg-2026'; });
  if (!course) return;

  // ================= PostgreSQL 零基础专业名词大白话词典 =================
  course.glossary = [
    {
      term: 'NULL',
      en: 'Unknown / Missing Value',
      category: '基础与查询',
      plain: '表示“未知”或“缺失”，既不是数字 0，也不是空字符串 ""。任何值跟 NULL 用 = 或 != 比较都不会得到 TRUE！',
      analogy: '就像一张没填数字的空白格子，你问“空白格子等于另一个空白格子吗？”答案只能是“不知道”。',
      exam: '判断 NULL 必须用 IS NULL / IS NOT NULL；COUNT(列名) 会忽略 NULL，COUNT(*) 会统计 NULL。',
      related: ['COALESCE']
    },
    {
      term: 'COALESCE',
      en: 'COALESCE(val1, val2, ...)',
      category: '基础与查询',
      plain: '返回参数列表里第一个不是 NULL 的值。最常用写法 COALESCE(SUM(x), 0)，把聚合算出来的 NULL 安全替换成 0！',
      analogy: '备胎函数：第一个值如果是空的（NULL），就立刻顶上第二个备胎值 0。',
      exam: 'LEFT JOIN 统计无订单客户总额、未售出图书销量时必写 COALESCE(SUM(...), 0)！',
      related: ['NULL']
    },
    {
      term: 'NUMERIC',
      en: 'Exact Decimal Numeric Type',
      category: '类型与约束',
      plain: '定点数精确小数类型，例如 NUMERIC(8,2) 表示最多 8 位数字、其中小数占 2 位，完全没有浮点精度丢失。',
      analogy: '财务会计专用的算盘，一分钱都不会算错（不像 FLOAT 会出现 0.1+0.2=0.300000004）。',
      exam: '存储金额（如 12345.67 元）优先选择 NUMERIC！',
      related: ['SERIAL', 'IDENTITY']
    },
    {
      term: 'SERIAL',
      en: 'Auto-increment Sequence Shorthand',
      category: '类型与约束',
      plain: 'PostgreSQL 的传统自增语法糖，本质并不是一种独立类型，而是自动创建一个序列（SEQUENCE）并把默认值设为 nextval(...)。',
      analogy: '银行大厅的取号机（SEQUENCE）+ 自动帮你把取出来的号填进表格默认栏。',
      exam: '第 20 题必考：SERIAL 本质是「自动创建的序列(SEQUENCE) + 默认值」。',
      related: ['IDENTITY', 'NUMERIC']
    },
    {
      term: 'IDENTITY',
      en: 'GENERATED ALWAYS AS IDENTITY',
      category: '类型与约束',
      plain: '符合 SQL 标准的现代自增列写法，与表本身强绑定，删表时自动清理，PostgreSQL 官方比 SERIAL 更推荐它。',
      analogy: '原厂标配的内置编号器，跟表同生共死，所有标准 SQL 数据库都认它。',
      exam: '第 21 题：IDENTITY 是 SQL 标准，与表绑定，删除表自动清理。',
      related: ['SERIAL']
    },
    {
      term: '复合主键',
      en: 'Composite Primary Key',
      category: '类型与约束',
      plain: '由两个或多个字段合在一起共同组成主键，要求这几个字段的“组合”在全表唯一且都不能为 NULL。',
      analogy: '订单明细表里单看订单号会重复、单看书号也会重复，但「(订单号, 书号)」组合在一起就绝对唯一！',
      exam: 'order_item 表主键 (order_id, isbn) 属于复合主键（第 32 题 + ER 图简答）。',
      related: ['CHECK']
    },
    {
      term: 'CHECK',
      en: 'CHECK Constraint',
      category: '类型与约束',
      plain: '检查约束，用来限制某列存入的数据必须满足指定的逻辑条件（例如 price >= 0 或 score BETWEEN 0 AND 100）。',
      analogy: '安检门上的规则牌：“身高不满 1 米 2 不准上过山车”，不满足条件直接拒之门外。',
      exam: '第 25 题：CHECK 约束的作用是「限制列值必须满足指定条件」。',
      related: ['复合主键']
    },
    {
      term: 'RETURNING',
      en: 'PostgreSQL RETURNING Clause',
      category: 'PostgreSQL 特色',
      plain: 'PostgreSQL 极好用的特色子句，写在 INSERT / UPDATE / DELETE 末尾，可以直接把刚改完、刚插完或刚删掉的行返回给调用者。',
      analogy: '删文件或改价钱时顺手吐出一张回执小票，直接告诉你刚才动了哪几行、改成多少了。',
      exam: '可用于 INSERT、UPDATE、DELETE，绝对不能搭配 SELECT！编程第 5、13、26 题必写！',
      related: ['ON CONFLICT']
    },
    {
      term: 'ON CONFLICT',
      en: 'UPSERT (INSERT ... ON CONFLICT DO UPDATE)',
      category: 'PostgreSQL 特色',
      plain: 'PostgreSQL 的“冲突就更新（UPSERT）”语法：往表里插数据时，如果主键或唯一键已经存在，不报错，而是自动转成 UPDATE！',
      analogy: '往购物车加一本书：如果车里还没有就新加一行，如果已经有了就把数量直接 +1！',
      exam: '编程第 7 题必考：ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1。',
      related: ['RETURNING']
    },
    {
      term: '视图',
      en: 'VIEW（普通视图）',
      category: '视图与函数',
      plain: '一张“虚拟表”，本身不存储任何数据，只保存一条 SELECT 查询语句；每次查视图时数据库临时跑一遍底层 SQL。',
      analogy: '你给一个超长复杂查询建了个快捷方式图标：点开它看到的是实时最新数据，不占硬盘存副本。',
      exam: '目的：简化复杂查询、提供逻辑独立性、隐藏敏感列（注意：不会提高数据写入速度！）。',
      related: ['物化视图']
    },
    {
      term: '物化视图',
      en: 'MATERIALIZED VIEW',
      category: '视图与函数',
      plain: '把复杂查询的结果像真实表一样物理存储在磁盘上，查询速度飞快，但基表改数据时它不会自动跟着变！',
      analogy: '把复杂的月度报表提前打印成纸质复印件放桌上：查阅秒开，但账本改了后得手动重新打印（REFRESH）。',
      exam: '必须手动执行 REFRESH MATERIALIZED VIEW 刷新数据！',
      related: ['视图']
    },
    {
      term: 'FUNCTION',
      en: 'PostgreSQL 函数',
      category: '视图与函数',
      plain: '封装一段 SQL 或 plpgsql 逻辑的数据库函数：必须有返回值，用 SELECT 调用，但内部不能执行 COMMIT/ROLLBACK。',
      analogy: '一个计算器按钮：丢进去参数，一定吐出一个计算结果，可以直接塞在 SELECT 语句里用。',
      exam: 'LANGUAGE sql 支持内联优化；LANGUAGE plpgsql 支持变量/循环/异常（编程第 20/21 题）。',
      related: ['PROCEDURE']
    },
    {
      term: 'PROCEDURE',
      en: 'PostgreSQL 存储过程',
      category: '视图与函数',
      plain: '用 CALL 调用的数据库脚本过程，没有返回值，最大优势是可以在内部自由执行 COMMIT / ROLLBACK 分段提交事务。',
      analogy: '一份可分段盖章生效的批处理工作流脚本，干完一步就能立刻 COMMIT 落盘。',
      exam: '与 FUNCTION 对比高频：CALL 调用、无返回值、内部可 COMMIT/ROLLBACK！',
      related: ['FUNCTION', 'COMMIT']
    },
    {
      term: 'COMMIT',
      en: 'Commit Transaction',
      category: '事务与并发',
      plain: '提交当前事务，把事务里做的所有增删改永久写入数据库并结束事务。',
      analogy: '网购点下最终「确认付款」，钱货正式成交生效。',
      exam: '第 9 题：使修改永久生效并结束当前事务的语句是 COMMIT。',
      related: ['ROLLBACK', 'ACID']
    },
    {
      term: 'ROLLBACK',
      en: 'Rollback Transaction',
      category: '事务与并发',
      plain: '回滚事务，把当前事务中所有还没提交的增删改操作全部撤销，恢复到 BEGIN 之前的样子。',
      analogy: '写错一整页后按“一键时光倒流”，刚才做的修改全部作废恢复原状。',
      exam: '第 33 题：撤销当前事务中所有未提交的操作。',
      related: ['COMMIT', 'ACID']
    },
    {
      term: 'ACID',
      en: 'Atomicity, Consistency, Isolation, Durability',
      category: '事务与并发',
      plain: '数据库事务必须满足的四大黄金属性：原子性（全做或全不做）、一致性（守规则）、隔离性（并发互不干扰）、持久性（提交永不丢）。',
      analogy: '银行转账：A 扣 100 和 B 加 100 必须同时成功或同时取消（A），总额守恒（C），同时转不串账（I），转完断电也不丢（D）。',
      exam: '选择第 35 题 + 简答第 4 题必背！',
      related: ['COMMIT', 'ROLLBACK', 'READ COMMITTED', 'REPEATABLE READ']
    },
    {
      term: 'READ COMMITTED',
      en: '读已提交（PostgreSQL 默认隔离级别）',
      category: '事务与并发',
      plain: 'PostgreSQL 的默认事务隔离级别：每条 SQL 只能读到别人已经 COMMIT 提交的数据（绝不脏读），但同一事务内两次读同一行可能会看到别人刚提交的新值。',
      analogy: '每次抬头看大屏都刷新成最新已成交价，所以前后两次看可能价格变了（不可重复读）。',
      exam: '选择第 24 题 + 简答第 9 题必考！',
      related: ['REPEATABLE READ', 'ACID']
    },
    {
      term: 'REPEATABLE READ',
      en: '可重复读隔离级别',
      category: '事务与并发',
      plain: '整个事务期间锁定事务开始那一刻的 MVCC 数据快照，不管别人中途修改并提交了什么，本事务多次读取同一数据结果始终一致。',
      analogy: '进考场前给黑板拍了张照片，整个考试期间只看自己这张照片，黑板后面怎么改都看不到。',
      exam: 'PostgreSQL 的 RR 避免脏读、不可重复读和幻读（第 31、44 题 + 简答 9）！',
      related: ['READ COMMITTED', 'ACID']
    },
    {
      term: 'EXISTS',
      aliases: ['NOT EXISTS'],
      en: 'EXISTS / NOT EXISTS Correlated Subquery',
      category: '基础与查询',
      plain: '用来判断子查询是否能找到至少 1 条匹配记录：找到就返回 TRUE（EXISTS 成立），一行都找不到则 NOT EXISTS 成立。',
      analogy: '拿一张客户名单逐个去订单本里翻：只要翻到一笔订单就打勾（EXISTS），整本翻完一条没有就划给「从未下单」（NOT EXISTS）。',
      exam: 'SQL 编程第 25、27 题必考：WHERE [NOT] EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)。',
      related: ['NULL', 'COALESCE']
    },
    {
      term: '索引',
      aliases: ['INDEX', 'B-Tree'],
      en: 'CREATE INDEX (B-Tree Index)',
      category: '事务与并发',
      plain: '给表里的某列建立类似「书本目录」的快速查找结构（PostgreSQL 默认 B-Tree），查数据不用从第一行扫到最后一行。',
      analogy: '查新华字典先翻拼音目录直接定位页码，不用一页页从头翻到底（全表扫描）。',
      exam: 'SQL 第 30 题必背：CREATE INDEX idx_orders_cust ON orders(cust_id); PG 不会自动给外键建索引，手工建索引可加速 JOIN、WHERE 与外键检查！',
      related: ['复合主键', '视图']
    },
    {
      term: '主键',
      aliases: ['PRIMARY KEY', 'PK'],
      en: 'Primary Key (PK)',
      category: '零基础入门',
      plain: '一张表里用来唯一锁定每一行的“身份证号”字段：绝对不能重复，也绝对不能为 NULL，每张表只能有 1 个主键。',
      analogy: '全班同学可以重名（cust_name 可重复），但学号/身份证号（cust_id）每人独一无二且必填。',
      exam: '简答 #3 必考 PRIMARY KEY vs UNIQUE；ER 图转关系模式必须标出每张表的 PK！',
      related: ['外键', '复合主键']
    },
    {
      term: '外键',
      aliases: ['FOREIGN KEY', 'FK', 'REFERENCES'],
      en: 'Foreign Key (FK)',
      category: '零基础入门',
      plain: '一张表里专门用来指向另一张表主键的“挂钩字段”（建表写作 REFERENCES 父表(主键)），防止填入不存在的脏数据。',
      analogy: '订单表 orders 里的 cust_id 就是挂钩，只能填 customer 表里真正存在的顾客编号（C001~C005），不能瞎填一个不存在的 C999。',
      exam: '1:N 联系把 1 方主键放进 N 方当 FK；简答 #11 考 ON DELETE CASCADE / RESTRICT / SET NULL；第 30 题考给外键建索引！',
      related: ['主键', '索引']
    },
    {
      term: 'JOIN',
      aliases: ['INNER JOIN', 'LEFT JOIN', '多表连接'],
      en: 'SQL Table Join (INNER / LEFT / FULL)',
      category: '零基础入门',
      plain: '把两张有关联的表按共同字段（通常是主键=外键，写在 ON 后面）横向拼成一张宽表，从而一次查出跨表信息。',
      analogy: 'orders 表只有 cust_id（如 C001）没有姓名，通过 ON c.cust_id = o.cust_id 把 customer 表的姓名贴到订单旁边。',
      exam: '题目只要出现「无订单/未售出也要显示 0」，必须用 LEFT JOIN + COUNT(右表列) + COALESCE(SUM(...), 0)！',
      related: ['外键', 'COALESCE']
    },
    {
      term: 'GROUP BY',
      aliases: ['分组'],
      en: 'GROUP BY Aggregation',
      category: '零基础入门',
      plain: '把表里具有相同值的行归成同一堆（比如按 cust_id 分堆），然后对每一堆分别算 COUNT（个数）、SUM（总和）、AVG（均值）。',
      analogy: '把所有快递按收件人名字分堆，再数每个人有几个包裹、总共花了多少钱。',
      exam: '铁律：用了 GROUP BY 后，SELECT 里的普通列必须全部写进 GROUP BY，否则必须包在 COUNT/SUM/AVG 里！',
      related: ['HAVING', 'NULL']
    },
    {
      term: 'HAVING',
      en: 'HAVING Clause (Group Filter)',
      category: '零基础入门',
      plain: '专门用来筛选 GROUP BY 分组统计后的结果（比如“只留消费总额 >= 200 的客户”），可以在里面写 SUM/COUNT/AVG。',
      analogy: 'WHERE 是分堆之前先把不合格的单行踢掉；HAVING 是分完堆、算完每堆总和后再把不达标的整堆踢掉。',
      exam: '选择高频：WHERE 不能用聚合函数，过滤聚合结果必须用 HAVING（编程第 19、29 题）！',
      related: ['GROUP BY']
    },
    {
      term: '触发器',
      aliases: ['TRIGGER'],
      en: 'PostgreSQL Trigger',
      category: '视图与函数',
      plain: '绑在表上的“自动监控器”：每当有人对表执行 INSERT / UPDATE / DELETE 时，数据库自动运行一段指定函数（如自动写审计日志或拦截非法写入）。',
      analogy: '银行卡一发生消费（INSERT 订单），系统自动给你发一条短信记录（往 audit_log 插一行日志）。',
      exam: 'PG 写触发器永远 2 步：先建 RETURNS TRIGGER 函数，再 CREATE TRIGGER 绑定；简答 #6/#7 必背 BEFORE/RETURN NULL/NEW/OLD！',
      related: ['FUNCTION']
    }
  ];

  // ================= 全部 45 道官方 PostgreSQL 选择题 =================
  course.quizzes = [
    {
      id: 'pgq01', tag: '1.基础与执行顺序',
      question: '【第 1 题】在 SQL 中，以下关于 {{NULL}} 的说法正确的是（ ）。',
      options: ['判断是否为 NULL 必须用 IS NULL', 'COUNT(column) 会计数 NULL 值', 'NULL = NULL 的结果是 TRUE', "'ABC' != NULL 的结果是 TRUE"],
      answer: 0,
      explain: 'NULL 表示未知，任何 = 或 != 比较都不会得 TRUE，必须用 <strong><code>IS NULL</code></strong>；且 <code>COUNT(column)</code> 忽略 NULL。'
    },
    {
      id: 'pgq02', tag: '3.视图与进阶特性',
      question: '【第 2 题】下列关于{{视图}}和{{物化视图}}的说法，<strong>错误</strong>的是（ ）。',
      options: ['物化视图的数据会随基表自动更新', 'REFRESH MATERIALIZED VIEW 可刷新物化视图', '视图不存储数据，每次查询实时执行底层 SQL', '物化视图将查询结果物理存储'],
      answer: 0,
      explain: 'A 错！物化视图把结果物理存盘，<strong>不会随基表自动更新</strong>，必须手动执行 <code>REFRESH MATERIALIZED VIEW</code>！'
    },
    {
      id: 'pgq03', tag: '3.视图与进阶特性',
      question: '【第 3 题】创建{{视图}}的主要目的<strong>不包括</strong>（ ）。',
      options: ['提高数据写入速度', '提供逻辑数据独立性', '简化复杂查询', '限制用户只能看到部分列'],
      answer: 0,
      explain: '视图不能提高数据写入速度（很多复杂视图甚至根本不能直接写入）。'
    },
    {
      id: 'pgq04', tag: '3.视图与进阶特性',
      question: '【第 4 题】DELETE 语句中使用 {{RETURNING}} 子句后，可以获取什么信息？（ ）',
      options: ['被删除行的数据', '表的总行数', '数据库版本号', '删除操作耗时'],
      answer: 0,
      explain: '<code>DELETE ... RETURNING ...</code> 直接返回刚才被删掉的那些行的数据！'
    },
    {
      id: 'pgq05', tag: '4.函数过程触发器',
      question: '【第 5 题】关于 BEFORE 与 AFTER 触发器，说法正确的是（ ）。',
      options: ['BEFORE 触发器可以修改 NEW 中的数据甚至拦截操作', 'AFTER 触发器可以修改 NEW 中的数据', 'BEFORE 触发器只能用于 INSERT 操作', 'AFTER 触发器可以拦截新增删改操作'],
      answer: 0,
      explain: 'BEFORE 在真正落盘前执行，所以能改 <code>NEW</code> 字段值，还能 <code>RETURN NULL</code> 拦截操作；AFTER 已经落盘，不能再改也不能拦截！'
    },
    {
      id: 'pgq06', tag: '4.函数过程触发器',
      question: '【第 6 题】PostgreSQL 存储过程（{{PROCEDURE}}）相比函数（{{FUNCTION}}）的核心优势是（ ）。',
      options: ['执行速度更快', '可以在内部进行 COMMIT/ROLLBACK 事务控制', '可以返回多行结果', '可以使用 SELECT 调用'],
      answer: 1,
      explain: '核心优势：<strong>PROCEDURE 可以在内部执行 <code>COMMIT / ROLLBACK</code></strong>，而 FUNCTION 不可以！'
    },
    {
      id: 'pgq07', tag: '1.基础与执行顺序',
      question: '【第 7 题】SQL 语句的逻辑执行顺序是（ ）。',
      options: ['SELECT → FROM → WHERE → GROUP BY → ORDER BY', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT', 'WHERE → FROM → SELECT → GROUP BY → HAVING', 'FROM → SELECT → WHERE → GROUP BY → ORDER BY'],
      answer: 1,
      explain: '背死这 7 步：<strong>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</strong>！'
    },
    {
      id: 'pgq08', tag: '2.连接与分组',
      question: '【第 8 题】FULL OUTER JOIN 的结果包含（ ）。',
      options: ['仅左表所有行', '仅右表所有行', '仅两表都匹配的行', '两表所有行，无匹配处填 NULL'],
      answer: 3,
      explain: '全外连接保留左右两张表的全部行，哪一边没匹配上就补 NULL。'
    },
    {
      id: 'pgq09', tag: '5.事务隔离与类型',
      question: '【第 9 题】PostgreSQL 中，以下哪条语句会结束当前事务并使修改永久生效？（ ）',
      options: ['BEGIN', 'ROLLBACK', 'COMMIT', 'SAVEPOINT'],
      answer: 2,
      explain: '{{COMMIT}} 提交事务并使修改永久生效；{{ROLLBACK}} 撤销；BEGIN 开启；SAVEPOINT 创建保存点。'
    },
    {
      id: 'pgq10', tag: '2.连接与分组',
      question: '【第 10 题】<code>COUNT(*)</code> 和 <code>COUNT(列名)</code> 的区别是（ ）。',
      options: ['完全相同', 'COUNT(*) 不计 NULL，COUNT(列名) 计 NULL', 'COUNT(*) 计所有行，COUNT(列名) 不计 NULL', 'COUNT(列名) 比 COUNT(*) 快'],
      answer: 2,
      explain: '<code>COUNT(*)</code> 数整张表/分组的所有行数（哪怕全 NULL 也数）；<code>COUNT(列名)</code> 自动跳过该列为 {{NULL}} 的行！'
    },
    {
      id: 'pgq11', tag: '3.视图与进阶特性',
      question: '【第 11 题】在支持 {{RETURNING}} 子句的数据库中，该子句<strong>不能</strong>搭配的语句是（ ）。',
      options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'],
      answer: 2,
      explain: 'RETURNING 只用于数据变更语句（INSERT / UPDATE / DELETE），SELECT 本身就是查询结果，不能配 RETURNING！'
    },
    {
      id: 'pgq12', tag: '2.连接与分组',
      question: '【第 12 题】查询 <code>book</code> 表，以下 <code>GROUP BY</code> 用法合法的是（ ）。',
      options: ['SELECT author, price, COUNT(*) FROM book GROUP BY author;', 'SELECT author, COUNT(*) FROM book GROUP BY author;', 'SELECT book_name, COUNT(*) FROM book;', 'SELECT author, AVG(price) FROM book GROUP BY book_name;'],
      answer: 1,
      explain: 'GROUP BY 铁律：SELECT 中的非聚合列必须全部出现在 GROUP BY 中！只有 B 的 <code>author</code> 在 GROUP BY 里，其余全报错！'
    },
    {
      id: 'pgq13', tag: '1.基础与执行顺序',
      question: '【第 13 题】在 SQL 执行顺序中，<code>LIMIT</code> 子句在什么时候执行？（ ）',
      options: ['在 WHERE 过滤之前', '在 GROUP BY 之前', '在所有子句的最后', '在 HAVING 之前'],
      answer: 2,
      explain: '先筛选、分组、排序完成后，最后一步才用 <code>LIMIT</code> 截取前几条！'
    },
    {
      id: 'pgq14', tag: '4.函数过程触发器',
      question: '【第 14 题】以下关于 {{FUNCTION}} 和 {{PROCEDURE}} 的说法，正确的是（ ）。',
      options: ['FUNCTION 可以在内部执行 COMMIT', 'PROCEDURE 不能包含异常处理', '调用 FUNCTION 用 SELECT，调用 PROCEDURE 用 CALL', 'PROCEDURE 必须有返回值'],
      answer: 2,
      explain: '记住口诀：<strong>FUNCTION 用 SELECT 调（必有返回），PROCEDURE 用 CALL 调（无返回但可 COMMIT）</strong>！'
    },
    {
      id: 'pgq15', tag: '1.基础与执行顺序',
      question: '【第 15 题】关系代数中，投影运算（<code>π</code>）的含义是（ ）。',
      options: ['选取满足条件的行', '选取指定的列', '合并两个表的行', '求两个表的交集'],
      answer: 1,
      explain: '投影 <code>π</code> = 纵向挑「<strong>列</strong>」（对应 SELECT 列名）；选择 <code>σ</code> = 横向挑「行」（对应 WHERE）。'
    },
    {
      id: 'pgq16', tag: '5.事务隔离与类型',
      question: '【第 16 题】外键使用 <code>ON DELETE SET NULL</code> 策略时，删除父表一行后（ ）。',
      options: ['删除父行时一并删除子行', '子表相关行的外键被置为 NULL', '子表有引用时禁止删除父行', '删除子行时一并删除父行'],
      answer: 1,
      explain: '顾名思义：SET NULL = 父行删掉后，子表相关行的外键列自动被置为 NULL。'
    },
    {
      id: 'pgq17', tag: '1.基础与执行顺序',
      question: '【第 17 题】在关系代数中，从表中选取满足条件的<strong>行</strong>的运算称为（ ）。',
      options: ['投影（π）', '选择（σ）', '连接（⋈）', '并（∪）'],
      answer: 1,
      explain: '选取满足条件的行是<strong>选择（σ）</strong>；选取列才是投影（π）。'
    },
    {
      id: 'pgq18', tag: '4.函数过程触发器',
      question: '【第 18 题】以下哪种场景适合使用 BEFORE 触发器？（ ）',
      options: ['记录操作审计日志', '在数据写入前校验或修改 NEW 中的值', '操作完成后更新汇总表', '数据变更完成后推送消息提醒'],
      answer: 1,
      explain: '审计日志、更新汇总表、推送消息都应该用 AFTER（确保数据真写入成功后再做）；写入前校验/清洗 NEW 值必须用 BEFORE！'
    },
    {
      id: 'pgq19', tag: '4.函数过程触发器',
      question: '【第 19 题】以下关于 {{FUNCTION}} 的说法，<strong>错误</strong>的是（ ）。',
      options: ['FUNCTION 必须有返回值', 'LANGUAGE plpgsql 支持控制流和异常处理', 'FUNCTION 可用 SELECT 调用', 'FUNCTION 可以在内部执行 COMMIT'],
      answer: 3,
      explain: 'D 错！PostgreSQL 的 FUNCTION 永远运行在外层事务内部，<strong>禁止在内部执行 COMMIT / ROLLBACK</strong>（那是 PROCEDURE 的能力）。'
    },
    {
      id: 'pgq20', tag: '5.事务隔离与类型',
      question: '【第 20 题】{{SERIAL}} 类型本质上是什么？（ ）',
      options: ['一个独立的整数列', '一个带 NOT NULL 约束的列', '一个自动创建的序列(SEQUENCE) + 默认值', '一个 UUID 生成器'],
      answer: 2,
      explain: 'SERIAL 本质上是一个自动创建的 <code>SEQUENCE</code> 加上 <code>DEFAULT nextval(...)</code> 与 <code>NOT NULL</code>。'
    },
    {
      id: 'pgq21', tag: '5.事务隔离与类型',
      question: '【第 21 题】{{IDENTITY}} 列（<code>GENERATED ALWAYS AS IDENTITY</code>）与 {{SERIAL}} 的区别是（ ）。',
      options: ['IDENTITY 是 SQL 标准，与表绑定，删除表自动清理', 'SERIAL 是 SQL 标准', 'IDENTITY 不能从 1 开始', '两者完全等价'],
      answer: 0,
      explain: 'IDENTITY 是 SQL 标准语法，跟表强绑定，删表自动清理关联序列，是现代 PostgreSQL 推荐写法。'
    },
    {
      id: 'pgq22', tag: '5.事务隔离与类型',
      question: '【第 22 题】存储金额（如 12345.67 元）时，应该优先选择的数据类型是（ ）。',
      options: ['FLOAT', 'NUMERIC', 'DOUBLE PRECISION', 'INTEGER'],
      answer: 1,
      explain: 'FLOAT / DOUBLE 是二进制浮点数会有精度误差，金额必须用定点数 <strong>{{NUMERIC}}</strong>！'
    },
    {
      id: 'pgq23', tag: '3.视图与进阶特性',
      question: '【第 23 题】以下哪个 DML 操作可以使用 {{RETURNING}} 子句？（ ）',
      options: ['仅 INSERT', 'INSERT 和 UPDATE', 'INSERT、UPDATE 和 DELETE', '仅 DELETE'],
      answer: 2,
      explain: 'PostgreSQL 的三大写操作 <code>INSERT</code>、<code>UPDATE</code>、<code>DELETE</code> 全都支持 RETURNING！'
    },
    {
      id: 'pgq24', tag: '5.事务隔离与类型',
      question: '【第 24 题】PostgreSQL 的默认事务隔离级别是（ ）。',
      options: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      answer: 1,
      explain: '必背！PostgreSQL 默认隔离级别是 <strong>{{READ COMMITTED}}（读已提交）</strong>！（注意和 MySQL InnoDB 默认的 RR 区分开！）'
    },
    {
      id: 'pgq25', tag: '5.事务隔离与类型',
      question: '【第 25 题】{{CHECK}} 约束的作用是（ ）。',
      options: ['保证列值不为空', '保证引用完整性', '限制列值必须满足指定条件', '保证列值唯一'],
      answer: 2,
      explain: 'NOT NULL 管非空、FOREIGN KEY 管引用完整性、UNIQUE 管唯一、<strong>CHECK 管列值满足指定条件</strong>。'
    },
    {
      id: 'pgq26', tag: '1.基础与执行顺序',
      question: '【第 26 题】若 R 有 m 个元组、S 有 n 个元组，则笛卡尔积运算 <code>R × S</code> 结果元组数量为（ ）。',
      options: ['m', 'm−n', 'm×n', 'max(m,n)'],
      answer: 2,
      explain: '笛卡尔积把 R 的每一行和 S 的每一行两两配对，总行数 = <strong><code>m × n</code></strong>。'
    },
    {
      id: 'pgq27', tag: '5.事务隔离与类型',
      question: '【第 27 题】<code>orders</code> 表通过 <code>cust_id varchar(10) REFERENCES customer(cust_id)</code> 建立外键约束，该约束的作用是（ ）。',
      options: ['保证 cust_id 列值不为空', '保证 cust_id 列值在全表唯一', '保证 cust_id 列值在 customer 表的主键（或唯一键）中存在', '限制 cust_id 列值的取值范围'],
      answer: 2,
      explain: '外键保证<strong>参照（引用）完整性</strong>：子表填写的非空外键值，必须在父表主键或唯一键中真实存在！'
    },
    {
      id: 'pgq28', tag: '2.连接与分组',
      question: '【第 28 题】以下关于 <code>WHERE</code> 和 <code>HAVING</code> 的说法，正确的是（ ）。',
      options: ['WHERE 和 HAVING 可以互换使用', 'HAVING 不能和 GROUP BY 一起使用', 'WHERE 过滤原始行，HAVING 过滤分组后的结果', 'HAVING 在 GROUP BY 之前执行'],
      answer: 2,
      explain: '<code>WHERE</code> 在分组前过滤原始行（不能用聚合函数）；<code>HAVING</code> 在 GROUP BY 后过滤分组结果（如 <code>HAVING SUM(total) >= 200</code>）。'
    },
    {
      id: 'pgq29', tag: '5.事务隔离与类型',
      question: '【第 29 题】外键 <code>ON DELETE RESTRICT</code> 策略下的含义是（ ）。',
      options: ['删除父行时一并删除子行', '删除父行时子行外键置 NULL', '子表有引用时禁止删除父行', '删除子行时一并删除父行'],
      answer: 2,
      explain: 'RESTRICT = 限制：只要子表还有行引用这条父记录，就不允许删除父行！'
    },
    {
      id: 'pgq30', tag: '4.函数过程触发器',
      question: '【第 30 题】PostgreSQL 中 <code>LANGUAGE sql</code> 与 <code>LANGUAGE plpgsql</code> 函数，说法正确的是（ ）。',
      options: ['sql 函数体量更重，仅适合复杂逻辑', '二者功能、性能、使用场景完全一致', 'plpgsql 不支持分支、循环等流程控制语句', 'sql 函数存在内联优化特性'],
      answer: 3,
      explain: '<code>LANGUAGE sql</code> 非常轻量，优化器能直接把它<strong>内联展开</strong>到调用它的 SQL 查询里一起优化！'
    },
    {
      id: 'pgq31', tag: '5.事务隔离与类型',
      question: '【第 31 题】关于 PostgreSQL 的 {{REPEATABLE READ}} 隔离级别，以下描述正确的是（ ）。',
      options: ['允许事务读取到其他事务未提交的数据', '事务执行期间多次读取同一数据结果一致，不会出现不可重复读', '会产生脏读问题', '完全避免了所有并发异常，包括幻读'],
      answer: 1,
      explain: 'B 准确无误！注意为什么不选 D：D 说「完全避免了<strong>所有</strong>并发异常」，但 RR 仍可能出现写偏斜（serialization anomaly），只有 <code>SERIALIZABLE</code> 才避免所有并发异常！'
    },
    {
      id: 'pgq32', tag: '5.事务隔离与类型',
      question: '【第 32 题】<code>order_item</code> 表的主键为 <code>(order_id, isbn)</code>，这属于（ ）。',
      options: ['单列主键', '外键', '复合主键', '唯一约束'],
      answer: 2,
      explain: '由多个字段共同组成的主键叫<strong>{{复合主键}}</strong>。'
    },
    {
      id: 'pgq33', tag: '5.事务隔离与类型',
      question: '【第 33 题】{{ROLLBACK}} 语句的作用是（ ）。',
      options: ['提交当前事务', '撤销当前事务中所有未提交的操作', '创建保存点', '关闭数据库连接'],
      answer: 1,
      explain: 'ROLLBACK 回滚撤销当前事务中所有尚未 COMMIT 的修改。'
    },
    {
      id: 'pgq34', tag: '2.连接与分组',
      question: '【第 34 题】对 <code>order_item</code>、<code>orders</code>、<code>book</code> 三表进行 <code>INNER JOIN</code> 时，最终返回的行是（ ）。',
      options: ['三个表的笛卡尔积', '只有三张表都有匹配的行才保留', '左表全部行，其余表补 NULL', '右表全部行，其余表补 NULL'],
      answer: 1,
      explain: 'INNER JOIN（内连接）求交集：只有参与连接的表全部满足 ON 匹配条件的行才会保留。'
    },
    {
      id: 'pgq35', tag: '5.事务隔离与类型',
      question: '【第 35 题】事务的原子性（Atomicity）含义是（ ）。',
      options: ['事务提交后数据永久保存', '事务之间互不干扰', '事务内操作要么全执行要么全不执行', '事务使数据保持一致状态'],
      answer: 2,
      explain: '{{ACID}} 对应：A 原子性 = 要么全做要么全不做；C 一致性 = D选项；I 隔离性 = B选项；D 持久性 = A选项。'
    },
    {
      id: 'pgq36', tag: '1.基础与执行顺序',
      question: '【第 36 题】<code>SELECT DISTINCT author, price FROM book</code> 的含义是（ ）。',
      options: ['分别对 author 和 price 去重', '返回 author 和 price 的所有不同组合', '只对 author 去重', '等同于 SELECT author, price FROM book'],
      answer: 1,
      explain: '<code>DISTINCT</code> 作用于后面列出的<strong>所有列的整体组合</strong>，只去掉 author 和 price 完全相同的重复行。'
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
      explain: 'B 会报错！<code>price</code> 既没出现在 <code>GROUP BY</code> 里，也没放进聚合函数（如 <code>AVG(price)</code>）里。'
    },
    {
      id: 'pgq38', tag: '3.视图与进阶特性',
      question: '【第 38 题】与普通{{视图}}相比，{{物化视图}}的优点是（ ）。',
      options: ['数据始终是最新的', '查询速度更快，因为结果已预先计算并存储', '不需要占用存储空间', '可以自动更新'],
      answer: 1,
      explain: '物化视图用空间换时间：把复杂结果预先算好存盘，因此<strong>查询速度更快</strong>。'
    },
    {
      id: 'pgq39', tag: '4.函数过程触发器',
      question: '【第 39 题】在触发器函数中，<code>TG_OP</code> 变量的值为 <code>DELETE</code> 时（ ）。',
      options: ['NEW 有效、OLD 为 NULL', 'OLD 有效、NEW 为 NULL', 'NEW 和 OLD 都有效', 'NEW 和 OLD 都为 NULL'],
      answer: 1,
      explain: '删除操作只有被删掉的旧行，没有新行，所以 <strong><code>OLD</code> 有效、<code>NEW</code> 为 NULL</strong>！（INSERT 刚好相反）'
    },
    {
      id: 'pgq40', tag: '1.基础与执行顺序',
      question: '【第 40 题】在 <code>SELECT</code> 输出项中定义的列别名，下列说法正确的是（ ）。',
      options: ['WHERE 子句中可以直接使用该别名', '该别名在所有子句中都能直接使用', 'WHERE 子句执行在 SELECT 输出项之前，不能使用该别名', 'WHERE 和 SELECT 同时执行，别名可以使用'],
      answer: 2,
      explain: '因为逻辑执行顺序是 <code>FROM → WHERE → ... → SELECT → ORDER BY</code>，跑 WHERE 时还没轮到 SELECT 起别名，所以 WHERE 里不能用！但 ORDER BY 可以用。'
    },
    {
      id: 'pgq41', tag: '5.事务隔离与类型',
      question: '【第 41 题】在 <code>CREATE TABLE</code> 中，用于保证某列的值在全表中不重复的约束是（ ）。',
      options: ['NOT NULL', 'UNIQUE', 'CHECK', 'FOREIGN KEY'],
      answer: 1,
      explain: '<code>UNIQUE</code> 唯一约束确保列值全表不重复。'
    },
    {
      id: 'pgq42', tag: '2.连接与分组',
      question: '【第 42 题】<code>LEFT JOIN</code> 和 <code>INNER JOIN</code> 的核心区别是（ ）。',
      options: ['LEFT JOIN 保留左表所有行，右表无匹配时填 NULL', 'LEFT JOIN 比 INNER JOIN 快', 'LEFT JOIN 只返回两表都匹配的行', 'LEFT JOIN 只能用于两表连接'],
      answer: 0,
      explain: 'LEFT JOIN 以左表为准保留所有行，右表没匹配到就补 NULL；INNER JOIN 只保留双方都匹配的行。'
    },
    {
      id: 'pgq43', tag: '5.事务隔离与类型',
      question: '【第 43 题】外键使用 <code>ON DELETE CASCADE</code> 策略时，删除 <code>customer</code> 表中一行后（ ）。',
      options: ['orders 表中引用该客户的行被一起删除', '子行外键被置为 NULL', '子行保持不变', '子行恢复默认值'],
      answer: 0,
      explain: 'CASCADE = 级联，删掉父表客户时，子表 <code>orders</code> 里引用该客户的订单行也会自动一并删除！'
    },
    {
      id: 'pgq44', tag: '5.事务隔离与类型',
      question: '【第 44 题】PostgreSQL 在 {{REPEATABLE READ}} 隔离级别下，可以避免哪些并发问题？（ ）',
      options: ['仅脏读', '脏读和不可重复读', '脏读、不可重复读和幻读', '仅幻读'],
      answer: 2,
      explain: 'PostgreSQL 的 RR 采用 MVCC 事务级快照实现，比 SQL 标准要求更强，<strong>同时避免了脏读、不可重复读和幻读</strong>这三大经典并发问题！'
    },
    {
      id: 'pgq45', tag: '5.事务隔离与类型',
      question: '【第 45 题】以下<strong>不属于</strong> PostgreSQL 数值类型的是（ ）。',
      options: ['NUMERIC', 'FLOAT', 'TIMESTAMP', 'BIGINT'],
      answer: 2,
      explain: '<code>TIMESTAMP</code> 是日期时间类型，不属于数值类型！'
    }
  ];
})();
