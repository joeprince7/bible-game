// 夾娃娃：夾子自己左右移動，點一下就往下夾。對得準才夾得牢，偏一點會在半路滑掉。小妤站在機台對面，隔著玻璃看裡面
defineGame({
  id: 'claw', name: '夾娃娃', how: '夾子會自己左右移動。對準娃娃時點一下畫面，夾子就往下夾。對得越準，夾得越牢！', time: 15, full: 5, unit: ' 隻', space: true,
  say: s => s ? `夾到 ${s} 隻娃娃` : '這次沒有夾到娃娃',
  icon(c) {
    box(c, 6, 4, 88, 92, 14, '#c9382c'); box(c, 14, 14, 72, 74, 8, grad(c, 14, 88, '#bfe6f5', '#fff0cf'));
    line(c, [[50, 14], [50, 26]], '#6d7884', 4); at(c, 50, 58, .95, k => S.plush(k, 'bear')); at(c, 50, 27, .62, k => S.claw(k, .35));
  },
  make(g) {
    const KINDS = ['bear', 'bunny', 'chick', 'lamb', 'whale'], SLOTS = [116, 175, 234, 293]; // 娃娃種類和四個位置
    const HOLD = 11, TOUCH = 25; // 偏差在 HOLD 以內夾得牢，TOUCH 以內會夾起來又滑掉，再遠就夾空
    const HOME = 48, LEFT = 90, RIGHT = 322, HIGH = 102, LOW = 268, SIT = 318, FLOOR = 346, HANG = 45; // 出口、夾子左右界線、夾子高低位置、娃娃中心和地板的高度、夾起來時娃娃離夾子多遠
    const NEXT = [105, 434, 150, 38];
    let t = 0, mode = 'move', clock = 0, x = HOME, y = HIGH, dir = 1, held = null, slip = false, open = 1, over = false, wait = -1, mood = 0, sad = 0, last = null;
    const kind = () => { const now = dolls.filter(d => !d.gone).map(d => d.kind); return last = pick(KINDS.filter(k => !now.includes(k) && k !== last)); };
    const dolls = [], won = [], put = slot => dolls.push({ slot, kind: kind(), x: SLOTS[slot] + rnd(-9, 9), y: SIT, v: 0, rot: rnd(-.08, .08), age: 0, state: 'sit', gone: 0 });
    SLOTS.forEach((_, i) => put(i)); for (const d of dolls) d.age = 1;
    const refill = []; // 夾走的位置過一下會補新的娃娃
    const speed = () => Math.min(165, 125 + g.score * 8), go = m => { mode = m; clock = 0; };
    return {
      dolls, get x() { return x; }, get dir() { return dir; }, get mode() { return mode; }, get waiting() { return wait > .6; },
      step(dt) {
        dt = Math.max(0, dt); // 有些手機第一格的時間差是負的
        t += dt; clock += dt; mood = Math.max(0, mood - dt); sad = Math.max(0, sad - dt);
        for (const d of dolls) { d.age += dt; if (d.state === 'fall' || d.state === 'win') { d.v += 1500 * dt; d.y += d.v * dt; if (d.state === 'fall' && d.y >= SIT) { d.y = SIT; d.v = 0; d.state = 'sit'; d.rot *= .4; } if (d.state === 'win' && d.y > FLOOR + 50) { d.gone = 1; won.push(d.kind); } } }
        for (let i = dolls.length; i--;) if (dolls[i].gone) dolls.splice(i, 1);
        for (let i = refill.length; i--;) if ((refill[i].t -= dt) <= 0) put(refill.splice(i, 1)[0].slot);
        const want = mode === 'down' || mode === 'move' ? 1 : held ? .35 : 0; open += clamp(want - open, -7 * dt, 7 * dt);
        if (mode === 'move' && !over) { x += dir * speed() * dt; if (x >= RIGHT) { x = RIGHT; dir = -1; } if (x <= LEFT && dir < 0) { x = LEFT; dir = 1; } }
        else if (mode === 'down') { y = Math.min(LOW, y + 420 * dt); if (y >= LOW) {
          let best = null; for (const d of dolls) if (d.state === 'sit' && d.age > .2 && Math.abs(d.x - x) <= TOUCH && (!best || Math.abs(d.x - x) < Math.abs(best.x - x))) best = d;
          held = best; slip = !!best && Math.abs(best.x - x) > HOLD; if (held) { held.state = 'held'; held.off = held.x - x; } go('grip'); } }
        else if (mode === 'grip') { if (clock > .16) { if (!held) { sad = .9; g.pop(x, 236, '夾空了', '#fff'); } go('up'); } }
        else if (mode === 'up') {
          y = Math.max(HIGH, y - 380 * dt);
          if (held && slip && y < 205) { held.state = 'fall'; held = null; sad = .9; g.pop(x, 190, '滑掉了！', '#fff'); }
          if (y <= HIGH) { if (held) go('carry'); else go('move'); }
        } else if (mode === 'carry') {
          x = Math.max(HOME, x - 560 * dt);
          if (x <= HOME) { held.state = 'win'; held.x = HOME; held.v = 0; refill.push({ slot: held.slot, t: 1.2 }); held = null; g.score++; mood = 1.2; dir = 1; g.pop(HOME, 190, pick(['夾到了！', '好棒！', '真準！']), '#ffe36b'); go('move'); }
        }
        if (held) { held.off *= 1 - Math.min(1, dt * (slip ? 0 : 8)); held.x = x + held.off; held.y = Math.min(SIT, y + HANG + 5); held.rot = slip ? held.off * .012 + Math.sin(t * 24) * .1 : Math.sin(t * 9) * .06 + (mode === 'carry' ? -.25 : 0); }
        // 時間到：夾到一半的讓它夾完，然後停住，按「下一步」才結束這一局
        if (over) { g.left = Math.max(.001, g.left + dt); if (mode === 'move' && !dolls.some(d => d.state === 'win' || d.state === 'fall')) wait = Math.max(0, wait) + dt; }
        else if (g.left <= .03) { over = true; g.left = .001; }
      },
      down(px, py) {
        if (over) { if (wait > .6 && (g.keys[' '] || Math.abs(px - 180) < 95 && py > NEXT[1] - 12)) g.done = true; return; }
        if (mode === 'move') go('down');
      },
      draw(c) {
        const lit = Math.floor(t * 4), happy = mood > 0 || wait > 0 && g.score > 0;
        // 機台對面的遊樂場，小妤隔著玻璃往裡面看
        c.fillStyle = grad(c, 50, 350, '#a9dcee', '#ffe9c4'); c.fillRect(0, 0, W, H);
        for (const [bx, col] of [[34, '#7fb9d6'], [270, '#8cc3b0']]) { box(c, bx, 122, 62, 240, 8, col); box(c, bx + 8, 134, 46, 62, 6, '#ffffff66'); box(c, bx + 8, 206, 46, 10, 4, '#ffffff55'); }
        for (let i = 0; i < 5; i++) disc(c, 30 + i * 75, 84 + (i % 2) * 14, 11, '#ffffff77');
        const see = clamp((x - 180) / 110, -1, 1), hop = mood > 0 ? Math.abs(Math.sin(t * 11)) * 7 : 0;
        at(c, 180 + see * 10, 259 - hop, 2.3, k => S.girl(k, { look: see * 2, smile: happy, t, hands: happy ? [[-68, 338], [68, 338]] : [[-62, 372], [62, 372]] }), see * .025);
        if (sad > 0) { const sx = 236 + see * 10, sy = 168 + (0.9 - sad) * 14; c.fillStyle = '#6fc3ea'; c.beginPath(); c.moveTo(sx, sy - 12); c.quadraticCurveTo(sx + 11, sy + 4, sx, sy + 8); c.quadraticCurveTo(sx - 11, sy + 4, sx, sy - 12); c.fill(); } // 冒汗
        c.fillStyle = '#d6f2ff2e'; c.fillRect(0, 50, W, 310); // 後面的玻璃
        // 機台裡面：地板、軌道、出口
        c.fillStyle = grad(c, 322, 356, '#f7b8c6', '#e58aa2'); c.fillRect(0, 326, W, 40); line(c, [[0, 326], [W, 326]], '#fff5', 3);
        for (let i = 0; i < 12; i++) disc(c, 88 + i * 24, 347 + (i % 2) * 6, 11, ['#ffe08a', '#a9dcf2', '#ffffff', '#b9e3b0'][i % 4]);
        box(c, 20, 59, 320, 10, 5, '#8d99a5'); box(c, 20, 60, 320, 3, 2, '#dfe6ec');
        c.fillStyle = '#5a2030'; c.fillRect(18, 330, 62, 30);
        if (mode === 'move' && !over) { c.setLineDash([6, 8]); line(c, [[x, y + 44], [x, FLOOR - 6]], '#ffffffcc', 5); line(c, [[x, y + 44], [x, FLOOR - 6]], '#d3241d', 2.5); c.setLineDash([]); } // 對準用的虛線
        const doll = d => { const s = Math.min(1, d.age * 4); if (d.state === 'sit') disc(c, d.x, FLOOR - 1, 24 * s, '#7a2a4033', 5); at(c, d.x, d.y + (1 - s) * 28, s, k => S.plush(k, d.kind), d.rot); };
        for (const d of dolls) if (d !== held && d.state !== 'win') doll(d);
        c.save(); c.beginPath(); c.rect(0, 0, W, 352); c.clip(); for (const d of dolls) if (d.state === 'win') doll(d); c.restore();
        line(c, [[x, 64], [x, y - 8]], '#5d6873', 5); line(c, [[x - 1, 64], [x - 1, y - 8]], '#b9c3cc', 1.5); box(c, x - 19, 55, 38, 17, 6, '#4a5560'); box(c, x - 15, 57, 30, 4, 2, '#8d99a5');
        if (held) doll(held); at(c, x, y, 1, k => S.claw(k, open));
        box(c, 16, 292, 66, 62, 6, '#d9f3ff66'); line(c, [[82, 354], [82, 292], [16, 292]], '#ffffffcc', 4); words(c, '出口', 49, 322, 15, '#9c2f4a', 900);
        // 前面的玻璃反光和機台外框
        for (const [gx, w] of [[250, 26], [292, 9]]) { c.fillStyle = '#ffffff26'; c.beginPath(); c.moveTo(gx + 40, 54); c.lineTo(gx + 40 + w, 54); c.lineTo(gx - 60 + w, 354); c.lineTo(gx - 60, 354); c.fill(); }
        c.fillStyle = grad(c, 0, H, '#dc4a3d', '#a82a24'); c.beginPath(); c.rect(0, 0, W, H); c.roundRect(16, 54, 328, 300, 12); c.fill('evenodd'); c.strokeStyle = '#ffd98a'; c.lineWidth = 4; c.beginPath(); c.roundRect(16, 54, 328, 300, 12); c.stroke();
        for (let i = 0; i < 9; i++) { for (const bx of [8, 352]) disc(c, bx, 72 + i * 33, 4, (i + lit) % 2 ? '#ffe98a' : '#f0a05a'); }
        box(c, 92, 7, 176, 38, 19, '#17324a'); words(c, `夾到 ${g.score} 隻`, 180, 27, 20, '#ffe36b', 900); for (const [i, bx] of [20, 44, 68, 292, 316, 340].entries()) disc(c, bx, 26, 6, (i + lit) % 2 ? '#ffe98a' : '#f0a05a');
        // 取物口：夾到的娃娃排在裡面
        box(c, 16, 368, 238, 58, 12, '#ffd98a'); box(c, 20, 372, 230, 50, 9, '#4d1a1c'); if (!won.length) words(c, '夾到的娃娃放這裡', 135, 398, 15, '#e6a99a', 700);
        const gap = Math.min(33, 196 / Math.max(1, won.length - 1)); won.forEach((k, i) => at(c, 38 + i * gap, 400, .6, q => S.plush(q, k)));
        const press = mode === 'move' ? 0 : 4; disc(c, 304, 402, 34, '#7a1d18', 24); disc(c, 304, 396 + press, 28, '#d79a1c', 19); disc(c, 304, 391 + press, 28, '#ffd23e', 19); words(c, '夾', 304, 392 + press, 20, '#7a3d00', 900);
        if (!over) words(c, mode === 'move' ? '對準娃娃，點一下！' : held ? '抓緊……' : '往下夾！', 180, 453, 20, '#fff6e2', 900);
        if (wait > 0) { box(c, 62, 78, 236, 50, 25, '#17324ae6'); words(c, g.score ? `夾到 ${g.score} 隻娃娃！` : '下次再試試看', 180, 104, 22, '#ffe36b', 900); const [bx, by, w, h] = NEXT; box(c, bx, by + 3, w, h, 19, '#17324a'); box(c, bx, by, w, h - 1, 19, '#fff6e2'); words(c, '下一步', 172, by + 19, 20, '#a82a24', 900); line(c, [[212, by + 12], [220, by + 19], [212, by + 26]], '#a82a24', 4); }
      }
    };
  }
});
// 夾子，原點在中心的轉軸；open：1 全開、0 合起來
S.claw = (c, open = 1) => {
  for (const d of [-1, 1]) { const e = 13 + open * 15, tip = 3 + open * 19; for (const [col, w] of [['#3d4752', 9], ['#c4ced7', 5]]) line(c, [[d * 5, 2], [d * e, 17], [d * (e + 1), 28], [d * tip, 42]], col, w); }
  line(c, [[0, 4], [0, 14 + (1 - open) * 4]], '#3d4752', 9); line(c, [[0, 4], [0, 14 + (1 - open) * 4]], '#9aa7b3', 5);
  box(c, -15, -12, 30, 20, 8, '#3d4752'); box(c, -12, -9, 24, 14, 6, '#e2a92c'); box(c, -9, -7, 18, 4, 2, '#ffe39a');
};
// 娃娃，約 50 x 56，原點在中心，坐著時底部在 y = 28
S.plush = (c, kind) => {
  const L = '#54291c', o = (x, y, r, f, ry = r) => { disc(c, x, y, r + 1.6, L, ry + 1.6); disc(c, x, y, r, f, ry); };
  const two = fn => { fn(-1); fn(1); }, eyes = (y, dx = 7) => two(d => { disc(c, d * dx, y, 2.7, '#2b1710', 3.2); disc(c, d * dx - .8, y - 1.2, 1, '#fff'); disc(c, d * (dx + 5), y + 5, 3.2, '#ff8f8077', 2); });
  const smile = (y, w = 3) => { c.strokeStyle = L; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 3, w, y); c.stroke(); };
  if (kind === 'bear') { two(d => { o(d * 14, -21, 6.5, '#c58a52'); disc(c, d * 14, -21, 3.5, '#f0c79a'); }); two(d => o(d * 17, 9, 5, '#c58a52', 7)); o(0, 14, 16, '#c58a52', 13); disc(c, 0, 15, 9, '#f0c79a', 8); two(d => o(d * 11, 23, 6.5, '#c58a52', 5)); o(0, -8, 20, '#c58a52', 17); disc(c, 0, -3, 8, '#f6d9b4', 6); disc(c, 0, -5.500, 3, L, 2.2); smile(-1.5); eyes(-10, 9); line(c, [[-8, 8], [8, 8]], '#d8453b', 4); }
  if (kind === 'bunny') { two(d => { c.save(); c.translate(d * 8, -20); c.rotate(d * .22); o(0, -4, 5, '#ffd9e2', 12); disc(c, 0, -3, 2.3, '#f59ab0', 8); c.restore(); }); o(0, 14, 15, '#ffd9e2', 13); disc(c, 0, 16, 8, '#fff6f8', 8); two(d => o(d * 11, 23, 6.5, '#ffd9e2', 5)); two(d => o(d * 15, 9, 4.500, '#ffd9e2', 6)); o(0, -5, 18.5, '#ffd9e2', 15); disc(c, 0, -3, 2, '#e2637a', 1.6); smile(0); eyes(-7, 8); two(d => o(d * 5, 9, 4, '#6fa9e0', 3)); }
  if (kind === 'chick') { line(c, [[0, -20], [-4, -27]], '#e0a21c', 4); line(c, [[0, -20], [4, -28]], '#e0a21c', 4); two(d => o(d * 8, 25, 6, '#f28c1e', 3)); o(0, 3, 22, '#ffd84d', 22); disc(c, 0, 12, 13, '#fff0a8', 10); two(d => { c.save(); c.translate(d * 21, 6); c.rotate(-d * .5); o(0, 0, 5, '#f5bf2b', 9); c.restore(); }); c.fillStyle = L; c.beginPath(); c.moveTo(-7, -2); c.lineTo(7, -2); c.lineTo(0, 7); c.fill(); c.fillStyle = '#f28c1e'; c.beginPath(); c.moveTo(-4.500, -1); c.lineTo(4.500, -1); c.lineTo(0, 5); c.fill(); eyes(-6, 10); }
  if (kind === 'lamb') { two(d => o(d * 9, 24, 5, '#6b5148', 4)); const wool = [[-13, 8, 9], [13, 8, 9], [-10, 17, 9], [10, 17, 9], [0, 19, 9], [-15, -8, 8], [15, -8, 8], [-10, -18, 8], [10, -18, 8], [0, -21, 8]]; for (const [x, y, r] of wool) disc(c, x, y, r + 1.6, L); for (const [x, y, r] of wool) disc(c, x, y, r, '#fffaf0'); disc(c, 0, 6, 16, '#fffaf0', 16); two(d => { c.save(); c.translate(d * 18, -4); c.rotate(d * .5); o(0, 0, 6, '#f3d3bd', 3.5); c.restore(); }); o(0, -5, 13, '#f8dfca', 12); for (const x of [-7, 0, 7]) disc(c, x, -16, 6, '#fffaf0'); disc(c, 0, -1, 2.2, '#c98d76', 1.5); smile(1.5); eyes(-6, 6); disc(c, 0, 12, 4, '#ffc72e'); }
  if (kind === 'whale') { line(c, [[0, -17], [0, -22]], '#7fd0f0', 3); two(d => line(c, [[0, -22], [d * 6, -27], [d * 9, -23]], '#7fd0f0', 3)); two(d => { c.save(); c.translate(d * 22, 14); c.rotate(-d * .6); o(0, 0, 5, '#3f8fc8', 9); c.restore(); }); o(0, 6, 23, '#5aa9de', 21); c.save(); c.beginPath(); c.ellipse(0, 6, 23, 21, 0, 0, 7); c.clip(); disc(c, 0, 25, 22, '#eef9ff', 16); for (const x of [-9, 0, 9]) line(c, [[x, 16], [x, 28]], '#b7dcee', 1.6); c.restore(); smile(6, 5); eyes(0, 11); }
};
