/**
 * 高等数学（微积分 + 线性代数 · 2026 期末零基础速通课程包）
 * 第一部分：课程概览、4天冲刺路线、8大零基础保姆级精讲（含8张定制高清SVG图解）、10大必背公式模板、考前速记小抄
 * 严格对齐：18 份高数/线代 PPT + 微积分 4 章练习 PDF + 《2026线性代数练习册》 + 《线代（期末模拟卷）》
 */
(function () {
  'use strict';

  // ================= 8 张定制高清矢量图解（同步自 高等数学/svg/，支持深浅模式自适应与点击全屏放大） =================
  var SVG = {
    limitRoadmap: `<svg viewBox="0 0 640 310" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="m1-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="var(--text-muted, #6c655d)"/></marker>
        <marker id="m1-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#2d7a47"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="310" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="28" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">求极限 5 步速算决策树 + 间断点分类速查</text>
      <rect x="200" y="42" width="240" height="36" rx="8" fill="#262320"/>
      <text x="320" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="#fdfcf9">第 1 步：先把 x₀ 直接代入函数</text>
      <path d="M 250 78 L 125 104" stroke="#2d7a47" stroke-width="2" fill="none" marker-end="url(#m1-arr-g)"/>
      <path d="M 390 78 L 460 104" stroke="var(--text-muted, #6c655d)" stroke-width="2" fill="none" marker-end="url(#m1-arr)"/>
      <rect x="18" y="108" width="212" height="58" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="124" y="129" text-anchor="middle" font-size="13" font-weight="800" fill="#2d7a47">算得出具体数（分母 ≠ 0）</text>
      <text x="124" y="150" text-anchor="middle" font-size="12" fill="var(--text, #262320)">直接出答案！连续点直接代入</text>
      <rect x="248" y="108" width="374" height="58" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#d95d1a" stroke-width="1.5"/>
      <text x="435" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#b35012">遇到未定式：0/0、∞/∞、1^∞、∞-∞</text>
      <text x="435" y="149" text-anchor="middle" font-size="11.5" fill="var(--text, #262320)">按题型选下面 4 大杀招（越靠左越快！）</text>
      <rect x="18" y="182" width="144" height="72" rx="9" fill="var(--surface-blue, #edf1f4)" stroke="#46687a" stroke-width="1.5"/>
      <text x="90" y="201" text-anchor="middle" font-size="12.5" font-weight="800" fill="#46687a">① x→∞ 抓大头</text>
      <text x="90" y="220" text-anchor="middle" font-size="11" fill="var(--text, #262320)">只留分子分母最高次</text>
      <text x="90" y="238" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">根号差先分子有理化</text>
      <rect x="172" y="182" width="144" height="72" rx="9" fill="var(--surface-green, #dfeee4)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="244" y="201" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2d7a47">② 等价无穷小</text>
      <text x="244" y="220" text-anchor="middle" font-size="11" fill="var(--text, #262320)">sin□~□  e^□-1~□</text>
      <text x="244" y="238" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">1-cos□~□²/2 (乘除用!)</text>
      <rect x="326" y="182" width="144" height="72" rx="9" fill="var(--surface-warm, #f7e4d4)" stroke="#d95d1a" stroke-width="1.5"/>
      <text x="398" y="201" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">③ 两重要极限</text>
      <text x="398" y="220" text-anchor="middle" font-size="11" fill="var(--text, #262320)">sin□/□ → 1</text>
      <text x="398" y="238" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">(1+□)^(1/□) → e</text>
      <rect x="480" y="182" width="142" height="72" rx="9" fill="var(--surface-red, #f8e4e2)" stroke="#b8332a" stroke-width="1.5"/>
      <text x="551" y="201" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b8332a">④ 洛必达兜底</text>
      <text x="551" y="220" text-anchor="middle" font-size="11" fill="var(--text, #262320)">0/0 或 ∞/∞</text>
      <text x="551" y="238" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">分子分母各自求导</text>
      <rect x="18" y="266" width="604" height="32" rx="8" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="320" y="286" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text, #262320)">间断点口诀：左右极限都存在→第一类（相等=可去，不等=跳跃） ｜ 至少一侧不存在→第二类（∞=无穷，来回摆=振荡）</text>
    </svg>`,

    derivativeChain: `<svg viewBox="0 0 640 295" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="m2-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#b35012"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="295" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="28" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">导数几何意义 + 复合函数「剥洋葱」求导全图</text>
      <rect x="18" y="42" width="235" height="236" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="135" y="64" text-anchor="middle" font-size="13" font-weight="800" fill="#46687a">几何意义：切线 &amp; 法线</text>
      <line x1="36" y1="196" x2="236" y2="196" stroke="var(--text-muted, #6c655d)" stroke-width="1.2"/>
      <line x1="60" y1="210" x2="60" y2="76" stroke="var(--text-muted, #6c655d)" stroke-width="1.2"/>
      <text x="230" y="191" font-size="11" fill="var(--text-muted, #6c655d)">x</text>
      <text x="66" y="84" font-size="11" fill="var(--text-muted, #6c655d)">y</text>
      <path d="M 74 202 Q 108 128 224 94" stroke="#46687a" stroke-width="2.5" fill="none"/>
      <line x1="62" y1="186" x2="222" y2="96" stroke="#d95d1a" stroke-width="2.2"/>
      <line x1="106" y1="84" x2="176" y2="208" stroke="#2d7a47" stroke-width="1.8" stroke-dasharray="4,3"/>
      <circle cx="138" cy="143" r="5" fill="#b8332a"/>
      <text x="150" y="138" font-size="11" font-weight="700" fill="#b8332a">P(x₀, y₀)</text>
      <text x="190" y="122" font-size="10.5" font-weight="700" fill="#b35012">切线 k=f'(x₀)</text>
      <text x="152" y="182" font-size="10.5" font-weight="700" fill="#2d7a47">法线 k=-1/f'(x₀)</text>
      <text x="135" y="234" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text, #262320)">切线：y - y₀ = f'(x₀)(x - x₀)</text>
      <text x="135" y="253" text-anchor="middle" font-size="11" fill="var(--text-muted, #6c655d)">连续不一定可导（如 |x| 尖角）</text>
      <text x="135" y="269" text-anchor="middle" font-size="11" font-weight="700" fill="#2d7a47">可导 ⇔ 可微 ⇒ 必连续</text>
      <rect x="268" y="42" width="354" height="122" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#d95d1a" stroke-width="1.5"/>
      <text x="445" y="63" text-anchor="middle" font-size="13" font-weight="800" fill="#b35012">复合求导「剥洋葱」：由外向内，逐层相乘</text>
      <text x="445" y="83" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text, #262320)">例：y = (2x + e^(3x))^(1/3)  （第三章原题）</text>
      <rect x="282" y="95" width="102" height="54" rx="8" fill="var(--surface, #fdfcf9)" stroke="#d95d1a"/>
      <text x="333" y="114" text-anchor="middle" font-size="11" font-weight="800" fill="#b35012">① 最外层幂</text>
      <text x="333" y="135" text-anchor="middle" font-size="11" fill="var(--text, #262320)">(1/3)·(□)^(-2/3)</text>
      <line x1="386" y1="122" x2="404" y2="122" stroke="#b35012" stroke-width="2" marker-end="url(#m2-arr)"/>
      <rect x="408" y="95" width="96" height="54" rx="8" fill="var(--surface, #fdfcf9)" stroke="#d95d1a"/>
      <text x="456" y="114" text-anchor="middle" font-size="11" font-weight="800" fill="#b35012">② 乘内层导</text>
      <text x="456" y="135" text-anchor="middle" font-size="11" fill="var(--text, #262320)">× (2 + e^(3x)·3)</text>
      <line x1="506" y1="122" x2="524" y2="122" stroke="#b35012" stroke-width="2" marker-end="url(#m2-arr)"/>
      <rect x="528" y="95" width="82" height="54" rx="8" fill="#2d7a47"/>
      <text x="569" y="116" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">合并得解</text>
      <text x="569" y="136" text-anchor="middle" font-size="10.5" fill="#dfeee4">微分补 dx</text>
      <rect x="268" y="176" width="170" height="102" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#46687a" stroke-width="1.5"/>
      <text x="353" y="197" text-anchor="middle" font-size="12.5" font-weight="800" fill="#46687a">隐函数求导 2 步法</text>
      <text x="278" y="218" font-size="11" fill="var(--text, #262320)">1. 等式两边同时对 x 求导</text>
      <text x="278" y="236" font-size="11" fill="var(--text, #262320)">2. 遇 y 必乘 y'，解出 y'</text>
      <text x="278" y="256" font-size="10.5" font-weight="700" fill="#b8332a">提示：算某点值直接代入!</text>
      <text x="278" y="271" font-size="10.5" fill="var(--text-muted, #6c655d)">例：xy+1=e^(x+y) 在 x=0</text>
      <rect x="450" y="176" width="172" height="102" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="536" y="197" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2d7a47">对数求导（幂指/连乘）</text>
      <text x="460" y="218" font-size="11" fill="var(--text, #262320)">适用：u(x)^v(x) 或多因子乘除</text>
      <text x="460" y="236" font-size="11" fill="var(--text, #262320)">1. 两边取 ln 变加减</text>
      <text x="460" y="254" font-size="11" fill="var(--text, #262320)">2. 两边求导得 y'/y = …</text>
      <text x="460" y="271" font-size="10.5" font-weight="700" fill="#2d7a47">3. 别忘最后乘回原 y!</text>
    </svg>`,

    derivativeCurve: `<svg viewBox="0 0 640 305" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="305" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">一图吃透单调性·极值·凹凸性·拐点（y = x³+3x²-24x-20 原题）</text>
      <rect x="42" y="42" width="150" height="168" fill="var(--surface-green, #dfeee4)" opacity="0.55"/>
      <rect x="192" y="42" width="220" height="168" fill="var(--surface-red, #f8e4e2)" opacity="0.45"/>
      <rect x="412" y="42" width="186" height="168" fill="var(--surface-green, #dfeee4)" opacity="0.55"/>
      <line x1="36" y1="138" x2="608" y2="138" stroke="var(--text-muted, #6c655d)" stroke-width="1.4"/>
      <line x1="338" y1="44" x2="338" y2="214" stroke="var(--text-muted, #6c655d)" stroke-width="1.2" stroke-dasharray="3,3"/>
      <text x="602" y="132" font-size="11" fill="var(--text-muted, #6c655d)">x</text>
      <text x="344" y="54" font-size="11" fill="var(--text-muted, #6c655d)">y (x=0)</text>
      <line x1="192" y1="44" x2="192" y2="214" stroke="#b35012" stroke-width="1.3" stroke-dasharray="4,3"/>
      <line x1="302" y1="44" x2="302" y2="214" stroke="#46687a" stroke-width="1.3" stroke-dasharray="4,3"/>
      <line x1="412" y1="44" x2="412" y2="214" stroke="#b35012" stroke-width="1.3" stroke-dasharray="4,3"/>
      <path d="M 80 202 C 122 105, 160 70, 192 70 C 228 70, 266 102, 302 132" stroke="#b8332a" stroke-width="3" fill="none"/>
      <path d="M 302 132 C 338 162, 376 192, 412 192 C 446 192, 486 150, 534 54" stroke="#2d7a47" stroke-width="3" fill="none"/>
      <circle cx="192" cy="70" r="6" fill="#d95d1a" stroke="#fdfcf9" stroke-width="2"/>
      <text x="192" y="57" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b35012">极大值 (-4, 60)</text>
      <circle cx="302" cy="132" r="6" fill="#46687a" stroke="#fdfcf9" stroke-width="2"/>
      <text x="274" y="122" text-anchor="end" font-size="11.5" font-weight="800" fill="#46687a">拐点 (-1, 6)</text>
      <circle cx="412" cy="192" r="6" fill="#d95d1a" stroke="#fdfcf9" stroke-width="2"/>
      <text x="412" y="209" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b35012">极小值 (2, -48)</text>
      <text x="192" y="153" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text, #262320)">x = -4</text>
      <text x="302" y="153" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text, #262320)">x = -1</text>
      <text x="412" y="153" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text, #262320)">x = 2</text>
      <text x="112" y="88" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2d7a47">↗ 单增 (y'&gt;0)</text>
      <text x="250" y="88" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b8332a">↘ 单减 (y'&lt;0)</text>
      <text x="512" y="176" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2d7a47">↗ 单增 (y'&gt;0)</text>
      <rect x="18" y="224" width="604" height="68" rx="9" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="34" y="246" font-size="12" font-weight="800" fill="var(--text, #262320)">一阶导 y' = 3(x+4)(x-2)：管「增减与极值」</text>
      <text x="330" y="246" font-size="11.5" fill="var(--text-muted, #6c655d)">先升后降→极大值；先降后升→极小值</text>
      <text x="34" y="272" font-size="12" font-weight="800" fill="var(--text, #262320)">二阶导 y'' = 6(x+1)    ：管「凹凸与拐点」</text>
      <text x="330" y="272" font-size="11.5" fill="#46687a" font-weight="700">y''&lt;0 上凸(∩) ｜ y''&gt;0 下凸(∪) ｜ 变号点=拐点</text>
    </svg>`,

    integralMethods: `<svg viewBox="0 0 640 310" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <rect x="0" y="0" width="640" height="310" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">不定积分 &amp; 定积分四大解法全景图</text>
      <rect x="18" y="42" width="144" height="132" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#46687a" stroke-width="1.5"/>
      <text x="90" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#46687a">1. 直接积分法</text>
      <text x="90" y="84" text-anchor="middle" font-size="11" fill="var(--text, #262320)">拆分分子 / 恒等变形</text>
      <text x="90" y="104" text-anchor="middle" font-size="11" fill="var(--text-muted, #6c655d)">例：x²/(x²+1)</text>
      <text x="90" y="122" text-anchor="middle" font-size="11" fill="var(--text-muted, #6c655d)">= 1 - 1/(x²+1)</text>
      <rect x="28" y="138" width="124" height="24" rx="6" fill="#46687a"/>
      <text x="90" y="154" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">套基本积分表 + C</text>
      <rect x="172" y="42" width="144" height="132" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="244" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2d7a47">2. 第一换元(凑微分)</text>
      <text x="244" y="84" text-anchor="middle" font-size="11" fill="var(--text, #262320)">把某块的导数塞进 d()</text>
      <text x="244" y="104" text-anchor="middle" font-size="11" fill="var(--text-muted, #6c655d)">(1/x²)dx = -d(1/x)</text>
      <text x="244" y="122" text-anchor="middle" font-size="11" fill="var(--text-muted, #6c655d)">dx/√(1-x²)=d(arcsin x)</text>
      <rect x="182" y="138" width="124" height="24" rx="6" fill="#2d7a47"/>
      <text x="244" y="154" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">最高频！占一半考题</text>
      <rect x="326" y="42" width="144" height="132" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#d95d1a" stroke-width="1.5"/>
      <text x="398" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">3. 第二换元(去根号)</text>
      <text x="398" y="84" text-anchor="middle" font-size="11" fill="var(--text, #262320)">√(ax+b) → 令 t=√…</text>
      <text x="398" y="104" text-anchor="middle" font-size="11" fill="var(--text, #262320)">√(a²-x²) → x=a·sin t</text>
      <text x="398" y="122" text-anchor="middle" font-size="11" fill="var(--text, #262320)">√(a²+x²) → x=a·tan t</text>
      <rect x="336" y="138" width="124" height="24" rx="6" fill="#d95d1a"/>
      <text x="398" y="154" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1f1c19">定积分：换元必换限!</text>
      <rect x="480" y="42" width="142" height="132" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="#b8332a" stroke-width="1.5"/>
      <text x="551" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b8332a">4. 分部积分法</text>
      <text x="551" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text, #262320)">∫u dv = uv - ∫v du</text>
      <text x="551" y="105" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b8332a">口诀：反·对·幂·指·三</text>
      <text x="551" y="123" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">排前面的当 u，后面的进 d</text>
      <rect x="490" y="138" width="122" height="24" rx="6" fill="#b8332a"/>
      <text x="551" y="154" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">乘积函数专属神器</text>
      <rect x="18" y="188" width="604" height="106" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <line x1="36" y1="274" x2="210" y2="274" stroke="var(--text-muted, #6c655d)" stroke-width="1.3"/>
      <line x1="50" y1="282" x2="50" y2="202" stroke="var(--text-muted, #6c655d)" stroke-width="1.3"/>
      <path d="M 74 274 L 74 232 Q 124 202 182 224 L 182 274 Z" fill="#2d7a47" opacity="0.22"/>
      <path d="M 60 242 Q 124 200 198 228" stroke="#2d7a47" stroke-width="2.5" fill="none"/>
      <line x1="74" y1="232" x2="74" y2="274" stroke="#2d7a47" stroke-width="1.5" stroke-dasharray="3,2"/>
      <line x1="182" y1="224" x2="182" y2="274" stroke="#2d7a47" stroke-width="1.5" stroke-dasharray="3,2"/>
      <text x="74" y="287" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text, #262320)">a</text>
      <text x="182" y="287" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text, #262320)">b</text>
      <text x="128" y="255" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2d7a47">面积 S = ∫ₐᵇ f(x)dx</text>
      <text x="234" y="212" font-size="13" font-weight="800" fill="var(--text, #262320)">定积分核心 3 铁律（计算结果是一个具体数，无 +C！）</text>
      <text x="234" y="236" font-size="12" fill="var(--text, #262320)">① <tspan font-weight="800" fill="#2d7a47">牛顿—莱布尼茨公式</tspan>：∫ₐᵇ f(x)dx = F(b) - F(a)（先求原函数，上限减下限）</text>
      <text x="234" y="258" font-size="12" fill="var(--text, #262320)">② <tspan font-weight="800" fill="#b35012">换元必换限，配元不换限</tspan>；分部积分 [uv]ₐᵇ - ∫ₐᵇ v du（已积出部分先代入）</text>
      <text x="234" y="280" font-size="12" fill="var(--text, #262320)">③ <tspan font-weight="800" fill="#46687a">对称区间 [-a, a] 奇零偶倍</tspan>：奇函数积分为 0，偶函数 = 2∫₀ᵃ f(x)dx</text>
    </svg>`,

    determinantMethods: `<svg viewBox="0 0 640 295" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="m5-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#46687a"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="295" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">行列式速算全景：对角线法则 + 3 步消零降阶套路</text>
      <rect x="18" y="42" width="188" height="122" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#46687a" stroke-width="1.5"/>
      <text x="112" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#46687a">二阶行列式（结果是数）</text>
      <line x1="68" y1="76" x2="68" y2="128" stroke="var(--text, #262320)" stroke-width="2"/>
      <line x1="156" y1="76" x2="156" y2="128" stroke="var(--text, #262320)" stroke-width="2"/>
      <line x1="84" y1="86" x2="140" y2="118" stroke="#2d7a47" stroke-width="2.5" opacity="0.65"/>
      <line x1="140" y1="86" x2="84" y2="118" stroke="#b8332a" stroke-width="2.5" stroke-dasharray="4,2" opacity="0.65"/>
      <text x="88" y="92" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text, #262320)">a</text>
      <text x="136" y="92" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text, #262320)">b</text>
      <text x="88" y="122" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text, #262320)">c</text>
      <text x="136" y="122" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text, #262320)">d</text>
      <text x="112" y="150" text-anchor="middle" font-size="12" font-weight="800" fill="#2d7a47">主对角 ad  <tspan fill="#b8332a">- 副对角 bc</tspan></text>
      <rect x="218" y="42" width="404" height="122" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#d95d1a" stroke-width="1.5"/>
      <text x="420" y="63" text-anchor="middle" font-size="13" font-weight="800" fill="#b35012">3 阶 / 4 阶必考通用 3 步（对角线法则 4 阶不能用！）</text>
      <rect x="230" y="76" width="114" height="74" rx="8" fill="var(--surface, #fdfcf9)" stroke="#d95d1a"/>
      <text x="287" y="96" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b35012">① 找 1 造 0</text>
      <text x="287" y="116" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">把某行/列消成</text>
      <text x="287" y="133" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2d7a47">仅剩 1 个非零元</text>
      <line x1="346" y1="113" x2="364" y2="113" stroke="#46687a" stroke-width="2" marker-end="url(#m5-arr)"/>
      <rect x="368" y="76" width="118" height="74" rx="8" fill="var(--surface, #fdfcf9)" stroke="#d95d1a"/>
      <text x="427" y="96" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b35012">② 按该行/列展开</text>
      <text x="427" y="116" text-anchor="middle" font-size="10.5" fill="var(--text, #262320)">D = aᵢⱼ · (-1)^(i+j)</text>
      <text x="427" y="133" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b8332a">× 划去行列的 Mᵢⱼ</text>
      <line x1="488" y1="113" x2="506" y2="113" stroke="#46687a" stroke-width="2" marker-end="url(#m5-arr)"/>
      <rect x="510" y="76" width="100" height="74" rx="8" fill="#2d7a47"/>
      <text x="560" y="98" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">③ 降阶秒算</text>
      <text x="560" y="118" text-anchor="middle" font-size="10.5" fill="#dfeee4">4阶 → 3阶 → 2阶</text>
      <text x="560" y="135" text-anchor="middle" font-size="10.5" fill="#dfeee4">或直接化上三角</text>
      <rect x="18" y="176" width="604" height="106" rx="10" fill="var(--surface-2, #eae4d9)" stroke="var(--border, #dcd5c8)"/>
      <text x="34" y="198" font-size="12.5" font-weight="800" fill="var(--text, #262320)">期末必背 5 条行列式性质（填空 + 计算高频得分点）：</text>
      <text x="34" y="220" font-size="11.5" fill="var(--text, #262320)">① <tspan font-weight="800" fill="#46687a">转置不变</tspan>：|Aᵀ| = |A|　　　② <tspan font-weight="800" fill="#b8332a">互换两行变号</tspan>：rᵢ↔rⱼ 乘 (-1)　　　③ <tspan font-weight="800" fill="#2d7a47">倍加不变</tspan>：rᵢ + k·rⱼ 值完全不变（最常用！）</text>
      <text x="34" y="242" font-size="11.5" fill="var(--text, #262320)">④ <tspan font-weight="800" fill="#b35012">提公因子按行提</tspan>：一行提 1 个 k，整个 n 阶矩阵提 k 得 <tspan font-weight="800" fill="#b8332a">|kA| = kⁿ|A|</tspan>（头号易错点！）</text>
      <text x="34" y="264" font-size="11.5" fill="var(--text, #262320)">⑤ <tspan font-weight="800" fill="#46687a">成比例 / 零行 = 0</tspan>；上/下三角 = 主对角连乘；<tspan font-weight="800" fill="#b8332a">余子式 Mᵢⱼ 变代数余子式 Aᵢⱼ 别漏 (-1)^(i+j)</tspan></text>
    </svg>`,

    matrixTransform: `<svg viewBox="0 0 640 295" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="m6-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#2d7a47"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="295" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">矩阵乘法拼图 + 初等行变换求逆/解方程万能模板</text>
      <rect x="18" y="42" width="276" height="114" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#46687a" stroke-width="1.5"/>
      <text x="156" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#46687a">矩阵乘法口诀：中间相等才能乘，取两头</text>
      <rect x="34" y="76" width="66" height="36" rx="7" fill="#46687a"/>
      <text x="67" y="99" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">A (m×s)</text>
      <text x="112" y="99" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #262320)">×</text>
      <rect x="124" y="76" width="66" height="36" rx="7" fill="#46687a"/>
      <text x="157" y="99" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">B (s×n)</text>
      <text x="202" y="99" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text, #262320)">=</text>
      <rect x="214" y="76" width="66" height="36" rx="7" fill="#2d7a47"/>
      <text x="247" y="99" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">C (m×n)</text>
      <text x="156" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#b8332a">⚠ AB ≠ BA！转置/求逆都要「穿脱顺序反」</text>
      <text x="156" y="148" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">(AB)ᵀ = BᵀAᵀ  ｜  (AB)⁻¹ = B⁻¹A⁻¹</text>
      <rect x="306" y="42" width="316" height="114" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#d95d1a" stroke-width="1.5"/>
      <text x="464" y="63" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b35012">伴随矩阵 A* 与可逆公式（模拟卷 16 分高频）</text>
      <text x="320" y="86" font-size="12" font-weight="800" fill="var(--text, #262320)">• 可逆充要：|A| ≠ 0  ⇔  R(A) = n</text>
      <text x="320" y="106" font-size="12" font-weight="800" fill="#2d7a47">• 核心转换：A* = |A|·A⁻¹   ⇒  A⁻¹ = (1/|A|)A*</text>
      <text x="320" y="126" font-size="12" font-weight="800" fill="#b8332a">• 行列式公式：|A⁻¹| = 1/|A|  ｜  |A*| = |A|^(n-1)</text>
      <text x="320" y="146" font-size="11" fill="var(--text-muted, #6c655d)">例：3阶|A|=2 → |(2A)⁻¹+A*| = |(5/2)A⁻¹| = 125/16</text>
      <rect x="18" y="168" width="604" height="114" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="320" y="190" text-anchor="middle" font-size="13" font-weight="800" fill="#2d7a47">初等行变换一步到位模板（只能做行变换，严禁混入列变换！）</text>
      <rect x="32" y="202" width="132" height="32" rx="7" fill="var(--surface, #fdfcf9)" stroke="#2d7a47"/>
      <text x="98" y="223" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text, #262320)">( A  |  E )</text>
      <line x1="168" y1="218" x2="240" y2="218" stroke="#2d7a47" stroke-width="2.2" marker-end="url(#m6-arr)"/>
      <text x="204" y="211" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2d7a47">仅初等行变换</text>
      <rect x="246" y="202" width="132" height="32" rx="7" fill="#2d7a47"/>
      <text x="312" y="223" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">( E  |  A⁻¹ )</text>
      <text x="392" y="222" font-size="11.5" font-weight="700" fill="var(--text, #262320)">← 左边出现全零行 ⇒ 不可逆！</text>
      <rect x="32" y="242" width="132" height="32" rx="7" fill="var(--surface, #fdfcf9)" stroke="#46687a"/>
      <text x="98" y="263" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text, #262320)">( A-2E | A )</text>
      <line x1="168" y1="258" x2="240" y2="258" stroke="#2d7a47" stroke-width="2.2" marker-end="url(#m6-arr)"/>
      <text x="204" y="251" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2d7a47">仅初等行变换</text>
      <rect x="246" y="242" width="132" height="32" rx="7" fill="#46687a"/>
      <text x="312" y="263" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">( E  |  B )</text>
      <text x="392" y="262" font-size="11.5" font-weight="700" fill="#46687a">← 解 AB=A+2B 省掉求逆再相乘！</text>
    </svg>`,

    vectorRank: `<svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="m7-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#46687a"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="300" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">向量组线性相关性 · 秩 · 极大无关组「一招通杀图」</text>
      <rect x="18" y="42" width="294" height="96" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="#b8332a" stroke-width="1.5"/>
      <text x="165" y="63" text-anchor="middle" font-size="13" font-weight="800" fill="#b8332a">线性相关（有「多余向量」）</text>
      <text x="30" y="84" font-size="11.5" fill="var(--text, #262320)">• R(α₁,…,αₛ) &lt; s （秩小于向量个数）</text>
      <text x="30" y="104" font-size="11.5" fill="var(--text, #262320)">• n 个 n 维方阵：|A| = 0</text>
      <text x="30" y="124" font-size="11.5" font-weight="700" fill="#b8332a">• 秒杀：含零向量 / 两向量成比例 / 个数 &gt; 维数</text>
      <rect x="328" y="42" width="294" height="96" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="475" y="63" text-anchor="middle" font-size="13" font-weight="800" fill="#2d7a47">线性无关（个个「不可替代」）</text>
      <text x="340" y="84" font-size="11.5" fill="var(--text, #262320)">• R(α₁,…,αₛ) = s （满秩，一个都不多余）</text>
      <text x="340" y="104" font-size="11.5" fill="var(--text, #262320)">• n 个 n 维方阵：|A| ≠ 0</text>
      <text x="340" y="124" font-size="11.5" font-weight="700" fill="#2d7a47">• 性质：整体无关 ⇒ 任意部分必无关</text>
      <rect x="18" y="150" width="604" height="136" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#46687a" stroke-width="1.5"/>
      <text x="320" y="172" text-anchor="middle" font-size="13" font-weight="800" fill="#46687a">期末 9 分必考大题：把列向量拼矩阵 → 化「行最简形」→ 一眼读出 3 个答案！</text>
      <rect x="30" y="185" width="126" height="86" rx="8" fill="var(--surface, #fdfcf9)" stroke="#46687a"/>
      <text x="93" y="206" text-anchor="middle" font-size="11.5" font-weight="800" fill="#46687a">① 按列排成矩阵 A</text>
      <text x="93" y="226" text-anchor="middle" font-size="11" fill="var(--text, #262320)">( α₁ α₂ α₃ α₄ α₅ )</text>
      <text x="93" y="246" text-anchor="middle" font-size="10.5" fill="#b8332a" font-weight="700">只作初等行变换!</text>
      <text x="93" y="262" text-anchor="middle" font-size="10" fill="var(--text-muted, #6c655d)">(不改变列线性关系)</text>
      <line x1="160" y1="228" x2="184" y2="228" stroke="#46687a" stroke-width="2" marker-end="url(#m7-arr)"/>
      <rect x="188" y="185" width="176" height="86" rx="8" fill="#262320"/>
      <text x="276" y="202" text-anchor="middle" font-size="10.5" font-weight="700" fill="#f2742c">② 行最简形（模拟卷五.2）</text>
      <text x="276" y="220" text-anchor="middle" font-size="11.5" font-family="monospace" fill="#fdfcf9">[ 1  0  0 |  1   0 ]</text>
      <text x="276" y="236" text-anchor="middle" font-size="11.5" font-family="monospace" fill="#fdfcf9">[ 0  1  0 |  3  -1 ]</text>
      <text x="276" y="252" text-anchor="middle" font-size="11.5" font-family="monospace" fill="#fdfcf9">[ 0  0  1 | -1   1 ]</text>
      <text x="276" y="266" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#c2bbb1">[ 0  0  0 |  0   0 ]</text>
      <line x1="368" y1="228" x2="392" y2="228" stroke="#46687a" stroke-width="2" marker-end="url(#m7-arr)"/>
      <rect x="396" y="185" width="214" height="86" rx="8" fill="var(--surface, #fdfcf9)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="406" y="205" font-size="11.5" font-weight="800" fill="#2d7a47">③ 照抄读答案（零失误）：</text>
      <text x="406" y="224" font-size="11" fill="var(--text, #262320)">• 非零行 = 3 ⇒ <tspan font-weight="800">秩 R = 3</tspan></text>
      <text x="406" y="242" font-size="11" fill="var(--text, #262320)">• 主元列 1,2,3 ⇒ <tspan font-weight="800">极大无关组 α₁,α₂,α₃</tspan></text>
      <text x="406" y="261" font-size="11" font-weight="700" fill="#b35012">• 照读列：α₄=α₁+3α₂-α₃，α₅=-α₂+α₃</text>
    </svg>`,

    linearSystemTree: `<svg viewBox="0 0 640 315" xmlns="http://www.w3.org/2000/svg" font-family="'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif">
      <defs>
        <marker id="m8-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="var(--text-muted, #6c655d)"/></marker>
      </defs>
      <rect x="0" y="0" width="640" height="315" rx="14" fill="var(--surface, #fdfcf9)" stroke="var(--border, #dcd5c8)" stroke-width="1.5"/>
      <text x="320" y="27" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text, #262320)">线性方程组解的判定决策树 &amp; 通解万能组装公式</text>
      <rect x="170" y="40" width="300" height="34" rx="8" fill="#262320"/>
      <text x="320" y="62" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fdfcf9">对增广矩阵 Ā = (A | b) 作初等行变换 → 化行阶梯形</text>
      <path d="M 220 74 L 112 104" stroke="var(--text-muted, #6c655d)" stroke-width="1.8" fill="none" marker-end="url(#m8-arr)"/>
      <path d="M 320 74 L 320 104" stroke="var(--text-muted, #6c655d)" stroke-width="1.8" fill="none" marker-end="url(#m8-arr)"/>
      <path d="M 420 74 L 528 104" stroke="var(--text-muted, #6c655d)" stroke-width="1.8" fill="none" marker-end="url(#m8-arr)"/>
      <rect x="18" y="108" width="188" height="84" rx="10" fill="var(--surface-red, #f8e4e2)" stroke="#b8332a" stroke-width="1.5"/>
      <text x="112" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#b8332a">R(A) &lt; R(Ā)</text>
      <text x="112" y="149" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text, #262320)">❌ 方程组无解</text>
      <text x="112" y="168" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">出现矛盾行 (0 0 … 0 | c≠0)</text>
      <text x="112" y="183" text-anchor="middle" font-size="10.5" fill="#b8332a">注：齐次 AX=O 绝不会无解!</text>
      <rect x="226" y="108" width="188" height="84" rx="10" fill="var(--surface-blue, #edf1f4)" stroke="#46687a" stroke-width="1.5"/>
      <text x="320" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#46687a">R(A) = R(Ā) = n</text>
      <text x="320" y="149" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text, #262320)">🎯 有唯一解</text>
      <text x="320" y="168" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">齐次 AX=O：仅有零解 X=O</text>
      <text x="320" y="183" text-anchor="middle" font-size="10.5" fill="#46687a">方阵等价：|A| ≠ 0</text>
      <rect x="434" y="108" width="188" height="84" rx="10" fill="var(--surface-green, #dfeee4)" stroke="#2d7a47" stroke-width="1.5"/>
      <text x="528" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#2d7a47">R(A) = R(Ā) = r &lt; n</text>
      <text x="528" y="149" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text, #262320)">∞ 有无穷多解</text>
      <text x="528" y="168" text-anchor="middle" font-size="10.5" fill="var(--text-muted, #6c655d)">齐次有非零解（方阵 |A|=0）</text>
      <text x="528" y="183" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2d7a47">自由未知量个数 = n - r</text>
      <rect x="18" y="206" width="604" height="96" rx="10" fill="var(--surface-warm, #f7e4d4)" stroke="#d95d1a" stroke-width="1.5"/>
      <text x="320" y="227" text-anchor="middle" font-size="13" font-weight="800" fill="#b35012">非齐次通解万能拼装（期末 9 分压轴必考！）</text>
      <rect x="44" y="238" width="150" height="32" rx="7" fill="#46687a"/>
      <text x="119" y="259" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">非齐次特解 η*</text>
      <text x="212" y="259" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text, #262320)">+</text>
      <rect x="230" y="238" width="224" height="32" rx="7" fill="#2d7a47"/>
      <text x="342" y="259" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">k₁ξ₁ + k₂ξ₂ + … + k_{n-r}ξ_{n-r}</text>
      <text x="472" y="259" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text, #262320)">=</text>
      <rect x="490" y="238" width="110" height="32" rx="7" fill="#262320"/>
      <text x="545" y="259" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f2742c">完整通解 X</text>
      <text x="320" y="291" text-anchor="middle" font-size="11" fill="var(--text, #262320)">口诀：化行最简形 → 自由量全取 0 得特解 η* → 自由量轮流取 (1,0…),(0,1…) 代入齐次得基础解系 ξ（别忘写 k ∈ R！）</text>
    </svg>`
  };

  window.ExamSprint.registerCourse({
    id: 'math-2026',
    name: '高等数学（微积分+线代）',
    shortName: '高等数学',
    badge: '微积分+线代 · 期末突击',
    subtitle: '2026 期末零基础速通 · 8讲图解 + 4套期末参考卷(20大题) + 90道选择题 + 4大速算训练营',

    uiLabels: {
      labTab: '速算',
      quizSub: '📝 真题与参考卷 (90题)',
      essaySub: '📐 10大必背公式模板',
      essayTitle: '📐 高数 & 线代 10 大必背公式模板（挖空背熟稳过线）',
      lessonsIntro: '严格对齐 18 份教学 PPT、微积分 4 章练习 PDF、2026 线代练习册与 4 套期末参考卷。每讲含高清矢量图解与大白话口诀，蓝词随时可点！',
      nextToLabsBtn: '去刷 4 套参考卷与速算营 →'
    },

    scoreBreakdown: [
      { title: '微积分 · 极限与导数', score: '高频基础', badgeClass: 'badge-warn', desc: '等价无穷小、两重要极限、洛必达、复合/隐函数求导、极值拐点', tab: 'lessons' },
      { title: '微积分 · 不定/定积分', score: '拉分核心', badgeClass: '', desc: '凑微分、第二换元去根号、反对幂指三分部积分、牛顿-莱布尼茨', tab: 'labs' },
      { title: '线代 · 行列式与矩阵', score: '模拟卷46分', badgeClass: 'badge-warn', desc: '4阶消零展开、|kA|与A*公式、初等行变换求逆、矩阵方程AB=A+2B', tab: 'labs' },
      { title: '线代 · 秩与方程组', score: '模拟卷54分', badgeClass: 'badge-ok', desc: '线性相关求t、行最简形求极大无关组、R(A)与R(Ā)判解组装通解', tab: 'practice' }
    ],

    tips: [
      {
        style: 'analogy',
        title: '👆 零基础千万别死啃定理证明！先背“套路触发词”',
        text: '比如看到 <code>1 - cos□</code> 立刻换 <code>□²/2</code>；看到 <code>(1+□)^△</code> 直接套 <code>e^(□·△)</code>；线代求逆矩阵/极大无关组/解方程组，<strong>全都可以用同一招——{{初等行变换}}化{{行最简形}}</strong>！'
      },
      {
        style: 'exam',
        title: '🔥 线代期末模拟卷与练习册高度同源（甚至有原题！）',
        text: '比如模拟卷压轴题 <code>AB = A + 2B</code> 与练习册第二章原题一字不差！把本科目「📐 10 大公式模板」挖空背 2 遍 +「🧮 速算训练营」练熟，微积分与线代稳稳拿 60+ 过线！'
      }
    ],

    sprintPlan: [
      { day: 'Day 1', tag: '微积分上', title: '吃透极限、连续与求导（第 1–2 讲）', desc: '背熟等价无穷小表 + 基本导数表，搞定复合求导、隐函数求导与间断点判断', tab: 'lessons', target: 'm1', lessons: ['m1', 'm2'] },
      { day: 'Day 2', tag: '微积分下', title: '拿下洛必达、极值与四大积分法（第 3–4 讲）', desc: '背熟「反对幂指三」与「换元必换限」，去速算营刷极限与积分题', tab: 'lessons', target: 'm3', lessons: ['m3', 'm4'] },
      { day: 'Day 3', tag: '线代上', title: '攻克行列式、伴随阵与初等行变换（第 5–6 讲）', desc: '掌握 |kA|=kⁿ|A|、A*=|A|A⁻¹、(A|E)→(E|A⁻¹) 与矩阵方程一步解', tab: 'lessons', target: 'm5', lessons: ['m5', 'm6'] },
      { day: 'Day 4', tag: '线代下+总冲刺', title: '行最简形通杀极大无关组与方程组通解（第 7–8 讲）', desc: '搞懂 R(A) vs R(Ā) 判解 + 刷完 48 道真题母题与错题清零', tab: 'practice', target: 'quiz', lessons: ['m7', 'm8'] }
    ],

    quizPriorityGroup: {
      id: 'ref_papers',
      label: '🔥 4套参考卷选填',
      tags: ['参考卷A·微积分+线代', '参考卷B·定积分专项', '参考卷C·微积分总复习']
    },

    examFocus: {
      examLabel: '4 套参考卷 + 8 讲全覆盖',
      headline: '高数 & 线代冲刺作战舱 · 4 套参考卷 20 大题 + 90 选填 + 10 模板',
      summary: '出门手机复习优先抓最高性价比得分点：先用「考前 10 分钟速览」过等价无穷小与线代红线，再直刷 4 套参考卷 20 道大题（可随时点右下角 ✍️ 呼出手指草稿板演算）+ 36 道参考卷选填！',
      zones: [
        {
          id: 'math_papers20',
          badge: '大题拿分核心',
          title: '4 套期末参考卷 20 道完整计算大题（分步折叠直刷）',
          desc: '参考卷A综合(8题) · 参考卷B定积分专项(4题) · 参考卷C微积分总复习(4题) · 参考卷D线代压轴(4题)',
          lessons: ['m1', 'm4', 'm6', 'm8'],
          essayIds: ['me1', 'me5', 'me7', 'me10'],
          ctaLabel: '直刷 20 道大题 →',
          ctaNav: { tab: 'labs', labId: 'exam_papers' }
        },
        {
          id: 'math_ref_mcq',
          badge: '选填必拿区',
          title: '36 道参考卷高频选填 + 54 道教材真题母题（共 90 题）',
          desc: '覆盖极限等价替换、导数拐点、凑微分/分部定积分、分块阵、行列式与方程组判解',
          lessons: ['m1', 'm2', 'm3', 'm4', 'm5', 'm7'],
          essayIds: ['me2', 'me3', 'me4', 'me6', 'me8', 'me9'],
          ctaLabel: '刷参考卷选填 →',
          ctaNav: { tab: 'practice', quizFilter: 'ref_papers' }
        },
        {
          id: 'math_templates10',
          badge: '公式保底区',
          title: '10 大必背公式与解题模板（挖空抽背 + 考前 10 分钟）',
          desc: '等价无穷小表 · 反对幂指三 · |kA|=kⁿ|A| · A*=|A|A⁻¹ · 行最简形通杀极大无关组与通解',
          lessons: ['m2', 'm3', 'm5', 'm6', 'm7', 'm8'],
          essayIds: ['me1', 'me2', 'me3', 'me4', 'me5', 'me6', 'me7', 'me8', 'me9', 'me10'],
          ctaLabel: '去挖空背模板 →',
          ctaNav: { tab: 'recite', reciteMode: 'cloze' }
        }
      ],
      actions: [
        { label: '📄 4套参考卷 20 大题', cls: 'btn-primary', tab: 'labs', target: 'exam_papers' },
        { label: '🔥 只刷 36 道参考卷选填', cls: 'btn-soft', tab: 'practice', quizFilter: 'ref_papers' },
        { label: '🎯 100分综合模拟考', cls: 'btn-soft', tab: 'practice', target: 'mock' },
        { label: '🧮 极限/行列式速算营', cls: 'btn-outline', tab: 'labs', target: 'limit_calc' }
      ]
    },

    comboPaper: {
      mcq: 12,
      mcqFocusTags: ['参考卷A·微积分+线代', '参考卷B·定积分专项', '参考卷C·微积分总复习'],
      mcqFocusRatio: 0.7,
      calc: 3,
      short: 2,
      shortPoints: 8,
      minutes: 75
    },

    labs: [
      { id: 'exam_papers', shortTitle: '📄 4套参考卷(20大题)' },
      { id: 'limit_calc', shortTitle: '🎯 极限与洛必达' },
      { id: 'deriv_int', shortTitle: '📐 导数与积分' },
      { id: 'det_matrix', shortTitle: '🔢 行列式与矩阵' },
      { id: 'rank_system', shortTitle: '🧩 秩与方程组' }
    ],

    // ================= 8 大零基础保姆级精讲（4 讲微积分 + 4 讲线性代数） =================
    lessons: [
      {
        id: 'm1',
        title: '第 1 讲：函数、极限与连续（求极限 5 大套路）',
        summary: '覆盖第二章 PPT 与练习 PDF：抓大头、等价无穷小、两大重要极限、左右极限、间断点分类与零点定理。',
        scoreHint: '微积分 · 第 2 章必考',
        blocks: [
          { type: 'svg', title: '求极限 5 步速算决策树 + 间断点分类', svg: SVG.limitRoadmap, caption: '做任何极限题先试「直接代入」，遇到 0/0 或 ∞/∞ 再按①→②→③→④从左往右选最快的套路！' },
          { type: 'heading', text: '1. 求极限的 5 大零基础拿分套路' },
          {
            type: 'list',
            items: [
              '<strong>① 直接代入</strong>：分母不为 0 时直接把数代进去！例：lim(x→∞) cos[ln(1 + (2x-1)/x²)] = cos(ln 1) = cos 0 = <strong>1</strong>。',
              '<strong>② {{无穷小}} × 有界函数 = 0</strong>：看到 sin(1/x)、cos(1/x) 别慌，它们永远在 [-1, 1] 里。只要前面乘一个趋于 0 的因子，结果立刻等于 0！例：lim(x→0) x·sin(1/x) = 0；lim(x→∞) (sin x)/x = 0。',
              '<strong>③ x→∞ 抓大头</strong>：分式分子分母只留最高次项，低次项全扔掉！分子次 < 分母次 → 0；同次 → 最高次系数比；遇到根号相减（∞-∞）先<strong>分子有理化</strong>。',
              '<strong>④ {{等价无穷小}}替换（乘除用，加减严禁乱换！）</strong>：当 □ → 0 时，sin□、tan□、arcsin□、arctan□、ln(1+□)、e^□ - 1 统统直接换成 <strong>□</strong>；高频二三阶：<strong>1 - cos□ ~ (1/2)□²</strong>、<strong>(1+□)^α - 1 ~ α□</strong>、<strong>a^□ - 1 ~ □·ln a</strong>（防笔误不是 ln x！）、<strong>□ - ln(1+□) ~ (1/2)□²</strong>（是 2 次方！）、□ - sin□ ~ (1/6)□³、tan□ - sin□ ~ (1/2)□³。',
              '<strong>⑤ 两大重要极限 & {{复合函数分解}}</strong>：{{第一重要极限}} lim(□→0) (sin□)/□ = 1；{{第二重要极限}} 专治 1^∞ 型，万能口诀<strong>「底数减 1 乘指数」</strong>：lim (1+□)^△ = e^(lim □·△)！拆复合函数牢记红笔口诀<strong>「由外向内，加减不算层」</strong>；无穷小比阶看比值 lim(α/β)：=0 高阶、=∞ 低阶、=C(C≠0,1) 同阶、=1 等价。'
            ]
          },
          {
            type: 'table',
            headers: ['原题出处', '真题题目', '一秒套路', '答案'],
            rows: [
              ['第二章填空 6', 'lim(x→∞) [(5x-2)¹²(2x+3)⁸] / (3x-1)²⁰', '抓大头：分子分母都是 20 次', '(5¹²·2⁸) / 3²⁰'],
              ['第二章填空 7', 'lim(x→0) (1 - cos 6x) / x²', '等价无穷小：1-cos(6x) ~ (1/2)(6x)² = 18x²', '18'],
              ['第二章计算 (4)', 'lim(x→0⁺) [sin2x·(e^(3x²)-1)] / [ln(1-5x)·tan(x²)]', '全乘除直接换：(2x·3x²) / (-5x·x²)', '-6/5'],
              ['第二章计算 (10)', 'lim(x→0) (1 - x/2)^(1/x)', '底数减 1 乘指数：(-x/2)·(1/x) = -1/2', 'e^(-1/2)']
            ]
          },
          { type: 'heading', text: '2. 左右极限、连续性与间断点分类' },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 头号易错：e^(1/x) 与分段函数必须分左右极限！',
            text: '当 x→0⁻ 时，1/x → -∞，所以 <strong>e^(1/x) → 0</strong>；当 x→0⁺ 时，1/x → +∞，所以 <strong>e^(1/x) → +∞</strong>！{{左右极限}}不等，故 lim(x→0) e^(1/x) 不存在。'
          },
          {
            type: 'list',
            items: [
              '<strong>连续三条件</strong>：左极限 = 右极限 = 该点函数值 f(x₀)。含参连续题（第二章三）直接令三者相等列方程求 a, b！',
              '<strong>{{间断点}} 2 大类 4 小类</strong>：左右极限都存在是<strong>第一类</strong>（相等叫<strong>可去</strong>，不等叫<strong>跳跃</strong>）；至少一侧不存在是<strong>第二类</strong>（趋于∞叫<strong>无穷</strong>，如 cos(1/x) 来回摆动叫<strong>振荡</strong>）。',
              '<strong>{{零点定理}}证明题模板</strong>：证方程在 (a,b) 有根 → ① 移项构造 f(x)；② 写明 f(x) 在闭区间 [a,b] 连续；③ 算出 f(a)·f(b) < 0；④ “由零点定理至少存在 ξ∈(a,b) 使 f(ξ)=0”！（第二章四：x·3ˣ = 2 → f(0)=-2<0, f(1)=1>0，直接满分！）'
            ]
          }
        ]
      },

      {
        id: 'm2',
        title: '第 2 讲：导数、微分与三大进阶求导法',
        summary: '覆盖第三章 PPT 与练习 PDF：导数几何意义、可导与连续关系、基本导数表、复合/隐函数/对数求导与微分凑空。',
        scoreHint: '微积分 · 第 3 章核心',
        blocks: [
          { type: 'svg', title: '导数几何意义 + 复合/隐函数/对数求导全图', svg: SVG.derivativeChain, caption: '左边记住切线/法线斜率互为负倒数，右边掌握期末三大求导套路。' },
          { type: 'heading', text: '1. 概念铁律与切线/法线' },
          {
            type: 'list',
            items: [
              '<strong>{{导数}}几何意义</strong>：f\'(x₀) 就是曲线在 (x₀, y₀) 处的<strong>切线斜率</strong>。切线方程 y - y₀ = f\'(x₀)(x - x₀)；法线斜率 = -1/f\'(x₀)。',
              '<strong>{{可导与连续}}关系链</strong>：<strong>可导 ⇔ 可微 ⇒ 必连续</strong>，反过来不一定！经典反例：f(x) = |x| 和 x·sin(1/x) 在 x=0 都是<strong>连续但不可导</strong>。',
              '<strong>导数定义凑极限（第三章填空 2）</strong>：lim(x→0) [f(1) - f(1-x)] / (2x) = (1/2)f\'(1) = -1 ⇒ f\'(1) = -2。记住公式：分子增量 ÷ 分母增量 × f\'(x₀)！'
            ]
          },
          { type: 'heading', text: '2. 必背基本求导公式与三大进阶技巧' },
          {
            type: 'table',
            headers: ['原函数 y', '导数 y\'', '原函数 y', '导数 y\''],
            rows: [
              ['常数 C（含 e, ln3, tan(π/8)）', '0（千万别乱求导！）', 'sin x  /  cos x', 'cos x  /  -sin x'],
              ['x^μ（含 √x, 1/x）', 'μx^(μ-1)（1/(2√x), -1/x²）', 'tan x', 'sec²x = 1/cos²x'],
              ['e^x  /  a^x', 'e^x  /  a^x·ln a', 'arcsin x', '1 / √(1 - x²)'],
              ['ln x', '1 / x', 'arctan x', '1 / (1 + x²)']
            ]
          },
          {
            type: 'list',
            items: [
              '<strong>三角求导六边形神口诀（c 开头求导全加负号 −！）</strong>：① 上下互换：(sin x)\'=cos x、(cos x)\'=-sin x；② 中下平方：(tan x)\'=sec²x、(cot x)\'=-csc²x；③ 下中下：(sec x)\'=sec x·tan x、(csc x)\'=-csc x·cot x。',
              '<strong>{{链式法则}}（复合求导）</strong>：像剥洋葱一样从最外层往里剥，每层求导后连乘（加减不算层）。例：y = (2x + e^(3x))^(1/3) ⇒ y\' = (1/3)(2x+e^(3x))^(-2/3) · (2 + 3e^(3x))。',
              '<strong>{{隐函数求导}}</strong>：方程两边同时对 x 求导，<strong>凡遇到 y 求导后必须补乘一个 y\'</strong>。如果题目只求某一点（如 x=0）的导数值，求完导直接把 (x₀, y₀) 代进去算 y\'，又快又不易错！',
              '<strong>{{对数求导法}}</strong>：遇到幂指函数 y = (1+x)^(1/x) 或一堆根号分式连乘除，两边先取 ln 把乘除变加减、把指数拉下来，再两边求导得 y\'/y = …，最后把原 y 乘回右边！',
              '<strong>参数方程一阶 / 二阶求导（必记二阶别漏除 x\'ₜ！）</strong>：若 x=φ(t), y=ψ(t)，则 <strong>dy/dx = y\'ₜ / x\'ₜ</strong>；二阶导 <strong>d²y/dx² = [d(dy/dx)/dt] ÷ x\'ₜ</strong>！',
              '<strong>{{微分}}与高阶导</strong>：dy = f\'(x)dx（求完导尾巴加个 dx）。必记两个高阶导填空秒杀：(xⁿ)⁽ⁿ⁾ = n!；(xeˣ)⁽ⁿ⁾ = (x+n)eˣ。'
            ]
          },
          {
            type: 'callout',
            style: 'exam',
            title: '🎯 第三章练习原题坑点提醒',
            text: '看到 <code>y = 4/x⁵ - 1/x + e</code> 或 <code>+ ln 3</code> 或 <code>+ tan(π/8)</code>：<strong>e、ln 3、tan(π/8) 都是纯常数，求导直接变成 0！</strong>千万别把 e 求成 e 或把 ln 3 求成 1/3！'
          }
        ]
      },

      {
        id: 'm3',
        title: '第 3 讲：洛必达法则与导数的应用',
        summary: '覆盖第四章 PPT 与练习 PDF：7 种未定式极限、洛必达失效陷阱、单调区间/极值/凹凸性/拐点 4 步表与优化建模。',
        scoreHint: '微积分 · 第 4 章大题',
        blocks: [
          { type: 'svg', title: '三次函数单调·极值·凹凸·拐点全景图（第四章原题）', svg: SVG.derivativeCurve, caption: '一阶导 y\' 管上下升降（增减+极值），二阶导 y\'\' 管嘴巴朝向（上凸∩ / 下凸∪ + 拐点）！' },
          { type: 'heading', text: '1. 洛必达法则（未定式通杀器 + 避坑）' },
          {
            type: 'list',
            items: [
              '<strong>{{洛必达法则}}核心</strong>：仅限 <strong>0/0</strong> 或 <strong>∞/∞</strong> 型，分子、分母<strong>各自求导</strong>（不是商的求导法则！），求完导先代入试一次，仍是 0/0 或 ∞/∞ 才继续求导。',
              '<strong>三大变形口诀</strong>：<strong>0·∞</strong> 把简单项翻到分母（如 √x·lnx = lnx / x^(-1/2) → 0）；<strong>∞-∞</strong> 先通分变 0/0（如 1/x - 1/(eˣ-1) → 1/2）；<strong>1^∞ / 0⁰ / ∞⁰</strong> 全改写成 e^(v·ln u)，先算指数再套回 e！',
              '<strong>失效经典坑题（第四章填空 2）</strong>：lim(x→∞) (sin x - x)/(sin x + 2x) <strong>不能用洛必达</strong>（求导后 cos x 振荡无极限），上下同除以 x 秒出答案 <strong>-1/2</strong>！'
            ]
          },
          { type: 'heading', text: '2. 单调性、极值、凹凸性与拐点（答题 4 步表）' },
          {
            type: 'list',
            items: [
              '<strong>罗尔定理 & {{拉格朗日中值定理}}（3 步模板）</strong>：在<strong>闭区间 [a,b] 连续</strong>、<strong>开区间 (a,b) 可导</strong> ⇒ 存在 ξ∈(a,b) 使 <strong>f(b) - f(a) = f\'(ξ)(b - a)</strong>（若还满足 f(a)=f(b) 即罗尔定理 f\'(ξ)=0）。求 ξ 题解出根后务必舍去不在 (a,b) 内的增根！',
              '<strong>一阶导 y\' 找{{驻点}}与{{极值}}</strong>：令 y\'=0 找驻点。y\'>0 单调增，y\'<0 单调减；左增右减为<strong>极大值</strong>，左减右增为<strong>极小值</strong>。<strong>单调区间分立两段之间必须写「和」或逗号，严禁用 ∪！</strong>',
              '<strong>第二充分条件（第四章单选 3）</strong>：若 f\'(x₀)=0 且 f\'\'(x₀) ≠ 0（即 |f\'\'(x₀)| > 0），则必取极值（f\'\'<0 极大，f\'\'>0 极小）。只知道 f\'(x₀)=0 不能断定是极值（反例：y=x³ 在 0 点）。',
              '<strong>二阶导 y\'\' 找凹凸与{{拐点}}</strong>：y\'\'<0 上凸（∩），y\'\'>0 下凸（∪）；二阶导变号的点是拐点，<strong>拐点必须写坐标 (x₀, y₀)</strong>！',
              '<strong>闭区间最值与优化建模</strong>：闭区间 [a,b] 最值 = 比较所有驻点、不可导点与端点 a,b 的函数值取最大/最小。应用题（如追击问题 D(t)=5t²-15t+16.25）若区间内唯一驻点 t=1.5，直接就是最值点！'
            ]
          }
        ]
      },

      {
        id: 'm4',
        title: '第 4 讲：不定积分与定积分四大解法',
        summary: '覆盖第五章 PPT、定积分 PPT 与练习 PDF：基本积分表、凑微分、第二换元去根号、反对幂指三分部积分、牛顿-莱布尼茨公式。',
        scoreHint: '微积分 · 第 5 章拉分',
        blocks: [
          { type: 'svg', title: '不定积分 & 定积分四大解法与几何意义全景', svg: SVG.integralMethods, caption: '不定积分结果永远别忘加「+ C」；定积分结果是一个具体数字，换元必换限！' },
          { type: 'heading', text: '1. 原函数与必背基本积分表' },
          {
            type: 'text',
            text: '{{原函数}}就是求导的逆过程：若 F\'(x) = f(x)，则 ∫f(x)dx = F(x) + C。重要性质：[∫f(x)dx]\' = f(x)（先积后导直接还原！）。'
          },
          {
            type: 'table',
            headers: ['被积式', '积分结果（别忘 +C）', '高频凑微分变形'],
            rows: [
              ['∫ x^μ dx (μ≠-1)', 'x^(μ+1)/(μ+1) + C', 'dx / √x = 2 d(√x)'],
              ['∫ (1/x) dx', 'ln|x| + C', '(1/x)dx = d(ln x)'],
              ['∫ e^x dx  /  ∫ a^x dx', 'e^x + C  /  a^x/ln a + C', 'e^x dx = d(e^x)'],
              ['∫ 1/(a²+x²) dx', '(1/a) arctan(x/a) + C', '∫ 1/(e^x+e^(-x))dx → 分子分母同乘 e^x'],
              ['∫ 1/√(a²-x²) dx', 'arcsin(x/a) + C', 'dx/√(1-x²) = d(arcsin x)']
            ]
          },
          { type: 'heading', text: '2. 三大核心积分技巧（覆盖第五章 20 题）' },
          {
            type: 'list',
            items: [
              '<strong>互逆与线性神口诀</strong>：「<strong>看最后运算</strong>」（最后求导无 dx 无 C；最后求微带 dx 无 C；最后积分带 +C）；「<strong>加减可拆，乘除不可拆，常数随便跑</strong>」；常用拓展：∫ 1/(x²-a²)dx = (1/2a)ln|(x-a)/(x+a)|+C，∫ tan x dx = -ln|cos x|+C；三角降幂：<strong>sin²x=(1-cos 2x)/2</strong>、<strong>cos²x=(1+cos 2x)/2</strong>。',
              '<strong>{{凑微分}}（第一类换元，口诀「x 换 u，前除 u\'」）</strong>：瞄准表达式里“某块”和“它的导数”成对出现！例：∫ (1/x²)e^(-1/x)dx = ∫ e^(-1/x) d(-1/x) = e^(-1/x) + C；∫ (x+x³)/(1+x⁴)dx 拆两项分别凑 d(x²) 和 d(1+x⁴)。',
              '<strong>{{第二换元法}}（专治根号）</strong>：单个根号 √(3-2x) 直接令 t=√(3-2x)；不同次根号 √x 与 ∛x² 令 x=t⁶（最小公倍数）；√(a²-x²) 令 x=a·sin t；√(a²+x²) 令 x=a·tan t。算完不定积分记得回代 x！',
              '<strong>{{分部积分法}}</strong>：∫u dv = uv - ∫v du。选 u 必背 5 字神口诀<strong>「反 · 对 · 幂 · 指 · 三」</strong>（反三角 > 对数 > 幂函数 > 指数 > 三角）：排前面的当 u 留外面，排后面的进 d 里面！指数×三角连分部两次移项解方程 I。'
            ]
          },
          {
            type: 'callout',
            style: 'exam',
            title: '📌 定积分 3 铁律 + 变限积分 + 广义积分 + 面积/旋转体体积（期末大题全涵盖）',
            text: '① <strong>{{牛顿-莱布尼茨公式}}</strong>：∫ₐᵇ f(x)dx = F(b) - F(a)（无 +C）；<strong>换元必换限，配元不换限</strong>；对称区间 [-a, a] <strong>「奇零偶倍」</strong>（复合奇偶口诀：<strong>内偶则偶，内奇看外</strong>）。<br>② <strong>{{变限积分}}求导终极公式</strong>：<code>d/dx ∫_{φ(x)}^{ψ(x)} f(t)dt = f(ψ(x))·ψ\'(x) − f(φ(x))·φ\'(x)</code>（代入上限×上限导 − 代入下限×下限导）。<br>③ <strong>{{广义积分}}黄金 p/q 判别</strong>：无穷限 ∫ₐ⁺∞ dx/xᵖ → <strong>p > 1 收敛</strong>；瑕积分 ∫₀ᵃ dx/x^q → <strong>q < 1 收敛</strong>！<br>④ <strong>面积与{{旋转体体积}}（「绕谁留谁」「多 π 多平方」）</strong>：X 型面积 S = ∫(y上−y下)dx，绕 x 轴体积 <strong>Vₓ = π∫(y上² − y下²)dx</strong>；Y 型面积 S = ∫(x右−x左)dy，绕 y 轴体积 <strong>Vᵧ = π∫(x右² − x左²)dy</strong>！'
          }
        ]
      },

      {
        id: 'm5',
        title: '第 5 讲：行列式的性质与按行展开降阶',
        summary: '覆盖线代第 1–3 讲 PPT、练习册第一章与模拟卷一/二大题（17 分）：逆序数、5 大性质、4 阶消零展开与余子式避坑。',
        scoreHint: '线代 · 模拟卷 17 分',
        blocks: [
          { type: 'svg', title: '行列式对角线法则 + 3 步消零降阶 + 5 大性质', svg: SVG.determinantMethods, caption: '记住：行列式算出来永远是「一个数」！4 阶以上必须先用倍加消出 0，再按行/列展开降阶！' },
          { type: 'heading', text: '1. 逆序数与对角线法则' },
          {
            type: 'list',
            items: [
              '<strong>{{逆序数}} τ</strong>：从左到右，数每个数<strong>前面比它大的数有几个</strong>，全部相加！例：τ(36715284) = 0+0+0+3+2+4+0+4 = 13（奇数→负号，偶数→正号）。',
              '<strong>{{行列式}}速算</strong>：二阶 = 主对角 ad - 副对角 bc；三阶用对角线法则（3 条主正 - 3 条副负）；上/下三角与对角行列式 = <strong>主对角线连乘</strong>（只要主对角有一个 0 就必为 0）。<strong>4 阶以上严禁用对角线法则！</strong>'
            ]
          },
          { type: 'heading', text: '2. 必背 5 大性质与按行展开定理' },
          {
            type: 'list',
            items: [
              '<strong>转置不变</strong>：|Aᵀ| = |A|；<strong>互换两行（列）变号</strong>；两行（列）相同或成比例 ⇒ 行列式 = 0。',
              '<strong>公因子按行提（头号易错点）</strong>：某一行乘 k，行列式乘 1 个 k；整个 n 阶矩阵乘 k，每行都提一个 k，所以 <strong>|kA| = kⁿ|A|</strong>！（模拟卷填空 2：3 阶 |A|=-2, |B|=3 ⇒ |-2ABᵀ| = (-2)³·(-2)·3 = <strong>48</strong>）。',
              '<strong>倍加不变（消零神器）</strong>：rᵢ + k·rⱼ 不改变行列式的值！遇到 4 阶大题（模拟卷二.1），先找带 ±1 的列把同列其他数全消成 0，再按该列展开瞬间降成 3 阶！',
              '<strong>{{余子式}} Mᵢⱼ vs 代数余子式 Aᵢⱼ</strong>：<strong>Aᵢⱼ = (-1)^(i+j) · Mᵢⱼ</strong>！展开公式 D = Σ aᵢⱼ Aᵢⱼ。看到题目给的是“余子式”（练习册 P3 填空 1），一定要先补乘 (-1)^(i+j) 再相乘相加！'
            ]
          },
          {
            type: 'callout',
            style: 'analogy',
            title: '💡 特色题型一招秒：各行元素之和相等',
            text: '练习册 P2 计算 4（主对角全为 x、其余全为 a 的 n 阶行列式）：把第 2~n 列全部加到第 1 列 → 第 1 列全变成 <code>x+(n-1)a</code> 提出来 → 第 1 列全变 1 → 用第 1 行往下消成上三角 → 答案 <strong>[x+(n-1)a](x-a)^(n-1)</strong>！'
          }
        ]
      },

      {
        id: 'm6',
        title: '第 6 讲：矩阵运算、逆矩阵与初等行变换',
        summary: '覆盖线代第 4–8 讲 PPT、练习册第二章与模拟卷三大题+六.1（28 分）：乘法规则、A* 公式、多项式求逆与 (A|E) 初等行变换。',
        scoreHint: '线代 · 模拟卷 28 分',
        blocks: [
          { type: 'svg', title: '矩阵乘法拼图 + A* 公式 + 初等行变换万能模板', svg: SVG.matrixTransform, caption: '初等行变换是线代第一神技：求逆矩阵、解矩阵方程、求秩、解方程组全靠它！' },
          { type: 'heading', text: '1. 矩阵运算 4 条红线（选择题常坑）' },
          {
            type: 'list',
            items: [
              '<strong>{{矩阵}}乘法维数</strong>：A(m×s)·B(s×n) = C(m×n)（中间相等才能乘，结果取两头）。<strong>乘法没有交换律（AB ≠ BA）</strong>，也没有消去律（AB = O 不能推出 A = O 或 B = O）。',
              '<strong>穿脱倒序原则</strong>：(AB)ᵀ = BᵀAᵀ，(AB)⁻¹ = B⁻¹A⁻¹，(ABC)⁻¹ = C⁻¹B⁻¹A⁻¹。且 ABC = E ⇒ 轮换得 BCA = E、CAB = E！',
              '<strong>秩 1 矩阵高次幂（练习册 P5 母题）</strong>：若 A = αᵀβ，令数 k = β αᵀ，则 <strong>Aⁿ = k^(n-1)·A</strong>！不用傻算矩阵连乘！',
              '<strong>{{单位矩阵}} E 与{{分块矩阵}}</strong>：AE = EA = A（像数字 1）；分块对角阵求逆直接各对角子块分别求逆，二阶矩阵 [a,b; c,d] 求逆口诀：<strong>主对角互换，副对角变号，再除以 ad-bc</strong>！'
            ]
          },
          { type: 'heading', text: '2. 逆矩阵、伴随矩阵与矩阵方程（模拟卷 28 分必拿）' },
          {
            type: 'list',
            items: [
              '<strong>{{逆矩阵}}充要条件</strong>：n 阶方阵 A 可逆 ⇔ <strong>|A| ≠ 0</strong> ⇔ R(A) = n（满秩）。',
              '<strong>{{伴随矩阵}} A* 核心公式串</strong>：<strong>AA* = |A|E ⇒ A* = |A|A⁻¹</strong>；由此导出 <strong>|A⁻¹| = 1/|A|</strong>、<strong>|A*| = |A|^(n-1)</strong>！模拟卷三.2：3 阶 |A|=2，|(2A)⁻¹ + A*| = |(1/2)A⁻¹ + 2A⁻¹| = (5/2)³ · (1/2) = <strong>125/16</strong>！',
              '<strong>多项式配凑求逆（模拟卷填空 3）</strong>：已知 A² + 2A - 3E = O，求 (A + 4E)⁻¹ → 拼因式 (A+4E)(A-2E) = A²+2A-8E = -5E ⇒ (A+4E)⁻¹ = <strong>-(1/5)(A - 2E)</strong>！',
              '<strong>{{初等行变换}}一步到位模板</strong>：求 A⁻¹ 对 (A | E) 只作行变换化成 (E | A⁻¹)；解矩阵方程 AB = A + 2B（<strong>模拟卷六.1 原题 = 练习册原题！</strong>）先移项成 (A-2E)B = A，对 (A-2E | A) 只作行变换化成 (E | B) 直接出答案！'
            ]
          },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 绝不能混用列变换！',
            text: '用 (A | E) 求逆或用 (A-2E | A) 解矩阵方程时，<strong>自始至终只能作初等行变换</strong>，绝不能夹杂任何一招列变换，否则结果全错！若左边出现全零行，说明 |A|=0，直接写「矩阵不可逆」。'
          }
        ]
      },

      {
        id: 'm7',
        title: '第 7 讲：矩阵的秩、向量组相关性与极大无关组',
        summary: '覆盖线代第 9、11、12 讲 PPT 与模拟卷四、五大题（34 分重头戏！）：含参求秩、线性相关判定/证明、行最简形一键求极大无关组。',
        scoreHint: '线代 · 模拟卷 34 分',
        blocks: [
          { type: 'svg', title: '向量组相关性 + 行最简形一键求极大无关组图', svg: SVG.vectorRank, caption: '模拟卷第四、五大题合计 34 分，全靠这一张图的逻辑通杀！' },
          { type: 'heading', text: '1. 矩阵的秩 R(A) 与含参求秩（模拟卷五.1）' },
          {
            type: 'list',
            items: [
              '<strong>{{矩阵的秩}} R(A)</strong>：用初等行变换把 A 化成<strong>{{行阶梯形}}</strong>，数<strong>非零行的行数</strong>就是 R(A)（初等变换不改变矩阵的秩）。',
              '<strong>含参求秩套路（模拟卷五.1 原题）</strong>：把矩阵作行变换消成上阶梯形，盯着最后一行含参数 λ, μ 的项！例如化出第 3 行为 <code>(0, 5-λ, μ-1, 0)</code>：当 5-λ=0 且 μ-1=0（即 λ=5 且 μ=1）时整行为 0，R(A)=2；否则 R(A)=3！'
            ]
          },
          { type: 'heading', text: '2. 向量组线性相关与无关（模拟卷四大题 16 分）' },
          {
            type: 'list',
            items: [
              '<strong>大白话本质</strong>：{{线性相关}} = 组里至少有一个多余向量可由其余向量{{线性组合}}凑出来；<strong>线性无关</strong> = 个个独当一面，只有全零系数 k₁=…=kₛ=0 才能凑出 0。',
              '<strong>4 条秒杀判定</strong>：① <strong>n 个 n 维向量</strong>直接算方阵行列式：<strong>|A|=0 ⇔ 相关，|A|≠0 ⇔ 无关</strong>（模拟卷四.1 求 t 秒杀）；② 一般 s 个向量：R(A)<s ⇔ 相关，R(A)=s ⇔ 无关；③ 含零向量 / 两向量成比例 / <strong>个数 > 维数</strong>必相关；④ 部分相关 ⇒ 整体相关；整体无关 ⇒ 部分无关！',
              '<strong>证明题万能 4 行模板（模拟卷四.2）</strong>：已知 α₁,α₂,α₃ 无关，证 β₁,β₂,β₃ 无关 → ① 设 k₁β₁+k₂β₂+k₃β₃ = 0；② 代入展开按 α₁,α₂,α₃ 合并系数；③ 由 α 无关得系数全为 0 的齐次方程组；④ 算出系数行列式 |C| ≠ 0 ⇒ 仅有零解 k₁=k₂=k₃=0 ⇒ β 无关！'
            ]
          },
          { type: 'heading', text: '3. 极大线性无关组与线性表示（模拟卷五.2 必考 9 分）' },
          {
            type: 'callout',
            style: 'exam',
            title: '🏆 3 步零失误照抄模板（只作初等行变换！）',
            text: '① 把所有列向量按列排成矩阵 A = (α₁, α₂, …, αₛ)；<br>② <strong>只作初等行变换</strong>化为<strong>行最简形</strong>（主元全为 1，主元所在列其余全为 0）；<br>③ 一眼读出 3 个答案：非零行数 = <strong>秩 r</strong>；主元所在的列 = <strong>{{极大线性无关组}}</strong>；非主元列里的数字直接当系数，照抄就是其余向量的线性表示！（模拟卷五.2 直接读出 α₄ = α₁+3α₂-α₃，α₅ = -α₂+α₃！）'
          }
        ]
      },

      {
        id: 'm8',
        title: '第 8 讲：线性方程组解的判定与通解组装',
        summary: '覆盖线代第 10、13 讲 PPT、练习册第二章习题五/第三章习题四与模拟卷压轴大题（18 分）：判解决策树、基础解系与含参通解。',
        scoreHint: '线代 · 模拟卷 18 分',
        blocks: [
          { type: 'svg', title: '线性方程组解的判定决策树 & 通解组装公式', svg: SVG.linearSystemTree, caption: '牢记三个比较：R(A) 和 R(Ā) 比有没有解，再和未知数个数 n 比唯一解还是无穷多解！' },
          { type: 'heading', text: '1. 齐次与非齐次方程组解的判定（选择/填空必考）' },
          {
            type: 'table',
            headers: ['方程类型', '秩的条件', '解的情况', '方阵 / 考试秒杀点'],
            rows: [
              ['{{齐次线性方程组}} AX = O', 'R(A) = n', '仅有零解', '方阵等价：|A| ≠ 0（永不无解！）'],
              ['齐次 AX = O', 'R(A) = r < n', '有非零解（无穷多解）', '方阵 |A| = 0；{{基础解系}}含 s = n - r 个解'],
              ['非齐次 AX = b', 'R(A) < R(Ā)', '无解', '阶梯形出现矛盾行 (0 … 0 | c≠0)'],
              ['非齐次 AX = b', 'R(A) = R(Ā) = n', '有唯一解', '方阵 |A| ≠ 0（唯一解可用逆矩阵或消元）'],
              ['非齐次 AX = b', 'R(A) = R(Ā) = r < n', '有无穷多解', '通解 = 特解 η* + 齐次通解（含 n-r 个 k）']
            ]
          },
          { type: 'heading', text: '2. 含参方程组求解与通解组装 4 步法（模拟卷六.2 压轴 9 分）' },
          {
            type: 'list',
            items: [
              '<strong>第 1 步</strong>：写出{{增广矩阵}} Ā = (A | b)，<strong>只作初等行变换</strong>化为行阶梯形。',
              '<strong>第 2 步（含参讨论）</strong>：盯住最后一行！若左边全 0、右边 ≠ 0 ⇒ 无解；若整行全 0 ⇒ R(A)=R(Ā)<n 有无穷多解；若左右均非零 ⇒ 唯一解。（模拟卷六.2：最后一行 [0, 0, -(λ+3)(λ-2) | 2-λ] ⇒ λ=2 时无穷多解，λ=-3 时无解）。',
              '<strong>第 3 步</strong>：把确定好的参数代回，继续化为<strong>行最简形</strong>，找出非主元列对应的<strong>自由未知量</strong>（共 n-r 个）。',
              '<strong>第 4 步（一键读出{{非齐次通解}}）</strong>：自由未知量全取 0 读出<strong>特解 η*</strong>；把右端列改成 0，自由未知量轮流取 (1,0…)、(0,1…) 读出齐次<strong>基础解系 ξ₁,…,ξ_{n-r}</strong>；最后拼成 <strong>X = η* + k₁ξ₁ + … (k₁,… ∈ R)</strong>！'
            ]
          },
          {
            type: 'callout',
            style: 'analogy',
            title: '🔥 高频选择秒杀技巧（练习册 P15 选 2）',
            text: '非齐次方程组任意两个解相减（如 <code>α₂ - α₁</code>，或 <code>α₂ + α₃ - 2α₁</code>）一定是对应<strong>齐次方程组 AX = O 的解</strong>！如果题目告诉你 R(A) = n - 1（基础解系只有 1 个向量），只要凑出一个非零的齐次解，乘上任意常数 C 加上任意一个特解就是通解！'
          }
        ]
      }
    ],

    // ================= 10 大必背公式与解题模板（支持 [[...]] 挖空背诵） =================
    essays: [
      {
        id: 'me1',
        title: '模板 1：等价无穷小替换表与两大重要极限',
        mnemonic: '口诀：乘除敢换加减慎，1减余弦半方狠；1的无穷次方，底数减 1 乘指数！',
        answer: '当 □ → 0 时：sin□ ~ tan□ ~ arcsin□ ~ arctan□ ~ ln(1+□) ~ e^□ - 1 ~ [[□]]；最常考的 1 - cos□ ~ [[(1/2)□²]]；(1+□)^α - 1 ~ [[α□]]。第一重要极限：lim(□→0) (sin□)/□ = [[1]]；第二重要极限（1^∞ 型万能公式）：lim (1+□)^△ = [[e^(lim □·△)]]。',
        scoringTip: '注意等价无穷小只用于整体乘除因子，加减项不能随意替换！'
      },
      {
        id: 'me2',
        title: '模板 2：间断点 4 小类判断 & 零点定理证明框架',
        mnemonic: '口诀：左右都在第一类（等可去、不等跳）；缺一就是第二类（无穷或振荡）；零点证明异号收尾！',
        answer: '间断点分类：左右极限都存在属于[[第一类间断点]]（左=右为[[可去间断点]]，左≠右为[[跳跃间断点]]）；至少一侧不存在属于[[第二类间断点]]（趋于∞为无穷间断点，如 cos(1/x) 为[[振荡间断点]]）。证明方程在 (a,b) 有根：构造 f(x) 说明在 [[闭区间 [a,b] 连续]]，验证 [[f(a)·f(b) < 0]]，由[[零点定理]]得证。',
        scoringTip: '证明题千万别漏写「在闭区间 [a,b] 上连续」这句话，阅卷必查！'
      },
      {
        id: 'me3',
        title: '模板 3：导数关系链、切线法线与隐函数/对数求导',
        mnemonic: '口诀：可导可微必连续，连续未必能求导；隐函数遇 y 乘 y\'，幂指连乘先取 ln！',
        answer: '概念关系：可导 ⇔ [[可微]] ⇒ [[必连续]]（反例：y=|x| 在 x=0 连续但[[不可导]]）。切线方程：y - y₀ = [[f\'(x₀)(x - x₀)]]；法线斜率为 [[-1/f\'(x₀)]]。隐函数求导：两边对 x 求导，遇 y 必乘 [[y\']]。对数求导（治 u(x)^v(x)）：两边取 [[ln]] 再求导得 y\'/y，最后乘回 [[原函数 y]]。',
        scoringTip: '切记 e、ln 3、tan(π/8) 均为常数，求导直接得 0！'
      },
      {
        id: 'me4',
        title: '模板 4：单调性、极值、凹凸性与拐点判定表',
        mnemonic: '口诀：一导正增负减找极值，二导正凹负凸找拐点，拐点一定写坐标！',
        answer: '单调与极值：y\'>0 单调[[递增]]，y\'<0 单调[[递减]]；极值第二充分条件：若 f\'(x₀)=0 且 [[f\'\'(x₀) < 0]] 取极大值，若 [[f\'\'(x₀) > 0]] 取极小值。凹凸与拐点：y\'\'<0 为[[上凸(∩)]]，y\'\'>0 为[[下凸(∪)]]；y\'\' 左右变号的点是[[拐点]]，结果必须写成[[坐标 (x₀, f(x₀))]]。',
        scoringTip: '闭区间 [a,b] 求最值只需比驻点、不可导点与端点值大小，不用判极值！'
      },
      {
        id: 'me5',
        title: '模板 5：分部积分「反对幂指三」与定积分 3 铁律',
        mnemonic: '口诀：反对幂指三排前当 u；定积分换元必换限，配元不换限，对称区间奇零偶倍！',
        answer: '分部积分公式：∫u dv = [[uv - ∫v du]]，选 u 优先级从高到低为：[[反三角 > 对数 > 幂函数 > 指数 > 三角]]。定积分牛顿—莱布尼茨公式：∫ₐᵇ f(x)dx = [[F(b) - F(a)]]（无 +C）。换元规则：[[换元必换限，配元不换限]]；对称区间 [-a,a] 上奇函数积分为 [[0]]，偶函数等于 [[2∫₀ᵃ f(x)dx]]。',
        scoringTip: '不定积分结尾漏写「+ C」一次扣 1–2 分，动笔先提醒自己！'
      },
      {
        id: 'me6',
        title: '模板 6：行列式 5 大性质与余子式/代数余子式',
        mnemonic: '口诀：转置不变换号翻，倍加消零最保险；|kA| 要提 k 的 n 次方，余子式变代数补符号！',
        answer: '行列式性质：|Aᵀ| = [[|A|]]；互换两行（列）行列式[[变号]]；某行 k 倍加到另一行值[[不变]]；两行相同或成比例值为 [[0]]；整个 n 阶矩阵提公因子得 |kA| = [[kⁿ|A|]]；乘积公式 |AB| = [[|A|·|B|]]。代数余子式与余子式关系：Aᵢⱼ = [[(-1)^(i+j)·Mᵢⱼ]]。',
        scoringTip: '模拟卷填空 2 必考 |kABᵀ| = kⁿ|A||B|，看清阶数 n 是 3 还是 4！'
      },
      {
        id: 'me7',
        title: '模板 7：伴随矩阵 A*、逆矩阵公式与初等变换求逆',
        mnemonic: '口诀：A 乘 A 星等于模 E，逆阵行列式取倒数，伴随行列式 n 减 1 次方！',
        answer: 'n 阶方阵 A 可逆 ⇔ [[|A| ≠ 0]] ⇔ R(A) = [[n]]。核心恒等式：AA* = A*A = [[|A|E]]，从而 A* = [[|A|A⁻¹]]，|A⁻¹| = [[1/|A|]]，|A*| = [[|A|^(n-1)]]。穿脱法则：(AB)⁻¹ = [[B⁻¹A⁻¹]]。初等变换求逆：对 (A | E) 仅作[[初等行变换]]化为 [[(E | A⁻¹)]]。',
        scoringTip: '解 AB = A + 2B 直接移项成 (A-2E)B = A，对 (A-2E | A) 作初等行变换一步出 B！'
      },
      {
        id: 'me8',
        title: '模板 8：向量组线性相关/无关判定与证明模板',
        mnemonic: '口诀：方阵看行列式 0 相关；一般看秩小于个数；证明先设线性组合为 0，证系数行列式非零！',
        answer: '判定：n 个 n 维向量线性相关 ⇔ 系数行列式 [[|A| = 0]]；s 个向量线性相关 ⇔ 秩 [[R(A) < s]]。必相关秒杀：含[[零向量]]、两向量分量[[成比例]]、向量个数[[大于维数]]。证明 β₁,β₂,β₃ 线性无关：设 [[k₁β₁+k₂β₂+k₃β₃ = 0]]，展开按 α 合并，由 α 线性无关列方程组，证系数行列式 [[|C| ≠ 0]] 推出 [[k₁=k₂=k₃=0]]。',
        scoringTip: '模拟卷第四大题 16 分（1 题求参数 t + 1 题固定模板证明），一字不差套模板稳拿满分！'
      },
      {
        id: 'me9',
        title: '模板 9：行最简形一步求秩、极大无关组与线性表示',
        mnemonic: '口诀：按列排阵只行变，化到行最简形三答案一眼抄！',
        answer: '步骤：① 将列向量按列排成矩阵 A = (α₁,…,αₛ)；② 仅作[[初等行变换]]化为[[行最简形]]；③ 读结果：非零行的行数就是[[向量组的秩 r]]；每个主元 1 所在的列对应原向量构成一个[[极大线性无关组]]；其余非主元列中的数字直接作为系数，即为其余向量的[[线性表示]]。',
        scoringTip: '切忌作列变换！列变换会打乱原向量之间的线性表示系数！'
      },
      {
        id: 'me10',
        title: '模板 10：线性方程组解的判定与非齐次通解拼装',
        mnemonic: '口诀：先比 R(A) 和 R(Ā) 判有没有解，再比 n 判唯一还是无穷；通解 = 特解 + 基础解系线性组合！',
        answer: '非齐次 AX=b：[[R(A) < R(Ā)]] 时无解；[[R(A) = R(Ā) = n]] 时有唯一解；[[R(A) = R(Ā) = r < n]] 时有无穷多解。齐次 AX=O 有非零解 ⇔ R(A) < n（方阵 [[|A| = 0]]），基础解系含 [[n - r]] 个解向量。非齐次通解结构：X = [[η* + k₁ξ₁ + … + k_{n-r}ξ_{n-r}]]（其中 η* 为非齐次特解，ξ 为齐次基础解系，[[k 为任意常数]]）。',
        scoringTip: '通解末尾一定写明「k 为任意常数（k ∈ R）」，且化完行最简形后记得代回原方程口算检验！'
      }
    ],

    // ================= 考前 5 分钟速记小抄 =================
    cheatsheet: [
      {
        title: '⚡ 1. 微积分必背等价无穷小 & 重要极限（考前 30 秒过一遍）',
        html: '<div class="table-wrap"><table><thead><tr><th>表达式（□→0）</th><th>等价替换</th><th>常见真题变形</th></tr></thead><tbody>' +
          '<tr><td>sin□, tan□, arcsin□, arctan□</td><td><strong>□</strong></td><td>sin 2x ~ 2x，tan(x²) ~ x²</td></tr>' +
          '<tr><td>e^□ - 1，ln(1+□)</td><td><strong>□</strong></td><td>e^(3x²)-1 ~ 3x²，ln(1-5x) ~ -5x</td></tr>' +
          '<tr><td>1 - cos□</td><td><strong>(1/2)□²</strong></td><td>1 - cos 6x ~ 18x²；cos x - 1 ~ -(1/2)x²</td></tr>' +
          '<tr><td>(1 + □)^α - 1</td><td><strong>α□</strong></td><td>√(1+x²) - 1 ~ (1/2)x²</td></tr>' +
          '<tr><td>1^∞ 型：(1 + □)^△</td><td><strong>e^(lim □·△)</strong></td><td>(1 - x/2)^(1/x) → e^(-1/2)；((x+1)/(x-1))^x → e²</td></tr>' +
          '</tbody></table></div>'
      },
      {
        title: '⚡ 2. 求导与积分黄金口诀对照',
        html: '<ul style="margin:6px 0 0;padding-left:18px;line-height:1.85;">' +
          '<li><strong>常考常数导数为 0</strong>：e\' = 0，(ln 3)\' = 0，(tan π/8)\' = 0！</li>' +
          '<li><strong>常用凑微分</strong>：(1/x²)dx = -d(1/x)；(1/x)dx = d(ln x)；dx/√(1-x²) = d(arcsin x)；dx/(1+x²) = d(arctan x)。</li>' +
          '<li><strong>第二换元去根号</strong>：√(a²-x²) 令 x=a·sin t；√(a²+x²) 令 x=a·tan t；不同次根号取最小公倍数（如 x=t⁶）。</li>' +
          '<li><strong>分部积分选 u</strong>：<strong>反 · 对 · 幂 · 指 · 三</strong>（排前面当 u，排后面进 d）。</li>' +
          '<li><strong>定积分三铁律</strong>：牛顿—莱布尼茨 F(b)-F(a)；<strong>换元必换限，配元不换限</strong>；对称区间 [-a,a] <strong>奇零偶倍</strong>。</li>' +
          '</ul>'
      },
      {
        title: '⚡ 3. 线性代数核心公式一网打尽（模拟卷 100 分浓缩）',
        html: '<div class="table-wrap"><table><thead><tr><th>考点</th><th>必背公式 / 结论</th><th>模拟卷对应题</th></tr></thead><tbody>' +
          '<tr><td>行列式数乘</td><td><strong>|kA| = kⁿ|A|</strong>，|AB| = |A||B|，|Aᵀ| = |A|</td><td>填空 2：|-2ABᵀ| = 48</td></tr>' +
          '<tr><td>伴随与逆阵</td><td><strong>A* = |A|A⁻¹</strong>，|A⁻¹| = 1/|A|，|A*| = |A|^(n-1)</td><td>三大题 2：|(2A)⁻¹+A*| = 125/16</td></tr>' +
          '<tr><td>多项式求逆</td><td>由 A²+2A-3E=O 凑 (A+4E)(A-2E)=-5E</td><td>填空 3：-(1/5)(A-2E)</td></tr>' +
          '<tr><td>初等行变换</td><td>(A|E)→(E|A⁻¹)；(A-2E|A)→(E|B)</td><td>三大题 1 & 六大题 1</td></tr>' +
          '<tr><td>向量相关性</td><td>n 个 n 维相关 ⇔ |A|=0；一般相关 ⇔ R(A)&lt;s</td><td>四大题 1（t=5）& 2（证明）</td></tr>' +
          '<tr><td>极大无关组</td><td>列向量排矩阵 → 行最简形 → 读秩、主元列与系数</td><td>五大题 2（9 分）</td></tr>' +
          '<tr><td>方程组通解</td><td>齐次基础解系 s = <strong>n - r</strong>；非齐次 X = η* + k₁ξ₁ + …</td><td>填空 5/6 & 六大题 2（λ=2）</td></tr>' +
          '</tbody></table></div>'
      },
      {
        title: '⚡ 4. 考前 30 秒防扣分红线 & 笔记高频笔误勘误',
        html: '<ul style="margin:6px 0 0;padding-left:18px;line-height:1.85;">' +
          '<li><strong>不定积分漏写 + C / ln 漏绝对值</strong>：不定积分末尾必带 <code>+ C</code>、<code>ln|x|</code> 带绝对值、幂积分条件 <code>μ≠-1</code>；定积分是数绝不带 <code>+ C</code>！</li>' +
          '<li><strong>等价无穷小防笔误</strong>：<code>aˣ - 1 ~ x·ln a</code>（不是 ln x）；<code>x - ln(1+x) ~ x²/2</code>（是 2 次方不是 3 次方）；<code>tan 30° = √3/3</code>！</li>' +
          '<li><strong>微积分格式红线</strong>：单调区间分立两段写「和」严禁用 <code>∪</code>；拐点必写坐标 <code>(x₀, y₀)</code>；参数方程二阶导别忘再除以 <code>x\'ₜ</code>！</li>' +
          '<li><strong>广义积分 & 旋转体</strong>：无穷限 <code>p &gt; 1</code> 收敛，瑕积分 <code>q &lt; 1</code> 收敛；体积口诀「绕谁留谁，多 π 多平方」！</li>' +
          '<li><strong>线代 3 红线</strong>：<code>|kA| = kⁿ|A|</code> 别漏 n 次方；余子式 <code>Mᵢⱼ</code> 补乘 <code>(-1)^(i+j)</code>；求逆/极大无关组/解方程组全程<strong>只作初等行变换</strong>，通解别漏 <code>k ∈ R</code>！</li>' +
          '</ul>'
      }
    ],

    // 词典、90 道真题与参考卷选择题、20 道参考套卷计算大题由 courses/math-2026-bank.js 注入
    glossary: [],
    quizzes: [],
    calcQuestions: [],

    // ================= 考前 10 分钟速览卡（支持挖空自测） =================
    last10Min: {
      bannerTitle: '高数 & 线代考前 10 分钟速览',
      bannerSub: '等价无穷小 · 导数与微分 · 积分与广义积分 · 线代 4 大核心结论',
      hintPrefix: '考点信号：',
      title: '高等数学考前 10 分钟极速冲刺',
      subtitle: '轻点「遮盖自测」逐个抽背最易丢分公式与红线，考前扫两遍稳拿基础分！',
      sections: [
        {
          badge: '微积分 · 极限与连续',
          tone: 'warn',
          title: '一、等价无穷小与两大重要极限（乘除敢换，加减严禁乱换！）',
          items: [
            { tag: '一阶等价 (□→0)', text: 'sin□、tan□、arcsin□、arctan□、ln(1+□)、e^□ - 1 都等价于 [[□]]。' },
            { tag: '二三阶高频', text: '1 - cos□ ~ [[(1/2)□²]]；(1+□)^α - 1 ~ [[α□]]；a^□ - 1 ~ [[□·ln a]]；□ - ln(1+□) ~ [[(1/2)□²]]。' },
            { tag: '1^∞ 型秒杀', text: '第二重要极限万能口诀「底数减 1 乘指数」：lim (1+□)^△ = [[e^(lim □·△)]]。' },
            { tag: '间断点分类', text: '左右极限都存在是第一类（相等=[[可去]]，不等=[[跳跃]]）；至少一侧不存在是第二类（[[无穷]] / 振荡）。' }
          ]
        },
        {
          badge: '微积分 · 导数与应用',
          tone: 'accent',
          title: '二、求导红线、参数二阶导与拐点格式',
          items: [
            { tag: '常数导数坑', text: 'e、ln 3、tan(π/8) 都是纯常数，求导全部等于 [[0]]！' },
            { tag: '参数二阶导', text: 'dy/dx = y\'ₜ / x\'ₜ；二阶导千万别漏再除以 x\'ₜ：d²y/dx² = [[(dy/dx)\'ₜ / x\'ₜ]]。' },
            { tag: '极值与拐点', text: 'f\'(x₀)=0 且 f\'\'(x₀)<0 取[[极大值]]，f\'\'(x₀)>0 取[[极小值]]；拐点必须写成[[坐标 (x₀, f(x₀))]]。' }
          ]
        },
        {
          badge: '微积分 · 积分与体积',
          tone: 'ok',
          title: '三、四大积分法与定积分防扣分铁律',
          items: [
            { tag: '分部积分选 u', text: '按五字优先级排前面的当 u：[[反 · 对 · 幂 · 指 · 三]]。' },
            { tag: '定积分铁律', text: '[[换元必换限，配元不换限]]；对称区间 [-a, a] 遵守[[奇零偶倍]]；不定积分绝不漏 [[+ C]]！' },
            { tag: '变限与广义', text: '变限积分求导 = [[代入上限×上限导 − 代入下限×下限导]]；无穷限 p[[>1]] 收敛，瑕积分 q[[<1]] 收敛。' }
          ]
        },
        {
          badge: '线代 · 行列式矩阵方程组',
          tone: 'danger',
          title: '四、线代期末模拟卷必拿核心公式',
          items: [
            { tag: '行列式与伴随', text: 'n 阶提系数 |kA| = [[kⁿ|A|]]；伴随矩阵 A* = [[|A|A⁻¹]]，|A*| = [[|A|^(n-1)]]。' },
            { tag: '初等行变换', text: '求逆 (A|E)→(E|A⁻¹)、解 AB=A+2B 对 (A-2E|A)→(E|B) 全程[[只能作初等行变换]]。' },
            { tag: '方程组通解', text: '齐次基础解系个数 s = [[n - r]]；非齐次通解 X = [[特解 η* + 齐次通解]]（末尾别忘写 [[k ∈ R]]）。' }
          ]
        }
      ]
    }
  });
})();
