/**
 * PostgreSQL 数据库 · 30 道 SQL 编程题实时运行室（PGlite 真 PostgreSQL 引擎 + 离线语法自检兜底）
 * 支持直接执行：SELECT / LEFT JOIN / RETURNING / ON CONFLICT / VIEW / plpgsql 函数 / TRIGGER / INDEX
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
  // 真实 PostgreSQL 引擎管理器（PGlite WASM 懒加载，双 CDN 容灾）
  // =========================================================================
  var PGliteClass = null;
  var pglitePromise = null;
  var pgStatus = 'idle'; // idle | loading | ready | offline

  var PGLITE_CDNS = [
    'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.2.12/dist/index.js',
    'https://unpkg.com/@electric-sql/pglite@0.2.12/dist/index.js'
  ];

  // 标准网上书店 4 表 + 辅助表初始化 SQL
  var INIT_BOOKSTORE_SQL = [
    'CREATE TABLE customer (cust_id VARCHAR(10) PRIMARY KEY, cust_name VARCHAR(20) NOT NULL, phone VARCHAR(11), address VARCHAR(100));',
    'CREATE TABLE book (isbn VARCHAR(13) PRIMARY KEY, book_name VARCHAR(50) NOT NULL, author VARCHAR(20), price NUMERIC(8,2));',
    'CREATE TABLE orders (order_id VARCHAR(12) PRIMARY KEY, order_time TIMESTAMPTZ, total NUMERIC(10,2), cust_id VARCHAR(10) REFERENCES customer(cust_id));',
    'CREATE TABLE order_item (order_id VARCHAR(12) REFERENCES orders(order_id) ON DELETE CASCADE, isbn VARCHAR(13) REFERENCES book(isbn), buy_num INT, PRIMARY KEY (order_id, isbn));',
    'CREATE TABLE big_orders (order_id VARCHAR(12) PRIMARY KEY, total NUMERIC(10,2), cust_id VARCHAR(10));',
    'CREATE TABLE audit_log (log_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, order_id VARCHAR(12), note VARCHAR(100), changed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP);',
    "INSERT INTO customer VALUES ('C001','张三','13800001111','厦门市思明区中山路10号'),('C002','李四','13800002222','厦门市思明区大学路88号'),('C003','王五','13800003333','厦门市湖里区禾山路55号'),('C004','赵六','13800004444','厦门市集美区杏林湾路66号'),('C005','陈七','13800005555','厦门市思明区莲前西路99号');",
    "INSERT INTO book VALUES ('9787115520793','PostgreSQL 实战','谭峰',89.00),('9787040406641','数据库系统概论','王珊',68.00),('9787111558422','深入理解计算机系统','王强',139.00),('9787115428028','Python编程从入门到实践','埃里克',79.50),('9787302518068','算法导论','王珊',128.00),('9787115500001','SQL必知必会','本福达',49.00);",
    "INSERT INTO orders VALUES ('0001','2026-03-05 10:20:00+08',246.00,'C001'),('0002','2026-03-18 14:30:00+08',136.00,'C001'),('0003','2026-04-02 09:15:00+08',168.50,'C002'),('0004','2026-03-25 19:45:00+08',79.50,'C003'),('0005','2026-05-01 11:00:00+08',128.00,'C004');",
    "INSERT INTO order_item VALUES ('0001','9787115520793',2),('0001','9787040406641',1),('0002','9787040406641',2),('0003','9787115520793',1),('0003','9787115428028',1),('0004','9787115428028',1),('0005','9787302518068',1);"
  ].join('\n');

  function ensurePGlite(onStatus) {
    if (PGliteClass) return Promise.resolve(PGliteClass);
    if (pglitePromise) return pglitePromise;

    pgStatus = 'loading';
    if (onStatus) onStatus('⏳ 首次加载真实 PostgreSQL (PGlite) 引擎中（约 5–12 秒，加载后本页秒跑）…');

    pglitePromise = (async function () {
      var lastErr = null;
      for (var i = 0; i < PGLITE_CDNS.length; i++) {
        try {
          var mod = await import(PGLITE_CDNS[i]);
          if (mod && mod.PGlite) {
            PGliteClass = mod.PGlite;
            pgStatus = 'ready';
            if (onStatus) onStatus('🟢 真实 PostgreSQL 引擎已就绪（已预置 4 张书店业务表）');
            return PGliteClass;
          }
        } catch (err) {
          lastErr = err;
        }
      }
      pgStatus = 'offline';
      pglitePromise = null;
      throw lastErr || new Error('当前处于离线状态或无法连接 PostgreSQL WASM CDN');
    })();

    return pglitePromise;
  }

  async function runPgSql(userSql, verifySql, onStatus) {
    var PGlite = await ensurePGlite(onStatus);
    var db = new PGlite();
    await db.exec(INIT_BOOKSTORE_SQL);
    var results = await db.exec(userSql);
    var verifyResults = null;
    if (verifySql) {
      verifyResults = await db.exec(verifySql);
    }
    await db.close();
    return { results: results || [], verifyResults: verifyResults };
  }

  function renderResultTables(resList, titlePrefix) {
    if (!resList || !resList.length) return '';
    var html = '';
    resList.forEach(function (r, idx) {
      if (r.rows && r.rows.length > 0 && r.fields && r.fields.length > 0) {
        html += '<div class="muted" style="font-weight:700;margin:8px 0 4px;">' + esc(titlePrefix || '📊 查询结果') + (resList.length > 1 ? ' #' + (idx + 1) : '') + '（共 ' + r.rows.length + ' 行）：</div>';
        html += '<div class="table-wrap"><table><thead><tr>' +
          r.fields.map(function (f) { return '<th>' + esc(f.name) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
          r.rows.map(function (row) {
            return '<tr>' + r.fields.map(function (f) {
              var v = row[f.name];
              return '<td>' + (v === null || v === undefined ? '<span class="muted">NULL</span>' : esc(String(v))) + '</td>';
            }).join('') + '</tr>';
          }).join('') +
          '</tbody></table></div>';
      }
    });
    return html;
  }

  // =========================================================================
  // 全部 30 道官方 PostgreSQL SQL 编程题
  // =========================================================================
  var SQL_PROBLEMS = [
    {
      id: 1, cat: '1.基础查询与筛选', title: '第 1 题：价格 60～100 元图书降序排列',
      prompt: '查询 book 表中价格在 60～100 元之间的图书的书名和价格，按价格降序排列。',
      hint: '用 BETWEEN 60 AND 100（含边界）+ ORDER BY price DESC。',
      starter: 'SELECT book_name, price\nFROM book\nWHERE ...\nORDER BY ...;',
      solution: 'SELECT book_name, price\nFROM book\nWHERE price BETWEEN 60 AND 100\nORDER BY price DESC;',
      checks: [
        { label: '筛选价格 60~100', re: /between\s+60\s+and\s+100|price\s*>=\s*60/i },
        { label: '按价格降序 ORDER BY price DESC', re: /order\s+by\s+price\s+desc/i }
      ]
    },
    {
      id: 2, cat: '2.连接与分组统计', title: '第 2 题：每位客户购书总数量（无订单显 0）',
      prompt: '查询每位客户的姓名和其购买图书的总数量（buy_num 之和），无订单客户显示 0，按总数量降序排列。',
      hint: 'customer LEFT JOIN orders LEFT JOIN order_item，用 COALESCE(SUM(oi.buy_num), 0) 把无订单的 NULL 变成 0！',
      starter: 'SELECT c.cust_name, ...\nFROM customer c\nLEFT JOIN ...\nGROUP BY c.cust_id, c.cust_name\nORDER BY ... DESC;',
      solution: 'SELECT c.cust_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_books\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nLEFT JOIN order_item oi ON o.order_id = oi.order_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_books DESC;',
      checks: [
        { label: '使用 LEFT JOIN 保留无订单客户', re: /left\s+(outer\s+)?join/i },
        { label: '使用 COALESCE 把 NULL 转为 0', re: /coalesce\s*\(/i }
      ]
    },
    {
      id: 3, cat: '3.视图与DML特色', title: '第 3 题：创建订单明细视图 v_order_detail',
      prompt: '创建视图 v_order_detail，显示订单号、客户姓名、书名、单价、购买数量和小计（单价×数量）。',
      hint: 'CREATE OR REPLACE VIEW v_order_detail AS + 四表 JOIN + b.price * oi.buy_num AS subtotal。',
      starter: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT ...\nFROM order_item oi\nJOIN ...;',
      solution: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT o.order_id,\n       c.cust_name,\n       b.book_name,\n       b.price,\n       oi.buy_num,\n       b.price * oi.buy_num AS subtotal\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON o.cust_id = c.cust_id\nJOIN book b ON oi.isbn = b.isbn;',
      verifySql: 'SELECT * FROM v_order_detail;',
      checks: [
        { label: 'CREATE VIEW v_order_detail', re: /create\s+(or\s+replace\s+)?view\s+v_order_detail/i },
        { label: '计算小计 price * buy_num', re: /price\s*\*\s*\w*\.?buy_num|buy_num\s*\*\s*\w*\.?price/i }
      ]
    },
    {
      id: 4, cat: '2.连接与分组统计', title: '第 4 题：每位客户订单数量（无订单显 0）',
      prompt: '查询每位客户的姓名和其订单数量，没有订单的客户也要显示（数量为 0），按订单数量降序排列。',
      hint: '⚠️ 绝不能写 COUNT(*)！必须写 LEFT JOIN + COUNT(o.order_id)，这样无订单客户才能正确算出 0！',
      starter: 'SELECT c.cust_name, COUNT(o.order_id) AS order_count\nFROM customer c\nLEFT JOIN ...;',
      solution: 'SELECT c.cust_name,\n       COUNT(o.order_id) AS order_count\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY order_count DESC;',
      checks: [
        { label: '使用 LEFT JOIN', re: /left\s+(outer\s+)?join/i },
        { label: '使用 COUNT(o.order_id) 而非 COUNT(*)', re: /count\s*\(\s*\w*\.?order_id\s*\)/i }
      ]
    },
    {
      id: 5, cat: '3.视图与DML特色', title: '第 5 题：图书涨价 10% + RETURNING',
      prompt: '写一条 UPDATE 语句，把「数据库系统概论」的价格上调 10%（结果保留 2 位小数），并用 RETURNING 返回更新后的书名和新价格。',
      hint: 'UPDATE book SET price = ROUND(price * 1.1, 2) WHERE book_name = ... RETURNING book_name, price;',
      starter: "UPDATE book\nSET price = ...\nWHERE book_name = '数据库系统概论'\nRETURNING ...;",
      solution: "UPDATE book\nSET price = ROUND(price * 1.1, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING book_name, price;",
      checks: [
        { label: '使用 ROUND(..., 2) 保留两位小数', re: /round\s*\(/i },
        { label: '使用 RETURNING 返回书名与新价格', re: /returning\s+/i }
      ]
    },
    {
      id: 6, cat: '1.基础查询与筛选', title: '第 6 题：模糊查询姓「王」作者（LIKE）',
      prompt: '查询 book 表中作者姓「王」的图书的书名和作者（使用 LIKE）。',
      hint: "姓王就是以「王」开头：WHERE author LIKE '王%'（注意 % 只放右边！）。",
      starter: "SELECT book_name, author\nFROM book\nWHERE author LIKE '...';",
      solution: "SELECT book_name, author\nFROM book\nWHERE author LIKE '王%';",
      checks: [
        { label: "使用 LIKE '王%'", re: /like\s*'王%'/i }
      ]
    },
    {
      id: 7, cat: '3.视图与DML特色', title: '第 7 题：冲突更新 ON CONFLICT 数量加 1',
      prompt: '写一条 INSERT 语句，向 order_item 表插入一条明细，若该 (order_id, isbn) 已存在则把 buy_num 加 1（使用 ON CONFLICT）。',
      hint: 'PostgreSQL 特色 UPSERT：ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;',
      starter: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT ...",
      solution: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT (order_id, isbn)\nDO UPDATE SET buy_num = order_item.buy_num + 1\nRETURNING *;",
      checks: [
        { label: '使用 ON CONFLICT (order_id, isbn)', re: /on\s+conflict\s*\(\s*order_id\s*,\s*isbn\s*\)/i },
        { label: 'DO UPDATE SET buy_num 加 1', re: /do\s+update\s+set/i }
      ]
    },
    {
      id: 8, cat: '1.基础查询与筛选', title: '第 8 题：订单金额等级标注（CASE WHEN）',
      prompt: '查询每个订单的订单号、消费总额，并标注金额等级：total>=150 为「大额」，>=100 为「中额」，否则为「小额」（CASE WHEN）。',
      hint: 'CASE WHEN total >= 150 THEN \'大额\' WHEN total >= 100 THEN \'中额\' ELSE \'小额\' END。',
      starter: 'SELECT order_id, total,\n       CASE\n           WHEN ... THEN ...\n       END AS amount_level\nFROM orders;',
      solution: "SELECT order_id,\n       total,\n       CASE\n           WHEN total >= 150 THEN '大额'\n           WHEN total >= 100 THEN '中额'\n           ELSE '小额'\n       END AS amount_level\nFROM orders;",
      checks: [
        { label: '使用 CASE WHEN ... END', re: /case[\s\S]*when[\s\S]*end/i }
      ]
    },
    {
      id: 9, cat: '2.连接与分组统计', title: '第 9 题：客户消费总额前 3 名（LIMIT 3）',
      prompt: '查询每位客户的姓名和消费总额，按消费总额降序排列，只取前 3 名。',
      hint: 'LEFT JOIN orders + COALESCE(SUM(o.total), 0) + ORDER BY total_spent DESC LIMIT 3。',
      starter: 'SELECT c.cust_name, ...\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY ...\nORDER BY ... DESC\nLIMIT 3;',
      solution: 'SELECT c.cust_name,\n       COALESCE(SUM(o.total), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_spent DESC\nLIMIT 3;',
      checks: [
        { label: '降序并 LIMIT 3', re: /desc[\s\S]*limit\s+3/i }
      ]
    },
    {
      id: 10, cat: '4.子查询与EXISTS', title: '第 10 题：高于平均金额的订单（子查询）',
      prompt: '使用子查询，查询下单金额（total）高于所有订单平均金额的订单号、下单时间和金额。',
      hint: 'WHERE total > (SELECT AVG(total) FROM orders)。',
      starter: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (...);',
      solution: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (SELECT AVG(total) FROM orders);',
      checks: [
        { label: '标量子查询 SELECT AVG(total)', re: /select\s+avg\s*\(\s*total\s*\)/i }
      ]
    },
    {
      id: 11, cat: '3.视图与DML特色', title: '第 11 题：创建客户汇总视图 v_cust_summary',
      prompt: '创建视图 v_cust_summary，显示每位客户的姓名、订单数和消费总额（含无订单客户，消费总额为 0）。',
      hint: 'CREATE OR REPLACE VIEW v_cust_summary AS + LEFT JOIN + COUNT(o.order_id) + COALESCE(SUM(o.total), 0)。',
      starter: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT ...;',
      solution: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT c.cust_name,\n       COUNT(o.order_id) AS order_count,\n       COALESCE(SUM(o.total), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
      verifySql: 'SELECT * FROM v_cust_summary;',
      checks: [
        { label: 'CREATE VIEW v_cust_summary', re: /view\s+v_cust_summary/i },
        { label: 'LEFT JOIN + COALESCE', re: /left\s+(outer\s+)?join[\s\S]*coalesce|coalesce[\s\S]*left\s+(outer\s+)?join/i }
      ]
    },
    {
      id: 12, cat: '1.基础查询与筛选', title: '第 12 题：图书价格等级列 price_level',
      prompt: '使用 CASE WHEN，为 book 表的每本书添加一个价格等级列 price_level：price>=100 为「高端」，>=60 为「中端」，否则为「入门」。',
      hint: '注意列别名必须叫 price_level！',
      starter: 'SELECT book_name, price,\n       CASE ... END AS price_level\nFROM book;',
      solution: "SELECT isbn,\n       book_name,\n       price,\n       CASE\n           WHEN price >= 100 THEN '高端'\n           WHEN price >= 60  THEN '中端'\n           ELSE '入门'\n       END AS price_level\nFROM book;",
      checks: [
        { label: '包含 CASE WHEN 与别名 price_level', re: /end\s+as\s+price_level/i }
      ]
    },
    {
      id: 13, cat: '3.视图与DML特色', title: '第 13 题：低额订单涨 5 元 + RETURNING',
      prompt: '写一条 UPDATE 语句，把下单金额低于 100 元的订单金额统一上调 5 元，并用 RETURNING 返回订单号和新金额。',
      hint: 'UPDATE orders SET total = total + 5 WHERE total < 100 RETURNING order_id, total;',
      starter: 'UPDATE orders\nSET ...\nWHERE ...\nRETURNING ...;',
      solution: 'UPDATE orders\nSET total = total + 5\nWHERE total < 100\nRETURNING order_id, total;',
      checks: [
        { label: 'SET total = total + 5 且 RETURNING', re: /total\s*\+\s*5[\s\S]*returning/i }
      ]
    },
    {
      id: 14, cat: '3.视图与DML特色', title: '第 14 题：INSERT...SELECT 写入 big_orders',
      prompt: '写一条 INSERT … SELECT 语句，把下单金额大于 150 元的订单信息（order_id、total、cust_id）插入到新建的 big_orders 表中。',
      hint: 'INSERT INTO big_orders (order_id, total, cust_id) SELECT order_id, total, cust_id FROM orders WHERE total > 150;',
      starter: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT ...;',
      solution: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT order_id, total, cust_id\nFROM orders\nWHERE total > 150;',
      verifySql: 'SELECT * FROM big_orders;',
      checks: [
        { label: 'INSERT INTO big_orders ... SELECT ...', re: /insert\s+into\s+big_orders[\s\S]*select/i }
      ]
    },
    {
      id: 15, cat: '1.基础查询与筛选', title: '第 15 题：查询「思明区」客户姓名电话升序',
      prompt: '查询 customer 表中地址在「思明区」的客户的姓名和电话，按姓名升序排列。',
      hint: "地址中间包含「思明区」，两边都要加 %：WHERE address LIKE '%思明区%' ORDER BY cust_name ASC。",
      starter: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY ...;",
      solution: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY cust_name ASC;",
      checks: [
        { label: "LIKE '%思明区%'", re: /like\s*'%思明区%'/i }
      ]
    },
    {
      id: 16, cat: '2.连接与分组统计', title: '第 16 题：每本书销售总量（未售出显 0）',
      prompt: '查询每本书的书名和其销售总量（buy_num 之和），包含从未售出的书（销量为 0），按销量降序排列。',
      hint: 'book LEFT JOIN order_item + COALESCE(SUM(oi.buy_num), 0) + ORDER BY DESC。',
      starter: 'SELECT b.book_name, COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN ...;',
      solution: 'SELECT b.book_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN order_item oi ON b.isbn = oi.isbn\nGROUP BY b.isbn, b.book_name\nORDER BY total_sales DESC;',
      checks: [
        { label: 'LEFT JOIN + COALESCE', re: /left\s+(outer\s+)?join/i }
      ]
    },
    {
      id: 17, cat: '1.基础查询与筛选', title: '第 17 题：查询 3 月份订单（EXTRACT）',
      prompt: '查询 3 月份下单的订单号、下单月份和金额，按金额降序排列（用 EXTRACT 提取月份）。',
      hint: '用 EXTRACT(MONTH FROM order_time) 提取月份，注意 WHERE 里不能用 SELECT 别名，要再写一遍 EXTRACT(...) = 3！',
      starter: 'SELECT order_id, EXTRACT(MONTH FROM order_time) AS order_month, total\nFROM orders\nWHERE ...\nORDER BY total DESC;',
      solution: 'SELECT order_id,\n       EXTRACT(MONTH FROM order_time) AS order_month,\n       total\nFROM orders\nWHERE EXTRACT(MONTH FROM order_time) = 3\nORDER BY total DESC;',
      checks: [
        { label: '使用 EXTRACT(MONTH FROM order_time)', re: /extract\s*\(\s*month\s+from\s+order_time\s*\)/i }
      ]
    },
    {
      id: 18, cat: '4.子查询与EXISTS', title: '第 18 题：价格高于全店平均价的图书',
      prompt: '使用子查询，查询价格高于全店平均价格的图书的书名和价格，按价格升序排列。',
      hint: 'WHERE price > (SELECT AVG(price) FROM book) ORDER BY price ASC。',
      starter: 'SELECT book_name, price\nFROM book\nWHERE price > (...)\nORDER BY price ASC;',
      solution: 'SELECT book_name, price\nFROM book\nWHERE price > (SELECT AVG(price) FROM book)\nORDER BY price ASC;',
      checks: [
        { label: 'AVG(price) 子查询 + ASC', re: /avg\s*\(\s*price\s*\)/i }
      ]
    },
    {
      id: 19, cat: '2.连接与分组统计', title: '第 19 题：消费总额 ≥ 200 元的客户（HAVING）',
      prompt: '按客户统计 orders 表中的订单数和消费总额（total 之和），只显示消费总额不低于 200 元的客户。',
      hint: '过滤分组后的聚合总和，必须用 HAVING SUM(total) >= 200！',
      starter: 'SELECT cust_id, COUNT(*) AS order_count, SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING ...;',
      solution: 'SELECT cust_id,\n       COUNT(*) AS order_count,\n       SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING SUM(total) >= 200;',
      checks: [
        { label: 'GROUP BY + HAVING SUM(total) >= 200', re: /having\s+sum\s*\(\s*total\s*\)\s*>=\s*200/i }
      ]
    },
    {
      id: 20, cat: '5.函数触发器与索引', title: '第 20 题：plpgsql 函数 get_book_sales',
      prompt: '创建函数 get_book_sales(p_isbn varchar)，返回指定图书的累计销量（buy_num 之和），要求 LANGUAGE plpgsql。',
      hint: '标准模板：CREATE OR REPLACE FUNCTION ... RETURNS INT AS $$ DECLARE v_sales INT; BEGIN SELECT COALESCE(SUM(buy_num),0) INTO v_sales ...; RETURN v_sales; END; $$ LANGUAGE plpgsql;',
      starter: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;',
      solution: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    SELECT COALESCE(SUM(buy_num), 0)\n    INTO v_sales\n    FROM order_item\n    WHERE isbn = p_isbn;\n    RETURN v_sales;\nEND;\n$$ LANGUAGE plpgsql;',
      verifySql: "SELECT get_book_sales('9787115520793') AS pg_book_sales, get_book_sales('9787115500001') AS unsold_sales;",
      checks: [
        { label: '函数名 get_book_sales', re: /function\s+get_book_sales/i },
        { label: 'LANGUAGE plpgsql', re: /language\s+plpgsql/i }
      ]
    },
    {
      id: 21, cat: '5.函数触发器与索引', title: '第 21 题：plpgsql 函数 get_cust_total',
      prompt: '创建函数 get_cust_total(p_cust_id varchar)，返回指定客户的订单总金额合计（orders.total 之和），要求 LANGUAGE plpgsql。',
      hint: '和第 20 题同一套模板！返回类型写 NUMERIC(10,2)，同样套一层 COALESCE(..., 0)。',
      starter: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;',
      solution: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    SELECT COALESCE(SUM(total), 0)\n    INTO v_total\n    FROM orders\n    WHERE cust_id = p_cust_id;\n    RETURN v_total;\nEND;\n$$ LANGUAGE plpgsql;',
      verifySql: "SELECT get_cust_total('C001') AS c001_total, get_cust_total('C005') AS c005_total;",
      checks: [
        { label: '函数名 get_cust_total + plpgsql', re: /function\s+get_cust_total[\s\S]*language\s+plpgsql/i }
      ]
    },
    {
      id: 22, cat: '5.函数触发器与索引', title: '第 22 题：AFTER INSERT 审计触发器 trg_log_order',
      prompt: '创建一个触发器 trg_log_order，在向 orders 表插入新订单后（AFTER INSERT），向审计表 audit_log(order_id, note, changed_at) 写入一条记录。',
      hint: '两步缺一不可：① 先建 RETURNS TRIGGER 的函数，里面 INSERT INTO audit_log VALUES (NEW.order_id, ..., CURRENT_TIMESTAMP); RETURN NEW; ② 再 CREATE TRIGGER trg_log_order AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION ...();',
      starter: 'CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order ...;',
      solution: "CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    INSERT INTO audit_log (order_id, note, changed_at)\n    VALUES (NEW.order_id, '新订单插入', CURRENT_TIMESTAMP);\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION fn_log_order();",
      verifySql: "INSERT INTO orders VALUES ('0099', NOW(), 199.00, 'C002'); SELECT * FROM audit_log;",
      checks: [
        { label: 'RETURNS TRIGGER + NEW.order_id', re: /returns\s+trigger[\s\S]*new\.order_id/i },
        { label: 'CREATE TRIGGER trg_log_order AFTER INSERT', re: /create\s+trigger\s+trg_log_order[\s\S]*after\s+insert\s+on\s+orders/i }
      ]
    },
    {
      id: 23, cat: '2.连接与分组统计', title: '第 23 题：四表连接查订单明细',
      prompt: '查询每笔订单明细的订单号、客户姓名、书名和购买数量，使用 order_item、orders、customer、book 多表连接。',
      hint: '从 order_item 出发，依次 JOIN orders、customer、book 即可！',
      starter: 'SELECT o.order_id, c.cust_name, b.book_name, oi.buy_num\nFROM order_item oi\nJOIN ...;',
      solution: 'SELECT o.order_id,\n       c.cust_name,\n       b.book_name,\n       oi.buy_num\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON o.cust_id = c.cust_id\nJOIN book b ON oi.isbn = b.isbn;',
      checks: [
        { label: '连接四张表', re: /order_item[\s\S]*orders[\s\S]*customer[\s\S]*book/i }
      ]
    },
    {
      id: 24, cat: '2.连接与分组统计', title: '第 24 题：每本书销售总量与销售总额',
      prompt: '查询订单明细中每本书的销售总量和销售总额，使用 order_item 连接 book。',
      hint: 'order_item JOIN book + SUM(oi.buy_num) + SUM(oi.buy_num * b.price) + GROUP BY b.isbn, b.book_name。',
      starter: 'SELECT b.book_name, SUM(oi.buy_num) AS total_num, SUM(oi.buy_num * b.price) AS total_amount\nFROM order_item oi\nJOIN book b ON ...;',
      solution: 'SELECT b.book_name,\n       SUM(oi.buy_num) AS total_num,\n       SUM(oi.buy_num * b.price) AS total_amount\nFROM order_item oi\nJOIN book b ON oi.isbn = b.isbn\nGROUP BY b.isbn, b.book_name;',
      checks: [
        { label: 'SUM(buy_num * price) 算总额', re: /sum\s*\([\s\S]*buy_num\s*\*\s*\w*\.?price|sum\s*\([\s\S]*price\s*\*\s*\w*\.?buy_num/i }
      ]
    },
    {
      id: 25, cat: '4.子查询与EXISTS', title: '第 25 题：EXISTS 查至少下过一单的客户',
      prompt: '使用 EXISTS，查询至少下过一单的客户的姓名和电话（不借助 JOIN）。',
      hint: 'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)。',
      starter: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (...);',
      solution: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (\n    SELECT 1\n    FROM orders o\n    WHERE o.cust_id = c.cust_id\n);',
      checks: [
        { label: '使用 EXISTS 相关子查询', re: /where\s+exists\s*\(/i }
      ]
    },
    {
      id: 26, cat: '3.视图与DML特色', title: '第 26 题：DELETE 低于 100 元订单 + RETURNING',
      prompt: '写一条 DELETE 语句，删除总金额低于 100 元的订单，并用 RETURNING 返回被删除的订单号和金额。',
      hint: 'DELETE FROM orders WHERE total < 100 RETURNING order_id, total;（提示：本运行室已为明细表开启 ON DELETE CASCADE 方便演练；若在电脑本地用 init_exam_bookstore.sql 跑，需先删 order_item 中对应子行，考试按单条标准 SQL 写即可）',
      starter: 'DELETE FROM orders\nWHERE ...\nRETURNING ...;',
      solution: 'DELETE FROM orders\nWHERE total < 100\nRETURNING order_id, total;',
      checks: [
        { label: 'DELETE FROM orders + RETURNING', re: /delete\s+from\s+orders[\s\S]*returning/i }
      ]
    },
    {
      id: 27, cat: '4.子查询与EXISTS', title: '第 27 题：NOT EXISTS 查从未下单的客户',
      prompt: '使用 NOT EXISTS，查询没有下过任何订单的客户的姓名和电话。',
      hint: '把第 25 题的 EXISTS 改成 NOT EXISTS 就秒杀！测试数据里会精准找出 C005 陈七！',
      starter: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (...);',
      solution: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (\n    SELECT 1\n    FROM orders o\n    WHERE o.cust_id = c.cust_id\n);',
      checks: [
        { label: '使用 NOT EXISTS', re: /where\s+not\s+exists\s*\(/i }
      ]
    },
    {
      id: 28, cat: '4.子查询与EXISTS', title: '第 28 题：子查询买过《PostgreSQL 实战》的客户',
      prompt: "使用子查询，查询购买过《PostgreSQL 实战》（isbn='9787115520793'）的客户的姓名和电话。",
      hint: '从内往外三层倒推：order_item 查包含该书的 order_id → orders 查对应的 cust_id → customer 查姓名和电话！',
      starter: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (...);",
      solution: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (\n    SELECT cust_id\n    FROM orders\n    WHERE order_id IN (\n        SELECT order_id\n        FROM order_item\n        WHERE isbn = '9787115520793'\n    )\n);",
      checks: [
        { label: '多层 IN 子查询包含指定 isbn', re: /9787115520793/ }
      ]
    },
    {
      id: 29, cat: '2.连接与分组统计', title: '第 29 题：按作者统计书数 ≥ 2 且均价保留 1 位小数',
      prompt: '按作者统计 book 表中的图书数量和平均价格（保留 1 位小数），只显示图书数量不少于 2 本的作者。',
      hint: 'ROUND(AVG(price), 1) + GROUP BY author + HAVING COUNT(*) >= 2。',
      starter: 'SELECT author, COUNT(*) AS book_count, ROUND(AVG(price), 1) AS avg_price\nFROM book\nGROUP BY author\nHAVING ...;',
      solution: 'SELECT author,\n       COUNT(*) AS book_count,\n       ROUND(AVG(price), 1) AS avg_price\nFROM book\nGROUP BY author\nHAVING COUNT(*) >= 2;',
      checks: [
        { label: 'ROUND(AVG(price), 1) + HAVING COUNT(*) >= 2', re: /round\s*\(\s*avg[\s\S]*having\s+count/i }
      ]
    },
    {
      id: 30, cat: '5.函数触发器与索引', title: '第 30 题：为 orders.cust_id 创建索引并写明理由',
      prompt: '在 orders 表上为 cust_id 字段创建索引 idx_orders_cust，并在注释中说明创建该索引的理由。',
      hint: 'CREATE INDEX idx_orders_cust ON orders(cust_id); 理由答全三点：① 外键常用于与 customer 表 JOIN；② 常用于按客户 WHERE 筛选/GROUP BY；③ PostgreSQL 不自动给外键建索引，手工建索引避免全表扫描！',
      starter: '-- 创建理由：\nCREATE INDEX idx_orders_cust ON ...;',
      solution: '-- 创建理由：\n-- 1. cust_id 是外键，频繁用于 orders 与 customer 表的 JOIN 连接以及按客户筛选/分组查询；\n-- 2. PostgreSQL 不会自动为外键列建索引，创建 B-Tree 索引可避免全表扫描，大幅提升查询及父表删除时的外键检查速度。\nCREATE INDEX idx_orders_cust ON orders(cust_id);',
      verifySql: "SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'orders';",
      checks: [
        { label: 'CREATE INDEX idx_orders_cust ON orders(cust_id)', re: /create\s+index\s+idx_orders_cust\s+on\s+orders\s*\(\s*cust_id\s*\)/i },
        { label: '包含注释说明理由', re: /--|\/\*/ }
      ]
    }
  ];

  // =========================================================================
  // 精讲交互微组件：SQL 6 步可视化执行流程（类 Select Star SQL，离线秒玩）
  // =========================================================================
  function sqlFlowWidget(container) {
    var STEPS = [
      {
        id: 'from',
        tag: '① FROM + LEFT JOIN',
        sql: 'FROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id',
        desc: '先把左表 customer 的 5 位顾客全部保留，再按 cust_id 把 orders 的订单横向粘到右边；注意 C005 陈七没有订单，右边自动补 NULL！',
        headers: ['c.cust_id', 'c.cust_name', 'c.address', 'o.order_id', 'o.total'],
        rows: [
          ['C001', '张三', '思明区', '0001', '246'],
          ['C001', '张三', '思明区', '0002', '136'],
          ['C002', '李四', '思明区', '0003', '168.5'],
          ['C003', '王五', '湖里区', '0004', '79.5'],
          ['C004', '赵六', '集美区', '0005', '128'],
          ['C005', '陈七', '思明区', 'NULL', 'NULL']
        ],
        hlRows: [5]
      },
      {
        id: 'where',
        tag: '② WHERE',
        sql: "WHERE c.address LIKE '%思明区%'",
        desc: '在分堆前先按原始行过滤！只保留地址含「思明区」的行，湖里区的王五与集美区的赵六在这一步被踢掉（此时还不能写 SUM/COUNT）。',
        headers: ['c.cust_id', 'c.cust_name', 'c.address', 'o.order_id', 'o.total'],
        rows: [
          ['C001', '张三', '思明区', '0001', '246'],
          ['C001', '张三', '思明区', '0002', '136'],
          ['C002', '李四', '思明区', '0003', '168.5'],
          ['C005', '陈七', '思明区', 'NULL', 'NULL']
        ],
        hlRows: []
      },
      {
        id: 'group',
        tag: '③ GROUP BY',
        sql: 'GROUP BY c.cust_id, c.cust_name',
        desc: '把相同顾客折叠成同一堆：张三的 2 笔订单合并为 1 堆，李四 1 堆，陈七虽然右表是 NULL 但仍独立成 1 堆！',
        headers: ['分组键 (cust_id, cust_name)', '堆里的 o.order_id', 'COUNT(o.order_id)', 'COALESCE(SUM(o.total),0)'],
        rows: [
          ['(C001, 张三)', '[0001, 0002]', '2', '382.00'],
          ['(C002, 李四)', '[0003]', '1', '168.50'],
          ['(C005, 陈七)', '[NULL]', '0 (COUNT忽略NULL!)', '0 (COALESCE救回!)']
        ],
        hlRows: [2]
      },
      {
        id: 'having',
        tag: '④ HAVING',
        sql: 'HAVING COALESCE(SUM(o.total), 0) >= 100',
        desc: '分完堆后再按聚合结果筛选！这里总消费 < 100 的陈七被过滤掉（如果题目要求“无订单也要显示 0”，就不要加这句 HAVING）。',
        headers: ['分组键 (cust_id, cust_name)', 'COUNT(o.order_id)', 'COALESCE(SUM(o.total),0)'],
        rows: [
          ['(C001, 张三)', '2', '382.00'],
          ['(C002, 李四)', '1', '168.50']
        ],
        hlRows: []
      },
      {
        id: 'select',
        tag: '⑤ SELECT',
        sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total),0) AS 总消费',
        desc: '直到第 5 步才真正挑出要显示的列，并正式给列起别名「订单数」「总消费」——这就是为什么第 2 步 WHERE 里绝对不能用列别名！',
        headers: ['cust_name', '订单数', '总消费'],
        rows: [
          ['张三', '2', '382.00'],
          ['李四', '1', '168.50']
        ],
        hlRows: []
      },
      {
        id: 'order',
        tag: '⑥ ORDER BY + LIMIT',
        sql: 'ORDER BY 总消费 DESC LIMIT 1;',
        desc: '最后一步才按「总消费」从大到小排序（此时已可用 SELECT 别名），并用 LIMIT 1 截取榜首第 1 名！',
        headers: ['cust_name', '订单数', '总消费'],
        rows: [
          ['张三', '2', '382.00']
        ],
        hlRows: [0]
      }
    ];

    var cur = 0;
    function draw() {
      var st = STEPS[cur];
      container.innerHTML =
        '<div class="widget-box">' +
          '<div class="widget-title">🔬 交互演示：一条 SQL 在 PostgreSQL 里怎么一步步变出结果？</div>' +
          '<div class="btn-row" style="margin:0 0 10px;">' +
            STEPS.map(function (s, i) {
              return '<button type="button" class="btn btn-sm ' + (i === cur ? 'btn-primary' : 'btn-outline') + '" data-sf-step="' + i + '">' + esc(s.tag) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="code-block" style="margin:0 0 8px;font-size:12.5px;">' + esc(st.sql) + '</div>' +
          '<div style="font-size:13.5px;line-height:1.6;margin-bottom:10px;color:var(--text);">' + esc(st.desc) + '</div>' +
          '<div class="table-wrap" style="margin:0;"><table><thead><tr>' +
            st.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
            st.rows.map(function (r, ri) {
              var hl = st.hlRows.indexOf(ri) >= 0;
              return '<tr style="' + (hl ? 'background:var(--color-accent-soft);font-weight:600;' : '') + '">' +
                r.map(function (c) {
                  return '<td>' + (c === 'NULL' ? '<span class="muted">NULL</span>' : esc(c)) + '</td>';
                }).join('') +
              '</tr>';
            }).join('') +
          '</tbody></table></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-sf-prev"' + (cur === 0 ? ' disabled' : '') + '>← 上一步</button>' +
            '<span class="muted mono" style="font-size:12px;">' + (cur + 1) + ' / ' + STEPS.length + '</span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-sf-next">' + (cur < STEPS.length - 1 ? '下一步 →' : '↻ 重新演一遍') + '</button>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-sf-step]').forEach(function (b) {
        b.onclick = function () { cur = parseInt(b.getAttribute('data-sf-step'), 10); draw(); };
      });
      var prev = container.querySelector('#btn-sf-prev');
      if (prev) prev.onclick = function () { if (cur > 0) { cur -= 1; draw(); } };
      var next = container.querySelector('#btn-sf-next');
      if (next) next.onclick = function () { cur = (cur + 1) % STEPS.length; draw(); };
    }
    draw();
  }

  // =========================================================================
  // 深度 SQL 报错中文保姆级诊断器（解释为什么报错 + 做错了什么 + 怎么改）
  // =========================================================================
  function findLineContaining(sql, needle) {
    if (!sql || !needle) return null;
    var lines = sql.split('\n');
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().indexOf(needle.toLowerCase()) >= 0) {
        return { lineNo: i + 1, text: lines[i].trim() };
      }
    }
    return null;
  }

  function findColumnOwner(colName) {
    var low = String(colName || '').toLowerCase();
    var owners = [];
    SCHEMA_CARDS.forEach(function (tb) {
      tb.cols.forEach(function (c) {
        if (c.k.toLowerCase() === low) owners.push(tb.id);
      });
    });
    return owners;
  }

  function stripSqlStringsAndComments(sql) {
    var out = '';
    var inStr = false;
    for (var i = 0; i < sql.length; i++) {
      var ch = sql[i];
      var next = sql[i + 1];
      if (!inStr && ch === '-' && next === '-') {
        while (i < sql.length && sql[i] !== '\n') i++;
        out += '\n';
        continue;
      }
      if (ch === "'") {
        if (inStr && next === "'") { i++; out += '  '; continue; }
        inStr = !inStr;
        out += "'";
        continue;
      }
      out += inStr ? ' ' : ch;
    }
    return out;
  }

  function explainPgError(msg, userSql, cur) {
    var m = String(msg || '');
    var sql = String(userSql || '');
    var cleanSql = stripSqlStringsAndComments(sql);
    var title = 'PostgreSQL 执行出错';
    var why = '';
    var mistake = '';
    var fix = '';

    // 0. 优先检测是否残留 ... 或中文标点
    var hasDots = findLineContaining(cleanSql, '...');
    var cnMatch = cleanSql.match(/[，；（）‘’“”：！？]/);

    var mGroup = m.match(/column "([^"]+)" must appear in the GROUP BY clause/i);
    var mNoCol = m.match(/column (?:([a-z0-9_]+)\.)?"?([a-z0-9_]+)"? does not exist/i);
    var mNoRel = m.match(/relation "([^"]+)" does not exist/i);
    var mAmbig = m.match(/column reference "([^"]+)" is ambiguous/i);
    var mNoFrom = m.match(/missing FROM-clause entry for table "([^"]+)"/i);
    var mSyn = m.match(/syntax error at or near "([^"]*)"/i);
    var mNoFn = m.match(/function ([^\n]+) does not exist/i);
    var mType = m.match(/invalid input syntax for type ([a-z0-9_ ]+): "([^"]*)"/i);

    if (hasDots) {
      title = '模板占位符 ... 还没有替换完';
      why = 'PostgreSQL 把你代码里残留的三个点「...」当成了语法符号，直接报错。';
      mistake = '第 ' + hasDots.lineNo + ' 行还留着「' + hasDots.text + '」，里面的 ... 还没补全。';
      fix = '把 ... 删掉，换成这一步真正的条件、列名或连接语句（点上方表结构里的列名可直接插入）。';
    } else if (cnMatch) {
      title = '误输入了中文全角标点「' + cnMatch[0] + '」';
      why = 'SQL 语法里的逗号、分号、括号、单引号必须全部是英文半角符号，中文符号会导致解析中断。';
      var cnLine = findLineContaining(cleanSql, cnMatch[0]);
      mistake = (cnLine ? '第 ' + cnLine.lineNo + ' 行「' + cnLine.text + '」' : '代码中') + '混入了中文标点「' + cnMatch[0] + '」。';
      fix = '切回英文输入法，把中文标点全部改成英文半角（, ; ( ) \'）。';
    } else if (mGroup) {
      title = 'GROUP BY 漏列错误';
      why = '当 SELECT 里同时出现「普通列」和「聚合函数（COUNT/SUM/AVG）」时，数据库必须知道按哪些列分堆。';
      mistake = '你在 SELECT 里查了列「' + mGroup[1] + '」，但没有把它放进 GROUP BY 子句（也没有用聚合函数包起来）。';
      fix = '在 FROM / JOIN 之后补上或完善 GROUP BY，把「' + mGroup[1] + '」写进 GROUP BY 里（通常写 GROUP BY 主键, 名称）。';
    } else if (/aggregate functions are not allowed in WHERE/i.test(m)) {
      title = '在 WHERE 里误写了聚合函数（COUNT/SUM/AVG）';
      why = 'SQL 的执行顺序是 FROM → WHERE → GROUP BY → HAVING：执行 WHERE 时还没分堆，根本算不出总和或数量！';
      mistake = '你把类似 SUM(...) 或 COUNT(...) 的统计条件写到了 WHERE 后面。';
      fix = '把统计条件挪到 GROUP BY 后面的 HAVING 子句里（例如 HAVING SUM(total) >= 200）。';
    } else if (mNoCol) {
      var badAlias = mNoCol[1] || '';
      var badCol = mNoCol[2] || '';
      var owners = findColumnOwner(badCol);
      title = '找不到列名「' + (badAlias ? badAlias + '.' : '') + badCol + '」';
      why = '你引用的这个列在当前表（或当前执行阶段）中不存在。';
      if (owners.length) {
        mistake = '列「' + badCol + '」实际上属于表 ' + owners.join(' / ') + '，但你当前 FROM/JOIN 里没连这张表，或者表别名写错了。';
        fix = '检查是否漏了 JOIN ' + owners[0] + '，或对照上方「📌 本题涉及表结构」点正确的列名插入。';
      } else if (/where/i.test(cleanSql) && new RegExp('\\bas\\s+' + badCol + '\\b', 'i').test(cleanSql)) {
        mistake = '「' + badCol + '」是你在 SELECT 里用 AS 起的新别名，但你提前在 WHERE 里用了它！WHERE 比 SELECT 先执行，此时别名还没诞生。';
        fix = '在 WHERE 里不要写列别名，把原表达式（如 EXTRACT(MONTH FROM order_time)）再写一遍！';
      } else {
        mistake = '列名「' + badCol + '」拼写有误，或者不小心把中文字符串漏写了英文单引号（不加引号会被当成列名）。';
        fix = '对照上方表结构核对拼写；如果是文字值（如 思明区、王%），务必用英文单引号包起来！';
      }
    } else if (mNoRel) {
      title = '找不到表名「' + mNoRel[1] + '」';
      why = '数据库里没有叫这个名字的表或视图。';
      mistake = '你写了表名「' + mNoRel[1] + '」，可能少写了字母 s（如把 orders 写成了 order）或拼错了表名。';
      fix = '书店数据库预置表名只有：customer、book、orders、order_item、big_orders、audit_log。';
    } else if (mAmbig) {
      title = '列名「' + mAmbig[1] + '」有歧义（多张表都有它）';
      why = '你连接了两张以上的表，它们里面都有名叫「' + mAmbig[1] + '」的列，数据库不知道你要哪张表的。';
      mistake = '你在 SELECT / ON / GROUP BY / WHERE 里直接写了光秃秃的 ' + mAmbig[1] + '，没加表别名前缀。';
      fix = '在列名前面加上表别名，例如把 ' + mAmbig[1] + ' 改成 c.' + mAmbig[1] + ' 或 o.' + mAmbig[1] + '。';
    } else if (mNoFrom) {
      title = '使用了未定义的表别名「' + mNoFrom[1] + '」';
      why = '你在前面写了「' + mNoFrom[1] + '.某列」，但在 FROM / JOIN 里并没有给任何表起名为「' + mNoFrom[1] + '」。';
      mistake = '漏写了表别名（比如写了 FROM customer 却在 SELECT 里写 c.cust_name），或漏了 JOIN 对应表。';
      fix = '在 FROM / JOIN 表名后面补上别名（如 FROM customer c、LEFT JOIN orders o）。';
    } else if (/unterminated quoted string|unterminated dollar-quoted/i.test(m)) {
      title = '引号或 $$ 边界没有成对闭合';
      why = 'PostgreSQL 读到代码末尾也没找到配对的结束单引号 \' 或函数体结束符 $$。';
      mistake = '某个字符串少写了右边的英文单引号 \'，或者 plpgsql 函数漏了结尾的 $$ LANGUAGE plpgsql;。';
      fix = '检查每一处字符串（如 \'王%\'）是否成对用英文单引号包裹，函数首尾是否各有一个 $$。';
    } else if (/more than one row returned by a subquery/i.test(m)) {
      title = '标量子查询返回了多行数据';
      why = '写在 = 或 > 右边的括号子查询只能返回「1 个数字」，但你的子查询查出了好多行。';
      mistake = '用 = (SELECT ...) 去匹配多个结果时，数据库不知道跟哪一行比。';
      fix = '如果要匹配一组值（如多个 order_id / cust_id），把 = 改成 IN (SELECT ...)！';
    } else if (/duplicate key value violates unique constraint/i.test(m)) {
      title = '主键 / 唯一键冲突（重复插入）';
      why = '你要插入的记录主键已经存在于表里了，主键不允许重复。';
      mistake = '直接 INSERT 了一条已有主键的数据，没有处理冲突。';
      fix = '如果是冲突更新题（如第 7 题），请在末尾加上 ON CONFLICT (order_id, isbn) DO UPDATE SET ...！';
    } else if (/violates foreign key constraint/i.test(m)) {
      title = '触发了外键完整性保护';
      why = '外键要求引用的编号必须真实存在于父表，且有子表引用时不能随意删父表行。';
      mistake = '插入了一个父表里不存在的外键编号，或试图删除仍被引用的父记录。';
      fix = '检查外键字段值（如 cust_id 必须是 C001~C005 之一，isbn 必须存在于 book 表）。';
    } else if (/without RETURN/i.test(m)) {
      title = '函数 / 触发器末尾缺少 RETURN 语句';
      why = 'PostgreSQL 的 plpgsql 函数或触发器必须明确用 RETURN 交回结果或 NEW 记录。';
      mistake = '在 BEGIN ... END; 块里忘了写 RETURN 变量名;（触发器忘了写 RETURN NEW;）。';
      fix = '在 END; 前补上一行 RETURN v_xxx;（触发器写 RETURN NEW;）。';
    } else if (mType) {
      title = '数据类型不匹配（' + mType[1].trim() + '）';
      why = '不能把「' + mType[2] + '」这种格式的值塞进 ' + mType[1].trim() + ' 类型的列里。';
      mistake = '可能把文字写进了数字列、把列名错放进引号里，或者日期/数值格式不合法。';
      fix = '检查字段值顺序和类型：数字直接写（如 100），文字用英文单引号包住（如 \'C001\'）。';
    } else if (mNoFn) {
      title = '函数名或参数类型不对：' + mNoFn[1];
      why = 'PostgreSQL 找不到匹配该名称和参数类型的函数。';
      mistake = '常见原因：函数名拼错（如把 COALESCE / EXTRACT / ROUND 拼错），或传入了错误的参数类型。';
      fix = '核对函数拼写与参数个数，例如 ROUND(AVG(price), 1)、COALESCE(SUM(...), 0)、EXTRACT(MONTH FROM order_time)。';
    } else if (mSyn) {
      var nearTok = mSyn[1];
      var nearLine = nearTok ? findLineContaining(cleanSql, nearTok) : null;
      title = 'SQL 语法错误（出在「' + (nearTok || '语句末尾') + '」附近）';
      why = 'PostgreSQL 读到「' + (nearTok || '末尾') + '」时发现前面的语句结构不完整或顺序不对。';
      if (/order\s+by[\s\S]*where/i.test(cleanSql) || /group\s+by[\s\S]*where/i.test(cleanSql)) {
        mistake = '子句书写顺序写反了！WHERE 必须写在 GROUP BY / ORDER BY 的前面。';
        fix = '按标准书写顺序排列：SELECT → FROM → JOIN ... ON → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。';
      } else if (/join\s+[a-z0-9_]+(?:\s+[a-z0-9_]+)?\s*(?:where|group|order|limit|;|$)/i.test(cleanSql)) {
        mistake = '写了 JOIN 表名，但后面漏写了 ON 连接条件（告诉数据库按哪两列拼表）！';
        fix = '在 JOIN 表名 后面补上 ON 左表.字段 = 右表.字段（例如 ON c.cust_id = o.cust_id）。';
      } else {
        mistake = (nearLine ? '定位到第 ' + nearLine.lineNo + ' 行「' + nearLine.text + '」附近：' : '') + '常见原因是上一行末尾多写/少写了逗号、漏了关键词（FROM / SET / ON / END / AS），或括号没闭合。';
        fix = '重点检查「' + (nearTok || '末尾') + '」的前面那 1–2 个词有没有漏逗号、漏关键字或拼错单词。';
      }
    } else {
      title = 'PostgreSQL 执行报错';
      why = '数据库在解析或执行你的 SQL 时遇到了异常。';
      mistake = '请结合上方红色原始报错信息与你的 SQL 语句逐行核对表名、列名与关键字拼写。';
      fix = '可以先点「✅ 深度代码检查」让系统逐项扫描语法坑，或展开「👀 偷看参考答案」对比差异。';
    }

    return '<div class="pg-diag-card">' +
      '<div class="pg-diag-title">🩺 报错逐条诊断：' + esc(title) + '</div>' +
      '<div class="pg-diag-row"><strong>❌ 为什么报错：</strong>' + esc(why) + '</div>' +
      '<div class="pg-diag-row"><strong>🔍 你做错了什么：</strong>' + esc(mistake) + '</div>' +
      '<div class="pg-diag-row"><strong>🛠️ 应该怎么改：</strong>' + esc(fix) + '</div>' +
      (cur && cur.hint ? '<div class="pg-diag-row muted"><strong>💡 本题思路提醒：</strong>' + esc(cur.hint) + '</div>' : '') +
    '</div>';
  }

  // =========================================================================
  // 深度静态代码检查（点击「✅ 深度代码检查」逐条排雷 + 核对题目踩分点）
  // =========================================================================
  function deepInspectSql(code, cur) {
    var raw = String(code || '');
    var trimmed = raw.trim();
    var errors = [];   // 阻塞性语法/逻辑错
    var checks = [];   // 题目踩分项

    if (!trimmed) {
      errors.push({ title: '代码区还是空的', detail: '请先写 SQL 语句，或点「📝 重置框架」载入起始骨架。' });
      return { errors: errors, checks: checks, allPass: false };
    }

    var clean = stripSqlStringsAndComments(raw);
    var lowClean = clean.toLowerCase();

    // 1. 模板占位符 ... 残留
    var dotLine = findLineContaining(clean, '...');
    if (dotLine) {
      errors.push({
        title: '第 ' + dotLine.lineNo + ' 行还留着未填完的「...」',
        detail: '代码「' + dotLine.text + '」中的 ... 是提示占位符，必须替换成真实字段或条件才能运行。'
      });
    }

    // 2. 中文全角标点检查
    var cnChars = clean.match(/[，；（）‘’“”：！？]/g);
    if (cnChars) {
      var uniqCn = cnChars.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' ');
      errors.push({
        title: '检测到中文全角标点：' + uniqCn,
        detail: 'SQL 语法中的逗号、分号、括号、单引号必须是英文半角（, ; ( ) \'），否则运行必报 syntax error。'
      });
    }

    // 3. 括号与单引号 / $$ 闭合检查
    var paren = 0;
    for (var pi = 0; pi < clean.length; pi++) {
      if (clean[pi] === '(') paren++;
      else if (clean[pi] === ')') paren--;
      if (paren < 0) break;
    }
    if (paren !== 0) {
      errors.push({
        title: paren > 0 ? '少了 ' + paren + ' 个右括号 )' : '多写了多余的右括号 )',
        detail: '请检查函数调用（如 COUNT(...)、COALESCE(...)）或子查询括号是否成对闭合。'
      });
    }
    var quoteCnt = 0;
    var noComments = raw.replace(/--[^\n]*/g, '');
    for (var qi = 0; qi < noComments.length; qi++) {
      if (noComments[qi] === "'") {
        if (noComments[qi + 1] === "'") { qi++; continue; }
        quoteCnt++;
      }
    }
    if (quoteCnt % 2 !== 0) {
      errors.push({
        title: '英文单引号 \' 没有成对闭合',
        detail: '文字条件（如 \'王%\'、\'思明区\'）必须左右各一个英文单引号，请检查是否漏了半边。'
      });
    }
    var dollarMatches = noComments.match(/\$\$/g);
    if (dollarMatches && dollarMatches.length % 2 !== 0) {
      errors.push({
        title: '函数体边界 $$ 没有成对闭合',
        detail: 'plpgsql 函数开头写 AS $$，结尾必须写 $$ LANGUAGE plpgsql;。'
      });
    }

    // 4. = NULL / != NULL 陷阱
    if (/(?:=|!=|<>)\s*null\b/i.test(clean)) {
      errors.push({
        title: '误用了 = NULL 或 != NULL',
        detail: 'NULL 代表未知，不能用等号或不等号比较！判断空值必须写 IS NULL 或 IS NOT NULL。'
      });
    }

    // 5. WHERE 里裸写聚合函数（剔除子查询括号内容后再检）
    var whereSeg = clean.match(/\bwhere\b([\s\S]*?)(?:\bgroup\s+by\b|\border\s+by\b|\bhaving\b|\blimit\b|;|$)/i);
    if (whereSeg) {
      var noSubq = whereSeg[1].replace(/\([\s\S]*?\)/g, '()');
      if (/\b(count|sum|avg|max|min)\s*\(/i.test(noSubq)) {
        errors.push({
          title: '在 WHERE 子句里误写了聚合函数（COUNT/SUM/AVG）',
          detail: 'WHERE 在分组前执行，不能写聚合函数！过滤分组统计结果请改写到 GROUP BY 后的 HAVING 里。'
        });
      }
    }

    // 6. JOIN 漏写 ON 条件
    if (/\bjoin\s+[a-z0-9_]+(?:\s+(?:as\s+)?[a-z0-9_]+)?\s*(?:\bwhere\b|\bgroup\b|\border\b|\blimit\b|\bjoin\b|\bleft\b|\bright\b|;|$)/i.test(clean)) {
      errors.push({
        title: 'JOIN 后面疑似漏写了 ON 连接条件',
        detail: '连接两张表必须用 ON 指明连接字段，例如 LEFT JOIN orders o ON c.cust_id = o.cust_id。'
      });
    }

    // 7. 题目专项深度核对（对比标准答案特征）
    var solLow = (cur.solution || '').toLowerCase();

    // 7a. 必需表名检查
    var reqTables = detectProblemTables(cur);
    var missingTables = reqTables.filter(function (tb) {
      return !new RegExp('\\b' + tb.id + '\\b', 'i').test(clean);
    });
    checks.push({
      label: '引用正确数据表（' + reqTables.map(function (t) { return t.id; }).join('、') + '）',
      pass: missingTables.length === 0,
      tip: missingTables.length ? '还缺少表：' + missingTables.map(function (t) { return t.id; }).join('、') : ''
    });

    // 7b. LEFT JOIN 含 0 陷阱专项
    if (/left\s+join/.test(solLow)) {
      var hasLeft = /\bleft\s+(outer\s+)?join\b/i.test(clean);
      checks.push({
        label: '使用 LEFT JOIN 保留无匹配记录（含 0 统计必考）',
        pass: hasLeft,
        tip: hasLeft ? '' : '普通 JOIN 会把无订单客户（陈七）或未售出图书直接删掉，必须写 LEFT JOIN！'
      });
      if (/count\s*\(\s*[a-z0-9_]+\.[a-z0-9_]+\s*\)/.test(solLow) && /\bcount\s*\(\s*\*\s*\)/i.test(clean)) {
        errors.push({
          title: '踩了经典大坑：LEFT JOIN 统计数量写了 COUNT(*)',
          detail: 'COUNT(*) 会把右表为 NULL 的那一行也算成 1！必须改成 COUNT(右表主键)，例如 COUNT(o.order_id)。'
        });
      }
      if (/coalesce\s*\(/.test(solLow) && !/\bcoalesce\s*\(/i.test(clean)) {
        checks.push({
          label: '用 COALESCE(..., 0) 把 NULL 转成 0',
          pass: false,
          tip: '无匹配记录时 SUM(...) 会得到 NULL，必须套一层 COALESCE(SUM(...), 0)！'
        });
      }
    }

    // 7c. GROUP BY 检查
    if (/\bgroup\s+by\b/.test(solLow)) {
      var hasGb = /\bgroup\s+by\b/i.test(clean);
      checks.push({
        label: '包含 GROUP BY 分组子句',
        pass: hasGb,
        tip: hasGb ? '' : '使用了 COUNT/SUM/AVG 按客户/图书/作者统计时，必须写 GROUP BY 分组！'
      });
    }

    // 7d. 排序方向检查
    if (/\border\s+by\b[\s\S]*\bdesc\b/.test(solLow)) {
      var hasDesc = /\border\s+by\b[\s\S]*\bdesc\b/i.test(clean);
      checks.push({
        label: '按题目要求降序排列（ORDER BY ... DESC）',
        pass: hasDesc,
        tip: hasDesc ? '' : '题目要求降序，请补上 ORDER BY 列名 DESC！'
      });
    } else if (/\border\s+by\b[\s\S]*\basc\b/.test(solLow)) {
      var hasOrder = /\border\s+by\b/i.test(clean);
      checks.push({
        label: '按题目要求升序排列（ORDER BY ... ASC）',
        pass: hasOrder,
        tip: hasOrder ? '' : '请补上 ORDER BY 排序列（默认升序 ASC）。'
      });
    }

    // 7e. 原题目专属检查项
    (cur.checks || []).forEach(function (c) {
      checks.push({
        label: c.label,
        pass: c.re.test(raw),
        tip: c.re.test(raw) ? '' : '可参考上方「👩‍🏫 零基础审题拆解」补全这一踩分要点。'
      });
    });

    // 去重 checks（按 label）
    var seenLbl = {};
    checks = checks.filter(function (it) {
      if (seenLbl[it.label]) return false;
      seenLbl[it.label] = true;
      return true;
    });

    var allPass = errors.length === 0 && checks.every(function (x) { return x.pass; });
    return { errors: errors, checks: checks, allPass: allPass };
  }

  // =========================================================================
  // 真机运行结果自动对比器（对比用户返回表 vs 标准答案返回表）
  // =========================================================================
  function pickLastTable(resList) {
    if (!resList || !resList.length) return null;
    for (var i = resList.length - 1; i >= 0; i--) {
      if (resList[i] && resList[i].fields && resList[i].fields.length) return resList[i];
    }
    return null;
  }

  function normCell(v) {
    if (v === null || v === undefined) return 'NULL';
    var s = String(v).trim();
    if (/^-?\d+(\.\d+)?$/.test(s)) return String(Number(s));
    return s;
  }

  function comparePgResults(userRun, refRun, cur) {
    var uTbl = pickLastTable(cur.verifySql ? userRun.verifyResults : userRun.results);
    var rTbl = pickLastTable(cur.verifySql ? refRun.verifyResults : refRun.results);
    if (!rTbl) return { ok: true, notes: [] };
    if (!uTbl) {
      return {
        ok: false,
        notes: ['你的 SQL 执行没报错，但没有返回查询结果表（标准答案应返回 ' + rTbl.rows.length + ' 行）。'],
        refTbl: rTbl
      };
    }

    var notes = [];
    var uCols = uTbl.fields.length;
    var rCols = rTbl.fields.length;
    if (uCols !== rCols) {
      notes.push('返回列数不符：你查出了 ' + uCols + ' 列（' + uTbl.fields.map(function (f) { return f.name; }).join(', ') + '），标准答案要求 ' + rCols + ' 列（' + rTbl.fields.map(function (f) { return f.name; }).join(', ') + '）。');
    }
    if (uTbl.rows.length !== rTbl.rows.length) {
      var rowHint = uTbl.rows.length < rTbl.rows.length
        ? '（少了 ' + (rTbl.rows.length - uTbl.rows.length) + ' 行，常见原因：把 LEFT JOIN 写成了普通 JOIN 导致无订单/未售出记录被删，或 WHERE 条件太严）'
        : '（多了 ' + (uTbl.rows.length - rTbl.rows.length) + ' 行，常见原因：漏了 WHERE/HAVING/LIMIT 筛选条件，或多表连接条件 ON 没写对）';
      notes.push('返回行数不符：你查出 ' + uTbl.rows.length + ' 行，标准答案是 ' + rTbl.rows.length + ' 行' + rowHint + '。');
    }

    var serializeRows = function (tbl) {
      return tbl.rows.map(function (row) {
        return tbl.fields.map(function (f) { return normCell(row[f.name]); }).join(' | ');
      });
    };
    var uRows = serializeRows(uTbl);
    var rRows = serializeRows(rTbl);

    // 检查是否误出 NULL 而答案应为 0
    var uHasNull = uRows.some(function (r) { return r.indexOf('NULL') >= 0; });
    var rHasNull = rRows.some(function (r) { return r.indexOf('NULL') >= 0; });
    if (uHasNull && !rHasNull) {
      notes.push('你的结果中出现了 NULL，但标准答案里没有 NULL（通常是 SUM(...) 没套 COALESCE(..., 0) 导致的）。');
    }

    if (!notes.length) {
      var exact = uRows.every(function (r, idx) { return r === rRows[idx]; });
      if (!exact) {
        var uSorted = uRows.slice().sort().join('\n');
        var rSorted = rRows.slice().sort().join('\n');
        if (uSorted === rSorted) {
          notes.push('查出来的行和数值都对了，但「排序顺序」和题目要求不一致！请检查 ORDER BY 的字段及 ASC / DESC 方向。');
        } else {
          notes.push('行数与列数一致，但部分单元格的计算数值或字段内容与标准答案不同（例如 COUNT(*) 错把无订单算成 1、或 ROUND 小数位数不对），可对照下方预期结果排查。');
        }
      }
    }

    return { ok: notes.length === 0, notes: notes, refTbl: rTbl };
  }

  var SCHEMA_CARDS = [
    {
      id: 'customer',
      name: 'customer · 顾客表（别名 c）',
      cols: [
        { k: 'cust_id', alias: 'c.cust_id', tag: 'PK · VARCHAR(10)' },
        { k: 'cust_name', alias: 'c.cust_name', tag: '姓名' },
        { k: 'phone', alias: 'c.phone', tag: '电话' },
        { k: 'address', alias: 'c.address', tag: '地址' }
      ],
      sample: 'C001张三(思明区) · C002李四(思明区) · C003王五(湖里区) · C004赵六(集美区) · C005陈七(思明区·无订单)'
    },
    {
      id: 'book',
      name: 'book · 图书表（别名 b）',
      cols: [
        { k: 'isbn', alias: 'b.isbn', tag: 'PK · VARCHAR(13)' },
        { k: 'book_name', alias: 'b.book_name', tag: '书名' },
        { k: 'author', alias: 'b.author', tag: '作者' },
        { k: 'price', alias: 'b.price', tag: 'NUMERIC(8,2)' }
      ],
      sample: 'PG实战(谭峰·89) · 数据库系统概论(王珊·68) · CSAPP(王强·139) · Python(79.5) · 算法导论(王珊·128) · SQL必知必会(49·未售)'
    },
    {
      id: 'orders',
      name: 'orders · 订单表（别名 o）',
      cols: [
        { k: 'order_id', alias: 'o.order_id', tag: 'PK · VARCHAR(12)' },
        { k: 'order_time', alias: 'o.order_time', tag: 'TIMESTAMPTZ' },
        { k: 'total', alias: 'o.total', tag: 'NUMERIC(10,2)' },
        { k: 'cust_id', alias: 'o.cust_id', tag: 'FK→customer' }
      ],
      sample: '0001(3月·246·C001) · 0002(3月·136·C001) · 0003(4月·168.5·C002) · 0004(3月·79.5·C003) · 0005(5月·128·C004)'
    },
    {
      id: 'order_item',
      name: 'order_item · 订单明细表（别名 oi）',
      cols: [
        { k: 'order_id', alias: 'oi.order_id', tag: 'PK/FK→orders' },
        { k: 'isbn', alias: 'oi.isbn', tag: 'PK/FK→book' },
        { k: 'buy_num', alias: 'oi.buy_num', tag: 'INT · 数量' }
      ],
      sample: '0001(PG×2, 概论×1) · 0002(概论×2) · 0003(PG×1, Py×1) · 0004(Py×1) · 0005(算法导论×1)'
    },
    {
      id: 'big_orders',
      name: 'big_orders · 大额订单表（已建好）',
      cols: [
        { k: 'order_id', alias: 'order_id', tag: 'PK · VARCHAR(12)' },
        { k: 'total', alias: 'total', tag: 'NUMERIC(10,2)' },
        { k: 'cust_id', alias: 'cust_id', tag: 'VARCHAR(10)' }
      ],
      sample: '初始为空表，供第 14 题 INSERT INTO big_orders ... SELECT 写入'
    },
    {
      id: 'audit_log',
      name: 'audit_log · 审计日志表（已建好）',
      cols: [
        { k: 'log_id', alias: 'log_id', tag: 'PK · IDENTITY 自增' },
        { k: 'order_id', alias: 'order_id', tag: 'VARCHAR(12)' },
        { k: 'note', alias: 'note', tag: 'VARCHAR(100)' },
        { k: 'changed_at', alias: 'changed_at', tag: 'TIMESTAMPTZ' }
      ],
      sample: '初始为空表，供第 22 题 AFTER INSERT 触发器写入日志'
    }
  ];

  function detectProblemTables(prob) {
    var txt = ((prob.prompt || '') + ' ' + (prob.solution || '') + ' ' + (prob.starter || '')).toLowerCase();
    var matched = SCHEMA_CARDS.filter(function (tb) {
      return new RegExp('\\b' + tb.id + '\\b', 'i').test(txt);
    });
    return matched.length ? matched : SCHEMA_CARDS.slice(0, 4);
  }

  function renderSchemaCardsHtml(cards, useAlias) {
    return '<div class="pg-schema-grid">' +
      cards.map(function (tb) {
        return '<div class="pg-schema-card">' +
          '<div class="pg-schema-name">' + esc(tb.name) + '</div>' +
          '<div class="pg-col-chips">' +
            tb.cols.map(function (col) {
              var ins = useAlias ? col.alias : col.k;
              return '<button type="button" class="pg-col-chip" data-insert-col="' + esc(ins) + '">' +
                '<code>' + esc(ins) + '</code><span>' + esc(col.tag) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="pg-schema-sample">' + esc(tb.sample) + '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  // =========================================================================
  // 视图 1：30 道 SQL 编程题实时运行室
  // =========================================================================
  var activeCat = '全部';
  var activeSqlId = 1;
  var onlyUnsolvedPg = false;
  var showPgProbList = false;
  var pgProbSearch = '';
  var savedSql = {};
  var showAllSchemas = false;
  var showSolMap = {};

  function shortSqlTitle(title) {
    return String(title || '').replace(/^第\s*\d+\s*题[：:]\s*/, '');
  }

  function renderSql30Lab(stage, api) {
    var isProbSolved = function (pid) { return !!(api.isSolved && api.isSolved('sql30', 'p' + pid)); };
    var cats = ['全部'];
    SQL_PROBLEMS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });

    var filtered = SQL_PROBLEMS.filter(function (p) {
      if (activeCat !== '全部' && p.cat !== activeCat) return false;
      if (onlyUnsolvedPg && isProbSolved(p.id)) return false;
      return true;
    });
    if (!filtered.length) {
      onlyUnsolvedPg = false;
      filtered = activeCat === '全部' ? SQL_PROBLEMS : SQL_PROBLEMS.filter(function (p) { return p.cat === activeCat; });
    }
    var cur = filtered.find(function (p) { return p.id === activeSqlId; }) || filtered[0];
    activeSqlId = cur.id;
    var curPos = filtered.indexOf(cur);
    var prevProb = filtered[(curPos - 1 + filtered.length) % filtered.length];
    var nextProb = filtered[(curPos + 1) % filtered.length];

    var curDone = isProbSolved(cur.id);
    var solvedTotal = SQL_PROBLEMS.filter(function (p) { return isProbSolved(p.id); }).length;
    var unsolvedTotal = SQL_PROBLEMS.length - solvedTotal;
    var solvedPct = Math.round((solvedTotal / SQL_PROBLEMS.length) * 100);

    var curSql = savedSql[cur.id] != null ? savedSql[cur.id] : cur.starter;
    var statusText = pgStatus === 'ready'
      ? '🟢 真实 PostgreSQL (PGlite) 引擎已就绪（每次运行自动重置干净表数据）'
      : (pgStatus === 'offline'
        ? '⚡ 离线模式（可做语法要点自检；联网可真跑 PostgreSQL）'
        : '🗄️ 真实 PostgreSQL 引擎待命（首次点击运行自动加载，支持 plpgsql & 触发器）');

    var relTables = detectProblemTables(cur);
    var visibleTables = showAllSchemas ? SCHEMA_CARDS : relTables;
    var useAlias = relTables.length > 1;
    var isSolOpen = !!showSolMap[cur.id];

    var schemaBoxHtml =
      '<div class="pg-schema-box">' +
        '<div class="pg-schema-head">' +
          '<span>📌 ' + (showAllSchemas ? '全部预置表结构（6 张）' : '本题涉及表结构（' + relTables.map(function (t) { return t.id; }).join(' + ') + '）') + '</span>' +
          '<button type="button" class="mini-btn" id="btn-pg-schema">' + (showAllSchemas ? '只看本题涉及表' : '展开全部 6 张表') + '</button>' +
        '</div>' +
        renderSchemaCardsHtml(visibleTables, useAlias) +
      '</div>';

    var solPeekHtml = isSolOpen ? (
      '<div class="sol-peek-box" id="pg-sol-peek">' +
        '<div class="sol-peek-head">' +
          '<span>✨ 参考答案（不会覆盖上方你写的代码）</span>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-pg-copy-sol">📋 复制</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-apply-sol">⬇ 填入编辑器</button>' +
          '</div>' +
        '</div>' +
        '<pre class="code-block" style="margin:6px 0 0;font-size:12.5px;">' + esc(cur.solution) + '</pre>' +
      '</div>'
    ) : '';

    var pq = pgProbSearch.trim().toLowerCase();
    var pgDrawerList = showPgProbList ? SQL_PROBLEMS.filter(function (p) {
      if (!pq) return true;
      return (p.title + ' ' + p.cat + ' ' + p.prompt).toLowerCase().indexOf(pq) >= 0;
    }) : [];

    stage.innerHTML =
      '<div class="py-status-bar"><span id="pg-engine-status">' + statusText + '</span></div>' +

      // 人性化题号导航面板（可视化题号矩阵 + 进度条 + 未做筛选 + 题单抽屉）
      '<div class="card code-nav-card">' +
        '<div class="code-nav-top">' +
          '<div class="code-nav-prog-meta">' +
            '<strong>🗄️ 30 道 SQL 编程题</strong>' +
            '<span class="badge ' + (solvedTotal === SQL_PROBLEMS.length ? 'badge-ok' : '') + '">已通关 ' + solvedTotal + ' / ' + SQL_PROBLEMS.length + '</span>' +
          '</div>' +
          '<div class="code-nav-tools">' +
            '<button type="button" class="mini-btn' + (onlyUnsolvedPg ? ' is-done' : '') + '" id="btn-pg-only-todo">' + (onlyUnsolvedPg ? '✓ 仅看未做' : '未做 (' + unsolvedTotal + ')') + '</button>' +
            (unsolvedTotal > 0 ? '<button type="button" class="mini-btn" id="btn-pg-next-todo">⚡ 下一未做</button>' : '') +
            '<button type="button" class="mini-btn' + (showPgProbList ? ' is-done' : '') + '" id="btn-pg-toggle-list">' + (showPgProbList ? '收起题单 ▴' : '📋 全部题单 ▾') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="code-nav-progress"><div class="code-nav-progress-fill" style="width:' + solvedPct + '%;"></div></div>' +
        '<div class="pill-tabs code-cat-tabs">' +
          cats.map(function (c) {
            var cList = c === '全部' ? SQL_PROBLEMS : SQL_PROBLEMS.filter(function (p) { return p.cat === c; });
            var cOk = cList.filter(function (p) { return isProbSolved(p.id); }).length;
            var allDone = cList.length > 0 && cOk === cList.length;
            var label = c === '全部' ? '全部' : (c + ' (' + cOk + '/' + cList.length + ')');
            return '<button type="button" class="pill-tab ' + (activeCat === c ? 'active' : '') + (allDone ? ' done' : '') + '" data-pgcat="' + esc(c) + '">' + (allDone ? '✓ ' : '') + esc(label) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="code-num-grid" aria-label="SQL 编程题号速选">' +
          filtered.map(function (p) {
            var ok = isProbSolved(p.id);
            var isCur = p.id === cur.id;
            return '<button type="button" class="code-num-tile' + (isCur ? ' current' : '') + (ok ? ' solved' : '') + '" data-pg-jump="' + p.id + '" title="' + esc(p.title) + '">' +
              '<span>' + p.id + '</span>' +
              (ok ? '<i class="code-tile-check" aria-hidden="true">✓</i>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
        (showPgProbList ? (
          '<div class="code-list-drawer">' +
            '<input type="search" id="pg-prob-search" class="search-bar code-list-search" aria-label="搜索 PostgreSQL 编程题" autocomplete="off" placeholder="搜索题号、SQL 关键词或考点（如 LEFT JOIN、视图、触发器）…" value="' + esc(pgProbSearch) + '" />' +
            '<div class="code-list-scroll">' +
              (pgDrawerList.length ? pgDrawerList.map(function (p) {
                var ok = isProbSolved(p.id);
                return '<button type="button" class="code-list-row' + (p.id === cur.id ? ' current' : '') + (ok ? ' solved' : '') + '" data-pg-jump="' + p.id + '">' +
                  '<span class="code-list-num">' + (ok ? '✓' : p.id) + '</span>' +
                  '<span class="code-list-title">' + esc(shortSqlTitle(p.title)) + '</span>' +
                  '<span class="code-list-cat">' + esc(p.cat) + '</span>' +
                '</button>';
              }).join('') : '<div class="muted" style="padding:14px;text-align:center;font-size:13px;">没有匹配的题目</div>') +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>' +

      '<div class="card' + (curDone ? ' card-done' : '') + '" id="pg-q-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">' +
          '<span class="badge ' + (curDone ? 'badge-ok' : 'badge-warn') + '" id="pg-q-badge">' + (curDone ? '✓ 已通关 · ' : '') + esc(cur.cat) + '</span>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-pg-prev-top" aria-label="上一题" title="上一题：' + esc(prevProb.title) + '">← 上一题</button>' +
            '<span class="muted mono" style="font-size:12.5px;">' + (curPos + 1) + ' / ' + filtered.length + '</span>' +
            '<button type="button" class="mini-btn" id="btn-pg-next-top" aria-label="下一题" title="下一题：' + esc(nextProb.title) + '">下一题 →</button>' +
          '</div>' +
        '</div>' +
        '<h3 style="margin:6px 0 8px;font-size:16.5px;">' + esc(cur.title) + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14.5px;">' + esc(cur.prompt) + '</p>' +
        schemaBoxHtml +
        '<div class="callout exam" style="margin:8px 0;"><div class="callout-title">👩‍🏫 零基础审题拆解</div><div>' + esc(cur.hint) + '</div></div>' +

        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 6px;flex-wrap:wrap;">' +
          '<strong style="font-size:13.5px;">🗄️ PostgreSQL 代码区（Ctrl/⌘+Enter 快速运行）：</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="mini-btn" id="btn-pg-ask-ai">✨ 问 AI 排错</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-starter">📝 重置框架</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-sol">' + (isSolOpen ? '🙈 收起参考答案' : '👀 偷看参考答案') + '</button>' +
          '</div>' +
        '</div>' +
        '<textarea id="pg-sql-editor" class="code-editor" aria-label="PostgreSQL SQL 编辑器" spellcheck="false">' + esc(curSql) + '</textarea>' +
        solPeekHtml +

        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-pg-run">▶️ 运行并与标准答案比对</button>' +
          '<button type="button" class="btn btn-outline" id="btn-pg-check">✅ 深度代码检查</button>' +
        '</div>' +
        '<div id="pg-out-box" class="mt-12"></div>' +

        // 底部富预览上一题 / 下一题切题条
        '<div class="code-stepper-bar">' +
          '<button type="button" class="code-stepper-btn prev" id="btn-pg-prev">' +
            '<span class="code-step-dir">← 上一题</span>' +
            '<span class="code-step-name">#' + prevProb.id + ' ' + esc(shortSqlTitle(prevProb.title)) + '</span>' +
          '</button>' +
          '<button type="button" class="code-stepper-btn next" id="btn-pg-next">' +
            '<span class="code-step-dir">下一题 →</span>' +
            '<span class="code-step-name">#' + nextProb.id + ' ' + esc(shortSqlTitle(nextProb.title)) + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    function goSqlProb(pid) {
      activeSqlId = pid;
      renderSql30Lab(stage, api);
      var cardEl = document.getElementById('pg-q-card');
      if (cardEl && typeof cardEl.scrollIntoView === 'function') {
        try { cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
      }
    }

    var ed = document.getElementById('pg-sql-editor');
    ed.addEventListener('input', function () { savedSql[cur.id] = ed.value; });
    ed.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        var runBtn = document.getElementById('btn-pg-run');
        if (runBtn) runBtn.click();
      }
    });

    stage.querySelectorAll('[data-insert-col]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var txt = chip.getAttribute('data-insert-col');
        var s = ed.selectionStart != null ? ed.selectionStart : ed.value.length;
        var ePos = ed.selectionEnd != null ? ed.selectionEnd : ed.value.length;
        ed.value = ed.value.slice(0, s) + txt + ed.value.slice(ePos);
        savedSql[cur.id] = ed.value;
        ed.focus();
        ed.setSelectionRange(s + txt.length, s + txt.length);
      });
    });

    var schemaBtn = document.getElementById('btn-pg-schema');
    if (schemaBtn) schemaBtn.addEventListener('click', function () {
      showAllSchemas = !showAllSchemas;
      renderSql30Lab(stage, api);
    });

    stage.querySelectorAll('[data-pgcat]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeCat = b.getAttribute('data-pgcat');
        renderSql30Lab(stage, api);
      });
    });
    stage.querySelectorAll('[data-pg-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        showPgProbList = false;
        goSqlProb(parseInt(b.getAttribute('data-pg-jump'), 10));
      });
    });
    var pgOnlyTodoBtn = document.getElementById('btn-pg-only-todo');
    if (pgOnlyTodoBtn) pgOnlyTodoBtn.addEventListener('click', function () {
      if (!onlyUnsolvedPg && unsolvedTotal === 0) {
        api.showToast('🎉 全部 30 道 SQL 题已通关！');
        return;
      }
      onlyUnsolvedPg = !onlyUnsolvedPg;
      renderSql30Lab(stage, api);
    });
    var pgNextTodoBtn = document.getElementById('btn-pg-next-todo');
    if (pgNextTodoBtn) pgNextTodoBtn.addEventListener('click', function () {
      var after = SQL_PROBLEMS.find(function (p) { return p.id > cur.id && !isProbSolved(p.id); }) ||
        SQL_PROBLEMS.find(function (p) { return !isProbSolved(p.id); });
      if (after) {
        activeCat = '全部';
        goSqlProb(after.id);
      } else {
        api.showToast('🎉 全部 30 道 SQL 题已通关！');
      }
    });
    var pgToggleListBtn = document.getElementById('btn-pg-toggle-list');
    if (pgToggleListBtn) pgToggleListBtn.addEventListener('click', function () {
      showPgProbList = !showPgProbList;
      renderSql30Lab(stage, api);
    });
    var pgSearchInp = document.getElementById('pg-prob-search');
    if (pgSearchInp) pgSearchInp.addEventListener('input', function () {
      pgProbSearch = pgSearchInp.value;
      var pos = pgSearchInp.selectionStart;
      renderSql30Lab(stage, api);
      var ni = document.getElementById('pg-prob-search');
      if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
    });
    function stepPgPrev() { goSqlProb(prevProb.id); }
    function stepPgNext() { goSqlProb(nextProb.id); }
    ['btn-pg-prev', 'btn-pg-prev-top'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', stepPgPrev);
    });
    ['btn-pg-next', 'btn-pg-next-top'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', stepPgNext);
    });
    var pgAskAiBtn = document.getElementById('btn-pg-ask-ai');
    if (pgAskAiBtn) pgAskAiBtn.addEventListener('click', function () {
      if (window.ExamSprint && window.ExamSprint.ai && typeof window.ExamSprint.ai.askText === 'function') {
        window.ExamSprint.ai.askText(
          '请帮我检查这道 PostgreSQL 期末 SQL 编程题：\n【题目】' + cur.title + '\n' + cur.prompt + '\n【我目前写的 SQL】\n```sql\n' + ed.value + '\n```\n请指出语法或逻辑问题（如 NULL/LEFT JOIN/GROUP BY/plpgsql 陷阱），并给出最简洁的标准改法。',
          { tag: 'PostgreSQL 排错', displayText: '✨ 帮我检查 SQL：' + cur.title }
        );
      }
    });
    document.getElementById('btn-pg-starter').addEventListener('click', function () {
      ed.value = cur.starter; savedSql[cur.id] = cur.starter; api.showToast('已重置为练习框架');
    });
    document.getElementById('btn-pg-sol').addEventListener('click', function () {
      showSolMap[cur.id] = !showSolMap[cur.id];
      renderSql30Lab(stage, api);
    });
    var copySolBtn = document.getElementById('btn-pg-copy-sol');
    if (copySolBtn) copySolBtn.addEventListener('click', function () {
      var copyFn = (window.ExamSprint && window.ExamSprint.copyText) || function (t) {
        return navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { return true; }) : Promise.resolve(false);
      };
      copyFn(cur.solution).then(function (ok) {
        if (ok) {
          copySolBtn.textContent = '✓ 已复制';
          setTimeout(function () { if (document.body.contains(copySolBtn)) copySolBtn.textContent = '📋 复制'; }, 1400);
          api.showToast('已复制参考 SQL');
        }
      });
    });
    var applySolBtn = document.getElementById('btn-pg-apply-sol');
    if (applySolBtn) applySolBtn.addEventListener('click', function () {
      ed.value = cur.solution;
      savedSql[cur.id] = cur.solution;
      api.showToast('已将参考 SQL 填入编辑器');
    });

    function markCurrentDone() {
      if (api.markSolved) api.markSolved('sql30', 'p' + cur.id, SQL_PROBLEMS.length);
      var qCard = document.getElementById('pg-q-card');
      var qBadge = document.getElementById('pg-q-badge');
      if (qCard) qCard.classList.add('card-done');
      if (qBadge) { qBadge.className = 'badge badge-ok'; qBadge.textContent = '✓ 已通关 · ' + cur.cat; }
      var tile = stage.querySelector('[data-pg-jump="' + cur.id + '"]');
      if (tile && !tile.classList.contains('solved')) {
        tile.classList.add('solved');
        tile.innerHTML = '<span>' + cur.id + '</span><i class="code-tile-check" aria-hidden="true">✓</i>';
      }
    }

    function setSt(t) {
      var el = document.getElementById('pg-engine-status');
      if (el) el.textContent = t;
    }

    document.getElementById('btn-pg-check').addEventListener('click', function () {
      var rep = deepInspectSql(ed.value, cur);
      if (rep.allPass) markCurrentDone();

      var errHtml = rep.errors.length ? (
        '<div class="pg-diag-card" style="margin-bottom:10px;">' +
          '<div class="pg-diag-title">❌ 发现 ' + rep.errors.length + ' 处语法 / 逻辑隐患（先修这几处）</div>' +
          rep.errors.map(function (er) {
            return '<div class="pg-diag-row"><strong>• ' + esc(er.title) + '：</strong>' + esc(er.detail) + '</div>';
          }).join('') +
        '</div>'
      ) : '';

      var chkHtml =
        '<div class="callout ' + (rep.allPass ? 'exam' : 'analogy') + '">' +
          '<div class="callout-title">' +
            (rep.allPass ? '✅ 深度检查全部通过（0 语法隐患 + 踩分点全齐）！本题已通关' : '🔎 题目必考踩分要点逐条核对') +
          '</div>' +
          rep.checks.map(function (x) {
            return '<div style="margin-top:4px;">' +
              (x.pass ? '✅ ' : '⚠️ <strong>缺失：</strong>') + esc(x.label) +
              (!x.pass && x.tip ? '<div class="muted" style="font-size:12.5px;padding-left:20px;">↳ ' + esc(x.tip) + '</div>' : '') +
            '</div>';
          }).join('') +
        '</div>';

      document.getElementById('pg-out-box').innerHTML = errHtml + chkHtml;
    });

    document.getElementById('btn-pg-run').addEventListener('click', async function () {
      var outBox = document.getElementById('pg-out-box');
      // 运行前先做一道快速静态预检（有残留 ... 或中文标点立刻提示）
      var pre = deepInspectSql(ed.value, cur);
      outBox.innerHTML = '<div class="py-console">⏳ 正在启动 PostgreSQL 执行你的 SQL 并核对标准结果…</div>';
      try {
        var r = await runPgSql(ed.value, cur.verifySql, setSt);
        var tbl1 = renderResultTables(r.results, '📊 你的 SQL 返回结果');
        var tbl2 = r.verifyResults ? renderResultTables(r.verifyResults, '🔎 你的验证查询结果') : '';

        // 同步在干净快照上跑一遍参考答案做结果比对
        var cmp = { ok: true, notes: [] };
        try {
          var refR = await runPgSql(cur.solution, cur.verifySql, null);
          cmp = comparePgResults(r, refR, cur);
        } catch (ignoreErr) {}

        var passed = cmp.ok && pre.errors.length === 0;
        api.recordResult('pg-sql', passed);
        if (passed) markCurrentDone();

        var headHtml = passed
          ? '<div class="callout exam" style="margin-bottom:8px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><div class="callout-title" style="margin:0;">🎉 PostgreSQL 执行 0 报错，且结果与标准答案 100% 一致！本题已通关</div><button type="button" class="btn btn-primary btn-sm" id="btn-pg-pass-next">直达下一题 →</button></div></div>'
          : '<div class="pg-diag-card" style="margin-bottom:10px;">' +
              '<div class="pg-diag-title">⚠️ SQL 跑通了（0 报错），但结果与题目要求还有差异：</div>' +
              cmp.notes.map(function (n) { return '<div class="pg-diag-row">• ' + esc(n) + '</div>'; }).join('') +
              pre.errors.map(function (er) { return '<div class="pg-diag-row">• <strong>' + esc(er.title) + '：</strong>' + esc(er.detail) + '</div>'; }).join('') +
            '</div>';

        var refCompareHtml = (!cmp.ok && cmp.refTbl)
          ? '<details class="ai-spoiler" style="margin-top:8px;"><summary>👉 展开对照：标准答案的预期输出表</summary><div class="ai-spoiler-body">' +
              renderResultTables([cmp.refTbl], '🎯 标准答案预期结果') +
            '</div></details>'
          : '';

        outBox.innerHTML = headHtml +
          (tbl1 || '<div class="muted">（DDL / DML 执行成功，无直接返回行）</div>') +
          tbl2 + refCompareHtml;
        var pgPassNext = document.getElementById('btn-pg-pass-next');
        if (pgPassNext) pgPassNext.addEventListener('click', stepPgNext);
      } catch (err) {
        var msg = err && err.message ? err.message : String(err);
        if (pgStatus === 'offline') {
          setSt('⚡ 离线模式（联网后可启用真实 PostgreSQL 执行）');
          outBox.innerHTML = '<div class="py-console err">⚠️ 当前离线无法加载在线 PostgreSQL 引擎，请点「✅ 深度代码检查」离线排错，或联网后再运行！</div>';
        } else {
          outBox.innerHTML =
            '<div class="py-console err">❌ PostgreSQL 原始报错：\n' + esc(msg) + '</div>' +
            explainPgError(msg, ed.value, cur);
        }
      }
    });
  }

  // =========================================================================
  // 视图 2：自由 PostgreSQL 沙盒（随时查 4 张表原始数据 & 测试任意 SQL）
  // =========================================================================
  var sbPresets = [
    { label: '查看 4 张原始表', sql: 'SELECT * FROM customer;\nSELECT * FROM book;\nSELECT * FROM orders;\nSELECT * FROM order_item;' },
    { label: '体验 LEFT JOIN 含 0', sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total), 0) AS 总消费\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY 总消费 DESC;' },
    { label: '体验 UPDATE+RETURNING', sql: "UPDATE book SET price = ROUND(price * 1.1, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING book_name, price;" },
    { label: '体验 NULL 陷阱', sql: "SELECT NULL = NULL AS 等号比较,\n       NULL IS NULL AS IS_NULL判断,\n       COUNT(*) AS 总行数,\n       COUNT(phone) AS 非空电话数\nFROM customer;" }
  ];
  var lastPgSbSql = sbPresets[0].sql;

  function renderPgSandbox(stage) {
    if (window.ExamSprint.pendingSnippet) {
      lastPgSbSql = window.ExamSprint.pendingSnippet;
      window.ExamSprint.pendingSnippet = null;
    }

    stage.innerHTML =
      '<div class="py-status-bar"><span id="pgsb-status">' + (pgStatus === 'ready' ? '🟢 真实 PostgreSQL 引擎已就绪' : '🗄️ 自由 PostgreSQL 沙盒（已预置 customer/book/orders/order_item 四张表）') + '</span></div>' +
      '<div class="card">' +
        '<div class="section-title"><span>⚡ 自由 PostgreSQL 演练沙盒</span><span class="badge">真 PG 16</span></div>' +
        '<div class="pg-schema-box">' +
          '<div class="pg-schema-head"><span>📌 沙盒内置 4 张网上书店表结构（点列名插入编辑器）</span></div>' +
          renderSchemaCardsHtml(SCHEMA_CARDS.slice(0, 4), true) +
        '</div>' +
        '<div class="btn-row" style="margin-top:0;margin-bottom:10px;">' +
          sbPresets.map(function (p, i) {
            return '<button type="button" class="btn btn-outline btn-sm" data-pgsb="' + i + '">' + esc(p.label) + '</button>';
          }).join('') +
        '</div>' +
        '<textarea id="pgsb-editor" class="code-editor" spellcheck="false">' + esc(lastPgSbSql) + '</textarea>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-pgsb-run">▶️ 执行 SQL</button>' +
        '</div>' +
        '<div id="pgsb-out" class="mt-12"></div>' +
      '</div>';

    var ed = document.getElementById('pgsb-editor');
    ed.addEventListener('input', function () { lastPgSbSql = ed.value; });
    stage.querySelectorAll('[data-insert-col]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var txt = chip.getAttribute('data-insert-col');
        var s = ed.selectionStart != null ? ed.selectionStart : ed.value.length;
        var ePos = ed.selectionEnd != null ? ed.selectionEnd : ed.value.length;
        ed.value = ed.value.slice(0, s) + txt + ed.value.slice(ePos);
        lastPgSbSql = ed.value;
        ed.focus();
        ed.setSelectionRange(s + txt.length, s + txt.length);
      });
    });
    stage.querySelectorAll('[data-pgsb]').forEach(function (b) {
      b.addEventListener('click', function () {
        ed.value = sbPresets[parseInt(b.getAttribute('data-pgsb'), 10)].sql;
        lastPgSbSql = ed.value;
      });
    });
    document.getElementById('btn-pgsb-run').addEventListener('click', async function () {
      var out = document.getElementById('pgsb-out');
      out.innerHTML = '<div class="py-console">⏳ 正在执行 PostgreSQL…</div>';
      try {
        var r = await runPgSql(ed.value, null, function (t) {
          var s = document.getElementById('pgsb-status');
          if (s) s.textContent = t;
        });
        out.innerHTML = renderResultTables(r.results, '📊 执行结果') || '<div class="callout exam">✅ SQL 执行成功！</div>';
      } catch (err) {
        var sbMsg = err && err.message ? err.message : String(err);
        out.innerHTML = '<div class="py-console err">❌ PostgreSQL 原始报错：\n' + esc(sbMsg) + '</div>' +
          explainPgError(sbMsg, ed.value, null);
      }
    });
  }

  window.ExamSprint.registerLabs('pg-2026', {
    sqlFlowWidget: sqlFlowWidget,
    sql30: renderSql30Lab,
    sandbox: renderPgSandbox
  });
})();
