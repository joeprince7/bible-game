// 一二三木頭人
defineGame({
  id: 'freeze', name: '一二三木頭人', how: '按住畫面前進。口令有時快有時慢，喊完他會回頭，馬上放手別動。', time: 15, full: 100, space: true, unit: '%',
  say: s => s >= 100 ? '順利走到大樹下！' : `走了 ${s}% 的路`,
  icon(c) { at(c, 66, 46, .62, S.tree); at(c, 34, 56, .88, S.boy); },
  make(g) {
    let pos = 0, held = false, look = false, t = 0, len = 1.9, walk = 0, safe = 0, now = 0; const chant = '一二三木頭人';
    const tempo = () => Math.random() < .5 ? rnd(1.8, 2.3) : rnd(.9, 1.4); // 每次喊口令的秒數：一半慢（最慢 2.3 秒）、一半快（最快 0.9 秒）
    return {
      step(dt) {
        t += dt; now += dt; safe = Math.max(0, safe - dt);
        if (!look && t > len) { look = true; t = 0; }
        else if (look && t > 1.1) { look = false; t = 0; len = tempo(); }
        if (held && !look) { pos += dt * .3; walk += dt * 11; }
        if (held && look && t > .6 && !safe) { pos = Math.max(0, pos - .24); safe = 2; g.pop(180, 250, '被看到了，退後！', '#fff'); }
        g.score = Math.min(100, Math.round(pos * 100)); if (pos >= 1) g.done = true;
      },
      down() { held = true; }, up() { held = false; },
      draw(c) {
        field(c, 120);
        c.fillStyle = '#d9b06f'; c.beginPath(); c.moveTo(158, 178); c.lineTo(202, 178); c.lineTo(290, H); c.lineTo(70, H); c.fill();
        at(c, 180, 122, 1.05, S.tree); at(c, 180, 150, .86, k => S.boy(k, { back: !look, smile: look && safe > 0 })) /* 關主：喊口令時背對、回頭時叉腰，抓到人會笑 */;
        line(c, [[140, 200], [220, 200]], '#fff', 5);
        line(c, [[108, 356], [252, 356]], '#fff', 5); // 起點線，路程是整條路的後半段
        const v = .5 + pos / 2, s = 1.55 - v * .75, y = 408 - v * 215; disc(c, 180, y + 42 * s, 24 * s, '#0003', 6 * s); at(c, 180, y, s, k => S.girl(k, { back: true, step: walk, t: now }));
        const n = look ? 6 : Math.min(6, Math.ceil(t / len * 6));
        box(c, 50, 14, 260, 46, 23, look ? '#c9302a' : '#fffaf0'); words(c, look ? '回頭了，別動！' : chant.slice(0, n), 180, 38, 22, look ? '#fff' : INK, 900);
      }
    };
  }
});
