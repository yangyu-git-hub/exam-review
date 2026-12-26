/**
 * PostgreSQL 数据库 · 零基础全功能互动实训室（v44 精简重构版）
 * 1. 🏆 30 道官方 SQL 编程实操（手写代码 + 🃏手机免打字积木拼句 + 不劫持回车智能补全 + ✨一键美化 + 🎯离线预期输出）
 * 2. 🧱 7 套 SQL 乐高万能积木工坊（30 题归类直跳 + 7 关排雷快问快答）
 * 3. 🗺️ 3 套 ER 图可视化 PK/FK 拼表实训（内嵌高清 SVG 原图 + 字段点选打 PK/FK 标 + 实时生成考卷答案）
 * 4. ⚡ 多库自由 PG 沙盒（A卷书店 / B卷医院 / C卷图书馆 一键切库）
 * 5. 3 个精讲动态模拟器（sqlFlowWidget / joinSimWidget / isolationSimWidget）
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function copyToClipboard(text, api, okMsg) {
    var fn = (window.ExamSprint && window.ExamSprint.copyText) || function (t) {
      return navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { return true; }) : Promise.resolve(false);
    };
    return fn(text).then(function (ok) {
      if (ok && api && api.showToast && okMsg) api.showToast(okMsg);
      return ok;
    });
  }

  // ================= 本地持久化（草稿 / 收藏 / 补全开关） =================
  var PG_STORE_KEY = 'exam_sprint_pg_lab_v1';
  var pgStore = (function () {
    try {
      var p = JSON.parse(localStorage.getItem(PG_STORE_KEY) || 'null');
      if (p) return { drafts: p.drafts || {}, starred: p.starred || {}, acEnabled: p.acEnabled !== false };
    } catch (e) {}
    return { drafts: {}, starred: {}, acEnabled: true };
  })();

  function saveStore() {
    try { localStorage.setItem(PG_STORE_KEY, JSON.stringify(pgStore)); } catch (e) {}
  }

  var savedSql = pgStore.drafts;
  var starredSql = pgStore.starred;
  var pgAcEnabled = pgStore.acEnabled;

  // ================= 真实 PostgreSQL (PGlite WASM) 引擎 =================
  var PGliteClass = null;
  var pglitePromise = null;
  var pgStatus = 'idle';
  var PGLITE_CDNS = [
    'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.2.12/dist/index.js',
    'https://unpkg.com/@electric-sql/pglite@0.2.12/dist/index.js'
  ];

  var INIT_DB_MAP = {
    bookstore: [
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
    ].join('\n'),
    hospital: [
      'CREATE TABLE doctor (doc_id VARCHAR(10) PRIMARY KEY, doc_name VARCHAR(20) NOT NULL, dept VARCHAR(30));',
      'CREATE TABLE patient (pat_id VARCHAR(10) PRIMARY KEY, pat_name VARCHAR(20) NOT NULL, phone VARCHAR(11));',
      'CREATE TABLE visit (doc_id VARCHAR(10) REFERENCES doctor(doc_id), pat_id VARCHAR(10) REFERENCES patient(pat_id), visit_date DATE NOT NULL, diagnosis VARCHAR(200), PRIMARY KEY (doc_id, pat_id, visit_date));',
      "INSERT INTO doctor VALUES ('D001','张医生','内科'),('D002','李医生','外科'),('D003','王医生','儿科');",
      "INSERT INTO patient VALUES ('P001','小明','13900001111'),('P002','小红','13900002222'),('P003','小刚','13900003333');",
      "INSERT INTO visit VALUES ('D001','P001','2026-03-10','普通感冒'),('D001','P002','2026-03-12','急性胃炎'),('D002','P001','2026-03-15','脚踝扭伤');"
    ].join('\n'),
    library: [
      'CREATE TABLE reader (reader_id VARCHAR(10) PRIMARY KEY, reader_name VARCHAR(20) NOT NULL, reader_type VARCHAR(20));',
      'CREATE TABLE lib_book (book_id VARCHAR(13) PRIMARY KEY, book_name VARCHAR(50) NOT NULL, author VARCHAR(20));',
      'CREATE TABLE borrow (reader_id VARCHAR(10) REFERENCES reader(reader_id), book_id VARCHAR(13) REFERENCES lib_book(book_id), borrow_date DATE NOT NULL, return_date DATE, PRIMARY KEY (reader_id, book_id, borrow_date));',
      "INSERT INTO reader VALUES ('R001','林同学','本科生'),('R002','周同学','研究生'),('R003','吴老师','教师');",
      "INSERT INTO lib_book VALUES ('B001','PostgreSQL 实战','谭峰'),('B002','计算机网络','谢希仁'),('B003','Python 核心编程','卫斯理');",
      "INSERT INTO borrow VALUES ('R001','B001','2026-03-01','2026-03-15'),('R001','B002','2026-03-20',NULL),('R002','B001','2026-03-22',NULL);"
    ].join('\n')
  };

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
            if (onStatus) onStatus('🟢 真实 PostgreSQL 16 引擎已就绪（每次运行自动重置干净快照）');
            return PGliteClass;
          }
        } catch (err) { lastErr = err; }
      }
      pgStatus = 'offline';
      pglitePromise = null;
      throw lastErr || new Error('当前处于离线状态或无法连接 PostgreSQL WASM CDN');
    })();
    return pglitePromise;
  }

  async function runPgSql(userSql, verifySql, onStatus, dbKey, repeatTwice) {
    var PGlite = await ensurePGlite(onStatus);
    var db = new PGlite();
    await db.exec(INIT_DB_MAP[dbKey || 'bookstore'] || INIT_DB_MAP.bookstore);
    var results = await db.exec(userSql);
    if (repeatTwice) await db.exec(userSql);
    var verifyResults = verifySql ? await db.exec(verifySql) : null;
    await db.close();
    return { results: results || [], verifyResults: verifyResults };
  }

  function renderSimpleTable(headers, rows, title) {
    return (title ? '<div class="muted" style="font-weight:700;margin:6px 0 4px;font-size:12.5px;">' + esc(title) + '</div>' : '') +
      '<div class="table-wrap" style="margin:0;"><table><thead><tr>' +
      headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c) {
          return '<td>' + (c === null || c === undefined || c === 'NULL' ? '<span class="muted">NULL</span>' : esc(String(c))) + '</td>';
        }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function renderResultTables(resList, titlePrefix) {
    if (!resList || !resList.length) return '';
    return resList.map(function (r, idx) {
      if (!r || !r.rows || !r.rows.length || !r.fields || !r.fields.length) return '';
      var hdrs = r.fields.map(function (f) { return f.name; });
      var rows = r.rows.map(function (row) { return hdrs.map(function (h) { return row[h]; }); });
      return renderSimpleTable(hdrs, rows, (titlePrefix || '📊 查询结果') + (resList.length > 1 ? ' #' + (idx + 1) : '') + '（共 ' + rows.length + ' 行）：');
    }).join('');
  }

  // ================= 预置表结构与离线真实数据快照 =================
  var SCHEMA_CARDS = [
    {
      id: 'customer', db: 'bookstore', defAlias: 'c', name: 'customer · 顾客表（别名 c）',
      cols: [
        { k: 'cust_id', alias: 'c.cust_id', tag: 'PK · 顾客号' },
        { k: 'cust_name', alias: 'c.cust_name', tag: '姓名' },
        { k: 'phone', alias: 'c.phone', tag: '电话' },
        { k: 'address', alias: 'c.address', tag: '地址' }
      ],
      sample: 'C001张三(思明) · C002李四(思明) · C003王五(湖里) · C004赵六(集美) · C005陈七(思明·无订单!)',
      rawHeaders: ['cust_id', 'cust_name', 'phone', 'address'],
      rawRows: [
        ['C001', '张三', '13800001111', '厦门市思明区中山路10号'],
        ['C002', '李四', '13800002222', '厦门市思明区大学路88号'],
        ['C003', '王五', '13800003333', '厦门市湖里区禾山路55号'],
        ['C004', '赵六', '13800004444', '厦门市集美区杏林湾路66号'],
        ['C005', '陈七', '13800005555', '厦门市思明区莲前西路99号']
      ]
    },
    {
      id: 'book', db: 'bookstore', defAlias: 'b', name: 'book · 图书表（别名 b）',
      cols: [
        { k: 'isbn', alias: 'b.isbn', tag: 'PK · 书号' },
        { k: 'book_name', alias: 'b.book_name', tag: '书名' },
        { k: 'author', alias: 'b.author', tag: '作者' },
        { k: 'price', alias: 'b.price', tag: 'NUMERIC 单价' }
      ],
      sample: 'PG实战(89) · 数据库系统概论(王珊·68) · CSAPP(王强·139) · Python(79.5) · 算法导论(王珊·128) · SQL必知必会(49·未售!)',
      rawHeaders: ['isbn', 'book_name', 'author', 'price'],
      rawRows: [
        ['9787115520793', 'PostgreSQL 实战', '谭峰', '89.00'],
        ['9787040406641', '数据库系统概论', '王珊', '68.00'],
        ['9787111558422', '深入理解计算机系统', '王强', '139.00'],
        ['9787115428028', 'Python编程从入门到实践', '埃里克', '79.50'],
        ['9787302518068', '算法导论', '王珊', '128.00'],
        ['9787115500001', 'SQL必知必会', '本福达', '49.00']
      ]
    },
    {
      id: 'orders', db: 'bookstore', defAlias: 'o', name: 'orders · 订单表（别名 o）',
      cols: [
        { k: 'order_id', alias: 'o.order_id', tag: 'PK · 订单号' },
        { k: 'order_time', alias: 'o.order_time', tag: '下单时间' },
        { k: 'total', alias: 'o.total', tag: 'NUMERIC 总金额' },
        { k: 'cust_id', alias: 'o.cust_id', tag: 'FK→customer' }
      ],
      sample: '0001(3月·246·C001) · 0002(3月·136·C001) · 0003(4月·168.5·C002) · 0004(3月·79.5·C003) · 0005(5月·128·C004)',
      rawHeaders: ['order_id', 'order_time', 'total', 'cust_id'],
      rawRows: [
        ['0001', '2026-03-05 10:20+08', '246.00', 'C001'],
        ['0002', '2026-03-18 14:30+08', '136.00', 'C001'],
        ['0003', '2026-04-02 09:15+08', '168.50', 'C002'],
        ['0004', '2026-03-25 19:45+08', '79.50', 'C003'],
        ['0005', '2026-05-01 11:00+08', '128.00', 'C004']
      ]
    },
    {
      id: 'order_item', db: 'bookstore', defAlias: 'oi', name: 'order_item · 订单明细表（别名 oi）',
      cols: [
        { k: 'order_id', alias: 'oi.order_id', tag: 'PK/FK→orders' },
        { k: 'isbn', alias: 'oi.isbn', tag: 'PK/FK→book' },
        { k: 'buy_num', alias: 'oi.buy_num', tag: 'INT · 数量' }
      ],
      sample: '0001(PG×2,概论×1) · 0002(概论×2) · 0003(PG×1,Py×1) · 0004(Py×1) · 0005(算法导论×1)',
      rawHeaders: ['order_id', 'isbn', 'buy_num'],
      rawRows: [
        ['0001', '9787115520793 (PG实战)', '2'], ['0001', '9787040406641 (概论)', '1'],
        ['0002', '9787040406641 (概论)', '2'], ['0003', '9787115520793 (PG实战)', '1'],
        ['0003', '9787115428028 (Python)', '1'], ['0004', '9787115428028 (Python)', '1'],
        ['0005', '9787302518068 (算法导论)', '1']
      ]
    },
    {
      id: 'big_orders', db: 'bookstore', defAlias: 'bo', name: 'big_orders · 大额订单表（已建好）',
      cols: [{ k: 'order_id', alias: 'order_id', tag: 'PK' }, { k: 'total', alias: 'total', tag: 'NUMERIC(10,2)' }, { k: 'cust_id', alias: 'cust_id', tag: 'VARCHAR(10)' }],
      sample: '初始为空表，供第 14 题 INSERT...SELECT 写入', rawHeaders: ['order_id', 'total', 'cust_id'], rawRows: []
    },
    {
      id: 'audit_log', db: 'bookstore', defAlias: 'al', name: 'audit_log · 审计日志表（已建好）',
      cols: [{ k: 'log_id', alias: 'log_id', tag: 'PK · 自增' }, { k: 'order_id', alias: 'order_id', tag: '订单号' }, { k: 'note', alias: 'note', tag: '说明' }, { k: 'changed_at', alias: 'changed_at', tag: '时间戳' }],
      sample: '初始为空表，供第 22 题 AFTER INSERT 触发器写入', rawHeaders: ['log_id', 'order_id', 'note', 'changed_at'], rawRows: []
    },
    {
      id: 'doctor', db: 'hospital', defAlias: 'd', name: 'doctor · 医生表（别名 d）',
      cols: [{ k: 'doc_id', alias: 'd.doc_id', tag: 'PK' }, { k: 'doc_name', alias: 'd.doc_name', tag: '姓名' }, { k: 'dept', alias: 'd.dept', tag: '科室' }],
      sample: 'D001张医生(内科) · D002李医生(外科) · D003王医生(儿科·未接诊)',
      rawHeaders: ['doc_id', 'doc_name', 'dept'], rawRows: [['D001', '张医生', '内科'], ['D002', '李医生', '外科'], ['D003', '王医生', '儿科']]
    },
    {
      id: 'patient', db: 'hospital', defAlias: 'p', name: 'patient · 病人表（别名 p）',
      cols: [{ k: 'pat_id', alias: 'p.pat_id', tag: 'PK' }, { k: 'pat_name', alias: 'p.pat_name', tag: '姓名' }, { k: 'phone', alias: 'p.phone', tag: '电话' }],
      sample: 'P001小明 · P002小红 · P003小刚(未挂号)',
      rawHeaders: ['pat_id', 'pat_name', 'phone'], rawRows: [['P001', '小明', '13900001111'], ['P002', '小红', '13900002222'], ['P003', '小刚', '13900003333']]
    },
    {
      id: 'visit', db: 'hospital', defAlias: 'v', name: 'visit · 接诊表（M:N 拆出，别名 v）',
      cols: [{ k: 'doc_id', alias: 'v.doc_id', tag: 'PK/FK' }, { k: 'pat_id', alias: 'v.pat_id', tag: 'PK/FK' }, { k: 'visit_date', alias: 'v.visit_date', tag: 'PK·日期' }, { k: 'diagnosis', alias: 'v.diagnosis', tag: '诊断结果' }],
      sample: '(D001,P001,普通感冒) · (D001,P002,急性胃炎) · (D002,P001,脚踝扭伤)',
      rawHeaders: ['doc_id', 'pat_id', 'visit_date', 'diagnosis'],
      rawRows: [['D001', 'P001', '2026-03-10', '普通感冒'], ['D001', 'P002', '2026-03-12', '急性胃炎'], ['D002', 'P001', '2026-03-15', '脚踝扭伤']]
    },
    {
      id: 'reader', db: 'library', defAlias: 'r', name: 'reader · 读者表（别名 r）',
      cols: [{ k: 'reader_id', alias: 'r.reader_id', tag: 'PK' }, { k: 'reader_name', alias: 'r.reader_name', tag: '姓名' }, { k: 'reader_type', alias: 'r.reader_type', tag: '类型' }],
      sample: 'R001林同学(本科生) · R002周同学(研究生) · R003吴老师(教师·未借书)',
      rawHeaders: ['reader_id', 'reader_name', 'reader_type'], rawRows: [['R001', '林同学', '本科生'], ['R002', '周同学', '研究生'], ['R003', '吴老师', '教师']]
    },
    {
      id: 'lib_book', db: 'library', defAlias: 'b', name: 'lib_book · 馆藏图书表（别名 b）',
      cols: [{ k: 'book_id', alias: 'b.book_id', tag: 'PK' }, { k: 'book_name', alias: 'b.book_name', tag: '书名' }, { k: 'author', alias: 'b.author', tag: '作者' }],
      sample: 'B001 PostgreSQL实战 · B002 计算机网络 · B003 Python核心编程',
      rawHeaders: ['book_id', 'book_name', 'author'], rawRows: [['B001', 'PostgreSQL 实战', '谭峰'], ['B002', '计算机网络', '谢希仁'], ['B003', 'Python 核心编程', '卫斯理']]
    },
    {
      id: 'borrow', db: 'library', defAlias: 'br', name: 'borrow · 借阅表（M:N 拆出，别名 br）',
      cols: [{ k: 'reader_id', alias: 'br.reader_id', tag: 'PK/FK' }, { k: 'book_id', alias: 'br.book_id', tag: 'PK/FK' }, { k: 'borrow_date', alias: 'br.borrow_date', tag: 'PK·借日' }, { k: 'return_date', alias: 'br.return_date', tag: '还日(未还NULL)' }],
      sample: '(R001,B001,已还) · (R001,B002,未还NULL!) · (R002,B001,未还NULL!)',
      rawHeaders: ['reader_id', 'book_id', 'borrow_date', 'return_date'],
      rawRows: [['R001', 'B001', '2026-03-01', '2026-03-15'], ['R001', 'B002', '2026-03-20', 'NULL'], ['R002', 'B001', '2026-03-22', 'NULL']]
    }
  ];
  var BOOKSTORE_CARDS = SCHEMA_CARDS.filter(function (t) { return t.db === 'bookstore'; });

  // ================= SQL 一键格式化美化 + 快捷词条 + 不劫持回车智能补全 =================
  function formatSqlCode(sql) {
    var src = String(sql || '').trim();
    if (!src) return src;
    // 含 $$ 函数体或注释块时仅规范缩进空格，不破坏 plpgsql 结构
    if (/\$\$/.test(src)) {
      return src.split('\n').map(function (ln) { return ln.replace(/\s+$/, ''); }).join('\n');
    }
    var comments = [];
    var body = src.replace(/--[^\n]*/g, function (m) { comments.push(m.trim()); return ''; }).trim();
    var strs = [];
    body = body.replace(/'(?:''|[^'])*'/g, function (m) { strs.push(m); return '__STR' + (strs.length - 1) + '__'; });
    body = body.replace(/\s+/g, ' ');
    var majorRe = /\b(CREATE\s+OR\s+REPLACE\s+VIEW|CREATE\s+INDEX|INSERT\s+INTO|DELETE\s+FROM|LEFT\s+OUTER\s+JOIN|FULL\s+OUTER\s+JOIN|INNER\s+JOIN|LEFT\s+JOIN|RIGHT\s+JOIN|ON\s+CONFLICT|DO\s+UPDATE\s+SET|GROUP\s+BY|ORDER\s+BY|SELECT|FROM|JOIN|WHERE|HAVING|LIMIT|UPDATE|SET|VALUES|RETURNING)\b/gi;
    body = body.replace(majorRe, function (m) { return '\n' + m.replace(/\s+/g, ' ').toUpperCase(); }).trim();
    body = body.replace(/\b(AND|OR)\b/gi, function (m) { return m.toUpperCase(); });
    body = body.replace(/\b(CASE)\b/gi, 'CASE').replace(/\b(WHEN|ELSE|END)\b/gi, function (m) {
      var up = m.toUpperCase();
      return up === 'END' ? '\nEND' : ('\n    ' + up);
    });
    body = body.replace(/__STR(\d+)__/g, function (_, i) { return strs[Number(i)]; });
    return (comments.length ? comments.join('\n') + '\n' : '') + body;
  }

  var PG_KW_ITEMS = [
    { label: 'SELECT', insert: 'SELECT ', kind: 'kw', desc: '查询输出列' },
    { label: 'FROM', insert: 'FROM ', kind: 'kw', desc: '指定表' },
    { label: 'WHERE', insert: 'WHERE ', kind: 'kw', desc: '过滤原始行' },
    { label: 'LEFT JOIN', insert: 'LEFT JOIN $0 ON ', kind: 'snip', desc: '左连接(保留左表)' },
    { label: 'JOIN', insert: 'JOIN $0 ON ', kind: 'kw', desc: '内连接' },
    { label: 'GROUP BY', insert: 'GROUP BY ', kind: 'kw', desc: '分组' },
    { label: 'HAVING', insert: 'HAVING ', kind: 'kw', desc: '过滤分组结果' },
    { label: 'ORDER BY', insert: 'ORDER BY ', kind: 'kw', desc: '排序' },
    { label: 'DESC', insert: 'DESC', kind: 'kw', desc: '降序' },
    { label: 'ASC', insert: 'ASC', kind: 'kw', desc: '升序' },
    { label: 'LIMIT', insert: 'LIMIT ', kind: 'kw', desc: '截取前N行' },
    { label: 'BETWEEN', insert: 'BETWEEN $0 AND ', kind: 'snip', desc: '闭区间范围' },
    { label: 'LIKE', insert: "LIKE '%$0%'", kind: 'snip', desc: '模糊匹配' },
    { label: 'DISTINCT', insert: 'DISTINCT ', kind: 'kw', desc: '组合去重' },
    { label: 'IS NULL', insert: 'IS NULL', kind: 'kw', desc: '判空(禁=NULL)' },
    { label: 'IS NOT NULL', insert: 'IS NOT NULL', kind: 'kw', desc: '判非空' },
    { label: 'EXISTS', insert: 'EXISTS (\n    SELECT 1 FROM $0 WHERE \n)', kind: 'snip', desc: '存在性子查询' },
    { label: 'NOT EXISTS', insert: 'NOT EXISTS (\n    SELECT 1 FROM $0 WHERE \n)', kind: 'snip', desc: '不存在子查询' },
    { label: 'CASE WHEN', insert: "CASE\n    WHEN $0 THEN ''\n    ELSE ''\nEND AS ", kind: 'snip', desc: '分支等级标注' },
    { label: 'INSERT INTO', insert: 'INSERT INTO ', kind: 'kw', desc: '插入新行' },
    { label: 'VALUES', insert: 'VALUES ($0)', kind: 'kw', desc: '插入值' },
    { label: 'UPDATE', insert: 'UPDATE ', kind: 'kw', desc: '更新数据' },
    { label: 'DELETE FROM', insert: 'DELETE FROM ', kind: 'kw', desc: '删除数据' },
    { label: 'RETURNING', insert: 'RETURNING ', kind: 'kw', desc: '返回变更行' },
    { label: 'ON CONFLICT', insert: 'ON CONFLICT (order_id, isbn)\nDO UPDATE SET buy_num = order_item.buy_num + 1', kind: 'snip', desc: '冲突自动更新' },
    { label: 'DO UPDATE SET', insert: 'DO UPDATE SET ', kind: 'kw', desc: '冲突更新子句' },
    { label: 'CREATE OR REPLACE VIEW', insert: 'CREATE OR REPLACE VIEW $0 AS\nSELECT ', kind: 'snip', desc: '创建视图' },
    { label: 'CREATE OR REPLACE FUNCTION', insert: 'CREATE OR REPLACE FUNCTION $0()\nRETURNS INT AS $$\nDECLARE\n    v_res INT;\nBEGIN\n    \n    RETURN v_res;\nEND;\n$$ LANGUAGE plpgsql;', kind: 'snip', desc: 'plpgsql函数壳' },
    { label: 'RETURNS TRIGGER', insert: 'RETURNS TRIGGER AS $$\nBEGIN\n    $0\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;', kind: 'snip', desc: '触发器函数体' },
    { label: 'CREATE TRIGGER', insert: 'CREATE TRIGGER $0\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION ', kind: 'snip', desc: '绑定触发器' },
    { label: 'CREATE INDEX', insert: 'CREATE INDEX idx_orders_cust ON orders(cust_id);', kind: 'snip', desc: '创建外键索引' },
    { label: 'LANGUAGE plpgsql', insert: 'LANGUAGE plpgsql;', kind: 'kw', desc: '过程语言声明' },
    { label: 'CURRENT_TIMESTAMP', insert: 'CURRENT_TIMESTAMP', kind: 'fn', desc: '当前时间戳' },
    { label: 'COALESCE', insert: 'COALESCE($0, 0)', kind: 'fn', desc: 'NULL安全转0' },
    { label: 'COUNT', insert: 'COUNT($0)', kind: 'fn', desc: '计数(列跳NULL)' },
    { label: 'SUM', insert: 'SUM($0)', kind: 'fn', desc: '求和' },
    { label: 'AVG', insert: 'AVG($0)', kind: 'fn', desc: '平均值' },
    { label: 'ROUND', insert: 'ROUND($0, 2)', kind: 'fn', desc: '保留小数位' },
    { label: 'EXTRACT', insert: 'EXTRACT(MONTH FROM $0)', kind: 'fn', desc: '提取年/月/日' }
  ];

  // 这些短词本身就是完整合法关键字或表名，未手动 Ctrl+Space 时不弹窗打断正常回车换行
  var EXACT_NO_POPUP = {
    on: 1, in: 1, as: 1, by: 1, or: 1, and: 1, is: 1, set: 1, end: 1, not: 1,
    asc: 1, desc: 1, sum: 1, avg: 1, int: 1, book: 1, orders: 1, customer: 1,
    order_item: 1, big_orders: 1, audit_log: 1, from: 1, where: 1, select: 1,
    join: 1, limit: 1, having: 1, values: 1, update: 1, delete: 1, returning: 1
  };

  var MOBILE_QUICK_CHIPS = [
    { label: 'SELECT', ins: 'SELECT ' }, { label: 'FROM', ins: 'FROM ' }, { label: 'WHERE', ins: 'WHERE ' },
    { label: 'LEFT JOIN', ins: 'LEFT JOIN ' }, { label: 'JOIN', ins: 'JOIN ' }, { label: 'ON', ins: 'ON ' },
    { label: 'GROUP BY', ins: 'GROUP BY ' }, { label: 'HAVING', ins: 'HAVING ' }, { label: 'ORDER BY', ins: 'ORDER BY ' },
    { label: 'DESC', ins: 'DESC' }, { label: 'COALESCE(', ins: 'COALESCE(' }, { label: 'COUNT(', ins: 'COUNT(' },
    { label: 'SUM(', ins: 'SUM(' }, { label: 'CASE WHEN', ins: 'CASE WHEN ' }, { label: 'RETURNING', ins: 'RETURNING ' },
    { label: 'ON CONFLICT', ins: 'ON CONFLICT ' }, { label: "'%'", ins: "'%%'", back: 2 }, { label: '>=', ins: '>= ' }, { label: ';', ins: ';' }
  ];

  function renderQuickChipBarHtml() {
    return '<div class="pg-kw-bar" aria-label="SQL 快捷词条"><span class="pg-kw-tip">快捷词：</span>' +
      MOBILE_QUICK_CHIPS.map(function (c, i) {
        return '<button type="button" class="pg-kw-chip" data-pg-kw-idx="' + i + '">' + esc(c.label) + '</button>';
      }).join('') + '</div>';
  }

  function insertAtCaret(ed, text, backOffset, onChanged) {
    var s = ed.selectionStart != null ? ed.selectionStart : ed.value.length;
    var ePos = ed.selectionEnd != null ? ed.selectionEnd : ed.value.length;
    ed.value = ed.value.slice(0, s) + text + ed.value.slice(ePos);
    var caret = s + text.length - (backOffset || 0);
    ed.focus();
    ed.setSelectionRange(caret, caret);
    if (onChanged) onChanged(ed.value);
  }

  function bindQuickChipBar(root, editor, onChanged) {
    root.querySelectorAll('[data-pg-kw-idx]').forEach(function (btn) {
      btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
      btn.addEventListener('click', function () {
        var spec = MOBILE_QUICK_CHIPS[parseInt(btn.getAttribute('data-pg-kw-idx'), 10)];
        if (!spec || !editor) return;
        var s = editor.selectionStart != null ? editor.selectionStart : editor.value.length;
        var prev = s > 0 ? editor.value.charAt(s - 1) : '';
        var lead = (prev && !/[\s(,'"]/.test(prev) && !/^[,;)]/.test(spec.ins)) ? ' ' : '';
        insertAtCaret(editor, lead + spec.ins, spec.back || 0, onChanged);
      });
    });
  }

  function bindColChips(root, editor, onChanged) {
    root.querySelectorAll('[data-insert-col]').forEach(function (chip) {
      chip.addEventListener('mousedown', function (e) { e.preventDefault(); });
      chip.addEventListener('click', function () {
        insertAtCaret(editor, chip.getAttribute('data-insert-col'), 0, onChanged);
      });
    });
  }

  function getCaretPixelPos(textarea, pos) {
    var div = document.createElement('div');
    var style = window.getComputedStyle(textarea);
    ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth',
      'borderBottomWidth', 'borderLeftWidth', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'whiteSpace', 'tabSize'
    ].forEach(function (p) { div.style[p] = style[p]; });
    div.style.cssText += ';position:fixed;top:-9999px;left:-9999px;visibility:hidden;overflow:hidden;';
    div.textContent = textarea.value.slice(0, pos);
    var marker = document.createElement('span');
    marker.textContent = '\u200b';
    div.appendChild(marker);
    document.body.appendChild(div);
    var res = { top: marker.offsetTop - textarea.scrollTop, left: marker.offsetLeft - textarea.scrollLeft, lineHeight: parseFloat(style.lineHeight) || 22 };
    document.body.removeChild(div);
    return res;
  }

  function attachPgEditorAssist(editor, opts) {
    if (!editor || !editor.parentNode) return;
    opts = opts || {};
    var dbSchemas = SCHEMA_CARDS.filter(function (t) { return t.db === (opts.dbKey || 'bookstore'); });
    var wrap = editor.parentNode;
    var popup = wrap.querySelector('.py-ac-popup');
    if (!popup) {
      popup = document.createElement('div');
      popup.className = 'py-ac-popup';
      popup.setAttribute('role', 'listbox');
      popup.hidden = true;
      wrap.appendChild(popup);
    }

    var items = [], activeIdx = 0, replaceStart = 0, isOpen = false, userNavigated = false;
    function closeAc() { isOpen = false; userNavigated = false; items = []; popup.hidden = true; popup.innerHTML = ''; }

    function detectAliasMap(sqlText) {
      var map = {};
      dbSchemas.forEach(function (tb) {
        map[tb.id.toLowerCase()] = tb;
        if (tb.defAlias) map[tb.defAlias.toLowerCase()] = tb;
      });
      var re = /\b(?:from|join|update|into)\s+([a-zA-Z_]\w*)(?:\s+(?:as\s+)?([a-zA-Z_]\w*))?/gi, m;
      var stopKw = { on: 1, where: 1, group: 1, order: 1, having: 1, limit: 1, left: 1, right: 1, inner: 1, full: 1, join: 1, set: 1, values: 1, returning: 1 };
      while ((m = re.exec(sqlText)) !== null) {
        var card = dbSchemas.find(function (t) { return t.id.toLowerCase() === (m[1] || '').toLowerCase(); });
        var al = (m[2] || '').toLowerCase();
        if (card && al && !stopKw[al]) map[al] = card;
      }
      return map;
    }

    function computeMatches(force) {
      if (!pgAcEnabled && !force) return null;
      var pos = editor.selectionStart;
      if (pos !== editor.selectionEnd) return null;
      var before = editor.value.slice(0, pos);
      var lineBefore = before.slice(before.lastIndexOf('\n') + 1);
      // 跳过注释行与单引号字符串内部
      if (!force && /^\s*--/.test(lineBefore)) return null;
      if (!force && ((lineBefore.replace(/''/g, '').match(/'/g) || []).length % 2 === 1)) return null;

      var dotM = lineBefore.match(/([A-Za-z_]\w*)\.([A-Za-z0-9_]*)$/);
      if (dotM) {
        var recv = dotM[1].toLowerCase(), pref = dotM[2].toLowerCase();
        var aliasMap = detectAliasMap(editor.value);
        var cols = (recv === 'new' || recv === 'old')
          ? ((dbSchemas.find(function (t) { return t.id === 'orders'; }) || dbSchemas[0] || {}).cols || [])
          : ((aliasMap[recv] && aliasMap[recv].cols) || []);
        if (cols.length) {
          var list = cols.filter(function (c) {
            var k = c.k.toLowerCase();
            return !pref || (k.indexOf(pref) >= 0 && k !== pref);
          }).map(function (c) { return { label: c.k, insert: c.k, kind: 'meth', desc: c.tag }; });
          return { start: pos - pref.length, list: list.slice(0, 8) };
        }
      }

      var wordM = lineBefore.match(/([A-Za-z_]\w*)$/);
      if (!wordM) return null;
      var word = wordM[1], wLow = word.toLowerCase();
      if (!force && (word.length < 2 || EXACT_NO_POPUP[wLow])) return null;

      var pool = [];
      dbSchemas.forEach(function (tb) {
        pool.push({ label: tb.id, insert: tb.id, kind: 'mod', desc: (tb.name.split('·')[1] || '数据表').trim() });
        tb.cols.forEach(function (c) { pool.push({ label: c.k, insert: c.k, kind: 'var', desc: tb.id + ' · ' + c.tag }); });
      });
      pool = pool.concat(PG_KW_ITEMS);

      // 若已完整敲完某个列名，也不自动弹窗打断换行
      if (!force && pool.some(function (it) { return it.label.toLowerCase() === wLow && it.insert.trim() === it.label; })) {
        return null;
      }

      var seen = {}, res = [];
      pool.forEach(function (it) {
        if (seen[it.label]) return;
        var low = it.label.toLowerCase();
        var sc = low.indexOf(wLow) === 0 ? ((it.kind === 'mod' || it.kind === 'var') ? 5 : 4) : (low.indexOf(wLow) > 0 ? 2 : 0);
        if (sc > 0 && !(low === wLow && it.insert.trim() === it.label)) {
          seen[it.label] = true;
          res.push({ item: it, score: sc });
        }
      });
      res.sort(function (a, b) { return b.score !== a.score ? b.score - a.score : a.item.label.length - b.item.label.length; });
      return { start: pos - word.length, list: res.slice(0, 8).map(function (x) { return x.item; }) };
    }

    function renderPopup() {
      if (!items.length) { closeAc(); return; }
      isOpen = true;
      popup.hidden = false;
      popup.innerHTML = '<div class="py-ac-list">' + items.map(function (it, idx) {
        return '<button type="button" class="py-ac-item' + (idx === activeIdx ? ' active' : '') + '" role="option" data-ac-idx="' + idx + '">' +
          '<span class="py-ac-kind kind-' + it.kind + '">' + it.kind + '</span>' +
          '<span class="py-ac-label">' + esc(it.label) + '</span>' +
          '<span class="py-ac-desc">' + esc(it.desc) + '</span>' +
        '</button>';
      }).join('') + '</div><div class="py-ac-foot"><span>Tab 补全</span><span>↑↓ 选词</span><span>Enter 正常换行</span></div>';

      var caret = getCaretPixelPos(editor, editor.selectionStart);
      var edW = editor.clientWidth || 320, edH = editor.clientHeight || 200;
      var popW = Math.min(330, Math.max(220, edW - 16));
      popup.style.width = popW + 'px';
      popup.style.left = Math.max(8, Math.min(caret.left, edW - popW - 8)) + 'px';
      var belowTop = caret.top + caret.lineHeight + 4;
      var popH = popup.offsetHeight || 210;
      popup.style.top = (belowTop + popH > edH + 40 && caret.top - popH > 4) ? Math.max(4, caret.top - popH - 4) + 'px' : Math.max(4, belowTop) + 'px';
    }

    function applyChoice(idx) {
      var it = items[idx];
      if (!it) return;
      var pos = editor.selectionStart, val = editor.value;
      var lineStart = val.lastIndexOf('\n', replaceStart - 1) + 1;
      var indent = (val.slice(lineStart, replaceStart).match(/^[ \t]*/) || [''])[0];
      var tpl = it.insert.replace(/\n/g, '\n' + indent);
      if (/\(\$0[^)]*\)$/.test(tpl) && val.charAt(pos) === '(') tpl = it.label;
      var cOff = tpl.indexOf('$0');
      var cleanText = tpl.replace('$0', '');
      var newCaret = replaceStart + (cOff >= 0 ? cOff : cleanText.length);
      editor.value = val.slice(0, replaceStart) + cleanText + val.slice(pos);
      editor.selectionStart = editor.selectionEnd = newCaret;
      closeAc();
      if (opts.onChange) opts.onChange(editor.value);
      editor.focus();
    }

    function refreshAc(force) {
      var m = computeMatches(force);
      if (!m || !m.list.length) { closeAc(); return; }
      replaceStart = m.start;
      items = m.list;
      activeIdx = 0;
      userNavigated = false;
      renderPopup();
    }

    popup.addEventListener('mousedown', function (e) {
      e.preventDefault();
      var btn = e.target.closest('[data-ac-idx]');
      if (btn) applyChoice(parseInt(btn.getAttribute('data-ac-idx'), 10));
    });
    editor.addEventListener('input', function () { if (opts.onChange) opts.onChange(editor.value); refreshAc(false); });
    editor.addEventListener('click', closeAc);
    editor.addEventListener('blur', function () { setTimeout(closeAc, 120); });
    editor.addEventListener('scroll', function () { if (isOpen) renderPopup(); });

    editor.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); closeAc(); if (opts.onRun) opts.onRun(); return; }
      if (e.ctrlKey && e.key === ' ') { e.preventDefault(); refreshAc(true); return; }
      if (isOpen) {
        if (e.key === 'ArrowDown') { e.preventDefault(); userNavigated = true; activeIdx = (activeIdx + 1) % items.length; renderPopup(); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); userNavigated = true; activeIdx = (activeIdx - 1 + items.length) % items.length; renderPopup(); return; }
        if (e.key === 'Tab') { e.preventDefault(); applyChoice(activeIdx); return; }
        if (e.key === 'Enter') {
          if (userNavigated) { e.preventDefault(); applyChoice(activeIdx); return; }
          // 未主动按上下键选择时，Enter 永远保留为正常换行，绝不劫持！
          closeAc();
          return;
        }
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeAc(); return; }
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        insertAtCaret(editor, '    ', 0, opts.onChange);
        return;
      }
      if ((e.key === '(' || e.key === "'") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var st = editor.selectionStart, en = editor.selectionEnd;
        if (e.key === "'" && editor.value.charAt(st) === "'") { e.preventDefault(); editor.setSelectionRange(st + 1, st + 1); return; }
        if (st === en && (!editor.value.charAt(st) || /[\s,;)]/.test(editor.value.charAt(st)))) {
          e.preventDefault();
          insertAtCaret(editor, e.key + (e.key === '(' ? ')' : "'"), 1, opts.onChange);
        }
      } else if (e.key === ')' && editor.selectionStart === editor.selectionEnd && editor.value.charAt(editor.selectionStart) === ')') {
        e.preventDefault();
        editor.setSelectionRange(editor.selectionStart + 1, editor.selectionStart + 1);
      }
    });
  }

  // ================= 7 套 SQL 乐高万能积木 =================
  var SQL_PATTERNS = [
    {
      id: 1, badge: '积木 ① · 管 4 道真题', title: '单表条件筛选与排序（BETWEEN / LIKE / EXTRACT）',
      signal: '价格在 60~100、作者姓「王」、地址在「思明区」、3 月份下单',
      skeleton: "SELECT 列1, 列2\nFROM 表名\nWHERE price BETWEEN 60 AND 100          -- 或 LIKE '王%' / '%思明区%'\n  AND EXTRACT(MONTH FROM order_time) = 3\nORDER BY 排序列 DESC;",
      trap: "姓王只有右边加 %（'王%'）；思明区两边加 %（'%思明区%'）；WHERE 里不能用 SELECT 列别名！",
      problemIds: [1, 6, 15, 17]
    },
    {
      id: 2, badge: '积木 ② · 管 2 道真题', title: 'CASE WHEN 多档位贴标签（if-elif-else）',
      signal: '标注金额等级（大额/中额/小额）、添加价格等级列 price_level（高端/中端/入门）',
      skeleton: "SELECT 原有列...,\n       CASE\n           WHEN 数值列 >= 高档线 THEN '高档'\n           WHEN 数值列 >= 中档线 THEN '中档'\n           ELSE '保底'\n       END AS 等级列别名\nFROM 表名;",
      trap: '从大到小依次写分支，结尾绝对别漏 END AS 列别名！',
      problemIds: [8, 12]
    },
    {
      id: 3, badge: '积木 ③ ★头号必考 · 管 4 道真题', title: '含 0 左连接分组统计（无订单 / 未售出显示 0）',
      signal: '每位客户…无订单显示 0、每本书…包含从未售出（销量 0）、前 3 名（LIMIT 3）',
      skeleton: "SELECT 主角.名称,\n       COUNT(右表.主键) AS 数量,             -- ⚠️ 禁写 COUNT(*)！\n       COALESCE(SUM(右表.数值列), 0) AS 总和 -- ⚠️ 必套 COALESCE 变 0！\nFROM 主角表\nLEFT JOIN 关联表 ON 主角.主键 = 关联表.外键\nGROUP BY 主角.主键, 主角.名称\nORDER BY 总和 DESC;",
      trap: '两大生死线：① 必写 LEFT JOIN；② 算单数写 COUNT(o.order_id)，算总和套 COALESCE(..., 0)！',
      problemIds: [2, 4, 9, 16]
    },
    {
      id: 4, badge: '积木 ④ · 管 4 道真题', title: '多表内连接串糖葫芦 & 分组后 HAVING 筛选',
      signal: '四表连接查订单明细、每本书销售总额（数量×单价）、只显示总额 ≥200 或书数 ≥2',
      skeleton: "SELECT 分组列, COUNT(*) AS cnt, ROUND(AVG(price), 1) AS avg_p\nFROM 表名\nGROUP BY 分组列\nHAVING COUNT(*) >= 2;   -- 或 HAVING SUM(total) >= 200",
      trap: '四表连接从 order_item oi 出发最顺手；过滤 SUM/COUNT 统计结果必须放 HAVING！',
      problemIds: [19, 23, 24, 29]
    },
    {
      id: 5, badge: '积木 ⑤ · 管 5 道真题', title: '标量子查询、三层 IN 剥洋葱与 EXISTS / NOT EXISTS',
      signal: '高于平均金额/均价、EXISTS / NOT EXISTS 查下过单/没下单、子查询买过某书的客户',
      skeleton: "-- 高于均值：WHERE total > (SELECT AVG(total) FROM orders)\n-- EXISTS 模板：\nSELECT c.cust_name, c.phone FROM customer c\nWHERE [NOT] EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id);",
      trap: 'EXISTS 括号里别漏内外层关联条件 o.cust_id = c.cust_id！',
      problemIds: [10, 18, 25, 27, 28]
    },
    {
      id: 6, badge: '积木 ⑥ · 管 7 道真题', title: '视图 VIEW 与 PG 特色写操作（RETURNING / ON CONFLICT / INSERT SELECT）',
      signal: '创建视图 v_xxx、改删并用 RETURNING 返回、冲突则 buy_num 加 1、写入 big_orders',
      skeleton: "CREATE OR REPLACE VIEW 视图名 AS SELECT ...;\nUPDATE/DELETE ... WHERE ... RETURNING 列1, 列2;\nINSERT INTO order_item (order_id, isbn, buy_num) VALUES ('0001','9787115520793',1)\nON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;",
      trap: 'ON CONFLICT 括号写复合主键 (order_id, isbn)，加 1 写表名前缀 order_item.buy_num + 1！',
      problemIds: [3, 5, 7, 11, 13, 14, 26]
    },
    {
      id: 7, badge: '积木 ⑦ · 管 4 道压轴真题', title: '高阶三大固定外壳（plpgsql 函数 / 审计触发器两步法 / 外键索引）',
      signal: '创建 plpgsql 函数 get_xxx、创建触发器 trg_log_order、为 cust_id 建索引写理由',
      skeleton: "CREATE OR REPLACE FUNCTION 函数名(p_id VARCHAR)\nRETURNS 类型 AS $$\nDECLARE v_res 类型;\nBEGIN\n    SELECT COALESCE(SUM(列), 0) INTO v_res FROM 表 WHERE 列 = p_id;\n    RETURN v_res;\nEND;\n$$ LANGUAGE plpgsql;",
      trap: '触发器分 2 步：① RETURNS TRIGGER 函数（NEW.order_id）；② CREATE TRIGGER ... FOR EACH ROW EXECUTE FUNCTION！',
      problemIds: [20, 21, 22, 30]
    }
  ];

  // ================= 30 道官方 SQL 编程题（含挖空带练 + 积木陷阱词 + 离线预期输出表） =================
  var SQL_PROBLEMS = [
    {
      id: 1, patternId: 1, cat: '1.基础查询与筛选', title: '第 1 题：价格 60～100 元图书降序排列',
      prompt: '查询 book 表中价格在 60～100 元之间的图书的书名和价格，按价格降序排列。',
      hint: '积木 ①：BETWEEN 60 AND 100（含边界）+ ORDER BY price DESC。',
      starter: 'SELECT book_name, price\nFROM book\nWHERE ...\nORDER BY ...;',
      guided: 'SELECT book_name, price\nFROM book\nWHERE price BETWEEN /*下限*/ AND /*上限*/\nORDER BY price /*降序*/;',
      solution: 'SELECT book_name, price\nFROM book\nWHERE price BETWEEN 60 AND 100\nORDER BY price DESC;',
      explain: 'BETWEEN 60 AND 100 包含 60 与 100；DESC 降序输出 89、79.5、68 三本书。',
      distractors: ['ORDER BY price ASC;', 'HAVING price BETWEEN 60 AND 100'],
      expected: { cols: ['book_name', 'price'], rows: [['PostgreSQL 实战', '89.00'], ['Python编程从入门到实践', '79.50'], ['数据库系统概论', '68.00']] },
      checks: [{ label: '筛选价格 60~100', re: /between\s+60\s+and\s+100|price\s*>=\s*60/i }, { label: '按价格降序 ORDER BY price DESC', re: /order\s+by\s+price\s+desc/i }]
    },
    {
      id: 2, patternId: 3, cat: '2.连接与分组统计', title: '第 2 题：每位客户购书总数量（无订单显 0）',
      prompt: '查询每位客户的姓名和其购买图书的总数量（buy_num 之和），无订单客户显示 0，按总数量降序排列。',
      hint: '积木 ③ 必考！customer 放最左，连写两次 LEFT JOIN 串起 orders 和 order_item，用 COALESCE(SUM(oi.buy_num), 0) 让陈七显示 0！',
      starter: 'SELECT c.cust_name, ...\nFROM customer c\nLEFT JOIN ...\nGROUP BY c.cust_id, c.cust_name\nORDER BY ... DESC;',
      guided: 'SELECT c.cust_name,\n       COALESCE(SUM(/*购买数量列*/), 0) AS total_books\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nLEFT JOIN order_item oi ON /*订单与明细连接*/\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_books DESC;',
      solution: 'SELECT c.cust_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_books\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nLEFT JOIN order_item oi ON o.order_id = oi.order_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_books DESC;',
      explain: '两次连接都必须 LEFT JOIN（否则陈七被过滤）；COALESCE 把陈七的 NULL 转为 0。',
      distractors: ['SUM(oi.buy_num) AS total_books', 'JOIN orders o ON c.cust_id = o.cust_id'],
      expected: { cols: ['cust_name', 'total_books'], rows: [['张三', '5'], ['李四', '2'], ['王五', '1'], ['赵六', '1'], ['陈七', '0']] },
      checks: [{ label: '使用 LEFT JOIN 保留无订单客户', re: /left\s+(outer\s+)?join/i }, { label: '使用 COALESCE 把 NULL 转为 0', re: /coalesce\s*\(/i }]
    },
    {
      id: 3, patternId: 6, cat: '3.视图与DML特色', title: '第 3 题：创建订单明细视图 v_order_detail',
      prompt: '创建视图 v_order_detail，显示订单号、客户姓名、书名、单价、购买数量和小计（单价×数量）。',
      hint: '积木 ⑥ + ④：CREATE OR REPLACE VIEW v_order_detail AS + 四表 JOIN + b.price * oi.buy_num AS subtotal。',
      starter: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT ...\nFROM order_item oi\nJOIN ...;',
      guided: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT o.order_id, c.cust_name, b.book_name, b.price, oi.buy_num,\n       /*单价乘数量*/ AS subtotal\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON /*客户连接*/\nJOIN book b ON /*图书连接*/;',
      solution: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT o.order_id, c.cust_name, b.book_name, b.price, oi.buy_num,\n       b.price * oi.buy_num AS subtotal\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON o.cust_id = c.cust_id\nJOIN book b ON oi.isbn = b.isbn;',
      explain: '普通视图不存数据，只保存四表连接 SELECT 定义；小计列即 b.price * oi.buy_num。',
      distractors: ['CREATE MATERIALIZED VIEW v_order_detail AS', 'b.price + oi.buy_num AS subtotal'],
      expected: { cols: ['order_id', 'cust_name', 'book_name', 'price', 'buy_num', 'subtotal'], rows: [['0001', '张三', 'PostgreSQL 实战', '89.00', '2', '178.00'], ['0001', '张三', '数据库系统概论', '68.00', '1', '68.00'], ['…共7行', '', '', '', '', '']] },
      verifySql: 'SELECT * FROM v_order_detail;',
      checks: [{ label: 'CREATE VIEW v_order_detail', re: /create\s+(or\s+replace\s+)?view\s+v_order_detail/i }, { label: '计算小计 price * buy_num', re: /price\s*\*\s*\w*\.?buy_num|buy_num\s*\*\s*\w*\.?price/i }]
    },
    {
      id: 4, patternId: 3, cat: '2.连接与分组统计', title: '第 4 题：每位客户订单数量（无订单显 0）',
      prompt: '查询每位客户的姓名和其订单数量，没有订单的客户也要显示（数量为 0），按订单数量降序排列。',
      hint: '⚠️ 头号易错（积木 ③）：严禁写 COUNT(*)！必须写 COUNT(o.order_id)，这样陈七右表为 NULL 才会算出 0！',
      starter: 'SELECT c.cust_name, COUNT(o.order_id) AS order_count\nFROM customer c\nLEFT JOIN ...;',
      guided: 'SELECT c.cust_name,\n       COUNT(/*右表主键列*/) AS order_count\nFROM customer c\nLEFT JOIN orders o ON /*客户与订单连接*/\nGROUP BY c.cust_id, c.cust_name\nORDER BY order_count DESC;',
      solution: 'SELECT c.cust_name,\n       COUNT(o.order_id) AS order_count\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY order_count DESC;',
      explain: 'COUNT(o.order_id) 自动跳过 NULL，陈七正确算出 0 单！',
      distractors: ['COUNT(*) AS order_count', 'INNER JOIN orders o ON c.cust_id = o.cust_id'],
      expected: { cols: ['cust_name', 'order_count'], rows: [['张三', '2'], ['李四', '1'], ['王五', '1'], ['赵六', '1'], ['陈七', '0']] },
      checks: [{ label: '使用 LEFT JOIN', re: /left\s+(outer\s+)?join/i }, { label: '使用 COUNT(o.order_id) 而非 COUNT(*)', re: /count\s*\(\s*\w*\.?order_id\s*\)/i }]
    },
    {
      id: 5, patternId: 6, cat: '3.视图与DML特色', title: '第 5 题：图书涨价 10% + RETURNING',
      prompt: '写一条 UPDATE 语句，把「数据库系统概论」的价格上调 10%（结果保留 2 位小数），并用 RETURNING 返回更新后的书名和新价格。',
      hint: '积木 ⑥：SET price = ROUND(price * 1.1, 2) + RETURNING book_name, price;。',
      starter: "UPDATE book\nSET price = ...\nWHERE book_name = '数据库系统概论'\nRETURNING ...;",
      guided: "UPDATE book\nSET price = ROUND(/*涨价表达式*/, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING /*返回两列*/;",
      solution: "UPDATE book\nSET price = ROUND(price * 1.1, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING book_name, price;",
      explain: '68.00 × 1.1 = 74.80，RETURNING 直接吐出更新后新值。',
      distractors: ['SET price = price * 1.1', 'SELECT book_name, price;'],
      expected: { cols: ['book_name', 'price'], rows: [['数据库系统概论', '74.80']] },
      checks: [{ label: '使用 ROUND(..., 2) 保留两位小数', re: /round\s*\(/i }, { label: '使用 RETURNING 返回书名与新价格', re: /returning\s+/i }]
    },
    {
      id: 6, patternId: 1, cat: '1.基础查询与筛选', title: '第 6 题：模糊查询姓「王」作者（LIKE）',
      prompt: '查询 book 表中作者姓「王」的图书的书名和作者（使用 LIKE）。',
      hint: "积木 ①：姓王 = 以「王」开头 → WHERE author LIKE '王%'（% 只放右边）。",
      starter: "SELECT book_name, author\nFROM book\nWHERE author LIKE '...';",
      guided: "SELECT book_name, author\nFROM book\nWHERE author LIKE '/*王开头*/';",
      solution: "SELECT book_name, author\nFROM book\nWHERE author LIKE '王%';",
      explain: '王珊 2 本 + 王强 1 本，共返回 3 本书。',
      distractors: ["WHERE author LIKE '%王';", "WHERE author = '王%';"],
      expected: { cols: ['book_name', 'author'], rows: [['数据库系统概论', '王珊'], ['深入理解计算机系统', '王强'], ['算法导论', '王珊']] },
      checks: [{ label: "使用 LIKE '王%'", re: /like\s*'王%'/i }]
    },
    {
      id: 7, patternId: 6, cat: '3.视图与DML特色', title: '第 7 题：冲突更新 ON CONFLICT 数量加 1',
      prompt: '写一条 INSERT 语句，向 order_item 表插入一条明细，若该 (order_id, isbn) 已存在则把 buy_num 加 1（使用 ON CONFLICT）。',
      hint: '积木 ⑥ 招牌句：ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;。',
      starter: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT ...",
      guided: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT (/*复合主键两列*/)\nDO UPDATE SET buy_num = /*原表buy_num加1*/;",
      solution: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT (order_id, isbn)\nDO UPDATE SET buy_num = order_item.buy_num + 1;",
      explain: '0001 订单原买 2 本 PG 实战，主键冲突后自动触发 DO UPDATE 变成 3 本！',
      distractors: ['ON DUPLICATE KEY UPDATE buy_num = buy_num + 1;', 'ON CONFLICT (order_id, isbn) DO NOTHING;'],
      expected: { cols: ['order_id', 'isbn', 'buy_num'], rows: [['0001', '9787115520793', '3 (由2自动+1!)'], ['0001', '9787040406641', '1'], ['…共7行', '', '总计10本']] },
      verifySql: 'SELECT order_id, isbn, buy_num FROM order_item ORDER BY order_id, isbn;',
      customVerifyType: 'on_conflict_inc',
      checks: [{ label: '使用 ON CONFLICT (order_id, isbn)', re: /on\s+conflict\s*\(\s*order_id\s*,\s*isbn\s*\)/i }, { label: 'DO UPDATE SET buy_num 加 1', re: /do\s+update\s+set[\s\S]*buy_num\s*\+\s*1/i }]
    },
    {
      id: 8, patternId: 2, cat: '1.基础查询与筛选', title: '第 8 题：订单金额等级标注（CASE WHEN）',
      prompt: '查询每个订单的订单号、消费总额，并标注金额等级：total>=150 为「大额」，>=100 为「中额」，否则为「小额」（CASE WHEN）。',
      hint: '积木 ②：CASE WHEN total >= 150 THEN \'大额\' WHEN total >= 100 THEN \'中额\' ELSE \'小额\' END。',
      starter: 'SELECT order_id, total,\n       CASE\n           WHEN ... THEN ...\n       END AS amount_level\nFROM orders;',
      guided: "SELECT order_id, total,\n       CASE\n           WHEN total >= 150 THEN '大额'\n           WHEN /*中额条件*/ THEN '中额'\n           ELSE '小额'\n       END AS amount_level\nFROM orders;",
      solution: "SELECT order_id, total,\n       CASE\n           WHEN total >= 150 THEN '大额'\n           WHEN total >= 100 THEN '中额'\n           ELSE '小额'\n       END AS amount_level\nFROM orders;",
      explain: '从大到小依次判断，末尾务必写 END。',
      distractors: ["IF total >= 150 THEN '大额'", 'ELSE \'小额\' AS amount_level'],
      expected: { cols: ['order_id', 'total', 'amount_level'], rows: [['0001', '246.00', '大额'], ['0002', '136.00', '中额'], ['0003', '168.50', '大额'], ['0004', '79.50', '小额'], ['0005', '128.00', '中额']] },
      checks: [{ label: '使用 CASE WHEN ... END', re: /case[\s\S]*when[\s\S]*end/i }]
    },
    {
      id: 9, patternId: 3, cat: '2.连接与分组统计', title: '第 9 题：客户消费总额前 3 名（LIMIT 3）',
      prompt: '查询每位客户的姓名和消费总额，按消费总额降序排列，只取前 3 名。',
      hint: '积木 ③ + LIMIT 3：LEFT JOIN orders + COALESCE(SUM(o.total), 0) + ORDER BY total_spent DESC LIMIT 3。',
      starter: 'SELECT c.cust_name, ...\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY ...\nORDER BY ... DESC\nLIMIT 3;',
      guided: 'SELECT c.cust_name,\n       COALESCE(SUM(/*订单金额列*/), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_spent DESC\nLIMIT /*前几名*/;',
      solution: 'SELECT c.cust_name,\n       COALESCE(SUM(o.total), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_spent DESC\nLIMIT 3;',
      explain: 'ORDER BY 可用 SELECT 别名，LIMIT 3 最后截取前三名。',
      distractors: ['TOP 3 c.cust_name,', 'ORDER BY total_spent ASC'],
      expected: { cols: ['cust_name', 'total_spent'], rows: [['张三', '382.00'], ['李四', '168.50'], ['赵六', '128.00']] },
      checks: [{ label: '降序并 LIMIT 3', re: /desc[\s\S]*limit\s+3/i }]
    },
    {
      id: 10, patternId: 5, cat: '4.子查询与EXISTS', title: '第 10 题：高于平均金额的订单（子查询）',
      prompt: '使用子查询，查询下单金额（total）高于所有订单平均金额的订单号、下单时间和金额。',
      hint: '积木 ⑤：标量子查询 WHERE total > (SELECT AVG(total) FROM orders)。',
      starter: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (...);',
      guided: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (SELECT /*求均价*/ FROM orders);',
      solution: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (SELECT AVG(total) FROM orders);',
      explain: '平均金额 151.60 元，筛选出 0001(246) 和 0003(168.5)。',
      distractors: ['WHERE total > AVG(total);', 'HAVING total > AVG(total);'],
      expected: { cols: ['order_id', 'order_time', 'total'], rows: [['0001', '2026-03-05 10:20+08', '246.00'], ['0003', '2026-04-02 09:15+08', '168.50']] },
      checks: [{ label: '标量子查询 SELECT AVG(total)', re: /select\s+avg\s*\(\s*total\s*\)/i }]
    },
    {
      id: 11, patternId: 6, cat: '3.视图与DML特色', title: '第 11 题：创建客户汇总视图 v_cust_summary',
      prompt: '创建视图 v_cust_summary，显示每位客户的姓名、订单数和消费总额（含无订单客户，消费总额为 0）。',
      hint: '积木 ⑥ + ③ 合体：CREATE OR REPLACE VIEW v_cust_summary AS + LEFT JOIN + COUNT(o.order_id) + COALESCE(SUM(o.total), 0)。',
      starter: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT ...;',
      guided: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT c.cust_name,\n       COUNT(/*右表主键*/) AS order_count,\n       COALESCE(SUM(/*金额列*/), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
      solution: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT c.cust_name,\n       COUNT(o.order_id) AS order_count,\n       COALESCE(SUM(o.total), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
      explain: '一次综合考察 VIEW + LEFT JOIN + COUNT(o.order_id) + COALESCE！',
      distractors: ['COUNT(*) AS order_count,', 'JOIN orders o ON c.cust_id = o.cust_id'],
      expected: { cols: ['cust_name', 'order_count', 'total_spent'], rows: [['张三', '2', '382.00'], ['李四', '1', '168.50'], ['王五', '1', '79.50'], ['赵六', '1', '128.00'], ['陈七', '0', '0']] },
      verifySql: 'SELECT * FROM v_cust_summary ORDER BY order_count DESC, cust_name;',
      checks: [{ label: 'CREATE VIEW v_cust_summary', re: /view\s+v_cust_summary/i }, { label: 'LEFT JOIN + COALESCE', re: /left\s+(outer\s+)?join[\s\S]*coalesce|coalesce[\s\S]*left\s+(outer\s+)?join/i }]
    },
    {
      id: 12, patternId: 2, cat: '1.基础查询与筛选', title: '第 12 题：图书价格等级列 price_level',
      prompt: '使用 CASE WHEN，为 book 表的每本书添加一个价格等级列 price_level：price>=100 为「高端」，>=60 为「中端」，否则为「入门」。',
      hint: '积木 ②：务必给等级列起别名为 price_level（END AS price_level）。',
      starter: 'SELECT isbn, book_name, price,\n       CASE ... END AS price_level\nFROM book;',
      guided: "SELECT isbn, book_name, price,\n       CASE\n           WHEN price >= 100 THEN '高端'\n           WHEN price >= 60  THEN '/*中档*/'\n           ELSE '入门'\n       END AS price_level\nFROM book;",
      solution: "SELECT isbn, book_name, price,\n       CASE\n           WHEN price >= 100 THEN '高端'\n           WHEN price >= 60 THEN '中端'\n           ELSE '入门'\n       END AS price_level\nFROM book;",
      explain: '查 3 列、4 列或 * 均可，只要准确附加 AS price_level 等级列即满分！',
      distractors: ["WHEN price > 60 THEN '中端'", 'END AS level'],
      expected: { cols: ['book_name', 'price', 'price_level'], rows: [['深入理解计算机系统', '139.00', '高端'], ['算法导论', '128.00', '高端'], ['PostgreSQL 实战', '89.00', '中端'], ['Python编程从入门到实践', '79.50', '中端'], ['数据库系统概论', '68.00', '中端'], ['SQL必知必会', '49.00', '入门']] },
      customVerifyType: 'price_level_flex',
      checks: [{ label: '包含 CASE WHEN 与别名 price_level', re: /end\s+as\s+price_level/i }]
    },
    {
      id: 13, patternId: 6, cat: '3.视图与DML特色', title: '第 13 题：低额订单涨 5 元 + RETURNING',
      prompt: '写一条 UPDATE 语句，把下单金额低于 100 元的订单金额统一上调 5 元，并用 RETURNING 返回订单号和新金额。',
      hint: '积木 ⑥：SET total = total + 5 WHERE total < 100 RETURNING order_id, total;。',
      starter: 'UPDATE orders\nSET ...\nWHERE ...\nRETURNING ...;',
      guided: 'UPDATE orders\nSET total = /*加5元*/\nWHERE total < 100\nRETURNING /*返回两列*/;',
      solution: 'UPDATE orders\nSET total = total + 5\nWHERE total < 100\nRETURNING order_id, total;',
      explain: '0004 号订单 79.50 + 5 = 84.50 元。',
      distractors: ['WHERE total <= 100', 'SET total = 5'],
      expected: { cols: ['order_id', 'total'], rows: [['0004', '84.50']] },
      checks: [{ label: 'SET total = total + 5 且 RETURNING', re: /total\s*\+\s*5[\s\S]*returning/i }]
    },
    {
      id: 14, patternId: 6, cat: '3.视图与DML特色', title: '第 14 题：INSERT...SELECT 写入 big_orders',
      prompt: '写一条 INSERT … SELECT 语句，把下单金额大于 150 元的订单信息（order_id、total、cust_id）插入到新建的 big_orders 表中（big_orders 已有这三列）。',
      hint: '积木 ⑥：INSERT INTO big_orders (order_id, total, cust_id) SELECT order_id, total, cust_id FROM orders WHERE total > 150;（别加 VALUES！）。',
      starter: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT ...;',
      guided: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT order_id, total, cust_id\nFROM orders\nWHERE /*大于150*/;',
      solution: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT order_id, total, cust_id\nFROM orders\nWHERE total > 150;',
      explain: '批量写入 0001(246) 与 0003(168.5) 两笔大额订单。',
      distractors: ['VALUES (SELECT order_id, total, cust_id)', 'WHERE total >= 150;'],
      expected: { cols: ['order_id', 'total', 'cust_id'], rows: [['0001', '246.00', 'C001'], ['0003', '168.50', 'C002']] },
      verifySql: 'SELECT * FROM big_orders ORDER BY order_id;',
      checks: [{ label: 'INSERT INTO big_orders ... SELECT ...', re: /insert\s+into\s+big_orders[\s\S]*select/i }]
    },
    {
      id: 15, patternId: 1, cat: '1.基础查询与筛选', title: '第 15 题：查询「思明区」客户姓名电话升序',
      prompt: '查询 customer 表中地址在「思明区」的客户的姓名和电话，按姓名升序排列。',
      hint: "积木 ①：中间包含用双百分号 LIKE '%思明区%' + ORDER BY cust_name ASC。",
      starter: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY ...;",
      guided: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY /*姓名升序*/;",
      solution: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY cust_name ASC;",
      explain: '查出思明区的张三、李四、陈七三位客户并按姓名升序。',
      distractors: ["WHERE address LIKE '思明区%'", 'ORDER BY cust_name DESC;'],
      expected: { cols: ['cust_name', 'phone'], rows: [['张三', '13800001111'], ['李四', '13800002222'], ['陈七', '13800005555']] },
      checks: [{ label: "LIKE '%思明区%'", re: /like\s*'%思明区%'/i }]
    },
    {
      id: 16, patternId: 3, cat: '2.连接与分组统计', title: '第 16 题：每本书销售总量（未售出显 0）',
      prompt: '查询每本书的书名和其销售总量（buy_num 之和），包含从未售出的书（销量为 0），按销量降序排列。',
      hint: '积木 ③：book b 放最左，LEFT JOIN order_item oi + COALESCE(SUM(oi.buy_num), 0) + ORDER BY DESC。',
      starter: 'SELECT b.book_name, COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN ...;',
      guided: 'SELECT b.book_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN order_item oi ON /*书号连接*/\nGROUP BY b.isbn, b.book_name\nORDER BY total_sales DESC;',
      solution: 'SELECT b.book_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN order_item oi ON b.isbn = oi.isbn\nGROUP BY b.isbn, b.book_name\nORDER BY total_sales DESC;',
      explain: '未售出的《SQL必知必会》在 LEFT JOIN + COALESCE 下稳稳显示 0。',
      distractors: ['INNER JOIN order_item oi ON b.isbn = oi.isbn', 'SUM(oi.buy_num) AS total_sales'],
      expected: { cols: ['book_name', 'total_sales'], rows: [['PostgreSQL 实战', '3'], ['数据库系统概论', '3'], ['Python编程从入门到实践', '2'], ['算法导论', '1'], ['深入理解计算机系统', '0'], ['SQL必知必会', '0']] },
      checks: [{ label: 'LEFT JOIN + COALESCE', re: /left\s+(outer\s+)?join[\s\S]*coalesce|coalesce[\s\S]*left\s+(outer\s+)?join/i }]
    },
    {
      id: 17, patternId: 1, cat: '1.基础查询与筛选', title: '第 17 题：查询 3 月份订单（EXTRACT）',
      prompt: '查询 3 月份下单的订单号、下单月份和金额，按金额降序排列（用 EXTRACT 提取月份）。',
      hint: '积木 ①：WHERE 里不能写列别名 order_month，必须写 WHERE EXTRACT(MONTH FROM order_time) = 3！',
      starter: 'SELECT order_id, EXTRACT(MONTH FROM order_time) AS order_month, total\nFROM orders\nWHERE ...\nORDER BY total DESC;',
      guided: 'SELECT order_id,\n       EXTRACT(MONTH FROM order_time) AS order_month,\n       total\nFROM orders\nWHERE /*提取月份=3*/\nORDER BY total DESC;',
      solution: 'SELECT order_id,\n       EXTRACT(MONTH FROM order_time) AS order_month,\n       total\nFROM orders\nWHERE EXTRACT(MONTH FROM order_time) = 3\nORDER BY total DESC;',
      explain: '3 月份共 0001(246)、0002(136)、0004(79.5) 三笔订单。',
      distractors: ['WHERE order_month = 3', 'WHERE MONTH(order_time) = 3'],
      expected: { cols: ['order_id', 'order_month', 'total'], rows: [['0001', '3', '246.00'], ['0002', '3', '136.00'], ['0004', '3', '79.50']] },
      checks: [{ label: '使用 EXTRACT(MONTH FROM order_time)', re: /extract\s*\(\s*month\s+from\s+order_time\s*\)/i }]
    },
    {
      id: 18, patternId: 5, cat: '4.子查询与EXISTS', title: '第 18 题：价格高于全店平均价的图书',
      prompt: '使用子查询，查询价格高于全店平均价格的图书的书名和价格，按价格升序排列。',
      hint: '积木 ⑤：WHERE price > (SELECT AVG(price) FROM book) ORDER BY price ASC。',
      starter: 'SELECT book_name, price\nFROM book\nWHERE price > (...)\nORDER BY price ASC;',
      guided: 'SELECT book_name, price\nFROM book\nWHERE price > (SELECT /*全店均价*/ FROM book)\nORDER BY price ASC;',
      solution: 'SELECT book_name, price\nFROM book\nWHERE price > (SELECT AVG(price) FROM book)\nORDER BY price ASC;',
      explain: '全店均价 92.08 元，升序返回 128 元《算法导论》与 139 元 CSAPP。',
      distractors: ['WHERE price > AVG(price)', 'ORDER BY price DESC;'],
      expected: { cols: ['book_name', 'price'], rows: [['算法导论', '128.00'], ['深入理解计算机系统', '139.00']] },
      checks: [{ label: 'AVG(price) 子查询 + ASC', re: /avg\s*\(\s*price\s*\)/i }]
    },
    {
      id: 19, patternId: 4, cat: '2.连接与分组统计', title: '第 19 题：消费总额 ≥ 200 元的客户（HAVING）',
      prompt: '按客户统计 orders 表中的订单数和消费总额（total 之和），只显示消费总额不低于 200 元的客户。',
      hint: '积木 ④：按 cust_id 分组，过滤分组总和必须写 HAVING SUM(total) >= 200！',
      starter: 'SELECT cust_id, COUNT(*) AS order_count, SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING ...;',
      guided: 'SELECT cust_id, COUNT(*) AS order_count, SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING /*总金额>=200*/;',
      solution: 'SELECT cust_id, COUNT(*) AS order_count, SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING SUM(total) >= 200;',
      explain: 'WHERE 不能写聚合函数，过滤 SUM(total) 只能用 HAVING。',
      distractors: ['WHERE SUM(total) >= 200;', 'HAVING total >= 200;'],
      expected: { cols: ['cust_id', 'order_count', 'total_spent'], rows: [['C001', '2', '382.00']] },
      checks: [{ label: 'GROUP BY + HAVING SUM(total) >= 200', re: /having\s+sum\s*\(\s*total\s*\)\s*>=\s*200/i }]
    },
    {
      id: 20, patternId: 7, cat: '5.函数触发器与索引', title: '第 20 题：plpgsql 函数 get_book_sales',
      prompt: '创建函数 get_book_sales(p_isbn varchar)，返回指定图书的累计销量（buy_num 之和），要求 LANGUAGE plpgsql。',
      hint: '积木 ⑦ 函数固定壳：RETURNS INT AS $$ DECLARE v_sales INT; BEGIN SELECT COALESCE(SUM(buy_num),0) INTO v_sales ...; RETURN v_sales; END; $$ LANGUAGE plpgsql;。',
      starter: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;',
      guided: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    SELECT COALESCE(SUM(buy_num), 0)\n    INTO /*变量名*/\n    FROM order_item\n    WHERE isbn = /*参数名*/;\n    RETURN v_sales;\nEND;\n$$ LANGUAGE plpgsql;',
      solution: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    SELECT COALESCE(SUM(buy_num), 0)\n    INTO v_sales\n    FROM order_item\n    WHERE isbn = p_isbn;\n    RETURN v_sales;\nEND;\n$$ LANGUAGE plpgsql;',
      explain: 'SELECT ... INTO 把聚合数字塞进变量 v_sales，COALESCE 保证未售出书返回 0。',
      distractors: ['$$ LANGUAGE sql;', 'v_sales = SELECT SUM(buy_num)'],
      expected: { cols: ['pg_book_sales', 'unsold_sales'], rows: [['3', '0']] },
      verifySql: "SELECT get_book_sales('9787115520793') AS pg_book_sales, get_book_sales('9787115500001') AS unsold_sales;",
      checks: [{ label: '函数名 get_book_sales', re: /function\s+get_book_sales/i }, { label: 'SELECT ... INTO 变量 + RETURN', re: /into\s+\w+[\s\S]*return\s+/i }, { label: 'LANGUAGE plpgsql', re: /language\s+plpgsql/i }]
    },
    {
      id: 21, patternId: 7, cat: '5.函数触发器与索引', title: '第 21 题：plpgsql 函数 get_cust_total',
      prompt: '创建函数 get_cust_total(p_cust_id varchar)，返回指定客户的订单总金额合计（orders.total 之和），要求 LANGUAGE plpgsql。',
      hint: '积木 ⑦：第 20 题原版复刻！返回类型改 NUMERIC(10,2)，表改 orders，列改 total。',
      starter: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;',
      guided: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    SELECT COALESCE(SUM(/*金额列*/), 0)\n    INTO v_total\n    FROM orders\n    WHERE cust_id = /*参数名*/;\n    RETURN v_total;\nEND;\n$$ LANGUAGE plpgsql;',
      solution: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    SELECT COALESCE(SUM(total), 0)\n    INTO v_total\n    FROM orders\n    WHERE cust_id = p_cust_id;\n    RETURN v_total;\nEND;\n$$ LANGUAGE plpgsql;',
      explain: 'C001 返回 382.00，未下单客户 C005 返回 0.00。',
      distractors: ['RETURNS FLOAT AS $$', '$$ LANGUAGE sql;'],
      expected: { cols: ['c001_total', 'c005_total'], rows: [['382.00', '0.00']] },
      verifySql: "SELECT get_cust_total('C001') AS c001_total, get_cust_total('C005') AS c005_total;",
      checks: [{ label: '函数名 get_cust_total + plpgsql', re: /function\s+get_cust_total[\s\S]*language\s+plpgsql/i }]
    },
    {
      id: 22, patternId: 7, cat: '5.函数触发器与索引', title: '第 22 题：AFTER INSERT 审计触发器 trg_log_order',
      prompt: '创建一个触发器 trg_log_order，在向 orders 表插入新订单后（AFTER INSERT），向审计表 audit_log(order_id, note, changed_at) 写入一条记录。',
      hint: '积木 ⑦ 两步法：① 先建 RETURNS TRIGGER 函数（VALUES 用 NEW.order_id）；② 再 CREATE TRIGGER trg_log_order AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION ...();。',
      starter: 'CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order ...;',
      guided: "CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    INSERT INTO audit_log (order_id, note, changed_at)\n    VALUES (/*新行订单号*/, '新订单插入', CURRENT_TIMESTAMP);\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION fn_log_order();",
      solution: "CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    INSERT INTO audit_log (order_id, note, changed_at)\n    VALUES (NEW.order_id, '新订单插入', CURRENT_TIMESTAMP);\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION fn_log_order();",
      explain: '插入测试新订单 0099 后，audit_log 自动写入一条带时间戳的审计日志！',
      distractors: ['BEFORE INSERT ON orders', "VALUES (OLD.order_id, '新订单插入', CURRENT_TIMESTAMP);"],
      expected: { cols: ['log_id', 'order_id', 'note', 'changed_at'], rows: [['1', '0099', '新订单插入', '当前时间戳(非空)']] },
      verifySql: "INSERT INTO orders VALUES ('0099', NOW(), 199.00, 'C002'); SELECT * FROM audit_log;",
      customVerifyType: 'audit_trigger',
      checks: [{ label: 'RETURNS TRIGGER + NEW.order_id', re: /returns\s+trigger[\s\S]*new\.order_id/i }, { label: 'CREATE TRIGGER trg_log_order AFTER INSERT', re: /create\s+trigger\s+trg_log_order[\s\S]*after\s+insert\s+on\s+orders/i }]
    },
    {
      id: 23, patternId: 4, cat: '2.连接与分组统计', title: '第 23 题：四表连接查订单明细',
      prompt: '查询每笔订单明细的订单号、客户姓名、书名和购买数量，使用 order_item、orders、customer、book 多表连接。',
      hint: '积木 ④：从 order_item oi 出发，依次 JOIN orders、customer、book。',
      starter: 'SELECT o.order_id, c.cust_name, b.book_name, oi.buy_num\nFROM order_item oi\nJOIN ...;',
      guided: 'SELECT o.order_id, c.cust_name, b.book_name, oi.buy_num\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON /*客户连接*/\nJOIN book b ON /*图书连接*/;',
      solution: 'SELECT o.order_id, c.cust_name, b.book_name, oi.buy_num\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON o.cust_id = c.cust_id\nJOIN book b ON oi.isbn = b.isbn;',
      explain: '4 张表用 3 个 ON 胶水条件串起全部 7 条明细记录。',
      distractors: ['JOIN customer c ON oi.order_id = c.cust_id', 'GROUP BY o.order_id;'],
      expected: { cols: ['order_id', 'cust_name', 'book_name', 'buy_num'], rows: [['0001', '张三', 'PostgreSQL 实战', '2'], ['0001', '张三', '数据库系统概论', '1'], ['…共7行', '', '', '']] },
      checks: [{ label: '连接四张表', re: /(?:from|join)\s+order_item[\s\S]*join|join[\s\S]*order_item/i }]
    },
    {
      id: 24, patternId: 4, cat: '2.连接与分组统计', title: '第 24 题：每本书销售总量与销售总额',
      prompt: '查询订单明细中每本书的销售总量和销售总额，使用 order_item 连接 book。',
      hint: '积木 ④：order_item oi JOIN book b + SUM(oi.buy_num) + SUM(oi.buy_num * b.price) + GROUP BY b.isbn, b.book_name。',
      starter: 'SELECT b.book_name, SUM(oi.buy_num) AS total_num, SUM(oi.buy_num * b.price) AS total_amount\nFROM order_item oi\nJOIN book b ON ...;',
      guided: 'SELECT b.book_name, SUM(oi.buy_num) AS total_num, SUM(/*数量乘单价*/) AS total_amount\nFROM order_item oi\nJOIN book b ON oi.isbn = b.isbn\nGROUP BY b.isbn, b.book_name;',
      solution: 'SELECT b.book_name, SUM(oi.buy_num) AS total_num, SUM(oi.buy_num * b.price) AS total_amount\nFROM order_item oi\nJOIN book b ON oi.isbn = b.isbn\nGROUP BY b.isbn, b.book_name;',
      explain: '查出明细里售出过的 4 本书的销量与销售额。',
      distractors: ['SUM(oi.buy_num) * b.price AS total_amount', 'GROUP BY b.book_name, b.price;'],
      expected: { cols: ['book_name', 'total_num', 'total_amount'], rows: [['PostgreSQL 实战', '3', '267.00'], ['数据库系统概论', '3', '204.00'], ['Python编程从入门到实践', '2', '159.00'], ['算法导论', '1', '128.00']] },
      checks: [{ label: 'SUM(buy_num * price) 算总额', re: /sum\s*\([\s\S]*buy_num\s*\*\s*\w*\.?price|sum\s*\([\s\S]*price\s*\*\s*\w*\.?buy_num/i }]
    },
    {
      id: 25, patternId: 5, cat: '4.子查询与EXISTS', title: '第 25 题：EXISTS 查至少下过一单的客户',
      prompt: '使用 EXISTS，查询至少下过一单的客户的姓名和电话（不借助 JOIN）。',
      hint: '积木 ⑤：WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)。',
      starter: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (...);',
      guided: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (\n    SELECT 1 FROM orders o WHERE /*顾客号相等*/\n);',
      solution: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (\n    SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id\n);',
      explain: '查出下过单的张三、李四、王五、赵六（排除未下单陈七）。',
      distractors: ['WHERE NOT EXISTS (', 'JOIN orders o ON o.cust_id = c.cust_id'],
      expected: { cols: ['cust_name', 'phone'], rows: [['张三', '13800001111'], ['李四', '13800002222'], ['王五', '13800003333'], ['赵六', '13800004444']] },
      checks: [{ label: '使用 EXISTS 相关子查询', re: /where\s+exists\s*\(/i }]
    },
    {
      id: 26, patternId: 6, cat: '3.视图与DML特色', title: '第 26 题：DELETE 低于 100 元订单 + RETURNING',
      prompt: '写一条 DELETE 语句，删除总金额低于 100 元的订单，并用 RETURNING 返回被删除的订单号和金额。',
      hint: '积木 ⑥：DELETE FROM orders WHERE total < 100 RETURNING order_id, total;。',
      starter: 'DELETE FROM orders\nWHERE ...\nRETURNING ...;',
      guided: 'DELETE FROM orders\nWHERE total < 100\nRETURNING /*被删订单号和金额*/;',
      solution: 'DELETE FROM orders\nWHERE total < 100\nRETURNING order_id, total;',
      explain: '直接删除 0004 号订单并当场返回被删行数据 (0004, 79.50)。',
      distractors: ['DELETE orders', 'WHERE total <= 100'],
      expected: { cols: ['order_id', 'total'], rows: [['0004', '79.50']] },
      checks: [{ label: 'DELETE FROM orders + RETURNING', re: /delete\s+from\s+orders[\s\S]*returning/i }]
    },
    {
      id: 27, patternId: 5, cat: '4.子查询与EXISTS', title: '第 27 题：NOT EXISTS 查从未下单的客户',
      prompt: '使用 NOT EXISTS，查询没有下过任何订单的客户的姓名和电话。',
      hint: '积木 ⑤：第 25 题加个 NOT，精准找出陈七！',
      starter: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (...);',
      guided: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (\n    SELECT 1 FROM orders o WHERE /*顾客号相等*/\n);',
      solution: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (\n    SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id\n);',
      explain: '精准揪出从未下单的 C005 陈七。',
      distractors: ['WHERE EXISTS (', 'WHERE o.cust_id = NULL'],
      expected: { cols: ['cust_name', 'phone'], rows: [['陈七', '13800005555']] },
      checks: [{ label: '使用 NOT EXISTS', re: /where\s+not\s+exists\s*\(/i }]
    },
    {
      id: 28, patternId: 5, cat: '4.子查询与EXISTS', title: '第 28 题：子查询买过《PostgreSQL 实战》的客户',
      prompt: "使用子查询，查询购买过《PostgreSQL 实战》（isbn='9787115520793'）的客户的姓名和电话。",
      hint: '积木 ⑤ 三层 IN 剥洋葱：order_item 找 order_id → orders 找 cust_id → customer 查姓名电话。',
      starter: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (...);",
      guided: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (\n    SELECT cust_id FROM orders\n    WHERE order_id IN (\n        SELECT order_id FROM order_item WHERE isbn = '9787115520793'\n    )\n);",
      solution: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (\n    SELECT cust_id FROM orders\n    WHERE order_id IN (\n        SELECT order_id FROM order_item WHERE isbn = '9787115520793'\n    )\n);",
      explain: '0001(张三) 和 0003(李四) 买过该书，返回张三和李四。',
      distractors: ['WHERE cust_id = (', "WHERE book_name = '9787115520793'"],
      expected: { cols: ['cust_name', 'phone'], rows: [['张三', '13800001111'], ['李四', '13800002222']] },
      checks: [{ label: '使用子查询包含指定 isbn', re: /9787115520793/ }]
    },
    {
      id: 29, patternId: 4, cat: '2.连接与分组统计', title: '第 29 题：按作者统计书数 ≥ 2 且均价保留 1 位小数',
      prompt: '按作者统计 book 表中的图书数量和平均价格（保留 1 位小数），只显示图书数量不少于 2 本的作者。',
      hint: '积木 ④：ROUND(AVG(price), 1) + GROUP BY author + HAVING COUNT(*) >= 2。',
      starter: 'SELECT author, COUNT(*) AS book_count, ROUND(AVG(price), 1) AS avg_price\nFROM book\nGROUP BY author\nHAVING ...;',
      guided: 'SELECT author, COUNT(*) AS book_count, ROUND(AVG(price), /*小数位*/) AS avg_price\nFROM book\nGROUP BY author\nHAVING /*不少于2本*/;',
      solution: 'SELECT author, COUNT(*) AS book_count, ROUND(AVG(price), 1) AS avg_price\nFROM book\nGROUP BY author\nHAVING COUNT(*) >= 2;',
      explain: '王珊写了 68 元和 128 元两本书，均价 98.0 元。',
      distractors: ['WHERE COUNT(*) >= 2;', 'ROUND(AVG(price), 2) AS avg_price'],
      expected: { cols: ['author', 'book_count', 'avg_price'], rows: [['王珊', '2', '98.0']] },
      checks: [{ label: 'ROUND(AVG(price), 1) + HAVING COUNT(*) >= 2', re: /round\s*\(\s*avg[\s\S]*having\s+count/i }]
    },
    {
      id: 30, patternId: 7, cat: '5.函数触发器与索引', title: '第 30 题：为 orders.cust_id 创建索引并写明理由',
      prompt: '在 orders 表上为 cust_id 字段创建索引 idx_orders_cust，并在注释中说明创建该索引的理由。',
      hint: '积木 ⑦：CREATE INDEX idx_orders_cust ON orders(cust_id); + 注释写明两条理由：① 外键高频用于 JOIN/WHERE；② PG 不自动为外键建索引，可避免全表扫描！',
      starter: '-- 创建理由：\nCREATE INDEX idx_orders_cust ON ...;',
      guided: '-- 创建理由：1. cust_id 是外键，高频用于 JOIN 连接与按客户筛选；\n-- 2. PG 不自动为外键建索引，可避免全表扫描并加速父表删除检查。\nCREATE INDEX idx_orders_cust ON /*表名(字段名)*/;',
      solution: '-- 创建理由：1. cust_id 是外键，频繁用于 orders 与 customer 表的 JOIN 连接及按客户筛选；\n-- 2. PostgreSQL 不会自动为外键列建索引，建 B-Tree 索引可避免全表扫描并加速父表删除检查。\nCREATE INDEX idx_orders_cust ON orders(cust_id);',
      explain: '语法 + 两条注释理由写全直接满分！',
      distractors: ['CREATE INDEX ON orders(cust_id);', 'CREATE UNIQUE INDEX idx_orders_cust ON orders(cust_id);'],
      expected: { cols: ['indexname', 'indexdef'], rows: [['idx_orders_cust', 'CREATE INDEX idx_orders_cust ON public.orders USING btree (cust_id)'], ['orders_pkey', 'CREATE UNIQUE INDEX orders_pkey ...']] },
      verifySql: "SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'orders' ORDER BY indexname;",
      checks: [{ label: 'CREATE INDEX idx_orders_cust ON orders(cust_id)', re: /create\s+index\s+idx_orders_cust\s+on\s+orders\s*\(\s*cust_id\s*\)/i }, { label: '包含 SQL 注释说明创建理由', re: /--|\/\*/ }]
    }
  ];

  // ================= 3 个精讲动态交互模拟器 =================
  function sqlFlowWidget(container) {
    var STEPS = [
      { tag: '① FROM+LEFT JOIN', sql: 'FROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id', desc: '左表 customer 5 人全保留，右表按 cust_id 横向粘上；没下单的 C005 陈七右表补 NULL！', headers: ['cust_id', 'cust_name', 'address', 'o.order_id', 'o.total'], rows: [['C001', '张三', '思明区', '0001', '246'], ['C001', '张三', '思明区', '0002', '136'], ['C002', '李四', '思明区', '0003', '168.5'], ['C003', '王五', '湖里区', '0004', '79.5'], ['C004', '赵六', '集美区', '0005', '128'], ['C005', '陈七', '思明区', 'NULL', 'NULL']], hl: [5] },
      { tag: '② WHERE', sql: "WHERE c.address LIKE '%思明区%'", desc: '分堆前先按原始行过滤：湖里区王五、集美区赵六出局（此时禁写 SUM/COUNT，也无列别名）。', headers: ['cust_id', 'cust_name', 'address', 'o.order_id', 'o.total'], rows: [['C001', '张三', '思明区', '0001', '246'], ['C001', '张三', '思明区', '0002', '136'], ['C002', '李四', '思明区', '0003', '168.5'], ['C005', '陈七', '思明区', 'NULL', 'NULL']], hl: [] },
      { tag: '③ GROUP BY', sql: 'GROUP BY c.cust_id, c.cust_name', desc: '按顾客分堆：COUNT(o.order_id) 跳过陈七的 NULL 得 0，COALESCE 把 SUM 的 NULL 救成 0！', headers: ['分组键', '订单集合', 'COUNT(o.order_id)', 'COALESCE(SUM,0)'], rows: [['(C001,张三)', '[0001,0002]', '2', '382.00'], ['(C002,李四)', '[0003]', '1', '168.50'], ['(C005,陈七)', '[NULL]', '0 (跳过NULL!)', '0 (救回!)']], hl: [2] },
      { tag: '④ HAVING', sql: 'HAVING COALESCE(SUM(o.total), 0) >= 100', desc: '分完堆后再筛统计值：总消费 < 100 的陈七此时被过滤（要求显 0 时别加此句）。', headers: ['分组键', 'COUNT(o.order_id)', 'COALESCE(SUM,0)'], rows: [['(C001,张三)', '2', '382.00'], ['(C002,李四)', '1', '168.50']], hl: [] },
      { tag: '⑤ SELECT', sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total),0) AS 总消费', desc: '第 5 步才挑出输出列并让列别名正式诞生——这就是 WHERE 不能用别名的根本原因！', headers: ['cust_name', '订单数', '总消费'], rows: [['张三', '2', '382.00'], ['李四', '1', '168.50']], hl: [] },
      { tag: '⑥ ORDER+⑦ LIMIT', sql: 'ORDER BY 总消费 DESC LIMIT 1;', desc: '第 6 步排序（可用列别名），最后第 7 步 LIMIT 1 截取榜首第 1 名！', headers: ['cust_name', '订单数', '总消费'], rows: [['张三', '2', '382.00']], hl: [0] }
    ];
    var cur = 0;
    (function draw() {
      var st = STEPS[cur];
      container.innerHTML = '<div style="padding:2px;"><div style="font-weight:700;font-size:14px;margin-bottom:8px;">🔬 点步骤亲眼看：SQL 在 PostgreSQL 里怎么一步步变出结果？</div>' +
        '<div class="btn-row" style="margin:0 0 8px;">' + STEPS.map(function (s, i) { return '<button type="button" class="btn btn-sm ' + (i === cur ? 'btn-primary' : 'btn-outline') + '" data-sf="' + i + '">' + esc(s.tag) + '</button>'; }).join('') + '</div>' +
        '<div class="code-block" style="margin:0 0 8px;font-size:12.3px;">' + esc(st.sql) + '</div>' +
        '<div style="font-size:13.3px;line-height:1.6;margin-bottom:8px;">' + esc(st.desc) + '</div>' +
        '<div class="table-wrap" style="margin:0;"><table><thead><tr>' + st.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        st.rows.map(function (r, ri) {
          return '<tr style="' + (st.hl.indexOf(ri) >= 0 ? 'background:var(--color-accent-soft);font-weight:600;' : '') + '">' + r.map(function (c) { return '<td>' + (c === 'NULL' ? '<span class="muted">NULL</span>' : esc(c)) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">' +
          '<button type="button" class="btn btn-outline btn-sm" data-sf-d="-1"' + (cur === 0 ? ' disabled' : '') + '>← 上一步</button>' +
          '<span class="muted mono" style="font-size:12px;">' + (cur + 1) + ' / ' + STEPS.length + '</span>' +
          '<button type="button" class="btn btn-primary btn-sm" data-sf-d="1">' + (cur < STEPS.length - 1 ? '下一步 →' : '↻ 重演') + '</button>' +
        '</div></div>';
      container.querySelectorAll('[data-sf]').forEach(function (b) { b.onclick = function () { cur = Number(b.getAttribute('data-sf')); draw(); }; });
      container.querySelectorAll('[data-sf-d]').forEach(function (b) { b.onclick = function () { cur = (cur + Number(b.getAttribute('data-sf-d')) + STEPS.length) % STEPS.length; draw(); }; });
    })();
  }

  function joinSimWidget(container) {
    var MODES = [
      { btn: '① INNER JOIN（丢陈七）', cls: 'analogy', sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, SUM(o.total) AS 总额\nFROM customer c INNER JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;', desc: '⚠️ 内连接只留交集，无订单的「C005 陈七」直接消失！', headers: ['cust_name', '订单数', '总额'], rows: [['张三', '2', '382.00'], ['李四', '1', '168.50'], ['赵六', '1', '128.00'], ['王五', '1', '79.50']], hl: -1 },
      { btn: '② LEFT JOIN + COUNT(*) ❌踩坑', cls: 'trap', sql: 'SELECT c.cust_name, COUNT(*) AS 订单数, SUM(o.total) AS 总额\nFROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;', desc: '❌ 双重巨坑！COUNT(*) 把陈七算成了「1 单」，SUM 算出了「NULL」！', headers: ['cust_name', 'COUNT(*)', 'SUM(o.total)'], rows: [['张三', '2', '382.00'], ['李四', '1', '168.50'], ['赵六', '1', '128.00'], ['王五', '1', '79.50'], ['陈七(无单)', '1 ❌ 错算成1!', 'NULL ❌ 没变0!']], hl: 4, bad: true },
      { btn: '③ LEFT JOIN 满分正解 ✅', cls: 'exam', sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total), 0) AS 总额\nFROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;', desc: '✅ 满分黄金套路：COUNT(o.order_id) 跳过 NULL 得 0；COALESCE 把 NULL 救成 0！', headers: ['cust_name', 'COUNT(o.order_id)', 'COALESCE(SUM,0)'], rows: [['张三', '2', '382.00'], ['李四', '1', '168.50'], ['赵六', '1', '128.00'], ['王五', '1', '79.50'], ['陈七(无单)', '0 ✅ 精准!', '0 ✅ 精准!']], hl: 4, bad: false }
    ];
    var cur = 2;
    (function draw() {
      var m = MODES[cur];
      container.innerHTML = '<div style="padding:2px;"><div style="font-weight:700;font-size:14px;margin-bottom:8px;">🧪 拼表对比实验：切换 3 种写法，亲眼看「无订单陈七」怎么变！</div>' +
        '<div class="btn-row" style="margin:0 0 8px;">' + MODES.map(function (it, i) { return '<button type="button" class="btn btn-sm ' + (i === cur ? 'btn-primary' : 'btn-outline') + '" data-js="' + i + '">' + esc(it.btn) + '</button>'; }).join('') + '</div>' +
        '<div class="code-block" style="margin:0 0 8px;font-size:12.2px;">' + esc(m.sql) + '</div>' +
        '<div class="callout ' + m.cls + '" style="margin:0 0 8px;font-size:13px;">' + esc(m.desc) + '</div>' +
        '<div class="table-wrap" style="margin:0;"><table><thead><tr>' + m.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        m.rows.map(function (r, ri) {
          var bg = ri === m.hl ? (m.bad ? 'background:var(--color-danger-soft);font-weight:700;' : 'background:var(--color-green-soft);font-weight:700;') : '';
          return '<tr style="' + bg + '">' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div></div>';
      container.querySelectorAll('[data-js]').forEach(function (b) { b.onclick = function () { cur = Number(b.getAttribute('data-js')); draw(); }; });
    })();
  }

  function isolationSimWidget(container) {
    var lv = 'rc', step = 3;
    var TL = [
      { t: 'T1：事务 A 第 1 次查《数据库系统概论》', a: "BEGIN;\nSELECT price FROM book WHERE book_name='数据库系统概论';", b: '（未操作）', rc: '68.00 元（拍第 1 张快照）', rr: '68.00 元（锁死事务全局快照）', note: '第一次读两者均为 68.00 元。' },
      { t: 'T2：事务 B 改为 80 元（尚未 COMMIT）', a: "SELECT price FROM book WHERE book_name='数据库系统概论';", b: "BEGIN;\nUPDATE book SET price=80 WHERE book_name='数据库系统概论';\n-- 尚未 COMMIT", rc: '68.00 元（防脏读 ✓）', rr: '68.00 元（防脏读 ✓）', note: 'PG 的 RC 与 RR 都绝不读未提交脏数据！' },
      { t: 'T3：事务 B 执行 COMMIT 正式提交', a: '（事务 A 尚未结束）', b: 'COMMIT; -- 80 元已落盘！', rc: '下条语句将重拍最新快照', rr: '仍死守 T1 快照（68 元）', note: '事务 B 已提交，接下来 T4 就是简答 #9 的核心分水岭！' },
      { t: 'T4 ★考题核心：事务 A 第 2 次读取同一行', a: "SELECT price FROM book WHERE book_name='数据库系统概论';\nCOMMIT;", b: '（已结束）', rc: '🔴 读到 80.00 元（两次不同！）', rr: '🟢 仍读 68.00 元（两次完全一致！）', note: '简答 #9 结论：RC 每句重拍快照读到新值（不同）；RR 锁死事务初快照仍读旧值（一致，且 PG 的 RR 同时防脏读+不可重复读+幻读）！' }
    ];
    (function draw() {
      var st = TL[step];
      container.innerHTML = '<div style="padding:2px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
        '<strong style="font-size:14px;">📸 并发双事务时间线模拟（简答 #9）</strong>' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="mini-btn' + (lv === 'rc' ? ' is-done' : '') + '" data-ilv="rc">READ COMMITTED(默认)</button>' +
          '<button type="button" class="mini-btn' + (lv === 'rr' ? ' is-done' : '') + '" data-ilv="rr">REPEATABLE READ</button>' +
        '</div></div>' +
        '<div class="btn-row" style="margin:0 0 8px;">' + TL.map(function (_, i) { return '<button type="button" class="btn btn-sm ' + (i === step ? 'btn-primary' : 'btn-outline') + '" data-ist="' + i + '">T' + (i + 1) + (i === 3 ? ' ★结果' : '') + '</button>'; }).join('') + '</div>' +
        '<div style="font-weight:700;font-size:13.3px;margin-bottom:6px;color:var(--color-accent);">' + esc(st.t) + '</div>' +
        '<div class="grid-2" style="margin-bottom:8px;">' +
          '<div class="pg-schema-card"><div style="font-size:12px;font-weight:700;margin-bottom:4px;">👩‍💻 事务 A（' + (lv === 'rc' ? 'RC' : 'RR') + '）</div><pre class="code-block" style="margin:0 0 6px;font-size:11.6px;">' + esc(st.a) + '</pre><div style="font-size:12.8px;font-weight:700;color:' + (step === 3 ? (lv === 'rc' ? 'var(--color-danger)' : 'var(--color-green)') : 'var(--color-ink)') + ';">返回：' + esc(lv === 'rc' ? st.rc : st.rr) + '</div></div>' +
          '<div class="pg-schema-card"><div style="font-size:12px;font-weight:700;margin-bottom:4px;">🧑‍💻 并发事务 B</div><pre class="code-block" style="margin:0;font-size:11.6px;">' + esc(st.b) + '</pre></div>' +
        '</div><div class="callout exam" style="margin:0;font-size:12.8px;">' + esc(st.note) + '</div></div>';
      container.querySelectorAll('[data-ilv]').forEach(function (b) { b.onclick = function () { lv = b.getAttribute('data-ilv'); draw(); }; });
      container.querySelectorAll('[data-ist]').forEach(function (b) { b.onclick = function () { step = Number(b.getAttribute('data-ist')); draw(); }; });
    })();
  }

  // ================= 报错中文诊断 & 静态深度检查 & 智能结果比对 =================
  function findLineContaining(sql, needle) {
    if (!sql || !needle) return null;
    var lines = sql.split('\n');
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().indexOf(needle.toLowerCase()) >= 0) return { lineNo: i + 1, text: lines[i].trim() };
    }
    return null;
  }

  function stripSqlStringsAndComments(sql) {
    var out = '', inStr = false;
    for (var i = 0; i < sql.length; i++) {
      var ch = sql[i], next = sql[i + 1];
      if (!inStr && ch === '-' && next === '-') { while (i < sql.length && sql[i] !== '\n') i++; out += '\n'; continue; }
      if (!inStr && ch === '/' && next === '*') { i += 2; while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++; i++; out += ' '; continue; }
      if (ch === "'") { if (inStr && next === "'") { i++; out += '  '; continue; } inStr = !inStr; out += "'"; continue; }
      out += inStr ? ' ' : ch;
    }
    return out;
  }

  function explainPgError(msg, userSql) {
    var m = String(msg || ''), sql = String(userSql || ''), clean = stripSqlStringsAndComments(sql);
    var title = 'PostgreSQL 执行出错', why = '语句未通过语法或约束校验。', mistake = m, fix = '核对上方「👩‍🏫 审题拆解」或点「🧩 挖空带练」逐步排查。';
    var todoM = sql.match(/\/\*[^*]*\*\//), dots = findLineContaining(clean, '...'), cnM = clean.match(/[，；（）‘’“”：！？]/);
    var mGrp = m.match(/column "([^"]+)" must appear in the GROUP BY clause/i);
    var mCol = m.match(/column (?:([a-z0-9_]+)\.)?"?([a-z0-9_]+)"? does not exist/i);
    var mRel = m.match(/relation "([^"]+)" does not exist/i);
    var mAmb = m.match(/column reference "([^"]+)" is ambiguous/i);
    var mFrm = m.match(/missing FROM-clause entry for table "([^"]+)"/i);
    var mSyn = m.match(/syntax error at or near "([^"]*)"/i);

    if (todoM && !/^\/\*.*\*\/$/.test(sql.trim()) && /\/\*[^*]{1,12}\*\//.test(sql)) {
      title = '带练占位符 ' + todoM[0] + ' 尚未填完'; why = '带练骨架中的提示注释未替换成真实 SQL。'; mistake = '残留了 ' + todoM[0]; fix = '删掉注释占位符，填上对应列名或条件。';
    } else if (dots) {
      title = '占位符 ... 尚未替换完'; why = 'PostgreSQL 不认识三个点 ...。'; mistake = '第 ' + dots.lineNo + ' 行：' + dots.text; fix = '把 ... 替换成完整表达式。';
    } else if (cnM) {
      title = '混入了中文全角标点「' + cnM[0] + '」'; why = 'SQL 标点必须是英文半角符号。'; mistake = '代码中出现中文符号 ' + cnM[0]; fix = '改成英文半角 , ; ( ) \'。';
    } else if (mGrp) {
      title = 'GROUP BY 漏列（选择 #12/#37 同款考点）'; why = 'SELECT 中的非聚合列必须全部出现在 GROUP BY 中。'; mistake = '列「' + mGrp[1] + '」未写进 GROUP BY。'; fix = '补写 GROUP BY 主键, ' + mGrp[1] + '。';
    } else if (/aggregate functions are not allowed in WHERE/i.test(m)) {
      title = 'WHERE 里误写了聚合函数'; why = 'WHERE 在分组前执行，不能写 SUM/COUNT/AVG！'; mistake = '把聚合条件写在了 WHERE。'; fix = '挪到 GROUP BY 后的 HAVING 子句里。';
    } else if (mCol) {
      var badC = mCol[2];
      var owners = BOOKSTORE_CARDS.filter(function (tb) { return tb.cols.some(function (c) { return c.k.toLowerCase() === badC.toLowerCase(); }); }).map(function (t) { return t.id; });
      title = '找不到列名「' + (mCol[1] ? mCol[1] + '.' : '') + badC + '」'; why = '当前表或执行阶段没有该列。';
      if (owners.length) { mistake = '列「' + badC + '」属于 ' + owners.join('/') + '，可能漏了 JOIN 或别名写错。'; fix = '补上 JOIN ' + owners[0] + ' 或点上方字段胶囊插入。'; }
      else if (/where/i.test(clean) && new RegExp('\\bas\\s+' + badC + '\\b', 'i').test(clean)) { mistake = '「' + badC + '」是 SELECT 别名，不能在 WHERE 里提前使用！'; fix = '在 WHERE 里写原表达式（如 EXTRACT(MONTH FROM order_time)）。'; }
      else { mistake = '列名拼错，或中文文字漏加英文单引号。'; fix = '对照上方表结构核对拼写，字符串加单引号 \'...\'。'; }
    } else if (mRel) {
      title = '找不到表名「' + mRel[1] + '」'; why = '库中不存在该表。'; mistake = '可能少写了 s（如 order 应为 orders）。'; fix = '标准表名：customer、book、orders、order_item、big_orders、audit_log。';
    } else if (mAmb) {
      title = '列名「' + mAmb[1] + '」有歧义'; why = '多张表都有同名列。'; mistake = '未加表别名前缀。'; fix = '写成 c.' + mAmb[1] + ' / o.' + mAmb[1] + ' 或 order_item.' + mAmb[1] + '。';
    } else if (mFrm) {
      title = '未定义的表别名「' + mFrm[1] + '」'; why = 'FROM/JOIN 未声明该别名。'; mistake = '漏写表别名或漏连该表。'; fix = '在表名后补上别名（如 FROM customer c）。';
    } else if (/unterminated quoted string|unterminated dollar-quoted/i.test(m)) {
      title = '单引号或 $$ 未闭合'; why = '缺少配对结束符。'; mistake = '字符串漏右单引号或函数漏 $$ LANGUAGE plpgsql;。'; fix = '检查成对单引号与 $$。';
    } else if (mSyn) {
      var tok = mSyn[1] || '末尾', sl = tok ? findLineContaining(sql, tok) : null;
      title = '语法错误（「' + tok + '」附近）'; why = '子句顺序有误、多写逗号或漏关键字。';
      mistake = sl ? ('第 ' + sl.lineNo + ' 行附近：' + sl.text) : m;
      fix = '检查：SELECT 末列无多余逗号、JOIN 配 ON、CASE 配 END、书写顺序 SELECT→FROM→WHERE→GROUP BY→HAVING→ORDER BY→LIMIT。';
    }
    return '<div class="pg-diag-card"><div class="pg-diag-title">🩺 中文报错翻译：' + esc(title) + '</div>' +
      '<div class="pg-diag-row"><strong>① 原因：</strong>' + esc(why) + '</div>' +
      '<div class="pg-diag-row"><strong>② 位置：</strong>' + esc(mistake) + '</div>' +
      '<div class="pg-diag-row"><strong>③ 改法：</strong>' + esc(fix) + '</div></div>';
  }

  function detectProblemTables(prob) {
    var cleanSol = stripSqlStringsAndComments(prob.solution || '').toLowerCase();
    var matched = BOOKSTORE_CARDS.filter(function (tb) { return new RegExp('\\b' + tb.id + '\\b', 'i').test(cleanSol); });
    if (!matched.length) {
      var fb = ((prob.prompt || '') + ' ' + (prob.starter || '')).toLowerCase();
      matched = BOOKSTORE_CARDS.filter(function (tb) { return new RegExp('\\b' + tb.id + '\\b', 'i').test(fb); });
    }
    return matched.length ? matched : BOOKSTORE_CARDS.slice(0, 4);
  }

  function deepInspectSql(userSql, cur) {
    var raw = String(userSql || '').trim(), errors = [], checks = [];
    if (!raw) return { errors: [{ title: '代码区为空', detail: '请输入 SQL，或切换到「🃏 积木拼句」免打字练习。' }], checks: [], allPass: false };
    var clean = stripSqlStringsAndComments(raw);
    if (/\/\*[^*]{1,12}\*\//.test(raw)) errors.push({ title: '还有带练空位 /*...*/ 未替换', detail: '请把所有 /*...*/ 注释占位符替换成真实列名或关键字。' });
    var dots = findLineContaining(clean, '...');
    if (dots) errors.push({ title: '第 ' + dots.lineNo + ' 行残留占位符 ...', detail: dots.text });
    var cn = clean.match(/[，；（）‘’“”：！？]/);
    if (cn) errors.push({ title: '混入中文全角标点「' + cn[0] + '」', detail: '请替换为英文半角标点。' });
    var noCmt = raw.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    if (((noCmt.replace(/''/g, '').match(/'/g) || []).length) % 2 !== 0) errors.push({ title: '单引号 \' 未成对闭合', detail: '请检查字符串左右单引号。' });
    var dm = noCmt.match(/\$\$/g);
    if (dm && dm.length % 2 !== 0) errors.push({ title: '函数边界 $$ 未成对闭合', detail: '开头 AS $$，结尾需 $$ LANGUAGE plpgsql;。' });
    if (/(?:=|!=|<>)\s*null\b/i.test(clean)) errors.push({ title: '误用 = NULL / != NULL', detail: '判空必须写 IS NULL / IS NOT NULL。' });
    var wSeg = clean.match(/\bwhere\b([\s\S]*?)(?:\bgroup\s+by\b|\border\s+by\b|\bhaving\b|\blimit\b|;|$)/i);
    if (wSeg && /\b(count|sum|avg|max|min)\s*\(/i.test(wSeg[1].replace(/\([\s\S]*?\)/g, '()'))) {
      errors.push({ title: 'WHERE 中误写聚合函数', detail: '聚合过滤请写到 GROUP BY 后的 HAVING 里。' });
    }
    if (/\bjoin\s+[a-z0-9_]+(?:\s+(?:as\s+)?[a-z0-9_]+)?\s*(?:\bwhere\b|\bgroup\b|\border\b|\blimit\b|\bjoin\b|\bleft\b|\bright\b|;|$)/i.test(clean)) {
      errors.push({ title: 'JOIN 疑似漏写 ON 条件', detail: '连接表必须用 ON 指明关联字段。' });
    }

    var solLow = (cur.solution || '').toLowerCase();
    var reqT = detectProblemTables(cur);
    var missT = reqT.filter(function (tb) { return !new RegExp('\\b' + tb.id + '\\b', 'i').test(clean); });
    checks.push({ label: '引用正确表（' + reqT.map(function (t) { return t.id; }).join('、') + '）', pass: missT.length === 0, tip: missT.length ? '缺少表：' + missT.map(function (t) { return t.id; }).join('、') : '' });

    if (/left\s+join/.test(solLow)) {
      var hasL = /\bleft\s+(outer\s+)?join\b/i.test(clean);
      checks.push({ label: '使用 LEFT JOIN（含 0 必考）', pass: hasL, tip: hasL ? '' : '普通 JOIN 会删掉无订单陈七或未售书，必须用 LEFT JOIN！' });
      if (/count\s*\(\s*[a-z0-9_]+\.[a-z0-9_]+\s*\)/.test(solLow) && /\bcount\s*\(\s*\*\s*\)/i.test(clean)) {
        errors.push({ title: '踩坑：LEFT JOIN 算单数误写 COUNT(*)', detail: 'COUNT(*) 会把陈七算成 1 单！必须改 COUNT(o.order_id)。' });
      }
      if (/coalesce\s*\(/.test(solLow) && !/\bcoalesce\s*\(/i.test(clean)) {
        checks.push({ label: '套 COALESCE(..., 0) 把 NULL 变 0', pass: false, tip: '无匹配记录时 SUM 会得 NULL，必套 COALESCE！' });
      }
    }
    if (/\bgroup\s+by\b/.test(solLow)) checks.push({ label: '包含 GROUP BY 分组', pass: /\bgroup\s+by\b/i.test(clean), tip: '聚合统计需写 GROUP BY！' });
    if (/\border\s+by\b[\s\S]*\bdesc\b/.test(solLow)) checks.push({ label: '降序 ORDER BY ... DESC', pass: /\border\s+by\b[\s\S]*\bdesc\b/i.test(clean), tip: '题目要求降序，请补 DESC！' });
    (cur.checks || []).forEach(function (c) { checks.push({ label: c.label, pass: c.re.test(raw), tip: c.re.test(raw) ? '' : '可参考审题拆解补全此踩分点。' }); });

    var seen = {};
    checks = checks.filter(function (x) { if (seen[x.label]) return false; seen[x.label] = true; return true; });
    return { errors: errors, checks: checks, allPass: errors.length === 0 && checks.every(function (x) { return x.pass; }) };
  }

  function pickLastTable(resList) {
    if (!resList || !resList.length) return null;
    for (var i = resList.length - 1; i >= 0; i--) {
      if (resList[i] && resList[i].fields && resList[i].fields.length) return resList[i];
    }
    return null;
  }

  function normCell(v) {
    if (v === null || v === undefined) return 'NULL';
    if (v instanceof Date) return v.toISOString();
    var s = String(v).trim();
    return /^-?\d+(\.\d+)?$/.test(s) ? String(Number(s)) : s;
  }

  async function comparePgResults(userRun, refRun, cur, userSql) {
    // 专项 1：第 7 题 ON CONFLICT 真实校验（只跑 1 次用于展示干净表 buy_num=3，若插入新行则后台二次验证冲突 +1！）
    if (cur.customVerifyType === 'on_conflict_inc') {
      if (!/\bon\s+conflict\b/i.test(userSql || '') || !/\bdo\s+update\b/i.test(userSql || '')) {
        return { ok: false, notes: ['未使用 ON CONFLICT (order_id, isbn) DO UPDATE SET 冲突更新语法。'] };
      }
      var uAfter = pickLastTable(userRun.verifyResults);
      if (!uAfter || !uAfter.rows) return { ok: false, notes: ['无法读取更新后的 order_item 表。'] };
      var sumNum = uAfter.rows.reduce(function (acc, r) { return acc + Number(r.buy_num || 0); }, 0);
      if (uAfter.rows.length === 7) {
        // 冲突命中已有明细行：初始总计 9 本，+1 后必须精确为 10 本！
        if (sumNum !== 10) {
          return { ok: false, notes: ['冲突更新后的 buy_num 变化量不对（初始 7 行共 9 本，+1 后应为 10 本，你的结果总计 ' + sumNum + ' 本）。请检查 DO UPDATE SET buy_num = order_item.buy_num + 1。'] };
        }
        return { ok: true, notes: [] };
      }
      // 若用户插入的是一条原本不存在的 (order_id, isbn)，在隔离快照跑两次验证第二次确实触发冲突 +1
      try {
        var r2 = await runPgSql(userSql, cur.verifySql, null, 'bookstore', true);
        var t2 = pickLastTable(r2.verifyResults);
        var sum2 = t2 ? t2.rows.reduce(function (acc, r) { return acc + Number(r.buy_num || 0); }, 0) : 0;
        if (!t2 || t2.rows.length !== uAfter.rows.length || sum2 !== sumNum + 1) {
          return { ok: false, notes: ['重复执行你的 INSERT 时，未能正确把冲突行的 buy_num 精确加 1！请检查 ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1。'] };
        }
      } catch (e) {
        return { ok: false, notes: ['第二次重复插入时报错（未正确处理主键冲突）：' + (e.message || e)] };
      }
      return { ok: true, notes: [] };
    }

    // 专项 2：第 22 题 AFTER INSERT 审计触发器（校验 order_id='0099' + note 非空 + changed_at 非空）
    if (cur.customVerifyType === 'audit_trigger') {
      var uAud = pickLastTable(userRun.verifyResults);
      var rAud = pickLastTable(refRun.verifyResults);
      if (!uAud || !uAud.rows || !uAud.rows.length) {
        return { ok: false, notes: ['插入新订单 0099 后 audit_log 仍为空！请检查 CREATE TRIGGER trg_log_order AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION ...()。'], refTbl: rAud };
      }
      var hitRow = uAud.rows.find(function (r) { return String(r.order_id) === '0099'; });
      if (!hitRow) return { ok: false, notes: ['audit_log 中的 order_id 不是刚插入的新订单 0099，请用 NEW.order_id。'], refTbl: rAud };
      if (!hitRow.note || !String(hitRow.note).trim()) return { ok: false, notes: ['audit_log 的 note 字段为空，请写入非空审计说明文字。'], refTbl: rAud };
      if (!hitRow.changed_at) return { ok: false, notes: ['audit_log 的 changed_at 时间戳为空，请写入 CURRENT_TIMESTAMP 或 NOW()。'], refTbl: rAud };
      return { ok: true, notes: [] };
    }

    // 专项 3：第 12 题 price_level 弹性列数校验
    if (cur.customVerifyType === 'price_level_flex') {
      var uBk = pickLastTable(userRun.results), rBk = pickLastTable(refRun.results);
      if (!uBk || uBk.rows.length !== 6) return { ok: false, notes: ['应返回 book 表全部 6 本书（当前 ' + (uBk ? uBk.rows.length : 0) + ' 行）。'], refTbl: rBk };
      if (!uBk.fields.some(function (f) { return f.name.toLowerCase() === 'price_level'; })) return { ok: false, notes: ['缺少别名列 price_level（END AS price_level）。'], refTbl: rBk };
      var expMap = { '89': '中端', '68': '中端', '139': '高端', '79.5': '中端', '128': '高端', '49': '入门' };
      var bad = uBk.rows.some(function (row) {
        var pk = row.price !== undefined ? normCell(row.price) : null;
        var lv = String(row.price_level || '').trim();
        return pk && expMap[pk] ? lv !== expMap[pk] : ['高端', '中端', '入门'].indexOf(lv) < 0;
      });
      return bad ? { ok: false, notes: ['price_level 分档数值不对（>=100 高端，>=60 中端，其余入门）。'], refTbl: rBk } : { ok: true, notes: [] };
    }

    var uTbl = pickLastTable(cur.verifySql ? userRun.verifyResults : userRun.results);
    var rTbl = pickLastTable(cur.verifySql ? refRun.verifyResults : refRun.results);
    if (!rTbl) return { ok: true, notes: [] };
    if (!uTbl) return { ok: false, notes: ['执行无报错，但未返回结果表（预期 ' + rTbl.rows.length + ' 行）。'], refTbl: rTbl };

    var notes = [];
    if (uTbl.fields.length !== rTbl.fields.length) {
      notes.push('列数不符：你查了 ' + uTbl.fields.length + ' 列（' + uTbl.fields.map(function (f) { return f.name; }).join(', ') + '），题目要求 ' + rTbl.fields.length + ' 列（' + rTbl.fields.map(function (f) { return f.name; }).join(', ') + '）。');
    }
    if (uTbl.rows.length !== rTbl.rows.length) {
      notes.push('行数不符：你查出 ' + uTbl.rows.length + ' 行，预期 ' + rTbl.rows.length + ' 行' + (uTbl.rows.length < rTbl.rows.length ? '（检查是否误用 INNER JOIN 弄丢了 0 记录或条件过严）' : '（检查是否漏了 WHERE / HAVING / LIMIT）') + '。');
    }
    var ser = function (tbl) { return tbl.rows.map(function (row) { return tbl.fields.map(function (f) { return normCell(row[f.name]); }).join(' | '); }); };
    var uR = ser(uTbl), rR = ser(rTbl);
    if (uR.some(function (r) { return r.indexOf('NULL') >= 0; }) && !rR.some(function (r) { return r.indexOf('NULL') >= 0; })) {
      notes.push('结果中出现了 NULL 而非 0，请给 SUM(...) 套 COALESCE(SUM(...), 0)。');
    }
    if (!notes.length && !uR.every(function (r, i) { return r === rR[i]; })) {
      var reqOrder = /\border\s+by\b/i.test(cur.solution || '') && !cur.verifySql;
      if (uR.slice().sort().join('\n') === rR.slice().sort().join('\n')) {
        if (reqOrder) notes.push('行数据全对，但排序顺序与题目不一致！请检查 ORDER BY 字段及 ASC / DESC。');
      } else {
        notes.push('行列数相同但部分单元格数值有差异（如 COUNT(*) 错算成 1 或小数位数不对），请对照下方预期输出。');
      }
    }
    return { ok: notes.length === 0, notes: notes, refTbl: rTbl };
  }

  // ================= 🃏 手机免打字·SQL 积木拼句引擎（支持全部 30 题） =================
  var puzzleSessions = {}; // { probId: { picked: [bankIdx,...], checked: bool, passed: bool } }

  function buildPuzzleForProblem(prob) {
    // 剥离纯注释行，把标准答案拆成 4~9 块清晰 SQL 子句积木
    var cleanLines = String(prob.solution || '').split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return l && l.indexOf('--') !== 0; });
    var answerBlocks = [];
    cleanLines.forEach(function (ln) {
      if (answerBlocks.length && /^(WHEN|ELSE|END|INTO|FROM|WHERE)\b/i.test(ln) === false && ln.length < 14 && answerBlocks[answerBlocks.length - 1].length < 28) {
        answerBlocks[answerBlocks.length - 1] += ' ' + ln;
      } else {
        answerBlocks.push(ln);
      }
    });
    // 如果单句太短（如第 30 题只有 1 行 CREATE INDEX），再按关键词细拆
    if (answerBlocks.length < 3) {
      var m30 = answerBlocks[0] && answerBlocks[0].match(/^(CREATE INDEX)\s+(\S+)\s+(ON\s+\S+;?)$/i);
      if (m30) answerBlocks = ['-- 理由：外键常 JOIN 且 PG 不自动为外键建索引', m30[1], m30[2], m30[3]];
    }
    var rawBank = answerBlocks.map(function (t, i) { return { text: t, isTrap: false, key: 'a' + i }; })
      .concat((prob.distractors || []).map(function (t, i) { return { text: t, isTrap: true, key: 'd' + i }; }));
    // 按题号确定性洗牌
    var seed = prob.id * 2654435761 >>> 0;
    var bank = rawBank.slice();
    for (var j = bank.length - 1; j > 0; j--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      var k = seed % (j + 1);
      var tmp = bank[j]; bank[j] = bank[k]; bank[k] = tmp;
    }
    return { answerBlocks: answerBlocks, bank: bank };
  }

  // ================= 公共表结构卡片渲染 =================
  function renderSchemaCardsHtml(cards, useAlias, showRawData) {
    var html = '<div class="pg-schema-grid">' + cards.map(function (tb) {
      return '<div class="pg-schema-card">' +
        '<div class="pg-schema-name">' + esc(tb.name) + '</div>' +
        '<div class="pg-col-chips">' + tb.cols.map(function (col) {
          var ins = useAlias ? col.alias : col.k;
          return '<button type="button" class="pg-col-chip" data-insert-col="' + esc(ins) + '"><code>' + esc(ins) + '</code><span>' + esc(col.tag) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="pg-schema-sample">' + esc(tb.sample) + '</div>' +
      '</div>';
    }).join('') + '</div>';

    if (showRawData) {
      var nonEmpty = cards.filter(function (tb) { return tb.rawRows && tb.rawRows.length; });
      html += '<div class="pg-raw-drawer"><div class="pg-raw-drawer-title">📊 预置原始表真实数据（离线秒看）：</div>' +
        (nonEmpty.length ? nonEmpty.map(function (tb) {
          return '<div class="pg-raw-tbl-item">' + renderSimpleTable(tb.rawHeaders, tb.rawRows, tb.name + '（共 ' + tb.rawRows.length + ' 行）') + '</div>';
        }).join('') : '<div class="muted" style="font-size:12.5px;">该辅助表初始为空，运行 SQL 后写入数据。</div>') + '</div>';
    }
    return html;
  }

  // ================= 视图 1：🏆 30 道官方 SQL 编程题实时运行室 =================
  var activeCat = '全部', activeSqlId = 1, onlyUnsolvedPg = false, onlyStarredPg = false;
  var showPgProbList = false, pgProbSearch = '', showAllSchemas = false, showRawTableData = false;
  var sqlPracticeMode = 'code'; // code | puzzle
  var showSolMap = {};

  function shortSqlTitle(t) { return String(t || '').replace(/^第\s*\d+\s*题[：:]\s*/, ''); }

  function renderSql30Lab(stage, api) {
    var isSolved = function (pid) { return !!(api.isSolved && api.isSolved('sql30', 'p' + pid)); };
    var isStar = function (pid) { return !!starredSql[pid]; };
    var cats = ['全部'];
    SQL_PROBLEMS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });

    var filtered = SQL_PROBLEMS.filter(function (p) {
      if (activeCat !== '全部' && p.cat !== activeCat) return false;
      if (onlyUnsolvedPg && isSolved(p.id)) return false;
      if (onlyStarredPg && !isStar(p.id)) return false;
      return true;
    });
    if (!filtered.length) {
      onlyUnsolvedPg = false; onlyStarredPg = false;
      filtered = activeCat === '全部' ? SQL_PROBLEMS : SQL_PROBLEMS.filter(function (p) { return p.cat === activeCat; });
    }
    var cur = filtered.find(function (p) { return p.id === activeSqlId; }) || filtered[0];
    activeSqlId = cur.id;
    var curPos = filtered.indexOf(cur);
    var prevP = filtered[(curPos - 1 + filtered.length) % filtered.length];
    var nextP = filtered[(curPos + 1) % filtered.length];

    var solvedTotal = SQL_PROBLEMS.filter(function (p) { return isSolved(p.id); }).length;
    var unsolvedTotal = SQL_PROBLEMS.length - solvedTotal;
    var starredTotal = SQL_PROBLEMS.filter(function (p) { return isStar(p.id); }).length;
    var curDone = isSolved(cur.id), curStar = isStar(cur.id);
    var curSql = savedSql[cur.id] != null ? savedSql[cur.id] : cur.starter;
    var patObj = SQL_PATTERNS.find(function (pt) { return pt.id === cur.patternId; });
    var relTables = detectProblemTables(cur);
    var isSolOpen = !!showSolMap[cur.id];

    var statusText = pgStatus === 'ready'
      ? '🟢 真实 PostgreSQL 16 已就绪 · 自动保存草稿 · Tab 补全 / Enter 正常换行'
      : (pgStatus === 'offline' ? '⚡ 离线模式（支持积木拼句 + 深度语法检查 + 预期输出表）' : '🗄️ 真实 PG 16 待命（首次运行自动加载；也支持离线积木拼句与深度检查）');

    var pq = pgProbSearch.trim().toLowerCase();
    var drawerList = showPgProbList ? SQL_PROBLEMS.filter(function (p) {
      return !pq || (p.title + ' ' + p.cat + ' ' + p.prompt + ' ' + (p.hint || '')).toLowerCase().indexOf(pq) >= 0;
    }) : [];

    // 预期输出示例抽屉（离线 0 等待、不剧透 SQL 代码）
    var expectedDrawerHtml = cur.expected ? (
      '<details class="pg-exp-details">' +
        '<summary>🎯 点看本题预期输出表（离线秒看结果长啥样，不剧透 SQL 代码）</summary>' +
        '<div style="margin-top:8px;">' + renderSimpleTable(cur.expected.cols, cur.expected.rows, '') + '</div>' +
      '</details>'
    ) : '';

    // 🃏 积木拼句模式 UI
    var puzzle = buildPuzzleForProblem(cur);
    if (!puzzleSessions[cur.id]) puzzleSessions[cur.id] = { picked: [], checked: false, passed: false };
    var pSess = puzzleSessions[cur.id];

    var workAreaHtml = '';
    if (sqlPracticeMode === 'puzzle') {
      var placedHtml = pSess.picked.length
        ? pSess.picked.map(function (bIdx, orderIdx) {
            var item = puzzle.bank[bIdx];
            var stCls = '';
            if (pSess.checked) {
              stCls = (item && !item.isTrap && item.text === puzzle.answerBlocks[orderIdx]) ? ' is-ok' : ' is-bad';
            }
            return '<button type="button" class="pg-puz-placed' + stCls + '" data-puz-rm="' + orderIdx + '" title="点击移回词库">' +
              '<span class="pg-puz-ord">' + (orderIdx + 1) + '</span><code>' + esc(item ? item.text : '') + '</code>' +
            '</button>';
          }).join('')
        : '<div class="muted" style="font-size:13px;padding:12px 4px;">👇 点击下方 SQL 积木块，按顺序拼出完整查询（掺有 2 个考场经典坑块，别上当！）</div>';

      var bankHtml = puzzle.bank.map(function (item, bIdx) {
        var used = pSess.picked.indexOf(bIdx) >= 0;
        return '<button type="button" class="pg-puz-chip' + (used ? ' is-used' : '') + '" data-puz-add="' + bIdx + '"' + (used ? ' disabled' : '') + '>' +
          '<code>' + esc(item.text) + '</code>' +
        '</button>';
      }).join('');

      var puzFb = '';
      if (pSess.checked) {
        puzFb = pSess.passed
          ? '<div class="callout exam" style="margin-top:10px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><div class="callout-title" style="margin:0;">🎉 积木拼装 100% 完美通关！已避开全部干扰坑块</div><div style="display:flex;gap:6px;"><button type="button" class="btn btn-soft btn-sm" id="btn-puz-to-code">⬇️ 送进代码区真机跑</button><button type="button" class="btn btn-primary btn-sm" id="btn-puz-next">下一题 →</button></div></div></div>'
          : '<div class="pg-diag-card"><div class="pg-diag-title">⚠️ 拼装顺序或选块还有偏差（红框表示该位置选错了或误选了坑块）</div><div class="pg-diag-row">目标共 <strong>' + puzzle.answerBlocks.length + '</strong> 块，已放 <strong>' + pSess.picked.length + '</strong> 块。点击上方红框块可撤回重排！</div></div>';
      }

      workAreaHtml =
        '<div class="pg-puz-box">' +
          '<div class="pg-puz-head"><span>🃏 你的拼装槽（点已放词块可撤回 · 共需 ' + puzzle.answerBlocks.length + ' 块）</span>' +
            '<div style="display:flex;gap:6px;"><button type="button" class="mini-btn" id="btn-puz-undo">↩ 撤销</button><button type="button" class="mini-btn" id="btn-puz-clear">🗑 清空</button></div>' +
          '</div>' +
          '<div class="pg-puz-tray">' + placedHtml + '</div>' +
          '<div class="pg-puz-bank-label">备选 SQL 积木块（含 2 个易错干扰项）：</div>' +
          '<div class="pg-puz-bank">' + bankHtml + '</div>' +
          '<div class="btn-row" style="margin-top:10px;"><button type="button" class="btn btn-primary" id="btn-puz-check">✅ 核对拼装结果</button></div>' +
          puzFb +
        '</div>';
    } else {
      workAreaHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin:10px 0 6px;flex-wrap:wrap;">' +
          '<strong style="font-size:13px;">⌨️ SQL 编辑器（打 c./o. 自动提示列名 · Tab 补全 · Enter 正常换行）：</strong>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            '<button type="button" class="mini-btn' + (pgAcEnabled ? ' is-done' : '') + '" id="btn-pg-ac">' + (pgAcEnabled ? '⚡ 补全：开' : '⚡ 补全：关') + '</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-fmt" title="自动规范子句换行与缩进">✨ 格式化</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-guided" title="填入 80% 铺好的填空骨架">🧩 挖空带练</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-starter">📝 重置</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-ask-ai">✨ 问 AI</button>' +
          '</div>' +
        '</div>' +
        renderQuickChipBarHtml() +
        '<div class="py-editor-wrap"><textarea id="pg-sql-editor" class="code-editor" aria-label="PostgreSQL SQL 编辑器" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">' + esc(curSql) + '</textarea></div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-pg-run">▶️ 真机运行并比对 (Ctrl+Enter)</button>' +
          '<button type="button" class="btn btn-outline" id="btn-pg-check">✅ 离线深度语法检查</button>' +
        '</div>' +
        '<div id="pg-out-box" class="mt-12"></div>';
    }

    var solPeekHtml = isSolOpen ? (
      '<div class="sol-peek-box" id="pg-sol-peek">' +
        '<div class="sol-peek-head"><span>✨ 标准满分答案 &amp; 解析</span>' +
          '<div style="display:flex;gap:6px;"><button type="button" class="mini-btn" id="btn-pg-copy-sol">📋 复制</button><button type="button" class="mini-btn" id="btn-pg-apply-sol">⬇ 填入编辑器</button></div>' +
        '</div>' +
        '<pre class="code-block" style="margin:6px 0 0;font-size:12.5px;">' + esc(cur.solution) + '</pre>' +
        (cur.explain ? '<div class="pg-sol-explain">' + esc(cur.explain) + '</div>' : '') +
      '</div>'
    ) : '';

    stage.innerHTML =
      '<div class="py-status-bar"><span id="pg-engine-status">' + statusText + '</span></div>' +
      '<div class="card code-nav-card">' +
        '<div class="code-nav-top">' +
          '<div class="code-nav-prog-meta"><strong>🗄️ 试卷 30 道 SQL 编程题</strong><span class="badge ' + (solvedTotal === SQL_PROBLEMS.length ? 'badge-ok' : '') + '">已通关 ' + solvedTotal + ' / ' + SQL_PROBLEMS.length + '</span></div>' +
          '<div class="code-nav-tools">' +
            '<button type="button" class="mini-btn' + (onlyUnsolvedPg ? ' is-done' : '') + '" id="btn-pg-only-todo">' + (onlyUnsolvedPg ? '✓ 仅未做' : '未做(' + unsolvedTotal + ')') + '</button>' +
            '<button type="button" class="mini-btn' + (onlyStarredPg ? ' is-done' : '') + '" id="btn-pg-only-star">' + (onlyStarredPg ? '★ 仅收藏' : '★ 重点(' + starredTotal + ')') + '</button>' +
            (unsolvedTotal > 0 ? '<button type="button" class="mini-btn" id="btn-pg-next-todo">⚡ 下一未做</button>' : '') +
            '<button type="button" class="mini-btn' + (showPgProbList ? ' is-done' : '') + '" id="btn-pg-toggle-list">' + (showPgProbList ? '收起 ▴' : '📋 搜题单 ▾') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="code-nav-progress"><div class="code-nav-progress-fill" style="width:' + Math.round((solvedTotal / SQL_PROBLEMS.length) * 100) + '%;"></div></div>' +
        '<div class="pill-tabs code-cat-tabs">' + cats.map(function (c) {
          var cL = c === '全部' ? SQL_PROBLEMS : SQL_PROBLEMS.filter(function (p) { return p.cat === c; });
          var cOk = cL.filter(function (p) { return isSolved(p.id); }).length;
          return '<button type="button" class="pill-tab ' + (activeCat === c ? 'active' : '') + (cOk === cL.length ? ' done' : '') + '" data-pgcat="' + esc(c) + '">' + (cOk === cL.length ? '✓ ' : '') + esc(c === '全部' ? '全部' : (c + '(' + cOk + '/' + cL.length + ')')) + '</button>';
        }).join('') + '</div>' +
        '<div class="code-num-grid">' + filtered.map(function (p) {
          var ok = isSolved(p.id), st = isStar(p.id);
          return '<button type="button" class="code-num-tile' + (p.id === cur.id ? ' current' : '') + (ok ? ' solved' : '') + '" data-pg-jump="' + p.id + '" title="' + esc(p.title) + '"><span>' + p.id + (st && !ok ? '★' : '') + '</span>' + (ok ? '<i class="code-tile-check" aria-hidden="true">✓</i>' : '') + '</button>';
        }).join('') + '</div>' +
        (showPgProbList ? (
          '<div class="code-list-drawer"><input type="search" id="pg-prob-search" class="search-bar code-list-search" autocomplete="off" placeholder="搜题号、SQL 词或考点（如 LEFT JOIN、思明区、触发器）…" value="' + esc(pgProbSearch) + '" />' +
          '<div class="code-list-scroll">' + (drawerList.length ? drawerList.map(function (p) {
            var ok = isSolved(p.id);
            return '<button type="button" class="code-list-row' + (p.id === cur.id ? ' current' : '') + (ok ? ' solved' : '') + '" data-pg-jump="' + p.id + '"><span class="code-list-num">' + (ok ? '✓' : p.id) + '</span><span class="code-list-title">' + (isStar(p.id) ? '★ ' : '') + esc(shortSqlTitle(p.title)) + '</span><span class="code-list-cat">' + esc(p.cat) + '</span></button>';
          }).join('') : '<div class="muted" style="padding:14px;text-align:center;font-size:13px;">没有匹配题目</div>') + '</div></div>'
        ) : '') +
      '</div>' +

      '<div class="card' + (curDone ? ' card-done' : '') + '" id="pg-q-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">' +
          '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
            '<span class="badge ' + (curDone ? 'badge-ok' : 'badge-warn') + '" id="pg-q-badge">' + (curDone ? '✓ 已通关 · ' : '') + esc(cur.cat) + '</span>' +
            (patObj ? '<button type="button" class="mini-btn" id="btn-pg-goto-pat" data-select-lab="sqlPatterns">🧱 积木 #' + patObj.id + '</button>' : '') +
            '<button type="button" class="mini-btn' + (curStar ? ' is-done' : '') + '" id="btn-pg-star">' + (curStar ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-pg-prev-top">← 上一题</button>' +
            '<span class="muted mono" style="font-size:12.5px;">' + (curPos + 1) + '/' + filtered.length + '</span>' +
            '<button type="button" class="mini-btn" id="btn-pg-next-top">下一题 →</button>' +
          '</div>' +
        '</div>' +
        '<h3 style="margin:6px 0 8px;font-size:16.5px;">' + esc(cur.title) + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14.5px;line-height:1.65;">' + esc(cur.prompt) + '</p>' +
        '<div class="pg-schema-box">' +
          '<div class="pg-schema-head"><span>📌 ' + (showAllSchemas ? '全部 6 张表结构' : '本题涉及表（' + relTables.map(function (t) { return t.id; }).join(' + ') + '）') + '</span>' +
            '<div style="display:flex;gap:6px;"><button type="button" class="mini-btn' + (showRawTableData ? ' is-done' : '') + '" id="btn-pg-raw">' + (showRawTableData ? '🙈 收起数据' : '📊 看表数据') + '</button><button type="button" class="mini-btn" id="btn-pg-schema">' + (showAllSchemas ? '只看本题表' : '全部6张表') + '</button></div>' +
          '</div>' +
          renderSchemaCardsHtml(showAllSchemas ? BOOKSTORE_CARDS : relTables, relTables.length > 1, showRawTableData) +
        '</div>' +
        expectedDrawerHtml +
        '<div class="callout exam" style="margin:8px 0;"><div class="callout-title">👩‍🏫 零基础审题拆解</div><div>' + esc(cur.hint) + '</div></div>' +

        // 双模式切换：手写代码 vs 手机免打字积木拼句
        '<div class="pg-mode-switch-row">' +
          '<div class="pg-mode-seg" role="tablist">' +
            '<button type="button" class="pg-mode-btn' + (sqlPracticeMode === 'code' ? ' active' : '') + '" data-sql-mode="code">⌨️ 手写代码（真机跑）</button>' +
            '<button type="button" class="pg-mode-btn' + (sqlPracticeMode === 'puzzle' ? ' active' : '') + '" data-sql-mode="puzzle">🃏 积木拼句（手机免打字）</button>' +
          '</div>' +
          '<button type="button" class="mini-btn" id="btn-pg-sol">' + (isSolOpen ? '🙈 收起答案' : '👀 参考答案') + '</button>' +
        '</div>' +
        workAreaHtml +
        solPeekHtml +

        '<div class="code-stepper-bar">' +
          '<button type="button" class="code-stepper-btn prev" id="btn-pg-prev"><span class="code-step-dir">← 上一题</span><span class="code-step-name">#' + prevP.id + ' ' + esc(shortSqlTitle(prevP.title)) + '</span></button>' +
          '<button type="button" class="code-stepper-btn next" id="btn-pg-next"><span class="code-step-dir">下一题 →</span><span class="code-step-name">#' + nextP.id + ' ' + esc(shortSqlTitle(nextP.title)) + '</span></button>' +
        '</div>' +
      '</div>';

    function goProb(pid) {
      activeSqlId = pid;
      renderSql30Lab(stage, api);
      var cEl = document.getElementById('pg-q-card');
      if (cEl && cEl.scrollIntoView) try { cEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
    }

    function markDone() {
      if (api.markSolved) api.markSolved('sql30', 'p' + cur.id, SQL_PROBLEMS.length);
      var qC = document.getElementById('pg-q-card'), qB = document.getElementById('pg-q-badge');
      if (qC) qC.classList.add('card-done');
      if (qB) { qB.className = 'badge badge-ok'; qB.textContent = '✓ 已通关 · ' + cur.cat; }
      var tl = stage.querySelector('.code-num-tile[data-pg-jump="' + cur.id + '"]');
      if (tl && !tl.classList.contains('solved')) { tl.classList.add('solved'); tl.innerHTML = '<span>' + cur.id + '</span><i class="code-tile-check" aria-hidden="true">✓</i>'; }
    }

    function persistDraft(v) { savedSql[cur.id] = v; saveStore(); }

    stage.querySelectorAll('[data-sql-mode]').forEach(function (b) {
      b.onclick = function () { sqlPracticeMode = b.getAttribute('data-sql-mode'); renderSql30Lab(stage, api); };
    });
    stage.querySelectorAll('[data-pgcat]').forEach(function (b) { b.onclick = function () { activeCat = b.getAttribute('data-pgcat'); renderSql30Lab(stage, api); }; });
    stage.querySelectorAll('[data-pg-jump]').forEach(function (b) { b.onclick = function () { showPgProbList = false; goProb(Number(b.getAttribute('data-pg-jump'))); }; });
    ['btn-pg-prev', 'btn-pg-prev-top'].forEach(function (id) { var e = document.getElementById(id); if (e) e.onclick = function () { goProb(prevP.id); }; });
    ['btn-pg-next', 'btn-pg-next-top'].forEach(function (id) { var e = document.getElementById(id); if (e) e.onclick = function () { goProb(nextP.id); }; });

    var rawB = document.getElementById('btn-pg-raw'); if (rawB) rawB.onclick = function () { showRawTableData = !showRawTableData; renderSql30Lab(stage, api); };
    var schB = document.getElementById('btn-pg-schema'); if (schB) schB.onclick = function () { showAllSchemas = !showAllSchemas; renderSql30Lab(stage, api); };
    var patB = document.getElementById('btn-pg-goto-pat'); if (patB) patB.onclick = function () { activeHighlightPatternId = cur.patternId; };
    var starB = document.getElementById('btn-pg-star'); if (starB) starB.onclick = function () {
      if (starredSql[cur.id]) delete starredSql[cur.id]; else starredSql[cur.id] = true;
      saveStore(); renderSql30Lab(stage, api);
      api.showToast(starredSql[cur.id] ? '★ 已加入重点收藏' : '已取消收藏');
    };
    var todoB = document.getElementById('btn-pg-only-todo'); if (todoB) todoB.onclick = function () {
      if (!onlyUnsolvedPg && unsolvedTotal === 0) { api.showToast('🎉 全部 30 题已通关！'); return; }
      onlyUnsolvedPg = !onlyUnsolvedPg; if (onlyUnsolvedPg) onlyStarredPg = false; renderSql30Lab(stage, api);
    };
    var oStarB = document.getElementById('btn-pg-only-star'); if (oStarB) oStarB.onclick = function () {
      if (!onlyStarredPg && starredTotal === 0) { api.showToast('先点题卡上的「☆ 收藏」标记重点题吧！'); return; }
      onlyStarredPg = !onlyStarredPg; if (onlyStarredPg) onlyUnsolvedPg = false; renderSql30Lab(stage, api);
    };
    var nTodoB = document.getElementById('btn-pg-next-todo'); if (nTodoB) nTodoB.onclick = function () {
      var nx = SQL_PROBLEMS.find(function (p) { return p.id > cur.id && !isSolved(p.id); }) || SQL_PROBLEMS.find(function (p) { return !isSolved(p.id); });
      if (nx) { activeCat = '全部'; onlyStarredPg = false; goProb(nx.id); } else api.showToast('🎉 全部 30 题已通关！');
    };
    var tListB = document.getElementById('btn-pg-toggle-list'); if (tListB) tListB.onclick = function () { showPgProbList = !showPgProbList; renderSql30Lab(stage, api); };
    var sInp = document.getElementById('pg-prob-search'); if (sInp) sInp.oninput = function () {
      pgProbSearch = sInp.value; var p = sInp.selectionStart; renderSql30Lab(stage, api);
      var ni = document.getElementById('pg-prob-search'); if (ni) { ni.focus(); ni.setSelectionRange(p, p); }
    };
    var solB = document.getElementById('btn-pg-sol'); if (solB) solB.onclick = function () { showSolMap[cur.id] = !showSolMap[cur.id]; renderSql30Lab(stage, api); };
    var cpSol = document.getElementById('btn-pg-copy-sol'); if (cpSol) cpSol.onclick = function () { copyToClipboard(cur.solution, api, '已复制参考 SQL'); };
    var apSol = document.getElementById('btn-pg-apply-sol'); if (apSol) apSol.onclick = function () {
      persistDraft(cur.solution); sqlPracticeMode = 'code'; renderSql30Lab(stage, api); api.showToast('已填入编辑器');
    };

    if (sqlPracticeMode === 'puzzle') {
      stage.querySelectorAll('[data-puz-add]').forEach(function (b) {
        b.onclick = function () { pSess.picked.push(Number(b.getAttribute('data-puz-add'))); pSess.checked = false; renderSql30Lab(stage, api); };
      });
      stage.querySelectorAll('[data-puz-rm]').forEach(function (b) {
        b.onclick = function () { pSess.picked.splice(Number(b.getAttribute('data-puz-rm')), 1); pSess.checked = false; renderSql30Lab(stage, api); };
      });
      var uB = document.getElementById('btn-puz-undo'); if (uB) uB.onclick = function () { pSess.picked.pop(); pSess.checked = false; renderSql30Lab(stage, api); };
      var cB = document.getElementById('btn-puz-clear'); if (cB) cB.onclick = function () { pSess.picked = []; pSess.checked = false; renderSql30Lab(stage, api); };
      var chkP = document.getElementById('btn-puz-check'); if (chkP) chkP.onclick = function () {
        pSess.checked = true;
        var ok = pSess.picked.length === puzzle.answerBlocks.length &&
          pSess.picked.every(function (bi, idx) { var it = puzzle.bank[bi]; return it && !it.isTrap && it.text === puzzle.answerBlocks[idx]; });
        pSess.passed = ok;
        api.recordResult('sql30', ok);
        if (ok) markDone();
        renderSql30Lab(stage, api);
      };
      var toC = document.getElementById('btn-puz-to-code'); if (toC) toC.onclick = function () {
        persistDraft(cur.solution); sqlPracticeMode = 'code'; renderSql30Lab(stage, api); api.showToast('已载入完整代码，点运行亲眼看真机结果！');
      };
      var pNx = document.getElementById('btn-puz-next'); if (pNx) pNx.onclick = function () { goProb(nextP.id); };
      return;
    }

    var ed = document.getElementById('pg-sql-editor');
    attachPgEditorAssist(ed, { dbKey: 'bookstore', onChange: persistDraft, onRun: function () { var r = document.getElementById('btn-pg-run'); if (r) r.click(); } });
    bindQuickChipBar(stage, ed, persistDraft);
    bindColChips(stage, ed, persistDraft);

    var acB = document.getElementById('btn-pg-ac'); if (acB) acB.onclick = function () {
      pgAcEnabled = !pgAcEnabled; pgStore.acEnabled = pgAcEnabled; saveStore();
      acB.classList.toggle('is-done', pgAcEnabled); acB.textContent = pgAcEnabled ? '⚡ 补全：开' : '⚡ 补全：关';
    };
    var fmtB = document.getElementById('btn-pg-fmt'); if (fmtB) fmtB.onclick = function () {
      ed.value = formatSqlCode(ed.value); persistDraft(ed.value); api.showToast('✨ 已自动美化 SQL 排版');
    };
    var gdB = document.getElementById('btn-pg-guided'); if (gdB && cur.guided) gdB.onclick = function () {
      ed.value = cur.guided; persistDraft(cur.guided); ed.focus();
      var slot = cur.guided.match(/\/\*[^*]+\*\//);
      if (slot) { var ix = cur.guided.indexOf(slot[0]); ed.setSelectionRange(ix, ix + slot[0].length); }
      api.showToast('🧩 已载入 80% 挖空带练骨架！');
    };
    var stB = document.getElementById('btn-pg-starter'); if (stB) stB.onclick = function () { ed.value = cur.starter; persistDraft(cur.starter); api.showToast('已重置初始框架'); };
    var aiB = document.getElementById('btn-pg-ask-ai'); if (aiB) aiB.onclick = function () {
      if (window.ExamSprint && window.ExamSprint.ai && window.ExamSprint.ai.askText) {
        window.ExamSprint.ai.askText('请用大白话帮我检查这道 PostgreSQL 编程题：\n【题目】' + cur.title + '\n' + cur.prompt + '\n【我的 SQL】\n```sql\n' + ed.value + '\n```\n指出语法或逻辑坑点，并给最易记改法。', { tag: 'PostgreSQL 排错', displayText: '✨ 检查 SQL：' + cur.title });
      }
    };

    document.getElementById('btn-pg-check').onclick = function () {
      var rep = deepInspectSql(ed.value, cur);
      if (rep.allPass) markDone();
      document.getElementById('pg-out-box').innerHTML =
        (rep.errors.length ? '<div class="pg-diag-card" style="margin-bottom:8px;"><div class="pg-diag-title">❌ 发现 ' + rep.errors.length + ' 处隐患</div>' + rep.errors.map(function (er) { return '<div class="pg-diag-row"><strong>• ' + esc(er.title) + '：</strong>' + esc(er.detail) + '</div>'; }).join('') + '</div>' : '') +
        '<div class="callout ' + (rep.allPass ? 'exam' : 'analogy') + '"><div class="callout-title">' + (rep.allPass ? '✅ 深度语法检查全部通过！本题已通关' : '🔎 踩分点核对') + '</div>' +
        rep.checks.map(function (x) { return '<div style="margin-top:4px;">' + (x.pass ? '✅ ' : '⚠️ <strong>缺失：</strong>') + esc(x.label) + (!x.pass && x.tip ? '<div class="muted" style="font-size:12.3px;padding-left:18px;">↳ ' + esc(x.tip) + '</div>' : '') + '</div>'; }).join('') + '</div>';
    };

    document.getElementById('btn-pg-run').onclick = async function () {
      var outBox = document.getElementById('pg-out-box');
      var pre = deepInspectSql(ed.value, cur);
      outBox.innerHTML = '<div class="py-console">⏳ 正在真实 PostgreSQL 中执行并核对结果…</div>';
      try {
        var r = await runPgSql(ed.value, cur.verifySql, function (t) { var e = document.getElementById('pg-engine-status'); if (e) e.textContent = t; }, 'bookstore', false);
        var refR = await runPgSql(cur.solution, cur.verifySql, null, 'bookstore', false);
        var cmp = await comparePgResults(r, refR, cur, ed.value);
        var passed = cmp.ok && pre.errors.length === 0;
        api.recordResult('sql30', passed);
        if (passed) markDone();

        outBox.innerHTML =
          (passed
            ? '<div class="callout exam" style="margin-bottom:8px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><div class="callout-title" style="margin:0;">🎉 PostgreSQL 0 报错，且结果与标准答案 100% 一致！本题已通关</div><button type="button" class="btn btn-primary btn-sm" id="btn-pg-pass-next">直达下一题 →</button></div></div>'
            : '<div class="pg-diag-card" style="margin-bottom:8px;"><div class="pg-diag-title">⚠️ SQL 跑通了，但结果与题目还有差异：</div>' + cmp.notes.concat(pre.errors.map(function (er) { return er.title + '：' + er.detail; })).map(function (n) { return '<div class="pg-diag-row">• ' + esc(n) + '</div>'; }).join('') + '</div>') +
          (renderResultTables(r.results, '📊 你的 SQL 返回结果') || '<div class="muted">（DDL / DML 执行成功，无直接返回行）</div>') +
          (r.verifyResults ? renderResultTables(r.verifyResults, '🔎 数据库状态验证结果') : '') +
          (!cmp.ok && cmp.refTbl ? '<details class="ai-spoiler" style="margin-top:8px;"><summary>👉 对照标准答案预期输出表</summary><div class="ai-spoiler-body">' + renderResultTables([cmp.refTbl], '🎯 标准答案结果') + '</div></details>' : '');
        var pn = document.getElementById('btn-pg-pass-next'); if (pn) pn.onclick = function () { goProb(nextP.id); };
      } catch (err) {
        var msg = (err && err.message) || String(err);
        outBox.innerHTML = pgStatus === 'offline'
          ? '<div class="py-console err">⚠️ 当前离线，请用「✅ 离线深度语法检查」或切到「🃏 积木拼句」练习！</div>'
          : '<div class="py-console err">❌ PostgreSQL 报错：\n' + esc(msg) + '</div>' + explainPgError(msg, ed.value);
      }
    };
  }

  // ================= 视图 2：🧱 7 套 SQL 乐高万能积木工坊 =================
  var activeHighlightPatternId = 0, patQuizIdx = 0, patQuizPicked = {};
  var PATTERN_QUIZZES = [
    { id: 1, q: '【排雷 1/7】查每位客户姓名和订单数（无订单显 0），正确写法是？', opts: ['LEFT JOIN orders + COUNT(*)', 'LEFT JOIN orders + COUNT(o.order_id)', 'INNER JOIN orders + COUNT(o.order_id)', 'LEFT JOIN orders + SUM(o.order_id)'], ans: 1, exp: 'COUNT(*) 会把陈七错算成 1 单！必须用 COUNT(o.order_id) 跳过 NULL 算出 0。' },
    { id: 2, q: '【排雷 2/7】查 3 月份订单（用 EXTRACT），WHERE 条件该怎么写？', opts: ['WHERE order_month = 3', 'WHERE EXTRACT(MONTH FROM order_time) = 3', "WHERE order_time LIKE '%-03-%'", 'HAVING EXTRACT(MONTH FROM order_time) = 3'], ans: 1, exp: 'WHERE 在 SELECT 之前执行，不能用列别名 order_month，须写原表达式！' },
    { id: 3, q: '【排雷 3/7】按客户统计订单总额，只留总额 ≥ 200 的客户，条件放哪？', opts: ['WHERE SUM(total) >= 200', 'WHERE total >= 200', 'GROUP BY cust_id HAVING SUM(total) >= 200', 'ORDER BY SUM(total) >= 200'], ans: 2, exp: '过滤分组聚合结果必须放 GROUP BY 后的 HAVING 里！' },
    { id: 4, q: '【排雷 4/7】向 order_item 插入明细，若 (order_id, isbn) 已存在则 buy_num 加 1？', opts: ['ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1', 'IF EXISTS UPDATE buy_num + 1', 'ON DUPLICATE KEY UPDATE buy_num = buy_num + 1', 'ON CONFLICT DO NOTHING'], ans: 0, exp: 'PostgreSQL 专属 UPSERT 写法为 ON CONFLICT (复合主键) DO UPDATE SET！' },
    { id: 5, q: '【排雷 5/7】不借助 JOIN，查从未下单的客户姓名和电话？', opts: ['WHERE orders.order_id = NULL', 'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)', 'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cust_id IS NULL)', 'HAVING COUNT(*) = 0'], ans: 1, exp: '相关子查询 WHERE NOT EXISTS (...) 精准揪出陈七。' },
    { id: 6, q: '【排雷 6/7】plpgsql 函数里把查到的累计销量存进变量 v_sales 用什么语法？', opts: ['v_sales = SELECT SUM(buy_num) FROM ...', 'SELECT COALESCE(SUM(buy_num), 0) INTO v_sales FROM ...', 'SET v_sales TO SUM(buy_num)', 'RETURN SELECT SUM(buy_num)'], ans: 1, exp: 'plpgsql 用 SELECT ... INTO 变量名 把查询结果装进变量。' },
    { id: 7, q: '【排雷 7/7】第 30 题给 orders.cust_id 外键建索引的核心理由是？', opts: ['PG 不会自动给外键建索引，手工建索引可加速 JOIN、按客户筛选与父表删除检查', '不建索引不能建外键约束', '建索引能自动把 NULL 变 0', 'PG 只允许给外键建索引'], ans: 0, exp: 'PG 只给 PK/UNIQUE 自动建索引，外键必须手工建 B-Tree 索引！' }
  ];

  function renderSqlPatternsLab(stage, api) {
    var isSol = function (pid) { return !!(api.isSolved && api.isSolved('sql30', 'p' + pid)); };
    var isPqOk = function (qid) { return !!(api.isSolved && api.isSolved('sqlPatterns', 'pq' + qid)); };
    var pqDone = PATTERN_QUIZZES.filter(function (q) { return isPqOk(q.id); }).length;
    var curQ = PATTERN_QUIZZES[patQuizIdx] || PATTERN_QUIZZES[0], picked = patQuizPicked[curQ.id];

    stage.innerHTML =
      '<div class="card"><div class="section-title"><span>🧱 30 道 SQL 编程题 → 7 套乐高万能积木</span><span class="badge badge-ok">点题号直跳练习</span></div>' +
        '<div class="pg-pat-list">' + SQL_PATTERNS.map(function (pt) {
          var probs = pt.problemIds.map(function (id) { return SQL_PROBLEMS.find(function (p) { return p.id === id; }); }).filter(Boolean);
          var doneN = probs.filter(function (p) { return isSol(p.id); }).length;
          return '<div class="pg-pat-card' + (activeHighlightPatternId === pt.id ? ' is-hl' : '') + '" id="pg-pat-' + pt.id + '">' +
            '<span class="badge ' + (doneN === probs.length ? 'badge-ok' : 'badge-warn') + '">' + esc(pt.badge) + '（' + doneN + '/' + probs.length + '）</span>' +
            '<h4 class="pg-pat-title">' + esc(pt.title) + '</h4>' +
            '<div class="pg-pat-signal"><strong>🎯 暗号：</strong>' + esc(pt.signal) + '</div>' +
            '<pre class="code-block" style="margin:6px 0;font-size:12px;">' + esc(pt.skeleton) + '</pre>' +
            '<div class="pg-pat-trap"><strong>⚠️ 防坑：</strong>' + esc(pt.trap) + '</div>' +
            '<div class="pg-pat-probs">' + probs.map(function (p) {
              var ok = isSol(p.id);
              return '<button type="button" class="pg-pat-prob-chip' + (ok ? ' solved' : '') + '" data-pat-go="' + p.id + '" data-select-lab="sql30">' + (ok ? '✓ ' : '▸ ') + '#' + p.id + ' ' + esc(shortSqlTitle(p.title)) + '</button>';
            }).join('') + '</div></div>';
        }).join('') + '</div></div>' +

      '<div class="card"><div class="section-title"><span>⚡ 7 关积木排雷快问快答</span><span class="badge ' + (pqDone === 7 ? 'badge-ok' : 'badge-warn') + '">' + pqDone + '/7</span></div>' +
        '<div class="btn-row" style="margin:0 0 10px;">' + PATTERN_QUIZZES.map(function (q, i) {
          return '<button type="button" class="btn btn-sm ' + (i === patQuizIdx ? 'btn-primary' : (isPqOk(q.id) ? 'btn-soft' : 'btn-outline')) + '" data-pq="' + i + '">' + (isPqOk(q.id) ? '✓ ' : '') + (i + 1) + '</button>';
        }).join('') + '</div>' +
        '<div style="font-weight:700;font-size:14.8px;margin-bottom:10px;">' + esc(curQ.q) + '</div>' +
        '<div class="quiz-options">' + curQ.opts.map(function (op, oi) {
          var cls = 'quiz-opt' + (picked !== undefined ? (oi === curQ.ans ? ' correct' : (oi === picked ? ' wrong' : '')) : '');
          return '<button type="button" class="' + cls + '" data-pq-p="' + oi + '"><span class="opt-key">' + ['A', 'B', 'C', 'D'][oi] + '</span><span><code>' + esc(op) + '</code></span></button>';
        }).join('') + '</div>' +
        (picked !== undefined ? '<div class="callout ' + (picked === curQ.ans ? 'exam' : 'trap') + '" style="margin-top:10px;"><div class="callout-title">' + (picked === curQ.ans ? '✅ 答对！' : '❌ 记住这条铁律') + '</div><div>' + esc(curQ.exp) + '</div>' + (patQuizIdx < 6 ? '<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" id="btn-pq-nx">下一关 →</button></div>' : '') + '</div>' : '') +
      '</div>';

    if (activeHighlightPatternId) {
      var hl = document.getElementById('pg-pat-' + activeHighlightPatternId);
      activeHighlightPatternId = 0;
      if (hl && hl.scrollIntoView) setTimeout(function () { try { hl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }, 60);
    }
    stage.querySelectorAll('[data-pat-go]').forEach(function (b) {
      b.onclick = function () { activeSqlId = Number(b.getAttribute('data-pat-go')); activeCat = '全部'; onlyUnsolvedPg = false; onlyStarredPg = false; };
    });
    stage.querySelectorAll('[data-pq]').forEach(function (b) { b.onclick = function () { patQuizIdx = Number(b.getAttribute('data-pq')); renderSqlPatternsLab(stage, api); }; });
    stage.querySelectorAll('[data-pq-p]').forEach(function (b) {
      b.onclick = function () {
        var oi = Number(b.getAttribute('data-pq-p'));
        patQuizPicked[curQ.id] = oi;
        var ok = oi === curQ.ans;
        api.recordResult('sqlPatterns', ok);
        if (ok && api.markSolved) api.markSolved('sqlPatterns', 'pq' + curQ.id, 7);
        renderSqlPatternsLab(stage, api);
      };
    });
    var nx = document.getElementById('btn-pq-nx'); if (nx) nx.onclick = function () { patQuizIdx = (patQuizIdx + 1) % 7; renderSqlPatternsLab(stage, api); };
  }

  // ================= 视图 3：🗺️ 可视化 ER 图 + 交互 PK/FK 拼表器 =================
  var activeErIdx = 0, erStates = {};
  var ROLE_CYCLE = ['normal', 'pk', 'fk', 'pkfk'];
  var ROLE_META = {
    normal: { tag: '', cls: '', suffix: '' },
    pk: { tag: '🔑 PK', cls: 'role-pk', suffix: ' [PK]' },
    fk: { tag: '🔗 FK', cls: 'role-fk', suffix: ' [FK]' },
    pkfk: { tag: '🔑🔗 复合PK/FK', cls: 'role-pkfk', suffix: ' [复合PK, FK]' }
  };

  var ER_CASES = [
    {
      id: 'er_bookstore', dbKey: 'bookstore', badge: 'A卷 · 简答 #1 网上书店',
      title: '网上书店 ER 图（顾客 1:N 订单，订单 M:N 图书，含「数量」）',
      tableCount: 4,
      relChecks: [
        { id: 'r1', label: '「下单」(1:N) 怎么转？', opts: ['不建新表，顾客编号进订单作 FK', '单独拆出新表'], ans: 0 },
        { id: 'r2', label: '「包含」(M:N) 怎么转？', opts: ['塞进图书表即可', '单独拆出中间表「订单明细」'], ans: 1 }
      ],
      tables: [
        { name: '顾客', cols: [{ k: '顾客编号', expect: 'pk' }, { k: '姓名', expect: 'normal' }, { k: '电话', expect: 'normal' }, { k: '地址', expect: 'normal' }] },
        { name: '图书', cols: [{ k: '书号', expect: 'pk' }, { k: '书名', expect: 'normal' }, { k: '作者', expect: 'normal' }, { k: '单价', expect: 'normal' }] },
        { name: '订单', cols: [{ k: '订单号', expect: 'pk' }, { k: '下单时间', expect: 'normal' }, { k: '总金额', expect: 'normal' }, { k: '顾客编号', expect: 'fk' }] },
        { name: '订单明细(包含)', cols: [{ k: '订单号', expect: 'pkfk' }, { k: '书号', expect: 'pkfk' }, { k: '数量', expect: 'normal' }] }
      ],
      standardAnswer: '1. 顾客(顾客编号 [PK], 姓名, 电话, 地址)\n2. 图书(书号 [PK], 书名, 作者, 单价)\n3. 订单(订单号 [PK], 下单时间, 总金额, 顾客编号 [FK→顾客])\n4. 订单明细(订单号 [FK→订单], 书号 [FK→图书] [复合PK], 数量)'
    },
    {
      id: 'er_hospital', dbKey: 'hospital', badge: 'B卷 · 简答 #5 医院门诊',
      title: '医院门诊 ER 图（医生 M:N 病人，联系「接诊」含就诊日期、诊断结果）',
      tableCount: 3,
      relChecks: [
        { id: 'h1', label: '「接诊」(M:N) 怎么转？', opts: ['把医生号塞进病人表', '单独拆出第 3 张表「接诊」'], ans: 1 }
      ],
      tables: [
        { name: '医生', cols: [{ k: '医生号', expect: 'pk' }, { k: '姓名', expect: 'normal' }, { k: '科室', expect: 'normal' }] },
        { name: '病人', cols: [{ k: '病人号', expect: 'pk' }, { k: '姓名', expect: 'normal' }, { k: '电话', expect: 'normal' }] },
        { name: '接诊(M:N拆出)', cols: [{ k: '医生号', expect: 'pkfk' }, { k: '病人号', expect: 'pkfk' }, { k: '就诊日期', expect: 'pk', altExpect: 'normal' }, { k: '诊断结果', expect: 'normal' }] }
      ],
      standardAnswer: '1. 医生(医生号 [PK], 姓名, 科室)\n2. 病人(病人号 [PK], 姓名, 电话)\n3. 接诊(医生号 [FK→医生], 病人号 [FK→病人], 就诊日期 [复合PK], 诊断结果)\n（注：不考虑复诊时，就诊日期标普通属性、复合主键为 (医生号, 病人号) 亦判满分！）'
    },
    {
      id: 'er_library', dbKey: 'library', badge: 'C卷 · 简答 #10 图书馆借阅',
      title: '图书馆借阅 ER 图（读者 M:N 图书，联系「借阅」含借书日期、还书日期）',
      tableCount: 3,
      relChecks: [
        { id: 'l1', label: '「借阅」(M:N) 怎么转？', opts: ['单独拆出第 3 张表「借阅」', '把书号塞进读者表'], ans: 0 }
      ],
      tables: [
        { name: '读者', cols: [{ k: '读者号', expect: 'pk' }, { k: '姓名', expect: 'normal' }, { k: '类型', expect: 'normal' }] },
        { name: '图书', cols: [{ k: '书号', expect: 'pk' }, { k: '书名', expect: 'normal' }, { k: '作者', expect: 'normal' }] },
        { name: '借阅(M:N拆出)', cols: [{ k: '读者号', expect: 'pkfk' }, { k: '书号', expect: 'pkfk' }, { k: '借书日期', expect: 'pk', altExpect: 'normal' }, { k: '还书日期', expect: 'normal' }] }
      ],
      standardAnswer: '1. 读者(读者号 [PK], 姓名, 类型)\n2. 图书(书号 [PK], 书名, 作者)\n3. 借阅(读者号 [FK→读者], 书号 [FK→图书], 借书日期 [复合PK], 还书日期)\n（注：借书日期标 PK 或普通列均满分！）'
    }
  ];

  function renderErTrainerLab(stage, api) {
    var isSol = function (cid) { return !!(api.isSolved && api.isSolved('erTrainer', cid)); };
    var cur = ER_CASES[activeErIdx] || ER_CASES[0];
    if (!erStates[cur.id]) erStates[cur.id] = { countPick: null, relPicks: {}, roles: {}, checked: false };
    var st = erStates[cur.id];
    var doneN = ER_CASES.filter(function (c) { return isSol(c.id); }).length;

    var pgCourse = (window.ExamSprint.courses || []).find(function (c) { return c.id === 'pg-2026'; });
    var svgMarkup = (pgCourse && pgCourse.erDiagrams && pgCourse.erDiagrams[cur.id]) || '';

    function roleOf(ti, ci) { return st.roles[ti + ':' + ci] || 'normal'; }
    function isColMatch(col, r) { return r === col.expect || (col.altExpect && r === col.altExpect); }

    // 实时拼装考卷格式预览
    var liveLines = cur.tables.map(function (tb, ti) {
      return (ti + 1) + '. ' + tb.name + '(' + tb.cols.map(function (col, ci) {
        return col.k + ROLE_META[roleOf(ti, ci)].suffix;
      }).join(', ') + ')';
    }).join('\n');

    var cntOk = st.countPick === cur.tableCount;
    var relOk = cur.relChecks.every(function (rc) { return st.relPicks[rc.id] === rc.ans; });
    var colTotal = 0, colRight = 0;
    cur.tables.forEach(function (tb, ti) {
      tb.cols.forEach(function (col, ci) { colTotal++; if (isColMatch(col, roleOf(ti, ci))) colRight++; });
    });
    var allOk = cntOk && relOk && colRight === colTotal;

    stage.innerHTML =
      '<div class="card">' +
        '<div class="section-title"><span>🗺️ 3 套必考 ER 图可视化 PK/FK 拼表实训</span><span class="badge ' + (doneN === 3 ? 'badge-ok' : 'badge-warn') + '">已通关 ' + doneN + '/3</span></div>' +
        '<div class="pill-tabs" style="margin-bottom:10px;">' + ER_CASES.map(function (c, i) {
          var ok = isSol(c.id);
          return '<button type="button" class="pill-tab ' + (i === activeErIdx ? 'active' : '') + (ok ? ' done' : '') + '" data-er-i="' + i + '">' + (ok ? '✓ ' : '') + esc(c.badge) + '</button>';
        }).join('') + '</div>' +
        (svgMarkup ? '<div class="diagram-box" data-zoomable-svg="1" data-svg-title="' + esc(cur.title) + '" style="margin-bottom:12px;"><div class="diagram-svg-wrap">' + svgMarkup + '</div></div>' : '') +

        '<div class="pg-er-step">' +
          '<div class="pg-er-step-q">① 决定表数量 &amp; 联系去向（1:N 不建新表，M:N 必拆新表）：</div>' +
          '<div class="btn-row" style="margin:6px 0 8px;">' + [2, 3, 4, 5].map(function (n) {
            var cls = 'btn btn-sm ' + (st.checked && n === cur.tableCount ? 'btn-success' : (st.countPick === n ? 'btn-primary' : 'btn-outline'));
            return '<button type="button" class="' + cls + '" data-er-n="' + n + '">' + n + ' 张表</button>';
          }).join('') + '</div>' +
          cur.relChecks.map(function (rc) {
            var pk = st.relPicks[rc.id];
            return '<div style="margin-top:8px;"><div style="font-size:13px;font-weight:600;margin-bottom:4px;">' + esc(rc.label) + '</div><div class="btn-row" style="margin:0;">' +
              rc.opts.map(function (op, oi) {
                var cls = 'btn btn-sm ' + (st.checked ? (oi === rc.ans ? 'btn-success' : (oi === pk ? 'btn-outline' : 'btn-outline')) : (oi === pk ? 'btn-primary' : 'btn-outline'));
                return '<button type="button" class="' + cls + '" data-er-rel="' + rc.id + '" data-er-ro="' + oi + '">' + (st.checked && oi === rc.ans ? '✓ ' : '') + esc(op) + '</button>';
              }).join('') + '</div></div>';
          }).join('') +
        '</div>' +

        '<div class="pg-er-step">' +
          '<div class="pg-er-step-q">② 亲手给每张表的字段打标签（<strong>点击字段胶囊循环切换</strong>：普通列 → <code>🔑 PK</code> → <code>🔗 FK</code> → <code>🔑🔗 复合PK/FK</code>）：</div>' +
          '<div class="pg-er-tbl-grid">' + cur.tables.map(function (tb, ti) {
            return '<div class="pg-er-tbl-card"><div class="pg-er-tbl-name">' + (ti + 1) + '. ' + esc(tb.name) + '</div><div class="pg-er-col-row">' +
              tb.cols.map(function (col, ci) {
                var r = roleOf(ti, ci), rm = ROLE_META[r];
                var chkCls = st.checked ? (isColMatch(col, r) ? ' chk-ok' : ' chk-bad') : '';
                return '<button type="button" class="pg-er-col-btn ' + rm.cls + chkCls + '" data-er-t="' + ti + '" data-er-c="' + ci + '">' +
                  '<span>' + esc(col.k) + '</span>' + (rm.tag ? '<i class="pg-er-role-tag">' + rm.tag + '</i>' : '') +
                '</button>';
              }).join('') + '</div></div>';
          }).join('') + '</div>' +
          '<div style="margin-top:10px;font-size:12.2px;font-weight:700;color:var(--color-muted);">📝 实时生成的考卷作答预览：</div>' +
          '<pre class="code-block" style="margin:4px 0 0;font-size:12.3px;white-space:pre-wrap;">' + esc(liveLines) + '</pre>' +
        '</div>' +

        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-er-chk">✅ 批改我的关系模式</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-er-reset">↺ 清空重标</button>' +
          '<button type="button" class="btn btn-soft btn-sm" id="btn-er-sb" data-select-lab="sandbox">▶️ 送进多库沙盒跑 SQL</button>' +
        '</div>' +

        (st.checked ? (
          '<div class="callout ' + (allOk ? 'exam' : 'trap') + '" style="margin-top:10px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<div class="callout-title" style="margin:0;">' + (allOk ? '🎉 表数、联系拆法与全部 PK/FK 标注 100% 满分！' : '🔎 已核对：表数' + (cntOk ? '✓' : '✗') + ' · 联系去向' + (relOk ? '✓' : '✗') + ' · 字段标注 ' + colRight + '/' + colTotal + '（红框处请再点切角色）') + '</div>' +
              '<button type="button" class="mini-btn" id="btn-er-cp">📋 复制标准答案</button>' +
            '</div>' +
            '<pre class="code-block" style="margin:8px 0 0;font-size:12.6px;white-space:pre-wrap;">' + esc(cur.standardAnswer) + '</pre>' +
            (allOk && activeErIdx < 2 ? '<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" id="btn-er-nx">练下一张 ER 图 →</button></div>' : '') +
          '</div>'
        ) : '') +
      '</div>';

    stage.querySelectorAll('[data-er-i]').forEach(function (b) { b.onclick = function () { activeErIdx = Number(b.getAttribute('data-er-i')); renderErTrainerLab(stage, api); }; });
    stage.querySelectorAll('[data-er-n]').forEach(function (b) { b.onclick = function () { st.countPick = Number(b.getAttribute('data-er-n')); st.checked = false; renderErTrainerLab(stage, api); }; });
    stage.querySelectorAll('[data-er-rel]').forEach(function (b) { b.onclick = function () { st.relPicks[b.getAttribute('data-er-rel')] = Number(b.getAttribute('data-er-ro')); st.checked = false; renderErTrainerLab(stage, api); }; });
    stage.querySelectorAll('[data-er-t]').forEach(function (b) {
      b.onclick = function () {
        var key = b.getAttribute('data-er-t') + ':' + b.getAttribute('data-er-c');
        var nextR = ROLE_CYCLE[(ROLE_CYCLE.indexOf(st.roles[key] || 'normal') + 1) % ROLE_CYCLE.length];
        st.roles[key] = nextR;
        st.checked = false;
        renderErTrainerLab(stage, api);
      };
    });
    document.getElementById('btn-er-reset').onclick = function () { erStates[cur.id] = { countPick: null, relPicks: {}, roles: {}, checked: false }; renderErTrainerLab(stage, api); };
    document.getElementById('btn-er-chk').onclick = function () {
      if (st.countPick == null || cur.relChecks.some(function (rc) { return st.relPicks[rc.id] === undefined; })) {
        api.showToast('请先选完第 ① 步的表数量和联系拆法再批改哦！');
        return;
      }
      st.checked = true;
      var okNow = st.countPick === cur.tableCount &&
        cur.relChecks.every(function (rc) { return st.relPicks[rc.id] === rc.ans; }) &&
        cur.tables.every(function (tb, ti) { return tb.cols.every(function (col, ci) { return isColMatch(col, roleOf(ti, ci)); }); });
      api.recordResult('erTrainer', okNow);
      if (okNow && api.markSolved) api.markSolved('erTrainer', cur.id, 3);
      renderErTrainerLab(stage, api);
    };
    document.getElementById('btn-er-sb').onclick = function () { activeSandboxDb = cur.dbKey; lastPgSbSql = SANDBOX_SPECS[cur.dbKey].presets[0].sql; };
    var cpB = document.getElementById('btn-er-cp'); if (cpB) cpB.onclick = function () { copyToClipboard(cur.standardAnswer, api, '已复制 ER 关系模式满分答案'); };
    var nxB = document.getElementById('btn-er-nx'); if (nxB) nxB.onclick = function () { activeErIdx = (activeErIdx + 1) % 3; renderErTrainerLab(stage, api); };
  }

  // ================= 视图 4：⚡ 多库自由 PostgreSQL 沙盒 =================
  var activeSandboxDb = 'bookstore', showSbRawData = false;
  var SANDBOX_SPECS = {
    bookstore: {
      label: '📚 A卷·网上书店库',
      presets: [
        { label: '看 4 张原始表', sql: 'SELECT * FROM customer;\nSELECT * FROM book;\nSELECT * FROM orders;\nSELECT * FROM order_item;' },
        { label: 'LEFT JOIN 含0', sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total), 0) AS 总消费\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY 总消费 DESC;' },
        { label: 'UPDATE+RETURNING', sql: "UPDATE book SET price = ROUND(price * 1.1, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING book_name, price;" },
        { label: '验证 NULL 陷阱', sql: 'SELECT NULL = NULL AS 等号比NULL, NULL IS NULL AS IS_NULL判空, COUNT(*) AS 全行数, COUNT(o.order_id) AS 非空订单数\nFROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id;' }
      ]
    },
    hospital: {
      label: '🏥 B卷·医院门诊库',
      presets: [
        { label: '看医院 3 张表', sql: 'SELECT * FROM doctor;\nSELECT * FROM patient;\nSELECT * FROM visit;' },
        { label: '医生接诊人次(含0)', sql: 'SELECT d.doc_name, d.dept, COUNT(v.pat_id) AS visit_count\nFROM doctor d\nLEFT JOIN visit v ON d.doc_id = v.doc_id\nGROUP BY d.doc_id, d.doc_name, d.dept\nORDER BY visit_count DESC;' },
        { label: '三表连查门诊明细', sql: 'SELECT v.visit_date, d.doc_name, d.dept, p.pat_name, v.diagnosis\nFROM visit v\nJOIN doctor d ON v.doc_id = d.doc_id\nJOIN patient p ON v.pat_id = p.pat_id\nORDER BY v.visit_date;' }
      ]
    },
    library: {
      label: '🏛️ C卷·图书馆借阅库',
      presets: [
        { label: '看图书馆 3 张表', sql: 'SELECT * FROM reader;\nSELECT * FROM lib_book;\nSELECT * FROM borrow;' },
        { label: '查未归还(IS NULL!)', sql: 'SELECT r.reader_name, b.book_name, br.borrow_date\nFROM borrow br\nJOIN reader r ON br.reader_id = r.reader_id\nJOIN lib_book b ON br.book_id = b.book_id\nWHERE br.return_date IS NULL;' },
        { label: '读者借书数(含0)', sql: 'SELECT r.reader_name, r.reader_type, COUNT(br.book_id) AS borrow_count\nFROM reader r\nLEFT JOIN borrow br ON r.reader_id = br.reader_id\nGROUP BY r.reader_id, r.reader_name, r.reader_type\nORDER BY borrow_count DESC;' }
      ]
    }
  };
  var lastPgSbSql = SANDBOX_SPECS.bookstore.presets[0].sql;

  function renderPgSandbox(stage, api) {
    if (window.ExamSprint.pendingSnippet) {
      activeSandboxDb = 'bookstore';
      lastPgSbSql = window.ExamSprint.pendingSnippet;
      window.ExamSprint.pendingSnippet = null;
    }
    var spec = SANDBOX_SPECS[activeSandboxDb] || SANDBOX_SPECS.bookstore;
    var cards = SCHEMA_CARDS.filter(function (t) {
      return activeSandboxDb === 'bookstore' ? (t.db === 'bookstore' && ['customer', 'book', 'orders', 'order_item'].indexOf(t.id) >= 0) : t.db === activeSandboxDb;
    });

    stage.innerHTML =
      '<div class="py-status-bar"><span id="pgsb-status">' + (pgStatus === 'ready' ? '🟢 真 PG 16 已就绪（当前：' + spec.label + '）' : '🗄️ 多库 PG 沙盒（支持 A书店 / B医院 / C图书馆 真机测试）') + '</span></div>' +
      '<div class="card">' +
        '<div class="section-title"><span>⚡ 多库自由 PostgreSQL 沙盒</span><span class="badge">真 PG 16</span></div>' +
        '<div class="pill-tabs" style="margin-bottom:10px;">' + Object.keys(SANDBOX_SPECS).map(function (k) {
          return '<button type="button" class="pill-tab ' + (k === activeSandboxDb ? 'active' : '') + '" data-sb-db="' + k + '">' + esc(SANDBOX_SPECS[k].label) + '</button>';
        }).join('') + '</div>' +
        '<div class="pg-schema-box"><div class="pg-schema-head"><span>📌 预置表结构（点列名插入）</span><button type="button" class="mini-btn' + (showSbRawData ? ' is-done' : '') + '" id="btn-sb-raw">' + (showSbRawData ? '🙈 收起数据' : '📊 看表数据') + '</button></div>' +
          renderSchemaCardsHtml(cards, true, showSbRawData) + '</div>' +
        '<div class="btn-row" style="margin:0 0 8px;">' +
          spec.presets.map(function (p, i) { return '<button type="button" class="btn btn-outline btn-sm" data-pgsb="' + i + '">' + esc(p.label) + '</button>'; }).join('') +
          '<button type="button" class="mini-btn" id="btn-sb-fmt" style="margin-left:auto;">✨ 格式化</button>' +
        '</div>' +
        renderQuickChipBarHtml() +
        '<div class="py-editor-wrap"><textarea id="pgsb-editor" class="code-editor" aria-label="PG沙盒编辑器" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">' + esc(lastPgSbSql) + '</textarea></div>' +
        '<div class="btn-row"><button type="button" class="btn btn-primary" id="btn-pgsb-run">▶️ 执行 SQL (Ctrl+Enter)</button></div>' +
        '<div id="pgsb-out" class="mt-12"></div>' +
      '</div>';

    var ed = document.getElementById('pgsb-editor');
    attachPgEditorAssist(ed, { dbKey: activeSandboxDb, onChange: function (v) { lastPgSbSql = v; }, onRun: function () { document.getElementById('btn-pgsb-run').click(); } });
    bindQuickChipBar(stage, ed, function (v) { lastPgSbSql = v; });
    bindColChips(stage, ed, function (v) { lastPgSbSql = v; });

    stage.querySelectorAll('[data-sb-db]').forEach(function (b) {
      b.onclick = function () { var nk = b.getAttribute('data-sb-db'); if (nk !== activeSandboxDb) { activeSandboxDb = nk; lastPgSbSql = SANDBOX_SPECS[nk].presets[0].sql; renderPgSandbox(stage, api); } };
    });
    document.getElementById('btn-sb-raw').onclick = function () { showSbRawData = !showSbRawData; renderPgSandbox(stage, api); };
    document.getElementById('btn-sb-fmt').onclick = function () { ed.value = formatSqlCode(ed.value); lastPgSbSql = ed.value; api.showToast('✨ 已格式化 SQL'); };
    stage.querySelectorAll('[data-pgsb]').forEach(function (b) { b.onclick = function () { ed.value = spec.presets[Number(b.getAttribute('data-pgsb'))].sql; lastPgSbSql = ed.value; }; });
    document.getElementById('btn-pgsb-run').onclick = async function () {
      var out = document.getElementById('pgsb-out');
      out.innerHTML = '<div class="py-console">⏳ 正在执行 PostgreSQL…</div>';
      try {
        var r = await runPgSql(ed.value, null, function (t) { var s = document.getElementById('pgsb-status'); if (s) s.textContent = t; }, activeSandboxDb, false);
        out.innerHTML = renderResultTables(r.results, '📊 执行结果') || '<div class="callout exam">✅ SQL 执行成功！</div>';
      } catch (err) {
        var m = (err && err.message) || String(err);
        out.innerHTML = '<div class="py-console err">❌ PostgreSQL 报错：\n' + esc(m) + '</div>' + explainPgError(m, ed.value);
      }
    };
  }

  // 对外暴露供 Cmd/Ctrl+K 搜索与 19 大考点核对表精准直达任意 SQL 题
  window.ExamSprint.pgLab = {
    selectProblem: function (pid) {
      var n = Number(pid);
      if (SQL_PROBLEMS.some(function (p) { return p.id === n; })) {
        activeSqlId = n;
        activeCat = '全部';
        onlyUnsolvedPg = false;
        onlyStarredPg = false;
      }
    },
    getSearchItems: function () {
      return SQL_PROBLEMS.map(function (p) {
        return {
          id: p.id,
          title: p.title,
          sub: p.cat + ' · ' + p.prompt.slice(0, 36) + (p.prompt.length > 36 ? '…' : ''),
          hay: '第' + p.id + '题 #' + p.id + ' ' + p.title + ' ' + p.cat + ' ' + p.prompt + ' ' + p.hint + ' ' + p.solution
        };
      });
    }
  };

  window.ExamSprint.registerLabs('pg-2026', {
    sqlFlowWidget: sqlFlowWidget,
    joinSimWidget: joinSimWidget,
    isolationSimWidget: isolationSimWidget,
    sql30: renderSql30Lab,
    sqlPatterns: renderSqlPatternsLab,
    erTrainer: renderErTrainerLab,
    sandbox: renderPgSandbox
  });
})();
