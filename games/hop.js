// 跳上雲端：小妤自己一直往上跳，手指左右滑帶她踩雲，15 秒內看能跳多高
{
// 可以調整的數字：JUMP 跳一次的高度、AIR 跳一次的秒數、SPRING 蘑菇彈多高、RUN 左右移動最快每秒幾格、METER 幾格算 1 公尺
// GAP 上下兩朵雲的距離（一開始、後來）、WIDE 雲的寬度（一開始、後來）、HARD 爬到多高（格）就到最難
const HOP = { JUMP: 128, AIR: .8, SPRING: 300, RUN: 460, METER: 20, GAP: [64, 90], WIDE: [88, 68], HARD: 1500 };
const INKB = '#54291c', FLOOR = 424, LEAD = 196; // FLOOR 草地在畫面上的高度；LEAD 她離地超過這麼高，畫面就跟著往上
const mix = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const SKY = [[0, '#58b0e6', '#dff3fb'], [700, '#5a9fe0', '#ffe1b8'], [1300, '#4a5fae', '#f6a98e'], [2000, '#1c2a5e', '#5a5fa6']]; // 越高越晚：白天、傍晚、晚上
const sky = h => { let i = 0; while (i < SKY.length - 2 && h > SKY[i + 1][0]) i++; const [a, b] = [SKY[i], SKY[i + 1]], f = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [mix(a[1], b[1], f), mix(a[2], b[2], f)]; };
// 雲：踩的地方在 y = 0，w 是寬度
const PUFF = [[-.36, 7, .15], [-.15, 3, .19], [.11, 4, .18], [.35, 7, .15]];
const cloud = (c, w, top, low) => {
  for (const [o, f] of [[2.2, INKB], [0, low]]) { box(c, -w / 2 - o, 3 - o, w + o * 2, 18 + o * 2, 10 + o, f); for (const [x, y, r] of PUFF) disc(c, x * w, y + 3, r * w + o, f, r * w * .62 + o); }
  for (const [x, y, r] of PUFF) disc(c, x * w, y + 1, r * w * .9, top, r * w * .46); box(c, -w / 2 + 3, 3, w - 6, 10, 5, top);
};
const LOOK = {
  calm: (c, w) => cloud(c, w, '#ffffff', '#cfe4f2'),
  move: (c, w, t) => { for (const d of [-1, 1]) at(c, d * (w / 2 - 2), 10, 1, k => { k.scale(d, 1); for (const [o, f] of [[2, INKB], [0, '#ffe08a']]) for (const [x, y, r] of [[9, -3, 9], [16, -7, 6]]) disc(k, x, y, r + o, f, r * .55 + o); }, d * Math.sin(t * 12) * .35); cloud(c, w, '#fffbe6', '#f2d98c'); }, // 有翅膀、會左右飄
  weak: (c, w) => { cloud(c, w, '#a9b3c4', '#7d889c'); line(c, [[-8, 3], [-2, 9], [-7, 14], [0, 20]], '#4d566b', 2.5); line(c, [[w * .2, 6], [w * .26, 12]], '#4d566b', 2); }, // 灰色有裂痕，踩一次就散
  spring: (c, w, t, press = 0) => { // 大蘑菇，踩了會扁一下再彈起來
    c.save(); c.translate(0, press * 9); c.scale(1 + press * .12, 1 - press * .35);
    box(c, -13, 12, 26, 24, 8, INKB); box(c, -11, 12, 22, 22, 7, '#fff1d8');
    for (const [o, f] of [[2.2, INKB], [0, '#e8503f']]) { c.fillStyle = f; c.beginPath(); c.moveTo(-w / 2 - o, 19 + o); c.quadraticCurveTo(-w / 2 - o, -2 - o, 0, -2 - o); c.quadraticCurveTo(w / 2 + o, -2 - o, w / 2 + o, 19 + o); c.quadraticCurveTo(0, 25 + o, -w / 2 - o, 19 + o); c.fill(); }
    disc(c, -w * .27, 11, 7, '#fff6e6', 4.5); disc(c, 2, 6, 9, '#fff6e6', 5); disc(c, w * .29, 12, 6, '#fff6e6', 4); c.restore();
  }
};
const balloons = (c, x, y, t) => { for (const [dx, dy, f] of [[-15, -50, '#f0604d'], [15, -52, '#4fa9de'], [0, -66, '#ffc72e']]) { const a = x + dx + Math.sin(t * 6) * 2; line(c, [[x, y], [a, y + dy + 15]], INKB, 1.6); disc(c, a, y + dy, 15, INKB, 18); disc(c, a, y + dy, 13, f, 16); disc(c, a - 4, y + dy - 6, 3.5, '#ffffffb0', 5); } };
defineGame({
  id: 'hop', name: '跳上雲端', how: '小妤會自己一直跳，手指左右滑，帶她踩著雲往上跳。灰雲踩一次就散，踩到蘑菇會彈很高。', time: 15, full: 60, unit: ' 公尺',
  say: s => `跳到 ${s} 公尺高`,
  icon(c) { box(c, 4, 4, 92, 92, 18, '#6bb9ea'); at(c, 30, 80, .55, k => LOOK.calm(k, 80)); at(c, 76, 30, .5, k => LOOK.calm(k, 72)); at(c, 42, 44, .72, k => S.girl(k, { smile: true, look: 1, hands: [[-62, 322], [62, 322]] })); },
  make(g) {
    const { JUMP, AIR, SPRING, RUN, METER, GAP, WIDE, HARD } = HOP, G = 8 * JUMP / AIR / AIR, UP = Math.sqrt(2 * G * JUMP), HIGH = Math.sqrt(2 * G * SPRING);
    const pads = [], puffs = [], stars = Array.from({ length: 34 }, () => [rnd(0, W), rnd(0, H), rnd(.8, 2)]);
    // h 是腳的高度（草地是 0，往上變大），cam 是畫面已經往上移了多少
    let t = 0, x = W / 2, aim = x, h = 0, v = UP, cam = 0, best = 0, lean = 0, squash = 0, lift = null, nextSpring = 4, plain = 3;
    const sy = a => FLOOR - a + cam, where = p => p.kind === 'move' ? p.x + Math.sin(t * p.rate + p.off) * p.far : p.x;
    const grow = top => { // 往上補雲：下一朵一定在跳得到的距離內，不會正好在頭頂，也不會連續兩朵灰雲
      while (!pads.length || pads.at(-1).h < top) {
        const last = pads.at(-1) || { h: 0, x: W / 2, kind: 'calm' }, n = pads.length, f = clamp(last.h / HARD, 0, 1), w = WIDE[0] + (WIDE[1] - WIDE[0]) * f;
        let kind = 'calm'; if (n === nextSpring) { kind = 'spring'; nextSpring += 7 + Math.floor(rnd(0, 3)); } else if (n >= plain) { const r = Math.random(); if (r < .14 + .2 * f) kind = 'move'; else if (r < .34 + .3 * f && last.kind !== 'weak') kind = 'weak'; }
        const far = kind === 'move' ? rnd(28, 52) : 0, edge = w / 2 + 6 + far; let px; do px = rnd(edge, W - edge); while (Math.abs(px - last.x) < (n ? 46 : 84) || Math.abs(px - last.x) > 175);
        pads.push({ h: last.h + (n ? rnd(.9, 1.08) * (GAP[0] + (GAP[1] - GAP[0]) * f) : 70), x: px, w: kind === 'spring' ? 72 : w, kind, far, rate: rnd(1.3, 2), off: rnd(0, 6), gone: 0, press: 0 });
      }
    };
    grow(700);
    const fall = () => { // 掉到畫面下面：氣球帶她回到最低的一朵穩的雲，已經跳到的高度不變
      for (const p of pads) p.gone = 0;
      const to = pads.find(p => p.h > cam - FLOOR + 380 + 20 && p.kind !== 'weak' && p.kind !== 'spring') || pads.at(-1);
      lift = { t: 0, x, h: cam - (H - FLOOR) - 70, to }; g.pop(180, 400, '氣球來幫忙！', '#fff');
    };
    return {
      pads, where, get x() { return x; }, get h() { return h; }, get v() { return v; }, get lift() { return lift; }, get cam() { return cam; },
      step(dt) {
        dt = Math.max(0, dt); t += dt; squash = Math.max(0, squash - dt * 6);
        for (const p of pads) { p.press = Math.max(0, p.press - dt * 4); if (p.gone) p.gone += dt; }
        for (const p of puffs) p.t += dt;
        if (lift) { // 氣球帶著往上飛 0.9 秒
          lift.t += dt / .9; const f = Math.min(1, lift.t), e = f * f * (3 - 2 * f), tx = where(lift.to); x = lift.x + (tx - lift.x) * e; h = lift.h + (lift.to.h + 14 - lift.h) * e;
          if (f >= 1) { h = lift.to.h; v = UP; squash = 1; aim = x; lift = null; } return;
        }
        if (g.keys.ArrowLeft) aim = x - 60; if (g.keys.ArrowRight) aim = x + 60; aim = clamp(aim, 20, W - 20);
        const s = clamp((aim - x) * 14, -RUN, RUN); x += Math.abs(s * dt) > Math.abs(aim - x) ? aim - x : s * dt; lean += (clamp(s / RUN, -1, 1) - lean) * Math.min(1, dt * 12);
        const from = h; h += v * dt - G * dt * dt / 2; v -= G * dt;
        if (v < 0) {
          const hit = pads.filter(p => !p.gone && from >= p.h && h <= p.h && Math.abs(x - where(p)) < p.w / 2 + 11).at(-1);
          if (hit) {
            h = hit.h; v = UP; squash = 1;
            if (hit.kind === 'spring') { v = HIGH; hit.press = 1; g.pop(x, sy(h) - 70, '彈！', '#ffe36b'); }
            if (hit.kind === 'weak') { hit.gone = .001; puffs.push({ x: where(hit), h: hit.h, w: hit.w, t: 0 }); }
          } else if (h <= 0 && cam < 90) { h = 0; v = UP; squash = 1; }
        }
        best = Math.max(best, h); cam = Math.max(cam, h - LEAD); grow(cam + 700);
        g.score = Math.max(0, Math.floor((best - JUMP) / METER)); // 在草地上原地跳是 0 公尺
        if (sy(h) > H + 70) fall();
      },
      down(px) { aim = px; }, move(px) { aim = px; },
      draw(c) {
        const [a, b] = sky(cam); c.fillStyle = grad(c, 0, H, a, b); c.fillRect(0, 0, W, H);
        const night = clamp((cam - 900) / 700, 0, 1); if (night) { c.globalAlpha = night; for (const [x, y, r] of stars) disc(c, x, (y + cam * .12) % H, r, '#fff8d8'); c.globalAlpha = 1; }
        disc(c, 296, 74 + cam * .22, 27, '#fff3c9'); { const m = cam * .22 - 330; disc(c, 76, m, 26, '#fff0b8'); disc(c, 88, m - 7, 22, sky(cam)[0]); } // 太陽慢慢落下，月亮升上來
        for (let i = 0; i < 3; i++) { const y = (i * 190 + 60 + cam * .35) % 570 - 50, x = (i * 137 + t * 7) % 440 - 40; for (const [d, r] of [[0, 30], [26, 22], [-25, 20]]) disc(c, x + d, y, r, '#ffffff26', r * .4); } // 遠方淡淡的雲，不能踩
        if (cam < 260) { // 農場
          c.save(); c.translate(0, cam); disc(c, 60, 400, 190, '#8fc48a', 70); disc(c, 310, 405, 200, '#74b277', 76); at(c, 40, 372, .55, S.tree); at(c, 322, 378, .48, S.tree);
          c.fillStyle = grad(c, FLOOR - 8, H, '#63b257', '#3c8449'); c.fillRect(0, FLOOR - 8, W, 80); line(c, [[-5, FLOOR - 8], [365, FLOOR - 8]], '#a2dc84', 4); for (let i = 0; i < 8; i++) { const q = i * 49 + 12, z = FLOOR + 14 + i * 17 % 32; for (let k = 0; k < 5; k++) disc(c, q + Math.cos(k * 1.257) * 4, z + Math.sin(k * 1.257) * 4, 3, '#fff'); disc(c, q, z, 2.4, '#ffc72e'); } c.restore();
        }
        for (let m = 10; m * METER + JUMP < cam + 480; m += 10) { const y = sy(m * METER + JUMP); if (y > H + 10) continue; c.setLineDash([3, 9]); line(c, [[6, y], [W - 52, y]], '#ffffff66', 2); c.setLineDash([]); words(c, String(m), W - 24, y, 16, '#ffffffd0', 900); } // 每 10 公尺一條線，她的腳越過就算到了
        for (const p of pads) { const y = sy(p.h); if (p.gone || y < -40 || y > H + 30) continue; at(c, where(p), y, 1, k => LOOK[p.kind](k, p.w, t, p.press)); }
        for (const p of puffs) if (p.t < .45) { const f = p.t / .45; c.globalAlpha = 1 - f; for (const [q, r, z] of PUFF) disc(c, p.x + q * p.w * (1 + f * .8), sy(p.h) + r + f * 34, z * p.w * (1 - f * .5), '#a9b3c4'); c.globalAlpha = 1; }
        // 小妤：往上時兩手舉高，落下時手張開，落地時扁一下
        const up = lift || v > 60, y = sy(h), k = .78, q = squash * .16;
        if (h < 140 && cam < 60 && !lift) disc(c, x, sy(0) + 3, 26 - h * .1, '#0002', 6 - h * .025);
        if (lift) balloons(c, x + 27, y - 64, t);
        c.save(); c.translate(x, y); c.rotate(lean * .1); c.scale(k * (1 + q), k * (1 - q)); c.translate(0, -44);
        S.girl(c, { look: lean > .25 ? 1 : lean < -.25 ? -1 : 0, smile: !!up, t, step: up ? 0 : t * 16, hands: lift ? [[-40, 395], [70, 318]] : up ? [[-62, 322], [62, 322]] : [[-66, 358], [66, 358]] }); c.restore();
      }
    };
  }
});
}
