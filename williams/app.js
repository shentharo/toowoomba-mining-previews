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

  // ---------- Hero Video & Theme-Reactive Welding Ember FX ----------
  const heroVideo = document.getElementById("heroVideo");
  const heroCanvas = document.getElementById("heroFxCanvas");
  const motionBtn = document.getElementById("motionToggleBtn");
  const motionLabel = document.getElementById("motionToggleLabel");
  const prefersReduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let motionPaused = prefersReduced;
  let rafId = null;

  function themeFxPalette() {
    const t = html.getAttribute("data-theme") || "forge";
    if (t === "navy") {
      return { ember: "125, 211, 252", hot: "224, 242, 254", beam: "56, 189, 248" };
    }
    if (t === "quarry") {
      return { ember: "245, 158, 11", hot: "254, 243, 199", beam: "217, 119, 6" };
    }
    return { ember: "245, 158, 11", hot: "255, 237, 213", beam: "251, 146, 60" };
  }

  let fxWidth = 0;
  let fxHeight = 0;
  let particles = [];
  const ctx = heroCanvas ? heroCanvas.getContext("2d") : null;

  function spawnEmber(randomLife = false) {
    const originX = fxWidth * (0.68 + Math.random() * 0.28);
    const originY = fxHeight * (0.48 + Math.random() * 0.42);
    return {
      x: originX,
      y: originY,
      vx: -0.35 - Math.random() * 0.95,
      vy: -0.45 - Math.random() * 1.45,
      r: 1.0 + Math.random() * 2.2,
      life: randomLife ? Math.random() : 0,
      maxLife: 1.0,
      speed: 0.004 + Math.random() * 0.008,
      flicker: Math.random() * Math.PI * 2,
    };
  }

  function resizeFx() {
    if (!heroCanvas || !ctx) return;
    const rect = heroCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxWidth = Math.max(1, rect.width);
    fxHeight = Math.max(1, rect.height);
    heroCanvas.width = Math.round(fxWidth * dpr);
    heroCanvas.height = Math.round(fxHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (particles.length === 0) {
      particles = Array.from({ length: 38 }, () => spawnEmber(true));
    }
  }

  function drawFx(now) {
    if (!ctx || motionPaused || document.hidden) {
      rafId = null;
      return;
    }
    const pal = themeFxPalette();
    ctx.clearRect(0, 0, fxWidth, fxHeight);

    // Subtle drifting high-bay volumetric light beam
    const shift = Math.sin(now * 0.00028) * 32;
    const grad = ctx.createLinearGradient(fxWidth * 0.52 + shift, 0, fxWidth * 0.85 + shift, fxHeight);
    grad.addColorStop(0, `rgba(${pal.beam}, 0.09)`);
    grad.addColorStop(0.55, `rgba(${pal.beam}, 0.03)`);
    grad.addColorStop(1, `rgba(${pal.beam}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fxWidth * 0.45 + shift, 0);
    ctx.lineTo(fxWidth * 0.92 + shift, 0);
    ctx.lineTo(fxWidth + shift, fxHeight);
    ctx.lineTo(fxWidth * 0.58 + shift, fxHeight);
    ctx.closePath();
    ctx.fill();

    // Warm welding sparks & drifting workshop embers
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx + Math.sin(now * 0.002 + p.flicker) * 0.22;
      p.y += p.vy;
      p.life += p.speed;
      if (p.life >= p.maxLife || p.y < -12 || p.x < -12) {
        particles[i] = spawnEmber(false);
        continue;
      }
      const fade = Math.sin(p.life * Math.PI);
      const alpha = fade * (0.55 + 0.35 * Math.sin(now * 0.015 + p.flicker));

      ctx.strokeStyle = `rgba(${pal.ember}, ${alpha * 0.7})`;
      ctx.lineWidth = Math.max(0.8, p.r * 0.7);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 3.8, p.y - p.vy * 3.8);
      ctx.stroke();

      ctx.fillStyle = `rgba(${pal.hot}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(drawFx);
  }

  function syncMotionState() {
    if (heroVideo) {
      if (motionPaused) {
        heroVideo.pause();
      } else {
        heroVideo.play().catch(() => {});
      }
    }
    if (motionBtn) {
      motionBtn.classList.toggle("is-paused", motionPaused);
      motionBtn.setAttribute("aria-pressed", motionPaused ? "true" : "false");
      motionBtn.setAttribute("aria-label", motionPaused ? "Play hero motion" : "Pause hero motion");
    }
    if (motionLabel) {
      motionLabel.textContent = motionPaused ? "Play Motion" : "Pause Motion";
    }
    if (motionPaused) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx) ctx.clearRect(0, 0, fxWidth, fxHeight);
    } else if (ctx && rafId === null && !document.hidden) {
      resizeFx();
      rafId = requestAnimationFrame(drawFx);
    }
  }

  if (motionBtn) {
    motionBtn.addEventListener("click", () => {
      motionPaused = !motionPaused;
      syncMotionState();
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (!motionPaused) {
      syncMotionState();
    }
  });

  if (heroCanvas) {
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(resizeFx).observe(heroCanvas);
    } else {
      window.addEventListener("resize", resizeFx);
    }
  }

  syncMotionState();
})();
