// 打蜈蚣：手指左右拖，小妤跟著走並一直噴水，把彎彎曲曲爬下來的蜈蚣一節一節打掉
{
const COCOA = '#54291c';
const ROW = 28, TOP = 74, LAST = 9, GAP = 21, L = 17, R = W - 17; // 每一行的高度、第一行的位置、最下面一行、每節的距離、左右邊界
const FIRE = .2, WATER = 620, WALK = 520, PLAYER = 412, MUZZLE = 341; // 兩次噴水至少隔幾秒、水的速度、小妤走路的速度、她的位置、水槍口的高度
const WAVES = [{ n: 8, v: 135 }, { n: 9, v: 160 }, { n: 10, v: 185 }]; // 每一隻蜈蚣的節數和速度，打光一隻就來下一隻
const NEXT = [105, 300, 150, 40];
const TONES = [['#ee6a4d', '#ff9f80'], ['#f4a93c', '#ffd27f']];
const flower = (c, x, y, s, f) => at(c, x, y, s, k => { for (const [r, col] of [[6.2, COCOA], [4.8, f]]) for (let i = 0; i < 6; i++) disc(k, Math.cos(i * 1.047) * 7, Math.sin(i * 1.047) * 7, r, col); disc(k, 0, 0, 4.8, '#ffc72e'); });
const cabbage = (c, x, y, hp = 2, shake = 0) => at(c, x + Math.sin(shake * 60) * shake * 12, y, hp > 1 ? 1 : .78, k => {
  disc(k, 0, 9, 15, '#3b20104a', 5); disc(k, 0, 0, 15.5, COCOA, 14.5);
  for (const d of [-1, 1]) { disc(k, d * 6.5, 1.5, 7.2, '#4f9f4d', 11); disc(k, d * 5.5, 0, 5.6, '#7cc265', 10); }
  disc(k, 0, 0, 8.2, '#b9e08b', 10); line(k, [[0, 8], [0, -7]], '#eaf6c8', 2); line(k, [[-4.5, -3], [0, 2], [4.5, -3]], '#eaf6c8', 1.6);
});
const joint = (c, x, y, i, t, ang) => at(c, x, y, 1, k => { // 一節身體，兩邊各一隻腳
  for (const d of [-1, 1]) { const w = Math.sin(t * 16 - i * 1.1) * 4 * d; line(k, [[0, d * 9], [w, d * 17]], COCOA, 4.5); }
  const [f, hi] = TONES[i % 2]; disc(k, 0, 0, 13, COCOA); disc(k, 0, 0, 11, f); k.rotate(-ang); disc(k, -3, -4.500, 4.5, hi, 3);
}, ang);
const skull = (c, x, y, t, dir) => at(c, x, y, 1, k => { // 蜈蚣的頭：兩根觸角、大眼睛
  for (const d of [-1, 1]) { const q = Math.sin(t * 9 + d) * 2; line(k, [[d * 5, -11], [d * 9 + q, -20]], COCOA, 3); disc(k, d * 9 + q, -21, 3.4, COCOA); disc(k, d * 9 + q, -21, 2, '#ffd24a'); }
  disc(k, 0, 0, 16, COCOA); disc(k, 0, 0, 14, '#d8443a'); disc(k, -5, -8, 5, '#f58673', 2.6);
  for (const d of [-1, 1]) { disc(k, d * 5.6 + dir * 2, -1, 5, '#fff', 5.6); disc(k, d * 5.6 + dir * 3.4, -.4, 2.7, '#2b150e', 3.2); disc(k, d * 5.6 + dir * 3.4 - .8, -1.6, 1, '#fff'); }
  Girl.curve(k, `M${dir * 2 - 4} 7Q${dir * 2} 10.5 ${dir * 2 + 4} 7`, COCOA, 2);
});
const gun = c => { // 水槍，原點在槍口
  box(c, -9, 6, 18, 48, 6, COCOA); box(c, -6.500, 8.500, 13, 44, 4, '#3f9bd6'); box(c, -4.500, 11, 3.5, 38, 1.7, '#a9dcf2'); box(c, -6, -2, 12, 13, 4, COCOA); box(c, -3.800, 0, 7.6, 9, 2.5, '#ffc72e');
};
defineGame({
  id: 'bugs', name: '打蜈蚣', how: '手指按住畫面左右拖，小妤會跟著走，一直噴水。把爬下來的蜈蚣一節一節打掉！', time: 15, full: 13, unit: ' 節',
  say: s => s ? `打掉 ${s} 節蜈蚣` : '一節都沒打到，蜈蚣好開心',
  icon(c) {
    box(c, 4, 4, 92, 92, 18, '#c08a56'); for (const y of [30, 56]) box(c, 4, y, 92, 5, 0, '#a87242');
    [[80, 25], [60, 25], [40, 25], [24, 38], [34, 55]].forEach(([x, y], i) => joint(c, x, y, i, i, i === 3 ? 1.57 : 0)); skull(c, 56, 56, 0, 1);
    for (const y of [76, 88]) { disc(c, 56, y, 5, COCOA, 6); disc(c, 56, y, 3.6, '#8fdcff', 4.6); }
  },
  make(g) {
    const rowY = r => TOP + r * ROW, plants = [], bugs = [], drops = [], bits = [], blooms = [];
    // 高麗菜：每兩行放一到兩顆，同一行的分在左右兩邊
    for (const r of shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 5)) plants.push({ x: rnd(65, W - 65), y: rowY(r), r, hp: 2, shake: 0 });
    let t = 0, px = 180, aim = 180, held = false, cool = 0, press = 0, shot = false, wave = 0, rest = 0, step = 0, move = 0, over = false, wait = 0, keyed = false, cheer = 0;
    const hatch = (x, dir) => { const { n, v } = WAVES[Math.min(wave, WAVES.length - 1)]; wave++; const b = { x, y: rowY(0), dir, vd: 1, to: null, s: 0, n, v, i0: 0, path: [] }; b.path.push({ s: -400, x: x - dir * 400, y: b.y, dir, vd: 1 }); mark(b); bugs.push(b); };
    const mark = b => b.path.push({ s: b.s, x: b.x, y: b.y, dir: b.dir, vd: b.vd });
    const spot = (b, d) => { // 從頭往回 d 遠的位置：身體照著頭走過的路走
      const s = b.s - d, p = b.path; let i = p.length - 1; while (i > 0 && p[i - 1].s > s) i--; const q = p[i], o = p[i - 1] || q, k = q.s > o.s ? clamp((s - o.s) / (q.s - o.s), 0, 1) : 1;
      return { s, x: o.x + (q.x - o.x) * k, y: o.y + (q.y - o.y) * k, dir: q.dir, vd: q.vd, i, ang: Math.atan2(q.y - o.y, q.x - o.x) };
    };
    const turn = b => { const r = Math.round((b.y - TOP) / ROW); if (r >= LAST) b.vd = -1; else if (r <= 0) b.vd = 1; b.to = rowY(r + b.vd); b.dir = -b.dir; }; // 碰到牆或高麗菜：換到下一行往回走，到最下面就往上爬
    const crawl = (b, dist) => {
      for (let k = 0; dist > 0 && k < 6; k++) {
        if (b.to !== null) { const m = Math.min(dist, Math.abs(b.to - b.y)); b.y += Math.sign(b.to - b.y) * m; b.s += m; dist -= m; if (Math.abs(b.to - b.y) < .01) { b.y = b.to; b.to = null; } mark(b); continue; }
        const wall = b.dir > 0 ? R : L; let room = Math.max(0, (wall - b.x) * b.dir);
        for (const p of plants) { const a = (p.x - b.x) * b.dir; if (Math.abs(p.y - b.y) < 4 && a > 12 && a - 27 < room) room = Math.max(0, a - 27); }
        const m = Math.min(dist, room); b.x += b.dir * m; b.s += m; dist -= m; mark(b); if (m >= room) turn(b);
      }
      while (b.path.length > 2 && b.path[1].s < b.s - b.n * GAP - 20) b.path.shift();
    };
    const hit = (b, i, q) => { // 打掉第 i 節：前面照走，後面那一段長出新的頭，掉頭往下
      g.score++; blooms.push({ x: q.x, y: q.y, t: 2.6, f: pick(['#fff', '#ffc9d6', '#ffe9a8']) });
      for (let k = 0; k < 8; k++) bits.push({ x: q.x, y: q.y, vx: rnd(-130, 130), vy: rnd(-150, 60), t: .5, f: k % 2 ? '#8fdcff' : TONES[k % 4 ? 0 : 1][0] });
      const left = b.n - i - 1;
      if (left > 0) {
        const p = spot(b, (i + 1) * GAP), z = { x: p.x, y: p.y, dir: p.dir, vd: p.vd, to: null, s: p.s, n: left, v: b.v, i0: b.i0 + i + 1, path: b.path.slice(0, p.i) }; if (!z.path.length) z.path.push(b.path[0]); mark(z);
        const r = (p.y - TOP) / ROW; if (Math.abs(r - Math.round(r)) > .02) z.to = rowY(clamp(p.vd > 0 ? Math.ceil(r) : Math.floor(r), 0, LAST)); else if (p.x > L && p.x < R) turn(z);
        bugs.push(z);
      }
      if (i) b.n = i; else bugs.splice(bugs.indexOf(b), 1);
      if (!bugs.length) { rest = .35; cheer = 1; g.pop(180, 190, '整隻打光了！', '#ffe36b'); }
    };
    const fly = (d, h) => {
      d.y -= WATER * h; if (d.y < 48) return true;
      for (const p of plants) if (Math.hypot(p.x - d.x, p.y - d.y) < 19) { p.shake = .25; if (--p.hp <= 0) plants.splice(plants.indexOf(p), 1); for (let k = 0; k < 5; k++) bits.push({ x: d.x, y: d.y, vx: rnd(-90, 90), vy: rnd(-90, 40), t: .4, f: p.hp > 0 ? '#8fdcff' : '#7cc265' }); return true; }
      for (const b of bugs) for (let i = 0; i < b.n; i++) { const q = spot(b, i * GAP); if (q.x > -6 && q.x < W + 6 && Math.hypot(q.x - d.x, q.y - d.y) < (i ? 15 : 18)) { hit(b, i, q); return true; } }
      return false;
    };
    const tick = h => { // 按住就一直噴；只點一下會走過去噴一次
      const left = g.keys.ArrowLeft, right = g.keys.ArrowRight, on = held || left || right || g.keys[' ']; // 鍵盤：左右鍵走路，空白鍵站著噴
      if (left) aim = px - 60; else if (right) aim = px + 60; else if (!held && !shot) aim = px; aim = clamp(aim, 22, W - 22);
      const go = clamp(aim - px, -WALK * h, WALK * h); px += go; move = Math.abs(go) > .3 ? .12 : move - h; if (move > 0) step += h * 16;
      cool -= h; press = on ? press + h : 0; if ((press > .12 || shot && Math.abs(aim - px) < 4) && cool <= 0 && !drops.length) { shot = false; // 一次只有一滴水：打中了馬上能再噴，落空要等水飛走，所以瞄準比亂噴有用
        cool = FIRE; drops.push({ x: px, y: MUZZLE }); }
      for (const b of bugs) crawl(b, b.v * h);
      for (let i = drops.length - 1; i >= 0; i--) if (fly(drops[i], h)) drops.splice(i, 1);
      if (!bugs.length) { rest -= h; if (rest <= 0) { const d = pick([-1, 1]); hatch(d > 0 ? -10 : W + 10, d); } }
    };
    const first = pick([-1, 1]); hatch(180 - first * 40, first);
    return {
      bugs, plants, drops, spot, GAP, get px() { return px; }, get over() { return over; }, NEXT,
      step(raw) {
        const dt = Math.max(0, raw); t += dt; cheer -= dt; // 真的手機上第一格可能是負的
        for (const list of [bits, blooms]) { for (const b of list) { b.t -= dt; if (b.vx !== undefined) { b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } } for (let i = list.length - 1; i >= 0; i--) if (list[i].t <= 0) list.splice(i, 1); }
        for (const p of plants) p.shake = Math.max(0, p.shake - dt);
        if (over) { wait += dt; g.left = Math.max(.001, g.left + (g.left > .001 ? raw : 0)); const k = g.keys[' '] || g.keys.Enter; if (wait > .8 && k && !keyed) g.done = true; keyed = k; return; } // 結束後畫面停住，按「下一步」才結束這一局
        const n = Math.ceil(dt / .012); for (let i = 0; i < n; i++) tick(dt / n);
        if (g.left <= .02) { over = true; wait = 0; g.left = .001; held = false; keyed = true; drops.length = 0; }
      },
      down(x, y) { if (over) { if (wait > .8 && Math.abs(x - 180) < 90 && y > NEXT[1] - 12 && y < NEXT[1] + 60) g.done = true; return; } held = shot = true; aim = x; },
      move(x) { if (held) aim = x; },
      up() { held = false; },
      draw(c) {
        // 菜園：竹籬笆、一行一行的土、下面的草地
        c.fillStyle = '#c4905c'; c.fillRect(0, 0, W, H);
        for (let r = 0; r <= LAST; r++) { const y = rowY(r) + 14; c.fillStyle = r % 2 ? '#c89561' : '#bf8a55'; c.fillRect(0, y - ROW, W, ROW); for (let i = 0; i < 7; i++) disc(c, (i * 53 + r * 47) % W, y - 6 - (i * 7 + r * 3) % 17, i % 3 ? 2 : 3.2, i % 2 ? '#a87446' : '#d8ab79', i % 3 ? 1.4 : 2); }
        c.fillStyle = grad(c, 0, 52, '#8fd0f0', '#dff1e4'); c.fillRect(0, 0, W, 46);
        for (const y of [17, 34]) { box(c, 0, y - 3.500, W, 8, 0, COCOA); box(c, 0, y - 1.5, W, 4, 0, '#e6c06f'); } for (let x = 9; x < W; x += 38) { box(c, x - 6, 3, 13, 49, 5, COCOA); box(c, x - 4, 5, 9, 45, 3.5, '#d9ab55'); box(c, x - 2.500, 7, 2.5, 41, 1.2, '#f4dc9a'); }
        c.fillStyle = grad(c, 356, H, '#79b85c', '#4d9147'); c.beginPath(); c.moveTo(0, H); c.lineTo(0, 358); for (let x = 0; x <= W; x += 12) c.quadraticCurveTo(x + 6, 347, x + 12, 358); c.lineTo(W, H); c.fill();
        for (const [x, y] of [[34, 392], [322, 380], [92, 446], [276, 452]]) flower(c, x, y, .5, '#fff');
        for (const b of blooms) flower(c, b.x, b.y, .85 * clamp(b.t * 3, 0, 1) * clamp((2.6 - b.t) * 8 + .3, 0, 1), b.f);
        for (const p of plants) cabbage(c, p.x, p.y, p.hp, p.shake);
        for (const b of bugs) { for (let i = b.n - 1; i > 0; i--) { const q = spot(b, i * GAP); joint(c, q.x, q.y, b.i0 + i, t, q.ang); } skull(c, b.x, b.y, t, b.to === null ? b.dir : 0); }
        for (const d of drops) { disc(c, d.x, d.y + 9, 4, '#8fdcff88', 9); disc(c, d.x, d.y, 7, COCOA, 9); disc(c, d.x, d.y, 5.2, '#6cc9f5', 7.2); disc(c, d.x - 1.5, d.y - 2.5, 1.6, '#fff', 2.4); }
        for (const b of bits) disc(c, b.x, b.y, 4.5 * Math.min(1, b.t * 4), b.f);
        disc(c, px, PLAYER + 43, 27, '#1f4a2566', 6);
        if (over) at(c, px, PLAYER, 1, k => S.girl(k, { smile: g.score > 0, raise: g.score > 0 && px < 290 ? 1 : 0, t })); // 結束時轉過來
        else { const kick = cool > FIRE - .07 ? 3 : 0; at(c, px, MUZZLE + kick, 1, gun); at(c, px, PLAYER, 1, k => S.girl(k, { back: true, step: move > 0 ? step : 0, hands: [[-34, 338], [34, 338]], t })); }
        if (!over && g.left > g.time - 3) { const a = px < 180 ? 272 : 88; box(c, a - 78, 440, 156, 30, 15, '#17324acc'); words(c, '按住左右拖，一直噴水', a, 456, 14, '#fff'); }
        if (over) { const [a, b, w, h] = NEXT; box(c, 72, 232, 216, 52, 26, '#17324ae6'); words(c, g.score ? `打掉 ${g.score} 節蜈蚣` : '時間到', 180, 259, 22, '#ffe36b', 900); box(c, a, b + 3, w, h, 20, '#8e211a'); box(c, a, b, w, h - 1, 20, '#c9382c'); words(c, '下一步', 172, b + 20, 20, '#fff', 900); line(c, [[212, b + 13], [220, b + 20], [212, b + 27]], '#fff', 4); }
      }
    };
  }
});
}
