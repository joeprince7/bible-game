// 記住順序點按
defineGame({
  id: 'order', face: [38, 38, 28], name: '記住順序點按', how: '看清楚亮起的順序，再照樣點一遍。從 3 個開始，答對就升級。', time: 15, full: 2,
  say: s => s ? `最多記住 ${[3, 5, 7, 9][s - 1]} 個` : '這次沒有過關，下次再試',
  icon(c) { for (const [i, f] of FRUITS.entries()) { const x = 28 + (i % 2) * 44, y = 28 + Math.floor(i / 2) * 44; box(c, x - 20, y - 20, 40, 40, 9, ['#f7b5a8', '#ffd9a3', '#fff0a8', '#b5dfb8'][i]); at(c, x, y, .42, S[f]); } },
  make(g) {
    const cols = [['#b8483d', '#ffb3a6'], ['#b9691a', '#ffd195'], ['#a98a12', '#fff09a'], ['#2f7443', '#a9e6b1']]; const cell = i => [98 + (i % 2) * 164, 178 + Math.floor(i / 2) * 164];
    const ROUNDS = [3, 5, 7, 9]; // 每一級要記的個數；點錯就把同一組順序再看一次
    let seq = [], mode = 'show', t = -.5, idx = 0, lit = -1, litT = 0, miss = false; const fresh = () => { const n = ROUNDS[g.score]; seq = []; while (seq.length < n) { const v = Math.floor(rnd(0, 4)); if (v !== seq.at(-1)) seq.push(v); } replay(); }, replay = () => { mode = 'show'; t = -.45; idx = 0; };
    const flash = i => { lit = i; litT = .28; };
    fresh();
    return {
      get seq() { return seq; }, get mode() { return mode; },
      step(dt) {
        litT -= dt; if (litT <= 0) lit = -1; t += dt;
        if (mode === 'show' && t > 0) { if (idx < seq.length) { flash(seq[idx++]); t = -.42; } else { mode = 'play'; idx = 0; } }
        if (mode === 'wait' && t > 0) { if (g.score >= ROUNDS.length) g.done = true; else if (miss) replay(); else fresh(); miss = false; }
      },
      down(x, y) {
        if (mode !== 'play') return; const i = [0, 1, 2, 3].find(i => { const [a, b] = cell(i); return Math.abs(x - a) < 78 && Math.abs(y - b) < 78; }); if (i === undefined) return;
        flash(i); if (seq[idx] !== i) miss = true; idx++;
        if (idx < seq.length) return; // 點滿這一級的個數才判斷對錯
        mode = 'wait';
        if (miss) { g.pop(180, 262, '順序不對，再看一次', '#fff'); t = -.7; }
        else { g.score++; g.pop(180, 262, '答對了！', '#fff'); t = -.45; }
      },
      draw(c) {
        c.fillStyle = grad(c, 0, H, '#5a3a2a', '#3a251c'); c.fillRect(0, 0, W, H);
        words(c, mode === 'show' ? `看好 ${seq.length} 個` : mode === 'play' ? `換你點：${idx}／${seq.length}` : miss ? '同一級再一次' : '答對了，升級！', 180, 48, 26, '#fff3d9', 900);
        for (let i = 0; i < 4; i++) { const [x, y] = cell(i), on = lit === i; box(c, x - 76, y - 70, 152, 152, 22, '#0005'); box(c, x - 76, y - 76, 152, 152, 22, cols[i][on ? 1 : 0]); if (on) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 73, y - 73, 146, 146, 20); c.stroke(); } at(c, x, y, on ? 1.5 : 1.25, S[FRUITS[i]]); }
      }
    };
  }
});
