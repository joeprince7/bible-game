// 跳跳躲球：球從右邊滾過來，點一下跳過去
{
function ball(c, col) { // 兩色皮球，半徑 20
  disc(c, 0, 0, 20, '#54291c'); disc(c, 0, 0, 18, '#fffaf0');
  for (let i = 0; i < 3; i++) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 18, i * 2.094, i * 2.094 + 1.047); c.fill(); }
  disc(c, 0, 0, 5, '#ffc72e');
}
defineGame({
  id: 'jump', name: '跳跳躲球', how: '球從右邊滾過來，點一下畫面就跳過去。藍、綠、紅、紫，一種比一種快。', time: 10, full: 5, space: true, unit: ' 顆',
  say: s => `躲過 ${s} 顆球`,
  icon(c) { disc(c, 44, 92, 20, '#0002', 5); at(c, 40, 42, .8, k => S.girl(k, { look: 1, raise: 1, smile: true })); at(c, 80, 78, .85, k => ball(k, '#e2473b')); },
  make(g) {
    const X = 92, GROUND = 396, AIR = .85, HIGH = 112, R = 17; // 女孩的位置、地面高度、跳一次的秒數和高度、球的半徑
    const balls = []; let t = 0, air = -1, soon = 0, ouch = 0, joy = 0, due = 1.9;
    const high = () => air < 0 ? 0 : HIGH * 4 * (air / AIR) * (1 - air / AIR);
    // 先排好每顆球「滾到女孩腳下」的時間，相隔至少 1.2 秒，再決定快慢，所以快球不會追上慢球，每顆都跳得過
    // KINDS：由慢到快，數字是每秒滾幾格。第一顆固定是慢的，接著綠、紅、紫各至少一顆，順序隨機
    const KINDS = { slow: [165, 200, '#3f86cf', 0], mid: [235, 275, '#3f9a55', 1], fast: [320, 370, '#e2473b', 2], top: [430, 480, '#8a4fc0', 3] };
    const order = ['slow', ...shuffle(['mid', 'fast', 'top', 'top', pick(['slow', 'mid', 'fast'])])];
    for (; due < g.time - .35; due += rnd(1.2, 1.4)) { const kind = order[balls.length] || pick(Object.keys(KINDS)), [a, b, col, dash] = KINDS[kind]; balls.push({ due, v: rnd(a, b), kind, col, dash, x: 999, y: 0 }); }
    const jump = () => { air = 0; soon = 0; };
    return {
      balls, X,
      step(dt) {
        t += dt; ouch = Math.max(0, ouch - dt); joy = Math.max(0, joy - dt); soon = Math.max(0, soon - dt);
        if (air >= 0) { air += dt; if (air >= AIR) { air = -1; if (soon) jump(); } }
        for (const b of balls) {
          if (b.hit) { b.vy += 900 * dt; b.x += 190 * dt; b.y += b.vy * dt; continue; }
          b.x = X + (b.due - t) * b.v;
          if (!b.done && Math.abs(b.x - X) < R + 8 && high() < R * 1.25) { b.hit = b.done = true; b.vy = -330; ouch = .7; g.pop(X + 40, 250, '碰到了', '#fff'); }
          else if (!b.done && b.x < X - R - 8) { b.done = true; joy = .5; g.score++; g.pop(X + 40, 240, '+1', '#ffe36b'); }
        }
      },
      down() { if (air < 0) jump(); else soon = .2; }, // 快落地時先點，落地後會馬上再跳
      draw(c) {
        field(c, 215);
        const run = t * 95; // 背景往左移，看起來像在跑
        for (let i = 0; i < 9; i++) { const x = (i * 52 - run % 52 + 52) % 468 - 40; box(c, x, 292, 11, 58, 4, '#fff6e2'); }
        box(c, -5, 304, 370, 8, 3, '#fff6e2'); box(c, -5, 326, 370, 8, 3, '#fff6e2');
        c.fillStyle = grad(c, 350, H, '#e3bd7f', '#cf9d59'); c.fillRect(0, 350, W, H); line(c, [[-5, 351], [365, 351]], '#8a6a3c', 3);
        for (let i = 0; i < 7; i++) { const x = (i * 70 - run % 490 + 980) % 490 - 60, y = 425 + i * 29 % 45; line(c, [[x, y], [x + 26, y]], '#b98746', 4); }
        const h = high(); disc(c, X, GROUND + 3, 32 - h * .12, '#0003', 7 - h * .03);
        for (const b of balls) if (b.x < W + 40) { if (!b.hit) disc(c, b.x, GROUND + 3, R, '#0003', 5); if (!b.hit) for (const k of [[], [1], [-6, 8], [-10, 1, 12]][b.dash]) line(c, [[b.x + 24, GROUND - R + k], [b.x + 24 + b.dash * 9, GROUND - R + k]], '#ffffffc0', 3); at(c, b.x, GROUND - R + b.y, R / 20, k => ball(k, b.col), (b.x - X) / R); }
        for (const b of balls) { const wait = (b.x - W - R) / b.v; if (b.kind === 'top' && wait > 0 && wait < .55) { disc(c, 334, 372, 17, b.col); words(c, '!', 334, 373, 26, '#fff', 900); } } // 紫球太快，滾進來前先在右邊提醒
        at(c, X + (ouch ? Math.sin(t * 50) * 3 * ouch : 0), GROUND - h - 62, 1.36, k => S.girl(k, { look: 1, smile: !ouch && (joy > 0 || air >= 0), step: air < 0 ? t * 13 : 0, raise: air < 0 ? 0 : 1, t }));
      }
    };
  }
});
}
