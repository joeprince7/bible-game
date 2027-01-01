// 小妤下樓梯：階梯一直往上升，按住左邊或右邊帶小妤走，一階一階往下踩，15 秒內看能踩幾階
{
// 可以調整的數字：RISE 階梯上升的速度（一開始、後來，每秒幾格）、GAP 上下兩階的距離、WIDE 階梯寬度（一開始、後來）
// WALK 走路速度、ROLL 滾木帶人的速度、FALL 往下掉多快、FAST 掉落最快的速度、BOUNCE 蘑菇彈多高、CRACK 裂開的木板撐幾秒、STUCK 踩到栗子刺停幾秒
// KINDS 特別階梯出現的機會：roll 滾木、spring 蘑菇、crack 裂木板、burr 栗子刺（旁邊一定另有一塊安全的木板）
const STAIRS = { RISE: [72, 112], GAP: 74, WIDE: [104, 84], WALK: 215, ROLL: 75, FALL: 1000, FAST: 360, BOUNCE: 46, CRACK: .35, STUCK: .55, KINDS: { roll: .18, spring: .12, crack: .17, burr: .2 } };
const INKB = '#54291c', L = 26, R = W - 26, TOP = 92, SIZE = .62, EDGE = 9; // L、R 左右的土牆；TOP 腳升到這個高度，頭就碰到上面的刺；EDGE 腳超出階梯邊緣多少還站得住
const mix = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const WALL = [[0, '#d3eef5', '#a8713f'], [700, '#d5dcf7', '#8a5d54'], [1400, '#e0cdf3', '#5d4a7a']]; // 越深顏色越不同：深度、牆壁、兩側的土
const wall = d => { const i = d < 700 ? 0 : 1, [a, b] = [WALL[i], WALL[i + 1]], f = clamp((d - a[0]) / 700, 0, 1); return [mix(a[1], b[1], f), mix(a[2], b[2], f)]; };
const burr = (c, x, y, r) => { // 帶刺的栗子殼
  for (let i = 0; i < 14; i++) { const a = i * .449; line(c, [[x, y], [x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45]], INKB, 3.4); }
  for (let i = 0; i < 14; i++) { const a = i * .449; line(c, [[x, y], [x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35]], '#8fae3c', 1.8); }
  disc(c, x, y, r, INKB); disc(c, x, y, r - 1.6, '#a9c64c'); disc(c, x, y + r * .25, r * .5, '#7a4023', r * .36);
};
const plank = (c, w, f, g) => { box(c, -w / 2 - 2, -2, w + 4, 18, 6, INKB); box(c, -w / 2, 0, w, 14, 4, g); box(c, -w / 2, 0, w, 6, 3, f); };
// 階梯：踩的地方在 y = 0
const LOOK = {
  calm: (c, p) => { plank(c, p.w, '#f2c27c', '#c98a45'); for (const d of [-1, 1]) { disc(c, d * (p.w / 2 - 8), 8, 2, INKB); line(c, [[d * p.w * .1, 10], [d * p.w * .3, 10]], '#a96d32', 1.6); } },
  burr: (c, p) => { plank(c, p.w, '#c9a27c', '#93694a'); for (let x = -p.w / 2 + 10; x < p.w / 2; x += 17) burr(c, x, -4, 7); },
  roll: (c, p, t) => { // 滾木：箭頭指向帶人走的方向
    box(c, -p.w / 2 - 2, -2, p.w + 4, 20, 10, INKB); box(c, -p.w / 2, 0, p.w, 16, 8, '#4f9fc8'); box(c, -p.w / 2 + 3, 1, p.w - 6, 5, 3, '#8fd0ea');
    c.save(); c.beginPath(); c.roundRect(-p.w / 2, 0, p.w, 16, 8); c.clip(); const s = ((t * p.dir * STAIRS.ROLL) % 22 + 22) % 22;
    for (let x = -p.w / 2 - 22 + s; x < p.w / 2 + 22; x += 22) line(c, [[x - p.dir * 3, 3.5], [x + p.dir * 3, 8], [x - p.dir * 3, 12.5]], '#fff', 3); c.restore();
  },
  spring: (c, p) => { // 大蘑菇
    c.save(); c.translate(0, p.press * 7); c.scale(1 + p.press * .1, 1 - p.press * .3); box(c, -12, 10, 24, 20, 7, INKB); box(c, -10, 10, 20, 18, 6, '#fff1d8');
    for (const [o, f] of [[2, INKB], [0, '#e8503f']]) { const w = p.w / 2 + o; c.fillStyle = f; c.beginPath(); c.moveTo(-w, 15 + o); c.quadraticCurveTo(-w, -o, 0, -o); c.quadraticCurveTo(w, -o, w, 15 + o); c.quadraticCurveTo(0, 20 + o, -w, 15 + o); c.fill(); }
    disc(c, -p.w * .28, 9, 6, '#fff6e6', 3.6); disc(c, 1, 6, 8, '#fff6e6', 3.8); disc(c, p.w * .28, 10, 6, '#fff6e6', 3.4); c.restore();
  },
  crack: (c, p, t) => { // 裂開的木板，踩上去會抖，接著斷成兩半
    for (const d of [-1, 1]) { c.save(); if (p.broke) { c.globalAlpha = Math.max(0, 1 - p.broke * 2); c.translate(0, p.broke * p.broke * 500); c.rotate(d * p.broke * 2.4); } else if (p.held) c.translate(Math.sin(t * 70) * 1.5, 0);
      const q = d * p.w / 2; c.beginPath(); c.moveTo(q, 0); c.lineTo(d * 2, 0); c.lineTo(d * 2 + 4, 5); c.lineTo(d * 2 - 3, 9); c.lineTo(d * 2 + 2, 14); c.lineTo(q, 14); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INKB; c.lineWidth = 4; c.stroke(); c.fillStyle = '#d5cdbd'; c.fill(); line(c, [[d * 14, 4], [d * 22, 9], [d * 32, 6]], '#85796a', 2); c.restore(); }
  }
};
const balloons = (c, x, y, t) => { for (const [dx, dy, f] of [[-15, -50, '#f0604d'], [15, -52, '#4fa9de'], [0, -66, '#ffc72e']]) { const a = x + dx + Math.sin(t * 6) * 2; line(c, [[x, y], [a, y + dy + 15]], INKB, 1.6); disc(c, a, y + dy, 15, INKB, 18); disc(c, a, y + dy, 13, f, 16); disc(c, a - 4, y + dy - 6, 3.5, '#ffffffb0', 5); } };
const carrot = (c, d) => { c.save(); c.scale(d, 1); for (const [o, f] of [[1.6, INKB], [0, '#f28c3a']]) { c.fillStyle = f; c.beginPath(); c.moveTo(-7 - o, -12 - o); c.quadraticCurveTo(0, -17 - o, 7 + o, -12 - o); c.lineTo(0, 16 + o * 2); c.fill(); } line(c, [[-3, -5], [2, -5]], '#c9641c', 1.6); line(c, [[-1, 2], [3, 2]], '#c9641c', 1.6); for (const a of [-5, 0, 5]) line(c, [[0, -14], [a, -25]], '#4b9a55', 3); c.restore(); };
const gem = (c, f) => { for (const [x, h, r] of [[-5, 15, -.35], [5, 18, .3], [0, 24, 0]]) { c.save(); c.translate(x, 8); c.rotate(r); for (const [o, q] of [[1.5, INKB], [0, f]]) { c.fillStyle = q; c.beginPath(); c.moveTo(-5 - o, o); c.lineTo(-5 - o, -h + 6); c.lineTo(0, -h - o); c.lineTo(5 + o, -h + 6); c.lineTo(5 + o, o); c.fill(); } line(c, [[-2, -3], [-2, -h + 7]], '#ffffffa0', 1.6); c.restore(); } };
const thorns = c => { for (const [w, f] of [[9, INKB], [5.5, '#5f8f4a']]) line(c, [[-5, 14], [60, 20], [120, 13], [180, 20], [240, 13], [300, 20], [365, 14]], f, w); for (let i = 0; i < 12; i++) burr(c, 16 + i * 30, 22 + i % 2 * 4, 8); };

defineGame({
  id: 'stairs', name: '小妤下樓梯', how: '階梯會一直往上升。按住畫面左邊或右邊帶小妤走，一階一階往下踩。碰到刺或沒踩到會少 1 階。', time: 15, full: 15, unit: ' 階',
  say: s => `往下踩了 ${s} 階`,
  icon(c) { box(c, 4, 4, 92, 92, 18, '#cfeaf4'); c.save(); c.beginPath(); c.roundRect(4, 4, 92, 92, 18); c.clip(); at(c, 26, 64, .55, k => LOOK.calm(k, { w: 92 })); at(c, 76, 84, .55, k => LOOK.calm(k, { w: 92 })); at(c, 80, 40, .5, k => LOOK.spring(k, { w: 70, press: 0 })); c.restore(); at(c, 34, 36, .64, k => S.girl(k, { smile: true, look: 1, step: 1.4, hands: [[-58, 345], [60, 340]] })); },
  make(g) {
    const { RISE, GAP, WIDE, WALK, ROLL, FALL, FAST, BOUNCE, CRACK, STUCK, KINDS } = STAIRS, START = 225, rows = [];
    // y 是腳的位置（往下變大），cam 是畫面已經往下移了多少；on 是正踩著的階梯
    let t = 0, x = W / 2, y = START, v = 0, cam = 0, hold = 0, face = 0, on = null, stuck = 0, ouch = 0, glad = 0, lift = null, drop = null, last = 'calm';
    const pad = (row, px, w, kind) => ({ row, x: px, y: row.y, w, kind, dir: px < 120 ? 1 : px > 240 ? -1 : pick([-1, 1]), held: 0, broke: 0, press: 0 });
    const grow = () => { while (!rows.length || rows.at(-1).y < cam + H + 200) {
      const q = rows.at(-1), n = rows.length, f = Math.min(1, n / 16), w = WIDE[0] + (WIDE[1] - WIDE[0]) * f, row = { y: q ? q.y + GAP : START, done: !q, pads: [] }; rows.push(row);
      if (!q) { row.pads.push(pad(row, W / 2, 120, 'calm')); continue; }
      let kind = 'calm'; if (n > 2) { let r = Math.random(); for (const k in KINDS) if ((r -= KINDS[k]) < 0) { if (k !== last || k === 'roll') kind = k; break; } } last = kind; // 同一種特別階梯不連續出現
      const from = q.pads[0].x, lo = L + w / 2 + 4, hi = R - w / 2 - 4; let px; do px = rnd(lo, hi); while (Math.abs(px - from) < 66 || Math.abs(px - from) > 160); // 不會正好在腳下，也不會遠到踩不到
      if (kind === 'burr') { // 栗子刺放在安全木板的另一邊，中間留空隙
        const s = 70, room = [px - w / 2 - 22 - s / 2, px + w / 2 + 22 + s / 2].filter(b => b > L + s / 2 && b < R - s / 2);
        row.pads.push(pad(row, px, w, 'calm')); if (room.length) row.pads.push(pad(row, room.sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0], s, 'burr'));
      } else row.pads.push(pad(row, px, kind === 'spring' ? 78 : w, kind));
    } };
    grow();
    const lose = () => { g.score = Math.max(0, g.score - 1); };
    const over = p => Math.abs(x - p.x) < p.w / 2 + EDGE;
    const land = p => {
      y = p.y; v = 0; on = p;
      if (p.kind === 'burr') { p.row.done = true; stuck = STUCK; ouch = .9; on = p; lose(); g.pop(x, y - cam - 66, '好痛！-1', '#ffd0d6'); return; }
      if (!p.row.done) { p.row.done = true; g.score++; glad = .5; g.pop(x, y - cam - 62, '+1', '#ffe36b'); }
      if (p.kind === 'spring') { on = null; v = -Math.sqrt(2 * FALL * BOUNCE); p.press = 1; }
    };
    const rescue = () => { // 沒踩到、掉出畫面：氣球帶她回到一塊安全的木板，扣 1 階
      const safe = rows.flatMap(r => r.pads).filter(p => p.kind === 'calm' && !p.broke && p.y - cam > 190), to = safe[0] || rows.at(-4).pads[0]; to.kind = 'calm'; lift = { t: 0, x, y, to }; on = null; v = 0; to.row.done = true; lose(); g.pop(180, 400, '沒踩到！-1', '#fff');
    };
    return {
      rows, get x() { return x; }, get y() { return y; }, get cam() { return cam; }, get on() { return on; }, get lift() { return lift; }, get stuck() { return stuck; },
      down(px) { hold = px < W / 2 ? -1 : 1; }, move(px) { if (hold) hold = px < W / 2 ? -1 : 1; }, up() { hold = 0; },
      step(dt) {
        dt = Math.max(0, dt); t += dt; glad -= dt; ouch = Math.max(0, ouch - dt); stuck = Math.max(0, stuck - dt);
        cam += dt * (RISE[0] + (RISE[1] - RISE[0]) * Math.min(1, t / 12)) * Math.min(1, t / .5); grow();
        for (const r of rows) for (const p of r.pads) { p.press = Math.max(0, p.press - dt * 4); if (p.broke) p.broke += dt; else if (p.held && (p.held += dt) > CRACK) { p.broke = .001; if (on === p) on = null; } }
        if (lift) { lift.t += dt / .8; const f = Math.min(1, lift.t), e = f * f * (3 - 2 * f); x = lift.x + (lift.to.x - lift.x) * e; y = lift.y + (lift.to.y - lift.y) * e; if (f >= 1) { y = lift.to.y; on = lift.to; lift = null; } return; }
        const go = stuck ? 0 : g.keys.ArrowLeft ? -1 : g.keys.ArrowRight ? 1 : hold; face = go;
        x = clamp(x + (go * WALK + (on?.kind === 'roll' ? on.dir * ROLL : 0)) * dt, L + 14, R - 14);
        if (on) { if (!over(on)) on = null; else if (on.kind === 'crack' && !on.held) on.held = .001; }
        if (!on) {
          const from = y; y += v * dt + FALL * dt * dt / 2; v = Math.min(FAST, v + FALL * dt);
          if (v > 0) for (const r of rows) if (from <= r.y && y >= r.y && !(r === drop)) { const p = r.pads.find(p => !p.broke && over(p)); if (p) { land(p); break; } }
        }
        if (y - cam < TOP) { // 被帶到最上面：碰到刺，從這一階穿下去
          drop = on?.row || drop; on = null; y = cam + TOP; v = Math.max(v, 140); if (!ouch) { lose(); g.pop(x, 120, '好痛！-1', '#ffd0d6'); } ouch = .9; stuck = 0;
        }
        if (y - cam > H + 50) rescue();
      },
      draw(c) {
        const [a, b] = wall(cam); c.fillStyle = a; c.fillRect(0, 0, W, H);
        for (let y0 = -(cam * .6 % 48) - 48, i = Math.floor(cam * .6 / 48); y0 < H; y0 += 48, i++) for (let k = -1; k < 5; k++) box(c, k * 84 + (i % 2 ? 42 : 0) + 2, y0 + 2, 80, 44, 9, (i * 7 + k * 3) % 5 ? '#ffffff30' : '#ffffff5c'); // 淺色石牆
        const sky = 40 - cam; if (sky > -60) { c.fillStyle = grad(c, sky - 60, sky, '#7cc6ec', '#d3eef5'); c.fillRect(0, -2, W, Math.max(0, sky + 2)); } // 一開始在地面上，接著進到地下
        for (const d of [-1, 1]) { const e = d < 0 ? L : R; c.fillStyle = INKB; c.fillRect(d < 0 ? 0 : e - 2, sky, L + 2, H + cam); c.fillStyle = b; c.fillRect(d < 0 ? 0 : e, sky, L, H + cam);
          for (let i = Math.max(0, Math.floor((cam - 120) / 62)); i * 62 + 90 - cam < H + 40; i++) { const z = i * 62 + 90 - cam, m = d < 0 ? 12 : W - 12; if ((i + (d > 0)) % 2) { disc(c, m + d * 3, z, 5, '#ffffff38', 3.5); disc(c, m - d * 5, z + 15, 3, '#0000001f', 2.5); } else if (i < 8) at(c, m, z, .8, k => carrot(k, d)); else if (i < 15) at(c, m, z, .8, k => { k.rotate(.8); line(k, [[-9, 0], [9, 0]], '#fff3dc', 5); for (const s of [-1, 1]) for (const u of [-3, 3]) disc(k, s * 10, u, 3.6, '#fff3dc'); }); else at(c, m, z, .85, k => gem(k, i % 4 < 2 ? '#6fd6e0' : '#ff9fd0')); } // 蘿蔔、骨頭、寶石
          if (sky > -20) box(c, d < 0 ? -10 : R - 4, sky - 4, L + 14, 15, 7, '#63b257'); }
        for (const r of rows) { const z = r.y - cam; if (z < -40 || z > H + 30) continue; for (const p of r.pads) if (p.broke < .5) at(c, p.x, z, 1, k => LOOK[p.kind](k, p, t)); }
        const z = y - cam, air = !on && !lift; if (lift) balloons(c, x + 20, z - 52, t);
        if (!ouch || ouch < .1 || Math.sin(t * 38) > -.55) at(c, x + (stuck ? Math.sin(t * 60) * 1.5 : 0), z - 44 * SIZE, SIZE, k => S.girl(k, { look: face, t, smile: glad > 0 || !!lift, step: on && face ? t * 18 : 0, hands: lift ? [[-40, 395], [68, 318]] : air || ouch > .3 ? [[-60, 330], [60, 330]] : null }));
        thorns(c);
        for (const d of [-1, 1]) { const q = d < 0 ? 48 : W - 48, k = face === d && !stuck; c.globalAlpha = k ? .95 : .6; disc(c, q, 438, 30, '#17324a'); disc(c, q, 438, 27, k ? '#ffc72e' : '#fffaf0'); line(c, [[q - d * 6, 426], [q + d * 7, 438], [q - d * 6, 450]], '#17324a', 6); c.globalAlpha = 1; } // 左右按鍵，其實按畫面哪一邊都可以
      }
    };
  }
});
}
