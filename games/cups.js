// 三杯猜珠子：看好珠子在哪個杯子，杯子換位置 3 秒後，猜珠子在哪裡。共三輪，一輪比一輪換得快
defineGame({
  id: 'cups', name: '三杯猜珠子', how: '看好珠子在哪個杯子裡。杯子換位置停下來以後，點你猜的杯子。共 3 輪。', time: 20, full: 3, face: [32, 32, 25], unit: ' 次',
  say: s => `三輪猜中 ${s} 次`,
  icon(c) { disc(c, 50, 84, 44, '#a9632f', 10); for (const x of [22, 78]) at(c, x, 54, .5, S.cup); disc(c, 50, 79, 7, '#b3480f'); disc(c, 49, 78, 5.6, '#ff9d2e'); at(c, 50, 32, .5, S.cup, -.12); },
  make(g) {
    const SLOT = [68, 180, 292], BASE = 382, SHUFFLE = 3, SWAPS = [6, 10, 13]; // 三個位置、杯底高度、每輪換位置的秒數、三輪各換幾次
    const NEXT = [105, 432, 150, 38];
    let round = 0, mode = 'show', t = 0, bead = 0, at3 = [0, 1, 2], pair = null, n = 0, guess = -1; // at3[杯子] = 目前在哪個位置；bead 是珠子所在的杯子，整輪不會換杯
    const marks = [], lift = [0, 0, 0], cupAt = slot => at3.indexOf(slot);
    const start = () => { mode = 'show'; t = 0; n = 0; pair = null; guess = -1; bead = Math.floor(Math.random() * 3); };
    const nextPair = () => { let p; do p = pick([[0, 1], [1, 2], [0, 2]]); while (pair && p[0] === pair[0] && p[1] === pair[1]); pair = p; }; // 不會連續換同樣兩個，不然會換回原位
    const choose = slot => { if (mode !== 'guess') return; guess = slot; mode = 'open'; t = 0; const ok = cupAt(slot) === bead; marks.push(ok); if (ok) g.score++; if (ok) g.pop(SLOT[slot], 250, '+1', '#ffe36b'); };
    start();
    return {
      SLOT, get mode() { return mode; }, get answer() { return at3[bead]; }, get swaps() { return n; },
      step(dt) {
        t += dt; if (mode === 'guess' || mode === 'end') g.left += dt; // 猜的時候和結束後不扣時間
        if (mode === 'show' && t > 1.7) { mode = 'mix'; t = 0; nextPair(); }
        if (mode === 'mix') { const one = SHUFFLE / SWAPS[round]; while (mode === 'mix' && t >= (n + 1) * one - 1e-6) { const [a, b] = pair.map(cupAt); [at3[a], at3[b]] = [at3[b], at3[a]]; if (++n >= SWAPS[round]) { mode = 'guess'; pair = null; t = 0; } else nextPair(); } }
        if (mode === 'guess') for (const k of [1, 2, 3]) if (g.keys[k]) choose(k - 1);
        if (mode === 'open' && t > 1.7) { if (round < 2) { round++; start(); } else { mode = 'end'; t = 0; } }
        // 掀杯子：一開始掀有珠子的；揭曉時先掀猜的那個，猜錯再掀有珠子的
        for (let k = 0; k < 3; k++) { const up = mode === 'show' ? k === bead && t > .15 && t < 1.25 : mode === 'open' ? at3[k] === guess || k === bead && t > .55 : mode === 'end' && (at3[k] === guess || k === bead); lift[k] = clamp(lift[k] + (up ? 5 : -4) * dt, 0, 1); }
      },
      down(x, y) { if (mode === 'end') { if (t > .3 && Math.abs(x - 180) < 90 && y > NEXT[1] - 8) g.done = true; return; } if (y > 230 && y < 440) choose(x < 124 ? 0 : x < 236 ? 1 : 2); },
      draw(c) {
        // 街頭的牆、關主和桌子
        c.fillStyle = grad(c, 0, 300, '#f2c98f', '#e0a768'); c.fillRect(0, 0, W, H);
        for (let y = 0; y < 13; y++) for (let x = 0; x < 6; x++) box(c, x * 74 - (y % 2) * 37 + 2, y * 34 + 2, 70, 30, 4, (x * 3 + y * 5) % 4 ? '#ffffff14' : '#b5713a22');
        for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff6e2' : '#d2453a'; c.beginPath(); c.moveTo(i * 40, 0); c.lineTo(i * 40 + 40, 0); c.lineTo(i * 40 + 40, 62); c.arc(i * 40 + 20, 62, 20, 0, Math.PI); c.fill(); }
        const last = marks.at(-1), shown = mode === 'open' || mode === 'end';
        at(c, 180, 213, 1.6, k => S.boy(k, { smile: shown && !last, look: mode === 'mix' ? Math.sign(Math.sin(t * 6)) : 0 }));
        c.fillStyle = grad(c, 262, 440, '#b8743c', '#96562a'); c.beginPath(); c.moveTo(22, 262); c.lineTo(338, 262); c.lineTo(372, 420); c.lineTo(-12, 420); c.fill(); box(c, -5, 418, 370, 70, 0, '#7a4420'); line(c, [[-5, 419], [365, 419]], '#cf8d50', 4);
        // 換位置時一個從前面繞、一個從後面繞，後面的先畫
        const cups = at3.map((slot, k) => ({ k, x: SLOT[slot], y: 0, z: 0 }));
        if (pair) { const one = SHUFFLE / SWAPS[round], p = clamp((t - n * one) / one, 0, 1), e = (1 - Math.cos(p * Math.PI)) / 2, [a, b] = pair; for (const [slot, to, d] of [[a, b, 1], [b, a, -1]]) { const q = cups[cupAt(slot)]; q.x = SLOT[slot] + (SLOT[to] - SLOT[slot]) * e; q.z = Math.sin(p * Math.PI) * d; q.y = q.z * (d > 0 ? 28 : 56); } }
        for (const q of cups.sort((a, b) => a.z - b.z)) {
          const s = 1 + q.z * .1, u = lift[q.k], y = BASE + q.y; disc(c, q.x, y, 42 * s, '#0003', 10 * s);
          if (q.k === bead && u > 0) { disc(c, q.x, y - 12, 14, '#b3480f'); disc(c, q.x, y - 12, 12, '#ff9d2e'); disc(c, q.x - 4, y - 16, 4, '#ffe2b0'); }
          at(c, q.x, y - 50 * s - u * 62, s, S.cup, u * -.16);
        }
        const msg = { show: '看好珠子在哪裡', mix: '換位置囉！', guess: '珠子在哪個杯子？', open: last ? '猜中了！' : '珠子在這裡！', end: `三輪猜中 ${g.score} 次` }[mode];
        box(c, 72, 12, 216, 42, 21, mode === 'guess' ? '#c9302a' : '#17324a'); words(c, msg, 180, 34, 21, mode === 'end' ? '#ffe36b' : '#fff', 900);
        for (let i = 0; i < 3; i++) { const y = 20 + i * 25; disc(c, 330, y, 11, '#fffaf0'); if (i < marks.length) { disc(c, 330, y, 9, marks[i] ? '#3f9a55' : '#b9b2a6'); if (marks[i]) line(c, [[325, y], [329, y + 4], [335, y - 4]], '#fff', 3); else { line(c, [[326, y - 4], [334, y + 4]], '#fff', 3); line(c, [[334, y - 4], [326, y + 4]], '#fff', 3); } } else words(c, i + 1, 330, y + 1, 13, '#17324a', 900); }
        if (mode === 'guess') SLOT.forEach((x, i) => { const y = BASE - 116 + Math.sin(t * 7) * 4; line(c, [[x, y - 14], [x, y]], '#c9302a', 5); line(c, [[x - 8, y - 7], [x, y + 1], [x + 8, y - 7]], '#c9302a', 5); });
        if (mode === 'end') { const [x, y, w, h] = NEXT; box(c, x, y + 2, w, h, 18, '#8e211a'); box(c, x, y, w, h - 2, 18, '#c9382c'); words(c, '下一步', 172, y + 19, 20, '#fff', 900); line(c, [[212, y + 12], [220, y + 19], [212, y + 26]], '#fff', 4); }
      }
    };
  }
});
S.cup = c => { // 倒扣的杯子，約 84 x 100，原點在中心
  const body = 'M-27-48Q0-54 27-48L41 44Q0 58-41 44Z'; c.fillStyle = '#7a1f18'; c.lineWidth = 4; c.strokeStyle = '#54291c'; c.lineJoin = 'round'; c.stroke(new Path2D(body));
  c.save(); c.clip(new Path2D(body)); box(c, -50, -60, 100, 120, 0, '#d9453a'); c.fillStyle = '#b53026'; c.beginPath(); c.moveTo(12, -60); c.lineTo(50, -60); c.lineTo(50, 60); c.lineTo(20, 60); c.fill(); c.fillStyle = '#ff8b7a'; c.beginPath(); c.moveTo(-20, -44); c.lineTo(-13, -45); c.lineTo(-21, 40); c.lineTo(-31, 38); c.fill();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 6; for (const y of [18, 32]) { c.beginPath(); c.ellipse(0, y - 10, 46, 13, 0, 0, Math.PI); c.stroke(); } c.restore();
};
