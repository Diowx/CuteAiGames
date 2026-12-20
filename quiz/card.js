// Cute Ai Story — 1080x1350 (4:5) Shareable PNG Result Card Renderer

window.CuteCardGenerator = (function () {
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Thai-friendly text wrapper using Intl.Segmenter when available
  function wrapThaiText(ctx, text, maxWidth) {
    let tokens;
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter("th", { granularity: "word" });
      tokens = Array.from(seg.segment(text), (s) => s.segment);
    } else {
      tokens = text.split(/(\s+)/);
    }
    const lines = [];
    let current = "";
    for (const token of tokens) {
      const test = current + token;
      if (ctx.measureText(test).width > maxWidth && current.trim().length > 0) {
        lines.push(current.trim());
        current = token.trimStart();
      } else {
        current = test;
      }
    }
    if (current.trim()) lines.push(current.trim());
    return lines;
  }

  function drawSparkles(ctx, w, h, accent) {
    const spots = [
      [110, 190, 14], [960, 210, 18], [920, 560, 12],
      [130, 620, 16], [170, 1180, 12], [930, 1160, 16],
    ];
    ctx.save();
    for (const [x, y, size] of spots) {
      ctx.fillStyle = accent + "33";
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.quadraticCurveTo(x + 2, y - 2, x + size, y);
      ctx.quadraticCurveTo(x + 2, y + 2, x, y + size);
      ctx.quadraticCurveTo(x - 2, y + 2, x - size, y);
      ctx.quadraticCurveTo(x - 2, y - 2, x, y - size);
      ctx.fill();
    }
    ctx.restore();
  }

  async function renderResultCard(payload) {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (_) {}
    }

    const W = 1080;
    const H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const accent = payload.accent || "#F97316";
    const bgFrom = payload.bgFrom || "#FFF7ED";
    const bgTo = payload.bgTo || "#FCE7F3";

    // 1. Background gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, bgFrom);
    grad.addColorStop(1, bgTo);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle polka dots
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    for (let y = 40; y < H; y += 72) {
      for (let x = 40; x < W; x += 72) {
        ctx.beginPath();
        ctx.arc(x + ((y / 72) % 2 ? 36 : 0), y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawSparkles(ctx, W, H, accent);

    // 2. Main white storybook card frame
    ctx.save();
    ctx.shadowColor = "rgba(60, 40, 20, 0.12)";
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 18;
    roundRect(ctx, 56, 56, W - 112, H - 112, 48);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    ctx.lineWidth = 6;
    ctx.strokeStyle = accent + "40";
    roundRect(ctx, 56, 56, W - 112, H - 112, 48);
    ctx.stroke();

    // 3. Top Header (Logo + Quiz Pill)
    const [logoImg, charImg] = await Promise.all([
      loadImage("../assets/logo.png"),
      loadImage(payload.image),
    ]);

    if (logoImg) {
      ctx.drawImage(logoImg, 96, 86, 118, 118);
    }

    // Header pill (centered visually across card)
    roundRect(ctx, 250, 108, 580, 74, 37);
    ctx.fillStyle = accent + "18";
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = "700 32px 'Kanit', 'Mali', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(payload.headerLabel || "Cute Ai Story • ผลลัพธ์ของคุณ", 540, 145);

    // 4. Portrait Frame (Centered Square 440x440)
    const pSize = 430;
    const px = (W - pSize) / 2;
    const py = 224;

    ctx.save();
    ctx.shadowColor = accent + "38";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 14;
    roundRect(ctx, px - 12, py - 12, pSize + 24, pSize + 24, 48);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, px, py, pSize, pSize, 40);
    ctx.clip();
    if (charImg) {
      // Cover fit
      const scale = Math.max(pSize / charImg.width, pSize / charImg.height);
      const dw = charImg.width * scale;
      const dh = charImg.height * scale;
      ctx.drawImage(charImg, px + (pSize - dw) / 2, py + (pSize - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = accent + "22";
      ctx.fillRect(px, py, pSize, pSize);
      ctx.font = "160px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(payload.emoji || "✨", W / 2, py + pSize / 2);
    }
    ctx.restore();

    // Score bubble overlay for Mode B
    if (payload.scoreText) {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.18)";
      ctx.shadowBlur = 20;
      roundRect(ctx, px + pSize - 178, py + pSize - 76, 198, 86, 43);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 44px 'Kanit', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(payload.scoreText, px + pSize - 79, py + pSize - 31);
    }

    // 5. Title & Badge
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#1E293B";
    ctx.font = "800 54px 'Kanit', 'Mali', sans-serif";
    ctx.fillText(`${payload.emoji || ""} ${payload.title}`, W / 2, 744);

    // Subtitle pill (extra vertical breathing room for Thai descenders)
    ctx.font = "700 30px 'Mali', 'Kanit', sans-serif";
    const subW = Math.min(840, ctx.measureText(payload.badge).width + 76);
    roundRect(ctx, (W - subW) / 2, 766, subW, 64, 32);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "middle";
    ctx.fillText(payload.badge, W / 2, 796);

    // 6. Trait Pills (Mode A) or Highlight Bar
    let cursorY = 864;
    if (payload.traits && payload.traits.length) {
      ctx.font = "600 26px 'Mali', sans-serif";
      const gap = 16;
      const widths = payload.traits.map((t) => ctx.measureText("#" + t).width + 36);
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
      let sx = (W - totalW) / 2;
      payload.traits.forEach((t, i) => {
        roundRect(ctx, sx, cursorY, widths[i], 48, 24);
        ctx.fillStyle = accent + "1A";
        ctx.fill();
        ctx.fillStyle = "#334155";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("#" + t, sx + widths[i] / 2, cursorY + 25);
        sx += widths[i] + gap;
      });
      cursorY += 76;
    } else {
      cursorY += 16;
    }

    // 7. Description text
    ctx.fillStyle = "#334155";
    ctx.font = "500 31px 'Mali', 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const descLines = wrapThaiText(ctx, payload.desc, 840).slice(0, 3);
    descLines.forEach((line) => {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += 46;
    });

    // 8. Fact / Best Match Box
    const boxY = Math.max(cursorY + 18, 1068);
    const boxH = 128;
    roundRect(ctx, 104, boxY, W - 208, boxH, 26);
    ctx.fillStyle = bgFrom;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent + "33";
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = "700 25px 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(payload.boxHeading || "✨ เกร็ดน่ารัก & คู่ซี้ของคุณ", W / 2, boxY + 16);

    ctx.fillStyle = "#475569";
    ctx.font = "500 24px 'Mali', sans-serif";
    const boxLines = wrapThaiText(ctx, payload.boxBody, 810).slice(0, 2);
    boxLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, boxY + 52 + idx * 34);
    });

    // 9. Footer branding
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 25px 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("มาลองเล่นฟรีได้ที่เพจ Facebook : Cute Ai Story ✨", W / 2, 1248);

    return canvas.toDataURL("image/png");
  }

  return { renderResultCard };
})();
