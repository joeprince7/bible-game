// 打磚塊：左右拖動木板把球彈上去，打掉上面的積木
defineGame({
  id: 'bricks', name: '打磚塊', how: '手指按住畫面左右拖，木板會跟著移動，把球彈上去打掉積木。有接到的球更有力，一次能打掉兩塊。', time: 10, full: 16, face: [30, 30, 24], unit: ' 塊',
  say: s => `打掉 ${s} 塊積木`,
  icon(c) { for (const [x, y, f] of [[22, 18, '#e8705a'], [50, 18, '#f2b441'], [78, 18, '#6fb96a'], [22, 36, '#f2b441'], [78, 36, '#5aa9d6']]) { box(c, x - 13, y - 7, 26, 15, 4, '#54291c'); box(c, x - 11.5, y - 5.5, 23, 12, 3, f); } line(c, [[34, 74], [50, 46]], '#ffffff90', 3); disc(c, 52, 43, 8, '#54291c'); disc(c, 52, 43, 6.5, '#fff'); box(c, 22, 78, 56, 13, 6, '#54291c'); box(c, 24, 80, 52, 9, 4, '#d29a57'); },
  make(g) {
    const COLS = 6, BW = 54, BH = 27, L = 14, R = W - 14, TOP = 62, PY = 386, HALF = 48, r = 9, SPEED = 430, NEXT = [105, 424, 150, 42]; // 積木大小、牆的位置、木板高度和半寬、球的半徑和速度
    const COLORS = [['#8f79c9', '#b7a6e4'], ['#e8705a', '#ff9f8b'], ['#f2b441', '#ffd985'], ['#5bab62', '#93d294']];
    const bricks = []; for (let j = 0; j < COLORS.length; j++) for (let i = 0; i < COLS; i++) bricks.push({ x: 45 + i * 54, y: 104 + j * BH, j, on: true });
    let px = 180, aim = 180, ball = null, t = 0, rest = 0, over = false, wait = -1; const bits = [];
    const send = a => { ball.vx = Math.sin(a) * SPEED; ball.vy = -Math.cos(a) * SPEED; };
    const help = a => { // 往上的路線沒有積木時，把角度轉向最近的積木，才不會在空的地方來回彈
      const off = bricks.filter(b => b.on).map(b => Math.atan2(b.x + rnd(-14, 14) - ball.x, ball.y - b.y) - a).sort((p, q) => Math.abs(p) - Math.abs(q))[0] || 0; return Math.abs(off) < .13 ? a + rnd(-.04, .04) : clamp(a + off, -.95, .95);
    };
    const serve = () => { ball = { x: px, y: PY - r - 8, vx: 0, vy: 0, power: 0 }; send(rnd(.25, .5) * (Math.random() < .5 ? -1 : 1)); };
    const smash = b => { b.on = false; g.score++; for (let i = 0; i < 6; i++) bits.push({ x: b.x + rnd(-20, 20), y: b.y + rnd(-8, 8), vx: rnd(-110, 110), vy: rnd(-150, 20), a: rnd(0, 6), t: .7, f: COLORS[b.j][i % 2] }); };
    const move = h => {
      ball.x += ball.vx * h; ball.y += ball.vy * h;
      if (ball.x < L + r) { ball.x = L + r; ball.vx = Math.abs(ball.vx); } if (ball.x > R - r) { ball.x = R - r; ball.vx = -Math.abs(ball.vx); } if (ball.y < TOP + r) { ball.y = TOP + r; ball.vy = Math.abs(ball.vy); }
      for (const b of bricks) {
        if (!b.on) continue; const nx = clamp(ball.x, b.x - BW / 2, b.x + BW / 2), ny = clamp(ball.y, b.y - BH / 2, b.y + BH / 2), dx = ball.x - nx, dy = ball.y - ny; if (dx * dx + dy * dy >= r * r) continue;
        if (ball.power) { ball.power--; smash(b); break; } // 接到的球先穿過第一塊，打到第二塊才彈回來
        if (Math.abs(dy) >= Math.abs(dx)) ball.vy = Math.abs(ball.vy) * (ball.y < b.y ? -1 : 1); else ball.vx = Math.abs(ball.vx) * (dx < 0 ? -1 : 1); smash(b); break; // 一次只打掉一塊
      }
      // 木板：打在中間往上直彈，越靠邊越斜，最斜 55 度，所以球不會一直左右水平彈
      if (ball.vy > 0 && ball.y > PY - r - 6 && ball.y < PY + 12 && Math.abs(ball.x - px) < HALF + r) { ball.y = PY - r - 6; ball.power = 1; send(help(clamp((ball.x - px) / HALF, -1, 1) * .95)); }
      if (ball.y > PY + 34) { ball = null; rest = .8; g.pop(180, 330, '沒接到，再來一顆', '#fff'); }
    };
    serve();
    return {
      bricks, get ball() { return ball; }, get px() { return px; }, get waiting() { return wait > .8; }, PY, HALF,
      step(dt) {
        t += dt; for (const b of bits) { b.t -= dt; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } while (bits[0]?.t <= 0) bits.shift();
        if (over) { wait = Math.max(0, wait) + dt; g.left = Math.max(.001, g.left + (g.left > .001 ? dt : 0)); return; } // 結束後畫面停住，按「下一步」才結束這一局
        if (g.keys.ArrowLeft) aim -= 460 * dt; if (g.keys.ArrowRight) aim += 460 * dt; aim = clamp(aim, L + HALF, R - HALF); px += (aim - px) * Math.min(1, dt * 30);
        if (ball) for (let i = 0; i < 4 && ball; i++) move(dt / 4); else { rest -= dt; if (rest <= 0) serve(); }
        if (g.left <= dt || bricks.every(b => !b.on)) { over = true; wait = 0; if (g.left <= dt) g.left = .001; }
      },
      down(x, y) { if (over) { if (wait > .8 && Math.abs(x - 180) < 90 && y > NEXT[1] - 12) g.done = true; return; } aim = x; }, move(x) { if (!over) aim = x; },
      draw(c) {
        c.fillStyle = grad(c, 0, 400, '#2c5a74', '#f0a878'); c.fillRect(0, 0, W, H); // 黃昏的天空和遠山
        disc(c, 262, 300, 46, '#ffe0a3'); for (const [x, y, s] of [[70, 256, 1], [220, 238, .7], [320, 262, .8]]) { disc(c, x, y, 34 * s, '#ffffff38', 11 * s); disc(c, x + 26 * s, y + 5 * s, 26 * s, '#ffffff38', 9 * s); }
        disc(c, 80, 420, 190, '#6d8f83', 84); disc(c, 310, 424, 180, '#58796f', 74);
        box(c, 0, 0, W, 60, 0, '#7a4a28'); box(c, 0, 0, 12, 402, 0, '#7a4a28'); box(c, W - 12, 0, 12, 402, 0, '#7a4a28'); line(c, [[12, 402], [12, 60], [W - 12, 60], [W - 12, 402]], '#c48a4d', 3); // 木框
        words(c, `打掉 ${g.score} 塊`, 180, 32, 22, '#fff3d9', 900);
        for (const b of bricks) if (b.on) { const [f, hi] = COLORS[b.j], x = b.x - BW / 2, y = b.y - BH / 2; box(c, x + 1, y + 1, BW - 2, BH - 2, 7, '#54291c'); box(c, x + 3, y + 3, BW - 6, BH - 6, 5, f); box(c, x + 6, y + 5, BW - 12, 5, 2.5, hi); for (const d of [-1, 1]) disc(c, b.x + d * 13, b.y + 4, 2.6, '#54291c55'); }
        for (const b of bits) if (b.t > 0) at(c, b.x, b.y, Math.min(1, b.t * 3), k => box(k, -5, -4, 10, 8, 2, b.f), b.a + t * 8);
        if (ball) { const s = 1 / SPEED; for (let i = 4; i; i--) disc(c, ball.x - ball.vx * s * i * 9, ball.y - ball.vy * s * i * 9, r - i * 1.4, `rgba(${ball.power ? '255,215,90' : '255,255,255'},${(ball.power ? .7 : .34) - i * (ball.power ? .13 : .06)})`); disc(c, ball.x, ball.y, r + 1.5, '#54291c'); disc(c, ball.x, ball.y, r, ball.power ? '#ffd24a' : '#fffaf0'); disc(c, ball.x - 3, ball.y - 3, 3, '#fff'); disc(c, ball.x + 2, ball.y + 3, 4, '#ffd98a'); }
        box(c, 0, 402, W, 78, 0, '#54321b');
        box(c, px - HALF - 2, PY - 8, HALF * 2 + 4, 19, 9, '#54291c'); box(c, px - HALF, PY - 6, HALF * 2, 15, 7, '#d29a57'); box(c, px - HALF + 6, PY - 4, HALF * 2 - 12, 4, 2, '#eec78e'); for (const d of [-1, 1]) box(c, px + d * (HALF - 13) - 5, PY - 6, 10, 15, 2, '#d9453a');
        if (over) { box(c, 72, 268, 216, 54, 26, '#17324ae6'); words(c, bricks.some(b => b.on) ? `打掉 ${g.score} 塊積木` : '全部打掉了！', 180, 296, 22, '#ffe36b', 900); const [x, y, w, h] = NEXT; box(c, x, y + 3, w, h, 20, '#8e211a'); box(c, x, y, w, h - 1, 20, '#c9382c'); words(c, '下一步', 172, y + 21, 21, '#fff', 900); line(c, [[213, y + 13], [221, y + 21], [213, y + 29]], '#fff', 4); }
        else { at(c, px, 440, 1, k => { for (const d of [-1, 1]) line(k, [[d * 34, -9], [d * 45, 0], [d * 34, 9]], '#ffd98a', 5); disc(k, 0, 0, 17, '#ffd98a'); disc(k, 0, 0, 12, '#e9b04c'); }); if (g.left > g.time - 3) words(c, '手指按這裡左右拖', px < 180 ? 285 : 75, 441, 14, '#fff3d9'); } // 手指放在木板下面，才不會擋到
      }
    };
  }
});
