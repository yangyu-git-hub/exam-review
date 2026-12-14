/**
 * 全站 3 门课 · 21 讲随堂巩固练习库（共 84 题）
 * 题型：
 *   - cloze : 卡片填词（点选词卡自动填入句子空位，含干扰词）
 *   - tf    : 是非判断（专打期末高频陷阱）
 *   - mcq   : 速测单选（即时检验核心概念与公式）
 */
(function () {
  'use strict';

  // ==================== 一、计算机网络及应用（7 讲 × 4 题 = 28 题） ====================
  window.ExamSprint.registerLessonDrills('net-2026', {
    l1: [
      {
        id: 'nd-l1-1',
        type: 'cloze',
        prompt: '网络协议的三要素中，规定数据与控制信息格式的是 {{0}}，规定字段含义与执行动作的是 {{1}}，规定事件顺序与速度匹配的是 {{2}}。',
        answers: ['语法', '语义', '时序（同步）'],
        distractors: ['拓扑', '复用'],
        explain: '口诀「语格、意动、时序速」：语法管格式，语义管含义与动作，时序（同步）管顺序、时机与速度匹配。'
      },
      {
        id: 'nd-l1-2',
        type: 'cloze',
        prompt: '五层网络体系结构自上而下依次是：应用层 → {{0}} → {{1}} → 数据链路层 → {{2}}。',
        answers: ['传输层', '网络层', '物理层'],
        distractors: ['会话层', '表示层'],
        explain: '牢记口诀「应—传—网—链—物」！五层结构里没有 OSI 七层中的会话层和表示层。'
      },
      {
        id: 'nd-l1-3',
        type: 'tf',
        prompt: '网络层负责「应用进程到应用进程」的端到端通信，而传输层负责「主机到主机」的逻辑寻址与转发。',
        answer: false,
        explain: '刚好说反了！网络层负责「主机到主机」的路由转发，传输层（依靠端口号）才负责「应用进程到应用进程」的端到端通信。'
      },
      {
        id: 'nd-l1-4',
        type: 'mcq',
        prompt: '分组交换的核心转发方式以及现代互联网前身分别是？',
        options: [
          '存储转发 + ARPANET',
          '独占线路 + Ethernet',
          '电路交换 + ARPANET',
          '广播转发 + ATM'
        ],
        answer: 0,
        explain: 'ARPANET 是早期最具代表性的分组交换网络，路由器对每个分组采用「存储转发」，无需提前独占整条线路。'
      }
    ],

    l2: [
      {
        id: 'nd-l2-1',
        type: 'cloze',
        prompt: '物理层接口的四大特性可用口诀「机电功规」记住：机械特性、{{0}}、{{1}} 与 {{2}}。',
        answers: ['电气特性', '功能特性', '规程特性'],
        distractors: ['透明特性', '路由特性'],
        explain: '物理层接口 4 特性：机械（形状尺寸）、电气（电压范围）、功能（电平含义）、规程/过程（事件顺序）。'
      },
      {
        id: 'nd-l2-2',
        type: 'cloze',
        prompt: '四大信道复用中，FDM 划分的是 {{0}}，TDM 划分的是 {{1}}，WDM 划分的是 {{2}}，CDM 划分的是码序列。',
        answers: ['频段', '时隙', '光波长'],
        distractors: ['IP 地址', '端口号'],
        explain: '按英文首字母秒记：F=Frequency(频段)、T=Time(时隙)、W=Wavelength(光波长)、C=Code(码序列)。'
      },
      {
        id: 'nd-l2-3',
        type: 'tf',
        prompt: '提高链路的发送速率（带宽）可以同时显著减小「发送时延」和「传播时延」。',
        answer: false,
        explain: '考试头号陷阱！提高带宽只会减小「发送时延」（数据长度 ÷ 带宽），绝对不会减小「传播时延」（距离 ÷ 电磁波速度）。'
      },
      {
        id: 'nd-l2-4',
        type: 'mcq',
        prompt: '数据包在路由器输出队列中等待被发送出去所耗费的时间，属于四类时延中的哪一种？',
        options: ['处理时延', '发送时延', '排队时延', '传播时延'],
        answer: 2,
        explain: '在输入/输出队列里排队等待处理或发送的时间就是「排队时延」。'
      }
    ],

    l3: [
      {
        id: 'nd-l3-1',
        type: 'cloze',
        prompt: '数据链路层的传输单位是 {{0}}，其三大基本功能是封装成帧、{{1}} 和 {{2}}。',
        answers: ['帧', '透明传输', '差错检测'],
        distractors: ['比特流', '路由选择'],
        explain: '链路层把网络层分组封装成「帧」，通过转义/填充实现「透明传输」，并常用 CRC 做「差错检测」。'
      },
      {
        id: 'nd-l3-2',
        type: 'cloze',
        prompt: '用 k 位给帧编号时，GBN 发送窗口上限是 {{0}}、接收窗口为 {{1}}；SR 发送和接收窗口上限均为 {{2}}。',
        answers: ['2^k − 1', '1', '2^(k−1)'],
        distractors: ['2^k', 'k − 1'],
        explain: 'GBN 减 1 在外面（如 k=5 → 31），接收窗口恒为 1；SR 减 1 在指数上（如 k=5 → 16），发收窗口等大。'
      },
      {
        id: 'nd-l3-3',
        type: 'tf',
        prompt: '现代全双工交换式以太网无需运行 CSMA/CD 碰撞检测，且交换机每个端口各自划分独立冲突域。',
        answer: true,
        explain: '完全正确！全双工交换机每个端口都是独立冲突域，不会发生碰撞，因此无需 CSMA/CD（注意：单独用 CRC 检错仍不算可靠传输）。'
      },
      {
        id: 'nd-l3-4',
        type: 'mcq',
        prompt: '采用 5 位二进制对帧编号（k = 5），使用选择重传协议（SR）时，发送窗口最大可设为多少？',
        options: ['15', '32', '31', '16'],
        answer: 3,
        explain: 'SR 发送窗口上限 = 2^(k−1) = 2^4 = 16（若是 GBN 才是 2^5 − 1 = 31）。'
      }
    ],

    l4: [
      {
        id: 'nd-l4-1',
        type: 'cloze',
        prompt: 'IPv6 地址长度为 {{0}} 位；其中 {{1}} 表示环回地址，{{2}} 表示链路本地单播地址块。',
        answers: ['128', '::1/128', 'FE80::/10'],
        distractors: ['32', 'FF02::1'],
        explain: 'IPv6 共 128 位（8 组 16 位十六进制）；:: 为未指定地址，::1/128 为环回，FE80::/10 为链路本地单播，FF02::1 为所有节点组播。'
      },
      {
        id: 'nd-l4-2',
        type: 'cloze',
        prompt: '动态路由中，RIP 属于 {{0}} 协议且 {{1}} 跳表示不可达；OSPF 属于 {{2}} 协议且以 Area 0 为骨干区域。',
        answers: ['距离矢量', '16', '链路状态'],
        distractors: ['15', '洪泛广播'],
        explain: 'RIP 按跳数选路，1–15 跳可达、16 跳不可达；OSPF 属于链路状态协议，支持多区域且 Area 0 为骨干区域。'
      },
      {
        id: 'nd-l4-3',
        type: 'tf',
        prompt: '压缩 IPv6 地址时，如果地址里出现两段不相邻的全零组，可以把两段都写成双冒号 "::"。',
        answer: false,
        explain: '双冒号 "::" 在整个 IPv6 地址中最多只能使用一次！用两次就无法推算每段分别省略了多少组 0。'
      },
      {
        id: 'nd-l4-4',
        type: 'mcq',
        prompt: '路由器查表时发现多条路由都能匹配目的 IP，按什么原则选路？且数据包每经过一台路由器 TTL 会怎样？',
        options: [
          '最短前缀匹配；TTL 加 1',
          '随机匹配；TTL 保持不变',
          '最长前缀匹配；TTL 减 1，为 0 时丢弃',
          '最长前缀匹配；TTL 减 2'
        ],
        answer: 2,
        explain: '路由器严格执行「最长前缀匹配」（掩码越长越精确），并且每经一跳 TTL 减 1，减到 0 立刻丢弃以防死循环。'
      }
    ],

    l5: [
      {
        id: 'nd-l5-1',
        type: 'cloze',
        prompt: '四大协议定位：查域名找 IP 用 {{0}}，已知下一跳 IP 查 MAC 用 {{1}}，动态分配 IP 用 {{2}}，ping 连通测试用 ICMP。',
        answers: ['DNS', 'ARP', 'DHCP'],
        distractors: ['FTP', 'HTTP'],
        explain: '讲义点名四连问：DNS（域名）→ ARP（MAC）→ DHCP（动态地址）→ ICMP（ping 回显）。'
      },
      {
        id: 'nd-l5-2',
        type: 'cloze',
        prompt: 'ARP 请求通常以 {{0}} 发送，ARP 应答以 {{1}} 返回；跨网段通信时，主机用 ARP 查询的是 {{2}} 的 MAC 地址。',
        answers: ['广播', '单播', '默认网关'],
        distractors: ['组播', '目标外网服务器'],
        explain: '跨网段发包时，二层帧只能送给同一局域网里的「默认网关（路由器）」，所以 ARP 查的是网关 MAC！'
      },
      {
        id: 'nd-l5-3',
        type: 'tf',
        prompt: 'DHCP 首次获取地址的 DORA 四步中，客户端发出的 Discover 和 Request 通常都采用广播；FTP 控制端口默认是 21、主动数据端口默认是 20。',
        answer: true,
        explain: '完全正确！DORA 中 D 和 R 都是客户端广播；FTP 口诀「21 指挥（控制），20 搬砖（数据）」。'
      },
      {
        id: 'nd-l5-4',
        type: 'mcq',
        prompt: '无本地缓存的 HTTP/1.1 浏览器打开一个新网页时，正确的协议先后顺序是？',
        options: [
          'TCP 三次握手 → DNS 解析 → HTTP 请求响应',
          'DHCP 分配 → HTTP 响应 → DNS 解析',
          'HTTP 请求 → DNS 解析 → TCP 握手',
          'DNS 解析 → TCP 三次握手 → HTTP 请求响应'
        ],
        answer: 3,
        explain: '必须先靠 DNS 把域名翻译成 IP，再通过 TCP 三次握手建立可靠连接，最后才能发 HTTP 请求并收响应。'
      }
    ],

    l6: [
      {
        id: 'nd-l6-1',
        type: 'cloze',
        prompt: 'TCP 提供 {{0}} 的可靠传输，适用 HTTP/FTP；UDP 是 {{1}} 的不可靠传输，适用 {{2}} 和实时视频通话。',
        answers: ['面向连接', '无连接', 'DNS / DHCP'],
        distractors: ['广播式', 'SMTP 邮件'],
        explain: 'TCP 像挂号信（面向连接、可靠，用于 HTTP/FTP/SMTP）；UDP 像平信（无连接、开销小，用于 DNS/DHCP/直播/RIP）。'
      },
      {
        id: 'nd-l6-2',
        type: 'cloze',
        prompt: 'TCP 拥塞控制中，cwnd < ssthresh 时执行 {{0}}（每轮翻倍）；达到阈值后进入 {{1}}（每轮 +1）；一旦发生超时，新 ssthresh 设为当前 cwnd 的 {{2}} 且 cwnd 回到 1。',
        answers: ['慢开始', '拥塞避免', '一半'],
        distractors: ['快速重传', '两倍'],
        explain: '慢开始指数倍增（×2），拥塞避免线性加一（+1）；超时后门限减半、cwnd 归 1 重来。'
      },
      {
        id: 'nd-l6-3',
        type: 'tf',
        prompt: '按序收到起始序号 seq = 450、长度 60 字节的普通 TCP 数据段后，接收方返回的确认号 ACK 应为 510。',
        answer: true,
        explain: '正确！这 60 字节编号为 450~509，确认号 ACK 表示「下一个期待收到的字节序号」，即 ACK = 450 + 60 = 510！'
      },
      {
        id: 'nd-l6-4',
        type: 'mcq',
        prompt: '按本课程课堂整轮模型，超时后新门限 ssthresh = 5、cwnd = 1，接下来连续 4 轮的 cwnd 变化依次为？',
        options: [
          '1 → 2 → 4 → 8 → 9',
          '1 → 2 → 4 → 5 → 6',
          '1 → 2 → 3 → 4 → 5',
          '1 → 4 → 8 → 16 → 17'
        ],
        answer: 0,
        explain: '讲义特别规定：cwnd < ssthresh 时整轮翻倍且允许跨过阈值！4 < 5 整轮翻倍得 8，下一轮因 8 ≥ 5 进入拥塞避免 +1 得 9。'
      }
    ],

    l7: [
      {
        id: 'nd-l7-1',
        type: 'cloze',
        prompt: '非对称加密中：保密传输用 {{0}} 加密、{{1}} 解密；而数字签名则用 {{2}} 签名、签名者公钥验证。',
        answers: ['接收方公钥', '接收方私钥', '签名者私钥'],
        distractors: ['对称密钥', '发送方公钥'],
        explain: '防搞反口诀：加密寄给别人→锁用接收方公钥、钥匙是接收方私钥；签名证明“是我写的”→只有自己有的签名者私钥盖章！'
      },
      {
        id: 'nd-l7-2',
        type: 'cloze',
        prompt: '华为设备命令行中，输入 {{0}} 从用户视图进入系统视图，用 {{1}} 修改设备名，退回用户视图后用 {{2}} 保存配置。',
        answers: ['system-view', 'sysname', 'save'],
        distractors: ['config', 'write'],
        explain: '华为 4 条必考命令：<Huawei> system-view → [Huawei] sysname R1 → quit → <R1> save（save 必须在用户视图执行）。'
      },
      {
        id: 'nd-l7-3',
        type: 'tf',
        prompt: 'HTTPS 通常先用非对称加密机制完成身份认证或协商会话密钥，再用对称加密（如 AES）保护后续大量应用数据。',
        answer: true,
        explain: '完全正确！非对称管安全认证与传钥匙，对称加密（AES）管高速加密海量网页数据，强强联手。'
      },
      {
        id: 'nd-l7-4',
        type: 'mcq',
        prompt: '关于防火墙的核心功能，以下哪一项描述最准确？',
        options: [
          '只能查杀主机硬盘里的木马病毒',
          '在安全边界按规则执行访问控制、隔离安全区域并记录审计日志',
          '专门用于提高局域网的无线传输带宽',
          '替代路由器完成跨国 BGP 动态选路'
        ],
        answer: 1,
        explain: '简答 #5 必背三大功能：访问控制、隔离安全区域、记录流量/安全事件供审计。'
      }
    ]
  });

  // ==================== 二、Python 程序设计（7 讲 × 4 题 = 28 题） ====================
  window.ExamSprint.registerLessonDrills('py-2026', {
    p1: [
      {
        id: 'pd-p1-1',
        type: 'cloze',
        prompt: 'Python 中：幂运算 ** 采用 {{0}} 结合，所以 2 ** 3 ** 2 = {{1}}；逻辑短路 0 or 5 会直接返回 {{2}}。',
        answers: ['从右往左', '512', '5'],
        distractors: ['从左往右', '64', 'True'],
        explain: '2 ** (3 ** 2) = 2 ** 9 = 512；or 短路返回真正起决定作用的原值（0 为假，所以返回 5，不是 True！）。'
      },
      {
        id: 'pd-p1-2',
        type: 'cloze',
        prompt: 'eval() 传入的必须是 {{0}}，eval("222*3") 的结果是 {{1}}，而 17 // 5 + 17 % 5 的结果是 {{2}}。',
        answers: ['字符串', '666', '5'],
        distractors: ['整数', '222222222', '5.4'],
        explain: 'eval(222*3) 传整数会直接报 TypeError；17 // 5 = 3，17 % 5 = 2，相加得 5。'
      },
      {
        id: 'pd-p1-3',
        type: 'tf',
        prompt: '表达式 eval(\'222\' * 3) 的计算结果是 666。',
        answer: false,
        explain: '超级大坑！引号在里面，先算字符串重复 \'222\' * 3 得到 "222222222"，再 eval 变成整数 222222222！'
      },
      {
        id: 'pd-p1-4',
        type: 'mcq',
        prompt: '以下哪个是 Python 中合法的变量名？',
        options: ['2score', 'my-name', '_total_1', 'class'],
        answer: 2,
        explain: '变量名只能由字母、数字、下划线组成，不能以数字开头，不能含减号，也不能是关键字（如 class）。'
      }
    ],

    p2: [
      {
        id: 'pd-p2-1',
        type: 'cloze',
        prompt: '用 format() 解包时：占位符是空花括号 {} 要把列表 t1 写成 {{0}}；占位符带键名 {name} 要把字典 d1 写成 {{1}}。',
        answers: ['*t1', '**d1'],
        distractors: ['&t1', '*d1'],
        explain: '1 颗星 * 拆列表为位置参数，2 颗星 ** 拆字典为关键字参数（name=..., age=...）。'
      },
      {
        id: 'pd-p2-2',
        type: 'cloze',
        prompt: 'max("python") 按 ASCII 码返回 {{0}}；"{:.2f}".format(3.5) 的结果是 {{1}}；去首尾空白用 {{2}}。',
        answers: ["'y'", '"3.50"', 'strip()'],
        distractors: ["'p'", '"3.5"', 'split()'],
        explain: '字母表里 y 排在最靠后；:.2f 强制保留两位小数不足补 0；strip() 去除首尾空格与换行。'
      },
      {
        id: 'pd-p2-3',
        type: 'tf',
        prompt: '执行 "a,,b,".split(",") 时，每个逗号两侧都会切开并保留空字符串，结果是 [\'a\', \'\', \'b\', \'\']。',
        answer: true,
        explain: '完全正确！只有不传参的 split() 才合并连续空白；一旦显式指定分隔符 ","，3 个逗号必切出 4 份（含空串 ""）！'
      },
      {
        id: 'pd-p2-4',
        type: 'mcq',
        prompt: '若 s = "Python"，则切片 s[-4:-1] 的结果是？',
        options: ['"tho"', '"yth"', '"hon"', '"thon"'],
        answer: 0,
        explain: '索引：P(-6) y(-5) t(-4) h(-3) o(-2) n(-1)，切片左闭右开取 -4, -3, -2 → "tho"。'
      }
    ],

    p3: [
      {
        id: 'pd-p3-1',
        type: 'cloze',
        prompt: '只含一个数字 5 的单元素元组必须写成 {{0}}；求两个集合交集用运算符 {{1}}；要删除并返回列表末尾元素应调用 {{2}}。',
        answers: ['(5,)', '&', 'pop()'],
        distractors: ['(5)', '+', 'remove()'],
        explain: '(5) 只是整数 5，加逗号 (5,) 才是元组；集合交集用 &；pop() 会删除并返回该元素。'
      },
      {
        id: 'pd-p3-2',
        type: 'cloze',
        prompt: 'b = {{0}} 会切出列表 a 的独立副本；而 {{1}} 会返回排好序的新列表且不改动原列表 a。',
        answers: ['a[:]', 'sorted(a)'],
        distractors: ['a', 'a.sort()'],
        explain: 'b = a 只是起别名（改 b 会连带改 a），a[:] 是浅拷贝副本；a.sort() 原地修改返回 None，sorted(a) 返回新列表。'
      },
      {
        id: 'pd-p3-3',
        type: 'tf',
        prompt: 'len([1, [2, 3], 4]) 的返回值是 4，因为列表里一共有 4 个数字。',
        answer: false,
        explain: 'len() 只数最外层元素个数！[2, 3] 作为一个整体只算 1 个元素，所以长度是 3。'
      },
      {
        id: 'pd-p3-4',
        type: 'mcq',
        prompt: '列表推导式 [x*x for x in range(6) if x % 2 == 1] 的结果是？',
        options: ['[0, 4, 16]', '[1, 3, 5]', '[1, 4, 9, 16, 25]', '[1, 9, 25]'],
        answer: 3,
        explain: '先从 range(6)（0~5）中筛出奇数 1, 3, 5，再分别平方得到 [1, 9, 25]。'
      }
    ],

    p4: [
      {
        id: 'pd-p4-1',
        type: 'cloze',
        prompt: '定义函数 def f(a, b=2, {{0}}) 时，多余的位置参数会被打包成 {{1}}；而一行匿名函数用关键字 {{2}} 定义。',
        answers: ['*args', '元组', 'lambda'],
        distractors: ['**args', '列表', 'yield'],
        explain: '*args 收集多余位置参数打包为元组（tuple）；lambda x: ... 用于定义一行迷你匿名函数。'
      },
      {
        id: 'pd-p4-2',
        type: 'cloze',
        prompt: '在函数内部若想修改外部的全局变量 x，必须先声明 {{0}}；否则直接写 x = 20 只会创建一个新的 {{1}}。',
        answers: ['global x', '局部变量'],
        distractors: ['extern x', '默认参数'],
        explain: '不写 global 直接赋值，Python 视其为局部变量，外部同名全局变量纹丝不动。'
      },
      {
        id: 'pd-p4-3',
        type: 'tf',
        prompt: '将默认参数写成 items=None 并在函数内写 if items is None: items = []，可以避免多次调用共用同一个默认列表。',
        answer: true,
        explain: '完全正确！这就是修复可变默认参数 [] 陷阱的标准安全写法，每次调用都会创建全新的空列表。'
      },
      {
        id: 'pd-p4-4',
        type: 'mcq',
        prompt: '已知 def f(a, b=2, *args): return a + b + sum(args)，调用 f(1, 3, 4, 5) 的结果是？',
        options: ['13', '11', '15', '报错 TypeError'],
        answer: 0,
        explain: '位置依次对应：a=1，b=3（覆盖默认值 2），多余的 4 和 5 打包为 args=(4, 5)，总和 = 1+3+9 = 13。'
      }
    ],

    p5: [
      {
        id: 'pd-p5-1',
        type: 'cloze',
        prompt: '函数里只要包含 {{0}} 就是生成器函数，调用它时返回生成器对象，必须用 {{1}} 或 for 循环才会推进执行，且生成器只能消费 {{2}}。',
        answers: ['yield', 'next()', '一次'],
        distractors: ['return', 'run()', '无限次'],
        explain: '生成器遇到 yield 就暂停吐出值，下次 next() 从断点继续；全部迭代完后再消费就是空的。'
      },
      {
        id: 'pd-p5-2',
        type: 'cloze',
        prompt: '执行 import math as m 后必须调用 {{0}}；在包的 __init__.py 中定义 {{1}} 可以控制 from pkg import * 导入的模块列表。',
        answers: ['m.sqrt(9)', '__all__'],
        distractors: ['math.sqrt(9)', '__main__'],
        explain: '起了别名 m 后原名 math 不会绑定到当前命名空间；__all__ 决定通配符 * 导入哪些名字。'
      },
      {
        id: 'pd-p5-3',
        type: 'tf',
        prompt: '调用带 yield 的生成器函数 g = gen() 时，函数体内的第一行 print() 会立刻执行一次。',
        answer: false,
        explain: '陷阱 1！g = gen() 根本不会运行函数里的任何代码，只是拿到一个待命的生成器对象，直到第一次 next(g) 才开始跑。'
      },
      {
        id: 'pd-p5-4',
        type: 'mcq',
        prompt: '生成器 g 依次产出 0, 1, 4。先执行一次 next(g) 后，再执行 list(g)，结果是什么？',
        options: ['[0, 1, 4]', '[1, 4]', '[]', '报错 StopIteration'],
        answer: 1,
        explain: '生成器是一次性的！next(g) 已经消费掉 0，剩下的 list(g) 只拿到 [1, 4]；若再 list(g) 一次才会是 []。'
      }
    ],

    p6: [
      {
        id: 'pd-p6-1',
        type: 'cloze',
        prompt: '文件打开模式中：{{0}} 会清空原内容重写，{{1}} 会保留原内容并在末尾追加，{{2}} 允许读写且不清空但文件不存在会报错。',
        answers: ['"w"', '"a"', '"r+"'],
        distractors: ['"r"', '"x"'],
        explain: '记住对比表：w/w+ 清空可新建，a/a+ 末尾追加可新建，r/r+ 不清空但文件不存在会报 FileNotFoundError。'
      },
      {
        id: 'pd-p6-2',
        type: 'cloze',
        prompt: 'UTF-8 编码下，1 个中文汉字占 {{0}} 字节；查看当前文件指针字节偏移量用 {{1}}，把指针拉回开头用 {{2}}。',
        answers: ['3', 'tell()', 'seek(0)'],
        distractors: ['2', 'pos()', 'reset()'],
        explain: 'UTF-8 汉字 3 字节、英文 1 字节；w+ 写完后指针停在末尾，必须 seek(0) 回到开头才能读出刚写的内容！'
      },
      {
        id: 'pd-p6-3',
        type: 'tf',
        prompt: '用 f.readlines() 读取内容为 "a\\nb\\n" 的文件时，首元素 lines[0] 是不含换行符的 "a"，长度为 1。',
        answer: false,
        explain: 'readlines() 读出来的每一行末尾都带着换行符 \\n！所以 lines[0] 是 "a\\n"，len(lines[0]) 等于 2。'
      },
      {
        id: 'pd-p6-4',
        type: 'mcq',
        prompt: '以 UTF-8 写入 10 个中文汉字 "数据科学与大数据技术" 后，立刻调用 f.tell() 的返回值是？',
        options: ['10', '20', '30', '40'],
        answer: 2,
        explain: 'UTF-8 中每个汉字占 3 个字节，10 × 3 = 30，f.tell() 返回字节偏移量 30。'
      }
    ],

    p7: [
      {
        id: 'pd-p7-1',
        type: 'cloze',
        prompt: 'range() 遵循 {{0}} 原则，所以 range(2, 8, 2) 生成 {{1}}；跳过本次循环剩余语句立刻进入下一轮用 {{2}}。',
        answers: ['左闭右开', '2, 4, 6', 'continue'],
        distractors: ['左闭右闭', '2, 4, 6, 8', 'break'],
        explain: 'range(start, stop, step) 永远不包含 stop；continue 跳过本轮，break 砸碎整层循环。'
      },
      {
        id: 'pd-p7-2',
        type: 'cloze',
        prompt: '在 for ... else 结构中，只有当循环 {{0}}（即从未触发 {{1}}）时，else 分支才会执行。',
        answers: ['正常结束', 'break'],
        distractors: ['遇到 continue', '报错异常'],
        explain: '把 for...else 里的 else 理解成「如果没有被 break 打断，就执行」。'
      },
      {
        id: 'pd-p7-3',
        type: 'tf',
        prompt: '在 for 循环中执行 continue 会跳过本轮剩余代码并直接进入下一轮，但本轮依然消耗一次循环次数。',
        answer: true,
        explain: '完全正确！编程第 19–21 题（有限次密码/猜数验证）里，输入非法提示后用 continue 依然会占掉一次机会！'
      },
      {
        id: 'pd-p7-4',
        type: 'mcq',
        prompt: '执行 count = 0; for i in range(3): for j in range(i): count += 1 后，count 的值是？',
        options: ['2', '9', '6', '3'],
        answer: 3,
        explain: 'i=0 时内层 0 次，i=1 时 1 次，i=2 时 2 次，累计 0 + 1 + 2 = 3。'
      }
    ]
  });

  // ==================== 三、PostgreSQL 数据库（7 讲 × 4 题 = 28 题） ====================
  window.ExamSprint.registerLessonDrills('pg-2026', {
    pg1: [
      {
        id: 'gd-pg1-1',
        type: 'cloze',
        prompt: '存金额应首选定点数 {{0}}；SQL 标准自增列写法是 {{1}}；限制价格非负 price >= 0 应使用 {{2}} 约束。',
        answers: ['NUMERIC', 'GENERATED ALWAYS AS IDENTITY', 'CHECK'],
        distractors: ['FLOAT', 'UNIQUE'],
        explain: 'NUMERIC 精确无浮点误差；IDENTITY 是 SQL 标准且与表强绑定；CHECK 用于校验列值条件。'
      },
      {
        id: 'gd-pg1-2',
        type: 'cloze',
        prompt: '外键删除策略中：删父行同时删子行用 {{0}}，子表有引用时拒绝删父行用 {{1}}，删父行后子表外键变空用 {{2}}。',
        answers: ['ON DELETE CASCADE', 'ON DELETE RESTRICT', 'ON DELETE SET NULL'],
        distractors: ['ON DELETE DROP', 'ON DELETE IGNORE'],
        explain: '简答 #11 高频：CASCADE 级联删、RESTRICT 拒绝删、SET NULL 置空。'
      },
      {
        id: 'gd-pg1-3',
        type: 'tf',
        prompt: '一张表里主键（PRIMARY KEY）和唯一约束（UNIQUE）一样，都允许出现 NULL 值，且每张表只能建一个 UNIQUE。',
        answer: false,
        explain: '全反了！主键 = 唯一 + 非空（每表仅 1 个）；UNIQUE 约束允许 NULL，且一张表可以建多个 UNIQUE。'
      },
      {
        id: 'gd-pg1-4',
        type: 'mcq',
        prompt: 'ER 图转关系模式时，两个实体之间的 M:N（多对多）联系应该如何处理？',
        options: [
          '单独建一张中间关联表，以双方主键组合为复合主键，并带上联系属性',
          '把任意一方主键塞进另一张表即可',
          '把两张表强行合并成一张大表',
          '不需要设置任何外键'
        ],
        answer: 0,
        explain: '1:N 把 1 方主键塞给 N 方当外键；M:N 必须拆出中间表（如订单明细），复合主键 + 联系属性（如数量）。'
      }
    ],

    pg2: [
      {
        id: 'gd-pg2-1',
        type: 'cloze',
        prompt: '判断列是否为空必须写 {{0}}；统计包含 NULL 的所有行数用 {{1}}，而忽略 NULL 值的列计数用 {{2}}。',
        answers: ['IS NULL', 'COUNT(*)', 'COUNT(列名)'],
        distractors: ['= NULL', 'SUM(*)'],
        explain: 'NULL 表示「未知」，NULL = NULL 结果不是 TRUE；COUNT(*) 计全行，COUNT(列名) 跳过 NULL。'
      },
      {
        id: 'gd-pg2-2',
        type: 'cloze',
        prompt: '关系代数中：纵向挑列（对应 SELECT）是投影符号 {{0}}，横向筛行（对应 WHERE）是选择符号 {{1}}；R(m行) 与 S(n行) 笛卡尔积有 {{2}} 行。',
        answers: ['π', 'σ', 'm × n'],
        distractors: ['⋈', 'm + n'],
        explain: '巧记：π 像两根竖腿专门切列，σ 挑满足条件的行，笛卡尔积 R × S 行数为 m × n。'
      },
      {
        id: 'gd-pg2-3',
        type: 'tf',
        prompt: '在 SQL 逻辑执行顺序中，WHERE 在 SELECT 之前执行，因此不能在 WHERE 里直接使用 SELECT 定义的列别名。',
        answer: true,
        explain: '完全正确！执行顺序为 FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT；WHERE 早于 SELECT，所以不能用列别名（ORDER BY 可以）。'
      },
      {
        id: 'gd-pg2-4',
        type: 'mcq',
        prompt: '使用 GROUP BY 分组查询时，SELECT 列表中出现的非聚合普通列必须满足什么规则？',
        options: [
          '可以任意写任何列',
          '只能写主键，不能写姓名等文本列',
          '必须全部出现在 GROUP BY 子句中，否则报错',
          '必须加 DISTINCT 才能运行'
        ],
        answer: 2,
        explain: 'GROUP BY 铁律（选择 12/37 必考）：SELECT 中的普通列必须全部写在 GROUP BY 里，否则直接报错！'
      }
    ],

    pg3: [
      {
        id: 'gd-pg3-1',
        type: 'cloze',
        prompt: '查询「含无订单客户（显示 0）」时：必须用 {{0}} 保留全部客户，算订单数写 {{1}}，算总金额要套 {{2}} 把 NULL 变 0。',
        answers: ['LEFT JOIN', 'COUNT(右表主键)', 'COALESCE(SUM(...), 0)'],
        distractors: ['INNER JOIN', 'COUNT(*)'],
        explain: '编程题三大保命法则：LEFT JOIN 保左表、COUNT(右表主键) 防把 0 算成 1、COALESCE 防 SUM 得 NULL！'
      },
      {
        id: 'gd-pg3-2',
        type: 'cloze',
        prompt: '只保留两表都匹配上的交集行用 {{0}}；若要判断子查询是否存在满足条件的行，常用 {{1}} / NOT EXISTS。',
        answers: ['INNER JOIN', 'EXISTS'],
        distractors: ['FULL OUTER JOIN', 'HAVING'],
        explain: 'INNER JOIN 取交集；EXISTS 只要子查询能找到至少一行就返回 TRUE，常用来写“买过/没买过某类商品”查询。'
      },
      {
        id: 'gd-pg3-3',
        type: 'tf',
        prompt: '用 LEFT JOIN 统计每位客户的订单数时，写 COUNT(*) 可以让没有订单的客户正确显示为 0。',
        answer: false,
        explain: '大坑！LEFT JOIN 会为无订单客户补一行右表全 NULL 的记录，COUNT(*) 会把它算成 1！必须写 COUNT(o.order_id)！'
      },
      {
        id: 'gd-pg3-4',
        type: 'mcq',
        prompt: '下面哪段 SQL 能正确返回每位客户的总消费金额（没下过单的客户显示 0）？',
        options: [
          'SELECT c.cust_name, SUM(o.total) FROM customer c INNER JOIN orders o ON c.cust_id=o.cust_id GROUP BY c.cust_id, c.cust_name;',
          'SELECT c.cust_name, COUNT(*) FROM customer c LEFT JOIN orders o ON c.cust_id=o.cust_id GROUP BY c.cust_name;',
          'SELECT c.cust_name, SUM(o.total) FROM customer c FULL JOIN orders o ON c.cust_id=o.cust_id;',
          'SELECT c.cust_name, COALESCE(SUM(o.total), 0) FROM customer c LEFT JOIN orders o ON c.cust_id=o.cust_id GROUP BY c.cust_id, c.cust_name;'
        ],
        answer: 3,
        explain: 'LEFT JOIN 保留无订单客户 + COALESCE(SUM(o.total), 0) 把 NULL 转为 0 + GROUP BY 包含全部非聚合列！注意 orders 表总金额列名为 total。'
      }
    ],

    pg4: [
      {
        id: 'gd-pg4-1',
        type: 'cloze',
        prompt: 'PostgreSQL 的 {{0}} 子句可返回刚增删改的行；主键冲突时自动转更新用 {{1}}；从时间戳提取月份用 {{2}}。',
        answers: ['RETURNING', 'ON CONFLICT ... DO UPDATE', 'EXTRACT(MONTH FROM ...)'],
        distractors: ['OUTPUT', 'REPLACE INTO'],
        explain: '三大 PG 考试特色语法糖：RETURNING、ON CONFLICT (UPSERT)、EXTRACT(MONTH FROM order_time)。'
      },
      {
        id: 'gd-pg4-2',
        type: 'cloze',
        prompt: '普通视图 {{0}} 存储物理数据、始终反映基表最新状态；物化视图将结果存在磁盘上，基表变动后需手动执行 {{1}} 刷新。',
        answers: ['不', 'REFRESH MATERIALIZED VIEW'],
        distractors: ['自动', 'UPDATE VIEW'],
        explain: '简答 #12 必背：普通视图只存 SQL 定义；物化视图存磁盘快照，查得快但不会自动更新，必须手动 REFRESH。'
      },
      {
        id: 'gd-pg4-3',
        type: 'tf',
        prompt: 'PostgreSQL 中的 RETURNING 子句不仅可以用于 INSERT、UPDATE、DELETE，也可以直接加在 SELECT 语句末尾。',
        answer: false,
        explain: '高频选择题陷阱！RETURNING 只能搭配 INSERT、UPDATE、DELETE，绝对不能搭配 SELECT！'
      },
      {
        id: 'gd-pg4-4',
        type: 'mcq',
        prompt: '关于普通视图（VIEW）的优点，以下说法哪一项是错误的？',
        options: [
          '可以简化复杂的多表查询语句',
          '可以隐藏敏感列，提高数据安全性',
          '可以显著提高对底层基表的写入速度',
          '提供一定程度的逻辑数据独立性'
        ],
        answer: 2,
        explain: '普通视图不存数据、每次查询实时重算，绝不会提高写入速度！'
      }
    ],

    pg5: [
      {
        id: 'gd-pg5-1',
        type: 'cloze',
        prompt: 'PostgreSQL 中：函数（FUNCTION）用 {{0}} 调用且必须有返回值；存储过程（PROCEDURE）用 {{1}} 调用，且核心优势是内部可执行 {{2}}。',
        answers: ['SELECT', 'CALL', 'COMMIT / ROLLBACK'],
        distractors: ['EXEC', 'RETURN TABLE'],
        explain: '简答 #8 三大对比：返回值（有 vs 无）、调用（SELECT vs CALL）、事务控制（函数不能 vs 过程可以 COMMIT/ROLLBACK）。'
      },
      {
        id: 'gd-pg5-2',
        type: 'cloze',
        prompt: '编写函数时，{{0}} 轻量级且优化器可进行内联优化；需要 DECLARE 变量、IF/LOOP 流程控制时必须用 {{1}}。',
        answers: ['LANGUAGE sql', 'LANGUAGE plpgsql'],
        distractors: ['LANGUAGE python', 'LANGUAGE c'],
        explain: '选择第 30 题考点：sql 适合简单查询并支持内联优化，plpgsql 支持变量、条件分支、循环和异常处理。'
      },
      {
        id: 'gd-pg5-3',
        type: 'tf',
        prompt: 'PostgreSQL 存储过程（PROCEDURE）相比函数（FUNCTION）的核心优势是可以在内部执行 COMMIT / ROLLBACK 事务控制。',
        answer: true,
        explain: '完全正确！PROCEDURE 用 CALL 调用、无返回值、内部可 COMMIT/ROLLBACK；FUNCTION 必须有返回值、用 SELECT 调用且禁止内部事务控制。'
      },
      {
        id: 'gd-pg5-4',
        type: 'mcq',
        prompt: '要执行一个名为 proc_checkout 的存储过程并传入参数 1001，正确的调用语句是？',
        options: [
          'SELECT proc_checkout(1001);',
          'RUN proc_checkout(1001);',
          'EXEC proc_checkout 1001;',
          'CALL proc_checkout(1001);'
        ],
        answer: 3,
        explain: '函数用 SELECT 调用，存储过程必须用 CALL 调用！'
      }
    ],

    pg6: [
      {
        id: 'gd-pg6-1',
        type: 'cloze',
        prompt: 'PostgreSQL 写触发器分两步：先写返回类型为 {{0}} 的触发器函数，再用 {{1}} ... EXECUTE FUNCTION 将其绑定到表上。',
        answers: ['RETURNS TRIGGER', 'CREATE TRIGGER'],
        distractors: ['RETURNS VOID', 'ATTACH TRIGGER'],
        explain: 'PG 触发器无法在 CREATE TRIGGER 里直接写逻辑体，必须先建 RETURNS TRIGGER 函数，再 CREATE TRIGGER 绑定。'
      },
      {
        id: 'gd-pg6-2',
        type: 'cloze',
        prompt: '在 BEFORE 行级触发器中，返回 {{0}} 表示放行并应用修改，返回 {{1}} 表示静默拦截当前行操作；在 DELETE 触发器中，有效的是 {{2}} 记录（NEW 为 NULL）。',
        answers: ['NEW', 'NULL', 'OLD'],
        distractors: ['FALSE', 'TG_OP'],
        explain: 'BEFORE 中 RETURN NEW 放行、RETURN NULL 拦截；INSERT 中 NEW 有效/OLD 为 NULL，DELETE 中 OLD 有效/NEW 为 NULL！'
      },
      {
        id: 'gd-pg6-3',
        type: 'tf',
        prompt: '在 AFTER 触发器中，我们可以通过修改 NEW 的字段值来改写即将写入磁盘的数据。',
        answer: false,
        explain: '错！AFTER 触发器在数据已经写入之后才触发，修改 NEW 不会生效（常用于写审计日志）；要改写或拦截必须用 BEFORE 触发器！'
      },
      {
        id: 'gd-pg6-4',
        type: 'mcq',
        prompt: '在触发器函数内部，如果想判断当前触发的是 INSERT、UPDATE 还是 DELETE，应该读取哪个内置变量？',
        options: ['TG_TABLE_NAME', 'TG_OP', 'NEW.op', 'CURRENT_ACTION'],
        answer: 1,
        explain: 'TG_OP 会返回字符串 \'INSERT\'、\'UPDATE\' 或 \'DELETE\'，审计日志触发器（SQL 第 22 题）必备！'
      }
    ],

    pg7: [
      {
        id: 'gd-pg7-1',
        type: 'cloze',
        prompt: '事务 ACID 四大特性中：要么全做要么全不做是 {{0}}，并发事务互不干扰是 {{1}}，提交后断电不丢失是 {{2}}。',
        answers: ['原子性 (A)', '隔离性 (I)', '持久性 (D)'],
        distractors: ['一致性 (C)', '可用性'],
        explain: 'ACID：A 原子性、C 一致性（满足所有约束）、I 隔离性、D 持久性；对应控制语句为 BEGIN / COMMIT / ROLLBACK。'
      },
      {
        id: 'gd-pg7-2',
        type: 'cloze',
        prompt: 'PostgreSQL 默认隔离级别是 {{0}}（每条 SQL 拍新快照）；若要同一事务内多次读取结果保持一致，应设为 {{1}}，它基于 MVCC 还可避免脏读、不可重复读与 {{2}}。',
        answers: ['READ COMMITTED', 'REPEATABLE READ', '幻读'],
        distractors: ['READ UNCOMMITTED', '写偏斜'],
        explain: '简答 #9 必背：PG 默认 RC，RR 使用事务级快照避免脏读/不可重复读/幻读；要防写偏斜才需 SERIALIZABLE。'
      },
      {
        id: 'gd-pg7-3',
        type: 'tf',
        prompt: 'PostgreSQL 不会自动为外键列创建索引，手工给 orders(cust_id) 创建索引可加速 JOIN 连接与按客户筛选。',
        answer: true,
        explain: '完全正确！PostgreSQL 只给主键和 UNIQUE 自动建索引，外键列需要手工 CREATE INDEX（SQL 第 30 题核心理由）！'
      },
      {
        id: 'gd-pg7-4',
        type: 'mcq',
        prompt: '在 READ COMMITTED 隔离级别下，事务 A 两次读取同一行；期间事务 B 修改了该行并 COMMIT，事务 A 第二次读到的是？',
        options: [
          '事务 B 刚刚提交的新值（两次结果不同）',
          '事务 A 开始前的旧值',
          '报错串行化冲突',
          '永远返回 NULL'
        ],
        answer: 0,
        explain: 'READ COMMITTED 每条语句各自拍最新快照，所以第二次读会看到已提交的新值（存在不可重复读）。'
      }
    ]
  });

  // ==================== 四、高等数学（微积分+线代，8 讲 × 4 题 = 32 题） ====================
  // 平衡校验：8 TF = 4 true / 4 false；8 MCQ = 2 A / 2 B / 2 C / 2 D
  window.ExamSprint.registerLessonDrills('math-2026', {
    m1: [
      {
        id: 'gd-m1-1',
        type: 'cloze',
        prompt: '当 □→0 时，1 - cos□ 等价于 {{0}}；1^∞ 型极限 (1+□)^△ 套口诀得 {{1}}；无穷小乘有界函数极限等于 {{2}}。',
        answers: ['(1/2)□²', 'e^(lim □·△)', '0'],
        distractors: ['□²', '1'],
        explain: '牢记三大速算基石：1-cos□ ~ (1/2)□²，1^∞ 型「底数减 1 乘指数」，无穷小 × 有界 = 0。'
      },
      {
        id: 'gd-m1-2',
        type: 'cloze',
        prompt: 'x→0⁻ 时 e^(1/x) 趋近于 {{0}}，x→0⁺ 时趋近于 {{1}}；左右极限都存在但不相等称为第 {{2}} 类跳跃间断点。',
        answers: ['0', '+∞', '一'],
        distractors: ['1', '二'],
        explain: 'x→0⁻ 时 1/x→-∞ ⇒ e^(1/x)→0；x→0⁺ 时 1/x→+∞ ⇒ e^(1/x)→+∞；左右极限均存在属第一类间断点。'
      },
      {
        id: 'gd-m1-3',
        type: 'tf',
        prompt: '在加减法极限中，也可以像乘除法一样随意把任意一项直接换成它的等价无穷小。',
        answer: false,
        explain: '错误！等价无穷小替换只适用于整体乘除因子，加减项乱替换极易出错（如 (tan x - sin x)/x³ 换完会变成 0）。'
      },
      {
        id: 'gd-m1-4',
        type: 'mcq',
        prompt: '函数 f(x) = cos(1/x) 在 x = 0 处的间断点类型是？',
        options: [
          '第二类振荡间断点',
          '第一类可去间断点',
          '第一类跳跃间断点',
          '第二类无穷间断点'
        ],
        answer: 0,
        explain: 'x→0 时 1/x→∞，cos(1/x) 在 [-1, 1] 间无限振荡，左右极限均不存在，属第二类振荡间断点。'
      }
    ],

    m2: [
      {
        id: 'gd-m2-1',
        type: 'cloze',
        prompt: '一元函数中：可导 ⇔ {{0}} ⇒ 必 {{1}}；常数 e、ln 3、tan(π/8) 的导数全部等于 {{2}}。',
        answers: ['可微', '连续', '0'],
        distractors: ['有界', '1'],
        explain: '可导 ⇔ 可微 ⇒ 连续（反之不成立，如 |x|）；一切纯常数的导数均为 0。'
      },
      {
        id: 'gd-m2-2',
        type: 'cloze',
        prompt: '曲线在 (x₀,y₀) 的切线斜率为 {{0}}，法线斜率为 {{1}}；微分表达式是 dy = {{2}}。',
        answers: ['f\'(x₀)', '-1/f\'(x₀)', 'f\'(x)dx'],
        distractors: ['1/f\'(x₀)', 'f(x)dx'],
        explain: '法线与切线垂直，斜率乘积为 -1；求微分就是求完导数在后面补 dx。'
      },
      {
        id: 'gd-m2-3',
        type: 'tf',
        prompt: '对于幂指函数 y = (1+x)^(1/x) 或多因子根式乘除求导，两边先取 ln 再求导（对数求导法）最为简便。',
        answer: true,
        explain: '完全正确！两边取 ln 可把指数拽下来、把乘除变加减，求完导别忘把原函数 y 乘回右边。'
      },
      {
        id: 'gd-m2-4',
        type: 'mcq',
        prompt: '若曲线 y = ln x 上某点 P 处的切线恰好过原点 (0, 0)，则点 P 的坐标是？',
        options: ['(1, 0)', '(e, 1)', '(e², 2)', '(1/e, -1)'],
        answer: 1,
        explain: '第三章原题：切线 y - ln x₀ = (1/x₀)(x - x₀)，代入 (0,0) 得 -ln x₀ = -1 ⇒ x₀ = e，故 P(e, 1)。'
      }
    ],

    m3: [
      {
        id: 'gd-m3-1',
        type: 'cloze',
        prompt: '洛必达法则仅直接适用于 {{0}} 和 {{1}} 型未定式；遇到 ∞ - ∞ 型应先 {{2}} 再化简。',
        answers: ['0/0', '∞/∞', '通分'],
        distractors: ['0·∞', '取倒数'],
        explain: '记住洛必达前提是 0/0 或 ∞/∞；∞ - ∞ 通分转 0/0，1^∞/0⁰/∞⁰ 改写为 e^(v·ln u)。'
      },
      {
        id: 'gd-m3-2',
        type: 'cloze',
        prompt: '二阶导 y\'\' < 0 表示曲线 {{0}}，y\'\' > 0 表示 {{1}}；二阶导变号的点称为 {{2}}（必写坐标）。',
        answers: ['上凸(∩)', '下凸(∪)', '拐点'],
        distractors: ['单调递减', '驻点'],
        explain: '一阶导管增减与极值，二阶导管凹凸性与拐点，拐点必须写成 (x₀, y₀) 坐标形式。'
      },
      {
        id: 'gd-m3-3',
        type: 'tf',
        prompt: '只要 f\'(x₀) = 0（x₀ 是驻点），函数 f(x) 就一定在 x₀ 处取到极大值或极小值。',
        answer: false,
        explain: '错误！反例 y = x³ 在 x = 0 处 y\'(0) = 0，但左右导数同为正，不是极值点（而是拐点）。'
      },
      {
        id: 'gd-m3-4',
        type: 'mcq',
        prompt: '用洛必达法则求 lim(x→0⁺) √x · ln x 时，应该如何变形再求导？',
        options: [
          '直接拆成 lim√x · lim(ln x) = 0',
          '改成 √x / (1/ln x) 再求导',
          '改成 ln x / x^(-1/2)（∞/∞ 型）再分子分母各自求导，结果为 0',
          '该极限等于 -∞'
        ],
        answer: 2,
        explain: '0·∞ 型把简单的幂函数放分母：ln x / x^(-1/2) 求导得 (1/x) / (-1/2 · x^(-3/2)) = -2√x → 0！'
      }
    ],

    m4: [
      {
        id: 'gd-m4-1',
        type: 'cloze',
        prompt: '分部积分公式 ∫u dv = uv - ∫v du 中选 u 的 5 字口诀是 {{0}}；不定积分结尾绝对不能忘写 {{1}}；定积分换元必须 {{2}}。',
        answers: ['反对幂指三', '+ C', '换限'],
        distractors: ['幂指三反对', '回代 x'],
        explain: '反对幂指三排前当 u；不定积分必加 +C；定积分「换元必换限，配元不换限」。'
      },
      {
        id: 'gd-m4-2',
        type: 'cloze',
        prompt: '第二换元去根号：遇 √(a² - x²) 令 x = {{0}}；遇 √(a² + x²) 令 x = {{1}}；对称区间 [-a,a] 奇函数定积分为 {{2}}。',
        answers: ['a·sin t', 'a·tan t', '0'],
        distractors: ['a·cos t', '2a'],
        explain: '利用 1-sin²t=cos²t 与 1+tan²t=sec²t 去根号；对称区间「奇零偶倍」。'
      },
      {
        id: 'gd-m4-3',
        type: 'tf',
        prompt: '若 F(x) 是 f(x) 的一个原函数，则定积分 ∫ₐᵇ f(x)dx = F(b) - F(a)，结果是一个确定的数且不加 + C。',
        answer: true,
        explain: '完全正确！这就是牛顿—莱布尼茨公式，定积分的值与原函数常数 C 无关。'
      },
      {
        id: 'gd-m4-4',
        type: 'mcq',
        prompt: '凑微分计算 ∫ (1/x²) · e^(-1/x) dx 的结果是？',
        options: [
          '-e^(-1/x) + C',
          '(1/x)e^(-1/x) + C',
          'e^(1/x) + C',
          'e^(-1/x) + C'
        ],
        answer: 3,
        explain: '因为 (-1/x)\' = 1/x²，所以 (1/x²)dx = d(-1/x)，原式 = ∫e^(-1/x) d(-1/x) = e^(-1/x) + C！'
      }
    ],

    m5: [
      {
        id: 'gd-m5-1',
        type: 'cloze',
        prompt: '若 A 是 n 阶方阵，则 |kA| = {{0}}；互换行列式的两行行列式 {{1}}；某行 k 倍加到另一行行列式 {{2}}。',
        answers: ['kⁿ|A|', '变号', '不变'],
        distractors: ['k|A|', '等于 0'],
        explain: '行列式提公因子是「按行提」，n 行都提 k 故为 kⁿ|A|；倍加不变是消零降阶的王牌性质。'
      },
      {
        id: 'gd-m5-2',
        type: 'cloze',
        prompt: '代数余子式 Aᵢⱼ 与余子式 Mᵢⱼ 的关系是 Aᵢⱼ = {{0}}；若行列式有两行成比例，其值必等于 {{1}}；转置行列式 |Aᵀ| = {{2}}。',
        answers: ['(-1)^(i+j)·Mᵢⱼ', '0', '|A|'],
        distractors: ['-Mᵢⱼ', '-|A|'],
        explain: '看清题干是余子式还是代数余子式，相差符号 (-1)^(i+j)；两行成比例值为 0；转置不变。'
      },
      {
        id: 'gd-m5-3',
        type: 'tf',
        prompt: '四阶行列式和三阶行列式一样，可以直接用对角线法则（主对角连乘减去副对角连乘）算出来。',
        answer: false,
        explain: '大错特错！对角线法则仅适用于 2 阶和 3 阶行列式，4 阶有 4!=24 项，必须先倍加消零再按行/列展开降阶！'
      },
      {
        id: 'gd-m5-4',
        type: 'mcq',
        prompt: '已知 3 阶方阵 |A| = 2，则 |-3A| 等于？',
        options: ['-54', '-6', '54', '-18'],
        answer: 0,
        explain: '|-3A| = (-3)³·|A| = (-27)×2 = -54！千万别漏掉 3 次方！'
      }
    ],

    m6: [
      {
        id: 'gd-m6-1',
        type: 'cloze',
        prompt: 'n 阶矩阵 A 与伴随矩阵 A* 满足 AA* = {{0}}；由此可得 |A⁻¹| = {{1}}，|A*| = {{2}}。',
        answers: ['|A|E', '1/|A|', '|A|^(n-1)'],
        distractors: ['E', '|A|ⁿ'],
        explain: '伴随矩阵三大必背公式：AA* = |A|E，|A⁻¹| = 1/|A|，|A*| = |A|^(n-1)。'
      },
      {
        id: 'gd-m6-2',
        type: 'cloze',
        prompt: '矩阵转置与求逆遵守穿脱倒序：(AB)ᵀ = {{0}}，(AB)⁻¹ = {{1}}；用初等行变换求逆是把 (A|E) 化为 {{2}}。',
        answers: ['BᵀAᵀ', 'B⁻¹A⁻¹', '(E|A⁻¹)'],
        distractors: ['AᵀBᵀ', 'A⁻¹B⁻¹'],
        explain: '穿袜穿鞋、脱鞋脱袜——转置和求逆都要把相乘顺序反过来！'
      },
      {
        id: 'gd-m6-3',
        type: 'tf',
        prompt: '解矩阵方程 AB = A + 2B（A - 2E 可逆）时，应移项写成 (A - 2E)B = A，再对 (A - 2E | A) 仅作初等行变换化为 (E | B)。',
        answer: true,
        explain: '完全正确！这是模拟卷六.1 与练习册第二章完全一致的原题，一步到位省去先求逆再乘 A 的麻烦！'
      },
      {
        id: 'gd-m6-4',
        type: 'mcq',
        prompt: '已知 2 阶分块子块 A = [1, 2 ; 3, 4]，套用二阶矩阵求逆口诀，A⁻¹ 等于？',
        options: [
          '(-1/2)·[1, -2 ; -3, 4]',
          '(-1/2)·[4, -2 ; -3, 1]',
          '(1/2)·[4, -2 ; -3, 1]',
          '(-1/2)·[4, 2 ; 3, 1]'
        ],
        answer: 1,
        explain: '二阶求逆口诀「主对角互换，副对角变号，除以行列式」：|A| = 4 - 6 = -2，故 A⁻¹ = (-1/2)[4, -2 ; -3, 1]。'
      }
    ],

    m7: [
      {
        id: 'gd-m7-1',
        type: 'cloze',
        prompt: 'n 个 n 维向量线性相关 ⇔ 系数行列式 {{0}}；一般 s 个向量线性相关 ⇔ 秩 {{1}}；含零向量的向量组必线性 {{2}}。',
        answers: ['|A| = 0', 'R(A) < s', '相关'],
        distractors: ['|A| ≠ 0', '无关'],
        explain: '方阵看行列式为 0 即相关，一般向量组看秩小于个数即相关；只要含零向量必相关。'
      },
      {
        id: 'gd-m7-2',
        type: 'cloze',
        prompt: '求向量组的极大无关组及线性表示：把列向量按列排成矩阵，仅作 {{0}} 化为 {{1}}，每个 {{2}} 对应的原向量构成极大无关组。',
        answers: ['初等行变换', '行最简形', '主元列'],
        distractors: ['初等列变换', '零行'],
        explain: '只作初等行变换才能保持列向量之间的线性表示关系不变，化到行最简形即可直接照抄系数！'
      },
      {
        id: 'gd-m7-3',
        type: 'tf',
        prompt: '如果一个向量组的部分向量线性无关，那么整个向量组就一定线性无关。',
        answer: false,
        explain: '说反了！正确结论是：「整体无关 ⇒ 部分无关」，「部分相关 ⇒ 整体相关」（老鼠屎坏一锅汤）。'
      },
      {
        id: 'gd-m7-4',
        type: 'mcq',
        prompt: '设有 4 个 3 维向量 α₁, α₂, α₃, α₄，则该向量组一定满足？',
        options: [
          '线性无关',
          '秩一定等于 3',
          '线性相关（因为向量个数大于维数）',
          '不能确定相关性'
        ],
        answer: 2,
        explain: '秒杀结论：3 维矩阵的秩最多为 3，4 个向量必满足 R(A) ≤ 3 < 4，故一定线性相关！'
      }
    ],

    m8: [
      {
        id: 'gd-m8-1',
        type: 'cloze',
        prompt: '非齐次方程组 AX = b：{{0}} 时无解；{{1}} 时有唯一解；{{2}} 时有无穷多解。',
        answers: ['R(A) < R(Ā)', 'R(A) = R(Ā) = n', 'R(A) = R(Ā) < n'],
        distractors: ['R(A) > R(Ā)', 'R(A) = 0'],
        explain: '牢记判解铁律：先比 R(A) 与 R(Ā) 看有没有解，相等后再与未知数个数 n 比较！'
      },
      {
        id: 'gd-m8-2',
        type: 'cloze',
        prompt: '齐次方程组 AX = O 的基础解系含 {{0}} 个解向量；非齐次任意两解之差 η₁ - η₂ 是 {{1}} 的解；非齐次通解 = 特解 + {{2}}。',
        answers: ['n - r', '齐次 AX = O', '齐次通解'],
        distractors: ['m - r', '非齐次 AX = b'],
        explain: 'A(η₁ - η₂) = b - b = O，故两特解之差必是齐次解；非齐次通解 = 特解 η* + k₁ξ₁ + …。'
      },
      {
        id: 'gd-m8-3',
        type: 'tf',
        prompt: '齐次线性方程组 AX = O 绝对不会无解，它至少存在全零解 X = O。',
        answer: true,
        explain: '完全正确！把 X = O 代入 AX = O 永远成立，所以齐次方程组只有两种情况：仅有零解（R=n）或有无穷多非零解（R<n）。'
      },
      {
        id: 'gd-m8-4',
        type: 'mcq',
        prompt: '把含参非齐次方程组化为行最简形后，自由未知量有 1 个（x₃），读出 x₁ = 5x₃，x₂ = 1 - 4x₃，则其标准通解写法为？',
        options: [
          'X = (5, -4, 1)ᵀ + k(0, 1, 0)ᵀ',
          'X = (0, 1, 0)ᵀ + k(5, -4, 0)ᵀ',
          'X = k(5, -4, 1)ᵀ',
          'X = (0, 1, 0)ᵀ + k(5, -4, 1)ᵀ （k 为任意常数）'
        ],
        answer: 3,
        explain: '模拟卷六.2 压轴原题！取 x₃=0 得特解 (0,1,0)ᵀ；齐次取 x₃=1 得基础解系 (5,-4,1)ᵀ，别忘写上 k 为任意常数！'
      }
    ]
  });

  // =========================================================================
  // 科目五：马克思主义基本原理（marx-2026 · 8 讲 × 4 题 = 32 道）
  // =========================================================================
  window.ExamSprint.registerLessonDrills('marx-2026', {
    x1: [
      {
        id: 'mx-x1-1',
        type: 'cloze',
        prompt: '马克思主义三个基本组成部分是马克思主义哲学、{{0}}和{{1}}；公开问世的标志是 1848 年 2 月发表的{{2}}。',
        answers: ['马克思主义政治经济学', '科学社会主义', '《共产党宣言》'],
        distractors: ['《资本论》', '空想社会主义'],
        explain: '《共产党宣言》是世界上第一个无产阶级政党党纲，标志着马克思主义公开问世。'
      },
      {
        id: 'mx-x1-2',
        type: 'cloze',
        prompt: '马克思主义的本质属性是{{0}}，首要和基本观点是{{1}}；四大特征一句话概括为{{2}}。',
        answers: ['人民性', '实践观点', '科学性与革命性的统一'],
        distractors: ['阶级性', '理论与实践的统一'],
        explain: '2023 版教材原话：人民性是本质属性，实践观点是首要和基本观点，一句话概括为科学性与革命性的统一。'
      },
      {
        id: 'mx-x1-3',
        type: 'tf',
        prompt: '马克思恩格斯一生的两个伟大发现是唯物史观和剩余价值学说。',
        answer: true,
        explain: '完全正确！正是因为唯物史观和剩余价值学说的发现，社会主义才由空想变为科学。'
      },
      {
        id: 'mx-x1-4',
        type: 'mcq',
        prompt: '下列哪一项属于 19 世纪为马克思主义产生提供自然科学前提的三大科学发现之一？',
        options: ['细胞学说', '广义相对论', '量子纠缠理论', '基因编辑技术'],
        answer: 0,
        explain: '19 世纪三大科学发现：细胞学说、能量守恒与转化定律、生物进化论。'
      }
    ],

    x2: [
      {
        id: 'mx-x2-1',
        type: 'cloze',
        prompt: '全部哲学的基本问题是{{0}}的关系问题；物质的唯一特性是{{1}}，物质的根本属性是{{2}}。',
        answers: ['思维和存在', '客观实在性', '运动'],
        distractors: ['理论和实践', '相对静止'],
        explain: '头号易混点：客观实在性是物质的唯一特性，运动是物质的根本属性和存在方式！'
      },
      {
        id: 'mx-x2-2',
        type: 'cloze',
        prompt: '意识是人脑的机能和属性，是客观世界的{{0}}；时间的特点是{{1}}，空间的特点是{{2}}。',
        answers: ['主观映象', '一维性', '三维性'],
        distractors: ['客观复制', '二维性'],
        explain: '意识内容客观、形式主观；时间一去不复返具一维性，空间具长宽高三维性。'
      },
      {
        id: 'mx-x2-3',
        type: 'tf',
        prompt: '随着深度学习和大模型的发展，人工智能最终将真正拥有人类意识并取代人类智能。',
        answer: false,
        explain: '错误！人工智能是人类智能的物化，不具备知情意统一、社会性、自然语言语境理解和潜意识，不能取代人类。'
      },
      {
        id: 'mx-x2-4',
        type: 'mcq',
        prompt: '正确发挥人的主观能动性的前提和根本途径分别是？',
        options: ['大胆想象；逻辑推理', '从实际出发；实践', '改造自然；理论学习', '尊重权威；闭门思考'],
        answer: 1,
        explain: '正确发挥主观能动性的三条件：从实际出发（前提）、实践（根本途径）、一定物质条件和手段。'
      }
    ],

    x3: [
      {
        id: 'mx-x3-1',
        type: 'cloze',
        prompt: '唯物辩证法的实质和核心是{{0}}；矛盾的同一性是{{1}}，斗争性是{{2}}。',
        answers: ['对立统一规律', '有条件的、相对的', '无条件的、绝对的'],
        distractors: ['量变质变规律', '绝对静止的'],
        explain: '对立统一规律是核心和根本规律；同一相对、斗争绝对，斗争性寓于同一性之中！'
      },
      {
        id: 'mx-x3-2',
        type: 'cloze',
        prompt: '关于事物矛盾问题的精髓是{{0}}的道理；事物的性质是由{{1}}决定的；辩证否定的实质是{{2}}。',
        answers: ['共性和个性、绝对和相对', '主要矛盾的主要方面', '“扬弃”'],
        distractors: ['次要矛盾', '全盘否定'],
        explain: '这三句是第一章下选择、判断、分析题出镜率最高的黄金结论！'
      },
      {
        id: 'mx-x3-3',
        type: 'tf',
        prompt: '“度”是保持事物质的稳定性的数量界限，因此认识和处理问题时要坚持适度原则。',
        answer: true,
        explain: '完全正确！度的两端是关节点或临界点，超出度就会发生质变。'
      },
      {
        id: 'mx-x3-4',
        type: 'mcq',
        prompt: '在工作中既统筹全局又抓关键“牛鼻子”，反对“眉毛胡子一把抓”，体现的方法论是？',
        options: ['肯定一切与否定一切', '唯条件论与无条件论', '“两点论”和“重点论”的统一', '经验论和唯理论的统一'],
        answer: 2,
        explain: '矛盾发展不平衡性（主次矛盾与主次方面）对应的方法论正是坚持“两点论”和“重点论”的统一。'
      }
    ],

    x4: [
      {
        id: 'mx-x4-1',
        type: 'cloze',
        prompt: '实践的基本结构包含主体、客体和{{0}}；人类最基本的实践活动是{{1}}；网络时代的派生新形式是{{2}}。',
        answers: ['实践中介', '物质生产实践', '虚拟实践'],
        distractors: ['社会政治实践', '理性认识'],
        explain: '物质生产实践构成全部社会生活基础；虚拟实践是随信息化网络化产生的实践派生形式。'
      },
      {
        id: 'mx-x4-2',
        type: 'cloze',
        prompt: '感性认识有感觉、知觉、{{0}}三种形式；实践成为检验真理唯一标准的主要根据是实践具有{{1}}；价值评价最高标准是维护{{2}}。',
        answers: ['表象', '直接现实性', '最广大人民的根本利益'],
        distractors: ['概念', '逻辑严密性'],
        explain: '感性=感、知、表；理性=概、判、推；实践的直接现实性能把主观变客观现实，是检验真理的主要根据。'
      },
      {
        id: 'mx-x4-3',
        type: 'tf',
        prompt: '真理是绝对性和相对性的统一，任何真理的相对性之中都包含着真理绝对性的颗粒。',
        answer: true,
        explain: '完全正确！真理的绝对性与相对性相互依存、相互包含，反对绝对主义（教条主义）和相对主义（诡辩论）。'
      },
      {
        id: 'mx-x4-4',
        type: 'mcq',
        prompt: '屠呦呦团队按科学实验规律反复提取青蒿素（合规律），目的是拯救数百万疟疾患者生命（合目的），这集中体现了？',
        options: ['客观主义价值论', '实用主义“有用即真理”', '唯心主义先验论', '真理尺度与价值尺度在实践中的辩证统一'],
        answer: 3,
        explain: '教材 P108 原例！任何成功实践都是真理尺度（前提）和价值尺度（动力）的辩证统一。'
      }
    ],

    x5: [
      {
        id: 'mx-x5-1',
        type: 'cloze',
        prompt: '社会存在中对社会发展起决定力量的是{{0}}；社会意识相对独立性的突出表现是对社会存在具有{{1}}；区分社会经济时代的客观依据是{{2}}。',
        answers: ['物质生产方式', '能动的反作用', '生产工具'],
        distractors: ['自然地理环境', '劳动对象'],
        explain: '物质生产方式是社会存在和发展的决定力量；生产工具是区分经济时代的客观依据，劳动者是生产力中最活跃因素。'
      },
      {
        id: 'mx-x5-2',
        type: 'cloze',
        prompt: '生产关系中最基本、具有决定意义的是{{0}}；政治上层建筑的核心是{{1}}；评价历史人物的两大科学方法是历史分析方法和{{2}}。',
        answers: ['生产资料所有制关系', '国家政权', '阶级分析方法'],
        distractors: ['产品分配关系', '道德评价方法'],
        explain: '牢记唯物史观这三大高频定位词：所有制最基本、国家政权是核心、历史分析+阶级分析评价历史人物。'
      },
      {
        id: 'mx-x5-3',
        type: 'tf',
        prompt: '自然科学、语言学和形式逻辑属于社会意识形式中的意识形态，构成观念上层建筑。',
        answer: false,
        explain: '错误！自然科学、语言学、形式逻辑不服务于特定阶级，属于「非意识形态」，不构成观念上层建筑。'
      },
      {
        id: 'mx-x5-4',
        type: 'mcq',
        prompt: '人民群众在创造历史过程中的决定作用不包括下列哪一项？',
        options: ['社会物质财富的创造者', '社会精神财富的创造者', '社会变革的决定力量', '可以不受任何客观历史条件制约随心所欲创造历史'],
        answer: 3,
        explain: '人民群众创造历史的活动受一定经济（首要决定性）、政治和精神文化条件的制约，不能脱离客观条件随心所欲。'
      }
    ],

    x6: [
      {
        id: 'mx-x6-1',
        type: 'cloze',
        prompt: '具体劳动创造商品的{{0}}，抽象劳动形成商品的{{1}}；货币最基本的两个职能是价值尺度和{{2}}。',
        answers: ['使用价值', '价值', '流通手段'],
        distractors: ['交换价值', '世界货币'],
        explain: '劳动二重性决定商品二因素；货币 5 职能中价值尺度和流通手段是最基本的。'
      },
      {
        id: 'mx-x6-2',
        type: 'cloze',
        prompt: '购买生产资料的是{{0}}（c），购买劳动力的是{{1}}（v）；准确反映剥削程度的剩余价值率公式是 {{2}}。',
        answers: ['不变资本', '可变资本', 'm\' = m / v'],
        distractors: ['固定资本', 'p\' = m / (c+v)'],
        explain: '雇佣工人的剩余劳动是剩余价值的唯一源泉，m\' = m / v 反映剥削程度，p\' = m/(c+v) 是利润率。'
      },
      {
        id: 'mx-x6-3',
        type: 'tf',
        prompt: '在必要劳动时间不变的条件下，靠提高工人劳动强度榨取的剩余价值属于相对剩余价值。',
        answer: false,
        explain: '错误！延长工作日和提高劳动强度都属于「绝对剩余价值生产」；工作日不变靠全社会生产率提高缩短必要劳动时间才是相对剩余价值！'
      },
      {
        id: 'mx-x6-4',
        type: 'mcq',
        prompt: '垄断资本主义阶段，金融寡头在经济上和政治上实现统治的主要方式分别是？',
        options: ['“参与制”和同政府的“个人联合”', '自由竞争和议会辩论', '绝对剩余价值和计件工资', '垄断高价和垄断低价'],
        answer: 0,
        explain: '经济上靠“参与制”（控股层层控制企业），政治上靠同政府的“个人联合”操控国家机器。'
      }
    ],

    x7: [
      {
        id: 'mx-x7-1',
        type: 'cloze',
        prompt: '经济全球化表现为生产全球化、贸易全球化和{{0}}；二战后资本主义变化中，{{1}}崛起并成为居主导地位的所有制形式；变化的根本推动力量是{{2}}。',
        answers: ['金融全球化', '法人资本所有制', '科技革命和生产力发展'],
        distractors: ['文化全球化', '个体私人所有制'],
        explain: '经济全球化三大表现：生产/贸易/金融；二战后法人资本所有制居主导，科技革命和生产力发展是根本动因。'
      },
      {
        id: 'mx-x7-2',
        type: 'cloze',
        prompt: '21 世纪当代资本主义最突出最鲜明最主要的特征是{{0}}；当代资本主义新变化实质上是在{{1}}内的调整，并没有改变资本主义{{2}}。',
        answers: ['国际金融垄断资本主义', '资本主义制度基本框架', '生产关系的根本性质'],
        distractors: ['自由竞争全面回归', '私有制彻底瓦解'],
        explain: '牢记“最突出特征”和“框架内未变质”两大 2023 版核心得分句！'
      },
      {
        id: 'mx-x7-3',
        type: 'tf',
        prompt: '国家垄断资本主义是资本社会化的更高形式，列宁称其为社会主义最充分的物质准备和社会主义的前奏。',
        answer: true,
        explain: '完全正确！国家垄断资本主义为全社会共同占有生产资料准备了充分物质和社会条件，证明资本主义终将被社会主义代替。'
      },
      {
        id: 'mx-x7-4',
        type: 'mcq',
        prompt: '世界百年未有之大变局下，当代资本主义国家内部暴露出的三大矛盾与冲突不包括？',
        options: ['经济发展失调', '政治体制失灵', '社会融合机制失效', '生产力从此绝对停滞不再增长'],
        answer: 3,
        explain: '教材 P268–270 三大乱象：经济发展失调、政治体制失灵、社会融合机制失效；资本主义在一定条件下仍可能发展科技，但无法克服自身基本矛盾。'
      }
    ],

    x8: [
      {
        id: 'mx-x8-1',
        type: 'cloze',
        prompt: '共产主义社会个人消费品实行{{0}}；实现{{1}}是马克思主义的根本价值目标和共产主义社会的根本特征；那时劳动成为{{2}}。',
        answers: ['各尽所能，按需分配', '人的自由而全面的发展', '生活的第一需要'],
        distractors: ['按劳分配', '单纯的谋生手段'],
        explain: '社会主义阶段实行按劳分配，共产主义高级阶段实现各尽所能、按需分配，劳动成为生活第一需要！'
      },
      {
        id: 'mx-x8-2',
        type: 'cloze',
        prompt: '共产主义远大理想与中国特色社会主义共同理想的关系：时间上是{{0}}，层次上是{{1}}，范围上是{{2}}。',
        answers: ['最终理想与阶段性理想', '最高纲领与最低纲领', '全人类理想与全体中国人民理想'],
        distractors: ['空想与现实', '绝对与相对'],
        explain: '背熟「时间、层次、范围」三维对应，简答与材料分析直接套用拿满分！'
      },
      {
        id: 'mx-x8-3',
        type: 'tf',
        prompt: '马克思主义经典作家预见未来社会时，像空想社会主义者一样对未来社会的衣食住行细节作了详尽描绘。',
        answer: false,
        explain: '错误！马克思主义预见未来社会的第四条方法论原则明确强调：立足于揭示未来社会的一般特征，而不对各种细节作具体描绘。'
      },
      {
        id: 'mx-x8-4',
        type: 'mcq',
        prompt: '中国共产党给出的跳出治乱兴衰历史周期率的「第一个答案」和「第二个答案」分别是？',
        options: ['武装斗争；土地改革', '让人民监督政府（人民民主）；党的自我革命', '计划经济；市场经济', '对外开放；独立自主'],
        answer: 1,
        explain: '2023 版教材 P306–307 重点专栏：第一个答案是延安窑洞对中毛泽东提出的“民主/让人民监督政府”；第二个答案是党的二十大强调的“党的自我革命”！'
      }
    ]
  });
})();
