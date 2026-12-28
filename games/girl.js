// 主角：農場女孩（原創角色：暖棕色內彎短髮、小雛菊髮夾、綠色吊帶裙、紅雨鞋）
// 每一款遊戲的人物都用這個檔案，改這裡全部一起變：
//   at(c, x, y, 大小, k => S.girl(k, { back: true }))   全身，約 80 x 90，原點在中心
//   at(c, x, y, 大小, S.avatar)                          圓形頭貼，半徑 50
// 可用選項：back 背面、look 看左 -1 看右 1、smile 開心、step 走路、raise 舉右手、dress 衣服顏色（Girl.GREEN、Girl.BLUE）、t 秒數（髮絲飄動）
const Girl = (() => {
  const SKIN = '#ffe3cd', BLOUSE = '#fff6e6', INKB = '#54291c'; // INKB：深棕色輪廓線
  const GREEN = ['#4fae8c', '#33866b', '#8fd0ad'], BLUE = ['#5f9fdc', '#3a6ca6', '#a9d0f2'];
  const curve = (k, d, col, w) => { k.strokeStyle = col; k.lineWidth = w; k.lineCap = k.lineJoin = 'round'; k.stroke(new Path2D(d)); };
  const shape = (k, f, d, w = 0) => { if (w) curve(k, d, INKB, w * 2); k.fillStyle = f; k.fill(new Path2D(d)); };
  const HUE = (k, dy = 0) => grad(k, -55 + dy, 60 + dy, '#b06f50', '#8b5139'); // 頭頂和側髮共用同一個漸層，才會是同一片
  const mirror = (k, fn) => { for (const d of [-1, 1]) { k.save(); k.scale(d, 1); fn(d); k.restore(); } };
  const daisy = (k, x, y) => at(k, x, y, .85, q => { for (const [z, f] of [[5.8, INKB], [4.2, '#fff']]) for (let i = 0; i < 6; i++) disc(q, Math.cos(i * 1.047) * 6, Math.sin(i * 1.047) * 6, z, f); disc(q, 0, 0, 4, '#ffc72e'); });
  // 外輪廓分三段：先貼著圓頭往下，過了眼睛才用弧線慢慢變寬，到耳朵下方最寬，再往脖子收回；下緣是一條弧線：外側較高，越靠近脖子越低，排成細尖的小撮
  const HALF = 'M0-55C33-55 51-36 52-12C52.3-4 53 3 55.5 10C58 17 62 22 64 29C65.5 34 64 38 61 42C61.5 38 60.5 35 59 32C59 39 56 45 50.5 50C51.5 46 51 43 49.5 40C48.5 47 45 52 38.5 56.5C40 52 40 49 39 46C37 52 33 57 26.5 60C28.5 56 29 53 28.5 50C26 56 21 60 14.5 62C17 58 17.5 55 17 52C13 58 7 62 0 62Z';
  const rear = k => { // 從背後看：整片頭髮，沒有臉和脖子
    mirror(k, () => {
      shape(k, HUE(k), HALF); for (const q of ['M49 22C52 29 52 35 49.5 40', 'M39 30C41 36 41 41 39 46', 'M30 36C31 42 30 46 28.5 50', 'M18 42C19 46 18 49 17 52', 'M7-46C28-40 41-22 43 4C44 16 47 24 49 32', 'M4-40C20-32 30-14 30 8C30 22 31 32 30 40', 'M2-32C10-20 15-2 15 16C15 28 17 36 17 44']) curve(k, q, '#5f332599', 1.3);
      shape(k, '#cf9372', 'M12-30C25-26 34-17 38-5L33-8L31-13L28-11L25-18L21-17L18-23L14-22Z');
    });
    daisy(k, -47, -10);
  };
  // 頭的部分：原點在臉的中央，寬約 130、高約 117
  function hairBack(k, t = 0, behind = false) { // 後面的短髮：從頭頂連到髮尾，下緣分成幾撮、往脖子方向內彎；behind 是從背後看
    mirror(k, d => {
      k.save(); k.translate(55, 8); k.rotate(Math.sin(t * 4 + d) * .06); curve(k, 'M4 18C9 27 9 34 5 41', INKB, 1.1); curve(k, 'M-4 36C-5 44-9 49-14 53', INKB, 1.1); shape(k, HUE(k, -6), 'M-4-11C-2-4 2 0 9 0C7 4 3 7-1 8Z', 1.4); k.restore(); // 會飄動的細髮絲和耳朵上方微翹的一小撮
      curve(k, HALF, INKB, 3.2);
    });
    if (behind) return rear(k);
    mirror(k, () => {
      shape(k, HUE(k), HALF); k.save(); k.clip(new Path2D(HALF)); // 脖子後面的頭髮顏色較深，左右連成一片
      shape(k, '#7d4834', 'M0 0L45 0C50 18 50 36 44 64L0 66Z'); shape(k, '#663828', 'M0 0L36 0C41 20 40 42 33 66L0 66Z'); k.restore();
      for (const q of ['M49 22C52 29 52 35 49.5 40', 'M39 30C41 36 41 41 39 46', 'M30 36C31 42 30 46 28.5 50', 'M18 42C19 46 18 49 17 52']) curve(k, q, '#4f281caa', 1.2);
    });
  }
  function face(k, s = 0, smile = false) { // s：看左 -1、正面 0、看右 1；開心時眼睛笑成彎月、張嘴
    const m = s * 2, FACE = 'M-38 0C-39.5 9-39 18-36 24.5C-34 29-31 32-26.5 34.5L-13 40.3C-7 42.5 7 42.5 13 40.3L26.5 34.5C31 32 34 29 36 24.5C39 18 39.5 9 38 0C36-30-36-30-38 0Z';
    const EDGE = 'C-45.5 7.5-44 5-43 2C-43 7-42 12-39 16C-36 13-33.5 9-33 4C-33-1-32-6-30-11C-30-6-29-3-27 0C-25-3-24-7-23-11C-21-6-18-2-14 1C-14-2-14-5-13-8C-9-2-3 3 4 5C2 1 1-2 1-5C5-1 9 1 14 1C12-3 12-9 13-15C17-9 22-5 28-3C28-6 28-9 28-12C31-8 33-2 33 4C33.5 9 36 13 39 16C42 12 43 7 43 2C44 5 45.5 7.5 47 9'; // 瀏海和耳前髮束的邊緣
    const HAIR = 'M0-55C-33-55-51-36-52-12C-52.3-4-53 3-54.8 8L-47 9' + EDGE + 'L54.8 8C53 3 52.3-4 52-12C51-36 33-55 0-55Z';
    mirror(k, () => { shape(k, SKIN, 'M35 9C39 4.5 47.5 5.5 48.5 12.5C49.3 18.5 45.5 21.5 44 25.5C43 29.5 39 31 35.5 28Z', 1.4); shape(k, '#efab8e', 'M38.5 13C42 10.5 45.5 12.5 44.5 16.5C43.5 19.5 41 20.5 40.5 23.5L38 23Z'); curve(k, 'M38.5 11C42.5 8.3 46.6 10.5 45.8 15C45.2 18 42.6 19.6 41.6 23', '#b56a52', 1.1); });
    shape(k, SKIN, FACE, 1.5);
    k.save(); k.clip(new Path2D(FACE)); k.translate(0, 3.5); shape(k, '#f0bfa0', HAIR); k.restore();
    for (const d of [-1, 1]) {
      const x = d * 18.6 + m, e = x + s * .5; disc(k, d * 27 + m, 27, 8, '#ff8f8038', 5); disc(k, d * 27 + m, 27, 5.6, '#ff8f8055', 3.4);
      if (smile) curve(k, `M${x - 8.5} 16C${x - 5} 6 ${x + 5} 6 ${x + 8.5} 16`, '#3b1f15', 2.6);
      else {
        disc(k, x, 12.5, 9.8, '#fff', 10.7); disc(k, e, 12.2, 8, '#3b1f15', 9.6); disc(k, e, 15.8, 6.3, '#8d583a', 5.5); disc(k, e, 11.8, 4.4, '#1f0f0a', 5.6); disc(k, e, 18.8, 3.7, '#c98f68', 1.9);
        disc(k, e - 2.3, 7.9, 3.1, '#fff', 3.5); disc(k, e + 3, 16.2, 1.5, '#fff');
        curve(k, `M${x - 10.2} 9.5C${x - 7.8} -1.6 ${x + 7.8} -1.6 ${x + 10.2} 9.5`, '#3b1f15', 2.3); curve(k, `M${x + d * 9} 4.5L${x + d * 12.6} 2.2M${x + d * 10.4} 7.6L${x + d * 14} 6.4`, '#3b1f15', 1.4);
      }
    }
    disc(k, m, 24, 1.3, '#eaa98c', .9);
    if (smile) { shape(k, '#b94a45', `M${m - 5.5} 28.5Q${m} 30 ${m + 5.5} 28.5Q${m + 4.5} 36.5 ${m} 36.5Q${m - 4.5} 36.5 ${m - 5.5} 28.5Z`, .8); disc(k, m, 34.6, 2.8, '#ff9f98', 1.4); }
    else curve(k, `M${m - 4.5} 30Q${m} 33.4 ${m + 4.5} 30`, '#94523f', 1.4);
    // 瀏海（細髮束、有弧度）、光澤、眉毛、小雛菊髮夾
    shape(k, HUE(k), HAIR); curve(k, 'M-47 9' + EDGE, INKB, 1.6);
    mirror(k, () => { for (const q of ['M15-51C38-44 47-28 48-8C48.5 4 51 14 55 22C57 26 58.5 29 59 32', 'M10-46C28-39 40-25 43 0', 'M51-4C52 8 57 17 61 28']) curve(k, q, '#5f332599', 1.2); curve(k, 'M52.5 12C54.5 18 57 23 58.5 28', '#cf9372', 2); }); // 從頭頂一路連到髮尾的髮絲
    for (const d of ['M-23-11C-24-22-20-33-11-42', 'M-13-8C-15-20-11-32-3-41', 'M1-5C-3-16-1-29 4-40', 'M13-15C10-24 11-33 10-41', 'M28-12C27-22 23-32 17-39', 'M-6 0C-10-9-9-18-6-25', 'M20-8C17-14 17-20 17-26']) curve(k, d, '#5f332599', 1.2);
    for (const d of ['M-41-15C-38-25-32-31-25-34L-27-28L-30-29L-33-22L-36-23Z', 'M-15-36C-9-38-2-38 5-37L2-32L-1-35L-4-30L-7-34L-11-31Z', 'M21-35C29-31 34-25 37-17L33-20L31-25L28-23L26-29L22-30Z']) shape(k, '#dba381', d);
    if (!smile) for (const d of [-1, 1]) curve(k, `M${d * 18.6 + m - 6} ${d < 0 ? -5 : -6}Q${d * 18.6 + m} -9 ${d * 18.6 + m + 6} ${d < 0 ? -6 : -5}`, '#5f3325', 1.3);
    daisy(k, 41, -12);
  }
  // 身體的部分：x 以 0 為中央，y 從脖子 340 到鞋底 445；頭放在 (0, 305)，大小 1.08
  function legs(c, step = 0) {
    for (const d of [-1, 1]) { const x = d * 12, y = Math.max(0, d * Math.sin(step)) * -9; // 走路時輪流抬腳
      line(c, [[d * 10, 408 + y], [d * 11, 426 + y]], INKB, 15); line(c, [[d * 10, 408 + y], [d * 11, 426 + y]], SKIN, 12); box(c, x - 11.5, 418.5 + y, 23, 27, 7, INKB); box(c, x - 10, 420 + y, 20, 24, 6, '#d8453b'); box(c, x - 10, 420 + y, 20, 5, 2.5, '#f07a6c'); }
  }
  function body(c, dress = GREEN, back = false) {
    shape(c, SKIN, 'M-6.5 340L6.5 340L6.5 353Q8 358 12 361L-12 361Q-8 358-6.5 353Z', 1.5); shape(c, '#eeb797', 'M-6.5 344L6.5 344L6.5 351Q0 356-6.5 351Z'); // 脖子和下巴的影子
    shape(c, BLOUSE, 'M-8 356Q0 365 8 356Q15 357 19 361Q25 367 24 388L-24 388Q-25 367-19 361Q-15 357-8 356Z', 1.5);
    shape(c, grad(c, 362, 420, dress[0], dress[1]), 'M-14 371L14 371L18 385Q32 402 36 418Q0 428-36 418Q-32 402-18 385Z', 1.5);
    for (const d of [-1, 1]) { line(c, [[d * 11, 374], [d * 13, 361]], dress[0], 5); disc(c, d * 11, 374, 2.4, '#ffe08a'); }
    curve(c, 'M-33 413Q0 422 33 413', '#e9f5d8', 2.5);
    if (!back) { box(c, -9, 390, 18, 14, 4, dress[2]); return; }
    for (const d of [-1, 1]) { shape(c, dress[2], `M0 386C${d * 7} 377 ${d * 17} 377 ${d * 17} 385C${d * 17} 393 ${d * 7} 393 0 386Z`, 1); line(c, [[d * 2, 389], [d * 7, 402]], dress[2], 4); } disc(c, 0, 386, 3.5, dress[2]); // 背後的蝴蝶結
  }
  const limb = (c, a, m, b) => { const cuff = [a[0] + (m[0] - a[0]) * .7, a[1] + (m[1] - a[1]) * .7]; line(c, [a, m, b], INKB, 12); line(c, [a, cuff], INKB, 15); line(c, [a, m, b], SKIN, 9); line(c, [a, cuff], BLOUSE, 12); };
  return { SKIN, BLOUSE, INKB, GREEN, BLUE, hairBack, face, legs, body, limb, shape };
})();

S.girl = (c, { back = false, look = 0, smile = false, step = 0, raise = 0, dress = Girl.GREEN, t = 0 } = {}) => {
  c.save(); c.translate(0, 44); c.scale(.48, .48); c.translate(0, -445);
  const a = Math.sin(step) * 9, head = fn => at(c, 0, 305, 1.08, fn);
  const arms = () => { // 手自然放下，走路時前後擺；raise 0 到 1 把右手往上舉
    Girl.limb(c, [-19, 370], [-31, 385], [-37, 402 + a]);
    if (raise) Girl.limb(c, [19, 368], [48, 362 - raise * 10], [76, 380 - raise * 90]); else Girl.limb(c, [19, 370], [31, 385], [37, 402 - a]);
  };
  if (back) { Girl.legs(c, step); arms(); Girl.body(c, dress, true); head(k => Girl.hairBack(k, t, true)); }
  else { head(k => Girl.hairBack(k, t)); Girl.legs(c, step); Girl.body(c, dress); arms(); head(k => Girl.face(k, look, smile)); }
  c.restore();
};
S.avatar = (c, smile = false) => {
  disc(c, 0, 0, 50, '#fffaf0'); c.save(); c.beginPath(); c.arc(0, 0, 45.5, 0, 7); c.clip();
  c.fillStyle = grad(c, -46, 46, '#8fd0f0', '#fff0c2'); c.fillRect(-50, -50, 100, 100);
  c.translate(0, 3); c.scale(.64, .64); Girl.hairBack(c); c.save(); c.scale(.926, .926); c.translate(0, -305); Girl.body(c); c.restore(); Girl.face(c, 0, smile);
  c.restore();
};
