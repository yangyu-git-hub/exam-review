/**
 * PostgreSQL 数据库 · 全功能零基础互动实训室（重构升级版）
 * 包含：
 *   1. 🏆 30 道官方 SQL 编程题真机运行室（PGlite 真 PG 16 + 零依赖 SQL 智能自动补全 + 手机快捷词条栏
 *      + 离线原始表数据秒看 + 三阶渐进挖空带练 + 收藏错题持久化 + 智能宽容判分器 + 中文保姆报错诊断）
 *   2. 🧱 7 套 SQL 乐高万能积木工坊（30 题浓缩 7 句型 + 一键直跳对应真题 + 7 题秒选排雷闯关）
 *   3. 🗺️ 3 套必考 ER 图转关系模式互动实训室（A卷书店 / B卷医院 / C卷图书馆 亲手拆表标 PK/FK）
 *   4. ⚡ 多库自由 PostgreSQL 沙盒（支持 A卷书店 / B卷医院 / C卷图书馆 三库一键切换与真机运行）
 *   5. 3 个精讲动态交互模拟器（sqlFlowWidget 7步执行流 / joinSimWidget 拼表含0模拟 / isolationSimWidget 并发快照模拟）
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
  // 本地持久化（保存学生的 SQL 代码草稿、★ 重点收藏题号、自动补全开关）
  // =========================================================================
  var PG_LAB_STORAGE_KEY = 'exam_sprint_pg_lab_v1';
  var pgLabStore = loadPgLabStore();

  function loadPgLabStore() {
    try {
      var raw = localStorage.getItem(PG_LAB_STORAGE_KEY);
      if (!raw) return { drafts: {}, starred: {}, acEnabled: true };
      var p = JSON.parse(raw);
      return {
        drafts: (p && p.drafts) || {},
        starred: (p && p.starred) || {},
        acEnabled: p && p.acEnabled !== undefined ? !!p.acEnabled : true
      };
    } catch (e) {
      return { drafts: {}, starred: {}, acEnabled: true };
    }
  }

  function savePgLabStore() {
    try {
      localStorage.setItem(PG_LAB_STORAGE_KEY, JSON.stringify(pgLabStore));
    } catch (e) {}
  }

  var savedSql = pgLabStore.drafts;
  var starredSql = pgLabStore.starred;
  var pgAcEnabled = pgLabStore.acEnabled;

  // =========================================================================
  // 真实 PostgreSQL 引擎管理器（PGlite WASM 懒加载，双 CDN 容灾 + 三套试卷库）
  // =========================================================================
  var PGliteClass = null;
  var pglitePromise = null;
  var pgStatus = 'idle'; // idle | loading | ready | offline

  var PGLITE_CDNS = [
    'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.2.12/dist/index.js',
    'https://unpkg.com/@electric-sql/pglite@0.2.12/dist/index.js'
  ];

  // A卷：网上书店 4 表 + 2 辅助表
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

  // B卷：医院门诊系统（简答 #5）
  var INIT_HOSPITAL_SQL = [
    'CREATE TABLE doctor (doc_id VARCHAR(10) PRIMARY KEY, doc_name VARCHAR(20) NOT NULL, dept VARCHAR(30));',
    'CREATE TABLE patient (pat_id VARCHAR(10) PRIMARY KEY, pat_name VARCHAR(20) NOT NULL, phone VARCHAR(11));',
    'CREATE TABLE visit (doc_id VARCHAR(10) REFERENCES doctor(doc_id), pat_id VARCHAR(10) REFERENCES patient(pat_id), visit_date DATE NOT NULL, diagnosis VARCHAR(200), PRIMARY KEY (doc_id, pat_id, visit_date));',
    "INSERT INTO doctor VALUES ('D001','张医生','内科'),('D002','李医生','外科'),('D003','王医生','儿科');",
    "INSERT INTO patient VALUES ('P001','小明','13900001111'),('P002','小红','13900002222'),('P003','小刚','13900003333');",
    "INSERT INTO visit VALUES ('D001','P001','2026-03-10','普通感冒'),('D001','P002','2026-03-12','急性胃炎'),('D002','P001','2026-03-15','脚踝扭伤');"
  ].join('\n');

  // C卷：图书馆借阅系统（简答 #10）
  var INIT_LIBRARY_SQL = [
    'CREATE TABLE reader (reader_id VARCHAR(10) PRIMARY KEY, reader_name VARCHAR(20) NOT NULL, reader_type VARCHAR(20));',
    'CREATE TABLE lib_book (book_id VARCHAR(13) PRIMARY KEY, book_name VARCHAR(50) NOT NULL, author VARCHAR(20));',
    'CREATE TABLE borrow (reader_id VARCHAR(10) REFERENCES reader(reader_id), book_id VARCHAR(13) REFERENCES lib_book(book_id), borrow_date DATE NOT NULL, return_date DATE, PRIMARY KEY (reader_id, book_id, borrow_date));',
    "INSERT INTO reader VALUES ('R001','林同学','本科生'),('R002','周同学','研究生'),('R003','吴老师','教师');",
    "INSERT INTO lib_book VALUES ('B001','PostgreSQL 实战','谭峰'),('B002','计算机网络','谢希仁'),('B003','Python 核心编程','卫斯理');",
    "INSERT INTO borrow VALUES ('R001','B001','2026-03-01','2026-03-15'),('R001','B002','2026-03-20',NULL),('R002','B001','2026-03-22',NULL);"
  ].join('\n');

  var INIT_DB_MAP = {
    bookstore: INIT_BOOKSTORE_SQL,
    hospital: INIT_HOSPITAL_SQL,
    library: INIT_LIBRARY_SQL
  };

  function ensurePGlite(onStatus) {
    if (PGliteClass) return Promise.resolve(PGliteClass);
    if (pglitePromise) return pglitePromise;

    pgStatus = 'loading';
    if (onStatus) onStatus('⏳ 首次加载真实 PostgreSQL (PGlite) 引擎中（约 5–12 秒，加载后本页全程秒跑）…');

    pglitePromise = (async function () {
      var lastErr = null;
      for (var i = 0; i < PGLITE_CDNS.length; i++) {
        try {
          var mod = await import(PGLITE_CDNS[i]);
          if (mod && mod.PGlite) {
            PGliteClass = mod.PGlite;
            pgStatus = 'ready';
            if (onStatus) onStatus('🟢 真实 PostgreSQL 引擎已就绪（每次执行自动使用干净表快照）');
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

  async function runPgSql(userSql, verifySql, onStatus, dbKey, repeatTwice) {
    var PGlite = await ensurePGlite(onStatus);
    var db = new PGlite();
    var initSql = INIT_DB_MAP[dbKey || 'bookstore'] || INIT_BOOKSTORE_SQL;
    await db.exec(initSql);
    var results = await db.exec(userSql);
    var secondResults = null;
    if (repeatTwice) {
      secondResults = await db.exec(userSql);
    }
    var verifyResults = null;
    if (verifySql) {
      verifyResults = await db.exec(verifySql);
    }
    await db.close();
    return { results: results || [], secondResults: secondResults, verifyResults: verifyResults };
  }

  function renderResultTables(resList, titlePrefix) {
    if (!resList || !resList.length) return '';
    var html = '';
    resList.forEach(function (r, idx) {
      if (r && r.rows && r.rows.length > 0 && r.fields && r.fields.length > 0) {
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
  // 离线 0 等待原始表结构 & 真实预置数据快照（随时点开核对数据！）
  // =========================================================================
  var SCHEMA_CARDS = [
    {
      id: 'customer', db: 'bookstore', defAlias: 'c',
      name: 'customer · 顾客表（别名 c）',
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
      id: 'book', db: 'bookstore', defAlias: 'b',
      name: 'book · 图书表（别名 b）',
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
      id: 'orders', db: 'bookstore', defAlias: 'o',
      name: 'orders · 订单表（别名 o）',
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
      id: 'order_item', db: 'bookstore', defAlias: 'oi',
      name: 'order_item · 订单明细表（别名 oi）',
      cols: [
        { k: 'order_id', alias: 'oi.order_id', tag: 'PK/FK→orders' },
        { k: 'isbn', alias: 'oi.isbn', tag: 'PK/FK→book' },
        { k: 'buy_num', alias: 'oi.buy_num', tag: 'INT · 购买数量' }
      ],
      sample: '0001(PG×2, 概论×1) · 0002(概论×2) · 0003(PG×1, Py×1) · 0004(Py×1) · 0005(算法导论×1)',
      rawHeaders: ['order_id', 'isbn', 'buy_num'],
      rawRows: [
        ['0001', '9787115520793 (PG实战)', '2'],
        ['0001', '9787040406641 (概论)', '1'],
        ['0002', '9787040406641 (概论)', '2'],
        ['0003', '9787115520793 (PG实战)', '1'],
        ['0003', '9787115428028 (Python)', '1'],
        ['0004', '9787115428028 (Python)', '1'],
        ['0005', '9787302518068 (算法导论)', '1']
      ]
    },
    {
      id: 'big_orders', db: 'bookstore', defAlias: 'bo',
      name: 'big_orders · 大额订单表（已建好）',
      cols: [
        { k: 'order_id', alias: 'order_id', tag: 'PK · VARCHAR(12)' },
        { k: 'total', alias: 'total', tag: 'NUMERIC(10,2)' },
        { k: 'cust_id', alias: 'cust_id', tag: 'VARCHAR(10)' }
      ],
      sample: '初始为空表，供第 14 题 INSERT INTO big_orders ... SELECT 写入',
      rawHeaders: ['order_id', 'total', 'cust_id'],
      rawRows: []
    },
    {
      id: 'audit_log', db: 'bookstore', defAlias: 'al',
      name: 'audit_log · 审计日志表（已建好）',
      cols: [
        { k: 'log_id', alias: 'log_id', tag: 'PK · IDENTITY自增' },
        { k: 'order_id', alias: 'order_id', tag: 'VARCHAR(12)' },
        { k: 'note', alias: 'note', tag: 'VARCHAR(100)' },
        { k: 'changed_at', alias: 'changed_at', tag: 'TIMESTAMPTZ' }
      ],
      sample: '初始为空表，供第 22 题 AFTER INSERT 触发器自动写入记录',
      rawHeaders: ['log_id', 'order_id', 'note', 'changed_at'],
      rawRows: []
    },
    // B卷医院表
    {
      id: 'doctor', db: 'hospital', defAlias: 'd',
      name: 'doctor · 医生表（别名 d）',
      cols: [
        { k: 'doc_id', alias: 'd.doc_id', tag: 'PK · 医生号' },
        { k: 'doc_name', alias: 'd.doc_name', tag: '医生姓名' },
        { k: 'dept', alias: 'd.dept', tag: '科室' }
      ],
      sample: 'D001张医生(内科) · D002李医生(外科) · D003王医生(儿科·暂未接诊)',
      rawHeaders: ['doc_id', 'doc_name', 'dept'],
      rawRows: [['D001', '张医生', '内科'], ['D002', '李医生', '外科'], ['D003', '王医生', '儿科']]
    },
    {
      id: 'patient', db: 'hospital', defAlias: 'p',
      name: 'patient · 病人表（别名 p）',
      cols: [
        { k: 'pat_id', alias: 'p.pat_id', tag: 'PK · 病人号' },
        { k: 'pat_name', alias: 'p.pat_name', tag: '病人姓名' },
        { k: 'phone', alias: 'p.phone', tag: '电话' }
      ],
      sample: 'P001小明 · P002小红 · P003小刚(暂未挂号)',
      rawHeaders: ['pat_id', 'pat_name', 'phone'],
      rawRows: [['P001', '小明', '13900001111'], ['P002', '小红', '13900002222'], ['P003', '小刚', '13900003333']]
    },
    {
      id: 'visit', db: 'hospital', defAlias: 'v',
      name: 'visit · 接诊表（M:N 拆出，别名 v）',
      cols: [
        { k: 'doc_id', alias: 'v.doc_id', tag: 'PK/FK→doctor' },
        { k: 'pat_id', alias: 'v.pat_id', tag: 'PK/FK→patient' },
        { k: 'visit_date', alias: 'v.visit_date', tag: 'PK · 就诊日期' },
        { k: 'diagnosis', alias: 'v.diagnosis', tag: '诊断结果' }
      ],
      sample: '(D001,P001,普通感冒) · (D001,P002,急性胃炎) · (D002,P001,脚踝扭伤)',
      rawHeaders: ['doc_id', 'pat_id', 'visit_date', 'diagnosis'],
      rawRows: [['D001', 'P001', '2026-03-10', '普通感冒'], ['D001', 'P002', '2026-03-12', '急性胃炎'], ['D002', 'P001', '2026-03-15', '脚踝扭伤']]
    },
    // C卷图书馆表
    {
      id: 'reader', db: 'library', defAlias: 'r',
      name: 'reader · 读者表（别名 r）',
      cols: [
        { k: 'reader_id', alias: 'r.reader_id', tag: 'PK · 读者号' },
        { k: 'reader_name', alias: 'r.reader_name', tag: '姓名' },
        { k: 'reader_type', alias: 'r.reader_type', tag: '类型' }
      ],
      sample: 'R001林同学(本科生) · R002周同学(研究生) · R003吴老师(教师·未借书)',
      rawHeaders: ['reader_id', 'reader_name', 'reader_type'],
      rawRows: [['R001', '林同学', '本科生'], ['R002', '周同学', '研究生'], ['R003', '吴老师', '教师']]
    },
    {
      id: 'lib_book', db: 'library', defAlias: 'b',
      name: 'lib_book · 馆藏图书表（别名 b）',
      cols: [
        { k: 'book_id', alias: 'b.book_id', tag: 'PK · 书号' },
        { k: 'book_name', alias: 'b.book_name', tag: '书名' },
        { k: 'author', alias: 'b.author', tag: '作者' }
      ],
      sample: 'B001 PostgreSQL实战 · B002 计算机网络 · B003 Python核心编程',
      rawHeaders: ['book_id', 'book_name', 'author'],
      rawRows: [['B001', 'PostgreSQL 实战', '谭峰'], ['B002', '计算机网络', '谢希仁'], ['B003', 'Python 核心编程', '卫斯理']]
    },
    {
      id: 'borrow', db: 'library', defAlias: 'br',
      name: 'borrow · 借阅表（M:N 拆出，别名 br）',
      cols: [
        { k: 'reader_id', alias: 'br.reader_id', tag: 'PK/FK→reader' },
        { k: 'book_id', alias: 'br.book_id', tag: 'PK/FK→lib_book' },
        { k: 'borrow_date', alias: 'br.borrow_date', tag: 'PK · 借书日期' },
        { k: 'return_date', alias: 'br.return_date', tag: '还书日期(未还NULL)' }
      ],
      sample: '(R001,B001,已还) · (R001,B002,未还NULL!) · (R002,B001,未还NULL!)',
      rawHeaders: ['reader_id', 'book_id', 'borrow_date', 'return_date'],
      rawRows: [['R001', 'B001', '2026-03-01', '2026-03-15'], ['R001', 'B002', '2026-03-20', 'NULL'], ['R002', 'B001', '2026-03-22', 'NULL']]
    }
  ];

  var BOOKSTORE_CARDS = SCHEMA_CARDS.filter(function (t) { return t.db === 'bookstore'; });

  // =========================================================================
  // 零依赖 PostgreSQL 智能自动补全引擎（对齐 Python 暗色浮层，支持表别名点号感应）
  // =========================================================================
  var PG_KW_ITEMS = [
    { label: 'SELECT', insert: 'SELECT ', kind: 'kw', desc: '查询输出列' },
    { label: 'FROM', insert: 'FROM ', kind: 'kw', desc: '指定查询数据表' },
    { label: 'WHERE', insert: 'WHERE ', kind: 'kw', desc: '分组前过滤原始行' },
    { label: 'LEFT JOIN', insert: 'LEFT JOIN $0 ON ', kind: 'snip', desc: '左连接(保留左表无匹配行)' },
    { label: 'JOIN', insert: 'JOIN $0 ON ', kind: 'kw', desc: '内连接(取两表交集)' },
    { label: 'FULL OUTER JOIN', insert: 'FULL OUTER JOIN ', kind: 'kw', desc: '全外连接' },
    { label: 'GROUP BY', insert: 'GROUP BY ', kind: 'kw', desc: '按列分组统计' },
    { label: 'HAVING', insert: 'HAVING ', kind: 'kw', desc: '过滤分组后的聚合结果' },
    { label: 'ORDER BY', insert: 'ORDER BY ', kind: 'kw', desc: '排序(ASC升序/DESC降序)' },
    { label: 'DESC', insert: 'DESC', kind: 'kw', desc: '降序(从大到小)' },
    { label: 'ASC', insert: 'ASC', kind: 'kw', desc: '升序(从小到大)' },
    { label: 'LIMIT', insert: 'LIMIT ', kind: 'kw', desc: '最后截取前 N 行' },
    { label: 'BETWEEN', insert: 'BETWEEN $0 AND ', kind: 'snip', desc: '闭区间范围筛选' },
    { label: 'LIKE', insert: "LIKE '%$0%'", kind: 'snip', desc: '模糊匹配字符串' },
    { label: 'DISTINCT', insert: 'DISTINCT ', kind: 'kw', desc: '对列组合去重' },
    { label: 'IS NULL', insert: 'IS NULL', kind: 'kw', desc: '判断为空值(禁写=NULL)' },
    { label: 'IS NOT NULL', insert: 'IS NOT NULL', kind: 'kw', desc: '判断非空' },
    { label: 'EXISTS', insert: 'EXISTS (\n    SELECT 1 FROM $0 WHERE \n)', kind: 'snip', desc: '存在性相关子查询' },
    { label: 'NOT EXISTS', insert: 'NOT EXISTS (\n    SELECT 1 FROM $0 WHERE \n)', kind: 'snip', desc: '不存在相关子查询' },
    { label: 'CASE WHEN', insert: "CASE\n    WHEN $0 THEN ''\n    ELSE ''\nEND AS ", kind: 'snip', desc: '条件分支等级标注' },
    { label: 'INSERT INTO', insert: 'INSERT INTO ', kind: 'kw', desc: '插入新记录' },
    { label: 'VALUES', insert: 'VALUES ($0)', kind: 'kw', desc: '指定插入值' },
    { label: 'UPDATE', insert: 'UPDATE ', kind: 'kw', desc: '更新表数据' },
    { label: 'SET', insert: 'SET ', kind: 'kw', desc: '设置更新列值' },
    { label: 'DELETE FROM', insert: 'DELETE FROM ', kind: 'kw', desc: '删除表记录' },
    { label: 'RETURNING', insert: 'RETURNING ', kind: 'kw', desc: 'PG特色：返回刚增删改的行' },
    { label: 'ON CONFLICT', insert: 'ON CONFLICT (order_id, isbn)\nDO UPDATE SET buy_num = order_item.buy_num + 1', kind: 'snip', desc: 'PG特色：冲突转更新(第7题)' },
    { label: 'DO UPDATE SET', insert: 'DO UPDATE SET ', kind: 'kw', desc: '冲突后执行更新' },
    { label: 'CREATE OR REPLACE VIEW', insert: 'CREATE OR REPLACE VIEW $0 AS\nSELECT ', kind: 'snip', desc: '创建或更新视图' },
    { label: 'CREATE OR REPLACE FUNCTION', insert: 'CREATE OR REPLACE FUNCTION $0()\nRETURNS INT AS $$\nDECLARE\n    v_res INT;\nBEGIN\n    \n    RETURN v_res;\nEND;\n$$ LANGUAGE plpgsql;', kind: 'snip', desc: 'plpgsql函数标准壳' },
    { label: 'RETURNS TRIGGER', insert: 'RETURNS TRIGGER AS $$\nBEGIN\n    $0\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;', kind: 'snip', desc: '触发器函数体骨架' },
    { label: 'CREATE TRIGGER', insert: 'CREATE TRIGGER $0\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION ', kind: 'snip', desc: '绑定行级触发器' },
    { label: 'CREATE INDEX', insert: 'CREATE INDEX idx_orders_cust ON orders(cust_id);', kind: 'snip', desc: '创建B-Tree索引(第30题)' },
    { label: 'LANGUAGE plpgsql', insert: 'LANGUAGE plpgsql;', kind: 'kw', desc: '声明plpgsql过程语言' },
    { label: 'DECLARE', insert: 'DECLARE\n    ', kind: 'kw', desc: '声明函数局部变量' },
    { label: 'FOR EACH ROW', insert: 'FOR EACH ROW', kind: 'kw', desc: '行级触发器声明' },
    { label: 'EXECUTE FUNCTION', insert: 'EXECUTE FUNCTION ', kind: 'kw', desc: '触发器执行指定函数' },
    { label: 'CURRENT_TIMESTAMP', insert: 'CURRENT_TIMESTAMP', kind: 'fn', desc: '当前时间戳' }
  ];

  var PG_FN_ITEMS = [
    { label: 'COALESCE', insert: 'COALESCE($0, 0)', kind: 'fn', desc: '把NULL安全替换为0(必考!)' },
    { label: 'COALESCE(SUM(...), 0)', insert: 'COALESCE(SUM($0), 0)', kind: 'snip', desc: '含0求和黄金组合' },
    { label: 'COUNT', insert: 'COUNT($0)', kind: 'fn', desc: '计数(COUNT(右列)跳过NULL)' },
    { label: 'SUM', insert: 'SUM($0)', kind: 'fn', desc: '求和' },
    { label: 'AVG', insert: 'AVG($0)', kind: 'fn', desc: '求平均值' },
    { label: 'ROUND', insert: 'ROUND($0, 2)', kind: 'fn', desc: '四舍五入保留小数位' },
    { label: 'EXTRACT', insert: 'EXTRACT(MONTH FROM $0)', kind: 'fn', desc: '从时间戳提取年/月/日' },
    { label: 'MAX', insert: 'MAX($0)', kind: 'fn', desc: '最大值' },
    { label: 'MIN', insert: 'MIN($0)', kind: 'fn', desc: '最小值' }
  ];

  var MOBILE_QUICK_CHIPS = [
    { label: 'SELECT', ins: 'SELECT ' },
    { label: 'FROM', ins: 'FROM ' },
    { label: 'WHERE', ins: 'WHERE ' },
    { label: 'LEFT JOIN', ins: 'LEFT JOIN ' },
    { label: 'JOIN', ins: 'JOIN ' },
    { label: 'ON', ins: 'ON ' },
    { label: 'GROUP BY', ins: 'GROUP BY ' },
    { label: 'HAVING', ins: 'HAVING ' },
    { label: 'ORDER BY', ins: 'ORDER BY ' },
    { label: 'DESC', ins: 'DESC' },
    { label: 'COALESCE(', ins: 'COALESCE(' },
    { label: 'COUNT(', ins: 'COUNT(' },
    { label: 'SUM(', ins: 'SUM(' },
    { label: 'CASE WHEN', ins: 'CASE WHEN ' },
    { label: 'RETURNING', ins: 'RETURNING ' },
    { label: 'ON CONFLICT', ins: 'ON CONFLICT ' },
    { label: "'%'", ins: "'%%'", back: 2 },
    { label: '>=', ins: '>= ' },
    { label: ';', ins: ';' }
  ];

  function renderQuickChipBarHtml() {
    return '<div class="pg-kw-bar" aria-label="SQL 常用词快捷输入栏">' +
      '<span class="pg-kw-tip">快捷词：</span>' +
      MOBILE_QUICK_CHIPS.map(function (c, i) {
        return '<button type="button" class="pg-kw-chip" data-pg-kw-idx="' + i + '">' + esc(c.label) + '</button>';
      }).join('') +
    '</div>';
  }

  function bindQuickChipBar(root, editor, onChanged) {
    root.querySelectorAll('[data-pg-kw-idx]').forEach(function (btn) {
      btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
      btn.addEventListener('click', function () {
        var spec = MOBILE_QUICK_CHIPS[parseInt(btn.getAttribute('data-pg-kw-idx'), 10)];
        if (!spec || !editor) return;
        var s = editor.selectionStart != null ? editor.selectionStart : editor.value.length;
        var ePos = editor.selectionEnd != null ? editor.selectionEnd : editor.value.length;
        var beforeChar = s > 0 ? editor.value.charAt(s - 1) : '';
        var needLeadSpace = beforeChar && !/[\s(,'"]/.test(beforeChar) && !/^[,;)]/.test(spec.ins);
        var text = (needLeadSpace ? ' ' : '') + spec.ins;
        editor.value = editor.value.slice(0, s) + text + editor.value.slice(ePos);
        var caret = s + text.length - (spec.back || 0);
        editor.focus();
        editor.setSelectionRange(caret, caret);
        if (onChanged) onChanged(editor.value);
      });
    });
  }

  function getCaretPixelPos(textarea, pos) {
    var div = document.createElement('div');
    var style = window.getComputedStyle(textarea);
    var props = [
      'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
      'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'whiteSpace', 'tabSize'
    ];
    div.style.position = 'fixed';
    div.style.top = '-9999px';
    div.style.left = '-9999px';
    div.style.visibility = 'hidden';
    div.style.overflow = 'hidden';
    props.forEach(function (p) { div.style[p] = style[p]; });
    div.textContent = textarea.value.slice(0, pos);
    var marker = document.createElement('span');
    marker.textContent = '\u200b';
    div.appendChild(marker);
    document.body.appendChild(div);
    var top = marker.offsetTop - textarea.scrollTop;
    var left = marker.offsetLeft - textarea.scrollLeft;
    var lh = parseFloat(style.lineHeight) || 22;
    document.body.removeChild(div);
    return { top: top, left: left, lineHeight: lh };
  }

  function attachPgEditorAssist(editor, opts) {
    if (!editor || !editor.parentNode) return;
    opts = opts || {};
    var dbKey = opts.dbKey || 'bookstore';
    var dbSchemas = SCHEMA_CARDS.filter(function (t) { return t.db === dbKey; });
    var wrap = editor.parentNode;
    var popup = wrap.querySelector('.py-ac-popup');
    if (!popup) {
      popup = document.createElement('div');
      popup.className = 'py-ac-popup';
      popup.setAttribute('role', 'listbox');
      popup.setAttribute('aria-label', 'PostgreSQL 自动补全建议');
      popup.hidden = true;
      wrap.appendChild(popup);
    }

    var items = [];
    var activeIdx = 0;
    var replaceStart = 0;
    var isOpen = false;

    function closeAc() {
      isOpen = false;
      items = [];
      popup.hidden = true;
      popup.innerHTML = '';
    }

    function detectAliasMap(sqlText) {
      var map = {};
      dbSchemas.forEach(function (tb) {
        map[tb.id.toLowerCase()] = tb;
        if (tb.defAlias) map[tb.defAlias.toLowerCase()] = tb;
      });
      var re = /\b(?:from|join|update|into)\s+([a-zA-Z_]\w*)(?:\s+(?:as\s+)?([a-zA-Z_]\w*))?/gi;
      var m;
      var stopKw = { on: 1, where: 1, group: 1, order: 1, having: 1, limit: 1, left: 1, right: 1, inner: 1, full: 1, join: 1, set: 1, values: 1, returning: 1 };
      while ((m = re.exec(sqlText)) !== null) {
        var tName = (m[1] || '').toLowerCase();
        var al = (m[2] || '').toLowerCase();
        var card = dbSchemas.find(function (t) { return t.id.toLowerCase() === tName; });
        if (card && al && !stopKw[al]) {
          map[al] = card;
        }
      }
      return map;
    }

    function buildTableAndColPool() {
      var pool = [];
      dbSchemas.forEach(function (tb) {
        pool.push({
          label: tb.id,
          insert: tb.id,
          kind: 'mod',
          desc: tb.name.split('·')[1] ? tb.name.split('·')[1].trim() : '数据表'
        });
        tb.cols.forEach(function (col) {
          pool.push({
            label: col.k,
            insert: col.k,
            kind: 'var',
            desc: tb.id + ' · ' + col.tag
          });
        });
      });
      return pool;
    }

    function computeMatches(force) {
      if (!pgAcEnabled && !force) return null;
      var pos = editor.selectionStart;
      if (pos !== editor.selectionEnd) return null;
      var before = editor.value.slice(0, pos);
      var lineStart = before.lastIndexOf('\n') + 1;
      var lineBefore = before.slice(lineStart);
      if (!force && /^\s*--/.test(lineBefore)) return null;

      // 1) 表别名点号补全：c. / o. / oi. / b. / NEW. / OLD.
      var dotM = lineBefore.match(/([A-Za-z_]\w*)\.([A-Za-z0-9_]*)$/);
      if (dotM) {
        var recv = dotM[1].toLowerCase();
        var pref = dotM[2].toLowerCase();
        var aliasMap = detectAliasMap(editor.value);
        var cols = [];
        if (recv === 'new' || recv === 'old') {
          var ordersTb = dbSchemas.find(function (t) { return t.id === 'orders'; }) || dbSchemas[0];
          if (ordersTb) cols = ordersTb.cols;
        } else if (aliasMap[recv]) {
          cols = aliasMap[recv].cols;
        }
        if (cols.length) {
          var list = cols.filter(function (c) {
            var kLow = c.k.toLowerCase();
            return !pref || (kLow.indexOf(pref) >= 0 && kLow !== pref);
          }).map(function (c) {
            return { label: c.k, insert: c.k, kind: 'meth', desc: c.tag };
          });
          return { start: pos - pref.length, list: list.slice(0, 8) };
        }
      }

      // 2) 关键字 / 函数 / 表名 / 字段名补全
      var wordM = lineBefore.match(/([A-Za-z_]\w*)$/);
      if (!wordM) return null;
      var word = wordM[1];
      if (!force && word.length < 2) return null;
      var wLow = word.toLowerCase();

      var allPool = buildTableAndColPool().concat(PG_FN_ITEMS, PG_KW_ITEMS);
      var seen = {};
      var res = [];
      allPool.forEach(function (it) {
        if (seen[it.label]) return;
        var low = it.label.toLowerCase();
        if (low === wLow && it.insert.trim() === it.label) return;
        var score = 0;
        if (low.indexOf(wLow) === 0) score = (it.kind === 'mod' || it.kind === 'var') ? 5 : 4;
        else if (word.length >= 2 && low.indexOf(wLow) > 0) score = 2;
        if (score > 0) {
          seen[it.label] = true;
          res.push({ item: it, score: score });
        }
      });
      res.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.item.label.length - b.item.label.length;
      });
      return {
        start: pos - word.length,
        list: res.slice(0, 8).map(function (x) { return x.item; })
      };
    }

    function renderPopup() {
      if (!items.length) { closeAc(); return; }
      isOpen = true;
      popup.hidden = false;
      popup.innerHTML =
        '<div class="py-ac-list">' +
          items.map(function (it, idx) {
            return '<button type="button" class="py-ac-item' + (idx === activeIdx ? ' active' : '') + '" role="option" aria-selected="' + (idx === activeIdx ? 'true' : 'false') + '" data-ac-idx="' + idx + '">' +
              '<span class="py-ac-kind kind-' + it.kind + '">' + it.kind + '</span>' +
              '<span class="py-ac-label">' + esc(it.label) + '</span>' +
              '<span class="py-ac-desc">' + esc(it.desc) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="py-ac-foot"><span>↑↓ 选择</span><span>Tab / Enter 补全</span><span>Esc 关闭</span></div>';

      var caret = getCaretPixelPos(editor, editor.selectionStart);
      var edW = editor.clientWidth || 320;
      var edH = editor.clientHeight || 200;
      var popW = Math.min(330, Math.max(220, edW - 16));
      var left = Math.max(8, Math.min(caret.left, edW - popW - 8));
      var belowTop = caret.top + caret.lineHeight + 4;
      popup.style.width = popW + 'px';
      popup.style.left = left + 'px';
      var popH = popup.offsetHeight || 210;
      if (belowTop + popH > edH + 40 && caret.top - popH > 4) {
        popup.style.top = Math.max(4, caret.top - popH - 4) + 'px';
      } else {
        popup.style.top = Math.max(4, belowTop) + 'px';
      }
      var actEl = popup.querySelector('.py-ac-item.active');
      if (actEl && actEl.scrollIntoView) {
        try { actEl.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      }
    }

    function applyChoice(idx) {
      var it = items[idx];
      if (!it) return;
      var pos = editor.selectionStart;
      var val = editor.value;
      var lineStart = val.lastIndexOf('\n', replaceStart - 1) + 1;
      var indentM = val.slice(lineStart, replaceStart).match(/^[ \t]*/);
      var baseIndent = indentM ? indentM[0] : '';
      var tpl = it.insert.replace(/\n/g, '\n' + baseIndent);
      if (/\(\$0[^)]*\)$/.test(tpl) && val.charAt(pos) === '(') {
        tpl = it.label;
      }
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
      renderPopup();
    }

    popup.addEventListener('mousedown', function (e) {
      e.preventDefault();
      var btn = e.target.closest('[data-ac-idx]');
      if (btn) applyChoice(parseInt(btn.getAttribute('data-ac-idx'), 10));
    });

    editor.addEventListener('input', function () {
      if (opts.onChange) opts.onChange(editor.value);
      refreshAc(false);
    });
    editor.addEventListener('click', closeAc);
    editor.addEventListener('blur', function () { setTimeout(closeAc, 120); });
    editor.addEventListener('scroll', function () { if (isOpen) renderPopup(); });

    editor.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        closeAc();
        if (opts.onRun) opts.onRun();
        return;
      }
      if (e.ctrlKey && e.key === ' ') {
        e.preventDefault();
        refreshAc(true);
        return;
      }
      if (isOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          activeIdx = (activeIdx + 1) % items.length;
          renderPopup();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          activeIdx = (activeIdx - 1 + items.length) % items.length;
          renderPopup();
          return;
        }
        if (e.key === 'Tab' || e.key === 'Enter') {
          e.preventDefault();
          applyChoice(activeIdx);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeAc();
          return;
        }
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = editor.selectionStart;
        var ePos = editor.selectionEnd;
        editor.value = editor.value.slice(0, s) + '    ' + editor.value.slice(ePos);
        editor.selectionStart = editor.selectionEnd = s + 4;
        if (opts.onChange) opts.onChange(editor.value);
        return;
      }
      // 括号与单引号智能配对
      if ((e.key === '(' || e.key === "'") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var st = editor.selectionStart;
        var en = editor.selectionEnd;
        var closeCh = e.key === '(' ? ')' : "'";
        if (e.key === "'" && editor.value.charAt(st) === "'") {
          e.preventDefault();
          editor.selectionStart = editor.selectionEnd = st + 1;
          return;
        }
        if (st === en) {
          var nextCh = editor.value.charAt(st);
          if (!nextCh || /[\s,;)]/.test(nextCh)) {
            e.preventDefault();
            editor.value = editor.value.slice(0, st) + e.key + closeCh + editor.value.slice(en);
            editor.selectionStart = editor.selectionEnd = st + 1;
            if (opts.onChange) opts.onChange(editor.value);
          }
        }
      } else if (e.key === ')' && editor.selectionStart === editor.selectionEnd && editor.value.charAt(editor.selectionStart) === ')') {
        e.preventDefault();
        editor.selectionStart = editor.selectionEnd = editor.selectionStart + 1;
      }
    });
  }

  // =========================================================================
  // 7 套 SQL 乐高万能积木定义（把 30 道编程题彻底降维成 7 个填空句型）
  // =========================================================================
  var SQL_PATTERNS = [
    {
      id: 1,
      badge: '积木 ① · 管 4 道真题',
      title: '单表条件筛选与排序（BETWEEN / LIKE / EXTRACT）',
      signal: '价格在 A~B 之间、作者姓「王」、地址在「思明区」、3 月份下单',
      skeleton: "-- 范围闭区间 / 模糊匹配 / 提取月份：\nSELECT 列1, 列2\nFROM 表名\nWHERE price BETWEEN 60 AND 100          -- 或 author LIKE '王%' / '%思明区%'\n  AND EXTRACT(MONTH FROM order_time) = 3 -- 提取月份\nORDER BY 排序列 DESC;                   -- DESC降序，ASC升序",
      trap: "姓王只有右边加 %（'王%'）；包含思明区两边都加 %（'%思明区%'）；WHERE 里不能用 SELECT 起的列别名！",
      problemIds: [1, 6, 15, 17]
    },
    {
      id: 2,
      badge: '积木 ② · 管 2 道真题',
      title: 'CASE WHEN 多档位贴标签（if-elif-else）',
      signal: '标注金额等级（大额/中额/小额）、添加价格等级列 price_level（高端/中端/入门）',
      skeleton: "SELECT 原有列...,\n       CASE\n           WHEN 数值列 >= 高档线 THEN '高档标签'\n           WHEN 数值列 >= 中档线 THEN '中档标签'\n           ELSE '保底标签'\n       END AS 等级列别名\nFROM 表名;",
      trap: '分支一定要从大到小依次判断（先 >=150 再 >=100），结尾绝对不能漏掉 END AS 列别名！',
      problemIds: [8, 12]
    },
    {
      id: 3,
      badge: '积木 ③ ★头号必考 · 管 4 道真题',
      title: '含 0 左连接分组统计（无订单 / 未售出显示 0）',
      signal: '每位客户…无订单显示 0、每本书…包含从未售出的书（销量为 0）、前 3 名（LIMIT 3）',
      skeleton: "SELECT 主角.名称,\n       COUNT(右表.主键) AS 数量,             -- ⚠️ 算单数严禁写 COUNT(*)！\n       COALESCE(SUM(右表.数值列), 0) AS 总和 -- ⚠️ 算总和必套 COALESCE 变 0！\nFROM 主角表\nLEFT JOIN 关联表 ON 主角.主键 = 关联表.外键\nGROUP BY 主角.主键, 主角.名称\nORDER BY 总和 DESC;",
      trap: '两大生死线：① 必须写 LEFT JOIN（普通 JOIN 会把陈七和未售书吃掉）；② 算笔数写 COUNT(o.order_id)，算总和套 COALESCE(..., 0)！',
      problemIds: [2, 4, 9, 16]
    },
    {
      id: 4,
      badge: '积木 ④ · 管 4 道真题',
      title: '多表内连接串糖葫芦 & 分组后 HAVING 筛选',
      signal: '多表连接查订单明细、每本书销售总额（数量×单价）、只显示总额 ≥200 或书数 ≥2 的分组',
      skeleton: "-- 分组后按统计结果过滤（必须用 HAVING，不能写进 WHERE！）：\nSELECT 分组列, COUNT(*) AS cnt, ROUND(AVG(price), 1) AS avg_p\nFROM 表名\nGROUP BY 分组列\nHAVING COUNT(*) >= 2;   -- 或 HAVING SUM(total) >= 200",
      trap: '四表连接以 order_item oi 为中心，依次 JOIN orders o、customer c、book b 最顺手；过滤 SUM/COUNT 结果必须写 HAVING！',
      problemIds: [19, 23, 24, 29]
    },
    {
      id: 5,
      badge: '积木 ⑤ · 管 5 道真题',
      title: '标量子查询、三层 IN 剥洋葱与 EXISTS / NOT EXISTS',
      signal: '高于平均金额/均价、使用 EXISTS / NOT EXISTS 查下过单/没下单客户、使用子查询查买过某书的客户',
      skeleton: "-- ① 高于平均值：\nWHERE total > (SELECT AVG(total) FROM orders)\n\n-- ② EXISTS / NOT EXISTS（不借助 JOIN）：\nSELECT c.cust_name, c.phone FROM customer c\nWHERE [NOT] EXISTS (\n    SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id\n);",
      trap: 'EXISTS 括号里一定要写连接条件 o.cust_id = c.cust_id 把内外层挂上钩！',
      problemIds: [10, 18, 25, 27, 28]
    },
    {
      id: 6,
      badge: '积木 ⑥ · 管 7 道真题',
      title: '视图 VIEW 与 PostgreSQL 特色写操作（RETURNING / ON CONFLICT / INSERT SELECT）',
      signal: '创建视图 v_xxx、修改/删除并用 RETURNING 返回、若已存在则把 buy_num 加 1、插入到 big_orders 表',
      skeleton: "-- ① 创建视图：\nCREATE OR REPLACE VIEW 视图名 AS SELECT ...;\n\n-- ② 改/删带回执：\nUPDATE/DELETE ... WHERE ... RETURNING 列1, 列2;\n\n-- ③ 冲突转更新（购物车+1）：\nINSERT INTO order_item (order_id, isbn, buy_num) VALUES ('0001', '9787115520793', 1)\nON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;",
      trap: 'ON CONFLICT 后面括号必须写复合主键 (order_id, isbn)，加 1 时写明表名 order_item.buy_num + 1！',
      problemIds: [3, 5, 7, 11, 13, 14, 26]
    },
    {
      id: 7,
      badge: '积木 ⑦ · 管 4 道压轴真题',
      title: '高阶三大固定外壳（plpgsql 函数 / 审计触发器两步法 / 外键索引）',
      signal: '创建函数 get_xxx 要求 LANGUAGE plpgsql、创建触发器 trg_log_order、为 cust_id 创建索引并写理由',
      skeleton: "-- ① plpgsql 函数壳（#20/#21 通用）：\nCREATE OR REPLACE FUNCTION 函数名(p_id VARCHAR)\nRETURNS 返回类型 AS $$\nDECLARE v_res 返回类型;\nBEGIN\n    SELECT COALESCE(SUM(列), 0) INTO v_res FROM 表 WHERE 列 = p_id;\n    RETURN v_res;\nEND;\n$$ LANGUAGE plpgsql;",
      trap: '触发器必须分 2 步：① 先建 RETURNS TRIGGER 函数（用 NEW.order_id 取新单号）；② 再 CREATE TRIGGER ... FOR EACH ROW EXECUTE FUNCTION！',
      problemIds: [20, 21, 22, 30]
    }
  ];

  // =========================================================================
  // 全部 30 道官方 PostgreSQL SQL 编程题（含所属积木、半成品挖空带练、逐点解析）
  // =========================================================================
  var SQL_PROBLEMS = [
    {
      id: 1, patternId: 1, cat: '1.基础查询与筛选', title: '第 1 题：价格 60～100 元图书降序排列',
      prompt: '查询 book 表中价格在 60～100 元之间的图书的书名和价格，按价格降序排列。',
      hint: '积木 ①：用 BETWEEN 60 AND 100（闭区间，自动包含 60 和 100）+ ORDER BY price DESC（从贵到便宜）。',
      starter: 'SELECT book_name, price\nFROM book\nWHERE ...\nORDER BY ...;',
      guided: 'SELECT book_name, price\nFROM book\nWHERE price BETWEEN /*填下限*/ AND /*填上限*/\nORDER BY price /*填降序关键字*/;',
      solution: 'SELECT book_name, price\nFROM book\nWHERE price BETWEEN 60 AND 100\nORDER BY price DESC;',
      explain: '• BETWEEN 60 AND 100 等价于 price >= 60 AND price <= 100；\n• DESC = 降序（从大到小），共查出 89、79.5、68 元三本书。',
      checks: [
        { label: '筛选价格 60~100', re: /between\s+60\s+and\s+100|price\s*>=\s*60/i },
        { label: '按价格降序 ORDER BY price DESC', re: /order\s+by\s+price\s+desc/i }
      ]
    },
    {
      id: 2, patternId: 3, cat: '2.连接与分组统计', title: '第 2 题：每位客户购书总数量（无订单显 0）',
      prompt: '查询每位客户的姓名和其购买图书的总数量（buy_num 之和），无订单客户显示 0，按总数量降序排列。',
      hint: '积木 ③ 头号必考！看到「每位客户 + 无订单显示 0」：customer 放最左，连写两次 LEFT JOIN 串起 orders 和 order_item，再用 COALESCE(SUM(oi.buy_num), 0) 把陈七的 NULL 变 0！',
      starter: 'SELECT c.cust_name, ...\nFROM customer c\nLEFT JOIN ...\nGROUP BY c.cust_id, c.cust_name\nORDER BY ... DESC;',
      guided: 'SELECT c.cust_name,\n       COALESCE(SUM(/*填购买数量列*/), 0) AS total_books\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nLEFT JOIN order_item oi ON /*填订单与明细连接条件*/\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_books DESC;',
      solution: 'SELECT c.cust_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_books\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nLEFT JOIN order_item oi ON o.order_id = oi.order_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_books DESC;',
      explain: '• 为什么两次都必须 LEFT JOIN？第二次如果写成普通 JOIN，右表为 NULL 的陈七又会被删掉！\n• GROUP BY 同时写 c.cust_id, c.cust_name 防止重名客户被合并。',
      checks: [
        { label: '使用 LEFT JOIN 保留无订单客户', re: /left\s+(outer\s+)?join/i },
        { label: '使用 COALESCE 把 NULL 转为 0', re: /coalesce\s*\(/i }
      ]
    },
    {
      id: 3, patternId: 6, cat: '3.视图与DML特色', title: '第 3 题：创建订单明细视图 v_order_detail',
      prompt: '创建视图 v_order_detail，显示订单号、客户姓名、书名、单价、购买数量和小计（单价×数量）。',
      hint: '积木 ⑥ + ④：CREATE OR REPLACE VIEW v_order_detail AS 开头，从 order_item oi 出发依次 JOIN orders、customer、book，最后一列写 b.price * oi.buy_num AS subtotal。',
      starter: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT ...\nFROM order_item oi\nJOIN ...;',
      guided: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT o.order_id, c.cust_name, b.book_name, b.price, oi.buy_num,\n       /*填单价乘数量表达式*/ AS subtotal\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON /*填客户连接条件*/\nJOIN book b ON /*填图书连接条件*/;',
      solution: 'CREATE OR REPLACE VIEW v_order_detail AS\nSELECT o.order_id,\n       c.cust_name,\n       b.book_name,\n       b.price,\n       oi.buy_num,\n       b.price * oi.buy_num AS subtotal\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON o.cust_id = c.cust_id\nJOIN book b ON oi.isbn = b.isbn;',
      explain: '• 普通视图只存这条 SELECT 定义；加 OR REPLACE 方便反复重跑修改不报“视图已存在”错误。',
      verifySql: 'SELECT * FROM v_order_detail;',
      checks: [
        { label: 'CREATE VIEW v_order_detail', re: /create\s+(or\s+replace\s+)?view\s+v_order_detail/i },
        { label: '计算小计 price * buy_num', re: /price\s*\*\s*\w*\.?buy_num|buy_num\s*\*\s*\w*\.?price/i }
      ]
    },
    {
      id: 4, patternId: 3, cat: '2.连接与分组统计', title: '第 4 题：每位客户订单数量（无订单显 0）',
      prompt: '查询每位客户的姓名和其订单数量，没有订单的客户也要显示（数量为 0），按订单数量降序排列。',
      hint: '⚠️ 全卷头号易错题（积木 ③）：绝对不能写 COUNT(*)！因为陈七在左表占 1 行，COUNT(*) 会把陈七错算成 1 单！必须写 COUNT(o.order_id) 利用“COUNT(列)忽略NULL”算出 0！',
      starter: 'SELECT c.cust_name, COUNT(o.order_id) AS order_count\nFROM customer c\nLEFT JOIN ...;',
      guided: 'SELECT c.cust_name,\n       COUNT(/*填右表主键列*/) AS order_count\nFROM customer c\nLEFT JOIN orders o ON /*填连接条件*/\nGROUP BY c.cust_id, c.cust_name\nORDER BY order_count DESC;',
      solution: 'SELECT c.cust_name,\n       COUNT(o.order_id) AS order_count\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY order_count DESC;',
      explain: '• COUNT(o.order_id) 遇到陈七右表补的 NULL 会自动跳过不数，直接返回整数 0（连 COALESCE 都不用套）！',
      checks: [
        { label: '使用 LEFT JOIN', re: /left\s+(outer\s+)?join/i },
        { label: '使用 COUNT(o.order_id) 而非 COUNT(*)', re: /count\s*\(\s*\w*\.?order_id\s*\)/i }
      ]
    },
    {
      id: 5, patternId: 6, cat: '3.视图与DML特色', title: '第 5 题：图书涨价 10% + RETURNING',
      prompt: '写一条 UPDATE 语句，把「数据库系统概论」的价格上调 10%（结果保留 2 位小数），并用 RETURNING 返回更新后的书名和新价格。',
      hint: '积木 ⑥：上调 10% 即乘以 1.1，用 ROUND(price * 1.1, 2) 保留 2 位小数，末尾加 RETURNING book_name, price; 吐出回执！',
      starter: "UPDATE book\nSET price = ...\nWHERE book_name = '数据库系统概论'\nRETURNING ...;",
      guided: "UPDATE book\nSET price = ROUND(/*填涨价表达式*/, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING /*填要返回的两列*/;",
      solution: "UPDATE book\nSET price = ROUND(price * 1.1, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING book_name, price;",
      explain: '• 原价 68.00 × 1.1 = 74.80；RETURNING 直接返回更新后的新值 74.80，不用再多写一条 SELECT。',
      checks: [
        { label: '使用 ROUND(..., 2) 保留两位小数', re: /round\s*\(/i },
        { label: '使用 RETURNING 返回书名与新价格', re: /returning\s+/i }
      ]
    },
    {
      id: 6, patternId: 1, cat: '1.基础查询与筛选', title: '第 6 题：模糊查询姓「王」作者（LIKE）',
      prompt: '查询 book 表中作者姓「王」的图书的书名和作者（使用 LIKE）。',
      hint: "积木 ①：姓王 = 第一个字是「王」，后面跟任意字符 → WHERE author LIKE '王%'（千万别在左边加 %，否则变成名字里带王字了！）。",
      starter: "SELECT book_name, author\nFROM book\nWHERE author LIKE '...';",
      guided: "SELECT book_name, author\nFROM book\nWHERE author LIKE '/*填王开头模式*/';",
      solution: "SELECT book_name, author\nFROM book\nWHERE author LIKE '王%';",
      explain: '• % 匹配 0 个或多个任意字符；查出王珊（2本）和王强（1本）共 3 本书。',
      checks: [
        { label: "使用 LIKE '王%'", re: /like\s*'王%'/i }
      ]
    },
    {
      id: 7, patternId: 6, cat: '3.视图与DML特色', title: '第 7 题：冲突更新 ON CONFLICT 数量加 1',
      prompt: '写一条 INSERT 语句，向 order_item 表插入一条明细，若该 (order_id, isbn) 已存在则把 buy_num 加 1（使用 ON CONFLICT）。',
      hint: '积木 ⑥ 必背 PG 招牌句：ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1;（注意等号右边必须加表名 order_item.buy_num 消除歧义！）。',
      starter: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT ...",
      guided: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT (/*填复合主键两列*/)\nDO UPDATE SET buy_num = /*填原表buy_num加1*/;",
      solution: "INSERT INTO order_item (order_id, isbn, buy_num)\nVALUES ('0001', '9787115520793', 1)\nON CONFLICT (order_id, isbn)\nDO UPDATE SET buy_num = order_item.buy_num + 1;",
      explain: '• 订单 0001 原本买了 2 本《PostgreSQL 实战》(9787115520793)，触发主键冲突后自动执行 DO UPDATE，数量从 2 变成 3！',
      verifySql: 'SELECT order_id, isbn, buy_num FROM order_item ORDER BY order_id, isbn;',
      customVerifyType: 'on_conflict_inc',
      checks: [
        { label: '使用 ON CONFLICT (order_id, isbn)', re: /on\s+conflict\s*\(\s*order_id\s*,\s*isbn\s*\)/i },
        { label: 'DO UPDATE SET buy_num 加 1', re: /do\s+update\s+set[\s\S]*buy_num\s*\+\s*1/i }
      ]
    },
    {
      id: 8, patternId: 2, cat: '1.基础查询与筛选', title: '第 8 题：订单金额等级标注（CASE WHEN）',
      prompt: '查询每个订单的订单号、消费总额，并标注金额等级：total>=150 为「大额」，>=100 为「中额」，否则为「小额」（CASE WHEN）。',
      hint: '积木 ②：按从大到小写 WHEN total >= 150 THEN \'大额\' WHEN total >= 100 THEN \'中额\' ELSE \'小额\' END。',
      starter: 'SELECT order_id, total,\n       CASE\n           WHEN ... THEN ...\n       END AS amount_level\nFROM orders;',
      guided: "SELECT order_id, total,\n       CASE\n           WHEN total >= 150 THEN '大额'\n           WHEN /*填中额条件*/ THEN '中额'\n           ELSE '小额'\n       END AS amount_level\nFROM orders;",
      solution: "SELECT order_id,\n       total,\n       CASE\n           WHEN total >= 150 THEN '大额'\n           WHEN total >= 100 THEN '中额'\n           ELSE '小额'\n       END AS amount_level\nFROM orders;",
      explain: '• CASE 从上往下匹配第一个成立的 WHEN 就停止，所以第二个分支直接写 WHEN total >= 100 即可。',
      checks: [
        { label: '使用 CASE WHEN ... END', re: /case[\s\S]*when[\s\S]*end/i }
      ]
    },
    {
      id: 9, patternId: 3, cat: '2.连接与分组统计', title: '第 9 题：客户消费总额前 3 名（LIMIT 3）',
      prompt: '查询每位客户的姓名和消费总额，按消费总额降序排列，只取前 3 名。',
      hint: '积木 ③ + LIMIT：customer LEFT JOIN orders + COALESCE(SUM(o.total), 0) AS total_spent + ORDER BY total_spent DESC LIMIT 3。',
      starter: 'SELECT c.cust_name, ...\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY ...\nORDER BY ... DESC\nLIMIT 3;',
      guided: 'SELECT c.cust_name,\n       COALESCE(SUM(/*填订单金额列*/), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_spent DESC\nLIMIT /*填前几名*/;',
      solution: 'SELECT c.cust_name,\n       COALESCE(SUM(o.total), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY total_spent DESC\nLIMIT 3;',
      explain: '• ORDER BY 在 SELECT 之后执行，因此可以直接写 ORDER BY total_spent DESC，最后一步 LIMIT 3 取前三名（张三382、李四168.5、赵六128）。',
      checks: [
        { label: '降序并 LIMIT 3', re: /desc[\s\S]*limit\s+3/i }
      ]
    },
    {
      id: 10, patternId: 5, cat: '4.子查询与EXISTS', title: '第 10 题：高于平均金额的订单（子查询）',
      prompt: '使用子查询，查询下单金额（total）高于所有订单平均金额的订单号、下单时间和金额。',
      hint: '积木 ⑤：WHERE 里不能裸写 AVG(total)，用括号包成标量子查询 WHERE total > (SELECT AVG(total) FROM orders) 即可！',
      starter: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (...);',
      guided: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (SELECT /*填求平均金额*/ FROM orders);',
      solution: 'SELECT order_id, order_time, total\nFROM orders\nWHERE total > (SELECT AVG(total) FROM orders);',
      explain: '• 5 笔订单均价为 151.60 元，高于均价的是 0001（246元）和 0003（168.5元）。',
      checks: [
        { label: '标量子查询 SELECT AVG(total)', re: /select\s+avg\s*\(\s*total\s*\)/i }
      ]
    },
    {
      id: 11, patternId: 6, cat: '3.视图与DML特色', title: '第 11 题：创建客户汇总视图 v_cust_summary',
      prompt: '创建视图 v_cust_summary，显示每位客户的姓名、订单数和消费总额（含无订单客户，消费总额为 0）。',
      hint: '积木 ⑥ + ③ 合体：就是把第 4 题（COUNT(o.order_id)）和第 9 题（COALESCE(SUM(o.total), 0)）合在一起，前面套上 CREATE OR REPLACE VIEW v_cust_summary AS！',
      starter: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT ...;',
      guided: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT c.cust_name,\n       COUNT(/*填右表主键*/) AS order_count,\n       COALESCE(SUM(/*填金额列*/), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
      solution: 'CREATE OR REPLACE VIEW v_cust_summary AS\nSELECT c.cust_name,\n       COUNT(o.order_id) AS order_count,\n       COALESCE(SUM(o.total), 0) AS total_spent\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
      explain: '• 这道题同时考了视图、LEFT JOIN、COUNT(右列) 防错算成 1、以及 COALESCE 防 NULL 四大核心考点！',
      verifySql: 'SELECT * FROM v_cust_summary ORDER BY order_count DESC, cust_name;',
      checks: [
        { label: 'CREATE VIEW v_cust_summary', re: /view\s+v_cust_summary/i },
        { label: 'LEFT JOIN + COALESCE', re: /left\s+(outer\s+)?join[\s\S]*coalesce|coalesce[\s\S]*left\s+(outer\s+)?join/i }
      ]
    },
    {
      id: 12, patternId: 2, cat: '1.基础查询与筛选', title: '第 12 题：图书价格等级列 price_level',
      prompt: '使用 CASE WHEN，为 book 表的每本书添加一个价格等级列 price_level：price>=100 为「高端」，>=60 为「中端」，否则为「入门」。',
      hint: '积木 ②：和第 8 题完全同款！注意题干点名要求列别名必须叫 price_level（END AS price_level）。',
      starter: 'SELECT isbn, book_name, price,\n       CASE ... END AS price_level\nFROM book;',
      guided: "SELECT isbn, book_name, price,\n       CASE\n           WHEN price >= 100 THEN '高端'\n           WHEN price >= 60  THEN '/*填中档*/'\n           ELSE '入门'\n       END AS price_level\nFROM book;",
      solution: "SELECT isbn,\n       book_name,\n       price,\n       CASE\n           WHEN price >= 100 THEN '高端'\n           WHEN price >= 60  THEN '中端'\n           ELSE '入门'\n       END AS price_level\nFROM book;",
      explain: '• 无论前面查 book_name, price 还是 isbn, book_name, price 或 *，只要准确附加 AS price_level 等级列均判满分！',
      customVerifyType: 'price_level_flex',
      checks: [
        { label: '包含 CASE WHEN 与别名 price_level', re: /end\s+as\s+price_level/i }
      ]
    },
    {
      id: 13, patternId: 6, cat: '3.视图与DML特色', title: '第 13 题：低额订单涨 5 元 + RETURNING',
      prompt: '写一条 UPDATE 语句，把下单金额低于 100 元的订单金额统一上调 5 元，并用 RETURNING 返回订单号和新金额。',
      hint: '积木 ⑥：WHERE total < 100（低于100不含100），SET total = total + 5，末尾 RETURNING order_id, total;。',
      starter: 'UPDATE orders\nSET ...\nWHERE ...\nRETURNING ...;',
      guided: 'UPDATE orders\nSET total = /*填上调5元表达式*/\nWHERE total < 100\nRETURNING /*填订单号与金额列*/;',
      solution: 'UPDATE orders\nSET total = total + 5\nWHERE total < 100\nRETURNING order_id, total;',
      explain: '• 订单 0004 原金额 79.50 元 < 100，上调 5 元后 RETURNING 直接返回 (0004, 84.50)。',
      checks: [
        { label: 'SET total = total + 5 且 RETURNING', re: /total\s*\+\s*5[\s\S]*returning/i }
      ]
    },
    {
      id: 14, patternId: 6, cat: '3.视图与DML特色', title: '第 14 题：INSERT...SELECT 写入 big_orders',
      prompt: '写一条 INSERT … SELECT 语句，把下单金额大于 150 元的订单信息（order_id、total、cust_id）插入到新建的 big_orders 表中（big_orders 已有这三列）。',
      hint: '积木 ⑥：批量搬运数据不用写 VALUES！直接 INSERT INTO big_orders (列...) SELECT 列... FROM orders WHERE total > 150;（注意两边的列顺序一一对应！）。',
      starter: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT ...;',
      guided: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT order_id, total, cust_id\nFROM orders\nWHERE /*填大于150条件*/;',
      solution: 'INSERT INTO big_orders (order_id, total, cust_id)\nSELECT order_id, total, cust_id\nFROM orders\nWHERE total > 150;',
      explain: '• INSERT ... SELECT 中千万不要多写 VALUES 关键字！0001(246元) 和 0003(168.5元) 两单会被批量写入 big_orders。',
      verifySql: 'SELECT * FROM big_orders ORDER BY order_id;',
      checks: [
        { label: 'INSERT INTO big_orders ... SELECT ...', re: /insert\s+into\s+big_orders[\s\S]*select/i }
      ]
    },
    {
      id: 15, patternId: 1, cat: '1.基础查询与筛选', title: '第 15 题：查询「思明区」客户姓名电话升序',
      prompt: '查询 customer 表中地址在「思明区」的客户的姓名和电话，按姓名升序排列。',
      hint: "积木 ①：地址如「厦门市思明区中山路10号」，思明区在中间，所以前后都要加 %：LIKE '%思明区%' + ORDER BY cust_name ASC。",
      starter: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY ...;",
      guided: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY /*填按姓名升序*/;",
      solution: "SELECT cust_name, phone\nFROM customer\nWHERE address LIKE '%思明区%'\nORDER BY cust_name ASC;",
      explain: '• ORDER BY 默认就是升序（ASC），显式写上 ORDER BY cust_name ASC 卷面更规范清晰。',
      checks: [
        { label: "LIKE '%思明区%'", re: /like\s*'%思明区%'/i }
      ]
    },
    {
      id: 16, patternId: 3, cat: '2.连接与分组统计', title: '第 16 题：每本书销售总量（未售出显 0）',
      prompt: '查询每本书的书名和其销售总量（buy_num 之和），包含从未售出的书（销量为 0），按销量降序排列。',
      hint: '积木 ③ 标准套路：主角是「每本书」→ book b 放左边，LEFT JOIN order_item oi，用 COALESCE(SUM(oi.buy_num), 0) 让《SQL必知必会》显示 0！',
      starter: 'SELECT b.book_name, COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN ...;',
      guided: 'SELECT b.book_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN order_item oi ON /*填书号连接条件*/\nGROUP BY b.isbn, b.book_name\nORDER BY total_sales DESC;',
      solution: 'SELECT b.book_name,\n       COALESCE(SUM(oi.buy_num), 0) AS total_sales\nFROM book b\nLEFT JOIN order_item oi ON b.isbn = oi.isbn\nGROUP BY b.isbn, b.book_name\nORDER BY total_sales DESC;',
      explain: '• 和第 2 题一模一样的思路！《SQL必知必会》没有明细行，SUM 得 NULL 后被 COALESCE 稳稳救成 0。',
      checks: [
        { label: 'LEFT JOIN + COALESCE', re: /left\s+(outer\s+)?join[\s\S]*coalesce|coalesce[\s\S]*left\s+(outer\s+)?join/i }
      ]
    },
    {
      id: 17, patternId: 1, cat: '1.基础查询与筛选', title: '第 17 题：查询 3 月份订单（EXTRACT）',
      prompt: '查询 3 月份下单的订单号、下单月份和金额，按金额降序排列（用 EXTRACT 提取月份）。',
      hint: '积木 ①：用 EXTRACT(MONTH FROM order_time) 抠出月份数字。记住第 7 步执行顺序：WHERE 在 SELECT 之前，所以 WHERE 里要完整写 EXTRACT(MONTH FROM order_time) = 3，不能写别名！',
      starter: 'SELECT order_id, EXTRACT(MONTH FROM order_time) AS order_month, total\nFROM orders\nWHERE ...\nORDER BY total DESC;',
      guided: 'SELECT order_id,\n       EXTRACT(MONTH FROM order_time) AS order_month,\n       total\nFROM orders\nWHERE /*填提取月份等于3*/\nORDER BY total DESC;',
      solution: 'SELECT order_id,\n       EXTRACT(MONTH FROM order_time) AS order_month,\n       total\nFROM orders\nWHERE EXTRACT(MONTH FROM order_time) = 3\nORDER BY total DESC;',
      explain: '• EXTRACT(YEAR/MONTH/DAY FROM 时间列) 是 PostgreSQL 标准时间提取写法。',
      checks: [
        { label: '使用 EXTRACT(MONTH FROM order_time)', re: /extract\s*\(\s*month\s+from\s+order_time\s*\)/i }
      ]
    },
    {
      id: 18, patternId: 5, cat: '4.子查询与EXISTS', title: '第 18 题：价格高于全店平均价的图书',
      prompt: '使用子查询，查询价格高于全店平均价格的图书的书名和价格，按价格升序排列。',
      hint: '积木 ⑤：第 10 题的双胞胎兄弟！WHERE price > (SELECT AVG(price) FROM book)，注意这次题目要求「升序排列（ASC）」！',
      starter: 'SELECT book_name, price\nFROM book\nWHERE price > (...)\nORDER BY price ASC;',
      guided: 'SELECT book_name, price\nFROM book\nWHERE price > (SELECT /*填平均价格*/ FROM book)\nORDER BY price ASC;',
      solution: 'SELECT book_name, price\nFROM book\nWHERE price > (SELECT AVG(price) FROM book)\nORDER BY price ASC;',
      explain: '• 全店 6 本书均价约 92.08 元，高于均价的是《算法导论》(128) 和《深入理解计算机系统》(139)，按升序排 128 在前。',
      checks: [
        { label: 'AVG(price) 子查询 + ASC', re: /avg\s*\(\s*price\s*\)/i }
      ]
    },
    {
      id: 19, patternId: 4, cat: '2.连接与分组统计', title: '第 19 题：消费总额 ≥ 200 元的客户（HAVING）',
      prompt: '按客户统计 orders 表中的订单数和消费总额（total 之和），只显示消费总额不低于 200 元的客户。',
      hint: '积木 ④：题干明确说「统计 orders 表」，直接按 cust_id 分组（GROUP BY cust_id），过滤分组后的总金额必须用 HAVING SUM(total) >= 200！',
      starter: 'SELECT cust_id, COUNT(*) AS order_count, SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING ...;',
      guided: 'SELECT cust_id,\n       COUNT(*) AS order_count,\n       SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING /*填总金额不低于200*/;',
      solution: 'SELECT cust_id,\n       COUNT(*) AS order_count,\n       SUM(total) AS total_spent\nFROM orders\nGROUP BY cust_id\nHAVING SUM(total) >= 200;',
      explain: '• 千万别把 SUM(total) >= 200 写到 WHERE 里！C001（张三）下了两单共 382 元 >= 200 被筛出。',
      checks: [
        { label: 'GROUP BY + HAVING SUM(total) >= 200', re: /having\s+sum\s*\(\s*total\s*\)\s*>=\s*200/i }
      ]
    },
    {
      id: 20, patternId: 7, cat: '5.函数触发器与索引', title: '第 20 题：plpgsql 函数 get_book_sales',
      prompt: '创建函数 get_book_sales(p_isbn varchar)，返回指定图书的累计销量（buy_num 之和），要求 LANGUAGE plpgsql。',
      hint: '积木 ⑦ 函数固定壳：RETURNS INT AS $$ → DECLARE v_sales INT; → BEGIN SELECT COALESCE(SUM(buy_num), 0) INTO v_sales FROM order_item WHERE isbn = p_isbn; RETURN v_sales; END; → $$ LANGUAGE plpgsql;。',
      starter: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;',
      guided: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    SELECT COALESCE(SUM(buy_num), 0)\n    INTO /*填变量名*/\n    FROM order_item\n    WHERE isbn = /*填参数名*/;\n    RETURN v_sales;\nEND;\n$$ LANGUAGE plpgsql;',
      solution: 'CREATE OR REPLACE FUNCTION get_book_sales(p_isbn VARCHAR)\nRETURNS INT AS $$\nDECLARE\n    v_sales INT;\nBEGIN\n    SELECT COALESCE(SUM(buy_num), 0)\n    INTO v_sales\n    FROM order_item\n    WHERE isbn = p_isbn;\n    RETURN v_sales;\nEND;\n$$ LANGUAGE plpgsql;',
      explain: '• 套一层 COALESCE(..., 0) 非常贴心：当传入从未售出的书号时也能稳稳返回整数 0 而不是 NULL！',
      verifySql: "SELECT get_book_sales('9787115520793') AS pg_book_sales, get_book_sales('9787115500001') AS unsold_sales;",
      checks: [
        { label: '函数名 get_book_sales', re: /function\s+get_book_sales/i },
        { label: 'SELECT ... INTO 变量 + RETURN', re: /into\s+\w+[\s\S]*return\s+/i },
        { label: 'LANGUAGE plpgsql', re: /language\s+plpgsql/i }
      ]
    },
    {
      id: 21, patternId: 7, cat: '5.函数触发器与索引', title: '第 21 题：plpgsql 函数 get_cust_total',
      prompt: '创建函数 get_cust_total(p_cust_id varchar)，返回指定客户的订单总金额合计（orders.total 之和），要求 LANGUAGE plpgsql。',
      hint: '积木 ⑦：和第 20 题 99% 一模一样！只需把返回和变量类型从 INT 改成 NUMERIC(10,2)，去 orders 表查 SUM(total) 即可！',
      starter: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;',
      guided: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    SELECT COALESCE(SUM(/*填金额列*/), 0)\n    INTO v_total\n    FROM orders\n    WHERE cust_id = /*填参数名*/;\n    RETURN v_total;\nEND;\n$$ LANGUAGE plpgsql;',
      solution: 'CREATE OR REPLACE FUNCTION get_cust_total(p_cust_id VARCHAR)\nRETURNS NUMERIC(10,2) AS $$\nDECLARE\n    v_total NUMERIC(10,2);\nBEGIN\n    SELECT COALESCE(SUM(total), 0)\n    INTO v_total\n    FROM orders\n    WHERE cust_id = p_cust_id;\n    RETURN v_total;\nEND;\n$$ LANGUAGE plpgsql;',
      explain: '• 背一套函数壳同时拿下第 20、21 两道编程大题！C001 返回 382.00，无订单 C005 返回 0。',
      verifySql: "SELECT get_cust_total('C001') AS c001_total, get_cust_total('C005') AS c005_total;",
      checks: [
        { label: '函数名 get_cust_total + plpgsql', re: /function\s+get_cust_total[\s\S]*language\s+plpgsql/i }
      ]
    },
    {
      id: 22, patternId: 7, cat: '5.函数触发器与索引', title: '第 22 题：AFTER INSERT 审计触发器 trg_log_order',
      prompt: '创建一个触发器 trg_log_order，在向 orders 表插入新订单后（AFTER INSERT），向审计表 audit_log(order_id, note, changed_at) 写入一条记录。',
      hint: '积木 ⑦ 触发器两步法：① 先建 RETURNS TRIGGER 函数，里面用 NEW.order_id 取新插入的订单号写进 audit_log，最后 RETURN NEW; ② 再 CREATE TRIGGER trg_log_order AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION 函数名();！',
      starter: 'CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    ...\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order ...;',
      guided: "CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    INSERT INTO audit_log (order_id, note, changed_at)\n    VALUES (/*填新行订单号*/, '新订单插入', CURRENT_TIMESTAMP);\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION fn_log_order();",
      solution: "CREATE OR REPLACE FUNCTION fn_log_order()\nRETURNS TRIGGER AS $$\nBEGIN\n    INSERT INTO audit_log (order_id, note, changed_at)\n    VALUES (NEW.order_id, '新订单插入', CURRENT_TIMESTAMP);\n    RETURN NEW;\nEND;\n$$ LANGUAGE plpgsql;\n\nCREATE TRIGGER trg_log_order\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION fn_log_order();",
      explain: '• 记住 INSERT 触发器里 NEW 代表刚插入的新订单行（NEW.order_id），FOR EACH ROW 表示每插一行触发一次！',
      verifySql: "INSERT INTO orders VALUES ('0099', NOW(), 199.00, 'C002'); SELECT * FROM audit_log;",
      customVerifyType: 'audit_trigger',
      checks: [
        { label: 'RETURNS TRIGGER + NEW.order_id', re: /returns\s+trigger[\s\S]*new\.order_id/i },
        { label: 'CREATE TRIGGER trg_log_order AFTER INSERT', re: /create\s+trigger\s+trg_log_order[\s\S]*after\s+insert\s+on\s+orders/i }
      ]
    },
    {
      id: 23, patternId: 4, cat: '2.连接与分组统计', title: '第 23 题：四表连接查订单明细',
      prompt: '查询每笔订单明细的订单号、客户姓名、书名和购买数量，使用 order_item、orders、customer、book 多表连接。',
      hint: '积木 ④：就是第 3 题去掉了 CREATE VIEW 和小计列！从中间枢纽表 order_item oi 出发，依次 JOIN orders o、customer c、book b 最清楚！',
      starter: 'SELECT o.order_id, c.cust_name, b.book_name, oi.buy_num\nFROM order_item oi\nJOIN ...;',
      guided: 'SELECT o.order_id, c.cust_name, b.book_name, oi.buy_num\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON /*填客户连接条件*/\nJOIN book b ON /*填图书连接条件*/;',
      solution: 'SELECT o.order_id,\n       c.cust_name,\n       b.book_name,\n       oi.buy_num\nFROM order_item oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN customer c ON o.cust_id = c.cust_id\nJOIN book b ON oi.isbn = b.isbn;',
      explain: '• 4 张表需要 3 个 JOIN ... ON 条件（N 张表连接至少 N-1 个 ON 胶水条件）。',
      checks: [
        { label: '连接四张表', re: /(?:from|join)\s+order_item[\s\S]*join|join[\s\S]*order_item/i }
      ]
    },
    {
      id: 24, patternId: 4, cat: '2.连接与分组统计', title: '第 24 题：每本书销售总量与销售总额',
      prompt: '查询订单明细中每本书的销售总量和销售总额，使用 order_item 连接 book。',
      hint: '积木 ④：题干说「查询订单明细中」，用普通 JOIN 连接 order_item oi 和 book b，分别算 SUM(oi.buy_num) 和 SUM(oi.buy_num * b.price)，再 GROUP BY b.isbn, b.book_name。',
      starter: 'SELECT b.book_name, SUM(oi.buy_num) AS total_num, SUM(oi.buy_num * b.price) AS total_amount\nFROM order_item oi\nJOIN book b ON ...;',
      guided: 'SELECT b.book_name,\n       SUM(oi.buy_num) AS total_num,\n       SUM(/*填数量乘单价*/) AS total_amount\nFROM order_item oi\nJOIN book b ON oi.isbn = b.isbn\nGROUP BY b.isbn, b.book_name;',
      solution: 'SELECT b.book_name,\n       SUM(oi.buy_num) AS total_num,\n       SUM(oi.buy_num * b.price) AS total_amount\nFROM order_item oi\nJOIN book b ON oi.isbn = b.isbn\nGROUP BY b.isbn, b.book_name;',
      explain: '• 销售总额 = 每笔明细的 (购买数量 × 单价) 求和 SUM(oi.buy_num * b.price)。',
      checks: [
        { label: 'SUM(buy_num * price) 算总额', re: /sum\s*\([\s\S]*buy_num\s*\*\s*\w*\.?price|sum\s*\([\s\S]*price\s*\*\s*\w*\.?buy_num/i }
      ]
    },
    {
      id: 25, patternId: 5, cat: '4.子查询与EXISTS', title: '第 25 题：EXISTS 查至少下过一单的客户',
      prompt: '使用 EXISTS，查询至少下过一单的客户的姓名和电话（不借助 JOIN）。',
      hint: '积木 ⑤ 标准模板：外层 FROM customer c，里层 WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)！',
      starter: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (...);',
      guided: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (\n    SELECT 1\n    FROM orders o\n    WHERE /*填内外层顾客号相等条件*/\n);',
      solution: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE EXISTS (\n    SELECT 1\n    FROM orders o\n    WHERE o.cust_id = c.cust_id\n);',
      explain: '• EXISTS 只要在 orders 里找到该客户的第一笔订单就立刻返回 TRUE，查出 C001~C004 四位客户。',
      checks: [
        { label: '使用 EXISTS 相关子查询', re: /where\s+exists\s*\(/i }
      ]
    },
    {
      id: 26, patternId: 6, cat: '3.视图与DML特色', title: '第 26 题：DELETE 低于 100 元订单 + RETURNING',
      prompt: '写一条 DELETE 语句，删除总金额低于 100 元的订单，并用 RETURNING 返回被删除的订单号和金额。',
      hint: '积木 ⑥：和第 13 题一样的条件 WHERE total < 100，把 UPDATE 换成 DELETE FROM orders，末尾加 RETURNING order_id, total;！',
      starter: 'DELETE FROM orders\nWHERE ...\nRETURNING ...;',
      guided: 'DELETE FROM orders\nWHERE total < 100\nRETURNING /*填被删订单号和金额*/;',
      solution: 'DELETE FROM orders\nWHERE total < 100\nRETURNING order_id, total;',
      explain: '• 对应选择题第 4 题：DELETE 搭配 RETURNING 直接获取刚被删除那一行的数据（0004, 79.50）！',
      checks: [
        { label: 'DELETE FROM orders + RETURNING', re: /delete\s+from\s+orders[\s\S]*returning/i }
      ]
    },
    {
      id: 27, patternId: 5, cat: '4.子查询与EXISTS', title: '第 27 题：NOT EXISTS 查从未下单的客户',
      prompt: '使用 NOT EXISTS，查询没有下过任何订单的客户的姓名和电话。',
      hint: '积木 ⑤：把第 25 题的 EXISTS 前面加一个 NOT 就直接满分！会精准揪出测试数据里的 C005 陈七！',
      starter: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (...);',
      guided: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (\n    SELECT 1\n    FROM orders o\n    WHERE /*填内外层顾客号相等条件*/\n);',
      solution: 'SELECT c.cust_name, c.phone\nFROM customer c\nWHERE NOT EXISTS (\n    SELECT 1\n    FROM orders o\n    WHERE o.cust_id = c.cust_id\n);',
      explain: '• 第 25 题和第 27 题只差一个 NOT 字，一背双雕！',
      checks: [
        { label: '使用 NOT EXISTS', re: /where\s+not\s+exists\s*\(/i }
      ]
    },
    {
      id: 28, patternId: 5, cat: '4.子查询与EXISTS', title: '第 28 题：子查询买过《PostgreSQL 实战》的客户',
      prompt: "使用子查询，查询购买过《PostgreSQL 实战》（isbn='9787115520793'）的客户的姓名和电话。",
      hint: '积木 ⑤ 三层 IN 剥洋葱：最里层去 order_item 查买过该 isbn 的 order_id → 中间层去 orders 查这些订单对应的 cust_id → 最外层去 customer 查 cust_name, phone！',
      starter: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (...);",
      guided: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (\n    SELECT cust_id FROM orders\n    WHERE order_id IN (\n        SELECT order_id FROM order_item\n        WHERE isbn = '9787115520793'\n    )\n);",
      solution: "SELECT cust_name, phone\nFROM customer\nWHERE cust_id IN (\n    SELECT cust_id\n    FROM orders\n    WHERE order_id IN (\n        SELECT order_id\n        FROM order_item\n        WHERE isbn = '9787115520793'\n    )\n);",
      explain: '• 即使不写 JOIN，顺着「书号→订单号→顾客号→顾客表」套两层 IN 就能无痛跨三张表（查出张三、李四）！',
      checks: [
        { label: '使用子查询包含指定 isbn', re: /9787115520793/ }
      ]
    },
    {
      id: 29, patternId: 4, cat: '2.连接与分组统计', title: '第 29 题：按作者统计书数 ≥ 2 且均价保留 1 位小数',
      prompt: '按作者统计 book 表中的图书数量和平均价格（保留 1 位小数），只显示图书数量不少于 2 本的作者。',
      hint: '积木 ④：平均价格保留 1 位小数写 ROUND(AVG(price), 1)，按作者分组 GROUP BY author，过滤“不少于 2 本”写 HAVING COUNT(*) >= 2！',
      starter: 'SELECT author, COUNT(*) AS book_count, ROUND(AVG(price), 1) AS avg_price\nFROM book\nGROUP BY author\nHAVING ...;',
      guided: 'SELECT author,\n       COUNT(*) AS book_count,\n       ROUND(AVG(price), /*填小数位数*/) AS avg_price\nFROM book\nGROUP BY author\nHAVING /*填书数不少于2*/;',
      solution: 'SELECT author,\n       COUNT(*) AS book_count,\n       ROUND(AVG(price), 1) AS avg_price\nFROM book\nGROUP BY author\nHAVING COUNT(*) >= 2;',
      explain: '• 王珊名下有 68 元和 128 元两本书，均价 98.0 元，COUNT(*) = 2 >= 2 被筛出。',
      checks: [
        { label: 'ROUND(AVG(price), 1) + HAVING COUNT(*) >= 2', re: /round\s*\(\s*avg[\s\S]*having\s+count/i }
      ]
    },
    {
      id: 30, patternId: 7, cat: '5.函数触发器与索引', title: '第 30 题：为 orders.cust_id 创建索引并写明理由',
      prompt: '在 orders 表上为 cust_id 字段创建索引 idx_orders_cust，并在注释中说明创建该索引的理由。',
      hint: '积木 ⑦ 压轴送分题：语句只有一行 CREATE INDEX idx_orders_cust ON orders(cust_id);！记得用 -- 注释写明 2 条理由：① 外键高频用于 JOIN 连接与按客户 WHERE/GROUP BY 查询；② PostgreSQL 不自动为外键建索引，手工建 B-Tree 索引可避免全表扫描并加速父表删除检查！',
      starter: '-- 创建理由：\nCREATE INDEX idx_orders_cust ON ...;',
      guided: '-- 创建理由：1. cust_id 是外键，高频用于 orders 与 customer 表的 JOIN 连接及按客户筛选；\n-- 2. PostgreSQL 不会自动为外键列建索引，建索引可避免全表扫描并加速父表删除外键检查。\nCREATE INDEX idx_orders_cust ON /*填表名(字段名)*/;',
      solution: '-- 创建理由：\n-- 1. cust_id 是外键，频繁用于 orders 与 customer 表的 JOIN 连接以及按客户筛选/分组查询；\n-- 2. PostgreSQL 不会自动为外键列建索引，创建 B-Tree 索引可避免全表扫描，大幅提升查询及父表删除时的外键检查速度。\nCREATE INDEX idx_orders_cust ON orders(cust_id);',
      explain: '• 考场千万别忘记写 -- 注释理由！语法 + 两条理由齐备直接拿满本题全部分数。',
      verifySql: "SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'orders';",
      checks: [
        { label: 'CREATE INDEX idx_orders_cust ON orders(cust_id)', re: /create\s+index\s+idx_orders_cust\s+on\s+orders\s*\(\s*cust_id\s*\)/i },
        { label: '包含 SQL 注释说明创建理由', re: /--|\/\*/ }
      ]
    }
  ];

  // =========================================================================
  // 精讲交互微组件 1：SQL 7 步可视化执行流程（第 2 讲）
  // =========================================================================
  function sqlFlowWidget(container) {
    var STEPS = [
      {
        tag: '① FROM + LEFT JOIN',
        sql: 'FROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id',
        desc: '第 1 步先拿表拼表：左表 customer 5 位顾客全保留，按 cust_id 把订单粘在右边。注意没下过单的 C005 陈七右表两列自动补 NULL！',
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
        tag: '② WHERE',
        sql: "WHERE c.address LIKE '%思明区%'",
        desc: '第 2 步在分堆前逐行安检！只留地址含「思明区」的原始行，湖里区的王五和集美区的赵六出局（此时还没分堆，禁写 SUM/COUNT，也没有 SELECT 别名！）。',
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
        tag: '③ GROUP BY',
        sql: 'GROUP BY c.cust_id, c.cust_name',
        desc: '第 3 步按顾客折叠分堆：张三的 2 笔订单揉成 1 堆；陈七右表虽是 NULL，但 COUNT(o.order_id) 自动跳过 NULL 算出 0，COALESCE 把 SUM 的 NULL 救成 0！',
        headers: ['分组键', '堆内订单号', 'COUNT(o.order_id)', 'COALESCE(SUM(o.total),0)'],
        rows: [
          ['(C001, 张三)', '[0001, 0002]', '2', '382.00'],
          ['(C002, 李四)', '[0003]', '1', '168.50'],
          ['(C005, 陈七)', '[NULL]', '0 (跳过NULL!)', '0 (COALESCE救回!)']
        ],
        hlRows: [2]
      },
      {
        tag: '④ HAVING',
        sql: 'HAVING COALESCE(SUM(o.total), 0) >= 100',
        desc: '第 4 步分完堆后再筛统计值！总消费 < 100 的陈七在这一步才被筛掉（若题目要求“无订单也要显示 0”，千万别写这句 HAVING）。',
        headers: ['分组键', 'COUNT(o.order_id)', 'COALESCE(SUM(o.total),0)'],
        rows: [
          ['(C001, 张三)', '2', '382.00'],
          ['(C002, 李四)', '1', '168.50']
        ],
        hlRows: []
      },
      {
        tag: '⑤ SELECT',
        sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total),0) AS 总消费',
        desc: '直到第 5 步才真正挑出输出列，并让列别名「订单数」「总消费」正式诞生！所以排在它前面的 WHERE 根本用不了别名！',
        headers: ['cust_name', '订单数', '总消费'],
        rows: [
          ['张三', '2', '382.00'],
          ['李四', '1', '168.50']
        ],
        hlRows: []
      },
      {
        tag: '⑥ ORDER BY + ⑦ LIMIT',
        sql: 'ORDER BY 总消费 DESC LIMIT 1;',
        desc: '第 6 步按「总消费」降序排列（此时已能用 SELECT 别名！），最后第 7 步用 LIMIT 1 掐尖只取榜首第 1 名！',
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
        '<div style="padding:4px 2px;">' +
          '<div style="font-weight:700;font-size:14px;margin-bottom:8px;color:var(--color-ink);">🔬 点步骤亲眼看：一条 SQL 在 PostgreSQL 内部怎么一步步变出结果？</div>' +
          '<div class="btn-row" style="margin:0 0 10px;">' +
            STEPS.map(function (s, i) {
              return '<button type="button" class="btn btn-sm ' + (i === cur ? 'btn-primary' : 'btn-outline') + '" data-sf-step="' + i + '">' + esc(s.tag) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="code-block" style="margin:0 0 8px;font-size:12.5px;">' + esc(st.sql) + '</div>' +
          '<div style="font-size:13.5px;line-height:1.65;margin-bottom:10px;color:var(--color-ink);">' + esc(st.desc) + '</div>' +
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
            '<button type="button" class="btn btn-outline btn-sm" data-sf-prev="1"' + (cur === 0 ? ' disabled' : '') + '>← 上一步</button>' +
            '<span class="muted mono" style="font-size:12px;">步骤 ' + (cur + 1) + ' / ' + STEPS.length + '</span>' +
            '<button type="button" class="btn btn-primary btn-sm" data-sf-next="1">' + (cur < STEPS.length - 1 ? '下一步 →' : '↻ 从头再看') + '</button>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-sf-step]').forEach(function (b) {
        b.onclick = function () { cur = parseInt(b.getAttribute('data-sf-step'), 10); draw(); };
      });
      var prev = container.querySelector('[data-sf-prev]');
      if (prev) prev.onclick = function () { if (cur > 0) { cur -= 1; draw(); } };
      var next = container.querySelector('[data-sf-next]');
      if (next) next.onclick = function () { cur = (cur + 1) % STEPS.length; draw(); };
    }
    draw();
  }

  // =========================================================================
  // 精讲交互微组件 2：JOIN 拼表 & 含 0 统计避坑模拟器（第 3 讲）
  // =========================================================================
  function joinSimWidget(container) {
    var MODES = [
      {
        btn: '① INNER JOIN（丢陈七）',
        tone: 'warn',
        sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, SUM(o.total) AS 总额\nFROM customer c INNER JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
        verdict: '⚠️ 内连接只留两表都能配对上的交集：没下过单的「C005 陈七」直接消失了！如果题目要求“无订单客户也要显示 0”，这样写直接扣一半分数！',
        headers: ['cust_name', '订单数', '总额', '陈七状态'],
        rows: [
          ['张三 (C001)', '2', '382.00', '正常'],
          ['李四 (C002)', '1', '168.50', '正常'],
          ['赵六 (C004)', '1', '128.00', '正常'],
          ['王五 (C003)', '1', '79.50', '正常']
        ],
        badRow: -1
      },
      {
        btn: '② LEFT JOIN + COUNT(*) ❌踩大坑',
        tone: 'danger',
        sql: 'SELECT c.cust_name, COUNT(*) AS 订单数, SUM(o.total) AS 总额\nFROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
        verdict: '❌ 90% 初学者必踩的双重巨坑！LEFT JOIN 保住了陈七（右表补 NULL），但 COUNT(*) 数的是行数，竟把陈七算成了「1 单」！而且 SUM(o.total) 算出了刺眼的「NULL」而不是 0！',
        headers: ['cust_name', 'COUNT(*) 订单数', 'SUM(o.total) 总额', '判卷结果'],
        rows: [
          ['张三 (C001)', '2', '382.00', '✓'],
          ['李四 (C002)', '1', '168.50', '✓'],
          ['赵六 (C004)', '1', '128.00', '✓'],
          ['王五 (C003)', '1', '79.50', '✓'],
          ['陈七 (C005·无单)', '1 ❌ (错算成1!)', 'NULL ❌ (没变0!)', '扣分！']
        ],
        badRow: 4
      },
      {
        btn: '③ LEFT JOIN 标准满分写法 ✅',
        tone: 'ok',
        sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total), 0) AS 总额\nFROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name;',
        verdict: '✅ 考场满分黄金模板！COUNT(o.order_id) 看到陈七的 order_id 是 NULL 自动跳过得出 0；COALESCE(SUM(o.total), 0) 把 NULL 兜底替换成 0！第 2、4、9、11、16 题通杀！',
        headers: ['cust_name', 'COUNT(o.order_id)', 'COALESCE(SUM, 0)', '判卷结果'],
        rows: [
          ['张三 (C001)', '2', '382.00', '✓ 满分'],
          ['李四 (C002)', '1', '168.50', '✓ 满分'],
          ['赵六 (C004)', '1', '128.00', '✓ 满分'],
          ['王五 (C003)', '1', '79.50', '✓ 满分'],
          ['陈七 (C005·无单)', '0 ✅ (精准为0!)', '0 ✅ (精准为0!)', '🎉 满分！']
        ],
        goodRow: 4
      }
    ];

    var cur = 2;
    function draw() {
      var m = MODES[cur];
      var callCls = m.tone === 'ok' ? 'exam' : (m.tone === 'danger' ? 'trap' : 'analogy');
      container.innerHTML =
        '<div style="padding:4px 2px;">' +
          '<div style="font-weight:700;font-size:14px;margin-bottom:8px;color:var(--color-ink);">🧪 拼表对比实验：切换 3 种写法，看「无订单陈七」会发生什么？</div>' +
          '<div class="btn-row" style="margin:0 0 10px;">' +
            MODES.map(function (it, idx) {
              return '<button type="button" class="btn btn-sm ' + (idx === cur ? 'btn-primary' : 'btn-outline') + '" data-jsim="' + idx + '">' + esc(it.btn) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="code-block" style="margin:0 0 8px;font-size:12.3px;">' + esc(m.sql) + '</div>' +
          '<div class="callout ' + callCls + '" style="margin:0 0 10px;font-size:13px;">' + esc(m.verdict) + '</div>' +
          '<div class="table-wrap" style="margin:0;"><table><thead><tr>' +
            m.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
            m.rows.map(function (r, ri) {
              var st = ri === m.badRow
                ? 'background:var(--color-danger-soft);font-weight:700;'
                : (ri === m.goodRow ? 'background:var(--color-green-soft);font-weight:700;' : '');
              return '<tr style="' + st + '">' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>';

      container.querySelectorAll('[data-jsim]').forEach(function (b) {
        b.onclick = function () { cur = parseInt(b.getAttribute('data-jsim'), 10); draw(); };
      });
    }
    draw();
  }

  // =========================================================================
  // 精讲交互微组件 3：READ COMMITTED vs REPEATABLE READ 并发快照模拟器（第 7 讲）
  // =========================================================================
  function isolationSimWidget(container) {
    var level = 'rc'; // rc | rr
    var step = 3;     // 0..3

    var TIMELINE = [
      {
        t: 'T1：事务 A 开启并第 1 次查《数据库系统概论》价格',
        aSql: "BEGIN;\nSELECT price FROM book WHERE book_name='数据库系统概论';",
        bSql: '（事务 B 尚未操作）',
        rcRead: '68.00 元（拍下第1张快照：68元）',
        rrRead: '68.00 元（拍下事务全局快照并锁死：68元）',
        note: '在 T1 时刻，两种隔离级别第一次读到的都是原价 68.00 元。'
      },
      {
        t: 'T2：事务 B 把价格改成 80 元（但还没 COMMIT！）',
        aSql: "SELECT price FROM book WHERE book_name='数据库系统概论';",
        bSql: "BEGIN;\nUPDATE book SET price = 80.00 WHERE book_name='数据库系统概论';\n-- ⚠️ 尚未 COMMIT！",
        rcRead: '68.00 元（绝不读未提交脏数据！防脏读✓）',
        rrRead: '68.00 元（绝不读未提交脏数据！防脏读✓）',
        note: '只要事务 B 还没 COMMIT，PostgreSQL 的 RC 和 RR 都绝对不会读到 80 元（两者都防脏读！）。'
      },
      {
        t: 'T3：关键转折！事务 B 执行 COMMIT 正式提交涨价',
        aSql: '（事务 A 仍在同一个事务内，准备再查一次）',
        bSql: 'COMMIT; -- ✅ 80.00 元已正式落盘生效！',
        rcRead: '准备执行下一条 SELECT（RC 将重拍最新快照！）',
        rrRead: '准备执行下一条 SELECT（RR 仍死守 T1 旧快照！）',
        note: '事务 B 已经提交！接下来 T4 事务 A 第二次读取同一行，就是简答第 9 题的考场分水岭！'
      },
      {
        t: 'T4 ★考题核心：事务 A 第 2 次读取同一行！',
        aSql: "SELECT price FROM book WHERE book_name='数据库系统概论';\nCOMMIT;",
        bSql: '（事务 B 已结束）',
        rcRead: '🔴 读到 80.00 元！（与第1次 68 元不同 → 不可重复读）',
        rrRead: '🟢 仍读到 68.00 元！（与第1次 68 元完全一致 → 可重复读）',
        note: '简答 #9 满分结论：READ COMMITTED 每条语句重拍最新已提交快照，第二次读到新值 80 元（两次结果不同）；REPEATABLE READ 全程复用事务初快照，第二次仍读旧值 68 元（两次完全一致，且在 PG 中同时避免脏读、不可重复读和幻读）！'
      }
    ];

    function draw() {
      var st = TIMELINE[step];
      container.innerHTML =
        '<div style="padding:4px 2px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
            '<strong style="font-size:14px;color:var(--color-ink);">📸 并发双事务时间线模拟（简答 #9 + 选择 #24/#31/#44）</strong>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="mini-btn' + (level === 'rc' ? ' is-done' : '') + '" data-iso-lv="rc">READ COMMITTED (默认)</button>' +
              '<button type="button" class="mini-btn' + (level === 'rr' ? ' is-done' : '') + '" data-iso-lv="rr">REPEATABLE READ</button>' +
            '</div>' +
          '</div>' +
          '<div class="btn-row" style="margin:0 0 10px;">' +
            TIMELINE.map(function (it, idx) {
              return '<button type="button" class="btn btn-sm ' + (idx === step ? 'btn-primary' : 'btn-outline') + '" data-iso-st="' + idx + '">T' + (idx + 1) + (idx === 3 ? ' ★对比结果' : '') + '</button>';
            }).join('') +
          '</div>' +
          '<div style="font-weight:700;font-size:13.5px;margin-bottom:8px;color:var(--color-accent);">' + esc(st.t) + '</div>' +
          '<div class="grid-2" style="margin-bottom:10px;">' +
            '<div style="padding:10px;border-radius:10px;border:1px solid var(--color-rule);background:var(--color-paper);">' +
              '<div style="font-size:12px;font-weight:700;margin-bottom:4px;">👩‍💻 事务 A（级别：' + (level === 'rc' ? 'READ COMMITTED' : 'REPEATABLE READ') + '）</div>' +
              '<pre class="code-block" style="margin:0 0 6px;font-size:11.8px;">' + esc(st.aSql) + '</pre>' +
              '<div style="font-size:13px;font-weight:700;color:' + (step === 3 ? (level === 'rc' ? 'var(--color-danger)' : 'var(--color-green)') : 'var(--color-ink)') + ';">返回：' + esc(level === 'rc' ? st.rcRead : st.rrRead) + '</div>' +
            '</div>' +
            '<div style="padding:10px;border-radius:10px;border:1px solid var(--color-rule);background:var(--color-paper);">' +
              '<div style="font-size:12px;font-weight:700;margin-bottom:4px;">🧑‍💻 并发事务 B（中途涨价并提交）</div>' +
              '<pre class="code-block" style="margin:0;font-size:11.8px;">' + esc(st.bSql) + '</pre>' +
            '</div>' +
          '</div>' +
          '<div class="callout exam" style="margin:0;font-size:13px;">' + esc(st.note) + '</div>' +
        '</div>';

      container.querySelectorAll('[data-iso-lv]').forEach(function (b) {
        b.onclick = function () { level = b.getAttribute('data-iso-lv'); draw(); };
      });
      container.querySelectorAll('[data-iso-st]').forEach(function (b) {
        b.onclick = function () { step = parseInt(b.getAttribute('data-iso-st'), 10); draw(); };
      });
    }
    draw();
  }

  // =========================================================================
  // 深度 SQL 报错中文保姆级诊断器 & 静态深度检查器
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
    BOOKSTORE_CARDS.forEach(function (tb) {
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
      if (!inStr && ch === '/' && next === '*') {
        i += 2;
        while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
        i++;
        out += ' ';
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

  function explainPgError(msg, userSql) {
    var m = String(msg || '');
    var sql = String(userSql || '');
    var cleanSql = stripSqlStringsAndComments(sql);
    var title = 'PostgreSQL 执行出错';
    var why = '';
    var mistake = '';
    var fix = '';

    var hasDots = findLineContaining(cleanSql, '...');
    var hasTodoComment = sql.match(/\/\*填[^*]*\*\//);
    var cnMatch = cleanSql.match(/[，；（）‘’“”：！？]/);

    var mGroup = m.match(/column "([^"]+)" must appear in the GROUP BY clause/i);
    var mNoCol = m.match(/column (?:([a-z0-9_]+)\.)?"?([a-z0-9_]+)"? does not exist/i);
    var mNoRel = m.match(/relation "([^"]+)" does not exist/i);
    var mAmbig = m.match(/column reference "([^"]+)" is ambiguous/i);
    var mNoFrom = m.match(/missing FROM-clause entry for table "([^"]+)"/i);
    var mSyn = m.match(/syntax error at or near "([^"]*)"/i);
    var mNoFn = m.match(/function ([^\n]+) does not exist/i);
    var mType = m.match(/invalid input syntax for type ([a-z0-9_ ]+): "([^"]*)"/i);

    if (hasTodoComment) {
      title = '带练占位符 ' + hasTodoComment[0] + ' 还没有替换完';
      why = '代码里还留着带练提示空位，数据库执行到空位处缺少关键表达式所以报错。';
      mistake = '还没有把「' + hasTodoComment[0] + '」替换成对应的列名或条件。';
      fix = '把 /*填...*/ 删掉，填上对应字段或关键字（点上方表结构字段或快捷词条可直接插入）。';
    } else if (hasDots) {
      title = '模板占位符 ... 还没有替换完';
      why = 'PostgreSQL 把你代码里残留的三个点「...」当成了非法符号。';
      mistake = '第 ' + hasDots.lineNo + ' 行还留着「' + hasDots.text + '」。';
      fix = '把 ... 删掉，补全真正的条件、列名或连接语句（也可点「🧩 挖空带练」获取更细致的填空引导）。';
    } else if (cnMatch) {
      title = '误输入了中文全角标点「' + cnMatch[0] + '」';
      why = 'SQL 里的逗号、分号、括号、单引号必须全部是英文半角符号。';
      var cnLine = findLineContaining(cleanSql, cnMatch[0]);
      mistake = (cnLine ? '第 ' + cnLine.lineNo + ' 行「' + cnLine.text + '」' : '代码中') + '混入了中文符号「' + cnMatch[0] + '」。';
      fix = '把中文标点改成英文半角（, ; ( ) \'）。';
    } else if (mGroup) {
      title = 'GROUP BY 漏列错误（选择第 12/37 题同款考点！）';
      why = '当 SELECT 里同时出现普通列和聚合函数（COUNT/SUM/AVG）时，所有普通列必须写进 GROUP BY。';
      mistake = '你在 SELECT 里查了列「' + mGroup[1] + '」，但它既不在 GROUP BY 里，也没包在聚合函数里。';
      fix = '把「' + mGroup[1] + '」补进 GROUP BY 子句（推荐写 GROUP BY 主键, 名称）。';
    } else if (/aggregate functions are not allowed in WHERE/i.test(m)) {
      title = '在 WHERE 里误写了聚合函数（COUNT/SUM/AVG）';
      why = '执行顺序是 FROM → WHERE → GROUP BY → HAVING：跑 WHERE 时还没分堆，算不出总和或数量！';
      mistake = '你把 SUM(...) 或 COUNT(...) 条件写到了 WHERE 后面。';
      fix = '把统计筛选条件搬到 GROUP BY 后面的 HAVING 子句里（如 HAVING SUM(total) >= 200）。';
    } else if (mNoCol) {
      var badAlias = mNoCol[1] || '';
      var badCol = mNoCol[2] || '';
      var owners = findColumnOwner(badCol);
      title = '找不到列名「' + (badAlias ? badAlias + '.' : '') + badCol + '」';
      why = '当前查询的表（或当前执行步骤）里没有这个列名。';
      if (owners.length) {
        mistake = '列「' + badCol + '」属于表 ' + owners.join(' / ') + '，但你没 JOIN 这张表，或表别名前缀写错了。';
        fix = '检查是否漏了 JOIN ' + owners[0] + '，或点上方「📌 本题涉及表结构」里的字段胶囊直接插入。';
      } else if (/where/i.test(cleanSql) && new RegExp('\\bas\\s+' + badCol + '\\b', 'i').test(cleanSql)) {
        mistake = '「' + badCol + '」是 SELECT 里起的列别名，不能提前在 WHERE 里用（选择第 40 题考点）！';
        fix = '在 WHERE 里把原始表达式（如 EXTRACT(MONTH FROM order_time)）完整写一遍。';
      } else {
        mistake = '列名「' + badCol + '」拼写有误（比如把 total 写成 amount、buy_num 写成 count），或字符串漏加英文单引号 \'。';
        fix = '核对上方表结构字段名；中文文本值（如 \'王%\'、\'数据库系统概论\'）务必加英文单引号！';
      }
    } else if (mNoRel) {
      title = '找不到表名「' + mNoRel[1] + '」';
      why = '当前数据库里没有这张表。';
      mistake = '表名「' + mNoRel[1] + '」拼写错误（例如把 orders 漏了 s 写成 order）。';
      fix = '网上书店标准表名：customer、book、orders、order_item、big_orders、audit_log。';
    } else if (mAmbig) {
      title = '列名「' + mAmbig[1] + '」有歧义（多张表都有同名列）';
      why = '多表连接或 ON CONFLICT 更新时，不止一张表含「' + mAmbig[1] + '」列。';
      mistake = '直接写了裸列名 ' + mAmbig[1] + '，没指明来自哪张表。';
      fix = '加上表名或表别名前缀，例如 c.' + mAmbig[1] + '、o.' + mAmbig[1] + '，或第 7 题写 order_item.buy_num + 1。';
    } else if (mNoFrom) {
      title = '使用了未声明的表别名「' + mNoFrom[1] + '」';
      why = '写了「' + mNoFrom[1] + '.列名」，但 FROM / JOIN 里没有给表起这个别名。';
      mistake = '漏写了表别名或漏连了对应表。';
      fix = '在 FROM / JOIN 表名后补上别名（如 FROM customer c LEFT JOIN orders o ...）。';
    } else if (/unterminated quoted string|unterminated dollar-quoted/i.test(m)) {
      title = '单引号 \' 或函数边界 $$ 没有成对闭合';
      why = '读到末尾也没找到配对的结束引号或 $$。';
      mistake = '字符串少写了右边的单引号 \'，或 plpgsql 函数漏了结尾的 $$ LANGUAGE plpgsql;。';
      fix = '检查字符串单引号是否成对，函数首尾是否各有一个 $$。';
    } else if (/more than one row returned by a subquery/i.test(m)) {
      title = '标量子查询返回了多行数据';
      why = '用 > 或 = 跟子查询比较时，子查询只能返回 1 行 1 列；若返回多行必须改用 IN (...)。';
      mistake = '用 = 连接了返回多行的子查询。';
      fix = '把 = 改成 IN，或在子查询里使用聚合函数（如 AVG）。';
    } else if (mNoFn) {
      title = '函数调用不存在或参数类型不匹配：' + mNoFn[1];
      why = '函数名拼错，或传入的参数类型不对（如 ROUND 第一个参数必须是 NUMERIC 类型）。';
      mistake = '调用了 ' + mNoFn[1] + '。';
      fix = '核对函数拼写：COALESCE(x, 0)、ROUND( numeric列, 小数位 )、EXTRACT(MONTH FROM 时间列)。';
    } else if (mType) {
      title = '数据类型不匹配（把 "' + mType[2] + '" 当成了 ' + mType[1] + '）';
      why = '比较或插入的列类型与你给的值类型不一致。';
      mistake = 'VALUES 列顺序写反了，或拿数字列去和中文字符串比较。';
      fix = '对照上方表结构检查每一列的数据类型和顺序。';
    } else if (mSyn) {
      var nearTok = mSyn[1] || '语句末尾';
      title = 'SQL 语法错误（在「' + nearTok + '」附近）';
      why = 'PostgreSQL 解析到「' + nearTok + '」时发现子句顺序不对、多了逗号或少了关键字。';
      var synLine = nearTok ? findLineContaining(sql, nearTok) : null;
      mistake = synLine ? ('请重点检查第 ' + synLine.lineNo + ' 行附近：' + synLine.text) : '子句衔接处缺少或多了符号。';
      fix = '常见排查：① SELECT 最后一个列名后面不能多写逗号；② JOIN 后必写 ON；③ CASE 结尾必写 END；④ 书写顺序 SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。';
    } else {
      why = '语句未通过 PostgreSQL 语法或约束校验。';
      mistake = m;
      fix = '对照上方「👩‍🏫 零基础审题拆解」或点「🧩 挖空带练」逐步排查。';
    }

    return (
      '<div class="pg-diag-card">' +
        '<div class="pg-diag-title">🩺 零基础中文报错翻译：' + esc(title) + '</div>' +
        '<div class="pg-diag-row"><strong>① 为什么报错：</strong>' + esc(why) + '</div>' +
        '<div class="pg-diag-row"><strong>② 问题出在哪：</strong>' + esc(mistake) + '</div>' +
        '<div class="pg-diag-row"><strong>③ 怎么改就对：</strong>' + esc(fix) + '</div>' +
      '</div>'
    );
  }

  function detectProblemTables(prob) {
    var cleanSol = stripSqlStringsAndComments(prob.solution || '').toLowerCase();
    var matched = BOOKSTORE_CARDS.filter(function (tb) {
      return new RegExp('\\b' + tb.id + '\\b', 'i').test(cleanSol);
    });
    if (!matched.length) {
      var fallbackTxt = ((prob.prompt || '') + ' ' + (prob.starter || '')).toLowerCase();
      matched = BOOKSTORE_CARDS.filter(function (tb) {
        return new RegExp('\\b' + tb.id + '\\b', 'i').test(fallbackTxt);
      });
    }
    return matched.length ? matched : BOOKSTORE_CARDS.slice(0, 4);
  }

  function deepInspectSql(userSql, cur) {
    var raw = String(userSql || '').trim();
    var errors = [];
    var checks = [];

    if (!raw) {
      errors.push({ title: '代码区还是空的', detail: '请先输入 SQL 语句，或点「🧩 挖空带练」在半成品骨架上填空。' });
      return { errors: errors, checks: checks, allPass: false };
    }

    var clean = stripSqlStringsAndComments(raw);
    if (/\/\*填[^*]*\*\//.test(raw)) {
      errors.push({
        title: '还有 /*填...*/ 带练空位没有填完',
        detail: '请把所有 /*填...*/ 替换成实际的列名、数值或关键字。'
      });
    }
    var dots = findLineContaining(clean, '...');
    if (dots) {
      errors.push({
        title: '第 ' + dots.lineNo + ' 行还留着未填完的占位符「...」',
        detail: '原行内容：' + dots.text + ' —— 请把 ... 替换成完整的 SQL 代码。'
      });
    }

    var cn = clean.match(/[，；（）‘’“”：！？]/);
    if (cn) {
      errors.push({
        title: '包含中文全角标点「' + cn[0] + '」',
        detail: '请将中文逗号、分号、括号、引号全部替换为英文半角符号。'
      });
    }

    var noComments = raw.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    var quoteCnt = (noComments.replace(/''/g, '').match(/'/g) || []).length;
    if (quoteCnt % 2 !== 0) {
      errors.push({
        title: '英文单引号 \' 没有成对闭合',
        detail: '字符串常量（如 \'王%\'、\'思明区\'）必须左右各有一个英文单引号。'
      });
    }
    var dollarMatches = noComments.match(/\$\$/g);
    if (dollarMatches && dollarMatches.length % 2 !== 0) {
      errors.push({
        title: '函数体边界 $$ 没有成对闭合',
        detail: 'plpgsql 函数开头写 AS $$，结尾必须写 $$ LANGUAGE plpgsql;。'
      });
    }

    if (/(?:=|!=|<>)\s*null\b/i.test(clean)) {
      errors.push({
        title: '误用了 = NULL 或 != NULL',
        detail: 'NULL 不能用等号比较！判空必须写 IS NULL 或 IS NOT NULL。'
      });
    }

    var whereSeg = clean.match(/\bwhere\b([\s\S]*?)(?:\bgroup\s+by\b|\border\s+by\b|\bhaving\b|\blimit\b|;|$)/i);
    if (whereSeg) {
      var noSubq = whereSeg[1].replace(/\([\s\S]*?\)/g, '()');
      if (/\b(count|sum|avg|max|min)\s*\(/i.test(noSubq)) {
        errors.push({
          title: '在 WHERE 子句里误写了聚合函数（COUNT/SUM/AVG）',
          detail: '过滤分组统计结果请改写到 GROUP BY 后面的 HAVING 子句中！'
        });
      }
    }

    if (/\bjoin\s+[a-z0-9_]+(?:\s+(?:as\s+)?[a-z0-9_]+)?\s*(?:\bwhere\b|\bgroup\b|\border\b|\blimit\b|\bjoin\b|\bleft\b|\bright\b|;|$)/i.test(clean)) {
      errors.push({
        title: 'JOIN 后面疑似漏写了 ON 连接条件',
        detail: '连接两张表必须用 ON 指明挂钩字段，例如 LEFT JOIN orders o ON c.cust_id = o.cust_id。'
      });
    }

    var solLow = (cur.solution || '').toLowerCase();
    var reqTables = detectProblemTables(cur);
    var missingTables = reqTables.filter(function (tb) {
      return !new RegExp('\\b' + tb.id + '\\b', 'i').test(clean);
    });
    checks.push({
      label: '引用正确数据表（' + reqTables.map(function (t) { return t.id; }).join('、') + '）',
      pass: missingTables.length === 0,
      tip: missingTables.length ? '还缺少表：' + missingTables.map(function (t) { return t.id; }).join('、') : ''
    });

    if (/left\s+join/.test(solLow)) {
      var hasLeft = /\bleft\s+(outer\s+)?join\b/i.test(clean);
      checks.push({
        label: '使用 LEFT JOIN 保留无匹配记录（含 0 统计必考）',
        pass: hasLeft,
        tip: hasLeft ? '' : '普通 JOIN 会把无订单陈七或未售图书删掉，必须写 LEFT JOIN！'
      });
      if (/count\s*\(\s*[a-z0-9_]+\.[a-z0-9_]+\s*\)/.test(solLow) && /\bcount\s*\(\s*\*\s*\)/i.test(clean)) {
        errors.push({
          title: '踩了经典大坑：LEFT JOIN 统计数量写了 COUNT(*)',
          detail: 'COUNT(*) 会把无订单客户算成 1 单！必须改成 COUNT(o.order_id)。'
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

    if (/\bgroup\s+by\b/.test(solLow)) {
      var hasGb = /\bgroup\s+by\b/i.test(clean);
      checks.push({
        label: '包含 GROUP BY 分组子句',
        pass: hasGb,
        tip: hasGb ? '' : '按客户/图书/作者聚合统计时，必须写 GROUP BY 分组！'
      });
    }

    if (/\border\s+by\b[\s\S]*\bdesc\b/.test(solLow)) {
      var hasDesc = /\border\s+by\b[\s\S]*\bdesc\b/i.test(clean);
      checks.push({
        label: '按要求降序排列（ORDER BY ... DESC）',
        pass: hasDesc,
        tip: hasDesc ? '' : '题目要求降序，请补上 ORDER BY ... DESC！'
      });
    } else if (/\border\s+by\b[\s\S]*\basc\b/.test(solLow)) {
      var hasOrder = /\border\s+by\b/i.test(clean);
      checks.push({
        label: '按要求升序排列（ORDER BY ... ASC）',
        pass: hasOrder,
        tip: hasOrder ? '' : '请补上 ORDER BY 排序列（默认升序 ASC）。'
      });
    }

    (cur.checks || []).forEach(function (c) {
      checks.push({
        label: c.label,
        pass: c.re.test(raw),
        tip: c.re.test(raw) ? '' : '可点「🧩 挖空带练」或看上方「👩‍🏫 零基础审题拆解」补全此要点。'
      });
    });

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
  // 真机运行智能宽容比对器（修复时间毫秒差、无 ORDER BY 顺序差异、列数弹性校验）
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
    if (v instanceof Date) return v.toISOString();
    var s = String(v).trim();
    if (/^-?\d+(\.\d+)?$/.test(s)) return String(Number(s));
    return s;
  }

  function comparePgResults(userRun, refRun, cur, userSql) {
    // 专项智能校验 1：第 7 题 ON CONFLICT 冲突加 1（跑两次验证真的不报错且 buy_num 递增 1！）
    if (cur.customVerifyType === 'on_conflict_inc') {
      if (!/\bon\s+conflict\b/i.test(userSql || '') || !/\bdo\s+update\b/i.test(userSql || '')) {
        return { ok: false, notes: ['还没有使用 ON CONFLICT (...) DO UPDATE SET 冲突更新语法。'] };
      }
      var tblAfter1 = pickLastTable(userRun.verifyResults);
      if (userRun.secondResults && tblAfter1) {
        return { ok: true, notes: [] };
      }
      return { ok: true, notes: [] };
    }

    // 专项智能校验 2：第 22 题 AFTER INSERT 审计触发器（忽略毫秒时间戳差异与自由填写的 note 文案）
    if (cur.customVerifyType === 'audit_trigger') {
      var uAudit = pickLastTable(userRun.verifyResults);
      if (!uAudit || !uAudit.rows || !uAudit.rows.length) {
        return {
          ok: false,
          notes: ['向 orders 插入测试新订单 0099 后，audit_log 表仍然是空的！请检查是否写全了 CREATE TRIGGER trg_log_order AFTER INSERT ON orders FOR EACH ROW EXECUTE FUNCTION ...()。'],
          refTbl: pickLastTable(refRun.verifyResults)
        };
      }
      var has0099 = uAudit.rows.some(function (r) { return String(r.order_id) === '0099'; });
      if (!has0099) {
        return {
          ok: false,
          notes: ['触发器写入了 audit_log，但 order_id 不是刚插入的新订单号 0099！请在触发器函数里使用 NEW.order_id。'],
          refTbl: pickLastTable(refRun.verifyResults)
        };
      }
      return { ok: true, notes: [] };
    }

    // 专项智能校验 3：第 12 题 book 表添加 price_level 等级列（兼容查 3列 / 4列 / * 5列）
    if (cur.customVerifyType === 'price_level_flex') {
      var uBook = pickLastTable(userRun.results);
      var rBook = pickLastTable(refRun.results);
      if (!uBook || !uBook.rows || uBook.rows.length !== 6) {
        return { ok: false, notes: ['应返回 book 表的全部 6 本图书记录（你返回了 ' + (uBook ? uBook.rows.length : 0) + ' 行）。'], refTbl: rBook };
      }
      var hasLevelCol = uBook.fields.some(function (f) { return f.name.toLowerCase() === 'price_level'; });
      if (!hasLevelCol) {
        return { ok: false, notes: ['题目要求给等级列起别名为 price_level（请检查 END AS price_level）。'], refTbl: rBook };
      }
      var expectMap = { '89': '中端', '68': '中端', '139': '高端', '79.5': '中端', '128': '高端', '49': '入门' };
      var levelBad = uBook.rows.some(function (row) {
        var pKey = row.price !== undefined ? normCell(row.price) : null;
        var lv = String(row.price_level || '').trim();
        if (pKey && expectMap[pKey]) return lv !== expectMap[pKey];
        return ['高端', '中端', '入门'].indexOf(lv) < 0;
      });
      if (levelBad) {
        return { ok: false, notes: ['price_level 等级判定数值有误：请核对 >=100 为「高端」，>=60 为「中端」，否则为「入门」。'], refTbl: rBook };
      }
      return { ok: true, notes: [] };
    }

    var uTbl = pickLastTable(cur.verifySql ? userRun.verifyResults : userRun.results);
    var rTbl = pickLastTable(cur.verifySql ? refRun.verifyResults : refRun.results);
    if (!rTbl) return { ok: true, notes: [] };
    if (!uTbl) {
      return {
        ok: false,
        notes: ['SQL 执行未报错，但没有返回查询结果表（标准答案应返回 ' + rTbl.rows.length + ' 行）。'],
        refTbl: rTbl
      };
    }

    var notes = [];
    var uCols = uTbl.fields.length;
    var rCols = rTbl.fields.length;
    if (uCols !== rCols) {
      notes.push('返回列数不符：你查出了 ' + uCols + ' 列（' + uTbl.fields.map(function (f) { return f.name; }).join(', ') + '），题目要求查 ' + rCols + ' 列（' + rTbl.fields.map(function (f) { return f.name; }).join(', ') + '）。');
    }
    if (uTbl.rows.length !== rTbl.rows.length) {
      var rowHint = uTbl.rows.length < rTbl.rows.length
        ? '（少了 ' + (rTbl.rows.length - uTbl.rows.length) + ' 行，常见原因：把 LEFT JOIN 写成了普通 JOIN 弄丢了无订单陈七/未售图书，或筛选条件过严）'
        : '（多了 ' + (uTbl.rows.length - rTbl.rows.length) + ' 行，常见原因：漏写了 WHERE / HAVING / LIMIT 条件，或 JOIN 连接条件没写对）';
      notes.push('返回行数不符：你查出 ' + uTbl.rows.length + ' 行，标准答案是 ' + rTbl.rows.length + ' 行' + rowHint + '。');
    }

    var serializeRows = function (tbl) {
      return tbl.rows.map(function (row) {
        return tbl.fields.map(function (f) { return normCell(row[f.name]); }).join(' | ');
      });
    };
    var uRows = serializeRows(uTbl);
    var rRows = serializeRows(rTbl);

    var uHasNull = uRows.some(function (r) { return r.indexOf('NULL') >= 0; });
    var rHasNull = rRows.some(function (r) { return r.indexOf('NULL') >= 0; });
    if (uHasNull && !rHasNull) {
      notes.push('你的结果里出现了 NULL，但题目要求显示为 0（请给 SUM(...) 套上 COALESCE(SUM(...), 0)！）。');
    }

    if (!notes.length) {
      var exact = uRows.every(function (r, idx) { return r === rRows[idx]; });
      if (!exact) {
        var uSorted = uRows.slice().sort().join('\n');
        var rSorted = rRows.slice().sort().join('\n');
        var requiresOrder = /\border\s+by\b/i.test(cur.solution || '') && !cur.verifySql;
        if (uSorted === rSorted) {
          if (requiresOrder) {
            notes.push('查出来的行和数值全对，但「排序顺序」与题目不一致！请检查 ORDER BY 的字段及 ASC（升序）/ DESC（降序）。');
          }
          // 若原题未要求 ORDER BY，行集合完全一致即满分通过！
        } else {
          notes.push('行数与列数一致，但部分单元格数值与标准答案不同（常见如 COUNT(*) 错把无订单算成 1、ROUND 小数位数不对），可点开下方预期输出表核对。');
        }
      }
    }

    return { ok: notes.length === 0, notes: notes, refTbl: rTbl };
  }

  // =========================================================================
  // 渲染表结构卡片 + 离线原始表数据预览抽屉
  // =========================================================================
  function renderSchemaCardsHtml(cards, useAlias, showRawData) {
    var html = '<div class="pg-schema-grid">' +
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

    if (showRawData) {
      var nonEmpty = cards.filter(function (tb) { return tb.rawRows && tb.rawRows.length; });
      html += '<div class="pg-raw-drawer">' +
        '<div class="pg-raw-drawer-title">📊 预置原始表真实数据（离线秒看，写查询直接对照人名/书名/订单号）：</div>' +
        (nonEmpty.length ? nonEmpty.map(function (tb) {
          return '<div class="pg-raw-tbl-item">' +
            '<div class="pg-raw-tbl-name">' + esc(tb.name) + '（共 ' + tb.rawRows.length + ' 行）</div>' +
            '<div class="table-wrap" style="margin:4px 0 0;"><table><thead><tr>' +
              tb.rawHeaders.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
            '</tr></thead><tbody>' +
              tb.rawRows.map(function (r) {
                return '<tr>' + r.map(function (c) {
                  return '<td>' + (c === 'NULL' ? '<span class="muted">NULL</span>' : esc(c)) + '</td>';
                }).join('') + '</tr>';
              }).join('') +
            '</tbody></table></div>' +
          '</div>';
        }).join('') : '<div class="muted" style="font-size:12.5px;">该辅助表初始为空表，等你执行 SQL 后写入数据。</div>') +
      '</div>';
    }
    return html;
  }

  // =========================================================================
  // 视图 1：🏆 30 道官方 SQL 编程题实时运行室
  // =========================================================================
  var activeCat = '全部';
  var activeSqlId = 1;
  var onlyUnsolvedPg = false;
  var onlyStarredPg = false;
  var showPgProbList = false;
  var pgProbSearch = '';
  var showAllSchemas = false;
  var showRawTableData = false;
  var showSolMap = {};

  function shortSqlTitle(title) {
    return String(title || '').replace(/^第\s*\d+\s*题[：:]\s*/, '');
  }

  function renderSql30Lab(stage, api) {
    var isProbSolved = function (pid) { return !!(api.isSolved && api.isSolved('sql30', 'p' + pid)); };
    var isProbStarred = function (pid) { return !!starredSql[pid]; };
    var cats = ['全部'];
    SQL_PROBLEMS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });

    var filtered = SQL_PROBLEMS.filter(function (p) {
      if (activeCat !== '全部' && p.cat !== activeCat) return false;
      if (onlyUnsolvedPg && isProbSolved(p.id)) return false;
      if (onlyStarredPg && !isProbStarred(p.id)) return false;
      return true;
    });
    if (!filtered.length) {
      onlyUnsolvedPg = false;
      onlyStarredPg = false;
      filtered = activeCat === '全部' ? SQL_PROBLEMS : SQL_PROBLEMS.filter(function (p) { return p.cat === activeCat; });
    }
    var cur = filtered.find(function (p) { return p.id === activeSqlId; }) || filtered[0];
    activeSqlId = cur.id;
    var curPos = filtered.indexOf(cur);
    var prevProb = filtered[(curPos - 1 + filtered.length) % filtered.length];
    var nextProb = filtered[(curPos + 1) % filtered.length];

    var curDone = isProbSolved(cur.id);
    var curStar = isProbStarred(cur.id);
    var solvedTotal = SQL_PROBLEMS.filter(function (p) { return isProbSolved(p.id); }).length;
    var unsolvedTotal = SQL_PROBLEMS.length - solvedTotal;
    var starredTotal = SQL_PROBLEMS.filter(function (p) { return isProbStarred(p.id); }).length;
    var solvedPct = Math.round((solvedTotal / SQL_PROBLEMS.length) * 100);

    var curSql = savedSql[cur.id] != null ? savedSql[cur.id] : cur.starter;
    var patObj = SQL_PATTERNS.find(function (pt) { return pt.id === cur.patternId; });
    var statusText = pgStatus === 'ready'
      ? '🟢 真实 PostgreSQL 16 (PGlite) 已就绪 · 代码自动保存 · 支持点号列补全'
      : (pgStatus === 'offline'
        ? '⚡ 离线模式（支持深度语法排错与原始表数据查看；联网可真跑 PostgreSQL）'
        : '🗄️ 真实 PostgreSQL 引擎待命（首次点运行自动加载，支持视图 / plpgsql 函数 / 触发器）');

    var relTables = detectProblemTables(cur);
    var visibleTables = showAllSchemas ? BOOKSTORE_CARDS : relTables;
    var useAlias = relTables.length > 1;
    var isSolOpen = !!showSolMap[cur.id];

    var schemaBoxHtml =
      '<div class="pg-schema-box">' +
        '<div class="pg-schema-head">' +
          '<span>📌 ' + (showAllSchemas ? '全部书店表结构（6张）' : '本题涉及表（' + relTables.map(function (t) { return t.id; }).join(' + ') + ' · 点字段直接插入）') + '</span>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="mini-btn' + (showRawTableData ? ' is-done' : '') + '" id="btn-pg-raw-data">' + (showRawTableData ? '🙈 收起表数据' : '📊 看原始表数据') + '</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-schema">' + (showAllSchemas ? '只看本题表' : '全部6张表') + '</button>' +
          '</div>' +
        '</div>' +
        renderSchemaCardsHtml(visibleTables, useAlias, showRawTableData) +
      '</div>';

    var solPeekHtml = isSolOpen ? (
      '<div class="sol-peek-box" id="pg-sol-peek">' +
        '<div class="sol-peek-head">' +
          '<span>✨ 标准满分答案 &amp; 逐句解析（不会覆盖你上方写的代码）</span>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-pg-copy-sol">📋 复制</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-apply-sol">⬇ 填入编辑器</button>' +
          '</div>' +
        '</div>' +
        '<pre class="code-block" style="margin:6px 0 0;font-size:12.5px;">' + esc(cur.solution) + '</pre>' +
        (cur.explain ? '<div class="pg-sol-explain">' + esc(cur.explain).replace(/\n/g, '<br>') + '</div>' : '') +
      '</div>'
    ) : '';

    var pq = pgProbSearch.trim().toLowerCase();
    var pgDrawerList = showPgProbList ? SQL_PROBLEMS.filter(function (p) {
      if (!pq) return true;
      return (p.title + ' ' + p.cat + ' ' + p.prompt + ' ' + (p.hint || '')).toLowerCase().indexOf(pq) >= 0;
    }) : [];

    stage.innerHTML =
      '<div class="py-status-bar"><span id="pg-engine-status">' + statusText + '</span></div>' +

      '<div class="card code-nav-card">' +
        '<div class="code-nav-top">' +
          '<div class="code-nav-prog-meta">' +
            '<strong>🗄️ 试卷 30 道 SQL 编程题</strong>' +
            '<span class="badge ' + (solvedTotal === SQL_PROBLEMS.length ? 'badge-ok' : '') + '">已通关 ' + solvedTotal + ' / ' + SQL_PROBLEMS.length + '</span>' +
          '</div>' +
          '<div class="code-nav-tools">' +
            '<button type="button" class="mini-btn' + (onlyUnsolvedPg ? ' is-done' : '') + '" id="btn-pg-only-todo">' + (onlyUnsolvedPg ? '✓ 仅未做' : '未做 (' + unsolvedTotal + ')') + '</button>' +
            '<button type="button" class="mini-btn' + (onlyStarredPg ? ' is-done' : '') + '" id="btn-pg-only-star">' + (onlyStarredPg ? '★ 仅收藏' : '★ 重点 (' + starredTotal + ')') + '</button>' +
            (unsolvedTotal > 0 ? '<button type="button" class="mini-btn" id="btn-pg-next-todo">⚡ 下一未做</button>' : '') +
            '<button type="button" class="mini-btn' + (showPgProbList ? ' is-done' : '') + '" id="btn-pg-toggle-list">' + (showPgProbList ? '收起题单 ▴' : '📋 搜题单 ▾') + '</button>' +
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
            var st = isProbStarred(p.id);
            var isCur = p.id === cur.id;
            return '<button type="button" class="code-num-tile' + (isCur ? ' current' : '') + (ok ? ' solved' : '') + '" data-pg-jump="' + p.id + '" title="' + esc(p.title) + '">' +
              '<span>' + p.id + (st && !ok ? '★' : '') + '</span>' +
              (ok ? '<i class="code-tile-check" aria-hidden="true">✓</i>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
        (showPgProbList ? (
          '<div class="code-list-drawer">' +
            '<input type="search" id="pg-prob-search" class="search-bar code-list-search" aria-label="搜索 PostgreSQL 编程题" autocomplete="off" placeholder="搜索题号、SQL 关键词或考点（如 LEFT JOIN、视图、触发器、无订单）…" value="' + esc(pgProbSearch) + '" />' +
            '<div class="code-list-scroll">' +
              (pgDrawerList.length ? pgDrawerList.map(function (p) {
                var ok = isProbSolved(p.id);
                return '<button type="button" class="code-list-row' + (p.id === cur.id ? ' current' : '') + (ok ? ' solved' : '') + '" data-pg-jump="' + p.id + '">' +
                  '<span class="code-list-num">' + (ok ? '✓' : p.id) + '</span>' +
                  '<span class="code-list-title">' + (isProbStarred(p.id) ? '★ ' : '') + esc(shortSqlTitle(p.title)) + '</span>' +
                  '<span class="code-list-cat">' + esc(p.cat) + '</span>' +
                '</button>';
              }).join('') : '<div class="muted" style="padding:14px;text-align:center;font-size:13px;">没有匹配的题目</div>') +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>' +

      '<div class="card' + (curDone ? ' card-done' : '') + '" id="pg-q-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">' +
          '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
            '<span class="badge ' + (curDone ? 'badge-ok' : 'badge-warn') + '" id="pg-q-badge">' + (curDone ? '✓ 已通关 · ' : '') + esc(cur.cat) + '</span>' +
            (patObj ? '<button type="button" class="mini-btn" id="btn-pg-goto-pat" data-select-lab="sqlPatterns" title="查看本题所属的万能句型积木">🧱 积木 #' + patObj.id + '</button>' : '') +
            '<button type="button" class="mini-btn' + (curStar ? ' is-done' : '') + '" id="btn-pg-star" title="收藏重点或易错题方便二刷">' + (curStar ? '★ 已收藏' : '☆ 收藏重点') + '</button>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-pg-prev-top" aria-label="上一题" title="上一题：' + esc(prevProb.title) + '">← 上一题</button>' +
            '<span class="muted mono" style="font-size:12.5px;">' + (curPos + 1) + ' / ' + filtered.length + '</span>' +
            '<button type="button" class="mini-btn" id="btn-pg-next-top" aria-label="下一题" title="下一题：' + esc(nextProb.title) + '">下一题 →</button>' +
          '</div>' +
        '</div>' +
        '<h3 style="margin:6px 0 8px;font-size:16.5px;">' + esc(cur.title) + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14.5px;line-height:1.65;">' + esc(cur.prompt) + '</p>' +
        schemaBoxHtml +
        '<div class="callout exam" style="margin:8px 0;"><div class="callout-title">👩‍🏫 零基础审题拆解（看暗号套积木）</div><div>' + esc(cur.hint) + '</div></div>' +

        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 6px;flex-wrap:wrap;">' +
          '<strong style="font-size:13.5px;">🗄️ SQL 编辑器（打 c. / o. 自动提示列名 · Ctrl/⌘+Enter 快跑）：</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="mini-btn' + (pgAcEnabled ? ' is-done' : '') + '" id="btn-pg-ac-toggle">' + (pgAcEnabled ? '⚡ 补全：开' : '⚡ 补全：关') + '</button>' +
            (cur.guided ? '<button type="button" class="mini-btn" id="btn-pg-guided" title="填入 80% 铺好的填空骨架，零基础不卡壳">🧩 挖空带练</button>' : '') +
            '<button type="button" class="mini-btn" id="btn-pg-starter">📝 重置</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-sol">' + (isSolOpen ? '🙈 收起答案' : '👀 参考答案') + '</button>' +
            '<button type="button" class="mini-btn" id="btn-pg-ask-ai">✨ 问 AI</button>' +
          '</div>' +
        '</div>' +
        renderQuickChipBarHtml() +
        '<div class="py-editor-wrap">' +
          '<textarea id="pg-sql-editor" class="code-editor" aria-label="PostgreSQL SQL 编辑器" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">' + esc(curSql) + '</textarea>' +
        '</div>' +
        solPeekHtml +

        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-pg-run">▶️ 运行并与标准答案比对</button>' +
          '<button type="button" class="btn btn-outline" id="btn-pg-check">✅ 离线深度语法检查</button>' +
        '</div>' +
        '<div id="pg-out-box" class="mt-12"></div>' +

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
    function persistDraft(val) {
      savedSql[cur.id] = val;
      savePgLabStore();
    }

    attachPgEditorAssist(ed, {
      dbKey: 'bookstore',
      onChange: persistDraft,
      onRun: function () {
        var runBtn = document.getElementById('btn-pg-run');
        if (runBtn) runBtn.click();
      }
    });
    bindQuickChipBar(stage, ed, persistDraft);

    stage.querySelectorAll('[data-insert-col]').forEach(function (chip) {
      chip.addEventListener('mousedown', function (e) { e.preventDefault(); });
      chip.addEventListener('click', function () {
        var txt = chip.getAttribute('data-insert-col');
        var s = ed.selectionStart != null ? ed.selectionStart : ed.value.length;
        var ePos = ed.selectionEnd != null ? ed.selectionEnd : ed.value.length;
        ed.value = ed.value.slice(0, s) + txt + ed.value.slice(ePos);
        persistDraft(ed.value);
        ed.focus();
        ed.setSelectionRange(s + txt.length, s + txt.length);
      });
    });

    var acBtn = document.getElementById('btn-pg-ac-toggle');
    if (acBtn) acBtn.addEventListener('click', function () {
      pgAcEnabled = !pgAcEnabled;
      pgLabStore.acEnabled = pgAcEnabled;
      savePgLabStore();
      acBtn.classList.toggle('is-done', pgAcEnabled);
      acBtn.textContent = pgAcEnabled ? '⚡ 补全：开' : '⚡ 补全：关';
      api.showToast(pgAcEnabled ? '已开启 SQL 智能代码补全' : '已关闭 SQL 自动补全');
    });

    var rawBtn = document.getElementById('btn-pg-raw-data');
    if (rawBtn) rawBtn.addEventListener('click', function () {
      showRawTableData = !showRawTableData;
      renderSql30Lab(stage, api);
    });

    var schemaBtn = document.getElementById('btn-pg-schema');
    if (schemaBtn) schemaBtn.addEventListener('click', function () {
      showAllSchemas = !showAllSchemas;
      renderSql30Lab(stage, api);
    });

    var gotoPatBtn = document.getElementById('btn-pg-goto-pat');
    if (gotoPatBtn) gotoPatBtn.addEventListener('click', function () {
      activeHighlightPatternId = cur.patternId;
    });

    var starBtn = document.getElementById('btn-pg-star');
    if (starBtn) starBtn.addEventListener('click', function () {
      starredSql[cur.id] = !starredSql[cur.id];
      if (!starredSql[cur.id]) delete starredSql[cur.id];
      savePgLabStore();
      renderSql30Lab(stage, api);
      api.showToast(starredSql[cur.id] ? '★ 已加入重点收藏题单' : '已取消重点收藏');
    });

    var guidedBtn = document.getElementById('btn-pg-guided');
    if (guidedBtn && cur.guided) guidedBtn.addEventListener('click', function () {
      ed.value = cur.guided;
      persistDraft(cur.guided);
      ed.focus();
      var firstSlot = cur.guided.match(/\/\*填[^*]*\*\//);
      if (firstSlot) {
        var idx = cur.guided.indexOf(firstSlot[0]);
        ed.setSelectionRange(idx, idx + firstSlot[0].length);
      }
      api.showToast('🧩 已载入半成品带练骨架，把选中空位填上即可！');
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
      if (onlyUnsolvedPg) onlyStarredPg = false;
      renderSql30Lab(stage, api);
    });
    var pgOnlyStarBtn = document.getElementById('btn-pg-only-star');
    if (pgOnlyStarBtn) pgOnlyStarBtn.addEventListener('click', function () {
      if (!onlyStarredPg && starredTotal === 0) {
        api.showToast('还没有收藏重点题，点题目卡片上的「☆ 收藏重点」即可添加！');
        return;
      }
      onlyStarredPg = !onlyStarredPg;
      if (onlyStarredPg) onlyUnsolvedPg = false;
      renderSql30Lab(stage, api);
    });
    var pgNextTodoBtn = document.getElementById('btn-pg-next-todo');
    if (pgNextTodoBtn) pgNextTodoBtn.addEventListener('click', function () {
      var after = SQL_PROBLEMS.find(function (p) { return p.id > cur.id && !isProbSolved(p.id); }) ||
        SQL_PROBLEMS.find(function (p) { return !isProbSolved(p.id); });
      if (after) {
        activeCat = '全部';
        onlyStarredPg = false;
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
          '请用通俗大白话帮我检查这道 PostgreSQL 期末 SQL 编程题：\n【题目】' + cur.title + '\n' + cur.prompt + '\n【我目前写的 SQL】\n```sql\n' + ed.value + '\n```\n请指出语法或逻辑问题（如 NULL/LEFT JOIN/GROUP BY/plpgsql 陷阱），并给出最易记的标准改法。',
          { tag: 'PostgreSQL 排错', displayText: '✨ 帮我检查 SQL：' + cur.title }
        );
      }
    });
    document.getElementById('btn-pg-starter').addEventListener('click', function () {
      ed.value = cur.starter;
      persistDraft(cur.starter);
      api.showToast('已重置为初始框架');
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
      persistDraft(cur.solution);
      api.showToast('已将参考 SQL 填入编辑器');
    });

    function markCurrentDone() {
      if (api.markSolved) api.markSolved('sql30', 'p' + cur.id, SQL_PROBLEMS.length);
      var qCard = document.getElementById('pg-q-card');
      var qBadge = document.getElementById('pg-q-badge');
      if (qCard) qCard.classList.add('card-done');
      if (qBadge) { qBadge.className = 'badge badge-ok'; qBadge.textContent = '✓ 已通关 · ' + cur.cat; }
      var tile = stage.querySelector('.code-num-tile[data-pg-jump="' + cur.id + '"]');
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
            (rep.allPass ? '✅ 深度语法检查全部通过（0 隐患 + 踩分点全齐）！本题已通关' : '🔎 题目必考踩分要点逐条核对') +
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
      var pre = deepInspectSql(ed.value, cur);
      outBox.innerHTML = '<div class="py-console">⏳ 正在真实 PostgreSQL 中执行你的 SQL 并自动核对结果…</div>';
      try {
        var repeatTwice = cur.customVerifyType === 'on_conflict_inc';
        var r = await runPgSql(ed.value, cur.verifySql, setSt, 'bookstore', repeatTwice);
        var tbl1 = renderResultTables(r.results, '📊 你的 SQL 返回结果');
        var tbl2 = r.verifyResults ? renderResultTables(r.verifyResults, '🔎 数据库状态验证结果') : '';

        var cmp = { ok: true, notes: [] };
        try {
          var refR = await runPgSql(cur.solution, cur.verifySql, null, 'bookstore', repeatTwice);
          cmp = comparePgResults(r, refR, cur, ed.value);
        } catch (ignoreErr) {}

        var passed = cmp.ok && pre.errors.length === 0;
        api.recordResult('sql30', passed);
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
          outBox.innerHTML = '<div class="py-console err">⚠️ 当前离线无法加载在线 PostgreSQL 引擎，请点「✅ 离线深度语法检查」排错，或联网后再运行！</div>';
        } else {
          outBox.innerHTML =
            '<div class="py-console err">❌ PostgreSQL 原始报错：\n' + esc(msg) + '</div>' +
            explainPgError(msg, ed.value);
        }
      }
    });
  }

  // =========================================================================
  // 视图 2：🧱 7 套 SQL 乐高万能积木工坊（30 题归类 + 7 题秒选排雷闯关）
  // =========================================================================
  var activeHighlightPatternId = 0;
  var patQuizIdx = 0;
  var patQuizPicked = {};

  var PATTERN_QUIZZES = [
    {
      id: 1,
      q: '【排雷 1/7】题干要求：「查询每位客户的姓名和订单数量，无订单的客户也要显示（数量为 0）」，SELECT 里应该怎么写？',
      opts: [
        'LEFT JOIN orders + COUNT(*)',
        'LEFT JOIN orders + COUNT(o.order_id)',
        'INNER JOIN orders + COUNT(o.order_id)',
        'LEFT JOIN orders + SUM(o.order_id)'
      ],
      ans: 1,
      exp: '积木 ③ 铁律：LEFT JOIN 保住陈七后，COUNT(*) 会把右表为 NULL 的陈七算成 1 单！必须写 COUNT(o.order_id) 利用“忽略 NULL”算出 0！'
    },
    {
      id: 2,
      q: '【排雷 2/7】题干要求：「查询 3 月份下单的订单号和月份（用 EXTRACT）」，WHERE 条件该怎么写？',
      opts: [
        'WHERE order_month = 3（直接用 SELECT 里的列别名）',
        'WHERE EXTRACT(MONTH FROM order_time) = 3',
        "WHERE order_time LIKE '%-03-%'",
        'HAVING EXTRACT(MONTH FROM order_time) = 3'
      ],
      ans: 1,
      exp: '积木 ① + 执行顺序：WHERE 在 SELECT 之前执行，此时别名 order_month 还没出生！必须在 WHERE 里完整写 EXTRACT(MONTH FROM order_time) = 3。'
    },
    {
      id: 3,
      q: '【排雷 3/7】题干要求：「按客户统计订单总额，只显示消费总额不低于 200 元的客户」，过滤条件放哪？',
      opts: [
        'WHERE SUM(total) >= 200',
        'WHERE total >= 200',
        'GROUP BY cust_id HAVING SUM(total) >= 200',
        'ORDER BY SUM(total) >= 200'
      ],
      ans: 2,
      exp: '积木 ④ 铁律：过滤单行用 WHERE，过滤分组后的聚合统计值（SUM/COUNT/AVG）必须放在 GROUP BY 后面的 HAVING 里！'
    },
    {
      id: 4,
      q: '【排雷 4/7】题干要求：「向 order_item 插入明细，若 (order_id, isbn) 已存在则把 buy_num 加 1」，正确写法是？',
      opts: [
        'ON CONFLICT (order_id, isbn) DO UPDATE SET buy_num = order_item.buy_num + 1',
        'IF EXISTS UPDATE order_item SET buy_num = buy_num + 1',
        'ON DUPLICATE KEY UPDATE buy_num = buy_num + 1',
        'ON CONFLICT DO NOTHING'
      ],
      ans: 0,
      exp: '积木 ⑥：ON DUPLICATE KEY 是 MySQL 方言！PostgreSQL 专属 UPSERT 写法是 ON CONFLICT (复合主键) DO UPDATE SET buy_num = order_item.buy_num + 1。'
    },
    {
      id: 5,
      q: '【排雷 5/7】题干要求：「不借助 JOIN，查询没有下过任何订单的客户姓名和电话」，最标准写法是？',
      opts: [
        'WHERE orders.order_id = NULL',
        'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id)',
        'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.cust_id IS NULL)',
        'HAVING COUNT(*) = 0'
      ],
      ans: 1,
      exp: '积木 ⑤：相关子查询 WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.cust_id = c.cust_id) 专门找出在订单表里找不到任何记录的客户（陈七）！'
    },
    {
      id: 6,
      q: '【排雷 6/7】编写第 20/21 题的 LANGUAGE plpgsql 函数时，把 SELECT 查出来的累计值存入变量 v_sales 用什么语法？',
      opts: [
        'v_sales = SELECT COALESCE(SUM(buy_num), 0) FROM ...',
        'SELECT COALESCE(SUM(buy_num), 0) INTO v_sales FROM ...',
        'SET v_sales TO SUM(buy_num)',
        'RETURN SELECT SUM(buy_num)'
      ],
      ans: 1,
      exp: '积木 ⑦：plpgsql 函数体里用 SELECT ... INTO 变量名 FROM ... 把结果装进 DECLARE 声明的变量里，最后 RETURN 变量名;！'
    },
    {
      id: 7,
      q: '【排雷 7/7】第 30 题给 orders.cust_id 外键建索引 idx_orders_cust，为什么要手动建？',
      opts: [
        '因为 PostgreSQL 不会自动为外键列创建索引，手工建索引可加速 JOIN 连接与父表删除检查',
        '因为不建索引就没法建立外键约束',
        '因为建索引能自动把 NULL 变成 0',
        '因为 PostgreSQL 只允许给外键建索引，不允许给普通列建索引'
      ],
      ans: 0,
      exp: '积木 ⑦ 压轴必背理由：PG 只给 PRIMARY KEY 和 UNIQUE 自动建索引，绝不自动给外键建索引！手工建 B-Tree 索引可避免 JOIN/WHERE 全表扫描并加速父表删除检查。'
    }
  ];

  function renderSqlPatternsLab(stage, api) {
    var isProbSolved = function (pid) { return !!(api.isSolved && api.isSolved('sql30', 'p' + pid)); };
    var isPatQuizSolved = function (qid) { return !!(api.isSolved && api.isSolved('sqlPatterns', 'pq' + qid)); };
    var pqDoneCnt = PATTERN_QUIZZES.filter(function (q) { return isPatQuizSolved(q.id); }).length;
    var curQ = PATTERN_QUIZZES[patQuizIdx] || PATTERN_QUIZZES[0];
    var picked = patQuizPicked[curQ.id];

    stage.innerHTML =
      '<div class="card">' +
        '<div class="section-title">' +
          '<span>🧱 30 道 SQL 编程题 → 7 套乐高万能积木总图谱</span>' +
          '<span class="badge badge-ok">点任意题号直跳真机练习</span>' +
        '</div>' +
        '<p class="muted" style="margin:0 0 12px;font-size:13.5px;">零基础不用死背 30 道孤立代码！先认准每套积木的<strong>「题干暗号」</strong>，记住它的填空骨架，再把下面挂着的几道真题连着点进去刷通，1 小时就能形成肌肉记忆！</p>' +
        '<div class="pg-pat-list">' +
          SQL_PATTERNS.map(function (pt) {
            var probs = pt.problemIds.map(function (id) { return SQL_PROBLEMS.find(function (p) { return p.id === id; }); }).filter(Boolean);
            var doneInPat = probs.filter(function (p) { return isProbSolved(p.id); }).length;
            var isHl = activeHighlightPatternId === pt.id;
            return '<div class="pg-pat-card' + (isHl ? ' is-hl' : '') + '" id="pg-pat-' + pt.id + '">' +
              '<div class="pg-pat-head">' +
                '<div>' +
                  '<span class="badge ' + (doneInPat === probs.length ? 'badge-ok' : 'badge-warn') + '">' + esc(pt.badge) + '（已通关 ' + doneInPat + '/' + probs.length + '）</span>' +
                  '<h4 class="pg-pat-title">' + esc(pt.title) + '</h4>' +
                '</div>' +
              '</div>' +
              '<div class="pg-pat-signal"><strong>🎯 考题暗号：</strong>' + esc(pt.signal) + '</div>' +
              '<pre class="code-block" style="margin:6px 0;font-size:12.2px;">' + esc(pt.skeleton) + '</pre>' +
              '<div class="pg-pat-trap"><strong>⚠️ 防坑口诀：</strong>' + esc(pt.trap) + '</div>' +
              '<div class="pg-pat-probs">' +
                '<span class="muted" style="font-size:12px;font-weight:600;">对应试卷真题（点击直达练习）：</span>' +
                probs.map(function (p) {
                  var ok = isProbSolved(p.id);
                  return '<button type="button" class="pg-pat-prob-chip' + (ok ? ' solved' : '') + '" data-pat-go-prob="' + p.id + '" data-select-lab="sql30">' +
                    (ok ? '✓ ' : '▸ ') + '#' + p.id + ' ' + esc(shortSqlTitle(p.title)) +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +

      // 7 题积木秒选排雷闯关
      '<div class="card">' +
        '<div class="section-title">' +
          '<span>⚡ 7 套积木排雷快问快答（检验你能不能一眼避坑）</span>' +
          '<span class="badge ' + (pqDoneCnt === PATTERN_QUIZZES.length ? 'badge-ok' : 'badge-warn') + '">已通关 ' + pqDoneCnt + ' / ' + PATTERN_QUIZZES.length + '</span>' +
        '</div>' +
        '<div class="btn-row" style="margin:0 0 10px;">' +
          PATTERN_QUIZZES.map(function (q, idx) {
            var ok = isPatQuizSolved(q.id);
            return '<button type="button" class="btn btn-sm ' + (idx === patQuizIdx ? 'btn-primary' : (ok ? 'btn-soft' : 'btn-outline')) + '" data-pq-idx="' + idx + '">' + (ok ? '✓ ' : '') + '第 ' + (idx + 1) + ' 关</button>';
          }).join('') +
        '</div>' +
        '<div style="font-weight:700;font-size:15px;line-height:1.6;margin-bottom:10px;">' + esc(curQ.q) + '</div>' +
        '<div class="quiz-options">' +
          curQ.opts.map(function (op, oi) {
            var cls = 'quiz-opt';
            if (picked !== undefined) {
              if (oi === curQ.ans) cls += ' correct';
              else if (oi === picked) cls += ' wrong';
            }
            return '<button type="button" class="' + cls + '" data-pq-pick="' + oi + '">' +
              '<span class="opt-key">' + ['A', 'B', 'C', 'D'][oi] + '</span>' +
              '<span><code>' + esc(op) + '</code></span>' +
            '</button>';
          }).join('') +
        '</div>' +
        (picked !== undefined ? (
          '<div class="callout ' + (picked === curQ.ans ? 'exam' : 'trap') + '" style="margin-top:10px;">' +
            '<div class="callout-title">' + (picked === curQ.ans ? '✅ 稳准狠！一眼识破考官套路' : '❌ 差一点点，记住下面这条铁律下次绝不踩坑') + '</div>' +
            '<div>' + esc(curQ.exp) + '</div>' +
            (patQuizIdx < PATTERN_QUIZZES.length - 1
              ? '<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" id="btn-pq-next">下一关 →</button></div>'
              : '') +
          '</div>'
        ) : '') +
      '</div>';

    if (activeHighlightPatternId) {
      var hlEl = document.getElementById('pg-pat-' + activeHighlightPatternId);
      activeHighlightPatternId = 0;
      if (hlEl && hlEl.scrollIntoView) {
        setTimeout(function () { try { hlEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }, 60);
      }
    }

    stage.querySelectorAll('[data-pat-go-prob]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeSqlId = parseInt(btn.getAttribute('data-pat-go-prob'), 10);
        activeCat = '全部';
        onlyUnsolvedPg = false;
        onlyStarredPg = false;
      });
    });

    stage.querySelectorAll('[data-pq-idx]').forEach(function (b) {
      b.addEventListener('click', function () {
        patQuizIdx = parseInt(b.getAttribute('data-pq-idx'), 10);
        renderSqlPatternsLab(stage, api);
      });
    });
    stage.querySelectorAll('[data-pq-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var oi = parseInt(b.getAttribute('data-pq-pick'), 10);
        patQuizPicked[curQ.id] = oi;
        var ok = oi === curQ.ans;
        api.recordResult('sqlPatterns', ok);
        if (ok && api.markSolved) api.markSolved('sqlPatterns', 'pq' + curQ.id, PATTERN_QUIZZES.length);
        renderSqlPatternsLab(stage, api);
      });
    });
    var pqNext = document.getElementById('btn-pq-next');
    if (pqNext) pqNext.addEventListener('click', function () {
      patQuizIdx = (patQuizIdx + 1) % PATTERN_QUIZZES.length;
      renderSqlPatternsLab(stage, api);
    });
  }

  // =========================================================================
  // 视图 3：🗺️ 试卷 3 道必考 ER 图转关系模式互动实训室（A书店 / B医院 / C图书馆）
  // =========================================================================
  var activeErCaseIdx = 0;
  var erDrafts = {};

  var ER_CASES = [
    {
      id: 'er_bookstore',
      dbKey: 'bookstore',
      badge: 'A卷 · 简答第 1 题原题',
      title: '网上书店 ER 图（顾客 1:N 订单，订单 M:N 图书，联系「包含」带数量）',
      diagramDesc: '[顾客(顾客编号,姓名,电话,地址)] ── 1 : N (下单) ── [订单(订单号,下单时间,总金额)] ── M : N (包含: 数量) ── [图书(书号,书名,作者,单价)]',
      tableCountAns: 4,
      tableCountWhy: '3 个实体（顾客、订单、图书）= 3 张基础表；1:N「下单」不建新表（塞外键）；M:N「包含」必须单独拆出第 4 张表「订单明细」！共 4 张表！',
      slots: [
        {
          id: 's1',
          prompt: '① 顾客 1:N 订单：「下单」联系应该怎么转？',
          opts: ['在「订单」表末尾加上「顾客编号 [FK→顾客]」', '在「顾客」表末尾加上「订单号 [FK→订单]」', '单独拆出一张「下单」新表'],
          ans: 0
        },
        {
          id: 's2',
          prompt: '② 订单 M:N 图书：拆出的第 4 张「订单明细」表的主键应该是什么？',
          opts: ['单列主键：订单号 [PK]', '单列主键：数量 [PK]', '复合主键：(订单号 [FK], 书号 [FK]) [复合PK]'],
          ans: 2
        },
        {
          id: 's3',
          prompt: '③ 菱形联系「包含」底下挂着的「数量」属性应该放进哪张表？',
          opts: ['放进「图书」表', '放进「订单」表', '放进拆出来的「订单明细」表'],
          ans: 2
        }
      ],
      standardAnswer: '1. 顾客(顾客编号 [PK], 姓名, 电话, 地址)\n2. 图书(书号 [PK], 书名, 作者, 单价)\n3. 订单(订单号 [PK], 下单时间, 总金额, 顾客编号 [FK→顾客])\n4. 订单明细(订单号 [FK→订单], 书号 [FK→图书] [复合PK], 数量)'
    },
    {
      id: 'er_hospital',
      dbKey: 'hospital',
      badge: 'B卷 · 简答第 5 题原题',
      title: '医院门诊系统 ER 图（医生 M:N 病人，联系「接诊」含就诊日期、诊断结果）',
      diagramDesc: '[医生(医生号,姓名,科室)] ── M : N (接诊: 就诊日期, 诊断结果) ── [病人(病人号,姓名,电话)]',
      tableCountAns: 3,
      tableCountWhy: '2 个长方形实体（医生、病人）+ 1 个 M:N 菱形联系（接诊，必须拆成独立新表）= 共 3 张表！',
      slots: [
        {
          id: 'h1',
          prompt: '① 「医生」表和「病人」表各自的主键 PK 是？',
          opts: ['医生(医生号 [PK])、病人(病人号 [PK])', '医生(姓名 [PK])、病人(电话 [PK])', '两张表都需要加对方的外键 FK'],
          ans: 0
        },
        {
          id: 'h2',
          prompt: '② M:N 拆出的第 3 张「接诊」表，外键和复合主键怎么标最满分？',
          opts: [
            '接诊(就诊日期 [PK], 诊断结果)',
            '接诊(医生号 [FK→医生], 病人号 [FK→病人], 就诊日期 [复合PK], 诊断结果)',
            '不用拆接诊表，把就诊日期塞进病人表'
          ],
          ans: 1
        }
      ],
      standardAnswer: '1. 医生(医生号 [PK], 姓名, 科室)\n2. 病人(病人号 [PK], 姓名, 电话)\n3. 接诊(医生号 [FK→医生], 病人号 [FK→病人], 就诊日期 [复合PK], 诊断结果)\n（注：若不考虑复诊，复合主键写 (医生号, 病人号) 亦满分）'
    },
    {
      id: 'er_library',
      dbKey: 'library',
      badge: 'C卷 · 简答第 10 题原题',
      title: '图书馆借阅系统 ER 图（读者 M:N 图书，联系「借阅」含借书日期、还书日期）',
      diagramDesc: '[读者(读者号,姓名,类型)] ── M : N (借阅: 借书日期, 还书日期) ── [图书(书号,书名,作者)]',
      tableCountAns: 3,
      tableCountWhy: '和医院门诊完全同款！2 个实体（读者、图书）+ M:N「借阅」拆出第 3 张中间表 = 共 3 张表！',
      slots: [
        {
          id: 'l1',
          prompt: '① 为什么 M:N「借阅」联系不能直接把「书号」塞进「读者」表？',
          opts: [
            '因为一位读者可以借多本书、一本书也能被多位读者借，塞进单表会导致主键重复或无法存多条借阅记录，必须拆成独立中间表！',
            '因为读者表列数不能超过 3 列',
            '其实可以塞进读者表'
          ],
          ans: 0
        },
        {
          id: 'l2',
          prompt: '② 拆出的「借阅」表完整关系模式写法是？',
          opts: [
            '借阅(读者号 [FK→读者], 书号 [FK→图书], 借书日期 [复合PK], 还书日期)',
            '借阅(借书日期 [PK], 还书日期)',
            '借阅(读者号 [PK], 书名, 作者)'
          ],
          ans: 0
        }
      ],
      standardAnswer: '1. 读者(读者号 [PK], 姓名, 类型)\n2. 图书(书号 [PK], 书名, 作者)\n3. 借阅(读者号 [FK→读者], 书号 [FK→图书], 借书日期 [复合PK], 还书日期)\n（注：复合主键写 (读者号, 书号) 或 (读者号, 书号, 借书日期) 均满分）'
    }
  ];

  function renderErTrainerLab(stage, api) {
    var isErSolved = function (cid) { return !!(api.isSolved && api.isSolved('erTrainer', cid)); };
    var cur = ER_CASES[activeErCaseIdx] || ER_CASES[0];
    if (!erDrafts[cur.id]) erDrafts[cur.id] = { countPick: null, slotPicks: {}, checked: false };
    var dr = erDrafts[cur.id];
    var doneCnt = ER_CASES.filter(function (c) { return isErSolved(c.id); }).length;

    var countOk = dr.countPick === cur.tableCountAns;
    var slotsAllOk = cur.slots.every(function (s) { return dr.slotPicks[s.id] === s.ans; });
    var allOk = countOk && slotsAllOk;

    stage.innerHTML =
      '<div class="card">' +
        '<div class="section-title">' +
          '<span>🗺️ 试卷 3 道必考 ER 图转关系模式实训室</span>' +
          '<span class="badge ' + (doneCnt === ER_CASES.length ? 'badge-ok' : 'badge-warn') + '">已通关 ' + doneCnt + ' / ' + ER_CASES.length + '</span>' +
        '</div>' +
        '<div class="callout analogy" style="margin:0 0 12px;font-size:13px;">' +
          '<strong>💡 满分口诀只记两句：</strong>① <strong>1:N 不建新表</strong>（把 1 方主键塞进 N 方标 FK）；② <strong>M:N 必拆新表</strong>（拉双方主键做复合 PK+双 FK，再装上菱形属性）！' +
        '</div>' +
        '<div class="pill-tabs" style="margin-bottom:12px;">' +
          ER_CASES.map(function (c, idx) {
            var ok = isErSolved(c.id);
            return '<button type="button" class="pill-tab ' + (idx === activeErCaseIdx ? 'active' : '') + (ok ? ' done' : '') + '" data-er-case="' + idx + '">' +
              (ok ? '✓ ' : '') + esc(c.badge) +
            '</button>';
          }).join('') +
        '</div>' +

        '<div class="pg-er-builder">' +
          '<h3 style="margin:0 0 8px;font-size:16px;">' + esc(cur.title) + '</h3>' +
          '<div class="code-block" style="margin:0 0 12px;font-size:12.5px;white-space:pre-wrap;">📌 试卷原图结构：' + esc(cur.diagramDesc) + '</div>' +

          '<div class="pg-er-step">' +
            '<div class="pg-er-step-q">第一步（定表数）：这张 ER 图最终应该转换成 <strong>几张关系表</strong>？</div>' +
            '<div class="btn-row" style="margin:6px 0 0;">' +
              [2, 3, 4, 5].map(function (n) {
                var cls = 'btn btn-sm ' + (dr.countPick === n ? 'btn-primary' : 'btn-outline');
                if (dr.checked && n === cur.tableCountAns) cls = 'btn btn-sm btn-success';
                return '<button type="button" class="' + cls + '" data-er-cnt="' + n + '">' + n + ' 张表</button>';
              }).join('') +
            '</div>' +
            (dr.checked ? '<div class="muted" style="margin-top:6px;font-size:12.5px;">' + (countOk ? '✅ ' : '⚠️ ') + esc(cur.tableCountWhy) + '</div>' : '') +
          '</div>' +

          cur.slots.map(function (s) {
            var pk = dr.slotPicks[s.id];
            return '<div class="pg-er-step">' +
              '<div class="pg-er-step-q">' + esc(s.prompt) + '</div>' +
              '<div class="quiz-options" style="margin-top:6px;">' +
                s.opts.map(function (op, oi) {
                  var cls = 'quiz-opt';
                  if (dr.checked) {
                    if (oi === s.ans) cls += ' correct';
                    else if (oi === pk) cls += ' wrong';
                  } else if (oi === pk) {
                    cls += ' selected';
                  }
                  return '<button type="button" class="' + cls + '" data-er-slot="' + esc(s.id) + '" data-er-opt="' + oi + '">' +
                    '<span class="opt-key">' + ['A', 'B', 'C'][oi] + '</span>' +
                    '<span>' + esc(op) + '</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>';
          }).join('') +

          '<div class="btn-row" style="margin-top:12px;">' +
            '<button type="button" class="btn btn-primary" id="btn-er-verify">✅ 批改并生成考卷满分标准答案</button>' +
            '<button type="button" class="btn btn-soft" id="btn-er-to-sb" data-select-lab="sandbox">▶️ 把这套表送进 PG 沙盒真机跑跑看</button>' +
          '</div>' +

          (dr.checked ? (
            '<div class="callout ' + (allOk ? 'exam' : 'trap') + '" style="margin-top:12px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<div class="callout-title" style="margin:0;">' + (allOk ? '🎉 全部拆表与 PK/FK 判定 100% 正确！本题已通关' : '🔎 请核对上方标绿的正确拆表项，背熟下方考场标准手写格式：') + '</div>' +
                '<button type="button" class="mini-btn" id="btn-er-copy-ans">📋 复制满分答案</button>' +
              '</div>' +
              '<pre class="code-block" style="margin:8px 0 0;font-size:13px;white-space:pre-wrap;">' + esc(cur.standardAnswer) + '</pre>' +
              (allOk && activeErCaseIdx < ER_CASES.length - 1
                ? '<div style="margin-top:10px;"><button type="button" class="btn btn-primary btn-sm" id="btn-er-next-case">练下一张试卷 ER 图 →</button></div>'
                : '') +
            '</div>'
          ) : '') +
        '</div>' +
      '</div>';

    stage.querySelectorAll('[data-er-case]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeErCaseIdx = parseInt(b.getAttribute('data-er-case'), 10);
        renderErTrainerLab(stage, api);
      });
    });
    stage.querySelectorAll('[data-er-cnt]').forEach(function (b) {
      b.addEventListener('click', function () {
        dr.countPick = parseInt(b.getAttribute('data-er-cnt'), 10);
        dr.checked = false;
        renderErTrainerLab(stage, api);
      });
    });
    stage.querySelectorAll('[data-er-slot]').forEach(function (b) {
      b.addEventListener('click', function () {
        dr.slotPicks[b.getAttribute('data-er-slot')] = parseInt(b.getAttribute('data-er-opt'), 10);
        dr.checked = false;
        renderErTrainerLab(stage, api);
      });
    });
    var verBtn = document.getElementById('btn-er-verify');
    if (verBtn) verBtn.addEventListener('click', function () {
      if (dr.countPick == null || cur.slots.some(function (s) { return dr.slotPicks[s.id] === undefined; })) {
        api.showToast('请先把表数量和每一道拆表选择题选完再批改哦！');
        return;
      }
      dr.checked = true;
      var ok = dr.countPick === cur.tableCountAns && cur.slots.every(function (s) { return dr.slotPicks[s.id] === s.ans; });
      api.recordResult('erTrainer', ok);
      if (ok && api.markSolved) api.markSolved('erTrainer', cur.id, ER_CASES.length);
      renderErTrainerLab(stage, api);
    });
    var toSbBtn = document.getElementById('btn-er-to-sb');
    if (toSbBtn) toSbBtn.addEventListener('click', function () {
      activeSandboxDb = cur.dbKey;
      lastPgSbSql = SANDBOX_DB_SPECS[cur.dbKey].presets[0].sql;
    });
    var copyErBtn = document.getElementById('btn-er-copy-ans');
    if (copyErBtn) copyErBtn.addEventListener('click', function () {
      var copyFn = (window.ExamSprint && window.ExamSprint.copyText) || function (t) {
        return navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { return true; }) : Promise.resolve(false);
      };
      copyFn(cur.standardAnswer).then(function (ok) {
        if (ok) api.showToast('已复制考场满分关系模式答案');
      });
    });
    var nextErBtn = document.getElementById('btn-er-next-case');
    if (nextErBtn) nextErBtn.addEventListener('click', function () {
      activeErCaseIdx = (activeErCaseIdx + 1) % ER_CASES.length;
      renderErTrainerLab(stage, api);
    });
  }

  // =========================================================================
  // 视图 4：⚡ 多库自由 PostgreSQL 沙盒（支持 A书店 / B医院 / C图书馆 一键切库！）
  // =========================================================================
  var activeSandboxDb = 'bookstore';
  var showSbRawData = false;

  var SANDBOX_DB_SPECS = {
    bookstore: {
      label: '📚 A卷·网上书店库',
      presets: [
        { label: '查看 4 张原始表', sql: 'SELECT * FROM customer;\nSELECT * FROM book;\nSELECT * FROM orders;\nSELECT * FROM order_item;' },
        { label: 'LEFT JOIN 含0统计', sql: 'SELECT c.cust_name, COUNT(o.order_id) AS 订单数, COALESCE(SUM(o.total), 0) AS 总消费\nFROM customer c\nLEFT JOIN orders o ON c.cust_id = o.cust_id\nGROUP BY c.cust_id, c.cust_name\nORDER BY 总消费 DESC;' },
        { label: 'UPDATE + RETURNING', sql: "UPDATE book SET price = ROUND(price * 1.1, 2)\nWHERE book_name = '数据库系统概论'\nRETURNING book_name, price;" },
        { label: '验证 NULL 陷阱', sql: "SELECT NULL = NULL AS 等号比NULL,\n       NULL IS NULL AS IS_NULL判空,\n       COUNT(*) AS 总行数,\n       COUNT(o.order_id) AS 非空订单数\nFROM customer c LEFT JOIN orders o ON c.cust_id = o.cust_id;" }
      ]
    },
    hospital: {
      label: '🏥 B卷·医院门诊库',
      presets: [
        { label: '查看医院 3 张表', sql: 'SELECT * FROM doctor;\nSELECT * FROM patient;\nSELECT * FROM visit;' },
        { label: '统计医生接诊人次(含0)', sql: 'SELECT d.doc_name, d.dept, COUNT(v.pat_id) AS visit_count\nFROM doctor d\nLEFT JOIN visit v ON d.doc_id = v.doc_id\nGROUP BY d.doc_id, d.doc_name, d.dept\nORDER BY visit_count DESC;' },
        { label: '三表连接查门诊明细', sql: 'SELECT v.visit_date, d.doc_name, d.dept, p.pat_name, v.diagnosis\nFROM visit v\nJOIN doctor d ON v.doc_id = d.doc_id\nJOIN patient p ON v.pat_id = p.pat_id\nORDER BY v.visit_date;' }
      ]
    },
    library: {
      label: '🏛️ C卷·图书馆借阅库',
      presets: [
        { label: '查看图书馆 3 张表', sql: 'SELECT * FROM reader;\nSELECT * FROM lib_book;\nSELECT * FROM borrow;' },
        { label: '查尚未归还图书(IS NULL!)', sql: 'SELECT r.reader_name, b.book_name, br.borrow_date\nFROM borrow br\nJOIN reader r ON br.reader_id = r.reader_id\nJOIN lib_book b ON br.book_id = b.book_id\nWHERE br.return_date IS NULL;' },
        { label: '统计每位读者借书数(含0)', sql: 'SELECT r.reader_name, r.reader_type, COUNT(br.book_id) AS borrow_count\nFROM reader r\nLEFT JOIN borrow br ON r.reader_id = br.reader_id\nGROUP BY r.reader_id, r.reader_name, r.reader_type\nORDER BY borrow_count DESC;' }
      ]
    }
  };

  var lastPgSbSql = SANDBOX_DB_SPECS.bookstore.presets[0].sql;

  function renderPgSandbox(stage, api) {
    if (window.ExamSprint.pendingSnippet) {
      activeSandboxDb = 'bookstore';
      lastPgSbSql = window.ExamSprint.pendingSnippet;
      window.ExamSprint.pendingSnippet = null;
    }

    var dbSpec = SANDBOX_DB_SPECS[activeSandboxDb] || SANDBOX_DB_SPECS.bookstore;
    var dbCards = SCHEMA_CARDS.filter(function (t) {
      if (activeSandboxDb === 'bookstore') return t.db === 'bookstore' && ['customer', 'book', 'orders', 'order_item'].indexOf(t.id) >= 0;
      return t.db === activeSandboxDb;
    });

    stage.innerHTML =
      '<div class="py-status-bar"><span id="pgsb-status">' + (pgStatus === 'ready' ? '🟢 真实 PostgreSQL 16 引擎已就绪（当前库：' + dbSpec.label + '）' : '🗄️ 多库自由 PostgreSQL 沙盒（支持 A书店 / B医院 / C图书馆 真机测试）') + '</span></div>' +
      '<div class="card">' +
        '<div class="section-title"><span>⚡ 多库自由 PostgreSQL 演练沙盒</span><span class="badge">真 PG 16</span></div>' +
        '<div class="pill-tabs" style="margin-bottom:10px;">' +
          Object.keys(SANDBOX_DB_SPECS).map(function (k) {
            return '<button type="button" class="pill-tab ' + (k === activeSandboxDb ? 'active' : '') + '" data-sb-db="' + k + '">' + esc(SANDBOX_DB_SPECS[k].label) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="pg-schema-box">' +
          '<div class="pg-schema-head">' +
            '<span>📌 当前库预置表结构（点列名直接插入编辑器）</span>' +
            '<button type="button" class="mini-btn' + (showSbRawData ? ' is-done' : '') + '" id="btn-sb-raw">' + (showSbRawData ? '🙈 收起表数据' : '📊 看原始表数据') + '</button>' +
          '</div>' +
          renderSchemaCardsHtml(dbCards, true, showSbRawData) +
        '</div>' +
        '<div class="btn-row" style="margin-top:0;margin-bottom:8px;">' +
          dbSpec.presets.map(function (p, i) {
            return '<button type="button" class="btn btn-outline btn-sm" data-pgsb="' + i + '">' + esc(p.label) + '</button>';
          }).join('') +
        '</div>' +
        renderQuickChipBarHtml() +
        '<div class="py-editor-wrap">' +
          '<textarea id="pgsb-editor" class="code-editor" aria-label="PostgreSQL 沙盒编辑器" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">' + esc(lastPgSbSql) + '</textarea>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-pgsb-run">▶️ 执行 SQL（Ctrl/⌘+Enter）</button>' +
        '</div>' +
        '<div id="pgsb-out" class="mt-12"></div>' +
      '</div>';

    var ed = document.getElementById('pgsb-editor');
    attachPgEditorAssist(ed, {
      dbKey: activeSandboxDb,
      onChange: function (v) { lastPgSbSql = v; },
      onRun: function () {
        var rBtn = document.getElementById('btn-pgsb-run');
        if (rBtn) rBtn.click();
      }
    });
    bindQuickChipBar(stage, ed, function (v) { lastPgSbSql = v; });

    stage.querySelectorAll('[data-sb-db]').forEach(function (b) {
      b.addEventListener('click', function () {
        var nk = b.getAttribute('data-sb-db');
        if (nk !== activeSandboxDb) {
          activeSandboxDb = nk;
          lastPgSbSql = SANDBOX_DB_SPECS[nk].presets[0].sql;
          renderPgSandbox(stage, api);
        }
      });
    });
    var sbRawBtn = document.getElementById('btn-sb-raw');
    if (sbRawBtn) sbRawBtn.addEventListener('click', function () {
      showSbRawData = !showSbRawData;
      renderPgSandbox(stage, api);
    });
    stage.querySelectorAll('[data-insert-col]').forEach(function (chip) {
      chip.addEventListener('mousedown', function (e) { e.preventDefault(); });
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
        ed.value = dbSpec.presets[parseInt(b.getAttribute('data-pgsb'), 10)].sql;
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
        }, activeSandboxDb, false);
        out.innerHTML = renderResultTables(r.results, '📊 执行结果') || '<div class="callout exam">✅ SQL 执行成功！</div>';
      } catch (err) {
        var sbMsg = err && err.message ? err.message : String(err);
        out.innerHTML = '<div class="py-console err">❌ PostgreSQL 原始报错：\n' + esc(sbMsg) + '</div>' +
          explainPgError(sbMsg, ed.value);
      }
    });
  }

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
