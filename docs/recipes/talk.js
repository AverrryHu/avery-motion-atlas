(function () {
  "use strict";

  const ink = "#22231e";
  const paper = "#f4f0e4";
  const accentDefault = "#f15a3d";
  const font = '"PingFang SC","Noto Sans CJK SC","Microsoft YaHei","Heiti SC",sans-serif';

  function between(value, start, end) {
    return Math.min(1, Math.max(0, (value - start) / (end - start)));
  }

  function easeOut(value) {
    return 1 - Math.pow(1 - value, 3);
  }

  function rule(ctx, x1, y1, x2, y2, color, weight) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function fitText(ctx, text, size, weight, available) {
    ctx.font = weight + " " + size + "px " + font;
    const width = ctx.measureText(text).width;
    if (width > available) ctx.font = weight + " " + Math.floor(size * available / width) + "px " + font;
  }

  // A fixed ink texture keeps paused and moving frames identical.
  let state = 31;
  function noise() {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  }
  const grain = Array.from({length: 420}, () => [noise() * 1280, noise() * 720, .5 + noise() * 1.5]);

  function drawStamp(ctx, left, t, accent) {
    ctx.save();
    ctx.translate(left, 0);
    // Two geometric cuts in a solid block echo the edit's pause.
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 530, 720);
    ctx.beginPath();
    ctx.rect(0, 0, 510, 720);
    ctx.clip();
    const settle = 1 - easeOut(between(t, 1.75, 2.12));
    ctx.translate(12 * settle, -32 * settle);
    ctx.fillStyle = ink;
    for (let i = 0; i < 2; i++) {
      const x = 48 + i * 115;
      ctx.beginPath();
      ctx.moveTo(x + 84, 174);
      ctx.lineTo(x + 155, 174);
      ctx.lineTo(x + 59, 548);
      ctx.lineTo(x - 12, 548);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(ctx, w, h, seconds, supplied) {
    const values = supplied || {};
    const setup = values.setup ?? "当信息太多时，";
    const word = values.word ?? "慢一点";
    const release = values.release ?? "给观众半拍时间，听清最后一个词。";
    const accent = /^#[0-9a-f]{6}$/i.test(values.accent || "") ? values.accent : accentDefault;
    const t = Math.max(0, Math.min(6, seconds || 0));
    const arrive = easeOut(between(t, 1.68, 1.97));
    const leave = between(t, 5.32, 5.87);
    const opened = arrive * (1 - leave);
    const band = 1215 - opened * 322;

    ctx.save();
    ctx.scale(w / 1280, h / 720);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "rgba(53,48,29,.085)";
    grain.forEach(([x, y, length]) => ctx.fillRect(x, y, length, .8));
    drawStamp(ctx, band, t, accent);

    // Keep the lead and follow-up on the same reading axis as the stressed word.
    ctx.textBaseline = "alphabetic";
    ctx.save();
    ctx.beginPath();
    ctx.rect(72, 0, 795, 720);
    ctx.clip();
    const setupEnd = easeOut(between(t, 0, .58));
    ctx.fillStyle = ink;
    ctx.globalAlpha = .66 + .34 * setupEnd;
    fitText(ctx, setup, 39, 600, 722);
    ctx.fillText(setup, 81, 164 + (1 - setupEnd) * 11);
    ctx.restore();

    rule(ctx, 82, 202, 819, 202, "#a7a89a", 1.5);
    const dash = 18 + 79 * easeOut(between(t, .45, 1.12)) * (1 - opened);
    rule(ctx, 82, 202, 82 + dash, 202, ink, 4);

    const baseY = 462;
    const displayWord = String(word);
    const lastCharIsPunctuation = /[。！？.!?，,：:；;]$/u.test(displayWord);
    ctx.save();
    ctx.beginPath();
    ctx.rect(70, 211, 784, 280);
    ctx.clip();
    if (t >= 1.68 && t < 5.88) {
      const y = baseY + (1 - arrive) * 135 - leave * 190;
      ctx.fillStyle = ink;
      fitText(ctx, displayWord, 218, 900, lastCharIsPunctuation ? 741 : 681);
      ctx.fillText(displayWord, 70, y);
      if (displayWord && !lastCharIsPunctuation) {
        const x = 84 + ctx.measureText(displayWord).width;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(x + 18, y - 10, 16, 0, 2 * Math.PI);
        ctx.fill();
      }
    } else if (t < 1.68) {
      // A short cursor settles into a complete visual pause before the word enters.
      const appear = easeOut(between(t, .05, .38));
      ctx.fillStyle = accent;
      ctx.fillRect(82, baseY - 8, 22 + 63 * appear, 8);
    }
    ctx.restore();

    const follow = easeOut(between(t, 2.70, 3.12)) * (1 - between(t, 5.1, 5.48));
    ctx.save();
    ctx.globalAlpha = follow;
    ctx.fillStyle = ink;
    fitText(ctx, release, 28, 500, 687);
    ctx.fillText(release, 111, 609 + (1 - follow) * 8);
    ctx.fillStyle = accent;
    ctx.fillRect(82, 587, 7, 26);
    ctx.restore();

    // A stable bottom rule gives the editor a clean cut point at the end.
    rule(ctx, 82, 657, 819, 657, "#a7a89a", 1.5);
    ctx.restore();
  }

  window.AveryRecipes = window.AveryRecipes || {};
  window.AveryRecipes["pause-type"] = {
    id: "pause-type",
    title: "重音留白",
    en: "Hold the Word",
    scenes: ["talk"],
    tags: ["口播重音", "动态排版", "留白"],
    duration: 6,
    poster: 3.18,
    summary: "先停半拍，再让整张画面只读一个重音。",
    idea: "把铺垫和结论分开听。前句留在左上角，空拍给观众预期，重音出现才放大字并推入色块。适合一句需要被听清的判断。",
    beats: [
      {at: 0, text: "铺垫句先到，短横线停在空白处。"},
      {at: 1.12, text: "留半秒空拍，让上一句落稳。"},
      {at: 1.68, text: "重音卡点出现，双划色块同时入场。"},
      {at: 2.7, text: "重音保持原位，下方补上一句解释。"},
      {at: 5.32, text: "收走大字和色块，留出切回真人的时间。"}
    ],
    keep: ["铺垫先于重音出现。", "重音的第一个字与大字入场对齐。", "重音入场后保留足够的静止时间。"],
    change: ["替换铺垫句、重音词和补充句。", "按品牌调整色块、句点和下方标记的统一强调色。", "配音节奏更慢时，可把空拍与停留一起拉长。"],
    prompt: "请用「重音留白」制作一张口播插卡。我会给你铺垫、重音和补充句。铺垫先在左上方出现，之后空半拍，让重音和色块在同一刻进入。重音停稳再出现补充句。最后收回大字，为切回人像留出空拍。按我实际口播的重音调整入场时刻，输出可编辑的版本。",
    fields: [
      {key: "setup", label: "铺垫句", type: "text", value: "当信息太多时，", max: 20},
      {key: "word", label: "重音词", type: "text", value: "慢一点", max: 8},
      {key: "release", label: "补充句", type: "text", value: "给观众半拍时间，听清最后一个词。", max: 28},
      {key: "accent", label: "强调色", type: "color", value: accentDefault}
    ],
    draw: draw
  };
})();
