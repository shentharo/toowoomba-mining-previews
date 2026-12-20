(() => {
  const html = document.documentElement;

  // ---------- Theme Switcher ----------
  const themeButtons = document.querySelectorAll("[data-theme-set]");
  const savedTheme = (() => {
    try {
      return localStorage.getItem("williams-concept-theme");
    } catch {
      return null;
    }
  })();

  function applyTheme(theme) {
    const valid = ["forge", "quarry", "navy"];
    const next = valid.includes(theme) ? theme : "forge";
    html.setAttribute("data-theme", next);
    themeButtons.forEach((btn) => {
      const active = btn.getAttribute("data-theme-set") === next;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    try {
      localStorage.setItem("williams-concept-theme", next);
    } catch {
      // Ignore storage restrictions
    }
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-theme-set")));
  });
  if (savedTheme) applyTheme(savedTheme);

  // ---------- Mobile Drawer ----------
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = mobileDrawer.hasAttribute("hidden");
      if (isOpen) {
        mobileDrawer.removeAttribute("hidden");
        mobileBtn.setAttribute("aria-expanded", "true");
      } else {
        mobileDrawer.setAttribute("hidden", "");
        mobileBtn.setAttribute("aria-expanded", "false");
      }
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.setAttribute("hidden", "");
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---------- Interactive Mine-Spec Fit-Out Builder ----------
  const machineBtns = document.querySelectorAll("#machineChips .chip");
  const standardBtns = document.querySelectorAll("#standardChips .chip");
  const moduleChecks = document.querySelectorAll("#moduleList input[type='checkbox']");
  const fleetNote = document.getElementById("fleetNote");

  const sumMachine = document.getElementById("sumMachine");
  const sumStandard = document.getElementById("sumStandard");
  const sumCount = document.getElementById("sumCount");
  const sumList = document.getElementById("sumList");
  const estDaysEl = document.getElementById("estDays");
  const mailtoBtn = document.getElementById("mailtoBtn");
  const copySpecBtn = document.getElementById("copySpecBtn");
  const copyToast = document.getElementById("copyToast");

  let selectedMachine = "Dozer (D6–D11)";
  let baseDays = 4;
  let selectedStandard = "MDG15 Full Compliance";
  let stdDays = 1;

  function buildScopeText() {
    const picked = Array.from(moduleChecks)
      .filter((c) => c.checked)
      .map((c) => c.value);
    const totalDays =
      baseDays +
      stdDays +
      Array.from(moduleChecks)
        .filter((c) => c.checked)
        .reduce((acc, c) => acc + Number(c.dataset.days || 0), 0);

    const low = Math.max(2, totalDays - 1);
    const high = totalDays + 2;
    const note = (fleetNote && fleetNote.value.trim()) || "Not specified";

    const lines = [
      "Mine-Spec Fit-Out & Fabrication Enquiry — Williams Equipment Engineering",
      "-----------------------------------------------------------------------",
      `Machine Class: ${selectedMachine}`,
      `Site Compliance Standard: ${selectedStandard}`,
      `Indicative Turnaround: ${low}–${high} workshop days`,
      `Fleet ID / Target Date: ${note}`,
      "",
      "Requested Modules:",
      ...(picked.length ? picked.map((p) => `- ${p}`) : ["- General workshop inspection / custom scope"]),
    ];
    return { text: lines.join("\n"), picked, low, high };
  }

  function renderSummary() {
    const { text, picked, low, high } = buildScopeText();

    if (sumMachine) sumMachine.textContent = selectedMachine;
    if (sumStandard) sumStandard.textContent = selectedStandard;
    if (sumCount) sumCount.textContent = `${picked.length} ${picked.length === 1 ? "module" : "modules"}`;
    if (estDaysEl) estDaysEl.textContent = `${low}–${high}`;

    if (sumList) {
      sumList.innerHTML = "";
      if (picked.length === 0) {
        const li = document.createElement("li");
        li.textContent = "General workshop inspection / custom scope";
        sumList.appendChild(li);
      } else {
        picked.forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          sumList.appendChild(li);
        });
      }
    }

    moduleChecks.forEach((cb) => {
      const card = cb.closest(".module-card");
      if (card) card.classList.toggle("is-checked", cb.checked);
    });

    if (mailtoBtn) {
      const subject = encodeURIComponent(`Fit-Out Quote Enquiry: ${selectedMachine} (${selectedStandard})`);
      const body = encodeURIComponent(text);
      mailtoBtn.setAttribute("href", `mailto:info@williamsengineering.com.au?subject=${subject}&body=${body}`);
    }
  }

  machineBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      machineBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      selectedMachine = btn.dataset.machine || selectedMachine;
      baseDays = Number(btn.dataset.baseDays || 4);
      renderSummary();
    });
  });

  standardBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      standardBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      selectedStandard = btn.dataset.standard || selectedStandard;
      stdDays = Number(btn.dataset.stdDays || 0);
      renderSummary();
    });
  });

  moduleChecks.forEach((cb) => cb.addEventListener("change", renderSummary));
  if (fleetNote) fleetNote.addEventListener("input", renderSummary);

  // Preset buttons from showcase sections
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = btn.getAttribute("data-preset");
      if (preset === "access") {
        moduleChecks.forEach((cb) => {
          cb.checked =
            cb.value.includes("Access Stairs") ||
            cb.value.includes("MDG15 Audit") ||
            cb.value.includes("Abrasive Blast");
        });
      } else if (preset === "armour") {
        moduleChecks.forEach((cb) => {
          cb.checked =
            cb.value.includes("Blade / Bucket") ||
            cb.value.includes("Abrasive Blast") ||
            cb.value.includes("Recovery Points");
        });
      }
      renderSummary();
    });
  });

  if (copySpecBtn) {
    copySpecBtn.addEventListener("click", async () => {
      const { text } = buildScopeText();
      try {
        await navigator.clipboard.writeText(text);
        if (copyToast) {
          copyToast.hidden = false;
          setTimeout(() => {
            copyToast.hidden = true;
          }, 2600);
        }
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        if (copyToast) {
          copyToast.hidden = false;
          setTimeout(() => {
            copyToast.hidden = true;
          }, 2600);
        }
      }
    });
  }

  renderSummary();

  // ---------- Lifting Dozer Blade, Shattering Dirt & Hero Reveal ----------
  const heroSection = document.getElementById("heroSection");
  const replayBtn = document.getElementById("replayRevealBtn");
  const bladeStage = document.getElementById("bladeStage");
  const dirtCanvas = document.getElementById("dirtCanvas");
  const dirtImg = document.querySelector(".dirt-mound-img");

  function triggerHeroReveal() {
    if (!heroSection) return;
    heroSection.classList.remove("is-revealed");
    void heroSection.offsetWidth;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        heroSection.classList.add("is-revealed");
      });
    });
  }

  let rafId = null;
  let timerId = null;
  let chunks = [];
  let dust = [];
  let grit = [];

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function makeIrregularClip(rng, w, h) {
    const sides = 7 + Math.floor(rng() * 4);
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const ang = (i / sides) * Math.PI * 2 + (rng() - 0.5) * 0.28;
      const jitter = 0.72 + rng() * 0.42;
      pts.push([Math.cos(ang) * (w * 0.5) * jitter, Math.sin(ang) * (h * 0.5) * jitter]);
    }
    return pts;
  }

  function getDirtOpaqueTest(img) {
    try {
      const sampleW = 140;
      const sampleH = Math.max(20, Math.round(sampleW * (img.naturalHeight / img.naturalWidth)));
      const off = document.createElement("canvas");
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext("2d");
      octx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = octx.getImageData(0, 0, sampleW, sampleH).data;
      return (u, v) => {
        const sx = Math.min(sampleW - 1, Math.floor(u * sampleW));
        const sy = Math.min(sampleH - 1, Math.floor(v * sampleH));
        return data[(sy * sampleW + sx) * 4 + 3] >= 70;
      };
    } catch {
      // Fallback parabolic mound mask if canvas readback is tainted
      return (u, v) => v > 0.16 + Math.pow((u - 0.5) * 1.9, 2) * 0.78;
    }
  }

  function spawnPhotoDirtCascade(seedVal, progressSec) {
    if (!dirtCanvas || !dirtImg || !dirtImg.complete || !dirtImg.naturalWidth) return;
    const rng = seededRandom(seedVal || Date.now());
    chunks = [];
    dust = [];
    grit = [];

    const W = dirtCanvas.width; // 1140
    const bladeH = W * (546 / 1269); // ~490px
    const moundW = W * 0.91;
    const moundH = moundW * (dirtImg.naturalHeight / dirtImg.naturalWidth) * 1.16;
    const moundX = W * 0.045;
    const moundY = bladeH * (1 - 0.141) - moundH;

    const isOpaque = getDirtOpaqueTest(dirtImg);
    const natW = dirtImg.naturalWidth;
    const natH = dirtImg.naturalHeight;
    const cols = 28;
    const rows = 9;
    const cellW = moundW / cols;
    const cellH = moundH / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols;
        const v = (r + 0.5) / rows;
        if (!isOpaque(u, v)) continue;

        const delay = (1 - v) * 0.24 + rng() * 0.16;
        const drawW = cellW * (1.35 + rng() * 0.72);
        const drawH = cellH * (1.35 + rng() * 0.78);
        const srcW = (drawW / moundW) * natW;
        const srcH = (drawH / moundH) * natH;
        const srcX = Math.max(0, Math.min(natW - srcW, u * natW - srcW * 0.5));
        const srcY = Math.max(0, Math.min(natH - srcH, v * natH - srcH * 0.5));

        const ch = {
          x: moundX + u * moundW + (rng() - 0.5) * 14,
          y: moundY + v * moundH + (rng() - 0.5) * 10,
          w: drawW,
          h: drawH,
          sx: srcX,
          sy: srcY,
          sw: srcW,
          sh: srcH,
          vx: (u - 0.5) * 140 + (rng() - 0.5) * 110,
          vy: 40 + v * 150 + rng() * 140,
          g: 980 + rng() * 520,
          rot: (rng() - 0.5) * 0.25,
          vr: (rng() - 0.5) * 5.2,
          delay,
          alpha: 0.96 + rng() * 0.04,
          clip: makeIrregularClip(rng, drawW, drawH),
        };
        if (progressSec > 0) {
          const eff = Math.max(0, progressSec - ch.delay);
          ch.x += ch.vx * eff;
          ch.y += ch.vy * eff + 0.5 * ch.g * eff * eff;
          ch.vy += ch.g * eff;
          ch.rot += ch.vr * eff;
        }
        chunks.push(ch);
      }
    }

    const crumbCols = ["#6a3b22", "#884a2a", "#4f2d1b", "#9d5730", "#3d2c23", "#735844"];
    for (let i = 0; i < 240; i++) {
      const u = 0.06 + (rng() + rng()) * 0.44;
      const g = {
        x: moundX + u * moundW + (rng() - 0.5) * 40,
        y: moundY + moundH * (0.28 + rng() * 0.72),
        vx: (u - 0.5) * 120 + (rng() - 0.5) * 160,
        vy: 80 + rng() * 240,
        g: 820 + rng() * 480,
        r: 1.5 + rng() * 3.8,
        delay: rng() * 0.25,
        col: crumbCols[Math.floor(rng() * crumbCols.length)],
        alpha: 0.65 + rng() * 0.35,
      };
      if (progressSec > 0) {
        const eff = Math.max(0, progressSec - g.delay);
        g.x += g.vx * eff;
        g.y += g.vy * eff + 0.5 * g.g * eff * eff;
        g.vy += g.g * eff;
      }
      grit.push(g);
    }

    for (let i = 0; i < 32; i++) {
      const u = 0.07 + rng() * 0.86;
      const d = {
        x: u * W,
        y: moundY + moundH * (0.35 + rng() * 0.75),
        vx: (u - 0.5) * 85 + (rng() - 0.5) * 40,
        vy: 90 + rng() * 140,
        r: 52 + rng() * 110,
        grow: 55 + rng() * 48,
        alpha: 0.14 + rng() * 0.16,
        col: rng() > 0.42 ? "142, 82, 46" : "98, 66, 44",
      };
      if (progressSec > 0) {
        const eff = progressSec * 0.92;
        d.x += d.vx * eff;
        d.y += d.vy * eff;
        d.r += d.grow * eff;
        d.alpha *= 0.86;
      }
      dust.push(d);
    }
  }

  function drawCascade() {
    if (!dirtCanvas) return;
    const ctx = dirtCanvas.getContext("2d");
    ctx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);

    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      if (d.alpha <= 0.008) continue;
      const grad = ctx.createRadialGradient(d.x, d.y, d.r * 0.08, d.x, d.y, d.r);
      grad.addColorStop(0, `rgba(${d.col}, ${d.alpha.toFixed(3)})`);
      grad.addColorStop(0.52, `rgba(${d.col}, ${(d.alpha * 0.45).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${d.col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      if (ch.y - ch.h > dirtCanvas.height + 50 || ch.alpha <= 0.01) continue;
      ctx.save();
      ctx.translate(ch.x, ch.y);
      ctx.rotate(ch.rot);
      ctx.globalAlpha = ch.alpha;
      ctx.beginPath();
      ctx.moveTo(ch.clip[0][0], ch.clip[0][1]);
      for (let j = 1; j < ch.clip.length; j++) {
        ctx.lineTo(ch.clip[j][0], ch.clip[j][1]);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(dirtImg, ch.sx, ch.sy, ch.sw, ch.sh, -ch.w * 0.5, -ch.h * 0.5, ch.w, ch.h);
      ctx.restore();
    }

    for (let i = 0; i < grit.length; i++) {
      const g = grit[i];
      if (g.y > dirtCanvas.height + 20 || g.alpha <= 0.01) continue;
      ctx.globalAlpha = g.alpha;
      ctx.fillStyle = g.col;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function animateCascade(startWall, prevWall) {
    if (!dirtCanvas) return;
    const now = performance.now();
    const elapsed = (now - startWall) / 1000;
    const dt = Math.min(0.032, (now - prevWall) / 1000);
    let alive = false;

    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += d.grow * dt;
      d.alpha = Math.max(0, d.alpha - dt * 0.14);
      if (d.alpha > 0.01) alive = true;
    }
    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      if (elapsed > ch.delay) {
        ch.x += ch.vx * dt;
        ch.vy += ch.g * dt;
        ch.y += ch.vy * dt;
        ch.rot += ch.vr * dt;
      }
      if (ch.y - ch.h < dirtCanvas.height + 40) alive = true;
    }
    for (let i = 0; i < grit.length; i++) {
      const g = grit[i];
      if (elapsed > g.delay) {
        g.x += g.vx * dt;
        g.vy += g.g * dt;
        g.y += g.vy * dt;
      }
      if (g.y < dirtCanvas.height + 20) alive = true;
    }

    drawCascade();
    if (alive) {
      rafId = requestAnimationFrame(() => animateCascade(startWall, now));
    } else {
      dirtCanvas.getContext("2d").clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
      rafId = null;
    }
  }

  function clearBladeAnim() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (timerId) { clearTimeout(timerId); timerId = null; }
  }

  function setBladeState(mode) {
    if (!bladeStage || !dirtCanvas) return;
    clearBladeAnim();
    const ctx = dirtCanvas.getContext("2d");
    if (mode === "dirt") {
      ctx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
      bladeStage.className = "blade-stage is-reset-instant is-dirt";
      void bladeStage.offsetWidth;
      bladeStage.classList.remove("is-reset-instant");
    } else if (mode === "falling") {
      bladeStage.className = "blade-stage is-reset-instant is-falling";
      void bladeStage.offsetWidth;
      bladeStage.classList.remove("is-reset-instant");
      const go = () => {
        spawnPhotoDirtCascade(91827, 0.34);
        drawCascade();
      };
      if (dirtImg && dirtImg.complete && dirtImg.naturalWidth) go();
      else if (dirtImg) dirtImg.addEventListener("load", go, { once: true });
    } else if (mode === "lifted") {
      ctx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
      bladeStage.className = "blade-stage is-reset-instant";
      void bladeStage.offsetWidth;
      bladeStage.classList.remove("is-reset-instant");
    }
  }

  function runBladeSequence() {
    if (!bladeStage) {
      triggerHeroReveal();
      return;
    }
    setBladeState("dirt");
    triggerHeroReveal();
    timerId = setTimeout(() => {
      const go = () => {
        spawnPhotoDirtCascade(Date.now(), 0);
        bladeStage.classList.remove("is-dirt");
        bladeStage.classList.add("is-animating-drop");
        const t0 = performance.now();
        animateCascade(t0, t0);
        timerId = setTimeout(() => {
          bladeStage.classList.remove("is-animating-drop");
        }, 1620);
      };
      if (dirtImg && dirtImg.complete && dirtImg.naturalWidth) go();
      else if (dirtImg) dirtImg.addEventListener("load", go, { once: true });
    }, 520);
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", runBladeSequence);
  }

  const params = new URLSearchParams(window.location.search);
  const forcedState = params.get("state");
  if (forcedState === "dirt" || forcedState === "falling" || forcedState === "lifted") {
    setBladeState(forcedState);
    if (heroSection) heroSection.classList.add("is-revealed");
  } else {
    runBladeSequence();
  }
})();
