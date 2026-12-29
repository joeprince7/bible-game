// 打地鼠：偶爾冒出不能打的角色（小妤、男孩、小雞、仙人掌），打錯會跳出誇張的大畫面和台詞
defineGame({
  id: 'mole', face: [38, 38, 28], name: '打地鼠', how: '地鼠一冒出來就點牠，金色頭巾的值 3 分。小妤、男孩、小雞和仙人掌不能打，打錯扣 2 分！', time: 10, full: 8,
  say: s => `打到 ${s} 分`,
  icon(c) { disc(c, 50, 78, 40, '#4a2f1d', 13); c.save(); c.beginPath(); c.rect(0, 0, 100, 80); c.clip(); at(c, 50, 48, .85, S.mole); c.restore(); },
  make(g) {
    // 不能打的角色和打錯時的台詞：每行一種，台詞可以自己加減，一句最好在 8 個字以內
    const NO = {
      girl: { bg: ['#ff8fa3', '#ffd0d8'], lines: ['是我啦！！！', '我的髮型啊～！', '我是主角耶！！'] },
      boy: { bg: ['#5aa9e6', '#b9dcf7'], lines: ['救命啊啊啊～！', '我要跟媽媽說！', '頭腫得像座山！'] },
      chick: { bg: ['#ff9f45', '#ffd9a0'], lines: ['嘰嘰嘰嘰嘰！！', '人家剛出生耶！', '我要叫我媽來！'] },
      cactus: { bg: ['#9b6fd0', '#dcc6f5'], lines: ['你的手還好嗎？', '哈哈！刺到了吧！', '這叫自討苦吃！'] },
    };
    const holes = []; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) holes.push({ x: 65 + q * 115, y: 205 + r * 105, up: 0, life: 0, hit: 0, rest: 9, gold: false, no: null });
    const T = g.time, times = [.14, .34, .54, .74].map(f => (f + rnd(0, .1)) * T), order = shuffle(Object.keys(NO)); // 一局出現四次，四種各一次
    let wait = .4, lastHole = null, t = 0, scene = null;
    const HOLD = 1.3; // 誇張畫面停留的秒數，這段時間不計時
    return {
      get holes() { return holes; }, get scene() { return scene; },
      step(dt) {
        if (scene) { g.left += dt; scene.t += dt; if (scene.t >= HOLD) scene = null; return; }
        wait -= dt; t += dt;
        if (times.length && t >= times[0]) { const free = holes.filter(h => h.rest > .5); if (free.length) { const h = pick(free); times.shift(); h.no = order.pop(); h.gold = false; h.life = rnd(1.1, 1.5); h.hit = h.rest = 0; } } // 剛有地鼠的洞不放，免得來不及收手
        if (wait <= 0) { const free = holes.filter(h => h.life <= 0 && h.up <= 0 && h !== lastHole); if (free.length) { const h = lastHole = pick(free); h.life = rnd(.95, 1.4); h.hit = h.rest = 0; h.no = null; h.gold = Math.random() < .14; } wait = rnd(.45, .8) * (.65 + .35 * g.left / g.time); }
        for (const h of holes) { h.life -= dt; h.hit = Math.max(0, h.hit - dt); h.up = clamp(h.up + (h.life > 0 ? 8 : -6) * dt, 0, 1); h.rest = h.up > 0 ? 0 : h.rest + dt; }
      },
      down(x, y) {
        if (scene) return;
        const h = holes.find(h => h.life > 0 && Math.abs(x - h.x) < 52 && y > h.y - 82 && y < h.y + 26);
        if (!h) return;
        h.life = 0;
        if (h.no) { const loss = Math.min(2, g.score); g.score -= loss; scene = { who: h.no, s: pick(NO[h.no].lines), loss, t: 0 }; return; }
        const v = h.gold ? 3 : 1; g.score += v; h.hit = .3; g.pop(h.x, h.y - 70, '+' + v, '#ffe36b');
      },
      draw(c) {
        field(c, 95);
        for (const h of holes) {
          disc(c, h.x, h.y + 8, 50, '#2f6b3b', 18); disc(c, h.x, h.y + 4, 44, '#3b2416', 14);
          c.save(); c.beginPath(); c.rect(h.x - 60, h.y - 110, 120, 118); c.clip();
          if (h.up > 0 && h.no) at(c, h.x, h.y - 18 + (1 - h.up) * 95, 1.05, k => S[h.no](k));
          else if (h.up > 0) at(c, h.x, h.y - 30 + (1 - h.up) * 85, 1.05, k => { S.mole(k); if (h.gold) { box(k, -31, -30, 62, 11, 4, '#ffc72e'); disc(k, 28, -20, 7, '#e8a90f'); } if (h.hit) { line(k, [[-17, -17], [-7, -7]], '#fff', 4); line(k, [[-7, -17], [-17, -7]], '#fff', 4); line(k, [[7, -17], [17, -7]], '#fff', 4); line(k, [[17, -17], [7, -7]], '#fff', 4); } });
          c.restore();
          c.fillStyle = '#7a5231'; c.beginPath(); c.ellipse(h.x, h.y + 6, 48, 15, 0, .1, Math.PI - .1); c.ellipse(h.x, h.y + 3, 42, 10, 0, Math.PI - .1, .1, true); c.fill();
        }
        if (scene) drama(c);
      }
    };
    function drama(c) { // 打錯的大畫面：放射線、角色特寫、腫包、噴淚、爆炸框台詞
      const { who, s, loss, t } = scene, [a, b] = NO[who].bg, grow = t < .14 ? .5 + t / .14 * .65 : 1.15 - Math.min(.15, (t - .14) * 1.5), shake = Math.max(0, .5 - t) * 26, laugh = who === 'cactus';
      c.save(); c.fillStyle = b; c.fillRect(0, 0, W, H);
      c.fillStyle = a; for (let i = 0; i < 14; i++) { const q = i * Math.PI / 7 + t * .35; c.beginPath(); c.moveTo(180, 310); c.lineTo(180 + Math.cos(q) * 480, 310 + Math.sin(q) * 480); c.lineTo(180 + Math.cos(q + .22) * 480, 310 + Math.sin(q + .22) * 480); c.fill(); }
      c.translate(Math.sin(t * 85) * shake, Math.cos(t * 70) * shake * .5);
      at(c, 180, 338, 2.9 * grow, k => {
        S[who](k);
        if (laugh) { disc(k, 0, -5, 7, '#5a1f1f', 5 + Math.sin(t * 28) * 1.5); disc(k, 0, -2, 4, '#ff8d85', 2); return; }
        disc(k, 15, -53, 10, '#d9483f', 9); disc(k, 15, -54, 8.5, '#ff7d6e', 7.5); disc(k, 12, -57, 2.6, '#ffd0c4', 1.8); // 頭上的腫包
        disc(k, 0, -6, 6, '#7a2a26', 5 + Math.sin(t * 30)); disc(k, 0, -3.5, 3.6, '#ff8d85', 1.8);
        for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (t * 2.2 + i / 5) % 1; disc(k, d * (13 + u * 32), -13 - u * 20 + u * u * 48, 3.6 - u * 1.4, '#fff', 4.6 - u * 1.4); disc(k, d * (13 + u * 32), -13 - u * 20 + u * u * 48, 2.7 - u * 1.2, '#49b4f0', 3.7 - u * 1.2); }
      }, Math.sin(t * 22) * .05);
      at(c, 180, 112, grow, k => {
        const star = (r, f) => { k.fillStyle = f; k.beginPath(); for (let i = 0; i < 32; i++) { const q = i * Math.PI / 16, z = (i % 2 ? .82 : i % 4 ? .95 : 1.04) * r; k.lineTo(Math.cos(q) * z, Math.sin(q) * z * .5); } k.closePath(); k.fill(); };
        star(174, INK); star(167, '#fffaf0'); words(k, s, 0, 2, Math.min(42, 262 / s.length), '#c9201a', 900);
      }, -.05);
      c.restore();
      box(c, 90, 428, 180, 42, 21, INK); words(c, loss ? `打錯了！ -${loss}` : '打錯了！', 180, 450, 24, '#ffe36b', 900);
    }
  }
});
// 小雞和仙人掌：眼睛和嘴的位置跟 S.girl 一樣，誇張畫面的眼淚和嘴巴才對得上
S.chick = c => {
  for (const d of [-1, 1]) line(c, [[d * 9, 36], [d * 9, 44], [d * 15, 44]], '#e8862a', 4);
  line(c, [[0, -44], [-7, -55]], '#e9b417', 5); line(c, [[0, -44], [1, -58]], '#e9b417', 5); line(c, [[0, -44], [9, -53]], '#e9b417', 5);
  disc(c, 0, -4, 35, '#c98a12', 43); disc(c, 0, -4, 33, '#ffd83d', 41); disc(c, 0, 16, 20, '#fff0a8', 18);
  for (const d of [-1, 1]) { at(c, d * 32, 6, 1, k => disc(k, 0, 0, 7, '#f0b81e', 14), d * -.4); disc(c, d * 11, -17, 4.6, '#2a1a10', 5.4); disc(c, d * 11 - 1.4, -19, 1.7, '#fff'); disc(c, d * 20, -8, 5, '#ff9d7a99', 3); }
  c.fillStyle = '#f0782a'; c.beginPath(); c.moveTo(-8, -10); c.lineTo(8, -10); c.lineTo(0, 0); c.fill();
};
S.cactus = c => {
  for (const d of [-1, 1]) { line(c, [[d * 20, 14], [d * 38, 12], [d * 38, -10]], '#1f6b3c', 17); line(c, [[d * 20, 14], [d * 38, 12], [d * 38, -10]], '#3fa35c', 13); }
  box(c, -26, -50, 52, 100, 26, '#1f6b3c'); box(c, -24, -48, 48, 96, 24, '#3fa35c');
  for (const x of [-15, 0, 15]) line(c, [[x, -34], [x, -28]], '#2c8248', 3); for (const x of [-14, 0, 14]) line(c, [[x, 8], [x, 40]], '#2c8248', 3);
  for (const [x, y, d] of [[-25, -32, -1], [-26, -14, -1], [-25, 30, -1], [25, -32, 1], [26, -14, 1], [25, 30, 1], [-46, 2, -1], [46, 2, 1], [-46, -10, -1], [46, -10, 1]]) line(c, [[x, y], [x + d * 7, y - 4]], '#fff6d8', 2.4);
  for (let i = 0; i < 5; i++) disc(c, Math.cos(i * 1.257) * 6, -50 + Math.sin(i * 1.257) * 6, 5, '#ff6fa0'); disc(c, 0, -50, 4, '#ffe08a');
  for (const d of [-1, 1]) { disc(c, d * 10, -17, 4.4, '#17301f', 5.2); disc(c, d * 10 - 1.3, -19, 1.6, '#fff'); disc(c, d * 17, -8, 4.4, '#ff9d9d88', 2.8); }
  line(c, [[-5, -8], [0, -5], [5, -8]], '#17301f', 2.4);
};
