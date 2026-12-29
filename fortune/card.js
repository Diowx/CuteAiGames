// Cute Ai Story — 1080x1350 (4:5) Shareable PNG Fortune Tarot Card Renderer

window.CuteFortuneCard = (function () {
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

  function drawSparkle(ctx, x, y, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x + 2, y - 2, x + size, y);
    ctx.quadraticCurveTo(x + 2, y + 2, x, y + size);
    ctx.quadraticCurveTo(x - 2, y + 2, x - size, y);
    ctx.quadraticCurveTo(x - 2, y - 2, x, y - size);
    ctx.fill();
    ctx.restore();
  }

  function starsStr(n) {
    const full = Math.max(1, Math.min(5, n || 4));
    return "★".repeat(full) + "☆".repeat(5 - full);
  }

  async function renderFortuneCard(payload) {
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

    const card = payload.card;
    const rarity = payload.rarity;
    const isSSR = card.rarity === "SSR";
    const accent = isSSR ? "#D97706" : card.accent || "#7C3AED";
    const bgFrom = card.bgFrom || "#F5F3FF";
    const bgTo = card.bgTo || "#FCE7F3";

    // 1. Background gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    if (isSSR) {
      grad.addColorStop(0, "#FEF3C7");
      grad.addColorStop(0.5, "#FFFBEB");
      grad.addColorStop(1, "#FDE68A");
    } else {
      grad.addColorStop(0, bgFrom);
      grad.addColorStop(1, bgTo);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle polka dots
    ctx.fillStyle = isSSR ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.48)";
    for (let y = 36; y < H; y += 72) {
      for (let x = 36; x < W; x += 72) {
        ctx.beginPath();
        ctx.arc(x + ((y / 72) % 2 ? 36 : 0), y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Main storybook tarot frame
    ctx.save();
    ctx.shadowColor = isSSR ? "rgba(217, 119, 6, 0.25)" : "rgba(60, 40, 80, 0.14)";
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    roundRect(ctx, 52, 52, W - 104, H - 104, 48);
    ctx.fillStyle = isSSR ? "#FFFDF7" : "#FFFFFF";
    ctx.fill();
    ctx.restore();

    // Outer & Inner tarot ornamental border
    if (isSSR) {
      const goldGrad = ctx.createLinearGradient(52, 52, W - 52, H - 52);
      goldGrad.addColorStop(0, "#F59E0B");
      goldGrad.addColorStop(0.5, "#FCD34D");
      goldGrad.addColorStop(1, "#D97706");
      ctx.lineWidth = 10;
      ctx.strokeStyle = goldGrad;
      roundRect(ctx, 52, 52, W - 104, H - 104, 48);
      ctx.stroke();

      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
      roundRect(ctx, 72, 72, W - 144, H - 144, 36);
      ctx.stroke();
    } else {
      ctx.lineWidth = 6;
      ctx.strokeStyle = accent + "48";
      roundRect(ctx, 52, 52, W - 104, H - 104, 48);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = accent + "22";
      roundRect(ctx, 70, 70, W - 140, H - 140, 36);
      ctx.stroke();
    }

    // Corner sparkles
    const spCol = isSSR ? "rgba(245, 158, 11, 0.55)" : accent + "40";
    drawSparkle(ctx, 114, 240, 16, spCol);
    drawSparkle(ctx, 964, 232, 18, spCol);
    drawSparkle(ctx, 134, 578, 14, spCol);
    drawSparkle(ctx, 946, 564, 15, spCol);

    // 3. Load Logo + Portrait
    const [logoImg, charImg] = await Promise.all([
      loadImage("../assets/logo.png"),
      loadImage(card.image),
    ]);

    if (logoImg) {
      ctx.drawImage(logoImg, 88, 82, 106, 106);
    }

    // Rarity Pill (centered)
    ctx.font = "700 28px 'Kanit', sans-serif";
    const rW = Math.min(590, Math.max(380, ctx.measureText(rarity.label).width + 72));
    roundRect(ctx, (W - rW) / 2, 88, rW, 56, 28);
    if (isSSR) {
      const rg = ctx.createLinearGradient((W - rW) / 2, 88, (W + rW) / 2, 144);
      rg.addColorStop(0, "#F59E0B");
      rg.addColorStop(1, "#D97706");
      ctx.fillStyle = rg;
    } else {
      ctx.fillStyle = accent;
    }
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(rarity.label, W / 2, 117);

    // Date + optional nickname line
    const topSub = payload.playerName
      ? `สำหรับคุณ ${payload.playerName} • ${payload.dateLabel}`
      : `การ์ดดวงใจฟูประจำวัน • ${payload.dateLabel}`;
    ctx.fillStyle = "#64748B";
    ctx.font = "600 24px 'Kanit', 'Mali', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(topSub, W / 2, 174);

    // 4. Square Character Portrait (390x390)
    const pSize = 384;
    const px = (W - pSize) / 2;
    const py = 210;

    ctx.save();
    ctx.shadowColor = isSSR ? "rgba(245, 158, 11, 0.42)" : accent + "38";
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 14;
    roundRect(ctx, px - 12, py - 12, pSize + 24, pSize + 24, 46);
    ctx.fillStyle = isSSR ? "#FEF3C7" : "#FFFFFF";
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, px, py, pSize, pSize, 38);
    ctx.clip();
    if (charImg) {
      const scale = Math.max(pSize / charImg.width, pSize / charImg.height);
      const dw = charImg.width * scale;
      const dh = charImg.height * scale;
      ctx.drawImage(charImg, px + (pSize - dw) / 2, py + (pSize - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = accent + "22";
      ctx.fillRect(px, py, pSize, pSize);
    }
    ctx.restore();

    // Card number pill at bottom-right of portrait
    const noText = `No.${card.no}/18`;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.16)";
    ctx.shadowBlur = 14;
    roundRect(ctx, px + pSize - 134, py + pSize - 46, 146, 52, 26);
    ctx.fillStyle = "#1E293B";
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 24px 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(noText, px + pSize - 61, py + pSize - 19);

    // 5. Card Title & Character Pill
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#1E293B";
    ctx.font = "800 48px 'Kanit', 'Mali', sans-serif";
    ctx.fillText(`${card.emoji} ${card.title}`, W / 2, 660);

    // Headline pill
    ctx.font = "700 27px 'Mali', 'Kanit', sans-serif";
    const hText = card.headline;
    const hW = Math.min(890, ctx.measureText(hText).width + 64);
    roundRect(ctx, (W - hW) / 2, 680, hW, 56, 28);
    ctx.fillStyle = accent + "1A";
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.textBaseline = "middle";
    ctx.fillText(hText, W / 2, 708);

    // 6. 3 Lucky Meters Pills
    const meters = [
      { label: "💖 ความรัก", val: card.meters.love },
      { label: "💰 โชคลาภ", val: card.meters.luck },
      { label: "🌟 พลังใจ", val: card.meters.joy },
    ];
    const mW = 278;
    const mGap = 18;
    const totalMW = mW * 3 + mGap * 2;
    let mx = (W - totalMW) / 2;
    const my = 758;
    meters.forEach((m) => {
      roundRect(ctx, mx, my, mW, 54, 20);
      ctx.fillStyle = "#F8FAFC";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#E2E8F0";
      ctx.stroke();

      ctx.fillStyle = "#334155";
      ctx.font = "700 21px 'Kanit', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${m.label}  ${starsStr(m.val)}`, mx + mW / 2, my + 28);
      mx += mW + mGap;
    });

    // 7. Prophecy Message (up to 3 crisp Thai lines)
    ctx.fillStyle = "#334155";
    ctx.font = "500 28px 'Mali', 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const msgLines = wrapThaiText(ctx, card.message, 845).slice(0, 3);
    let cy = 834;
    msgLines.forEach((line) => {
      ctx.fillText(line, W / 2, cy);
      cy += 44;
    });

    // 8. Lucky Boosters Box (Color, Number, Healing Tip)
    const boxY = 988;
    const boxH = 206;
    roundRect(ctx, 102, boxY, W - 204, boxH, 28);
    ctx.fillStyle = isSSR ? "#FEF3C7" : bgFrom;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = isSSR ? "rgba(245, 158, 11, 0.45)" : accent + "33";
    ctx.stroke();

    // Row 1 inside box: Lucky Color + Lucky Number side-by-side
    // Left pill: Lucky Color
    roundRect(ctx, 126, boxY + 18, 480, 56, 20);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    // Color swatch dot
    ctx.beginPath();
    ctx.arc(162, boxY + 46, 13, 0, Math.PI * 2);
    ctx.fillStyle = card.luckyColorHex || accent;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.stroke();

    ctx.fillStyle = "#1E293B";
    ctx.font = "700 24px 'Kanit', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`สีนำโชค: ${card.luckyColor}`, 188, boxY + 47);

    // Right pill: Lucky Number
    roundRect(ctx, 622, boxY + 18, 332, 56, 20);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = "800 26px 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`🍀 เลขนำโชค: ${card.luckyNumber}`, 788, boxY + 47);

    // Row 2 inside box: Healing Tip
    ctx.fillStyle = accent;
    ctx.font = "700 23px 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("☕ กิจกรรมฮีลใจวันนี้", W / 2, boxY + 90);

    ctx.fillStyle = "#475569";
    ctx.font = "500 24px 'Mali', sans-serif";
    const tipLines = wrapThaiText(ctx, card.healingTip, 800).slice(0, 2);
    tipLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, boxY + 124 + idx * 34);
    });

    // 9. Footer branding
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 24px 'Kanit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("เปิดการ์ดดวงใจฟูฟรีได้ที่เพจ Facebook : Cute Ai Story ✨", W / 2, 1246);

    return canvas.toDataURL("image/png");
  }

  return { renderFortuneCard };
})();
