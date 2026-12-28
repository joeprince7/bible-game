// 切水果
defineGame({
  id: 'slice', face: [38, 38, 28], name: '切水果', how: '手指劃過水果把它切開，別切到石頭。', time: 10, full: 7,
  say: s => `切到 ${s} 分的水果`,
  icon(c) { at(c, 50, 52, 1, S.melon); line(c, [[14, 78], [86, 22]], '#fff', 6); },
  make(g) {
    let items = [], bits = [], trail = [], wait = .2, last = null; const inner = { apple: '#fff1cf', orange: '#ffbe55', lemon: '#fff3a2', melon: '#ee4b4b' };
    return {
      step(dt) {
        wait -= dt; if (wait <= 0) { const m = 1 + Math.floor(rnd(0, 2.5)); for (let i = 0; i < m; i++) { const x = rnd(50, 310); items.push({ x, y: 510, vx: (180 - x) * rnd(.2, .7), vy: -rnd(560, 680), k: Math.random() < .15 ? 'rock' : pick(FRUITS), a: 0, w: rnd(-3, 3) }); } wait = rnd(.8, 1.15); }
        for (const o of [...items, ...bits]) { o.vy += 620 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.w * dt; }
        items = items.filter(o => o.y < 560); bits = bits.filter(o => o.y < 560);
        for (const p of trail) p.t -= dt; trail = trail.filter(p => p.t > 0);
      },
      down(x, y) { last = [x, y]; trail = []; },
      move(x, y) {
        if (!last) return; const [x0, y0] = last, dx = x - x0, dy = y - y0, L = dx * dx + dy * dy; if (L < 9) return;
        for (const o of items) { const u = clamp(((o.x - x0) * dx + (o.y - y0) * dy) / L, 0, 1); if (Math.hypot(x0 + u * dx - o.x, y0 + u * dy - o.y) < 34) { o.cut = true; if (o.k === 'rock') { g.score = Math.max(0, g.score - 2); g.pop(o.x, o.y, '石頭 −2', '#fff'); } else { g.score++; g.pop(o.x, o.y - 26, '+1', '#ffe36b'); const a = Math.atan2(dy, dx); for (const s of [1, -1]) bits.push({ x: o.x, y: o.y, vx: o.vx - Math.sin(a) * 80 * s, vy: Math.min(o.vy, 0) * .4 + Math.cos(a) * 60 * s, k: o.k, a: a + (s > 0 ? 0 : Math.PI), w: s * 2 }); } } }
        items = items.filter(o => !o.cut); trail.push({ x0, y0, x, y, t: .16 }); last = [x, y];
      },
      up() { last = null; },
      draw(c) {
        c.fillStyle = grad(c, 0, H, '#17506b', '#0f7a74'); c.fillRect(0, 0, W, H);
        for (let i = 0; i < 6; i++) { box(c, i * 62 - 4, 0, 58, H, 0, i % 2 ? '#ffffff0a' : '#0000000f'); }
        for (const o of items) at(c, o.x, o.y, 1, S[o.k], o.a);
        for (const o of bits) at(c, o.x, o.y, 1, k => { k.save(); k.beginPath(); k.rect(-60, 0, 120, 60); k.clip(); S[o.k](k); k.restore(); disc(k, 0, 0, 31, inner[o.k], 7); }, o.a);
        for (const p of trail) line(c, [[p.x0, p.y0], [p.x, p.y]], '#fff', 9 * p.t / .16);
      }
    };
  }
});
