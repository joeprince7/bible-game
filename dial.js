// 抓準時機停指針
defineGame({
  id: 'dial', face: [38, 38, 28], name: '抓準時機停指針', how: '指針轉到紅色區域時點一下。共 3 次，越接近中央分數越高。', time: 15, full: 7, space: true,
  say: s => `停針得分 ${s} 分`,
  icon(c) { at(c, 50, 50, 1.1, S.dial); },
  make(g) {
    let n = 0, a = 0, v = 2, zone = 0, half = .5, stop = 0;
    const next = () => { n++; if (n > 3) { g.done = true; return; } zone = rnd(0, 6.28); a = zone + Math.PI * rnd(.8, 1.2); half = (.56 - n * .07) * 2 / 3; v = (4.4 + n * .8) * (n % 2 ? 1 : -1); stop = 0; };
    next();
    return {
      step(dt) { if (stop > 0) { stop -= dt; if (stop <= 0) next(); } else a += v * dt; },
      down() {
        if (stop > 0) return; stop = .9;
        const d = Math.abs(Math.atan2(Math.sin(a - zone), Math.cos(a - zone))), s = d < half * .3 ? 3 : d < half * .7 ? 2 : d < half ? 1 : 0;
        g.score += s; g.pop(180, 92, ['沒停準', '停到了 +1', '很準 +2', '正中央！+3'][s], s ? '#ffe36b' : '#fff');
      },
      draw(c) {
        c.fillStyle = grad(c, 0, H, '#f0a03c', '#d9603a'); c.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) { c.fillStyle = '#ffffff14'; c.beginPath(); c.moveTo(180, 262); c.arc(180, 262, 420, i * Math.PI / 6, i * Math.PI / 6 + .26); c.fill(); }
        at(c, 180, 262, 3.7, k => S.dial(k, [zone - half, zone + half], a));
        words(c, `第 ${Math.min(n, 3)}／3 次`, 180, 34, 18, '#fff');
      }
    };
  }
});
