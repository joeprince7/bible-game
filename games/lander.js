// 月球登陸：按住噴火減速，讓小妤的太空船輕輕降落在平台上，一局三次
{
const COCOA = '#54291c';
const SOFT = 95, HARD = 165; // 落地速度（每秒幾格）：不超過 SOFT 是輕輕降落，超過 HARD 是撞上去
const DROPS = [{ g: 125, pad: 124 }, { g: 145, pad: 112 }, { g: 165, pad: 100 }]; // 三次降落的重力和平台寬度，越來越難
const LIFT = 385, GROUND = 398;
const fill = (c, f, d, w = 2.5) => { const p = new Path2D(d); c.lineJoin = 'round'; c.strokeStyle = COCOA; c.lineWidth = w * 2; c.stroke(p); c.fillStyle = f; c.fill(p); };
const ship = (c, { fire = 0, smile = false, dizzy = false, look = 0, t = 0 } = {}) => { // 原點在腳底中央，約 80 x 100
  if (fire > 0) { const l = (24 + Math.sin(t * 60) * 5) * fire; for (const [w, h, f] of [[13, l + 8, '#ff7a2e'], [9, l, '#ffc72e'], [4.5, l * .6, '#fffbe0']]) { c.fillStyle = f; c.beginPath(); c.moveTo(-w, -13); c.quadraticCurveTo(-w * .9, h * .5 - 10, 0, h - 8); c.quadraticCurveTo(w * .9, h * .5 - 10, w, -13); c.fill(); } }
  for (const d of [-1, 1]) { line(c, [[d * 19, -27], [d * 32, -4]], COCOA, 9); line(c, [[d * 19, -27], [d * 32, -4]], '#c9d3dc', 4.5); box(c, d * 33 - 11, -7, 22, 8, 4, COCOA); box(c, d * 33 - 8.5, -5, 17, 4, 2, '#f2b632'); }
  fill(c, '#7d8b99', 'M-9-22L9-22L13-12L-13-12Z');
  disc(c, 0, -66, 32, COCOA); disc(c, 0, -66, 29.5, '#27507c');
  c.save(); c.beginPath(); c.arc(0, -66, 29.5, 0, 7); c.clip(); at(c, 0, -65, .4, k => { k.save(); k.scale(.926, .926); k.translate(0, -305); Girl.body(k); k.restore(); Girl.hairBack(k); k.save(); k.scale(.926, .926); k.translate(0, -305); Girl.body(k); k.restore(); Girl.face(k, look, smile); }); c.restore();
  c.strokeStyle = '#ffffffb0'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, -66, 25.5, 3.5, 4.3); c.stroke();
  fill(c, '#fff6e6', 'M-30-45Q0-37 30-45Q36-34 28-22Q0-16-28-22Q-36-34-30-45Z'); c.fillStyle = '#e2573f'; c.fill(new Path2D('M-32-34Q0-25 32-34Q31-28 28.5-23Q0-17-28.5-23Q-31-28-32-34Z'));
  for (const x of [-17, 0, 17]) { disc(c, x, -35 + (x ? 0 : 2), 4.4, COCOA); disc(c, x, -35 + (x ? 0 : 2), 2.8, '#ffd24a'); }
  line(c, [[0, -98], [0, -108]], COCOA, 4); disc(c, 0, -110, 5.5, COCOA); disc(c, 0, -110, 3.5, '#ff7d6b');
  if (dizzy) for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.571; star(c, Math.cos(a) * 38, -96 + Math.sin(a) * 9, 7, '#ffd24a'); }
};
const star = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
defineGame({
  id: 'lander', name: '月球登陸', how: '按住畫面會噴火減速，船會往手指那邊飛。輕輕降落在平台上，一共三次。', time: 15, full: 5,
  say: s => s >= 6 ? '三次都輕輕降落，太完美了！' : s ? `登陸拿到 ${s} 分` : '太空船撞得滿頭包',
  icon(c) { box(c, 4, 4, 92, 92, 18, '#1d2f5e'); for (const [x, y, r] of [[20, 24, 5], [80, 20, 4], [84, 52, 3], [16, 56, 3]]) star(c, x, y, r, '#ffe9a8'); c.save(); c.beginPath(); c.roundRect(4, 4, 92, 92, 18); c.clip(); disc(c, 50, 120, 70, '#d9d5e4', 40); disc(c, 22, 91, 9, '#b5afc8', 3); c.restore(); at(c, 50, 84, .62, k => ship(k, { smile: true })); },
  make(g) {
    const NEXT = [105, 432, 150, 40], side = pick([-1, 1]);
    // 第一次在正下方，後兩次平台在另一邊，要飛過去
    const plan = DROPS.map((d, i) => { const s = i === 1 ? side : -side; return { ...d, half: d.pad / 2, padX: i ? 180 + s * rnd(62, 88) : 180, from: i ? 180 - s * rnd(45, 65) : 180, rank: 0 }; });
    const sky = Array.from({ length: 34 }, () => [rnd(0, W), rnd(0, 300), rnd(.8, 2.1), rnd(0, 6)]);
    let t = 0, n = 0, x = 180, y = 45, vx = 0, vy = 60, fire = 0, touch = null, keyed = false, landed = -1, slide = 1, hop = 0, over = false, wait = 0, dust = [];
    const puff = (k, v) => { for (let i = 0; i < k; i++) { const d = i % 2 ? 1 : -1; dust.push({ x: x + d * rnd(8, 34), y: GROUND, vx: d * rnd(30, v), vy: -rnd(8, 50), r: rnd(4, 9), t: .6 }); } };
    const land = () => {
      const p = plan[n], v = vy, on = Math.abs(x - p.padX) < p.half - 4;
      p.rank = v > HARD ? 0 : v <= SOFT && on ? 2 : v <= SOFT || on ? 1 : 0; g.score += p.rank; landed = 0; hop = v > HARD ? 1 : 0; fire = 0; vx = vy = 0; y = GROUND; puff(p.rank === 2 ? 8 : 18, p.rank === 2 ? 70 : 150);
      g.pop(x, 262, p.rank === 2 ? '輕輕降落 +2' : v > HARD ? '砰！撞上去了' : on ? '有點重 +1' : p.rank ? '沒降在平台上 +1' : '沒降在平台上', p.rank === 2 ? '#8ff0a4' : p.rank ? '#ffe36b' : '#ffb3a6');
    };
    return {
      get ship() { return { x, y, vx, vy, n, landed, over, wait, pad: plan[n], GROUND, SOFT, HARD }; },
      step(raw) {
        const dt = Math.max(0, raw); t += dt; // 真的手機上第一格可能是負的
        for (const d of dust) { d.t -= dt; d.x += d.vx * dt; d.y += d.vy * dt; } dust = dust.filter(d => d.t > 0);
        if (over) { wait += dt; g.left = Math.max(.001, g.left + (g.left > .001 ? raw : 0)); if (wait > .8 && (g.keys[' '] || g.keys.Enter) && !keyed) g.done = true; keyed = g.keys[' ']; return; } // 結束後畫面停住，按「下一步」才結束這一局
        slide = Math.min(1, slide + dt / .4);
        if (landed >= 0) {
          landed += dt; if (landed > .7) { if (n === 2) { over = true; keyed = g.keys[' ']; touch = null; } else { n++; landed = -1; slide = 0; x = plan[n].from; y = 45; vx = 0; vy = 80; } }
        } else {
          const p = plan[n], key = g.keys[' '] || g.keys.ArrowUp || g.keys.ArrowLeft || g.keys.ArrowRight, on = touch !== null || key; // 鍵盤：空白鍵或上鍵噴火，左右鍵邊噴邊轉
          fire = clamp(fire + (on ? dt : -dt) * 12, 0, 1); vy = clamp(vy + (p.g - (on ? LIFT : 0)) * dt, -70, 290);
          const want = touch !== null ? clamp((touch - x) * 2.4, -120, 120) : ((g.keys.ArrowRight ? 1 : 0) - (g.keys.ArrowLeft ? 1 : 0)) * 110;
          vx += (want - vx) * Math.min(1, dt * (on ? 7 : 1.5)); x = clamp(x + vx * dt, 36, W - 36); y += vy * dt; if (y < 112 && vy < 0) { y = 112; vy = 0; }
          if (on && y > GROUND - 75 && Math.random() < dt * 40) puff(2, 110);
          if (y >= GROUND) land();
        }
        if (g.left <= .02) { over = true; wait = 0; g.left = .001; touch = null; fire = 0; keyed = g.keys[' ']; }
      },
      down(px, py) { if (over) { if (wait > .8 && Math.abs(px - 180) < 90 && py > NEXT[1] - 12) g.done = true; return; } touch = px; },
      move(px) { if (touch !== null) touch = px; },
      up() { touch = null; },
      draw(c) {
        c.fillStyle = grad(c, 0, 400, '#142250', '#5a4f93'); c.fillRect(0, 0, W, H);
        for (const [a, b, r, k] of sky) disc(c, a, b, r * (.8 + Math.sin(t * 2 + k) * .25), '#fff6d8');
        disc(c, 292, 74, 34, '#3f9bd6'); c.save(); c.beginPath(); c.arc(292, 74, 34, 0, 7); c.clip(); disc(c, 278, 62, 16, '#6cb35c', 11); disc(c, 306, 88, 18, '#6cb35c', 10); disc(c, 300, 52, 12, '#ffffffcc', 4); disc(c, 276, 84, 13, '#ffffffcc', 4); disc(c, 318, 92, 34, '#14225055', 44); c.restore(); // 地球
        disc(c, 60, 400, 150, '#8580ab', 62); disc(c, 310, 404, 170, '#756f9f', 74);
        const e = 1 - (1 - slide) ** 3;
        for (const [i, off] of e < 1 ? [[n - 1, -e * 400], [n, (1 - e) * 400]] : [[n, 0]]) { const p = plan[i]; c.save(); c.translate(off, 0);
          c.fillStyle = grad(c, 384, H, '#dcd8e8', '#a8a1c0'); c.beginPath(); c.moveTo(-22, H); c.lineTo(-22, 392); for (let a = -20; a <= 384; a += 12) c.lineTo(a, 391 + Math.sin(a * .05 + i * 2) * 3); c.lineTo(384, H); c.fill();
          for (const [a, b, r] of [[44, 420, 22], [318, 416, 17], [120, 456, 30], [262, 452, 24], [200, 428, 11]]) { const q = (a + i * 57) % 340 + 10; disc(c, q, b, r, '#8f88ab', r * .3); disc(c, q, b + 2.5, r * .88, '#bdb7d0', r * .22); }
          const [l, w] = [p.padX - p.half, p.pad]; box(c, l + 8, 402, 10, 16, 2, COCOA); box(c, l + w - 18, 402, 10, 16, 2, COCOA); box(c, l - 2, 394, w + 4, 15, 6, COCOA); box(c, l, 396, w, 11, 4, '#f2b632'); for (let a = l + 10; a < l + w - 12; a += 22) { c.fillStyle = '#3b3f58'; c.beginPath(); c.moveTo(a + 4, 396); c.lineTo(a + 13, 396); c.lineTo(a + 9, 407); c.lineTo(a, 407); c.fill(); }
          const lit = Math.sin(t * 7) > 0; for (const d of [-1, 1]) { disc(c, p.padX + d * (p.half + 1), 391, 6, COCOA); disc(c, p.padX + d * (p.half + 1), 391, 4, lit ? '#8ff0a4' : '#3f9a55'); }
          if (i < n) at(c, this.last[0], this.last[1], .82, k => ship(k, { smile: p.rank > 0, t }));
          c.restore(); }
        for (const d of dust) { c.globalAlpha = clamp(d.t * 1.6, 0, 1); disc(c, d.x, d.y, d.r * (1.6 - d.t), '#eeeaf6'); } c.globalAlpha = 1;
        const p = plan[n], down = landed >= 0, bump = down && hop ? Math.abs(Math.sin(Math.min(landed / .5, 1) * 6.283)) * 26 * (1 - Math.min(landed / .5, 1)) : 0;
        if (!down) disc(c, x, 401, 12 + 20 * clamp((y - 60) / 340, 0, 1), '#17123a55', 4);
        if (down) this.last = [x, y];
        at(c, x, y - bump, .82, k => ship(k, { fire, t, smile: down && p.rank > 0, dizzy: down && !p.rank, look: down ? 0 : clamp(vx / 60, -1, 1) }), down ? (hop ? Math.sin(landed * 22) * .16 * Math.max(0, 1 - landed / .6) : 0) : clamp(vx / 120, -1, 1) * .13);
        if (down && p.rank === 2) { const f = clamp(landed / .25, 0, 1), a = x + (x > 300 ? -46 : 46); line(c, [[a, 396], [a, 396 - 58 * f]], COCOA, 5); line(c, [[a, 396], [a, 396 - 58 * f]], '#fff6e6', 2); if (f === 1) { const q = Math.sin(t * 9) * 3; fill(c, '#5fb4e0', `M${a} 339Q${a + 13} ${335 + q} ${a + 26} ${341 + q}L${a + 26} ${357 + q}Q${a + 13} ${352 + q} ${a} 357Z`, 1.5); for (let i = 0; i < 6; i++) disc(c, a + 13 + Math.cos(i * 1.047) * 3.6, 347 + q + Math.sin(i * 1.047) * 3.6, 2.4, '#fff'); disc(c, a + 13, 347 + q, 2.4, '#ffc72e'); } }
        if (!down && !over && slide === 1) { // 船旁邊的速度牌：綠色就能輕輕降落
          const [s, f, k] = vy <= SOFT ? ['剛好', '#2f8f4e', '#fff'] : vy <= HARD ? ['稍快', '#ffc72e', INK] : ['太快', '#d8382c', '#fff'], a = x + (x > 250 ? -62 : 62), b = y - 54; box(c, a - 27, b - 15, 54, 30, 15, '#fff'); box(c, a - 25, b - 13, 50, 26, 13, f); words(c, s, a, b + 1, 17, k, 900); }
        for (let i = 0; i < 3; i++) { const q = plan[i], now = i === n && !down; disc(c, 26 + i * 30, 26, 12, now ? '#fff' : '#ffffff55'); disc(c, 26 + i * 30, 26, 10, i < n || (i === n && down) ? ['#d8382c', '#e0a21a', '#2f8f4e'][q.rank] : '#28346a'); words(c, i < n || (i === n && down) ? ['0', '+1', '+2'][q.rank] : i + 1, 26 + i * 30, 27, 14, '#fff', 900); }
        if (!over && !down && n < 2) { box(c, 34, 438, 292, 30, 15, '#17324acc'); words(c, n ? '按在平台那一邊，船就會飛過去' : '按住噴火減速，放開就會往下掉', 180, 454, 16, '#fff', 700); }
        if (over) { box(c, 72, 186, 216, 50, 25, '#17324ae6'); words(c, landed < 0 ? `時間到，拿到 ${g.score} 分` : g.score === 6 ? '完美登陸！' : `登陸拿到 ${g.score} 分`, 180, 212, 20, '#ffe36b', 900); const [a, b, w, h] = NEXT; box(c, a, b + 3, w, h, 20, '#8e211a'); box(c, a, b, w, h - 1, 20, '#c9382c'); words(c, '下一步', 172, b + 20, 20, '#fff', 900); line(c, [[212, b + 13], [220, b + 20], [212, b + 27]], '#fff', 4); }
      }, last: [180, 398]
    };
  }
});
}
