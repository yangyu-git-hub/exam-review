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
  // 精讲内嵌小组件 1：五层封装/拆箱循环动画演示（纯 JS/SVG，零外部资源）
  // =========================================================================
  function encapWidget(container) {
    var step = 0;
    var playing = true;
    var timer = null;
    var steps = [
      {
        layer: '5. 应用层', color: '#2563EB', unit: '报文 (Message)',
        box: '<span style="background:#2563EB;color:#fff;padding:6px 14px;border-radius:8px;font-weight:800;">应用数据（HTTP / 微信文字）</span>',
        desc: '应用程序生成原始数据，交给下一层。'
      },
      {
        layer: '4. 传输层', color: '#7C3AED', unit: '报文段 (Segment)',
        box: '<span style="background:#7C3AED;color:#fff;padding:6px 8px;border-radius:8px 0 0 8px;font-weight:800;">TCP头(端口)</span><span style="background:#2563EB;color:#fff;padding:6px 12px;border-radius:0 8px 8px 0;">应用数据</span>',
        desc: '加上源/目的端口，标识不同主机上的具体应用进程（端到端通信）。'
      },
      {
        layer: '3. 网络层', color: '#059669', unit: 'IP 分组 (Packet)',
        box: '<span style="background:#059669;color:#fff;padding:6px 8px;border-radius:8px 0 0 8px;font-weight:800;">IP头(IP+TTL)</span><span style="background:#7C3AED;color:#fff;padding:6px 7px;">TCP头</span><span style="background:#2563EB;color:#fff;padding:6px 10px;border-radius:0 8px 8px 0;">数据</span>',
        desc: '加上源/目的 IP 与 TTL，路由器据此按最长前缀匹配选路转发。'
      },
      {
        layer: '2. 数据链路层', color: '#D97706', unit: '帧 (Frame)',
        box: '<span style="background:#D97706;color:#fff;padding:6px 7px;border-radius:8px 0 0 8px;font-weight:800;">帧头(MAC)</span><span style="background:#059669;color:#fff;padding:6px 6px;">IP头</span><span style="background:#7C3AED;color:#fff;padding:6px 6px;">TCP</span><span style="background:#2563EB;color:#fff;padding:6px 8px;">数据</span><span style="background:#D97706;color:#fff;padding:6px 7px;border-radius:0 8px 8px 0;font-weight:800;">帧尾(CRC)</span>',
        desc: '唯一同时加「头（MAC）」和「尾（CRC 校验）」的一层。'
      },
      {
        layer: '1. 物理层', color: '#475569', unit: '比特流 (Bits)',
        box: '<span style="font-family:monospace;font-size:14px;font-weight:800;letter-spacing:1.5px;color:#059669;background:var(--surface);padding:6px 12px;border-radius:8px;border:1.5px solid #475569;">01001101 10110010 00111011 ...</span>',
        desc: '将帧转为 0/1 电信号或光脉冲，通过传输介质发出。'
      }
    ];

    function stopTimer() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function startTimer() {
      stopTimer();
      if (!playing) return;
      timer = setInterval(function () {
        if (!document.body.contains(container)) { stopTimer(); return; }
        step = (step + 1) % steps.length;
        draw();
      }, 2200);
    }

    function draw() {
      var s = steps[step];
      container.innerHTML =
        '<div class="diagram-title"><span>📦 五层封装动态演示</span><span class="badge" style="background:' + s.color + ';color:#fff;">' + s.layer + '</span></div>' +
        '<div style="text-align:center;padding:16px 6px;overflow-x:auto;white-space:nowrap;">' + s.box + '</div>' +
        '<div style="background:var(--surface);border-radius:10px;padding:10px 12px;font-size:13.5px;">' +
          '<div><strong>本层数据单位：</strong><span style="color:' + s.color + ';font-weight:800;">' + s.unit + '</span></div>' +
          '<div class="muted" style="margin-top:4px;">' + s.desc + '</div>' +
        '</div>' +
        '<div class="stepper-controls">' +
          '<button type="button" class="btn btn-outline btn-sm" data-encap="-1">← 上一层</button>' +
          '<div class="step-dots">' + steps.map(function (_, i) { return '<span class="step-dot ' + (i === step ? 'active' : '') + '"></span>'; }).join('') + '</div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="btn btn-soft btn-sm" data-encap-play="1">' + (playing ? '⏸ 暂停' : '▶ 自动') + '</button>' +
            '<button type="button" class="btn btn-primary btn-sm" data-encap="1">' + (step === steps.length - 1 ? '重头 ↺' : '下一层 →') + '</button>' +
          '</div>' +
        '</div>';
    }

    container.addEventListener('click', function (e) {
      if (e.target.closest('[data-encap-play]')) {
        playing = !playing;
        if (playing) startTimer(); else stopTimer();
        draw();
        return;
      }
      var b = e.target.closest('[data-encap]');
      if (!b) return;
      playing = false;
      stopTimer();
      var d = parseInt(b.getAttribute('data-encap'), 10);
      step = (step + d + steps.length) % steps.length;
      draw();
    });

    draw();
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      playing = false;
      draw();
    } else {
      startTimer();
    }
  }

  // =========================================================================
  // 精讲内嵌小组件 2：SW / GBN / SR 实时循环丢帧动画 + k 位窗口速算（纯 SVG/rAF）
  // =========================================================================
  function windowWidget(container) {
    var proto = 'GBN';
    var kBits = 5;
    var playing = true;
    var rafId = null;
    var elapsed = 0; // 当前动画时间（秒）
    var lastTs = 0;

    // 各协议的完整循环动画剧本（单位：秒）
    // slots: 0..4 对应 5 帧的列位置；packets: { id, type:'data'|'ack'|'dup', fromT, toT, loseAt?, dropAtEnd?, retransmit? }
    var SCENES = {
      SW: {
        title: '停止等待 (SW)：一次只发 1 帧，2 号丢了原地超时重传',
        note: '发送窗口 = 1，接收窗口 = 1。2 号没确认前 3、4 号根本不发，超时只重传 2 号。',
        duration: 10.6,
        sendWin: 1,
        recvWin: 1,
        packets: [
          { f: 0, kind: 'data', t0: 0.2, t1: 1.0 },
          { f: 0, kind: 'ack',  t0: 1.05, t1: 1.8 },
          { f: 1, kind: 'data', t0: 1.9, t1: 2.7 },
          { f: 1, kind: 'ack',  t0: 2.75, t1: 3.5 },
          { f: 2, kind: 'data', t0: 3.6, t1: 4.4, lose: true },
          { f: 2, kind: 'data', t0: 5.5, t1: 6.3, retry: true },
          { f: 2, kind: 'ack',  t0: 6.35, t1: 7.1 },
          { f: 3, kind: 'data', t0: 7.2, t1: 8.0 },
          { f: 3, kind: 'ack',  t0: 8.05, t1: 8.8 },
          { f: 4, kind: 'data', t0: 8.9, t1: 9.6 },
          { f: 4, kind: 'ack',  t0: 9.65, t1: 10.2 }
        ],
        timeout: { f: 2, t0: 4.5, t1: 5.45 },
        captions: [
          [0.0, 1.85, '发送 0 号帧 → 收到 ACK 0，窗口前进 1 格'],
          [1.85, 3.55, '发送 1 号帧 → 收到 ACK 1，继续发 2 号'],
          [3.55, 4.5, '💥 2 号帧在信道中丢失！（此时 3、4 号并未发送）'],
          [4.5, 5.5, '⏱ 发送方等待 ACK 2 超时，准备重传 2 号帧'],
          [5.5, 7.15, '🔁 重传 2 号帧成功到达 → 收到 ACK 2'],
          [7.15, 10.6, '依次逐帧发送 3 号、4 号并确认完成']
        ],
        slotState: function (t, i) {
          var s = 'idle', r = 'idle';
          if (i === 0) { s = t >= 1.8 ? 'ok' : (t >= 0.2 ? 'sent' : 'idle'); r = t >= 1.0 ? 'ok' : 'idle'; }
          if (i === 1) { s = t >= 3.5 ? 'ok' : (t >= 1.9 ? 'sent' : 'idle'); r = t >= 2.7 ? 'ok' : 'idle'; }
          if (i === 2) {
            if (t >= 7.1) s = 'ok';
            else if (t >= 5.5) s = 'retry';
            else if (t >= 4.4) s = 'lost';
            else if (t >= 3.6) s = 'sent';
            r = t >= 6.3 ? 'ok' : 'idle';
          }
          if (i === 3) { s = t >= 8.8 ? 'ok' : (t >= 7.2 ? 'sent' : 'idle'); r = t >= 8.0 ? 'ok' : 'idle'; }
          if (i === 4) { s = t >= 10.2 ? 'ok' : (t >= 8.9 ? 'sent' : 'idle'); r = t >= 9.6 ? 'ok' : 'idle'; }
          return { s: s, r: r };
        }
      },

      GBN: {
        title: '回退 N 帧 (GBN)：2 号丢了，3、4 号失序被扔，全部重传！',
        note: 'GBN 接收窗口 = 1，看到 3、4 号乱序到达直接丢弃！超时后发送方退回 2 号，把 <strong>2、3、4 号全部重传</strong>。',
        duration: 10.2,
        sendWin: 4,
        recvWin: 1,
        packets: [
          { f: 0, kind: 'data', t0: 0.2, t1: 1.0 },
          { f: 1, kind: 'data', t0: 0.55, t1: 1.35 },
          { f: 0, kind: 'ack',  t0: 1.05, t1: 1.8 },
          { f: 1, kind: 'ack',  t0: 1.4, t1: 2.15 },
          { f: 2, kind: 'data', t0: 2.2, t1: 3.1, lose: true },
          { f: 3, kind: 'data', t0: 2.6, t1: 3.5, discard: true },
          { f: 4, kind: 'data', t0: 3.0, t1: 3.9, discard: true },
          { f: 2, kind: 'data', t0: 5.2, t1: 6.1, retry: true },
          { f: 3, kind: 'data', t0: 5.6, t1: 6.5, retry: true },
          { f: 4, kind: 'data', t0: 6.0, t1: 6.9, retry: true },
          { f: 2, kind: 'ack',  t0: 6.15, t1: 7.0 },
          { f: 3, kind: 'ack',  t0: 6.55, t1: 7.4 },
          { f: 4, kind: 'ack',  t0: 6.95, t1: 7.8 }
        ],
        timeout: { f: 2, t0: 4.05, t1: 5.15 },
        captions: [
          [0.0, 2.2, '流水线连续发 0、1 号帧 → 依次到达并确认'],
          [2.2, 3.3, '💥 连续发出 2、3、4 号帧，但 2 号半路丢失！'],
          [3.3, 4.15, '🗑️ 接收窗口 = 1，3 号与 4 号失序到达被直接丢弃'],
          [4.15, 5.2, '⏱ 2 号帧超时！GBN 触发回退，准备重传 2、3、4 号'],
          [5.2, 7.85, '🔁 退回 2 号，一口气把 2、3、4 号全部重传并确认'],
          [7.85, 10.2, '✅ 全部确认完成（可见 GBN 丢 1 帧连累后面全重传）']
        ],
        slotState: function (t, i) {
          var s = 'idle', r = 'idle';
          if (i === 0) { s = t >= 1.8 ? 'ok' : (t >= 0.2 ? 'sent' : 'idle'); r = t >= 1.0 ? 'ok' : 'idle'; }
          if (i === 1) { s = t >= 2.15 ? 'ok' : (t >= 0.55 ? 'sent' : 'idle'); r = t >= 1.35 ? 'ok' : 'idle'; }
          if (i === 2) {
            if (t >= 7.0) s = 'ok';
            else if (t >= 5.2) s = 'retry';
            else if (t >= 3.1) s = 'lost';
            else if (t >= 2.2) s = 'sent';
            r = t >= 6.1 ? 'ok' : 'idle';
          }
          if (i === 3) {
            if (t >= 7.4) s = 'ok';
            else if (t >= 5.6) s = 'retry';
            else if (t >= 2.6) s = 'sent';
            if (t >= 6.5) r = 'ok';
            else if (t >= 3.5 && t < 5.6) r = 'drop';
          }
          if (i === 4) {
            if (t >= 7.8) s = 'ok';
            else if (t >= 6.0) s = 'retry';
            else if (t >= 3.0) s = 'sent';
            if (t >= 6.9) r = 'ok';
            else if (t >= 3.9 && t < 6.0) r = 'drop';
          }
          return { s: s, r: r };
        }
      },

      SR: {
        title: '选择重传 (SR)：3、4 号先缓存起来，超时只补发 2 号！',
        note: 'SR 接收窗口 > 1，先把失序的 3、4 号缓存并单独确认；超时后<strong>只重传 2 号这一帧</strong>，最省带宽！',
        duration: 9.2,
        sendWin: 4,
        recvWin: 4,
        packets: [
          { f: 0, kind: 'data', t0: 0.2, t1: 1.0 },
          { f: 1, kind: 'data', t0: 0.55, t1: 1.35 },
          { f: 0, kind: 'ack',  t0: 1.05, t1: 1.8 },
          { f: 1, kind: 'ack',  t0: 1.4, t1: 2.15 },
          { f: 2, kind: 'data', t0: 2.2, t1: 3.1, lose: true },
          { f: 3, kind: 'data', t0: 2.6, t1: 3.5 },
          { f: 4, kind: 'data', t0: 3.0, t1: 3.9 },
          { f: 3, kind: 'ack',  t0: 3.55, t1: 4.35 },
          { f: 4, kind: 'ack',  t0: 3.95, t1: 4.75 },
          { f: 2, kind: 'data', t0: 5.5, t1: 6.4, retry: true },
          { f: 2, kind: 'ack',  t0: 6.45, t1: 7.25 }
        ],
        timeout: { f: 2, t0: 4.45, t1: 5.45 },
        captions: [
          [0.0, 2.2, '流水线发 0、1 号帧 → 依次到达并确认'],
          [2.2, 3.4, '💥 连续发 2、3、4 号帧，2 号半路丢失'],
          [3.4, 4.5, '📥 接收窗口 > 1：3、4 号先缓存并各自发回 ACK 3、ACK 4'],
          [4.5, 5.5, '⏱ 2 号超时：发送方已知 3、4 已收到，准备只补发 2 号'],
          [5.5, 7.3, '🎯 仅重传 2 号帧 → 到达后与缓存的 3、4 号一起交付！'],
          [7.3, 9.2, '✅ 全部确认完成（3、4 号零浪费，最省带宽）']
        ],
        slotState: function (t, i) {
          var s = 'idle', r = 'idle';
          if (i === 0) { s = t >= 1.8 ? 'ok' : (t >= 0.2 ? 'sent' : 'idle'); r = t >= 1.0 ? 'ok' : 'idle'; }
          if (i === 1) { s = t >= 2.15 ? 'ok' : (t >= 0.55 ? 'sent' : 'idle'); r = t >= 1.35 ? 'ok' : 'idle'; }
          if (i === 2) {
            if (t >= 7.25) s = 'ok';
            else if (t >= 5.5) s = 'retry';
            else if (t >= 3.1) s = 'lost';
            else if (t >= 2.2) s = 'sent';
            r = t >= 6.4 ? 'ok' : 'idle';
          }
          if (i === 3) {
            s = t >= 4.35 ? 'ok' : (t >= 2.6 ? 'sent' : 'idle');
            r = t >= 6.4 ? 'ok' : (t >= 3.5 ? 'buf' : 'idle');
          }
          if (i === 4) {
            s = t >= 4.75 ? 'ok' : (t >= 3.0 ? 'sent' : 'idle');
            r = t >= 6.4 ? 'ok' : (t >= 3.9 ? 'buf' : 'idle');
          }
          return { s: s, r: r };
        }
      }
    };

    var COL_X = [122, 224, 326, 428, 530];
    var SENDER_Y = 38;
    var RECV_Y = 178;

    function stateStyle(st, isRecv) {
      if (st === 'ok')    return { fill: 'var(--success-soft)', stroke: 'var(--success)', text: 'var(--success)', label: '✓ 确认' };
      if (st === 'buf')   return { fill: 'var(--primary-soft)', stroke: 'var(--primary)', text: 'var(--primary)', label: '📥 缓存' };
      if (st === 'drop')  return { fill: 'var(--danger-soft)',  stroke: 'var(--danger)',  text: 'var(--danger)',  label: '🗑 丢弃' };
      if (st === 'lost')  return { fill: 'var(--danger-soft)',  stroke: 'var(--danger)',  text: 'var(--danger)',  label: '✕ 丢失' };
      if (st === 'retry') return { fill: 'var(--accent-soft)',  stroke: 'var(--accent)',  text: 'var(--accent)',  label: '🔁 重传' };
      if (st === 'sent')  return { fill: 'var(--surface-warm)', stroke: 'var(--accent)',  text: 'var(--text)',    label: '已发' };
      return { fill: 'var(--surface)', stroke: 'var(--border)', text: 'var(--text-muted)', label: isRecv ? '等待' : '待发' };
    }

    function renderFrameSvg(t) {
      var sc = SCENES[proto];
      var svg = '<rect x="6" y="6" width="588" height="206" rx="14" fill="var(--surface)" stroke="var(--border)"/>' +
        '<text x="20" y="42" font-size="12" font-weight="700" fill="var(--text)">发送方</text>' +
        '<text x="20" y="57" font-size="10" fill="var(--text-muted)">窗=' + sc.sendWin + '</text>' +
        '<text x="20" y="180" font-size="12" font-weight="700" fill="var(--text)">接收方</text>' +
        '<text x="20" y="195" font-size="10" fill="var(--text-muted)">窗=' + sc.recvWin + '</text>';

      // 5 条垂直虚线轨道 + 顶部发送方槽位 + 底部接收方槽位
      for (var i = 0; i < 5; i++) {
        var cx = COL_X[i];
        var st = sc.slotState(t, i);
        var ss = stateStyle(st.s, false);
        var rs = stateStyle(st.r, true);

        svg += '<line x1="' + cx + '" y1="62" x2="' + cx + '" y2="154" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4,4"/>';
        // 发送方格子
        svg += '<rect x="' + (cx - 42) + '" y="18" width="84" height="40" rx="9" fill="' + ss.fill + '" stroke="' + ss.stroke + '" stroke-width="1.6"/>' +
          '<text x="' + cx + '" y="35" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text)">' + i + ' 号帧</text>' +
          '<text x="' + cx + '" y="50" text-anchor="middle" font-size="10" font-weight="600" fill="' + ss.text + '">' + ss.label + '</text>';
        // 接收方格子
        svg += '<rect x="' + (cx - 42) + '" y="158" width="84" height="40" rx="9" fill="' + rs.fill + '" stroke="' + rs.stroke + '" stroke-width="1.6"/>' +
          '<text x="' + cx + '" y="175" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text)">收 ' + i + ' 号</text>' +
          '<text x="' + cx + '" y="190" text-anchor="middle" font-size="10" font-weight="600" fill="' + rs.text + '">' + rs.label + '</text>';
      }

      // 超时计时器动画提示
      if (sc.timeout && t >= sc.timeout.t0 && t <= sc.timeout.t1) {
        var tx = COL_X[sc.timeout.f];
        var tp = (t - sc.timeout.t0) / (sc.timeout.t1 - sc.timeout.t0);
        svg += '<rect x="' + (tx - 46) + '" y="88" width="92" height="30" rx="15" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.6"/>' +
          '<text x="' + tx + '" y="107" text-anchor="middle" font-size="11" font-weight="800" fill="var(--danger)">⏱ 超时 ' + Math.round(tp * 100) + '%</text>';
      }

      // 飞行中的数据帧与 ACK 气泡
      sc.packets.forEach(function (pk) {
        if (t < pk.t0 || t > pk.t1 + 0.55) return;
        var cx = COL_X[pk.f];
        var rawP = (t - pk.t0) / (pk.t1 - pk.t0);
        var p = Math.max(0, Math.min(1, rawP));

        if (pk.kind === 'data') {
          if (pk.lose) {
            // 飞到一半（y=108）丢失并闪烁红叉
            var loseP = Math.min(1, rawP / 0.58);
            var ly = 64 + loseP * 44;
            if (rawP < 0.58) {
              svg += '<rect x="' + (cx - 26) + '" y="' + (ly - 11) + '" width="52" height="22" rx="11" fill="#0f7699"/>' +
                '<text x="' + cx + '" y="' + (ly + 4) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">帧 ' + pk.f + ' ↓</text>';
            } else if (rawP <= 1.35) {
              var fade = Math.max(0, 1 - (rawP - 0.58) / 0.8);
              svg += '<g opacity="' + fade.toFixed(2) + '">' +
                '<circle cx="' + cx + '" cy="108" r="16" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="2"/>' +
                '<text x="' + cx + '" y="112" text-anchor="middle" font-size="12" font-weight="800" fill="var(--danger)">✕ 丢</text>' +
              '</g>';
            }
            return;
          }
          if (rawP > 1) {
            if (pk.discard && rawP <= 1.45) {
              var df = Math.max(0, 1 - (rawP - 1) / 0.45);
              svg += '<g opacity="' + df.toFixed(2) + '">' +
                '<rect x="' + (cx - 34) + '" y="128" width="68" height="20" rx="10" fill="var(--danger-soft)" stroke="var(--danger)"/>' +
                '<text x="' + cx + '" y="142" text-anchor="middle" font-size="10" font-weight="700" fill="var(--danger)">失序丢弃</text>' +
              '</g>';
            }
            return;
          }
          var dy = 64 + p * 86;
          var dFill = pk.retry ? '#d97706' : '#0f7699';
          svg += '<rect x="' + (cx - 28) + '" y="' + (dy - 11) + '" width="56" height="22" rx="11" fill="' + dFill + '"/>' +
            '<text x="' + cx + '" y="' + (dy + 4) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">' + (pk.retry ? '重传' : '帧 ') + pk.f + ' ↓</text>';
        } else if (pk.kind === 'ack') {
          if (rawP > 1) return;
          var ay = 150 - p * 86;
          svg += '<rect x="' + (cx - 28) + '" y="' + (ay - 11) + '" width="56" height="22" rx="11" fill="#1d7a5f"/>' +
            '<text x="' + cx + '" y="' + (ay + 4) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">ACK ' + pk.f + ' ↑</text>';
        }
      });

      // 底部细进度条
      var progW = Math.round((t / sc.duration) * 572);
      svg += '<rect x="14" y="205" width="572" height="3" rx="1.5" fill="var(--border)"/>' +
        '<rect x="14" y="205" width="' + progW + '" height="3" rx="1.5" fill="var(--primary)"/>';
      return svg;
    }

    function getCaption(t) {
      var caps = SCENES[proto].captions;
      for (var i = 0; i < caps.length; i++) {
        if (t >= caps[i][0] && t < caps[i][1]) return caps[i][2];
      }
      return caps[caps.length - 1][2];
    }

    function updateAnimDom() {
      var svgEl = container.querySelector('[data-win-svg]');
      var capEl = container.querySelector('[data-win-cap]');
      if (svgEl) svgEl.innerHTML = renderFrameSvg(elapsed);
      if (capEl) capEl.textContent = getCaption(elapsed);
    }

    function updateKDom() {
      var kVal = container.querySelector('[data-win-kval]');
      var gbnVal = container.querySelector('[data-win-gbn]');
      var srVal = container.querySelector('[data-win-sr]');
      if (kVal) kVal.textContent = String(kBits);
      if (gbnVal) gbnVal.textContent = String(Math.pow(2, kBits) - 1);
      if (srVal) srVal.textContent = String(Math.pow(2, kBits - 1));
    }

    function tick(ts) {
      if (!document.body.contains(container)) {
        rafId = null;
        return;
      }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        elapsed = (elapsed + dt) % SCENES[proto].duration;
        updateAnimDom();
      }
      rafId = requestAnimationFrame(tick);
    }

    function drawShell() {
      var sc = SCENES[proto];
      var maxGBN = Math.pow(2, kBits) - 1;
      var maxSR = Math.pow(2, kBits - 1);

      container.innerHTML =
        '<div class="diagram-title"><span>🎮 滑动窗口丢帧实时动画（0~4 号帧，第 2 帧丢失）</span></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<div class="btn-row" style="margin:0;">' +
            ['SW', 'GBN', 'SR'].map(function (p) {
              return '<button type="button" class="btn btn-sm ' + (proto === p ? 'btn-primary' : 'btn-outline') + '" data-win-proto="' + p + '">' + p + '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="btn btn-soft btn-sm" data-win-play="1">' + (playing ? '⏸ 暂停' : '▶ 播放') + '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-win-reset="1">↺ 重播</button>' +
          '</div>' +
        '</div>' +
        '<div style="font-weight:700;font-size:13.5px;margin-bottom:6px;">' + sc.title + '</div>' +
        '<svg viewBox="0 0 600 216" style="width:100%;height:auto;display:block;" data-win-svg="1"></svg>' +
        '<div data-win-cap="1" style="margin-top:6px;padding:7px 11px;border-radius:9px;background:var(--accent-soft);color:var(--accent);font-size:12.5px;font-weight:600;"></div>' +
        '<div style="font-size:13px;background:var(--surface);padding:8px 11px;border-radius:9px;margin-top:6px;">' + sc.note + '</div>' +
        '<div style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border);">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong style="font-size:13px;">编号位数 k = <span data-win-kval="1" style="color:var(--primary);font-size:16px;">' + kBits + '</span> 位</strong>' +
            '<input type="range" min="2" max="8" value="' + kBits + '" data-win-k="1" style="width:140px;" />' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;text-align:center;font-size:12.5px;">' +
            '<div style="background:var(--surface);padding:7px;border-radius:8px;border:1px solid var(--border);"><div class="muted" style="font-size:11px;">SW 发送窗口</div><strong>1</strong></div>' +
            '<div style="background:var(--surface);padding:7px;border-radius:8px;border:1px solid var(--border);"><div class="muted" style="font-size:11px;">GBN (2<sup class="pow-sup">k</sup>−1)</div><strong data-win-gbn="1" style="color:var(--primary);">' + maxGBN + '</strong></div>' +
            '<div style="background:var(--surface);padding:7px;border-radius:8px;border:1px solid var(--border);"><div class="muted" style="font-size:11px;">SR (2<sup class="pow-sup">k−1</sup>)</div><strong data-win-sr="1" style="color:var(--success);">' + maxSR + '</strong></div>' +
          '</div>' +
        '</div>';

      updateAnimDom();
    }

    container.addEventListener('click', function (e) {
      var b = e.target.closest('[data-win-proto]');
      if (b) {
        proto = b.getAttribute('data-win-proto');
        elapsed = 0;
        lastTs = 0;
        playing = true;
        drawShell();
        return;
      }
      if (e.target.closest('[data-win-play]')) {
        playing = !playing;
        lastTs = 0;
        var btn = container.querySelector('[data-win-play]');
        if (btn) btn.textContent = playing ? '⏸ 暂停' : '▶ 播放';
        return;
      }
      if (e.target.closest('[data-win-reset]')) {
        elapsed = 0;
        lastTs = 0;
        playing = true;
        var btn2 = container.querySelector('[data-win-play]');
        if (btn2) btn2.textContent = '⏸ 暂停';
        updateAnimDom();
      }
    });

    container.addEventListener('input', function (e) {
      if (e.target.getAttribute('data-win-k')) {
        kBits = parseInt(e.target.value, 10);
        updateKDom();
      }
    });

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      playing = false;
      elapsed = 3.6;
    }
    drawShell();
    rafId = requestAnimationFrame(tick);
  }

  // =========================================================================
  // 精讲内嵌小组件 3：DHCP DORA 实时循环飞包动画（纯 SVG/rAF）
  // =========================================================================
  function doraWidget(container) {
    var step = 0;
    var playing = true;
    var rafId = null;
    var stepElapsed = 0;
    var lastTs = 0;
    var STEP_DUR = 2.6;

    var dora = [
      { letter: 'D', name: 'Discover（发现）', dir: 'right', broadcast: true, mode: '广播', color: '#0f7699', say: '客户端广播寻找 DHCP 服务器：“我刚开机还没 IP，谁能分给我一个？”' },
      { letter: 'O', name: 'Offer（提供）', dir: 'left', broadcast: false, mode: '提供方案', color: '#1d7a5f', say: 'DHCP 服务器回复可用 IP、子网掩码、默认网关与 DNS 等配置参数。' },
      { letter: 'R', name: 'Request（请求）', dir: 'right', broadcast: true, mode: '广播', color: '#d97706', say: '客户端通常广播声明接受选定服务器的提议，同时通知其他服务器释放备用地址。' },
      { letter: 'A', name: 'ACK（确认）', dir: 'left', broadcast: false, mode: '确认租约', color: '#6d28d9', say: '所选服务器发送 ACK 确认租约生效，客户端正式启用该网络配置。' }
    ];

    function renderStage(p) {
      var s = dora[step];
      var xStart = s.dir === 'right' ? 124 : 476;
      var xEnd = s.dir === 'right' ? 476 : 124;
      var px = xStart + (xEnd - xStart) * Math.min(1, p / 0.78);
      var ringR = s.broadcast ? Math.round(14 + Math.min(1, p / 0.78) * 38) : 0;
      var ringOp = s.broadcast ? Math.max(0, 0.55 - p * 0.65).toFixed(2) : '0';

      return '<rect x="6" y="6" width="588" height="114" rx="12" fill="var(--surface)" stroke="var(--border)"/>' +
        '<line x1="120" y1="64" x2="480" y2="64" stroke="var(--border)" stroke-width="2" stroke-dasharray="6,4"/>' +
        // 广播扩散波纹（仅 D / R 步骤显示）
        (s.broadcast ? '<circle cx="114" cy="64" r="' + ringR + '" fill="none" stroke="' + s.color + '" stroke-width="2" opacity="' + ringOp + '"/>' : '') +
        // 左侧客户端
        '<rect x="18" y="32" width="96" height="64" rx="10" fill="var(--surface-blue)" stroke="#0f7699" stroke-width="1.8"/>' +
        '<text x="66" y="59" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">💻 客户端</text>' +
        '<text x="66" y="78" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">待分配主机</text>' +
        // 右侧服务器
        '<rect x="486" y="32" width="96" height="64" rx="10" fill="var(--surface-green)" stroke="#1d7a5f" stroke-width="1.8"/>' +
        '<text x="534" y="59" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">🖥️ DHCP</text>' +
        '<text x="534" y="78" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">服务器</text>' +
        // 飞行中的数据包
        '<rect x="' + (px - 62) + '" y="46" width="124" height="34" rx="17" fill="' + s.color + '"/>' +
        '<text x="' + px + '" y="62" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">' + s.letter + ' · ' + s.mode + (s.dir === 'right' ? ' →' : ' ←') + '</text>' +
        '<text x="' + px + '" y="75" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,0.88)">' + s.name.split('（')[0] + '</text>' +
        // 顶部步骤进度条
        '<rect x="18" y="109" width="' + Math.round(((step + Math.min(1, p)) / 4) * 564) + '" height="3" rx="1.5" fill="' + s.color + '"/>';
    }

    function updateDynamic() {
      var s = dora[step];
      var svgEl = container.querySelector('[data-dora-svg]');
      var badgeEl = container.querySelector('[data-dora-badge]');
      var sayEl = container.querySelector('[data-dora-say]');
      if (svgEl) svgEl.innerHTML = renderStage(stepElapsed / STEP_DUR);
      if (badgeEl) {
        badgeEl.textContent = '第 ' + (step + 1) + ' 步 · ' + s.name;
        badgeEl.style.background = s.color;
      }
      if (sayEl) sayEl.textContent = s.say;
      container.querySelectorAll('[data-dora-dot]').forEach(function (dot, i) {
        dot.classList.toggle('active', i === step);
      });
    }

    function drawShell() {
      var s = dora[step];
      container.innerHTML =
        '<div class="diagram-title"><span>🎯 DHCP「DORA」四步循环动画</span><span class="badge" data-dora-badge="1" style="background:' + s.color + ';color:#fff;">第 ' + (step + 1) + ' 步 · ' + s.name + '</span></div>' +
        '<svg viewBox="0 0 600 126" style="width:100%;height:auto;display:block;margin-bottom:8px;" data-dora-svg="1"></svg>' +
        '<div data-dora-say="1" style="background:var(--surface);padding:9px 12px;border-radius:10px;font-size:13.5px;">' + s.say + '</div>' +
        '<div class="stepper-controls">' +
          '<button type="button" class="btn btn-outline btn-sm" data-dora="-1">← 上一步</button>' +
          '<div class="step-dots">' + dora.map(function (it, i) {
            return '<span class="step-dot ' + (i === step ? 'active' : '') + '" data-dora-dot="' + i + '" title="' + it.name + '" style="cursor:pointer;"></span>';
          }).join('') + '</div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="btn btn-soft btn-sm" data-dora-play="1">' + (playing ? '⏸ 暂停' : '▶ 播放') + '</button>' +
            '<button type="button" class="btn btn-primary btn-sm" data-dora="1">下一步 →</button>' +
          '</div>' +
        '</div>';
      updateDynamic();
    }

    function tick(ts) {
      if (!document.body.contains(container)) { rafId = null; return; }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        stepElapsed += dt;
        if (stepElapsed >= STEP_DUR) {
          stepElapsed = 0;
          step = (step + 1) % 4;
        }
        updateDynamic();
      }
      rafId = requestAnimationFrame(tick);
    }

    container.addEventListener('click', function (e) {
      if (e.target.closest('[data-dora-play]')) {
        playing = !playing;
        lastTs = 0;
        var pb = container.querySelector('[data-dora-play]');
        if (pb) pb.textContent = playing ? '⏸ 暂停' : '▶ 播放';
        return;
      }
      var dot = e.target.closest('[data-dora-dot]');
      if (dot) {
        step = parseInt(dot.getAttribute('data-dora-dot'), 10) || 0;
        stepElapsed = 0;
        updateDynamic();
        return;
      }
      var b = e.target.closest('[data-dora]');
      if (!b) return;
      var d = parseInt(b.getAttribute('data-dora'), 10);
      step = (step + d + 4) % 4;
      stepElapsed = 0;
      playing = false;
      var pb2 = container.querySelector('[data-dora-play]');
      if (pb2) pb2.textContent = '▶ 播放';
      updateDynamic();
    });

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      playing = false;
      stepElapsed = STEP_DUR * 0.5;
    }
    drawShell();
    rafId = requestAnimationFrame(tick);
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
      var mbVal = b / 8 / 1e6;
      var mbitVal = b / 1e6;
      var bitsLabel = useBytes ? mbVal + ' MB' : mbitVal + '×10⁶ bit';
      var bitsFormula = useBytes
        ? ('(' + mbVal + ' MB × 10⁶ × 8 = ' + mbitVal + '×10⁶ bit)')
        : (mbitVal + '×10⁶ bit');
      return {
        label: '🎲 随机变式题',
        desc: '数据长度为 ' + bitsLabel + '，链路发送速率为 ' + r.txt + '，传播距离为 ' + distKm + ' km，信号传播速率为 2×10⁸ m/s。',
        bits: b, rateBps: r.v, distM: distKm * 1000, propSpeed: 2e8,
        bitsText: bitsFormula, rateText: r.raw, distText: (distKm * 1000).toLocaleString() + ' m', propText: '2×10⁸ m/s'
      };
    }

    function draw() {
      var sendMs = (cur.bits / cur.rateBps) * 1000;
      var propMs = (cur.distM / cur.propSpeed) * 1000;
      var totalMs = sendMs + propMs;
      var isSolved = function (i) { return api.isSolved && api.isSolved('delay', 'p' + i); };
      var curDone = curIdx >= 0 && isSolved(curIdx);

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
              var done = isSolved(i);
              return '<button type="button" class="btn btn-sm ' + (curIdx === i ? 'btn-primary' : 'btn-outline') + (done ? ' btn-done' : '') + '" data-delay-preset="' + i + '">' + (done ? '✓ ' : '') + p.label + '</button>';
            }).join('') +
            '<button type="button" class="btn btn-sm ' + (curIdx === -1 ? 'btn-primary' : 'btn-soft') + '" id="btn-delay-rand">🎲 随机出题</button>' +
          '</div>' +
        '</div>' +

        '<div class="card' + (curDone ? ' card-done' : '') + '" id="delay-q-card">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<span class="badge ' + (curDone ? 'badge-ok' : 'badge-warn') + '" id="delay-q-badge">' + (curDone ? '✓ 已完成 · ' : '') + esc(cur.label) + '</span>' +
          '</div>' +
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
        if (allOk) {
          var qCard = document.getElementById('delay-q-card');
          var qBadge = document.getElementById('delay-q-badge');
          if (qCard) qCard.classList.add('card-done');
          if (qBadge) { qBadge.className = 'badge badge-ok'; qBadge.textContent = '✓ 已完成 · ' + cur.label; }
          if (curIdx >= 0) {
            if (api.markSolved) api.markSolved('delay', 'p' + curIdx, presets.length);
            var pBtn = stage.querySelector('[data-delay-preset="' + curIdx + '"]');
            if (pBtn) { pBtn.classList.add('btn-done'); pBtn.textContent = '✓ ' + presets[curIdx].label; }
          }
        }
        showSolution('<div class="callout ' + (allOk ? 'exam' : 'trap') + '"><div class="callout-title">' + (allOk ? '🎉 全对！本题已完成' : '💡 有几项算偏了，对照下面步骤检查一下单位（是不是忘了 ×8 或 ÷1000）') + '</div></div>');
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
    var mode = 'blind'; // blind (只给 IP/前缀 纯手算) | guided (带切片辅助图)
    var presets = [
      { label: '盲测 1 · 讲义 (/27)', ip: '192.168.7.109', prefix: 27, note: '讲义必会原例（第 4 段切割）' },
      { label: '盲测 2 · 4-31 (/20)', ip: '140.120.84.24', prefix: 20, note: '课本 P218 4-31 原题（跨第 3 段，注意块长 ≠ 地址总数！）' },
      { label: '盲测 3 · 4-32 (/27)', ip: '140.252.20.68', prefix: 27, note: '课本 P218 4-32 原题（第 4 段切割）' },
      { label: '盲测 4 · 末段 (/26)', ip: '192.168.18.175', prefix: 26, note: '末段高频题（/26 块长与地址总数同为 64）' },
      { label: '盲测 5 · 跨段 (/21)', ip: '172.16.45.88', prefix: 21, note: '跨第 3 段专练（专治块长与地址总数混淆！）' },
      { label: '盲测 6 · 跨段 (/19)', ip: '10.8.73.200', prefix: 19, note: '跨第 3 段专练（大地址空间计算）' },
      { label: '盲测 7 · 跨段 (/22)', ip: '172.20.119.33', prefix: 22, note: '跨第 3 段专练（小块长 × 256 = 地址总数）' }
    ];
    var curIdx = 0;
    var cur = presets[0];

    function randomSubnet() {
      var prefixes = [19, 20, 21, 22, 25, 26, 27, 28];
      var p = prefixes[Math.floor(Math.random() * prefixes.length)];
      var a = [192, 172, 10, 140][Math.floor(Math.random() * 4)];
      var b = a === 192 ? 168 : Math.floor(Math.random() * 180) + 16;
      var c = Math.floor(Math.random() * 200) + 1;
      var d = Math.floor(Math.random() * 250) + 2;
      var isCross = p < 24;
      return {
        label: '🎲 随机 (/' + p + ')',
        ip: a + '.' + b + '.' + c + '.' + d,
        prefix: p,
        note: isCross ? '随机跨第 3 段盲测题（小心：地址总数 = 块长 × 256！）' : '随机第 4 段盲测题'
      };
    }

    function draw() {
      var res = calcSubnet(cur.ip, cur.prefix);
      var changeOctIdx = cur.prefix >= 24 ? 3 : (cur.prefix >= 16 ? 2 : 1);
      var hostBits = 32 - cur.prefix;
      var blockSize = 256 - res.maskOcts[changeOctIdx];
      var targetVal = res.ipOcts[changeOctIdx];
      var blockStart = Math.floor(targetVal / blockSize) * blockSize;
      var blockEnd = blockStart + blockSize - 1;
      var tailZeroOcts = 3 - changeOctIdx; // 第4段切=0，第3段切=1

      var blocksHtml = '';
      if (mode === 'guided' && blockSize >= 16 && blockSize <= 128) {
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

      var isSubSolved = function (i) { return api.isSolved && api.isSolved('subnet', 'p' + i); };
      var subDone = curIdx >= 0 && isSubSolved(curIdx);

      var formulaHintHtml =
        '<div id="sub-formula-panel" class="callout analogy hidden" style="margin:10px 0 0;font-size:13px;line-height:1.85;">' +
          '<div class="callout-title">📐 IPv4 子网全套公式（防混速查卡）</div>' +
          '<div>' +
            '<strong>① 算掩码（÷ 8 定位）：</strong>前缀 <code>÷ 8 = 商 余 k</code> → 商段填 <code>255</code>，余数段查表（<code>1→128 · 2→192 · 3→224 · 4→240 · 5→248 · 6→252 · 7→254</code>），后面段全填 <code>0</code>。<br>' +
            '<strong>② 算主机位：</strong><code>主机位数 = 32 − 前缀长度</code>（即掩码二进制后面所有 <code>0</code> 的个数）。<br>' +
            '<strong>③ 区分「块长」和「地址总数」（头号防混！）：</strong><br>' +
            '&nbsp;&nbsp;· <strong>变化段块长</strong> = <code>2<sup class="pow-sup">本段剩的0</sup></code> = <code>256 − 变化段掩码值</code>（只数变化段这一格里的 <code>0</code>，例 <code>/20</code> 第 3 段 <code>11110000</code> 剩 4 个 0 → <code>2<sup class="pow-sup">4</sup> = 16</code>，用来切区间 <code>[起点 ～ 末尾]</code>）<br>' +
            '&nbsp;&nbsp;· <strong>地址总数</strong> = <code>2<sup class="pow-sup">后面全部剩的0</sup></code> = <code>2<sup class="pow-sup">32−前缀</sup></code>：<strong>仅第 4 段切（/25~/30）时等于块长</strong>；<strong>第 3 段切（/17~/23）时后面还有第 4 段 8 个 0，所以 = 块长 × 256</strong>（例 <code>/20</code> 共 <code>4+8=12</code> 个 0 → <code>2<sup class="pow-sup">12</sup> = 16 × 256 = 4096</code>）！<br>' +
            '&nbsp;&nbsp;· <strong>可用主机数</strong> = <code>地址总数 − 2</code>（去掉网络地址和广播地址）<br>' +
            '<strong>④ 定网络/广播/有效主机：</strong>变化段找 ≤ 原 IP 的最大块长倍数作<strong>起点</strong>，<strong>末尾 = 起点 + 块长 − 1</strong>；掩码为 <code>255</code> 的段原样照抄，后面 <code>0</code> 段网络填 <code>.0</code>、广播填 <code>.255</code>；最小有效主机 = 网络地址末段 <code>+1</code>。' +
          '</div>' +
        '</div>';

      var inputsHtml = mode === 'blind'
        ? '<div class="grid-2 mt-12">' +
            '<div class="input-group"><label>① 点分十进制子网掩码</label><input class="text-input" id="in-sub-mask" placeholder="如 255.255.240.0" /></div>' +
            '<div class="input-group"><label>② 主机位数（32 − 前缀）</label><input type="number" class="text-input" id="in-sub-hbits" placeholder="如 12" /></div>' +
            '<div class="input-group"><label>③ 变化段块长（切区间用）</label><input type="number" class="text-input" id="in-sub-block" placeholder="256 − 变化段掩码" /></div>' +
            '<div class="input-group"><label>④ 地址总数（2<sup class="pow-sup">主机位</sup>，跨段≠块长！）</label><input type="number" class="text-input" id="in-sub-total" placeholder="第3段切 = 块长×256" /></div>' +
            '<div class="input-group"><label>⑤ 可用主机数（减 2）</label><input type="number" class="text-input" id="in-sub-usable" placeholder="地址总数 − 2" /></div>' +
            '<div class="input-group"><label>⑥ 网络地址（第一个地址）</label><input class="text-input" id="in-sub-net" placeholder="如 140.120.80.0" /></div>' +
            '<div class="input-group"><label>⑦ 广播地址（最后一个地址）</label><input class="text-input" id="in-sub-bcast" placeholder="如 140.120.95.255" /></div>' +
            '<div class="input-group"><label>⑧ 最小有效主机地址</label><input class="text-input" id="in-sub-first" placeholder="网络地址末段 + 1" /></div>' +
          '</div>'
        : '<div class="grid-2 mt-12">' +
            '<div class="input-group"><label>网络地址 / 第一个地址</label><input class="text-input" id="in-sub-net" placeholder="如 192.168.7.96" /></div>' +
            '<div class="input-group"><label>广播地址 / 最后一个地址</label><input class="text-input" id="in-sub-bcast" placeholder="如 192.168.7.127" /></div>' +
            '<div class="input-group"><label>地址总数（含特殊地址）</label><input type="number" class="text-input" id="in-sub-total" placeholder="如 32 或 4096" /></div>' +
            '<div class="input-group"><label>最小有效主机地址</label><input class="text-input" id="in-sub-first" placeholder="起点 + 1" /></div>' +
          '</div>';

      stage.innerHTML =
        '<div class="card">' +
          '<div class="section-title"><span>🌐 必考计算 ②：IPv4 子网划分</span><span class="badge badge-danger">10–14 分大头</span></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<div class="btn-row" style="margin:0;">' +
              '<button type="button" class="btn btn-sm ' + (mode === 'blind' ? 'btn-primary' : 'btn-outline') + '" data-sub-mode="blind">🔥 纯手算盲测（只给 IP/前缀）</button>' +
              '<button type="button" class="btn btn-sm ' + (mode === 'guided' ? 'btn-primary' : 'btn-outline') + '" data-sub-mode="guided">🧩 辅助切片模式</button>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-sm" id="btn-sub-formula">💡 提示公式</button>' +
          '</div>' +
          formulaHintHtml +
          '<div class="btn-row" style="margin-top:10px;">' +
            presets.map(function (p, i) {
              var done = isSubSolved(i);
              return '<button type="button" class="btn btn-sm ' + (curIdx === i ? 'btn-primary' : 'btn-outline') + (done ? ' btn-done' : '') + '" data-sub-preset="' + i + '">' + (done ? '✓ ' : '') + p.label + '</button>';
            }).join('') +
            '<button type="button" class="btn btn-sm ' + (curIdx === -1 ? 'btn-primary' : 'btn-soft') + '" id="btn-sub-rand">🎲 随机盲测题</button>' +
          '</div>' +
        '</div>' +

        '<div class="card' + (subDone ? ' card-done' : '') + '" id="sub-q-card">' +
          '<span class="badge ' + (subDone ? 'badge-ok' : 'badge-warn') + '" id="sub-q-badge">' + (subDone ? '✓ 已完成 · ' : '') + esc(cur.label) + '</span>' +
          (mode === 'blind'
            ? '<div style="font-size:21px;font-weight:800;margin:10px 0 6px;letter-spacing:0.3px;" class="mono">' + res.ip + ' /' + res.prefix + '</div>' +
              '<div class="muted" style="margin-bottom:4px;font-size:13px;">只给 IP 和掩码位数，请独立推算以下 8 项（忘了公式点右上角「💡 提示公式」，不会清空已填内容）</div>'
            : '<div style="font-size:17px;font-weight:800;margin:8px 0 4px;" class="mono">IP：' + res.ip + ' &nbsp;|&nbsp; 掩码：' + res.mask + ' (/' + res.prefix + ')</div>' +
              '<div class="muted" style="margin-bottom:10px;">' + esc(cur.note) + '</div>' + blocksHtml
          ) +
          inputsHtml +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-primary" id="btn-sub-check">✅ 批改答案</button>' +
            '<button type="button" class="btn btn-outline" id="btn-sub-show">👀 看分步详解</button>' +
            '<button type="button" class="btn btn-soft" id="btn-sub-next">下一题 →</button>' +
          '</div>' +
          '<div id="sub-feedback" class="mt-12"></div>' +
        '</div>';

      function showSol(prefixHtml) {
        var q = Math.floor(cur.prefix / 8);
        var rem = cur.prefix % 8;
        var relationNote = tailZeroOcts === 0
          ? '第 4 段切割，后面没有全 0 段，所以地址总数刚好 <strong>= 块长 = ' + res.total + '</strong>。'
          : '⚠️ <strong>关键区分：</strong>本题在<strong>第 ' + (changeOctIdx + 1) + ' 段</strong>切割，变化段块长只是 <strong>' + blockSize + '</strong>，但后面还有第 4 段整整 <strong>256</strong> 个数，所以地址总数 = <code>' + blockSize + ' × 256 = ' + res.total + '</code>（即 <code>2<sup class="pow-sup">' + hostBits + '</sup></code>），<strong>绝不等于块长 ' + blockSize + '！</strong>';
        document.getElementById('sub-feedback').innerHTML =
          (prefixHtml || '') +
          '<div class="callout exam">' +
            '<div class="callout-title">📝 满分解答过程（' + res.ip + ' /' + res.prefix + '）</div>' +
            '<div style="font-size:13.5px;line-height:1.9;">' +
              '① <strong>算掩码：</strong><code>' + cur.prefix + ' ÷ 8 = ' + q + ' 余 ' + rem + '</code> → 掩码 <strong><code>' + res.mask + '</code></strong>（变化段为第 ' + (changeOctIdx + 1) + ' 段，值 = <code>' + res.maskOcts[changeOctIdx] + '</code>）。<br>' +
              '② <strong>算主机位 &amp; 块长：</strong>主机位 = <code>32 − ' + cur.prefix + ' = <strong>' + hostBits + '</strong> 位</code>；变化段块长 = <code>256 − ' + res.maskOcts[changeOctIdx] + ' = <strong>' + blockSize + '</strong></code>。<br>' +
              '③ <strong>算地址总数 &amp; 可用主机数：</strong>地址总数 = <code>2<sup class="pow-sup">' + hostBits + '</sup> = <strong>' + res.total + '</strong></code>；可用主机数 = <code>' + res.total + ' − 2 = <strong>' + res.usable + '</strong></code>。<br>' +
              '&nbsp;&nbsp;&nbsp;' + relationNote + '<br>' +
              '④ <strong>切块定网络/广播：</strong>第 ' + (changeOctIdx + 1) + ' 段数字 <strong>' + targetVal + '</strong> 落在块 <strong><code>' + blockStart + ' ～ ' + blockEnd + '</code></strong>' + (tailZeroOcts > 0 ? '，第 4 段网络填 <code>.0</code>、广播填 <code>.255</code>' : '') + '：<br>' +
              '&nbsp;&nbsp;· <strong>网络地址：</strong><code>' + res.net + '/' + res.prefix + '</code>（首地址 <code>' + res.net + '</code>）<br>' +
              '&nbsp;&nbsp;· <strong>广播地址：</strong><code>' + res.bcast + '</code><br>' +
              '&nbsp;&nbsp;· <strong>有效主机范围：</strong><code>' + res.firstHost + '</code> ～ <code>' + res.lastHost + '</code>' +
            '</div>' +
          '</div>';
      }

      stage.querySelectorAll('[data-sub-mode]').forEach(function (b) {
        b.addEventListener('click', function () {
          mode = b.getAttribute('data-sub-mode');
          draw();
        });
      });
      var fBtn = document.getElementById('btn-sub-formula');
      if (fBtn) {
        fBtn.addEventListener('click', function () {
          var panel = document.getElementById('sub-formula-panel');
          if (!panel) return;
          var nowHidden = panel.classList.toggle('hidden');
          fBtn.textContent = nowHidden ? '💡 提示公式' : '🙈 收起公式';
        });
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
      document.getElementById('btn-sub-next').addEventListener('click', function () {
        if (curIdx >= 0) {
          curIdx = (curIdx + 1) % presets.length;
          cur = presets[curIdx];
        } else {
          cur = randomSubnet();
        }
        draw();
      });
      document.getElementById('btn-sub-show').addEventListener('click', function () { showSol(''); });
      document.getElementById('btn-sub-check').addEventListener('click', function () {
        var iNet = document.getElementById('in-sub-net');
        var iBcast = document.getElementById('in-sub-bcast');
        var iTot = document.getElementById('in-sub-total');
        var iFirst = document.getElementById('in-sub-first');
        var vNet = iNet.value.trim().replace(/\/\d+$/, '');
        var vTotNum = parseInt(iTot.value, 10);
        var okNet = vNet === res.net;
        var okBcast = iBcast.value.trim() === res.bcast;
        var okTot = vTotNum === res.total;
        var okFirst = iFirst.value.trim() === res.firstHost;
        iNet.className = 'text-input ' + (okNet ? 'input-ok' : 'input-err');
        iBcast.className = 'text-input ' + (okBcast ? 'input-ok' : 'input-err');
        iTot.className = 'text-input ' + (okTot ? 'input-ok' : 'input-err');
        iFirst.className = 'text-input ' + (okFirst ? 'input-ok' : 'input-err');

        var allOk = okNet && okBcast && okTot && okFirst;
        var extraWarn = '';

        if (mode === 'blind') {
          var iMask = document.getElementById('in-sub-mask');
          var iHbits = document.getElementById('in-sub-hbits');
          var iBlock = document.getElementById('in-sub-block');
          var iUsable = document.getElementById('in-sub-usable');
          var okMask = iMask.value.trim() === res.mask;
          var okHbits = parseInt(iHbits.value, 10) === hostBits;
          var okBlock = parseInt(iBlock.value, 10) === blockSize;
          var vUsableNum = parseInt(iUsable.value, 10);
          var okUsable = vUsableNum === res.usable;
          iMask.className = 'text-input ' + (okMask ? 'input-ok' : 'input-err');
          iHbits.className = 'text-input ' + (okHbits ? 'input-ok' : 'input-err');
          iBlock.className = 'text-input ' + (okBlock ? 'input-ok' : 'input-err');
          iUsable.className = 'text-input ' + (okUsable ? 'input-ok' : 'input-err');
          allOk = allOk && okMask && okHbits && okBlock && okUsable;

          if (!okTot && vTotNum === blockSize && blockSize !== res.total) {
            extraWarn += '<br>🚨 <strong>抓到经典易混点：</strong>你把「变化段块长 ' + blockSize + '」直接填成「地址总数」了！本题在第 ' + (changeOctIdx + 1) + ' 段切，后面还有第 4 段 256 个数，所以地址总数 = <code>' + blockSize + ' × 256 = ' + res.total + '</code>（即 <code>2<sup class="pow-sup">' + hostBits + '</sup></code>）！';
          }
          if (!okUsable && vUsableNum === res.total) {
            extraWarn += '<br>🚨 可用主机数忘了 <strong>− 2</strong>（要减去网络地址和广播地址）！';
          }
        } else if (!okTot && vTotNum === blockSize && blockSize !== res.total) {
          extraWarn += '<br>🚨 <strong>别把块长当地址总数！</strong>第 ' + (changeOctIdx + 1) + ' 段切时，地址总数 = 块长 × 256 = <code>' + res.total + '</code>！';
        }

        api.recordResult('subnet', allOk);
        if (allOk) {
          var sCard = document.getElementById('sub-q-card');
          var sBadge = document.getElementById('sub-q-badge');
          if (sCard) sCard.classList.add('card-done');
          if (sBadge) { sBadge.className = 'badge badge-ok'; sBadge.textContent = '✓ 已完成 · ' + cur.label; }
          if (curIdx >= 0) {
            if (api.markSolved) api.markSolved('subnet', 'p' + curIdx, presets.length);
            var spBtn = stage.querySelector('[data-sub-preset="' + curIdx + '"]');
            if (spBtn) { spBtn.classList.add('btn-done'); spBtn.textContent = '✓ ' + presets[curIdx].label; }
          }
        }
        showSol('<div class="callout ' + (allOk ? 'exam' : 'trap') + '"><div class="callout-title">' + (allOk ? '🎉 全对！这道纯手算盲测你彻底拿下了' : '💡 标红的空位再核对一下（点上方「💡 提示公式」可随时对照）') + '</div>' + (extraWarn ? '<div style="font-size:13px;">' + extraWarn.replace(/^<br>/, '') + '</div>' : '') + '</div>');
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

      var isRipSolved = function (i) { return api.isSolved && api.isSolved('rip', 'p' + i); };
      var ripDone = curIdx >= 0 && isRipSolved(curIdx);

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
              var done = isRipSolved(i);
              return '<button type="button" class="btn btn-sm ' + (curIdx === i ? 'btn-primary' : 'btn-outline') + (done ? ' btn-done' : '') + '" data-rip-preset="' + i + '">' + (done ? '✓ ' : '') + p.label + '</button>';
            }).join('') +
            '<button type="button" class="btn btn-sm ' + (curIdx === -1 ? 'btn-primary' : 'btn-soft') + '" id="btn-rip-rand">🎲 随机换表</button>' +
          '</div>' +
        '</div>' +

        '<div class="card' + (ripDone ? ' card-done' : '') + '" id="rip-q-card">' +
          '<span class="badge ' + (ripDone ? 'badge-ok' : 'badge-warn') + '" id="rip-q-badge">' + (ripDone ? '✓ 已完成 · ' : '') + esc(cur.label) + '</span>' +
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
        if (allOk) {
          var rCard = document.getElementById('rip-q-card');
          var rBadge = document.getElementById('rip-q-badge');
          if (rCard) rCard.classList.add('card-done');
          if (rBadge) { rBadge.className = 'badge badge-ok'; rBadge.textContent = '✓ 已完成 · ' + cur.label; }
          if (curIdx >= 0) {
            if (api.markSolved) api.markSolved('rip', 'p' + curIdx, presets.length);
            var rpBtn = stage.querySelector('[data-rip-preset="' + curIdx + '"]');
            if (rpBtn) { rpBtn.classList.add('btn-done'); rpBtn.textContent = '✓ ' + presets[curIdx].label; }
          }
        }
        showSol('<div class="callout ' + (allOk ? 'exam' : 'trap') + '"><div class="callout-title">' + (allOk ? '🎉 全部 ' + cur.rows.length + ' 行答对！本题已完成' : '💡 对了 ' + rightRows + '/' + cur.rows.length + ' 行，标红行重点看「原下一跳是否相同」以及「是否忘了给通告 +1」！') + '</div></div>');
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

      var isTcpWSolved = function (i) { return api.isSolved && api.isSolved('tcp', 'w' + i); };
      var tcpWDone = wIdx >= 0 && isTcpWSolved(wIdx);
      var tcpCcDone = !!(api.isSolved && api.isSolved('tcp', 'cc_seq'));

      stage.innerHTML =
        // 第一部分：TCP 窗口上限与利用率
        '<div class="card' + (tcpWDone ? ' card-done' : '') + '" id="tcpw-q-card">' +
          '<div class="section-title"><span>🚀 必考计算 ④-A：TCP 窗口上限与信道利用率</span><span class="badge ' + (tcpWDone ? 'badge-ok' : 'badge-danger') + '" id="tcpw-q-badge">' + (tcpWDone ? '✓ 已完成' : '高频公式') + '</span></div>' +
          '<div class="formula-box">' +
            '<strong>最大吞吐量</strong> = min(信道带宽, 发送窗口bit数 ÷ RTT)<br>' +
            '<strong>信道利用率</strong> = 最大吞吐量 ÷ 信道带宽 × 100%<br>' +
            '<span class="muted">⚠️ 窗口给的是字节(B)时，千万先 × 8 转成 bit！单程时延要 × 2 才是 RTT！</span>' +
          '</div>' +
          '<div class="btn-row">' +
            winPresets.map(function (p, i) {
              var done = isTcpWSolved(i);
              return '<button type="button" class="btn btn-sm ' + (wIdx === i ? 'btn-primary' : 'btn-outline') + (done ? ' btn-done' : '') + '" data-tcpw-preset="' + i + '">' + (done ? '✓ ' : '') + p.label + '</button>';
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
        '<div class="card' + (tcpCcDone ? ' card-done' : '') + '" id="tcpcc-q-card">' +
          '<div class="section-title"><span>📈 必考计算 ④-B：TCP 慢开始与拥塞避免动态曲线</span><span class="badge ' + (tcpCcDone ? 'badge-ok' : 'badge-danger') + '" id="tcpcc-q-badge">' + (tcpCcDone ? '✓ 已通关' : '10 分压轴') + '</span></div>' +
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
        var allOk = ok1 && ok2;
        api.recordResult('tcp', allOk);
        if (allOk) {
          var twCard = document.getElementById('tcpw-q-card');
          var twBadge = document.getElementById('tcpw-q-badge');
          if (twCard) twCard.classList.add('card-done');
          if (twBadge) { twBadge.className = 'badge badge-ok'; twBadge.textContent = '✓ 已完成'; }
          if (wIdx >= 0) {
            if (api.markSolved) api.markSolved('tcp', 'w' + wIdx, winPresets.length + 1);
            var twBtn = stage.querySelector('[data-tcpw-preset="' + wIdx + '"]');
            if (twBtn) { twBtn.classList.add('btn-done'); twBtn.textContent = '✓ ' + winPresets[wIdx].label; }
          }
        }
        showWinSol('<div class="callout ' + (allOk ? 'exam' : 'trap') + '"><div class="callout-title">' + (allOk ? '🎉 算得太准了！本题已完成' : '💡 检查一下是不是忘了把字节 ×8，或者 ms 换算成 s！') + '</div></div>');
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
          if (ok) {
            var ccCard = document.getElementById('tcpcc-q-card');
            var ccBadge = document.getElementById('tcpcc-q-badge');
            if (ccCard) ccCard.classList.add('card-done');
            if (ccBadge) { ccBadge.className = 'badge badge-ok'; ccBadge.textContent = '✓ 已通关'; }
            if (api.markSolved) api.markSolved('tcp', 'cc_seq', winPresets.length + 1);
          }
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

  // =========================================================================
  // 互动微组件 4：RIP vs OSPF 实时循环对比动画（第 4 讲：邻居传表/跳数 vs 全网洪泛/带宽代价）
  // =========================================================================
  function ripOspfWidget(container) {
    var mode = 'RIP'; // RIP | OSPF
    var playing = true;
    var elapsed = 0;
    var lastTs = 0;
    var rafId = null;
    var DUR = 8.4;

    var NODES = {
      R1: { x: 64,  y: 112, label: 'R1', sub: '起点' },
      R2: { x: 300, y: 48,  label: 'R2', sub: '小路中转' },
      R3: { x: 205, y: 174, label: 'R3', sub: '高速1' },
      R5: { x: 395, y: 174, label: 'R5', sub: '高速2' },
      R4: { x: 536, y: 112, label: 'R4', sub: '终点' }
    };
    var EDGES = [
      { a: 'R1', b: 'R2', bw: '10M 慢', cost: 100, top: true },
      { a: 'R2', b: 'R4', bw: '10M 慢', cost: 100, top: true },
      { a: 'R1', b: 'R3', bw: '10G 快', cost: 1,   top: false },
      { a: 'R3', b: 'R5', bw: '10G 快', cost: 1,   top: false },
      { a: 'R5', b: 'R4', bw: '10G 快', cost: 1,   top: false }
    ];

    function lerp(a, b, p) { return a + (b - a) * Math.max(0, Math.min(1, p)); }

    function drawPacket(x, y, fill, text) {
      return '<g>' +
        '<rect x="' + (x - 24).toFixed(1) + '" y="' + (y - 11).toFixed(1) + '" width="48" height="22" rx="11" fill="' + fill + '" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">' + text + '</text>' +
      '</g>';
    }

    function getCaption(t) {
      if (mode === 'RIP') {
        if (t < 2.8) return '① 每 30 秒只和直连邻居交换「整张路由表」（UDP 520），彼此看不到全网地图';
        if (t < 5.6) return '② RIP 只数跳数不看带宽：上路 2 跳 < 下路 3 跳 → 硬走 10M 慢速小路！';
        return '③ RIP 上限 15 跳（16 跳 = 不可达），适合小型网络；更新口诀：邻居跳数 +1，更短才换！';
      }
      if (t < 2.8) return '① 链路变化时向全网「洪泛」链路状态（直接封装在 IP 中），所有人拿到同一张完整地图';
      if (t < 5.6) return '② 各自用 Dijkstra 算最小代价：下路总代价 1+1+1 = 3 ≪ 上路 200 → 秒选 10G 高速路！';
      return '③ OSPF 无 15 跳限制，支持分区域管理（Area 0 为骨干区域），适合中大型网络！';
    }

    function renderSvg(t) {
      var isRip = mode === 'RIP';
      var phase = t < 2.8 ? 1 : (t < 5.6 ? 2 : 3);
      var p1 = Math.min(1, t / 2.6);
      var p2 = Math.max(0, Math.min(1, (t - 2.8) / 2.6));

      var svg = '<rect x="6" y="6" width="588" height="218" rx="12" fill="var(--surface)" stroke="var(--border)"/>';

      // Area 0 背景框（OSPF 第 3 阶段浮现）
      if (!isRip && phase === 3) {
        svg += '<rect x="148" y="18" width="304" height="184" rx="14" fill="rgba(15,118,153,0.07)" stroke="#0f7699" stroke-width="1.4" stroke-dasharray="5,4"/>' +
          '<text x="300" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f7699">Area 0 · 骨干区域（可连多个非骨干区）</text>';
      }

      // 链路边
      EDGES.forEach(function (e) {
        var na = NODES[e.a], nb = NODES[e.b];
        var chosen = phase >= 2 && ((isRip && e.top) || (!isRip && !e.top));
        var stroke = chosen ? (isRip ? '#D97706' : '#0f7699') : 'var(--border)';
        var sw = chosen ? 4 : 2.2;
        var dash = (!chosen && phase >= 2) ? '5,4' : '';
        svg += '<line x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
        var mx = (na.x + nb.x) / 2;
        var my = (na.y + nb.y) / 2 + (e.top ? -10 : 15);
        var lbl = isRip ? ('1跳 · ' + e.bw) : ('代价 ' + e.cost + ' (' + e.bw + ')');
        svg += '<rect x="' + (mx - 40).toFixed(1) + '" y="' + (my - 10).toFixed(1) + '" width="80" height="16" rx="6" fill="var(--surface-2)"/>' +
          '<text x="' + mx.toFixed(1) + '" y="' + (my + 1.5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + (chosen ? stroke : 'var(--text-muted)') + '">' + lbl + '</text>';
      });

      // 阶段 1 动画：RIP 邻居交换表 vs OSPF 全网洪泛
      if (phase === 1) {
        if (isRip) {
          // 仅 R1↔R2 与 R1↔R3 邻接来回传表
          var bounce = p1 < 0.5 ? p1 * 2 : (1 - p1) * 2;
          svg += drawPacket(lerp(NODES.R1.x, NODES.R2.x, bounce), lerp(NODES.R1.y, NODES.R2.y, bounce), '#D97706', '整张表');
          svg += drawPacket(lerp(NODES.R1.x, NODES.R3.x, bounce), lerp(NODES.R1.y, NODES.R3.y, bounce), '#D97706', '整张表');
        } else {
          // OSPF 全网所有边同步洪泛脉冲
          EDGES.forEach(function (e) {
            var na = NODES[e.a], nb = NODES[e.b];
            var px = lerp(na.x, nb.x, p1);
            var py = lerp(na.y, nb.y, p1);
            svg += drawPacket(px, py, '#0f7699', 'LSA');
          });
        }
      }

      // 阶段 2/3 动画：数据包沿选中路径飞驰
      if (phase >= 2) {
        var runP = phase === 2 ? p2 : ((t - 5.6) / 2.8);
        var pathNodes = isRip ? [NODES.R1, NODES.R2, NODES.R4] : [NODES.R1, NODES.R3, NODES.R5, NODES.R4];
        var segs = pathNodes.length - 1;
        var scaled = Math.min(segs - 0.001, runP * segs);
        var idx = Math.floor(scaled);
        var frac = scaled - idx;
        var px2 = lerp(pathNodes[idx].x, pathNodes[idx + 1].x, frac);
        var py2 = lerp(pathNodes[idx].y, pathNodes[idx + 1].y, frac);
        svg += drawPacket(px2, py2, isRip ? '#D97706' : '#1d7a5f', isRip ? '2跳(慢)' : '代价3(快)');
      }

      // 路由器节点
      Object.keys(NODES).forEach(function (k) {
        var n = NODES[k];
        var isEnd = k === 'R1' || k === 'R4';
        var fill = isEnd ? (isRip ? '#D97706' : '#0f7699') : 'var(--surface-2)';
        var txtFill = isEnd ? '#fff' : 'var(--text)';
        var stroke = isEnd ? fill : 'var(--border)';
        svg += '<circle cx="' + n.x + '" cy="' + n.y + '" r="21" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
          '<text x="' + n.x + '" y="' + (n.y + 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + txtFill + '">' + n.label + '</text>' +
          '<text x="' + n.x + '" y="' + (n.y + 34) + '" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">' + n.sub + '</text>';
      });

      // 右上角结果徽章
      if (phase >= 2) {
        var bText = isRip ? 'RIP 选上路：2 跳（忽略带宽！）' : 'OSPF 选下路：总代价 3（按带宽最优）';
        var bFill = isRip ? 'var(--surface-warm)' : 'var(--surface-green)';
        var bCol = isRip ? '#B45309' : '#1d7a5f';
        svg += '<rect x="372" y="14" width="212" height="24" rx="8" fill="' + bFill + '" stroke="' + bCol + '" stroke-width="1"/>' +
          '<text x="478" y="30" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + bCol + '">' + bText + '</text>';
      }

      // 底部进度条
      var progW = Math.round((t / DUR) * 572);
      svg += '<rect x="14" y="213" width="572" height="3" rx="1.5" fill="var(--border)"/>' +
        '<rect x="14" y="213" width="' + progW + '" height="3" rx="1.5" fill="' + (isRip ? '#D97706' : '#0f7699') + '"/>';
      return svg;
    }

    function updateDom() {
      var svgEl = container.querySelector('[data-ro-svg]');
      var capEl = container.querySelector('[data-ro-cap]');
      if (svgEl) svgEl.innerHTML = renderSvg(elapsed);
      if (capEl) capEl.textContent = getCaption(elapsed);
    }

    function tick(ts) {
      if (!document.body.contains(container)) { rafId = null; return; }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        elapsed = (elapsed + dt) % DUR;
        updateDom();
      }
      rafId = requestAnimationFrame(tick);
    }

    function drawShell() {
      container.innerHTML =
        '<div class="diagram-title"><span>🎮 RIP vs OSPF 选路与同步实时动画（同一张网对比！）</span></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<div class="btn-row" style="margin:0;">' +
            '<button type="button" class="btn btn-sm ' + (mode === 'RIP' ? 'btn-primary' : 'btn-outline') + '" data-ro-mode="RIP">🐢 RIP（问邻居 · 只看跳数）</button>' +
            '<button type="button" class="btn btn-sm ' + (mode === 'OSPF' ? 'btn-primary' : 'btn-outline') + '" data-ro-mode="OSPF">🚀 OSPF（全网洪泛 · 看带宽代价）</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" class="btn btn-soft btn-sm" data-ro-play="1">' + (playing ? '⏸ 暂停' : '▶ 播放') + '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-ro-reset="1">↺ 重播</button>' +
          '</div>' +
        '</div>' +
        '<svg viewBox="0 0 600 230" style="width:100%;height:auto;display:block;" data-ro-svg="1"></svg>' +
        '<div data-ro-cap="1" style="margin-top:6px;padding:7px 11px;border-radius:9px;background:var(--accent-soft);color:var(--accent);font-size:12.5px;font-weight:600;"></div>';
      updateDom();
      if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(tick); }
    }

    container.addEventListener('click', function (e) {
      var mb = e.target.closest('[data-ro-mode]');
      if (mb) {
        mode = mb.getAttribute('data-ro-mode');
        elapsed = 0; playing = true; lastTs = 0;
        drawShell(); return;
      }
      var pb = e.target.closest('[data-ro-play]');
      if (pb) {
        playing = !playing; lastTs = 0;
        pb.textContent = playing ? '⏸ 暂停' : '▶ 播放';
        return;
      }
      var rb = e.target.closest('[data-ro-reset]');
      if (rb) {
        elapsed = 0; playing = true; lastTs = 0;
        var pBtn = container.querySelector('[data-ro-play]');
        if (pBtn) pBtn.textContent = '⏸ 暂停';
        updateDom();
      }
    });

    drawShell();
  }

  window.ExamSprint.registerLabs('net-2026', {
    encapWidget: encapWidget,
    windowWidget: windowWidget,
    doraWidget: doraWidget,
    ripOspfWidget: ripOspfWidget,
    delay: renderDelayLab,
    subnet: renderSubnetLab,
    rip: renderRipLab,
    tcp: renderTcpLab
  });
})();
