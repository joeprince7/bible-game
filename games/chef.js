// 小廚師拋鍋：手指左右拖，小妤拿著平底鍋跟著跑，接住掉下來的料理再拋上去。貓咪會伸手攔住，掉到地上的被小狗叼走
{
// 可以調整的數字：COL 料理上下飛的四個位置、PAN 鍋子的高度、CATCH 離鍋子中心多遠還接得到、GRAV 掉落快慢、AIR 每次在空中幾秒（一開始、最後）
// GAP 兩樣料理落下至少隔幾秒、ADD 第二、三樣料理幾秒後加入、CAT 貓咪幾秒後伸手、HOLD 貓咪抓住幾秒、RUN 小妤跑多快
const CHEF = { COL: [114, 180, 246, 312], PAN: 384, CATCH: 35, GRAV: 544, AIR: [[1.6, 2.2], [1.35, 2]], GAP: .46, ADD: [0, 2.6, 6.5], CAT: [4.5, 10], HOLD: [.7, 1.6], RUN: 760 };
const INKB = '#54291c', FLOOR = 448, CATY = 132;
const path = (c, d, f, w = 2.5) => { const p = new Path2D(d); c.strokeStyle = INKB; c.lineWidth = w * 2; c.lineJoin = 'round'; c.stroke(p); c.fillStyle = f; c.fill(p); };
// 料理：原點在中心，寬約 60
const FOOD = [
  c => { path(c, 'M-28 2C-32-12-16-18-6-15C4-24 24-18 25-6C36 2 26 17 12 14C2 22-14 18-17 12C-24 13-28 9-28 2Z', '#fffdf6'); disc(c, 1, -2, 11.5, '#f09a1c', 10.5); disc(c, 0, -3, 10.5, '#ffc02e', 9.5); disc(c, -3, -6, 3.5, '#fff0b0', 2.5); }, // 荷包蛋
  c => { c.scale(.86, .86); path(c, 'M16-2L40-18L36 0L40 18L16 4C4 22-26 22-37 0C-26-22 4-20 16-2Z', '#f58a5c'); c.fillStyle = '#ffd2b0'; c.beginPath(); c.ellipse(-12, 8, 20, 6, 0, 0, 7); c.fill(); for (const x of [-6, 3]) line(c, [[x, -9], [x + 4, 0], [x, 8]], '#d4633a', 2.6); disc(c, -24, -4, 4.4, '#fff'); disc(c, -24.5, -4, 2.8, '#3b1f15'); }, // 魚
  c => { disc(c, 0, 4, 30, INKB, 16); disc(c, 0, 4, 27.5, '#c67a31', 13.5); disc(c, 0, 0, 27.5, '#f0b45c', 12.5); disc(c, 0, -1, 21, '#f8cd80', 8.5); box(c, -8, -9, 16, 11, 3, INKB); box(c, -6, -7.5, 12, 8, 2, '#fff3a6'); }, // 鬆餅
  c => { path(c, 'M-27 6C-32-8-20-20-4-18C12-20 30-14 28 2C27 16 12 18 2 14C-8 20-24 18-27 6Z', '#fbe3cf'); path(c, 'M-21 5C-25-6-16-14-4-13C10-15 24-10 22 1C21 11 10 12 2 9C-7 14-18 13-21 5Z', '#b4523c', .1); for (const x of [-12, 0, 12]) line(c, [[x - 4, 6], [x + 4, -8]], '#7c2f24', 3); } // 牛排
];
const hat = c => { path(c, 'M-31-40C-36-52-36-60-34-64C-54-66-54-94-32-94C-26-112 26-112 32-94C54-94 54-66 34-64C36-60 36-52 31-40Q0-52-31-40Z', '#fffdf6', 2); for (const d of ['M-14-66Q-17-78-13-86', 'M14-66Q17-78 13-86', 'M0-66L0-78']) { c.strokeStyle = '#cdbfae'; c.lineWidth = 2; c.stroke(new Path2D(d)); } c.strokeStyle = '#e2573f'; c.lineWidth = 6; c.stroke(new Path2D('M-32-51Q0-62 32-51')); };
const cook = (c, o) => { // 穿圍裙、戴廚師帽的小妤，原點和大小跟 S.girl 一樣
  S.girl(c, o); c.save(); c.translate(0, 44); c.scale(.48, .48); c.translate(0, -445);
  path(c, 'M-10 374L10 374L12 388Q22 400 24 414Q0 421-24 414Q-22 400-12 388Z', '#fffdf6', 1.3); line(c, [[-12, 389], [12, 389]], '#e2573f', 3); at(c, 0, 305, 1.08, hat); c.restore();
};
const pan = c => { // 原點在鍋面中央，握把往左
  line(c, [[-28, 4], [-54, 8]], INKB, 11); line(c, [[-28, 4], [-54, 8]], '#b5653a', 6.5); path(c, 'M-35 0C-34 15-22 18 0 18C22 18 34 15 35 0Z', '#4a5563', 2); disc(c, 0, 0, 37, INKB, 9); disc(c, 0, 0, 34.5, '#8894a3', 7); disc(c, 0, 1.5, 29, '#39434f', 5);
};
const cat = (c, t, grab) => { // 趴在架子上的灰貓，腳底在原點
  const w = Math.sin(t * 3) * 5; for (const [s, f] of [[11, INKB], [7, '#8d97a8']]) { c.strokeStyle = f; c.lineWidth = s; c.lineCap = 'round'; c.stroke(new Path2D(`M-24-8C-40-8-40${-26 + w}-32${-34 + w}`)); }
  disc(c, -6, -15, 27, INKB, 17); disc(c, -6, -15, 24.5, '#8d97a8', 14.5); for (const x of [-20, -11]) line(c, [[x, -28], [x + 2, -20]], '#616b7d', 4);
  path(c, 'M-8-34L-6-54L7-46Q14-48 20-46L33-54L35-34C37-14 27-8 14-8C0-8-10-14-8-34Z', '#8d97a8', 2.3); disc(c, 14, -18, 11, '#f3eee6', 7); for (const y of [0, 7]) line(c, [[10 + y * 1.2, -45], [10 + y * 1.2, -39]], '#616b7d', 3.5);
  for (const x of [5, 23]) { disc(c, x, -28, 5, '#ffe36b', grab ? 6.2 : 4.8); disc(c, x + 1, -28, grab ? 3 : 1.8, '#2c1b15', 4.4); } disc(c, 14, -20, 2.8, '#f08c8c', 2); line(c, [[10, -15], [14, -17], [18, -15]], INKB, 1.6);
};
const dog = (c, t, food) => { // 跑過來叼走料理的小狗，臉朝右，腳底在原點
  for (const [i, x] of [-17, -9, 8, 16].entries()) { const a = Math.sin(t * 24 + i * 1.7) * 6; line(c, [[x, -12], [x + a, -2]], INKB, 9); line(c, [[x, -12], [x + a, -2]], '#e9b878', 5.5); }
  line(c, [[-22, -22], [-32, -34 + Math.sin(t * 30) * 4]], INKB, 9); line(c, [[-22, -22], [-32, -34 + Math.sin(t * 30) * 4]], '#e9b878', 5.5); disc(c, -2, -19, 24, INKB, 13); disc(c, -2, -19, 22, '#e9b878', 11);
  disc(c, 22, -33, 17, INKB, 15.5); disc(c, 22, -33, 14.8, '#e9b878', 13.3); disc(c, 31, -28, 9.5, '#fff3df', 7); disc(c, 38, -31, 3.8, '#3b1f15', 3); disc(c, 25, -37, 2.6, '#3b1f15', 3.2); disc(c, 10, -32, 7, INKB, 11.5); disc(c, 10, -32, 5, '#a86c3c', 9.5);
  if (food) at(c, 39, -20, .6, FOOD[food.kind], .3);
};

defineGame({
  id: 'chef', name: '小廚師拋鍋', how: '手指按住左右拖，小妤就拿著鍋子跟著跑。料理掉下來時接住，會再拋上去，別讓它掉到地上。', time: 15, full: 15, unit: ' 次',
  say: s => `接住 ${s} 次`,
  icon(c) { at(c, 34, 64, .78, k => cook(k, { smile: true, hands: [[-42, 396], [62, 384]] })); at(c, 76, 76, .6, pan); at(c, 76, 24, .62, FOOD[0], -.3); at(c, 72, 52, .46, FOOD[1], .5); },
  make(g) {
    const { COL, PAN, CATCH, GRAV, AIR, GAP, ADD, CAT, HOLD, RUN } = CHEF, foods = [], floor = [];
    let t = 0, px = COL[1], touch = null, walk = 0, kick = 9, glad = 0, sad = 0, bag = [], cats = 0, paw = 0, reach = [COL[0], CATY], born = 0, back = [];
    const dogy = { x: -60, way: 1, food: null, on: false };
    const yOf = f => f.hold ? CATY : f.y0 + f.v * (t - f.t0) + GRAV / 2 * (t - f.t0) ** 2;
    const spread = (f, a, b) => { // 在 a 到 b 秒之間挑一個落下時間，跟其他料理錯開，才來得及跑過去
      let best = a, top = -9; for (let i = 0; i < 40; i++) { const T = rnd(a, b); let m = 9; for (const o of foods) if (o !== f && o.land) m = Math.min(m, Math.abs(t + T - o.land) - GAP - .07 * Math.abs(o.col - f.col)); if (m > top) { top = m; best = T; } if (m >= 0) break; } return best;
    };
    const toss = f => {
      const h = Math.min(1, t / 11), lo = AIR[0][0] + (AIR[1][0] - AIR[0][0]) * h, hi = AIR[0][1] + (AIR[1][1] - AIR[0][1]) * h;
      f.grab = f.col < 2 && cats < CAT.length && t > CAT[cats] && g.left > 4; if (f.grab) cats++;
      const T = f.grab ? 2.12 : spread(f, lo, hi); f.y0 = PAN; f.t0 = t; f.v = -GRAV * T / 2; f.land = t + T; f.spin = pick([-1, 1]) * (T > 1.8 ? 2 : 1);
    };
    const enter = () => { // 新的料理從上面掉下來，位置不跟別的重複
      const free = [0, 1, 2, 3].filter(i => !foods.some(f => f.col === i)); let cols = free; if (!foods.length) cols = [1, 2].filter(i => free.includes(i)); else if (!foods.some(f => f.col < 2)) cols = free.filter(i => i < 2);
      if (!bag.length) bag = shuffle([0, 1, 2, 3]); const f = { kind: bag.pop(), col: pick(cols), y0: -40, t0: t, v: 0, spin: 0, land: 0 }; f.x = COL[f.col];
      const T = spread(f, 1.25, 1.75); f.v = (PAN + 40 - GRAV / 2 * T * T) / T; f.land = t + T; foods.push(f);
    };
    return {
      foods, floor, get x() { return px; }, get now() { return t; },
      down(x) { touch = x; }, move(x) { if (touch != null) touch = x; }, up() { touch = null; },
      step(dt) {
        dt = Math.max(0, dt); t += dt; kick += dt; glad -= dt; sad -= dt;
        const k = (g.keys.ArrowRight ? 1 : 0) - (g.keys.ArrowLeft ? 1 : 0), goal = clamp(k ? px + k * 99 : touch ?? px, COL[0] - 14, COL[3] + 10), v = clamp(goal - px, -RUN * dt, RUN * dt); px += v; walk = Math.abs(v) > .3 ? walk + Math.abs(v) * .08 : 0;
        if (born < ADD.length && t >= ADD[born]) { born++; enter(); }
        for (let i = back.length; i--;) if ((back[i] -= dt) <= 0) { back.splice(i, 1); enter(); }
        for (const f of foods) {
          if (f.hold) { if (t >= f.free) { f.hold = false; f.y0 = CATY; f.v = 0; f.t0 = t; f.spin = 0; } continue; }
          const y = yOf(f);
          if (f.grab && t > f.t0 + 1 && y >= CATY - 2) { // 貓咪攔住，過一會兒才放手
            const fall = Math.sqrt(2 * (PAN - CATY) / GRAV); f.grab = false; f.hold = true; f.land = 0; f.free = t + spread(f, HOLD[0] + fall, HOLD[1] + fall) - fall; f.land = f.free + fall; reach = [f.x, CATY]; g.pop(f.x, CATY - 40, '喵～', '#fff'); continue;
          }
          if (!f.lost && t >= f.land) {
            if (Math.abs(px - f.x) <= CATCH) { g.score++; kick = 0; glad = .35; g.pop(f.x, PAN - 46, '+1', '#ffe36b'); toss(f); }
            else if (t > f.land + .07) { f.lost = true; sad = .7; }
          }
          if (f.lost && y >= FLOOR - 10) { f.gone = true; floor.push({ kind: f.kind, x: f.x, t: 0 }); g.pop(f.x, FLOOR - 50, '掉了！', '#ffd0d6'); back.push(.25); }
        }
        for (let i = foods.length; i--;) if (foods[i].gone) foods.splice(i, 1);
        const held = foods.find(f => f.hold), soon = held || foods.find(f => f.grab && t > f.land - 1.5); if (soon) reach = [soon.x, CATY]; paw = clamp(paw + (soon ? dt : -dt) * 4, 0, 1);
        for (const f of floor) f.t += dt;
        const d = dogy; if (!d.on && floor.length) { d.on = true; d.food = null; d.way = floor[0].x < 180 ? 1 : -1; d.x = d.way > 0 ? -50 : 410; }
        if (d.on) { d.x += d.way * 430 * dt; for (let i = floor.length; i--;) if (!d.food && (d.x + d.way * 30 - floor[i].x) * d.way >= 0) { d.food = floor[i]; floor.splice(i, 1); } if (d.x < -60 || d.x > 420) d.on = false; }
      },
      draw(c) {
        // 廚房
        c.fillStyle = '#cfe8e2'; c.fillRect(0, 0, W, 400); c.strokeStyle = '#b9dad3'; c.lineWidth = 2; c.beginPath(); for (let x = 30; x < W; x += 50) { c.moveTo(x, 0); c.lineTo(x, 400); } for (let y = 30; y < 400; y += 50) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
        box(c, 134, 46, 124, 104, 8, '#fffaf0'); c.fillStyle = grad(c, 54, 142, '#8fd0f0', '#eaf7f3'); c.fillRect(142, 54, 108, 88); disc(c, 226, 76, 11, '#fff3c9'); disc(c, 172, 140, 34, '#a9d6a0', 18); disc(c, 226, 142, 36, '#94c98e', 14); c.fillStyle = '#cfe8e2'; c.fillRect(134, 150, 124, 12); box(c, 128, 146, 136, 9, 4, '#e6cfa8'); line(c, [[196, 54], [196, 146]], '#fffaf0', 5);
        box(c, 0, 302, W, 98, 0, '#e9c48f'); box(c, 0, 294, W, 13, 3, '#b98250'); for (let x = -28; x < W; x += 84) { box(c, x + 6, 316, 72, 74, 6, '#dfb47a'); box(c, x + 34, 326, 18, 5, 2.5, '#a8703f'); }
        c.globalAlpha = .8; box(c, 316, 262, 36, 32, 6, '#e2705c'); box(c, 311, 258, 46, 8, 4, '#c9533f'); disc(c, 334, 255, 4, '#c9533f'); box(c, 282, 270, 20, 24, 5, '#f4f0e4'); c.globalAlpha = 1; // 湯鍋和調味罐
        c.fillStyle = '#f3dcc0'; c.fillRect(0, 396, W, 84); c.save(); c.beginPath(); c.rect(0, 396, W, 84); c.clip(); c.strokeStyle = '#dcb994'; c.lineWidth = 2; c.beginPath(); for (let i = -9; i < 10; i++) { c.moveTo(180 + i * 42, 396); c.lineTo(180 + i * 76, 480); } for (const y of [397, 416, 444]) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); c.restore();
        // 架子和貓咪
        box(c, -6, CATY + 20, 88, 12, 4, INKB); box(c, -6, CATY + 22, 86, 7, 3, '#c98a4c'); line(c, [[12, CATY + 32], [12, CATY + 50]], INKB, 6); line(c, [[62, CATY + 32], [62, CATY + 50]], INKB, 6);
        at(c, 42, CATY + 20, 1, k => cat(k, t, paw > 0));
        // 下一個會落下的地方
        const next = foods.filter(f => !f.lost && !f.hold && f.land - t < .95).sort((a, b) => a.land - b.land)[0];
        if (next) { const a = clamp((.95 - next.land + t) * 4, 0, 1); c.globalAlpha = a; disc(c, next.x, FLOOR - 8, 34, '#ffd23f88', 9); c.strokeStyle = '#e59a1c'; c.lineWidth = 3; c.beginPath(); c.ellipse(next.x, FLOOR - 8, 34, 9, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
        // 小妤和鍋子
        const dip = kick < .22 ? Math.sin(kick / .22 * Math.PI) * -12 + 3 : 0, gx = px - 70, s = 1.12, hx = (px - 50 - gx) / (.48 * s), hy = 445 + (PAN + 12 + dip - 440) / (.48 * s);
        disc(c, gx, 441, 30, '#00000030', 6); at(c, gx, 440 - 44 * s, s, k => cook(k, { look: 1, smile: glad > 0, step: walk, t, hands: [sad > 0 ? [-56, 340] : [-44, 388], [hx, hy]] }));
        at(c, px, PAN + 5 + dip, 1, pan); disc(c, px - 50, PAN + 13 + dip, 6.5, INKB); disc(c, px - 50, PAN + 13 + dip, 5, Girl.SKIN);
        // 料理
        if (paw > 0) { const a = [60, CATY + 14], b = [a[0] + (reach[0] - 22 - a[0]) * paw, a[1] + (reach[1] + 8 - a[1]) * paw]; line(c, [a, b], INKB, 17); line(c, [a, b], '#8d97a8', 12); disc(c, ...b, 11, INKB); disc(c, ...b, 8.7, '#f3eee6'); }
        for (const f of foods) { const q = f.hold || f.lost || !f.spin ? 0 : clamp((t - f.t0) / (f.land - f.t0), 0, 1); at(c, f.x, yOf(f) - 8, 1, FOOD[f.kind], f.hold ? Math.sin(t * 14) * .1 : f.lost ? (t - f.land) * 3 : q * f.spin * Math.PI * 2); }
        for (const f of floor) at(c, f.x, FLOOR - 4, .9, FOOD[f.kind], .2);
        if (dogy.on) { c.save(); c.translate(dogy.x, FLOOR + 14); c.scale(dogy.way, 1); dog(c, t, dogy.food); c.restore(); }
        if (t < 3.2) { box(c, 62, 448, 236, 27, 13.5, '#17324ad9'); words(c, '按住左右拖，用鍋子接住', 180, 462, 16, '#fff'); }
      }
    };
  }
});
}
