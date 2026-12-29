// 大衛甩石：小妤扮成牧羊的大衛，石頭轉到金色弧線時點一下放開，打中歌利亞的額頭
{
const COCOA = '#54291c';
const STONES = 5, TURN = [.73, .66, .61, .55, .5]; // 五顆石頭，每一顆甩一圈的秒數，越來越快
const HAND = [64, 362], R = 38, AIM = .75;        // 手的位置、甩石帶長度、正中額頭的放手角度
const GOLD = .24, FOOT = 1.4, NEAR = -.85;            // 離金色中心多少弧度：GOLD 內中額頭，到 FOOT 為止打到身體，晚一點到 NEAR 是擦過頭頂（逆時針轉，角度越來越小）
const FEET = [282, 420], HEAD_Y = 220, DROP = 72;    // 歌利亞的腳、額頭高度、每早一弧度石頭低多少
// 歌利亞說的話，一行一種反應，可以自己加
const TALK = {
  start: ['來呀！', '小不點，來呀！'],
  fall: ['我…倒了…', '天旋地轉…', '哎呀呀呀～'],
  face: ['好痛！我的鼻子', '好痛！！'],
  body: ['好痛！！', '哎唷，好痛！', '痛痛痛痛！'],
  foot: ['我的腳！好痛！', '哎唷，我的腳趾！'],
  near: ['好險！', '呼～好險！', '好險，差一點！'],
  far: ['哈哈，打哪裡？', '哈哈，沒打到！'],
};
const LAST = { fall: 1.55, face: 1, body: 1, foot: 1, near: .95, far: .85 }; // 每種反應的秒數
const shape = (c, f, d, w = 2) => Girl.shape(c, f, d, w), curve = (c, d, col, w) => Girl.curve(c, d, col, w);
const star = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
const SKIN = '#f0bd94', BRONZE = '#d9a441', DARK = '#a87226';
const pebble = (c, x, y, s = 1) => { disc(c, x, y, 9.5 * s, COCOA, 8.5 * s); disc(c, x, y, 7.5 * s, '#a7adb6', 6.5 * s); disc(c, x - 2.5 * s, y - 2 * s, 2.6 * s, '#e3e7ec', 1.8 * s); };

// 歌利亞的臉，原點在臉中央
function giantFace(c, mood, t) {
  shape(c, SKIN, 'M-36-22C-42 6-34 34 0 36C34 34 42 6 36-22L34-46L-34-46Z');
  shape(c, '#4a2f26', 'M-39-4C-42 26-28 52 0 54C28 52 42 26 39-4C35 8 27 14 17 12C8 9-8 9-17 12C-27 14-35 8-39-4Z', 1.8); // 大鬍子
  for (const d of ['M-24 24C-24 34-20 41-14 46', 'M24 24C24 34 20 41 14 46', 'M-8 40L-7 49', 'M8 40L7 49']) curve(c, d, '#7a5546', 1.6);
  const E = 15;
  if (mood === 'hurt') {
    for (const d of [-1, 1]) { curve(c, `M${d * 22}-14L${d * 9}-7L${d * 22} 0`, '#2b1812', 3.6); const y = (t * 1.6 + (d > 0 ? .5 : 0)) % 1; disc(c, d * (27 + y * 16), -4 + y * 26 - Math.sin(y * 3) * 10, 4, '#6cc4f2', 5.5); }
    for (const d of [-1, 1]) curve(c, `M${d * 26}-16Q${d * 16}-23 ${d * 7}-20`, '#3a231b', 5);
    shape(c, '#8c2f2c', 'M-13 17Q0 10 13 17Q15 33 0 34Q-15 33-13 17Z', 1.6); disc(c, 0, 29, 7, '#ff9f98', 3.6);
  } else if (mood === 'scared') {
    for (const d of [-1, 1]) { disc(c, d * E, -5, 11.5, COCOA, 12.5); disc(c, d * E, -5, 9.8, '#fff', 10.8); disc(c, d * E - 2, -7, 3, '#2b1812'); curve(c, `M${d * 25}-20Q${d * 16}-27 ${d * 8}-23`, '#3a231b', 4.5); }
    disc(c, 0, 23, 6.5, '#8c2f2c', 7.5);
    for (const [x, y] of [[-44, -14], [46, -20]]) shape(c, '#7fd0f5', `M${x} ${y - 8}Q${x + 7} ${y + 3} ${x} ${y + 5}Q${x - 7} ${y + 3} ${x} ${y - 8}Z`, 1.2);
  } else if (mood === 'laugh') {
    for (const d of [-1, 1]) { curve(c, `M${d * 7}-3Q${d * 15}-14 ${d * 23}-3`, '#2b1812', 3.4); curve(c, `M${d * 25}-17Q${d * 16}-23 ${d * 7}-18`, '#3a231b', 5); }
    shape(c, '#8c2f2c', 'M-15 15Q0 19 15 15Q13 35 0 35Q-13 35-15 15Z', 1.6); box(c, -10, 16.5, 20, 5, 2, '#fff');
  } else if (mood === 'out') {
    for (const d of [-1, 1]) { c.strokeStyle = '#2b1812'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * .5 * d + t * 5 * d, r = i * .4; c.lineTo(d * E + Math.cos(a) * r, -5 + Math.sin(a) * r); } c.stroke(); }
    shape(c, '#8c2f2c', 'M-11 18Q0 13 11 18Q11 27 0 28Q-11 27-11 18Z', 1.5); shape(c, '#ff9f98', 'M1 24Q8 21 11 25Q14 35 7 36Q1 35 1 24Z', 1.2);
  } else {
    for (const d of [-1, 1]) { disc(c, d * E, -4, 7.6, '#fff', 7); disc(c, d * E - 2.5, -3.5, 4.4, '#2b1812', 5.4); disc(c, d * E - 4, -5.5, 1.5, '#fff'); curve(c, `M${d * 25}-17L${d * 7}-10`, '#3a231b', 6); }
    curve(c, 'M-9 20Q2 26 11 17', '#c9806a', 3);
  }
  shape(c, '#e5a57c', 'M-7 6Q-9-3 0-4Q9-3 7 6Q0 11-7 6Z', 1.4); // 鼻子
}
// 歌利亞全身，原點在腳底中央，約 110 x 235
function giant(c, { mood = 'smug', t = 0, bumps = 0, red = null, lift = 0, arms = 'hip' } = {}) {
  line(c, [[62, -4], [62, -226]], COCOA, 9); line(c, [[62, -4], [62, -226]], '#a86c3a', 5); shape(c, '#dfe5ea', 'M62-256L72-232L62-220L52-232Z');
  for (const d of [-1, 1]) { const y = d < 0 ? -lift : 0; // 腿、護脛、涼鞋
    line(c, [[d * 17, -62], [d * 19, -16 + y]], COCOA, 25); line(c, [[d * 17, -62], [d * 19, -16 + y]], SKIN, 21); shape(c, BRONZE, `M${d * 19 - 12} ${-38 + y}Q${d * 19} ${-44 + y} ${d * 19 + 12} ${-38 + y}L${d * 19 + 9} ${-12 + y}L${d * 19 - 9} ${-12 + y}Z`, 1.6); box(c, d * 21 - 17, -14 + y, 34, 15, 7, COCOA); box(c, d * 21 - 15, -12 + y, 30, 11, 5, '#8a5a3c'); }
  if (red === 'foot') for (const a of [-2.6, -1.9, -1.2]) line(c, [[-20 + Math.cos(a) * 24, -12 - lift + Math.sin(a) * 20], [-20 + Math.cos(a) * 34, -12 - lift + Math.sin(a) * 30]], '#e2473a', 4);
  for (let i = -2; i <= 2; i++) shape(c, i % 2 ? '#c8463a' : '#a8352c', `M${i * 16 - 9}-84L${i * 16 + 9}-84L${i * 18 + 8}-50L${i * 18 - 8}-50Z`, 1.6); // 戰裙
  const BODY = 'M-42-142Q0-152 42-142Q48-108 40-80Q0-72-40-80Q-48-108-42-142Z';
  shape(c, BRONZE, BODY); c.save(); c.clip(new Path2D(BODY)); for (let r = 0; r < 6; r++) for (let i = -4; i <= 4; i++) { c.strokeStyle = DARK; c.lineWidth = 1.8; c.beginPath(); c.arc(i * 13 + (r % 2) * 6.5, -140 + r * 11, 6.8, 0, 3.14); c.stroke(); } c.restore();
  box(c, -42, -88, 84, 11, 4, COCOA); box(c, -40, -86, 80, 7, 3, '#7a4a2c'); disc(c, 0, -82, 8, COCOA); disc(c, 0, -82, 6, '#ffd766');
  if (red === 'body') { disc(c, -14, -112, 15, '#e2473a88'); for (let i = 0; i < 6; i++) { const a = i * 1.047; line(c, [[-14 + Math.cos(a) * 17, -112 + Math.sin(a) * 17], [-14 + Math.cos(a) * 25, -112 + Math.sin(a) * 25]], '#fff6d8', 4); } }
  const arm = (a, m, b) => { line(c, [a, m, b], COCOA, 22); line(c, [a, m, b], SKIN, 18); const q = [(m[0] + b[0] * 2) / 3, (m[1] + b[1] * 2) / 3]; disc(c, ...q, 10.5, BRONZE); disc(c, ...b, 10.5, COCOA); disc(c, ...b, 8.5, SKIN); };
  arm([42, -134], [58, -112], [62, -122]);
  if (arms !== 'face') arm([-42, -134], ...{ hip: [[-66, -112], [-44, -92]], body: [[-60, -106], [-20, -104]], up: [[-70, -128], [-66, -164]], foot: [[-58, -104], [-34, -66]] }[arms]);
  for (const d of [-1, 1]) { disc(c, d * 42, -138, 15, COCOA, 12); disc(c, d * 42, -138, 13, BRONZE, 10); disc(c, d * 42 - 3, -141, 5, '#f7d88a', 3); }
  at(c, 0, -178, 1, k => {
    for (const d of [-1, 1]) { disc(k, d * 40, 0, 8, COCOA, 10); disc(k, d * 40, 0, 6, SKIN, 8); }
    giantFace(k, mood, t); if (red === 'face') { disc(k, 0, 2, 10, '#e2473a', 9); disc(k, -3, -1, 3, '#ffb3a6'); }
    shape(k, '#c8463a', 'M-22-60C-20-84 22-84 30-60C36-48 40-40 44-32C30-40 24-46 0-52Z'); for (const q of ['M-8-72L-4-54', 'M6-75L6-54', 'M20-70L15-51']) curve(k, q, '#8f2a22', 2); // 頭盔的紅色馬鬃
    shape(k, BRONZE, 'M-43-2C-50-48-28-62 0-62C28-62 50-48 43-2L34 6L32-24Q30-38 0-38Q-30-38-32-24L-34 6Z'); curve(k, 'M-32-24Q-30-38 0-38Q30-38 32-24', DARK, 2.5); curve(k, 'M-36-34C-32-48-22-54-10-55', '#f7d88a', 4); disc(k, 0, -49, 4.5, DARK); disc(k, 0, -49, 3, '#ffe9a8');
    if (bumps) { disc(k, 0, -28, 9.5, '#e2473a', 7.5); disc(k, -3, -31, 3, '#ffb3a6', 2); if (bumps > 1) { k.save(); k.translate(0, -27); for (const r of [-.7, .7]) { k.save(); k.rotate(r); box(k, -13, -4, 26, 8, 4, COCOA); box(k, -12, -3, 24, 6, 3, '#fff0d2'); k.restore(); } k.restore(); } } // 額頭的腫包，第二次開始貼繃帶
  });
  if (arms === 'face') arm([-42, -134], [-66, -120], [-30, -152]);
}
const bubble = (c, s, x, y, tail, k) => { c.save(); c.translate(x, y); c.scale(k, k); c.font = `900 23px ${FONT}`; const w = c.measureText(s).width + 32, l = clamp(x - w / 2, 8, W - 8 - w) - x;
  for (const [o, f] of [[3, COCOA], [0, '#fff']]) { c.fillStyle = f; c.beginPath(); c.moveTo(tail - 10 - o, 12); c.lineTo(tail + 10 + o, 12); c.lineTo(tail + 3, 34 + o * 1.6); c.fill(); box(c, l - o, -21 - o, w + o * 2, 42 + o * 2, 20, f); }
  words(c, s, l + w / 2, 1, 23, INK, 900); c.restore(); };
const sheep = (c, x, y, s, t) => at(c, x, y + Math.sin(t * 2 + x) * .8, s, k => { for (const q of [-9, 8]) line(k, [[q, 8], [q, 17]], COCOA, 4); for (const [a, b, r] of [[-11, 0, 10], [0, -5, 12], [11, 0, 10], [0, 5, 12]]) disc(k, a, b, r + 1.6, '#8d7f78'); for (const [a, b, r] of [[-11, 0, 10], [0, -5, 12], [11, 0, 10], [0, 5, 12]]) disc(k, a, b, r, '#fffaf0'); disc(k, 19, -4, 7, '#5b453d', 8); disc(k, 21, -5, 1.4, '#fff'); });

defineGame({
  id: 'david', name: '大衛甩石', how: '石頭一直轉，轉到淡金色弧線時點一下，打中歌利亞的額頭。共 5 顆石頭。', time: 20, full: 7, space: true,
  say: s => s >= 15 ? '五顆全中額頭，歌利亞認輸了！' : s ? `打歌利亞拿到 ${s} 分` : '歌利亞一根頭髮都沒掉',
  icon(c) { disc(c, 50, 50, 46, '#a9d9f2'); c.save(); c.beginPath(); c.arc(50, 50, 46, 0, 7); c.clip(); disc(c, 50, 112, 70, '#6cb06a', 40); at(c, 56, 62, .82, k => { giantFace(k, 'scared', 0); shape(k, BRONZE, 'M-43-2C-50-48-28-62 0-62C28-62 50-48 43-2L34 6L32-24Q30-38 0-38Q-30-38-32-24L-34 6Z'); }); line(c, [[2, 8], [20, 22]], '#fff', 4); c.restore(); pebble(c, 26, 28, 1.1); },
  make(g) {
    const NEXT = [105, 432, 150, 40];
    let t = 0, n = 0, a = AIM - 2, mode = 'aim', age = 0, stone = null, kind = null, say = pick(TALK.start), said = 0, bumps = 0, over = false, wait = 0, keyed = false, got = [], dust = [], shake = 0;
    const off = () => { let e = (a - AIM) % (2 * Math.PI); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; return e; };
    const judge = e => Math.abs(e) <= GOLD ? 'fall' : e > 0 ? e < .62 ? 'face' : e < 1.02 ? 'body' : e < FOOT ? 'foot' : 'far' : e > NEAR ? 'near' : 'far';
    const toss = () => {
      const e = off(), k = judge(e), x = HAND[0] + Math.cos(a) * R, y = HAND[1] + Math.sin(a) * R; n++; mode = 'fly'; age = 0;
      // 打得到的球飛向對應的高度；差太多的就照放手時的方向亂飛
      stone = k === 'far' ? { k, x, y, vx: Math.sin(a) * 520, vy: -Math.cos(a) * 520 } : { k, x, y, x0: x, y0: y, tx: k === 'near' ? 286 : 248, ty: k === 'near' ? 146 + (e - NEAR) * 14 : HEAD_Y + e * DROP };
    };
    const hit = () => {
      kind = stone.k; mode = 'react'; age = 0; said = t; say = pick(TALK[kind]); const pts = kind === 'fall' ? 3 : kind === 'near' || kind === 'far' ? 0 : 1; g.score += pts; got.push(pts); if (kind === 'fall') bumps++;
      if (pts) { stone.vx = -110; stone.vy = -190; g.pop(118, 262, pts === 3 ? '正中額頭 +3' : '打到了 +1', pts === 3 ? '#ffe36b' : '#fff'); }
      else if (kind === 'near') { stone.vx = 480; stone.vy = -40; g.pop(118, 262, '太晚一點點', '#ffd9b0'); }
    };
    const end = () => { over = true; wait = 0; keyed = g.keys[' ']; };
    return {
      get peek() { return { mode, n, e: off(), kind, over, wait, turn: TURN[n] }; },
      step(raw) {
        const dt = Math.max(0, raw); t += dt; age += dt; shake = Math.max(0, shake - dt); // 真的手機上第一格可能是負的
        for (const d of dust) { d.t -= dt; d.x += d.vx * dt; d.y += d.vy * dt; } dust = dust.filter(d => d.t > 0);
        if (over) { wait += dt; g.left = Math.max(.001, g.left + (g.left > .001 ? raw : 0)); if (wait > .8 && (g.keys[' '] || g.keys.Enter) && !keyed) g.done = true; keyed = g.keys[' ']; return; } // 結束後畫面停住，按「下一步」才結束這一局
        if (mode === 'aim') a -= dt * 2 * Math.PI / TURN[n];
        if (stone) {
          if (mode === 'fly' && stone.k !== 'far') { const q = Math.min(1, age / .3); stone.x = stone.x0 + (stone.tx - stone.x0) * q; stone.y = stone.y0 + (stone.ty - stone.y0) * q - Math.sin(q * 3.1416) * 12; if (q === 1) hit(); }
          else { stone.vy += (kind === 'near' && mode === 'react' ? 200 : 700) * dt; stone.x += stone.vx * dt; stone.y += stone.vy * dt; if (stone.y > 424 && stone.vy > 0) { stone.y = 424; stone.vy *= -.35; stone.vx *= .5; } if (mode === 'fly' && age > .4) hit(); }
        }
        if (mode === 'react') {
          if (kind === 'fall' && age >= .58 && age - dt < .58) { shake = .3; for (let i = 0; i < 16; i++) dust.push({ x: rnd(130, 340), y: 422, vx: rnd(-70, 70), vy: -rnd(20, 90), r: rnd(6, 13), t: rnd(.4, .7) }); }
          if (age > (n === STONES && kind === 'fall' ? 1.1 : LAST[kind])) { if (n === STONES || g.left <= .02) end(); else { mode = 'aim'; age = 0; stone = null; a = AIM - 1.6; } }
        }
        if (!over && g.left <= .02) { if (mode === 'aim') end(); else g.left = .001 + dt; } // 時間到時已經丟出去的石頭仍然算分
      },
      down(x, y) { if (over) { if (wait > .8 && Math.abs(x - 180) < 90 && y > NEXT[1] - 12) g.done = true; return; } if (mode === 'aim' && age > .12) toss(); },
      draw(c) {
        c.save(); if (shake) { c.translate(W / 2 + Math.sin(t * 90) * shake * 14, H / 2 + Math.cos(t * 70) * shake * 10); c.scale(1.03, 1.03); c.translate(-W / 2, -H / 2); } // 稍微放大，搖晃時才不會露出邊緣
        field(c, 230); sheep(c, 30, 262, .62, t); sheep(c, 168, 276, .8, t); sheep(c, 134, 256, .5, t);
        const re = mode === 'react', hurt = re && ['face', 'body', 'foot'].includes(kind), down = re && kind === 'fall';
        // 歌利亞：倒下時先愣一下，再往後倒，最後爬起來（最後一顆就不爬了）
        let q = 0, x = FEET[0], y = FEET[1], rot = Math.sin(t * 2.2) * .012, o = { t, bumps };
        if (down) {
          q = age < .28 ? 0 : Math.min(1, ((age - .28) / .3) ** 2); if (age > .58) q = 1 - Math.abs(Math.sin((age - .58) * 13)) * Math.max(0, .07 - (age - .58) * .22);
          if (!(n === STONES || over) && age > 1.2) q = 1 - clamp((age - 1.2) / .33, 0, 1);
          rot = q * 1.571 + (age < .28 ? Math.sin(age * 34) * .05 : 0); x -= q * 170; y -= q * 38; Object.assign(o, { mood: 'out', arms: 'up' });
        } else if (hurt) { const h = Math.abs(Math.sin(age * 11)) * Math.max(0, 1 - age * .9); y -= h * 22; rot = Math.sin(age * 38) * .05 * Math.max(0, 1 - age); Object.assign(o, { mood: 'hurt', red: kind, arms: kind, lift: kind === 'foot' ? 16 : 0 }); }
        else if (re && kind === 'near') { const h = Math.sin(clamp(age / .35, 0, 1) * 3.1416); x += h * 5; Object.assign(o, { mood: 'scared', arms: 'up' }); o.duck = h; }
        else if (re) { y -= Math.abs(Math.sin(age * 14)) * 5; o.mood = 'laugh'; }
        else if (mode === 'fly' && stone.k !== 'far' && age > .12) o.mood = 'scared';
        disc(c, x + q * 114, 421, 58 + q * 60, '#1d4a2b55', 9);
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(.93, .93 * (1 - (o.duck || 0) * .13)); giant(c, o); c.restore();
        if (down && age > .5) { const p = [292, 372]; for (let i = 0; i < 5; i++) { const b = t * 4 + i * 1.257; if (q > .8) star(c, p[0] + Math.cos(b) * 48, p[1] - 48 + Math.sin(b) * 12, 8, '#ffe05c'); } }
        // 甩石的圈：金色是額頭，淺色是身體
        const e = off(), hot = mode === 'aim' && Math.abs(e) <= GOLD;
        if (!over) {
          const arc = (p, r, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.arc(...HAND, R, p, r); c.stroke(); };
arc(0, 7, '#17324a26', 11); arc(AIM + GOLD, AIM + FOOT, '#fff6e62e', 7); arc(AIM - GOLD, AIM + GOLD, hot ? '#f2dc8fd9' : '#ecd07f99', 9);
        }
        const happy = re && got.at(-1) > 0, sway = mode === 'aim' ? [Math.cos(a) * 4, Math.sin(a) * 4] : mode === 'fly' ? [10, 6] : [0, 0];
        disc(c, 44, 424, 19, '#1d4a2b55', 4.5);
        const cheer = over && got.some(v => v) || happy;
        at(c, 44, 393 - (happy ? Math.abs(Math.sin(age * 9)) * 9 : 0), .7, k => S.girl(k, { look: 1, smile: cheer, t, dress: ['#c98f55', '#946237', '#efcf9c'], hands: [[-40, 396], [58 + sway[0], 262 + sway[1]]] }));
        if (mode === 'aim' && !over) {
          const p = [HAND[0] + Math.cos(a) * R, HAND[1] + Math.sin(a) * R]; for (let i = 1; i < 7; i++) { c.globalAlpha = .3 - i * .045; disc(c, HAND[0] + Math.cos(a + i * .13) * R, HAND[1] + Math.sin(a + i * .13) * R, 8 - i * .7, '#fff'); } c.globalAlpha = 1;
          line(c, [HAND, p], COCOA, 4.5); line(c, [HAND, p], '#c98a45', 2); disc(c, ...p, 11, '#8a5528', 9.5); pebble(c, ...p, .92);
        } else { const s = mode === 'fly' ? [HAND[0] + 32, HAND[1] - 11] : [HAND[0] + 8 + Math.sin(t * 5) * 4, HAND[1] + 32]; line(c, [HAND, s], COCOA, 4.5); line(c, [HAND, s], '#c98a45', 2); disc(c, ...s, 6, '#8a5528', 5); }
        if (stone) { if (mode === 'fly') line(c, [[stone.x - (stone.x - HAND[0]) * .12, stone.y - (stone.y - HAND[1]) * .12], [stone.x, stone.y]], '#ffffffaa', 7); pebble(c, stone.x, stone.y, 1.05); }
        for (const d of dust) { c.globalAlpha = clamp(d.t * 1.8, 0, .85); disc(c, d.x, d.y, d.r * (1.5 - d.t), '#efe2c4'); } c.globalAlpha = 1;
        if (re || (said === 0 && t < 1.6)) { const l = re ? age : t, k = clamp(l / .12, 0, 1) * (1 + Math.max(0, .2 - l) * .8); if (down && q > .5) bubble(c, say, 262, 270, 26, 1); else bubble(c, say, 258, down ? 112 : 118, 14, k); }
        c.restore();
        for (let i = 0; i < STONES; i++) { const p = 26 + i * 31; disc(c, p, 28, 14, '#17324a99'); if (i < got.length) { disc(c, p, 28, 12, ['#8c98a5', '#2f8f4e', '', '#d99a10'][got[i]]); words(c, got[i] ? '+' + got[i] : '0', p, 29, 14, '#fff', 900); } else if (i >= n) pebble(c, p, 28); }
        if (!over && n < 2 && mode === 'aim') { box(c, 48, 438, 264, 30, 15, '#17324acc'); words(c, '石頭轉到淡金色弧線，點一下！', 180, 454, 17, '#fff', 700); }
        if (over) { const s = g.score; box(c, 60, 48, 240, 44, 22, '#17324ae6'); words(c, s >= 15 ? '五顆全中，太厲害了！' : `${got.length < STONES ? '時間到，' : ''}一共拿到 ${s} 分`, 180, 71, 20, '#ffe36b', 900); const [l, b, w, h] = NEXT; box(c, l, b + 3, w, h, 20, '#8e211a'); box(c, l, b, w, h - 1, 20, '#c9382c'); words(c, '下一步', 172, b + 20, 20, '#fff', 900); line(c, [[212, b + 13], [220, b + 20], [212, b + 27]], '#fff', 4); }
      }
    };
  }
});
}
