// 棒球打擊場
defineGame({
  id: 'bat', name: '棒球打擊場', how: '球飛到白色圓圈時，點一下畫面揮棒。共 5 球。', time: 15, full: 7, space: true,
  say: s => `打擊得分 ${s} 分`,
  icon(c) { at(c, 50, 52, .9, S.bat, .7); at(c, 34, 34, .6, S.ball); },
  make(g) {
    let n = 0, p = -.5, dur = 1.3, swing = 9, hit = null, judged = false;
    const next = () => { n++; if (n > 5) { g.done = true; return; } p = -.5; dur = rnd(.95, 1.4); hit = null; judged = false; };
    next();
    return {
      step(dt) {
        swing += dt;
        if (hit) { hit.t += dt; hit.x += hit.vx * dt; hit.y += hit.vy * dt; if (hit.t > .9) next(); }
        else { p += dt / dur; if (p > 1.45) { if (!judged) g.pop(180, 300, '好球，沒揮棒', '#fff'); next(); } }
      },
      down() {
        if (hit || p < .1 || judged) return;
        swing = 0; judged = true; const d = Math.abs(p - 1);
        if (d < .085) { g.score += 2; hit = { t: 0, x: 180, y: 372, vx: rnd(-90, 90), vy: -430 }; g.pop(180, 250, '全壘打！+2', '#ffe36b'); }
        else if (d < .19) { g.score += 1; hit = { t: 0, x: 180, y: 372, vx: p < 1 ? -240 : 240, vy: -230 }; g.pop(180, 250, '安打！+1', '#fff'); }
        else { g.pop(180, 300, p < 1 ? '太早了' : '太晚了', '#fff'); }
      },
      draw(c) {
        field(c, 170);
        c.fillStyle = '#d8a566'; c.beginPath(); c.moveTo(150, 205); c.lineTo(210, 205); c.lineTo(330, H); c.lineTo(30, H); c.fill();
        disc(c, 180, 226, 34, '#c4884a', 9);
        const arm = !hit && p < .15 ? clamp(1 + p * 2, .01, 1) : 0; // 投球的手慢慢舉高，p = 0 時出手
        at(c, 180, 184, .8, k => S.girl(k, { raise: arm, smile: !!hit }));
        if (arm && p <= 0) at(c, 210, 193 - 35 * arm, .22, S.ball, p * 8); // 出手前球握在手上
        c.fillStyle = '#fff8ea'; c.beginPath(); c.moveTo(148, 418); c.lineTo(212, 418); c.lineTo(212, 432); c.lineTo(180, 448); c.lineTo(148, 432); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(180, 372, 34, 0, 7); c.stroke();
        if (hit) at(c, hit.x, hit.y, Math.max(.15, 1 - hit.t * .85), S.ball, hit.t * 9);
        else if (p > 0) { const q = p * p; at(c, 180 + 30 * Math.max(0, 1 - p) + Math.sin(p * 3) * 4, 158 + 214 * q, .22 + .78 * q, S.ball, p * 8); }
        const a = swing < .22 ? -1.9 + swing / .22 * 3 : -.35 + .0; at(c, swing < .22 ? 226 : 292, 400, 1.75, S.bat, swing < .22 ? a : .35);
        words(c, `第 ${Math.min(n, 5)}／5 球`, 180, 24, 17, '#fff');
      }
    };
  }
});
