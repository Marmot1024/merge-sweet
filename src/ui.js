(function () {
  const C = window.GAME_CONFIG, G = window.Game;
  let s = G.load(), tip = '';
  if (s) {
    const gain = G.regen(s, Date.now());
    if (gain > 0) tip = `欢迎回来！离开期间恢复了 ${gain} 点体力`;
  } else s = G.newState();

  const $ = id => document.getElementById(id);
  const boardEl = $('board');
  boardEl.style.gridTemplateColumns = `repeat(${C.boardSize}, 1fr)`;
  let dragFrom = null;

  function say(t) { tip = t; $('tip').textContent = t; }

  function render() {
    $('coins').textContent = s.coins;
    $('stamina').textContent = `${s.stamina}/${C.staminaMax}`;
    $('produce').disabled = s.stamina < C.produceCost;

    boardEl.innerHTML = '';
    s.board.forEach((v, i) => {
      const d = document.createElement('div');
      d.className = 'cell' + (v === null ? '' : ' has');
      d.dataset.i = i;
      if (v !== null) {
        const it = C.items[v];
        d.textContent = it.emoji;
        d.title = `${it.name}（双击出售 ${it.sellPrice} 金币）`;
        d.draggable = true;
        d.ondragstart = () => { dragFrom = i; };
        d.ondblclick = () => { const p = G.sell(s, i); say(`出售了 ${it.name}，+${p} 金币`); update(); };
      }
      d.ondragover = e => e.preventDefault();
      d.ondrop = e => {
        e.preventDefault();
        if (dragFrom === null || dragFrom === i) return;
        if (!G.merge(s, dragFrom, i)) G.move(s, dragFrom, i);
        dragFrom = null; update();
      };
      boardEl.appendChild(d);
    });

    const oe = $('orders'); oe.innerHTML = '';
    s.orders.forEach((o, oi) => {
      const it = C.items[o.want];
      const can = s.board.indexOf(o.want) >= 0;
      const d = document.createElement('div');
      d.className = 'order';
      d.innerHTML = `<div class="who">🧑</div><div class="want">${it.emoji}<small>${it.name}</small></div><div class="reward">💰${o.reward}</div>`;
      const b = document.createElement('button');
      b.textContent = '交付'; b.disabled = !can;
      b.onclick = () => { if (G.deliver(s, oi)) { say(`交付成功，+${o.reward} 金币`); update(); } };
      d.appendChild(b);
      oe.appendChild(d);
    });
    $('tip').textContent = tip;
  }

  function update() { G.save(s); render(); }

  $('produce').onclick = () => {
    const r = G.produce(s);
    if (r === 'full') say('柜台满了，不能生产！双击物品可出售');
    else if (r === 'nostamina') say('体力不够，等一会儿');
    else say('');
    update();
  };
  $('reset').onclick = () => {
    if (confirm('确定重新开始？进度会清空')) { s = G.newState(); say('已重新开始'); update(); }
  };

  setInterval(() => {
    if (G.regen(s, Date.now()) > 0) update();
    const left = C.staminaRegenSeconds - Math.floor((Date.now() - s.staminaAt) / 1000);
    $('next').textContent = s.stamina >= C.staminaMax ? '体力已满' : `下点体力 ${Math.max(left, 0)} 秒`;
  }, 500);

  G.save(s); render();
})();
