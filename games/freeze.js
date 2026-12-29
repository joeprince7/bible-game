// 一二三木頭人
const FREEZE = { step: .022, look: .85, grace: .4, stun: 1 }; // 點一下走多少路、他回頭看幾秒、回頭後幾秒內停手不算被看到、被看到後幾秒不能走
defineGame({
  id: 'freeze', name: '一二三木頭人', how: '快速連點畫面前進，點一下走一步，一直按著不會動。他喊完口令會回頭，馬上停手。', time: 15, full: 100, space: true, unit: '%',
  say: s => s >= 100 ? '順利走到大樹下！' : `走了 ${s}% 的路`,
  icon(c) { at(c, 66, 46, .62, S.tree); at(c, 34, 56, .88, S.boy); },
  make(g) {
    let pos = 0, look = false, t = 0, len = 1.9, walk = 0, stun = 0, shown = 0, foot = 0, now = 0; const chant = '一二三木頭人';
    const tempo = () => Math.random() < .5 ? rnd(1.8, 2.3) : rnd(.9, 1.4); // 每次喊口令的秒數：一半慢（最慢 2.3 秒）、一半快（最快 0.9 秒）
    return {
      step(dt) {
        t += dt; now += dt; stun = Math.max(0, stun - dt);
        shown += (pos - shown) * Math.min(1, Math.max(0, dt) * 16); foot += (walk - foot) * Math.min(1, Math.max(0, dt) * 16); // 畫面上的位置和腳步慢慢跟上，才不會一跳一跳
        if (!look && t > len) { look = true; t = 0; }
        else if (look && t > FREEZE.look) { look = false; t = 0; len = tempo(); }
        g.score = Math.min(100, Math.round(pos * 100)); if (pos >= 1) g.done = true;
      },
      down() { // 只算點下去的那一下，按著不放不會前進
        if (stun) return;
        if (!look) { pos = Math.min(1, pos + FREEZE.step); walk += Math.PI / 2; }
        else if (t > FREEZE.grace) { pos = Math.max(0, pos - .24); stun = FREEZE.stun; g.pop(180, 250, '被看到了，退後！', '#fff'); }
      },
      draw(c) {
        field(c, 120);
        c.fillStyle = '#d9b06f'; c.beginPath(); c.moveTo(158, 178); c.lineTo(202, 178); c.lineTo(290, H); c.lineTo(70, H); c.fill();
        at(c, 180, 122, 1.05, S.tree); at(c, 180, 150, .86, k => S.boy(k, { back: !look, smile: look && stun > 0 })) /* 關主：喊口令時背對、回頭時叉腰，抓到人會笑 */;
        line(c, [[140, 200], [220, 200]], '#fff', 5);
        line(c, [[108, 356], [252, 356]], '#fff', 5); // 起點線，路程是整條路的後半段
        const v = .5 + shown / 2, s = 1.55 - v * .75, y = 408 - v * 215; disc(c, 180, y + 42 * s, 24 * s, '#0003', 6 * s); at(c, 180, y, s, k => S.girl(k, { back: true, step: foot, t: now }));
        const n = look ? 6 : Math.min(6, Math.ceil(t / len * 6));
        box(c, 50, 14, 260, 46, 23, look ? '#c9302a' : '#fffaf0'); words(c, look ? '回頭了，別動！' : chant.slice(0, n), 180, 38, 22, look ? '#fff' : INK, 900);
      }
    };
  }
});
