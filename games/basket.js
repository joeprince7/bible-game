// 籃子接蘋果
defineGame({
  id: 'basket', name: '籃子接蘋果', how: '左右滑動籃子接蘋果，躲開石頭。', time: 15, full: 10,
  say: s => `接到 ${s} 分的蘋果`,
  icon(c) { at(c, 38, 34, .5, S.apple); at(c, 63, 30, .5, S.apple, .3); at(c, 50, 62, .95, S.basket); },
  make(g) {
    let bx = 180, to = 180, wait = .2, shake = 0; const items = [];
    return {
      step(dt) {
        if (g.keys.ArrowLeft) to = bx - 60; if (g.keys.ArrowRight) to = bx + 60;
        to = clamp(to, 40, 320); bx += (to - bx) * Math.min(1, dt * 16); shake = Math.max(0, shake - dt);
        wait -= dt; if (wait <= 0) { const bad = Math.random() < .2; items.push({ x: rnd(35, 325), y: 95, v: rnd(120, 170) + (g.time - g.left) * 8, bad, r: rnd(-2, 2), a: 0 }); wait = rnd(.55, .85) * (.6 + .4 * g.left / g.time); }
        for (const i of items) {
          i.y += i.v * dt; i.a += i.r * dt;
          if (!i.gone && i.y > 392 && i.y < 425 && Math.abs(i.x - bx) < 48) { i.gone = true; if (i.bad) { g.score = Math.max(0, g.score - 2); shake = .3; g.pop(bx, 360, '−2', '#fff'); } else { g.score++; g.pop(bx, 360, '+1', '#ffe36b'); } }
        }
        for (let k = items.length; k--;) if (items[k].gone || items[k].y > 500) items.splice(k, 1);
      },
      down(x) { to = x; }, move(x) { to = x; },
      draw(c) {
        field(c, 250); box(c, 0, 0, 26, 420, 0, '#7a5132'); box(c, 16, 0, 10, 420, 0, '#5f3d24');
        for (const [x, y, r] of [[20, 20, 70], [110, 8, 62], [200, 14, 66], [290, 6, 64], [350, 26, 60]]) disc(c, x, y, r, '#3f8f4a');
        for (const [x, y, r] of [[60, 0, 56], [160, -8, 60], [250, -6, 60], [335, 0, 50]]) disc(c, x, y, r, '#58ab59');
        for (const [x, y] of [[50, 58], [140, 46], [228, 60], [310, 48]]) at(c, x, y, .4, S.apple);
        for (const i of items) at(c, i.x, i.y, .62, i.bad ? S.rock : S.apple, i.a);
        disc(c, bx, 452, 46, '#0003', 8); at(c, bx + Math.sin(shake * 60) * shake * 12, 412, 1.15, S.basket);
      }
    };
  }
});
