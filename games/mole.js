// 打地鼠
defineGame({
  id: 'mole', face: [38, 38, 28], name: '打地鼠', how: '地鼠一冒出來就點牠。金色頭巾的地鼠值 3 分。', time: 10, full: 8,
  say: s => `打到 ${s} 分`,
  icon(c) { disc(c, 50, 78, 40, '#4a2f1d', 13); c.save(); c.beginPath(); c.rect(0, 0, 100, 80); c.clip(); at(c, 50, 48, .85, S.mole); c.restore(); },
  make(g) {
    const holes = []; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) holes.push({ x: 65 + q * 115, y: 205 + r * 105, up: 0, life: 0, hit: 0, gold: false });
    let wait = .4, lastHole = null;
    return {
      step(dt) {
        wait -= dt;
        if (wait <= 0) { const free = holes.filter(h => h.life <= 0 && h.up <= 0 && h !== lastHole); if (free.length) { const h = lastHole = pick(free); h.life = rnd(.95, 1.4); h.hit = 0; h.gold = Math.random() < .14; } wait = rnd(.45, .8) * (.65 + .35 * g.left / g.time); }
        for (const h of holes) { h.life -= dt; h.hit = Math.max(0, h.hit - dt); h.up = clamp(h.up + (h.life > 0 ? 8 : -6) * dt, 0, 1); }
      },
      down(x, y) {
        const h = holes.find(h => h.life > 0 && Math.abs(x - h.x) < 52 && y > h.y - 82 && y < h.y + 26);
        if (h) { const v = h.gold ? 3 : 1; g.score += v; h.life = 0; h.hit = .3; g.pop(h.x, h.y - 70, '+' + v, '#ffe36b'); }
      },
      draw(c) {
        field(c, 95);
        for (const h of holes) {
          disc(c, h.x, h.y + 8, 50, '#2f6b3b', 18); disc(c, h.x, h.y + 4, 44, '#3b2416', 14);
          c.save(); c.beginPath(); c.rect(h.x - 60, h.y - 110, 120, 118); c.clip();
          at(c, h.x, h.y - 30 + (1 - h.up) * 85, 1.05, k => { S.mole(k); if (h.gold) { box(k, -31, -30, 62, 11, 4, '#ffc72e'); disc(k, 28, -20, 7, '#e8a90f'); } if (h.hit) { line(k, [[-17, -17], [-7, -7]], '#fff', 4); line(k, [[-7, -17], [-17, -7]], '#fff', 4); line(k, [[7, -17], [17, -7]], '#fff', 4); line(k, [[17, -17], [7, -7]], '#fff', 4); } });
          c.restore();
          c.fillStyle = '#7a5231'; c.beginPath(); c.ellipse(h.x, h.y + 6, 48, 15, 0, .1, Math.PI - .1); c.ellipse(h.x, h.y + 3, 42, 10, 0, Math.PI - .1, .1, true); c.fill();
        }
      }
    };
  }
});
