// 所有可调参数都在这里，改这里不用改代码
window.GAME_CONFIG = {
  saveKey: 'merge-sweet:save',
  saveVersion: 1,
  boardSize: 5,            // 柜台 5x5
  staminaMax: 20,          // 体力上限
  staminaRegenSeconds: 10, // 每恢复 1 点体力需要的秒数
  produceCost: 1,          // 面粉机每次消耗体力
  customerCount: 3,        // 同时展示的顾客数
  startCoins: 0,
  // 物品链（至少 5 级）。sellPrice 是柜台满时出售的价格
  items: [
    { name: '面粉',     emoji: '🌾', sellPrice: 1 },
    { name: '面团',     emoji: '🥣', sellPrice: 3 },
    { name: '面包',     emoji: '🍞', sellPrice: 8 },
    { name: '蛋糕',     emoji: '🍰', sellPrice: 20 },
    { name: '婚礼蛋糕', emoji: '🎂', sellPrice: 50 }
  ],
  // 订单池：want 是物品等级(从 0 开始)，reward 是金币
  orders: [
    { want: 1, reward: 6 },
    { want: 2, reward: 15 },
    { want: 2, reward: 18 },
    { want: 3, reward: 40 },
    { want: 4, reward: 100 }
  ]
};
