// 青蛙過河：按上下兩個箭頭，踩著漂動的木頭和烏龜跳到對岸，過河就換下一隻，3 隻都過河或時間到就結束
{
const COCOA = '#54291c';
const frog = (c, leap = 0) => { // 從上往下看、臉朝上的小青蛙，約 44 x 48；leap 0 蹲著、1 整個伸直
  const e = leap * 11, G1 = '#7cc653', G2 = '#5aa63a';
  for (const [col, w] of [[COCOA, 9], [G2, 5.5]]) for (const d of [-1, 1]) { line(c, [[d * 9, 9], [d * (20 - leap * 8), 9 + e * .6], [d * (13 - leap * 2), 19 + e * 1.5]], col, w); line(c, [[d * 10, -6], [d * (17 - leap * 3), -13 - e], [d * (17 - leap * 3), -16 - e]], col, w - 1); }
  for (const d of [-1, 1]) for (const [x, y] of [[13 - leap * 2, 20 + e * 1.5], [17 - leap * 3, -17 - e]]) { disc(c, d * x, y, 6, COCOA, 4.6); disc(c, d * x, y, 4.4, '#ffd98a', 3); }
  disc(c, 0, 3, 16.5, COCOA, 18.5 + leap * 3); disc(c, 0, 3, 14.5, G1, 16.5 + leap * 3); disc(c, 0, 8, 8, '#a5df7a', 9); for (const [x, y] of [[-7, -1], [7, -1], [0, 4]]) disc(c, x, y, 2.4, G2);
  for (const d of [-1, 1]) { disc(c, d * 9, -13, 8, COCOA); disc(c, d * 9, -13, 6.3, '#fff'); disc(c, d * 8.5, -14.5, 3.9, '#3b1f15', 4.4); disc(c, d * 8.5 - 1.2, -16, 1.5, '#fff'); disc(c, d * 11.5, -5.5, 2.6, '#ff8f8099', 1.8); }
};
const turtle = (c, t) => { // 臉朝右，約 50 x 40
  const p = Math.sin(t * 5) * 4; for (const [col, w] of [[COCOA, 11], ['#8ccfae', 7.5]]) { for (const d of [-1, 1]) { line(c, [[10, d * 11], [16 - p, d * 19]], col, w); line(c, [[-11, d * 11], [-17 + p, d * 17]], col, w - 1); } }
  disc(c, 23, 0, 9, COCOA, 8); disc(c, 23, 0, 7.2, '#a4dfc1', 6.2); for (const d of [-1, 1]) disc(c, 26, d * 3.4, 1.8, '#3b1f15');
  disc(c, 0, 0, 19.5, COCOA, 17); disc(c, 0, 0, 17.5, '#e59a4c', 15); disc(c, -2, -3, 13, '#f3b76e', 9); disc(c, 0, 0, 5, '#c9762c', 4.5); for (let i = 0; i < 6; i++) { const a = i * 1.047; disc(c, Math.cos(a) * 11.5, Math.sin(a) * 9.5, 3, '#c9762c', 2.6); }
};
const wood = (c, l) => { box(c, -l / 2 - 2, -19, l + 4, 38, 17, COCOA); box(c, -l / 2, -17, l, 34, 15, '#c48a4d'); box(c, -l / 2 + 6, -13, l - 22, 8, 4, '#dba768'); for (const [x, y, w] of [[-.3, 4, .22], [.05, 9, .25], [.12, 0, .16]]) line(c, [[x * l, y], [(x + w) * l, y]], '#94602c', 2.5); disc(c, l / 2 - 9, 0, 8, '#94602c', 14); disc(c, l / 2 - 9, 0, 6.3, '#eec78e', 12); disc(c, l / 2 - 9, 0, 2.8, '#c48a4d', 6); };
const croc = (c, t, bite = 0) => { // 臉朝右，約 124 x 46；嘴巴一開一合，咬到時張大
  const open = bite ? .55 : .2 + Math.sin(t * 4) * .12, fill = (f, d) => { const p = new Path2D(d); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = COCOA; c.stroke(p); c.fillStyle = f; c.fill(p); };
  fill('#2d6e63', 'M-20-13Q-42-12-62 3Q-42 14-20 15Z'); for (const x of [-20, 14]) { line(c, [[x, 10], [x + 4, 20]], COCOA, 11); line(c, [[x, 10], [x + 4, 20]], '#2d6e63', 7); }
  for (const x of [-34, -22, -10, 2, 14]) fill('#e2b23c', `M${x - 6}-11L${x}-20L${x + 6}-11Z`);
  fill('#38857a', 'M-28-8Q-6-18 22-13Q32-8 30 6Q24 17 0 17Q-22 17-30 8Z'); c.fillStyle = '#bfe0b0'; c.fill(new Path2D('M-24 10Q0 5 26 9Q18 16 0 16Q-18 16-24 10Z'));
  c.save(); c.translate(24, 4); c.rotate(open * .6); fill('#38857a', 'M-4 0L36 1Q41 6 34 10L2 11Z'); for (const x of [8, 17, 26]) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 4, 2); c.lineTo(x, -5); c.lineTo(x + 4, 2); c.fill(); } c.restore();
  c.save(); c.translate(24, 2); c.rotate(-open); for (const x of [12, 21, 30]) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 4, -2); c.lineTo(x, 6); c.lineTo(x + 4, -2); c.fill(); } fill('#38857a', 'M-6 0L36-1Q42-5 38-10Q33-13 27-10L10-12Q-2-14-8-6Z'); disc(c, 35, -8, 1.6, COCOA); c.restore();
  disc(c, 24, -14, 8, COCOA); disc(c, 24, -14, 6.2, '#ffe36b'); disc(c, 26, -14, 2.4, '#1f0f0a', 4.6); line(c, [[17, -21], [30, -18]], COCOA, 3);
};
defineGame({
  id: 'frog', name: '青蛙過河', how: '按「前進」往上跳一排，按「後退」往下跳一排。踩木頭和烏龜過河，別掉進水裡，也別跳到鱷魚身上。', time: 30, full: 3, face: [30, 30, 24], unit: ' 隻',
  say: s => s ? `${s} 隻青蛙跳到對岸！` : '青蛙還沒跳到對岸',
  icon(c) { box(c, 4, 4, 92, 92, 18, '#4fa9de'); at(c, 50, 76, .62, k => wood(k, 132)); at(c, 50, 36, 1.1, k => frog(k, .6)); },
  make(g) {
    // 第 0 排是出發的岸邊，1 到 4 排在河裡，第 5 排是對岸
    const Y = [368, 314, 249, 184, 119, 60], ALL = 3, SEAT = [78, 118, 242]; // ALL 是幾隻過河就結束， SEAT 是過河的青蛙在對岸坐的位置
    // 每一排：v 漂的速度（負的往左），p 多長重複一次，things 是 [位置, 長度, 種類]
    const ROWS = [null,
      { v: 50, p: 262, things: [[0, 142, 'log']] },
      { v: -54, p: 500, things: [[0, 112, 'turtle'], [185, 112, 'turtle'], [343, 124, 'croc']] },
      { v: 64, p: 500, things: [[0, 140, 'log'], [160, 124, 'croc'], [325, 130, 'log']] },
      { v: -58, p: 350, things: [[0, 112, 'turtle'], [175, 124, 'croc']] }].map(r => r && { ...r, off: rnd(0, r.p) });
    let t = 0, row = 0, x = 180, hop = null, queue = 0, face = 1, wet = 0, splash = null, press = [0, 0], over = false, wait = -1, home = [], born = 0; const was = {};
    const items = r => { const q = ROWS[r], a = (((q.off + q.v * t) % q.p) + q.p) % q.p, o = []; for (let c = a - q.p * 2; c < W + q.p; c += q.p) for (const [d, l, kind] of q.things) if (c + d > -l && c + d < W + l) o.push({ x: c + d, l, kind }); return o; }; // 這一排目前看得到的東西
    const safe = (r, at) => r < 1 || r > 4 || items(r).some(m => m.kind !== 'croc' && Math.abs(at - m.x) < m.l / 2 + 7);
    const go = d => { if (over || wet > 0 || born > 0) return; press[d > 0 ? 1 : 0] = .15; if (hop) { queue = d; return; } if (row + d < 0) return; face = d; hop = { from: row, to: row + d, t: 0 }; };
    const sink = () => { const bit = items(row).some(m => m.kind === 'croc' && Math.abs(x - m.x) < m.l / 2 + 4); splash = { x, y: Y[row], t: 0, bit, row }; wet = .75; hop = null; queue = 0; g.pop(clamp(x, 80, 280), Y[row] - 20, bit ? '被鱷魚咬到了' : '掉進水裡了', bit ? '#ffe36b' : '#fff'); };
    return {
      go, safe, bad: (r, at) => items(r).some(m => m.kind === 'croc' && Math.abs(at - m.x) < m.l / 2), get row() { return row; }, get x() { return x; }, get busy() { return !!hop || wet > 0 || born > 0; },
      step(dt) {
        t += dt; press = press.map(p => Math.max(0, p - dt)); if (splash) splash.t += dt; born = Math.max(0, born - dt); for (const h of home) h.t += dt;
        for (const [k, d] of [['ArrowUp', 1], ['ArrowDown', -1]]) { if (g.keys[k] && !was[k]) go(d); was[k] = g.keys[k]; }
        if (wet > 0) { wet -= dt; if (wet <= 0) { row = 0; x = 180; face = 1; } } // 掉進水裡就回到岸邊再來，已經過河的不受影響
        else if (hop) { hop.t += dt / .18; if (hop.t >= 1) { row = hop.to; hop = null; if (!safe(row, x)) sink(); else if (row === 5) { g.score++; home.push({ x, t: 0 }); g.pop(180, 100, `第 ${g.score} 隻過河！`, '#ffe36b'); row = queue = 0; x = 180; born = .25; if (g.score >= ALL) over = true; } else { if (queue) { const d = queue; queue = 0; go(d); } } } }
        else if (row > 0 && row < 5) { x = clamp(x + ROWS[row].v * dt, 20, W - 20); if (!safe(row, x)) sink(); } // 跟著漂；漂到畫面邊就站在原地，木頭整個漂走才會掉下去
        // 3 隻都過河或時間到：停一下讓人看到結果，再自動結束這一局
        if (g.left <= dt) over = true;
        if (over && !hop && wet <= 0) { wait = Math.max(0, wait) + dt; if (wait > 1) g.done = true; g.left = Math.max(.001, g.left + (g.left > .001 ? dt : 0)); } else if (over) g.left = Math.max(.001, g.left);
      },
      down(px, py) { if (py > 392) go(px < 180 ? -1 : 1); },
      draw(c) {
        c.fillStyle = grad(c, 84, 348, '#3f97d3', '#62b6e4'); c.fillRect(0, 0, W, 400);
        for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const a = (i * 104 + r * 47 + (r % 2 ? 1 : -1) * t * 16 + 4000) % 416 - 28, y = 94 + r * 61; line(c, [[a, y], [a + 11, y - 4], [a + 22, y]], '#ffffff45', 3); }
        for (const [y, h, edge] of [[0, 84, 84], [348, 60, 348]]) { c.fillStyle = '#e3bd7f'; c.beginPath(); c.moveTo(0, y ? y + h : y); c.lineTo(W, y ? y + h : y); for (let i = 18; i >= 0; i--) c.lineTo(i * 20, edge + Math.sin(i * 1.7) * 3); c.fill(); box(c, -5, y ? y + 9 : -9, 370, y ? h : 84, 0, '#6cb35c'); }
        for (const [a, y, f] of [[78, 60, '#fff'], [118, 24, '#ffd24a'], [252, 60, '#ffb3c0'], [300, 24, '#fff'], [336, 62, '#ffd24a'], [36, 378, '#ffb3c0'], [92, 370, '#fff'], [268, 380, '#ffd24a'], [326, 371, '#fff']]) { for (let i = 0; i < 5; i++) disc(c, a + Math.cos(i * 1.257) * 4, y + Math.sin(i * 1.257) * 4, 3, f); disc(c, a, y, 2.4, '#e58a2c'); }
        box(c, 149, 9, 62, 26, 13, '#fffaf0'); words(c, '對岸', 180, 23, 16, '#2f7443', 900);
        for (let r = 1; r < 5; r++) for (const m of items(r)) {
          const v = ROWS[r].v, y = Y[r] + Math.sin(t * 2 + r) * 1.5; box(c, m.x - m.l / 2 + 3, y - 9, m.l, 38, 18, '#1c5c8c55');
          if (m.kind === 'log') at(c, m.x, y, 1.14, z => wood(z, m.l / 1.14));
          else if (m.kind === 'turtle') for (const k of [-.5, .5]) at(c, m.x + k * 57, y, 1.14, z => { if (v < 0) z.scale(-1, 1); turtle(z, t + k); });
          else at(c, m.x, y, 1, z => { if (v < 0) z.scale(-1, 1); croc(z, t + r, splash && splash.bit && splash.row === r && splash.t < .75 && Math.abs(m.x - splash.x) < 90); });
        }
        if (splash && splash.t < .75) for (const k of [0, .2]) { const s = clamp((splash.t - k) / .55, 0, 1); if (s > 0 && s < 1) { c.strokeStyle = `rgba(255,255,255,${1 - s})`; c.lineWidth = 4; c.beginPath(); c.ellipse(splash.x, splash.y, 10 + s * 30, 7 + s * 20, 0, 0, 7); c.stroke(); } }
        home.forEach((h, i) => { const p = clamp(h.t / .35, 0, 1), up = Math.sin(p * Math.PI); at(c, h.x + (SEAT[i % SEAT.length] - h.x) * p, 60 - 28 * p - up * 10, 1.1 - .42 * p, k => frog(k, up)); }); // 過河的青蛙跳到旁邊坐好
        if (wet <= 0 && g.score < ALL) { const p = hop ? hop.t : 0, y = hop ? Y[hop.from] + (Y[hop.to] - Y[hop.from]) * p : Y[row], up = Math.sin(p * Math.PI); disc(c, x + up * 8, y + 8 + up * 10, 17, '#0003', 13); at(c, x, y - up * 8, (1.1 + up * .22) * (1 - born * 3), k => frog(k, up), face < 0 ? Math.PI : 0); }
        // 操作鍵和結束時的字
        box(c, -5, 400, 370, 90, 0, '#2f7443');
        for (const [i, a, name, col, dark] of [[0, 12, '後退', '#fff6e2', '#c9b98f'], [1, 184, '前進', '#ffd24a', '#c08a12']]) { const d = press[i] > 0 ? 4 : 0, m = a + 82, s = i ? -1 : 1; box(c, a, 413, 164, 60, 18, dark); box(c, a, 408 + d, 164, 58, 18, col); line(c, [[m - 26, 437 + d - s * 11], [m - 26, 437 + d + s * 11]], INK, 7); line(c, [[m - 37, 437 + d + s * 1], [m - 26, 437 + d + s * 12], [m - 15, 437 + d + s * 1]], INK, 7); words(c, name, m + 22, 438 + d, 22, INK, 900); }
        if (wait >= 0) { box(c, 72, 192, 216, 50, 25, '#17324ae6'); words(c, g.score >= ALL ? `${ALL} 隻都過河了！` : g.score ? `時間到，${g.score} 隻過河！` : '時間到，還沒過河', 180, 218, 19, '#ffe36b', 900); }
      }
    };
  }
});
}
