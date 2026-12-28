// 穀倉接雞蛋：雞蛋從四條木軌滾下來，把籃子移到對的軌道下面
defineGame({
  id: 'eggs', name: '穀倉接雞蛋', how: '雞蛋快滾到哪條木軌的盡頭，就點那個角落，把籃子移過去接。', time: 15, full: 13,
  say: s => `接到 ${s} 顆雞蛋`,
  icon(c) {
    line(c, [[4, 20], [58, 44]], '#7a5132', 11); line(c, [[4, 18], [58, 42]], '#d29a57', 6);
    for (const [x, y, r] of [[22, 14, .9], [68, 38, 1.4]]) at(c, x, y, .62, k => { disc(k, 0, 0, 15, '#e3cfae', 20); disc(k, -1.5, -1.5, 13, '#fff6e4', 17.5); }, r);
    at(c, 66, 72, .72, S.basket);
  },
  make(g) {
    // 軌道 0 左上、1 左下、2 右上、3 右下；from 是雞蛋出現的地方，to 是盡頭
    const LANES = [[-1, 150], [-1, 278], [1, 150], [1, 278]].map(([side, y]) => ({ side, from: [180 + side * 146, y], to: [180 + side * 74, y + 40], spot: [180 + side * 62, y + 82] }));
    const MID = 262, FALL = .2; // FALL：滾出盡頭後，還來得及接的秒數
    let lane = 1, bx = LANES[1].spot[0], by = LANES[1].spot[1], next = 1.5, last = -1, t = 0, joy = 0;
    const eggs = [], splats = [];
    const egg = (c, x, y, a) => at(c, x, y, .62, k => { disc(k, 0, 0, 17.4, '#8a6a45', 22.4); disc(k, 0, 0, 15, '#ecd6b2', 20); disc(k, -1.5, -1.5, 13, '#fffaf0', 17.5); disc(k, -5, -7, 3.5, '#fff', 5); }, a);
    const aim = (x, y) => { lane = (x < W / 2 ? 0 : 2) + (y < MID ? 0 : 1); };
    return {
      eggs, LANES,
      step(dt) {
        t += dt; joy = Math.max(0, joy - dt); const hard = clamp(t / g.time, 0, 1);
        if (g.keys.ArrowLeft) lane &= 1; if (g.keys.ArrowRight) lane |= 2; if (g.keys.ArrowUp) lane &= 2; if (g.keys.ArrowDown) lane |= 1;
        // next 是下一顆滾到盡頭的時間；一次只會有一顆到，間隔越來越短，最短 0.55 秒
        const roll = 1.65 - .55 * hard;
        if (t >= next - roll && next < g.time) { let k; do k = Math.floor(Math.random() * 4); while (k === last && Math.random() < .7); last = k; eggs.push({ lane: k, born: t, due: next }); next += 0.88 - .33 * hard + rnd(0, .1); }
        for (const e of eggs) {
          const late = t - e.due; if (late < 0) continue;
          if (e.lane === lane) { e.gone = true; g.score++; joy = .25; const [x, y] = LANES[e.lane].spot; g.pop(x, y - 34, '+1', '#ffe36b'); }
          else if (late > .55) { e.gone = true; splats.push({ x: LANES[e.lane].to[0] - LANES[e.lane].side * 14, t: 1.6 }); }
          else if (late > FALL) e.lost = true;
        }
        for (let k = eggs.length; k--;) if (eggs[k].gone) eggs.splice(k, 1);
        for (const s of splats) s.t -= dt; for (let k = splats.length; k--;) if (splats[k].t <= 0) splats.splice(k, 1);
        const [x, y] = LANES[lane].spot, f = Math.min(1, dt * 22); bx += (x - bx) * f; by += (y - by) * f;
      },
      down: aim, move: aim,
      draw(c) {
        // 穀倉
        c.fillStyle = grad(c, 0, 440, '#b4d8e8', '#8fbfd6'); c.fillRect(0, 0, W, 440);
        for (let x = 0; x <= W; x += 40) line(c, [[x, 0], [x, 440]], '#7fb0c9', 2);
        c.fillStyle = '#3f7396'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 62); c.lineTo(180, 16); c.lineTo(0, 62); c.fill();
        line(c, [[-6, 66], [180, 20], [366, 66]], '#fff6e2', 9);
        box(c, 146, 70, 68, 62, 6, '#fff6e2'); c.fillStyle = grad(c, 76, 126, '#4fa9e2', '#ffe3ae'); c.fillRect(152, 76, 56, 50); line(c, [[180, 76], [180, 126]], '#fff6e2', 4); line(c, [[152, 101], [208, 101]], '#fff6e2', 4);
        c.fillStyle = grad(c, 424, H, '#d9b36a', '#b98d45'); c.fillRect(0, 424, W, 56);
        for (let x = 8; x < W; x += 26) line(c, [[x, 440 + x % 5 * 6], [x + 15, 435 + x % 7 * 5]], '#efd08c', 3);
        // 草窩與木軌
        LANES.forEach((l, i) => {
          const [x1, y1] = l.from, [x2, y2] = l.to, on = i === lane;
          line(c, [[180 + l.side * 170, y1 + 14], [180 + l.side * 170, 430]], '#5b3a22', 9);
          line(c, [[180 + l.side * 184, y1 + 4], [x2, y2 + 12]], '#4a2d1a', 13); line(c, [[180 + l.side * 184, y1 + 2], [x2, y2 + 10]], on ? '#ffd277' : '#d29a57', 7);
        });
        for (const s of splats) { c.globalAlpha = Math.min(1, s.t * 2); disc(c, s.x, 446, 22, '#fffaf0', 7); disc(c, s.x + 2, 444, 8, '#ffb52e', 4.5); c.globalAlpha = 1; }
        for (const e of eggs) {
          const l = LANES[e.lane], late = t - e.due, p = clamp((t - e.born) / (e.due - e.born), 0, 1), x = l.from[0] + (l.to[0] - l.from[0]) * p, y = l.from[1] + (l.to[1] - l.from[1]) * p - 5;
          if (late <= 0) egg(c, x, y, -l.side * p * 7); else egg(c, x - l.side * Math.min(14, late * 60), Math.min(442, y + 900 * late * late), -l.side * (7 + late * 5));
        }
        LANES.forEach(l => { const x = 180 + l.side * 158, y = l.from[1]; disc(c, x, y, 26, '#a87a2c', 15); disc(c, x, y - 4, 24, '#e2b551', 11); for (let k = -2; k < 3; k++) line(c, [[x + k * 9 - 5, y + 5], [x + k * 9 + 6, y - 5]], '#f6d98a', 2.5); });
        // 主角（畫法在 girl.js）與籃子
        const s = bx < 180 ? -1 : 1, hop = joy > 0 ? Math.sin(joy * 12.5) * 5 : 0, HY = 305 - hop, tilt = s * .05;
        disc(c, 180, 447, 44, '#0003', 8);
        // 手臂：籃子舉高時畫在頭髮後面，才不會蓋到臉和脖子
        const up = by < 300;
        const arm = (sx, hx) => { const a = [180 + sx, 370 - hop], b = [bx + hx, by - 4]; Girl.limb(c, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 10], b); };
        if (up) { arm(-s * 17, -s * 20); arm(s * 17, s * 20); }
        at(c, 180, HY, 1.08, k => Girl.hairBack(k, t), tilt);
        at(c, 180, 0, 1, k => Girl.legs(k)); at(c, 180, -hop, 1, k => Girl.body(k));
        if (up) for (const d of [-1, 1]) { disc(c, 180 + d * 20, 368 - hop, 8.5, Girl.INKB, 8); disc(c, 180 + d * 20, 368 - hop, 7, Girl.BLOUSE, 6.5); } // 泡泡袖
        else { arm(-s * 17, -s * 20); arm(s * 17, s * 20); }
        at(c, 180, HY, 1.08, k => Girl.face(k, s, joy > 0), tilt);
        at(c, bx, by, .68, S.basket);
        for (const d of [-1, 1]) { disc(c, bx + d * 20, by - 4, 8, Girl.INKB); disc(c, bx + d * 20, by - 4, 6.5, Girl.SKIN); }
      }
    };
  }
});
