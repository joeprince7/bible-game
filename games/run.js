// 障礙賽跑：從小妤背後看，路一直往後移動。手指往左、往右滑閃開，往上滑跳過去，往下滑蹲下來，15 秒內看能過幾個障礙
{
// 可以調整的數字：SPEED 跑步速度（一開始、後來）、SPACE 兩個障礙的距離、FIRST 第一個障礙多遠
// JUMP 跳一次幾秒、HIGH 跳多高、DUCK 蹲一次幾秒、SHIFT 換一條跑道幾秒、SWIPE 手指滑多長才算、TRIP 撞到後慢下來幾秒、TWO 一次擋住兩條跑道的機會、STAY 閃到旁邊後下一個不用再閃的機會
const RUN = { SPEED: [420, 590], SPACE: 490, FIRST: 900, JUMP: .66, HIGH: 74, DUCK: .75, SHIFT: .16, SWIPE: 24, TRIP: .55, TWO: .6, STAY: .5 };
const INKB = '#54291c', HOR = 132, FEET = 404, DEEP = 300, LANE = 92, FAR = 2300; // HOR 地平線、FEET 小妤腳底、DEEP 遠近感、LANE 跑道寬
const size = z => DEEP / (DEEP + z), ground = z => HOR + (FEET - HOR) * size(z);
const poly = (c, pts, f, w = 0) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (w) { c.strokeStyle = INKB; c.lineWidth = w * 2; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = f; c.fill(); };
const leaf = (c, x, y, r, f = '#5fae55') => { for (const [o, q] of [[2, INKB], [0, f]]) for (const a of [-2.5, -1.57, -.64, .5, 2.64]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = q; c.beginPath(); c.moveTo(-3 - o, 0); c.quadraticCurveTo(r * .7, -r * .75 - o, r * 1.5 + o * 1.4, 0); c.quadraticCurveTo(r * .7, r * .75 + o, -3 - o, 0); c.fill(); c.restore(); } line(c, [[x, y], [x, y - r]], '#ffffff70', 1.6); }; // 一小撮尖尖的葉子
const arrow = (c, x, y, d) => { // 黃色箭頭牌：d = -1 往上跳、1 往下蹲
  box(c, x - 19, y - 17, 38, 34, 8, INKB); box(c, x - 17, y - 15, 34, 30, 7, '#ffd23f'); line(c, [[x, y - d * 9], [x, y + d * 7]], INKB, 5); line(c, [[x - 8, y], [x, y + d * 8], [x + 8, y]], INKB, 5);
};
// 障礙：原點在跑道中央的地面上。前三種只擋一條跑道，後四種橫過整條路
const LOOK = {
  rock(c) { poly(c, [[-39, 2], [-36, -28], [-18, -56], [10, -60], [32, -38], [39, 2]], '#8d929c', 2.5); poly(c, [[6, -24], [32, -38], [39, 2], [-4, 2]], '#6c717b'); poly(c, [[-30, -28], [-16, -50], [6, -54], [-6, -32]], '#b9bec7'); for (const x of [-34, -24, 34]) line(c, [[x, 3], [x - 3, -8]], '#4f9a4f', 4); },
  branch(c) { // 斷掉的樹枝，豎在路中間
    for (const [w, f] of [[15, INKB], [10, '#9a653c']]) { line(c, [[-30, -2], [4, -24], [34, -2]], f, w); line(c, [[2, 0], [0, -34], [-20, -62]], f, w); line(c, [[0, -30], [20, -58]], f, w * .8); }
    leaf(c, -24, -64, 13); leaf(c, 24, -60, 14, '#4d9a4c'); leaf(c, 1, -50, 11, '#78bd5f'); leaf(c, -33, -12, 9, '#4d9a4c'); leaf(c, 35, -12, 9);
  },
  hole(c) { disc(c, 0, 0, 43, INKB, 21); disc(c, 0, 0, 40, '#a8693c', 18.5); disc(c, 0, 3, 35, '#3a1d16', 14); disc(c, 0, 7, 27, '#1f0f0c', 9); for (const [x, y] of [[-42, -7], [40, -9], [-30, 15], [34, 13]]) disc(c, x, y, 5, '#c58a58', 3.5); },
  hurdle(c) { // 跨欄
    for (const x of [-128, 0, 128]) line(c, [[x, 2], [x, -28]], INKB, 9), line(c, [[x, 1], [x, -28]], '#e9eef2', 5);
    box(c, -142, -42, 284, 18, 5, INKB); box(c, -140, -40, 280, 14, 4, '#fff'); for (let x = -140; x < 140; x += 56) box(c, x, -40, 28, 14, 3, '#e2503f'); arrow(c, 0, -34, -1);
  },
  log(c) { // 倒下的大樹幹
    box(c, -144, -36, 288, 38, 18, INKB); box(c, -141, -33, 282, 32, 15, '#a06a3d'); box(c, -138, -31, 268, 9, 5, '#c98f58'); for (const x of [-90, -48, 56, 92]) line(c, [[x, -14], [x + 24, -14]], '#75471f', 3);
    disc(c, 130, -17, 14, INKB, 18); disc(c, 130, -17, 12, '#eec48e', 16); disc(c, 130, -17, 6, '#c98f58', 9); leaf(c, -118, -38, 10); arrow(c, 0, -26, -1);
  },
  gate(c) { // 低低的花架，要蹲下
    for (const x of [-146, 146]) box(c, x - 8, -112, 16, 114, 4, INKB), box(c, x - 5.5, -110, 11, 110, 3, '#c98a4c');
    box(c, -160, -106, 320, 24, 6, INKB); box(c, -158, -104, 316, 20, 5, '#dfa363'); box(c, -158, -104, 316, 6, 3, '#f5c98e');
    for (let i = 0; i < 9; i++) { const x = -136 + i * 34; if (i !== 4) { leaf(c, x, -84 + i % 2 * 3, 10, i % 2 ? '#4d9a4c' : '#6cb758'); disc(c, x + 9, -78, 4.5, i % 2 ? '#ff9fc4' : '#fff'); } } arrow(c, 0, -92, 1);
  },
  bough(c) { // 從路邊伸過來的樹枝，要蹲下
    for (const [w, f] of [[30, INKB], [25, '#8f5d36']]) line(c, [[-172, 0], [-168, -120]], f, w);
    for (const [w, f] of [[19, INKB], [14, '#a06a3d']]) line(c, [[-166, -104], [-60, -94], [40, -98], [150, -90]], f, w);
    for (let i = 0; i < 10; i++) leaf(c, -130 + i * 31, (i % 2 ? -104 : -86), 12, ['#5fae55', '#4d9a4c', '#78bd5f'][i % 3]); disc(c, -168, -128, 44, INKB, 34); disc(c, -168, -128, 41, '#4d9a4c', 31); disc(c, -178, -138, 18, '#78bd5f', 12); arrow(c, 0, -92, 1);
  }
};
const SIDE = ['rock', 'branch', 'hole'], NEED = { hurdle: 'jump', log: 'jump', gate: 'duck', bough: 'duck' };
const crouch = (c, t) => { // 從背後看，蹲著往前跑
  c.save(); c.translate(0, 44); c.scale(.48, .48); c.translate(0, -445);
  for (const d of [-1, 1]) { const y = Math.max(0, d * Math.sin(t * 20)) * -5; line(c, [[d * 12, 414], [d * 32, 420 + y], [d * 26, 432 + y]], INKB, 15); line(c, [[d * 12, 414], [d * 32, 420 + y], [d * 26, 432 + y]], Girl.SKIN, 12); box(c, d * 26 - 11.5, 424 + y, 23, 22, 7, INKB); box(c, d * 26 - 10, 425.5 + y, 20, 19, 6, '#d8453b'); }
  c.save(); c.translate(0, 432); c.scale(1.12, .66); c.translate(0, -418); Girl.body(c, Girl.GREEN, true); c.restore();
  at(c, 0, 361, .98, k => Girl.hairBack(k, t, true));
  for (const d of [-1, 1]) Girl.limb(c, [d * 30, 410], [d * 64, 404], [d * 52, 372]); // 雙手抱頭
  c.restore();
};

defineGame({
  id: 'run', name: '障礙賽跑', how: '小妤會一直往前跑。手指往左、往右滑，閃開障礙；往上滑，跳過去；往下滑，蹲下來。', time: 15, full: 11, unit: ' 個',
  say: s => `闖過 ${s} 個障礙`,
  icon(c) {
    box(c, 4, 4, 92, 92, 18, '#a9dcf2'); c.save(); c.beginPath(); c.roundRect(4, 4, 92, 92, 18); c.clip(); c.fillStyle = '#6cb35f'; c.fillRect(0, 46, 100, 54); poly(c, [[44, 46], [56, 46], [104, 100], [-4, 100]], '#dd8a5c');
    line(c, [[48, 46], [32, 100]], '#fff', 2); line(c, [[52, 46], [68, 100]], '#fff', 2); at(c, 50, 92, .34, LOOK.hurdle); c.restore(); at(c, 50, 48, .7, k => S.girl(k, { smile: true, step: 1.4, hands: [[-58, 338], [58, 338]] }));
  },
  make(g) {
    const { SPEED, SPACE, FIRST, JUMP, HIGH, DUCK, SHIFT, SWIPE, TRIP, TWO, STAY } = RUN, list = [], seen = {}, old = {};
    // lane 是要去的跑道（0 左、1 中、2 右），x 是現在的位置；air、low 是跳起來、蹲下去還剩幾秒；way 是跑了多遠
    let t = 0, way = 0, lane = 1, x = 1, air = 0, low = 0, trip = 0, blink = 0, glad = 0, touch = null, next = FIRST, safe = 1, bag = [], tell = null, tip = 0;
    const speed = () => SPEED[0] + (SPEED[1] - SPEED[0]) * Math.min(1, t / 12);
    const height = () => air > 0 ? 4 * HIGH * (air / JUMP) * (1 - air / JUMP) : 0;
    const add = () => {
      if (!bag.length) bag = list.length || way ? shuffle(['side', 'side', 'side', 'side', 'jump', 'duck', 'jump', 'duck']) : ['duck', 'side', 'jump', 'side']; // 一開始先各出現一次（從最後面拿）
      const kind = bag.pop(), o = { at: next, kind, done: false, hit: 0 }; next += SPACE;
      if (kind === 'side' && safe !== 1 && Math.random() < STAY) o.lanes = [[1, pick(SIDE)], [2 - safe, pick(SIDE)]]; // 已經閃到旁邊了，這次留在原地就好；一直站中間的會撞到
      else if (kind === 'side') { // 一定擋住她該在的那條跑道，旁邊一定有一條可以閃
        const to = safe === 1 ? pick([0, 2]) : 1, third = 3 - safe - to; o.lanes = [[safe, pick(SIDE)]]; if (Math.random() < TWO) o.lanes.push([third, pick(SIDE)]); safe = to;
      } else o.look = pick(kind === 'jump' ? ['hurdle', 'log'] : ['gate', 'bough']);
      list.push(o);
    };
    while (next < FAR) add();
    const act = d => {
      if (d === 'left' || d === 'right') lane = clamp(lane + (d === 'left' ? -1 : 1), 0, 2);
      else if (d === 'up') { low = 0; if (air < JUMP * .25) air = JUMP; }
      else { air = 0; low = DUCK; }
    };
    const pass = o => { // 障礙正好到她身邊
      o.done = true; const lift = height();
      const bad = o.kind === 'side' ? o.lanes.find(([l, k]) => Math.abs(x - l) < .5 && !(k === 'hole' && lift > 14)) : o.kind === 'jump' ? lift < 14 : low <= 0;
      if (!bad) { g.score++; glad = .4; g.pop(180 + (x - 1) * LANE, 270, '+1', '#ffe36b'); return; }
      o.hit = .001; o.bad = bad; trip = TRIP; blink = 1; g.pop(180 + (x - 1) * LANE, 270, bad[1] === 'hole' ? '踩空了！' : '好痛！', '#ffd0d6');
    };
    return {
      list, act, get way() { return way; }, get lane() { return lane; }, get speed() { return speed(); },
      down(px, py) { touch = [px, py]; },
      move(px, py) { // 手指每按一次只做一個動作，滑得長也不會多跑一條
        if (!touch) return; const dx = px - touch[0], dy = py - touch[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
        touch = null; act(Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down');
      },
      up() { if (touch && tip <= 0) { tip = 1.5; g.pop(180, 330, '手指要滑動喔', '#fff'); } touch = null; },
      step(dt) {
        dt = Math.max(0, dt); t += dt; tip -= dt; glad -= dt; trip = Math.max(0, trip - dt); blink = Math.max(0, blink - dt); air = Math.max(0, air - dt); low = Math.max(0, low - dt);
        for (const [k, d] of [['ArrowLeft', 'left'], ['ArrowRight', 'right'], ['ArrowUp', 'up'], ['ArrowDown', 'down']]) { if (g.keys[k] && !old[k]) act(d); old[k] = g.keys[k]; }
        x += clamp(lane - x, -dt / SHIFT, dt / SHIFT); way += speed() * (trip ? .4 : 1) * dt;
        for (const o of list) { if (o.hit) o.hit += dt; if (!o.done && o.at <= way) pass(o); }
        while (list.length && list[0].at < way - 260) list.shift();
        while (next < way + FAR) add();
        const n = list.find(o => !o.done); tell = null; // 每種動作第一次出現時，用字提醒
        if (n && n.at - way < 620) { seen[n.kind] ??= n; if (seen[n.kind] === n) tell = n.kind === 'side' ? (x < .5 ? '往右滑，閃開' : x > 1.5 ? '往左滑，閃開' : n.lanes.some(l => l[0] === 0) ? '往右滑，閃開' : '往左滑，閃開') : n.kind === 'jump' ? '往上滑，跳過去' : '往下滑，蹲下來'; if (n.kind === 'side' && !n.lanes.some(l => l[0] === lane)) tell = null; }
      },
      draw(c) {
        c.fillStyle = grad(c, 0, HOR, '#58b0e6', '#e4f4f7'); c.fillRect(0, 0, W, HOR + 2); disc(c, 300, 44, 22, '#fff3c9');
        for (const [a, b, s] of [[64, 50, 1], [214, 78, .7]]) for (const [dx, dy, r] of [[0, 0, 26], [24, 4, 22], [-22, 5, 18]]) disc(c, a + dx * s, b + dy * s, r * s, '#ffffffd9', r * s * .48);
        disc(c, 50, HOR + 24, 150, '#9fd09a', 52); disc(c, 320, HOR + 26, 160, '#86c188', 58);
        c.fillStyle = '#74bb63'; c.fillRect(0, HOR, W, H);
        const E = LANE * 1.56, strip = (z0, z1, w, f) => { const [a, b] = [Math.max(z0, -90), z1]; if (b <= a) return; const s = size(a), q = size(b); poly(c, [[180 - w * q, ground(b)], [180 + w * q, ground(b)], [180 + w * s, ground(a)], [180 - w * s, ground(a)]], f); };
        for (let i = Math.floor((way - 90) / 120); i * 120 < way + 3000; i++) if (i % 2) strip(i * 120 - way, i * 120 + 120 - way, 2600, '#68ae59');
        strip(-90, 60000, E + 7, '#fff8e6'); strip(-90, 60000, E, '#d98558');
        for (let i = Math.floor((way - 90) / 120); i * 120 < way + 3000; i++) if (i % 2) strip(i * 120 - way, i * 120 + 120 - way, E, '#d17b4e'); // 一格一格往後退，看得出在跑
        for (const d of [-.5, .5]) poly(c, [[180 + (d * LANE - .5) * .005, HOR + 1], [180 + d * LANE * 1.43 - 2.6, 521], [180 + d * LANE * 1.43 + 2.6, 521]], '#fff8e6');
        const things = []; // 由遠到近畫
        for (let i = Math.floor((way - 120) / 210); i * 210 < way + FAR; i++) for (const d of [-1, 1]) things.push([i * 210 + (d > 0 ? 100 : 0) - way, k => { // 路邊的樹、旗子、小花
          const m = ((i * 2 + (d > 0)) % 3 + 3) % 3, px = d * (m ? 205 : 245); if (m === 0) at(k, px, -70, 1.15, S.tree);
          else if (m === 1) { line(k, [[px, 0], [px, -92]], INKB, 7); line(k, [[px, 0], [px, -92]], '#fff', 4); poly(k, [[px, -92], [px + d * 42, -78 + Math.sin(t * 6 + i) * 4], [px, -62]], ['#ffc72e', '#4fa9de', '#f0604d'][((i % 3) + 3) % 3], 1.6); }
          else for (const [a, b] of [[-16, 0], [2, 6], [20, -2]]) { line(k, [[px + a, b], [px + a, b - 14]], '#3c8449', 3); for (let j = 0; j < 5; j++) disc(k, px + a + Math.cos(j * 1.257) * 5, b - 18 + Math.sin(j * 1.257) * 5, 4, '#fff'); disc(k, px + a, b - 18, 3.4, '#ffc72e'); }
        }]);
        const left = speed() * g.left; for (const o of list) { const z = o.at - way, f = o.hit; if (z > left - 40) continue; // 終點後面不再有障礙
          if (o.lanes) for (const l of o.lanes) things.push([z, k => { const fly = f && o.bad === l && l[1] !== 'hole'; k.translate((l[0] - 1) * LANE, 0); if (fly) { k.translate((l[0] - x || .6) * 260 * f, -260 * f + 420 * f * f); k.rotate(f * 4); } LOOK[l[1]](k); }]); else things.push([z, k => { if (f) { k.translate(0, -240 * f + 300 * f * f); k.rotate(f * .7); } LOOK[o.look](k); }]); }
        if (left < FAR) things.push([left, k => { for (const d of [-1, 1]) box(k, d * 158 - 9, -190, 18, 192, 4, INKB), box(k, d * 158 - 6, -188, 12, 188, 3, '#fff'); box(k, -172, -226, 344, 46, 10, INKB); box(k, -169, -223, 338, 40, 8, '#e2503f'); words(k, '終點', 0, -202, 32, '#fff', 900); }]);
        things.push([0, null]); things.sort((a, b) => b[0] - a[0]);
        for (const [z, fn] of things) {
          if (fn) { if (z < -130 || z > FAR) continue; c.globalAlpha = Math.min(1, (FAR - z) / 400, (z + 130) / 60); at(c, 180, ground(z), size(z), fn); c.globalAlpha = 1; continue; }
          const h = height(), px = 180 + (x - 1) * LANE; disc(c, px, FEET, 30 - h * .14, '#00000038', 8 - h * .03); if (blink && blink > .1 && Math.sin(t * 38) < -.55) continue;
          const tilt = (lane - x) * .16 + (trip ? Math.sin(t * 30) * .09 : 0);
          c.save(); c.translate(px, FEET - h); c.rotate(tilt); c.translate(0, -44); if (low) crouch(c, t); else S.girl(c, { back: true, t, step: h ? 1.3 : t * 17, hands: h ? [[-58, 325], [58, 325]] : trip ? [[-60, 350], [60, 340]] : [[-46, 384 + Math.sin(t * 17) * 12], [46, 384 - Math.sin(t * 17) * 12]] }); c.restore();
        }
        if (tell) { box(c, 76, 14, 208, 44, 22, INKB); box(c, 79, 17, 202, 38, 19, '#fff8e6'); words(c, tell, 180, 37, 23, '#c9382c', 900); }
      }
    };
  }
});
}
