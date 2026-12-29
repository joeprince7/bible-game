// 切水果
defineGame({
  id: 'slice', face: [38, 38, 28], name: '切水果', how: '手指劃過水果把它切開，一刀連切加分。上面寫「只切」哪一種時，切別種會扣分。別切到石頭！', time: 10, full: 16,
  say: s => `切到 ${s} 分的水果`,
  icon(c) { at(c, 50, 52, 1, S.melon); line(c, [[14, 78], [86, 22]], '#fff', 6); },
  make(g) {
    const NAME = { apple: '蘋果', orange: '橘子', lemon: '檸檬', melon: '西瓜' }, inner = { apple: '#fff1cf', orange: '#ffbe55', lemon: '#fff3a2', melon: '#ee4b4b' };
    const [one, two] = shuffle(FRUITS), T = g.time; // 穿插兩次指定水果，最後三成時間下水果雨
    const PLAN = [{ at: 0 }, { at: .18 * T, only: one }, { at: .42 * T }, { at: .5 * T, only: two }, { at: .7 * T, rain: true }];
    let items = [], bits = [], trail = [], booms = [], tips = [], wait = .2, last = null, t = 0, now = PLAN[0], since = 9, combo = 0, cutAt = -9, strokeAt = 0, wrongAt = -9, shake = 0;
    const boom = (o, s, big) => booms.push({ x: clamp(o.x, 88, 272), y: clamp(o.y, 140, 400), s, big, t: 0 });
    const launch = () => { // 從底下拋上來，越後面越快；石頭常常貼在水果旁邊一起飛
      const f = t / T, n = 1 + Math.floor(rnd(0, 1.6 + f * 1.4)), speed = 1 + f * .35, slot = shuffle([70, 145, 220, 295]);
      for (let i = 0; i < n; i++) {
        const x = slot[i] + rnd(-12, 12), o = { x, y: 510, vx: (180 - x) * rnd(.15, .45), vy: -rnd(575, 680), k: now.only && (i === 0 || Math.random() < .25) ? now.only : pick(FRUITS), a: 0, w: rnd(-3, 3), speed }; items.push(o);
        if (i === 0 && t > 1.2 && Math.random() < .38) items.push({ ...o, x: x + (x > 180 ? -74 : 74), k: 'rock', w: rnd(-2, 2) });
      }
      wait = rnd(.85, 1.1) - f * .3;
    };
    const rain = () => { items.push({ x: rnd(36, 324), y: -36, vx: rnd(-20, 20), vy: rnd(130, 220), k: Math.random() < .18 ? 'rock' : pick(FRUITS), a: 0, w: rnd(-3, 3), speed: .75 }); wait = rnd(.12, .22); };
    const cut = (o, a) => {
      o.cut = true;
      if (o.k === 'rock') { g.score = Math.max(0, g.score - 2); combo = 0; shake = .3; boom(o, '好痛!!', true); return; }
      for (const s of [1, -1]) bits.push({ x: o.x, y: o.y, vx: o.vx - Math.sin(a) * 80 * s, vy: Math.min(o.vy, 0) * .4 + Math.cos(a) * 60 * s, k: o.k, a: a + (s > 0 ? 0 : Math.PI), w: s * 2, speed: 1 });
      if (now.only && o.k !== now.only && since > .7) { combo = 0; if (t - wrongAt > .3) { wrongAt = t; g.score = Math.max(0, g.score - 1); boom(o, '切錯了'); } return; } // 剛換指令的 0.7 秒內切到別種不算錯
      combo = t - cutAt < .4 && t - strokeAt < .7 ? combo + 1 : 1; cutAt = t; const n = combo > 1 ? 2 : 1; g.score += n; tips.push({ x: clamp(o.x, 76, 284), y: Math.max(112, o.y - 26), s: combo > 1 ? `連切 ${combo}！+2` : '+1', f: combo > 1 ? '#ffb347' : '#ffe36b', t: .9 }); // 一刀連切，第二個起每個 2 分；手指一直不放開亂劃，不算連切
    };
    return {
      get items() { return items; }, get only() { return now.only; }, get booms() { return booms; },
      step(dt) {
        dt = Math.max(0, dt); // 開始的第一格，時間差可能是很小的負數
        t += dt; since += dt; shake = Math.max(0, shake - dt); const p = PLAN.findLast(p => t >= p.at); if (p !== now) { now = p; since = 0; wait = Math.min(wait, .25); }
        if ((wait -= dt) <= 0) now.rain ? rain() : launch();
        for (const o of [...items, ...bits]) { const d = dt * o.speed; o.vy += (now.rain && o.y < 0 ? 0 : 620) * d; o.x += o.vx * d; o.y += o.vy * d; o.a += o.w * d; }
        items = items.filter(o => o.y < 560); bits = bits.filter(o => o.y < 560);
        for (const b of booms) b.t += dt; booms = booms.filter(b => b.t < 1); for (const p of tips) p.t -= dt; tips = tips.filter(p => p.t > 0);
        for (const p of trail) p.t -= dt; trail = trail.filter(p => p.t > 0);
      },
      down(x, y) { last = [x, y]; trail = []; combo = 0; cutAt = -9; strokeAt = t; },
      move(x, y) {
        if (!last) return; const [x0, y0] = last, dx = x - x0, dy = y - y0, L = dx * dx + dy * dy; if (L < 9) return;
        for (const o of items) { const u = clamp(((o.x - x0) * dx + (o.y - y0) * dy) / L, 0, 1); if (Math.hypot(x0 + u * dx - o.x, y0 + u * dy - o.y) < (o.k === 'rock' ? 26 : 34)) cut(o, Math.atan2(dy, dx)); }
        items = items.filter(o => !o.cut); trail.push({ x0, y0, x, y, t: .16 }); last = [x, y];
      },
      up() { last = null; },
      draw(c) {
        c.fillStyle = grad(c, 0, H, '#17506b', '#0f7a74'); c.fillRect(0, 0, W, H);
        for (let i = 0; i < 6; i++) { box(c, i * 62 - 4, 0, 58, H, 0, i % 2 ? '#ffffff0a' : '#0000000f'); }
        c.save(); if (shake) c.translate(Math.sin(t * 90) * shake * 22, 0);
        for (const o of items) at(c, o.x, o.y, 1, S[o.k], o.a);
        for (const o of bits) at(c, o.x, o.y, 1, k => { k.save(); k.beginPath(); k.rect(-60, 0, 120, 60); k.clip(); S[o.k](k); k.restore(); disc(k, 0, 0, 31, inner[o.k], 7); }, o.a);
        for (const p of trail) line(c, [[p.x0, p.y0], [p.x, p.y]], '#fff', 9 * p.t / .16);
        c.restore();
        // 指令牌：平常什麼都能切，指定時換成紅底並畫出那種水果；剛換的時候會放大一下
        const only = now.only, grow = 1 + Math.max(0, .35 - since) * .6;
        at(c, 212, 38, grow, k => { box(k, -134, -27, 268, 54, 27, '#fffaf0'); box(k, -130, -23, 260, 46, 23, only ? '#c9302a' : now.rain ? '#e07b16' : '#17324a'); if (only) { words(k, '只切', -62, 1, 25, '#fff', 900); at(k, 0, 0, .54, S[only]); words(k, NAME[only], 62, 1, 25, '#ffe36b', 900); } else words(k, now.rain ? '水果雨！全部都切' : '水果都可以切', 0, 1, 23, now.rain ? '#fff' : '#ffe36b', 900); });
        if (only && since < .8) { c.globalAlpha = Math.min(1, (.8 - since) * 4); at(c, 180, 225, 1.9, S[only]); c.lineJoin = 'round'; c.font = `900 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 11; c.strokeStyle = INK; c.strokeText(`只切${NAME[only]}！`, 180, 335); words(c, `只切${NAME[only]}！`, 180, 335, 46, '#ffe36b', 900); c.globalAlpha = 1; }
        for (const p of tips) { const y = p.y - (.9 - p.t) * 40; c.globalAlpha = Math.min(1, p.t * 2.5); c.lineJoin = 'round'; c.font = `900 24px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(p.s, p.x, y); words(c, p.s, p.x, y, 24, p.f, 900); c.globalAlpha = 1; } // 分數字在爆炸框後面
        for (const b of booms) { c.globalAlpha = clamp((1 - b.t) * 5, 0, 1); at(c, b.x, b.y, b.t < .12 ? .4 + b.t / .12 * .75 : 1.15 - Math.min(.15, (b.t - .12) * 1.5), k => { S.boom(k, b.big); words(k, b.s, 0, 2, 32, b.big ? '#fff' : '#b3201a', 900); }, -.08); c.globalAlpha = 1; }
      }
    };
  }
});
S.boom = (c, big) => { // 漫畫的爆炸說明框，約 190 x 130
  const star = (r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, q = (i % 2 ? .7 : i % 4 ? .92 : 1.06) * r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .7); } c.closePath(); c.fill(); };
  star(98, INK); star(91, big ? '#ffd23f' : '#ff8a3c'); star(78, big ? '#d9302a' : '#fff3b8');
};
