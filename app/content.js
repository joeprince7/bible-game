// 讀取 config.json 和 data/ 裡的檔案，並決定每天的經文。
let config = {}, verses = { new: [], old: [] }, replies = { done: [], miss: [] };
const problems = {}; // 檔名 -> 問題清單，管理頁面會列出來
const FILES = {
  verses: [['data/new-testament.csv', '新約經文'], ['data/old-testament.csv', '舊約經文']],
  replies: [['data/reply-done.txt', '完成回應'], ['data/reply-miss.txt', '未完成回應']],
  config: [['config.json', '設定（日期、編號、暫停、遊戲）']],
};

async function readText(file) {
  problems[file] = [];
  try {
    const r = await fetch(file, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status);
    const t = (await r.text()).replace(/^\uFEFF/, '');
    if (t.includes('\uFFFD')) problems[file].push('有亂碼，存檔時請選 UTF-8 編碼');
    return t;
  } catch { problems[file].push('讀不到檔案'); return ''; }
}
// 經文檔：每行「編號,出處,經文」，第一行是標題。Excel 存檔時加的引號會自動拿掉。
function parseVerses(text, file) {
  const out = [], seen = new Set(), clean = s => s.trim().replace(/^"([\s\S]*)"$/, '$1').replaceAll('""', '"').trim();
  text.split(/\r?\n/).forEach((row, i) => {
    if (!row.trim() || (i === 0 && !/^"?\d/.test(row.trim()))) return;
    const m = row.match(/^([^,]*),([^,]*),(.*)$/), id = m ? Number(clean(m[1])) : NaN;
    const ref = m ? clean(m[2]) : '', body = m ? clean(m[3]) : '';
    if (!Number.isInteger(id) || id < 1 || !ref || !body) return problems[file].push(`第 ${i + 1} 行格式不對`);
    if (seen.has(id)) return problems[file].push(`編號 ${id} 重複`);
    seen.add(id); out.push({ id, ref, text: body });
  });
  out.sort((a, b) => a.id - b.id);
  const last = out.at(-1)?.id || 0, miss = []; for (let n = 1; n < last; n++) if (!seen.has(n)) miss.push(n);
  if (miss.length) problems[file].push(`缺少編號 ${miss.slice(0, 10).join('、')}${miss.length > 10 ? ` 等 ${miss.length} 個` : ''}`);
  if (!out.length && !problems[file].length) problems[file].push('沒有經文');
  return out;
}
// 回應檔：一行一句，開頭的「1.」編號可有可無。
function parseReplies(text, file) {
  const out = text.split(/\r?\n/).map(s => s.replace(/^\s*\d+[.、]\s*/, '').trim()).filter(Boolean);
  if (!out.length && !problems[file].length) problems[file].push('沒有回應');
  return out;
}

async function loadContent() {
  const [cfg, nt, ot, done, miss] = await Promise.all(['config.json', 'data/new-testament.csv', 'data/old-testament.csv', 'data/reply-done.txt', 'data/reply-miss.txt'].map(readText));
  try { config = JSON.parse(cfg); } catch { config = {}; if (cfg) problems['config.json'].push('格式不對，常見原因是少了逗號或引號'); }
  if (dayNumber(config.startDate) === null) problems['config.json'].push('startDate 要寫成 2027-01-01 這種格式');
  if (!Number.isInteger(config.startNumber) || config.startNumber < 1) problems['config.json'].push('startNumber 要是 1 以上的整數');
  verses = { new: parseVerses(nt, 'data/new-testament.csv'), old: parseVerses(ot, 'data/old-testament.csv') };
  replies = { done: parseReplies(done, 'data/reply-done.txt'), miss: parseReplies(miss, 'data/reply-miss.txt') };
}

/* ---------- 每天的經文 ----------
   從 startDate 起，第 1 天新約 startNumber、第 2 天舊約 startNumber、第 3 天新約 startNumber + 1……
   firstBook 改成 "old" 就從舊約開始。編號超過最後一句會回到 1。 */
function todayKey(now = new Date()) {
  const f = timeZone => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  try { return f(config.timezone || undefined); } catch { return f(undefined); }
}
function dayNumber(key) { // 2027-01-01 -> 從 1970 年起的天數；日期不存在就回傳 null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || ''); if (!m) return null;
  const t = Date.UTC(m[1], m[2] - 1, m[3]); return new Date(t).toISOString().slice(0, 10) === key ? t / 864e5 : null;
}
const mod = (a, n) => ((a % n) + n) % n;
function verseOn(key) {
  const d = dayNumber(key) - (dayNumber(config.startDate) ?? 0), first = config.firstBook === 'old' ? 'old' : 'new', other = first === 'new' ? 'old' : 'new';
  let book = mod(d, 2) === 0 ? first : other; if (!verses[book].length) book = book === 'new' ? 'old' : 'new';
  const list = verses[book]; if (!list.length) return null;
  const start = Number.isInteger(config.startNumber) ? config.startNumber : 1;
  return { ...list[mod(start - 1 + Math.floor(d / 2), list.length)], book: book === 'new' ? '新約' : '舊約' };
}

/* ---------- 遊戲 ----------
   依 config.json 的 games 載入 games/編號.js；on 是 false 就不載入。某一款壞掉時跳過，不影響其他款。 */
async function loadGames() {
  const want = (Array.isArray(config.games) ? config.games : []).filter(g => g.on !== false && /^[\w-]+$/.test(g.id));
  await Promise.all(want.map(g => new Promise(ok => { const s = document.createElement('script'); s.src = `games/${g.id}.js`; s.onload = s.onerror = ok; document.head.append(s); })));
  return want.flatMap(g => {
    const game = REGISTRY[g.id]; if (!game) { problems['config.json'].push(`遊戲 ${g.id} 載入失敗`); return []; }
    return [{ ...game, time: g.time > 0 ? g.time : game.time, full: g.full > 0 ? g.full : game.full }];
  });
}
