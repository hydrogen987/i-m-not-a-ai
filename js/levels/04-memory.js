(function () {
  "use strict";

  // Visual memory: the player only needs to clear level 8 of this module.
  var FINAL_LEVEL = 8;
  var START_LIVES = 3;
  var MAX_MISTAKES = 3;

  // A short beat before the pattern appears, then 1.3s at level 1 up to 2.0s at level 8.
  var FIRST_PREPARE_MS = 1200;
  var NEXT_PREPARE_MS = 450;
  var RETRY_PREPARE_MS = 700;
  var RESTART_PREPARE_MS = 600;
  var SHOW_BASE_MS = 1300;
  var SHOW_STEP_MS = 100;
  var LEVEL_PAUSE_MS = 500;
  var RETRY_PAUSE_MS = 800;
  var RESTART_PAUSE_MS = 1400;

  function boardSizeForLevel(level) {
    if (level <= 2) return 3;
    if (level <= 5) return 4;
    return 5;
  }

  function tilesForLevel(level) {
    return level + 2;
  }

  function displayTimeForLevel(level) {
    return SHOW_BASE_MS + (level - 1) * SHOW_STEP_MS;
  }

  function choosePattern(totalCells, tileCount) {
    var pool = [];

    for (var index = 0; index < totalCells; index += 1) {
      pool.push(index);
    }

    for (var cursor = pool.length - 1; cursor > 0; cursor -= 1) {
      var swapIndex = Math.floor(Math.random() * (cursor + 1));
      var temporary = pool[cursor];
      pool[cursor] = pool[swapIndex];
      pool[swapIndex] = temporary;
    }

    return pool.slice(0, tileCount);
  }

  function mount(root, api) {
    var template = document.getElementById("level-memory-template");
    if (!template) return;

    root.replaceChildren(template.content.cloneNode(true));

    var title = root.querySelector("[data-level-title]");
    var grid = root.querySelector("[data-memory-grid]");
    var levelLabel = root.querySelector("[data-memory-level]");
    var prompt = root.querySelector("[data-memory-prompt]");
    var status = root.querySelector("[data-memory-status]");
    var livesBox = root.querySelector("[data-memory-lives]");
    var lifeNodes = Array.prototype.slice.call(root.querySelectorAll("[data-memory-life]"));

    var level = 1;
    var lives = START_LIVES;
    var phase = "idle";
    var pattern = [];
    var found = 0;
    var mistakes = 0;
    var timerId = 0;
    var cleanedUp = false;

    function announce(message) {
      status.textContent = message;
    }

    function setPhase(nextPhase) {
      phase = nextPhase;
      grid.dataset.phase = nextPhase;
    }

    function schedule(callback, delay) {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(function () {
        timerId = 0;
        if (cleanedUp) return;
        callback();
      }, delay);
    }

    function updateLevelLabel() {
      levelLabel.textContent = String(level);
    }

    function updateLives() {
      lifeNodes.forEach(function (node, index) {
        node.classList.toggle("is-lost", index >= lives);
      });
      livesBox.setAttribute("aria-label", "剩余 " + lives + " 条命");
    }

    function setPrompt(message) {
      prompt.textContent = message;
    }

    function setCellsDisabled(disabled) {
      Array.prototype.forEach.call(grid.children, function (cell) {
        cell.disabled = disabled;
      });
    }

    function buildGrid(size) {
      grid.style.setProperty("--memory-size", String(size));
      grid.setAttribute("aria-label", "视觉记忆方格，" + size + " 行 " + size + " 列");
      grid.replaceChildren();

      for (var index = 0; index < size * size; index += 1) {
        var row = Math.floor(index / size) + 1;
        var column = (index % size) + 1;
        var cell = document.createElement("button");

        cell.type = "button";
        cell.className = "memory-cell";
        cell.dataset.memoryCell = String(index);
        cell.setAttribute("aria-label", "第 " + row + " 行，第 " + column + " 列");
        cell.setAttribute("aria-pressed", "false");
        cell.disabled = true;
        grid.appendChild(cell);
      }
    }

    function beginLevel(nextLevel, prepareDelay) {
      var size = boardSizeForLevel(nextLevel);

      level = nextLevel;
      found = 0;
      mistakes = 0;
      pattern = choosePattern(size * size, tilesForLevel(nextLevel));

      updateLevelLabel();
      updateLives();
      buildGrid(size);
      setPrompt("Memorize the squares");
      setPhase("ready");

      if (title) title.focus({ preventScroll: true });
      announce("第 " + level + " 关。记住 " + pattern.length + " 个亮起的方格。");

      schedule(showPattern, prepareDelay);
    }

    function showPattern() {
      if (phase !== "ready") return;

      setPhase("show");
      Array.prototype.forEach.call(grid.children, function (cell, index) {
        if (pattern.indexOf(index) !== -1) {
          cell.classList.add("is-lit");
        }
      });

      announce("请记住亮起的方格。");
      schedule(hidePattern, displayTimeForLevel(level));
    }

    function hidePattern() {
      if (phase !== "show") return;

      Array.prototype.forEach.call(grid.children, function (cell) {
        cell.classList.remove("is-lit");
        cell.disabled = false;
      });

      setPhase("recall");
      setPrompt("Select the squares");
      announce("现在点击你记住的方格。");
    }

    function shakeGrid() {
      grid.classList.remove("is-shaking");
      void grid.offsetWidth;
      grid.classList.add("is-shaking");
    }

    function loseLife() {
      lives -= 1;
      updateLives();
      setPhase("life-lost");
      setCellsDisabled(true);
      shakeGrid();

      if (lives > 0) {
        setPrompt("Try again");
        announce("失去一条命，还剩 " + lives + " 条命。");
        schedule(function () {
          beginLevel(level, RETRY_PREPARE_MS);
        }, RETRY_PAUSE_MS);
        return;
      }

      setPrompt("Out of lives");
      announce("生命用完了，从第 1 关重新开始。");
      schedule(function () {
        lives = START_LIVES;
        beginLevel(1, RESTART_PREPARE_MS);
      }, RESTART_PAUSE_MS);
    }

    function clearLevel() {
      if (level === FINAL_LEVEL) {
        setPhase("done");
        announce("第 8 关通过。");
        if (typeof api.complete === "function") api.complete();
        return;
      }

      var nextLevel = level + 1;

      setPhase("between");
      setCellsDisabled(true);
      setPrompt("Level cleared");
      announce("第 " + level + " 关通过。");

      schedule(function () {
        beginLevel(nextLevel, NEXT_PREPARE_MS);
      }, LEVEL_PAUSE_MS);
    }

    function handleGridClick(event) {
      if (phase !== "recall") return;

      var cell = event.target.closest ? event.target.closest(".memory-cell") : null;
      if (!cell || cell.disabled) return;

      var index = Number(cell.dataset.memoryCell);

      if (pattern.indexOf(index) !== -1) {
        cell.classList.add("is-correct");
        cell.setAttribute("aria-pressed", "true");
        cell.disabled = true;
        found += 1;

        if (found === pattern.length) {
          clearLevel();
        }
        return;
      }

      cell.classList.add("is-wrong");
      cell.disabled = true;
      mistakes += 1;

      if (mistakes >= MAX_MISTAKES) {
        loseLife();
      } else {
        announce("这个方格不对。再试一次。");
      }
    }

    function cleanup() {
      cleanedUp = true;
      window.clearTimeout(timerId);
      timerId = 0;
      phase = "done";
      grid.dataset.phase = "done";
    }

    grid.addEventListener("click", handleGridClick);
    grid.addEventListener("animationend", function () {
      grid.classList.remove("is-shaking");
    });

    beginLevel(1, FIRST_PREPARE_MS);
    return cleanup;
  }

  if (typeof window.registerNotAnAiLevel !== "function") {
    throw new Error("The level registry is missing.");
  }

  window.registerNotAnAiLevel({
    id: 4,
    key: "visual-memory",
    name: "视觉记忆",
    mount: mount
  });
})();
