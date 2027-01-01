// 補橋過路：上下兩條路各有兩個缺口，小動物一直往前走；點缺口，小妤就爬梯子過去用木板補上，讓牠們走過去
{
// 可以調整的數字：ROAD 兩條路的高度、GAP 缺口的中心、HALF 缺口的一半寬、SPEED 一開始和最後的走路速度、REST 兩個缺口之間留給玩家換位置的秒數（一開始、最後）
const BRIDGE = { ROAD: [142, 306], GAP: [88, 272], HALF: 27, SPEED: [74, 110], REST: [.65, .45] };
const INKB = '#54291c', WATER = 428;
// 小動物：臉朝右，腳底在原點，高約 44；w 是走路的擺動
const feet = (c, xs, w, col, h = 9) => xs.forEach((x, i) => line(c, [[x, -h], [x + Math.sin(w + i * Math.PI) * 5, -2]], col, 5));
const eye = (c, x, y) => { disc(c, x, y, 2.9, '#3b1f15', 3.5); disc(c, x + .9, y - 1.2, 1.1, '#fff'); };
const PETS = [
  (c, w) => { // 小雞
    feet(c, [-5, 5], w, '#e58a2c'); disc(c, 0, -21, 16.5, INKB, 16); disc(c, 0, -21, 14.5, '#ffd84d', 14); line(c, [[-1, -36], [2, -41]], INKB, 3);
    c.fillStyle = '#f08a2c'; c.beginPath(); c.moveTo(12, -26); c.lineTo(22, -21); c.lineTo(12, -17); c.fill(); disc(c, -5, -18, 7, '#f2b92f', 5); eye(c, 7, -26); disc(c, 6, -18, 2.8, '#ff8f8099', 2);
  },
  (c, w) => { // 小羊
    feet(c, [-11, -4, 5, 11], w, INKB, 11); for (const [r, f] of [[9.5, INKB], [7.7, '#fffaf0']]) for (let i = 0; i < 8; i++) disc(c, -3 + Math.cos(i * .785) * 11, -21 + Math.sin(i * .785) * 7, r, f); disc(c, -3, -21, 13, '#fffaf0', 9);
    disc(c, 14, -28, 9.5, INKB, 11); disc(c, 14, -28, 7.7, '#f2cfae', 9.2); disc(c, 5, -29, 5, '#d9a583', 3); for (const x of [8, 13, 18]) disc(c, x, -37, 4.6, '#fffaf0'); eye(c, 16, -28);
  },
  (c, w) => { // 小豬
    feet(c, [-11, -4, 5, 11], w, '#c96f7c', 10); disc(c, -1, -20, 19, INKB, 14.5); disc(c, -1, -20, 17, '#f7b3bb', 12.5); line(c, [[-18, -23], [-23, -27], [-21, -31]], '#d9808d', 3);
    c.fillStyle = '#e88f9c'; c.strokeStyle = INKB; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(2, -31); c.lineTo(6, -41); c.lineTo(12, -31); c.closePath(); c.stroke(); c.fill(); disc(c, 17, -20, 5.5, INKB, 7); disc(c, 17, -20, 4, '#ee8d9b', 5.5); disc(c, 18, -22, 1, INKB); disc(c, 18, -18, 1, INKB); eye(c, 9, -25);
  },
  (c, w) => { // 小鴨
    feet(c, [-5, 4], w, '#e58a2c', 8); c.fillStyle = INKB; c.beginPath(); c.moveTo(-10, -24); c.lineTo(-24, -26); c.lineTo(-12, -9); c.fill(); disc(c, -2, -15, 15, INKB, 11); disc(c, -2, -15, 13.2, '#fff', 9.2); disc(c, 7, -31, 10.5, INKB); disc(c, 7, -31, 8.7, '#fff'); disc(c, 5, -22, 6, '#fff');
    box(c, 13, -32, 13, 7, 3.5, '#f08a2c'); disc(c, -5, -15, 7, '#cfe3ee', 4.5); eye(c, 9, -34);
  }
];
const plank = (c, x, y, w = 74) => { box(c, x - w / 2 - 2, y - 2, w + 4, 15, 5, INKB); box(c, x - w / 2, y, w, 11, 4, '#e0a65c'); line(c, [[x - w / 2 + 8, y + 4], [x + w / 2 - 20, y + 4]], '#f4ca8a', 2.5); line(c, [[x - w / 2 + 22, y + 8], [x + w / 2 - 8, y + 8]], '#b97c3a', 1.8); };
const holder = (c, t, glad) => { // 雙手把木板舉過頭的小妤；座標和 girl.js 的身體一樣（腳底 445），木板在 y 232
  for (const d of [-1, 1]) Girl.limb(c, [d * 18, 368], [d * 62, 334], [d * 66, 246]);
  at(c, 0, 305, 1.08, k => Girl.hairBack(k, t)); Girl.legs(c); Girl.body(c);
  for (const d of [-1, 1]) { disc(c, d * 20, 368, 8.5, INKB, 8); disc(c, d * 20, 368, 7, Girl.BLOUSE, 6.5); Girl.limb(c, [d * 73, 300], [d * 72, 275], [d * 66, 246]); }
  at(c, 0, 305, 1.08, k => Girl.face(k, 0, glad));
};
defineGame({
  id: 'bridge', name: '補橋過路', how: '小動物快走到哪個缺口，就點那個缺口，小妤會舉木板去補，讓牠們平安走過去。', time: 15, full: 11, unit: ' 次',
  say: s => `平安走過 ${s} 個缺口`,
  icon(c) {
    box(c, 4, 4, 92, 92, 18, '#9fd6ee'); for (const x of [4, 72]) { box(c, x, 48, 24, 20, 3, '#a9764a'); box(c, x, 46, 24, 8, 3, '#6cb35c'); }
    box(c, 4, 82, 92, 14, 6, '#4fa9de'); at(c, 50, 74, .36, k => { k.translate(0, -360); holder(k, 0, true); }); plank(c, 50, 47, 50); at(c, 50, 47, .95, k => PETS[0](k, 1));
  },
  make(g) {
    const { ROAD, GAP, HALF, SPEED, REST } = BRIDGE, CORE = HALF - 9, dirs = shuffle([1, -1]), pets = [], rings = [];
    let t = 0, gone = 0, slot = 0, gx = GAP[0], gy = ROAD[0], glad = 0;
    const key = (row, col) => row * 2 + col, colAt = (row, n) => dirs[row] > 0 ? n : 1 - n; // 缺口編號：0 左上、1 右上、2 左下、3 右下；n 是先遇到的還是後遇到的
    const speed = q => SPEED[0] + (SPEED[1] - SPEED[0]) * clamp(q / g.time, 0, 1);
    { // 先排好整局的小動物。大家速度一樣，所以只要排出發的先後，就能保證不會有兩個缺口同時要補
      const total = (SPEED[0] + SPEED[1]) / 2 * g.time, events = []; let last = -1, row = pick([0, 1]), same = 1;
      for (let off = -45; off < total - 90; off += 4) { // off 是出發時大家已經走了多遠；輪到的那條路要等時間錯得開才放下一隻
        const p = clamp(off / total, 0, 1), need = CORE * 2 + (REST[0] + (REST[1] - REST[0]) * p) * (SPEED[0] + (SPEED[1] - SPEED[0]) * p);
        const mine = [0, 1].map(n => ({ at: off + 30 + (dirs[row] > 0 ? GAP[colAt(row, n)] : W - GAP[colAt(row, n)]), k: key(row, colAt(row, n)) }));
        if (!mine.every(m => events.every(e => Math.abs(e.at - m.at) >= (e.k === m.k ? 54 : need)))) continue;
        let kind; do kind = Math.floor(Math.random() * 4); while (kind === last); last = kind;
        events.push(...mine); pets.push({ off, row, kind, bare: 0, fall: 0, in: -1 });
        if (same < 2 && Math.random() < .3) same++; else { row = 1 - row; same = 1; } // 大多換另一條路，同一條路最多連續兩隻
      }
    }
    const where = p => { const d = gone - p.off - 30; return dirs[p.row] > 0 ? d : W - d; };
    const near = (p, more) => { const x = where(p); for (const n of [0, 1]) { const d = (GAP[n] - x) * dirs[p.row]; if (d > -CORE && d < CORE + more) return key(p.row, n); } return -1; }; // 正在哪個缺口上；more 是提早多少算「快到了」
    const aim = (x, y) => { slot = key(y < 232 ? 0 : 1, x < W / 2 ? 0 : 1); };
    return {
      pets, near, GAP, ROAD, get slot() { return slot; },
      step(dt) {
        dt = Math.max(0, dt); t += dt; gone += speed(t) * dt; glad = Math.max(0, glad - dt);
        if (g.keys.ArrowLeft) slot &= 2; if (g.keys.ArrowRight) slot |= 1; if (g.keys.ArrowUp) slot &= 1; if (g.keys.ArrowDown) slot |= 2;
        const tx = GAP[slot & 1], ty = ROAD[slot >> 1], f = Math.min(1, dt * 24); gx += (tx - gx) * f; gy += (ty - gy) * f;
        const ready = Math.hypot(tx - gx, ty - gy) < 14 ? slot : -1;
        for (const p of pets) {
          if (p.fall) { const before = p.fall; p.fall += dt; const y = ROAD[p.row] + 620 * p.fall * p.fall; if (!p.wet && y > WATER + 6) { p.wet = p.fall; rings.push({ x: p.x, t: 0 }); g.pop(p.x, WATER - 22, '撲通！', '#fff'); } continue; }
          const k = near(p, 0);
          if (k >= 0) { p.in = k; p.bare = k === ready ? 0 : p.bare + dt; if (p.bare > .1) { p.fall = .001; p.x = where(p); } } // 差一點點來不及（0.1 秒）不算
          else if (p.in >= 0) { const c = p.in; p.in = -1; p.bare = 0; g.score++; glad = .35; g.pop(GAP[c & 1], ROAD[c >> 1] - 52, '+1', '#ffe36b'); }
        }
        for (const r of rings) r.t += dt;
      },
      down: aim,
      draw(c) {
        field(c, 200);
        // 河
        c.fillStyle = grad(c, WATER, H, '#58b4e4', '#2f83c0'); c.fillRect(0, WATER, W, H); for (let i = 0; i < 10; i++) { const x = (i * 83 + t * 18) % 400 - 30, y = WATER + 10 + i % 3 * 15; line(c, [[x, y], [x + 11, y - 3], [x + 22, y]], '#ffffff70', 2.5); }
        // 柱子、梯子
        for (const x of [22, 180, 338]) { box(c, x - 9, ROAD[0] + 10, 18, WATER - ROAD[0] + 8, 4, '#6b432a'); box(c, x - 6, ROAD[0] + 10, 7, WATER - ROAD[0] + 6, 3, '#95623c'); }
        for (const x of GAP) { for (let y = ROAD[0] + 34; y < WATER + 10; y += 19) line(c, [[x - 17, y], [x + 17, y]], '#a9743f', 5); for (const d of [-1, 1]) line(c, [[x + d * 17, ROAD[0] + 22], [x + d * 17, WATER + 14]], '#8a5a2e', 6); }
        // 兩條路：草皮、泥土、石頭，缺口邊緣有點崩落
        ROAD.forEach(y => [[-10, GAP[0] - HALF], [GAP[0] + HALF, GAP[1] - HALF], [GAP[1] + HALF, W + 10]].forEach(([a, b], n) => {
          const l = n ? 7 : 0, r = n < 2 ? 7 : 0; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.lineTo(b - r * .3, y + 14); c.lineTo(b - r * 1.6, y + 21); c.lineTo(b - r * 1.9, y + 34); c.lineTo(a + l * 1.9, y + 34); c.lineTo(a + l * 1.1, y + 23); c.lineTo(a + l * .2, y + 15); c.closePath();
          c.strokeStyle = INKB; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.fillStyle = grad(c, y, y + 34, '#c28d57', '#99683b'); c.fill();
          for (let x = a + 22; x < b - 16; x += 27) disc(c, x, y + 20 + x % 3 * 3, 7, '#dcb588', 4.5); box(c, a, y - 1, b - a, 10, 4, '#63b257'); for (let x = a + 6; x < b - 3; x += 12) disc(c, x, y + 9, 5, '#63b257', 4); line(c, [[a + 4, y + 2], [b - 4, y + 2]], '#a2dc84', 3);
        }));
        // 沒有補的缺口：虛線表示可以點
        for (let k = 0; k < 4; k++) if (k !== slot) { c.setLineDash([7, 8]); line(c, [[GAP[k & 1] - HALF + 6, ROAD[k >> 1] + 5], [GAP[k & 1] + HALF - 6, ROAD[k >> 1] + 5]], '#fff8d8', 4); c.setLineDash([]); }
        // 掉下去的先畫，才不會擋住小妤；掉進河裡會套著游泳圈漂走
        for (const p of pets) if (p.fall) {
          const s = dirs[p.row]; if (!p.wet) { at(c, p.x, Math.min(WATER + 8, ROAD[p.row] + 620 * p.fall * p.fall), 1, k => { k.scale(s, 1); PETS[p.kind](k, t * 30); }, p.fall * 1.2 * s); continue; }
          const q = p.fall - p.wet; if (q > 2.2) continue; c.globalAlpha = clamp((2.2 - q) * 2, 0, 1); const x = p.x + s * q * 26, y = WATER + 22 + Math.sin(q * 6) * 2;
          at(c, x, y, .85, k => { k.scale(s, 1); PETS[p.kind](k, 0); }); box(c, x - 24, y - 15, 48, 15, 7.5, INKB); box(c, x - 22, y - 13, 44, 11, 5.5, '#fff'); for (const d of [-14, 0, 14]) box(c, x + d - 4, y - 13, 8, 11, 2, '#f0604d'); c.globalAlpha = 1;
        }
        for (const r of rings) if (r.t < .6) { c.strokeStyle = `rgba(255,255,255,${1 - r.t / .6})`; c.lineWidth = 4; c.beginPath(); c.ellipse(r.x, WATER + 14, 10 + r.t * 55, 4 + r.t * 16, 0, 0, 7); c.stroke(); }
        // 小妤和木板
        at(c, gx, gy + 11, .46, k => { k.translate(0, -244); holder(k, t, glad > 0); }); plank(c, gx, gy);
        // 走路的小動物
        for (const p of pets) {
          if (p.fall) continue; const x = where(p); if (x < -30 || x > W + 30) continue; const s = dirs[p.row], w = gone / 7 + p.off;
          at(c, x, ROAD[p.row] + 1 - Math.abs(Math.sin(w)) * 2, 1, k => { k.scale(s, 1); PETS[p.kind](k, w); });
          const k = near(p, 46); if (k >= 0 && k !== slot) { const y = ROAD[p.row] - 60 + Math.sin(t * 16) * 2; disc(c, x, y, 11, '#c9382c'); words(c, '!', x, y + 1, 17, '#fff', 900); } // 快到沒補的缺口了
        }
      }
    };
  }
});
}
