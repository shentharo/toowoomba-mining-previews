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

  // ---------- Lifting Dozer Blade: Jiggle, Prettier Dirt Cascade & Scroll-Up Drop ----------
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
  let timers = [];
  let scrollTimer1 = null;
  let scrollTimer2 = null;
  let spriteBank = [];
  let clods = [];
  let grains = [];
  let dust = [];
  let isIntroRunning = false;
  let isScrollPeeking = false;
  let scrollCooldownUntil = 0;

  function clearScrollTimers() {
    if (scrollTimer1) { clearTimeout(scrollTimer1); scrollTimer1 = null; }
    if (scrollTimer2) { clearTimeout(scrollTimer2); scrollTimer2 = null; }
  }

  function clearBladeAnim() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    while (timers.length) clearTimeout(timers.pop());
    clearScrollTimers();
  }

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Keep canvas height synchronized cleanly to actual rendered buffer
  function syncCanvasSize() {
    if (!dirtCanvas || !bladeStage) return { W: 1140, H: 860 };
    const W = Math.max(320, Math.round(bladeStage.getBoundingClientRect().width || 1140));
    const H = Math.round(Math.max(460, Math.min(860, W * 0.72 + 120)));
    if (dirtCanvas.width !== W || dirtCanvas.height !== H) {
      dirtCanvas.width = W;
      dirtCanvas.height = H;
    }
    dirtCanvas.style.height = H + "px";
    return { W, H };
  }

  // Build 18 soft-feathered 3D-shaded real-photo soil/pebble sprites (zero harsh polygon cut edges!)
  function ensureSpriteBank(img) {
    if (spriteBank.length || !img || !img.complete || !img.naturalWidth) return;
    const rng = seededRandom(202612);
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;

    for (let i = 0; i < 18; i++) {
      const sz = 44 + Math.floor(rng() * 20);
      const off = document.createElement("canvas");
      off.width = sz;
      off.height = sz;
      const octx = off.getContext("2d");

      // Pick a rich soil/clod patch from the real mound photograph
      const patchW = natW * (0.045 + rng() * 0.045);
      const patchH = natH * (0.20 + rng() * 0.22);
      const sx = natW * (0.12 + rng() * 0.72) - patchW * 0.5;
      const sy = natH * (0.42 + rng() * 0.44) - patchH * 0.5;

      // Soft organic multi-lobe silhouette mask so edges look crumbly & natural
      octx.save();
      octx.beginPath();
      const sides = 10;
      for (let s = 0; s < sides; s++) {
        const ang = (s / sides) * Math.PI * 2;
        const rad = (sz * 0.42) * (0.76 + rng() * 0.24);
        const px = sz * 0.5 + Math.cos(ang) * rad;
        const py = sz * 0.5 + Math.sin(ang) * rad;
        if (s === 0) octx.moveTo(px, py);
        else octx.lineTo(px, py);
      }
      octx.closePath();
      octx.clip();

      octx.drawImage(
        img,
        Math.max(0, Math.min(natW - patchW, sx)),
        Math.max(0, Math.min(natH - patchH, sy)),
        patchW,
        patchH,
        0, 0, sz, sz
      );

      // Subtle 3D daylight top highlight + earthy underside shadow
      const shade = octx.createLinearGradient(0, 0, 0, sz);
      shade.addColorStop(0, "rgba(255, 224, 185, 0.14)");
      shade.addColorStop(0.55, "rgba(0, 0, 0, 0)");
      shade.addColorStop(1, "rgba(22, 10, 4, 0.42)");
      octx.fillStyle = shade;
      octx.fillRect(0, 0, sz, sz);
      octx.restore();

      // Feather outer alpha smoothly so zero harsh cutout edge ever appears
      octx.globalCompositeOperation = "destination-in";
      const feather = octx.createRadialGradient(sz * 0.5, sz * 0.5, sz * 0.18, sz * 0.5, sz * 0.5, sz * 0.47);
      feather.addColorStop(0, "rgba(0,0,0,1)");
      feather.addColorStop(0.68, "rgba(0,0,0,0.92)");
      feather.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = feather;
      octx.fillRect(0, 0, sz, sz);
      octx.globalCompositeOperation = "source-over";

      spriteBank.push(off);
    }
  }

  function getBladeGeometry(W) {
    const isPhone = W <= 780;
    const bladeW = isPhone ? W * 1.28 : W;
    const bladeLeft = isPhone ? -W * 0.14 : 0;
    const bladeH = bladeW * (isPhone ? 547 / 1269 : 546 / 1269);
    const moundW = bladeW * 0.91;
    const moundX = bladeLeft + bladeW * 0.045;
    const imgRatio = (dirtImg && dirtImg.naturalWidth) ? (dirtImg.naturalHeight / dirtImg.naturalWidth) : 0.16;
    const moundH = moundW * imgRatio * 1.16;
    const edgeY = bladeH * (1 - 0.141);
    return { bladeW, bladeLeft, bladeH, moundX, moundW, moundH, moundY: edgeY - moundH, edgeY };
  }

  // Light pre-drop trickle during the blade's hydraulic jiggle
  function spawnJiggleTrickle() {
    if (!dirtCanvas) return;
    const { W } = syncCanvasSize();
    const geom = getBladeGeometry(W);
    const rng = seededRandom(Date.now());
    const tonePalette = ["#7d4426", "#9a5630", "#593420", "#b2693a", "#4a392d", "#8d6a4e"];

    for (let i = 0; i < 48; i++) {
      const u = 0.08 + rng() * 0.84;
      grains.push({
        x: geom.moundX + u * geom.moundW + (rng() - 0.5) * 18,
        y: geom.edgeY - rng() * 14,
        vx: (u - 0.5) * 40 + (rng() - 0.5) * 35,
        vy: 35 + rng() * 120,
        g: 760 + rng() * 340,
        r: 1.0 + rng() * 2.1,
        len: 4 + rng() * 8,
        delay: rng() * 0.34,
        col: tonePalette[Math.floor(rng() * tonePalette.length)],
        alpha: 0.72 + rng() * 0.28,
        drag: 0.992,
      });
    }
    for (let i = 0; i < 10; i++) {
      const u = 0.12 + rng() * 0.76;
      dust.push({
        x: geom.moundX + u * geom.moundW,
        y: geom.edgeY - 6 + rng() * 16,
        vx: (u - 0.5) * 40 + (rng() - 0.5) * 28,
        vy: 28 + rng() * 62,
        r: W * (0.045 + rng() * 0.045),
        grow: W * 0.06,
        alpha: 0.10 + rng() * 0.09,
        col: rng() > 0.4 ? "178, 108, 64" : "126, 86, 56",
      });
    }
  }

  // Prettier 3-layer photorealistic dirt cascade: soft-feathered 3D photo clods + silky grain stream + warm backlit dust
  function spawnPrettyDirtCascade(seedVal, progressSec, append) {
    if (!dirtCanvas || !dirtImg || !dirtImg.complete || !dirtImg.naturalWidth) return;
    ensureSpriteBank(dirtImg);
    const { W, H } = syncCanvasSize();
    const geom = getBladeGeometry(W);
    const rng = seededRandom(seedVal || Date.now());
    const scale = W / 1140;

    if (!append) {
      clods = [];
      grains = [];
      dust = [];
    }

    // Layer 1: Rich warm backlit Queensland ochre & loam dust plumes
    const dustCount = 42;
    for (let i = 0; i < dustCount; i++) {
      const u = 0.05 + rng() * 0.9;
      const d = {
        x: geom.moundX + u * geom.moundW,
        y: geom.moundY + geom.moundH * (0.42 + rng() * 0.65),
        vx: (u - 0.5) * 95 * scale + (rng() - 0.5) * 40 * scale,
        vy: (80 + rng() * 130) * Math.max(0.55, scale),
        r: W * (0.065 + rng() * 0.095),
        grow: W * (0.055 + rng() * 0.05),
        alpha: 0.17 + rng() * 0.17,
        col: rng() > 0.42 ? "172, 102, 58" : "120, 78, 50",
      };
      if (progressSec > 0) {
        const eff = progressSec * 0.85;
        d.x += d.vx * eff;
        d.y += d.vy * eff;
        d.r += d.grow * eff;
        d.alpha *= 0.88;
      }
      dust.push(d);
    }

    // Layer 2: Lush soft-feathered 3D-shaded real-photo soil clods & pebbles (~145)
    const clodCount = 145;
    const pScale = Math.max(0.66, W / 1020);
    for (let i = 0; i < clodCount; i++) {
      const u = 0.04 + ((rng() + rng()) * 0.5) * 0.92;
      const arch = Math.sin(((u - 0.04) / 0.92) * Math.PI);
      const v = 0.18 + rng() * 0.82;
      const baseY = geom.edgeY - (1 - v) * geom.moundH * (0.55 + arch * 0.55);
      const size = (12 + Math.pow(rng(), 1.35) * 26) * pScale;
      const delay = (1 - v) * 0.22 + rng() * 0.14;

      const c = {
        x: geom.moundX + u * geom.moundW + (rng() - 0.5) * 22 * pScale,
        y: baseY + (rng() - 0.5) * 12 * pScale,
        vx: (u - 0.5) * 135 * pScale + (rng() - 0.5) * 85 * pScale,
        vy: (48 + v * 145 + rng() * 125) * pScale,
        g: (860 + rng() * 380) * pScale,
        rot: rng() * Math.PI * 2,
        vr: (rng() - 0.5) * 3.8,
        sz: size,
        sprite: spriteBank[Math.floor(rng() * spriteBank.length)],
        delay,
        alpha: 0.92 + rng() * 0.08,
        drag: 0.992,
      };
      if (progressSec > 0) {
        const eff = Math.max(0, progressSec - c.delay);
        c.x += c.vx * eff;
        c.y += c.vy * eff + 0.5 * c.g * eff * eff;
        c.vy += c.g * eff;
        c.rot += c.vr * eff;
        const fadeStart = H * 0.78;
        if (c.y > fadeStart) c.alpha *= Math.max(0, 1 - (c.y - fadeStart) / (H * 0.24));
      }
      clods.push(c);
    }

    // Layer 3: Soft round cascading earth crumbs & fine soil specks (NO vertical rain lines!)
    const grainCols = [
      "#8b4c28", "#a86236", "#643a22", "#be7440",
      "#4f3829", "#946f50", "#734226", "#c48452"
    ];
    for (let i = 0; i < 420; i++) {
      const u = 0.04 + ((rng() + rng()) * 0.5) * 0.92;
      const arch = Math.sin(((u - 0.04) / 0.92) * Math.PI);
      const v = rng();
      const delay = (1 - v) * 0.26 + rng() * 0.20;
      const g = {
        x: geom.moundX + u * geom.moundW + (rng() - 0.5) * 28 * pScale,
        y: geom.edgeY - (1 - v) * geom.moundH * (0.45 + arch * 0.58),
        vx: (u - 0.5) * 120 * pScale + (rng() - 0.5) * 125 * pScale,
        vy: (65 + rng() * 210) * pScale,
        g: (740 + rng() * 400) * pScale,
        r: (1.2 + rng() * 3.0) * pScale,
        delay,
        col: grainCols[Math.floor(rng() * grainCols.length)],
        alpha: 0.62 + rng() * 0.36,
        drag: 0.990,
      };
      if (progressSec > 0) {
        const eff = Math.max(0, progressSec - g.delay);
        g.x += g.vx * eff;
        g.y += g.vy * eff + 0.5 * g.g * eff * eff;
        g.vy += g.g * eff;
        const fadeStart = H * 0.78;
        if (g.y > fadeStart) g.alpha *= Math.max(0, 1 - (g.y - fadeStart) / (H * 0.24));
      }
      grains.push(g);
    }
  }

  function drawCascade() {
    if (!dirtCanvas) return;
    const ctx = dirtCanvas.getContext("2d");
    const H = dirtCanvas.height;
    ctx.clearRect(0, 0, dirtCanvas.width, H);

    // 1. Silky warm ochre dust veil
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      if (d.alpha <= 0.006) continue;
      const grad = ctx.createRadialGradient(d.x, d.y, d.r * 0.06, d.x, d.y, d.r);
      grad.addColorStop(0, `rgba(${d.col}, ${d.alpha.toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${d.col}, ${(d.alpha * 0.42).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${d.col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Soft round tumbling earth crumbs & fine soil specks
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      if (g.y > H + 20 || g.alpha <= 0.015) continue;
      ctx.globalAlpha = g.alpha;
      ctx.fillStyle = g.col;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Soft-feathered 3D photo soil clods & pebbles
    for (let i = 0; i < clods.length; i++) {
      const c = clods[i];
      if (!c.sprite || c.y - c.sz > H + 40 || c.alpha <= 0.015) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = c.alpha;
      ctx.drawImage(c.sprite, -c.sz * 0.5, -c.sz * 0.5, c.sz, c.sz);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function animateCascade(startWall, prevWall) {
    if (!dirtCanvas) return;
    const now = performance.now();
    const elapsed = (now - startWall) / 1000;
    const dt = Math.min(0.032, (now - prevWall) / 1000);
    const H = dirtCanvas.height;
    const fadeStart = H * 0.72;
    let alive = false;

    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += d.grow * dt;
      d.alpha = Math.max(0, d.alpha - dt * 0.13);
      if (d.alpha > 0.008) alive = true;
    }

    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      if (elapsed > g.delay) {
        g.vx *= g.drag;
        g.x += g.vx * dt;
        g.vy += g.g * dt;
        g.y += g.vy * dt;
        if (g.y > fadeStart) g.alpha = Math.max(0, g.alpha - dt * 2.4);
      }
      if (g.y < H + 20 && g.alpha > 0.015) alive = true;
    }

    for (let i = 0; i < clods.length; i++) {
      const c = clods[i];
      if (elapsed > c.delay) {
        c.vx *= c.drag;
        c.x += c.vx * dt;
        c.vy += c.g * dt;
        c.y += c.vy * dt;
        c.rot += c.vr * dt;
        if (c.y > fadeStart) c.alpha = Math.max(0, c.alpha - dt * 2.2);
      }
      if (c.y - c.sz < H + 40 && c.alpha > 0.015) alive = true;
    }

    drawCascade();
    if (alive) {
      rafId = requestAnimationFrame(() => animateCascade(startWall, now));
    } else {
      dirtCanvas.getContext("2d").clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
      rafId = null;
    }
  }

  function setBladeState(mode) {
    if (!bladeStage || !dirtCanvas) return;
    clearBladeAnim();
    isIntroRunning = false;
    isScrollPeeking = false;
    syncCanvasSize();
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
        syncCanvasSize();
        spawnPrettyDirtCascade(91827, 0.34, false);
        drawCascade();
      };
      if (dirtImg && dirtImg.complete && dirtImg.naturalWidth) go();
      else if (dirtImg) dirtImg.addEventListener("load", go, { once: true });
    } else if (mode === "scrollpeek") {
      ctx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
      bladeStage.className = "blade-stage is-reset-instant is-scroll-peek";
      void bladeStage.offsetWidth;
      bladeStage.classList.remove("is-reset-instant");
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
    clearBladeAnim();
    isIntroRunning = true;
    isScrollPeeking = false;
    syncCanvasSize();
    const ctx = dirtCanvas.getContext("2d");
    ctx.clearRect(0, 0, dirtCanvas.width, dirtCanvas.height);
    bladeStage.className = "blade-stage is-reset-instant is-dirt";
    void bladeStage.offsetWidth;
    bladeStage.classList.remove("is-reset-instant");
    triggerHeroReveal();

    // Stage 1 (360ms): Snappy hydraulic jiggle shakes initial loose crumbs & dust free
    timers.push(setTimeout(() => {
      bladeStage.classList.add("is-jiggling");
      clods = [];
      grains = [];
      dust = [];
      spawnJiggleTrickle();
      const jt0 = performance.now();
      animateCascade(jt0, jt0);

      // Stage 2 (920ms): Full prettier dirt cascade releases as blade lifts smoothly up
      timers.push(setTimeout(() => {
        const go = () => {
          spawnPrettyDirtCascade(Date.now(), 0, true);
          bladeStage.classList.remove("is-dirt", "is-jiggling");
          bladeStage.classList.add("is-animating-drop");
          // Release intro lock right as lift begins so user can scroll immediately
          isIntroRunning = false;
          scrollCooldownUntil = 0;
          if (!rafId) {
            const t0 = performance.now();
            animateCascade(t0, t0);
          }
          timers.push(setTimeout(() => {
            bladeStage.classList.remove("is-animating-drop");
          }, 1520));
        };
        if (dirtImg && dirtImg.complete && dirtImg.naturalWidth) go();
        else if (dirtImg) dirtImg.addEventListener("load", go, { once: true });
      }, 560));
    }, 360));
  }

  // Scroll-up blade motion across scroll, wheel, AND touch:
  // Scrolling DOWN always does nothing; scrolling UP drops the blade down then lifts right back up.
  let lastScrollY = window.scrollY || 0;
  let upAccum = 0;
  let lastTouchY = null;

  function triggerScrollBladeCycle() {
    if (!bladeStage || isIntroRunning || isScrollPeeking) return;
    const now = performance.now();
    if (now < scrollCooldownUntil) return;
    isScrollPeeking = true;
    clearScrollTimers();
    bladeStage.classList.remove("is-animating-drop", "is-scroll-return");
    bladeStage.classList.add("is-scroll-peek");

    // Hold briefly at lowered depth, then lift smoothly back up to docked cutting edge
    scrollTimer1 = setTimeout(() => {
      bladeStage.classList.remove("is-scroll-peek");
      bladeStage.classList.add("is-scroll-return");
      scrollTimer2 = setTimeout(() => {
        bladeStage.classList.remove("is-scroll-return");
        isScrollPeeking = false;
        scrollCooldownUntil = performance.now() + 180;
      }, 620);
    }, 280);
  }

  window.addEventListener("scroll", () => {
    const currentY = window.scrollY || 0;
    const delta = currentY - lastScrollY;
    lastScrollY = currentY;
    if (isIntroRunning) return;
    if (delta > 0) {
      upAccum = 0;
    } else if (delta < 0) {
      upAccum += Math.abs(delta);
      if (upAccum >= 12) {
        upAccum = 0;
        triggerScrollBladeCycle();
      }
    }
  }, { passive: true });

  window.addEventListener("wheel", (e) => {
    if (isIntroRunning) return;
    if (e.deltaY > 4) {
      upAccum = 0;
    } else if (e.deltaY < -6) {
      triggerScrollBladeCycle();
    }
  }, { passive: true });

  window.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches.length) {
      lastTouchY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (isIntroRunning || !e.touches || !e.touches.length || lastTouchY === null) return;
    const y = e.touches[0].clientY;
    const fingerDelta = y - lastTouchY;
    lastTouchY = y;
    // Dragging finger DOWN scrolls the page UP
    if (fingerDelta > 14) {
      triggerScrollBladeCycle();
    } else if (fingerDelta < -10) {
      upAccum = 0;
    }
  }, { passive: true });

  window.addEventListener("resize", () => {
    const prevW = dirtCanvas ? dirtCanvas.width : 0;
    const { W } = syncCanvasSize();
    if (W !== prevW && (clods.length || grains.length || dust.length)) {
      drawCascade();
    }
  });

  if (replayBtn) {
    replayBtn.addEventListener("click", runBladeSequence);
  }

  const params = new URLSearchParams(window.location.search);
  const forcedState = params.get("state");
  if (forcedState === "dirt" || forcedState === "falling" || forcedState === "lifted" || forcedState === "scrollpeek") {
    setBladeState(forcedState);
    if (heroSection) heroSection.classList.add("is-revealed");
  } else {
    runBladeSequence();
  }
})();
