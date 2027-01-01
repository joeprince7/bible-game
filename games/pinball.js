// 彈珠台：往下拉拉桿再放開，彈珠先沿外圈快速繞一圈，再從上面進到檯面落下來，掉進哪個洞就得幾分。
// 力道決定落點：輕的落在右邊，越用力越往左；有彈珠的洞不會再進第二顆
{
const marble = c => { disc(c, 0, 0, 20, '#4c5561'); disc(c, 0, 0, 18, '#c3ccd6'); disc(c, 4, 5, 12, '#98a4b2'); disc(c, -6, -7, 6, '#fff'); };
const tag = (c, x, y, n, big) => { const w = String(n).length * 9 + 9; box(c, x - w / 2, y - 9, w, 18, 4, big ? '#c9302a' : '#fffaf0'); words(c, n, x, y + 1, 15, big ? '#fff' : '#b3261e', 900); }; // 分數牌
// 獎品，由高分到低分：[至少幾分, 種類, 數量]。要改門檻或數量，改這裡就好
const PRIZES = [[320, '香腸', 5], [280, '香腸', 4], [220, '香腸', 3], [180, '香腸', 2], [150, '香腸', 1], [130, '冰淇淋', 5], [110, '冰淇淋', 4], [90, '冰淇淋', 3], [75, '冰淇淋', 2], [60, '冰淇淋', 1], [1, '糖果', 1]];
const PRIZE_UNIT = { 香腸: '根', 冰淇淋: '球', 糖果: '顆' };
const PRIZE_ART = { // 原點在中心，大約 170 x 150
  香腸(c, n) { for (let i = 0; i < n; i++) at(c, (i - (n - 1) / 2) * 34, 0, 1, c => {
    line(c, [[0, 30], [0, 74]], '#d9b071', 6); line(c, [[0, -58], [0, -66]], '#8e2f1c', 6); // 竹籤
    box(c, -15, -60, 30, 104, 15, '#8e2f1c'); box(c, -13, -58, 26, 100, 13, '#c9502f'); box(c, -9, -50, 6, 76, 3, '#ee8a5e');
    for (const y of [-36, -14, 8]) line(c, [[-5, y + 6], [8, y - 4]], '#7c2716', 4); // 烤痕
  }); },
  冰淇淋(c, n) {
    const q = [1, 1, 1, .88, .78, .69][n]; c.save(); c.translate(0, [0, -12, -2, 2, 8, 14][n]); c.scale(q, q);
    c.fillStyle = '#e0a458'; c.beginPath(); c.moveTo(-28, 14); c.lineTo(28, 14); c.lineTo(0, 80); c.closePath(); c.fill(); c.save(); c.clip(); for (let i = -60; i < 90; i += 15) { line(c, [[-40, i], [40, i + 50]], '#b97a34', 2.5); line(c, [[40, i], [-40, i + 50]], '#b97a34', 2.5); } c.restore();
    for (let i = 0; i < n; i++) { const y = 2 - i * 27, [a, b] = [['#ffb3c7', '#ffd9e3'], ['#fff1c4', '#fffbea'], ['#a9784f', '#cda37e'], ['#b5dfa0', '#dcf3cf'], ['#c9b1ea', '#e6dafa']][i]; disc(c, 0, y + 1, 30, '#0002', 26); disc(c, 0, y, 29, a, 25); for (const x of [-19, -6, 8, 20]) disc(c, x, y + 17, 8, a); disc(c, -10, y - 9, 8, b, 5); }
    disc(c, 0, 2 - n * 27 + 1, 8, '#d9342b'); line(c, [[1, -6 - n * 27], [7, -18 - n * 27]], '#4c8b3c', 3); c.restore(); // 櫻桃
  },
  糖果(c) { c.save(); c.rotate(-.25); for (const k of [-1, 1]) { c.fillStyle = '#ff7fa3'; c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 76, -28); c.lineTo(k * 68, 0); c.lineTo(k * 76, 28); c.closePath(); c.fill(); line(c, [[k * 40, 0], [k * 64, -12]], '#d94a75', 3); line(c, [[k * 40, 0], [k * 64, 12]], '#d94a75', 3); }
    disc(c, 0, 0, 40, '#e8447a'); c.save(); c.beginPath(); c.arc(0, 0, 40, 0, 7); c.clip(); for (const x of [-34, -6, 22]) line(c, [[x - 12, 46], [x + 24, -46]], '#fff', 11); c.restore(); disc(c, -15, -19, 9, '#fffb', 6); c.restore(); }
};
defineGame({
  id: 'pinball', name: '彈珠台', how: '按住畫面往下拉，放開就把彈珠打出去。輕輕拉落在右邊，越用力越往左邊。共 3 顆，每個洞只能進一顆。', time: 30, full: 150, face: [28, 28, 22], space: true,
  say: s => `彈珠共得 ${s} 分`,
  icon(c) { box(c, 14, 6, 72, 90, 34, '#8d4a22'); box(c, 21, 13, 58, 76, 28, '#e3bd5a'); for (const [x, y] of [[38, 32], [62, 32], [50, 44], [32, 52], [68, 52]]) disc(c, x, y, 3, '#fff8dc'); line(c, [[26, 62], [50, 80], [74, 62]], '#8d4a22', 4); at(c, 50, 64, .55, marble); },
  make(g) {
    // 檯面是上下圓、中間直的長橢圓：上圓心 (180, 182)、下圓心 (180, 300)。內圈半徑 146，外圈軌道的中線半徑 159
    const R = 10, G = 620, CX = 180, TOP = 182, LOW = 300, IN = 146, RING = 159, REST = 418; // R 彈珠半徑、G 重力、REST 彈珠待發的高度
    const HOLES = [[180, 104, 40], [107, 138, 20], [253, 138, 20], [64, 226, 30, 1], [180, 206, 100], [296, 226, 30, 1], [118, 268, 60, 1], [242, 268, 60, 1], [180, 318, 200], [82, 319, 10, 1], [116, 345, 20, 1], [150, 371, 30, 1], [278, 319, 10, 1], [244, 345, 20, 1], [210, 371, 30, 1], [163, 404, 20, 2], [197, 404, 20, 3]]; // [x, y, 分數, 分數牌位置（省略是洞的下面、1 上面、2 左下、3 右下）]
    // 力道和洞的對照，由輕到重：[第幾個洞（從 0 算起）, 佔力道的幾成]，合計 1。佔得越少越難瞄準
    const AIM = [[12, .05], [5, .07], [2, .06], [7, .06], [13, .06], [14, .07], [16, .05], [4, .06], [8, .04], [0, .07], [15, .05], [11, .07], [10, .06], [6, .06], [1, .06], [3, .07], [9, .04]];
    const PULL = 120, WOBBLE = .015; // PULL 拉到底要拉多長；WOBBLE 同樣力道的誤差
    // 釘子：任兩根、或釘子和牆的距離至少 27，比珠子（直徑 20）寬，珠子一定過得去。改位置時請保持這個距離
    const PINS = [[180, 74], [180, 250], [180, 372], [136, 94], [224, 94], [84, 122], [276, 122], [143, 152], [217, 152], [104, 184], [256, 184], [82, 206], [278, 206], [133, 216], [227, 216], [92, 246], [268, 246], [150, 244], [210, 244], [62, 262], [298, 262], [132, 300], [228, 300]];
    const ROOFS = [[180, 171, 164, 183], [180, 171, 196, 183], [180, 283, 163, 296], [180, 283, 197, 296]]; // 中間兩個高分洞上面的斜屋頂：釘子排得很密，珠子只會順著滑下來，要從旁邊彈進去
    const SLOPES = [[35, 320, 180, 431], [325, 320, 180, 431]]; // 底部的 V 形斜邊，往中央收
    const FLAPS = [[34, 158, 58, 174], [326, 158, 302, 174]]; // 兩側的擋片，把貼著牆下來的彈珠彈回中間
    const balls = [], pinHit = PINS.map(() => 0), pulls = []; let ready = true, left = 3, from = null, pull = 0, kick = 0, over = false, wait = -1;
    // over：時間到或三顆都落定，不能再打；wait：檯面停住、等玩家按「下一步」的秒數（-1 表示還沒到）
    const NEXT = [105, 440, 150, 37]; // 「下一步」按鍵的位置，放在空出來的外圈底部，不擋住洞和分數
    // 外圈軌道：s 是走過的距離。右邊往上、繞過頂端、左邊往下、繞過底部，回到右邊再往上，從頂端進場
    const LEGS = [REST - LOW, LOW - TOP, Math.PI * RING, LOW - TOP, Math.PI * RING, LOW - TOP], LAP = LEGS.reduce((a, b) => a + b);
    const track = s => {
      let i = 0; while (i < 6 && s > LEGS[i]) s -= LEGS[i++]; const a = s / RING;
      return [[CX + RING, REST - s], [CX + RING, LOW - s], [CX + Math.cos(a) * RING, TOP - Math.sin(a) * RING], [CX - RING, TOP + s], [CX - Math.cos(a) * RING, LOW + Math.sin(a) * RING], [CX + RING, LOW - s], [CX + Math.cos(a) * RING, TOP - Math.sin(a) * RING]][i];
    };
    const len = (x, y) => Math.sqrt(x * x + y * y);
    const bounce = (b, nx, ny, e) => { const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; } };
    const post = (b, x, y, r, e) => { const dx = b.x - x, dy = b.y - y, q = dx * dx + dy * dy; if (q >= (R + r) * (R + r)) return false; const d = Math.sqrt(q) || 1; b.x = x + dx / d * (R + r); b.y = y + dy / d * (R + r); bounce(b, dx / d, dy / d, e); return true; };
    const wall = (b, x1, y1, x2, y2, e) => { const dx = x2 - x1, dy = y2 - y1, u = clamp(((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy), 0, 1); post(b, x1 + u * dx, y1 + u * dy, 1.5, e); };
    const aim = p => { let u = p > .98 ? rnd(.5, 1) : clamp((p - .06) / .92 + rnd(-WOBBLE, WOBBLE), 0, .999); const i = AIM.findIndex(([, w]) => (u -= w) < 0); return i < 0 ? AIM.length - 1 : i; }; // 拉到底就控制不住，會落在左半邊任一個洞
    // 先在背後試打一次，記下整條路線；碰到別顆彈珠要去的洞、或沒有進洞就作廢，傳回 null
    const trial = (p, goal) => {
      const pullTo = HOLES[goal][2] === 200 ? 130 : 70; // 200 分的洞最難進，偏多一點
      const a = (56 + 66 * p + rnd(-9, 9)) * Math.PI / 180, r = IN - R - 2, v = 60 + 150 * p + rnd(-25, 25), h = 1 / 240, [gx, gy] = HOLES[goal], path = [], hits = [];
      const b = { x: CX + Math.cos(a) * r, y: TOP - Math.sin(a) * r, vx: -Math.sin(a) * v, vy: -Math.cos(a) * v + 30 }; let ox = 0, oy = 0, rest = 0;
      const sitting = balls.filter(q => q.in), going = balls.filter(q => !q.in && q.hole);
      for (let n = 0; n < 1440; n++) {
        if (n % 2 === 0) path.push([b.x, b.y]);
        b.vy += G * h; if (b.y < gy) b.vx += clamp((gx - b.x) * 2, -pullTo, pullTo) * h; b.x += b.vx * h; b.y += b.vy * h; // 檯面微微偏向目標，力道才控制得住
        const cy = clamp(b.y, TOP, LOW), dx = b.x - CX, dy = b.y - cy, d = len(dx, dy); // 內圈的牆
        if (d > IN - R) { b.x = CX + dx / d * (IN - R); b.y = cy + dy / d * (IN - R); bounce(b, -dx / d, -dy / d, .4); }
        for (let i = 0; i < PINS.length; i++) if (post(b, PINS[i][0], PINS[i][1], 2.6, .52)) { hits.push([n * h, i]); b.vx += rnd(-14, 14); }
        for (const w of ROOFS) wall(b, ...w, .4);
        for (const w of FLAPS) wall(b, ...w, .5);
        for (const w of SLOPES) wall(b, ...w, .25);
        for (const q of sitting) post(b, q.x, q.y, R, .4); // 洞裡已經有彈珠：碰到會彈開
        if (going.some(q => len(b.x - q.hole[0], b.y - q.hole[1]) < 2 * R)) return null;
        const speed = len(b.vx, b.vy), i = HOLES.findIndex(([x, y], k) => len(b.x - x, b.y - y) < (k === goal ? 14 : 12) && speed < (k === goal ? 540 : 230) && !sitting.some(q => q.hole === HOLES[k])); // 太快的彈珠會從洞口滾過去
        if (i >= 0) return { a, path, hits, hole: HOLES[i], miss: Math.abs(AIM.findIndex(([k]) => k === i) - AIM.findIndex(([k]) => k === goal)) };
        if (b.y > 412) return null;
        rest += h; if (len(b.x - ox, b.y - oy) > 6) { ox = b.x; oy = b.y; rest = 0; } else if (rest > .35) { b.vx = rnd(-150, 150); b.vy = -120; rest = 0; } // 萬一停住，輕輕彈開
      }
      return null;
    };
    const search = (b, ms) => { // 利用繞圈的時間找一條會進目標洞的路線；找不到就用最接近的
      const end = performance.now() + ms;
      do { if (b.best && !b.best.miss) return; const t = trial(b.p, b.goal); if (t && (!b.best || t.miss < b.best.miss)) b.best = t; } while (performance.now() < end);
    };
    const shoot = p => { // 力道決定彈珠繞多快、從頂端的右邊（輕）還是左邊（重）進場，以及落到哪個洞
      const free = i => !balls.some(q => q.hole === HOLES[AIM[i][0]]), want = aim(p); let k = want;
      for (let d = 1; !free(k) && d < AIM.length; d++) k = [want - d, want + d].sort(() => Math.random() - .5).find(i => i >= 0 && i < AIM.length && free(i) && HOLES[AIM[i][0]][2] < 100) ?? want; // 已經有彈珠就改到隔壁的洞（100 和 200 分要自己瞄準，不會白送）
      ready = false; left--; kick = .12; pulls.push(p);
      balls.push({ x: CX + RING, y: REST, s: 0, p, goal: AIM[k][0], best: null, t: 0 });
    };
    const lap = (b, dt) => {
      b.s += (1750 + 450 * b.p) * dt;
      if (!b.hole) {
        search(b, 4);
        if (b.s > LAP + (40 + 66 * b.p) * Math.PI / 180 * RING - 70) { while (!b.best) search(b, 4); b.hole = b.best.hole; b.stop = LAP + b.best.a * RING; }
      }
      if (!b.hole || b.s < b.stop) { [b.x, b.y] = track(b.s); const k = b.hole ? clamp((b.stop - b.s) / 70, 0, 1) : 1, r = (RING - (1 - k) * (RING - IN + R + 2)) / RING; if (k < 1) { b.x = CX + (b.x - CX) * r; b.y = TOP + (b.y - TOP) * r; } return; }
      b.s = null; ready = left > 0; [b.x, b.y] = b.best.path[0];
    };
    const roll = (b, dt) => { // 照著找好的路線滾
      const { path, hits, hole: [x, y, n] } = b.best; b.t = Math.max(0, b.t + dt); while (hits.length && hits[0][0] <= b.t) pinHit[hits.shift()[1]] = .15;
      const i = Math.floor(b.t * 120), k = b.t * 120 - i;
      if (i < path.length - 1) { b.x = path[i][0] + (path[i + 1][0] - path[i][0]) * k; b.y = path[i][1] + (path[i + 1][1] - path[i][1]) * k; return; }
      b.in = true; b.x = x; b.y = y; g.score += n; g.pop(x, y - 26, `+${n}`, n >= 100 ? '#ffe36b' : '#fff');
    };
    return {
      balls, shoot, get ready() { return ready; },
      step(dt) {
        kick = Math.max(0, kick - dt); PINS.forEach((_, i) => pinHit[i] -= dt);
        if (g.keys[' '] && from === 'key') pull = Math.min(1, pull + dt * 1.1); // 電腦上可以按住空白鍵蓄力
        for (const b of balls) {
          if (b.in) continue; if (b.s !== null) { lap(b, dt); continue; }
          roll(b, dt);
        }
        // 時間到還在滾的彈珠讓它落定、算進分數；落定後時間停住，按「下一步」才結束這一局
        if (g.left <= dt) { over = true; pull = 0; } if (!left) over = over || balls.every(b => b.in);
        if (over) { ready = false; if (g.left <= dt) g.left = .001; if (balls.every(b => b.in)) { wait = Math.max(0, wait) + dt; if (g.left > .001) g.left += dt; } }
      },
      get waiting() { return wait > .3; },
      down(x, y) { if (wait > .3 && (g.keys[' '] || Math.abs(x - 180) < 90 && y > NEXT[1] - 8)) g.done = true; if (over) return; from = g.keys[' '] ? 'key' : y; pull = 0; },
      move(x, y) { if (!over && typeof from === 'number') pull = clamp((y - from) / PULL, 0, 1); },
      up() { if (!over && from !== null && ready && pull > .06) shoot(pull); from = null; pull = 0; },
      draw(c) {
        c.fillStyle = grad(c, 0, H, '#a8592b', '#7d3f1c'); c.fillRect(0, 0, W, H); box(c, 3, 3, 354, 474, 12, '#2456a6'); // 木框和藍色底板
        const oval = r => { c.beginPath(); c.arc(CX, TOP, r, Math.PI, 0); c.arc(CX, LOW, r, 0, Math.PI); c.closePath(); };
        oval(172); c.fillStyle = '#163a75'; c.fill(); box(c, 326, LOW, 26, H, 0, '#163a75'); // 外圈軌道和發射道
        oval(172); c.strokeStyle = '#dfe6ee'; c.lineWidth = 2.5; c.stroke(); box(c, 327, LOW, 24, 110, 0, '#163a75'); line(c, [[352, LOW], [352, H]], '#dfe6ee', 2.5); line(c, [[326, 392], [326, H]], '#dfe6ee', 2.5);
        oval(IN); c.fillStyle = grad(c, 36, 446, '#f0d27c', '#c99a3a'); c.fill(); c.save(); c.clip(); c.fillStyle = '#7d4a20'; c.beginPath(); c.moveTo(20, 308.5); c.lineTo(180, 431); c.lineTo(340, 308.5); c.lineTo(340, H); c.lineTo(20, H); c.fill(); c.restore();
        oval(IN); c.strokeStyle = '#f7ecd0'; c.lineWidth = 4; c.stroke(); for (const w of [...SLOPES, ...FLAPS]) line(c, [w.slice(0, 2), w.slice(2)], '#f7ecd0', 4);
        c.strokeStyle = '#e2b84f'; c.lineWidth = 4; c.setLineDash([5, 5]); c.beginPath(); c.arc(CX, TOP, IN, Math.PI * 1.27, Math.PI * 1.73); c.stroke(); c.setLineDash([]); // 頂端的入口，只能進不能出
        for (const [x, y, n, side] of HOLES) { disc(c, x, y, 15.5, '#8a6420'); disc(c, x, y + 1, 14, '#3b2614'); if (wait >= 0 && balls.some(b => b.hole[0] === x && b.hole[1] === y)) { c.strokeStyle = '#ff3b2e'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 18, 0, 7); c.stroke(); } if (!side || side === 1) tag(c, x, y + (side ? -25 : 25), n, n >= 100); }
        for (const [x, y, n, side] of HOLES) if (side > 1) tag(c, x + (side === 2 ? -6 : 6), y + 27, n);
        const nail = (x, y, lit) => { disc(c, x + 1.5, y + 2, 3, '#0003'); disc(c, x, y, lit ? 4.4 : 3.2, '#8a6a1c'); disc(c, x - .5, y - .5, lit ? 3.4 : 2.2, '#fffbe6'); };
        for (const [x1, y1, x2, y2] of ROOFS) for (let i = 0; i < 5; i++) nail(x1 + (x2 - x1) * i / 4, y1 + (y2 - y1) * i / 4);
        PINS.forEach(([x, y], i) => nail(x, y, pinHit[i] > 0));
        // 拉桿
        const d = ready ? pull * 36 : 0, top = REST + R + d - (kick > 0 ? 10 : 0); box(c, 334, top, 10, 90, 3, '#c9ced6'); box(c, 328, top, 22, 6, 3, '#e8ecf0');
        for (let i = 0; i < 4; i++) line(c, [[330, top + 10 + i * (46 - d) / 4], [348, top + 14 + i * (46 - d) / 4]], '#8f97a3', 3);
        if (ready && left > 0) at(c, CX + RING, REST + d, R / 20, marble);
        if (ready && pull > 0) { box(c, 309, 416, 11, 56, 4, '#0007'); const h = 52 * pull; box(c, 311, 470 - h, 7, h, 2, pull > .8 ? '#ff6b4a' : '#ffe36b'); }
        for (const p of pulls) box(c, 306, 469 - 52 * p, 17, 2.5, 1, '#fff'); // 前幾顆用的力道，方便調整
        if (!over && (pull > 0 || pulls.length)) { words(c, '力道', 30, 430, 15, '#ffe9c4', 700); words(c, Math.round((ready && pull > 0 ? pull : pulls.at(-1) ?? 0) * 100), 30, 453, 24, '#fff', 900); }
        for (const b of balls) {
          if (b.s) for (let i = 7; i; i--) { const [x, y] = track(Math.max(0, b.s - i * 13)); disc(c, x, y, R * (1 - i * .09), `rgba(255,255,255,${.4 - i * .05})`); } // 繞圈時的殘影
          at(c, b.x, b.y, R / 20 * (b.in ? .95 : 1), marble);
        }
        for (let i = 0; i < left - (ready ? 1 : 0); i++) at(c, 342 - (i % 2) * 21, 18, .42, marble); // 還沒打的彈珠
        if (wait >= 0) { // 結束：上方外圈顯示總分，下方外圈是「下一步」
          box(c, 110, 7, 140, 30, 15, '#17324a'); words(c, `總分 ${g.score} 分`, 180, 23, 19, '#ffe36b', 900);
          const [, kind, n] = PRIZES.find(([min]) => g.score >= min) || [], t = n ? wait - .5 : 0, SHOW = 2.6; // 先讓玩家看到落點，0.5 秒後跳出獎品，再縮到右上角，不擋住檯面
          if (t > 0 && t < SHOW) { const k = t < .35 ? 1 + 2.7 * (t / .35 - 1) ** 3 + 1.7 * (t / .35 - 1) ** 2 : clamp((SHOW - t) / .25, 0, 1); at(c, 180 + 142 * (t > 1 ? 1 - k : 0), 225 - 188 * (t > 1 ? 1 - k : 0), Math.max(.12, k), c => { // 彈出時稍微衝過頭再彈回來
            for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * .5; c.fillStyle = '#ffe36bcc'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 158, a, a + .26); c.fill(); }
            box(c, -118, -126, 236, 256, 24, '#c9382c'); box(c, -112, -120, 224, 244, 19, '#fffaf0'); at(c, 0, -28, 1.05, c => PRIZE_ART[kind](c, n));
            words(c, '恭喜獲得', 0, 74, 17, '#8a5a3c', 700); words(c, `${kind} ${n} ${PRIZE_UNIT[kind]}`, 0, 101, 27, '#b3261e', 900);
          }); } else if (t >= SHOW) { disc(c, 322, 37, 27, '#fffaf0'); at(c, 322, 37, .27, c => PRIZE_ART[kind](c, n)); }
          const [x, y, w, h] = NEXT; box(c, x, y + 2, w, h, 18, '#8e211a'); box(c, x, y, w, h - 2, 18, '#c9382c'); words(c, '下一步', 172, y + 18, 20, '#fff', 900); line(c, [[212, y + 11], [220, y + 18], [212, y + 25]], '#fff', 4);
        }
        if (!balls.length && !pull && !over) { box(c, 81, 330, 198, 36, 18, '#17324af0'); words(c, '往下拉，放開發射', 180, 349, 18, '#fff', 900); line(c, [[300, 372], [300, 404]], '#fff', 5); line(c, [[291, 394], [300, 405], [309, 394]], '#fff', 5); }
      }
    };
  }
});
}
