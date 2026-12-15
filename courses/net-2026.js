/**
 * 计算机网络及应用（26级数据专升本 · 期末速通课程包）
 * 第一部分：课程概览、4天冲刺路线、7大零基础保姆级精讲（含定制高清SVG图解）、6大必背简答、考前速记小抄
 */
(function () {
  'use strict';

  // ================= 定制高清矢量图解库（纯 SVG，手机放大不糊，适配深浅模式） =================
  var SVG = {
    topology: `<svg viewBox="0 0 600 205" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="184" height="188" rx="12" fill="var(--surface)" stroke="var(--border)" stroke-width="1.5"/>
      <text x="100" y="32" text-anchor="middle" font-size="14" font-weight="800" fill="var(--primary)">总线型 (Bus)</text>
      <line x1="26" y1="108" x2="174" y2="108" stroke="var(--primary)" stroke-width="5" stroke-linecap="round"/>
      <line x1="50" y1="74" x2="50" y2="108" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="100" y1="74" x2="100" y2="108" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="150" y1="74" x2="150" y2="108" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="75" y1="108" x2="75" y2="140" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="125" y1="108" x2="125" y2="140" stroke="var(--text-muted)" stroke-width="2"/>
      <circle cx="50" cy="66" r="10" fill="#3B82F6"/><circle cx="100" cy="66" r="10" fill="#3B82F6"/><circle cx="150" cy="66" r="10" fill="#3B82F6"/>
      <circle cx="75" cy="148" r="10" fill="#3B82F6"/><circle cx="125" cy="148" r="10" fill="#3B82F6"/>
      <text x="100" y="182" text-anchor="middle" font-size="11.5" fill="var(--text-muted)">共享同一条公共信道</text>

      <rect x="208" y="8" width="184" height="188" rx="12" fill="var(--surface)" stroke="var(--border)" stroke-width="1.5"/>
      <text x="300" y="32" text-anchor="middle" font-size="14" font-weight="800" fill="var(--success)">星型 (Star·最常用)</text>
      <line x1="300" y1="105" x2="250" y2="68" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="300" y1="105" x2="350" y2="68" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="300" y1="105" x2="245" y2="142" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="300" y1="105" x2="355" y2="142" stroke="var(--text-muted)" stroke-width="2"/>
      <line x1="300" y1="105" x2="300" y2="54" stroke="var(--text-muted)" stroke-width="2"/>
      <rect x="282" y="90" width="36" height="30" rx="7" fill="#059669"/>
      <text x="300" y="109" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">中心</text>
      <circle cx="250" cy="68" r="9" fill="#10B981"/><circle cx="350" cy="68" r="9" fill="#10B981"/>
      <circle cx="245" cy="142" r="9" fill="#10B981"/><circle cx="355" cy="142" r="9" fill="#10B981"/>
      <circle cx="300" cy="54" r="9" fill="#10B981"/>
      <text x="300" y="182" text-anchor="middle" font-size="11.5" fill="var(--text-muted)">各节点连到中心交换机</text>

      <rect x="408" y="8" width="184" height="188" rx="12" fill="var(--surface)" stroke="var(--border)" stroke-width="1.5"/>
      <text x="500" y="32" text-anchor="middle" font-size="14" font-weight="800" fill="var(--accent)">环型 (Ring)</text>
      <circle cx="500" cy="105" r="44" fill="none" stroke="var(--accent)" stroke-width="3.5"/>
      <circle cx="500" cy="61" r="10" fill="#F59E0B"/><circle cx="542" cy="92" r="10" fill="#F59E0B"/>
      <circle cx="526" cy="141" r="10" fill="#F59E0B"/><circle cx="474" cy="141" r="10" fill="#F59E0B"/>
      <circle cx="458" cy="92" r="10" fill="#F59E0B"/>
      <text x="500" y="182" text-anchor="middle" font-size="11.5" fill="var(--text-muted)">节点首尾相连成闭环</text>
    </svg>`,

    fiveLayers: `<svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrDown" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--primary)"/>
        </marker>
      </defs>
      <text x="155" y="22" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text-muted)">五层协议栈（自上而下）</text>
      <text x="415" y="22" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text-muted)">传输单位 / 核心协议 / 生活类比</text>

      <rect x="20" y="34" width="270" height="48" rx="10" fill="#2563EB"/>
      <text x="155" y="55" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">5. 应用层 (Application)</text>
      <text x="155" y="73" text-anchor="middle" font-size="11.5" fill="#DBEAFE">HTTP / DNS / DHCP / FTP</text>
      <rect x="304" y="34" width="276" height="48" rx="10" fill="var(--surface)" stroke="#2563EB" stroke-width="1.5"/>
      <text x="316" y="55" font-size="12.5" font-weight="800" fill="var(--text)">单位：报文 (Message)</text>
      <text x="316" y="73" font-size="11.5" fill="var(--text-muted)">类比：你写的信件内容（给应用提供服务）</text>

      <rect x="20" y="90" width="270" height="48" rx="10" fill="#7C3AED"/>
      <text x="155" y="111" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">4. 传输层 (Transport)</text>
      <text x="155" y="129" text-anchor="middle" font-size="11.5" fill="#EDE9FE">TCP（可靠）/ UDP（高效）+ 端口号</text>
      <rect x="304" y="90" width="276" height="48" rx="10" fill="var(--surface)" stroke="#7C3AED" stroke-width="1.5"/>
      <text x="316" y="111" font-size="12.5" font-weight="800" fill="var(--text)">单位：报文段 (TCP) / 用户数据报 (UDP)</text>
      <text x="316" y="129" font-size="11.5" fill="var(--text-muted)">类比：写清收件人姓名（找具体哪个App进程）</text>

      <rect x="20" y="146" width="270" height="48" rx="10" fill="#059669"/>
      <text x="155" y="167" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">3. 网络层 (Network)</text>
      <text x="155" y="185" text-anchor="middle" font-size="11.5" fill="#D1FAE5">IP / ICMP / RIP / OSPF · 路由器</text>
      <rect x="304" y="146" width="276" height="48" rx="10" fill="var(--surface)" stroke="#059669" stroke-width="1.5"/>
      <text x="316" y="167" font-size="12.5" font-weight="800" fill="var(--text)">单位：IP分组 / 数据报 (Packet)</text>
      <text x="316" y="185" font-size="11.5" fill="var(--text-muted)">类比：贴省市区快递单（逻辑寻址+路由选路）</text>

      <rect x="20" y="202" width="270" height="48" rx="10" fill="#D97706"/>
      <text x="155" y="223" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">2. 数据链路层 (Data Link)</text>
      <text x="155" y="241" text-anchor="middle" font-size="11.5" fill="#FEF3C7">以太网 / PPP / ARP / MAC · 交换机</text>
      <rect x="304" y="202" width="276" height="48" rx="10" fill="var(--surface)" stroke="#D97706" stroke-width="1.5"/>
      <text x="316" y="223" font-size="12.5" font-weight="800" fill="var(--text)">单位：帧 (Frame)</text>
      <text x="316" y="241" font-size="11.5" fill="var(--text-muted)">类比：相邻两站间装箱查错（成帧+透明传输+检错）</text>

      <rect x="20" y="258" width="270" height="48" rx="10" fill="#475569"/>
      <text x="155" y="279" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">1. 物理层 (Physical)</text>
      <text x="155" y="297" text-anchor="middle" font-size="11.5" fill="#E2E8F0">网线 / 光纤 / 无线电 · 集线器</text>
      <rect x="304" y="258" width="276" height="48" rx="10" fill="var(--surface)" stroke="#475569" stroke-width="1.5"/>
      <text x="316" y="279" font-size="12.5" font-weight="800" fill="var(--text)">单位：比特流 (010110...)</text>
      <text x="316" y="297" font-size="11.5" fill="var(--text-muted)">类比：修高速公路与插头标准（机械/电气/功能/规程）</text>
    </svg>`,

    duplex: `<svg viewBox="0 0 600 190" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="50" rx="10" fill="var(--surface)" stroke="var(--border)"/>
      <text x="24" y="39" font-size="13.5" font-weight="800" fill="var(--primary)">单工 (Simplex)</text>
      <rect x="165" y="22" width="46" height="26" rx="6" fill="#2563EB"/><text x="188" y="39" text-anchor="middle" font-size="12" fill="#fff">发方</text>
      <line x1="220" y1="35" x2="345" y2="35" stroke="#2563EB" stroke-width="3.5"/>
      <polygon points="352,35 340,28 340,42" fill="#2563EB"/>
      <rect x="358" y="22" width="46" height="26" rx="6" fill="#64748B"/><text x="381" y="39" text-anchor="middle" font-size="12" fill="#fff">收方</text>
      <text x="418" y="39" font-size="12" fill="var(--text-muted)">只能单向（广播/电视）</text>

      <rect x="10" y="70" width="580" height="50" rx="10" fill="var(--surface)" stroke="var(--border)"/>
      <text x="24" y="99" font-size="13.5" font-weight="800" fill="var(--accent)">半双工 (Half)</text>
      <rect x="165" y="82" width="46" height="26" rx="6" fill="#D97706"/><text x="188" y="99" text-anchor="middle" font-size="12" fill="#fff">A</text>
      <line x1="225" y1="88" x2="345" y2="88" stroke="#D97706" stroke-width="2.5" stroke-dasharray="5,3"/>
      <polygon points="352,88 342,83 342,93" fill="#D97706"/>
      <line x1="348" y1="102" x2="228" y2="102" stroke="#D97706" stroke-width="2.5" stroke-dasharray="5,3"/>
      <polygon points="220,102 230,97 230,107" fill="#D97706"/>
      <rect x="358" y="82" width="46" height="26" rx="6" fill="#D97706"/><text x="381" y="99" text-anchor="middle" font-size="12" fill="#fff">B</text>
      <text x="418" y="99" font-size="12" fill="var(--text-muted)">双向轮流（对讲机）</text>

      <rect x="10" y="130" width="580" height="50" rx="10" fill="var(--surface)" stroke="var(--border)"/>
      <text x="24" y="159" font-size="13.5" font-weight="800" fill="var(--success)">全双工 (Full)</text>
      <rect x="165" y="142" width="46" height="26" rx="6" fill="#059669"/><text x="188" y="159" text-anchor="middle" font-size="12" fill="#fff">A</text>
      <line x1="220" y1="148" x2="345" y2="148" stroke="#059669" stroke-width="3"/>
      <polygon points="352,148 342,143 342,153" fill="#059669"/>
      <line x1="352" y1="162" x2="227" y2="162" stroke="#059669" stroke-width="3"/>
      <polygon points="220,162 230,157 230,167" fill="#059669"/>
      <rect x="358" y="142" width="46" height="26" rx="6" fill="#059669"/><text x="381" y="159" text-anchor="middle" font-size="12" fill="#fff">B</text>
      <text x="418" y="159" font-size="12" fill="var(--text-muted)">同时双向（电话/交换机）</text>
    </svg>`,

    fourDelays: `<svg viewBox="0 0 600 225" xmlns="http://www.w3.org/2000/svg">
      <rect x="12" y="12" width="576" height="202" rx="14" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="34" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text)">用「高速收费站放车队」秒懂四类时延！</text>

      <!-- 节点A -->
      <rect x="28" y="54" width="128" height="72" rx="10" fill="var(--surface-blue)" stroke="#2563EB" stroke-width="1.5"/>
      <text x="92" y="75" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2563EB">路由器 / 收费站</text>
      <rect x="38" y="84" width="48" height="32" rx="6" fill="#7C3AED"/>
      <text x="62" y="104" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">①处理</text>
      <rect x="94" y="84" width="52" height="32" rx="6" fill="#D97706"/>
      <text x="120" y="104" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">②排队</text>

      <!-- 发送口 -->
      <rect x="166" y="66" width="96" height="48" rx="8" fill="#2563EB"/>
      <text x="214" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">③发送时延</text>
      <text x="214" y="103" text-anchor="middle" font-size="10" fill="#DBEAFE">数据长度 ÷ 速率</text>

      <!-- 链路传播 -->
      <rect x="272" y="75" width="212" height="30" rx="15" fill="var(--surface-green)" stroke="#059669" stroke-width="2"/>
      <text x="378" y="94" text-anchor="middle" font-size="12" font-weight="800" fill="#059669">④传播时延 = 距离 ÷ 信号传播速率</text>

      <!-- 终点B -->
      <rect x="494" y="62" width="78" height="56" rx="10" fill="#0F172A"/>
      <text x="533" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">目的节点</text>
      <text x="533" y="104" text-anchor="middle" font-size="10.5" fill="#94A3B8">收到比特</text>

      <!-- 底部解释栏 -->
      <text x="30" y="150" font-size="12" fill="var(--text)">• <tspan font-weight="800" fill="#7C3AED">①处理时延</tspan>：检查首部、查路由表决定走哪个口</text>
      <text x="30" y="170" font-size="12" fill="var(--text)">• <tspan font-weight="800" fill="#D97706">②排队时延</tspan>：在输出队列里等前面包裹发完（考填空高频！）</text>
      <text x="30" y="190" font-size="12" fill="var(--text)">• <tspan font-weight="800" fill="#2563EB">③发送时延</tspan>：把整支车队推出收费站的时间（看车队长度和收费口宽度/带宽）</text>
      <text x="30" y="208" font-size="12" fill="var(--text)">• <tspan font-weight="800" fill="#059669">④传播时延</tspan>：车在高速公路上跑完全程的时间（只看路多长和光速，跟带宽无关！）</text>
    </svg>`,

    multiplexing: `<svg viewBox="0 0 600 185" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="138" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="77" y="30" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">FDM 频分复用</text>
      <rect x="24" y="44" width="106" height="22" rx="5" fill="#3B82F6"/><text x="77" y="59" text-anchor="middle" font-size="11" fill="#fff">频段 1（用户A）</text>
      <rect x="24" y="72" width="106" height="22" rx="5" fill="#60A5FA"/><text x="77" y="87" text-anchor="middle" font-size="11" fill="#fff">频段 2（用户B）</text>
      <rect x="24" y="100" width="106" height="22" rx="5" fill="#93C5FD"/><text x="77" y="115" text-anchor="middle" font-size="11" fill="#0F172A">频段 3（用户C）</text>
      <text x="77" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">不同频段</text>
      <text x="77" y="164" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">类比：多车道并行</text>

      <rect x="156" y="8" width="138" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="225" y="30" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">TDM 时分复用</text>
      <rect x="172" y="54" width="24" height="58" rx="4" fill="#059669"/><text x="184" y="88" text-anchor="middle" font-size="11" fill="#fff">A</text>
      <rect x="199" y="54" width="24" height="58" rx="4" fill="#10B981"/><text x="211" y="88" text-anchor="middle" font-size="11" fill="#fff">B</text>
      <rect x="226" y="54" width="24" height="58" rx="4" fill="#34D399"/><text x="238" y="88" text-anchor="middle" font-size="11" fill="#0F172A">C</text>
      <rect x="253" y="54" width="24" height="58" rx="4" fill="#059669"/><text x="265" y="88" text-anchor="middle" font-size="11" fill="#fff">A</text>
      <text x="225" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">不同时隙</text>
      <text x="225" y="164" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">类比：轮流用同一条路</text>

      <rect x="304" y="8" width="138" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="373" y="30" text-anchor="middle" font-size="13.5" font-weight="800" fill="#D97706">WDM 波分复用</text>
      <line x1="320" y1="58" x2="426" y2="58" stroke="#EF4444" stroke-width="4"/>
      <line x1="320" y1="80" x2="426" y2="80" stroke="#F59E0B" stroke-width="4"/>
      <line x1="320" y1="102" x2="426" y2="102" stroke="#8B5CF6" stroke-width="4"/>
      <text x="373" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">不同光波长</text>
      <text x="373" y="164" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">光纤里的“彩色频分”</text>

      <rect x="452" y="8" width="140" height="168" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="522" y="30" text-anchor="middle" font-size="13.5" font-weight="800" fill="#7C3AED">CDM 码分复用</text>
      <rect x="468" y="48" width="108" height="68" rx="8" fill="var(--purple-soft)" stroke="#7C3AED"/>
      <text x="522" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#7C3AED">A: (+1 -1 +1 -1)</text>
      <text x="522" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#7C3AED">B: (+1 +1 -1 -1)</text>
      <text x="522" y="108" text-anchor="middle" font-size="10" fill="var(--text-muted)">同时同频 · 正交解码</text>
      <text x="522" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">不同码序列</text>
      <text x="522" y="164" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">类比：大厅说不同语言</text>
    </svg>`,

    collisionDomain: `<svg viewBox="0 0 600 190" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="282" height="170" rx="12" fill="var(--surface-red)" stroke="#DC2626" stroke-width="1.5"/>
      <text x="151" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#DC2626">老式共享总线 / 集线器（半双工）</text>
      <rect x="108" y="54" width="86" height="30" rx="7" fill="#DC2626"/>
      <text x="151" y="73" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">Hub 集线器</text>
      <line x1="125" y1="84" x2="62" y2="122" stroke="#DC2626" stroke-width="2"/>
      <line x1="151" y1="84" x2="151" y2="122" stroke="#DC2626" stroke-width="2"/>
      <line x1="177" y1="84" x2="240" y2="122" stroke="#DC2626" stroke-width="2"/>
      <circle cx="62" cy="130" r="12" fill="#EF4444"/><text x="62" y="134" text-anchor="middle" font-size="11" fill="#fff">A</text>
      <circle cx="151" cy="130" r="12" fill="#EF4444"/><text x="151" y="134" text-anchor="middle" font-size="11" fill="#fff">B</text>
      <circle cx="240" cy="130" r="12" fill="#EF4444"/><text x="240" y="134" text-anchor="middle" font-size="11" fill="#fff">C</text>
      <text x="151" y="166" text-anchor="middle" font-size="11.5" font-weight="700" fill="#DC2626">全部共处 1 个冲突域 → 必须用 CSMA/CD！</text>

      <rect x="308" y="10" width="282" height="170" rx="12" fill="var(--surface-green)" stroke="#059669" stroke-width="1.5"/>
      <text x="449" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">现代以太网交换机（全双工）</text>
      <rect x="398" y="54" width="102" height="30" rx="7" fill="#059669"/>
      <text x="449" y="73" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">Switch 交换机</text>
      <line x1="418" y1="84" x2="360" y2="122" stroke="#059669" stroke-width="2.5"/>
      <line x1="449" y1="84" x2="449" y2="122" stroke="#059669" stroke-width="2.5"/>
      <line x1="480" y1="84" x2="538" y2="122" stroke="#059669" stroke-width="2.5"/>
      <rect x="342" y="116" width="36" height="28" rx="7" fill="#10B981"/><text x="360" y="134" text-anchor="middle" font-size="11" fill="#fff">域1</text>
      <rect x="431" y="116" width="36" height="28" rx="7" fill="#10B981"/><text x="449" y="134" text-anchor="middle" font-size="11" fill="#fff">域2</text>
      <rect x="520" y="116" width="36" height="28" rx="7" fill="#10B981"/><text x="538" y="134" text-anchor="middle" font-size="11" fill="#fff">域3</text>
      <text x="449" y="166" text-anchor="middle" font-size="11.5" font-weight="700" fill="#059669">每个端口独立冲突域 → 全双工无需碰撞检测！</text>
    </svg>`,

    ipv6Compress: `<svg viewBox="0 0 600 185" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="165" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--primary)">IPv6（128位 = 8组 × 16位十六进制）两步压缩秘籍</text>

      <rect x="26" y="48" width="548" height="32" rx="8" fill="var(--surface-2)"/>
      <text x="38" y="69" font-size="12" font-weight="700" fill="var(--text-muted)">完整版：</text>
      <text x="102" y="69" font-size="13" font-family="monospace" font-weight="800" fill="var(--text)">2001 : <tspan fill="#DC2626">0</tspan>DB8 : <tspan fill="#D97706">0000 : 0000 : 0000</tspan> : <tspan fill="#DC2626">000</tspan>1 : <tspan fill="#DC2626">00</tspan>2A : <tspan fill="#DC2626">000</tspan>8</text>

      <rect x="26" y="88" width="548" height="32" rx="8" fill="var(--surface-warm)"/>
      <text x="38" y="109" font-size="12" font-weight="700" fill="#D97706">第1步省前导0：</text>
      <text x="142" y="109" font-size="13" font-family="monospace" font-weight="800" fill="var(--text)">2001 : DB8 : <tspan fill="#D97706">0 : 0 : 0</tspan> : 1 : 2A : 8</text>

      <rect x="26" y="128" width="548" height="34" rx="8" fill="var(--surface-green)"/>
      <text x="38" y="150" font-size="12" font-weight="700" fill="#059669">第2步用一次 ::</text>
      <text x="142" y="150" font-size="14" font-family="monospace" font-weight="800" fill="#059669">2001:DB8::1:2A:8</text>
      <text x="342" y="150" font-size="11.5" fill="var(--text-muted)">（注意 :: 最多只能出现 1 次！）</text>
    </svg>`,

    arpGateway: `<svg viewBox="0 0 600 215" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="195" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="33" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--text)">跨网段发包：ARP 找网关 MAC + 路由器减 TTL</text>

      <rect x="24" y="54" width="124" height="72" rx="10" fill="var(--surface-blue)" stroke="#2563EB" stroke-width="1.5"/>
      <text x="86" y="75" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2563EB">主机 A（你）</text>
      <text x="86" y="94" text-anchor="middle" font-size="11" font-family="monospace" fill="var(--text)">192.168.1.10</text>
      <text x="86" y="112" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">网段 192.168.1.0</text>

      <rect x="234" y="50" width="132" height="80" rx="10" fill="var(--surface-warm)" stroke="#D97706" stroke-width="2"/>
      <text x="300" y="72" text-anchor="middle" font-size="12.5" font-weight="800" fill="#D97706">默认网关路由器 R</text>
      <text x="300" y="91" text-anchor="middle" font-size="11" font-family="monospace" fill="var(--text)">左口 .1.1 | 右口 .2.1</text>
      <text x="300" y="110" text-anchor="middle" font-size="10.5" fill="#DC2626" font-weight="700">每过1跳：TTL − 1</text>

      <rect x="452" y="54" width="124" height="72" rx="10" fill="var(--surface-green)" stroke="#059669" stroke-width="1.5"/>
      <text x="514" y="75" text-anchor="middle" font-size="12.5" font-weight="800" fill="#059669">目标服务器 B</text>
      <text x="514" y="94" text-anchor="middle" font-size="11" font-family="monospace" fill="var(--text)">10.0.2.88</text>
      <text x="514" y="112" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">不同网段！</text>

      <line x1="150" y1="80" x2="228" y2="80" stroke="#2563EB" stroke-width="2.5"/>
      <polygon points="234,80 224,75 224,85" fill="#2563EB"/>
      <text x="191" y="73" text-anchor="middle" font-size="10" font-weight="700" fill="#2563EB">ARP请求(广播)</text>

      <line x1="230" y1="102" x2="154" y2="102" stroke="#059669" stroke-width="2.5"/>
      <polygon points="148,102 158,97 158,107" fill="#059669"/>
      <text x="191" y="118" text-anchor="middle" font-size="10" font-weight="700" fill="#059669">ARP应答(单播)</text>

      <line x1="368" y1="90" x2="446" y2="90" stroke="#D97706" stroke-width="2.5" stroke-dasharray="6,3"/>
      <polygon points="452,90 442,85 442,95" fill="#D97706"/>
      <text x="410" y="82" text-anchor="middle" font-size="10" font-weight="700" fill="#D97706">最长前缀选路</text>

      <rect x="24" y="142" width="552" height="50" rx="8" fill="var(--surface-2)"/>
      <text x="36" y="162" font-size="11.5" fill="var(--text)">✅ <tspan font-weight="800">核心铁律</tspan>：A 和 B 不在同一网段时，A 通过 ARP 解析的是<tspan font-weight="800" fill="#DC2626">默认网关的 MAC</tspan>，不是 B 的 MAC！</text>
      <text x="36" y="182" font-size="11.5" fill="var(--text)">✅ 路由器隔离二层广播；每经过一台路由器，<tspan font-weight="800" fill="#D97706">IPv4 的 TTL 减 1</tspan>，减到 0 直接丢弃防兜圈。</text>
    </svg>`,

    dnsWeb: `<svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="200" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--primary)">DNS 递归 + 迭代查询 & 打开网页三部曲</text>

      <rect x="22" y="64" width="96" height="54" rx="10" fill="#2563EB"/>
      <text x="70" y="87" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">你的浏览器</text>
      <text x="70" y="104" text-anchor="middle" font-size="10.5" fill="#DBEAFE">客户端</text>

      <rect x="210" y="64" width="122" height="54" rx="10" fill="#059669"/>
      <text x="271" y="87" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">本地 DNS 解析器</text>
      <text x="271" y="104" text-anchor="middle" font-size="10.5" fill="#D1FAE5">帮你跑腿查到底</text>

      <rect x="438" y="44" width="136" height="30" rx="7" fill="var(--surface-warm)" stroke="#D97706"/>
      <text x="506" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="#D97706">① 根域名服务器</text>
      <rect x="438" y="80" width="136" height="30" rx="7" fill="var(--surface-warm)" stroke="#D97706"/>
      <text x="506" y="99" text-anchor="middle" font-size="11" font-weight="700" fill="#D97706">② 顶级域 (.com/.cn)</text>
      <rect x="438" y="116" width="136" height="30" rx="7" fill="var(--surface-warm)" stroke="#D97706"/>
      <text x="506" y="135" text-anchor="middle" font-size="11" font-weight="700" fill="#D97706">③ 权威域名服务器</text>

      <line x1="120" y1="84" x2="204" y2="84" stroke="#2563EB" stroke-width="2.5"/>
      <polygon points="210,84 200,79 200,89" fill="#2563EB"/>
      <text x="165" y="76" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2563EB">递归查询</text>
      <line x1="208" y1="102" x2="124" y2="102" stroke="#059669" stroke-width="2"/>
      <polygon points="118,102 128,97 128,107" fill="#059669"/>
      <text x="165" y="117" text-anchor="middle" font-size="10" fill="#059669">直接给最终 IP</text>

      <line x1="334" y1="78" x2="432" y2="60" stroke="#D97706" stroke-width="2"/>
      <line x1="334" y1="91" x2="432" y2="95" stroke="#D97706" stroke-width="2"/>
      <line x1="334" y1="104" x2="432" y2="130" stroke="#D97706" stroke-width="2"/>
      <text x="385" y="54" text-anchor="middle" font-size="10.5" font-weight="800" fill="#D97706">迭代询问</text>
      <text x="385" y="136" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">返回转介下一级</text>

      <rect x="22" y="158" width="554" height="38" rx="8" fill="var(--surface-blue)"/>
      <text x="300" y="181" text-anchor="middle" font-size="12" font-weight="800" fill="#2563EB">无缓存打开 HTTP/1.1 网页顺序：① DNS 查出 IP → ② 建立 TCP 连接 → ③ 发 HTTP 请求收响应</text>
    </svg>`,

    tcpAckRuler: `<svg viewBox="0 0 600 175" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="580" height="155" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="300" y="33" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--primary)">TCP 确认号 ACK = seq + 数据字节数（字节流尺子图解）</text>

      <rect x="34" y="56" width="120" height="44" rx="6" fill="var(--surface-2)" stroke="var(--border)"/>
      <text x="94" y="82" text-anchor="middle" font-size="11.5" fill="var(--text-muted)">此前已按序收到</text>
      <text x="154" y="116" text-anchor="middle" font-size="11" font-family="monospace" fill="var(--text-muted)">449</text>

      <rect x="158" y="56" width="236" height="44" rx="6" fill="#2563EB"/>
      <text x="276" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">本次收到 60 字节数据</text>
      <text x="276" y="93" text-anchor="middle" font-size="11" font-family="monospace" fill="#DBEAFE">字节序号：450 ～ 509（seq = 450）</text>

      <rect x="398" y="56" width="166" height="44" rx="6" fill="var(--surface-green)" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>
      <text x="481" y="76" text-anchor="middle" font-size="12.5" font-weight="800" fill="#059669">下一期待字节！</text>
      <text x="481" y="93" text-anchor="middle" font-size="12" font-family="monospace" font-weight="800" fill="#059669">ACK = 450 + 60 = 510</text>

      <text x="300" y="146" text-anchor="middle" font-size="12" fill="var(--text)">💡 记死这句话：<tspan font-weight="800" fill="#059669">确认号 ACK 的含义 = 我接下来期待收到的第一个字节序号！</tspan></text>
    </svg>`,

    httpsCrypto: `<svg viewBox="0 0 600 205" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="282" height="185" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="151" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563EB">1. 加密对比：对称 vs 非对称</text>
      <rect x="24" y="48" width="254" height="58" rx="8" fill="var(--surface-blue)"/>
      <text x="34" y="68" font-size="12" font-weight="800" fill="#2563EB">🔑 对称加密（代表：AES）</text>
      <text x="34" y="88" font-size="11" fill="var(--text)">加解密用<tspan font-weight="800">同一把密钥</tspan> · 速度快 · 适合大量数据</text>
      <rect x="24" y="116" width="254" height="64" rx="8" fill="var(--purple-soft)"/>
      <text x="34" y="136" font-size="12" font-weight="800" fill="#7C3AED">🔐 非对称加密（公钥 + 私钥）</text>
      <text x="34" y="155" font-size="11" fill="var(--text)">• 加密：对方公钥加密，对方私钥解密</text>
      <text x="34" y="172" font-size="11" fill="var(--text)">• <tspan font-weight="800" fill="#DC2626">数字签名：签名者私钥签，公钥验！</tspan></text>

      <rect x="308" y="10" width="282" height="185" rx="12" fill="var(--surface)" stroke="var(--border)"/>
      <text x="449" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">2. HTTPS 强强联手流程</text>
      <rect x="324" y="50" width="250" height="50" rx="8" fill="var(--surface-warm)" stroke="#D97706"/>
      <text x="449" y="71" text-anchor="middle" font-size="12" font-weight="800" fill="#D97706">第1阶段：非对称机制</text>
      <text x="449" y="90" text-anchor="middle" font-size="11" fill="var(--text)">验证服务器身份 + 安全协商「会话密钥」</text>
      <text x="449" y="116" text-anchor="middle" font-size="15" fill="#059669">⬇️</text>
      <rect x="324" y="124" width="250" height="56" rx="8" fill="var(--surface-green)" stroke="#059669"/>
      <text x="449" y="146" text-anchor="middle" font-size="12" font-weight="800" fill="#059669">第2阶段：对称加密（如 AES）</text>
      <text x="449" y="165" text-anchor="middle" font-size="11" fill="var(--text)">用刚协商好的会话密钥，高速加密网页数据</text>
    </svg>`
  };

  window.ExamSprint.registerCourse({
    id: 'net-2026',
    name: '计算机网络及应用（期末速通）',
    shortName: '计算机网络',
    subtitle: '26级数据专升本 · 零基础 3–5 天冲刺版（对齐讲义 + 5章PPT + 25版课本习题）',
    badge: '40选择填空 · 18简答 · 42计算',

    scoreBreakdown: [
      { title: '🧮 计算与应用', score: '42 分', badgeClass: 'badge-danger', desc: '时延 + IPv4子网 + RIP填表 + TCP窗口/慢开始（最稳提分大头！）', tab: 'labs' },
      { title: '📝 选择与填空', score: '40 分', badgeClass: 'badge-warn', desc: '概念、复用、滑动窗口、IPv6、ARP/DNS/DHCP、华为命令', tab: 'practice' },
      { title: '🗣️ 六类简答题', score: '18 分', badgeClass: 'badge-ok', desc: '固定 6 大类考点，自带挖空背诵与得分点口诀', tab: 'practice' },
      { title: '📖 零基础精讲', score: '7 讲图解', badgeClass: '', desc: '每讲配高清 SVG 图 + 蓝词点击弹出大白话解释', tab: 'lessons' }
    ],

    sprintPlan: [
      { day: 'Day 1', tag: '搭骨架', title: '看懂第 1–3 讲 + 拿下时延计算', desc: '掌握五层模型、四类时延、介质复用、CSMA/CD、GBN/SR 滑动窗口，并把「发送/传播时延」练熟。', tab: 'lessons', target: 'l1', lessons: ['l1', 'l2', 'l3'] },
      { day: 'Day 2', tag: '攻大头', title: '死磕第 4 讲 + 练爆 IPv4 子网 & RIP 填表', desc: 'IPv4 块长法（含课本 4-31、4-32）+ RIP 路由更新（含课本 4-37、4-38），直接锁定约 25 分大题！', tab: 'labs', target: 'subnet', lessons: ['l4'] },
      { day: 'Day 3', tag: '通协议', title: '看懂第 5–7 讲 + 拿下 TCP 计算题', desc: 'ARP/ICMP/DNS/DHCP/FTP、TCP 确认号与慢开始曲线、AES/数字签名/HTTPS、华为 4 条基础命令。', tab: 'labs', target: 'tcp', lessons: ['l5', 'l6', 'l7'] },
      { day: 'Day 4', tag: '锁高分', title: '狂刷 53 道高频题 + 挖空背熟 6 大简答', desc: '清空错题本 + 6 大简答挖空自测全绿 + 考前看一遍速记小抄，自信上考场！', tab: 'practice', target: 'essay', checkType: 'mastery' }
    ],

    labs: [
      { id: 'delay', shortTitle: '① 时延计算' },
      { id: 'subnet', shortTitle: '② IPv4子网' },
      { id: 'rip', shortTitle: '③ RIP填表' },
      { id: 'tcp', shortTitle: '④ TCP窗口与慢开始' }
    ],

    // ================= 7 大零基础保姆级精讲 =================
    lessons: [
      {
        id: 'l1',
        title: '第 1 讲：网络全景、拓扑与五层体系结构',
        summary: '零基础入门：什么是互联网、ARPANET、3种常见拓扑、五层架构与协议三要素（含必背简答 #1、#2）',
        scoreHint: '选填 + 2道简答',
        blocks: [
          {
            type: 'callout',
            style: 'analogy',
            title: '👩‍🏫 零基础先别怕！把计算机网络想成「全国快递系统」',
            text: '你在手机上发一条微信给远方的朋友，就像把一封信放进快递盒、贴上地址单、交给小区快递员、通过高铁干线中转、最后送到朋友手上。整门《计算机网络》，讲的就是这个「数字快递系统」怎么设计才不丢件、不送错、不堵车！'
          },
          { type: 'heading', text: '1. 网络起源与三大拓扑结构' },
          {
            type: 'list',
            items: [
              '<strong>起源考点：</strong>{{ARPANET}} 是早期最具代表性的{{分组交换}}网络，它是现代互联网（Internet）的前身，对互联网发展影响深远。',
              '<strong>{{分组交换}}怎么工作？</strong>把长报文切成一小段一小段的“包裹（分组）”，每个包裹贴上目的地址，在路由器之间采用<strong>存储转发</strong>，无需提前独占一整条线路。',
              '<strong>三大物理拓扑结构（选填高频）：</strong><strong>总线型</strong>共享同一条公共信道；<strong>星型</strong>所有设备连向一个中心节点（最流行，如连到交换机）；<strong>环型</strong>各节点首尾相连成闭环。'
            ]
          },
          { type: 'svg', title: '三种网络拓扑结构一眼看懂', svg: SVG.topology },
          { type: 'heading', text: '2. 必考简答 #1：五层网络体系结构（自上而下）' },
          {
            type: 'text',
            text: '为什么要分层？因为网络太复杂了，把大问题拆成 5 个互相独立的小工种，每一层只干好自己的活，并向上一层提供服务。记住口诀：<strong>「应—传—网—链—物」</strong>（从上到下，就像写信→写收件人→贴省市地址→装箱查错→走公路）。'
          },
          { type: 'svg', title: '五层网络体系结构全景对照图', svg: SVG.fiveLayers },
          {
            type: 'interactive',
            widgetId: 'encapWidget'
          },
          { type: 'heading', text: '3. 必考简答 #2：网络协议三要素' },
          {
            type: 'text',
            text: '两台电脑要聊天，必须遵守共同约定，这套规则叫{{网络协议}}。它包含三大要素（考试直接考简答或填空）：'
          },
          {
            type: 'list',
            items: [
              '<strong>语法（长什么样）：</strong>规定数据和控制信息的<strong>格式</strong>（比如信封上哪一行写邮编、哪一行写地址）。',
              '<strong>语义（是什么意思）：</strong>规定各字段的<strong>意义</strong>、要执行的动作以及相应的响应（比如收到“404”代表网页找不到）。',
              '<strong>时序 / 同步（什么时候发）：</strong>规定事件发生的<strong>顺序、时机和速度匹配</strong>（比如先敲门再进屋，说话不能快到对方听不清）。'
            ]
          },
          {
            type: 'callout',
            style: 'exam',
            title: '🎯 考前必记一句话区分',
            text: '<strong>网络层</strong>负责「主机到主机」的通信，<strong>传输层</strong>负责「应用进程到应用进程（端到端）」的通信！考试判断题经常故意把这两层调换来坑你。'
          }
        ]
      },
      {
        id: 'l2',
        title: '第 2 讲：物理层、介质、四类时延与信道复用',
        summary: '有线/无线介质、接口4特性、单/半/全双工、四类时延图解、FDM/TDM/WDM/CDM 四大复用',
        scoreHint: '选填高频 + 计算基础',
        blocks: [
          { type: 'heading', text: '1. 传输介质与物理层接口四大特性' },
          {
            type: 'list',
            items: [
              '<strong>有线介质：</strong>{{双绞线}}（就是常见网线，两根铜线绞在一起是为了<strong>抗电磁干扰</strong>，不是怕拉断！）、<strong>同轴电缆</strong>（有线电视常用）、{{光纤}}（传输<strong>光信号</strong>，带宽最大、抗干扰最强）。',
              '<strong>无线介质：</strong><strong>微波</strong>、无线电波、红外线等（利用自由空间传播电磁波）。',
              '<strong>物理层接口四大特性（填空必背）：</strong><strong>机械特性</strong>（插头形状/尺寸/引脚排列）、<strong>电气特性</strong>（电压范围）、<strong>功能特性</strong>（某条线某个电平代表什么含义）、<strong>规程（过程）特性</strong>（各种事件出现的顺序）。口诀：<strong>「机电功规」</strong>！'
            ]
          },
          { type: 'heading', text: '2. 三种通信方向：单工、半双工、全双工' },
          { type: 'svg', title: '单工 vs 半双工 vs 全双工 对比图', svg: SVG.duplex },
          { type: 'heading', text: '3. 四类常见时延（填空 + 计算 100% 考！）' },
          {
            type: 'text',
            text: '数据从你手机发到服务器总要花时间，这个时间叫{{时延}}，一共由四部分组成：<strong>处理时延、排队时延、{{发送时延}}、{{传播时延}}</strong>。'
          },
          { type: 'svg', title: '用高速公路收费站彻底分清四类时延', svg: SVG.fourDelays },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 考试头号陷阱（极容易错！）',
            text: '1. 数据在路由器<strong>输出队列中的等待</strong>属于<strong>排队时延</strong>！<br>2. <strong>提高链路发送速率（带宽）只会减小「发送时延」，绝对不会减小「传播时延」！</strong>因为传播时延只由距离和电磁波速度（约 2×10⁸ m/s）决定，跟水管粗细（带宽）无关！'
          },
          { type: 'heading', text: '4. 四大信道复用技术（让多人共用一条线路）' },
          {
            type: 'text',
            text: '一根光纤/一条信道这么贵，怎么让成千上万个用户同时用还不串台？这就是{{信道复用}}。记住它们各自“分”的是什么：'
          },
          { type: 'svg', title: 'FDM / TDM / WDM / CDM 一图秒背', svg: SVG.multiplexing },
          {
            type: 'callout',
            style: 'exam',
            title: '🎯 选填秒杀口诀',
            text: '<strong>F</strong>DM = <strong>频</strong>段（Frequency）；<strong>T</strong>DM = <strong>时</strong>隙（Time）；<strong>W</strong>DM = 光<strong>波</strong>长（Wavelength）；<strong>C</strong>DM = <strong>码</strong>序列（Code）。注意：信道复用只是把一条物理线路分成多个逻辑子信道，<strong>并不会增加物理线路原本的总带宽</strong>！'
          }
        ]
      },
      {
        id: 'l3',
        title: '第 3 讲：数据链路层、CSMA/CD 与滑动窗口',
        summary: '帧的三大任务、CSMA/CD 碰撞检测、交换机划分冲突域、SW/GBN/SR 滑动窗口对比与丢帧模拟',
        scoreHint: '选填重灾区（必考窗口公式！）',
        blocks: [
          { type: 'heading', text: '1. 数据链路层的核心工作：送好每一个「帧」' },
          {
            type: 'list',
            items: [
              '<strong>传输单位：</strong>{{帧}}（Frame）。',
              '<strong>三大基本功能（必背）：</strong>① <strong>封装成帧</strong>（给数据前后加上帧头帧尾界定符）；② <strong>{{透明传输}}</strong>（哪怕数据里恰好撞车出现了帧结束符，也能通过转义/填充让接收方不误判）；③ <strong>差错检测</strong>（常用 {{CRC}} 循环冗余检验）。',
              '<strong>避坑：</strong>仅仅用 CRC 检错<strong>只能发现错误并丢弃帧，不能纠正错误</strong>，所以不算“可靠传输”！'
            ]
          },
          { type: 'heading', text: '2. CSMA/CD 与交换机划分冲突域' },
          {
            type: 'text',
            text: '以前大家连在同一根粗网线或集线器（半双工共享介质）上，好比多人共用一个大喇叭：你说话前得先听有没有人在说（<strong>载波监听 CS</strong>），多台电脑连在一条线上（<strong>多点接入 MA</strong>），你边说还要边听有没有跟别人撞车（<strong>碰撞检测 CD</strong>）。一旦撞车，立刻停发，随机等一会儿再重发。这就是 {{CSMA/CD}}！'
          },
          { type: 'svg', title: '集线器（要冲突检测）vs 交换机（无需碰撞检测）', svg: SVG.collisionDomain },
          {
            type: 'callout',
            style: 'exam',
            title: '🎯 必考两句原话',
            text: '• {{CSMA/CD}} 用于<strong>共享介质的半双工以太网</strong>。<br>• <strong>全双工交换式以太网无需碰撞检测</strong>，<strong>交换机</strong>的每个端口各自划分一个独立的{{冲突域}}！'
          },
          { type: 'heading', text: '3. 滑动窗口三大协议：SW / GBN / SR（必考计算窗口！）' },
          {
            type: 'text',
            text: '发数据怎么保证不丢？有三种逐步升级的可靠传输协议，下面这张表<strong>请直接背到滚瓜烂熟</strong>：'
          },
          {
            type: 'table',
            headers: ['协议名称', '发送窗口上限', '接收窗口', '丢帧后的处理方式'],
            rows: [
              ['<strong>停止等待 ({{SW}})</strong>', '<code>1</code>', '<code>1</code>', '每次只发 1 帧，收到确认才发下一帧；超时就重传当前帧。'],
              ['<strong>回退 N 帧 ({{GBN}})</strong>', '<code>2^k − 1</code><br><span class="muted">例 k=5 → 31</span>', '<code>1</code>', '接收方<strong>丢弃所有失序帧</strong>；超时后，发送方从最早未确认帧起，<strong>重传它及后面所有已发帧</strong>。'],
              ['<strong>选择重传 ({{SR}})</strong>', '<code>2^(k−1)</code><br><span class="muted">例 k=5 → 16</span>', '同发送窗口<br><code>2^(k−1)</code>', '接收方可<strong>缓存窗口内的失序帧</strong>；发送方<strong>只重传</strong>尚未确认且超时的那一帧！']
            ]
          },
          {
            type: 'interactive',
            widgetId: 'windowWidget'
          },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 窗口公式千万别记混！',
            text: '用 k 位二进制给帧编号（总共 2^k 个编号）：<br>• <strong>GBN 发送窗口最大 = 2^k − 1</strong>（减 1 在外面！例如 k=5，2⁵−1 = <strong>31</strong> 帧）<br>• <strong>SR 发送/接收窗口最大 = 2^(k−1)</strong>（减 1 在指数上，即总编号的一半！例如 k=5，2⁴ = <strong>16</strong> 帧）'
          }
        ]
      },
      {
        id: 'l4',
        title: '第 4 讲：网络层、IPv4/IPv6、路由与 RIP/OSPF',
        summary: 'IPv4 32位与子网块长法、IPv6 128位压缩与特殊地址、最长前缀匹配、TTL、RIP 与 OSPF 对比',
        scoreHint: '选填大户 + 25分计算基础',
        blocks: [
          { type: 'heading', text: '1. IPv4（32位）与 IPv6（128位）必背规则' },
          {
            type: 'list',
            items: [
              '<strong>{{IPv4}}：</strong>长 <strong>32 位</strong>（4 段 × 8 位，点分十进制，如 <code>192.168.7.109</code>）。子网划分计算请学完本讲去「🧮 计算 → ② IPv4子网」实操！',
              '<strong>{{IPv6}}：</strong>长 <strong>128 位</strong>，完整形式为 <strong>8 组十六进制数，每组 16 位</strong>（4个十六进制字符），用冒号分隔。',
              '<strong>IPv6 压缩两法则：</strong>① 每组开头的<strong>前导零可省略</strong>（如 <code>002A</code> → <code>2A</code>）；② 连续的全零组可用<strong>一次双冒号 <code>::</code></strong> 压缩（整个地址中 <code>::</code> 最多只能用一次，否则算不出省了几组！）。'
            ]
          },
          { type: 'heading', text: '2. 子网掩码三步换算法（8位二进制切分 + 权重求和）' },
          {
            type: 'p',
            text: '<strong>核心原理：</strong>IPv4 是 <strong>4 段 × 8 位 = 32 位</strong>。{{子网掩码}}就是<strong>前面连续若干个 1、后面全是 0</strong> 的 32 位二进制；斜杠后的数字（如 <code>/27</code>）就是 <strong>1 的个数</strong>（前缀长度）。'
          },
          {
            type: 'list',
            items: [
              '<strong>第 1 步（÷ 8 定位）：</strong>把前缀长度 <code>÷ 8</code>，取<strong>商</strong>和<strong>余数</strong> → <strong>商</strong> = 有几段全满（填 <code>255</code>）；<strong>余数</strong> = 下一段借几个 <code>1</code>；余数段之后的所有段全填 <code>0</code>。',
              '<strong>第 2 步（写余数段的 8 位二进制）：</strong>余数是几，就写「<strong>左边几个 1、右边补 0 凑满 8 位</strong>」（如余 3 → <code>11100000</code>、余 4 → <code>11110000</code>、余 5 → <code>11111000</code>）。',
              '<strong>第 3 步（权重求和转十进制）：</strong>8 位权重从左到右依次为 <code>128, 64, 32, 16, 8, 4, 2, 1</code>（从右往左 2⁰~2⁷）。<strong>挑出所有值为 1 的位把权重相加</strong>，是 0 的位跳过；8 个 1 全加 = <code>255</code>。'
            ]
          },
          {
            type: 'table',
            headers: ['余数 k', '8 位二进制', '权重求和', '十进制'],
            rows: [
              ['<code>0</code>', '<code>00000000</code>', '0', '<strong>0</strong>'],
              ['<code>1</code>', '<code>10000000</code>', '128', '<strong>128</strong>'],
              ['<code>2</code>', '<code>11000000</code>', '128 + 64', '<strong>192</strong>'],
              ['<code>3</code>', '<code>11100000</code>', '128 + 64 + 32', '<strong>224</strong>'],
              ['<code>4</code>', '<code>11110000</code>', '128 + 64 + 32 + 16', '<strong>240</strong>'],
              ['<code>5</code>', '<code>11111000</code>', '128 + 64 + 32 + 16 + 8', '<strong>248</strong>'],
              ['<code>6</code>', '<code>11111100</code>', '… + 4', '<strong>252</strong>'],
              ['<code>7</code>', '<code>11111110</code>', '… + 2', '<strong>254</strong>'],
              ['<code>8（整除）</code>', '<code>11111111</code>', '全加', '<strong>255</strong>']
            ]
          },
          {
            type: 'callout', style: 'exam',
            title: '🧮 算例实战 + 衍生必考公式',
            text: '• <strong><code>/27</code>：</strong><code>27 ÷ 8 = 3 余 3</code> → <code>255.255.255</code> + <code>11100000</code>（128+64+32=224）→ <strong><code>255.255.255.224</code></strong>（块长 = 256 − 224 = 32）<br>• <strong><code>/20</code>（课本 4-31）：</strong><code>20 ÷ 8 = 2 余 4</code> → <code>255.255</code> + <code>11110000</code>（128+64+32+16=240）+ <code>0</code> → <strong><code>255.255.240.0</code></strong>（第 3 段块长 = 256 − 240 = 16，第 4 段网络写 <code>.0</code>、广播写 <code>.255</code>）<br>• <strong><code>/13</code>：</strong><code>13 ÷ 8 = 1 余 5</code> → <code>255</code> + <code>11111000</code>（248）+ <code>0</code> + <code>0</code> → <strong><code>255.248.0.0</code></strong><br>• <strong>衍生考点：</strong><strong>主机位数</strong> = <code>32 − 前缀长度</code>；<strong>可用主机数</strong> = <code>2^主机位 − 2</code>（减去网络地址和广播地址）；<strong>子网数</strong> = <code>2^借位数</code>；<strong>网络地址</strong> = 主机位全 0，<strong>广播地址</strong> = 主机位全 1（均不可分配给主机）。'
          },
          {
            type: 'callout', style: 'trap',
            title: '⚠️ 5 大易错点 & 速记口诀',
            text: '<strong>易错点：</strong>① 可用主机数忘了<strong>减 2</strong>；② 掩码写成每段都 255（如 <code>/20</code> 后面要清零，应为 <code>255.255.240.0</code>）；③ 把前缀位数当主机位数；④ 最右一位权重是 <strong>1（2⁰）不是 2</strong>；⑤ 把 0 的位误加进去，或把权重「拼接」而非「相加」。<br><strong>口诀：</strong>「<strong>除以 8 取商和余：商几段填 255，余几查表，后面清零。</strong>」｜「<strong>从右起 1、2、4、8、16、32、64、128；是 1 就加，是 0 就跳；八位全 1 就是 255</strong>」（每次加一半：<code>128→192→224→240→248→252→254</code>）。'
          },
          { type: 'svg', title: 'IPv6 两步压缩法演示', svg: SVG.ipv6Compress },
          {
            type: 'table',
            headers: ['IPv6 特殊地址', '含义（考填空/选择！）', '巧记方法'],
            rows: [
              ['<code>::</code>', '<strong>未指定地址</strong>（全 0）', '啥都没写 = 未指定'],
              ['<code>::1/128</code>', '<strong>环回地址</strong>（相当于 IPv4 的 127.0.0.1）', '最后有个 1 = 发给自己'],
              ['<code>FE80::/10</code>', '<strong>链路本地单播地址块</strong>', 'FE80 = 本链路单播'],
              ['<code>FF02::1</code>', '<strong>链路范围的所有节点组播地址</strong>', 'FF 开头=组播，02=本链路，1=所有节点']
            ]
          },
          { type: 'heading', text: '3. 路由器如何转发：最长前缀匹配 + TTL' },
          {
            type: 'list',
            items: [
              '<strong>路由器的核心职责：</strong>互联不同网络；根据数据包里的<strong>目的 IP 地址</strong>查路由表；<strong>隔离二层广播</strong>（所以不同网段不会互相广播风暴）。',
              '<strong>{{最长前缀匹配}}原则：</strong>如果路由表里有好几条都能匹配目的 IP，选那个<strong>前缀长度（/后面的数字）最长、最精确</strong>的那一条！（就像寄快递，“北京市海淀区中关村大街1号”比“北京市”更精确，优先按最具体的走）。',
              '<strong>{{TTL}}（生存时间）：</strong>IPv4 数据包每经过一台路由器，<strong>TTL 减 1</strong>；减到 <strong>0</strong> 时路由器直接<strong>丢弃</strong>该包，防止数据包在错误路由里死循环兜圈子。'
            ]
          },
          { type: 'heading', text: '4. 动态路由双雄：RIP vs OSPF' },
          {
            type: 'table',
            headers: ['对比项', '{{RIP}}（路由信息协议）', '{{OSPF}}（开放最短路径优先）'],
            rows: [
              ['算法类型', '<strong>距离矢量</strong>路由协议', '<strong>链路状态</strong>路由协议'],
              ['选路标准', '按<strong>跳数</strong>（经过的路由器个数）', '按链路代价（带宽等综合计算最短路径）'],
              ['规模与特殊规则', '<strong>1–15 跳可达，16 跳不可达</strong>（适合小网）', '支持多区域划分，<strong>Area 0 为骨干区域</strong>（适合大网）'],
              ['传输封装与交换', '用 UDP 520 端口，每 30 秒只和<strong>邻居</strong>交换整张路由表', '直接封装在 IP 中，向全网<strong>洪泛</strong>链路状态']
            ]
          }
        ]
      },
      {
        id: 'l5',
        title: '第 5 讲：核心协议全家桶与网络应用（ARP / ICMP / DNS / DHCP / Web / FTP）',
        summary: '四大协议定位、C/S·B/S·P2P 架构、DNS 域名层次与递归迭代、DHCP DORA 与租约续订、Web/URL/HTTP、FTP',
        scoreHint: '选填必考 + 2道简答',
        blocks: [
          {
            type: 'callout',
            style: 'exam',
            title: '🔥 讲义点名必会的一句话四连问！',
            text: '「谁查域名？谁查本地 MAC？谁动态分配地址？谁传送 ping 回显报文？」<br>请脱口而出：<strong>DNS → ARP → DHCP → ICMP</strong>！'
          },
          { type: 'heading', text: '1. ARP 与 ICMP（底层好搭档）' },
          {
            type: 'list',
            items: [
              '<strong>{{ARP}}（地址解析协议）：</strong>在本链路里，已知下一跳的 IPv4 地址，查出它对应的 <strong>{{MAC地址}}</strong>（硬件地址）。记住发送方式：<strong>ARP 请求通常广播</strong>（在局域网大喊“谁是这个IP？”），<strong>ARP 应答通常单播</strong>（对应机器私聊回复“是我，这是我MAC”）。',
              '<strong>跨网段发包大坑：</strong>如果你要发数据给外网服务器，你电脑会先用 ARP 解析<strong>默认网关（路由器）的 MAC</strong>，而不是目标服务器的 MAC！',
              '<strong>{{ICMP}} 与 ping：</strong><code>ping</code> 命令底层用 ICMP 的<strong>回显请求</strong>和<strong>回显应答</strong>报文，来测试两台主机之间的 IP 连通性。'
            ]
          },
          { type: 'svg', title: '跨网段通信：ARP 广播请求/单播应答 + 网关转发', svg: SVG.arpGateway },
          { type: 'heading', text: '2. DNS 域名解析、域名层次 & 浏览网页顺序' },
          {
            type: 'list',
            items: [
              '<strong>{{DNS}} 作用与正反向查询：</strong><strong>正向查询</strong>是「域名 → IP 地址」，<strong>反向查询</strong>是「IP 地址 → 域名」（反向域为 <code>in-addr.arpa</code>）。',
              '<strong>域名空间层次结构：</strong>自顶向下为 <strong>根域</strong>（以 <code>.</code> 表示，唯一没有名称的域）→ <strong>顶级域</strong>（<code>.com</code> 商业、<code>.edu</code> 教育、<code>.gov</code> 政府、<code>.net</code> 网络服务、<code>.org</code> 非营利、<code>.mil</code> 军事，及国家代码 <code>.cn/.jp/.hk</code>）→ <strong>二级域/子域</strong>（如 <code>.edu.cn</code>）→ <strong>主机</strong>；完整路径称为 <strong>{{FQDN}}（完全限定域名）</strong>。',
              '<strong>解析方式与 4 类服务器：</strong>本地可先查纯文本 <strong>{{HOSTS}}</strong> 文件（不区分大小写，不属于 DNS 数据库）；DNS 服务器分为<strong>主 DNS</strong>（权威信息源）、<strong>辅助 DNS</strong>（从主服复制域信息）、<strong>转发 DNS</strong>（向其他 DNS 转发请求）、<strong>惟缓存 DNS</strong>（无本地数据库，仅靠缓存提供解析）。',
              '<strong>递归 vs 迭代（必考！）：</strong>客户端 → 本地解析器发<strong>递归请求</strong>（意思是“不管你怎么查，你负责把最终结果给我”）；本地解析器 → 根/顶级/权威服务器采用<strong>迭代询问</strong>（各级服务器不知道就返回转介：“我不知道，你去问下一级吧”）。',
              '<strong>打开网页全流程（无缓存 HTTP/1.1）：</strong>① 先 <strong>DNS 解析域名</strong>拿到 IP → ② 建立 <strong>TCP 连接</strong>（三次握手）→ ③ 交换 <strong>HTTP 请求与响应</strong>。'
            ]
          },
          { type: 'svg', title: 'DNS 递归/迭代查询 & 浏览网页三部曲', svg: SVG.dnsWeb },
          { type: 'heading', text: '3. DHCP 动态分配地址与租约续订（必考简答 #4：DORA）' },
          {
            type: 'text',
            text: '连上校园 Wi-Fi 自动获得 IP 地址、子网掩码、默认网关和 DNS 地址，全靠 {{DHCP}}。首次获取租约有固定四步，首字母连起来正好是 <strong>{{DORA}}（朵拉）</strong>：'
          },
          {
            type: 'interactive',
            widgetId: 'doraWidget'
          },
          {
            type: 'list',
            items: [
              '<strong>DHCP 租约续订三大时间节点（第 6 章 PPT 重点）：</strong>租约到期 <strong>50%</strong> 时客户端向原服务器发 <code>DHCPREQUEST</code> 续租；若失败，在 <strong>87.5%</strong> 时再次发起续订；若 <strong>100%</strong> 到期仍失败，则重新广播 <code>DHCPDISCOVER</code> 重启 DORA 租约生成过程。',
              '<strong>手工更新与地址池管理：</strong>命令行用 <code>ipconfig /release</code> 释放当前租约、<code>ipconfig /renew</code> 立即更新租约；配置地址池时，<strong>排除地址</strong>留给需手工静态配置的服务器，<strong>保留地址</strong>则把固定 IP 长期分配给指定主机。'
            ]
          },
          { type: 'heading', text: '4. Web 应用、URL、HTTP（简答 #3）与 FTP' },
          {
            type: 'list',
            items: [
              '<strong>万维网（WWW）四大核心技术：</strong>用 <strong>{{URL}}</strong> 唯一标识文档，用 <strong>{{HTTP}}</strong>（基于 TCP）实现超链传送，用 <strong>{{HTML}}</strong> 在浏览器中显示页面，用<strong>搜索引擎</strong>查找信息。',
              '<strong>{{URL}}（统一资源定位符）标准格式：</strong><code>&lt;协议&gt;://&lt;主机&gt;:&lt;端口&gt;/&lt;路径&gt;</code>（如 <code>http://www.baidu.com:80/index.html</code>）。URL 字符<strong>对大小写不敏感</strong>；若监听熟知端口 <code>:80</code> 或访问默认文档（如 <code>index.html</code>），两者均可省略。',
              '<strong>{{HTTP}} 请求与响应结构（简答 #3）：</strong>浏览器发 HTTP 请求，服务器返回 HTTP 响应。<br>• <strong>请求报文</strong> = 请求行（方法 + 请求目标 + 版本）+ 请求头 + 空行 + 可选请求体。<br>• <strong>响应报文</strong> = 状态行（版本 + 状态码 + 原因短语）+ 响应头 + 空行 + 可选响应体（承载网页内容）。',
              '<strong>{{FTP}}（文件传输协议）：</strong>底层用 <strong>TCP</strong>，有两条连接：<strong>控制连接</strong>默认服务器端口 <strong>21</strong>（传命令），主动模式<strong>数据连接</strong>默认服务器端口 <strong>20</strong>（传文件），口诀：<strong>21 指挥，20 搬砖</strong>。IIS 中默认允许<strong>匿名访问</strong>；若启用<strong>非匿名访问</strong>，必须同时通过 <strong>FTP 身份验证</strong>和 <strong>FTP 授权规则</strong>。'
            ]
          },
          { type: 'heading', text: '5. 网络应用设计模式（C/S、B/S、P2P）' },
          {
            type: 'table',
            headers: ['架构模式', '角色分工', '核心优点', '主要缺点 / 特点'],
            rows: [
              ['<strong>{{C/S}}</strong><br>Client/Server', '客户端负责交互，服务器负责存储计算，两个独立程序', '充分利用两端硬件、降低通信开销、前后端可独立开发', '需按不同操作系统分别开发，升级需用户手动更新客户端'],
              ['<strong>{{B/S}}</strong><br>Browser/Server', '客户端统一为浏览器，服务端为 Web + 数据库服务器', '<strong>零安装、零维护</strong>（Web 应用即基于 B/S 架构）', '<strong>服务器负荷较重</strong>'],
              ['<strong>{{P2P}}</strong><br>Peer-to-Peer', '点对点对等网络，无固定主从区分', '扩展性强，不依赖单一中心服务器', '<strong>每个节点既可充当客户端，又可充当服务器</strong>']
            ]
          }
        ]
      },
      {
        id: 'l6',
        title: '第 6 讲：传输层 TCP / UDP、确认号与拥塞控制',
        summary: 'TCP vs UDP 区别、TCP 确认号 ACK = seq + 字节数、窗口吞吐量利用率、慢开始与拥塞避免',
        scoreHint: '选填 + 15分计算必考',
        blocks: [
          { type: 'heading', text: '1. 传输层干什么？TCP 和 UDP 怎么选？' },
          {
            type: 'text',
            text: '网络层的 IP 只能把数据送到“那台电脑”，但那台电脑同时开着微信、浏览器、游戏，具体交给谁？靠传输层的<strong>端口号</strong>！所以传输层提供的是<strong>不同主机应用进程之间的端到端通信</strong>。'
          },
          {
            type: 'table',
            headers: ['对比维度', '{{TCP}}（传输控制协议）', '{{UDP}}（用户数据报协议）'],
            rows: [
              ['连接方式', '<strong>面向连接</strong>（先三次握手，用完四次挥手）', '<strong>无连接</strong>（想发直接发）'],
              ['可靠性', '<strong>可靠传输</strong>（确认、超时重传、流量控制、拥塞控制）', '<strong>不可靠</strong>（尽最大努力交付，出错直接丢弃）'],
              ['生活类比', '<strong>挂号信 / 打电话</strong>（确认对方听见，不丢字）', '<strong>平信 / 发广播</strong>（速度快、开销小，丢了不管）'],
              ['典型应用', 'HTTP、HTTPS、FTP、邮件（SMTP）', 'DNS、DHCP、视频通话/直播、RIP']
            ]
          },
          { type: 'heading', text: '2. TCP 确认号计算（选填必拿分！）' },
          {
            type: 'text',
            text: 'TCP 把数据看成一长串按字节编号的水流。收到一个按序到达的数据段后，接收方回复的确认号 <code>ACK</code> 永远等于：<strong>下一个期待收到的字节序号</strong>，即：<code>ACK = seq + 数据字节数</code>。'
          },
          { type: 'svg', title: '一秒算准 TCP 确认号（讲义原例：seq=450，收60字节 → ACK=510）', svg: SVG.tcpAckRuler },
          { type: 'heading', text: '3. 必考计算预览：窗口吞吐量 + 慢开始与拥塞避免' },
          {
            type: 'list',
            items: [
              '<strong>最大吞吐量：</strong>受限于「信道本身带宽」和「窗口每次能发的数据量 ÷ {{RTT}}」两者的较小值，公式：<code>最大吞吐量 = min(带宽, 发送窗口bit数 ÷ RTT)</code>，<code>利用率 = 最大吞吐量 ÷ 带宽 × 100%</code>。',
              '<strong>{{慢开始}}（Slow Start）：</strong>刚开始不知道路堵不堵，把拥塞窗口 <code>{{cwnd}}</code> 设为 <code>1</code>，只要没超过门限 <code>{{ssthresh}}</code>，每过一轮（1 个 RTT）就<strong>翻倍（×2）</strong>，试探网速。',
              '<strong>{{拥塞避免}}：</strong>一旦 <code>cwnd ≥ ssthresh</code>，怕踩油门太猛撞车，改为每轮只<strong>加 1（+1）</strong>，慢慢试探。',
              '<strong>超时处理（讲义课堂模型）：</strong>发生超时说明网堵死了！立刻把<strong>新门限 <code>ssthresh</code> 设为当时 <code>cwnd</code> 的一半</strong>，下一轮 <code>cwnd</code> 回到 <strong><code>1</code></strong> 重新慢开始！'
            ]
          },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 期末讲义特别规则（千万注意！）',
            text: '本课程讲义明确规定了<strong>课堂整轮模型</strong>：当 <code>cwnd &lt; ssthresh</code> 时整轮翻倍，<strong>题设允许整轮倍增跨过阈值时，保留倍增结果</strong>！<br>比如新阈值 <code>ssthresh = 5</code> 时：轮次变化是 <code>1 → 2 → 4 → 8 → 9</code>（因为 4 &lt; 5 整轮翻倍成 8，跨过 5 后下一轮再改为 +1 变 9）。快去「🧮 计算 → ④ TCP窗口与慢开始」里看动态折线图！'
          }
        ]
      },
      {
        id: 'l7',
        title: '第 7 讲：网络安全、加密签名与华为基础命令',
        summary: 'AES 对称加密 vs 非对称公私钥、数字签名、HTTPS 流程、防火墙（简答#5）、DoS（简答#6）、华为 4 条必考命令',
        scoreHint: '选填 + 2道简答',
        blocks: [
          { type: 'heading', text: '1. 加密、数字签名与 HTTPS 组合拳' },
          { type: 'svg', title: '对称加密 / 非对称加密 / 数字签名 / HTTPS 全景图', svg: SVG.httpsCrypto },
          {
            type: 'callout',
            style: 'trap',
            title: '⚠️ 公钥私钥用途极易考反！记住两句口诀',
            text: '• <strong>保密通信（加密）</strong>：用<strong>接收方的公钥</strong>加密 → 只有接收方的<strong>私钥</strong>能解开（寄进上锁邮箱，只有房主有钥匙）。<br>• <strong>证明身份（{{数字签名}}）</strong>：用<strong>签名者的私钥</strong>签名 → 大家用签名者的<strong>公钥</strong>验证（盖私人印章，全天下都能验真假，但别人伪造不了你的印章）！'
          },
          { type: 'heading', text: '2. 必考简答 #5 & #6：防火墙与拒绝服务（DoS）' },
          {
            type: 'list',
            items: [
              '<strong>{{防火墙}}原理与功能：</strong>部署在网络或安全区域边界，检查经过的流量，按<strong>源/目的地址、端口、协议或连接状态</strong>匹配规则，允许或阻断流量。三大功能：<strong>访问控制、隔离安全区域、记录流量/安全事件供审计</strong>。',
              '<strong>拒绝服务（{{DoS}}）：</strong>核心是破坏服务的<strong>可用性</strong>！通过制造异常负载耗尽服务器的<strong>带宽、CPU、内存或连接资源</strong>，导致正常用户访问变慢、失败甚至中断。'
            ]
          },
          { type: 'heading', text: '3. 华为网络设备 4 条必考基础命令（选填送分！）' },
          {
            type: 'text',
            text: '华为路由器/交换机的命令行有不同的“视图”（就像进不同房间干不同事）：尖括号 <code>&lt;Huawei&gt;</code> 是<strong>用户视图</strong>（只能查看/保存），方括号 <code>[Huawei]</code> 是<strong>系统视图</strong>（可以改配置）。'
          },
          {
            type: 'cli',
            html: `<div><span class="cli-prompt">&lt;Huawei&gt;</span> <span class="cli-cmd">system-view</span>  <span class="cli-comment"># 从用户视图进入「系统视图」（可简写 sys）</span></div>
<div><span class="cli-prompt">[Huawei]</span> <span class="cli-cmd">sysname R1</span>   <span class="cli-comment"># 把设备改名为 R1</span></div>
<div><span class="cli-prompt">[R1]</span>     <span class="cli-cmd">quit</span>         <span class="cli-comment"># 返回上一级视图（从系统视图退回用户视图）</span></div>
<div><span class="cli-prompt">&lt;R1&gt;</span>     <span class="cli-cmd">save</span>         <span class="cli-comment"># ⚠️ 必须在「用户视图」下保存当前配置！</span></div>`
          }
        ]
      }
    ],

    // ================= 6 大必考简答题（18 分，带 [[关键词]] 挖空背诵） =================
    essays: [
      {
        id: 'e1',
        title: '简答 1：请简述五层网络体系结构（自上而下）及各层主要功能',
        mnemonic: '口诀「应传网链物」：应用供服务、传输端到端、网络选路由、链路成帧错、物理传比特。',
        scoringTip: '5 层顺序不能倒，每层至少写出 1 个核心功能 + 1 个代表协议或数据单位。',
        answer: '自上而下依次为：<br>1. <strong>[[应用层]]</strong>：为网络应用提供[[通信服务]]，例如 HTTP、DNS。<br>2. <strong>[[传输层]]</strong>：为不同主机的[[应用进程]]提供[[端到端传输]]，例如 TCP、UDP，其中 TCP 可提供[[可靠传输]]。<br>3. <strong>[[网络层]]</strong>：负责[[逻辑寻址]]、[[路由选择]]和 [[IP 分组转发]]。<br>4. <strong>[[数据链路层]]</strong>：在[[相邻节点]]之间[[成帧]]和传送帧，可进行[[差错检测]]。<br>5. <strong>[[物理层]]</strong>：通过传输介质传送[[比特流]]，规定与介质接口有关的特性（机械、电气、功能、规程）。'
      },
      {
        id: 'e2',
        title: '简答 2：什么是网络协议？网络协议的三要素是什么？',
        mnemonic: '口诀「语格、意动、时序速」：语法管格式、语义管动作、时序管顺序速度。',
        scoringTip: '三个要素名称（语法、语义、时序/同步）各占分，后面解释必须准确对应。',
        answer: '网络协议是为进行网络中数据交换而建立的规则、标准或约定，由三要素组成：<br>1. <strong>[[语法]]</strong>：规定数据和控制信息的[[格式]]（结构与编码）。<br>2. <strong>[[语义]]</strong>：规定各字段的[[意义]]、要执行的[[动作]]及相应的[[响应]]。<br>3. <strong>[[时序（同步）]]</strong>：规定事件发生的[[顺序]]、[[时机]]和[[速度匹配]]。'
      },
      {
        id: 'e3',
        title: '简答 3：简述 HTTP/1.1 网页请求与响应过程及报文结构',
        mnemonic: '过程「发请求→处理回响应→解析显示」；结构都是「首行 + 头部 + 空行 + 可选体」。',
        scoringTip: '请求行三项（方法、目标、版本）与状态行三项（版本、状态码、原因短语）是核心踩分点。',
        answer: '以 HTTP/1.1 为例：浏览器向服务器发送 [[HTTP 请求]]，服务器处理后返回 [[HTTP 响应]]，浏览器解析并显示网页内容。<br>• <strong>请求报文组成</strong>：由[[请求行]]、[[请求头]]、[[空行]]及可选[[请求体]]组成；其中请求行包含[[方法]]、[[请求目标]]与[[版本]]。<br>• <strong>响应报文组成</strong>：由[[状态行]]、[[响应头]]、[[空行]]及可选[[响应体]]组成；其中状态行包含[[版本]]、[[状态码]]和[[原因短语]]，响应体可承载网页内容。'
      },
      {
        id: 'e4',
        title: '简答 4：简述 DHCP 的工作过程（首次获取租约）',
        mnemonic: '口诀「DORA 朵拉」：D 广播找、O 提方案、R 广播选、A 确认用！（注意 D 和 R 是广播！）',
        scoringTip: '四个英文步骤（Discover、Offer、Request、ACK）+ 哪一步广播写出来必拿满分。',
        answer: 'DHCP 用于动态分配 IP 地址等网络参数，首次获取租约分为 4 步（记忆顺序 [[DORA]]）：<br>1. <strong>[[Discover]]（发现）</strong>：客户端[[广播]]查找网络中的 DHCP 服务器。<br>2. <strong>[[Offer]]（提供）</strong>：DHCP 服务器回复，向客户端提供可用的 [[IP 地址及配置参数]]。<br>3. <strong>[[Request]]（请求）</strong>：客户端通常[[广播]]声明接受哪台服务器的哪项地址提议。<br>4. <strong>[[ACK]]（确认）</strong>：所选服务器发送确认报文，[[确认租约]]，客户端即可正式使用该配置。'
      },
      {
        id: 'e5',
        title: '简答 5：简述防火墙的工作原理和主要功能',
        mnemonic: '位置「安全边界」，动作「按五元组/状态查规则→放行或阻断」，三功能「控、隔、审」。',
        scoringTip: '必须答出部署位置、匹配依据（地址/端口/协议/状态）、允许或阻断，以及三大功能。',
        answer: '• <strong>工作原理</strong>：防火墙部署在网络或[[安全区域边界]]，对经过的流量进行检查，按照[[源/目的地址]]、[[端口]]、[[协议]]或[[连接状态]]匹配安全规则，决定[[允许]]或[[阻断]]流量。<br>• <strong>主要功能</strong>：① [[访问控制]]；② [[隔离安全区域]]；③ [[记录流量或安全事件供审计]]。'
      },
      {
        id: 'e6',
        title: '简答 6：什么是拒绝服务攻击（DoS）？它的核心危害是什么？',
        mnemonic: '答题三件套：破坏「可用性」+ 耗尽「四类资源」+ 正常用户「慢/败/断」。',
        scoringTip: '讲义明确要求写清三点：① 被耗尽的资源；② 后果；③ 受影响的对象（正常用户）。',
        answer: '拒绝服务（DoS）攻击的核心目标是破坏网络或服务的[[可用性]]。<br>攻击者通过发送大量异常请求或异常负载，耗尽目标系统的[[带宽]]、[[CPU]]、[[内存]]或[[连接资源]]，导致[[正常用户]]访问服务时出现[[变慢]]、[[失败]]或[[中断]]。'
      }
    ],

    // ================= 考前 10 分钟速记小抄 =================
    cheatsheet: [
      {
        title: '⚡ 1. 讲义点名四协议速对表',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>考试问法</th><th>对应协议</th><th>关键特征</th></tr></thead>
          <tbody>
            <tr><td>谁查域名？</td><td><strong>{{DNS}}</strong></td><td>客户端→本地<strong>递归</strong>；本地→各级<strong>迭代</strong></td></tr>
            <tr><td>谁查本地 MAC？</td><td><strong>{{ARP}}</strong></td><td>请求<strong>广播</strong>，应答<strong>单播</strong>；跨网段查<strong>默认网关 MAC</strong></td></tr>
            <tr><td>谁动态分配地址？</td><td><strong>{{DHCP}}</strong></td><td>四步 <strong>{{DORA}}</strong>（Discover/Offer/Request/ACK）</td></tr>
            <tr><td>谁传 ping 回显？</td><td><strong>{{ICMP}}</strong></td><td>回显请求 + 回显应答测试连通性</td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 2. 必背数字与端口大全',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>项目</th><th>必背数值</th></tr></thead>
          <tbody>
            <tr><td>IPv4 / IPv6 地址长度</td><td>IPv4 = <strong>32 位</strong>；IPv6 = <strong>128 位</strong>（8组×16位十六进制）</td></tr>
            <tr><td>FTP 默认端口（TCP）</td><td>控制连接 = <strong>21</strong>；主动模式数据连接 = <strong>20</strong></td></tr>
            <tr><td>常见应用默认端口</td><td>HTTP = <strong>80</strong>；HTTPS = <strong>443</strong>；DNS = <strong>53</strong>；DHCP = 67/68；SMTP = 25</td></tr>
            <tr><td>常见 HTTP 状态码 &amp; TCP</td><td><strong>200</strong> OK ｜ <strong>301/302</strong> 重定向 ｜ <strong>404</strong> 未找到 ｜ <strong>500</strong> 服务器错；TCP <strong>3 次握手建连、4 次挥手释放</strong></td></tr>
            <tr><td>DHCP 租约续订与命令</td><td><strong>50%</strong> 向原服续租 → <strong>87.5%</strong> 重试 → <strong>100%</strong> 重启 DORA；手工 <code>ipconfig /release</code>、<code>/renew</code></td></tr>
            <tr><td>URL 格式 &amp; 应用架构</td><td><code>&lt;协议&gt;://&lt;主机&gt;:&lt;端口&gt;/&lt;路径&gt;</code>（:80 可省）；<strong>B/S</strong> 零安装零维护；<strong>P2P</strong> 节点兼客户与服务器</td></tr>
            <tr><td>RIP 跳数上限</td><td><strong>1–15 跳可达</strong>，<strong>16 跳不可达</strong>；每 30s 发给邻居</td></tr>
            <tr><td>OSPF 骨干区域</td><td><strong>Area 0</strong>（链路状态协议）</td></tr>
            <tr><td>滑动窗口最大发送窗口</td><td>SW = <strong>1</strong>；GBN = <strong>2^k − 1</strong>（k=5→31）；SR = <strong>2^(k−1)</strong>（k=5→16）</td></tr>
            <tr><td>单位换算铁律</td><td>1 B = <strong>8 bit</strong>；1 km = 1000 m；1 Mbit/s = 10⁶ bit/s；1 Gbit/s = 10⁹ bit/s</td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 3. IPv4 子网末字节块长速查表',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>前缀</th><th>掩码末字节</th><th>块长(地址总数)</th><th>通常可用主机数</th></tr></thead>
          <tbody>
            <tr><td><code>/24</code></td><td>0</td><td>256</td><td>254</td></tr>
            <tr><td><code>/25</code></td><td>128</td><td>128</td><td>126</td></tr>
            <tr><td><code>/26</code></td><td>192</td><td>64</td><td>62</td></tr>
            <tr><td><code>/27</code></td><td>224</td><td>32</td><td>30</td></tr>
            <tr><td><code>/28</code></td><td>240</td><td>16</td><td>14</td></tr>
            <tr><td><code>/29</code></td><td>248</td><td>8</td><td>6</td></tr>
            <tr><td><code>/30</code></td><td>252</td><td>4</td><td>2</td></tr>
          </tbody>
        </table></div>`
      },
      {
        title: '⚡ 4. 华为设备 4 条必背基础命令',
        html: `<div class="cli-card">
          <div><span class="cli-cmd">system-view</span> &nbsp;<span class="cli-comment">→ 进入系统视图（尖括号变方括号）</span></div>
          <div><span class="cli-cmd">sysname 设备名</span> &nbsp;<span class="cli-comment">→ 设置设备名称（在系统视图下）</span></div>
          <div><span class="cli-cmd">quit</span> &nbsp;<span class="cli-comment">→ 返回上一级视图</span></div>
          <div><span class="cli-cmd">save</span> &nbsp;<span class="cli-comment">→ 在「用户视图」保存当前配置</span></div>
        </div>`
      },
      {
        title: '⚡ 5. 集线器 vs 交换机 vs 路由器（层数 / 冲突域 / 广播域）',
        html: `<div class="table-wrap"><table>
          <thead><tr><th>设备</th><th>工作层</th><th>隔离冲突域？</th><th>隔离广播域？</th></tr></thead>
          <tbody>
            <tr><td><strong>集线器 (Hub)</strong></td><td>物理层（第 1 层）</td><td>❌ 不隔离（全口 1 个冲突域）</td><td>❌ 不隔离</td></tr>
            <tr><td><strong>{{交换机}} (Switch)</strong></td><td>数据链路层（第 2 层）</td><td>✅ <strong>隔离</strong>（每口独立冲突域）</td><td>❌ 不隔离</td></tr>
            <tr><td><strong>{{路由器}} (Router)</strong></td><td>网络层（第 3 层）</td><td>✅ <strong>隔离</strong></td><td>✅ <strong>隔离二层广播</strong></td></tr>
          </tbody>
        </table></div>`
      }
    ],

    // 词典与题库由 net-2026-bank.js 注入
    glossary: [],
    quizzes: []
  });
})();
