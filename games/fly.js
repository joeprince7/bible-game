// 飛過花架：點一下小妤就拍翅往上飛，不點會慢慢往下掉，穿過上下花架中間的空隙
{
// 可以調整的數字：FALL 往下掉多快、FLAP 點一下往上飛多快、SPEED 花架靠近的速度（一開始、後來）、SPACE 兩座花架的距離
// GAP 空隙的高度（一開始、後來）、SHIFT 下一個空隙最多比上一個高或低多少、HARD 第幾座花架就到最難
const FLY = { FALL: 700, FLAP: 250, SPEED: [145, 165], SPACE: 195, GAP: [196, 166], SHIFT: 115, HARD: 8 };
const INKB = '#54291c', PX = 104, LAND = 418, WIDE = 52; // PX 小妤的左右位置；LAND 她的中心最低到這裡（站在草地上）；WIDE 花架的寬度
const BODY = [15, 23]; // 碰撞範圍的一半寬、一半高，比畫出來的小一點，擦到邊不算
const flower = (c, x, y, r, f) => { for (const [o, q] of [[1.6, INKB], [0, f]]) for (let i = 0; i < 5; i++) disc(c, x + Math.cos(i * 1.257 - 1.57) * r * .62, y + Math.sin(i * 1.257 - 1.57) * r * .62, r * .5 + o, q); disc(c, x, y, r * .36, '#ffc72e'); };
// 木格子：x 是中央，從 y0 到 y1
const lattice = (c, x, y0, y1) => {
  const l = x - WIDE / 2 + 5, r = x + WIDE / 2 - 5; c.save(); c.beginPath(); c.rect(x - WIDE / 2 - 3, y0, WIDE + 6, y1 - y0); c.clip();
  box(c, l, y0, r - l, y1 - y0, 0, '#fff3d855'); for (let y = y0 - 40; y < y1 + 40; y += 21) { line(c, [[l, y], [r, y + 42]], '#c98f52', 4); line(c, [[r, y], [l, y + 42]], '#dba769', 4); }
  for (const q of [l, r]) { box(c, q - 6, y0 - 5, 12, y1 - y0 + 10, 0, INKB); box(c, q - 4, y0 - 5, 8, y1 - y0 + 10, 0, '#dba769'); box(c, q + 1, y0 - 5, 3, y1 - y0 + 10, 0, '#b87c42'); } c.restore();
};
const bush = (c, x, y, f, ry) => { for (const [o, q] of [[2, INKB], [0, f]]) for (const [d, e, r] of [[-20, 3, 11], [-7, 0, 13], [8, 0, 13], [21, 3, 11]]) disc(c, x + d, y + e, r + o, q, ry + o); };
function lower(c, x, y) { // 從地上長上來的玫瑰花架，頂端在 y
  lattice(c, x, y + 8, 446); for (let k = 0, q = y + 48; q < 430; q += 38, k++) { const s = k % 2 ? 1 : -1; disc(c, x + s * 15, q, 10, '#4b9a55', 7); disc(c, x + s * 24, q + 7, 7, '#68b365', 5); flower(c, x + s * 18, q - 1, 7, k % 3 ? '#ff9aa8' : '#fff'); }
  bush(c, x, y + 11, '#58a85c', 11); flower(c, x - 18, y + 9, 9, '#f26d7d'); flower(c, x + 1, y + 8, 10, '#ffb3be'); flower(c, x + 19, y + 10, 9, '#f26d7d');
}
function upper(c, x, y, t) { // 從上面垂下來的紫藤花架，底端在 y
  lattice(c, x, -6, y - 30); bush(c, x, y - 36, '#58a85c', 11);
  for (const [d, n] of [[-21, 3], [-7, 4], [7, 3.4], [21, 4]]) for (const [o, q] of [[1.6, INKB], [0, 0]]) for (let i = 0; i < n; i++) disc(c, x + d + Math.sin(t * 2 + d + i * .5) * i * .5, y - 31 + Math.min(i, n - 1) * 8.6, 8 - i * 1.3 + o, q || ['#8f6fd0', '#a587df', '#bda4ec', '#d8c8f7'][Math.min(3, i)], 6 - i * .5 + o);
}
const wings = (c, a) => { for (const d of [-1, 1]) { c.save(); c.translate(d * 6, 10); c.scale(d, 1); c.rotate(a); // 背上的布翅膀，a 越大越往下壓
  for (const [o, f, g] of [[2, INKB, INKB], [0, '#fff1a8', '#ffd25e']]) { c.save(); c.rotate(.5); disc(c, 24, 6, 19 + o, g, 10 + o); c.restore(); c.save(); c.rotate(-.35); disc(c, 31, -4, 28 + o, f, 14 + o); c.restore(); }
  c.rotate(-.35); disc(c, 38, -5, 7, '#ff9f6b', 5); line(c, [[8, -2], [26, -4]], '#e8b23e', 2); c.restore(); } };
const girl = (c, x, y, s, rot, wing, o) => at(c, x, y, s, k => { wings(k, wing); S.girl(k, o); }, rot);
defineGame({
  id: 'fly', name: '飛過花架', how: '點一下，小妤就拍翅往上飛；不點會往下掉。抓好節奏，從花架中間的空隙飛過去。', time: 15, full: 7, unit: ' 座', space: true,
  say: s => `飛過 ${s} 座花架`,
  icon(c) { box(c, 4, 4, 92, 92, 18, '#79c3ec'); c.save(); c.beginPath(); c.roundRect(4, 4, 92, 92, 18); c.clip(); at(c, 76, 0, .62, k => upper(k, 0, 46, 0)); c.save(); c.translate(76, 74); c.scale(.62, .62); lower(c, 0, 0); c.restore(); girl(c, 36, 50, .68, .16, -.3, { smile: true, look: 1, hands: [[-58, 345], [62, 335]] }); c.restore(); },
  make(g) {
    const { FALL, FLAP, SPEED, SPACE, GAP, SHIFT, HARD } = FLY, gates = [], petals = [];
    // far 是已經飛了多遠；第一次點之前她會停在空中，最多等 1.5 秒
    let t = 0, y = 215, v = 0, far = 0, n = 0, free = false, flap = 9, ouch = 0, glad = 0, tilt = 0;
    const grow = () => { while (!gates.length || gates.at(-1).x - far < W + 260) { const q = gates.at(-1), f = Math.min(1, n / HARD), gap = GAP[0] + (GAP[1] - GAP[0]) * f, lo = 48 + gap / 2, hi = 388 - gap / 2; let mid; do mid = rnd(lo, hi); while (q ? Math.abs(mid - q.mid) > SHIFT || Math.abs(mid - q.mid) < 62 : Math.abs(mid - 215) > 45); gates.push({ x: q ? q.x + SPACE : PX + 300, mid, gap, hit: false, done: false }); n++; } };
    grow();
    const tap = () => { free = true; v = -FLAP; flap = 0; };
    return {
      gates, get y() { return y; }, get v() { return v; }, get far() { return far; }, get free() { return free; },
      down: tap,
      step(dt) {
        dt = Math.max(0, dt); t += dt; flap += dt; glad -= dt; ouch = Math.max(0, ouch - dt); if (t > 1.5) free = true;
        far += dt * (SPEED[0] + (SPEED[1] - SPEED[0]) * Math.min(1, t / 10)) * (ouch > .55 ? .35 : 1); // 撞到時慢下來一下，讓她站穩
        if (free) { y += v * dt + FALL * dt * dt / 2; v = Math.min(430, v + FALL * dt); } else y = 215 + Math.sin(t * 5) * 5;
        if (y < 30) { y = 30; v = Math.max(0, v); } if (y > LAND) { y = LAND; v = 0; }
        tilt += ((y >= LAND ? 0 : clamp(v / 900, -.28, .42)) + .08 - tilt) * Math.min(1, dt * 12);
        for (const q of gates) {
          const x = q.x - far - PX;
          if (!q.hit && !q.done && Math.abs(x) < WIDE / 2 + BODY[0] && Math.abs(y - q.mid) > q.gap / 2 - BODY[1]) { // 碰到花架：這一座不算，花瓣散開，她直接穿過去繼續飛
            q.hit = true; ouch = .9; g.pop(PX + 30, y - 44, '哎呀！', '#ffd0d6'); for (let i = 0; i < 14; i++) petals.push({ x: PX + 16, y, a: rnd(-170, 170), b: rnd(-200, 40), t: 0, f: pick(['#f26d7d', '#ffb3be', '#bda4ec', '#fff']) });
          }
          if (!q.done && x < -WIDE / 2 - BODY[0]) { q.done = true; if (!q.hit) { g.score++; glad = .6; g.pop(PX + 20, y - 44, '+1', '#ffe36b'); } }
        }
        while (gates[0].x - far < -60) gates.shift(); grow();
        for (const p of petals) { p.t += dt; p.x += p.a * dt; p.y += p.b * dt; p.b += 380 * dt; } while (petals[0]?.t > 1) petals.shift();
      },
      draw(c) {
        c.fillStyle = grad(c, 0, 400, '#58b3e8', '#fff0c9'); c.fillRect(0, 0, W, H); disc(c, 300, 66, 27, '#fff3c9');
        for (let i = 0; i < 4; i++) { const x = ((i * 130 - far * .12) % 520 + 520) % 520 - 70, h = 60 + i * 67 % 120; for (const [d, r] of [[0, 27], [24, 20], [-23, 18]]) disc(c, x + d, h + Math.abs(d) * .15, r, '#ffffffc8', r * .5); }
        for (let i = 0; i < 4; i++) disc(c, ((i * 180 - far * .25) % 720 + 720) % 720 - 150, 430, 140, i % 2 ? '#a5d39a' : '#93c98f', 78); // 遠方的山丘和樹
        for (let i = 0; i < 4; i++) at(c, ((i * 137 - far * .45) % 548 + 548) % 548 - 60, 402, .42 + i % 2 * .1, S.tree);
        c.fillStyle = grad(c, 428, H, '#63b257', '#3c8449'); c.fillRect(0, 434, W, 50);
        for (const q of gates) { const x = q.x - far; if (x > W + 50) continue; c.globalAlpha = q.hit ? .5 : 1; upper(c, x, q.mid - q.gap / 2, t); lower(c, x, q.mid + q.gap / 2); c.globalAlpha = 1; }
        line(c, [[-5, 436], [365, 436]], '#a2dc84', 4); for (let i = 0; i < 9; i++) { const x = ((i * 47 - far) % 423 + 423) % 423 - 25, z = 450 + i * 17 % 24; line(c, [[x - 4, z - 5], [x, z], [x + 4, z - 5]], '#8fd07a', 2.5); }
        const ground = y >= LAND, w = flap < .12 ? -.75 + flap / .12 * 1.45 : flap < .4 ? .7 - (flap - .12) / .28 * 1.1 : -.4 + Math.sin(t * 9) * .1; // 點一下翅膀就用力往下拍
        disc(c, PX, 444, 21 - (LAND - y) * .025, '#0002', 5);
        if (!ouch || ouch < .1 || Math.sin(t * 38) > -.55) girl(c, PX, y, .62, ouch ? tilt + Math.sin(t * 24) * .14 : tilt, w, { look: 1, t, smile: glad > 0, step: ground ? t * 15 : Math.sin(t * 6) * .5, hands: ground ? null : v < 0 ? [[-54, 392], [54, 392]] : [[-62, 352], [64, 346]] });
        for (const p of petals) { c.globalAlpha = Math.max(0, 1 - p.t); disc(c, p.x, p.y, 5, p.f, 3.2); } c.globalAlpha = 1;
        if (!free) { box(c, 84, 300, 192, 42, 21, '#17324acc'); words(c, '點一下往上飛', 180, 321, 20, '#fff', 900); }
      }
    };
  }
});
}
