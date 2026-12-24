// 遊戲共用工具：畫圖、角色、亂數，以及登記遊戲用的 defineGame。
// 新增一款遊戲：複製 games/ 裡任一檔案，改掉 id 和內容，再到 config.json 的 games 加一行。
//
// defineGame({
//   id     編號，要和檔名、config.json 的 id 相同
//   name   名稱        how   玩法說明（開始前顯示）
//   time   秒數上限     full  目標分數（三顆星；達到一半算完成）。config.json 可以覆蓋這兩項
//   say(s) 結果文字     icon(c) 在 100 x 100 的範圍畫圖示
//   unit   分數單位（可省略，預設「 分」）    space  true 表示空白鍵等於點一下（可省略）
//   make(g) 開始一局，回傳 { step(秒), draw(畫布), down(x,y), move(x,y), up() }，用不到的可以省略
// })
// g 由主程式提供：g.score 分數、g.left 剩餘秒數、g.time 總秒數、g.done = true 提早結束、g.keys 按住的按鍵、g.pop(x, y, 字, 色)
const W = 360, H = 480, INK = '#17324a', FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = (a, random = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- 繪圖工具 ---------- */
const disc = (c, x, y, r, f, ry = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const line = (c, pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const words = (c, s, x, y, size, f, w = 700) => { c.font = `${w} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, x, y); };
const at = (c, x, y, s, fn, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(c); c.restore(); };
const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
function field(c, horizon = 190) {
  c.fillStyle = grad(c, 0, horizon, '#4fa9e2', '#ffe3ae'); c.fillRect(0, 0, W, horizon + 20);
  disc(c, 292, 62, 26, '#fff3c9');
  for (const [x, y, s] of [[70, 60, 1], [205, 96, .7]]) { disc(c, x, y, 26 * s, '#ffffffd9', 13 * s); disc(c, x + 24 * s, y + 4 * s, 22 * s, '#ffffffd9', 10 * s); disc(c, x - 22 * s, y + 5 * s, 18 * s, '#ffffffd9', 8 * s); }
  disc(c, 60, horizon + 40, 190, '#8fc48a', 70); disc(c, 310, horizon + 46, 200, '#74b277', 78);
  c.fillStyle = grad(c, horizon, H, '#5fa75f', '#3c8449'); c.fillRect(0, horizon + 14, W, H);
}

/* ---------- 角色與物件，原點在中心，約 80 x 80 ---------- */
const S = {
  apple(c) { disc(c, -11, 4, 25, '#d9342b', 28); disc(c, 11, 4, 25, '#d9342b', 28); c.save(); c.beginPath(); c.ellipse(11, 4, 25, 28, 0, 0, 7); c.clip(); disc(c, 34, 14, 26, '#b32420', 34); c.restore(); disc(c, -18, -6, 6, '#ff8d7d', 9); line(c, [[0, -20], [4, -36]], '#6b4226', 5); c.save(); c.translate(15, -32); c.rotate(-.4); disc(c, 0, 0, 12, '#58a548', 6); c.restore(); },
  orange(c) { disc(c, 0, 2, 32, '#f28c1e'); c.save(); c.beginPath(); c.arc(0, 2, 32, 0, 7); c.clip(); disc(c, 28, 20, 28, '#d9730e'); c.restore(); disc(c, -11, -10, 8, '#ffc06a'); disc(c, 0, -26, 6, '#4c8b3c', 4); },
  lemon(c) { c.save(); c.rotate(-.35); disc(c, 0, 0, 34, '#f7d02c', 25); disc(c, 35, 0, 7, '#f7d02c', 6); disc(c, -35, 0, 7, '#e9ba17', 6); disc(c, -9, -10, 12, '#fff0a0', 5); c.restore(); },
  melon(c) { disc(c, 0, 0, 36, '#2f8a48'); c.save(); c.beginPath(); c.arc(0, 0, 36, 0, 7); c.clip(); for (const x of [-26, 0, 26]) line(c, [[x, -40], [x * 1.3 - 5, -14], [x * 1.3 + 5, 10], [x, 40]], '#1c6233', 7); c.restore(); disc(c, -14, -17, 8, '#7cc68a', 5); },
  rock(c) { c.fillStyle = '#7b7f86'; c.beginPath(); c.moveTo(-32, 20); c.lineTo(-26, -12); c.lineTo(-6, -28); c.lineTo(20, -22); c.lineTo(33, 4); c.lineTo(26, 24); c.closePath(); c.fill(); c.fillStyle = '#5c6067'; c.beginPath(); c.moveTo(2, 0); c.lineTo(33, 4); c.lineTo(26, 24); c.lineTo(-32, 20); c.closePath(); c.fill(); line(c, [[-18, -8], [-4, -18]], '#a9adb4', 5); },
  mole(c) { box(c, -30, -34, 60, 90, 30, '#8a5a3c'); disc(c, 0, 6, 21, '#e7c39d', 17); disc(c, -12, -12, 4.5, '#231812'); disc(c, 12, -12, 4.5, '#231812'); disc(c, -10.5, -13.5, 1.5, '#fff'); disc(c, 13.5, -13.5, 1.5, '#fff'); disc(c, 0, -2, 7, '#e2637a', 5); box(c, -6, 8, 5, 8, 1, '#fff'); box(c, 1, 8, 5, 8, 1, '#fff'); disc(c, -30, 22, 9, '#e7a98a', 7); disc(c, 30, 22, 9, '#e7a98a', 7); },
  ball(c) { disc(c, 0, 0, 30, '#fffaf0'); c.save(); c.beginPath(); c.arc(0, 0, 30, 0, 7); c.clip(); disc(c, 24, 24, 26, '#e6dcc8'); c.strokeStyle = '#d2382e'; c.lineWidth = 3; for (const x of [-38, 38]) { c.beginPath(); c.arc(x, 0, 26, 0, 7); c.stroke(); } c.restore(); },
  bat(c) { c.fillStyle = '#d99a4e'; c.beginPath(); c.moveTo(-3, 40); c.lineTo(-9, -30); c.quadraticCurveTo(0, -46, 9, -30); c.lineTo(3, 40); c.fill(); c.fillStyle = '#b87832'; c.beginPath(); c.moveTo(2, -38); c.quadraticCurveTo(8, -36, 9, -30); c.lineTo(3, 40); c.lineTo(0, 40); c.fill(); box(c, -5, 24, 10, 16, 3, '#2d4a63'); disc(c, 0, 41, 6, '#b87832', 4); },
  basket(c) { c.strokeStyle = '#8a5528'; c.lineWidth = 6; c.beginPath(); c.arc(0, -8, 32, Math.PI, 0); c.stroke(); c.fillStyle = '#c98a45'; c.beginPath(); c.moveTo(-40, -8); c.lineTo(40, -8); c.lineTo(31, 32); c.lineTo(-31, 32); c.fill(); for (let y = 2; y < 30; y += 10) line(c, [[-36 + y / 4, y], [36 - y / 4, y]], '#9c622b', 3); for (const x of [-22, -7, 8, 23]) line(c, [[x, -4], [x * .85, 29]], '#e2ad6c', 3); box(c, -43, -13, 86, 11, 5, '#a96d32'); },
  can(c, col = '#d2453a') { box(c, -17, -21, 34, 42, 4, '#c3c9cf'); box(c, -17, -14, 34, 28, 0, col); box(c, 8, -14, 9, 28, 0, '#0002'); box(c, -12, -14, 5, 28, 0, '#fff5'); disc(c, 0, -20, 17, '#e8ecef', 4); disc(c, 0, 0, 8, '#fff4d8'); },
  lamp(c) { disc(c, 0, -27, 9, '#ffb52e', 16); disc(c, 0, -22, 5, '#fff2b8', 9); c.fillStyle = '#b4622d'; c.beginPath(); c.moveTo(-36, 0); c.quadraticCurveTo(-30, 30, 4, 30); c.quadraticCurveTo(36, 28, 40, -8); c.quadraticCurveTo(20, 2, 0, -8); c.quadraticCurveTo(-18, -8, -36, 0); c.fill(); box(c, -14, 28, 32, 7, 3, '#8a4519'); },
  fish(c) { c.fillStyle = '#2f7fb8'; c.beginPath(); c.moveTo(18, 0); c.lineTo(40, -18); c.lineTo(36, 0); c.lineTo(40, 18); c.fill(); disc(c, -6, 0, 30, '#3f9bd6', 19); disc(c, -6, 8, 24, '#a9dcf2', 9); disc(c, -23, -4, 4, '#17324a'); line(c, [[-8, -10], [-4, 0], [-8, 9]], '#2f7fb8', 3); },
  kid(c, back = true, shirt = '#e2573f', step = 0) { const a = Math.sin(step) * 6; line(c, [[-7, 22], [-8, 40 + a]], '#2d4a63', 9); line(c, [[7, 22], [8, 40 - a]], '#2d4a63', 9); box(c, -16, -8, 32, 36, 10, shirt); line(c, [[-17, 0], [-25, 14 - a]], shirt, 8); line(c, [[17, 0], [25, 14 + a]], shirt, 8); disc(c, 0, -24, 18, '#f3c9a0'); if (back) disc(c, 0, -27, 19, '#3a2a22', 17); else { c.save(); c.beginPath(); c.rect(-20, -46, 40, 17); c.clip(); disc(c, 0, -25, 19, '#3a2a22'); c.restore(); disc(c, -7, -22, 3, '#231812'); disc(c, 7, -22, 3, '#231812'); line(c, [[-5, -13], [5, -13]], '#a3483a', 3); } },
  tree(c) { box(c, -14, -10, 28, 80, 6, '#7a5132'); box(c, 4, -10, 10, 80, 4, '#5f3d24'); disc(c, -30, -34, 34, '#3f8f4a'); disc(c, 30, -34, 34, '#2f7a3c'); disc(c, 0, -58, 40, '#4fa455'); disc(c, -14, -70, 14, '#7cc47a', 9); },
  dial(c, zone = [-.6, .6], ang = .3) { disc(c, 3, 5, 40, '#0003'); disc(c, 0, 0, 40, '#2d4a63'); disc(c, 0, 0, 35, '#fff8e6'); c.fillStyle = '#e2573f'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 33, zone[0] - Math.PI / 2, zone[1] - Math.PI / 2); c.fill(); disc(c, 0, 0, 20, '#fff8e6'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, [[Math.cos(a) * 30, Math.sin(a) * 30], [Math.cos(a) * 33, Math.sin(a) * 33]], INK, 1.6); } line(c, [[-Math.sin(ang) * 7, Math.cos(ang) * 7], [Math.sin(ang) * 29, -Math.cos(ang) * 29]], INK, 3.4); disc(c, 0, 0, 5, INK); },
};
const FRUITS = ['apple', 'orange', 'lemon', 'melon'];

const REGISTRY = {};
function defineGame(game) { REGISTRY[game.id] = game; }
