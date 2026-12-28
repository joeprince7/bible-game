// 接棍子：架子上吊著六根棍子，不知道哪一根會突然掉下來，在落地前點住它
defineGame({
  id: 'sticks', name: '接棍子', how: '棍子會突然掉下來，在落地前點它就接住了。還沒掉就亂點，手會停一下。', time: 10, full: 7, unit: ' 根',
  say: s => `接到 ${s} 根棍子`,
  icon(c) { line(c, [[8, 16], [92, 16]], '#54291c', 13); line(c, [[8, 16], [92, 16]], '#c48a4d', 9); for (const [x, y] of [[20, 40], [80, 40], [62, 60]]) at(c, x, y, .5, S.stick); at(c, 38, 66, .7, k => S.girl(k, { raise: 1, smile: true })); },
  make(g) {
    const X = [40, 96, 152, 208, 264, 320], HANG = 136, LONG = 46, FLOOR = 414, NEXT = [105, 427, 150, 42]; // 六根棍子的位置、吊著時中心的高度、棍子的半長、地板
    const sticks = X.map((x, i) => ({ i, x, y: HANG, state: 'hang', t: 0 })); // hang 吊著、fall 掉落中、held 接住、down 落地、back 掛回去
    // 先排好什麼時候會掉：間隔隨機、越後面越密，偶爾兩根接連掉。從掉到落地 1.1 秒，慢慢縮短到 0.8 秒
    const drops = []; for (let s = rnd(.8, 1.3); s < g.time - 1.05;) { drops.push(s); if (drops.length > 2 && Math.random() < .25 && s + .4 < g.time - 1.05) drops.push(s + .4); s += rnd(.85, 1.35) - .2 * s / g.time; }
    let t = 0, last = -1, stuck = 0, wrong = -1, over = false, wait = -1; const girl = { x: 180, y: 0, flip: 1, joy: 0 };
    const tap = i => {
      if (over || stuck > 0 || i < 0 || i > 5) return; const s = sticks[i];
      if (s.state === 'fall') { s.state = 'held'; s.t = 0; g.score++; girl.flip = s.x < 180 ? -1 : 1; girl.x = s.x - girl.flip * 40; girl.y = Math.max(0, FLOOR - 78 - s.y); girl.joy = .7; g.pop(s.x, s.y - 52, '接到了！', '#ffe36b'); }
      else if (s.state === 'hang' || s.state === 'back') { stuck = .9; wrong = i; }
    };
    return {
      sticks, drops, tap, X, get waiting() { return wait > .8; },
      step(dt) {
        if (over) { wait = Math.max(0, wait) + dt; g.left = Math.max(.001, g.left + (g.left > .001 ? dt : 0)); return; } // 結束後畫面停住，按「下一步」才結束這一局
        t += dt; stuck = Math.max(0, stuck - dt); girl.joy = Math.max(0, girl.joy - dt); if (girl.joy < .45) girl.y = Math.max(0, girl.y - 700 * dt);
        for (let k = 1; k < 7; k++) if (g.keys[k]) { g.keys[k] = false; tap(k - 1); }
        while (drops.length && t >= drops[0]) { drops.shift(); const s = pick(sticks.filter(s => s.state === 'hang' && s.i !== last)); if (s) { last = s.i; s.state = 'fall'; s.t = 0; s.g = 2 * (FLOOR - LONG - HANG) / (1.1 - .3 * t / g.time) ** 2; } }
        for (const s of sticks) {
          s.t += dt;
          if (s.state === 'fall') { s.y = HANG + s.g * s.t * s.t / 2; if (s.y >= FLOOR - LONG) { s.y = FLOOR - LONG; s.state = 'down'; s.t = 0; g.pop(s.x, 330, '沒接到', '#fff'); } }
          else if ((s.state === 'held' || s.state === 'down') && s.t > .7) { s.state = 'back'; s.t = 0; } else if (s.state === 'back') { s.y = HANG - 70 * Math.max(0, 1 - s.t / .3); if (s.t > .3) { s.state = 'hang'; s.y = HANG; } }
        }
        if (!drops.length && sticks.every(s => s.state === 'hang') || g.left <= dt) { over = true; wait = 0; if (g.left <= dt) g.left = .001; }
      },
      down(x, y) { if (over) { if (wait > .8 && Math.abs(x - 180) < 90 && y > NEXT[1] - 12) g.done = true; return; } if (y > 60) tap(Math.round((x - X[0]) / 56)); }, // 點那一直排的任何高度都算
      draw(c) {
        c.fillStyle = grad(c, 0, 360, '#bfe3ea', '#f7edd2'); c.fillRect(0, 0, W, H); for (let x = 0; x < 8; x++) box(c, x * 52 - 6, 0, 26, 350, 0, '#ffffff3a');
        for (let i = 0; i < 11; i++) { const y = 246 + Math.sin(i / 10 * Math.PI) * 18; c.fillStyle = ['#e8705a', '#f2b441', '#5bab62', '#5aa9d6'][i % 4]; c.beginPath(); c.moveTo(i * 36 - 14, y); c.lineTo(i * 36 + 14, y); c.lineTo(i * 36, y + 25); c.fill(); } // 三角旗
        c.fillStyle = grad(c, 350, H, '#e0a567', '#c07f43'); c.fillRect(0, 350, W, H); line(c, [[0, 350], [W, 350]], '#8a5528', 4); for (const x of [-120, -40, 40, 120]) line(c, [[180 + x, 352], [180 + x * 1.7, 480]], '#a96d3255', 3);
        for (const x of [9, 351]) { box(c, x - 9, 56, 18, 360, 5, '#54291c'); box(c, x - 6.5, 58, 13, 356, 3, '#a96d32'); box(c, x - 16, 404, 32, 12, 5, '#54291c'); }
        // 會彎的木架
        const beam = 'M0 76Q180 40 360 76'; for (const [col, w] of [['#54291c', 26], ['#c48a4d', 20], ['#dba768', 7]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(beam)); }
        const show = s => { const sh = s.state === 'hang' && s.i === wrong && stuck > .5 ? Math.sin(t * 60) * 3 : 0; at(c, s.x + sh, s.y, 1, S.stick, s.state === 'down' ? Math.min(1, s.t * 5) * 1.35 * (s.i % 2 ? 1 : -1) : 0); };
        for (const s of sticks) { disc(c, s.x, 79 - Math.sin((s.x) / 360 * Math.PI) * 12, 6, '#54291c'); if (s.state === 'hang' || s.state === 'back') { line(c, [[s.x, 72], [s.x, s.y - LONG]], '#54291c', 3); show(s); } }
        const held = sticks.filter(s => s.state === 'held').at(-1), base = FLOOR - 48;
        disc(c, girl.x, FLOOR + 2, 26, '#0003', 6); at(c, girl.x, base - girl.y, 1.1, k => { k.scale(girl.flip, 1); S.girl(k, { raise: girl.joy > 0 ? 1 : 0, smile: girl.joy > 0, t }); });
        if (held && girl.joy > 0) at(c, girl.x + girl.flip * 40, base - girl.y - 34, 1, S.stick);
        for (const s of sticks) if (s.state === 'fall') { for (const d of [-5, 5]) line(c, [[s.x + d, s.y - LONG - 6], [s.x + d, Math.max(HANG - 40, s.y - LONG - 6 - s.t * 40)]], '#ffffffb0', 3); show(s); } else if (s.state === 'down') show(s);
        box(c, 100, 9, 160, 34, 17, '#17324a'); words(c, stuck > 0 ? '還沒掉，等一下' : `接到 ${g.score} 根`, 180, 27, 19, stuck > 0 ? '#ffb3a6' : '#ffe36b', 900);
        if (over) { box(c, 72, 196, 216, 50, 25, '#17324ae6'); words(c, `接到 ${g.score} 根棍子`, 180, 222, 22, '#ffe36b', 900); const [x, y, w, h] = NEXT; box(c, x, y + 3, w, h, 20, '#8e211a'); box(c, x, y, w, h - 1, 20, '#c9382c'); words(c, '下一步', 172, y + 21, 21, '#fff', 900); line(c, [[213, y + 13], [221, y + 21], [213, y + 29]], '#fff', 4); }
      }
    };
  }
});
S.stick = c => { box(c, -10, -46, 20, 92, 9, '#54291c'); box(c, -7.5, -43.5, 15, 87, 7, '#e8705a'); box(c, -7.5, -24, 15, 48, 0, '#fff3d9'); for (const y of [-16, -4, 8]) box(c, -7.5, y, 15, 5, 0, '#f2b441'); box(c, -5, -38, 4, 74, 2, '#ffffff70'); }; // 棍子，20 x 92
