/* =========================================================
   DEAR A — Interaktivlik, musiqa va animatsiyalar (script.js)
   ========================================================= */
(function () {
  "use strict";

  var defaultCfg = {
    recipientInitial: "A",
    recipientName: "",
    senderName: "Oybek",
    senderTelegram: "",
    letterSalutation: "Azizim,",
    letterParagraphs: [],
    signaturePrefix: "Xatoni tan olgan, samimiy uzr so‘raydigan",
    reasons: [],
    coupons: []
  };

  var cfg = Object.assign({}, defaultCfg, window.DEAR_A_CONFIG || {});
  var params = new URLSearchParams(window.location.search);
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("reveal-ready");

  function cleanText(value, maxLen) {
    return String(value || "").replace(/\s+/g, " ").trim().slice(0, maxLen || 40);
  }

  // ---------- ISMLAR VA PARAMETRLAR ----------
  var rawTo = cleanText(params.get("to") || cfg.recipientName || cfg.recipientInitial || "A", 40) || "A";
  var customInitial = cleanText(params.get("initial") || "", 3);
  var initial = (customInitial || (rawTo.length === 1 ? rawTo : rawTo.charAt(0)) || "A").toUpperCase();
  var displayName = rawTo.length > 1 ? rawTo : initial;
  var sender = cleanText(params.get("from") || cfg.senderName || "", 40);
  var tgUsername = cleanText(params.get("tg") || cfg.senderTelegram || "", 40).replace(/^@+/, "").replace(/[^a-zA-Z0-9_]/g, "");

  document.title = displayName + " uchun — samimiy bir xat 💌";

  function setTextAll(selector, text) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
  }

  setTextAll(".js-initial", initial);
  setTextAll("#intro-initial", initial);
  setTextAll("#seal-initial", initial);
  setTextAll(".js-name-nocomma", displayName);

  var heroNames = document.querySelectorAll(".js-name");
  for (var h = 0; h < heroNames.length; h++) {
    heroNames[h].textContent = displayName + ",";
    if (displayName.length > 10) heroNames[h].classList.add("is-long");
  }

  var salutationEl = document.getElementById("letter-salutation");
  if (salutationEl) {
    if (displayName !== initial) {
      salutationEl.textContent = "Azizim " + displayName + ",";
    } else {
      salutationEl.textContent = cfg.letterSalutation || "Azizim,";
    }
  }

  if (Array.isArray(cfg.letterParagraphs) && cfg.letterParagraphs.length) {
    var bodyEl = document.getElementById("letter-body");
    if (bodyEl) {
      bodyEl.textContent = "";
      cfg.letterParagraphs.forEach(function (text, idx) {
        var p = document.createElement("p");
        var content = String(text);
        if (displayName !== initial) {
          content = content.replace(/\bA\b/g, displayName);
        }
        p.textContent = content;
        bodyEl.appendChild(p);
      });
    }
  }

  var sigEl = document.getElementById("letter-signature");
  if (sigEl) {
    if (sender) {
      sigEl.textContent = sender;
    } else {
      sigEl.textContent = "Seni sevgan odam";
    }
  }
  var sigPrefixEl = document.getElementById("signature-prefix");
  if (sigPrefixEl && cfg.signaturePrefix) sigPrefixEl.textContent = cfg.signaturePrefix;

  // Favikon initial harfiga moslashadi
  var favicon = document.querySelector('link[rel="icon"]');
  if (favicon) {
    favicon.href =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%238b1e3f'/%3E%3Ccircle cx='32' cy='32' r='24' fill='none' stroke='%23e7c38f' stroke-width='1.5'/%3E%3Ctext x='32' y='43' font-family='Georgia,serif' font-size='34' text-anchor='middle' fill='%23fbeedb'%3E" +
      encodeURIComponent(initial.charAt(0)) +
      "%3C/text%3E%3C/svg%3E";
  }

  // ---------- TOAST ----------
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(message, duration) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, duration || 3200);
  }

  // ---------- YENGIL MUSIQA DVOIGATELI (Web Audio API) ----------
  var AudioCtxClass = window.AudioContext || window.webkitAudioContext;
  var audioCtx = null;
  var masterGain = null;
  var musicEnabled = true;
  var schedulerId = null;
  var suspendTimer = null;
  var nextNoteTime = 0;
  var currentStep = 0;
  var STEP_SECONDS = 0.39;

  // Original sekin sevgi ohangi (D major): musiqa qutisi + issiq pad
  var melodySteps = [
    [0, 81, 2.4, 0.26], [2, 78, 1.4, 0.19], [3, 81, 1.4, 0.2], [4, 86, 3.2, 0.24], [7, 85, 1.6, 0.17],
    [8, 83, 2.4, 0.25], [10, 78, 1.4, 0.19], [11, 76, 1.4, 0.17], [12, 79, 3.2, 0.22], [15, 78, 1.6, 0.17],
    [16, 83, 2.4, 0.25], [18, 86, 1.4, 0.2], [19, 83, 1.4, 0.18], [20, 81, 2.4, 0.22], [22, 79, 2.0, 0.19],
    [24, 81, 2.4, 0.23], [26, 76, 1.4, 0.18], [27, 78, 1.4, 0.18], [28, 76, 2.2, 0.2], [30, 73, 2.4, 0.19]
  ];
  var padSteps = [
    [0, 50], [8, 47], [16, 43], [24, 45]
  ];

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureAudio() {
    if (!AudioCtxClass) return false;
    if (!audioCtx) {
      audioCtx = new AudioCtxClass();

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioCtx.destination);

      // Yumshoq aks-sado (delay + lowpass)
      var delay = audioCtx.createDelay(1.2);
      delay.delayTime.value = 0.38;
      var feedback = audioCtx.createGain();
      feedback.gain.value = 0.3;
      var dampFilter = audioCtx.createBiquadFilter();
      dampFilter.type = "lowpass";
      dampFilter.frequency.value = 2100;
      var wetGain = audioCtx.createGain();
      wetGain.gain.value = 0.26;

      masterGain.connect(delay);
      delay.connect(dampFilter);
      dampFilter.connect(feedback);
      feedback.connect(delay);
      dampFilter.connect(wetGain);
      wetGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return true;
  }

  function playBell(midi, when, beats, velocity) {
    if (!audioCtx || !masterGain) return;
    var freq = midiToFreq(midi);
    var duration = Math.max(1.4, beats * STEP_SECONDS * 2.2);

    var noteGain = audioCtx.createGain();
    noteGain.gain.setValueAtTime(0.0001, when);
    noteGain.gain.linearRampToValueAtTime(velocity, when + 0.014);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    noteGain.connect(masterGain);

    var osc1 = audioCtx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, when);
    osc1.connect(noteGain);

    var overtoneGain = audioCtx.createGain();
    overtoneGain.gain.value = 0.22;
    var osc2 = audioCtx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, when);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteGain);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + duration + 0.05);
    osc2.stop(when + duration + 0.05);

    osc1.onended = function () {
      try {
        osc1.disconnect();
        osc2.disconnect();
        overtoneGain.disconnect();
        noteGain.disconnect();
      } catch (e) {}
    };
  }

  function playPad(midi, when) {
    if (!audioCtx || !masterGain) return;
    var duration = 32 * STEP_SECONDS / 4 + 3.6;
    var filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;

    var padGain = audioCtx.createGain();
    padGain.gain.setValueAtTime(0.0001, when);
    padGain.gain.linearRampToValueAtTime(0.09, when + 0.9);
    padGain.gain.setValueAtTime(0.08, when + duration - 1.6);
    padGain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    var osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(midiToFreq(midi), when);

    osc.connect(filter);
    filter.connect(padGain);
    padGain.connect(masterGain);

    osc.start(when);
    osc.stop(when + duration + 0.1);
    osc.onended = function () {
      try {
        osc.disconnect();
        filter.disconnect();
        padGain.disconnect();
      } catch (e) {}
    };
  }

  function scheduleLoop() {
    if (!audioCtx || !musicEnabled || document.hidden) return;
    while (nextNoteTime < audioCtx.currentTime + 0.35) {
      var stepNotes = melodySteps.filter(function (n) { return n[0] === currentStep; });
      for (var i = 0; i < stepNotes.length; i++) {
        playBell(stepNotes[i][1], nextNoteTime, stepNotes[i][2], stepNotes[i][3]);
      }
      var padNotes = padSteps.filter(function (p) { return p[0] === currentStep; });
      for (var j = 0; j < padNotes.length; j++) {
        playPad(padNotes[j][1], nextNoteTime);
      }

      nextNoteTime += STEP_SECONDS;
      currentStep = (currentStep + 1) % 32;
    }
  }

  function startMusic() {
    clearTimeout(suspendTimer);
    if (!ensureAudio()) {
      musicEnabled = false;
      updateMusicButton();
      return;
    }
    musicEnabled = true;
    var now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0.68, now + 0.8);

    if (!schedulerId) {
      nextNoteTime = Math.max(nextNoteTime, now + 0.08);
      if (nextNoteTime < now) nextNoteTime = now + 0.08;
      scheduleLoop();
      schedulerId = setInterval(scheduleLoop, 120);
    }
    updateMusicButton();
  }

  function stopMusic(suspendAfter) {
    musicEnabled = false;
    if (schedulerId) {
      clearInterval(schedulerId);
      schedulerId = null;
    }
    if (audioCtx && masterGain) {
      var now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
      nextNoteTime = now;
      clearTimeout(suspendTimer);
      if (suspendAfter !== false) {
        suspendTimer = setTimeout(function () {
          if (!musicEnabled && audioCtx && audioCtx.state === "running") {
            audioCtx.suspend().catch(function () {});
          }
        }, 320);
      }
    }
    updateMusicButton();
  }

  function playChime(notes, gap, volume) {
    if (!musicEnabled || !audioCtx || audioCtx.state !== "running") return;
    var base = audioCtx.currentTime + 0.02;
    (notes || [81]).forEach(function (midi, i) {
      playBell(midi, base + i * (gap || 0.09), 1.5, volume || 0.14);
    });
  }

  var musicBtn = document.getElementById("music-toggle");
  var musicLabel = document.getElementById("music-label");

  function updateMusicButton() {
    if (!musicBtn) return;
    musicBtn.classList.toggle("is-playing", musicEnabled);
    musicBtn.setAttribute("aria-pressed", musicEnabled ? "true" : "false");
    musicBtn.setAttribute("aria-label", musicEnabled ? "Musiqani o‘chirish" : "Musiqani yoqish");
    if (musicLabel) musicLabel.textContent = musicEnabled ? "Ovoz bor" : "Ovoz yo‘q";
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", function () {
      if (musicEnabled) {
        stopMusic(true);
      } else {
        currentStep = 0;
        nextNoteTime = 0;
        startMusic();
      }
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (!audioCtx) return;
    if (document.hidden) {
      if (schedulerId) {
        clearInterval(schedulerId);
        schedulerId = null;
      }
      audioCtx.suspend().catch(function () {});
    } else if (musicEnabled) {
      audioCtx.resume().then(function () {
        nextNoteTime = audioCtx.currentTime + 0.1;
        if (!schedulerId) {
          scheduleLoop();
          schedulerId = setInterval(scheduleLoop, 120);
        }
      }).catch(function () {});
    }
  });

  // ---------- GULBARG PORTLASHLARI ----------
  var burstSymbols = ["🌸", "🌷", "🤍", "✨", "❤"];

  function burstAt(x, y, count) {
    if (reducedMotion) return;
    var total = count || 14;
    for (var i = 0; i < total; i++) {
      var piece = document.createElement("span");
      piece.className = "burst-piece";
      piece.textContent = burstSymbols[i % burstSymbols.length];
      piece.style.fontSize = (14 + Math.random() * 14).toFixed(1) + "px";
      var angle = (Math.PI * 2 * i) / total + (Math.random() * 0.5 - 0.25);
      var distance = 70 + Math.random() * 130;
      piece.style.setProperty("--x", (x - 12) + "px");
      piece.style.setProperty("--y", (y - 12) + "px");
      piece.style.setProperty("--dx", (Math.cos(angle) * distance).toFixed(1) + "px");
      piece.style.setProperty("--dy", (Math.sin(angle) * distance - 45).toFixed(1) + "px");
      piece.style.setProperty("--rot", ((Math.random() * 260 - 130)).toFixed(0) + "deg");
      piece.style.setProperty("--scale", (0.8 + Math.random() * 0.7).toFixed(2));
      piece.style.setProperty("--dur", (1.25 + Math.random() * 0.65).toFixed(2) + "s");
      document.body.appendChild(piece);
      (function (el) {
        setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 2100);
      })(piece);
    }
  }

  function burstFromElement(el, count) {
    if (!el) return;
    var rect = el.getBoundingClientRect();
    burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, count);
  }

  // ---------- KONVERTNI OCHISH ----------
  var opened = false;
  var introEl = document.getElementById("intro");
  var envelopeScene = document.getElementById("envelope-scene");
  var topBar = document.getElementById("top-bar");

  function openLetter() {
    if (opened) return;
    opened = true;

    if (envelopeScene) envelopeScene.classList.add("is-open");

    if (musicEnabled) {
      startMusic();
    }

    setTimeout(function () {
      var seal = document.querySelector(".wax-seal");
      burstFromElement(seal || introEl, 14);
      playChime([74, 78, 81], 0.1, 0.1);
    }, 180);

    var delay = reducedMotion ? 120 : 1380;
    setTimeout(function () {
      document.body.classList.remove("is-locked");
      if (introEl) introEl.classList.add("is-leaving");
      if (topBar) topBar.classList.add("is-visible");
      refreshReveals();
      setTimeout(function () {
        if (introEl) introEl.hidden = true;
      }, 900);
    }, delay);
  }

  var openBtn = document.getElementById("open-envelope-btn");
  var openCta = document.getElementById("intro-open-cta");
  if (openBtn) openBtn.addEventListener("click", openLetter);
  if (openCta) openCta.addEventListener("click", openLetter);

  // ---------- SABAB KARTALARI ----------
  var reasonsGrid = document.getElementById("reasons-grid");
  if (reasonsGrid && Array.isArray(cfg.reasons)) {
    cfg.reasons.forEach(function (item, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flip-card reveal";
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", item.title + " — kartani ochish");

      var inner = document.createElement("span");
      inner.className = "flip-inner";

      var front = document.createElement("span");
      front.className = "flip-face flip-front";

      var iconWrap = document.createElement("span");
      iconWrap.className = "reason-icon-wrap";
      iconWrap.setAttribute("aria-hidden", "true");
      if (item.icon === "monogram") {
        iconWrap.innerHTML = '<span class="reason-monogram"></span>';
        iconWrap.firstChild.textContent = initial;
      } else {
        var iconId = item.icon === "rose" ? "i-rose" : item.icon === "sparkle" ? "i-sparkle" : "i-heart";
        iconWrap.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#' + iconId + '"/></svg>';
      }

      var title = document.createElement("span");
      title.className = "reason-title";
      title.textContent = item.title;

      var tapHint = document.createElement("span");
      tapHint.className = "reason-tap";
      tapHint.textContent = "Ochish uchun bosing";

      front.appendChild(iconWrap);
      front.appendChild(title);
      front.appendChild(tapHint);

      var back = document.createElement("span");
      back.className = "flip-face flip-back";
      back.setAttribute("aria-hidden", "true");

      var p = document.createElement("p");
      p.textContent = item.text;

      var backHint = document.createElement("span");
      backHint.className = "tap-again";
      backHint.textContent = "✦ " + (index + 1) + " / " + cfg.reasons.length;

      back.appendChild(p);
      back.appendChild(backHint);

      inner.appendChild(front);
      inner.appendChild(back);
      btn.appendChild(inner);

      btn.addEventListener("click", function (e) {
        var flipped = btn.classList.toggle("is-flipped");
        btn.setAttribute("aria-pressed", flipped ? "true" : "false");
        front.setAttribute("aria-hidden", flipped ? "true" : "false");
        back.setAttribute("aria-hidden", flipped ? "false" : "true");
        btn.setAttribute("aria-label", flipped ? item.title + " — yopish" : item.title + " — kartani ochish");
        if (flipped) {
          playChime([86, 90], 0.08, 0.11);
          if (e && typeof e.clientX === "number" && e.clientX > 0) {
            burstAt(e.clientX, e.clientY, 6);
          }
        }
      });

      reasonsGrid.appendChild(btn);
    });
  }

  // ---------- YURAK USHLAB TURISH ----------
  var heartBtn = document.getElementById("heal-heart");
  var ringFill = document.getElementById("hold-ring-fill");
  var heartStage = document.getElementById("heart-stage");
  var healLabel = document.getElementById("heal-center-label");
  var healReveal = document.getElementById("heal-reveal");
  var mendLead = document.getElementById("mend-lead");
  var CIRCUMFERENCE = 2 * Math.PI * 88;
  var HOLD_DURATION = 2800;

  var holding = false;
  var completed = false;
  var holdProgress = 0;
  var holdStartTime = 0;
  var holdRaf = null;
  var milestones = { 25: false, 50: false, 75: false };

  function renderHoldProgress(val) {
    holdProgress = Math.max(0, Math.min(1, val));
    if (ringFill) {
      ringFill.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - holdProgress));
    }
    if (healLabel && !completed) {
      healLabel.textContent = holdProgress > 0.02 ? Math.round(holdProgress * 100) + "%" : "Bosib tur";
    }
  }

  function completeHold() {
    completed = true;
    holding = false;
    renderHoldProgress(1);
    if (heartBtn) heartBtn.classList.remove("is-holding");
    if (heartStage) heartStage.classList.add("is-complete");
    if (healLabel) healLabel.textContent = "♥";
    if (healReveal) healReveal.hidden = false;
    if (mendLead) mendLead.textContent = "Rahmat, buni his qildim.";
    burstFromElement(heartBtn, 24);
    playChime([74, 78, 81, 86, 90], 0.11, 0.17);
  }

  function holdTick(now) {
    if (!holding || completed) return;
    var elapsed = now - holdStartTime;
    var progress = elapsed / HOLD_DURATION;
    renderHoldProgress(progress);

    [25, 50, 75].forEach(function (m) {
      if (progress * 100 >= m && !milestones[m]) {
        milestones[m] = true;
        playChime([74 + Math.round(m / 12)], 0.05, 0.08);
      }
    });

    if (progress >= 1) {
      completeHold();
    } else {
      holdRaf = requestAnimationFrame(holdTick);
    }
  }

  function decayHold() {
    if (holding || completed) return;
    holdProgress = Math.max(0, holdProgress - 0.06);
    renderHoldProgress(holdProgress);
    if (holdProgress > 0) {
      holdRaf = requestAnimationFrame(decayHold);
    }
  }

  function startHold(e) {
    if (completed) {
      burstFromElement(heartBtn, 10);
      return;
    }
    if (e && e.type === "pointerdown" && e.pointerType === "mouse" && e.button !== 0) return;
    holding = true;
    milestones = { 25: false, 50: false, 75: false };
    holdStartTime = performance.now() - holdProgress * HOLD_DURATION;
    if (heartBtn) {
      heartBtn.classList.add("is-holding");
      if (e && e.pointerId !== undefined && heartBtn.setPointerCapture) {
        try { heartBtn.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }
    cancelAnimationFrame(holdRaf);
    holdRaf = requestAnimationFrame(holdTick);
  }

  function endHold() {
    if (!holding) return;
    holding = false;
    if (heartBtn) heartBtn.classList.remove("is-holding");
    cancelAnimationFrame(holdRaf);
    if (!completed) holdRaf = requestAnimationFrame(decayHold);
  }

  if (heartBtn) {
    heartBtn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    heartBtn.addEventListener("dragstart", function (e) { e.preventDefault(); });

    if (window.PointerEvent) {
      heartBtn.addEventListener("pointerdown", startHold);
      heartBtn.addEventListener("pointerup", endHold);
      heartBtn.addEventListener("pointercancel", endHold);
      heartBtn.addEventListener("lostpointercapture", endHold);
    } else {
      heartBtn.addEventListener("touchstart", function (e) { e.preventDefault(); startHold(e); }, { passive: false });
      heartBtn.addEventListener("touchend", endHold);
      heartBtn.addEventListener("touchcancel", endHold);
      heartBtn.addEventListener("mousedown", startHold);
      window.addEventListener("mouseup", endHold);
    }

    heartBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.code === "Space") {
        e.preventDefault();
        if (!completed) completeHold();
      }
    });
  }

  // ---------- KUPONLAR ----------
  var couponsList = document.getElementById("coupons-list");
  var selectedCoupons = [];

  function updateCouponBar() {
    var actionBar = document.getElementById("coupon-action");
    var note = document.getElementById("coupon-selected-note");
    if (!actionBar) return;
    if (selectedCoupons.length > 0) {
      actionBar.hidden = false;
      if (note) {
        note.textContent = selectedCoupons.length === 1
          ? "1 ta kupon tanlading — uni yuborishing mumkin!"
          : selectedCoupons.length + " ta kupon tanlading — barchasini yuborishing mumkin!";
      }
    } else {
      actionBar.hidden = true;
    }
  }

  if (couponsList && Array.isArray(cfg.coupons)) {
    cfg.coupons.forEach(function (coupon) {
      var ticket = document.createElement("button");
      ticket.type = "button";
      ticket.className = "coupon-ticket reveal";
      ticket.setAttribute("aria-pressed", "false");

      var stub = document.createElement("span");
      stub.className = "coupon-stub";
      var stubIcon = document.createElement("span");
      stubIcon.className = "stub-icon";
      stubIcon.setAttribute("aria-hidden", "true");
      stubIcon.textContent = "✉";
      var stubCode = document.createElement("span");
      stubCode.className = "stub-code";
      stubCode.textContent = coupon.code;
      stub.appendChild(stubIcon);
      stub.appendChild(stubCode);

      var main = document.createElement("span");
      main.className = "coupon-main";
      var h3 = document.createElement("h3");
      h3.textContent = coupon.title;
      var p = document.createElement("p");
      p.textContent = coupon.text;
      main.appendChild(h3);
      main.appendChild(p);

      var status = document.createElement("span");
      status.className = "coupon-status";
      status.textContent = "Olish";

      var stamp = document.createElement("span");
      stamp.className = "coupon-stamp";
      stamp.setAttribute("aria-hidden", "true");
      stamp.textContent = "FAOL";

      ticket.appendChild(stub);
      ticket.appendChild(main);
      ticket.appendChild(status);
      ticket.appendChild(stamp);

      ticket.addEventListener("click", function () {
        var idx = selectedCoupons.indexOf(coupon.code);
        var selected;
        if (idx === -1) {
          selectedCoupons.push(coupon.code);
          selected = true;
          burstFromElement(ticket, 10);
          playChime([81, 86], 0.08, 0.13);
        } else {
          selectedCoupons.splice(idx, 1);
          selected = false;
        }
        ticket.classList.toggle("is-selected", selected);
        ticket.setAttribute("aria-pressed", selected ? "true" : "false");
        status.textContent = selected ? "Olindi ✓" : "Olish";
        updateCouponBar();
      });

      couponsList.appendChild(ticket);
    });
  }

  // ---------- ULASHISH / YUBORISH ----------
  function fallbackCopy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function revealDirectTelegram() {
    if (!tgUsername) return;
    var wrap = document.getElementById("direct-tg-wrap");
    var link = document.getElementById("direct-tg-link");
    if (wrap && link) {
      link.href = "https://t.me/" + encodeURIComponent(tgUsername);
      wrap.hidden = false;
    }
  }

  revealDirectTelegram();

  // Pastdan chiqadigan yuborish oynasi (Telegram WebView, iOS, Android va PC uchun)
  var shareSheet = document.getElementById("share-sheet");
  var shareBackdrop = document.getElementById("share-sheet-backdrop");
  var shareClose = document.getElementById("share-sheet-close");
  var sharePreview = document.getElementById("share-preview");
  var shareTgLink = document.getElementById("sheet-tg-link");
  var shareNativeBtn = document.getElementById("sheet-native-share");
  var shareCopyBtn = document.getElementById("sheet-copy-btn");
  var currentShareText = "";

  function openShareSheet(text) {
    currentShareText = text;
    if (sharePreview) sharePreview.textContent = text;
    if (shareTgLink) {
      var shareUrl = window.location.origin + window.location.pathname + window.location.search;
      shareTgLink.href = "https://t.me/share/url?url=" + encodeURIComponent(shareUrl) + "&text=" + encodeURIComponent(text);
    }
    if (shareNativeBtn) {
      shareNativeBtn.hidden = !navigator.share;
    }
    if (shareSheet && shareBackdrop) {
      shareSheet.hidden = false;
      shareBackdrop.hidden = false;
      document.body.style.overflow = "hidden";
      if (shareClose) {
        setTimeout(function () {
          try { shareClose.focus({ preventScroll: true }); } catch (e) {}
        }, 60);
      }
    }
  }

  function closeShareSheet() {
    if (shareSheet) shareSheet.hidden = true;
    if (shareBackdrop) shareBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function copyAndInform(text) {
    closeShareSheet();
    return fallbackCopy(text).then(function (ok) {
      if (ok) {
        showToast("Matn nusxalandi! Uni Telegramda chatimizga yopishtirib yubor 💌", 4400);
      } else {
        showToast("Matnni yuqoridagi oynada belgilab nusxalashing mumkin 💌", 4200);
      }
      revealDirectTelegram();
    });
  }

  function sendText(text) {
    openShareSheet(text);
    return Promise.resolve();
  }

  if (shareClose) shareClose.addEventListener("click", closeShareSheet);
  if (shareBackdrop) shareBackdrop.addEventListener("click", closeShareSheet);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && shareSheet && !shareSheet.hidden) {
      closeShareSheet();
    }
  });

  if (shareTgLink) {
    shareTgLink.addEventListener("click", function () {
      setTimeout(closeShareSheet, 150);
    });
  }

  if (shareNativeBtn) {
    shareNativeBtn.addEventListener("click", function () {
      var textToShare = currentShareText;
      closeShareSheet();
      if (!navigator.share) {
        copyAndInform(textToShare);
        return;
      }
      try {
        Promise.resolve(navigator.share({ text: textToShare })).then(function () {
          showToast("Rahmat! Xabaring yuborildi 🤍", 2800);
        }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyAndInform(textToShare);
        });
      } catch (e) {
        copyAndInform(textToShare);
      }
    });
  }

  if (shareCopyBtn) {
    shareCopyBtn.addEventListener("click", function () {
      copyAndInform(currentShareText);
    });
  }

  var sendCouponsBtn = document.getElementById("send-coupons-btn");
  if (sendCouponsBtn) {
    sendCouponsBtn.addEventListener("click", function () {
      var chosen = cfg.coupons.filter(function (c) {
        return selectedCoupons.indexOf(c.code) !== -1;
      });
      if (!chosen.length) return;
      var lines = chosen.map(function (c) {
        return "• " + c.title + " (" + c.code + ")";
      });
      var message = "Kuponlaringni oldim 💌\n" + lines.join("\n") + "\nQachon ishlatsam bo‘ladi?";
      sendText(message);
    });
  }

  var shareTemplates = {
    forgive: "Xatingni o‘qidim. Kechirdim 🤍",
    upset: "Xatingni o‘qidim. Hali biroz xafaman, biroz vaqt kerak... Lekin yozganing uchun rahmat 🤍"
  };

  var shareButtons = document.querySelectorAll("[data-share-template]");
  for (var sb = 0; sb < shareButtons.length; sb++) {
    shareButtons[sb].addEventListener("click", function () {
      var key = this.getAttribute("data-share-template");
      if (shareTemplates[key]) sendText(shareTemplates[key]);
    });
  }

  var sendHerBtn = document.getElementById("send-her-message");
  var herTextarea = document.getElementById("her-message");
  if (sendHerBtn && herTextarea) {
    sendHerBtn.addEventListener("click", function () {
      var value = herTextarea.value.trim();
      if (!value) {
        herTextarea.focus();
        showToast("Avval yuragingdagilarni bir necha so‘z bilan yoz 🤍", 3000);
        return;
      }
      sendText(value);
    });
  }

  // ---------- HISSIYOT TUGMALARI ----------
  var feelButtons = document.querySelectorAll("[data-feel]");
  var feelPanels = {
    forgive: document.getElementById("panel-forgive"),
    upset: document.getElementById("panel-upset"),
    talk: document.getElementById("panel-talk")
  };

  for (var fb = 0; fb < feelButtons.length; fb++) {
    feelButtons[fb].addEventListener("click", function () {
      var key = this.getAttribute("data-feel");
      for (var i = 0; i < feelButtons.length; i++) {
        feelButtons[i].classList.toggle("is-active", feelButtons[i] === this);
        feelButtons[i].setAttribute("aria-pressed", feelButtons[i] === this ? "true" : "false");
      }
      Object.keys(feelPanels).forEach(function (panelKey) {
        if (feelPanels[panelKey]) {
          feelPanels[panelKey].hidden = panelKey !== key;
        }
      });

      if (key === "forgive") {
        burstFromElement(this, 26);
        playChime([74, 78, 81, 86], 0.1, 0.16);
      } else if (key === "upset") {
        playChime([76, 74], 0.22, 0.1);
      } else {
        setTimeout(function () {
          if (herTextarea && window.innerWidth < 768) {
            // Klaviatura ochilganda qulay bo‘lishi uchun fokus
            herTextarea.focus({ preventScroll: false });
          }
        }, 120);
      }
    });
  }

  // ---------- SKROLL VA OCHILISH ANIMASIYALARI ----------
  var progressBar = document.getElementById("scroll-progress-bar");
  var scrollTicking = false;

  function onScrollFrame() {
    scrollTicking = false;
    if (!progressBar) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  }

  window.addEventListener("scroll", function () {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });

  var scrollLinks = document.querySelectorAll("[data-scroll-to]");
  for (var sl = 0; sl < scrollLinks.length; sl++) {
    scrollLinks[sl].addEventListener("click", function () {
      var selector = this.getAttribute("data-scroll-to");
      var target = document.querySelector(selector);
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
    });
  }

  var revealObserver = null;
  if ("IntersectionObserver" in window && !reducedMotion) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });
  }

  var allReveals = document.querySelectorAll(".reveal");
  for (var r = 0; r < allReveals.length; r++) {
    if (revealObserver) {
      revealObserver.observe(allReveals[r]);
    } else {
      allReveals[r].classList.add("in-view");
    }
  }

  function refreshReveals() {
    var vh = window.innerHeight || 800;
    for (var i = 0; i < allReveals.length; i++) {
      var rect = allReveals[i].getBoundingClientRect();
      if (rect.top < vh * 0.92 && rect.bottom > 0) {
        allReveals[i].classList.add("in-view");
      }
    }
  }

  // ---------- ORQA FONDAGI SEKIN GULBARGGULAR (CANVAS) ----------
  var canvas = document.getElementById("petal-canvas");
  if (canvas && !reducedMotion && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var petals = [];
    var cw = 0;
    var ch = 0;
    var dpr = 1;
    var petalColors = [
      "rgba(217, 119, 140, 0.34)",
      "rgba(232, 166, 179, 0.38)",
      "rgba(190, 144, 83, 0.24)",
      "rgba(190, 70, 100, 0.2)"
    ];

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makePetal(randomY) {
      return {
        x: Math.random() * cw,
        y: randomY ? Math.random() * ch : -20 - Math.random() * 40,
        size: 4.5 + Math.random() * 5.5,
        speedY: 0.32 + Math.random() * 0.45,
        sway: 0.4 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.012,
        color: petalColors[Math.floor(Math.random() * petalColors.length)]
      };
    }

    resizeCanvas();
    var petalCount = cw < 600 ? 11 : 18;
    for (var pIdx = 0; pIdx < petalCount; pIdx++) {
      petals.push(makePetal(true));
    }

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 150);
    }, { passive: true });

    function drawPetals() {
      requestAnimationFrame(drawPetals);
      if (!opened || document.hidden) return;

      ctx.clearRect(0, 0, cw, ch);
      for (var i = 0; i < petals.length; i++) {
        var pt = petals[i];
        pt.phase += 0.012;
        pt.y += pt.speedY;
        pt.x += Math.sin(pt.phase) * pt.sway * 0.45;
        pt.angle += pt.spin;

        if (pt.y > ch + 25) {
          petals[i] = makePetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.angle);
        ctx.scale(1, 0.65 + Math.sin(pt.phase) * 0.2);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.bezierCurveTo(pt.size * 0.9, -pt.size * 0.6, pt.size * 0.8, pt.size * 0.8, 0, pt.size);
        ctx.bezierCurveTo(-pt.size * 0.8, pt.size * 0.8, -pt.size * 0.9, -pt.size * 0.6, 0, -pt.size);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(drawPetals);
  }

  // Sahifa foni ko‘rinishini avtomatik sozlash (birinchi bo‘lim tayyor)
  updateMusicButton();
})();
