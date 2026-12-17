(function () {
  "use strict";

  var game = window.NOT_AN_AI || { meta: {}, levels: [] };
  var levels = Array.isArray(game.levels) ? game.levels : [];
  var installedCount = String(levels.length).padStart(2, "0");
  var totalCount =
    game.meta && Number.isInteger(game.meta.totalLevels)
      ? String(game.meta.totalLevels).padStart(2, "0")
      : "??";

  var form = document.getElementById("verify-form");
  var checkbox = document.getElementById("human-check");
  var startButton = document.getElementById("start-button");
  var checkStatus = document.querySelector("[data-check-status]");
  var clock = document.getElementById("clock");

  var gameDialog = document.getElementById("journey");
  var gameStage = document.querySelector("[data-game-stage]");
  var gameResult = document.querySelector("[data-game-result]");
  var gameSequence = document.querySelector("[data-journey-sequence]");
  var resultTitle = document.getElementById("journey-done-title");
  var resultHeadline = document.querySelector("[data-result-headline]");
  var completedCount = document.querySelector("[data-completed-count]");

  var aboutDialog = document.getElementById("about-dialog");
  var aboutTitle = document.getElementById("about-title");

  var activeLevelCleanup = null;
  var currentLevelIndex = 0;
  var gameState = "idle";

  document.querySelectorAll("[data-installed-count]").forEach(function (node) {
    node.textContent = installedCount;
  });

  document.querySelectorAll("[data-total-levels]").forEach(function (node) {
    node.textContent = totalCount;
  });

  function padTime(value) {
    return String(value).padStart(2, "0");
  }

  function updateClock() {
    if (!clock) return;
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Asia/Shanghai"
      }).formatToParts(new Date());
      var values = {};

      parts.forEach(function (part) {
        values[part.type] = part.value;
      });

      clock.textContent =
        (values.hour || "00") + ":" + (values.minute || "00") + ":" + (values.second || "00");
    } catch (error) {
      var now = new Date();
      clock.textContent = padTime(now.getHours()) + ":" + padTime(now.getMinutes()) + ":" + padTime(now.getSeconds());
    }
  }

  updateClock();
  window.setInterval(updateClock, 1000);

  function setCheckedState() {
    var checked = checkbox.checked;
    var consent = checkbox.closest(".consent");
    var card = document.querySelector(".verify-card");

    consent.classList.toggle("is-checked", checked);
    card.classList.toggle("is-checked", checked);
    startButton.disabled = !checked;
    checkStatus.textContent = checked ? "CONFIRMED" : "UNVERIFIED";
  }

  checkbox.addEventListener("change", setCheckedState);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!checkbox.checked) return;
    openGame();
  });

  function cleanupLevel() {
    if (typeof activeLevelCleanup === "function") {
      activeLevelCleanup();
    }
    activeLevelCleanup = null;
  }

  function chineseLevelNumber(number) {
    var numerals = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
    if (number >= 1 && number <= 10) return numerals[number - 1];
    return String(number);
  }

  function renderLevel(index) {
    var level = levels[index];

    cleanupLevel();

    if (!level) {
      showNoLevels();
      return;
    }

    currentLevelIndex = index;
    gameState = "playing";
    gameDialog.dataset.state = "playing";
    gameResult.hidden = true;
    gameStage.hidden = false;
    gameStage.replaceChildren();
    gameStage.dataset.instant = index > 0 ? "true" : "false";
    gameSequence.textContent = "LEVEL " + padTime(index + 1) + " / " + padTime(levels.length);

    activeLevelCleanup =
      level.mount(gameStage, {
        index: index,
        total: levels.length,
        complete: function () {
          completeLevel(index);
        }
      }) || null;

    window.requestAnimationFrame(function () {
      if (!gameDialog.open) return;
      var title = gameStage.querySelector("[data-level-title]");
      if (title) title.focus({ preventScroll: true });
    });
  }

  function completeLevel(index) {
    if (gameState !== "playing" || index !== currentLevelIndex) return;

    cleanupLevel();
    gameState = "transition";

    if (currentLevelIndex < levels.length - 1) {
      renderLevel(currentLevelIndex + 1);
      return;
    }

    showGameResult();
  }

  function showGameResult() {
    cleanupLevel();
    gameState = "complete";
    gameDialog.dataset.state = "complete";
    gameStage.hidden = true;
    gameStage.replaceChildren();
    gameResult.hidden = false;
    gameSequence.textContent = "LEVEL " + padTime(levels.length) + " / COMPLETE";

    if (completedCount) {
      completedCount.textContent = padTime(Math.max(1, levels.length));
    }

    if (resultHeadline) {
      resultHeadline.textContent = "第" + chineseLevelNumber(levels.length) + "关通过。";
    }

    window.requestAnimationFrame(function () {
      if (gameDialog.open) resultTitle.focus({ preventScroll: true });
    });
  }

  function showNoLevels() {
    gameState = "empty";
    gameDialog.dataset.state = "empty";
    gameStage.hidden = false;
    gameResult.hidden = true;
    gameStage.innerHTML =
      '<div class="level-card level-card--empty"><div class="level-card__body"><p class="card-kicker">NO CHALLENGE INSTALLED</p><h2 data-level-title tabindex="-1">关卡还没有安装。</h2><p class="level-intro">下一关还在制作中。</p></div></div>';
    gameSequence.textContent = "NO LEVELS INSTALLED";
    window.requestAnimationFrame(function () {
      if (!gameDialog.open) return;
      var title = gameStage.querySelector("[data-level-title]");
      if (title) title.focus({ preventScroll: true });
    });
  }

  function openGame() {
    if (!gameDialog.open) {
      document.body.classList.add("is-locked");
      gameDialog.showModal();
      gameDialog.focus({ preventScroll: true });
    }

    renderLevel(0);
  }

  function closeGame() {
    if (gameDialog.open) gameDialog.close();
  }

  function syncBodyLock() {
    document.body.classList.toggle("is-locked", gameDialog.open || aboutDialog.open);
  }

  document.querySelectorAll("[data-close-journey]").forEach(function (button) {
    button.addEventListener("click", closeGame);
  });

  document.querySelectorAll("[data-replay]").forEach(function (button) {
    button.addEventListener("click", function () {
      renderLevel(0);
    });
  });

  gameDialog.addEventListener("close", function () {
    cleanupLevel();
    gameState = "idle";
    gameDialog.dataset.state = "idle";
    gameStage.replaceChildren();
    syncBodyLock();
    startButton.focus({ preventScroll: true });
  });

  function openAbout() {
    if (aboutDialog.open) return;
    aboutDialog.showModal();
    syncBodyLock();
    aboutTitle.focus({ preventScroll: true });
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest ? event.target.closest("[data-open-about]") : null;
    if (!trigger) return;
    event.preventDefault();
    openAbout();
  });

  document.querySelectorAll("[data-close-about]").forEach(function (button) {
    button.addEventListener("click", function () {
      aboutDialog.close();
    });
  });

  aboutDialog.addEventListener("close", syncBodyLock);

  aboutDialog.addEventListener("click", function (event) {
    if (event.target !== aboutDialog) return;

    var bounds = aboutDialog.getBoundingClientRect();
    var inside =
      event.clientX >= bounds.left &&
      event.clientX <= bounds.right &&
      event.clientY >= bounds.top &&
      event.clientY <= bounds.bottom;

    if (!inside) aboutDialog.close();
  });
})();
