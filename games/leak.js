// 堵壩少女：水壩的玻璃裂開漏水，手指按住裂縫一下子就補好；放著不管裂縫會變大，要按比較久
defineGame({
  id: 'leak', name: '堵壩少女', how: '玻璃裂開漏水了！手指按住裂縫，等圓圈轉滿就補好。放越久裂縫越大，要按更久。', time: 15, full: 10, unit: ' 處',
  say: s => `堵好 ${s} 處漏水`,
  icon(c) {
    box(c, 4, 4, 92, 92, 16, '#5d6b78'); box(c, 12, 12, 76, 76, 10, grad(c, 12, 88, '#3fb4d8', '#1b6fa8')); at(c, 70, 30, .42, S.crack); line(c, [[71, 32], [77, 58], [78, 90]], '#d9f5ff', 8);
    at(c, 40, 64, .72, k => S.girl(k, { raise: 1, smile: true }));
  },
  make(g) {
    const SPOTS = [62, 141, 220, 299].flatMap(x => [104, 187, 270].map(y => [x, y])), FLOOR = 446, BIG = 3.5, SIZE = 2.2, HAND = [36.5 * SIZE, 30.4 * SIZE], base = FLOOR - 44 * SIZE, NEXT = [105, 434, 150, 38]; // 裂縫的位置、地板、幾秒後變大、小妤的大小、舉起的手離身體中心多遠、站著時身體中心的高度
    const leaks = [], drops = [], fish = [[60, 120, .5, 22], [250, 175, .36, -16], [150, 235, .44, 13]].map(([x, y, s, v]) => ({ x, y, s, v }));
    let t = 0, wave = 0, nextAt = .3, touch = null, level = 0, over = false, wait = -1; const girl = { x: 180, y: 0, flip: 1, joy: 0 };
    const open = () => leaks.filter(l => !l.fixed), need = l => l.age > BIG ? .65 : .4; // 要按住幾秒
    const spawn = n => { // 一次裂開 n 處，位置隨機，不會跟還在的裂縫或貼布重疊
      for (const [x, y] of shuffle(SPOTS.filter(([x, y]) => !leaks.some(l => l.sx === x && l.sy === y))).slice(0, n)) leaks.push({ sx: x, sy: y, x: x + rnd(-9, 9), y: y + rnd(-10, 10), rot: rnd(0, 6), age: 0, hold: 0, fixed: 0, lean: rnd(-14, 14) });
    };
    const target = () => { if (!touch) return null; let best = null, d = 48; for (const l of open()) { const q = Math.hypot(l.x - touch[0], l.y - touch[1]); if (q < d) { d = q; best = l; } } return best; }; // 按在附近 48 以內就算
    return {
      leaks, get waiting() { return wait > .8; }, get level() { return level; },
      step(dt) {
        t += dt; for (const f of fish) { f.x += f.v * dt; if (f.x > W + 40) f.x = -40; if (f.x < -40) f.x = W + 40; }
        for (const d of drops) { d.t -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 700 * dt; } for (let i = drops.length; i--;) if (drops[i].t <= 0) drops.splice(i, 1);
        girl.joy = Math.max(0, girl.joy - dt);
        if (over) { wait += dt; g.left = Math.max(.001, g.left + (g.left > .001 ? dt : 0)); level = Math.max(0, level - dt * .5); girl.y = Math.max(0, girl.y - 500 * dt); return; } // 結束後畫面停住，按「下一步」才結束這一局
        const now = open(), l = target();
        if (g.left > 1.3 && (t >= nextAt || wave && !now.length && nextAt - t > .35)) { // 一波接一波，全部堵好了下一波就提早來
          if (t < nextAt) nextAt = t + .35; else { wave++; spawn(Math.min(wave < 3 ? 1 : wave < 6 ? 2 : 3, 6 - now.length)); nextAt = t + (wave < 3 ? 1.6 : 2.3); }
        }
        for (const q of leaks) { if (q.fixed) q.fixed += dt; else { q.age += dt; if (q !== l) q.hold = Math.max(0, q.hold - dt * 3); } } // 手指離開，圓圈會很快退回去
        for (let i = leaks.length; i--;) if (leaks[i].fixed > 2.5) leaks.splice(i, 1);
        if (l) {
          l.hold += dt; if (Math.random() < dt * 40) drops.push({ x: l.x, y: l.y, vx: rnd(-150, 150), vy: rnd(-190, 20), t: .45 });
          if (l.hold >= need(l)) { l.fixed = .001; g.score++; girl.joy = .6; g.pop(l.x, l.y - 34, '堵住了！', '#ffe36b'); }
        }
        level = clamp(level + (open().filter(q => q !== l).length * .035 - .05) * dt * 2, 0, 1); // 漏水的地方越多，水積得越快；都堵好就慢慢退
        if (l) { girl.flip = l.x < 180 ? -1 : 1; const k = Math.min(1, dt * 14); girl.x += (l.x - girl.flip * HAND[0] - girl.x) * k; girl.y += (Math.max(0, base - HAND[1] - l.y) - girl.y) * k; } else if (girl.joy < .35) girl.y = Math.max(0, girl.y - 640 * dt);
        if (g.left <= dt) { over = true; wait = 0; g.left = .001; touch = null; }
      },
      down(x, y) { if (over) { if (wait > .8 && Math.abs(x - 180) < 90 && y > NEXT[1] - 10) g.done = true; return; } touch = [x, y]; },
      move(x, y) { if (touch) touch = [x, y]; },
      up() { touch = null; },
      draw(c) {
        // 石頭水壩和大玻璃窗，窗外是水底
        c.fillStyle = '#5d6b78'; c.fillRect(0, 0, W, H); for (let y = 0; y < 14; y++) for (let x = 0; x < 6; x++) box(c, x * 76 - (y % 2) * 38 + 2, y * 30 + 2, 72, 26, 5, ['#74838f', '#6b7a87', '#7d8c97'][(x * 2 + y) % 3]);
        box(c, 6, 46, 348, 300, 26, '#38434d'); c.save(); c.beginPath(); c.roundRect(14, 54, 332, 284, 20); c.clip();
        c.fillStyle = grad(c, 54, 338, '#58c4dd', '#175f98'); c.fillRect(0, 50, W, 300);
        for (const x of [50, 150, 260]) { c.fillStyle = '#ffffff1c'; c.beginPath(); c.moveTo(x, 50); c.lineTo(x + 34, 50); c.lineTo(x - 30, 340); c.lineTo(x - 96, 340); c.fill(); }
        disc(c, 80, 348, 130, '#2b7fa6', 40); disc(c, 290, 350, 140, '#24749c', 48); c.fillStyle = '#e3cf9a'; c.beginPath(); c.moveTo(0, 326); c.quadraticCurveTo(100, 308, 190, 324); c.quadraticCurveTo(280, 334, W, 314); c.lineTo(W, 350); c.lineTo(0, 350); c.fill();
        [[36, 74, '#2f9a6b'], [52, 50, '#3fb07c'], [318, 84, '#2f9a6b'], [300, 54, '#3fb07c'], [196, 40, '#3fb07c']].forEach(([x, h, col], i) => { const s = Math.sin(t * 1.6 + i) * 8; c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 330); c.bezierCurveTo(x - 10, 330 - h * .4, x + 10 + s, 330 - h * .6, x + s, 330 - h); c.stroke(); });
        for (const [x, col] of [[92, '#f0826f'], [258, '#f2a3bd']]) for (const [dx, h] of [[-11, 20], [0, 30], [11, 18]]) line(c, [[x, 328], [x + dx, 328 - h]], col, 8);
        for (const f of fish) at(c, f.x, f.y + Math.sin(t * 2 + f.x / 40) * 4, f.s, k => { if (f.v > 0) k.scale(-1, 1); S.fish(k); });
        for (let i = 0; i < 7; i++) { const y = 330 - (t * 34 + i * 47) % 290; disc(c, 40 + i * 47 + Math.sin(t * 2 + i) * 5, y, 2.5 + i % 3, '#ffffff66'); }
        for (const [x, w] of [[40, 16], [68, 6]]) { c.fillStyle = '#ffffff30'; c.beginPath(); c.moveTo(x + 60, 50); c.lineTo(x + 60 + w, 50); c.lineTo(x + w - 40, 340); c.lineTo(x - 40, 340); c.fill(); } // 玻璃反光
        c.restore();
        c.fillStyle = grad(c, 352, H, '#a9764a', '#80532f'); c.fillRect(0, 352, W, H); line(c, [[0, 352], [W, 352]], '#4e3018', 4); for (const x of [-140, -50, 50, 140]) line(c, [[180 + x, 354], [180 + x * 1.6, H]], '#6b432455', 3);
        const surf = H - 22 - level * 62, up = Math.max(girl.y, level * 26), held = target();
        disc(c, girl.x, FLOOR + 2, 50, '#0003', 9); at(c, girl.x, base - up, SIZE, k => { k.scale(girl.flip, 1); S.girl(k, { back: true, raise: held || girl.joy > 0 ? 1 : 0, t }); }); // 背對我們，面朝玻璃
        // 裂縫、貼布和水柱都畫在小妤前面，才不會被擋住
        for (const l of leaks) at(c, l.x, l.y, l.fixed ? .6 : (l.age > BIG ? 1.15 : .8) * Math.min(1, .3 + l.age * 5), S.crack, l.rot);
        for (const l of leaks) if (l.fixed) { c.globalAlpha = clamp((2.5 - l.fixed) * 3, 0, 1); at(c, l.x, l.y, 1 + Math.max(0, .15 - l.fixed) * 3, S.patch); c.globalAlpha = 1; }
        for (const l of leaks) if (!l.fixed && l !== held) {
          const big = l.age > BIG, w = (big ? 15 : 9) * Math.min(1, l.age * 4), x2 = l.x + l.lean, y2 = Math.min(surf + 6, FLOOR), path = new Path2D(`M${l.x} ${l.y}Q${x2} ${l.y + 6} ${x2} ${l.y + 70}L${x2} ${y2}`); c.lineCap = 'round';
          c.strokeStyle = '#7fd0f0b0'; c.lineWidth = w + 5; c.stroke(path); c.strokeStyle = '#d9f5ffd0'; c.lineWidth = w * .6; c.setLineDash([26, 15]); c.lineDashOffset = -t * 330; c.stroke(path); c.setLineDash([]);
          for (let i = 0; i < 9; i++) { const a = i * .7 + l.rot, r = (big ? 24 : 16) * (.7 + .3 * Math.sin(t * 22 + i * 2)); line(c, [[l.x + Math.cos(a) * 4, l.y + Math.sin(a) * 4], [l.x + Math.cos(a) * r, l.y + Math.sin(a) * r]], '#f2fcff', big ? 4 : 3); }
          disc(c, x2, y2, w + 9 + Math.sin(t * 18) * 3, '#e8f9ffb0', 6);
        }
        if (held) { // 按住時的圓圈比手指大，才看得到
          c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = '#17324a99'; c.beginPath(); c.arc(held.x, held.y, 42, 0, 7); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#ffe36b'; c.beginPath(); c.arc(held.x, held.y, 42, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.min(1, held.hold / need(held))); c.stroke();
        }
        for (const d of drops) disc(c, d.x, d.y, 3.5, '#d9f5ff');
        if (level > .01) { c.fillStyle = '#4fb6e0a0'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 12) c.lineTo(x, surf + Math.sin(x / 26 + t * 4) * 3); c.lineTo(W, H); c.fill(); c.strokeStyle = '#e8f9ff'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 12) c.lineTo(x, surf + Math.sin(x / 26 + t * 4) * 3); c.stroke(); }
        box(c, 100, 7, 160, 34, 17, '#17324a'); words(c, `堵好 ${g.score} 處`, 180, 25, 19, '#ffe36b', 900);
        if (over) { box(c, 72, 172, 216, 50, 25, '#17324ae6'); words(c, `堵好 ${g.score} 處漏水`, 180, 198, 22, '#ffe36b', 900); const [x, y, w, h] = NEXT; box(c, x, y + 3, w, h, 19, '#8e211a'); box(c, x, y, w, h - 1, 19, '#c9382c'); words(c, '下一步', 172, y + 19, 20, '#fff', 900); line(c, [[212, y + 12], [220, y + 19], [212, y + 26]], '#fff', 4); }
      }
    };
  }
});
S.crack = c => { // 玻璃裂痕，半徑約 34
  for (const [col, w] of [['#0d3f66', 5], ['#f4fdff', 2.4]]) { for (const p of [[[0, 0], [12, -8], [16, -20], [30, -26]], [[0, 0], [14, 6], [32, 5]], [[0, 0], [4, 15], [15, 24], [16, 34]], [[0, 0], [-11, 9], [-15, 24], [-27, 29]], [[0, 0], [-15, -3], [-24, -11], [-35, -10]], [[0, 0], [-5, -14], [3, -24], [-2, -34]], [[12, -8], [24, -8]], [[-11, 9], [-24, 10]], [[-5, -14], [-16, -23]]]) line(c, p, col, w); }
};
S.patch = c => { for (const r of [.75, -.8]) { c.save(); c.rotate(r); box(c, -30, -11, 60, 22, 11, '#54291c'); box(c, -28, -9, 56, 18, 9, '#f4c48e'); box(c, -10, -9, 20, 18, 2, '#fff0d8'); for (const x of [-20, 20]) for (const y of [-3, 4]) disc(c, x, y, 1.6, '#c98d56'); c.restore(); } }; // 交叉的貼布
