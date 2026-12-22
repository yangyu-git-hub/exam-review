/**
 * Python 程序设计 · 实时运行室（Pyodide 真 Python 3 引擎 + 离线演练兜底）
 * 完整收录全部 21 道期末编程题（带审题拆解、参考代码、模拟 input()、虚拟文件预览、一键自动评测）
 * + 自由 Python 沙盒（支持从精讲与 60 道选择题一键送入代码运行！）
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
  // 真实 Python 3 运行引擎管理器（Pyodide WASM 懒加载，双 CDN 容灾 + 离线提示）
  // =========================================================================
  var pyodideInstance = null;
  var pyodidePromise = null;
  var pyStatus = 'idle'; // idle | loading | ready | offline

  var PYODIDE_URLS = [
    { script: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js', index: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' },
    { script: 'https://unpkg.com/pyodide@0.26.4/pyodide.js', index: 'https://unpkg.com/pyodide@0.26.4/' }
  ];

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('CDN 加载失败: ' + src)); };
      document.head.appendChild(s);
    });
  }

  function ensurePyodide(onStatus) {
    if (pyodideInstance) return Promise.resolve(pyodideInstance);
    if (pyodidePromise) return pyodidePromise;

    pyStatus = 'loading';
    if (onStatus) onStatus('⏳ 首次加载真实 Python 3 引擎中（约 5–12 秒，加载后本页全程秒跑）…');

    pyodidePromise = (async function () {
      var lastErr = null;
      for (var i = 0; i < PYODIDE_URLS.length; i++) {
        try {
          if (typeof window.loadPyodide !== 'function') {
            await loadScript(PYODIDE_URLS[i].script);
          }
          var py = await window.loadPyodide({ indexURL: PYODIDE_URLS[i].index });
          pyodideInstance = py;
          pyStatus = 'ready';
          if (onStatus) onStatus('🟢 真实 Python 3 (CPython) 引擎已就绪！');
          return py;
        } catch (err) {
          lastErr = err;
        }
      }
      pyStatus = 'offline';
      pyodidePromise = null;
      throw lastErr || new Error('当前处于离线状态或无法连接 Python 3 引擎 CDN');
    })();

    return pyodidePromise;
  }

  // 在真实 Python 3 中执行用户代码（隔离 stdin / stdout / 虚拟文件）
  async function runPythonCode(code, stdinText, virtualFiles, watchFiles, onStatus) {
    var py = await ensurePyodide(onStatus);

    // 1. 写入题目预置的虚拟文件
    if (virtualFiles) {
      Object.keys(virtualFiles).forEach(function (fname) {
        py.FS.writeFile(fname, virtualFiles[fname], { encoding: 'utf8' });
      });
    }
    // 清理上一次生成的输出文件，避免脏数据
    if (watchFiles) {
      watchFiles.forEach(function (wf) {
        try { py.FS.unlink(wf); } catch (e) {}
      });
    }

    // 2. 通过 Python harness 接管 sys.stdin / stdout / stderr 并执行
    py.globals.set('_USER_CODE_', code);
    py.globals.set('_USER_STDIN_', stdinText || '');

    var runnerPy = [
      'import sys, io, traceback',
      '_old_out, _old_err, _old_in = sys.stdout, sys.stderr, sys.stdin',
      '_buf_out, _buf_err = io.StringIO(), io.StringIO()',
      '_in_lines = _USER_STDIN_.splitlines()',
      'class _MockIn:',
      '    def __init__(self, lines): self.lines = list(lines)',
      '    def readline(self):',
      '        if self.lines: return self.lines.pop(0) + "\\n"',
      '        return ""',
      'sys.stdout, sys.stderr, sys.stdin = _buf_out, _buf_err, _MockIn(_in_lines)',
      '_ok = True',
      'try:',
      '    _ns = {"__name__": "__main__"}',
      '    exec(compile(_USER_CODE_, "<student.py>", "exec"), _ns, _ns)',
      'except Exception:',
      '    _ok = False',
      '    traceback.print_exc()',
      'finally:',
      '    sys.stdout, sys.stderr, sys.stdin = _old_out, _old_err, _old_in',
      '(_ok, _buf_out.getvalue(), _buf_err.getvalue())'
    ].join('\n');

    var resProxy = await py.runPythonAsync(runnerPy);
    var arr = resProxy.toJs();
    resProxy.destroy();

    // 3. 读取生成的虚拟输出文件
    var outputs = {};
    if (watchFiles) {
      watchFiles.forEach(function (wf) {
        try {
          outputs[wf] = py.FS.readFile(wf, { encoding: 'utf8' });
        } catch (e) {}
      });
    }

    return { ok: !!arr[0], stdout: arr[1] || '', stderr: arr[2] || '', files: outputs };
  }

  // 离线兜底：静态检查题目核心语法要求
  function offlineStaticCheck(code, checks) {
    if (!checks || !checks.length) return [];
    return checks.map(function (chk) {
      var pass = chk.re.test(code);
      return { label: chk.label, pass: pass };
    });
  }

  // =========================================================================
  // 全部 21 道 Python 编程题库（含保姆级思路、标准满分代码、虚拟文件与多组自动测试点）
  // =========================================================================
  var PROBLEMS = [
    {
      id: 1, cat: '1.分支与输入', title: '第 1 题：成绩分级程序 scoreLevel',
      prompt: '从键盘输入一名学生的百分制成绩（可为整数或小数）。0≤成绩<60 输出“不及格”；60≤成绩<70 输出“及格”；70≤成绩<80 输出“中等”；80≤成绩<90 输出“良好”；90≤成绩≤100 输出“学霸”；不在 0～100 之间输出“输入有误！”。',
      hint: '① 用 float(input()) 兼容整数和小数；② 先拦截 score < 0 or score > 100；③ 从低到高（或从高到低）用 elif 判断端点，注意 60/70/80/90/100 的归属！',
      sampleInput: '59.5',
      inputPresets: [
        { label: '59.5(不及格)', val: '59.5' },
        { label: '90(学霸)', val: '90' },
        { label: '105(输入有误)', val: '105' }
      ],
      starter: 'score = float(input())\n# 请补全 if / elif / else 分级判断\n',
      solution: 'score = float(input())\nif score < 0 or score > 100:\n    print("输入有误！")\nelif score < 60:\n    print("不及格")\nelif score < 70:\n    print("及格")\nelif score < 80:\n    print("中等")\nelif score < 90:\n    print("良好")\nelse:\n    print("学霸")',
      checks: [
        { label: '使用 float() 支持小数成绩', re: /float\s*\(/ },
        { label: '拦截非法区间输出“输入有误！”', re: /输入有误/ },
        { label: '包含 5 个等级输出', re: /学霸/ }
      ],
      tests: [
        { name: '小数边界 59.5', stdin: '59.5', expectContains: '不及格' },
        { name: '满分边界 100', stdin: '100', expectContains: '学霸' },
        { name: '越界 -1', stdin: '-1', expectContains: '输入有误' },
        { name: '边界 80', stdin: '80', expectContains: '良好' }
      ]
    },
    {
      id: 2, cat: '1.分支与输入', title: '第 2 题：三角形类型判断 triType',
      prompt: '从键盘输入三个用英文逗号分隔的正整数，判断能否组成三角形：不能输出“不能组成三角形”；能则输出等边三角形、等腰三角形、直角三角形或普通三角形。',
      hint: '把三边排序 a, b, c = sorted(map(int, input().split(","))) 后超省事：只需判断 a + b <= c（不能构成）、a == b == c（等边）、a == b or b == c（等腰）、a*a + b*b == c*c（直角）！',
      sampleInput: '3,4,5',
      inputPresets: [
        { label: '3,4,5(直角)', val: '3,4,5' },
        { label: '5,5,5(等边)', val: '5,5,5' },
        { label: '5,5,8(等腰)', val: '5,5,8' },
        { label: '1,2,3(不能)', val: '1,2,3' }
      ],
      starter: 'a, b, c = sorted(map(int, input().split(",")))\n# 判断能否组成三角形及具体类型\n',
      solution: 'a, b, c = sorted(map(int, input().split(",")))\nif a <= 0 or a + b <= c:\n    print("不能组成三角形")\nelif a == b == c:\n    print("等边三角形")\nelif a == b or b == c:\n    print("等腰三角形")\nelif a * a + b * b == c * c:\n    print("直角三角形")\nelse:\n    print("普通三角形")',
      checks: [
        { label: '按英文逗号 split(",") 拆分输入', re: /split\s*\(\s*['"],['"]\s*\)/ },
        { label: '包含等边/等腰/直角/普通与不能组成判断', re: /直角三角形/ }
      ],
      tests: [
        { name: '直角 3,4,5', stdin: '3,4,5', expectContains: '直角三角形' },
        { name: '等边 6,6,6', stdin: '6,6,6', expectContains: '等边三角形' },
        { name: '不能构成 1,2,3', stdin: '1,2,3', expectContains: '不能组成三角形' }
      ]
    },
    {
      id: 3, cat: '1.分支与输入', title: '第 3 题：阶梯快递费用计算',
      prompt: '输入大于 0 的重量（千克，可为小数）。≤1kg 收费 8 元；超过 1kg 至 5kg 的部分每千克 3 元；超过 5kg 的部分每千克 2 元（按实际重量计费不取整）。重量 ≤0 输出“输入有误！”，否则输出费用，保留两位小数。',
      hint: '注意是「分段累进计费」：超过 5kg 时，前 1kg 收 8 元 + 中间 4kg 收 4×3=12 元 + 超出 5kg 部分 (w-5)×2 元！最后用 "{:.2f}".format(fee) 输出。',
      sampleInput: '6.5',
      inputPresets: [
        { label: '0.8kg(8.00)', val: '0.8' },
        { label: '3.5kg(15.50)', val: '3.5' },
        { label: '6.5kg(23.00)', val: '6.5' },
        { label: '0(输入有误)', val: '0' }
      ],
      starter: 'w = float(input())\n# 计算分段运费并保留两位小数\n',
      solution: 'w = float(input())\nif w <= 0:\n    print("输入有误！")\nelse:\n    if w <= 1:\n        fee = 8\n    elif w <= 5:\n        fee = 8 + (w - 1) * 3\n    else:\n        fee = 8 + 4 * 3 + (w - 5) * 2\n    print("{:.2f}".format(fee))',
      checks: [
        { label: '拦截 w <= 0', re: /<= 0|<=0/ },
        { label: '格式化保留两位小数 .2f', re: /\.2f/ }
      ],
      tests: [
        { name: '0.8kg → 8.00', stdin: '0.8', expectContains: '8.00' },
        { name: '3.5kg → 15.50', stdin: '3.5', expectContains: '15.50' },
        { name: '6.5kg → 23.00', stdin: '6.5', expectContains: '23.00' },
        { name: '0kg → 输入有误', stdin: '0', expectContains: '输入有误' }
      ]
    },
    {
      id: 4, cat: '2.嵌套循环与格式化', title: '第 4 题：左下三角形九九乘法表（标准版）',
      prompt: '用 format() 和 ljust(8) 输出左下三角形九九乘法表。',
      hint: '外层 i 从 1 到 9 表示行号，内层 j 从 1 到 i 表示列号；每项写成 "{}×{}={}".format(j, i, j * i).ljust(8)，用 end="" 不换行，每行结束 print() 换行。',
      sampleInput: '',
      starter: 'for i in range(1, 10):\n    for j in range(1, i + 1):\n        # 使用 format() 和 ljust(8)\n        pass\n    print()\n',
      solution: 'for i in range(1, 10):\n    for j in range(1, i + 1):\n        item = "{}×{}={}".format(j, i, j * i)\n        print(item.ljust(8), end="")\n    print()',
      checks: [
        { label: '使用 format() 生成算式', re: /\.format\s*\(/ },
        { label: '使用 ljust(8) 左对齐', re: /\.ljust\s*\(\s*8\s*\)/ }
      ],
      tests: [
        { name: '包含 1×1=1 和 9×9=81', stdin: '', expectContains: '9×9=81' }
      ]
    },
    {
      id: 5, cat: '2.嵌套循环与格式化', title: '第 5 题：九九乘法表（第 i 行从 i×1 到 i×i）',
      prompt: '编写程序，用 format() 生成算式，用 ljust(8) 左对齐，输出左下三角形九九乘法表。第 i 行从 i×1 输出到 i×i。',
      hint: '和第 4 题几乎一样！唯一注意审题：题目明确要求「第 i 行从 i×1 输出到 i×i」，所以 format 里是 i 在前、j 在后！',
      sampleInput: '',
      starter: 'for i in range(1, 10):\n    for j in range(1, i + 1):\n        # 第 i 行从 i×1 到 i×i\n        pass\n    print()\n',
      solution: 'for i in range(1, 10):\n    for j in range(1, i + 1):\n        item = "{}×{}={}".format(i, j, i * j)\n        print(item.ljust(8), end="")\n    print()',
      checks: [
        { label: '使用 format()', re: /\.format\s*\(/ },
        { label: '使用 ljust(8)', re: /\.ljust\s*\(\s*8\s*\)/ }
      ],
      tests: [
        { name: '第3行以 3×1=3 开头', stdin: '', expectContains: '3×1=3' }
      ]
    },
    {
      id: 6, cat: '2.嵌套循环与格式化', title: '第 6 题：左下三角形加法表（输入 n）',
      prompt: '输入整数 n（1≤n≤9，无须校验）。用嵌套循环输出左下三角形加法表，第 i 行从 i+1 输出到 i+i。要求使用 format() 生成算式，使用 ljust(8) 左对齐，每行末尾换行。',
      hint: '先 n = int(input())，外层 range(1, n + 1)，内层 range(1, i + 1)，算式用 "{}+{}={}".format(i, j, i + j).ljust(8)！',
      sampleInput: '4',
      inputPresets: [
        { label: 'n = 4', val: '4' },
        { label: 'n = 6', val: '6' }
      ],
      starter: 'n = int(input())\n# 输出左下三角加法表\n',
      solution: 'n = int(input())\nfor i in range(1, n + 1):\n    for j in range(1, i + 1):\n        item = "{}+{}={}".format(i, j, i + j)\n        print(item.ljust(8), end="")\n    print()',
      checks: [
        { label: '使用 format() 与 ljust(8)', re: /\.ljust\s*\(\s*8\s*\)/ }
      ],
      tests: [
        { name: 'n=4 包含 4+4=8', stdin: '4', expectContains: '4+4=8' }
      ]
    },
    {
      id: 7, cat: '3.枚举推导式与集合', title: '第 7 题：百钱买百鸡（列表推导式）',
      prompt: '用 100 元恰好买 100 只鸡：公鸡 5 元/只，母鸡 3 元/只，小鸡 3 只 1 元（按 3 只一组买），各类数量均可为 0。用列表推导式按 (公鸡数, 母鸡数, 小鸡数) 保存并输出结果列表。',
      hint: '公鸡最多 20 只（range(21)），母鸡最多 33 只（range(34)），小鸡 z = 100 - x - y，只需满足 z >= 0 且 z % 3 == 0 且 5*x + 3*y + z // 3 == 100！',
      sampleInput: '',
      starter: '# 用列表推导式求出所有 (公鸡, 母鸡, 小鸡) 组合\n',
      solution: 'ans = [\n    (x, y, 100 - x - y)\n    for x in range(21)\n    for y in range(34)\n    if 100 - x - y >= 0 and (100 - x - y) % 3 == 0 and 5 * x + 3 * y + (100 - x - y) // 3 == 100\n]\nprint(ans)',
      checks: [
        { label: '使用列表推导式 [... for ...]', re: /\[[\s\S]*for[\s\S]*\]/ }
      ],
      tests: [
        { name: '输出 4 组完整解', stdin: '', expectContains: '(0, 25, 75)' }
      ]
    },
    {
      id: 8, cat: '3.枚举推导式与集合', title: '第 8 题：随机 10 数找和为 15 的数对 sum15',
      prompt: '用 random.randint() 生成 1～20（含两端）之间 10 个互不相同的整数存入列表 numList 并输出；用集合推导式找出列表中所有和为 15 的数对，(7, 8) 和 (8, 7) 只计一次。',
      hint: '① 用 while len(numList) < 10 配合 random.randint(1, 20) 和 if x not in numList 去重；② 集合推导式加条件 a < b 即可保证 (7, 8) 与 (8, 7) 只计一次！',
      sampleInput: '',
      starter: 'import random\nnumList = []\n# 用 random.randint(1, 20) 生成 10 个互不相同整数，再用集合推导式找和为 15 的数对\n',
      solution: 'import random\n\nnumList = []\nwhile len(numList) < 10:\n    x = random.randint(1, 20)\n    if x not in numList:\n        numList.append(x)\nprint("numList =", numList)\n\npairs = {(a, b) for a in numList for b in numList if a < b and a + b == 15}\nprint("和为15的数对集合 =", pairs)',
      checks: [
        { label: '调用 random.randint(1, 20)', re: /random\.randint\s*\(\s*1\s*,\s*20\s*\)/ },
        { label: '使用集合推导式 {... for ...}', re: /\{[\s\S]*for[\s\S]*\}/ }
      ],
      tests: [
        { name: '正常输出列表与集合', stdin: '', expectContains: 'numList' }
      ]
    },
    {
      id: 9, cat: '3.枚举推导式与集合', title: '第 9 题：50 元买 20 件文具（列表推导式）',
      prompt: '用 50 元恰好购买 20 件文具：笔记本 5 元/本，签字笔 2 元/支，橡皮 1 元/块，三种数量均可为 0。用列表推导式求出所有方案，以 (笔记本数, 签字笔数, 橡皮数) 保存，按笔记本数从小到大输出。',
      hint: '笔记本 x 最多 10 本（range(11)），签字笔 y 最多 20 支（range(21)），橡皮 z = 20 - x - y，满足 z >= 0 且 5*x + 2*y + z == 50。因为外层按 x 从小到大循环，天然有序！',
      sampleInput: '',
      starter: '# 用列表推导式求所有 (笔记本, 签字笔, 橡皮) 方案\n',
      solution: 'plans = [\n    (x, y, 20 - x - y)\n    for x in range(11)\n    for y in range(21)\n    if 20 - x - y >= 0 and 5 * x + 2 * y + (20 - x - y) == 50\n]\nprint(plans)',
      checks: [
        { label: '使用列表推导式', re: /\[[\s\S]*for[\s\S]*\]/ }
      ],
      tests: [
        { name: '包含正确方案 (4, 14, 2)', stdin: '', expectContains: '(4, 14, 2)' }
      ]
    },
    {
      id: 10, cat: '4.循环累加与数论', title: '第 10 题：平方和首次 ≥ 1000 与最大项数',
      prompt: '设 s = 1² + 2² + … + n²。逐项累加，输出每一步的 n 和 s，直到 s 首次达到或超过 1000。求使 s 小于 1000 的最大项数 n，并输出该项数。',
      hint: '当 while s < 1000 退出时，最后这一轮让 s 首次 >= 1000（n=14, s=1015），所以使 s < 1000 的最大项数是 n - 1 = 13！',
      sampleInput: '',
      starter: 's = 0\nn = 0\n# while 循环逐项累加平方\n',
      solution: 's = 0\nn = 0\nwhile s < 1000:\n    n += 1\n    s += n ** 2\n    print("n={}, s={}".format(n, s))\nprint("使 s < 1000 的最大项数 n =", n - 1)',
      checks: [
        { label: '累加平方并输出最大项数 n - 1', re: /n\s*-\s*1/ }
      ],
      tests: [
        { name: '输出最大项数 13', stdin: '', expectContains: '13' }
      ]
    },
    {
      id: 11, cat: '4.循环累加与数论', title: '第 11 题：1000 以内所有素数及总和',
      prompt: '编写程序，从小到大输出 1000 以内的所有素数，再输出这些素数的和。素数是大于 1 且只有 1 和它本身两个正因数的整数。',
      hint: '从 2 遍历到 999，用 for d in range(2, int(num**0.5) + 1) 试除；若能整除就 break，循环正常结束进 else 说明是素数，加入列表！最后 sum(primes) 求和（76127）。',
      sampleInput: '',
      starter: 'primes = []\n# 找出 1000 以内所有素数并求和\n',
      solution: 'primes = []\nfor num in range(2, 1000):\n    for d in range(2, int(num ** 0.5) + 1):\n        if num % d == 0:\n            break\n    else:\n        primes.append(num)\nprint("1000以内素数:", primes)\nprint("素数之和:", sum(primes))',
      checks: [
        { label: '试除循环检查素数', re: /%\s*[a-zA-Z_]/ }
      ],
      tests: [
        { name: '总和等于 76127', stdin: '', expectContains: '76127' }
      ]
    },
    {
      id: 12, cat: '4.循环累加与数论', title: '第 12 题：立方和首次 ≥ 500 与最大项数',
      prompt: '设 s = 1³ + 2³ + … + n³。使用 while 循环逐项累加并输出每一步的 n 和 s，直到 s 首次达到或超过 500。最后输出使 s 小于 500 的最大项数。',
      hint: '和第 10 题完全同一模板！只是把 n ** 2 换成 n ** 3，阈值 1000 换成 500；n=7 时 s=784 首次 ≥500，所以最大项数是 n - 1 = 6！',
      sampleInput: '',
      starter: 's = 0\nn = 0\n# while 循环累加立方和\n',
      solution: 's = 0\nn = 0\nwhile s < 500:\n    n += 1\n    s += n ** 3\n    print("n={}, s={}".format(n, s))\nprint("使 s < 500 的最大项数 =", n - 1)',
      checks: [
        { label: '使用 while 循环', re: /while\s+/ }
      ],
      tests: [
        { name: '输出最大项数 6', stdin: '', expectContains: '6' }
      ]
    },
    {
      id: 13, cat: '5.函数递归与数位', title: '第 13 题：递归求斐波那契数列前 20 项',
      prompt: '斐波那契数列的第 1、2 项分别为 0、1，从第 3 项起每项都是前两项之和。请用递归函数求出并依次输出数列的前 20 项。',
      hint: '⚠️ 看清起始项：第 1 项是 0，第 2 项是 1！递归出口：n == 1 返回 0，n == 2 返回 1，否则返回 fib(n-1) + fib(n-2)。循环 1~20 依次调用打印！',
      sampleInput: '',
      starter: 'def fib(n):\n    # 第1项为0，第2项为1\n    pass\n',
      solution: 'def fib(n):\n    if n == 1:\n        return 0\n    if n == 2:\n        return 1\n    return fib(n - 1) + fib(n - 2)\n\nfor i in range(1, 21):\n    print(fib(i), end=" ")\nprint()',
      checks: [
        { label: '定义递归函数 fib', re: /def\s+\w+\s*\(/ }
      ],
      tests: [
        { name: '第 20 项为 4181', stdin: '', expectContains: '4181' }
      ]
    },
    {
      id: 14, cat: '5.函数递归与数位', title: '第 14 题：函数判断并输出 1000 以内水仙花数',
      prompt: '编写函数判断一个正整数是否为水仙花数，再调用该函数，输出 1000 以内的所有水仙花数。若一个 n 位数（n ≥ 3）等于各位数字的 n 次幂之和，则为水仙花数（如 153 = 1³+5³+3³）。',
      hint: '注意 n ≥ 3，所以 1000 以内只需要检查 100 到 999 的三位数（函数里先判断 len(s) < 3 返回 False 更严谨）！结果是 153、370、371、407。',
      sampleInput: '',
      starter: 'def is_narcissistic(num):\n    # 判断 num 是否为水仙花数\n    pass\n',
      solution: 'def is_narcissistic(num):\n    s = str(num)\n    n = len(s)\n    if n < 3:\n        return False\n    return sum(int(ch) ** n for ch in s) == num\n\nfor x in range(1, 1000):\n    if is_narcissistic(x):\n        print(x)',
      checks: [
        { label: '自定义判断函数', re: /def\s+\w+\s*\(/ }
      ],
      tests: [
        { name: '输出 153, 370, 371, 407', stdin: '', expectContains: '407' }
      ]
    },
    {
      id: 15, cat: '5.函数递归与数位', title: '第 15 题：递归函数 digit_sum(n) 求各位之和',
      prompt: '编写递归函数 digit_sum(n)，计算非负整数 n 各位数字之和。要求用整除和取余分解数字，不得转换为字符串。输入一个非负整数，调用函数输出结果。',
      hint: '核心数学分解：n % 10 拿最后一位，n // 10 砍掉最后一位！递归出口：n < 10 直接 return n；否则 return n % 10 + digit_sum(n // 10)。',
      sampleInput: '12345',
      inputPresets: [
        { label: '12345 (和=15)', val: '12345' },
        { label: '0 (和=0)', val: '0' },
        { label: '9087 (和=24)', val: '9087' }
      ],
      starter: 'def digit_sum(n):\n    # 用 // 和 % 递归计算各位数字之和（禁止 str()）\n    pass\n\nn = int(input())\nprint(digit_sum(n))\n',
      solution: 'def digit_sum(n):\n    if n < 10:\n        return n\n    return n % 10 + digit_sum(n // 10)\n\nn = int(input())\nprint(digit_sum(n))',
      checks: [
        { label: '定义 digit_sum(n)', re: /def\s+digit_sum\s*\(/ },
        { label: '使用 // 与 % 分解且未转字符串', re: /\/\// }
      ],
      tests: [
        { name: '12345 → 15', stdin: '12345', expectContains: '15' },
        { name: '0 → 0', stdin: '0', expectContains: '0' },
        { name: '9087 → 24', stdin: '9087', expectContains: '24' }
      ]
    },
    {
      id: 16, cat: '6.文件读写与清洗', title: '第 16 题：test.txt 小写转大写写入 test_copy.txt',
      prompt: '读取 UTF-8 编码文本文件 test.txt，将文件中的小写英文字母转换为对应的大写字母，保留其余字符、空格和原有分行，以 UTF-8 编码写入 test_copy.txt。',
      hint: '超级简洁！Python 字符串的 .upper() 天然只把小写英文字母变大写，中文、数字、符号、空格和换行全部原样保留！',
      sampleInput: '',
      virtualFiles: {
        'test.txt': 'Hello Python 2026!\n数据科学与大数据技术 abc_123\nKeep spaces   and lines.\n'
      },
      watchFiles: ['test_copy.txt'],
      starter: 'with open("test.txt", "r", encoding="utf-8") as f:\n    text = f.read()\n# 转大写并写入 test_copy.txt\n',
      solution: 'with open("test.txt", "r", encoding="utf-8") as f:\n    content = f.read()\n\nwith open("test_copy.txt", "w", encoding="utf-8") as f:\n    f.write(content.upper())\n\nprint("转换完成！已生成 test_copy.txt")',
      checks: [
        { label: '指定 UTF-8 编码读写', re: /utf-?8/i },
        { label: '使用 .upper() 转换', re: /\.upper\s*\(\s*\)/ }
      ],
      tests: [
        { name: 'test_copy.txt 含 HELLO PYTHON', stdin: '', expectFile: { name: 'test_copy.txt', contains: 'HELLO PYTHON 2026!' } }
      ]
    },
    {
      id: 17, cat: '6.文件读写与清洗', title: '第 17 题：CSV 数据清洗 dataClean.py',
      prompt: '读取 UTF-8 的 dirtyData.csv（字段用英文逗号分隔，无引号）。去掉每个字段首尾空格，保留字段内部空格和原有分行；以 UTF-8 写入 cleanData.csv；输出“新、旧文件字符个数依次为：X和Y个。”（换行按 1 个字符计）。',
      hint: '关键细节：用 splitlines(keepends=True) 拆行，把行尾换行符单独切出，对正文按 "," 拆分后逐个 field.strip() 再用 ",".join() 拼回，加上原来的换行符！这样既保留原有分行，统计 len(new_text) 和 len(old_text) 又绝对精准！',
      sampleInput: '',
      virtualFiles: {
        'dirtyData.csv': '  Tom Smith ,  95 ,  Class A  \n Alice ,  88.5 ,  Class B \n'
      },
      watchFiles: ['cleanData.csv'],
      starter: 'with open("dirtyData.csv", "r", encoding="utf-8") as f:\n    old_text = f.read()\n# 清洗每个字段首尾空格，写入 cleanData.csv，输出字符统计\n',
      solution: 'with open("dirtyData.csv", "r", encoding="utf-8") as f:\n    old_text = f.read()\n\nclean_lines = []\nfor line in old_text.splitlines(keepends=True):\n    has_nl = line.endswith("\\n")\n    body = line[:-1] if has_nl else line\n    cleaned_body = ",".join(field.strip() for field in body.split(","))\n    clean_lines.append(cleaned_body + ("\\n" if has_nl else ""))\n\nnew_text = "".join(clean_lines)\nwith open("cleanData.csv", "w", encoding="utf-8") as f:\n    f.write(new_text)\n\nprint("新、旧文件字符个数依次为：{}和{}个。".format(len(new_text), len(old_text)))',
      checks: [
        { label: '按逗号 split(",") 并对每字段 strip()', re: /\.strip\s*\(\s*\)/ },
        { label: '按格式输出新、旧文件字符个数', re: /新、旧文件字符个数依次为/ }
      ],
      tests: [
        { name: 'cleanData.csv 保留内部空格 Tom Smith', stdin: '', expectFile: { name: 'cleanData.csv', contains: 'Tom Smith,95,Class A' } }
      ]
    },
    {
      id: 18, cat: '6.文件读写与清洗', title: '第 18 题：筛选及格成绩写入 passed.csv',
      prompt: '读取 UTF-8 文件 scores.csv（无表头，每非空行“姓名,成绩”）。去掉两字段首尾空格，忽略空行，将成绩 ≥60 的记录按原顺序写入 passed.csv，每行“姓名,成绩”（成绩保留一位小数）。最后输出及格人数；无及格者时也创建空文件。',
      hint: '先 if not line.strip(): continue 跳过空行；拆分 name, score_str 后各自 strip()；float(score_str) >= 60 时格式化 "{},{:.1f}\\n".format(name, score)；最后无论 passed 列表是否为空都执行 with open("passed.csv", "w") 确保创建文件！',
      sampleInput: '',
      virtualFiles: {
        'scores.csv': ' 张三 , 85 \n\n 李四 , 59.5 \n 王五 , 60 \n 赵六 , 92.36 \n'
      },
      watchFiles: ['passed.csv'],
      starter: '# 读取 scores.csv，筛选成绩 >= 60 写入 passed.csv，并输出及格人数\n',
      solution: 'passed = []\nwith open("scores.csv", "r", encoding="utf-8") as f:\n    for line in f:\n        if not line.strip():\n            continue\n        name, score_s = [x.strip() for x in line.split(",")]\n        score = float(score_s)\n        if score >= 60:\n            passed.append("{},{:.1f}\\n".format(name, score))\n\nwith open("passed.csv", "w", encoding="utf-8") as f:\n    f.writelines(passed)\n\nprint(len(passed))',
      checks: [
        { label: '忽略空行', re: /continue/ },
        { label: '成绩保留一位小数 .1f', re: /\.1f/ }
      ],
      tests: [
        { name: '及格人数为 3 且 passed.csv 含 王五,60.0', stdin: '', expectContains: '3', expectFile: { name: 'passed.csv', contains: '王五,60.0' } }
      ]
    },
    {
      id: 19, cat: '7.循环控制与验证', title: '第 19 题：6 位纯数字密码登录验证',
      prompt: '模拟纯数字密码登录，预设密码 "668899"，用户有 3 次输入机会。若未输入 6 位数字，提示“请输入6位纯数字密码”并用 continue 跳过；一致打印“登录成功！”并 break；3 次均错触发循环 else 分支打印“账号临时锁定”。',
      hint: '标准三件套模板：for _ in range(3) + 非 6 位纯数字（not (pwd.isascii() and pwd.isdigit() and len(pwd) == 6)）就 print+continue + 密码对就 print+break + 循环 else 打印锁定！',
      sampleInput: '123\n111111\n668899',
      inputPresets: [
        { label: '第3次登成功', val: '123\n111111\n668899' },
        { label: '3次全错锁定', val: 'abc\n111111\n222222' }
      ],
      starter: 'target = "668899"\nfor _ in range(3):\n    pwd = input()\n    # 请补全 continue / break / else\n',
      solution: 'target = "668899"\nfor _ in range(3):\n    pwd = input()\n    if not (pwd.isascii() and pwd.isdigit() and len(pwd) == 6):\n        print("请输入6位纯数字密码")\n        continue\n    if pwd == target:\n        print("登录成功！")\n        break\nelse:\n    print("账号临时锁定")',
      checks: [
        { label: '使用 continue 跳过非法格式', re: /\bcontinue\b/ },
        { label: '使用 break 终止循环', re: /\bbreak\b/ },
        { label: '使用循环 else 分支', re: /\belse\s*:/ }
      ],
      tests: [
        { name: '先输错格式再输对 → 登录成功！', stdin: '123\n668899', expectContains: '登录成功！' },
        { name: '3次均错 → 账号临时锁定', stdin: '12\n111111\n222222', expectContains: '账号临时锁定' }
      ]
    },
    {
      id: 20, cat: '7.循环控制与验证', title: '第 20 题：短信验证码验证（4 次机会）',
      prompt: '预设 4 位纯数字验证码 "1234"，用户有 4 次输入机会。若非纯数字提示“验证码需为纯数字”并 continue 跳过；一致打印“验证通过！”并 break；4 次均未成功触发 else 打印“验证失败”。',
      hint: '和第 19 题完全同构！次数改为 range(4)，非法校验为 not (code.isascii() and code.isdigit())，文案分别改为“验证码需为纯数字”“验证通过！”“验证失败”。',
      sampleInput: 'ab12\n9999\n1234',
      inputPresets: [
        { label: '第3次通过', val: 'ab12\n9999\n1234' },
        { label: '4次全败', val: 'ab\n1111\n2222\n3333' }
      ],
      starter: 'target = "1234"\nfor _ in range(4):\n    code = input()\n    # 请补全 continue / break / else\n',
      solution: 'target = "1234"\nfor _ in range(4):\n    code = input()\n    if not (code.isascii() and code.isdigit()):\n        print("验证码需为纯数字")\n        continue\n    if code == target:\n        print("验证通过！")\n        break\nelse:\n    print("验证失败")',
      checks: [
        { label: '使用 continue / break / else', re: /\bcontinue\b[\s\S]*\bbreak\b[\s\S]*\belse\s*:/ }
      ],
      tests: [
        { name: '第3次输入 1234 → 验证通过！', stdin: 'ab\n0000\n1234', expectContains: '验证通过！' },
        { name: '4次未通过 → 验证失败', stdin: 'ab\n0000\n1111\n2222', expectContains: '验证失败' }
      ]
    },
    {
      id: 21, cat: '7.循环控制与验证', title: '第 21 题：猜数游戏（目标 42，4 次机会）',
      prompt: '预设目标数 42，最多输入 4 次。输入必须为 1～100 的 ASCII 十进制正整数；非法提示“输入无效”并 continue（占用一次机会）；大于/小于分别提示“偏大”/“偏小”；猜中输出“猜对了”并 break；4 次未中用循环 else 输出“机会已用完”。',
      hint: '判断「1～100 的 ASCII 十进制正整数」最严密写法：s.isascii() and s.isdigit() and 1 <= int(s) <= 100（完美挡住中文数字、负号、小数和超界值）！',
      sampleInput: 'abc\n60\n30\n42',
      inputPresets: [
        { label: '第4次猜中', val: 'abc\n60\n30\n42' },
        { label: '4次用完', val: '105\n10\n80\n50' }
      ],
      starter: 'target = 42\nfor _ in range(4):\n    s = input().strip()\n    # 检查 1~100 的 ASCII 十进制正整数\n',
      solution: 'target = 42\nfor _ in range(4):\n    s = input().strip()\n    if not (s.isascii() and s.isdigit()):\n        print("输入无效")\n        continue\n    num = int(s)\n    if num < 1 or num > 100:\n        print("输入无效")\n        continue\n    if num > target:\n        print("偏大")\n    elif num < target:\n        print("偏小")\n    else:\n        print("猜对了")\n        break\nelse:\n    print("机会已用完")',
      checks: [
        { label: '校验 ASCII 十进制正整数', re: /isascii|isdigit/ },
        { label: '使用 continue / break / else', re: /\bcontinue\b[\s\S]*\bbreak\b[\s\S]*\belse\s*:/ }
      ],
      tests: [
        { name: '非法+偏大+偏小+猜中', stdin: 'abc\n60\n30\n42', expectContains: '猜对了' },
        { name: '4次未猜中 → 机会已用完', stdin: '105\n10\n80\n50', expectContains: '机会已用完' }
      ]
    }
  ];

  // =========================================================================
  // 视图 1：21 道编程题实时运行与评测实验室
  // =========================================================================
  var activeCat = '全部';
  var activeProbId = 1;
  var onlyUnsolved = false;
  var showProbList = false;
  var probSearch = '';
  var savedCodes = {};
  var showPySolMap = {};
  var pyAcEnabled = true;
  try {
    if (localStorage.getItem('exam_sprint_py_ac') === '0') pyAcEnabled = false;
  } catch (e) {}

  // =========================================================================
  // 轻量零依赖 Python 智能补全 & 编辑器助手（补全弹窗 + 自动缩进 + 括号配对）
  // =========================================================================
  var PY_KW_ITEMS = [
    { label: 'for', kind: 'snip', insert: 'for i in range($0):', desc: 'range 计数循环' },
    { label: 'forin', kind: 'snip', insert: 'for item in $0:', desc: '遍历可迭代对象' },
    { label: 'forenum', kind: 'snip', insert: 'for i, val in enumerate($0):', desc: '带下标遍历' },
    { label: 'if', kind: 'kw', insert: 'if $0:', desc: '条件判断' },
    { label: 'elif', kind: 'kw', insert: 'elif $0:', desc: '否则如果' },
    { label: 'else', kind: 'kw', insert: 'else:\n    $0', desc: '否则分支' },
    { label: 'while', kind: 'kw', insert: 'while $0:', desc: '条件循环' },
    { label: 'def', kind: 'snip', insert: 'def func($0):', desc: '定义函数' },
    { label: 'return', kind: 'kw', insert: 'return $0', desc: '函数返回值' },
    { label: 'with', kind: 'snip', insert: "with open('$0', 'r', encoding='utf-8') as f:", desc: '安全打开文件' },
    { label: 'try', kind: 'snip', insert: 'try:\n    $0\nexcept Exception as e:\n    ', desc: '异常捕获块' },
    { label: 'except', kind: 'kw', insert: 'except $0:', desc: '捕获异常' },
    { label: 'finally', kind: 'kw', insert: 'finally:\n    $0', desc: '总会执行块' },
    { label: 'class', kind: 'kw', insert: 'class $0:', desc: '定义类' },
    { label: 'import', kind: 'kw', insert: 'import $0', desc: '导入模块' },
    { label: 'from', kind: 'kw', insert: 'from $0 import ', desc: '从模块导入' },
    { label: 'lambda', kind: 'kw', insert: 'lambda x: $0', desc: '匿名函数' },
    { label: 'break', kind: 'kw', insert: 'break', desc: '跳出当前循环' },
    { label: 'continue', kind: 'kw', insert: 'continue', desc: '跳过本次循环' },
    { label: 'pass', kind: 'kw', insert: 'pass', desc: '空语句占位' },
    { label: 'True', kind: 'kw', insert: 'True', desc: '布尔真' },
    { label: 'False', kind: 'kw', insert: 'False', desc: '布尔假' },
    { label: 'None', kind: 'kw', insert: 'None', desc: '空值对象' },
    { label: 'and', kind: 'kw', insert: 'and ', desc: '逻辑与' },
    { label: 'or', kind: 'kw', insert: 'or ', desc: '逻辑或' },
    { label: 'not', kind: 'kw', insert: 'not ', desc: '逻辑非' },
    { label: 'in', kind: 'kw', insert: 'in ', desc: '成员判断/遍历' },
    { label: 'is', kind: 'kw', insert: 'is ', desc: '对象身份比较' },
    { label: 'global', kind: 'kw', insert: 'global $0', desc: '声明全局变量' },
    { label: 'yield', kind: 'kw', insert: 'yield $0', desc: '生成器产出值' },
    { label: 'raise', kind: 'kw', insert: 'raise $0', desc: '手动抛出异常' },
    { label: 'main', kind: 'snip', insert: 'if __name__ == "__main__":\n    $0', desc: '脚本主入口' }
  ];

  var PY_BUILTIN_ITEMS = [
    { label: 'print', kind: 'fn', insert: 'print($0)', desc: '打印输出' },
    { label: 'input', kind: 'fn', insert: 'input($0)', desc: '读取键盘输入(str)' },
    { label: 'int', kind: 'fn', insert: 'int($0)', desc: '转为整数' },
    { label: 'float', kind: 'fn', insert: 'float($0)', desc: '转为浮点数' },
    { label: 'str', kind: 'fn', insert: 'str($0)', desc: '转为字符串' },
    { label: 'list', kind: 'fn', insert: 'list($0)', desc: '转为列表' },
    { label: 'dict', kind: 'fn', insert: 'dict($0)', desc: '创建/转为字典' },
    { label: 'set', kind: 'fn', insert: 'set($0)', desc: '创建/转为集合(去重)' },
    { label: 'tuple', kind: 'fn', insert: 'tuple($0)', desc: '转为元组' },
    { label: 'bool', kind: 'fn', insert: 'bool($0)', desc: '转为布尔值' },
    { label: 'len', kind: 'fn', insert: 'len($0)', desc: '返回元素个数' },
    { label: 'range', kind: 'fn', insert: 'range($0)', desc: '整数序列(左闭右开)' },
    { label: 'sum', kind: 'fn', insert: 'sum($0)', desc: '序列求和' },
    { label: 'max', kind: 'fn', insert: 'max($0)', desc: '求最大值' },
    { label: 'min', kind: 'fn', insert: 'min($0)', desc: '求最小值' },
    { label: 'abs', kind: 'fn', insert: 'abs($0)', desc: '求绝对值' },
    { label: 'round', kind: 'fn', insert: 'round($0, 2)', desc: '四舍五入保留小数' },
    { label: 'sorted', kind: 'fn', insert: 'sorted($0)', desc: '返回排序新列表' },
    { label: 'reversed', kind: 'fn', insert: 'reversed($0)', desc: '返回逆序迭代器' },
    { label: 'enumerate', kind: 'fn', insert: 'enumerate($0)', desc: '生成(索引,元素)' },
    { label: 'zip', kind: 'fn', insert: 'zip($0)', desc: '并行打包多个序列' },
    { label: 'map', kind: 'fn', insert: 'map($0)', desc: '对序列逐个映射函数' },
    { label: 'filter', kind: 'fn', insert: 'filter($0)', desc: '按条件过滤序列' },
    { label: 'open', kind: 'fn', insert: "open('$0', 'r', encoding='utf-8')", desc: '打开文件对象' },
    { label: 'type', kind: 'fn', insert: 'type($0)', desc: '查看对象类型' },
    { label: 'isinstance', kind: 'fn', insert: 'isinstance($0, )', desc: '判断类型归属' },
    { label: 'chr', kind: 'fn', insert: 'chr($0)', desc: 'ASCII/Unicode转字符' },
    { label: 'ord', kind: 'fn', insert: 'ord($0)', desc: '字符转ASCII/Unicode' },
    { label: 'pow', kind: 'fn', insert: 'pow($0)', desc: '幂运算 x**y' },
    { label: 'divmod', kind: 'fn', insert: 'divmod($0)', desc: '返回(商, 余数)' },
    { label: 'eval', kind: 'fn', insert: 'eval($0)', desc: '计算字符串表达式' },
    { label: 'repr', kind: 'fn', insert: 'repr($0)', desc: '返回对象规范表示' },
    { label: 'format', kind: 'fn', insert: 'format($0)', desc: '格式化数值/文本' },
    { label: 'all', kind: 'fn', insert: 'all($0)', desc: '全部为真才返回True' },
    { label: 'any', kind: 'fn', insert: 'any($0)', desc: '任一为真即返回True' },
    { label: 'next', kind: 'fn', insert: 'next($0)', desc: '取迭代器下一个值' },
    { label: 'hex', kind: 'fn', insert: 'hex($0)', desc: '转为十六进制字符串' },
    { label: 'bin', kind: 'fn', insert: 'bin($0)', desc: '转为二进制字符串' },
    { label: 'oct', kind: 'fn', insert: 'oct($0)', desc: '转为八进制字符串' },
    { label: 'math', kind: 'mod', insert: 'math', desc: '数学标准库' },
    { label: 'random', kind: 'mod', insert: 'random', desc: '随机数标准库' },
    { label: 'json', kind: 'mod', insert: 'json', desc: 'JSON 序列化库' },
    { label: 'csv', kind: 'mod', insert: 'csv', desc: 'CSV 表格读写库' },
    { label: 're', kind: 'mod', insert: 're', desc: '正则表达式库' },
    { label: 'collections', kind: 'mod', insert: 'collections', desc: '高级容器库(Counter等)' },
    { label: 'datetime', kind: 'mod', insert: 'datetime', desc: '日期时间库' },
    { label: 'os', kind: 'mod', insert: 'os', desc: '操作系统路径库' }
  ];

  var PY_MODULE_MEMBERS = {
    math: [
      { label: 'sqrt', kind: 'meth', insert: 'sqrt($0)', desc: '平方根' },
      { label: 'ceil', kind: 'meth', insert: 'ceil($0)', desc: '向上取整' },
      { label: 'floor', kind: 'meth', insert: 'floor($0)', desc: '向下取整' },
      { label: 'fabs', kind: 'meth', insert: 'fabs($0)', desc: '浮点绝对值' },
      { label: 'gcd', kind: 'meth', insert: 'gcd($0)', desc: '最大公约数' },
      { label: 'factorial', kind: 'meth', insert: 'factorial($0)', desc: '阶乘 n!' },
      { label: 'pow', kind: 'meth', insert: 'pow($0)', desc: '浮点次幂' },
      { label: 'pi', kind: 'var', insert: 'pi', desc: '圆周率 3.14159…' },
      { label: 'sin', kind: 'meth', insert: 'sin($0)', desc: '正弦(弧度)' },
      { label: 'cos', kind: 'meth', insert: 'cos($0)', desc: '余弦(弧度)' },
      { label: 'log', kind: 'meth', insert: 'log($0)', desc: '对数' }
    ],
    random: [
      { label: 'randint', kind: 'meth', insert: 'randint($0)', desc: '闭区间[a,b]随机整数' },
      { label: 'choice', kind: 'meth', insert: 'choice($0)', desc: '随机选1个元素' },
      { label: 'sample', kind: 'meth', insert: 'sample($0, k)', desc: '无放回抽k个元素' },
      { label: 'shuffle', kind: 'meth', insert: 'shuffle($0)', desc: '原地打乱列表' },
      { label: 'random', kind: 'meth', insert: 'random()', desc: '[0,1)随机小数' },
      { label: 'uniform', kind: 'meth', insert: 'uniform($0)', desc: '[a,b]随机小数' },
      { label: 'seed', kind: 'meth', insert: 'seed($0)', desc: '固定随机种子' }
    ],
    json: [
      { label: 'loads', kind: 'meth', insert: 'loads($0)', desc: 'JSON字符串→Python对象' },
      { label: 'dumps', kind: 'meth', insert: 'dumps($0, ensure_ascii=False)', desc: 'Python对象→JSON字符串' },
      { label: 'load', kind: 'meth', insert: 'load($0)', desc: '从文件读取JSON' },
      { label: 'dump', kind: 'meth', insert: 'dump($0, f, ensure_ascii=False)', desc: '写入JSON到文件' }
    ],
    csv: [
      { label: 'reader', kind: 'meth', insert: 'reader($0)', desc: '按行读取CSV' },
      { label: 'writer', kind: 'meth', insert: 'writer($0)', desc: '按行写入CSV' },
      { label: 'DictReader', kind: 'meth', insert: 'DictReader($0)', desc: '按字典读取CSV' }
    ],
    re: [
      { label: 'findall', kind: 'meth', insert: 'findall($0)', desc: '查找全部匹配列表' },
      { label: 'search', kind: 'meth', insert: 'search($0)', desc: '搜索首个匹配' },
      { label: 'match', kind: 'meth', insert: 'match($0)', desc: '从开头匹配' },
      { label: 'sub', kind: 'meth', insert: 'sub($0)', desc: '正则替换' },
      { label: 'split', kind: 'meth', insert: 'split($0)', desc: '正则分割' }
    ],
    collections: [
      { label: 'Counter', kind: 'meth', insert: 'Counter($0)', desc: '频次统计器' },
      { label: 'defaultdict', kind: 'meth', insert: 'defaultdict($0)', desc: '带默认值的字典' },
      { label: 'deque', kind: 'meth', insert: 'deque($0)', desc: '双端队列' }
    ],
    os: [
      { label: 'path.exists', kind: 'meth', insert: 'path.exists($0)', desc: '判断路径是否存在' },
      { label: 'listdir', kind: 'meth', insert: 'listdir($0)', desc: '列出目录文件' },
      { label: 'getcwd', kind: 'meth', insert: 'getcwd()', desc: '当前工作目录' }
    ]
  };

  var PY_COMMON_METHODS = [
    // 字符串高频
    { label: 'split', kind: 'meth', insert: 'split($0)', desc: '按分隔符拆分为列表' },
    { label: 'strip', kind: 'meth', insert: 'strip($0)', desc: '去除首尾空白/换行' },
    { label: 'replace', kind: 'meth', insert: 'replace($0)', desc: '替换子串(旧, 新)' },
    { label: 'join', kind: 'meth', insert: 'join($0)', desc: '用分隔符拼接序列' },
    { label: 'format', kind: 'meth', insert: 'format($0)', desc: '格式化占位符' },
    { label: 'lower', kind: 'meth', insert: 'lower()', desc: '转为小写' },
    { label: 'upper', kind: 'meth', insert: 'upper()', desc: '转为大写' },
    { label: 'find', kind: 'meth', insert: 'find($0)', desc: '查找子串下标(无则-1)' },
    { label: 'startswith', kind: 'meth', insert: 'startswith($0)', desc: '判断是否某前缀开头' },
    { label: 'endswith', kind: 'meth', insert: 'endswith($0)', desc: '判断是否某后缀结尾' },
    { label: 'isdigit', kind: 'meth', insert: 'isdigit()', desc: '是否全为数字字符' },
    { label: 'isalpha', kind: 'meth', insert: 'isalpha()', desc: '是否全为字母' },
    { label: 'count', kind: 'meth', insert: 'count($0)', desc: '统计出现次数' },
    // 列表/集合高频
    { label: 'append', kind: 'meth', insert: 'append($0)', desc: '末尾追加单个元素' },
    { label: 'extend', kind: 'meth', insert: 'extend($0)', desc: '末尾合并另一序列' },
    { label: 'insert', kind: 'meth', insert: 'insert($0)', desc: '指定下标插入元素' },
    { label: 'pop', kind: 'meth', insert: 'pop($0)', desc: '弹出并返回元素' },
    { label: 'remove', kind: 'meth', insert: 'remove($0)', desc: '按值删除首个匹配' },
    { label: 'sort', kind: 'meth', insert: 'sort($0)', desc: '原地排序(返回None!)' },
    { label: 'reverse', kind: 'meth', insert: 'reverse()', desc: '原地反转列表' },
    { label: 'index', kind: 'meth', insert: 'index($0)', desc: '返回首个匹配下标' },
    { label: 'copy', kind: 'meth', insert: 'copy()', desc: '浅拷贝对象' },
    { label: 'clear', kind: 'meth', insert: 'clear()', desc: '清空容器' },
    { label: 'add', kind: 'meth', insert: 'add($0)', desc: '集合添加元素' },
    // 字典高频
    { label: 'get', kind: 'meth', insert: 'get($0, 0)', desc: '安全取值(无则返回默认)' },
    { label: 'keys', kind: 'meth', insert: 'keys()', desc: '所有键视图' },
    { label: 'values', kind: 'meth', insert: 'values()', desc: '所有值视图' },
    { label: 'items', kind: 'meth', insert: 'items()', desc: '所有(键,值)对' },
    { label: 'update', kind: 'meth', insert: 'update($0)', desc: '合并/更新键值' },
    { label: 'setdefault', kind: 'meth', insert: 'setdefault($0)', desc: '无键时设默认值' },
    // 文件高频
    { label: 'read', kind: 'meth', insert: 'read($0)', desc: '读取文件内容' },
    { label: 'readline', kind: 'meth', insert: 'readline()', desc: '读取一行' },
    { label: 'readlines', kind: 'meth', insert: 'readlines()', desc: '读取全部行列表' },
    { label: 'write', kind: 'meth', insert: 'write($0)', desc: '写入字符串到文件' },
    { label: 'writelines', kind: 'meth', insert: 'writelines($0)', desc: '写入字符串列表' },
    { label: 'seek', kind: 'meth', insert: 'seek(0)', desc: '移动文件指针位置' },
    { label: 'tell', kind: 'meth', insert: 'tell()', desc: '当前文件字节位置' },
    { label: 'close', kind: 'meth', insert: 'close()', desc: '关闭文件句柄' }
  ];

  var PY_STR_METHODS = PY_COMMON_METHODS.slice(0, 13);
  var PY_LIST_METHODS = PY_COMMON_METHODS.slice(13, 24);
  var PY_DICT_METHODS = PY_COMMON_METHODS.slice(24, 30);
  var PY_FILE_METHODS = PY_COMMON_METHODS.slice(30);

  var PY_KW_SET = {};
  PY_KW_ITEMS.forEach(function (it) { PY_KW_SET[it.label] = true; });
  PY_BUILTIN_ITEMS.forEach(function (it) { PY_KW_SET[it.label] = true; });

  function extractCodeContext(code, excludeWord, caretPos) {
    var seen = {};
    var out = [];
    var varTypes = {};
    var beforeCaret = typeof caretPos === 'number' ? code.slice(0, caretPos) : code;

    function add(name, kind, desc, near) {
      if (!name || name.length < 2 || name === excludeWord || seen[name]) return;
      if (PY_KW_SET[name] && kind === 'var') return;
      seen[name] = true;
      out.push({
        label: name,
        kind: kind,
        insert: kind === 'fn' ? name + '($0)' : name,
        desc: desc,
        _near: !!near
      });
    }

    function addVarList(lhs, desc, near) {
      if (!lhs) return;
      lhs.split(',').forEach(function (part) {
        var clean = part.replace(/\[.*?\]/g, '').replace(/^\*+/, '').trim();
        var m = clean.match(/^([A-Za-z_]\w*)/);
        if (m) add(m[1], 'var', desc, near);
      });
    }

    // 去除字符串字面量和注释后再扫描，避免把中文/提示词里的英文误识别为变量
    var scanText = code.replace(/(["'])(?:\\.|(?!\1)[^\\\n])*\1/g, '""').replace(/#[^\n]*/g, '');
    var beforeScan = beforeCaret.replace(/(["'])(?:\\.|(?!\1)[^\\\n])*\1/g, '""').replace(/#[^\n]*/g, '');

    function scanPass(src, near) {
      var m;
      // 1) def 函数名与全部参数
      var fnRe = /\bdef\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/g;
      while ((m = fnRe.exec(src))) {
        add(m[1], 'fn', '已定义函数', near);
        (m[2] || '').split(',').forEach(function (arg) {
          var an = arg.trim().split(/[=:]/)[0].replace(/^\*+/, '').trim();
          if (/^[A-Za-z_]\w*$/.test(an)) add(an, 'var', '函数参数', near);
        });
      }
      // 2) class 类名
      var clsRe = /\bclass\s+([A-Za-z_]\w*)/g;
      while ((m = clsRe.exec(src))) add(m[1], 'var', '已定义类', near);

      // 3) 逐行扫描赋值（支持 a = 1、a, b, c = ...、total += 1、scores: list = []）
      var lines = src.split('\n');
      for (var i = 0; i < lines.length; i++) {
        var ln = lines[i].trim();
        if (!ln) continue;
        // 跳过 == / != / <= / >= 判断行（if/elif/while/return）
        if (/^(if|elif|while|return|assert)\b/.test(ln)) continue;
        var assignM = ln.match(/^([A-Za-z_][\w,\s*()\[\]]*?)(?:\s*:\s*[^=]+)?\s*(?:[+\-*/%&|^]|\/\/|\*\*|<<|>>)?=(?!=)\s*(.*)$/);
        if (assignM) {
          var lhs = assignM[1];
          var rhs = (assignM[2] || '').trim();
          addVarList(lhs, '前文变量', near);
          // 简单推断单变量类型，用于点号 . 补全优先排序
          var singleM = lhs.trim().match(/^([A-Za-z_]\w*)$/);
          if (singleM) {
            var vn = singleM[1];
            if (/^\[|^list\s*\(/.test(rhs)) varTypes[vn] = 'list';
            else if (/^\{|^dict\s*\(/.test(rhs)) varTypes[vn] = 'dict';
            else if (/^""|^(?:f|r)?""|^str\s*\(|^input\s*\(/.test(rhs)) varTypes[vn] = 'str';
            else if (/^open\s*\(/.test(rhs)) varTypes[vn] = 'file';
          }
        }
      }

      // 4) for 循环变量（含多变量解包 & 列表推导式）
      var forRe = /\bfor\s+([A-Za-z_][\w,\s()*]*?)\s+in\b/g;
      while ((m = forRe.exec(src))) addVarList(m[1], '循环变量', near);

      // 5) with ... as f / except ... as e / import ... as np
      var asRe = /\bas\s+([A-Za-z_]\w*)/g;
      while ((m = asRe.exec(src))) {
        add(m[1], 'var', '别名变量', near);
        if (/\bwith\s+open\b/.test(src.slice(Math.max(0, m.index - 80), m.index))) {
          varTypes[m[1]] = 'file';
        }
      }

      // 6) import / from ... import / global
      var impRe = /\bimport\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)/g;
      while ((m = impRe.exec(src))) {
        m[1].split(',').forEach(function (part) {
          var nm = part.trim().match(/^([A-Za-z_]\w*)/);
          if (nm) add(nm[1], 'mod', '已导入模块', near);
        });
      }
      var globRe = /\bglobal\s+([A-Za-z_][\w,\s]*)/g;
      while ((m = globRe.exec(src))) addVarList(m[1], '全局变量', near);
    }

    // 先扫光标之前的声明（优先级更高），再补扫全文
    scanPass(beforeScan, true);
    scanPass(scanText, false);
    return { items: out, varTypes: varTypes };
  }

  function getCaretPixelPos(textarea, pos) {
    var style = window.getComputedStyle(textarea);
    var div = document.createElement('div');
    var props = [
      'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
      'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight',
      'tabSize', 'whiteSpace', 'wordBreak', 'overflowWrap'
    ];
    div.style.position = 'absolute';
    div.style.visibility = 'hidden';
    div.style.pointerEvents = 'none';
    div.style.top = '0';
    div.style.left = '-9999px';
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

  function attachPyEditorAssist(editor, opts) {
    if (!editor || !editor.parentNode) return;
    opts = opts || {};
    var wrap = editor.parentNode;
    var popup = wrap.querySelector('.py-ac-popup');
    if (!popup) {
      popup = document.createElement('div');
      popup.className = 'py-ac-popup';
      popup.setAttribute('role', 'listbox');
      popup.setAttribute('aria-label', 'Python 自动补全建议');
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

    function computeMatches(force) {
      if (!pyAcEnabled && !force) return null;
      var pos = editor.selectionStart;
      if (pos !== editor.selectionEnd) return null;
      var before = editor.value.slice(0, pos);
      var lineStart = before.lastIndexOf('\n') + 1;
      var lineBefore = before.slice(lineStart);
      // 注释行内不打扰自动弹出（除非手动 Ctrl+Space）
      if (!force && /(^|\s)#/.test(lineBefore)) return null;

      // 1) 点号成员补全：obj. 或 obj.prefix
      var dotM = lineBefore.match(/([A-Za-z_]\w*|\)|\]|['"])\.([A-Za-z0-9_]*)$/);
      if (dotM) {
        var receiver = dotM[1];
        var pref = dotM[2];
        var ctxForDot = extractCodeContext(editor.value, '', pos);
        var inferredType = ctxForDot.varTypes[receiver];
        var pool = PY_MODULE_MEMBERS[receiver]
          ? PY_MODULE_MEMBERS[receiver]
          : (inferredType === 'file' || /^(f|fp|file|fin|fout|f_in|f_out)$/i.test(receiver)
            ? PY_FILE_METHODS.concat(PY_COMMON_METHODS)
            : (inferredType === 'list'
              ? PY_LIST_METHODS.concat(PY_COMMON_METHODS)
              : (inferredType === 'dict'
                ? PY_DICT_METHODS.concat(PY_COMMON_METHODS)
                : (inferredType === 'str' || receiver === '"' || receiver === "'"
                  ? PY_STR_METHODS.concat(PY_COMMON_METHODS)
                  : PY_COMMON_METHODS))));
        var q = pref.toLowerCase();
        var seen = {};
        var matched = [];
        pool.forEach(function (it) {
          if (seen[it.label]) return;
          var low = it.label.toLowerCase();
          var score = !q ? 2 : (low.indexOf(q) === 0 ? 3 : (low.indexOf(q) > 0 ? 1 : 0));
          if (score > 0 && low !== q) {
            seen[it.label] = true;
            matched.push({ item: it, score: score });
          }
        });
        matched.sort(function (a, b) { return b.score - a.score; });
        return {
          start: pos - pref.length,
          list: matched.slice(0, 9).map(function (x) { return x.item; })
        };
      }

      // 2) 标识符/关键字/内置函数/前文声明变量补全
      var wordM = lineBefore.match(/([A-Za-z_]\w*)$/);
      if (!wordM) {
        if (!force) return null;
        var ctxEmpty = extractCodeContext(editor.value, '', pos);
        return { start: pos, list: ctxEmpty.items.slice(0, 5).concat(PY_KW_ITEMS.slice(0, 4)) };
      }
      var word = wordM[1];
      if (!force && word.length < 1) return null;
      var wLow = word.toLowerCase();
      var codeCtx = extractCodeContext(editor.value, word, pos);
      var allPool = codeCtx.items.concat(PY_KW_ITEMS, PY_BUILTIN_ITEMS);
      var seen2 = {};
      var res = [];
      allPool.forEach(function (it) {
        if (seen2[it.label]) return;
        var low = it.label.toLowerCase();
        if (low === wLow && it.insert === it.label) return; // 已完整打完普通词时不弹窗
        var score = 0;
        if (low === wLow && it.insert !== it.label) score = 5; // 如打完 for/print 仍给模板补全
        else if (low.indexOf(wLow) === 0) score = it._near ? 6 : (it.kind === 'var' ? 4 : 3);
        else if (word.length >= 2 && low.indexOf(wLow) > 0) score = it._near ? 2 : 1;
        if (score > 0) {
          seen2[it.label] = true;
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

      // 定位到光标下方（接近编辑器底部则翻转到上方）
      var caret = getCaretPixelPos(editor, editor.selectionStart);
      var edW = editor.clientWidth || 320;
      var edH = editor.clientHeight || 210;
      var popW = Math.min(310, Math.max(220, edW - 16));
      var left = Math.max(8, Math.min(caret.left, edW - popW - 8));
      var belowTop = caret.top + caret.lineHeight + 4;
      popup.style.width = popW + 'px';
      popup.style.left = left + 'px';
      var popH = popup.offsetHeight || 220;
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
      // 计算当前行缩进，多行模板自动对齐缩进
      var lineStart = val.lastIndexOf('\n', replaceStart - 1) + 1;
      var indentMatch = val.slice(lineStart, replaceStart).match(/^[ \t]*/);
      var baseIndent = indentMatch ? indentMatch[0] : '';
      var tpl = it.insert.replace(/\n/g, '\n' + baseIndent);
      // 如果插入带括号函数且光标右侧已有 '('，避免重复套括号
      if (/\(\$0\)$/.test(tpl) && val.charAt(pos) === '(') {
        tpl = tpl.replace(/\(\$0\)$/, '$0');
      }
      var cursorOffset = tpl.indexOf('$0');
      var cleanText = tpl.replace('$0', '');
      var newCaret = replaceStart + (cursorOffset >= 0 ? cursorOffset : cleanText.length);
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
      e.preventDefault(); // 点击候选项不让 textarea 失焦
      var btn = e.target.closest('[data-ac-idx]');
      if (btn) applyChoice(parseInt(btn.getAttribute('data-ac-idx'), 10));
    });

    editor.addEventListener('input', function () {
      if (opts.onChange) opts.onChange(editor.value);
      refreshAc(false);
    });

    editor.addEventListener('click', function () { closeAc(); });
    editor.addEventListener('blur', function () { setTimeout(closeAc, 120); });
    editor.addEventListener('scroll', function () { if (isOpen) renderPopup(); });

    var PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
    var CLOSERS = { ')': true, ']': true, '}': true, '"': true, "'": true };

    editor.addEventListener('keydown', function (e) {
      // Ctrl/⌘ + Enter 运行代码
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        closeAc();
        if (opts.onRun) opts.onRun();
        return;
      }

      // 手动唤起补全：Ctrl+Space 或 Alt+/
      if ((e.ctrlKey && e.code === 'Space') || (e.altKey && e.key === '/')) {
        e.preventDefault();
        refreshAc(true);
        return;
      }

      // 补全弹窗打开时的导航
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
          closeAc();
          return;
        }
      }

      var s = editor.selectionStart, end = editor.selectionEnd, val = editor.value;

      // Tab / Shift+Tab 缩进与反缩进
      if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) {
          var ls = val.lastIndexOf('\n', s - 1) + 1;
          var lineHead = val.slice(ls, ls + 4);
          var cut = lineHead.match(/^ {1,4}/);
          if (cut) {
            var n = cut[0].length;
            editor.value = val.slice(0, ls) + val.slice(ls + n);
            editor.selectionStart = Math.max(ls, s - n);
            editor.selectionEnd = Math.max(ls, end - n);
            if (opts.onChange) opts.onChange(editor.value);
          }
        } else {
          editor.value = val.slice(0, s) + '    ' + val.slice(end);
          editor.selectionStart = editor.selectionEnd = s + 4;
          if (opts.onChange) opts.onChange(editor.value);
        }
        return;
      }

      // 智能回车缩进：冒号行自动 +4 空格，普通行沿用当前缩进
      if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        var lineStart2 = val.lastIndexOf('\n', s - 1) + 1;
        var curLineBefore = val.slice(lineStart2, s);
        var curIndent = (curLineBefore.match(/^[ \t]*/) || [''])[0];
        var trimmed = curLineBefore.replace(/#.*$/, '').trim();
        var extra = trimmed.endsWith(':') ? '    ' : '';
        var ins = '\n' + curIndent + extra;
        editor.value = val.slice(0, s) + ins + val.slice(end);
        editor.selectionStart = editor.selectionEnd = s + ins.length;
        if (opts.onChange) opts.onChange(editor.value);
        return;
      }

      // 括号/引号自动配对 & 右括号跳过
      if (pyAcEnabled && !e.ctrlKey && !e.metaKey && !e.altKey && s === end) {
        var nextCh = val.charAt(s);
        var prevCh = val.charAt(s - 1);
        if (CLOSERS[e.key] && nextCh === e.key && (e.key !== '"' && e.key !== "'" || prevCh !== '\\')) {
          e.preventDefault();
          editor.selectionStart = editor.selectionEnd = s + 1;
          return;
        }
        if (PAIRS[e.key] && (!nextCh || /[\s)\]},;:]/.test(nextCh))) {
          if ((e.key === '"' || e.key === "'") && /\w/.test(prevCh)) return;
          e.preventDefault();
          editor.value = val.slice(0, s) + e.key + PAIRS[e.key] + val.slice(end);
          editor.selectionStart = editor.selectionEnd = s + 1;
          if (opts.onChange) opts.onChange(editor.value);
          return;
        }
        if (e.key === 'Backspace' && s > 0 && PAIRS[prevCh] === nextCh) {
          e.preventDefault();
          editor.value = val.slice(0, s - 1) + val.slice(s + 1);
          editor.selectionStart = editor.selectionEnd = s - 1;
          if (opts.onChange) opts.onChange(editor.value);
          return;
        }
      }
    });
  }

  function shortProbTitle(title) {
    return String(title || '').replace(/^第\s*\d+\s*题[：:]\s*/, '');
  }

  function renderCodingLab(stage, api) {
    var isProbSolved = function (pid) { return !!(api.isSolved && api.isSolved('coding', 'p' + pid)); };
    var cats = ['全部'];
    PROBLEMS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });

    var filtered = PROBLEMS.filter(function (p) {
      if (activeCat !== '全部' && p.cat !== activeCat) return false;
      if (onlyUnsolved && isProbSolved(p.id)) return false;
      return true;
    });
    if (!filtered.length) {
      onlyUnsolved = false;
      filtered = activeCat === '全部' ? PROBLEMS : PROBLEMS.filter(function (p) { return p.cat === activeCat; });
    }
    var cur = filtered.find(function (p) { return p.id === activeProbId; }) || filtered[0];
    activeProbId = cur.id;
    var curPos = filtered.indexOf(cur);
    var prevProb = filtered[(curPos - 1 + filtered.length) % filtered.length];
    var nextProb = filtered[(curPos + 1) % filtered.length];
    var curDone = isProbSolved(cur.id);
    var solvedTotal = PROBLEMS.filter(function (p) { return isProbSolved(p.id); }).length;
    var unsolvedTotal = PROBLEMS.length - solvedTotal;
    var solvedPct = Math.round((solvedTotal / PROBLEMS.length) * 100);

    var curCode = savedCodes[cur.id] != null ? savedCodes[cur.id] : cur.starter;

    var statusText = pyStatus === 'ready'
      ? '🟢 真实 Python 3 引擎已就绪（点击即秒跑）'
      : (pyStatus === 'offline'
        ? '⚡ 离线模式（无法连接引擎 CDN，可查看满分代码并做语法自检；联网即可真跑）'
        : '🐍 真实 Python 3 运行引擎待命（首次点击运行自动加载）');

    var vFilesHtml = '';
    if (cur.virtualFiles) {
      vFilesHtml = '<div class="callout analogy" style="margin:10px 0;"><div class="callout-title">📂 已自动为你预置虚拟输入文件（无需手动建文件！）</div>';
      Object.keys(cur.virtualFiles).forEach(function (fn) {
        vFilesHtml += '<div style="margin-top:6px;"><strong>' + esc(fn) + '</strong>：<div class="code-block" style="margin:4px 0 0;padding:8px 10px;font-size:12px;">' + esc(cur.virtualFiles[fn]) + '</div></div>';
      });
      vFilesHtml += '</div>';
    }

    var inputPresetsHtml = '';
    if (cur.inputPresets && cur.inputPresets.length) {
      inputPresetsHtml = '<div class="btn-row" style="margin-top:6px;">' +
        cur.inputPresets.map(function (pr, i) {
          return '<button type="button" class="mini-btn" data-fill-in="' + i + '">填入：' + esc(pr.label) + '</button>';
        }).join('') + '</div>';
    }

    var q = probSearch.trim().toLowerCase();
    var drawerList = showProbList ? PROBLEMS.filter(function (p) {
      if (!q) return true;
      return (p.title + ' ' + p.cat + ' ' + p.prompt).toLowerCase().indexOf(q) >= 0;
    }) : [];

    stage.innerHTML =
      '<div class="py-status-bar">' +
        '<span id="py-engine-status">' + statusText + '</span>' +
      '</div>' +

      // 人性化题号导航面板（可视化题号矩阵 + 进度条 + 未做筛选 + 题单抽屉）
      '<div class="card code-nav-card">' +
        '<div class="code-nav-top">' +
          '<div class="code-nav-prog-meta">' +
            '<strong>🐍 21 道编程大题</strong>' +
            '<span class="badge ' + (solvedTotal === PROBLEMS.length ? 'badge-ok' : '') + '">已通关 ' + solvedTotal + ' / ' + PROBLEMS.length + '</span>' +
          '</div>' +
          '<div class="code-nav-tools">' +
            '<button type="button" class="mini-btn' + (onlyUnsolved ? ' is-done' : '') + '" id="btn-py-only-todo">' + (onlyUnsolved ? '✓ 仅看未做' : '未做 (' + unsolvedTotal + ')') + '</button>' +
            (unsolvedTotal > 0 ? '<button type="button" class="mini-btn" id="btn-py-next-todo">⚡ 下一未做</button>' : '') +
            '<button type="button" class="mini-btn' + (showProbList ? ' is-done' : '') + '" id="btn-py-toggle-list">' + (showProbList ? '收起题单 ▴' : '📋 全部题单 ▾') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="code-nav-progress"><div class="code-nav-progress-fill" style="width:' + solvedPct + '%;"></div></div>' +
        '<div class="pill-tabs code-cat-tabs">' +
          cats.map(function (c) {
            var cList = c === '全部' ? PROBLEMS : PROBLEMS.filter(function (p) { return p.cat === c; });
            var cOk = cList.filter(function (p) { return isProbSolved(p.id); }).length;
            var allDone = cList.length > 0 && cOk === cList.length;
            var label = c === '全部' ? '全部' : (c + ' (' + cOk + '/' + cList.length + ')');
            return '<button type="button" class="pill-tab ' + (activeCat === c ? 'active' : '') + (allDone ? ' done' : '') + '" data-pcat="' + esc(c) + '">' + (allDone ? '✓ ' : '') + esc(label) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="code-num-grid" aria-label="编程题题号速选">' +
          filtered.map(function (p) {
            var ok = isProbSolved(p.id);
            var isCur = p.id === cur.id;
            return '<button type="button" class="code-num-tile' + (isCur ? ' current' : '') + (ok ? ' solved' : '') + '" data-py-jump="' + p.id + '" title="' + esc(p.title) + '">' +
              '<span>' + p.id + '</span>' +
              (ok ? '<i class="code-tile-check" aria-hidden="true">✓</i>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
        (showProbList ? (
          '<div class="code-list-drawer">' +
            '<input type="search" id="py-prob-search" class="search-bar code-list-search" aria-label="搜索 Python 编程题" autocomplete="off" placeholder="搜索题号、关键词或考点（如 乘法表、文件、字典）…" value="' + esc(probSearch) + '" />' +
            '<div class="code-list-scroll">' +
              (drawerList.length ? drawerList.map(function (p) {
                var ok = isProbSolved(p.id);
                return '<button type="button" class="code-list-row' + (p.id === cur.id ? ' current' : '') + (ok ? ' solved' : '') + '" data-py-jump="' + p.id + '">' +
                  '<span class="code-list-num">' + (ok ? '✓' : p.id) + '</span>' +
                  '<span class="code-list-title">' + esc(shortProbTitle(p.title)) + '</span>' +
                  '<span class="code-list-cat">' + esc(p.cat) + '</span>' +
                '</button>';
              }).join('') : '<div class="muted" style="padding:14px;text-align:center;font-size:13px;">没有匹配的题目</div>') +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>' +

      // 题目详情 + 审题思路
      '<div class="card' + (curDone ? ' card-done' : '') + '" id="py-q-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">' +
          '<span class="badge ' + (curDone ? 'badge-ok' : 'badge-warn') + '" id="py-q-badge">' + (curDone ? '✓ 已通关 · ' : '') + esc(cur.cat) + '</span>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-py-prev-top" aria-label="上一题" title="上一题：' + esc(prevProb.title) + '">← 上一题</button>' +
            '<span class="muted mono" style="font-size:12.5px;">' + (curPos + 1) + ' / ' + filtered.length + '</span>' +
            '<button type="button" class="mini-btn" id="btn-py-next-top" aria-label="下一题" title="下一题：' + esc(nextProb.title) + '">下一题 →</button>' +
          '</div>' +
        '</div>' +
        '<h3 style="margin:4px 0 8px;font-size:16.5px;">' + esc(cur.title) + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14.5px;">' + esc(cur.prompt) + '</p>' +
        '<div class="callout exam" style="margin:8px 0;"><div class="callout-title">👩‍🏫 零基础审题思路</div><div>' + esc(cur.hint) + '</div></div>' +
        vFilesHtml +

        // 代码编辑区
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 6px;flex-wrap:wrap;">' +
          '<strong style="font-size:13.5px;">💻 Python 3 代码区（Tab 补全 · Ctrl/⌘+Enter 运行）：</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="mini-btn' + (pyAcEnabled ? ' is-done' : '') + '" id="btn-py-ac-toggle" title="自动补全关键字、内置函数、点号方法和变量，支持自动缩进与括号配对">' + (pyAcEnabled ? '⚡ 补全：开' : '⚡ 补全：关') + '</button>' +
            '<button type="button" class="mini-btn" id="btn-py-ask-ai">✨ 问 AI 排错</button>' +
            '<button type="button" class="mini-btn" id="btn-py-starter">📝 重置框架</button>' +
            '<button type="button" class="mini-btn" id="btn-py-sol">' + (showPySolMap[cur.id] ? '🙈 收起参考答案' : '👀 偷看参考答案') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="py-editor-wrap">' +
          '<textarea id="py-code-editor" class="code-editor" aria-label="Python 代码编辑器" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">' + esc(curCode) + '</textarea>' +
        '</div>' +
        (showPySolMap[cur.id] ? (
          '<div class="sol-peek-box">' +
            '<div class="sol-peek-head">' +
              '<span>✨ 参考代码（不会覆盖上方你写的代码）</span>' +
              '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="mini-btn" id="btn-py-copy-sol">📋 复制</button>' +
                '<button type="button" class="mini-btn" id="btn-py-apply-sol">⬇ 填入编辑器</button>' +
              '</div>' +
            '</div>' +
            '<pre class="code-block" style="margin:6px 0 0;font-size:12.5px;">' + esc(cur.solution) + '</pre>' +
          '</div>'
        ) : '') +

        // 模拟 input() 输入区
        (cur.sampleInput !== '' || (cur.inputPresets && cur.inputPresets.length) ? (
          '<div class="input-group mt-12">' +
            '<label>⌨️ 模拟键盘 input() 输入（每次 input() 占一行）：</label>' +
            '<textarea id="py-stdin-box" class="py-stdin" placeholder="每行对应一次 input() 的输入">' + esc(cur.sampleInput) + '</textarea>' +
            inputPresetsHtml +
          '</div>'
        ) : '<input type="hidden" id="py-stdin-box" value="" />') +

        // 运行与自动评测按钮
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-py-run">▶️ 运行 Python 代码</button>' +
          '<button type="button" class="btn btn-success" id="btn-py-grade">🧪 一键自动评测</button>' +
        '</div>' +

        // 输出控制台与虚拟生成文件展示
        '<div id="py-console-out" class="py-console">点击「▶️ 运行 Python 代码」查看真实运行结果…</div>' +
        '<div id="py-files-out" class="mt-8"></div>' +
        '<div id="py-grade-out" class="mt-8"></div>' +

        // 底部富预览上一题 / 下一题切题条
        '<div class="code-stepper-bar">' +
          '<button type="button" class="code-stepper-btn prev" id="btn-py-prev">' +
            '<span class="code-step-dir">← 上一题</span>' +
            '<span class="code-step-name">#' + prevProb.id + ' ' + esc(shortProbTitle(prevProb.title)) + '</span>' +
          '</button>' +
          '<button type="button" class="code-stepper-btn next" id="btn-py-next">' +
            '<span class="code-step-dir">下一题 →</span>' +
            '<span class="code-step-name">#' + nextProb.id + ' ' + esc(shortProbTitle(nextProb.title)) + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    function goProb(pid) {
      activeProbId = pid;
      renderCodingLab(stage, api);
      var cardEl = document.getElementById('py-q-card');
      if (cardEl && typeof cardEl.scrollIntoView === 'function') {
        try { cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
      }
    }

    // 事件绑定（含智能自动补全、自动缩进、括号配对）
    var editor = document.getElementById('py-code-editor');
    attachPyEditorAssist(editor, {
      onChange: function (val) { savedCodes[cur.id] = val; },
      onRun: function () {
        var runB = document.getElementById('btn-py-run');
        if (runB) runB.click();
      }
    });

    var acToggleBtn = document.getElementById('btn-py-ac-toggle');
    if (acToggleBtn) acToggleBtn.addEventListener('click', function () {
      pyAcEnabled = !pyAcEnabled;
      try { localStorage.setItem('exam_sprint_py_ac', pyAcEnabled ? '1' : '0'); } catch (e) {}
      acToggleBtn.classList.toggle('is-done', pyAcEnabled);
      acToggleBtn.textContent = pyAcEnabled ? '⚡ 补全：开' : '⚡ 补全：关';
      api.showToast(pyAcEnabled ? '已开启 Python 智能补全与括号配对' : '已关闭自动弹窗（按 Ctrl+Space 仍可手动触发）');
    });

    stage.querySelectorAll('[data-pcat]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeCat = b.getAttribute('data-pcat');
        renderCodingLab(stage, api);
      });
    });

    stage.querySelectorAll('[data-py-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        showProbList = false;
        goProb(parseInt(b.getAttribute('data-py-jump'), 10));
      });
    });

    var onlyTodoBtn = document.getElementById('btn-py-only-todo');
    if (onlyTodoBtn) onlyTodoBtn.addEventListener('click', function () {
      if (!onlyUnsolved && unsolvedTotal === 0) {
        api.showToast('🎉 全部 21 题已通关！');
        return;
      }
      onlyUnsolved = !onlyUnsolved;
      renderCodingLab(stage, api);
    });

    var nextTodoBtn = document.getElementById('btn-py-next-todo');
    if (nextTodoBtn) nextTodoBtn.addEventListener('click', function () {
      var after = PROBLEMS.find(function (p) { return p.id > cur.id && !isProbSolved(p.id); }) ||
        PROBLEMS.find(function (p) { return !isProbSolved(p.id); });
      if (after) {
        activeCat = '全部';
        goProb(after.id);
      } else {
        api.showToast('🎉 全部 21 题已通关！');
      }
    });

    var toggleListBtn = document.getElementById('btn-py-toggle-list');
    if (toggleListBtn) toggleListBtn.addEventListener('click', function () {
      showProbList = !showProbList;
      renderCodingLab(stage, api);
    });

    var searchInp = document.getElementById('py-prob-search');
    if (searchInp) searchInp.addEventListener('input', function () {
      probSearch = searchInp.value;
      var pos = searchInp.selectionStart;
      renderCodingLab(stage, api);
      var ni = document.getElementById('py-prob-search');
      if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
    });

    function stepPrev() { goProb(prevProb.id); }
    function stepNext() { goProb(nextProb.id); }
    ['btn-py-prev', 'btn-py-prev-top'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', stepPrev);
    });
    ['btn-py-next', 'btn-py-next-top'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', stepNext);
    });

    var askAiBtn = document.getElementById('btn-py-ask-ai');
    if (askAiBtn) askAiBtn.addEventListener('click', function () {
      if (window.ExamSprint && window.ExamSprint.ai && typeof window.ExamSprint.ai.askText === 'function') {
        window.ExamSprint.ai.askText(
          '请帮我检查这道 Python 期末编程题的思路和代码：\n【题目】' + cur.title + '\n' + cur.prompt + '\n【我目前写的代码】\n```python\n' + editor.value + '\n```\n请指出问题、边界坑点和修改建议（尽量引导我改对，代码给最简洁版本）。',
          { tag: 'Python 编程排错', displayText: '✨ 帮我检查 Python 代码：' + cur.title }
        );
      }
    });

    document.getElementById('btn-py-starter').addEventListener('click', function () {
      editor.value = cur.starter;
      savedCodes[cur.id] = cur.starter;
      api.showToast('已切换为练习框架，试着自己写写看！');
    });

    document.getElementById('btn-py-sol').addEventListener('click', function () {
      showPySolMap[cur.id] = !showPySolMap[cur.id];
      renderCodingLab(stage, api);
    });
    var pyCopySol = document.getElementById('btn-py-copy-sol');
    if (pyCopySol) pyCopySol.addEventListener('click', function () {
      var copyFn = (window.ExamSprint && window.ExamSprint.copyText) || function (t) {
        return navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { return true; }) : Promise.resolve(false);
      };
      copyFn(cur.solution).then(function (ok) {
        if (ok) {
          pyCopySol.textContent = '✓ 已复制';
          setTimeout(function () { if (document.body.contains(pyCopySol)) pyCopySol.textContent = '📋 复制'; }, 1400);
          api.showToast('已复制参考代码');
        }
      });
    });
    var pyApplySol = document.getElementById('btn-py-apply-sol');
    if (pyApplySol) pyApplySol.addEventListener('click', function () {
      editor.value = cur.solution;
      savedCodes[cur.id] = cur.solution;
      api.showToast('已将参考代码填入编辑器');
    });

    stage.querySelectorAll('[data-fill-in]').forEach(function (b) {
      b.addEventListener('click', function () {
        var idx = parseInt(b.getAttribute('data-fill-in'), 10);
        document.getElementById('py-stdin-box').value = cur.inputPresets[idx].val;
      });
    });

    function setEngineStatus(txt) {
      var el = document.getElementById('py-engine-status');
      if (el) el.textContent = txt;
    }

    // 运行代码
    document.getElementById('btn-py-run').addEventListener('click', async function () {
      var outEl = document.getElementById('py-console-out');
      var filesEl = document.getElementById('py-files-out');
      outEl.className = 'py-console';
      outEl.textContent = '⏳ 正在运行 Python 3…';
      filesEl.innerHTML = '';

      var code = editor.value;
      var stdinVal = document.getElementById('py-stdin-box').value || '';

      try {
        var res = await runPythonCode(code, stdinVal, cur.virtualFiles, cur.watchFiles, setEngineStatus);
        if (res.ok) {
          outEl.textContent = res.stdout ? res.stdout : '（程序运行成功，无控制台输出）';
        } else {
          outEl.className = 'py-console err';
          outEl.textContent = (res.stdout ? res.stdout + '\n' : '') + (res.stderr || '运行出错');
        }
        // 展示输出文件内容
        var fKeys = Object.keys(res.files || {});
        if (fKeys.length) {
          var fh = '<div class="callout exam"><div class="callout-title">📄 程序生成的文件内容预览</div>';
          fKeys.forEach(function (fk) {
            fh += '<div><strong>' + esc(fk) + '</strong>：<div class="code-block" style="margin:4px 0 0;padding:8px 10px;font-size:12px;">' + esc(res.files[fk] || '（空文件）') + '</div></div>';
          });
          fh += '</div>';
          filesEl.innerHTML = fh;
        }
      } catch (err) {
        outEl.className = 'py-console err';
        outEl.textContent = '⚠️ 当前处于离线状态，无法加载在线 Python 3 引擎。\n你可以：① 连接网络后点运行即可真机跑 Python 3；② 点击「🧪 一键自动评测」做离线语法考点自检！';
        setEngineStatus('⚡ 离线模式（联网后可启用真实 Python 3 实时运行）');
      }
    });

    // 自动评测
    document.getElementById('btn-py-grade').addEventListener('click', async function () {
      var gradeEl = document.getElementById('py-grade-out');
      var code = editor.value;
      gradeEl.innerHTML = '<div class="muted">🧪 正在运行多组测试点自动评测…</div>';

      try {
        var results = [];
        for (var i = 0; i < cur.tests.length; i++) {
          var t = cur.tests[i];
          var res = await runPythonCode(code, t.stdin || '', cur.virtualFiles, cur.watchFiles, setEngineStatus);
          var pass = res.ok;
          if (pass && t.expectContains) {
            pass = (res.stdout || '').indexOf(t.expectContains) >= 0;
          }
          if (pass && t.expectFile) {
            var fc = (res.files || {})[t.expectFile.name];
            pass = typeof fc === 'string' && fc.indexOf(t.expectFile.contains) >= 0;
          }
          results.push({ name: t.name, pass: pass, out: res.ok ? (res.stdout || '').trim() : (res.stderr || '').trim() });
        }
        var allPass = results.every(function (r) { return r.pass; });
        api.recordResult('py-coding', allPass);
        if (allPass && api.markSolved) {
          api.markSolved('coding', 'p' + cur.id, PROBLEMS.length);
          var qCard = document.getElementById('py-q-card');
          var qBadge = document.getElementById('py-q-badge');
          if (qCard) qCard.classList.add('card-done');
          if (qBadge) { qBadge.className = 'badge badge-ok'; qBadge.textContent = '✓ 已通关 · ' + cur.cat; }
          var tile = stage.querySelector('[data-py-jump="' + cur.id + '"]');
          if (tile && !tile.classList.contains('solved')) {
            tile.classList.add('solved');
            tile.innerHTML = '<span>' + cur.id + '</span><i class="code-tile-check" aria-hidden="true">✓</i>';
          }
        }
        gradeEl.innerHTML =
          '<div class="callout ' + (allPass ? 'exam' : 'trap') + '" style="margin-bottom:8px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<div class="callout-title" style="margin:0;">' + (allPass ? '🎉 全部测试点 PASS！这题已经稳稳拿下！' : '💡 有测试点未通过，对照下面细节微调一下！') + '</div>' +
              (allPass ? '<button type="button" class="btn btn-primary btn-sm" id="btn-py-pass-next">直达下一题 →</button>' : '') +
            '</div>' +
          '</div>' +
          results.map(function (r) {
            return '<div class="test-row ' + (r.pass ? 'pass' : 'fail') + '">' +
              '<div><strong>' + (r.pass ? '✅ PASS' : '❌ FAIL') + ' · ' + esc(r.name) + '</strong>' +
              (r.out ? '<div class="muted mono" style="font-size:11.5px;margin-top:3px;">实际输出：' + esc(r.out.slice(0, 120)) + '</div>' : '') +
              '</div></div>';
          }).join('');
        var passNext = document.getElementById('btn-py-pass-next');
        if (passNext) passNext.addEventListener('click', stepNext);
      } catch (err) {
        // 离线回退到语法踩分点静态自检
        var sChecks = offlineStaticCheck(code, cur.checks);
        gradeEl.innerHTML =
          '<div class="callout analogy"><div class="callout-title">⚡ 离线考点自检报告（联网后可运行真实 Python 测试点）</div>' +
          sChecks.map(function (c) {
            return '<div>' + (c.pass ? '✅' : '⚠️ 未检测到：') + ' ' + esc(c.label) + '</div>';
          }).join('') + '</div>';
      }
    });
  }

  // =========================================================================
  // 视图 2：自由 Python 3 演练沙盒（接收精讲/选择题送来的代码！）
  // =========================================================================
  var sandboxDemos = [
    { label: '默认参数大坑', code: 'def record_score(score, scores=[]):\n    scores.append(score)\n    return scores\n\nprint("第1次:", record_score(85))\nprint("第2次传新列表:", record_score(92, [100]))\nprint("第3次用默认:", record_score(78))' },
    { label: '文件指针与UTF-8', code: 'with open("demo.txt", "w+", encoding="utf-8") as f:\n    f.write("数据科学与大数据技术")\n    print("10个汉字 tell() =", f.tell())\n    print("没 seek(0) 直接读:", repr(f.read()))\n    f.seek(0)\n    print("seek(0) 后读前4字:", f.read(4))' },
    { label: '生成器一次性消费', code: 'g = (x * x for x in range(3))\nprint("next(g) =", next(g))\nprint("剩余 list(g) =", list(g))\nprint("再 list(g) =", list(g))' },
    { label: '切片与运算符', code: 's = "Python"\nprint("s[1:5:2] =", s[1:5:2])\nprint("s[::-1] =", s[::-1])\nprint("2 ** 3 ** 2 =", 2 ** 3 ** 2)\nprint("0 or 5 =", 0 or 5)' }
  ];

  var lastSandboxCode = sandboxDemos[0].code;

  function renderSandboxLab(stage, api) {
    if (window.ExamSprint.pendingSnippet) {
      lastSandboxCode = window.ExamSprint.pendingSnippet;
      window.ExamSprint.pendingSnippet = null;
    }

    var statusText = pyStatus === 'ready'
      ? '🟢 真实 Python 3 (CPython) 引擎已就绪'
      : '🐍 真实 Python 3 演练沙盒（联网点运行即可实时执行任何 Python 代码）';

    stage.innerHTML =
      '<div class="py-status-bar"><span id="sb-engine-status">' + statusText + '</span></div>' +
      '<div class="card">' +
        '<div class="section-title"><span>⚡ 自由 Python 3 演练沙盒</span><span class="badge">随写随跑</span></div>' +
        '<p class="muted" style="margin:0 0 8px;">看到哪道选择题不懂，直接在这里改数字跑一遍，眼见为实最容易懂！</p>' +
        '<div class="btn-row" style="margin-top:0;margin-bottom:10px;">' +
          sandboxDemos.map(function (d, i) {
            return '<button type="button" class="btn btn-outline btn-sm" data-sb-demo="' + i + '">' + esc(d.label) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="py-editor-wrap">' +
          '<textarea id="sb-editor" class="code-editor" aria-label="Python 沙盒代码编辑器" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">' + esc(lastSandboxCode) + '</textarea>' +
        '</div>' +
        '<div class="input-group mt-12"><label>⌨️ 模拟 input() 输入（可选，每行一次输入）：</label><textarea id="sb-stdin" class="py-stdin" style="min-height:42px;" placeholder="如果你的代码里有 input()，把测试数据写在这里"></textarea></div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-sb-run">▶️ 运行代码</button>' +
          '<button type="button" class="btn btn-outline" id="btn-sb-clear">🗑️ 清空输出</button>' +
        '</div>' +
        '<div id="sb-out" class="py-console">点击「▶️ 运行代码」开始执行…</div>' +
      '</div>';

    var ed = document.getElementById('sb-editor');
    attachPyEditorAssist(ed, {
      onChange: function (val) { lastSandboxCode = val; },
      onRun: function () {
        var runB = document.getElementById('btn-sb-run');
        if (runB) runB.click();
      }
    });
    stage.querySelectorAll('[data-sb-demo]').forEach(function (b) {
      b.addEventListener('click', function () {
        var idx = parseInt(b.getAttribute('data-sb-demo'), 10);
        ed.value = sandboxDemos[idx].code;
        lastSandboxCode = ed.value;
      });
    });
    document.getElementById('btn-sb-clear').addEventListener('click', function () {
      var out = document.getElementById('sb-out');
      out.className = 'py-console';
      out.textContent = '已清空输出。';
    });
    document.getElementById('btn-sb-run').addEventListener('click', async function () {
      var out = document.getElementById('sb-out');
      out.className = 'py-console';
      out.textContent = '⏳ 正在运行 Python 3…';
      try {
        var res = await runPythonCode(ed.value, document.getElementById('sb-stdin').value || '', null, null, function (st) {
          var el = document.getElementById('sb-engine-status');
          if (el) el.textContent = st;
        });
        if (res.ok) {
          out.textContent = res.stdout || '（执行成功，无输出）';
        } else {
          out.className = 'py-console err';
          out.textContent = (res.stdout ? res.stdout + '\n' : '') + (res.stderr || '执行报错');
        }
      } catch (err) {
        out.className = 'py-console err';
        out.textContent = '⚠️ 当前处于离线状态，无法加载在线 Python 3 引擎。联网后点运行即可实时执行！';
      }
    });
  }

  window.ExamSprint.registerLabs('py-2026', {
    coding: renderCodingLab,
    sandbox: renderSandboxLab
  });
})();
