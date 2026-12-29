// 打網球：小妤面對球場，按住畫面左右移動，放開就揮拍。往左移是反拍，往右移是正拍
defineGame({
  id: 'tennis', name: '打網球', how: '手指按住左右拖，小妤就跟著跑。跑到黃圈旁邊，外圈縮到最小時放開手指，就會揮拍。', time: 15, full: 5, unit: ' 球',
  say: s => `打回 ${s} 球`,
  icon(c) { at(c, 64, 74, 1.25, S.racket, .45); at(c, 38, 56, .86, k => S.girl(k, { smile: true, hands: [[-37, 402], [62, 400]] })); at(c, 60, 15, .36, S.tennis); },
  make(g) {
    const SIZE = .8, FEET = 432, BODY = FEET - 44 * SIZE, REACH = 38, HIT = 31, LEFT = 22, RIGHT = 338, NEXT = [105, 436, 150, 38]; // 小妤的大小、腳底、身體中心、揮拍時球離身體多遠、擊球點離地多高、左右能跑到哪裡
    // 球場的遠近：p = 0 是對面底線，p = 1 是小妤的擊球位置。s 是該處的大小，X 是左右 -1 到 1
    const size = p => 1 / (3 - 2 * Math.min(p, 1.3)), ground = p => 160 + 250 * (size(p) - 1 / 3) * 1.5, side = (X, p) => 180 + X * 190 * size(p);
    const me = { x: 180, dir: 1, step: 0, swing: 9 }, foe = { X: 0, to: 0, swing: 9, side: 1 }; // dir：1 正拍、-1 反拍
    let t = 0, touch = null, keyed = false, ball = null, wait = .5, count = 0, over = false, stop = -1;
    const come = X0 => { // 對面打過來，要跑一段路才接得到，球會越來越快
      let X; do X = rnd(-.8, .8); while (Math.abs(180 + X * 190 - me.x) < 95); count++;
      ball = { way: 1, p: 0, X0, X1: X, dur: Math.max(.9, 1.28 - count * .05) }; foe.swing = 0;
    };
    const height = b => { if (b.way < 0) { const v = 1 - b.p; return HIT * (1 - v) + 30 * v + 340 * v * (1 - v); } if (b.p < .68) { const u = b.p / .68; return 30 * (1 - u) + 300 * u * (1 - u); } const u = (b.p - .68) / .32; return HIT * u * (2 - u); };
    const place = b => { const X = b.X0 + (b.X1 - b.X0) * (b.way > 0 ? b.p : 1 - b.p), s = size(b.p); return { x: side(X, b.p), y: ground(b.p) - height(b) * s, gy: ground(b.p), s }; };
    const swing = () => {
      if (me.swing < .5) return; me.swing = 0; if (!ball || ball.way < 0) return;
      const late = (ball.p - 1) * ball.dur, x = side(ball.X1, 1), d = (x - me.x) * me.dir; // late：慢了幾秒；d：球在揮拍那一邊多遠
      if (late < -.24) { if (ball.p > .4) g.pop(me.x, 318, '太早了', '#fff'); return; }
      if (late > .2) { g.pop(me.x, 318, '太晚了', '#fff'); return; }
      if (d < -34 || d > 84) { g.pop(me.x, 318, '離球太遠', '#fff'); return; }
      g.score++; me.to = clamp(x - me.dir * REACH, LEFT, RIGHT); g.pop(x, 318, Math.abs(late) < .08 ? '好球！' : me.dir > 0 ? '正拍！' : '反拍！', '#ffe36b');
      foe.to = rnd(-.55, .55); ball = { way: -1, p: 1, X0: ball.X1 + (ball.p - 1) * .1, X1: foe.to, dur: .6 };
    };
    return {
      me, get ball() { return ball; }, get waiting() { return stop > .8; }, get aim() { return ball && ball.way > 0 ? { x: side(ball.X1, 1), left: (1 - ball.p) * ball.dur } : null; },
      step(dt) {
        t += dt; me.swing += dt; foe.swing += dt;
        if (over) { stop += dt; g.left = Math.max(.001, g.left + (g.left > .001 ? dt : 0)); return; } // 結束後畫面停住，按「下一步」才結束這一局
        const k = (g.keys.ArrowRight ? 1 : 0) - (g.keys.ArrowLeft ? 1 : 0); if (keyed && !k) swing(); keyed = !!k;
        const goal = k ? me.x + k * 99 : touch ?? (me.swing < .3 ? me.to : null);
        if (goal != null) { const v = clamp(goal - me.x, -620 * dt, 620 * dt); if (Math.abs(v) > .4 && me.swing > .3) me.dir = Math.sign(v); me.x = clamp(me.x + v, LEFT, RIGHT); me.step += Math.abs(v) * .09; if (Math.abs(v) < .4) me.step = 0; } else me.step = 0;
        if (ball) {
          ball.p += ball.way * dt / ball.dur; if (ball.way < 0) foe.X += clamp(foe.to - foe.X, -2.2 * dt, 2.2 * dt);
          if (ball.way < 0 && ball.p <= 0) come(ball.X1); else if (ball.p > 1.27) { ball = null; wait = .35; foe.to = 0; }
        } else { foe.X += clamp(foe.to - foe.X, -2 * dt, 2 * dt); if ((wait -= dt) <= 0) come(foe.X); }
        if (g.left <= dt) { over = true; stop = 0; g.left = .001; touch = null; }
      },
      down(x, y) { if (over) { if (stop > .8 && Math.abs(x - 180) < 90 && y > NEXT[1] - 10) g.done = true; return; } touch = x; me.to = null; },
      move(x) { if (touch != null) touch = x; },
      up() { if (touch == null) return; touch = null; me.to = null; swing(); },
      draw(c) {
        field(c, 100); c.fillStyle = grad(c, 128, H, '#5b9a5e', '#3f7d4b'); c.fillRect(0, 128, W, H);
        box(c, -5, 112, 370, 26, 0, '#2f5f78'); for (let i = 0; i < 9; i++) box(c, i * 42 - 6, 116, 34, 18, 3, i % 2 ? '#3a728f' : '#44809d'); // 後面的圍欄
        const Y = ground, quad = (x1, p1, x2, p2, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(side(x1, p1), Y(p1)); c.lineTo(side(x2, p1), Y(p1)); c.lineTo(side(x2, p2), Y(p2)); c.lineTo(side(x1, p2), Y(p2)); c.fill(); };
        quad(-1, 0, 1, 1.03, '#3b86c4'); const L = (a, p, b, q, w) => line(c, [[side(a, p), Y(p)], [side(b, q), Y(q)]], '#fff', w);
        L(-1, 0, 1, 0, 2.5); for (const x of [-1, 1]) L(x, 0, x, 1.03, 3.5); for (const x of [-.78, .78]) L(x, 0, x, 1.03, 3); L(-1, 1.03, 1, 1.03, 6); L(-.78, .26, .78, .26, 2.5); L(-.78, .78, .78, .78, 4); L(0, .26, 0, .78, 3);
        // 對手，先畫，網子和球在他前面
        const fx = side(foe.X, 0), fs = foe.swing < .25 ? foe.swing / .25 : 0; disc(c, fx, 164, 14, '#0003', 3.5); at(c, fx + 10.5, 149, .5, S.racket, .9 - fs * 1.8); at(c, fx, 142, .5, k => S.boy(k, { smile: over }));
        const b = ball && place(ball), drawBall = () => { disc(c, b.x, b.gy, 11 * b.s, '#0004', 4 * b.s); const q = ball.way > 0 ? 1 : -1; for (const i of [3, 2, 1]) { const o = { ...ball, p: ball.p - q * i * .022 }; if (o.p > 0 && o.p < 1) { const z = place(o); disc(c, z.x, z.y, 8 * z.s, '#f4ff9c55'); } } at(c, b.x, b.y, .4 * b.s, S.tennis, t * 9); };
        if (b && ball.p < .5) drawBall();
        const nx = 108, ny = Y(.5); c.strokeStyle = '#ffffff88'; c.lineWidth = 1; c.beginPath(); for (let x = -nx; x <= nx; x += 7) { c.moveTo(180 + x, ny - 24); c.lineTo(180 + x, ny); } for (let y = 6; y < 24; y += 6) { c.moveTo(180 - nx, ny - y); c.lineTo(180 + nx, ny - y); } c.stroke();
        box(c, 180 - nx, ny - 27, nx * 2, 5, 2, '#fff'); for (const x of [-nx, nx]) box(c, 178 + x, ny - 30, 5, 33, 2, '#17324a');
        // 小妤：球拍在身體的正拍或反拍那一邊，揮拍時掃到另一邊。反拍用兩隻手
        const m = me.swing < .32 ? .15 + me.swing / .32 * .85 : -1, d = me.dir, mix = (a, z, u) => a + (z - a) * clamp(u, 0, 1);
        let hand, ang; if (m >= 0) { hand = m < .4 ? [mix(56, 46, m / .4), mix(386, 372, m / .4)] : [mix(46, -26, (m - .4) / .6), mix(372, 348, (m - .4) / .6)]; ang = m < .4 ? mix(2, 1.05, m / .4) : mix(1.05, -1.1, (m - .4) / .6); } else { hand = [50, 386]; ang = touch != null || keyed ? 1.75 : .8; }
        const main = [hand[0] * d, hand[1]], off = d < 0 ? [main[0] + 9, main[1] + 3] : [-37, 402], hands = d < 0 ? [main, off] : [off, main];
        disc(c, me.x, FEET + 2, 20, '#0003', 4); at(c, me.x, BODY, SIZE, k => { at(k, main[0] * .48, 44 + (main[1] - 445) * .48, 1, S.racket, ang * d); S.girl(k, { back: true, hands, step: me.step, t }); });
        // 擊球點：外圈縮到跟內圈一樣大時放開手指
        const hx = b && ball.way > 0 ? side(ball.X1, 1) : 0, hy = Y(1) - HIT, left = hx ? clamp(1 - ball.p, 0, 1) : 0;
        if (hx && ball.p < 1.12) { disc(c, hx, Y(1), 24, '#ffe36b66', 7); c.strokeStyle = '#17324a88'; c.lineWidth = 6; c.beginPath(); c.arc(hx, hy, 19, 0, 7); c.stroke(); c.strokeStyle = '#ffe36b'; c.lineWidth = 3.5; c.beginPath(); c.arc(hx, hy, 19, 0, 7); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(hx, hy, 19 + left * 60, 0, 7); c.stroke(); }
        if (b && ball.p >= .5) drawBall();
        box(c, 100, 7, 160, 34, 17, '#17324a'); words(c, `打回 ${g.score} 球`, 180, 25, 19, '#ffe36b', 900);
        if (!over && t < 4) { box(c, 62, 446, 236, 28, 14, '#17324acc'); words(c, '按住左右移動，放開揮拍', 180, 461, 16, '#fff', 700); }
        if (over) { box(c, 72, 196, 216, 50, 25, '#17324ae6'); words(c, `打回 ${g.score} 球`, 180, 222, 22, '#ffe36b', 900); const [x, y, w, h] = NEXT; box(c, x, y + 3, w, h, 19, '#8e211a'); box(c, x, y, w, h - 1, 19, '#c9382c'); words(c, '下一步', 172, y + 19, 20, '#fff', 900); line(c, [[212, y + 12], [220, y + 19], [212, y + 26]], '#fff', 4); }
      }
    };
  }
});
S.racket = c => { // 球拍，原點在握把，拍面朝上
  box(c, -3, -17, 6, 22, 3, '#54291c'); box(c, -2, -8, 4, 12, 2, '#f4c48e'); disc(c, 0, -31, 14, '#54291c', 17); disc(c, 0, -31, 12.5, '#e8573f', 15.5); disc(c, 0, -31, 10, '#fdf6e3', 13); c.strokeStyle = '#8fa3b0'; c.lineWidth = .8; c.beginPath(); for (const x of [-6, -2, 2, 6]) { c.moveTo(x, -42); c.lineTo(x, -20); } for (const y of [-39, -35, -31, -27, -23]) { c.moveTo(-8.5, y); c.lineTo(8.5, y); } c.stroke();
};
S.tennis = c => { disc(c, 0, 0, 32, '#6f7f1c'); disc(c, 0, 0, 29, '#dff04a'); c.save(); c.beginPath(); c.arc(0, 0, 29, 0, 7); c.clip(); c.strokeStyle = '#fff'; c.lineWidth = 5; for (const x of [-38, 38]) { c.beginPath(); c.arc(x, 0, 27, 0, 7); c.stroke(); } c.restore(); };
