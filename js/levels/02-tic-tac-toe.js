(function () {
  "use strict";

  var HUMAN = "X";
  var AI = "O";
  var MERCY_AFTER_FAILURES = 3;
  var AI_MOVE_DELAY = 380;
  var WIN_COMPLETE_DELAY = 850;
  var ROUND_RESET_DELAY = 1000;

  var WIN_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  var CELL_LABELS = [
    "左上角",
    "上方中间",
    "右上角",
    "左侧中间",
    "中间",
    "右侧中间",
    "左下角",
    "下方中间",
    "右下角"
  ];

  function findWinningLine(board, mark) {
    for (var index = 0; index < WIN_LINES.length; index += 1) {
      var line = WIN_LINES[index];

      if (board[line[0]] === mark && board[line[1]] === mark && board[line[2]] === mark) {
        return line;
      }
    }

    return null;
  }

  function getEmptyCells(board) {
    var empty = [];

    for (var index = 0; index < board.length; index += 1) {
      if (!board[index]) empty.push(index);
    }

    return empty;
  }

  function isBoardFull(board) {
    return getEmptyCells(board).length === 0;
  }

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

  function countWinningMoves(board, mark) {
    var count = 0;
    var empty = getEmptyCells(board);

    for (var index = 0; index < empty.length; index += 1) {
      var cell = empty[index];
      board[cell] = mark;

      if (findWinningLine(board, mark)) count += 1;

      board[cell] = "";
    }

    return count;
  }

  function minimax(board, turn, depth) {
    if (findWinningLine(board, AI)) return 10 - depth;
    if (findWinningLine(board, HUMAN)) return depth - 10;
    if (isBoardFull(board)) return 0;

    var empty = getEmptyCells(board);
    var best;

    if (turn === AI) {
      best = -Infinity;

      for (var index = 0; index < empty.length; index += 1) {
        var cell = empty[index];
        board[cell] = AI;
        best = Math.max(best, minimax(board, HUMAN, depth + 1));
        board[cell] = "";
      }
    } else {
      best = Infinity;

      for (var otherIndex = 0; otherIndex < empty.length; otherIndex += 1) {
        var otherCell = empty[otherIndex];
        board[otherCell] = HUMAN;
        best = Math.min(best, minimax(board, AI, depth + 1));
        board[otherCell] = "";
      }
    }

    return best;
  }

  function chooseNormalMove(board) {
    var empty = shuffled(getEmptyCells(board));
    var bestScore = -Infinity;
    var bestMove = empty[0];

    for (var index = 0; index < empty.length; index += 1) {
      var cell = empty[index];

      board[cell] = AI;
      var score = minimax(board, HUMAN, 1);
      board[cell] = "";

      if (score > bestScore) {
        bestScore = score;
        bestMove = cell;
      }
    }

    return bestMove;
  }

  function scoreMercyMove(board, index) {
    board[index] = AI;

    var aiWouldWin = Boolean(findWinningLine(board, AI));
    var immediateHumanWins = countWinningMoves(board, HUMAN);
    var score;

    if (aiWouldWin) {
      // Mercy mode avoids taking its own win whenever another move exists.
      score = -1000000;
    } else if (immediateHumanWins > 0) {
      // Hand the player one or more immediate winning moves.
      score = 100000 + immediateHumanWins * 1000;
    } else {
      // If there is no immediate win to offer, leave future chances open.
      score = 0;
      var empty = getEmptyCells(board);

      for (var moveIndex = 0; moveIndex < empty.length; moveIndex += 1) {
        var humanCell = empty[moveIndex];
        board[humanCell] = HUMAN;
        score += countWinningMoves(board, HUMAN) * 10;
        board[humanCell] = "";
      }
    }

    board[index] = "";
    return score;
  }

  function chooseMercyMove(board) {
    var empty = shuffled(getEmptyCells(board));
    var bestMove = empty[0];
    var bestScore = -Infinity;

    for (var index = 0; index < empty.length; index += 1) {
      var cell = empty[index];
      var score = scoreMercyMove(board, cell);

      if (score > bestScore) {
        bestScore = score;
        bestMove = cell;
      }
    }

    return bestMove;
  }

  function mount(root, api) {
    var template = document.getElementById("level-tic-tac-toe-template");
    if (!template) return;

    root.replaceChildren(template.content.cloneNode(true));

    var boardElement = root.querySelector(".ttt-board");
    var cells = Array.prototype.slice.call(root.querySelectorAll("[data-ttt-cell]"));
    var statusElement = root.querySelector("[data-ttt-status]");

    var board = ["", "", "", "", "", "", "", "", ""];
    var failures = 0;
    var gameOver = true;
    var aiThinking = false;
    var winningLine = null;
    var aiTimer = 0;
    var completeTimer = 0;
    var resetTimer = 0;
    var destroyed = false;
    var keyboardTurn = false;

    function isMercy() {
      return failures >= MERCY_AFTER_FAILURES;
    }

    function announce(message) {
      statusElement.textContent = message;
    }

    function syncBoard() {
      cells.forEach(function (cell, index) {
        var mark = board[index];

        if (cell.textContent !== mark) {
          cell.textContent = mark;
        }

        if (mark) {
          if (cell.dataset.mark !== mark) {
            cell.dataset.mark = mark;
          }
        } else if (cell.hasAttribute("data-mark")) {
          cell.removeAttribute("data-mark");
        }

        cell.classList.toggle(
          "is-win-x",
          Boolean(winningLine) && mark === HUMAN && winningLine.indexOf(index) !== -1
        );
        cell.classList.toggle(
          "is-win-o",
          Boolean(winningLine) && mark === AI && winningLine.indexOf(index) !== -1
        );

        cell.disabled = gameOver || aiThinking || Boolean(mark);
        cell.setAttribute("aria-label", CELL_LABELS[index] + "，" + (mark || "空"));
      });
    }

    function focusNextEmptyCell() {
      for (var index = 0; index < cells.length; index += 1) {
        if (!cells[index].disabled) {
          cells[index].focus({ preventScroll: true });
          return;
        }
      }
    }

    function startRound(options) {
      if (aiTimer) {
        window.clearTimeout(aiTimer);
        aiTimer = 0;
      }

      if (completeTimer) {
        window.clearTimeout(completeTimer);
        completeTimer = 0;
      }

      if (resetTimer) {
        window.clearTimeout(resetTimer);
        resetTimer = 0;
      }

      board = ["", "", "", "", "", "", "", "", ""];
      winningLine = null;
      gameOver = false;
      aiThinking = false;

      announce("轮到你落子。");
      syncBoard();

      if (options && options.focusCell) {
        cells[4].focus({ preventScroll: true });
      }
    }

    function endRound(winner) {
      gameOver = true;
      aiThinking = false;

      if (aiTimer) {
        window.clearTimeout(aiTimer);
        aiTimer = 0;
      }

      if (winner === HUMAN) {
        syncBoard();
        announce("你赢了。");

        completeTimer = window.setTimeout(function () {
          completeTimer = 0;
          if (!destroyed && typeof api.complete === "function") api.complete();
        }, WIN_COMPLETE_DELAY);
        return;
      }

      failures += 1;
      syncBoard();
      announce(winner === AI ? "AI 赢得了这一局。" : "平局。");

      resetTimer = window.setTimeout(function () {
        resetTimer = 0;
        if (!destroyed) startRound({ focusCell: keyboardTurn });
      }, ROUND_RESET_DELAY);
    }

    function handlePlayerMove(index) {
      if (gameOver || aiThinking || board[index]) return;

      board[index] = HUMAN;

      var humanLine = findWinningLine(board, HUMAN);
      if (humanLine) {
        winningLine = humanLine;
        endRound(HUMAN);
        return;
      }

      if (isBoardFull(board)) {
        endRound("draw");
        return;
      }

      aiThinking = true;
      announce("AI 正在落子。");
      syncBoard();

      aiTimer = window.setTimeout(function () {
        aiTimer = 0;
        if (destroyed || gameOver) return;

        var move = isMercy() ? chooseMercyMove(board) : chooseNormalMove(board);
        aiThinking = false;

        if (move < 0) {
          endRound("draw");
          return;
        }

        board[move] = AI;

        var aiLine = findWinningLine(board, AI);
        if (aiLine) {
          winningLine = aiLine;
          endRound(AI);
          return;
        }

        if (isBoardFull(board)) {
          endRound("draw");
          return;
        }

        announce("轮到你落子。");
        syncBoard();

        if (keyboardTurn) focusNextEmptyCell();
      }, AI_MOVE_DELAY);
    }

    cells.forEach(function (cell, index) {
      cell.addEventListener("click", function () {
        handlePlayerMove(index);
      });
    });

    boardElement.addEventListener("pointerdown", function () {
      keyboardTurn = false;
    });

    boardElement.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        keyboardTurn = true;
      }
    });

    startRound();

    return function cleanup() {
      destroyed = true;

      if (aiTimer) {
        window.clearTimeout(aiTimer);
        aiTimer = 0;
      }

      if (completeTimer) {
        window.clearTimeout(completeTimer);
        completeTimer = 0;
      }

      if (resetTimer) {
        window.clearTimeout(resetTimer);
        resetTimer = 0;
      }
    };
  }

  if (typeof window.registerNotAnAiLevel !== "function") {
    throw new Error("The level registry is missing.");
  }

  window.registerNotAnAiLevel({
    id: 2,
    key: "tic-tac-toe",
    name: "井字棋",
    mount: mount
  });
})();
