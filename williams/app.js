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

  // ---------- Hero Black-to-Dozer Reveal ----------
  const heroSection = document.getElementById("heroSection");
  const replayBtn = document.getElementById("replayRevealBtn");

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

  if (replayBtn) {
    replayBtn.addEventListener("click", triggerHeroReveal);
  }

  triggerHeroReveal();
})();
