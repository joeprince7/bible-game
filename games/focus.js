// 專注一下：按「計時15秒」開始，心裡數到 15 秒再按「時間到」。差 0.5 秒以內就達成任務
const FOCUS = { target: 15, near: .5, talk: ['放鬆專注在呼吸上哦'] }; // 目標秒數、可以差幾秒、計時中小妤說的話（一行一句）
defineGame({
  id: 'focus', name: '專注一下', how: '按「計時15秒」開始，在心裡數。覺得滿 15 秒時，按「時間到」。差 0.5 秒以內就達成任務。', time: 30, full: 1, space: true, unit: '',
  say: () => FOCUS.last || '',
  icon(c) { disc(c, 50, 50, 46, '#fff3c9'); disc(c, 50, 50, 38, '#ffd98a'); at(c, 50, 50, .84, k => S.girl(k, { smile: true })); },
  make(g) {
    const BTN = [50, 338, 260, 76], NEXT = [105, 424, 150, 40];
    let mode = 'ready', t0 = 0, used = 0, late = false, wait = 0, breath = 0, pace = 1.5, t = 0; // used：按下時經過的秒數；late：超過時間上限
    FOCUS.last = '';
    const clock = () => (performance.now() - t0) / 1000; // 用真正的時鐘計時，不累加每一格的時間，畫面卡住也不會不準
    const diff = () => Math.round(used * 100 - FOCUS.target * 100) / 100; // 和畫面顯示一樣算到小數第二位
    const good = () => !late && Math.abs(diff()) <= FOCUS.near;
    const gap = () => `${diff() < 0 ? '早' : '晚'}了 ${Math.abs(diff()).toFixed(2)} 秒`;
    const end = () => {
      used = Math.round(clock() * 100) / 100; late = used >= g.time; mode = 'end'; wait = 0; g.score = good() ? 1 : 0;
      FOCUS.last = late ? `超過 ${g.time} 秒，時間到` : `你按下的時間是 ${used.toFixed(2)} 秒`;
    };
    return {
      get mode() { return mode; }, get used() { return used; }, BTN, NEXT,
      step(dt) {
        dt = Math.max(0, dt); g.left = g.time; t += dt; // 時間由上面的時鐘管，框架的倒數停住
        breath += pace * dt; if (breath > Math.PI * 2) { breath -= Math.PI * 2; pace = rnd(1.1, 1.9); } // 每次呼吸長短不同，不能拿來數秒
        if (mode === 'run' && clock() >= g.time) end();
        if (mode === 'end') wait += dt;
      },
      down(x, y) {
        const key = x === W / 2 && y === H / 2, on = ([a, b, w, h]) => key || x > a - 8 && x < a + w + 8 && y > b - 8 && y < b + h + 8; // 空白鍵會送出畫面正中央
        if (mode === 'ready') { if (on(BTN)) { mode = 'run'; t0 = performance.now(); } }
        else if (mode === 'run') { if (on(BTN) && clock() > .6) end(); } // 剛開始的連點不算
        else if (wait > .8 && on(NEXT)) g.done = true;
      },
      draw(c) {
        for (const id of ['left', 'score']) $(id).textContent = ''; $('bar').style.transform = 'scaleX(0)'; // 上方不顯示倒數和時間條，免得看著數；換別款遊戲時會自己恢復
        const run = mode === 'run', over = mode === 'end', b = run ? (1 - Math.cos(breath)) / 2 : 0;
        // 清晨的湖邊
        c.fillStyle = grad(c, 0, 250, '#8cc9e8', '#ffe9c4'); c.fillRect(0, 0, W, H);
        disc(c, 180, 196, 104 + b * 16, '#fff6d866'); disc(c, 180, 196, 82 + b * 11, '#fff3c999');
        disc(c, 40, 262, 150, '#a9d3b4', 52); disc(c, 330, 264, 160, '#8fc3a2', 60);
        c.fillStyle = grad(c, 250, 310, '#a5d8e6', '#6fb6cf'); c.fillRect(0, 248, W, 70);
        for (const [x, y, w] of [[34, 264, 40], [96, 278, 26], [262, 268, 50], [318, 284, 26]]) line(c, [[x - w / 2, y], [x + w / 2, y]], '#ffffff88', 2.5);
        c.fillStyle = grad(c, 290, H, '#79b96d', '#4a8f52'); c.beginPath(); c.moveTo(0, 304); c.quadraticCurveTo(180, 270, W, 304); c.lineTo(W, H); c.lineTo(0, H); c.fill();
        disc(c, 180, 296, 46, '#0002', 9);
        at(c, 180, 296 - 84 * (1 + b * .025), 1.9, k => { k.scale(1, 1 + b * .025); S.girl(k, { smile: run || over && good(), t: run ? t * .3 : 0 }); });
        const bubble = (y, h, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(166, y + h - 2); c.lineTo(180, y + h + 12); c.lineTo(194, y + h - 2); c.fill(); box(c, 28, y, 304, h, 24, f); };
        if (over) {
          bubble(12, 96, '#17324af2');
          words(c, late ? `超過 ${g.time} 秒了` : `${used.toFixed(2)} 秒`, 180, 46, late ? 32 : 42, '#ffe36b', 900);
          words(c, late ? '太放鬆了，忘記按囉' : good() ? diff() ? `達成任務！只${gap()}` : '達成任務！一秒不差' : gap(), 180, 87, 20, '#fff', 900);
          if (wait > .8) { const [x, y, w, h] = NEXT; box(c, x, y + 3, w, h, 20, '#8e211a'); box(c, x, y, w, h - 1, 20, '#c9382c'); words(c, '下一步', 172, y + 20, 20, '#fff', 900); line(c, [[212, y + 13], [220, y + 20], [212, y + 27]], '#fff', 4); }
          return;
        }
        const say = run ? FOCUS.talk : ['準備好了，就按下面的按鍵'], h = 30 + say.length * 28; bubble(96 - h, h, '#fffaf0'); say.forEach((s, i) => words(c, s, 180, 96 - h + 30 + i * 28, run ? 25 : 21, INK, 900));
        const [x, y, w, hh] = BTN; box(c, x, y + 6, w, hh, 38, run ? '#8e211a' : '#1d5a3a'); box(c, x, y, w, hh, 38, run ? '#c9382c' : '#2f8a58'); words(c, run ? '時間到' : `計時${FOCUS.target}秒`, 180, y + hh / 2 + 2, 33, '#fff', 900);
      }
    };
  }
});
