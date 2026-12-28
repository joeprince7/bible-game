// 拋物線打罐頭
defineGame({
  id: 'cans', face: [38, 38, 28], name: '拋物線打罐頭', how: '按住畫面往左下拉，放手投球。共 3 顆球。', time: 15, full: 7,
  say: s => `打倒 ${s} 個罐頭`,
  icon(c) { at(c, 50, 28, .8, S.can); at(c, 34, 66, .8, k => S.can(k, '#3476b0')); at(c, 66, 66, .8, k => S.can(k, '#e39a24')); },
  make(g) {
    const O = [28, 372]; let cans = [], ball = null, from = null, drag = null, left = 3, refill = 0; const cols = ['#d2453a', '#3476b0', '#e39a24'];
    const stack = () => { cans = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) cans.push({ r, i, x: 289 + i * 18.5 + r * 9.25, y: 337 - r * 20.5, vx: 0, vy: 0, a: 0, w: 0, down: false, col: cols[(r + i) % 3] }); };
    const fall = (k, vx, vy) => { k.down = true; k.vx = vx; k.vy = vy; k.w = rnd(-7, 7); g.score++; };
    const vel = () => { const dx = from[0] - drag[0], dy = from[1] - drag[1], l = Math.hypot(dx, dy) || 1, m = Math.min(l, 42); return [dx / l * m * 14.5, dy / l * m * 14.5]; };
    stack();
    return {
      step(dt) {
        if (ball) {
          for (let s = 0; s < 3; s++) {
            const h = dt / 3; ball.vy += 700 * h; ball.x += ball.vx * h; ball.y += ball.vy * h;
            // 一球只會直接打中一個，再加上它撐住的罐頭，所以一次最多倒 4 個
            const hit = ball.spent ? [] : cans.filter(k => !k.down && Math.abs(ball.x - k.x) < 14 && Math.abs(ball.y - k.y) < 16);
            if (hit.length) { const k = hit.sort((a, b) => Math.hypot(ball.x - a.x, ball.y - a.y) - Math.hypot(ball.x - b.x, ball.y - b.y))[0]; fall(k, ball.vx * .4 + 40, ball.vy * .2 - 90); ball.spent = true; ball.vx *= -.15; ball.vy *= .2; }
          }
          if (!ball.spent && ball.x > 270 && ball.x < 362 && ball.y > 340 && ball.y < 372) { if (ball.y < 351 && ball.vy > 0) { ball.y = 339; ball.vy *= -.35; } else { ball.x = 269; ball.vx = -Math.abs(ball.vx) * .3; } } // 碰到桌子
          if (ball.y > 520 || ball.x > 400 || ball.x < -40) ball = null;
        }
        for (const k of cans) {
          if (k.down) { k.vy += 700 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.a += k.w * dt; }
          else if (k.r && cans.some(b => b.down && b.r === k.r - 1 && (b.i === k.i || b.i === k.i + 1))) fall(k, rnd(-40, 70), 0);
        }
        if (cans.every(k => k.down && k.y > 520) && left > 0) stack();
        if (!left && !ball && cans.every(k => !k.down || k.y > 520)) g.done = true;
      },
      down(x, y) { if (!ball && left > 0) from = drag = [x, y]; },
      move(x, y) { if (drag) drag = [x, y]; },
      up() { if (!drag) return; const [vx, vy] = vel(); drag = null; if (Math.hypot(vx, vy) < 110) return; ball = { x: O[0], y: O[1], vx, vy }; left--; },
      draw(c) {
        field(c, 210);
        box(c, 276, 347, 80, 10, 3, '#a96d32'); box(c, 276, 354, 80, 3, 1, '#7d4c1f'); box(c, 283, 357, 7, 66, 0, '#8a5528'); box(c, 343, 357, 7, 66, 0, '#8a5528');
        for (const k of cans) at(c, k.x, k.y, .48, q => S.can(q, k.col), k.a);
        line(c, [[28, 384], [28, 436]], '#6b4226', 9); line(c, [[28, 387], [15, 362]], '#7a5132', 7); line(c, [[28, 387], [41, 362]], '#7a5132', 7);
        let p = O;
        if (drag) { const [vx, vy] = vel(); p = [O[0] - vx / 14.5, O[1] - vy / 14.5]; }
        line(c, [[15, 362], p, [41, 362]], '#3a2a22', 4);
        if (ball) at(c, ball.x, ball.y, .25, S.ball, ball.x / 20); else if (left > 0) at(c, ...p, .27, S.ball);
        words(c, `剩 ${left} 顆球`, 122, 38, 18, '#fff');
      }
    };
  }
});
