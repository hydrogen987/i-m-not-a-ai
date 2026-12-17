(function () {
  "use strict";

  var VIEW_WIDTH = 480;
  var VIEW_HEIGHT = 156;
  var RENDER_SCALE = 2;
  var BAND_HEIGHT = 3;

  var LETTERS = "ACDEFHJKMNPRTUVWXY";
  var DIGITS = "23456789";
  var CHARACTERS = LETTERS + DIGITS;
  var DARK_INKS = ["#1b2430", "#263445", "#324257", "#203148"];
  var ACCENT_INKS = ["#2d55b5", "#2f63e9", "#253f78"];
  var MUTED_INKS = ["rgba(48, 62, 78, 0.78)", "rgba(58, 73, 89, 0.72)"];

  function randomInt(max) {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      var values = new Uint32Array(1);
      window.crypto.getRandomValues(values);
      return Math.floor((values[0] / 4294967296) * max);
    }

    return Math.floor(Math.random() * max);
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[randomInt(list.length)];
  }

  function makeCode() {
    var code;
    var hasLetter;
    var hasDigit;

    do {
      code = "";
      for (var index = 0; index < 4; index += 1) {
        code += CHARACTERS[randomInt(CHARACTERS.length)];
      }

      hasLetter = /[A-Z]/.test(code);
      hasDigit = /[0-9]/.test(code);
    } while (!hasLetter || !hasDigit);

    return code;
  }

  function drawBackdrop(ctx) {
    var background = ctx.createLinearGradient(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    background.addColorStop(0, "#f9f6ef");
    background.addColorStop(0.48, "#f5f2e9");
    background.addColorStop(1, "#f8f5ee");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    for (var blob = 0; blob < 3; blob += 1) {
      var x = randomBetween(30, VIEW_WIDTH - 30);
      var y = randomBetween(18, VIEW_HEIGHT - 18);
      var radius = randomBetween(32, 80);
      var glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, "rgba(47, 99, 233, 0.055)");
      glow.addColorStop(1, "rgba(47, 99, 233, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  function drawSpecks(ctx, count, minAlpha, maxAlpha) {
    for (var index = 0; index < count; index += 1) {
      var size = randomBetween(0.6, 1.8);
      var alpha = randomBetween(minAlpha, maxAlpha);
      ctx.fillStyle = "rgba(35, 48, 64, " + alpha.toFixed(3) + ")";
      ctx.fillRect(randomBetween(0, VIEW_WIDTH), randomBetween(0, VIEW_HEIGHT), size, size);
    }
  }

  function drawInterference(ctx, opacityBoost) {
    for (var line = 0; line < 4; line += 1) {
      ctx.beginPath();
      ctx.moveTo(-12, randomBetween(4, VIEW_HEIGHT - 4));
      ctx.bezierCurveTo(
        VIEW_WIDTH * 0.32,
        randomBetween(0, VIEW_HEIGHT),
        VIEW_WIDTH * 0.68,
        randomBetween(0, VIEW_HEIGHT),
        VIEW_WIDTH + 12,
        randomBetween(4, VIEW_HEIGHT - 4)
      );
      ctx.strokeStyle =
        line === 0
          ? "rgba(47, 99, 233, " + randomBetween(0.14, 0.24) + ")"
          : "rgba(42, 58, 78, " + randomBetween(0.12, 0.3) * opacityBoost + ")";
      ctx.lineWidth = randomBetween(0.7, 1.45);
      ctx.stroke();
    }

    for (var slash = 0; slash < 4; slash += 1) {
      var startX = randomBetween(0, VIEW_WIDTH);
      var startY = randomBetween(0, VIEW_HEIGHT);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX + randomBetween(12, 42), startY + randomBetween(-12, 12));
      ctx.strokeStyle = "rgba(255, 255, 255, " + randomBetween(0.2, 0.42) + ")";
      ctx.lineWidth = randomBetween(0.8, 1.8);
      ctx.stroke();
    }
  }

  function drawDecoys(ctx) {
    var count = 3 + randomInt(2);

    for (var index = 0; index < count; index += 1) {
      var character = CHARACTERS[randomInt(CHARACTERS.length)];
      var size = randomBetween(28, 58);

      ctx.save();
      ctx.globalAlpha = randomBetween(0.075, 0.16);
      ctx.translate(randomBetween(28, VIEW_WIDTH - 28), randomBetween(20, VIEW_HEIGHT - 20));
      ctx.rotate(randomBetween(-0.48, 0.48));
      ctx.font = (randomInt(2) === 0 ? 700 : 800) + " " + size + "px Archivo, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = randomInt(2) === 0 ? pick(DARK_INKS) : pick(ACCENT_INKS);
      ctx.fillText(character, 0, 0);
      ctx.restore();
    }
  }

  function drawErasure(ctx) {
    for (var index = 0; index < 7; index += 1) {
      var startX = randomBetween(12, VIEW_WIDTH - 46);
      var startY = randomBetween(28, VIEW_HEIGHT - 22);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(
        startX + randomBetween(10, 24),
        startY + randomBetween(-14, 14),
        startX + randomBetween(24, 42),
        startY + randomBetween(-16, 16),
        startX + randomBetween(36, 60),
        startY + randomBetween(-12, 12)
      );
      ctx.strokeStyle = "rgba(247, 244, 236, " + randomBetween(0.32, 0.66) + ")";
      ctx.lineWidth = randomBetween(1.5, 3.8);
      ctx.stroke();
    }
  }

  function drawWarpedCharacter(ctx, character, centerX, centerY, color, settings) {
    var phase = randomBetween(0, Math.PI * 2);
    var amplitude = randomBetween(5.4, 10);

    ctx.save();
    ctx.globalAlpha = randomBetween(0.14, 0.24);
    ctx.translate(centerX + randomBetween(2, 5), centerY + randomBetween(-3.5, 3.5));
    ctx.rotate(settings.angle * randomBetween(0.8, 1.2));
    ctx.transform(1, settings.verticalSkew, settings.skew, 1, 0, 0);
    ctx.scale(settings.scaleX, settings.scaleY);
    ctx.font = settings.weight + " " + settings.size + "px Archivo, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(character, 0, 0);
    ctx.restore();

    for (var bandY = 0; bandY < VIEW_HEIGHT; bandY += BAND_HEIGHT) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, bandY, VIEW_WIDTH, BAND_HEIGHT + 0.6);
      ctx.clip();

      var shift =
        Math.sin(bandY / 11 + phase) * amplitude +
        Math.sin(bandY / 34 + phase * 0.7) * 2.1;

      if (Math.random() < 0.19) {
        shift += randomBetween(-4.5, 4.5);
      }

      var verticalJitter = Math.random() < 0.15 ? randomBetween(-2.4, 2.4) : 0;
      var bandStretch = 1 + Math.sin(bandY / 17 + phase * 1.3) * 0.09;

      ctx.translate(centerX + shift, centerY + verticalJitter);
      ctx.rotate(settings.angle);
      ctx.transform(1, settings.verticalSkew, settings.skew, 1, 0, 0);
      ctx.scale(settings.scaleX * bandStretch, settings.scaleY);
      ctx.font = settings.weight + " " + settings.size + "px Archivo, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.fillText(character, 0, 0);
      ctx.restore();
    }
  }

  function drawCharacters(ctx, code) {
    var accentIndex = randomInt(4);
    var useAccent = randomInt(10) < 7;
    var mutedIndex = randomInt(4);
    var useMuted = randomInt(10) < 5;
    var slotWidth = 76;
    var firstCenter = VIEW_WIDTH / 2 - slotWidth * 1.5;

    code.split("").forEach(function (character, index) {
      var settings = {
        angle: randomBetween(-0.31, 0.31),
        skew: randomBetween(-0.32, 0.2),
        verticalSkew: randomBetween(-0.13, 0.13),
        scaleX: randomBetween(0.89, 1.16),
        scaleY: randomBetween(0.91, 1.12),
        size: randomBetween(60, 76),
        weight: randomInt(2) === 0 ? 700 : 800
      };

      var color =
        useAccent && index === accentIndex ? pick(ACCENT_INKS) : pick(DARK_INKS);

      if (useMuted && index === mutedIndex && index !== accentIndex) {
        color = pick(MUTED_INKS);
      }

      drawWarpedCharacter(
        ctx,
        character,
        firstCenter + index * slotWidth + randomBetween(-6, 6),
        VIEW_HEIGHT / 2 + randomBetween(-10, 10),
        color,
        settings
      );
    });
  }

  function drawForeground(ctx) {
    for (var line = 0; line < 3; line += 1) {
      ctx.beginPath();
      ctx.moveTo(-10, randomBetween(10, VIEW_HEIGHT - 10));
      ctx.bezierCurveTo(
        VIEW_WIDTH * 0.3,
        randomBetween(-8, VIEW_HEIGHT + 8),
        VIEW_WIDTH * 0.7,
        randomBetween(-8, VIEW_HEIGHT + 8),
        VIEW_WIDTH + 10,
        randomBetween(10, VIEW_HEIGHT - 10)
      );
      ctx.strokeStyle =
        line === 0
          ? "rgba(47, 99, 233, " + randomBetween(0.25, 0.38) + ")"
          : "rgba(30, 43, 58, " + randomBetween(0.21, 0.34) + ")";
      ctx.lineWidth = randomBetween(0.9, 2);
      ctx.stroke();
    }

    for (var scratch = 0; scratch < 4; scratch += 1) {
      var x = randomBetween(30, VIEW_WIDTH - 50);
      var y = randomBetween(36, VIEW_HEIGHT - 30);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + randomBetween(30, 64), y + randomBetween(-4, 4));
      ctx.strokeStyle = "rgba(39, 53, 68, " + randomBetween(0.18, 0.3) + ")";
      ctx.lineWidth = randomBetween(0.7, 1.5);
      ctx.stroke();
    }
  }

  function drawCaptcha(canvas, code) {
    canvas.width = VIEW_WIDTH * RENDER_SCALE;
    canvas.height = VIEW_HEIGHT * RENDER_SCALE;

    var ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);

    drawBackdrop(ctx);
    drawSpecks(ctx, 135, 0.05, 0.18);
    drawInterference(ctx, 0.9);
    drawDecoys(ctx);
    drawCharacters(ctx, code);
    drawErasure(ctx);
    drawSpecks(ctx, 54, 0.04, 0.14);
    drawInterference(ctx, 0.78);
    drawForeground(ctx);
  }

  function mount(root, api) {
    var template = document.getElementById("level-captcha-template");
    if (!template) return;

    root.replaceChildren(template.content.cloneNode(true));

    var canvas = root.querySelector("#captcha-canvas");
    var frame = root.querySelector("[data-captcha-frame]");
    var form = root.querySelector("[data-captcha-form]");
    var input = root.querySelector("#captcha-input");
    var submit = root.querySelector(".captcha-submit");
    var refresh = root.querySelector("[data-captcha-refresh]");
    var feedback = root.querySelector("[data-captcha-feedback]");

    var code = makeCode();
    var solved = false;

    drawCaptcha(canvas, code);
    feedback.textContent = "验证码已显示。";

    function announce(message) {
      feedback.textContent = message;
    }

    function updateSubmitState() {
      submit.disabled = solved || input.value.length !== 4;
    }

    function issueNewCode() {
      code = makeCode();
      drawCaptcha(canvas, code);
      input.value = "";
      input.removeAttribute("aria-invalid");
      updateSubmitState();
    }

    function shakeFrame() {
      frame.classList.remove("is-shaking");
      void frame.offsetWidth;
      frame.classList.add("is-shaking");
    }

    input.addEventListener("input", function () {
      var normalized = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);

      if (input.value !== normalized) {
        input.value = normalized;
      }

      input.removeAttribute("aria-invalid");
      announce("");

      updateSubmitState();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (solved || input.value.length !== 4) return;

      if (input.value.toUpperCase() === code) {
        solved = true;
        if (typeof api.complete === "function") api.complete();
        return;
      }

      issueNewCode();
      input.setAttribute("aria-invalid", "true");
      announce("验证码不对，已更换。");
      shakeFrame();
      input.focus({ preventScroll: true });
    });

    refresh.addEventListener("click", function () {
      if (solved) return;
      issueNewCode();
      announce("验证码已更换。");
      input.focus({ preventScroll: true });
    });

    frame.addEventListener("animationend", function () {
      frame.classList.remove("is-shaking");
    });

  }

  if (typeof window.registerNotAnAiLevel !== "function") {
    throw new Error("The level registry is missing.");
  }

  window.registerNotAnAiLevel({
    id: 1,
    key: "captcha",
    name: "字符验证",
    mount: mount
  });
})();
