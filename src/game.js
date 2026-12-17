// 核心规则：不碰 DOM
(function () {
  const C = window.GAME_CONFIG;
  const N = C.boardSize * C.boardSize;

  function randOrder() {
    const o = C.orders[Math.floor(Math.random() * C.orders.length)];
    return { want: o.want, reward: o.reward };
  }

  function newState() {
    const orders = [];
    for (let i = 0; i < C.customerCount; i++) orders.push(randOrder());
    return {
      version: C.saveVersion,
      board: new Array(N).fill(null), // null 或 物品等级
      stamina: C.staminaMax,
      staminaAt: Date.now(),          // 体力上次结算时间
      coins: C.startCoins,
      orders
    };
  }

  // 按经过的时间补体力，返回补了多少
  function regen(s, now) {
    if (s.stamina >= C.staminaMax) { s.staminaAt = now; return 0; }
    const step = C.staminaRegenSeconds * 1000;
    const gain = Math.min(C.staminaMax - s.stamina, Math.floor((now - s.staminaAt) / step));
    if (gain > 0) {
      s.stamina += gain;
      s.staminaAt = s.stamina >= C.staminaMax ? now : s.staminaAt + gain * step;
    }
    return gain;
  }

  function produce(s) {
    if (s.stamina < C.produceCost) return 'nostamina';
    const empty = [];
    s.board.forEach((v, i) => { if (v === null) empty.push(i); });
    if (!empty.length) return 'full'; // 柜台满了：禁止生产
    if (s.stamina >= C.staminaMax) s.staminaAt = Date.now();
    s.stamina -= C.produceCost;
    s.board[empty[Math.floor(Math.random() * empty.length)]] = 0;
    return 'ok';
  }

  function merge(s, from, to) {
    if (from === to) return false;
    const a = s.board[from], b = s.board[to];
    if (a === null || b === null || a !== b) return false;
    if (a >= C.items.length - 1) return false; // 已是最高级
    s.board[to] = a + 1;
    s.board[from] = null;
    return true;
  }

  function move(s, from, to) {
    if (s.board[from] === null || s.board[to] !== null) return false;
    s.board[to] = s.board[from];
    s.board[from] = null;
    return true;
  }

  // 柜台满时的处理：出售物品换金币
  function sell(s, i) {
    const v = s.board[i];
    if (v === null) return 0;
    const p = C.items[v].sellPrice;
    s.coins += p;
    s.board[i] = null;
    return p;
  }

  // 交付订单：从柜台拿走一个对应物品，得金币，刷新新订单
  function deliver(s, oi) {
    const o = s.orders[oi];
    const idx = s.board.indexOf(o.want);
    if (idx < 0) return false;
    s.board[idx] = null;
    s.coins += o.reward;
    s.orders[oi] = randOrder();
    return true;
  }

  function save(s) { try { localStorage.setItem(C.saveKey, JSON.stringify(s)); } catch (e) {} }

  function load() {
    try {
      const raw = localStorage.getItem(C.saveKey);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (s.version !== C.saveVersion || s.board.length !== N) return null;
      return s;
    } catch (e) { return null; }
  }

  window.Game = { newState, regen, produce, merge, move, sell, deliver, save, load };
})();
