(function () {
  "use strict";

  // The initial order matches the reference screenshot.
  var INITIAL_ORDER = [
    "tomatoes",
    "carrots",
    "onions",
    "bananas",
    "grapes",
    "corn",
    "avocado",
    "potato-toy",
    "eggplant"
  ];

  // These are the four images that are already selected in the reference screenshot.
  var CORRECT_KEYS = {
    carrots: true,
    onions: true,
    "potato-toy": true,
    eggplant: true
  };

  var IMAGE_BASE = "assets/veg/";

  function shuffled(list) {
    var copy = list.slice();

    for (var index = copy.length - 1; index > 0; index -= 1) {
      var swapIndex = Math.floor(Math.random() * (index + 1));
      var temp = copy[index];
      copy[index] = copy[swapIndex];
      copy[swapIndex] = temp;
    }

    return copy;
  }

  function newOrder(previous) {
    var previousKey = previous.join("|");
    var order = shuffled(INITIAL_ORDER);

    while (order.join("|") === previousKey) {
      order = shuffled(INITIAL_ORDER);
    }

    return order;
  }

  function createCheck() {
    var check = document.createElement("span");
    check.className = "veg-check";
    check.setAttribute("aria-hidden", "true");
    check.innerHTML =
      '<svg viewBox="0 0 20 20" focusable="false"><path d="M4.2 10.4 8.2 14.3 15.8 5.8" /></svg>';
    return check;
  }

  function createTile(key, position) {
    var tile = document.createElement("button");
    tile.className = "veg-tile";
    tile.type = "button";
    tile.dataset.vegKey = key;
    tile.setAttribute("aria-pressed", "false");
    tile.setAttribute("aria-label", "第 " + (position + 1) + " 张图片");

    var image = document.createElement("img");
    image.src = IMAGE_BASE + key + ".webp";
    image.alt = "";
    image.width = 320;
    image.height = 320;
    image.draggable = false;

    tile.appendChild(image);
    tile.appendChild(createCheck());
    return tile;
  }

  function mount(root, api) {
    var template = document.getElementById("level-vegetable-template");
    if (!template) return;

    root.replaceChildren(template.content.cloneNode(true));

    var grid = root.querySelector("[data-veg-grid]");
    var refreshButton = root.querySelector("[data-veg-refresh]");
    var verifyButton = root.querySelector("[data-veg-verify]");
    var statusElement = root.querySelector("[data-veg-status]");

    var order = INITIAL_ORDER.slice();
    var selected = {};
    var selectedCount = 0;
    var locked = false;

    function announce(message) {
      statusElement.textContent = message;
    }

    function updateVerifyState() {
      verifyButton.disabled = locked || selectedCount === 0;
    }

    function renderGrid() {
      grid.replaceChildren();

      order.forEach(function (key, position) {
        grid.appendChild(createTile(key, position));
      });
    }

    function clearSelection() {
      selected = {};
      selectedCount = 0;

      Array.prototype.forEach.call(grid.querySelectorAll(".veg-tile"), function (tile) {
        tile.setAttribute("aria-pressed", "false");
      });

      updateVerifyState();
    }

    function isCorrect() {
      if (selectedCount !== Object.keys(CORRECT_KEYS).length) return false;

      for (var key in CORRECT_KEYS) {
        if (!selected[key]) return false;
      }

      return true;
    }

    function shakeGrid() {
      grid.classList.remove("is-shaking");
      void grid.offsetWidth;
      grid.classList.add("is-shaking");
    }

    function resetPuzzle(shuffle) {
      if (shuffle) {
        order = newOrder(order);
        renderGrid();
      }
      clearSelection();
    }

    grid.addEventListener("click", function (event) {
      var tile = event.target.closest ? event.target.closest(".veg-tile") : null;
      if (!tile || locked) return;

      var key = tile.dataset.vegKey;

      if (selected[key]) {
        delete selected[key];
        selectedCount -= 1;
        tile.setAttribute("aria-pressed", "false");
      } else {
        selected[key] = true;
        selectedCount += 1;
        tile.setAttribute("aria-pressed", "true");
      }

      updateVerifyState();
    });

    grid.addEventListener("animationend", function () {
      grid.classList.remove("is-shaking");
    });

    refreshButton.addEventListener("click", function () {
      if (locked) return;
      resetPuzzle(true);
      announce("图片顺序已打乱。");
    });

    verifyButton.addEventListener("click", function () {
      if (locked || selectedCount === 0) return;

      if (isCorrect()) {
        locked = true;
        if (typeof api.complete === "function") api.complete();
        return;
      }

      resetPuzzle(true);
      shakeGrid();
      announce("选择不正确，图片顺序已打乱。");
    });

    renderGrid();
    clearSelection();
    announce("请选择所有含蔬菜的图片。");
  }

  if (typeof window.registerNotAnAiLevel !== "function") {
    throw new Error("The level registry is missing.");
  }

  window.registerNotAnAiLevel({
    id: 3,
    key: "vegetable",
    name: "蔬菜图片",
    mount: mount
  });
})();
