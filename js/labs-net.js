/**
 * 计算机网络交互实验与 42 分计算题训练营（零外部依赖）
 * 1. 精讲内嵌互动组件：五层封装拆箱动画、SW/GBN/SR 丢帧模拟器、DHCP DORA 四步图
 * 2. 四大必考计算训练器：时延计算、IPv4 子网划分（含4-31/4-32）、RIP 填表批改（含4-37/4-38）、TCP 窗口与慢开始折线图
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

  function nearlyEqual(a, b, tol) {
    if (isNaN(a) || isNaN(b)) return false;
    return Math.abs(a - b) <= (tol || 0.05);
  }

  // =========================================================================
  // 精讲内嵌小组件 1：五层封装/拆箱互动演示
  // =========================================================================
  function encapWidget(container) {
    var step = 0;
    var steps = [
      {
        layer: '5. 应用层', color: '#2563EB', unit: '报文 (Message)',
        box: '<span style="background:#2563EB;color:#fff;padding:6px 14px;border-radius:8px;font-weight:800;">应用数据（如网页 HTML / 微信文字）</span>',
        desc: '你的 App 生成原始数据，交到下一层。比如浏览器写好一句 HTTP GET 请求。'
      },
      {
        layer: '4. 传输层', color: '#7C3AED', unit: '报文段 (Segment)',
        box: '<span style="background:#7C3AED;color:#fff;padding:6px 8px;border-radius:8px 0 0 8px;font-weight:800;">TCP头(端口)</span><span style="background:#2563EB;color:#fff;padding:6px 12px;border-radius:0 8px 8px 0;">应用数据</span>',
        desc: '贴上「源端口 + 目的端口」标签，标明要交给对方电脑上的哪个具体软件进程（端到端通信）。'
      },
      {
        layer: '3. 网络层', color: '#059669', unit: 'IP 分组 / 数据报 (Packet)',
        box: '<span style="background:#059669;color:#fff;padding:6px 8px;border-radius:8px 0 0 8px;font-weight:800;">IP头(IP+TTL)</span><span style="background:#7C3AED;color:#fff;padding:6px 7px;">TCP头</span><span style="background:#2563EB;color:#fff;padding:6px 10px;border-radius:0 8px 8px 0;">数据</span>',
        desc: '贴上「源 IP + 目的 IP + TTL」快递大面单！路由器就靠它按最长前缀匹配全国指路。'
      },
      {
        layer: '2. 数据链路层', color: '#D97706', unit: '帧 (Frame)',
        box: '<span style="background:#D97706;color:#fff;padding:6px 7px;border-radius:8px 0 0 8px;font-weight:800;">帧头(MAC)</span><span style="background:#059669;color:#fff;padding:6px 6px;">IP头</span><span style="background:#7C3AED;color:#fff;padding:6px 6px;">TCP</span><span style="background:#2563EB;color:#fff;padding:6px 8px;">数据</span><span style="background:#D97706;color:#fff;padding:6px 7px;border-radius:0 8px 8px 0;font-weight:800;">帧尾(CRC)</span>',
        desc: '唯一同时加「头」又加「尾」的一层！帧头写相邻下一站的 MAC 地址，帧尾贴 CRC 检验码防传输出错。'
      },
      {
        layer: '1. 物理层', color: '#475569', unit: '比特流 (Bits)',
        box: '<span style="font-family:monospace;font-size:14px;font-weight:800;letter-spacing:1.5px;color:#059669;background:var(--surface);padding:6px 12px;border-radius:8px;border:1.5px solid #475569;">01001101 10110010 00111011 ...</span>',
        desc: '把整个帧变成一串 0 和 1 的电信号或光脉冲，顺着网线、光纤或无线电波飞向下一站！'
      }
    ];

    function draw() {
      var s = steps[step];
      container.innerHTML =
        '<div class="diagram-title"><span>📦 互动演示：点下一步看数据怎么“一层层装箱”</span><span class="badge" style="background:' + s.color + ';color:#fff;">' + s.layer + '</span></div>' +
        '<div style="text-align:center;padding:16px 6px;overflow-x:auto;white-space:nowrap;">' + s.box + '</div>' +
        '<div style="background:var(--surface);border-radius:10px;padding:10px 12px;font-size:13.5px;">' +
          '<div><strong>本层数据单位：</strong><span style="color:' + s.color + ';font-weight:800;">' + s.unit + '</span></div>' +
          '<div class="muted" style="margin-top:4px;">' + s.desc + '</div>' +
        '</div>' +
        '<div class="stepper-controls">' +
          '<button type="button" class="btn btn-outline btn-sm" data-encap="-1"' + (step === 0 ? ' disabled' : '') + '>← 上一层</button>' +
          '<div class="step-dots">' + steps.map(function (_, i) { return '<span class="step-dot ' + (i === step ? 'active' : '') + '"></span>'; }).join('') + '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-encap="1">' + (step === steps.length - 1 ? '重头演示 ↺' : '往下封装 →') + '</button>' +
        '</div>';
    }

    container.addEventListener('click', function (e) {
      var b = e.target.closest('[data-encap]');
      if (!b) return;
      var d = parseInt(b.getAttribute('data-encap'), 10);
      if (d > 0 && step === steps.length - 1) step = 0;
      else step = Math.max(0, Math.min(steps.length - 1, step + d));
      draw();
    });
    draw();
  }

  // =========================================================================
  // 精讲内嵌小组件 2：SW / GBN / SR 滑动窗口模拟 + k 位窗口速算
  // =========================================================================
  function windowWidget(container) {
    var proto = 'GBN';
    var kBits = 5;

    function draw() {
      var maxSW = 1;
      var maxGBN = Math.pow(2, kBits) - 1;
      var maxSR = Math.pow(2, kBits - 1);
      var sim = {
        SW: {
          title: '停止等待 (SW)：一次只发 1 帧',
          frames: [
            { id: '0号', st: '✅ 已确认', bg: 'var(--success-soft)', bd: 'var(--success)' },
            { id: '1号', st: '✅ 已确认', bg: 'var(--success-soft)', bd: 'var(--success)' },
            { id: '2号', st: '❌ 丢失→重传2号', bg: 'var(--danger-soft)', bd: 'var(--danger)' },
            { id: '3号', st: '⏸️ 还没发', bg: 'var(--surface)', bd: 'var(--border)' },
            { id: '4号', st: '⏸️ 还没发', bg: 'var(--surface)', bd: 'var(--border)' }
          ],
          note: '发送窗口 = 1，接收窗口 = 1。2号没确认前，3号和4号根本还没发，超时只重传 2 号。'
        },
        GBN: {
          title: '回退 N 帧 (GBN)：2号丢了，后面全跟着重传！',
          frames: [
            { id: '0号', st: '✅ 已确认', bg: 'var(--success-soft)', bd: 'var(--success)' },
            { id: '1号', st: '✅ 已确认', bg: 'var(--success-soft)', bd: 'var(--success)' },
            { id: '2号', st: '❌ 丢失→重传', bg: 'var(--danger-soft)', bd: 'var(--danger)' },
            { id: '3号', st: '🗑️ 失序丢弃→重传', bg: 'var(--accent-soft)', bd: 'var(--accent)' },
            { id: '4号', st: '🗑️ 失序丢弃→重传', bg: 'var(--accent-soft)', bd: 'var(--accent)' }
          ],
          note: 'GBN 接收窗口 = 1，看到 3、4 号乱序到达直接扔掉！超时后发送方退回 2 号，把 <strong>2、3、4 号全部重传</strong>。'
        },
        SR: {
          title: '选择重传 (SR)：3、4号先存起来，只补发 2 号！',
          frames: [
            { id: '0号', st: '✅ 已确认', bg: 'var(--success-soft)', bd: 'var(--success)' },
            { id: '1号', st: '✅ 已确认', bg: 'var(--success-soft)', bd: 'var(--success)' },
            { id: '2号', st: '❌ 丢失→仅重传2号', bg: 'var(--danger-soft)', bd: 'var(--danger)' },
            { id: '3号', st: '📥 缓存起来！', bg: 'var(--primary-soft)', bd: 'var(--primary)' },
            { id: '4号', st: '📥 缓存起来！', bg: 'var(--primary-soft)', bd: 'var(--primary)' }
          ],
          note: 'SR 接收窗口 > 1，把 3、4 号先缓存着；超时后发送方<strong>只重传 2 号这一帧</strong>，最省带宽！'
        }
      }[proto];

      container.innerHTML =
        '<div class="diagram-title"><span>🎮 互动实验：假设连续发 0~4 号帧，第 2 帧丢了怎么办？</span></div>' +
        '<div class="btn-row" style="margin-top:0;margin-bottom:10px;">' +
          ['SW', 'GBN', 'SR'].map(function (p) {
            return '<button type="button" class="btn btn-sm ' + (proto === p ? 'btn-primary' : 'btn-outline') + '" data-win-proto="' + p + '">' + p + '</button>';
          }).join('') +
        '</div>' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:8px;">' + sim.title + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:10px;">' +
          sim.frames.map(function (f) {
            return '<div style="padding:7px 4px;border-radius:8px;text-align:center;border:1.5px solid ' + f.bd + ';background:' + f.bg + ';font-size:11.5px;"><div style="font-weight:800;">' + f.id + '</div><div style="font-size:10.5px;margin-top:2px;">' + f.st + '</div></div>';
          }).join('') +
        '</div>' +
        '<div style="font-size:13px;background:var(--surface);padding:9px 11px;border-radius:9px;">' + sim.note + '</div>' +
        '<div style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border);">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong style="font-size:13px;">🔢 拖一拖算考题：编号位数 k = <span style="color:var(--primary);font-size:16px;">' + kBits + '</span> 位</strong>' +
            '<input type="range" min="2" max="8" value="' + kBits + '" data-win-k="1" style="width:140px;" />' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;text-align:center;font-size:12.5px;">' +
            '<div style="background:var(--surface);padding:7px;border-radius:8px;border:1px solid var(--border);"><div class="muted" style="font-size:11px;">SW 发送窗口</div><strong>' + maxSW + '</strong></div>' +
            '<div style="background:var(--surface);padding:7px;border-radius:8px;border:1px solid var(--border);"><div class="muted" style="font-size:11px;">GBN (2^k−1)</div><strong style="color:var(--primary);">' + maxGBN + '</strong></div>' +
            '<div style="background:var(--surface);padding:7px;border-radius:8px;border:1px solid var(--border);"><div class="muted" style="font-size:11px;">SR (2^(k−1))</div><strong style="color:var(--success);">' + maxSR + '</strong></div>' +
          '</div>' +
        '</div>';
    }

    container.addEventListener('click', function (e) {
      var b = e.target.closest('[data-win-proto]');
      if (!b) return;
      proto = b.getAttribute('data-win-proto');
      draw();
    });
    container.addEventListener('input', function (e) {
      if (e.target.getAttribute('data-win-k')) {
        kBits = parseInt(e.target.value, 10);
        draw();
      }
    });
    draw();
  }

  // =========================================================================
  // 精讲内嵌小组件 3：DHCP DORA 四步交互图
  // =========================================================================
  function doraWidget(container) {
    var step = 0;
    var dora = [
      { letter: 'D', name: 'Discover（发现）', dir: 'right', mode: '📢 广播', color: '#2563EB', say: '客户端大喊：“网里有 DHCP 服务器吗？我刚开机还没 IP，请给我分一个！”' },
      { letter: 'O', name: 'Offer（提供）', dir: 'left', mode: '📩 提供方案', color: '#059669', say: 'DHCP 服务器回应：“有！我这儿有空闲 IP 192.168.1.50、掩码和网关，你要不要？”' },
      { letter: 'R', name: 'Request（请求）', dir: 'right', mode: '📢 广播', color: '#D97706', say: '客户端广播宣布：“我决定接受 A 服务器的 192.168.1.50 啦！（顺便通知其他没被选中的服务器把地址收回）”' },
      { letter: 'A', name: 'ACK（确认）', dir: 'left', mode: '✅ 确认租约', color: '#7C3AED', say: '被选中的服务器最终盖章：“成交！租约生效，你可以正式用这个配置上网啦！”' }
    ];

    function draw() {
      var s = dora[step];
      container.innerHTML =
        '<div class="diagram-title"><span>🎯 互动背简答 #4：点一步看一步 DHCP「DORA 朵拉」</span><span class="badge" style="background:' + s.color + ';color:#fff;">第 ' + (step + 1) + ' 步：' + s.letter + '</span></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 6px;">' +
          '<div style="width:86px;padding:10px 6px;border-radius:10px;background:var(--surface);border:2px solid #2563EB;text-align:center;font-weight:800;font-size:12.5px;">💻 新电脑<div class="muted" style="font-size:10.5px;">客户端</div></div>' +
          '<div style="flex:1;text-align:center;">' +
            '<div style="font-size:12px;font-weight:800;color:' + s.color + ';">' + s.name + ' · ' + s.mode + '</div>' +
            '<div style="font-size:22px;color:' + s.color + ';line-height:1.1;">' + (s.dir === 'right' ? '━━━━━━━━▶' : '◀━━━━━━━━') + '</div>' +
          '</div>' +
          '<div style="width:86px;padding:10px 6px;border-radius:10px;background:var(--surface);border:2px solid #059669;text-align:center;font-weight:800;font-size:12.5px;">🖥️ DHCP<div class="muted" style="font-size:10.5px;">服务器</div></div>' +
        '</div>' +
        '<div style="background:var(--surface);padding:10px 12px;border-radius:10px;font-size:13.5px;">' + s.say + '</div>' +
        '<div class="stepper-controls">' +
          '<button type="button" class="btn btn-outline btn-sm" data-dora="-1"' + (step === 0 ? ' disabled' : '') + '>← 上一步</button>' +
          '<div class="step-dots">' + dora.map(function (_, i) { return '<span class="step-dot ' + (i === step ? 'active' : '') + '"></span>'; }).join('') + '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-dora="1">' + (step === 3 ? '从头看 ↺' : '下一步 →') + '</button>' +
        '</div>';
    }

    container.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dora]');
      if (!b) return;
      var d = parseInt(b.getAttribute('data-dora'), 10);
      if (d > 0 && step === 3) step = 0;
      else step = Math.max(0, Math.min(3, step + d));
      draw();
    });
    draw();
  }

  // =========================================================================
  // 计算实验室 1：发送时延与传播时延训练器
  // =========================================================================
  function renderDelayLab(stage, api) {
    var presets = [
      {
        label: '讲义例题',
        desc: '发送数据长度 3×10⁶ bit，链路发送速率 150 Mbit/s，距离 600 km，信号传播速率 2×10⁸ m/s。',
        bits: 3e6, rateBps: 150e6, distM: 600e3, propSpeed: 2e8,
        bitsText: '3×10⁶ bit', rateText: '150×10⁶ bit/s', distText: '600 000 m', propText: '2×10⁸ m/s'
      },
      {
        label: '讲义必练 1',
        desc: '数据长度为 8×10⁶ bit，链路发送速率为 100 Mbit/s，传播距离为 1200 km，信号传播速率为 2×10⁸ m/s。',
        bits: 8e6, rateBps: 100e6, distM: 1200e3, propSpeed: 2e8,
        bitsText: '8×10⁶ bit', rateText: '100×10⁶ bit/s', distText: '1 200 000 m', propText: '2×10⁸ m/s'
      },
      {
        label: '讲义必练 2',
        desc: '数据长度为 10⁷ bit，发送速率为 10 Gbps，传播距离为 1000 km，传播速率为 2×10⁸ m/s。',
        bits: 1e7, rateBps: 10e9, distM: 1000e3, propSpeed: 2e8,
        bitsText: '10⁷ bit', rateText: '10×10⁹ bit/s', distText: '1 000 000 m', propText: '2×10⁸ m/s'
      },
      {
        label: '25版课本例题',
        desc: '收发两端距离 1000 km，传播速率 2×10⁸ m/s，数据长度 10⁷ bit，数据发送速率 100 kbit/s。',
        bits: 1e7, rateBps: 100e3, distM: 1000e3, propSpeed: 2e8,
        bitsText: '10⁷ bit', rateText: '100×10³ bit/s', distText: '1 000 000 m', propText: '2×10⁸ m/s'
      }
    ];
    var cur = presets[0];
    var curIdx = 0;

    function randomCase() {
      var bitChoice = [2e6, 4e6, 5e6, 8e6, 1e7, 1.6e7];
      var rateChoice = [
        { v: 50e6, txt: '50 Mbit/s', raw: '50×10⁶ bit/s' },
        { v: 100e6, txt: '100 Mbit/s', raw: '100×10⁶ bit/s' },
        { v: 200e6, txt: '200 Mbit/s', raw: '200×10⁶ bit/s' },
        { v: 1e9, txt: '1 Gbit/s', raw: '10⁹ bit/s' }
      ];
      var distKm = [400, 600, 800, 1000, 1200, 1600, 2000][Math.floor(Math.random() * 7)];
      var b = bitChoice[Math.floor(Math.random() * bitChoice.length)];
      var r = rateChoice[Math.floor(Math.random() * rateChoice.length)];
      var useBytes = Math.random() < 0.35;
      var bitsLabel = useBytes ? (b / 8 / 1e6) + ' MB（注意：先 ×8 变 bit！）' : (b / 1e6) + '×10⁶ bit';
      return {
        label: '🎲 随机变式题',
        desc: '数据长度为 ' + bitsLabel + '，链路发送速率为 ' + r.txt + '，传播距离为 ' + distKm + ' km，信号传播速率为 2×10⁸ m/s。',
        bits: b, rateBps: r.v, distM: distKm * 1000, propSpeed: 2e8,
        bitsText: b.toLocaleString() + ' bit', rateText: r.raw, distText: (distKm * 1000).toLocaleString() + ' m', propText: '2×10⁸ m/s'
      };
    }

    function draw() {
      var sendMs = (cur.bits / cur.rateBps) * 1000;
      var propMs = (cur.distM / cur.propSpeed) * 1000;
      var totalMs = sendMs + propMs;

      stage.innerHTML =
        '<div class="card">' +
          '<div class="section-title"><span>⏱️ 必考计算 ①：发送时延与传播时延</span><span class="badge badge-danger">送分大题</span></div>' +
          '<div class="formula-box">' +
            '<strong>发送时延</strong> = 数据长度 (bit) ÷ 发送速率 (bit/s)<br>' +
            '<strong>传播时延</strong> = 链路距离 (m) ÷ 信号传播速率 (m/s)<br>' +
            '<span class="muted">单位铁律：1 B = 8 bit ｜ 1 km = 1000 m ｜ 1 s = 1000 ms ｜ M = 10⁶ ｜ G = 10⁹</span>' +
          '</div>' +
          '<div class="btn-row">' +
            presets.map(function (p, i) {
              return '<button type="button" class="btn btn-sm ' + (curIdx === i ? 'btn-primary' : 'btn-outline') + '" data-delay-preset="' + i + '">' + p.label + '</button>';
            }).join('') +
            '<button type="button" class="btn btn-sm ' + (curIdx === -1 ? 'btn-primary' : 'btn-soft') + '" id="btn-delay-rand">🎲 随机出题</button>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<span class="badge badge-warn">' + esc(cur.label) + '</span>' +
          '<p style="font-size:15.5px;font-weight:700;margin:8px 0 14px;">' + esc(cur.desc) + ' 请分别计算发送时延、传播时延和两者总时延（单位：ms）：</p>' +
          '<div class="grid-2">' +
            '<div class="input-group"><label>发送时延 (ms)</label><input type="number" step="any" class="text-input" id="in-delay-send" placeholder="例如 20" /></div>' +
            '<div class="input-group"><label>传播时延 (ms)</label><input type="number" step="any" class="text-input" id="in-delay-prop" placeholder="例如 3" /></div>' +
          '</div>' +
          '<div class="input-group"><label>两项总时延 (ms)</label><input type="number" step="any" class="text-input" id="in-delay-total" placeholder="发送 + 传播" /></div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-primary" id="btn-delay-check">✅ 立即批改</button>' +
            '<button type="button" class="btn btn-outline" id="btn-delay-show">👀 看手把手过程</button>' +
          '</div>' +
          '<div id="delay-feedback" class="mt-12"></div>' +
        '</div>';

      function showSolution(headerHtml) {
        document.getElementById('delay-feedback').innerHTML =
          (headerHtml || '') +
          '<div class="callout exam">' +
            '<div class="callout-title">📝 标准踩分计算过程（考试直接照着写！）</div>' +
            '<div class="mono" style="font-size:13.5px;line-height:1.8;">' +
              '1. 发送时延 = ' + cur.bitsText + ' ÷ (' + cur.rateText + ') = ' + (sendMs / 1000).toFixed(4).replace(/\.?0+$/, '') + ' s = <strong>' + Number(sendMs.toFixed(3)) + ' ms</strong><br>' +
              '2. 传播时延 = ' + cur.distText + ' ÷ (' + cur.propText + ') = ' + (propMs / 1000).toFixed(4).replace(/\.?0+$/, '') + ' s = <strong>' + Number(propMs.toFixed(3)) + ' ms</strong><br>' +
              '3. 总时延 = ' + Number(sendMs.toFixed(3)) + ' + ' + Number(propMs.toFixed(3)) + ' = <strong>' + Number(totalMs.toFixed(3)) + ' ms</strong>' +
            '</div>' +
          '</div>';
      }

      stage.querySelectorAll('[data-delay-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          curIdx = parseInt(b.getAttribute('data-delay-preset'), 10);
          cur = presets[curIdx];
          draw();
        });
      });
      document.getElementById('btn-delay-rand').addEventListener('click', function () {
        curIdx = -1;
        cur = randomCase();
        draw();
      });
      document.getElementById('btn-delay-show').addEventListener('click', function () {
        showSolution('');
      });
      document.getElementById('btn-delay-check').addEventListener('click', function () {
        var i1 = document.getElementById('in-delay-send');
        var i2 = document.getElementById('in-delay-prop');
        var i3 = document.getElementById('in-delay-total');
        var ok1 = nearlyEqual(parseFloat(i1.value), sendMs, 0.05);
        var ok2 = nearlyEqual(parseFloat(i2.value), propMs, 0.05);
        var ok3 = nearlyEqual(parseFloat(i3.value), totalMs, 0.05);
        i1.className = 'text-input ' + (ok1 ? 'input-ok' : 'input-err');
        i2.className = 'text-input ' + (ok2 ? 'input-ok' : 'input-err');
        i3.className = 'text-input ' + (ok3 ? 'input-ok' : 'input-err');
        var allOk = ok1 && ok2 && ok3;
        api.recordResult('delay', allOk);
        showSolution('<div class="callout ' + (allOk ? 'exam' : 'trap') + '"><div class="callout-title">' + (allOk ? '🎉 全对！这题稳拿满分！' : '💡 有几项算偏了，对照下面步骤检查一下单位（是不是忘了 ×8 或 ÷1000）') + '</div></div>');
      });
    }

    draw();
  }

  // =========================================================================
  // 计算实验室 2：IPv4 子网划分与块长速算（含讲义例题 + 25版课本 4-31 / 4-32 + 随机）
  // =========================================================================
  function calcSubnet(ipStr, prefix) {
    var octs = ipStr.split('.').map(function (x) { return parseInt(x, 10); });
    var ipInt = ((octs[0] << 24) >>> 0) + ((octs[1] << 16) >>> 0) + ((octs[2] << 8) >>> 0) + (octs[3] >>> 0);
    var maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    var netInt = (ipInt & maskInt) >>> 0;
    var hostCount = Math.pow(2, 32 - prefix);
    var bcastInt = (netInt + hostCount - 1) >>> 0;
    function toIp(n) {
      return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    }
    return {
      ip: ipStr,
      prefix: prefix,
      mask: toIp(maskInt),
      net: toIp(netInt),
      bcast: toIp(bcastInt),
      firstHost: toIp((netInt + 1) >>> 0),
      lastHost: toIp((bcastInt - 1) >>> 0),
      total: hostCount,
      usable: Math.max(0, hostCount - 2),
      maskOcts: [(maskInt >>> 24) & 255, (maskInt >>> 16) & 255, (maskInt >>> 8) & 255, maskInt & 255],
      ipOcts: octs
    };
  }

  function renderSubnetLab(stage, api) {
    var presets = [
      { label: '讲义例题 (/27)', ip: '192.168.7.109', prefix: 27, note: '讲义必会例题：掩码 255.255.255.224，块长 32' },
      { label: '课本 4-32 (/27)', ip: '140.252.20.68', prefix: 27, note: '25版课本 P218 4-32 原题：求网络前缀、地址空间大小、含特殊地址的范围' },
      { label: '课本 4-31 (/20)', ip: '140.120.84.24', prefix: 20, note: '25版课本 P218 4-31 原题（跨第3字节！）：求第一个地址、地址总数、最后一个地址' }
    ];
    var curIdx = 0;
    var cur = presets[0];

    function randomSubnet() {
      var prefixes = [25, 26, 27, 28];
      var p = prefixes[Math.floor(Math.random() * prefixes.length)];
      var a = [192, 172, 10, 202][Math.floor(Math.random() * 4)];
      var b = a === 192 ? 168 : Math.floor(Math.random() * 200) + 10;
      var c = Math.floor(Math.random() * 100) + 1;
      var d = Math.floor(Math.random() * 250) + 2;
      return { label: '🎲 随机子网 (/' + p + ')', ip: a + '.' + b + '.' + c + '.' + d, prefix: p, note: '随机生成 /25–/28 高频末字节掩码题' };
    }

    function draw() {
      var res = calcSubnet(cur.ip, cur.prefix);
      // 生成切片可视化（当 prefix >= 24 或 16..23 时直观展示变化字节的块）
      var changeOctIdx = cur.prefix >= 24 ? 3 : 2;
      var blockSize = 256 - res.maskOcts[changeOctIdx];
      var targetVal = res.ipOcts[changeOctIdx];
      var blockStart = Math.floor(targetVal / blockSize) * blockSize;
      var blockEnd = blockStart + blockSize - 1;

      var blocksHtml = '';
      if (blockSize >= 16 && blockSize <= 128) {
        var cols = Math.min(4, 256 / blockSize);
        blocksHtml = '<div class="muted" style="font-size:12.5px;margin-bottom:4px;">🧩 第 ' + (changeOctIdx + 1) + ' 字节块长切片图（256 − ' + res.maskOcts[changeOctIdx] + ' = <strong>' + blockSize + '</strong>，看看 <strong>' + targetVal + '</strong> 掉在哪个格子里！）：</div>' +
          '<div class="subnet-bar" style="grid-template-columns:repeat(' + cols + ',1fr);">';
        for (var s = 0; s < 256; s += blockSize) {
          var e = s + blockSize - 1;
          var hit = targetVal >= s && targetVal <= e;
          blocksHtml += '<div class="subnet-block ' + (hit ? 'hit' : '') + '">' + s + '～' + e + (hit ? ' ★' : '') + '</div>';
        }
        blocksHtml += '</div>';
      }

      stage.innerHTML =
        '<div class="card">' +
          '<div class="section-title"><span>🌐 必考计算 ②：IPv4 子网划分（块长速算法）</span><span class="badge badge-danger">10–14 分大头</span></div>' +
          '<div class="formula-box">' +
            '<strong>3 步秒杀法（不用背二进制也能做对！）</strong><br>' +
            '① 找变化字节的<strong>块长 = 256 − 该字节掩码</strong>（如 /27 末字节 224 → 块长 = 32）<br>' +
            '② 找 IP 落入的块区间 <code>[起点 ～ 末尾]</code>：<strong>起点 = 网络地址</strong>，<strong>末尾 = 广播地址</strong><br>' +
            '③ 地址总数 = <code>2^(32−前缀)</code>；有效主机 = <strong>起点+1 至 末尾−1</strong>' +
          '</div>' +
          '<div class="btn-row">' +
            presets.map(function (p, i) {
              return '<button type="button" class="btn btn-sm ' + (curIdx === i ? 'btn-primary' : 'btn-outline') + '" data-sub-preset="' + i + '">' + p.label + '</button>';
            }).join('') +
            '<button type="button" class="btn btn-sm ' + (curIdx === -1 ? 'btn-primary' : 'btn-soft') + '" id="btn-sub-rand">🎲 随机练一题</button>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<span class="badge badge-warn">' + esc(cur.label) + '</span>' +
          '<div style="font-size:17px;font-weight:800;margin:8px 0 4px;" class="mono">IP：' + res.ip + ' &nbsp;|&nbsp; 掩码：' + res.mask + ' (/' + res.prefix + ')</div>' +
          '<div class="muted" style="margin-bottom:10px;">' + esc(cur.note) + '</div>' +
          blocksHtml +
          '<div class="grid-2 mt-12">' +
            '<div class="input-group"><label>网络地址 / 第一个地址</label><input class="text-input" id="in-sub-net" placeholder="如 192.168.7.96" /></div>' +
            '<div class="input-group"><label>广播地址 / 最后一个地址</label><input class="text-input" id="in-sub-bcast" placeholder="如 192.168.7.127" /></div>' +
            '<div class="input-group"><label>地址总数（含特殊地址）</label><input type="number" class="text-input" id="in-sub-total" placeholder="如 32" /></div>' +
            '<div class="input-group"><label>最小有效主机地址</label><input class="text-input" id="in-sub-first" placeholder="起点 + 1" /></div>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-primary" id="btn-sub-check">✅ 批改答案</button>' +
            '<button type="button" class="btn btn-outline" id="btn-sub-show">👀 看保姆级拆解</button>' +
          '</div>' +
          '<div id="sub-feedback" class="mt-12"></div>' +
        '</div>';

      function showSol(prefixHtml) {
        var extraNote = cur.prefix === 20
          ? '<br>💡 <strong>为什么 /20 在第 3 字节算？</strong>因为前 16 位（前两段 <code>140.120</code>）全锁死，第 3 字节占 4 位网络位（掩码 240），块长 = 256−240 = <strong>16</strong>！84 落在 <strong>80～95</strong> 之间，第 4 字节主机位全 0 得 <code>.0</code>，全 1 得 <code>.255</code>！'
          : '';
        document.getElementById('sub-feedback').innerHTML =
          (prefixHtml || '') +
          '<div class="callout exam">' +
            '<div class="callout-title">📝 满分解答过程</div>' +
            '<div style="font-size:13.5px;line-height:1.85;">' +
              '• 掩码 <code>' + res.mask + '</code>（前缀 <code>/' + res.prefix + '</code>），主机位 = 32 − ' + res.prefix + ' = <strong>' + (32 - res.prefix) + ' 位</strong>。<br>' +
              '• 变化字节（第 ' + (changeOctIdx + 1) + ' 字节）块长 = 256 − ' + res.maskOcts[changeOctIdx] + ' = <strong>' + blockSize + '</strong>，数值 <strong>' + targetVal + '</strong> 落在块 <strong>' + blockStart + '～' + blockEnd + '</strong>。' + extraNote + '<br>' +
              '• <strong>网络前缀 / 网络地址：</strong><code>' + res.net + '/' + res.prefix + '</code>（第一个地址：<code>' + res.net + '</code>）<br>' +
              '• <strong>广播地址 / 最后地址：</strong><code>' + res.bcast + '</code><br>' +
              '• <strong>地址总数（地址空间大小）：</strong>2^' + (32 - res.prefix) + ' = <strong>' + res.total + '</strong> 个（含特殊地址范围：<code>' + res.net + '</code> 至 <code>' + res.bcast + '</code>）<br>' +
              '• <strong>有效主机范围（通常可用 ' + res.usable + ' 个）：</strong><code>' + res.firstHost + '</code> 至 <code>' + res.lastHost + '</code>' +
            '</div>' +
          '</div>';
      }

      stage.querySelectorAll('[data-sub-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          curIdx = parseInt(b.getAttribute('data-sub-preset'), 10);
          cur = presets[curIdx];
          draw();
        });
      });
      document.getElementById('btn-sub-rand').addEventListener('click', function () {
        curIdx = -1;
        cur = randomSubnet();
        draw();
      });
      document.getElementById('btn-sub-show').addEventListener('click', function () { showSol(''); });
      document.getElementById('btn-sub-check').addEventListener('click', function () {
        var iNet = document.getElementById('in-sub-net');
        var iBcast = document.getElementById('in-sub-bcast');
        var iTot = document.getElementById('in-sub-total');
        var iFirst = document.getElementById('in-sub-first');
        var vNet = iNet.value.trim().replace(/\/\d+$/, '');
        var ok1 = vNet === res.net;
        var ok2 = iBcast.value.trim() === res.bcast;
        var ok3 = parseInt(iTot.value, 10) === res.total;
        var ok4 = iFirst.value.trim() === res.firstHost;
        iNet.className = 'text-input ' + (ok1 ? 'input-ok' : 'input-err');
        iBcast.className = 'text-input ' + (ok2 ? 'input-ok' : 'input-err');
        iTot.className = 'text-input ' + (ok3 ? 'input-ok' : 'input-err');
        iFirst.className = 'text-input ' + (ok4 ? 'input-ok' : 'input-err');
        var allOk = ok1 && ok2 && ok3 && ok4;
        api.recordResult('subnet', allOk);
        showSol('<div class="callout ' + (allOk ? 'exam' : 'trap') + '"><div class="callout-title">' + (allOk ? '🎉 漂亮！子网划分彻底拿捏！' : '💡 标红的地方再核对一下块起点和末尾！') + '</div></div>');
      });
    }

    draw();
  }

  // =========================================================================
  // 计算实验室 3：RIP 路由表更新交互填表批改器（讲义表 + 25版课本 4-37/4-38 + 随机）
  // =========================================================================
  function solveRipRow(row, sender) {
    if (row.adv == null) {
      return { dist: row.origDist, hop: row.origHop, reason: '未通告，保留', key: 'unadv' };
    }
    var candDist = Math.min(16, row.adv + 1);
    if (row.origDist == null) {
      if (candDist < 16) return { dist: candDist, hop: sender, reason: '新项目可达，新增', key: 'new' };
      return { dist: 16, hop: sender, reason: '不可达', key: 'unreach' };
    }
    if (row.origHop === sender) {
      return { dist: candDist, hop: sender, reason: candDist === row.origDist ? '原下一跳相同（距离不变）' : '原下一跳相同，必更新', key: 'sameHop' };
    }
    if (candDist < row.origDist) {
      return { dist: candDist, hop: sender, reason: '不同下一跳，候选更短，更新', key: 'shorter' };
    }
    if (candDist === row.origDist) {
      return { dist: row.origDist, hop: row.origHop, reason: '不同下一跳，等长，保留', key: 'equal' };
    }
    return { dist: row.origDist, hop: row.origHop, reason: '不同下一跳，候选更长，保留', key: 'longer' };
  }

  function renderRipLab(stage, api) {
    var presets = [
      {
        label: '讲义经典表',
        title: '讲义原表：本路由器收到邻居 C 的通告，逐行更新路由表',
        sender: 'C',
        rows: [
          { dest: '甲', origDist: 2, origHop: 'C', adv: 5 },
          { dest: '乙', origDist: 7, origHop: 'D', adv: 3 },
          { dest: '丙', origDist: 4, origHop: 'D', adv: 3 },
          { dest: '丁', origDist: 2, origHop: 'D', adv: 6 },
          { dest: '戊', origDist: null, origHop: null, adv: 2 },
          { dest: '己', origDist: 5, origHop: 'D', adv: null }
        ]
      },
      {
        label: '课本 4-37 (路由器B)',
        title: '25版课本 P218 4-37：路由器 B 收到邻居 C 发来的路由信息',
        sender: 'C',
        rows: [
          { dest: 'N1', origDist: 7, origHop: 'A', adv: null },
          { dest: 'N2', origDist: 2, origHop: 'C', adv: 4 },
          { dest: 'N3', origDist: null, origHop: null, adv: 8 },
          { dest: 'N6', origDist: 8, origHop: 'F', adv: 4 },
          { dest: 'N8', origDist: 4, origHop: 'E', adv: 3 },
          { dest: 'N9', origDist: 4, origHop: 'F', adv: 5 }
        ]
      },
      {
        label: '课本 4-38 (路由器A)',
        title: '25版课本 P218 4-38：路由器 A 收到邻居 C 发来的路由信息',
        sender: 'C',
        rows: [
          { dest: 'N1', origDist: 4, origHop: 'B', adv: 2 },
          { dest: 'N2', origDist: 2, origHop: 'C', adv: 1 },
          { dest: 'N3', origDist: 1, origHop: 'F', adv: 3 },
          { dest: 'N4', origDist: 5, origHop: 'G', adv: 7 }
        ]
      }
    ];
    var curIdx = 0;
    var cur = presets[0];

    function randomRip() {
      return {
        label: '🎲 随机 RIP 表',
        title: '随机综合练习（覆盖全部 6 种考法）：收到邻居 C 的通告',
        sender: 'C',
        rows: [
          { dest: 'N1', origDist: 3, origHop: 'C', adv: 4 + Math.floor(Math.random() * 4) },
          { dest: 'N2', origDist: 8, origHop: 'D', adv: 2 + Math.floor(Math.random() * 3) },
          { dest: 'N3', origDist: 5, origHop: 'E', adv: 4 },
          { dest: 'N4', origDist: 2, origHop: 'F', adv: 5 + Math.floor(Math.random() * 4) },
          { dest: 'N5', origDist: null, origHop: null, adv: 1 + Math.floor(Math.random() * 6) },
          { dest: 'N6', origDist: 6, origHop: 'D', adv: null }
        ]
      };
    }

    function draw() {
      var hopsPool = [cur.sender];
      cur.rows.forEach(function (r) {
        if (r.origHop && hopsPool.indexOf(r.origHop) < 0) hopsPool.push(r.origHop);
      });
      hopsPool.sort();

      var tableRows = cur.rows.map(function (r, idx) {
        var origTxt = r.origDist == null ? '<span class="muted">无</span>' : (r.origDist + ', ' + r.origHop);
        var advTxt = r.adv == null ? '<span class="muted">未通告</span>' : (r.adv + ' <span class="muted">(+1→' + Math.min(16, r.adv + 1) + ')</span>');
        return '<tr>' +
          '<td><strong>' + r.dest + '</strong></td>' +
          '<td>' + origTxt + '</td>' +
          '<td>' + advTxt + '</td>' +
          '<td><input type="number" min="1" max="16" class="text-input" style="width:62px;padding:6px 8px;font-size:14px;" id="rip-d-' + idx + '" placeholder="跳数" /></td>' +
          '<td><select class="select-input" style="width:70px;padding:6px 6px;font-size:14px;" id="rip-h-' + idx + '"><option value="">选</option>' +
            hopsPool.map(function (h) { return '<option value="' + h + '">' + h + '</option>'; }).join('') +
          '</select></td>' +
        '</tr>';
      }).join('');

      stage.innerHTML =
        '<div class="card">' +
          '<div class="section-title"><span>🗺️ 必考计算 ③：RIP 路由表更新（逐行填表批改）</span><span class="badge badge-danger">10–12 分必考</span></div>' +
          '<div class="formula-box">' +
            '<strong>4 句零失误铁律：</strong><br>' +
            '① 先把邻居通告的距离<strong>全部 + 1</strong>（最大记 16），候选下一跳 = <strong>该邻居</strong><br>' +
            '② 原下一跳<strong>就是该邻居</strong> → <strong>无条件更新</strong>（哪怕距离变大变差也要改！）<br>' +
            '③ 原下一跳<strong>不同</strong> → 候选<strong>更短才换</strong>；等长或更长 → <strong>保留原路由</strong><br>' +
            '④ <strong>新目的地</strong>可达 → 新增；<strong>未通告</strong>的旧条目 → 保留' +
          '</div>' +
          '<div class="btn-row">' +
            presets.map(function (p, i) {
              return '<button type="button" class="btn btn-sm ' + (curIdx === i ? 'btn-primary' : 'btn-outline') + '" data-rip-preset="' + i + '">' + p.label + '</button>';
            }).join('') +
            '<button type="button" class="btn btn-sm ' + (curIdx === -1 ? 'btn-primary' : 'btn-soft') + '" id="btn-rip-rand">🎲 随机换表</button>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<span class="badge badge-warn">' + esc(cur.label) + '</span>' +
          '<p style="font-weight:700;margin:8px 0 10px;">' + esc(cur.title) + '</p>' +
          '<div class="table-wrap"><table>' +
            '<thead><tr><th>目的</th><th>原距离,下一跳</th><th>邻居 ' + cur.sender + ' 通告</th><th>新距离</th><th>新下一跳</th></tr></thead>' +
            '<tbody>' + tableRows + '</tbody>' +
          '</table></div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-primary" id="btn-rip-check">✅ 批改整张表</button>' +
            '<button type="button" class="btn btn-outline" id="btn-rip-show">👀 看满分解答表</button>' +
          '</div>' +
          '<div id="rip-feedback" class="mt-12"></div>' +
        '</div>';

      function showSol(headHtml) {
        var solRows = cur.rows.map(function (r) {
          var ans = solveRipRow(r, cur.sender);
          return '<tr><td><strong>' + r.dest + '</strong></td><td><strong>' + ans.dist + '</strong></td><td><strong>' + ans.hop + '</strong></td><td>' + ans.reason + '</td></tr>';
        }).join('');
        document.getElementById('rip-feedback').innerHTML =
          (headHtml || '') +
          '<div class="callout exam"><div class="callout-title">📝 标准满分答题表（考试记得写齐「目的、距离、下一跳 + 理由」！）</div>' +
          '<div class="table-wrap"><table><thead><tr><th>目的网络</th><th>更新后距离</th><th>下一跳</th><th>更新理由</th></tr></thead><tbody>' + solRows + '</tbody></table></div></div>';
      }

      stage.querySelectorAll('[data-rip-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          curIdx = parseInt(b.getAttribute('data-rip-preset'), 10);
          cur = presets[curIdx];
          draw();
        });
      });
      document.getElementById('btn-rip-rand').addEventListener('click', function () {
        curIdx = -1;
        cur = randomRip();
        draw();
      });
      document.getElementById('btn-rip-show').addEventListener('click', function () { showSol(''); });
      document.getElementById('btn-rip-check').addEventListener('click', function () {
        var rightRows = 0;
        cur.rows.forEach(function (r, idx) {
          var ans = solveRipRow(r, cur.sender);
          var dEl = document.getElementById('rip-d-' + idx);
          var hEl = document.getElementById('rip-h-' + idx);
          var okD = parseInt(dEl.value, 10) === ans.dist;
          var okH = hEl.value === ans.hop;
          dEl.className = 'text-input ' + (okD ? 'input-ok' : 'input-err');
          hEl.className = 'select-input ' + (okH ? 'input-ok' : 'input-err');
          if (okD && okH) rightRows += 1;
        });
        var allOk = rightRows === cur.rows.length;
        api.recordResult('rip', allOk);
        showSol('<div class="callout ' + (allOk ? 'exam' : 'trap') + '"><div class="callout-title">' + (allOk ? '🎉 全部 ' + cur.rows.length + ' 行完美答对！RIP 大题稳拿满分！' : '💡 对了 ' + rightRows + '/' + cur.rows.length + ' 行，标红行重点看「原下一跳是否相同」以及「是否忘了给通告 +1」！') + '</div></div>');
      });
    }

    draw();
  }

  // =========================================================================
  // 计算实验室 4：TCP 窗口利用率 + 慢开始与拥塞避免动态折线图
  // =========================================================================
  function simulateCwnd(initSsthresh, timeoutCwnd, totalRounds, mode) {
    // mode === 'handout': 课堂整轮翻倍模型（cwnd < ssthresh 时整轮 ×2，允许跨过阈值）
    // mode === 'textbook': 课本触线即停模型（翻倍超过阈值时停在阈值）
    var cwnd = 1;
    var ssthresh = initSsthresh;
    var points = [];
    var timedOutOnce = false;

    for (var r = 1; r <= totalRounds; r++) {
      var isTimeoutRound = false;
      var phase = cwnd < ssthresh ? '慢开始' : '拥塞避免';
      if (!timedOutOnce && cwnd >= timeoutCwnd) {
        isTimeoutRound = true;
      }
      points.push({
        round: r,
        cwnd: cwnd,
        ssthresh: ssthresh,
        phase: phase,
        timeout: isTimeoutRound
      });

      if (isTimeoutRound) {
        timedOutOnce = true;
        ssthresh = Math.floor(cwnd / 2);
        cwnd = 1;
      } else if (cwnd < ssthresh) {
        var next = cwnd * 2;
        if (mode === 'textbook' && next > ssthresh) next = ssthresh;
        cwnd = next;
      } else {
        cwnd = cwnd + 1;
      }
    }
    return points;
  }

  function renderCwndSvg(points, hideFrom) {
    var W = 580, H = 240, padL = 42, padR = 18, padT = 26, padB = 34;
    var maxY = Math.max(12, Math.max.apply(null, points.map(function (p) { return Math.max(p.cwnd, p.ssthresh); })) + 2);
    var n = points.length;
    function xOf(i) { return padL + (i / Math.max(1, n - 1)) * (W - padL - padR); }
    function yOf(v) { return H - padB - (v / maxY) * (H - padT - padB); }

    var grid = '';
    var stepY = maxY <= 16 ? 2 : 4;
    for (var g = 0; g <= maxY; g += stepY) {
      var gy = yOf(g);
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="var(--border)" stroke-width="1"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10.5" fill="var(--text-muted)">' + g + '</text>';
    }

    // 绘制阈值虚线（按段）
    var thLines = '';
    for (var i = 0; i < n; i++) {
      var x1 = xOf(i) - (i === 0 ? 0 : (W - padL - padR) / (2 * (n - 1)));
      var x2 = xOf(i) + (i === n - 1 ? 0 : (W - padL - padR) / (2 * (n - 1)));
      var ty = yOf(points[i].ssthresh);
      thLines += '<line x1="' + x1 + '" y1="' + ty + '" x2="' + x2 + '" y2="' + ty + '" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="4,3"/>';
    }

    // 折线与点
    var polyPts = [];
    var dots = '';
    points.forEach(function (p, i) {
      var x = xOf(i);
      var y = yOf(p.cwnd);
      if (hideFrom && p.round >= hideFrom) {
        dots += '<text x="' + x + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">' + p.round + '</text>';
        dots += '<circle cx="' + x + '" cy="' + yOf(maxY / 2) + '" r="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-dasharray="2,2"/>';
        dots += '<text x="' + x + '" y="' + (yOf(maxY / 2) + 4) + '" text-anchor="middle" font-size="10" font-weight="800" fill="var(--accent)">?</text>';
        return;
      }
      polyPts.push(x.toFixed(1) + ',' + y.toFixed(1));
      var dotColor = p.timeout ? '#DC2626' : (p.phase === '慢开始' ? '#2563EB' : '#059669');
      dots += '<circle cx="' + x + '" cy="' + y + '" r="' + (p.timeout ? 5.5 : 4.2) + '" fill="' + dotColor + '" stroke="#fff" stroke-width="1.5"/>';
      dots += '<text x="' + x + '" y="' + (y - 8) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + dotColor + '">' + p.cwnd + (p.timeout ? '💥' : '') + '</text>';
      dots += '<text x="' + x + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">' + p.round + '</text>';
    });

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' +
      grid + thLines +
      '<polyline fill="none" stroke="#2563EB" stroke-width="2.5" points="' + polyPts.join(' ') + '"/>' +
      dots +
      '<text x="' + (W / 2) + '" y="15" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text-muted)">🔵 慢开始(×2) ｜ 🟢 拥塞避免(+1) ｜ 红虚线 = ssthresh 门限 ｜ 💥 = 发生超时</text>' +
      '<text x="' + (W - padR) + '" y="' + (H - 1) + '" text-anchor="end" font-size="10" fill="var(--text-muted)">传输轮次 (RTT)</text>' +
    '</svg>';
  }

  function renderTcpLab(stage, api) {
    // 上半场状态：TCP 窗口利用率
    var winPresets = [
      { label: '讲义例题', bwMbps: 200, rttMs: 20, winBytes: 50000, desc: '信道带宽 200 Mbit/s，RTT = 20 ms，TCP 发送窗口 50 000 B。' },
      { label: '25版课本例题', bwMbps: 1000, rttMs: 20, winBytes: 65535, desc: '信道带宽 1 Gbit/s，端到端单程时延 10 ms（故 RTT = 20 ms），TCP 发送窗口 65 535 B。' }
    ];
    var wIdx = 0;
    var wCur = winPresets[0];

    // 下半场状态：慢开始与拥塞避免
    var ccMode = 'handout'; // handout | textbook
    var initTh = 4;
    var toCwnd = 10;
    var rounds = 14;
    var quizMode = false;

    function draw() {
      var winBits = wCur.winBytes * 8;
      var winRateMbps = (winBits / (wCur.rttMs / 1000)) / 1e6;
      var maxThr = Math.min(wCur.bwMbps, winRateMbps);
      var utilPct = (maxThr / wCur.bwMbps) * 100;

      var pts = simulateCwnd(initTh, toCwnd, rounds, ccMode);
      var timeoutPt = pts.find(function (p) { return p.timeout; });
      var dynamicHide = timeoutPt ? Math.min(rounds, timeoutPt.round + 1) : Math.min(rounds, 10);
      var hideStart = quizMode ? dynamicHide : 0;

      stage.innerHTML =
        // 第一部分：TCP 窗口上限与利用率
        '<div class="card">' +
          '<div class="section-title"><span>🚀 必考计算 ④-A：TCP 窗口上限与信道利用率</span><span class="badge badge-danger">高频公式</span></div>' +
          '<div class="formula-box">' +
            '<strong>最大吞吐量</strong> = min(信道带宽, 发送窗口bit数 ÷ RTT)<br>' +
            '<strong>信道利用率</strong> = 最大吞吐量 ÷ 信道带宽 × 100%<br>' +
            '<span class="muted">⚠️ 窗口给的是字节(B)时，千万先 × 8 转成 bit！单程时延要 × 2 才是 RTT！</span>' +
          '</div>' +
          '<div class="btn-row">' +
            winPresets.map(function (p, i) {
              return '<button type="button" class="btn btn-sm ' + (wIdx === i ? 'btn-primary' : 'btn-outline') + '" data-tcpw-preset="' + i + '">' + p.label + '</button>';
            }).join('') +
            '<button type="button" class="btn btn-sm ' + (wIdx === -1 ? 'btn-primary' : 'btn-soft') + '" id="btn-tcpw-rand">🎲 随机题</button>' +
          '</div>' +
          '<p style="font-weight:700;margin:10px 0;">' + esc(wCur.desc) + '</p>' +
          '<div class="grid-2">' +
            '<div class="input-group"><label>最大吞吐量 (Mbit/s)</label><input type="number" step="any" class="text-input" id="in-tcp-thr" placeholder="如 20" /></div>' +
            '<div class="input-group"><label>信道利用率 (%)</label><input type="number" step="any" class="text-input" id="in-tcp-util" placeholder="如 10" /></div>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-tcpw-check">✅ 批改</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-tcpw-show">👀 看步骤</button>' +
          '</div>' +
          '<div id="tcpw-fb" class="mt-8"></div>' +
        '</div>' +

        // 第二部分：TCP 慢开始与拥塞避免
        '<div class="card">' +
          '<div class="section-title"><span>📈 必考计算 ④-B：TCP 慢开始与拥塞避免动态曲线</span><span class="badge badge-danger">10 分压轴</span></div>' +
          '<div class="btn-row" style="margin-top:0;">' +
            '<button type="button" class="btn btn-sm ' + (ccMode === 'handout' ? 'btn-primary' : 'btn-outline') + '" id="btn-cc-handout">讲义课堂模型(默认·可跨阈值翻倍)</button>' +
            '<button type="button" class="btn btn-sm ' + (ccMode === 'textbook' ? 'btn-primary' : 'btn-outline') + '" id="btn-cc-book">25版课本模型(触线即停)</button>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-soft btn-sm" id="btn-cc-ex1">📌 载入讲义原题 (门限4, 10超时)</button>' +
            '<button type="button" class="btn btn-soft btn-sm" id="btn-cc-ex2">📌 载入课本原题 (门限8, 12超时)</button>' +
          '</div>' +
          '<div class="grid-2 mt-12">' +
            '<div class="input-group"><label>初始门限 ssthresh</label><input type="number" min="2" max="16" class="text-input" id="in-cc-th" value="' + initTh + '" /></div>' +
            '<div class="input-group"><label>cwnd 升到几时发生超时？</label><input type="number" min="4" max="20" class="text-input" id="in-cc-to" value="' + toCwnd + '" /></div>' +
          '</div>' +
          '<div class="diagram-box" style="margin-top:6px;">' + renderCwndSvg(pts, hideStart) + '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-sm ' + (quizMode ? 'btn-primary' : 'btn-outline') + '" id="btn-cc-quiz">' + (quizMode ? '👀 退出自测显示全部' : '🧠 遮住超时后（第' + dynamicHide + '轮起）自测！') + '</button>' +
          '</div>' +
          (quizMode ? (
            '<div class="mt-12"><div class="muted" style="margin-bottom:6px;">请按当前规则，写出第 ' + dynamicHide + '～' + rounds + ' 轮的 cwnd（用逗号或空格隔开）：</div>' +
            '<input class="text-input" id="in-cc-seq" placeholder="例如：1, 2, 4, ..." />' +
            '<button type="button" class="btn btn-primary btn-sm mt-8" id="btn-cc-check-seq">✅ 核对我的轮次序列</button>' +
            '<div id="cc-seq-fb" class="mt-8"></div></div>'
          ) : (
            '<div class="callout exam mt-12"><div class="callout-title">📋 每轮 cwnd 数值全清单（共 ' + rounds + ' 轮）</div>' +
            '<div class="mono" style="font-size:13.5px;">' + pts.map(function (p) { return '第' + p.round + '轮:<strong>' + p.cwnd + '</strong>' + (p.timeout ? '(超时→新门限=' + Math.floor(p.cwnd / 2) + ')' : ''); }).join(' ｜ ') + '</div></div>'
          )) +
        '</div>';

      // 上半场事件
      function showWinSol(prefixHtml) {
        document.getElementById('tcpw-fb').innerHTML =
          (prefixHtml || '') +
          '<div class="callout exam"><div class="mono" style="font-size:13px;line-height:1.75;">' +
            '1. 窗口比特数 = ' + wCur.winBytes.toLocaleString() + ' × 8 = ' + winBits.toLocaleString() + ' bit<br>' +
            '2. 窗口限制速率 = ' + winBits.toLocaleString() + ' ÷ ' + (wCur.rttMs / 1000) + ' s = <strong>' + Number(winRateMbps.toFixed(2)) + ' Mbit/s</strong><br>' +
            '3. 最大吞吐量 = min(' + wCur.bwMbps + ', ' + Number(winRateMbps.toFixed(2)) + ') = <strong>' + Number(maxThr.toFixed(2)) + ' Mbit/s</strong><br>' +
            '4. 信道利用率 = ' + Number(maxThr.toFixed(2)) + ' ÷ ' + wCur.bwMbps + ' × 100% = <strong>' + Number(utilPct.toFixed(2)) + '%</strong>' +
          '</div></div>';
      }

      stage.querySelectorAll('[data-tcpw-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          wIdx = parseInt(b.getAttribute('data-tcpw-preset'), 10);
          wCur = winPresets[wIdx];
          draw();
        });
      });
      document.getElementById('btn-tcpw-rand').addEventListener('click', function () {
        wIdx = -1;
        var bw = [100, 200, 500, 1000][Math.floor(Math.random() * 4)];
        var rtt = [10, 20, 40, 50][Math.floor(Math.random() * 4)];
        var wb = [25000, 50000, 62500, 100000][Math.floor(Math.random() * 4)];
        wCur = { label: '🎲 随机题', bwMbps: bw, rttMs: rtt, winBytes: wb, desc: '信道带宽 ' + bw + ' Mbit/s，RTT = ' + rtt + ' ms，TCP 发送窗口 ' + wb.toLocaleString() + ' B。' };
        draw();
      });
      document.getElementById('btn-tcpw-show').addEventListener('click', function () { showWinSol(''); });
      document.getElementById('btn-tcpw-check').addEventListener('click', function () {
        var iT = document.getElementById('in-tcp-thr');
        var iU = document.getElementById('in-tcp-util');
        var ok1 = nearlyEqual(parseFloat(iT.value), maxThr, 0.15);
        var ok2 = nearlyEqual(parseFloat(iU.value), utilPct, 0.15);
        iT.className = 'text-input ' + (ok1 ? 'input-ok' : 'input-err');
        iU.className = 'text-input ' + (ok2 ? 'input-ok' : 'input-err');
        api.recordResult('tcp', ok1 && ok2);
        showWinSol('<div class="callout ' + (ok1 && ok2 ? 'exam' : 'trap') + '"><div class="callout-title">' + (ok1 && ok2 ? '🎉 算得太准了！' : '💡 检查一下是不是忘了把字节 ×8，或者 ms 换算成 s！') + '</div></div>');
      });

      // 下半场事件
      document.getElementById('btn-cc-handout').addEventListener('click', function () { ccMode = 'handout'; draw(); });
      document.getElementById('btn-cc-book').addEventListener('click', function () { ccMode = 'textbook'; draw(); });
      document.getElementById('btn-cc-ex1').addEventListener('click', function () { ccMode = 'handout'; initTh = 4; toCwnd = 10; rounds = 14; quizMode = false; draw(); });
      document.getElementById('btn-cc-ex2').addEventListener('click', function () { ccMode = 'textbook'; initTh = 8; toCwnd = 12; rounds = 15; quizMode = false; draw(); });
      document.getElementById('in-cc-th').addEventListener('change', function (e) { initTh = Math.max(2, Math.min(16, parseInt(e.target.value, 10) || 4)); draw(); });
      document.getElementById('in-cc-to').addEventListener('change', function (e) { toCwnd = Math.max(4, Math.min(20, parseInt(e.target.value, 10) || 10)); draw(); });
      document.getElementById('btn-cc-quiz').addEventListener('click', function () { quizMode = !quizMode; draw(); });

      var checkSeqBtn = document.getElementById('btn-cc-check-seq');
      if (checkSeqBtn) {
        checkSeqBtn.addEventListener('click', function () {
          var expected = pts.filter(function (p) { return p.round >= hideStart; }).map(function (p) { return p.cwnd; });
          var userNums = (document.getElementById('in-cc-seq').value.match(/\d+/g) || []).map(Number);
          var ok = expected.length === userNums.length && expected.every(function (v, idx) { return v === userNums[idx]; });
          api.recordResult('tcp', ok);
          document.getElementById('cc-seq-fb').innerHTML =
            '<div class="callout ' + (ok ? 'exam' : 'trap') + '">' +
              '<div class="callout-title">' + (ok ? '🎉 完全正确！慢开始和拥塞避免你已经彻底通关！' : '❌ 差一点点！正确序列是：' + expected.join(', ')) + '</div>' +
              '<div>提示：当前为「' + (ccMode === 'handout' ? '讲义课堂模型：允许整轮翻倍跨过阈值，如 4<5 翻倍成 8 再 +1 变 9' : '课本模型：翻倍若超过新阈值则停在阈值处') + '」。</div>' +
            '</div>';
        });
      }
    }

    draw();
  }

  window.ExamSprint.registerLabs('net-2026', {
    encapWidget: encapWidget,
    windowWidget: windowWidget,
    doraWidget: doraWidget,
    delay: renderDelayLab,
    subnet: renderSubnetLab,
    rip: renderRipLab,
    tcp: renderTcpLab
  });
})();
