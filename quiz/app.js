// Cute Ai Story — Interactive Quiz App Logic (Mode A & Mode B)

(function () {
  const DATA = window.CUTE_AI_DATA;
  const SOUND = window.cuteSound;
  const CARD = window.CuteCardGenerator;
  const track = (name, params) => {
    if (typeof window.cuteTrack === "function") window.cuteTrack(name, params);
  };

  const state = {
    mode: null, // "personality" | "trivia"
    index: 0,
    scores: {}, // for Mode A
    triviaScore: 0, // for Mode B
    answered: false,
    lastResultPayload: null,
    lastShareText: "",
    lastCardDataUrl: null,
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const screens = {
    home: $("screenHome"),
    quiz: $("screenQuiz"),
    result: $("screenResult"),
  };

  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle("active", k === name);
    });
    $("btnBackHome").style.visibility = name === "home" ? "hidden" : "visible";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  // Confetti burst
  function launchConfetti() {
    const canvas = $("confettiCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#ff7a59", "#fbbf24", "#34d399", "#60a5fa", "#c084fc", "#fb7185"];
    const pieces = Array.from({ length: 70 }, () => ({
      x: canvas.width * (0.15 + Math.random() * 0.7),
      y: -20 - Math.random() * 140,
      r: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 3.2 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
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
      if (frames < 120) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // Render character preview bubbles on Home
  function initHomeStrip() {
    const strip = $("charStrip");
    strip.innerHTML = "";
    Object.values(DATA.characters).forEach((ch) => {
      const div = document.createElement("div");
      div.className = "char-bubble";
      div.title = ch.name;
      div.innerHTML = `<img src="${ch.image}" alt="${ch.name}" loading="lazy" />`;
      strip.appendChild(div);
    });
  }

  // Start Mode A or Mode B
  function startQuiz(mode) {
    SOUND.playTap();
    track("quiz_start", { game: "quiz", mode: mode });
    state.mode = mode;
    state.index = 0;
    state.scores = {};
    Object.keys(DATA.characters).forEach((k) => (state.scores[k] = 0));
    state.triviaScore = 0;
    state.answered = false;
    state.lastCardDataUrl = null;
    showScreen("quiz");
    renderQuestion();
  }

  function renderQuestion() {
    state.answered = false;
    const isPersonality = state.mode === "personality";
    const list = isPersonality ? DATA.personalityQuestions : DATA.triviaQuestions;
    const total = list.length;
    const item = list[state.index];

    $("quizModeLabel").textContent = isPersonality
      ? `✨ ทายนิสัย • ข้อ ${state.index + 1} / ${total}`
      : `🧠 เกร็ดสัตว์โลก • ข้อ ${state.index + 1} / ${total}`;

    const scoreEl = $("quizScorePill");
    if (isPersonality) {
      scoreEl.style.display = "none";
    } else {
      scoreEl.style.display = "inline-block";
      scoreEl.textContent = `⭐ ${state.triviaScore} คะแนน`;
    }

    const fill = $("progressFill");
    fill.classList.toggle("mode-b-fill", !isPersonality);
    fill.style.width = `${((state.index + 1) / total) * 100}%`;

    $("qEmojiBadge").textContent = isPersonality ? "🐾" : item.emoji;
    $("qText").textContent = item.q;

    const optsWrap = $("optionsList");
    optsWrap.innerHTML = "";
    const letters = ["ก", "ข", "ค", "ง"];

    item.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      if (isPersonality) {
        btn.innerHTML = `<span class="opt-ico">${opt.emoji}</span><span>${opt.text}</span>`;
        btn.addEventListener("click", () => handlePersonalityAnswer(idx, btn));
      } else {
        btn.innerHTML = `<span class="opt-ico">${letters[idx]}</span><span>${opt}</span>`;
        btn.addEventListener("click", () => handleTriviaAnswer(idx, btn));
      }
      optsWrap.appendChild(btn);
    });

    const explain = $("explainBox");
    explain.className = "explain-box";
  }

  function handlePersonalityAnswer(idx, clickedBtn) {
    if (state.answered) return;
    state.answered = true;
    SOUND.playSelect();

    const item = DATA.personalityQuestions[state.index];
    const chosen = item.options[idx];
    Object.entries(chosen.scores).forEach(([charId, pts]) => {
      state.scores[charId] = (state.scores[charId] || 0) + pts;
    });

    clickedBtn.classList.add("selected");
    document.querySelectorAll(".option-btn").forEach((b) => (b.disabled = true));

    setTimeout(() => {
      state.index++;
      if (state.index < DATA.personalityQuestions.length) {
        renderQuestion();
      } else {
        showPersonalityResult();
      }
    }, 320);
  }

  function handleTriviaAnswer(idx, clickedBtn) {
    if (state.answered) return;
    state.answered = true;

    const item = DATA.triviaQuestions[state.index];
    const buttons = document.querySelectorAll(".option-btn");
    buttons.forEach((b) => (b.disabled = true));

    const isCorrect = idx === item.correct;
    if (isCorrect) {
      state.triviaScore++;
      SOUND.playCorrect();
      clickedBtn.classList.add("correct");
      $("quizScorePill").textContent = `⭐ ${state.triviaScore} คะแนน`;
    } else {
      SOUND.playWrong();
      clickedBtn.classList.add("wrong");
      buttons[item.correct].classList.add("correct");
    }

    const explain = $("explainBox");
    explain.className = `explain-box show ${isCorrect ? "is-correct" : "is-wrong"}`;
    $("explainTitle").textContent = isCorrect ? "🎉 เก่งมาก! ตอบถูกเป๊ะเลย" : "💡 เกือบถูกแล้ว! มาดูเฉลยกัน";
    $("explainText").textContent = item.explain;
    $("btnNextTrivia").textContent =
      state.index + 1 < DATA.triviaQuestions.length ? "ข้อต่อไป ➜" : "ดูผลคะแนนของฉัน ✨";
  }

  function showPersonalityResult() {
    // Pick highest scoring character (deterministic tie-break using total spread)
    const entries = Object.entries(state.scores).sort((a, b) => b[1] - a[1]);
    const winner = DATA.characters[entries[0][0]];

    SOUND.playFanfare();
    launchConfetti();
    track("quiz_complete", {
      game: "quiz",
      mode: "personality",
      result_character: winner.id,
      result_name: winner.name,
    });

    const kicker = $("resultKicker");
    kicker.textContent = "✨ สัตว์โลกประจำตัวของคุณใน Cute Ai Story คือ...";
    kicker.style.background = winner.accentSoft;
    kicker.style.color = winner.accent;

    $("resultPortrait").src = winner.image;
    $("resultPortrait").alt = winner.name;
    $("resultScoreBadge").style.display = "none";

    $("resultName").textContent = `${winner.emoji} ${winner.name}`;
    const badge = $("resultBadge");
    badge.textContent = winner.badge;
    badge.style.background = winner.accent;

    const traitsWrap = $("traitsWrap");
    traitsWrap.style.display = "flex";
    traitsWrap.innerHTML = winner.traits
      .map((t) => `<span class="trait-pill" style="background:${winner.accentSoft};">#${t}</span>`)
      .join("");

    $("resultDesc").textContent = winner.desc;

    const factCard = $("factCard");
    factCard.style.background = winner.bgFrom;
    factCard.style.border = `2px solid ${winner.accentSoft}`;
    factCard.innerHTML = `<strong style="color:${winner.accent};">💡 เกร็ด Did You Know น่ารักๆ</strong>${winner.fact}`;

    const matchPill = $("matchPill");
    matchPill.style.display = "inline-flex";
    matchPill.textContent = `💞 คู่ซี้ใจฟูของคุณ: ${winner.bestMatch}`;

    $("btnSwitchMode").textContent = "🧠 ลองเล่นโหมดทายเกร็ดความรู้ต่อ!";

    state.lastShareText = winner.shareText;
    state.lastResultPayload = {
      headerLabel: "Cute Ai Story • คุณคือสัตว์โลกตัวไหน?",
      emoji: winner.emoji,
      title: winner.name,
      badge: winner.badge,
      image: winner.image,
      accent: winner.accent,
      bgFrom: winner.bgFrom,
      bgTo: winner.bgTo,
      traits: winner.traits,
      desc: winner.desc,
      boxHeading: `💞 คู่ซี้ใจฟู: ${winner.bestMatch}`,
      boxBody: winner.fact,
    };

    showScreen("result");
  }

  function showTriviaResult() {
    const score = state.triviaScore;
    const total = DATA.triviaQuestions.length;
    const rank =
      DATA.triviaRanks.find((r) => score >= r.min && score <= r.max) || DATA.triviaRanks[DATA.triviaRanks.length - 1];
    const ch = DATA.characters[rank.charId];

    SOUND.playFanfare();
    launchConfetti();
    track("quiz_complete", {
      game: "quiz",
      mode: "trivia",
      score: score,
      total: total,
      rank_title: rank.title,
    });

    const kicker = $("resultKicker");
    kicker.textContent = "🏆 สรุปคะแนนเกร็ดความรู้สัตว์โลกใจฟู";
    kicker.style.background = rank.bgFrom;
    kicker.style.color = rank.accent;

    $("resultPortrait").src = ch.image;
    $("resultPortrait").alt = rank.title;

    const scoreBadge = $("resultScoreBadge");
    scoreBadge.style.display = "inline-block";
    scoreBadge.textContent = `${score} / ${total}`;
    scoreBadge.style.background = rank.accent;

    $("resultName").textContent = `${rank.emoji} ${rank.title}`;
    const badge = $("resultBadge");
    badge.textContent = rank.badge;
    badge.style.background = rank.accent;

    $("traitsWrap").style.display = "none";
    $("resultDesc").textContent = rank.msg;

    const factCard = $("factCard");
    factCard.style.background = rank.bgFrom;
    factCard.style.border = `2px solid ${rank.accent}33`;
    factCard.innerHTML = `<strong style="color:${rank.accent};">🎯 คะแนนของคุณ: ${score} เต็ม ${total} ข้อ</strong>เซฟการ์ดนี้ไปแปะอวดและท้าเพื่อนๆ ในคอมเมนต์เพจ Cute Ai Story ได้เลย!`;

    $("matchPill").style.display = "none";
    $("btnSwitchMode").textContent = "✨ ลองเล่นโหมดทายนิสัยสัตว์โลกต่อ!";

    state.lastShareText = `ฉันทดสอบเกร็ดความรู้สัตว์โลกเพจ Cute Ai Story ได้ ${score}/${total} คะแนน! ได้ยศ ${rank.emoji} '${rank.title}' ใครทำได้มากกว่านี้มาท้ากันเร็ว! 🐾`;
    state.lastResultPayload = {
      headerLabel: "Cute Ai Story • ทดสอบสายใจฟู",
      emoji: rank.emoji,
      title: rank.title,
      badge: rank.badge,
      scoreText: `${score}/${total}`,
      image: ch.image,
      accent: rank.accent,
      bgFrom: rank.bgFrom,
      bgTo: rank.bgTo,
      traits: [],
      desc: rank.msg,
      boxHeading: `🏆 ทำได้ ${score} เต็ม ${total} คะแนน!`,
      boxBody: "ใครรู้จักสัตว์โลกน่ารักมากกว่านี้ แคปการ์ดมาท้าแข่งกันในคอมเมนต์เพจเลย!",
    };

    showScreen("result");
  }

  // Generate & Save/Preview Card PNG
  async function handleSaveCard() {
    if (!state.lastResultPayload) return;
    SOUND.playTap();
    track("quiz_save_card", { game: "quiz", mode: state.mode });
    const btn = $("btnSaveCard");
    const orig = btn.textContent;
    btn.textContent = "⏳ กำลังสร้างการ์ดสวยๆ...";
    btn.disabled = true;

    try {
      const dataUrl = await CARD.renderResultCard(state.lastResultPayload);
      state.lastCardDataUrl = dataUrl;

      // Open preview modal (works 100% even in Facebook/LINE in-app browser via long-press!)
      $("modalPreviewImg").src = dataUrl;
      $("cardModal").classList.add("open");

      // Also attempt direct file download on desktop/modern mobile browsers
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `cute-ai-story-${state.mode}-result.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("📸 สร้างการ์ดสำเร็จ! กดค้างที่รูปเพื่อเซฟลงมือถือได้ด้วยนะ");
    } catch (err) {
      showToast("สร้างการ์ดไม่สำเร็จ ลองใหม่อีกครั้งนะครับ");
    } finally {
      btn.textContent = orig;
      btn.disabled = false;
    }
  }

  async function handleCopyComment() {
    SOUND.playTap();
    track("quiz_copy_comment", { game: "quiz", mode: state.mode });
    const text = state.lastShareText;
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
      showToast("📋 คัดลอกข้อความแล้ว! เอาไปวางอวดในคอมเมนต์เพจได้เลย");
    } catch (_) {
      showToast("คัดลอกไม่สำเร็จ ลองกดเซฟรูปการ์ดไปแปะแทนนะครับ");
    }
  }

  // Wire up events
  function bindEvents() {
    $("btnSoundToggle").textContent = SOUND.muted ? "🔇" : "🔊";

    $("btnBackHome").addEventListener("click", () => {
      SOUND.playTap();
      showScreen("home");
    });

    $("btnSoundToggle").addEventListener("click", () => {
      const muted = SOUND.toggleMute();
      $("btnSoundToggle").textContent = muted ? "🔇" : "🔊";
      showToast(muted ? "ปิดเสียงเอฟเฟกต์แล้ว" : "เปิดเสียงเอฟเฟกต์แล้ว 🎵");
    });

    $("btnStartModeA").addEventListener("click", () => startQuiz("personality"));
    $("btnStartModeB").addEventListener("click", () => startQuiz("trivia"));

    $("btnNextTrivia").addEventListener("click", () => {
      SOUND.playTap();
      state.index++;
      if (state.index < DATA.triviaQuestions.length) {
        renderQuestion();
      } else {
        showTriviaResult();
      }
    });

    $("btnSaveCard").addEventListener("click", handleSaveCard);
    $("btnCopyComment").addEventListener("click", handleCopyComment);

    $("btnReplay").addEventListener("click", () => {
      track("quiz_replay", { game: "quiz", mode: state.mode || "personality" });
      startQuiz(state.mode || "personality");
    });
    $("btnSwitchMode").addEventListener("click", () => {
      const nextMode = state.mode === "personality" ? "trivia" : "personality";
      track("quiz_switch_mode", { game: "quiz", to_mode: nextMode });
      startQuiz(nextMode);
    });

    $("btnCloseModal").addEventListener("click", () => {
      SOUND.playTap();
      $("cardModal").classList.remove("open");
    });
    $("cardModal").addEventListener("click", (e) => {
      if (e.target === $("cardModal")) {
        $("cardModal").classList.remove("open");
      }
    });
  }

  initHomeStrip();
  bindEvents();

  if (window.CuteAffiliate) {
    window.CuteAffiliate.mount("quizHomeAffiliateSlot", {
      assetPrefix: "../",
      placement: "quiz_home",
      heading: "🛍️ พิกัดของน่ารักสำหรับคนรักสัตว์",
      itemIds: ["cat-backpack-15kg"],
      limit: 1,
    });
    window.CuteAffiliate.mount("quizResultAffiliateSlot", {
      assetPrefix: "../",
      placement: "quiz_result",
      heading: "🛍️ พิกัดของน่ารักแนะนำสำหรับคุณ",
      itemIds: ["cat-backpack-15kg"],
      limit: 1,
    });
  }

  const urlMode = new URLSearchParams(window.location.search).get("mode");
  if (urlMode === "personality" || urlMode === "trivia") {
    startQuiz(urlMode);
  } else {
    showScreen("home");
  }
})();
