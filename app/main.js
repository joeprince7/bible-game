const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'bible-game-v1';
let state = { played: [], last: null, admin: false, paused: false }, GAMES = [], view = 'home', typed = '';

/* ---------- 儲存 ---------- */
function load(saved) {
  try { saved = JSON.parse(localStorage.getItem(KEY)) || saved; } catch {}
  if (saved) for (const k of ['played', 'last', 'admin', 'paused']) if (k in saved) state[k] = saved[k];
  state.played = (Array.isArray(state.played) ? state.played : []).filter(id => GAMES.some(g => g.id === id));
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

/* ---------- 管理說明 ----------
   pick：梯子頁「選一個號碼……」；round：梯子頁「這一輪玩過……」；verses：經文頁的譯本與句數。
   管理員模式一定顯示；要讓玩家也看到，把 config.json 的 notes 改成 true。 */
const noteOn = key => state.admin || !!config.notes?.[key];
const isPaused = () => !!config.paused || !!state.paused; // 設定檔的暫停對所有人有效，管理頁面的按鍵只對這台裝置有效

/* ---------- 抽遊戲 ----------
   played：這一輪玩過的關卡，最近玩的排最後；last：上一次抽到的關卡。
   梯子固定 5 個方塊（管理密碼要用到），每款都不同，也不會有上一次剛玩的那款。
   先放這一輪還沒玩過的；不夠 5 款時，用最久以前玩的補滿。全部玩過就開新的一輪。
   只開 5 款時，上一次那款也得放進來；不到 5 款時，方塊才會重複。 */
const SQUARES = 5;
function drawGames(s, random) {
  const all = GAMES.map(g => g.id), full = s.played.length >= all.length;
  const fresh = shuffle(all.filter(id => full || !s.played.includes(id)), random), old = full ? [] : s.played;
  let list = [...fresh, ...old].filter(id => id !== s.last);
  if (all.length === SQUARES || !list.length) list = all;
  return shuffle(Array.from({ length: SQUARES }, (_, i) => list[i % list.length]), random);
}
function markPlayed(s, id) {
  if (s.played.length >= GAMES.length) s.played = [];
  s.played = [...s.played.filter(p => p !== id), id];
  s.last = id;
}
/* 以日期和時間（毫秒）為種子的亂數，每呼叫一次給下一個數 */
function clockRandom(now = Date.now()) { let seed = now % 4294967296 | 0; return () => { const r = seeded(seed); seed = (seed + 0x6D2B79F5) | 0; return r; }; }

function show(v) { view = v; for (const id of ['home', 'play', 'verse', 'admin']) $(id).hidden = id !== v; scrollTo(0, 0); }
function icon(cv, g) { cv.width = cv.height = 200; const c = cv.getContext('2d'); c.scale(2, 2); g.icon(c); }

/* ---------- 爬梯子 ---------- */
const ROWS = 9; let lad = null;
function newLadder() {
  const random = clockRandom(), ends = drawGames(state, random);
  const n = ends.length; let rungs; // 每兩根直木之間至少要有一根橫木，否則重排
  do { rungs = Array.from({ length: ROWS }, () => { const row = []; for (let k = 0; k < n - 1; k++) if (row.at(-1) !== k - 1 && random() < .5) row.push(k); return row; }); }
  while (Array.from({ length: n - 1 }, (_, k) => k).some(k => !rungs.some(r => r.includes(k))));
  lad = { n, ends, rungs, picked: -1 }; typed = '';
  $('fog').classList.remove('off');
  $('say').textContent = noteOn('pick') ? '選一個號碼，爬到哪一關就玩哪一關。' : '';
  for (const id of ['starts', 'ends']) $(id).style.setProperty('--n', n);
  $('starts').innerHTML = ends.map((_, i) => `<button class="start" type="button" aria-label="從 ${i + 1} 號開始爬">${i + 1}</button>`).join('');
  [...$('starts').children].forEach((b, i) => b.onclick = () => climb(i));
  const stop = isPaused(); $('cloud').textContent = stop ? config.pausedText || '維修中...請稍後' : '選一個號碼往上爬';
  if (stop && !state.admin) for (const b of $('starts').children) { b.disabled = true; b.classList.add('off'); } // 暫停時玩家不能選，管理員仍可試玩
  $('ends').innerHTML = ends.map(() => '<div class="end"><canvas width="200" height="200"></canvas><span></span><b>？</b></div>').join('');
  drawRound(); drawPeek(); fitText(); drawLines();
}
function reveal() { // 選了號碼才顯示遊戲圖示和名稱
  [...$('ends').children].forEach((d, i) => { const g = GAMES.find(g => g.id === lad.ends[i]), [c, name, q] = d.children; icon(c, g); name.textContent = g.name; q.remove(); });
}
{ // 首頁的主角頭貼和名牌（只有首頁有名牌，遊戲角落的小頭貼沒有）
  const f = $('face'), c = f.getContext('2d'), name = '小妤'; f.width = f.height = 272; f.setAttribute('aria-label', `主角頭貼：${name}`);
  at(c, 136, 121, 2.4, S.avatar); box(c, 52, 200, 168, 72, 36, '#fffaf0'); box(c, 58, 206, 156, 60, 30, '#c9382c'); words(c, name, 136, 238, 54, '#fff', 900);
}
function drawPeek() { // 今日經文預告：出處加前三個字（標點不算字數）
  const v = verseOn(todayKey());
  $('peek').textContent = v ? `${v.ref} ${v.text.match(/^(?:[^\p{L}]*\p{L}){1,3}/u)?.[0] || ''}...` : '';
}
function drawRound() {
  const full = state.played.length >= GAMES.length;
  $('count').hidden = !noteOn('round'); $('count').textContent = full ? `這一輪 ${GAMES.length} 關都玩過了，接著開新的一輪` : `這一輪玩過 ${state.played.length}／${GAMES.length} 關，沒玩過的優先出現`;
  $('list').innerHTML = GAMES.map(g => { // 管理員模式：每一款都是按鍵，可以直接玩
    const did = state.played.includes(g.id), body = `<i></i>${g.name}<span hidden>${did ? '，已玩過' : ''}</span>`;
    return `<li class="${did ? 'did' : ''}">${state.admin ? `<button type="button" data-g="${g.id}">${body}</button>` : body}</li>`;
  }).join('');
  $('choose').hidden = !state.admin;
  $('reset').hidden = $('today').hidden = !state.admin; $('list').hidden = !state.admin; $('round').hidden = !state.admin && !noteOn('round');
}
function geom() {
  const s = $('lines'), w = s.clientWidth, h = s.clientHeight, X = i => (i + .5) * w / lad.n, Y = r => h * (.83 - .66 * r / (ROWS - 1));
  return { w, h, X, Y };
}
function route(i) { // 從底下的號碼沿著梯子往上走，遇到橫木就換邊
  const { h, X, Y } = geom(), p = [[X(i), h]];
  lad.rungs.forEach((row, r) => { const to = row.includes(i) ? i + 1 : row.includes(i - 1) ? i - 1 : i; if (to !== i) { p.push([X(i), Y(r)], [X(to), Y(r)]); i = to; } });
  p.push([X(i), 0]); return { p, end: i };
}
function drawLines() {
  const { w, h, X, Y } = geom(); if (!w) return;
  let o = ''; const wood = (x1, y1, x2, y2, t) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#70431f" stroke-width="${t}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d29a57" stroke-width="${t - 5}" stroke-linecap="round"/>`;
  lad.rungs.forEach((row, r) => row.forEach(k => o += wood(X(k), Y(r), X(k + 1), Y(r), 11)));
  for (let i = 0; i < lad.n; i++) o += wood(X(i), 0, X(i), h, 14);
  if (lad.picked >= 0) o += `<polyline id="path" points="${route(lad.picked).p.map(q => q.join()).join(' ')}" fill="none" stroke="#c9382c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><g id="tok"><circle r="15" fill="#fff" stroke="#c9382c" stroke-width="6"/></g>`;
  $('lines').setAttribute('viewBox', `0 0 ${w} ${h}`); $('lines').innerHTML = o;
  if (lad.landed) moveToken(1);
}
function moveToken(f) {
  const path = $('path'), L = path.getTotalLength(), q = path.getPointAtLength(L * f);
  path.style.strokeDasharray = L; path.style.strokeDashoffset = L * (1 - f); $('tok').setAttribute('transform', `translate(${q.x} ${clamp(q.y, 15, geom().h - 15)})`);
}
function climb(i) {
  if (lad.picked >= 0) return; lad.picked = i; const mine = lad;
  [...$('starts').children].forEach((b, k) => { b.disabled = true; b.classList.toggle('on', k === i); });
  reveal(); $('fog').classList.add('off'); $('say').textContent = '往上爬，遇到橫木就換邊……'; drawLines(); moveToken(0);
  const end = route(i).end, dur = calm ? 300 : 2600; let t0 = 0;
  const tick = t => {
    if (lad !== mine) return; t0 ||= t; const f = clamp((t - t0 - 350) / dur, 0, 1); moveToken(f);
    if (f < 1) return requestAnimationFrame(tick);
    mine.landed = true; const g = GAMES.find(g => g.id === mine.ends[end]);
    markPlayed(state, g.id); save(); drawRound();
    $('ends').children[end].classList.add('on'); $('say').textContent = `抽到「${g.name}」！`;
    setTimeout(() => { if (lad === mine) openGame(g); }, 1100);
  };
  requestAnimationFrame(tick);
}

/* ---------- 執行遊戲 ---------- */
const cv = $('cv'), ctx = cv.getContext('2d'); let run = null;
function openGame(G) {
  show('play'); $('intro').hidden = false; $('result').hidden = true;
  $('gname').textContent = G.name; $('iname').textContent = G.name; $('ihow').textContent = G.how; icon($('gicon'), G);
  const fx = [], g = { score: 0, done: false, left: G.time, time: G.time, keys: {}, pop: (x, y, s, f) => fx.push({ x, y, s, f, t: .9 }) };
  run = { G, g, fx, it: G.make(g), on: false, prev: 0 }; hud(); paint(); $('go').focus({ preventScroll: true });
}
function hud() {
  const { G, g } = run; $('left').textContent = `剩 ${Math.ceil(Math.max(0, g.left))} 秒`; $('score').textContent = `${g.score}${G.unit ?? ' 分'}`;
  $('bar').style.transform = `scaleX(${clamp(g.left / G.time, 0, 1)})`;
}
function paint() {
  const k = cv.clientWidth * Math.min(devicePixelRatio || 1, 2) / W, w = Math.round(W * k); if (!w) return;
  if (cv.width !== w) { cv.width = w; cv.height = Math.round(H * k); }
  ctx.setTransform(k, 0, 0, k, 0, 0); run.it.draw(ctx);
  if (run.G.face) { const [x, y, r] = run.G.face; at(ctx, x, y, r / 50, k => S.avatar(k, run.glad > 0)); } // 沒有人物的遊戲：角落放主角小頭貼，得分時會笑
  for (const p of run.fx) { ctx.globalAlpha = Math.min(1, p.t * 2.5); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const y = p.y - (.9 - p.t) * 40, x = clamp(p.x, 70, 290); ctx.strokeText(p.s, x, y); ctx.fillStyle = p.f; ctx.fillText(p.s, x, y); ctx.globalAlpha = 1; }
}
function advance(dt) {
  const { g, it, fx } = run; g.left -= dt; const had = g.score; it.step(dt); run.glad = g.score > had ? .7 : (run.glad || 0) - dt; for (const p of fx) p.t -= dt; run.fx = fx.filter(p => p.t > 0); g.pop = (x, y, s, f) => run.fx.push({ x, y, s, f, t: .9 });
  if (g.left <= 0 || g.done) finish();
}
function frame(t) { if (!run?.on) return; const dt = Math.min(.05, (t - run.prev) / 1000 || 0); run.prev = t; advance(dt); hud(); paint(); if (run.on) requestAnimationFrame(frame); }
function start() { if (!run || run.on || run.over) return; $('intro').hidden = true; run.on = true; run.prev = performance.now(); cv.focus({ preventScroll: true }); requestAnimationFrame(frame); }
/* ---------- 完成／未完成回應 ----------
   分數達到目標（full）的一半就算完成。文字放在 data/reply-done.txt 和 reply-miss.txt，亂數種子是當時的時間（毫秒）。 */
function seeded(seed) { let t = (seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function replyFor(done, now = Date.now()) { const list = done ? replies.done : replies.miss; return list.length ? list[Math.floor(seeded(now) * list.length)] : ''; }
function finish() {
  run.on = false; run.over = true; const { G, g } = run, n = g.score >= G.full ? 3 : g.score >= G.full / 2 ? 2 : 1;
  $('stars').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'y' : ''}"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5 1.3-7.200-5.200-5 7.100-.9z"/></svg>`).join('');
  $('stars').setAttribute('aria-label', `${n} 顆星`); $('rsay').textContent = G.say(g.score);
  const done = g.score >= G.full / 2; $('rhead').textContent = done ? '完成！' : '未完成'; $('reply').textContent = replyFor(done);
  setTimeout(() => { if (run?.over) { $('result').hidden = false; $('toverse').focus({ preventScroll: true }); } }, 600); // 避免最後一下連點誤觸按鈕
}
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
cv.addEventListener('pointerdown', e => { if (!run?.on) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} run.it.down?.(...pos(e)); });
cv.addEventListener('pointermove', e => { if (run?.on) for (const q of (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e])) run.it.move?.(...pos(q)); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => run?.on && run.it.up?.());
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (!run?.on) return; if (/^Arrow|^ $/.test(e.key)) e.preventDefault(); run.g.keys[e.key] = true; if (e.key === ' ' && !e.repeat && run.G.space) run.it.down(W / 2, H / 2); });
addEventListener('keyup', e => { if (!run?.on) return; run.g.keys[e.key] = false; if (e.key === ' ' && run.G.space) run.it.up?.(); });
addEventListener('blur', () => run?.on && run.it.up?.());

/* ---------- 今日經文與背經 ---------- */
let current = null, level = .25, units = [];
function split(text) { // 切成詞，標點不遮
  if (window.Intl?.Segmenter) return [...new Intl.Segmenter('zh-Hant', { granularity: 'word' }).segment(text)].map(s => ({ s: s.segment, w: /\p{L}/u.test(s.segment) }));
  return (text.match(/\p{L}{1,2}|[^\p{L}]+/gu) || []).map(s => ({ s, w: /\p{L}/u.test(s) }));
}
function openVerse() {
  run = null; show('verse'); const key = todayKey(); $('day').textContent = key.replaceAll('-', '/');
  current = verseOn(key); $('recite').hidden = !current;
  $('ref').textContent = current?.ref || ''; $('note').hidden = !noteOn('verses'); $('note').textContent = current ? `${config.translation || ''}。${current.book} ${current.id} 號；新約 ${verses.new.length} 句、舊約 ${verses.old.length} 句，輪流出現。` : '';
  reading();
}
function reading() { $('tools').hidden = true; $('recite').textContent = '背經'; $('text').textContent = current?.text || '經文沒有載入成功，請重新整理頁面。'; }
function reciting() {
  $('tools').hidden = false; $('recite').textContent = '看完整經文';
  for (const b of document.querySelectorAll('.seg button')) b.setAttribute('aria-pressed', +b.dataset.l === level);
  units = split(current.text); const can = units.filter(u => u.w), big = can.filter(u => u.s.length > 1), few = can.filter(u => u.s.length === 1);
  const total = can.reduce((n, u) => n + u.s.length, 0); let hid = 0;
  for (const u of [...shuffle(big), ...shuffle(few)]) { if (hid >= total * level) break; u.hide = true; hid += u.s.length; } // 先遮兩字以上的詞
  $('text').replaceChildren(...units.map(u => {
    if (!u.hide) return document.createTextNode(u.s);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gap'; b.textContent = '　'.repeat(u.s.length); b.setAttribute('aria-label', `空格，${u.s.length} 個字`);
    b.onclick = () => { const o = b.classList.toggle('open'); b.textContent = o ? u.s : '　'.repeat(u.s.length); b.setAttribute('aria-label', o ? u.s : `空格，${u.s.length} 個字`); }; return b;
  }));
}

/* ---------- 按鈕與啟動 ---------- */
$('go').onclick = start; $('toverse').onclick = openVerse; $('today').onclick = openVerse;
$('finish').onclick = () => { show('home'); newLadder(); };
$('recite').onclick = () => $('tools').hidden ? reciting() : reading();
$('again').onclick = reciting;
for (const b of document.querySelectorAll('.seg button')) b.onclick = () => { level = +b.dataset.l; reciting(); };
$('reset').onclick = () => { if (lad.picked >= 0) return; state.played = []; save(); newLadder(); };
const sizer = new ResizeObserver(() => { if (view === 'home' && lad && (lad.picked < 0 || lad.landed)) drawLines(); if (view === 'play' && run && !run.on) paint(); });
sizer.observe($('lines')); sizer.observe(cv);
function fitText() { // 標題和今日經文預告太寬就縮小字，不換行（手機字體放大、換成網路字型時都會重算）
  for (const e of [$('heading'), $('peek')]) { e.style.setProperty('--fit', 1); const k = e.clientWidth / e.scrollWidth; if (k < 1) e.style.setProperty('--fit', Math.max(.6, k * .99)); }
}
addEventListener('resize', fitText); document.fonts?.addEventListener('loadingdone', fitText);

function drawHeading() {
  const h = config.heading || {}, a = document.createElement('span'), b = document.createElement('span');
  a.textContent = h.ref || ''; (h.lines || []).forEach((t, i) => { if (i) b.append(document.createElement('br')); b.append(t); });
  $('heading').replaceChildren(a, b); document.documentElement.style.setProperty('--mark', JSON.stringify(config.watermark || ''));
}
async function boot(d) {
  await loadContent(); GAMES = await loadGames();
  load(d?.state); drawHeading();
  if (!GAMES.length) { $('cloud').textContent = problems['config.json'].length ? '設定檔 config.json 有錯，請管理員檢查。' : '遊戲沒有載入成功，請重新整理頁面。'; return; }
  newLadder();
  if (d?.view === 'verse') openVerse();
}
window.claude?.hot?.snapshot(() => ({ state, view }));
addEventListener('DOMContentLoaded', () => window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data));
