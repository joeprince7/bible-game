// 翻牌配對
defineGame({
  id: 'pairs', face: [36, 34, 25], name: '翻牌配對', how: '一次翻兩張，找出相同的圖案。共 6 對。', time: 15, full: 4,
  say: s => `配成 ${s} 對`,
  icon(c) { at(c, 34, 52, 1, k => { box(k, -24, -34, 48, 68, 8, '#d2453a'); disc(k, 0, 0, 12, '#ffd98a'); }, -.18); at(c, 64, 50, 1, k => { box(k, -24, -34, 48, 68, 8, '#fff8e6'); k.scale(.55, .55); S.fish(k); }, .15); },
  make(g) {
    const kinds = ['apple', 'lemon', 'melon', 'lamp', 'fish', 'ball'];
    const cards = shuffle([...kinds, ...kinds]).map((k, i) => ({ k, x: 66 + (i % 3) * 114, y: 114 + Math.floor(i / 3) * 104, f: 0, open: false, ok: false }));
    let back = 0;
    return {
      cards,
      step(dt) {
        for (const k of cards) k.f = clamp(k.f + (k.open ? 6 : -6) * dt, 0, 1);
        if (back > 0) { back -= dt; if (back <= 0) for (const k of cards) if (!k.ok) k.open = false; }
        if (g.score === 6 && cards.every(k => k.f === 1)) g.done = true;
      },
      down(x, y) {
        const k = cards.find(k => Math.abs(x - k.x) < 56 && Math.abs(y - k.y) < 52); if (!k || k.ok) return;
        if (back > 0) { back = 0; for (const q of cards) if (!q.ok) q.open = false; } // 不用等蓋牌，直接翻下一張
        else if (k.open) return;
        k.open = true; const o = cards.filter(q => q.open && !q.ok);
        if (o.length === 2) { if (o[0].k === o[1].k) { o[0].ok = o[1].ok = true; g.score++; g.pop(k.x, k.y - 30, '配對成功', '#ffe36b'); } else back = .7; }
      },
      draw(c) {
        c.fillStyle = grad(c, 0, H, '#2a6f86', '#1b4a66'); c.fillRect(0, 0, W, H);
        words(c, `配成 ${g.score}／6 對`, 180, 34, 18, '#fff');
        for (const k of cards) {
          c.save(); c.translate(k.x, k.y); c.scale(Math.max(.04, Math.abs(Math.cos(k.f * Math.PI))), 1); box(c, -48, -41, 100, 94, 12, '#0003');
          if (k.f > .5) { box(c, -51, -47, 102, 94, 12, k.ok ? '#ffe9a8' : '#fffaf0'); S[k.k](c); }
          else { box(c, -51, -47, 102, 94, 12, '#d2453a'); c.strokeStyle = '#ffd98a'; c.lineWidth = 3; c.beginPath(); c.roundRect(-43, -39, 86, 78, 8); c.stroke(); disc(c, 0, 0, 20, '#ffd98a'); disc(c, 0, 0, 12, '#d2453a'); }
          c.restore();
        }
      }
    };
  }
});
