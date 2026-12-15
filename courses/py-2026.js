/**
 * Python 程序设计（期末速通课程包）
 * 第一部分：课程概览、4天速通路线、7讲零基础保姆级精讲（含7张定制SVG图解）、7大万能代码挖空模板、考前速记小抄
 */
(function () {
  'use strict';

  var SVG = {
    varOps: `<svg viewBox="0 0 600 185" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="286" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="151" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">1. 变量名合法三铁律</text>
      <text x="22" y="58" font-size="12" fill="var(--text)">✅ 只能用：<tspan font-weight="800">字母、数字、下划线 _</tspan></text>
      <text x="22" y="80" font-size="12" fill="#DC2626">❌ 绝对不能以<tspan font-weight="800">数字开头</tspan>（如 123abc、2024_num）</text>
      <text x="22" y="102" font-size="12" fill="var(--text)">✅ 下划线开头合法（如 <tspan font-family="monospace" font-weight="800">_name, _age</tspan>）</text>
      <text x="22" y="124" font-size="12" fill="var(--text)">❌ 不能用关键字（如 if, for, def, class）</text>
      <rect x="22" y="138" width="258" height="28" rx="7" fill="var(--surface-blue)"/>
      <text x="151" y="156" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2563EB">判断是否为 None 必须用：x is None</text>

      <rect x="306" y="8" width="286" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="449" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#D97706">2. 三大必考运算坑</text>
      <rect x="320" y="46" width="258" height="34" rx="7" fill="var(--surface-warm)"/>
      <text x="330" y="67" font-size="12" font-family="monospace" fill="var(--text)">17 // 5 = <tspan font-weight="800" fill="#059669">3</tspan>(商) ｜ 17 % 5 = <tspan font-weight="800" fill="#2563EB">2</tspan>(余)</text>
      <rect x="320" y="88" width="258" height="34" rx="7" fill="var(--surface-red)"/>
      <text x="330" y="109" font-size="12" font-family="monospace" fill="var(--text)">2 ** 3 ** 2 = 2**(3**2) = 2**9 = <tspan font-weight="800" fill="#DC2626">512</tspan></text>
      <rect x="320" y="130" width="258" height="34" rx="7" fill="var(--surface-green)"/>
      <text x="330" y="151" font-size="12" font-family="monospace" fill="var(--text)">0 or 5 → 返回 <tspan font-weight="800" fill="#059669">5</tspan>（不是 True！）</text>
    </svg>`,

    sliceRuler: `<svg viewBox="0 0 600 190" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="170" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="33" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">字符串索引尺子：s = "Python"（左闭右开 [起点 : 终点 : 步长]）</text>

      <!-- 正索引 -->
      <text x="36" y="62" font-size="11.5" font-weight="800" fill="#059669">正索引：</text>
      <text x="140" y="62" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">0</text>
      <text x="210" y="62" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">1</text>
      <text x="280" y="62" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">2</text>
      <text x="350" y="62" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">3</text>
      <text x="420" y="62" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">4</text>
      <text x="490" y="62" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">5</text>

      <!-- 字符格 -->
      <rect x="110" y="70" width="60" height="36" rx="6" fill="var(--surface-2)" stroke="var(--border)"/><text x="140" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text)">P</text>
      <rect x="180" y="70" width="60" height="36" rx="6" fill="#2563EB"/><text x="210" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">y</text>
      <rect x="250" y="70" width="60" height="36" rx="6" fill="var(--surface-2)" stroke="var(--border)"/><text x="280" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text)">t</text>
      <rect x="320" y="70" width="60" height="36" rx="6" fill="#2563EB"/><text x="350" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">h</text>
      <rect x="390" y="70" width="60" height="36" rx="6" fill="var(--surface-2)" stroke="var(--border)"/><text x="420" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text)">o</text>
      <rect x="460" y="70" width="60" height="36" rx="6" fill="var(--surface-2)" stroke="var(--border)"/><text x="490" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text)">n</text>

      <!-- 负索引 -->
      <text x="36" y="126" font-size="11.5" font-weight="800" fill="#D97706">负索引：</text>
      <text x="140" y="126" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#D97706">-6</text>
      <text x="210" y="126" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#D97706">-5</text>
      <text x="280" y="126" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#D97706">-4</text>
      <text x="350" y="126" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#D97706">-3</text>
      <text x="420" y="126" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#D97706">-2</text>
      <text x="490" y="126" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#D97706">-1</text>

      <rect x="26" y="140" width="548" height="30" rx="8" fill="var(--surface-blue)"/>
      <text x="300" y="159" text-anchor="middle" font-size="12" font-weight="800" fill="#2563EB">例：s[1:5:2] 从 1 开始、到 5 前停、每次跳 2 格 → 取索引 1, 3 = "yh" ｜ s[::-1] = 整串倒序！</text>
    </svg>`,

    containers: `<svg viewBox="0 0 600 180" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="138" height="164" rx="12" fill="var(--surface)" stroke="#2563EB" stroke-width="1.5"/>
      <text x="77" y="31" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">列表 list [ ]</text>
      <text x="77" y="54" text-anchor="middle" font-size="11.5" font-family="monospace" fill="var(--text)">[1, 2, 3]</text>
      <text x="77" y="80" text-anchor="middle" font-size="11.5" fill="var(--text)">✅ 有序、可修改</text>
      <text x="77" y="102" text-anchor="middle" font-size="11" fill="var(--text-muted)">pop() 删并返回末尾</text>
      <text x="77" y="122" text-anchor="middle" font-size="11" fill="var(--text-muted)">a[:] 切出新副本</text>
      <text x="77" y="148" text-anchor="middle" font-size="11" font-weight="800" fill="#2563EB">sorted(a) 不改原列表</text>

      <rect x="156" y="8" width="138" height="164" rx="12" fill="var(--surface)" stroke="#D97706" stroke-width="1.5"/>
      <text x="225" y="31" text-anchor="middle" font-size="13.5" font-weight="800" fill="#D97706">元组 tuple ( )</text>
      <text x="225" y="54" text-anchor="middle" font-size="11.5" font-family="monospace" fill="var(--text)">(5,) ← 逗号必加!</text>
      <text x="225" y="80" text-anchor="middle" font-size="11.5" fill="var(--text)">🔒 有序、不可改</text>
      <text x="225" y="102" text-anchor="middle" font-size="11" fill="#DC2626">(5) 只是整数 5！</text>
      <text x="225" y="122" text-anchor="middle" font-size="11" fill="var(--text-muted)">嵌套只算 1 个元素</text>
      <text x="225" y="148" text-anchor="middle" font-size="11" font-weight="800" fill="#D97706">适合做集合元素</text>

      <rect x="304" y="8" width="138" height="164" rx="12" fill="var(--surface)" stroke="#059669" stroke-width="1.5"/>
      <text x="373" y="31" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">字典 dict {k:v}</text>
      <text x="373" y="54" text-anchor="middle" font-size="11.5" font-family="monospace" fill="var(--text)">{"a": 2}</text>
      <text x="373" y="80" text-anchor="middle" font-size="11.5" fill="var(--text)">🗝️ 键值对查找</text>
      <text x="373" y="102" text-anchor="middle" font-size="11" fill="var(--text-muted)">d.get("b", 0)</text>
      <text x="373" y="122" text-anchor="middle" font-size="11" fill="#059669">查不到返回 0 且</text>
      <text x="373" y="148" text-anchor="middle" font-size="11" font-weight="800" fill="#059669">不会往字典新增键!</text>

      <rect x="452" y="8" width="140" height="164" rx="12" fill="var(--surface)" stroke="#7C3AED" stroke-width="1.5"/>
      <text x="522" y="31" text-anchor="middle" font-size="13.5" font-weight="800" fill="#7C3AED">集合 set { }</text>
      <text x="522" y="54" text-anchor="middle" font-size="11.5" font-family="monospace" fill="var(--text)">{1, 2, 3}</text>
      <text x="522" y="80" text-anchor="middle" font-size="11.5" fill="var(--text)">✨ 自动去重、无序</text>
      <text x="522" y="102" text-anchor="middle" font-size="11" fill="var(--text-muted)">a &amp; b = 交集</text>
      <text x="522" y="122" text-anchor="middle" font-size="11" fill="var(--text-muted)">a | b = 并集</text>
      <text x="522" y="148" text-anchor="middle" font-size="11" font-weight="800" fill="#7C3AED">a - b = 差集</text>
    </svg>`,

    defaultArgTrap: `<svg viewBox="0 0 600 185" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="282" height="165" rx="12" fill="var(--surface-red)" stroke="#DC2626" stroke-width="1.5"/>
      <text x="151" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#DC2626">❌ 期末必考大坑：fruits=[]</text>
      <text x="24" y="58" font-size="11.5" font-family="monospace" fill="var(--text)">def add(fruit, fruits=[]):</text>
      <rect x="40" y="72" width="220" height="36" rx="8" fill="var(--surface)" stroke="#DC2626" stroke-width="1.5"/>
      <text x="150" y="95" text-anchor="middle" font-size="12.5" font-family="monospace" font-weight="800" fill="#DC2626">共享同一个列表 ['草莓', '芒果']</text>
      <text x="24" y="128" font-size="11.5" fill="var(--text)">• 列表只在<tspan font-weight="800">定义函数时创建 1 次</tspan>！</text>
      <text x="24" y="148" font-size="11.5" fill="var(--text)">• 不传第2参数时，每次都会往里面<tspan font-weight="800">接着追加</tspan></text>
      <text x="24" y="166" font-size="11.5" fill="var(--text)">• 传入自定义 [100] 则不动默认列表（见第35题）</text>

      <rect x="308" y="10" width="282" height="165" rx="12" fill="var(--surface-green)" stroke="#059669" stroke-width="1.5"/>
      <text x="449" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">✅ 正确安全写法：items=None</text>
      <text x="322" y="58" font-size="11.5" font-family="monospace" fill="var(--text)">def add(x, items=None):</text>
      <text x="322" y="76" font-size="11.5" font-family="monospace" fill="var(--text)">  if items is None: items = []</text>
      <rect x="330" y="92" width="108" height="32" rx="7" fill="var(--surface)" stroke="#059669"/>
      <text x="384" y="112" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">第1次 [1]</text>
      <rect x="458" y="92" width="108" height="32" rx="7" fill="var(--surface)" stroke="#059669"/>
      <text x="512" y="112" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">第2次 [2]</text>
      <text x="322" y="148" font-size="11.5" fill="var(--text)">• 每次调用都新建一个干净空列表</text>
      <text x="322" y="166" font-size="11.5" fill="var(--text)">• 互不串台（对应题库第 37 题）</text>
    </svg>`,

    generatorFlow: `<svg viewBox="0 0 600 175" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="155" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="33" text-anchor="middle" font-size="13.5" font-weight="800" fill="#7C3AED">生成器 yield：像「自动售货机」，按一次 next() 吐一个，吐完就空！</text>

      <rect x="22" y="52" width="132" height="58" rx="9" fill="var(--surface-2)" stroke="var(--border)"/>
      <text x="88" y="75" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="var(--text)">g = gen_func()</text>
      <text x="88" y="96" text-anchor="middle" font-size="11" fill="#DC2626">⚠️ 此时一行代码都不执行!</text>

      <text x="166" y="85" font-size="18" fill="#7C3AED">→</text>

      <rect x="184" y="52" width="128" height="58" rx="9" fill="var(--purple-soft)" stroke="#7C3AED"/>
      <text x="248" y="75" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#7C3AED">第1次 next(g)</text>
      <text x="248" y="96" text-anchor="middle" font-size="11" fill="var(--text)">跑到第1个 yield 暂停</text>

      <text x="324" y="85" font-size="18" fill="#7C3AED">→</text>

      <rect x="342" y="52" width="128" height="58" rx="9" fill="var(--purple-soft)" stroke="#7C3AED"/>
      <text x="406" y="75" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#7C3AED">第2次 next(g)</text>
      <text x="406" y="96" text-anchor="middle" font-size="11" fill="var(--text)">从暂停处继续到下个yield</text>

      <text x="482" y="85" font-size="18" fill="#DC2626">→</text>

      <rect x="500" y="52" width="78" height="58" rx="9" fill="var(--surface-red)" stroke="#DC2626"/>
      <text x="539" y="75" text-anchor="middle" font-size="12" font-weight="800" fill="#DC2626">已耗尽!</text>
      <text x="539" y="96" text-anchor="middle" font-size="11" fill="var(--text)">list(g)=[]</text>

      <text x="300" y="144" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">💡 一次性消费铁律：next(g) 取走第 1 个后，list(g) 只剩后面的；再 list(g) 一次就变空 []！</text>
    </svg>`,

    filePointer: `<svg viewBox="0 0 600 195" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="175" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="33" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">文件指针位置图（秒懂第 48、49、51 题！）</text>

      <!-- w+ 场景 -->
      <rect x="24" y="48" width="552" height="56" rx="9" fill="var(--surface-warm)" stroke="#D97706"/>
      <text x="36" y="68" font-size="12" font-weight="800" fill="#D97706">场景 A（w+ 写完没 seek(0)）：f.write("Python文件指针") → 指针停在最末尾！</text>
      <text x="36" y="90" font-size="12" font-family="monospace" fill="var(--text)">[ P y t h o n 文 件 指 针 ] <tspan font-weight="800" fill="#DC2626">▲指针在这!</tspan> → 此时 f.read() 后面啥也没有，返回 "" (len=0)</text>

      <!-- r+ 场景 -->
      <rect x="24" y="114" width="552" height="58" rx="9" fill="var(--surface-blue)" stroke="#2563EB"/>
      <text x="36" y="134" font-size="12" font-weight="800" fill="#2563EB">场景 B（r+ 局部覆盖，第 51 题）：原有 "abcdefghijk"，执行 f.write("12345")</text>
      <text x="36" y="156" font-size="12" font-family="monospace" fill="var(--text)">[ <tspan fill="#D97706" font-weight="800">1 2 3 4 5</tspan> <tspan fill="#DC2626" font-weight="800">▲</tspan> <tspan fill="#059669" font-weight="800">f g h i j k</tspan> ] → 接着 f.read() 读走剩余 6 个字符 "fghijk" (len=6)!</text>
    </svg>`,

    forElse: `<svg viewBox="0 0 600 165" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="145" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="33" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">Python 特色：for / while ... else 到底什么时候执行？</text>

      <rect x="30" y="54" width="160" height="68" rx="10" fill="var(--surface-blue)" stroke="#2563EB" stroke-width="1.5"/>
      <text x="110" y="80" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2563EB">循环体执行中</text>
      <text x="110" y="102" text-anchor="middle" font-size="11" fill="var(--text-muted)">continue = 跳过本轮继续</text>

      <line x1="192" y1="74" x2="290" y2="68" stroke="#DC2626" stroke-width="2.5"/>
      <polygon points="296,68 286,63 286,73" fill="#DC2626"/>
      <text x="244" y="61" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">中途 break</text>
      <rect x="300" y="48" width="268" height="36" rx="8" fill="var(--surface-red)" stroke="#DC2626"/>
      <text x="434" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#DC2626">❌ 立刻结束循环，跳过 else 分支！</text>

      <line x1="192" y1="104" x2="290" y2="112" stroke="#059669" stroke-width="2.5"/>
      <polygon points="296,112 286,107 286,117" fill="#059669"/>
      <text x="244" y="128" text-anchor="middle" font-size="10.5" font-weight="800" fill="#059669">从未 break</text>
      <rect x="300" y="94" width="268" height="38" rx="8" fill="var(--surface-green)" stroke="#059669"/>
      <text x="434" y="117" text-anchor="middle" font-size="12" font-weight="800" fill="#059669">✅ 全部次数正常跑完 → 触发 else！</text>
    </svg>`
  };

  window.ExamSprint.registerCourse({
    id: 'py-2026',
    name: 'Python 程序设计（期末速通）',
    shortName: 'Python 程序设计',
    subtitle: '零基础 3–5 天冲刺版 · 60 道官方选择题 + 21 道可实时运行编程题（支持真 Python 3 执行）',
    badge: '60道选择 · 21道编程 · 真机可运行',
    uiLabels: {
      labIcon: '🐍',
      labTab: '运行室',
      quizSub: '📝 60道选择',
      essaySub: '📋 7大代码模板',
      essayTitle: '📋 21 道编程题必背 7 大万能代码模板'
    },

    scoreBreakdown: [
      { title: '🐍 21 道编程运行室', score: '真 Python3', badgeClass: 'badge-danger', desc: '全 21 题保姆级代码 + 可编辑实时运行 + 虚拟文件预览 + 自动评测', tab: 'labs' },
      { title: '📝 60 道官方选择题', score: '全题库收录', badgeClass: 'badge-warn', desc: '7 大模块逐题精讲 + 一键把代码送进运行室亲自验证', tab: 'practice' },
      { title: '📋 7 大万能编程模板', score: '挖空速背', badgeClass: 'badge-ok', desc: '把 21 题归纳为 7 套固定写法，挖空默背上考场直接默写', tab: 'practice' },
      { title: '📖 7 讲零基础图解', score: '7 张 SVG 图', badgeClass: '', desc: '切片尺子、默认参数内存坑、文件指针、for-else 全图解', tab: 'lessons' }
    ],

    tips: [
      {
        style: 'analogy',
        title: '🐍 零基础学 Python 的秘诀：别死看，直接点「运行」看结果！',
        text: '在「🐍 运行室」里你可以直接运行真实 Python 3（连 <code>open()</code> 文件读写和 <code>input()</code> 输入都帮你配好了虚拟文件与测试数据！）；刷 60 道选择题时看到不懂的代码，点解析里的 <strong>「▶ 去运行室跑」</strong> 亲眼看它跑一遍就秒懂！'
      },
      {
        style: 'exam',
        title: '🎯 21 道编程题其实只有 7 种固定模板！',
        text: '比如第 4/5/6 题全是「双层循环 + <code>format</code> + <code>ljust(8)</code>」，第 19/20/21 题全是「<code>for/range</code> + <code>continue</code> + <code>break</code> + <code>else</code>」。先背熟这 7 套模板，21 道大题直接打通！'
      }
    ],

    sprintPlan: [
      { day: 'Day 1', tag: '先搭语法', title: '看懂第 1–3 讲 + 刷选择基础/循环/字符串', desc: '先拿下变量/eval/if-for-while 基础骨架和字符串切片，顺手跑编程题 1–6！', tab: 'lessons', target: 'p1', lessons: ['p1', 'p2', 'p3'] },
      { day: 'Day 2', tag: '容器+函数', title: '死磕第 4–5 讲 + 刷选择第 19–39 题', desc: '列表/元组/字典/集合与推导式、默认参数 [] 陷阱、lambda 与 *args，跑编程题 7–15。', tab: 'lessons', target: 'p4', lessons: ['p4', 'p5'] },
      { day: 'Day 3', tag: '生成+文件', title: '看懂第 6–7 讲 + 刷选择第 40–55 题', desc: 'yield 生成器一次性消费、模块导入、UTF-8 中文 3 字节、tell/seek 文件指针，跑完编程题 16–21！', tab: 'labs', target: 'coding', lessons: ['p6', 'p7'] },
      { day: 'Day 4', tag: '全通关', title: '清空 60 题错题本 + 挖空默写 7 大编程模板', desc: '用「自动评测」把 21 道编程题逐个跑绿 PASS，背一遍速记小抄，稳拿高分！', tab: 'practice', target: 'essay', checkType: 'mastery' }
    ],

    labs: [
      { id: 'coding', shortTitle: '🏆 21道编程题实操' },
      { id: 'sandbox', shortTitle: '⚡ 自由 Python 沙盒' }
    ],

    // ================= 7 讲零基础保姆级精讲 =================
    lessons: [
      {
        id: 'p1',
        title: '第 1 讲：零基础语法速通、变量命名与高频运算陷阱',
        summary: '零基础入门铁律 + 选择题 1–9 题：input() 转数字、合法变量名、is None、eval()、// 与 %、幂右结合、or 短路',
        scoreHint: '零基础必看 + 选择 1–9',
        blocks: [
          {
            type: 'callout', style: 'analogy',
            title: '🌱 零基础 3 分钟语法速通卡（先认清这 5 条，后面代码全能看懂！）',
            text: '1. <strong><code>{{input()}}</code> 永远返回字符串！</strong>算数学题前必须转数字：整数用 <code>int(input())</code>，小数用 <code>float(input())</code>。<br>2. <strong><code>=</code> 是赋值，<code>==</code> 才是判断相等！</strong>（写 <code>if a = 1:</code> 会直接语法报错）。<br>3. <strong>冒号 <code>:</code> + 4 空格缩进</strong>决定代码归属（<code>if / for / while / def</code> 后面必跟冒号，下一行缩进 4 格）。<br>4. <strong><code>print(x, end="")</code></strong> 可让输出不换行；默认每次 <code>print()</code> 结尾自动换行。<br>5. <strong>假值清单：</strong><code>0</code>、<code>0.0</code>、<code>""</code>（空串）、<code>[]</code>（空列表）、<code>None</code>、<code>False</code> 都当“假”看，其余都当“真”看！'
          },
          { type: 'svg', title: '变量命名铁律 & 三大必考运算坑', svg: SVG.varOps },
          { type: 'heading', text: '1. {{eval()}} 为什么经常把零基础坑惨？' },
          {
            type: 'list',
            items: [
              '<strong>核心口诀：</strong><code>eval(字符串)</code> 就像<strong>把外面的引号撕掉，把里面当成 Python 代码执行</strong>！',
              '所以 <code>eval("222*3")</code> 撕掉引号变成 <code>222*3</code> → <strong>666</strong>；<code>eval("5+10")</code> → <strong>15</strong>。',
              '<strong>两大坑点：</strong>① <code>eval(\'222\'*3)</code> 是先算引号里的字符串重复变成 <code>"222222222"</code> 再 eval → <code>222222222</code>；② <code>eval(222*3)</code> 里面不是字符串而是整数 <code>666</code>，<strong>直接报错 TypeError</strong>！'
            ]
          },
          {
            type: 'code', runnable: true,
            code: 'print("eval(\'222*3\') =", eval("222*3"))\nprint("17 // 5 + 17 % 5 =", 17 // 5 + 17 % 5)\nprint("2 ** 3 ** 2 =", 2 ** 3 ** 2)\nprint("0 or 5 =", 0 or 5)'
          },
          {
            type: 'callout', style: 'trap',
            title: '⚠️ 选择第 8、9 题必背逻辑',
            text: '• 幂运算 <code>**</code> 是<strong>从右往左</strong>算的！<code>2 ** 3 ** 2 = 2 ** (3 ** 2) = 2 ** 9 = 512</code>。<br>• {{短路求值}} <code>x or y</code>：Python 会返回<strong>真正起决定作用的那个原值</strong>，不是返回 True/False！<code>0</code> 当假看，所以 <code>0 or 5</code> 返回 <strong>5</strong>。'
          }
        ]
      },
      {
        id: 'p7',
        title: '第 2 讲：分支循环基础、range() 与 for...else',
        summary: '零基础先学 if/for/while！对应选择题 56–60 题 + 编程 1–6、10–12、19–21 题：range 左闭右开、continue/break、for-else',
        scoreHint: '选择 56–60 + 编程核心',
        blocks: [
          {
            type: 'callout', style: 'analogy',
            title: '🚦 零基础先分清三大流程控制（写大题 100% 用到！）',
            text: '• <strong>分支 <code>if / elif / else</code></strong>：按条件多选一，从上往下匹配，<strong>命中第一条后后面的 elif 全跳过</strong>（编程第 1–3 题）。<br>• <strong>计次循环 <code>for i in range(...)</code></strong>：明确知道循环次数或要遍历列表/字符串时用它（编程第 4–6、11、19–21 题）。<br>• <strong>条件循环 <code>while 条件:</code></strong>：不知道要跑几轮、只知道“满足条件就继续跑”时用它（编程第 8、10、12 题）。'
          },
          { type: 'svg', title: 'for / while ... else 触发机制流程图', svg: SVG.forElse },
          {
            type: 'list',
            items: [
              '<strong><code>{{range()}}</code> 永远包头不包尾：</strong><code>range(2, 8, 2)</code> 是 <code>2, 4, 6</code>（不包含 8！）；<code>range(1, 6)</code> 是 <code>1, 2, 3, 4, 5</code>。',
              '<strong><code>{{continue}}</code> vs <code>{{break}}</code>：</strong><code>continue</code> 只跳过<strong>本次循环</strong>剩下的代码，立刻开始下一轮（而且会消耗循环次数！）；<code>break</code> 直接<strong>彻底砸碎整层循环</strong>（且不会触发 <code>else</code>）。',
              '<strong>{{for...else}} 规则：</strong>循环正常跑完（全程没遇到 <code>break</code>）才会执行 <code>else</code>；适合做“素数判定”和“3 次密码验证全错锁定”！',
              '<strong>嵌套循环计数（第 60 题）：</strong><code>for i in range(3): for j in range(i): count += 1</code> → <code>i=0</code> 时 0 次，<code>i=1</code> 时 1 次，<code>i=2</code> 时 2 次，总计 <code>0+1+2 = 3</code>！'
            ]
          },
          {
            type: 'code', runnable: true,
            code: 'for n in [2, 4, 6]:\n    if n % 2 == 1:\n        print(n)\n        break\nelse:\n    print("没有奇数")'
          }
        ]
      },
      {
        id: 'p2',
        title: '第 3 讲：字符串切片、split/strip 与 format 解包',
        summary: '对应选择题 10–18 题：正负索引切片尺子、max() 比 ASCII、split(",") 空串、format(*list / **dict)',
        scoreHint: '选择 10–18 题 + 编程 4–6',
        blocks: [
          { type: 'svg', title: '字符串切片尺子（看懂就能秒杀所有切片题！）', svg: SVG.sliceRuler },
          { type: 'heading', text: '1. 字符串四大高频方法' },
          {
            type: 'list',
            items: [
              '<strong><code>max("python")</code>：</strong>按字母表顺序（ASCII 码）找最大字符：<code>y</code> 最大，所以返回 <code>\'y\'</code>！',
              '<strong><code>{{split()}}</code> 切字符串：</strong>不传参 <code>"python programming".split()</code> 按空白切返回列表；<strong>指定逗号 <code>"a,,b,".split(",")</code> 时，每个逗号两边都要切一刀，空的地方保留 <code>""</code></strong> → <code>[\'a\', \'\', \'b\', \'\']</code>！',
              '<strong><code>{{strip()}}</code> 与 <code>lower()</code> / <code>{{join()}}</code>：</strong><code>strip()</code> 去掉首尾空格/换行；<code>lower()</code> 全变小写；<code>",".join(列表)</code> 把字符串列表用逗号拼回一整串（编程第 17 题必用！）；检查纯 ASCII 数字用 <code>{{isascii()}}</code> 和 <code>{{isdigit()}}</code>（编程第 19–21 题）。',
              '<strong><code>"{:.2f}".format(3.5)</code>：</strong>保留 2 位小数（不足补 0）→ <code>"3.50"</code>。'
            ]
          },
          { type: 'heading', text: '2. format() 解包必考对比：*列表 vs **字典' },
          {
            type: 'callout', style: 'exam',
            title: '🎯 选填 12 & 14 题送分口诀（1 颗星 vs 2 颗星）',
            text: '• 占位符是<strong>空花括号 <code>{}</code></strong>（按位置填），传列表 <code>t1</code> 时用 <strong>1 颗星 <code>*t1</code></strong>（拆成位置参数）！<br>• 占位符是<strong>带名字 <code>{name}</code></strong>（按关键字填），传字典 <code>d1</code> 时用 <strong>2 颗星 <code>**d1</code></strong>（拆成 <code>name=..., age=...</code>）！'
          },
          {
            type: 'code', runnable: true,
            code: 'd1 = {"name": "张涛", "age": 18}\nt1 = ["张涛", 18]\nprint("我叫{name}，今年{age}岁".format(**d1))\nprint("我叫{}，今年{}岁".format(*t1))\nprint("a,,b,".split(","))'
          }
        ]
      },
      {
        id: 'p3',
        title: '第 4 讲：列表、元组、字典、集合与推导式',
        summary: '对应选择题 19–30 题：pop/len嵌套、a[:]切片副本、sorted不改原表、(5,)单元素元组、集合交集&、推导式',
        scoreHint: '选择 19–30 题 + 编程 7–9',
        blocks: [
          { type: 'svg', title: 'Python 四大容器一图彻底分清', svg: SVG.containers },
          { type: 'heading', text: '1. 本章最容易踩的 5 个选择坑' },
          {
            type: 'list',
            items: [
              '<strong><code>len()</code> 只数最外层！</strong><code>len([1, [2, 3], 4])</code> 里 <code>[2, 3]</code> 算 1 个整体，结果是 <strong>3</strong>；<code>len(("a","b","c",("d","e")))</code> 结果是 <strong>4</strong>。',
              '<strong>删并返回末尾元素：</strong>用 <code>lst.{{pop()}}</code>！<code>del</code> 和 <code>clear()</code> 都不返回值，<code>remove(值)</code> 必须传值且不返回。',
              '<strong>浅拷贝 <code>b = a[:]</code>：</strong>切出一份<strong>新列表副本</strong>！之后改 <code>b.append(3)</code>，原来的 <code>a</code> 完全不受影响！',
              '<strong><code>sorted(a)</code> vs <code>a.sort()</code>：</strong><code>sorted(a)</code> 返回排好序的新列表，<strong>原列表 <code>a</code> 不变</strong>！',
              '<strong>{{列表推导式}} 怎么读？</strong><code>[x*x for x in range(6) if x % 2 == 1]</code> → 先从 <code>0~5</code> 里筛出奇数 <code>1, 3, 5</code>，再各自平方得 <code>[1, 9, 25]</code>！'
            ]
          },
          {
            type: 'code', runnable: true,
            code: 'a = [1, 2]\nb = a[:]\nb.append(3)\nprint("a和b:", a, b)\nd = {"a": 2}\nprint("get后长度:", d.get("b", 0), len(d))\nprint("推导式:", [x*x for x in range(6) if x % 2 == 1])'
          }
        ]
      },
      {
        id: 'p4',
        title: '第 5 讲：函数、递归、lambda、*args 与默认参数 [] 大坑',
        summary: '对应选择题 31–39 题 + 编程 13–15 题：def/return、递归两步法、lambda、默认参数 [] 陷阱、*args、局部变量',
        scoreHint: '选择 31–39 题 + 编程 13–15',
        blocks: [
          { type: 'svg', title: '期末头号必考大坑：可变默认参数 fruits=[] 内存图解', svg: SVG.defaultArgTrap },
          { type: 'heading', text: '1. 函数三大核心考点' },
          {
            type: 'list',
            items: [
              '<strong>{{lambda}} 匿名函数：</strong>就是“一行迷你函数”，<code>lambda x: x+10</code> 表示给它一个 <code>x</code> 就返回 <code>x+10</code>。放进字典 <code>d[\'add\'](0)</code> 或列表 <code>lst[1](5)</code> 里直接加括号传参调用！',
              '<strong><code>{{*args}}</code> 可变位置参数：</strong>把多余的位置参数打包成一个元组。例如 <code>def f(a, b=2, *args)</code>，调用 <code>f(1, 3, 4, 5)</code> 时：<code>a=1, b=3, args=(4, 5)</code>，总和 = <code>1+3+9 = 13</code>！注意：位置参数不能写在关键字参数后面（<code>func(a=1, 2, 3)</code> 报错）。',
              '<strong>局部变量不改全局变量：</strong>函数里直接写 <code>x = 20</code>（没写 <code>global x</code>）只是新建了局部变量，外面的 <code>x = 10</code> 纹丝不动！',
              '<strong>{{递归}}函数两步法（编程第 13、15 题必考）：</strong>① 先写<strong>终止出口</strong>（如 <code>if n < 10: return n</code>），否则死循环报错；② 再把大问题拆小调用自己（如 <code>n % 10 + digit_sum(n // 10)</code>）。'
            ]
          },
          {
            type: 'code', runnable: true,
            code: 'def record_score(score, scores=[]):\n    scores.append(score)\n    return scores\n\nr1 = record_score(85)\nr2 = record_score(92, [100])  # 传了新列表，不动默认列表！\nr3 = record_score(78)\nprint("r1:", r1, "r2:", r2, "r3:", r3)'
          }
        ]
      },
      {
        id: 'p5',
        title: '第 6 讲：生成器 yield 与模块导入',
        summary: '对应选择题 40–46 题：yield 暂停执行、next() 推进、生成器一次性消费、__all__、import as 与 from import',
        scoreHint: '选择 40–46 题',
        blocks: [
          { type: 'svg', title: '生成器 yield 与 next() 工作流程图', svg: SVG.generatorFlow },
          { type: 'heading', text: '1. 避开生成器的 3 个考场陷阱' },
          {
            type: 'list',
            items: [
              '<strong>陷阱 1（第 40 题）：</strong>调用带 <code>{{yield}}</code> 的生成器函数 <code>g = gen_func()</code> 时，<strong>不会执行函数里的任何代码</strong>，只会返回一个生成器对象！直到调用 <code>next(g)</code> 或 <code>for</code> 循环才开始跑。',
              '<strong>陷阱 2（第 42 题）：</strong>如果代码只写了 <code>next(g)</code> 而<strong>没写 <code>print(next(g))</code></strong>，那么 <code>yield "a"</code> 吐出来的 <code>"a"</code> 不会打印在屏幕上，屏幕上只会显示函数里的 <code>print("开始执行")</code>！',
              '<strong>陷阱 3（第 43、45 题）：</strong>生成器是<strong>一次性的</strong>！<code>next(g)</code> 取走 <code>0</code> 后，剩下的 <code>list(g)</code> 只有 <code>[1, 4]</code>；全部取完后再 <code>list(g)</code> 就是空列表 <code>[]</code>！'
            ]
          },
          { type: 'heading', text: '2. 模块与包导入 3 种写法' },
          {
            type: 'list',
            items: [
              '<code>import math as m</code> → 给 math 起了别名 <code>m</code>，必须用 <code>m.sqrt(9)</code>（再用 <code>math.sqrt</code> 会报 NameError！）。',
              '<code>from math import sqrt</code> → 直接把 <code>sqrt</code> 请进当前空间，直接写 <code>sqrt(16)</code>！',
              '包的 <code>__init__.py</code> 里写了 <code>{{__all__}} = ["module1", "module2"]</code> 时，<code>from my_package import *</code> <strong>只会导入列表里的 module1 和 module2</strong>！'
            ]
          }
        ]
      },
      {
        id: 'p6',
        title: '第 7 讲：文件读写模式、UTF-8 字节与指针 tell/seek',
        summary: '对应选择题 47–55 题 + 编程 16–18 题：w/a/r+/w+、UTF-8 汉字 3 字节、tell()、seek(0)、readlines() 含 \\n',
        scoreHint: '选择 47–55 题 + 编程 16–18',
        blocks: [
          { type: 'svg', title: '彻底看懂文件指针移动（w+ 写完读空 vs r+ 局部覆盖）', svg: SVG.filePointer },
          {
            type: 'table',
            headers: ['打开模式', '原内容会清空吗？', '文件不存在会报错吗？', '指针初始位置'],
            rows: [
              ['<code>"r"</code> 只读', '不清空', '❌ 会报错', '开头'],
              ['<code>"w"</code> 只写 / <code>"w+"</code> 读写', '⚠️ <strong>立刻清空覆盖！</strong>', '✅ 自动新建', '开头'],
              ['<code>"a"</code> 追加 / <code>"a+"</code> 追加读写', '✅ <strong>保留，追加到末尾</strong>', '✅ 自动新建', '末尾'],
              ['<code>"r+"</code> 读写', '不清空（从头覆盖写）', '❌ 会报错', '开头']
            ]
          },
          {
            type: 'callout', style: 'trap',
            title: '⚠️ 文件题必背三大数字规则 + with open 安全写法',
            text: '1. <strong>编程大题统一用 <code>{{with open}}("文件名", "r", encoding="utf-8") as f:</code></strong>，缩进结束自动关闭文件，绝不会忘写 <code>f.close()</code>！<br>2. <strong>UTF-8 编码中：1 个中文汉字占 3 字节，1 个英文字母占 1 字节！</strong>所以 <code>"数据科学与大数据技术"</code>（10个汉字）写完后 <code>f.{{tell()}}</code> = <strong>30</strong>！<br>3. <code>f.tell()</code> 返回当前指针距文件开头的<strong>字节偏移量</strong>；<code>f.{{readlines()}}</code> 读出来的每行字符串<strong>末尾都带着换行符 <code>\\n</code></strong>（<code>"a\\nb\\n"</code> 的 <code>lines[0]</code> 是 <code>"a\\n"</code>，长度为 <strong>2</strong>）！'
          }
        ]
      }
    ],

    // ================= 7 大万能编程模板（对应 21 道编程题，支持挖空背诵） =================
    essays: [
      {
        id: 'pe1',
        title: '模板 1：分支区间判断 & 分段计费（覆盖编程第 1、3 题）',
        mnemonic: '先用 float(input()) 转小数 → 第一条先拦「非法范围」→ 再从小到大用 elif 阶梯判断！',
        scoringTip: '边界等号（< 还是 <=）、非法输入拦截、保留两位小数 "{:.2f}".format(fee) 是核心踩分点。',
        answer: '以快递分段计费为例（注意 print 必须缩进在 else 里面，否则非法输入时 fee 未定义会报错！）：<br><code>w = [[float]](input())</code><br><code>if [[w <= 0]]:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print("输入有误！")</code><br><code>else:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>if w <= 1:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>fee = [[8]]</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>elif w <= 5:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>fee = [[8 + (w - 1) * 3]]</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>else:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>fee = [[8 + 4 * 3 + (w - 5) * 2]]</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print([["{:.2f}".format(fee)]])</code>'
      },
      {
        id: 'pe2',
        title: '模板 2：逗号输入拆分 & 三角形类型判定（覆盖编程第 2 题）',
        mnemonic: 'split(",") + map(int, ...) 拿三边 → sorted() 从小到大排好 a,b,c → 先判 a+b<=c！',
        scoringTip: '先排序 a<=b<=c 后，判断能否构成三角形只需写一句 a + b <= c，直角只需写 a*a + b*b == c*c！',
        answer: '<code>a, b, c = [[sorted]](map(int, input().[[split(",")]]))</code><br><code>if [[a + b <= c]]:</code> <code>print("不能组成三角形")</code><br><code>elif [[a == b == c]]:</code> <code>print("等边三角形")</code><br><code>elif [[a == b or b == c]]:</code> <code>print("等腰三角形")</code><br><code>elif [[a*a + b*b == c*c]]:</code> <code>print("直角三角形")</code><br><code>else:</code> <code>print("普通三角形")</code>'
      },
      {
        id: 'pe3',
        title: '模板 3：左下三角乘法表 / 加法表（覆盖编程第 4、5、6 题）',
        mnemonic: '外层 i 管行(1~n+1)，内层 j 管列(1~i+1)，算式用 format() + .ljust(8)，不换行 end=""，行末 print()！',
        scoringTip: '题目明文要求用 format() 和 ljust(8)，别漏写行末换行 print()！⚠️ 审题注意：第 4 题标准版是 j×i，第 5 题要求「第 i 行从 i×1 到 i×i」则是 i×j！',
        answer: '<code>for i in range(1, [[10]]):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>for j in range(1, [[i + 1]]):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>s = [["{}×{}={}".format(i, j, i*j)]]</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>print(s.[[ljust(8)]], [[end=""]])</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>[[print()]]</code>  # 每行结束换行'
      },
      {
        id: 'pe4',
        title: '模板 4：列表/集合推导式枚举（覆盖编程第 7、8、9 题）',
        mnemonic: '百钱买百鸡：两层循环枚举公鸡x、母鸡y → 小鸡 z = 100 - x - y → 凑齐钱数和 z%3==0！',
        scoringTip: '第 8 题数对去重铁律：用集合推导式且强加条件 a < b（这样 (7,8) 和 (8,7) 只保留 (7,8) 一次）！',
        answer: '• <strong>百钱买百鸡（第 7 题）</strong>：<br><code>res = [[ [(x, y, 100-x-y) for x in range(21) for y in range(34) if 100-x-y >= 0 and (100-x-y)%3 == 0 and 5*x + 3*y + (100-x-y)//3 == 100] ]]</code><br>• <strong>和为 15 的无重复数对集合（第 8 题）</strong>：<br><code>pairs = [[ {(a, b) for a in numList for b in numList if a < b and a + b == 15} ]]</code>'
      },
      {
        id: 'pe5',
        title: '模板 5：while 累加停机 & 素数判定（覆盖编程第 10、11、12 题）',
        mnemonic: 'while 累加：超线停下后，最大小于阈值的项数一定是 n - 1！素数：从 2 试除到 int(n**0.5)+1，用 for-else！',
        scoringTip: '第 10/12 题极易漏掉「最后输出 n - 1」：因为最后一次循环把 s 加到 >= 1000 了，所以让 s < 1000 的最大项数是 n - 1！',
        answer: '• <strong>平方和累加（第 10 题）</strong>：<br><code>s, n = 0, 0</code><br><code>while [[s < 1000]]:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>n += 1; s += [[n ** 2]]; print(n, s)</code><br><code>print("最大项数:", [[n - 1]])</code><br>• <strong>素数判定核心（第 11 题）</strong>：<br><code>for d in range(2, [[int(num ** 0.5) + 1]]):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>if num % d == 0: [[break]]</code><br><code>else:</code> <code>primes.append(num)</code>'
      },
      {
        id: 'pe6',
        title: '模板 6：递归函数 & UTF-8 文件清洗（覆盖编程第 13–18 题）',
        mnemonic: '递归先写「终止出口」，再写「拆小调用自己」；文件清洗永远用 with open(..., encoding="utf-8")！',
        scoringTip: '第 15 题明确禁止转字符串，必须用 n % 10 取末位 + n // 10 砍末位！第 17/18 题注意 strip() 只去首尾空格，保留内部空格。',
        answer: '• <strong>数位和递归（第 15 题）</strong>：<br><code>def digit_sum(n):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>if [[n < 10]]: return n</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>return [[n % 10 + digit_sum(n // 10)]]</code><br>• <strong>CSV 清洗核心（第 17 题，保留原有换行！）</strong>：<br><code>for line in old_text.[[splitlines(keepends=True)]]:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>has_nl = line.endswith("\\n")</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>body = line[:-1] if has_nl else line</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>cleaned = ",".join([[field.strip()]] for field in body.split(",")) + ("\\n" if has_nl else "")</code>'
      },
      {
        id: 'pe7',
        title: '模板 7：有限次数验证（continue + break + else）（覆盖编程第 19、20、21 题）',
        mnemonic: '三件套缺一不可：for _ in range(次数) + 非法输入 continue + 正确输入 break + 次数用完触发 else！',
        scoringTip: '第 21 题判断 ASCII 十进制正整数用 s.isascii() and s.isdigit() 再转 int 判断 1 <= num <= 100！',
        answer: '<code>for _ in range([[3]]):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>pwd = input()</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>if not (pwd.[[isdigit()]] and len(pwd) == 6):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>print("请输入6位纯数字密码")</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>[[continue]]</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>if pwd == "668899":</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>print("登录成功！"); [[break]]</code><br><code>[[else]]:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print("账号临时锁定")</code>'
      }
    ],

    // ================= 考前 10 分钟速记小抄 =================
    cheatsheet: [
      {
        title: '⚡ 1. 选择题 TOP 10 必考易错秒杀表',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>高频考法</th><th>标准结论（别掉坑！）</th></tr></thead>
          <tbody>
            <tr><td><code>2 ** 3 ** 2</code></td><td>右结合 = <code>2 ** 9 = 512</code>（不是 64！）</td></tr>
            <tr><td><code>0 or 5</code></td><td>返回 <strong><code>5</code></strong>（不是 True！）</td></tr>
            <tr><td><code>eval("5+10")</code> vs <code>eval(5+10)</code></td><td>传字符串得 <strong>15</strong>；传整数直接<strong>报错</strong></td></tr>
            <tr><td><code>format(*list)</code> vs <code>format(**dict)</code></td><td><code>{}</code> 配 <code>*list</code>；<code>{name}</code> 配 <code>**dict</code></td></tr>
            <tr><td>单元素元组</td><td><strong><code>(5,)</code></strong> 必须带逗号！<code>(5)</code> 只是整数</td></tr>
            <tr><td><code>def f(x, lst=[])</code></td><td>默认列表<strong>多次调用共享累积</strong>；用 <code>None</code> 才安全</td></tr>
            <tr><td><code>g = (x*x for x in range(3))</code></td><td>一次性消费！<code>next(g)</code> 取 0 后 <code>list(g)</code> 为 <code>[1, 4]</code></td></tr>
            <tr><td>UTF-8 汉字字节数</td><td><strong>1 个中文 = 3 字节</strong>（10字 → <code>tell()=30</code>）</td></tr>
            <tr><td><code>w+</code> 写完直接 <code>read()</code></td><td>指针在末尾，读出 <code>""</code> (长度 0)，需 <code>seek(0)</code></td></tr>
            <tr><td><code>for ... else</code></td><td><strong>没触发 <code>break</code></strong> 正常跑完循环才会进 <code>else</code></td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 2. 字符串 / 列表 / 字典常用方法速查',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>写法</th><th>作用</th></tr></thead>
          <tbody>
            <tr><td><code>s[::-1]</code> / <code>lst[::-1]</code></td><td>逆序反转（生成新副本）</td></tr>
            <tr><td><code>b = a[:]</code></td><td>列表浅拷贝（改 b 不影响 a）</td></tr>
            <tr><td><code>sorted(a)</code></td><td>返回排好序的新列表（不改原列表 a）</td></tr>
            <tr><td><code>lst.pop()</code></td><td>删除并<strong>返回</strong>列表最后一个元素</td></tr>
            <tr><td><code>d.get("b", 0)</code></td><td>查不到返回默认值 0，<strong>不修改原字典</strong></td></tr>
            <tr><td><code>a &amp; b</code> / <code>a | b</code></td><td>集合交集 / 并集</td></tr>
            <tr><td><code>s.ljust(8)</code></td><td>左对齐补空格到总宽 8 个字符</td></tr>
          </tbody>
        </table></div>`
      }
    ],

    glossary: [],
    quizzes: []
  });
})();
