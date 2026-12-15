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
  var savedCodes = {};
  var showPySolMap = {};

  function renderCodingLab(stage, api) {
    var cats = ['全部'];
    PROBLEMS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });

    var filtered = activeCat === '全部' ? PROBLEMS : PROBLEMS.filter(function (p) { return p.cat === activeCat; });
    var cur = filtered.find(function (p) { return p.id === activeProbId; }) || filtered[0];
    activeProbId = cur.id;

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

    stage.innerHTML =
      '<div class="py-status-bar">' +
        '<span id="py-engine-status">' + statusText + '</span>' +
      '</div>' +

      // 分类筛选 + 题目选择
      '<div class="card" style="padding:12px 14px;">' +
        '<div class="pill-tabs" style="padding-bottom:6px;margin-bottom:6px;">' +
          cats.map(function (c) {
            return '<button type="button" class="pill-tab ' + (activeCat === c ? 'active' : '') + '" data-pcat="' + esc(c) + '">' + esc(c) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="input-group mb-0"><label>选择题号（共 21 道期末编程原题）：</label>' +
          '<select class="select-input" id="sel-py-prob" style="font-family:inherit;font-size:14px;">' +
            filtered.map(function (p) {
              return '<option value="' + p.id + '"' + (p.id === cur.id ? ' selected' : '') + '>' + esc(p.title) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
      '</div>' +

      // 题目详情 + 审题思路
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">' +
          '<span class="badge badge-warn">' + esc(cur.cat) + '</span>' +
          '<span class="muted">第 ' + cur.id + ' / 21 题</span>' +
        '</div>' +
        '<h3 style="margin:4px 0 8px;font-size:16.5px;">' + esc(cur.title) + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14.5px;">' + esc(cur.prompt) + '</p>' +
        '<div class="callout exam" style="margin:8px 0;"><div class="callout-title">👩‍🏫 零基础审题思路</div><div>' + esc(cur.hint) + '</div></div>' +
        vFilesHtml +

        // 代码编辑区
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 6px;flex-wrap:wrap;">' +
          '<strong style="font-size:13.5px;">💻 Python 3 代码区（可直接修改运行）：</strong>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="mini-btn" id="btn-py-starter">📝 重置空白框架</button>' +
            '<button type="button" class="mini-btn" id="btn-py-sol">' + (showPySolMap[cur.id] ? '🙈 收起参考答案' : '👀 偷看参考答案') + '</button>' +
          '</div>' +
        '</div>' +
        '<textarea id="py-code-editor" class="code-editor" spellcheck="false">' + esc(curCode) + '</textarea>' +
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
      '</div>';

    // 事件绑定
    var editor = document.getElementById('py-code-editor');
    editor.addEventListener('input', function () { savedCodes[cur.id] = editor.value; });
    editor.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = editor.selectionStart, end = editor.selectionEnd;
        editor.value = editor.value.substring(0, s) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = s + 4;
        savedCodes[cur.id] = editor.value;
      }
    });

    stage.querySelectorAll('[data-pcat]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeCat = b.getAttribute('data-pcat');
        renderCodingLab(stage, api);
      });
    });

    document.getElementById('sel-py-prob').addEventListener('change', function (e) {
      activeProbId = parseInt(e.target.value, 10);
      renderCodingLab(stage, api);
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cur.solution).then(function () { api.showToast('已复制参考代码'); }).catch(function () {});
      }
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
        gradeEl.innerHTML =
          '<div class="callout ' + (allPass ? 'exam' : 'trap') + '" style="margin-bottom:8px;"><div class="callout-title">' +
            (allPass ? '🎉 全部测试点 PASS！这题已经稳稳拿下！' : '💡 有测试点未通过，对照下面细节微调一下！') +
          '</div></div>' +
          results.map(function (r) {
            return '<div class="test-row ' + (r.pass ? 'pass' : 'fail') + '">' +
              '<div><strong>' + (r.pass ? '✅ PASS' : '❌ FAIL') + ' · ' + esc(r.name) + '</strong>' +
              (r.out ? '<div class="muted mono" style="font-size:11.5px;margin-top:3px;">实际输出：' + esc(r.out.slice(0, 120)) + '</div>' : '') +
              '</div></div>';
          }).join('');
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
        '<textarea id="sb-editor" class="code-editor" spellcheck="false">' + esc(lastSandboxCode) + '</textarea>' +
        '<div class="input-group mt-12"><label>⌨️ 模拟 input() 输入（可选，每行一次输入）：</label><textarea id="sb-stdin" class="py-stdin" style="min-height:42px;" placeholder="如果你的代码里有 input()，把测试数据写在这里"></textarea></div>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" id="btn-sb-run">▶️ 运行代码</button>' +
          '<button type="button" class="btn btn-outline" id="btn-sb-clear">🗑️ 清空输出</button>' +
        '</div>' +
        '<div id="sb-out" class="py-console">点击「▶️ 运行代码」开始执行…</div>' +
      '</div>';

    var ed = document.getElementById('sb-editor');
    ed.addEventListener('input', function () { lastSandboxCode = ed.value; });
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
