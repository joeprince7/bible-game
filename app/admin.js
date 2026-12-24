/* ---------- 管理頁面 ----------
   梯子頁的 5 個方塊由左到右是 A B C D E，選號碼之前依序點 CODE 就會進入。
   這只是隱藏入口，不是密碼。真正的修改在 GitHub 上進行，要登入有權限的帳號才能存檔。 */
const CODE = 'ABABEDC';
$('ends').onclick = e => {
  const i = [...$('ends').children].indexOf(e.target.closest('.end')); if (i < 0 || lad.picked >= 0) return;
  typed = (typed + 'ABCDE'[i]).slice(-CODE.length);
  if (typed === CODE) { typed = ''; openAdmin(); }
};
$('list').onclick = e => { // 指定遊戲：不經過梯子，也不記入 played
  const b = e.target.closest('[data-g]'); if (!b || !state.admin || lad.picked >= 0) return;
  openGame(GAMES.find(g => g.id === b.dataset.g));
};
function openAdmin() { $('files').hidden = true; for (const b of document.querySelectorAll('[data-edit]')) b.setAttribute('aria-expanded', false); drawAdmin(); show('admin'); }
function setSwitch(id, on) { $(id).setAttribute('aria-checked', on); $(id).lastElementChild.textContent = on ? 'ON' : 'OFF'; }
function drawAdmin() {
  setSwitch('mode', state.admin); setSwitch('pause', isPaused());
  $('pausenote').textContent = config.paused ? '設定檔已經暫停，所有玩家都看得到。要恢復請按「編輯設定」，把 paused 改成 false。' : state.paused ? '目前只在這台裝置顯示。要讓所有玩家看到，請按「編輯設定」，把 paused 改成 true。' : '';
  const base = dayNumber(todayKey());
  $('days').replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const key = new Date((base + i) * 864e5).toISOString().slice(0, 10), v = verseOn(key), li = document.createElement('li');
    for (const t of [key.replaceAll('-', '/'), v ? `${v.book} ${v.id}` : '', v ? v.ref : '沒有經文']) { const s = document.createElement('span'); s.textContent = t; li.append(s); }
    return li;
  }));
  $('rule').textContent = `從 ${String(config.startDate || '').replaceAll('-', '/')} 的${config.firstBook === 'old' ? '舊約' : '新約'} ${config.startNumber} 號開始，新約和舊約每天輪流。`;
}
$('mode').onclick = () => { state.admin = !state.admin; save(); drawAdmin(); };
$('pause').onclick = () => { if (!config.paused) { state.paused = !state.paused; save(); } drawAdmin(); };
$('leave').onclick = () => { show('home'); newLadder(); };

function editUrl(file) { const g = config.github || {}; return g.owner && g.repo ? `https://github.com/${[g.owner, g.repo, 'edit', g.branch || 'main', ...`${g.folder || ''}/${file}`.split('/').filter(Boolean)].map(encodeURIComponent).join('/')}` : ''; }
const COUNT = { 'data/new-testament.csv': () => `${verses.new.length} 句`, 'data/old-testament.csv': () => `${verses.old.length} 句`, 'data/reply-done.txt': () => `${replies.done.length} 句`, 'data/reply-miss.txt': () => `${replies.miss.length} 句`, 'config.json': () => `${GAMES.length} 款遊戲啟用` };
for (const b of document.querySelectorAll('[data-edit]')) b.onclick = () => {
  const box = $('files'), again = !box.hidden && box.dataset.kind === b.dataset.edit;
  for (const o of document.querySelectorAll('[data-edit]')) o.setAttribute('aria-expanded', o === b && !again);
  box.hidden = again; box.dataset.kind = b.dataset.edit; if (again) return;
  const add = (tag, text, to, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; to.append(e); return e; };
  box.replaceChildren(); add('h3', b.textContent, box);
  for (const [file, name] of FILES[b.dataset.edit]) {
    const row = document.createElement('div'); row.className = 'file'; box.append(row);
    add('strong', `${name}：${COUNT[file]()}`, row);
    for (const p of problems[file]) add('span', p, row, 'bad'); if (!problems[file].length) add('span', '檢查沒有問題', row);
    const url = editUrl(file); if (url) { const a = add('a', `到 GitHub 編輯 ${file}`, row); a.href = url; a.target = '_blank'; a.rel = 'noopener'; } else add('span', `檔案：${file}`, row, 'hint');
  }
  if (!editUrl('x')) add('p', '放上 GitHub 之後，這裡會出現編輯連結。', box, 'hint');
  box.scrollIntoView({ block: 'nearest' });
};
