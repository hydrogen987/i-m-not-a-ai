/**
 * 游戏配置与关卡登记处。
 *
 * 每个关卡单独放在 js/levels/ 下，并通过 registerNotAnAiLevel 注册：
 * {
 *   id: 1,
 *   key: "captcha",
 *   name: "字符验证",
 *   mount: function (root, api) {
 *     // 渲染关卡；调用 api.complete() 表示通关
 *     // 需要清理的计时器可以 return function () { ... }
 *   }
 * }
 */
window.NOT_AN_AI = {
  meta: {
    version: "0.6.2-level-05",
    totalLevels: null
  },
  levels: []
};

window.registerNotAnAiLevel = function (level) {
  if (!level || typeof level.mount !== "function") {
    throw new Error("A level needs an id and a mount() function.");
  }

  window.NOT_AN_AI.levels.push(level);
};
