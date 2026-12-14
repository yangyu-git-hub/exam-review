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
  // 视图 1：30 道 SQL 编程题实时运行室
  // =========================================================================
  var activeCat = '全部';
  var activeSqlId = 1;
  var savedSql = {};

  function renderSql30Lab(stage, api) {
    var cats = ['全部'];
    SQL_PROBLEMS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });

    var filtered = activeCat === '全部' ? SQL_PROBLEMS : SQL_PROBLEMS.filter(function (p) { return p.cat === activeCat; });
    var cur = filtered.find(function (p) { return p.id === activeSqlId; }) || filtered[0];
    activeSqlId = cur.id;

    var curSql = savedSql[cur.id] != null ? savedSql[cur.id] : cur.starter;
    var statusText = pgStatus === 'ready'
      ? '🟢 真实 PostgreSQL (PGlite) 引擎已就绪（每次运行自动重置干净 4 表数据）'
      : (pgStatus === 'offline'
        ? '⚡ 离线模式（无法连接 PG WASM CDN，可做语法要点自检；联网可真跑 PostgreSQL）'
        : '🗄️ 真实 PostgreSQL 引擎待命（首次点击运行自动加载，支持 plpgsql & 触发器！）');

    stage.innerHTML =
      '<div class="py-status-bar"><span id="pg-engine-status">' + statusText + '</span></div>' +

      '<div class="card" style="padding:12px 14px;">' +
        '<div class="pill-tabs" style="padding-bottom:6px;margin-bottom:6px;">' +
          cats.map(function (c) {
            return '<button type="button" class="pill-tab ' + (activeCat === c ? 'active' : '') + '" data-pgcat="' + esc(c) + '">' + esc(c) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="input-group mb-0"><label>选择 SQL 编程题（共 30 题全收录）：</label>' +
          '<select class="select-input" id="sel-pg-prob" style="font-family:inherit;font-size:14px;">' +
            filtered.map(function (p) {
              return '<option value="' + p.id + '"' + (p.id === cur.id ? ' selected' : '') + '>' + esc(p.title) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">' +
          '<span class="badge badge-warn">' + esc(cur.cat) + '</span>' +
          '<span class="muted">第 ' + cur.id + ' / 30 题</span>' +
        '</div>' +
        '<h3 style="margin:4px 0 8px;font-size:16.5px;">' + esc(cur.title) + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14.5px;">' + esc(cur.prompt) + '</p>' +
        '<div class="callout exam" style="margin:8px 0;"><div class="callout-title">👩‍🏫 零基础审题拆解</div><div>' + esc(cur.hint) + '</div></div>' +

        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 6px;flex-wrap:wrap;">' +
          '<strong style="font-size:13.5px;">🗄️ PostgreSQL 代码区（可编辑运行）：</strong>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-pg-starter">📝 重置框架</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-sol">✨ 偷看满分答案</button>' +
          '</div>' +
        '</div>' +
        '<textarea id="pg-sql-editor" class="code-editor" spellcheck="false">' + esc(curSql) + '</textarea>' +

        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-pg-run">▶️ 在真实 PostgreSQL 运行</button>' +
          '<button type="button" class="btn btn-outline" id="btn-pg-check">✅ 语法要点自检</button>' +
        '</div>' +
        '<div id="pg-out-box" class="mt-12"></div>' +
      '</div>';

    var ed = document.getElementById('pg-sql-editor');
    ed.addEventListener('input', function () { savedSql[cur.id] = ed.value; });

    stage.querySelectorAll('[data-pgcat]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeCat = b.getAttribute('data-pgcat');
        renderSql30Lab(stage, api);
      });
    });
    document.getElementById('sel-pg-prob').addEventListener('change', function (e) {
      activeSqlId = parseInt(e.target.value, 10);
      renderSql30Lab(stage, api);
    });
    document.getElementById('btn-pg-starter').addEventListener('click', function () {
      ed.value = cur.starter; savedSql[cur.id] = cur.starter; api.showToast('已载入练习框架');
    });
    document.getElementById('btn-pg-sol').addEventListener('click', function () {
      ed.value = cur.solution; savedSql[cur.id] = cur.solution; api.showToast('已载入满分参考 SQL');
    });

    function setSt(t) {
      var el = document.getElementById('pg-engine-status');
      if (el) el.textContent = t;
    }

    document.getElementById('btn-pg-check').addEventListener('click', function () {
      var code = ed.value;
      var list = (cur.checks || []).map(function (c) {
        return { label: c.label, pass: c.re.test(code) };
      });
      var allOk = list.every(function (x) { return x.pass; });
      document.getElementById('pg-out-box').innerHTML =
        '<div class="callout ' + (allOk ? 'exam' : 'analogy') + '"><div class="callout-title">' +
        (allOk ? '✅ 关键踩分语法点全部命中！' : '💡 踩分语法要点检查结果') + '</div>' +
        list.map(function (x) { return '<div>' + (x.pass ? '✅' : '⚠️ 未检测到：') + ' ' + esc(x.label) + '</div>'; }).join('') +
        '</div>';
    });

    document.getElementById('btn-pg-run').addEventListener('click', async function () {
      var outBox = document.getElementById('pg-out-box');
      outBox.innerHTML = '<div class="py-console">⏳ 正在启动 PostgreSQL 并执行你的 SQL…</div>';
      try {
        var r = await runPgSql(ed.value, cur.verifySql, setSt);
        var tbl1 = renderResultTables(r.results, '📊 SQL 执行返回结果');
        var tbl2 = r.verifyResults ? renderResultTables(r.verifyResults, '🔎 自动验证查询结果') : '';
        api.recordResult('pg-sql', true);
        outBox.innerHTML =
          '<div class="callout exam" style="margin-bottom:8px;"><div class="callout-title">🎉 PostgreSQL 执行成功！（0 报错）</div></div>' +
          (tbl1 || '<div class="muted">（DDL / DML 执行成功，无直接返回行）</div>') + tbl2;
      } catch (err) {
        var msg = err && err.message ? err.message : String(err);
        if (pgStatus === 'offline') {
          setSt('⚡ 离线模式（联网后可启用真实 PostgreSQL 执行）');
          outBox.innerHTML = '<div class="py-console err">⚠️ 当前离线无法加载在线 PostgreSQL 引擎，请点「✅ 语法要点自检」或联网后再点运行！</div>';
        } else {
          outBox.innerHTML = '<div class="py-console err">❌ PostgreSQL 执行报错：\n' + esc(msg) + '</div>';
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
        out.innerHTML = '<div class="py-console err">❌ ' + esc(err && err.message ? err.message : String(err)) + '</div>';
      }
    });
  }

  window.ExamSprint.registerLabs('pg-2026', {
    sql30: renderSql30Lab,
    sandbox: renderPgSandbox
  });
})();
