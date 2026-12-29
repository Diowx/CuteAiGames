// Cute Ai Story — Daily Heartwarming Fortune Tarot Game Logic

(function () {
  const DATA = window.CUTE_FORTUNE_DATA;
  const SOUND = window.cuteSound;
  const CARD = window.CuteFortuneCard;
  const track = (name, params) => {
    if (typeof window.cuteTrack === "function") window.cuteTrack(name, params);
  };

  const STORAGE_COLLECTION = "cuteai_fortune_unlocked_v1";
  const STORAGE_NAME = "cuteai_fortune_name_v1";

  const state = {
    drawing: false,
    currentCard: null,
    lastCardId: null,
    unlocked: loadUnlocked(),
    dateLabel: formatThaiDate(new Date()),
  };

  const $ = (id) => document.getElementById(id);

  function formatThaiDate(d) {
    const days = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
    const months = [
      "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
      "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
    ];
    const beYear = d.getFullYear() + 543;
    return `วัน${days[d.getDay()]}ที่ ${d.getDate()} ${months[d.getMonth()]} ${beYear}`;
  }

  function loadUnlocked() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_COLLECTION) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function saveUnlocked(cardId) {
    if (!state.unlocked.includes(cardId)) {
      state.unlocked.push(cardId);
      try {
        localStorage.setItem(STORAGE_COLLECTION, JSON.stringify(state.unlocked));
      } catch (_) {}
      return true; // newly unlocked
    }
    return false;
  }

  function getPlayerName() {
    const val = ($("playerNameInput").value || "").trim();
    try {
      localStorage.setItem(STORAGE_NAME, val);
    } catch (_) {}
    return val;
  }

  function loadSavedName() {
    try {
      const saved = localStorage.getItem(STORAGE_NAME);
      if (saved) $("playerNameInput").value = saved;
    } catch (_) {}
  }

  function showScreen(name) {
    $("screenDraw").classList.toggle("active", name === "draw");
    $("screenResult").classList.toggle("active", name === "result");
    $("btnBackDraw").style.visibility = name === "result" ? "visible" : "hidden";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function updateAlbumButtons() {
    const total = DATA.cards.length;
    const count = state.unlocked.length;
    $("btnOpenAlbumHome").textContent = `📖 สมุดสะสม (${count}/${total})`;
    $("btnOpenAlbumRes").textContent = `📖 สมุดสะสม (${count}/${total})`;
    $("resCollectionNudge").textContent = `📖 สะสมการ์ดดวงใจฟูแล้ว ${count} / ${total} ใบ`;
  }

  // Weighted rarity draw (avoids immediate repeat of last drawn card)
  function pickFortuneCard() {
    const rRoll = Math.random() * 100;
    let rarityKey = "R";
    if (rRoll < DATA.rarities.SSR.weight) {
      rarityKey = "SSR";
    } else if (rRoll < DATA.rarities.SSR.weight + DATA.rarities.SR.weight) {
      rarityKey = "SR";
    }

    let pool = DATA.cards.filter((c) => c.rarity === rarityKey);
    if (pool.length > 1 && state.lastCardId) {
      pool = pool.filter((c) => c.id !== state.lastCardId);
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Magical harp reveal sound using shared Web Audio context
  function playMagicReveal(isSSR) {
    if (!SOUND || SOUND.muted) return;
    if (isSSR) {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
      notes.forEach((n, i) => {
        SOUND._tone(n, i * 0.065, i === notes.length - 1 ? 0.55 : 0.22, "triangle", 0.13);
      });
    } else {
      SOUND.playFanfare();
    }
  }

  function launchConfetti(isSSR) {
    const canvas = $("confettiCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = isSSR
      ? ["#f59e0b", "#fbbf24", "#fde68a", "#ffffff", "#fb923c", "#f472b6"]
      : ["#a78bfa", "#f472b6", "#fbbf24", "#34d399", "#60a5fa", "#ff7a59"];
    const count = isSSR ? 110 : 65;
    const pieces = Array.from({ length: count }, () => ({
      x: canvas.width * (0.12 + Math.random() * 0.76),
      y: -20 - Math.random() * 160,
      r: 5 + Math.random() * 7,
      vx: (Math.random() - 0.5) * 4.8,
      vy: 3.0 + Math.random() * 4.4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.65);
        ctx.restore();
      });
      frames++;
      if (frames < 130) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  function resetDeckVisuals() {
    state.drawing = false;
    document.querySelectorAll(".tarot-slot").forEach((slot) => {
      slot.disabled = false;
      slot.classList.remove("chosen", "faded", "flipped", "shuffling");
    });
  }

  function handleShuffle() {
    if (state.drawing) return;
    SOUND.playSelect();
    track("fortune_shuffle", { game: "fortune" });
    const slots = document.querySelectorAll(".tarot-slot");
    slots.forEach((s) => {
      s.classList.remove("shuffling");
      void s.offsetWidth;
      s.classList.add("shuffling");
    });
    showToast("✨ สับสำรับการ์ดใหม่เรียบร้อย! เลือก 1 ใบเลย");
  }

  function handleSlotClick(slotEl) {
    if (state.drawing) return;
    state.drawing = true;
    SOUND.playTap();

    const card = pickFortuneCard();
    const rarity = DATA.rarities[card.rarity];
    state.currentCard = card;
    state.lastCardId = card.id;

    // Update front mini face before 3D flip
    slotEl.querySelector(".tarot-front-emoji").textContent = card.emoji;
    slotEl.querySelector(".tarot-front-text").textContent = rarity.shortLabel;

    const slots = document.querySelectorAll(".tarot-slot");
    slots.forEach((s) => {
      s.disabled = true;
      if (s === slotEl) {
        s.classList.add("chosen");
      } else {
        s.classList.add("faded");
      }
    });

    setTimeout(() => {
      slotEl.classList.add("flipped");
      playMagicReveal(card.rarity === "SSR");
    }, 180);

    setTimeout(() => {
      const isNew = saveUnlocked(card.id);
      const name = getPlayerName();
      track("fortune_draw", {
        game: "fortune",
        card_id: card.id,
        rarity: card.rarity,
        has_name: name ? 1 : 0,
      });
      renderResult(card, isNew);
      showScreen("result");
      launchConfetti(card.rarity === "SSR");
      resetDeckVisuals();
    }, 950);
  }

  function starsHtml(n) {
    const full = Math.max(1, Math.min(5, n || 4));
    return "★".repeat(full) + "☆".repeat(5 - full);
  }

  function renderResult(card, isNew) {
    state.currentCard = card;
    const rarity = DATA.rarities[card.rarity];
    const isSSR = card.rarity === "SSR";
    const playerName = getPlayerName();

    const cardEl = $("fortuneResultCard");
    cardEl.classList.toggle("is-ssr", isSSR);

    const pill = $("resRarityPill");
    pill.textContent = isNew ? `${rarity.label} • ใบใหม่!` : rarity.label;
    pill.style.background = rarity.badgeBg;

    $("resForLine").textContent = playerName
      ? `คำทำนายสำหรับคุณ ${playerName} • ${state.dateLabel}`
      : `ประจำ${state.dateLabel}`;

    $("resPortrait").src = card.image;
    $("resPortrait").alt = card.charName;
    $("resCardNo").textContent = `No.${card.no}/${DATA.cards.length}`;

    $("resTitle").textContent = `${card.emoji} ${card.title}`;
    $("resCharTag").textContent = `ตัวละครนำโชค: ${card.charName}`;

    const head = $("resHeadline");
    head.textContent = card.headline;
    head.style.background = `${card.accent}1A`;
    head.style.color = card.accent;

    $("resMeters").innerHTML = [
      { label: "💖 ความรัก", val: card.meters.love },
      { label: "💰 โชคลาภ", val: card.meters.luck },
      { label: "🌟 พลังใจ", val: card.meters.joy },
    ]
      .map(
        (m) => `
      <div class="meter-box">
        <div class="meter-label">${m.label}</div>
        <div class="meter-stars">${starsHtml(m.val)}</div>
      </div>`
      )
      .join("");

    $("resMessage").textContent = card.message;

    const boosters = $("resBoosters");
    boosters.style.background = isSSR ? "#FEF3C7" : card.bgFrom;
    boosters.style.border = `2px solid ${isSSR ? "rgba(245,158,11,0.45)" : card.accent + "33"}`;

    $("resColorDot").style.background = card.luckyColorHex || card.accent;
    $("resColorText").textContent = `สี: ${card.luckyColor}`;
    $("resNumberText").textContent = `🍀 เลข: ${card.luckyNumber}`;
    $("resTipHeading").style.color = card.accent;
    $("resTipText").textContent = card.healingTip;

    updateAlbumButtons();
  }

  async function handleSaveCard() {
    if (!state.currentCard) return;
    SOUND.playTap();
    track("fortune_save_card", {
      game: "fortune",
      card_id: state.currentCard.id,
      rarity: state.currentCard.rarity,
    });

    const btn = $("btnSaveCard");
    const orig = btn.textContent;
    btn.textContent = "⏳ กำลังสร้างการ์ดดวงใจฟู...";
    btn.disabled = true;

    try {
      const rarity = DATA.rarities[state.currentCard.rarity];
      const dataUrl = await CARD.renderFortuneCard({
        card: state.currentCard,
        rarity: rarity,
        playerName: getPlayerName(),
        dateLabel: state.dateLabel,
      });

      $("modalPreviewImg").src = dataUrl;
      const dlBtn = $("btnModalDownload");
      if (dlBtn) {
        dlBtn.href = dataUrl;
        dlBtn.download = `cute-ai-story-fortune-${state.currentCard.no}.png`;
      }
      $("cardModal").classList.add("open");

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `cute-ai-story-fortune-${state.currentCard.no}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("📸 สร้างการ์ดสำเร็จ! กดค้างที่รูปเพื่อเซฟลงมือถือได้ด้วยนะ");
    } catch (_) {
      showToast("สร้างการ์ดไม่สำเร็จ ลองใหม่อีกครั้งนะครับ");
    } finally {
      btn.textContent = orig;
      btn.disabled = false;
    }
  }

  async function handleCopyComment() {
    if (!state.currentCard) return;
    SOUND.playTap();
    const card = state.currentCard;
    const rarity = DATA.rarities[card.rarity];
    track("fortune_copy_comment", { game: "fortune", card_id: card.id, rarity: card.rarity });

    const text = `วันนี้ฉันเปิดการ์ดดวงใจฟูเพจ Cute Ai Story ได้ใบที่ ${card.no} [${rarity.shortLabel}] ${card.emoji} '${card.title}' — ${card.headline} (สีนำโชค: ${card.luckyColor} • เลขนำโชค: ${card.luckyNumber}) เพื่อนๆ เปิดได้ใบไหนกัน มาอวดกันเร็ว! 🔮✨`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast("📋 คัดลอกคำทำนายแล้ว! เอาไปวางอวดในคอมเมนต์เพจได้เลย");
    } catch (_) {
      showToast("คัดลอกไม่สำเร็จ ลองกดเซฟรูปการ์ดไปแปะแทนนะครับ");
    }
  }

  function openAlbum() {
    SOUND.playTap();
    track("fortune_open_album", { game: "fortune", unlocked_count: state.unlocked.length });

    $("albumModalTitle").textContent = `📖 สมุดสะสมการ์ดดวงใจฟู (${state.unlocked.length}/${DATA.cards.length})`;
    const grid = $("albumGrid");
    grid.innerHTML = "";

    DATA.cards.forEach((c) => {
      const isUnlocked = state.unlocked.includes(c.id);
      const r = DATA.rarities[c.rarity];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `album-item ${isUnlocked ? "unlocked" : "locked"} ${c.rarity === "SSR" ? "ssr" : ""}`;
      if (isUnlocked) {
        btn.innerHTML = `
          <div class="album-thumb"><img src="${c.image}" alt="${c.title}" loading="lazy" /></div>
          <span class="album-tag" style="background:${r.accent}">${c.rarity} #${c.no}</span>
          <div class="album-name">${c.title}</div>
        `;
        btn.addEventListener("click", () => {
          SOUND.playSelect();
          $("albumModal").classList.remove("open");
          renderResult(c, false);
          showScreen("result");
        });
      } else {
        btn.disabled = true;
        btn.innerHTML = `
          <div class="album-thumb">❓</div>
          <span class="album-tag" style="background:#94a3b8">${c.rarity} #${c.no}</span>
          <div class="album-name">ยังไม่ปลดล็อก</div>
        `;
      }
      grid.appendChild(btn);
    });

    $("albumModal").classList.add("open");
  }

  function init() {
    $("todayDatePill").textContent = `📅 ${state.dateLabel}`;
    $("btnSoundToggle").textContent = SOUND.muted ? "🔇" : "🔊";
    loadSavedName();
    updateAlbumButtons();

    $("btnSoundToggle").addEventListener("click", () => {
      const muted = SOUND.toggleMute();
      $("btnSoundToggle").textContent = muted ? "🔇" : "🔊";
      showToast(muted ? "ปิดเสียงเอฟเฟกต์แล้ว" : "เปิดเสียงเอฟเฟกต์แล้ว 🎵");
    });

    $("btnBackDraw").addEventListener("click", () => {
      SOUND.playTap();
      resetDeckVisuals();
      showScreen("draw");
    });

    document.querySelectorAll(".tarot-slot").forEach((slot) => {
      slot.addEventListener("click", () => handleSlotClick(slot));
    });

    $("btnShuffle").addEventListener("click", handleShuffle);
    $("btnOpenAlbumHome").addEventListener("click", openAlbum);
    $("btnOpenAlbumRes").addEventListener("click", openAlbum);

    $("btnSaveCard").addEventListener("click", handleSaveCard);
    $("btnCopyComment").addEventListener("click", handleCopyComment);
    $("btnDrawAgain").addEventListener("click", () => {
      SOUND.playTap();
      resetDeckVisuals();
      showScreen("draw");
    });

    $("btnCloseModal").addEventListener("click", () => {
      SOUND.playTap();
      $("cardModal").classList.remove("open");
    });
    $("cardModal").addEventListener("click", (e) => {
      if (e.target === $("cardModal")) $("cardModal").classList.remove("open");
    });

    $("btnCloseAlbum").addEventListener("click", () => {
      SOUND.playTap();
      $("albumModal").classList.remove("open");
    });
    $("albumModal").addEventListener("click", (e) => {
      if (e.target === $("albumModal")) $("albumModal").classList.remove("open");
    });

    // Mount dedicated Product #2 Affiliate Mini-Banner for Game 2
    if (window.CuteAffiliate) {
      window.CuteAffiliate.mount("fortuneHomeAffiliateSlot", {
        assetPrefix: "../",
        placement: "fortune_home",
        heading: "📚 พิกัดหนังสือสัตว์โลกน่ารัก (Shopee Mall)",
        itemIds: ["cute-animals-book"],
        limit: 1,
      });
      window.CuteAffiliate.mount("fortuneResultAffiliateSlot", {
        assetPrefix: "../",
        placement: "fortune_result",
        heading: "📚 พิกัดหนังสือสัตว์โลกแนะนำสำหรับคุณ",
        itemIds: ["cute-animals-book"],
        limit: 1,
      });
    }
  }

  init();
})();
