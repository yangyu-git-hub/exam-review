/**
 * Python 程序设计（词典与全 60 道官方选择题库）
 * 全部 60 道选择题均已用真实 Python 3 逐题运行校验答案，并支持一键送入运行室亲自验证！
 */
(function () {
  'use strict';

  var course = (window.ExamSprint.courses || []).find(function (c) { return c.id === 'py-2026'; });
  if (!course) return;

  // ================= 32 个 Python 零基础大白话词典 =================
  course.glossary = [
    {
      term: 'input()',
      en: 'Read Keyboard Input (Always str)',
      category: '变量与运算',
      plain: '从键盘读取用户输入的一行内容，返回值永远是字符串 str！要做数字运算必须套一层 int() 或 float()。',
      analogy: '像一个收字条的窗口：不管你在字条上写的是 18 还是 hello，递进来都当成“文字”收下。',
      exam: '编程第 1、2、3、6、15、19–21 题全要用：小数用 float(input())，整数用 int(input())！',
      related: ['eval()', 'map()', 'split()']
    },
    {
      term: 'eval()',
      en: 'Evaluate String Expression',
      category: '变量与运算',
      plain: '把传入的“字符串”外面的引号去掉，当成真正的 Python 表达式来计算并返回结果。',
      analogy: '就像拆开一张写着“222*3”的纸条，按上面的算式当场算出 666。',
      exam: 'eval("222*3")=666；eval(\'222\'*3)=222222222；eval(222*3) 传整数会报错！',
      related: ['短路求值']
    },
    {
      term: '短路求值',
      en: 'Short-Circuit Evaluation (and / or)',
      category: '变量与运算',
      plain: 'Python 的 or 和 and 不会强行转成 True/False，而是返回决定整个表达式真假的那个原始操作数。',
      analogy: '找人帮忙：0 or 5 → 第一个人(0)是假的没帮上忙，立刻交给第二个人(5)，直接把 5 请出来！',
      exam: '已知 x=0, y=5，x or y 的值是 5（不是 True！）。',
      related: ['eval()']
    },
    {
      term: '切片',
      en: 'Slicing [start:stop:step]',
      category: '字符串与列表',
      plain: '从字符串或列表中截取一段，格式 [起点 : 终点 : 步长]，永远「包头不包尾」（不包含终点索引）。',
      analogy: '拿尺子切蛋糕，从第 1 刀切到第 5 刀之前，步长 2 就是隔一块拿一块。',
      exam: 's="Python" 时 s[1:5:2]="yh"；s[-3:] 取最后 3 个；lst[::-1] 逆序反转；b=a[:] 浅拷贝副本。',
      related: ['浅拷贝', 'split()']
    },
    {
      term: 'split()',
      en: 'str.split(sep)',
      category: '字符串与列表',
      plain: '按指定分隔符把字符串切成若干段，装进一个列表返回。',
      analogy: '用剪刀沿着逗号把一根纸条剪成好几段装进盒子里。',
      exam: '不传参 split() 按任意空白切；传逗号 "a,,b,".split(",") 每个逗号都切一刀，保留空串 ["a","","b",""]！',
      related: ['strip()', 'format()']
    },
    {
      term: 'strip()',
      en: 'str.strip()',
      category: '字符串与列表',
      plain: '去掉字符串「开头和结尾」的空格、制表符和换行符，但不会动字符串中间的空格！',
      analogy: '给一张照片裁掉四周的白边，中间画面纹丝不动。',
      exam: '第 17 题 "  Python  ".strip().lower()="python"；编程第 17/18 题数据清洗核心方法！',
      related: ['split()']
    },
    {
      term: 'format()',
      en: 'str.format(*args, **kwargs)',
      category: '字符串与列表',
      plain: '字符串格式化模板：把变量按位置或名字精准填进 {} 占位符里，还能控制小数位数（如 {:.2f}）。',
      analogy: '填快递面单上的空白格：{} 按顺序填，{name} 按名字填。',
      exam: '列表用 *t1 解包给 {}；字典用 **d1 解包给 {name}；"{:.2f}".format(3.5) 得 "3.50"！',
      related: ['*args', 'ljust()']
    },
    {
      term: 'ljust()',
      en: 'str.ljust(width)',
      category: '字符串与列表',
      plain: '把字符串左对齐，如果字数不够 width，就在右边自动补空格凑齐宽度。',
      analogy: '写表格时每一格都占满 8 个字符宽，让上下每一列整整齐齐对齐。',
      exam: '编程第 4、5、6 题明文要求：用 format() 生成算式并用 ljust(8) 左对齐！',
      related: ['format()']
    },
    {
      term: 'pop()',
      en: 'list.pop([index])',
      category: '容器与推导式',
      plain: '删除列表中指定位置的元素，并把被删掉的那个元素作为结果返回。不传参数默认删并返回最后一个。',
      analogy: '从一叠盘子最上面拿走最后一个盘子递给你（既从叠里移除了，你手里又拿到了它）。',
      exam: '第 19 题：删除并返回列表最后一个元素用 lst.pop()！',
      related: ['浅拷贝', 'sorted()']
    },
    {
      term: '浅拷贝',
      en: 'Shallow Copy (a[:])',
      category: '容器与推导式',
      plain: '用切片 b = a[:] 会新建一个独立的新列表装下原来元素，之后往 b 里 append 不会影响原列表 a。',
      analogy: '把笔记本复印一份给同桌，同桌在复印件上乱画，你的原件干干净净。',
      exam: '第 25 题：a=[1,2]; b=a[:]; b.append(3) → a 仍是 [1,2]，b 是 [1,2,3]。',
      related: ['切片', 'sorted()']
    },
    {
      term: 'sorted()',
      en: 'sorted(iterable)',
      category: '容器与推导式',
      plain: '内置排序函数：返回一个排好序的新列表，绝不修改原来的列表！',
      analogy: '把全班成绩按高低另抄一张榜单，原来的点名册顺序不变（区别于 a.sort() 原地修改且返回 None）。',
      exam: '第 28 题：a=[3,1,2]; b=sorted(a) → a 仍是 [3,1,2]，b 是 [1,2,3]。',
      related: ['浅拷贝', 'pop()']
    },
    {
      term: '列表推导式',
      en: 'List Comprehension',
      category: '容器与推导式',
      plain: '用一行中括号 [表达式 for 变量 in 序列 if 条件] 快速生成列表的简洁写法。',
      analogy: '一条自动化流水线：从 range 里挑出符合 if 条件的零件，加工后直接装进新列表。',
      exam: '选择第 23、26 题 + 编程第 7、8、9 题（百钱买百鸡、集合推导式、买文具）必考！',
      related: ['range()', '生成器']
    },
    {
      term: 'lambda',
      en: 'Anonymous Function（匿名函数）',
      category: '函数与参数',
      plain: '不用 def 起名字、只写一行的迷你函数：lambda 参数: 返回值表达式。',
      analogy: '一次性便签纸函数，写完直接放进列表或字典里随时拿出来算一下。',
      exam: '第 31 题 d[\'add\'](0) → 0+10=10；第 34 题 lst[1](5) → 5*10=50。',
      related: ['*args', '默认参数陷阱']
    },
    {
      term: '*args',
      en: 'Variable Positional Arguments',
      category: '函数与参数',
      plain: '函数参数前加一颗星，用来把调用时多出来的所有位置参数打包成一个元组存起来。',
      analogy: '大口袋：前面固定参数拿完后，剩下传进来的参数全装进 args 这个元组口袋里。',
      exam: '第 33、36 题：调用时位置参数不能写在关键字参数后面；f(1,3,4,5) 中 a=1, b=3, args=(4,5)。',
      related: ['format()', '默认参数陷阱']
    },
    {
      term: '默认参数陷阱',
      en: 'Mutable Default Argument',
      category: '函数与参数',
      plain: '如果在 def 里写了可变对象作默认值（如 fruits=[]），这个列表只在定义函数时创建一次，以后每次不传该参数调用都会共用同一个列表不断累加！',
      analogy: '全班共用同一个公共草稿本：张三写完没撕页，李四接着写就会把张三的也一起带出来。',
      exam: '选择第 32、35、37 题连续考了三道！安全写法是 items=None，函数内再 if items is None: items=[]。',
      related: ['lambda', '*args']
    },
    {
      term: 'yield',
      aliases: ['生成器'],
      en: 'Generator Function Keyword',
      category: '生成器与模块',
      plain: '函数里只要出现 yield，它就变成了「生成器函数」：调用时不立即运行，每次 next() 跑到 yield 吐出一个值并原地暂停，下次从暂停处继续。',
      analogy: '带“暂停键”的书签：读到 yield 夹上书签把内容递给你，下次按 next() 接着往下读，读完即止（一次性）。',
      exam: '选择第 40、42、43、45 题必考！牢记：生成器是一次性的，耗尽后 list(g) 变空 []。',
      related: ['__all__', '列表推导式']
    },
    {
      term: '__all__',
      en: 'Package Export List',
      category: '生成器与模块',
      plain: '写在包 __init__.py 里的字符串列表，专门规定执行 from 包 import * 时允许导出哪些模块或名字。',
      analogy: '商店橱窗的“允许打包清单”，写谁就只导入谁。',
      exam: '第 41 题：__all__=["module1","module2"] 时，from my_package import * 仅导入 module1 和 module2。',
      related: ['yield']
    },
    {
      term: 'tell()',
      en: 'file.tell()',
      category: '文件与指针',
      plain: '返回当前文件读写指针距离文件开头的「字节偏移量」（注意是字节数，不是字符数！）。',
      analogy: '书签夹在第几个字节的位置。UTF-8 编码下 1 个中文汉字占 3 字节！',
      exam: '第 48 题写 10 个汉字后 tell()=30；第 50 题考概念：相对文件开头的字节偏移量。',
      related: ['seek()', 'readlines()']
    },
    {
      term: 'seek()',
      en: 'file.seek(offset)',
      category: '文件与指针',
      plain: '把文件读写指针强行移动到指定字节位置，最常用 f.seek(0) 把指针拉回文件开头以便重新读取。',
      analogy: '把磁带/进度条拖回 00:00 从头播放。',
      exam: '第 49、51、52 题：w+ 写完后不 seek(0) 直接 read() 会读出空串（长度 0）！',
      related: ['tell()', 'readlines()']
    },
    {
      term: 'readlines()',
      en: 'file.readlines()',
      category: '文件与指针',
      plain: '一次性把文件所有行读成一个字符串列表，每一行的末尾都保留原本的换行符 \\n！',
      analogy: '把整本书按行剪成纸条放进列表，每张纸条尾巴上还粘着一个回车符。',
      exam: '第 55 题："a\\nb\\n" 读出 ["a\\n", "b\\n"]，len(lines)=2，len(lines[0])=2！',
      related: ['tell()', 'seek()']
    },
    {
      term: 'range()',
      en: 'range(start, stop, step)',
      category: '分支与循环',
      plain: '生成整数序列，规则「包头不包尾」：range(2, 8, 2) 产生 2, 4, 6，永远不包含终点 8！',
      analogy: '报数器：从起点开始，每次加步长，只要还没撞到终点就继续报。',
      exam: '第 23、26、56、57、60 题与全部循环编程题都离不开它。',
      related: ['continue', 'break']
    },
    {
      term: 'continue',
      en: 'Skip Current Iteration',
      category: '分支与循环',
      plain: '立刻跳过“本轮循环”后面还没执行的代码，直接进入下一轮循环（会消耗一次循环次数）。',
      analogy: '阅卷时发现这份卷子没写名字，直接跳过不打分，拿下一份卷子继续改。',
      exam: '选择第 57 题跳过 i==3；编程第 19/20/21 题输入格式非法时用 continue 跳过本次验证！',
      related: ['break', 'range()']
    },
    {
      term: 'break',
      en: 'Exit Loop Immediately',
      category: '分支与循环',
      plain: '立刻强制结束当前整层循环，且如果循环后面配了 else 分支，触发 break 后不会执行 else！',
      analogy: '密码输对了立刻开门进屋，剩下的重试机会全部作废，也不会触发“账号锁定”的 else。',
      exam: '选择第 58 题 + 编程第 11、19、20、21 题必考！',
      related: ['continue', 'range()', 'for...else']
    },
    {
      term: 'for...else',
      aliases: ['while...else'],
      en: 'Loop else Clause',
      category: '分支与循环',
      plain: 'Python 独有语法：跟在 for/while 后面的 else，只有在循环「正常跑完、全程从未触发 break」时才会执行！',
      analogy: '3 次输入密码机会：只要有一次答对就 break 开门（不进 else）；3 次全错自然跑完才触发 else 锁定账号。',
      exam: '选择第 58 题 + 编程第 11（素数）、19、20、21 题（有限次验证）必考！',
      related: ['break', 'continue', 'range()']
    },
    {
      term: 'map()',
      en: 'map(function, iterable)',
      category: '函数与参数',
      plain: '把一个函数（如 int）批量套用到序列里的每一个元素上。最常见搭配：map(int, input().split(",")) 一次性把逗号分隔的多个数字全转成整数。',
      analogy: '流水线批量加工器：把一筐字符串送进去，每个都盖上 int() 的章变成整数出来。',
      exam: '编程第 2 题三角形三边输入：a, b, c = sorted(map(int, input().split(",")))！',
      related: ['input()', 'split()', 'sorted()']
    },
    {
      term: 'join()',
      en: 'sep.join(iterable)',
      category: '字符串与列表',
      plain: 'split() 的反操作！用前面的分隔符（如 ","）把一个字符串列表重新拼接成一整个大字符串。',
      analogy: 'split 是用剪刀按逗号剪断，join 是用胶水按逗号粘回一整条。',
      exam: '编程第 17 题 CSV 数据清洗核心：",".join(field.strip() for field in body.split(","))。',
      related: ['split()', 'strip()']
    },
    {
      term: 'isdigit()',
      en: 'str.isdigit()',
      category: '字符串与列表',
      plain: '判断字符串是否全部由数字字符组成（且至少有 1 个字符）。注意负号 "-"、小数点 "."、空格都会让它返回 False。',
      analogy: '验钞机：只要混进一个字母、空格或负号就亮红灯返回 False。',
      exam: '编程第 19、20、21 题校验纯数字密码/验证码/猜数输入必用！常配合 isascii() 挡住中文/全角数字。',
      related: ['isascii()', 'strip()']
    },
    {
      term: 'isascii()',
      en: 'str.isascii()',
      category: '字符串与列表',
      plain: '判断字符串里是否全部都是标准英文/半角 ASCII 字符（不含汉字、全角数字或罗马数字等）。',
      analogy: '只放行标准键盘上能直接敲出来的半角英文与数字，挡住“①②③”或中文字符。',
      exam: '编程第 21 题明确要求「ASCII 十进制正整数」：s.isascii() and s.isdigit()！',
      related: ['isdigit()', 'strip()']
    },
    {
      term: '递归',
      en: 'Recursion（函数调用自己）',
      category: '函数与参数',
      plain: '函数在内部自己调用自己，把大问题不断拆成更小的同类问题；必须先写「终止出口（基准条件）」，否则无限调用报错。',
      analogy: '俄罗斯套娃：一层层剥开变小，剥到最小那个实心娃（终止出口）就开始原路返回汇总结果。',
      exam: '编程第 13 题（斐波那契 fib）与第 15 题（digit_sum 用 //10 和 %10 求各位和）必考！',
      related: ['lambda', '*args']
    },
    {
      term: 'with open',
      en: 'Context Manager for Files',
      category: '文件与指针',
      plain: 'Python 读写文件的最安全写法：with open("文件名", "r", encoding="utf-8") as f:，离开缩进块后自动关闭文件，绝不会漏写 f.close()。',
      analogy: '带自动闭门器的安全门：你办事出来门自动锁好，不用担心忘关门。',
      exam: '编程第 16、17、18 题文件读写与数据清洗统一推荐写法，务必记得带 encoding="utf-8"！',
      related: ['tell()', 'seek()', 'readlines()']
    },
    {
      term: '字典',
      aliases: ['dict'],
      en: 'Dictionary {key: value}',
      category: '容器与推导式',
      plain: '按「键: 值」成对存储数据的容器（用花括号 {k: v}）。查找极快，d.get(k, 默认值) 查不到不会报错也不会修改字典。',
      analogy: '真正的通讯录：按姓名（键）秒查手机号（值）。',
      exam: '选择第 12 题（format(**d1)）、第 27 题（d.get 不增键）、第 31 题（字典存 lambda）必考！',
      related: ['集合', 'format()', 'lambda']
    },
    {
      term: '集合',
      aliases: ['set'],
      en: 'Set {a, b, c}',
      category: '容器与推导式',
      plain: '无序且自动去重的容器（用花括号 {1, 2, 3}，空集合必须写 set() 不能写 {}）。支持交集 &、并集 |、差集 -。',
      analogy: '一个不收重复卡片的收纳袋，同样的元素塞十次也只留一份。',
      exam: '选择第 30 题（a & b 求交集）+ 编程第 8 题（集合推导式找无重复数对）必考！',
      related: ['字典', '列表推导式']
    }
  ];

  // ================= 全部 60 道官方 Python 选择题 =================
  course.quizzes = [
    // 一、变量与运算（1-9）
    {
      id: 'py01', tag: '1.变量与运算',
      question: '【第 1 题】以下哪个不是 Python 的合法变量名？（ ）',
      options: ['num_1', '_name', '123abc', 'name2'],
      answer: 2,
      explain: 'Python 变量名只能由字母、数字、下划线组成，且<strong>绝对不能以数字开头</strong>！<code>123abc</code> 以数字开头，非法；<code>_name</code> 以下划线开头完全合法。'
    },
    {
      id: 'py02', tag: '1.变量与运算',
      question: '【第 2 题】以下代码中，能输出 <code>666</code> 的是（ ）。',
      options: ["eval('222'*3)", 'eval("222*3")', "eval('2'*3*3)", 'eval(222*3)'],
      answer: 1,
      explain: '{{eval()}} 必须接收<strong>字符串</strong>并把引号拆掉当代码算：B 中 <code>"222*3"</code> → <code>222*3 = 666</code>。A 先拼出 <code>"222222222"</code> 得 <code>222222222</code>；C 得 <code>222222222</code>；D 传的是整数直接报 TypeError！',
      runCode: 'print("B:", eval("222*3"))\nprint("A:", eval("222"*3))\nprint("C:", eval("2"*3*3))'
    },
    {
      id: 'py03', tag: '1.变量与运算',
      question: '【第 3 题】以下哪个不是 Python 的合法变量名？（ ）',
      options: ['user_name', '_age', '2024_num', 'score1'],
      answer: 2,
      explain: '<code>2024_num</code> 以数字开头，非法！其余三个都符合字母/下划线开头的命名规则。'
    },
    {
      id: 'py04', tag: '1.变量与运算',
      question: '【第 4 题】以下哪种表达式可以判断变量 <code>x</code> 是否为 <code>None</code>？（ ）',
      options: ['x ⇔ None', 'x is None', 'x = None', 'x != None'],
      answer: 1,
      explain: '判断变量是否为 <code>None</code> 的标准写法是 <strong><code>x is None</code></strong>（<code>=</code> 是赋值，<code>!=</code> 是不等于，<code>⇔</code> 不是 Python 运算符）。'
    },
    {
      id: 'py05', tag: '1.变量与运算',
      question: '【第 5 题】以下代码中，能输出 <code>15</code> 的是（ ）。',
      options: ["eval('5' + '10')", "eval('5+10')", "eval('5'*3)", 'eval(5+10)'],
      answer: 1,
      explain: 'B：<code>eval("5+10")</code> → <strong>15</strong>。A 先把两个字符串拼成 <code>"510"</code> → 510；C 拼成 <code>"555"</code> → 555；D 传整数 15 直接报错！',
      runCode: 'print("B:", eval("5+10"))\nprint("A:", eval("5" + "10"))\nprint("C:", eval("5"*3))'
    },
    {
      id: 'py06', tag: '1.变量与运算',
      question: '【第 6 题】表达式 <code>17 // 5 + 17 % 5</code> 的值是（ ）。',
      options: ['3', '4', '5', '5.4'],
      answer: 2,
      explain: '<code>17 // 5</code> 是整除取商 = <strong>3</strong>，<code>17 % 5</code> 是取余数 = <strong>2</strong>，相加 <code>3 + 2 = 5</code>！',
      runCode: 'print("17 // 5 =", 17 // 5)\nprint("17 % 5 =", 17 % 5)\nprint("结果 =", 17 // 5 + 17 % 5)'
    },
    {
      id: 'py07', tag: '1.变量与运算',
      question: '【第 7 题】执行 <code>x = "12"</code> 后，表达式 <code>int(x) + 3</code> 的结果是（ ）。',
      options: ['"123"', '15', '"15"', '报错'],
      answer: 1,
      explain: '<code>int("12")</code> 把字符串转成整数 <code>12</code>，再加 <code>3</code> 得到整数 <strong><code>15</code></strong>（不是字符串）。'
    },
    {
      id: 'py08', tag: '1.变量与运算',
      question: '【第 8 题】执行 <code>print(2 ** 3 ** 2)</code>，输出结果是（ ）。',
      options: ['64', '512', '36', '256'],
      answer: 1,
      explain: '高频大坑！幂运算 <code>**</code> 是<strong>从右向左结合</strong>的：先算 <code>3 ** 2 = 9</code>，再算 <code>2 ** 9 = 512</code>！',
      runCode: 'print("2 ** 3 ** 2 =", 2 ** 3 ** 2)\nprint("(2 ** 3) ** 2 =", (2 ** 3) ** 2)'
    },
    {
      id: 'py09', tag: '1.变量与运算',
      question: '【第 9 题】已知 <code>x = 0</code>，<code>y = 5</code>，表达式 <code>x or y</code> 的值是（ ）。',
      options: ['True', 'False', '0', '5'],
      answer: 3,
      explain: 'Python 的 {{短路求值}} 返回原值！<code>0</code> 等价于假，所以 <code>or</code> 继续看右边并直接返回 <strong><code>5</code></strong>（不是 <code>True</code>）。',
      runCode: 'x = 0\ny = 5\nprint("x or y =", x or y)\nprint("type:", type(x or y))'
    },

    // 二、字符串与格式化（10-18）
    {
      id: 'py10', tag: '2.字符串与格式化',
      question: '【第 10 题】执行 <code>max("python")</code> 的结果是（ ）。',
      options: ["'p'", "'y'", "'n'", "'o'"],
      answer: 1,
      explain: '字符串比大小按字母表顺序（ASCII 码）：在 p、y、t、h、o、n 中字母 <strong><code>y</code></strong> 排最后、编码最大！'
    },
    {
      id: 'py11', tag: '2.字符串与格式化',
      question: '【第 11 题】已知 <code>s = "Python"</code>，执行 <code>print(s[1:5:2])</code>，输出结果是（ ）。',
      options: ['yt', 'tho', 'yh', 'yhn'],
      answer: 2,
      explain: '{{切片}} <code>[1:5:2]</code> 从索引 1(<code>y</code>) 起、到索引 5 之前停、每次步长 2 → 取索引 1 和 3，即 <strong><code>yh</code></strong>！',
      runCode: 's = "Python"\nprint(s[1:5:2])'
    },
    {
      id: 'py12', tag: '2.字符串与格式化',
      question: '【第 12 题】已知字典 <code>d1 = {\'name\': \'张涛\', \'age\': 18}</code>，执行 <code>print("我叫{name}，今年{age}岁".format(  ))</code> 时，括号内应填（ ）。',
      options: ['d1', "'张涛', 18", '*d1', '**d1'],
      answer: 3,
      explain: '模板里是按名字占位的 <code>{name}</code>、<code>{age}</code>，字典必须用<strong>两颗星 <code>**d1</code></strong> 解包成关键字参数！',
      runCode: 'd1 = {"name": "张涛", "age": 18}\nprint("我叫{name}，今年{age}岁".format(**d1))'
    },
    {
      id: 'py13', tag: '2.字符串与格式化',
      question: '【第 13 题】执行 <code>"python programming".split()</code> 的结果是（ ）。',
      options: ['["python", "programming"]', '["pythonprogramming"]', '("python", "programming")', '"python programming"'],
      answer: 0,
      explain: '{{split()}} 默认按空格切分，并且返回的是一个<strong>列表</strong> <code>["python", "programming"]</code>。'
    },
    {
      id: 'py14', tag: '2.字符串与格式化',
      question: '【第 14 题】已知列表 <code>t1 = [\'张涛\', 18]</code>，执行 <code>print("我叫{}，今年{}岁".format(  ))</code> 时，括号内应填（ ）。',
      options: ['t1', "name='张涛', age=18", '*t1', '**t1'],
      answer: 2,
      explain: '模板里是空的按位置占位符 <code>{}</code>，把列表拆成多个位置参数要用<strong>一颗星 <code>*t1</code></strong>！',
      runCode: 't1 = ["张涛", 18]\nprint("我叫{}，今年{}岁".format(*t1))'
    },
    {
      id: 'py15', tag: '2.字符串与格式化',
      question: '【第 15 题】执行 <code>print("a,,b,".split(","))</code>，输出结果是（ ）。',
      options: ['["a", "b"]', '["a", "", "b", ""]', '["a", ",", "b"]', '["a,,b,"]'],
      answer: 1,
      explain: '指定分隔符 <code>","</code> 时，3 个逗号切出 <strong>4 份</strong>，中间连续逗号和末尾逗号右边都是空字符串 <code>""</code> → <code>["a", "", "b", ""]</code>！',
      runCode: 'print("a,,b,".split(","))'
    },
    {
      id: 'py16', tag: '2.字符串与格式化',
      question: '【第 16 题】执行 <code>print("{:.2f}".format(3.5))</code>，输出结果是（ ）。',
      options: ['3.5', '3.50', '3.00', '03.5'],
      answer: 1,
      explain: '<code>:.2f</code> 表示固定保留 2 位小数，位数不够在末尾补 0 → <strong><code>3.50</code></strong>。'
    },
    {
      id: 'py17', tag: '2.字符串与格式化',
      question: '【第 17 题】执行 <code>print("  Python  ".strip().lower())</code>，输出结果是（ ）。',
      options: ['Python', 'python', 'PYTHON', ' python（开头保留一个空格）'],
      answer: 1,
      explain: '{{strip()}} 去掉首尾所有空格得到 <code>"Python"</code>，再 <code>lower()</code> 全转小写 → <strong><code>python</code></strong>。'
    },
    {
      id: 'py18', tag: '2.字符串与格式化',
      question: '【第 18 题】已知 <code>s = "abcdef"</code>，执行 <code>print(s[-3:])</code>，输出结果是（ ）。',
      options: ['abc', 'cde', 'def', 'fed'],
      answer: 2,
      explain: '<code>-3</code> 是倒数第 3 个字符 <code>d</code>，冒号后面省略表示一直切到末尾 → <strong><code>def</code></strong>！',
      runCode: 's = "abcdef"\nprint(s[-3:])'
    },

    // 三、列表、元组与推导式（19-30）
    {
      id: 'py19', tag: '3.列表元组与推导式',
      question: '【第 19 题】已知 <code>lst</code> 为非空列表，下列哪条语句可以<strong>删除并返回</strong>列表中的最后一个元素？（ ）',
      options: ['lst.remove()', 'lst.pop()', 'del lst', 'lst.clear()'],
      answer: 1,
      explain: '{{pop()}} 默认删除并<strong>返回</strong>末尾元素；<code>remove(x)</code> 必须传值且不返回；<code>del lst</code> 删整个变量；<code>clear()</code> 清空不返回。'
    },
    {
      id: 'py20', tag: '3.列表元组与推导式',
      question: '【第 20 题】执行 <code>len([1, [2, 3], 4])</code> 的结果是（ ）。',
      options: ['3', '4', '5', '2'],
      answer: 0,
      explain: '<code>len()</code> 只数最外层元素个数：<code>1</code>、<code>[2, 3]</code>（算 1 个整体）、<code>4</code>，共 <strong>3</strong> 个！'
    },
    {
      id: 'py21', tag: '3.列表元组与推导式',
      question: '【第 21 题】以下哪种表达式可以判断变量 <code>x</code> 是否在列表 <code>lst</code> 中？（ ）',
      options: ['x in lst', 'x == lst', 'x is lst', 'lst.contains(x)'],
      answer: 0,
      explain: 'Python 用成员运算符 <strong><code>x in lst</code></strong> 判断元素是否存在于容器中（没有 <code>contains</code> 方法）。'
    },
    {
      id: 'py22', tag: '3.列表元组与推导式',
      question: '【第 22 题】执行 <code>len(("a", "b", "c", ("d", "e")))</code> 的结果是（ ）。',
      options: ['5', '4', '3', '2'],
      answer: 1,
      explain: '同理，内层元组 <code>("d", "e")</code> 只算 1 个元素，最外层一共 <strong>4</strong> 个元素。'
    },
    {
      id: 'py23', tag: '3.列表元组与推导式',
      question: '【第 23 题】执行 <code>[i*3 for i in range(1, 4)]</code> 的结果是（ ）。',
      options: ['[3, 6, 9]', '[1, 2, 3]', '[4, 5, 6]', '[0, 3, 6]'],
      answer: 0,
      explain: '{{range()}} 包头不包尾，<code>range(1, 4)</code> 产生 <code>1, 2, 3</code>，分别乘 3 得 <strong><code>[3, 6, 9]</code></strong>。',
      runCode: 'print([i*3 for i in range(1, 4)])'
    },
    {
      id: 'py24', tag: '3.列表元组与推导式',
      question: '【第 24 题】已知列表 <code>lst = [9, 8, 7, 6, 5]</code>，执行 <code>lst[::-1]</code> 的结果是（ ）。',
      options: ['[5, 6, 7, 8, 9]', '[9, 8, 7, 6]', '[5, 6, 7, 8]', '[9, 8, 7, 6, 5]'],
      answer: 0,
      explain: '步长为 <code>-1</code> 的 {{切片}} <code>[::-1]</code> 表示把整个列表倒序反转 → <strong><code>[5, 6, 7, 8, 9]</code></strong>。'
    },
    {
      id: 'py25', tag: '3.列表元组与推导式',
      question: '【第 25 题】执行以下代码，输出结果是（ ）。',
      code: 'a = [1, 2]\nb = a[:]\nb.append(3)\nprint(a, b)',
      options: ['[1, 2, 3] [1, 2, 3]', '[1, 2] [1, 2, 3]', '[1, 2] [3]', '报错'],
      answer: 1,
      explain: '<code>b = a[:]</code> 是切片{{浅拷贝}}，创建了全新的列表对象！修改 <code>b</code> 不会影响原列表 <code>a</code>，输出 <strong><code>[1, 2] [1, 2, 3]</code></strong>。',
      runCode: 'a = [1, 2]\nb = a[:]\nb.append(3)\nprint(a, b)'
    },
    {
      id: 'py26', tag: '3.列表元组与推导式',
      question: '【第 26 题】表达式 <code>[x*x for x in range(6) if x % 2 == 1]</code> 的结果是（ ）。',
      options: ['[0, 4, 16]', '[1, 9, 25]', '[1, 4, 9]', '[1, 3, 5]'],
      answer: 1,
      explain: '<code>range(6)</code> 是 <code>0~5</code>，筛出奇数 <code>1, 3, 5</code>，各自平方得到 <strong><code>[1, 9, 25]</code></strong>。',
      runCode: 'print([x*x for x in range(6) if x % 2 == 1])'
    },
    {
      id: 'py27', tag: '3.列表元组与推导式',
      question: '【第 27 题】执行以下代码，输出结果是（ ）。',
      code: 'd = {"a": 2}\nprint(d.get("b", 0), len(d))',
      options: ['0 1', '0 2', 'None 1', '报错'],
      answer: 0,
      explain: '<code>d.get("b", 0)</code> 找不到键 <code>"b"</code> 时返回默认值 <code>0</code>，且<strong>不会把 "b" 插入字典</strong>，所以 <code>len(d)</code> 依然是 <strong>1</strong>！',
      runCode: 'd = {"a": 2}\nprint(d.get("b", 0), len(d))'
    },
    {
      id: 'py28', tag: '3.列表元组与推导式',
      question: '【第 28 题】执行以下代码，输出结果是（ ）。',
      code: 'a = [3, 1, 2]\nb = sorted(a)\nprint(a, b)',
      options: ['[1, 2, 3] [1, 2, 3]', '[3, 1, 2] [1, 2, 3]', '[3, 1, 2] None', '报错'],
      answer: 1,
      explain: '{{sorted()}} 返回排好序的新列表，<strong>不改变原列表 <code>a</code></strong>！所以输出 <code>[3, 1, 2] [1, 2, 3]</code>。',
      runCode: 'a = [3, 1, 2]\nb = sorted(a)\nprint(a, b)'
    },
    {
      id: 'py29', tag: '3.列表元组与推导式',
      question: '【第 29 题】以下哪个表达式表示<strong>只有一个元素的元组</strong>？（ ）',
      options: ['(5)', '[5]', '(5,)', '{5}'],
      answer: 2,
      explain: '单元素元组<strong>必须在元素后面加逗号 <code>(5,)</code></strong>！<code>(5)</code> 只是带括号的整数 5，<code>[5]</code> 是列表，<code>{5}</code> 是集合。'
    },
    {
      id: 'py30', tag: '3.列表元组与推导式',
      question: '【第 30 题】已知 <code>a = {1, 2, 3}</code>，<code>b = {2, 3, 4}</code>，表达式 <code>a & b</code> 的结果是（ ）。',
      options: ['{1, 4}', '{1, 2, 3, 4}', '{2, 3}', '{1}'],
      answer: 2,
      explain: '集合运算符 <code>&</code> 求<strong>交集</strong>（两边都有的元素）→ <strong><code>{2, 3}</code></strong>。（<code>|</code> 是并集，<code>-</code> 是差集）'
    },

    // 四、函数与参数（31-39）
    {
      id: 'py31', tag: '4.函数与参数',
      question: '【第 31 题】已知字典 <code>d = {\'add\': lambda x: x+10, \'mult\': lambda x: x*10}</code>，执行 <code>print(d[\'add\'](0))</code> 的结果是（ ）。',
      options: ['0', '10', '20', '报错'],
      answer: 1,
      explain: '<code>d[\'add\']</code> 取出 {{lambda}} 函数 <code>x+10</code>，传入 <code>0</code> 得 <code>0 + 10 = 10</code>！',
      runCode: 'd = {"add": lambda x: x+10, "mult": lambda x: x*10}\nprint(d["add"](0))'
    },
    {
      id: 'py32', tag: '4.函数与参数',
      question: '【第 32 题】执行以下代码后，<code>print(res2)</code> 的输出结果是（ ）。',
      code: 'def add_fruit(fruit, fruits=[]):\n    fruits.append(fruit)\n    return fruits\nres1 = add_fruit("草莓")\nres2 = add_fruit("芒果")\nprint(res2)',
      options: ["['芒果']", "['草莓', '芒果']", "['草莓']", '[]'],
      answer: 1,
      explain: '经典{{默认参数陷阱}}！默认列表 <code>fruits=[]</code> 只创建一次，两次调用共用它，所以依次追加变成 <strong><code>[\'草莓\', \'芒果\']</code></strong>！',
      runCode: 'def add_fruit(fruit, fruits=[]):\n    fruits.append(fruit)\n    return fruits\nres1 = add_fruit("草莓")\nres2 = add_fruit("芒果")\nprint(res2)'
    },
    {
      id: 'py33', tag: '4.函数与参数',
      question: '【第 33 题】函数定义 <code>def func(a, *args): pass</code>，以下调用方式正确的是（ ）。',
      options: ['func(1, 2, 3)', 'func()', 'func(1, 2, 3, a=4)', 'func(a=1, 2, 3)'],
      answer: 0,
      explain: 'A 正确：<code>a=1, args=(2, 3)</code>。B 缺少必填参数 a；C 给 a 传了两次值；D 关键字参数后面不能跟位置参数！'
    },
    {
      id: 'py34', tag: '4.函数与参数',
      question: '【第 34 题】列表 <code>lst = [lambda x: x+10, lambda x: x*10]</code>，执行 <code>print(lst[1](5))</code> 的结果是（ ）。',
      options: ['5', '10', '15', '50'],
      answer: 3,
      explain: '列表索引从 0 开始，<code>lst[1]</code> 是第二个 {{lambda}} 函数 <code>x*10</code>，传入 5 得 <strong><code>50</code></strong>！'
    },
    {
      id: 'py35', tag: '4.函数与参数',
      question: '【第 35 题】执行以下代码后，<code>print(res3)</code> 的输出结果是（ ）。',
      code: 'def record_score(score, scores=[]):\n    scores.append(score)\n    return scores\nres1 = record_score(85)\nres2 = record_score(92, [100])\nres3 = record_score(78)\nprint(res3)',
      options: ['[78]', '[85, 92]', '[85, 92, 78]', '[85, 78]'],
      answer: 3,
      explain: '超级巧妙的变式！<code>res1</code> 用默认列表变 <code>[85]</code>；<code>res2</code> 自己传了 <code>[100]</code>，<strong>没有动默认列表</strong>；<code>res3</code> 又用默认列表，所以变成 <strong><code>[85, 78]</code></strong>！',
      runCode: 'def record_score(score, scores=[]):\n    scores.append(score)\n    return scores\nres1 = record_score(85)\nres2 = record_score(92, [100])\nres3 = record_score(78)\nprint(res3)'
    },
    {
      id: 'py36', tag: '4.函数与参数',
      question: '【第 36 题】执行以下代码，输出结果是（ ）。',
      code: 'def f(a, b=2, *args):\n    return a + b + sum(args)\nprint(f(1, 3, 4, 5))',
      options: ['6', '10', '13', '报错'],
      answer: 2,
      explain: '按位置依次匹配：<code>a=1</code>、<code>b=3</code>（覆盖默认 2）、<code>{{*args}}=(4, 5)</code>，总和 <code>1 + 3 + (4 + 5) = 13</code>！',
      runCode: 'def f(a, b=2, *args):\n    return a + b + sum(args)\nprint(f(1, 3, 4, 5))'
    },
    {
      id: 'py37', tag: '4.函数与参数',
      question: '【第 37 题】执行以下代码，输出结果是（ ）。',
      code: 'def add(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items\nadd(1)\nprint(add(2))',
      options: ['[1, 2]', '[2]', '[]', 'None'],
      answer: 1,
      explain: '这是修复{{默认参数陷阱}}的标准写法！每次调用都新建一个空列表，所以 <code>add(2)</code> 只返回 <strong><code>[2]</code></strong>。',
      runCode: 'def add(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items\nadd(1)\nprint(add(2))'
    },
    {
      id: 'py38', tag: '4.函数与参数',
      question: '【第 38 题】执行以下代码，输出结果是（ ）。',
      code: 'x = 10\ndef change():\n    x = 20\n    return x\nprint(change(), x)',
      options: ['20 10', '20 20', '10 10', '报错'],
      answer: 0,
      explain: '函数内没声明 <code>global x</code>，<code>x = 20</code> 只是局部变量！函数返回 <code>20</code>，外面的全局 <code>x</code> 仍然是 <strong><code>10</code></strong>。',
      runCode: 'x = 10\ndef change():\n    x = 20\n    return x\nprint(change(), x)'
    },
    {
      id: 'py39', tag: '4.函数与参数',
      question: '【第 39 题】执行以下代码，输出结果是（ ）。',
      code: 'def f(a, b=2):\n    return a * b\nprint(f(b=4, a=3))',
      options: ['6', '8', '12', '报错'],
      answer: 2,
      explain: '关键字传参可以不按定义顺序写：<code>a=3, b=4</code>，结果 <code>3 * 4 = 12</code>。'
    },

    // 五、生成器与模块（40-46）
    {
      id: 'py40', tag: '5.生成器与模块',
      question: '【第 40 题】以下关于 Python 生成器函数的说法，<strong>错误</strong>的是（ ）。',
      options: [
        '生成器函数的定义中会使用 yield 关键字，普通函数则不会',
        '调用生成器函数会直接执行函数内代码并返回结果',
        '生成器对象可通过 next() 函数或 for 循环逐个获取值',
        '生成器函数执行到 yield 时会暂停，再次调用时从暂停处继续'
      ],
      answer: 1,
      explain: 'B 错！调用含 {{yield}} 的生成器函数时，<strong>不会直接执行函数体代码</strong>，而是先返回一个生成器对象，直到调用 <code>next()</code> 或 <code>for</code> 迭代才开始执行！'
    },
    {
      id: 'py41', tag: '5.生成器与模块',
      question: '【第 41 题】若在包 <code>my_package</code> 的 <code>__init__.py</code> 中写入 <code>__all__ = ["module1", "module2"]</code>，则执行 <code>from my_package import *</code> 时会导入（ ）。',
      options: ['my_package 下的所有模块', '仅 module1 和 module2 模块', '仅 __init__.py 中定义的内容', '不会导入任何内容'],
      answer: 1,
      explain: '{{__all__}} 专门控制 <code>from ... import *</code> 的导出名单，因此只导入 <code>module1</code> 和 <code>module2</code>！'
    },
    {
      id: 'py42', tag: '5.生成器与模块',
      question: '【第 42 题】运行以下 Python 代码，控制台的输出结果是（ ）。',
      code: 'def gen_func():\n    print("开始执行", end = " ")\n    yield "a"\n    print("继续执行", end = " ")\n    yield "b"\ng = gen_func()\nnext(g)\nnext(g)',
      options: ['开始执行 继续执行', '开始执行 a 继续执行 b', 'a b', '开始执行 继续执行 b'],
      answer: 0,
      explain: '眼尖题！下面只写了 <code>next(g)</code>，<strong>并没有 <code>print(next(g))</code></strong>，所以 <code>yield</code> 返回的 <code>"a"</code> 和 <code>"b"</code> 不会打印在屏幕上，只打印函数里的两个 print → <strong><code>开始执行 继续执行</code></strong>！',
      runCode: 'def gen_func():\n    print("开始执行", end=" ")\n    yield "a"\n    print("继续执行", end=" ")\n    yield "b"\ng = gen_func()\nnext(g)\nnext(g)'
    },
    {
      id: 'py43', tag: '5.生成器与模块',
      question: '【第 43 题】执行以下代码，输出结果是（ ）。',
      code: 'g = (x*x for x in range(3))\nprint(next(g), list(g))',
      options: ['0 [0, 1, 4]', '0 [1, 4]', '1 [4]', '报错'],
      answer: 1,
      explain: '生成器是一次性消费的！<code>next(g)</code> 先取走了第 1 个值 <code>0</code>，接着 <code>list(g)</code> 只能取走剩下的 <strong><code>[1, 4]</code></strong>！',
      runCode: 'g = (x*x for x in range(3))\nprint(next(g), list(g))'
    },
    {
      id: 'py44', tag: '5.生成器与模块',
      question: '【第 44 题】执行 <code>import math as m</code> 后，哪条语句能输出 <code>3.0</code>？（ ）',
      options: ['print(math.sqrt(9))', 'print(sqrt(9))', 'print(m.sqrt(9))', 'print(m(9))'],
      answer: 2,
      explain: '用 <code>as m</code> 给模块起别名后，原名 <code>math</code> 不再可用，必须通过 <strong><code>m.sqrt(9)</code></strong> 调用。'
    },
    {
      id: 'py45', tag: '5.生成器与模块',
      question: '【第 45 题】执行以下代码，输出结果是（ ）。',
      code: 'def nums():\n    yield 1\n    yield 2\ng = nums()\nprint(list(g), list(g))',
      options: ['[1, 2] [1, 2]', '[1, 2] []', '[] [1, 2]', '报错'],
      answer: 1,
      explain: '第一个 <code>list(g)</code> 已经把 {{yield}} 生成器全部榨干拿到 <code>[1, 2]</code>，第二个 <code>list(g)</code> 已经空了，返回 <strong><code>[]</code></strong>！',
      runCode: 'def nums():\n    yield 1\n    yield 2\ng = nums()\nprint(list(g), list(g))'
    },
    {
      id: 'py46', tag: '5.生成器与模块',
      question: '【第 46 题】执行 <code>from math import sqrt</code> 后，以下哪条语句能直接输出 <code>4.0</code>？（ ）',
      options: ['print(sqrt(16))', 'print(math.sqrt(16))', 'print(sqrt[16])', 'print(math(16))'],
      answer: 0,
      explain: '<code>from math import sqrt</code> 已把 <code>sqrt</code> 直接导入当前作用域，直接写 <strong><code>print(sqrt(16))</code></strong>（此时未导入模块名 <code>math</code>）。'
    },

    // 六、文件读写与指针（47-55）
    {
      id: 'py47', tag: '6.文件读写与指针',
      question: '【第 47 题】关于 Python 文件操作，以 <code>"a"</code> 模式打开文件时，以下说法正确的是（ ）。',
      options: ['只能读取文件', '写入内容会覆盖原有内容', '写入内容会追加到文件末尾', '文件不存在则报错'],
      answer: 2,
      explain: '<code>"a"</code> = append（追加模式）：保留原内容，新写入的数据追加在文件末尾；文件不存在会自动新建。'
    },
    {
      id: 'py48', tag: '6.文件读写与指针',
      question: '【第 48 题】执行以下代码，输出的结果是（ ）。',
      code: 'f = open("file.txt", "w+", encoding="utf8")\ns = "数据科学与大数据技术"\nf.write(s)\nprint(f.tell())',
      options: ['10', '20', '30', '31'],
      answer: 2,
      explain: 'UTF-8 编码下每个中文汉字占 <strong>3 个字节</strong>！<code>"数据科学与大数据技术"</code> 共 10 个汉字，<code>10 × 3 = 30</code>，故 {{tell()}} 返回 <strong><code>30</code></strong>！',
      runCode: 'f = open("file.txt", "w+", encoding="utf8")\ns = "数据科学与大数据技术"\nf.write(s)\nprint(f.tell())\nf.close()'
    },
    {
      id: 'py49', tag: '6.文件读写与指针',
      question: '【第 49 题】执行以下代码，<code>print(len(content))</code> 的输出结果是（ ）。',
      code: 'f = open("demo.txt", "w+", encoding="utf-8")\nf.write("Python文件指针")\n# f.seek(0)  # 注意这行注释了\ncontent = f.read()\nprint(len(content))\nf.close()',
      options: ['10', '18', '报错', '0'],
      answer: 3,
      explain: '<code>f.write()</code> 写完后，文件指针停在<strong>最末尾</strong>！因为 {{seek()}} 被注释掉了，此时 <code>f.read()</code> 后面什么也没有，读出空字符串 <code>""</code>，长度为 <strong><code>0</code></strong>！',
      runCode: 'f = open("demo.txt", "w+", encoding="utf-8")\nf.write("Python文件指针")\ncontent = f.read()\nprint(len(content))\nf.close()'
    },
    {
      id: 'py50', tag: '6.文件读写与指针',
      question: '【第 50 题】关于二进制文件对象的 <code>tell()</code> 方法，以下说法正确的是（ ）。',
      options: ['返回文件的大小（字节数）', '返回当前文件指针相对于文件开头的字节偏移量', '返回文件的字符数', '仅能在“读模式”下使用'],
      answer: 1,
      explain: '{{tell()}} 返回的是<strong>当前文件指针相对于文件开头的字节偏移量</strong>，读/写模式都能用。'
    },
    {
      id: 'py51', tag: '6.文件读写与指针',
      question: '【第 51 题】<code>data.txt</code> 已有内容 <code>abcdefghijk</code>（11 个英文字符，无换行符），执行以下代码，<code>print(len(content))</code> 的输出结果是（ ）。',
      code: 'f = open("data.txt", "r+", encoding="utf-8")\nf.write("12345")\n# f.seek(0)  # 该行被注释了\ncontent = f.read()\nprint(len(content))\nf.close()',
      options: ['0', '6', '11', '5'],
      answer: 1,
      explain: '<code>r+</code> 不会清空原文件，指针最初在开头！写入 <code>"12345"</code> 覆盖了前 5 个字符，文件变为 <code>12345fghijk</code>，指针停在第 5 字节处；接着 <code>f.read()</code> 读出剩余 <code>"fghijk"</code>，长度 = <strong><code>6</code></strong>！',
      runCode: 'with open("data.txt", "w", encoding="utf-8") as f:\n    f.write("abcdefghijk")\nf = open("data.txt", "r+", encoding="utf-8")\nf.write("12345")\ncontent = f.read()\nprint("读到:", repr(content), "长度:", len(content))\nf.close()'
    },
    {
      id: 'py52', tag: '6.文件读写与指针',
      question: '【第 52 题】执行以下代码，输出结果是（ ）。',
      code: 'with open("temp.txt", "w+", encoding="utf-8") as f:\n    f.write("abc")\n    f.seek(0)\n    print(f.read(2), f.read())',
      options: ['ab c', 'abc abc', 'ab abc', '空行'],
      answer: 0,
      explain: '<code>seek(0)</code> 回到开头后，<code>f.read(2)</code> 读走前 2 个字符 <code>"ab"</code>，指针停在 c 前面；紧接着 <code>f.read()</code> 读走剩下的 <code>"c"</code> → 输出 <strong><code>ab c</code></strong>！',
      runCode: 'with open("temp.txt", "w+", encoding="utf-8") as f:\n    f.write("abc")\n    f.seek(0)\n    print(f.read(2), f.read())'
    },
    {
      id: 'py53', tag: '6.文件读写与指针',
      question: '【第 53 题】已有文本文件 <code>log.txt</code> 的内容为 <code>abc</code>（无换行），执行以下代码后，文件内容是（ ）。',
      code: 'with open("log.txt", "a", encoding="utf-8") as f:\n    f.write("XY")',
      options: ['XY', 'XYc', 'abcXY', 'abc\\nXY'],
      answer: 2,
      explain: '<code>"a"</code> 追加模式直接紧跟原内容末尾写入，不会自动加换行符 → <strong><code>abcXY</code></strong>！'
    },
    {
      id: 'py54', tag: '6.文件读写与指针',
      question: '【第 54 题】已有文本文件 <code>note.txt</code> 的内容为 <code>abcdef</code>（无换行），执行以下代码后，文件内容是（ ）。',
      code: 'with open("note.txt", "w", encoding="utf-8") as f:\n    f.write("XY")',
      options: ['abcdefXY', 'XYcdef', 'XY', 'abcdef'],
      answer: 2,
      explain: '<code>"w"</code> 模式打开的瞬间会<strong>把原文件彻底清空</strong>，然后只写入 <code>"XY"</code> → 内容变成 <strong><code>XY</code></strong>！（注意区分 <code>r+</code> 局部覆盖）'
    },
    {
      id: 'py55', tag: '6.文件读写与指针',
      question: '【第 55 题】已知文本文件 <code>first.txt</code> 的内容为 <code>a\\nb\\n</code>（其中 <code>\\n</code> 表示换行符），执行以下代码，输出结果是（ ）。',
      code: 'with open("first.txt", encoding="utf-8") as f:\n    lines = f.readlines()\nprint(len(lines), len(lines[0]))',
      options: ['2 1', '2 2', '4 1', '4 2'],
      answer: 1,
      explain: '{{readlines()}} 会保留每行末尾的 <code>\\n</code>，所以 <code>lines = ["a\\n", "b\\n"]</code>，共 2 行，且 <code>lines[0]</code> 是 <code>"a\\n"</code>（长度为 <strong>2</strong>）→ 输出 <strong><code>2 2</code></strong>！',
      runCode: 'with open("first.txt", "w", encoding="utf-8") as f:\n    f.write("a\\nb\\n")\nwith open("first.txt", encoding="utf-8") as f:\n    lines = f.readlines()\nprint(lines)\nprint(len(lines), len(lines[0]))'
    },

    // 七、分支与循环（56-60）
    {
      id: 'py56', tag: '7.分支与循环',
      question: '【第 56 题】执行下列代码的输出结果是（ ）。',
      code: 'for i in range(2, 8, 2):\n    print(i, end=" ")',
      options: ['2 4 6 8', '2 4 6', '3 5 7', '2 3 4 5 6 7'],
      answer: 1,
      explain: '{{range()}} 左闭右开，从 2 开始每次加 2，到 8 之前停 → <strong><code>2 4 6</code></strong>！'
    },
    {
      id: 'py57', tag: '7.分支与循环',
      question: '【第 57 题】执行以下代码，输出结果是（ ）。',
      code: 's = 0\nfor i in range(1, 6):\n    if i == 3:\n        continue\n    s += i\nprint(s)',
      options: ['12', '15', '3', '6'],
      answer: 0,
      explain: '<code>range(1, 6)</code> 为 1, 2, 3, 4, 5；遇到 3 执行 {{continue}} 跳过不加，所以 <code>1 + 2 + 4 + 5 = 12</code>！',
      runCode: 's = 0\nfor i in range(1, 6):\n    if i == 3:\n        continue\n    s += i\nprint(s)'
    },
    {
      id: 'py58', tag: '7.分支与循环',
      question: '【第 58 题】执行以下代码，输出结果是（ ）。',
      code: 'for n in [2, 4, 6]:\n    if n % 2 == 1:\n        print(n)\n        break\nelse:\n    print("没有奇数")',
      options: ['2', '6', '没有奇数', '无输出'],
      answer: 2,
      explain: '列表中 2, 4, 6 全是偶数，全程<strong>没有触发 {{break}}</strong>，循环正常结束，因此进入 <code>else</code> 分支输出 <strong><code>没有奇数</code></strong>！',
      runCode: 'for n in [2, 4, 6]:\n    if n % 2 == 1:\n        print(n)\n        break\nelse:\n    print("没有奇数")'
    },
    {
      id: 'py59', tag: '7.分支与循环',
      question: '【第 59 题】执行以下代码，输出结果是（ ）。',
      code: 'n = 1\nwhile n < 10:\n    n *= 2\nprint(n)',
      options: ['8', '10', '16', '32'],
      answer: 2,
      explain: '逐步追踪：<code>1 → 2 → 4 → 8</code>（此时 8 < 10 仍满足条件再进一次循环！）→ <code>16</code>，16 < 10 为假退出，打印 <strong><code>16</code></strong>！',
      runCode: 'n = 1\nwhile n < 10:\n    n *= 2\nprint(n)'
    },
    {
      id: 'py60', tag: '7.分支与循环',
      question: '【第 60 题】执行以下代码，输出结果是（ ）。',
      code: 'count = 0\nfor i in range(3):\n    for j in range(i):\n        count += 1\nprint(count)',
      options: ['3', '6', '9', '2'],
      answer: 0,
      explain: '<code>i=0</code> 时 <code>range(0)</code> 执行 0 次；<code>i=1</code> 时执行 1 次；<code>i=2</code> 时执行 2 次 → <code>0 + 1 + 2 = 3</code>！',
      runCode: 'count = 0\nfor i in range(3):\n    for j in range(i):\n        count += 1\nprint(count)'
    }
  ];
})();
