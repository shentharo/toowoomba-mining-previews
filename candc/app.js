/* ==========================================================================
   C&C Machining & Engineering — Interactive Concept B Photorealistic CNC Engine
   Exact geometry.json kinematics + Real Photographic Twin-Claw Gantry + Quote Builder
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     EMBEDDED FALLBACK GEOMETRY (Matches candc/assets/cnc/geometry.json 1:1)
     Updated dynamically if geometry.json loads over HTTP.
     ------------------------------------------------------------------------ */
  const DEFAULT_GEOMETRY = {
    headerWidthPx: 1344,
    headerHeightPx: 378,
    headerAspect: 3.555556,
    railTravelMinCx: 28.5714,
    railTravelMaxCx: 85.2679,
    gantryY: 0.0,
    gantryWidth: 16.4435,
    gantryHeight: 88.0952,
    gantryClawAnchorX: 55.6561,
    gantryClawAnchorY: 79.8799,
    pockets: [
      {
        index: 0, id: 'cnc', toolNumber: 'T01', label: 'CNC',
        toolName: 'Ø80 FACE MILL', sectionId: 'cnc', xMm: 112.0,
        toolFile: './assets/cnc/tool-1-cnc.webp',
        plateLeft: 25.0744, plateTop: 28.3069, plateWidth: 7.0685, plateHeight: 7.672,
        plateCx: 28.5714, toolCx: 28.5714, toolTop: 35.9788,
        toolWidth: 7.7381, toolHeight: 32.8042
      },
      {
        index: 1, id: 'boring', toolNumber: 'T02', label: 'BORING',
        toolName: '5T BORING BAR', sectionId: 'boring', xMm: 328.5,
        toolFile: './assets/cnc/tool-2-boring.webp',
        plateLeft: 33.0357, plateTop: 28.3069, plateWidth: 7.2917, plateHeight: 7.672,
        plateCx: 36.6443, toolCx: 36.6815, toolTop: 35.9788,
        toolWidth: 6.25, toolHeight: 58.7302
      },
      {
        index: 2, id: 'fab', toolNumber: 'T03', label: 'FAB',
        toolName: 'MIG/TIG WELD HEAD', sectionId: 'fab', xMm: 545.0,
        toolFile: './assets/cnc/tool-3-fab.webp',
        plateLeft: 41.2202, plateTop: 28.3069, plateWidth: 7.1429, plateHeight: 7.672,
        plateCx: 44.7545, toolCx: 44.7917, toolTop: 35.9788,
        toolWidth: 8.631, toolHeight: 57.1429
      },
      {
        index: 3, id: 'rebuilds', toolNumber: 'T04', label: 'REBUILDS',
        toolName: 'HELICAL GEAR HOB', sectionId: 'rebuilds', xMm: 761.5,
        toolFile: './assets/cnc/tool-4-rebuilds.webp',
        plateLeft: 49.3304, plateTop: 28.3069, plateWidth: 7.2173, plateHeight: 7.672,
        plateCx: 52.9018, toolCx: 52.9018, toolTop: 35.9788,
        toolWidth: 7.1429, toolHeight: 48.6772
      },
      {
        index: 4, id: 'products', toolNumber: 'T05', label: 'PRODUCTS',
        toolName: 'IMPELLER ENDMILL', sectionId: 'products', xMm: 978.0,
        toolFile: './assets/cnc/tool-5-products.webp',
        plateLeft: 57.4405, plateTop: 28.3069, plateWidth: 7.2917, plateHeight: 7.672,
        plateCx: 61.0491, toolCx: 61.0863, toolTop: 35.9788,
        toolWidth: 6.25, toolHeight: 44.4444
      },
      {
        index: 5, id: 'quote', toolNumber: 'T06', label: 'QUOTE',
        toolName: 'RUBY TOUCH PROBE', sectionId: 'quote', xMm: 1194.5,
        toolFile: './assets/cnc/tool-6-quote.webp',
        plateLeft: 65.625, plateTop: 28.3069, plateWidth: 7.1429, plateHeight: 7.672,
        plateCx: 69.1592, toolCx: 69.1964, toolTop: 35.9788,
        toolWidth: 6.25, toolHeight: 48.1481
      }
    ],
    spindleChuck: {
      cx: 89.2857,
      cy: 71.6931,
      boreLeft: 87.9464,
      boreRight: 90.625,
      boreDiameterY: 12.6984,
      toolLoadLen: 14.5089,
      gantryDockCx: 85.2679
    }
  };

  const TOOL_EXTRA = {
    cnc:      { toolName: 'Ø80 FACE MILL',     sectionId: 'cnc',      xMm: 112.0,  mobileLabel: 'CNC' },
    boring:   { toolName: '5T BORING BAR',     sectionId: 'boring',   xMm: 328.5,  mobileLabel: 'BORING' },
    fab:      { toolName: 'MIG/TIG WELD HEAD', sectionId: 'fab',      xMm: 545.0,  mobileLabel: 'FAB' },
    rebuilds: { toolName: 'HELICAL GEAR HOB',  sectionId: 'rebuilds', xMm: 761.5,  mobileLabel: 'REBUILDS' },
    products: { toolName: 'IMPELLER ENDMILL',  sectionId: 'products', xMm: 978.0,  mobileLabel: 'PRODUCTS' },
    quote:    { toolName: 'RUBY TOUCH PROBE',  sectionId: 'quote',    xMm: 1194.5, mobileLabel: 'QUOTE' }
  };

  /* ------------------------------------------------------------------------
     DOM ELEMENTS
     ------------------------------------------------------------------------ */
  const els = {
    html: document.documentElement,
    themeBtns: Array.from(document.querySelectorAll('[data-theme-set]')),
    cncHeaderWrap: document.getElementById('cncHeaderWrap'),
    cncStage: document.getElementById('cncStage'),
    cncForkTools: document.getElementById('cncForkTools'),
    cncSpindlePulse: document.getElementById('cncSpindlePulse'),
    cncCarriedTool: document.getElementById('cncCarriedTool'),
    cncCarriedToolImg: document.getElementById('cncCarriedToolImg'),
    cncGantry: document.getElementById('cncGantry'),
    cncPlateNav: document.getElementById('cncPlateNav'),
    cncMobileKeypad: document.getElementById('cncMobileKeypad'),
    cncDockBar: document.getElementById('cncDockBar'),
    cncDockNav: document.getElementById('cncDockNav'),
    dockLed: document.getElementById('dockLed'),
    dockReadout: document.getElementById('dockReadout'),
    replayBtns: [
      document.getElementById('replayToolBtn'),
      document.getElementById('heroReplayBtn')
    ].filter(Boolean),
    cycleBtns: [
      document.getElementById('autoCycleBtn'),
      document.getElementById('heroCycleBtn')
    ].filter(Boolean),
    // Quote Builder
    divisionChips: Array.from(document.querySelectorAll('#divisionChips .chip')),
    sectorChips: Array.from(document.querySelectorAll('#sectorChips .chip')),
    scopeInputs: Array.from(document.querySelectorAll('#scopeModules input[type="checkbox"]')),
    estDays: document.getElementById('estDays'),
    sumDivision: document.getElementById('sumDivision'),
    sumSector: document.getElementById('sumSector'),
    sumCount: document.getElementById('sumCount'),
    sumList: document.getElementById('sumList'),
    cadRefNote: document.getElementById('cadRefNote'),
    mailtoBtn: document.getElementById('mailtoBtn'),
    copySpecBtn: document.getElementById('copySpecBtn'),
    copyToast: document.getElementById('copyToast')
  };

  /* ------------------------------------------------------------------------
     STATE
     ------------------------------------------------------------------------ */
  let geom = DEFAULT_GEOMETRY;
  const forkToolEls = new Map();
  const plateBtnEls = new Map();
  const mobileKeyEls = new Map();
  const dockNavEls = new Map();

  const state = {
    loadedToolId: null,       // Tool currently seated horizontally inside right spindle chuck
    carriedToolId: null,      // Tool currently rendered in #cncCarriedTool
    gantryCxPct: 85.2679,     // Current horizontal center of twin-claw grip (% of stage width)
    toolAnchorXPct: 0,        // Active carried/loaded tool BT50 top-center anchor X (% of stage width)
    toolAnchorYPct: 0,        // Active carried/loaded tool BT50 top-center anchor Y (% of stage height)
    toolAngleDeg: 0,          // 0 = vertical (hanging), +90 = horizontal pointing left into right spindle chuck
    toolVisible: false,
    phase: 'idle',
    animToken: 0,
    autoCycleRunning: false,
    autoCycleTimer: null
  };

  /* ------------------------------------------------------------------------
     HELPERS & EASING
     ------------------------------------------------------------------------ */
  const padMm = (val) => {
    const fixed = Math.abs(val).toFixed(3);
    const [w, d] = fixed.split('.');
    return `${w.padStart(4, '0')}.${d}`;
  };

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const getPocket = (id) => geom.pockets.find((p) => p.id === id) || geom.pockets[1];

  function getStageSize() {
    const rect = els.cncStage.getBoundingClientRect();
    return { w: rect.width || 1140, h: rect.height || 320.6 };
  }

  function animateTween({ duration, token, ease = easeInOutCubic, onUpdate }) {
    return new Promise((resolve) => {
      if (duration <= 0) {
        if (token === state.animToken) onUpdate(1);
        resolve(token === state.animToken);
        return;
      }
      const start = performance.now();
      function frame(now) {
        if (token !== state.animToken) {
          resolve(false);
          return;
        }
        const raw = Math.min(1, (now - start) / duration);
        onUpdate(ease(raw));
        if (raw < 1) {
          requestAnimationFrame(frame);
        } else {
          resolve(true);
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function pauseMs(ms, token) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(token === state.animToken), ms);
    });
  }

  /* ------------------------------------------------------------------------
     EXACT PERCENTAGE-TO-PIXEL KINEMATIC RENDERERS
     ------------------------------------------------------------------------ */
  function renderGantry(cxPct) {
    state.gantryCxPct = cxPct;
    const { w } = getStageSize();
    const clawOffsetPct = (geom.gantryWidth * geom.gantryClawAnchorX) / 100;
    const leftPct = cxPct - clawOffsetPct;
    const leftPx = (leftPct / 100) * w;
    els.cncGantry.style.transform = `translate3d(${leftPx.toFixed(2)}px, 0, 0)`;
    els.cncGantry.dataset.cxPct = cxPct.toFixed(2);
    els.cncGantry.dataset.xPx = leftPx.toFixed(1);
  }

  function setCarriedToolSprite(toolId) {
    state.carriedToolId = toolId;
    if (!toolId) {
      state.toolVisible = false;
      els.cncCarriedTool.classList.remove('is-visible', 'is-loaded');
      return;
    }
    const p = getPocket(toolId);
    const src = p.toolFile.startsWith('./') ? p.toolFile : `./${p.toolFile}`;
    if (els.cncCarriedToolImg.getAttribute('src') !== src) {
      els.cncCarriedToolImg.src = src;
    }
    els.cncCarriedToolImg.alt = `${p.toolNumber} ${p.toolName}`;
    state.toolVisible = true;
    els.cncCarriedTool.classList.add('is-visible');
    renderCarriedTool(state.toolAnchorXPct, state.toolAnchorYPct, state.toolAngleDeg);
  }

  function renderCarriedTool(anchorXPct, anchorYPct, angleDeg) {
    state.toolAnchorXPct = anchorXPct;
    state.toolAnchorYPct = anchorYPct;
    state.toolAngleDeg = angleDeg;

    if (!state.carriedToolId) return;
    const p = getPocket(state.carriedToolId);
    const { w, h } = getStageSize();
    const tw = (p.toolWidth / 100) * w;
    const th = (p.toolHeight / 100) * h;

    els.cncCarriedTool.style.width = `${tw.toFixed(2)}px`;
    els.cncCarriedTool.style.height = `${th.toFixed(2)}px`;

    // Local transform-origin is (50%, 0%) = BT50 taper top center.
    // Translating by (ax - tw/2, ay) places the taper top at EXACT (ax, ay) for ANY angleDeg!
    // At angleDeg = +90deg clockwise, the cutter tip points straight LEFT out of the right spindle chuck!
    const ax = (anchorXPct / 100) * w;
    const ay = (anchorYPct / 100) * h;
    const tx = ax - (tw / 2);
    els.cncCarriedTool.style.transform = `translate3d(${tx.toFixed(2)}px, ${ay.toFixed(2)}px, 0) rotate(${angleDeg.toFixed(2)}deg)`;
    els.cncCarriedTool.dataset.angle = angleDeg.toFixed(1);
    els.cncCarriedTool.dataset.anchorX = anchorXPct.toFixed(2);
    els.cncCarriedTool.dataset.anchorY = anchorYPct.toFixed(2);
  }

  function setForkToolInRack(toolId, inRack) {
    const img = forkToolEls.get(toolId);
    if (img) {
      img.classList.toggle('is-removed', !inRack);
      img.dataset.inRack = inRack ? 'true' : 'false';
    }
  }

  function setPhase(phase, statusText) {
    state.phase = phase;
    els.cncStage.dataset.phase = phase;
    els.cncGantry.dataset.phase = phase;
    const moving = phase !== 'idle';
    els.dockLed.classList.toggle('is-locked', !moving);
    els.dockLed.classList.toggle('is-moving', moving);
    if (statusText) {
      els.dockReadout.textContent = statusText;
    }
  }

  function setActiveCategoryUI(activeId, targetId = null) {
    els.cncStage.dataset.activeTool = activeId || '';
    plateBtnEls.forEach((btn, id) => {
      btn.classList.toggle('is-active', id === activeId);
      btn.classList.toggle('is-target', Boolean(targetId && id === targetId && id !== activeId));
      btn.setAttribute('aria-current', id === activeId ? 'true' : 'false');
    });
    mobileKeyEls.forEach((btn, id) => {
      btn.classList.toggle('is-active', id === activeId);
    });
    dockNavEls.forEach((btn, id) => {
      btn.classList.toggle('is-active', id === activeId);
    });
  }

  function pulseSpindleChuck() {
    els.cncSpindlePulse.classList.remove('is-flash');
    void els.cncSpindlePulse.offsetWidth;
    els.cncSpindlePulse.classList.add('is-flash');
  }

  // Convert current gantry X % cleanly into realistic machine-bed mm telemetry (112mm .. 1480mm)
  function pctToMm(cxPct) {
    const minC = geom.railTravelMinCx;
    const maxC = geom.railTravelMaxCx;
    const norm = Math.max(0, Math.min(1, (cxPct - minC) / Math.max(1, maxC - minC)));
    return 112.0 + norm * 1368.0;
  }

  /* ------------------------------------------------------------------------
     RENDER 6 REAL TOOLS + BIG BOLD FORK PLATES + MOBILE KEYPAD + DOCK NAV
     ------------------------------------------------------------------------ */
  function buildHeaderLayers() {
    els.cncForkTools.innerHTML = '';
    els.cncMobileKeypad.innerHTML = '';
    els.cncDockNav.innerHTML = '';

    // Preserve far-left C&C home hotspot, clear any previously generated plates
    els.cncPlateNav.querySelectorAll('.cnc-plate-btn').forEach((n) => n.remove());

    forkToolEls.clear();
    plateBtnEls.clear();
    mobileKeyEls.clear();
    dockNavEls.clear();

    geom.pockets.forEach((p) => {
      const extra = TOOL_EXTRA[p.id] || {};
      p.toolName = p.toolName || extra.toolName || p.label;
      p.sectionId = p.sectionId || extra.sectionId || p.id;
      p.xMm = p.xMm ?? extra.xMm ?? 328.5;

      // 1. Seated real photographic tool in its fork
      const toolImg = document.createElement('img');
      toolImg.src = p.toolFile.startsWith('./') ? p.toolFile : `./${p.toolFile}`;
      toolImg.alt = '';
      toolImg.className = 'cnc-fork-tool';
      toolImg.draggable = false;
      toolImg.dataset.toolId = p.id;
      toolImg.dataset.inRack = 'true';
      toolImg.style.left = `${(p.toolCx - p.toolWidth / 2).toFixed(4)}%`;
      toolImg.style.top = `${p.toolTop.toFixed(4)}%`;
      toolImg.style.width = `${p.toolWidth.toFixed(4)}%`;
      toolImg.style.height = `${p.toolHeight.toFixed(4)}%`;
      els.cncForkTools.appendChild(toolImg);
      forkToolEls.set(p.id, toolImg);

      // 2. BIG, BOLD clickable Category Plate mounted cleanly over the real black-oxide fork header
      const plateBtn = document.createElement('button');
      plateBtn.type = 'button';
      plateBtn.className = 'cnc-plate-btn';
      plateBtn.dataset.toolId = p.id;
      plateBtn.dataset.toolNum = p.toolNumber;
      plateBtn.setAttribute('aria-label', `${p.toolNumber} ${p.label} — Load ${p.toolName} and jump to section`);

      // Slight ±0.34% horizontal & vertical expansion over the black-oxide bevel plate
      // so 18px Barlow Condensed 800 labels (including REBUILDS & PRODUCTS) fit cleanly with zero clip!
      plateBtn.style.left = `${(p.plateLeft - 0.34).toFixed(4)}%`;
      plateBtn.style.top = `${(p.plateTop - 0.9).toFixed(4)}%`;
      plateBtn.style.width = `${(p.plateWidth + 0.68).toFixed(4)}%`;
      plateBtn.style.height = `${(p.plateHeight + 1.9).toFixed(4)}%`;

      plateBtn.innerHTML = `
        <span class="cnc-plate-label">${p.label}</span>
        <span class="cnc-plate-led" aria-hidden="true"></span>
      `;
      plateBtn.addEventListener('click', () => {
        stopAutoCycle();
        executeToolChange(p.id, { scrollToSection: true });
      });
      els.cncPlateNav.appendChild(plateBtn);
      plateBtnEls.set(p.id, plateBtn);

      // 3. Mobile 2x3 machined Category Keypad button
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'mobile-key-btn';
      mBtn.dataset.mobileTool = p.id;
      mBtn.innerHTML = `
        <span class="mobile-key-name">${extra.mobileLabel || p.label}</span>
        <span class="mobile-key-code">${p.toolNumber}</span>
      `;
      mBtn.addEventListener('click', () => {
        stopAutoCycle();
        executeToolChange(p.id, { scrollToSection: true });
      });
      els.cncMobileKeypad.appendChild(mBtn);
      mobileKeyEls.set(p.id, mBtn);

      // 4. Compact sticky dock quick-jump button (shown only when scrolled down)
      const dBtn = document.createElement('button');
      dBtn.type = 'button';
      dBtn.className = 'dock-nav-btn';
      dBtn.dataset.dockTool = p.id;
      dBtn.textContent = p.label;
      dBtn.addEventListener('click', () => {
        stopAutoCycle();
        executeToolChange(p.id, { scrollToSection: true });
      });
      els.cncDockNav.appendChild(dBtn);
      dockNavEls.set(p.id, dBtn);
    });
  }

  /* ------------------------------------------------------------------------
     FULL REAL MOVING TWIN-CLAW GANTRY CHOREOGRAPHY
     1. Withdraw old horizontal tool from right spindle -> pivot 90->0° vertical -> rapid left -> seat up into old fork
     2. Rapid across chrome rail over clicked fork -> grip real photographic tool -> pull out of fork
     3. Carry real tool across chrome rail to right cast-iron spindle -> pivot 0->+90° horizontal -> drive into chuck bore!
     ------------------------------------------------------------------------ */
  async function executeToolChange(targetId, { scrollToSection = false, instant = false } = {}) {
    const next = getPocket(targetId);
    const token = ++state.animToken;
    const prevId = state.loadedToolId;
    const prev = prevId ? getPocket(prevId) : null;

    const chuck = geom.spindleChuck;
    // BT50 taper top sits at 90.9% inside the cast-iron bore (clipped cleanly at 90.2% so V-flange seats flush at boreLeft=87.95%)
    const chuckInsertX = 90.9;
    const chuckClearX = 81.2;
    const chuckY = chuck.cy; // 71.6931%
    const dockCx = chuck.gantryDockCx; // 85.2679%
    const preDockCx = 76.2;

    if (instant) {
      // Snap cleanly (used only for prefers-reduced-motion initial load)
      geom.pockets.forEach((p) => setForkToolInRack(p.id, p.id !== next.id));
      state.loadedToolId = next.id;
      setCarriedToolSprite(next.id);
      renderGantry(dockCx);
      renderCarriedTool(chuckInsertX, chuckY, 90);
      els.cncCarriedTool.classList.add('is-loaded');
      setActiveCategoryUI(next.id, null);
      setPhase('idle', `${next.toolNumber} · ${next.toolName} LOADED · X ${padMm(next.xMm)}mm`);
      return;
    }

    // Clicking the already-loaded category replays a clean lock pulse + optional scroll
    if (prevId === targetId && state.phase === 'idle') {
      pulseSpindleChuck();
      setPhase('idle', `${next.toolNumber} · ${next.toolName} LOCKED · X ${padMm(next.xMm)}mm`);
      if (scrollToSection) scrollToTargetSection(next.sectionId);
      return;
    }

    setActiveCategoryUI(prevId, next.id);
    els.cncCarriedTool.classList.remove('is-loaded');

    // ======================================================================
    // PHASE A: UNLOAD OLD TOOL FROM RIGHT-SIDE SPINDLE BACK TO ITS HOME FORK
    // ======================================================================
    if (prev) {
      setPhase('unload', `M05 · UNLOADING ${prev.toolNumber} ${prev.toolName} FROM SPINDLE`);

      // Ensure gantry claws align at right spindle dock before gripping
      if (Math.abs(state.gantryCxPct - dockCx) > 0.6) {
        const startCx = state.gantryCxPct;
        const okApproach = await animateTween({
          duration: 240,
          token,
          onUpdate: (t) => renderGantry(startCx + (dockCx - startCx) * t)
        });
        if (!okApproach) return;
      }

      setCarriedToolSprite(prev.id);

      // 1. Pull horizontal tool straight LEFT out of cast-iron spindle bore
      const okWithdraw = await animateTween({
        duration: 230,
        token,
        onUpdate: (t) => {
          const cx = dockCx + (preDockCx - dockCx) * t;
          const ax = chuckInsertX + (chuckClearX - chuckInsertX) * t;
          renderGantry(cx);
          renderCarriedTool(ax, chuckY, 90);
        }
      });
      if (!okWithdraw) return;

      // 2. Pivot tool from +90° horizontal back to 0° vertical inside twin claws
      const carryYPrev = prev.toolTop + 14.5;
      const okPivotUp = await animateTween({
        duration: 230,
        token,
        onUpdate: (t) => {
          renderCarriedTool(
            chuckClearX + (preDockCx - chuckClearX) * t,
            chuckY + (carryYPrev - chuckY) * t,
            90 * (1 - t)
          );
        }
      });
      if (!okPivotUp) return;

      // 3. Rapid left across gleaming chrome rails to old tool's home fork
      const returnDist = Math.abs(preDockCx - prev.toolCx);
      const returnMs = Math.max(300, Math.min(620, 200 + returnDist * 6.5));
      const okReturnRail = await animateTween({
        duration: returnMs,
        token,
        onUpdate: (t) => {
          const cx = preDockCx + (prev.toolCx - preDockCx) * t;
          renderGantry(cx);
          renderCarriedTool(cx, carryYPrev, 0);
          els.dockReadout.textContent = `G00 X ${padMm(pctToMm(cx))}mm · RETURNING ${prev.toolNumber} TO FORK`;
        }
      });
      if (!okReturnRail) return;

      // 4. Lift & re-seat old tool cleanly up into its black-oxide retention fork
      const okSeat = await animateTween({
        duration: 200,
        token,
        ease: easeOutCubic,
        onUpdate: (t) => {
          renderCarriedTool(prev.toolCx, carryYPrev + (prev.toolTop - carryYPrev) * t, 0);
        }
      });
      if (!okSeat) return;

      setForkToolInRack(prev.id, true);
      setCarriedToolSprite(null);
      state.loadedToolId = null;
      if (!(await pauseMs(70, token))) return;
    }

    // ======================================================================
    // PHASE B: RAPID GANTRY TO NEW CATEGORY'S FORK & GRIP REAL PHOTO TOOL
    // ======================================================================
    const startCx = state.gantryCxPct;
    const travelToFork = Math.abs(next.toolCx - startCx);
    const travelMs = Math.max(240, Math.min(620, 180 + travelToFork * 6.8));

    setPhase('rapid', `G00 X ${padMm(next.xMm)}mm · RAPID TO ${next.toolNumber} ${next.label}`);
    const okToFork = await animateTween({
      duration: travelMs,
      token,
      onUpdate: (t) => {
        const cx = startCx + (next.toolCx - startCx) * t;
        renderGantry(cx);
        els.dockReadout.textContent = `G00 X ${padMm(pctToMm(cx))}mm · RAPID TO ${next.toolNumber} ${next.label}`;
      }
    });
    if (!okToFork) return;

    // Clamp twin claws around target tool & pull it cleanly downward out of the fork
    setPhase('grab', `M06 ${next.toolNumber} · CLAMPING ${next.toolName}`);
    setForkToolInRack(next.id, false);
    setCarriedToolSprite(next.id);
    const carryYNext = next.toolTop + 14.5;

    const okExtract = await animateTween({
      duration: 210,
      token,
      onUpdate: (t) => {
        renderCarriedTool(next.toolCx, next.toolTop + (carryYNext - next.toolTop) * t, 0);
      }
    });
    if (!okExtract) return;

    // ======================================================================
    // PHASE C: CARRY TOOL RIGHT TO SPINDLE, PIVOT 90° HORIZONTAL & INSERT!
    // ======================================================================
    setPhase('carry', `CARRYING ${next.toolNumber} ${next.toolName} → SPINDLE CHUCK`);
    const carryDist = Math.abs(preDockCx - next.toolCx);
    const carryMs = Math.max(320, Math.min(650, 210 + carryDist * 6.8));

    const okCarry = await animateTween({
      duration: carryMs,
      token,
      onUpdate: (t) => {
        const cx = next.toolCx + (preDockCx - next.toolCx) * t;
        renderGantry(cx);
        renderCarriedTool(cx, carryYNext, 0);
        els.dockReadout.textContent = `G00 X ${padMm(pctToMm(cx))}mm · LOADING ${next.toolNumber} ${next.toolName}`;
      }
    });
    if (!okCarry) return;

    // Pivot tool smoothly 0° -> +90° clockwise so BT50 taper aligns straight with spindle bore
    setPhase('insert', `M06 ${next.toolNumber} · 90° PIVOT & SPINDLE CHUCK INSERT`);
    const okPivotDown = await animateTween({
      duration: 240,
      token,
      onUpdate: (t) => {
        renderCarriedTool(
          preDockCx + (chuckClearX - preDockCx) * t,
          carryYNext + (chuckY - carryYNext) * t,
          90 * t
        );
      }
    });
    if (!okPivotDown) return;

    // Push horizontal tool firmly RIGHT into the cast-iron spindle bore & lock!
    const okInsert = await animateTween({
      duration: 240,
      token,
      ease: easeOutCubic,
      onUpdate: (t) => {
        const cx = preDockCx + (dockCx - preDockCx) * t;
        const ax = chuckClearX + (chuckInsertX - chuckClearX) * t;
        renderGantry(cx);
        renderCarriedTool(ax, chuckY, 90);
      }
    });
    if (!okInsert) return;

    // Lock into spindle chuck
    state.loadedToolId = next.id;
    els.cncCarriedTool.classList.add('is-loaded');
    pulseSpindleChuck();
    setActiveCategoryUI(next.id, null);
    setPhase('idle', `${next.toolNumber} · ${next.toolName} LOADED · X ${padMm(next.xMm)}mm`);

    if (scrollToSection) {
      scrollToTargetSection(next.sectionId);
    }
  }

  function scrollToTargetSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ------------------------------------------------------------------------
     REPLAY & AUTO-CYCLE CONTROLS
     ------------------------------------------------------------------------ */
  function updateCycleBtnUI(running) {
    els.cycleBtns.forEach((btn) => {
      btn.classList.toggle('is-running', running);
      btn.setAttribute('aria-pressed', running ? 'true' : 'false');
      const icon = btn.querySelector('.cycle-icon');
      const label = btn.querySelector('.cycle-label');
      if (icon) icon.textContent = running ? '■' : '▶';
      if (label) label.textContent = running ? 'Stop Cycle' : 'Auto-Cycle';
    });
  }

  function stopAutoCycle() {
    if (!state.autoCycleRunning) return;
    state.autoCycleRunning = false;
    if (state.autoCycleTimer) {
      clearTimeout(state.autoCycleTimer);
      state.autoCycleTimer = null;
    }
    updateCycleBtnUI(false);
  }

  async function toggleAutoCycle() {
    if (state.autoCycleRunning) {
      stopAutoCycle();
      return;
    }
    state.autoCycleRunning = true;
    updateCycleBtnUI(true);

    // Smoothly bring CNC header into view so user watches the live gantry choreography
    if (window.scrollY > 140) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const order = ['cnc', 'fab', 'rebuilds', 'quote', 'boring', 'products'];
    const seq = order.filter((id) => id !== state.loadedToolId).slice(0, 3);

    for (let i = 0; i < seq.length; i += 1) {
      if (!state.autoCycleRunning) return;
      await executeToolChange(seq[i], { scrollToSection: false });
      if (!state.autoCycleRunning) return;
      if (i < seq.length - 1) {
        await new Promise((resolve) => {
          state.autoCycleTimer = setTimeout(resolve, 950);
        });
      }
    }

    stopAutoCycle();
  }

  function replayCurrentOrNext() {
    stopAutoCycle();
    if (window.scrollY > 140) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const order = ['boring', 'cnc', 'fab', 'rebuilds', 'products', 'quote'];
    const idx = order.indexOf(state.loadedToolId);
    const nextId = order[(idx + 1) % order.length];
    executeToolChange(nextId, { scrollToSection: false });
  }

  /* ------------------------------------------------------------------------
     3-THEME SWITCHER (Cobalt Dark Steel / High-Vis Shop Light / Precision Slate)
     ------------------------------------------------------------------------ */
  function setTheme(themeKey) {
    els.html.setAttribute('data-theme', themeKey);
    els.themeBtns.forEach((btn) => {
      const active = btn.dataset.themeSet === themeKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    try {
      localStorage.setItem('candc-theme', themeKey);
    } catch (_) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE CAD & HEAVY MACHINING QUOTE BUILDER
     ------------------------------------------------------------------------ */
  function updateQuoteSummary() {
    const activeDiv = els.divisionChips.find((c) => c.classList.contains('is-active')) || els.divisionChips[0];
    const activeSec = els.sectorChips.find((c) => c.classList.contains('is-active')) || els.sectorChips[0];
    const checked = els.scopeInputs.filter((i) => i.checked);

    els.scopeInputs.forEach((input) => {
      const card = input.closest('.module-card');
      if (card) card.classList.toggle('is-checked', input.checked);
    });

    const divLabel = activeDiv ? activeDiv.dataset.division : 'Multi-Axis CNC Turning & Milling';
    const secLabel = activeSec ? activeSec.dataset.sector : 'Mining / Earthmoving';
    const baseDays = Number(activeDiv?.dataset.baseDays || 3);
    const secDays = Number(activeSec?.dataset.secDays || 1);
    const extraDays = checked.reduce((sum, i) => sum + Number(i.dataset.days || 0), 0);
    const isUrgent = secLabel.includes('URGENT');

    const minDays = isUrgent ? 1 : Math.max(2, baseDays + secDays + Math.floor(extraDays * 0.6));
    const maxDays = isUrgent ? 3 : minDays + 3;

    els.estDays.textContent = `${minDays}–${maxDays}`;
    els.sumDivision.textContent = divLabel;
    els.sumSector.textContent = secLabel;
    els.sumCount.textContent = `${checked.length} ${checked.length === 1 ? 'item' : 'items'}`;

    els.sumList.innerHTML = checked.length
      ? checked.map((i) => `<li>${i.value}</li>`).join('')
      : '<li>General engineering quote enquiry</li>';

    const note = (els.cadRefNote?.value || '').trim();
    const lines = [
      'C&C Machining & Engineering — CAD / Machining Quote Enquiry',
      '------------------------------------------------------------',
      `Primary Division: ${divLabel}`,
      `Material / Sector: ${secLabel}`,
      `Indicative Lead Window: ${minDays}–${maxDays} shop days`,
      '',
      'Selected Scope:',
      ...(checked.length ? checked.map((i) => `- ${i.value}`) : ['- General machining / engineering enquiry']),
      ...(note ? ['', `Drawing / CAD / Weight Notes: ${note}`] : []),
      '',
      'Please note: CAD drawings (STEP / IGES / DXF / PDF) will be attached directly to this email.'
    ];

    const bodyText = lines.join('\n');
    const subject = `CAD / Engineering Quote Enquiry — ${divLabel}`;
    els.mailtoBtn.href = `mailto:info@candcmachining.com.au?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    els.copySpecBtn.dataset.summaryText = bodyText;
  }

  function applyQuotePreset(presetKey) {
    const map = {
      boring:   { div: '5t–8t Line Boring', sec: 'Mining & Earthmoving' },
      fab:      { div: 'Welding & Fab',     sec: 'Mining & Earthmoving' },
      rebuilds: { div: 'Gearbox / Pump Rebuild', sec: 'Power & Utilities' },
      products: { div: 'Echidna / Widetract',    sec: 'Agribusiness / CTF' }
    };
    const cfg = map[presetKey];
    if (!cfg) return;
    els.divisionChips.forEach((c) => c.classList.toggle('is-active', c.textContent.trim() === cfg.div));
    els.sectorChips.forEach((c) => c.classList.toggle('is-active', c.textContent.trim() === cfg.sec));
    updateQuoteSummary();
  }

  /* ------------------------------------------------------------------------
     SCROLL SPY & STICKY DOCK BAR REVEAL
     ------------------------------------------------------------------------ */
  function handleScroll() {
    const headerBottom = els.cncHeaderWrap.offsetTop + els.cncHeaderWrap.offsetHeight;
    const scrolledPast = window.scrollY > (headerBottom - 40);
    els.cncDockBar.classList.toggle('is-scrolled', scrolledPast);
  }

  /* ------------------------------------------------------------------------
     LOAD geometry.json + BOOTSTRAP
     ------------------------------------------------------------------------ */
  async function loadGeometry() {
    try {
      const res = await fetch('./assets/cnc/geometry.json', { cache: 'no-store' });
      if (!res.ok) return;
      const loaded = await res.json();
      if (loaded && Array.isArray(loaded.pockets) && loaded.pockets.length === 6) {
        geom = loaded;
      }
    } catch (_) {
      // Uses exact embedded DEFAULT_GEOMETRY fallback cleanly
    }
  }

  function syncOnResize() {
    renderGantry(state.gantryCxPct);
    if (state.toolVisible && state.carriedToolId) {
      renderCarriedTool(state.toolAnchorXPct, state.toolAnchorYPct, state.toolAngleDeg);
    }
  }

  function bindEvents() {
    // Themes
    els.themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setTheme(btn.dataset.themeSet));
    });

    // Replay & Auto-Cycle buttons
    els.replayBtns.forEach((btn) => btn.addEventListener('click', replayCurrentOrNext));
    els.cycleBtns.forEach((btn) => btn.addEventListener('click', toggleAutoCycle));

    // In-page CTAs that trigger quote preset + CNC toolchange
    document.querySelectorAll('[data-preset]').forEach((el) => {
      el.addEventListener('click', () => applyQuotePreset(el.dataset.preset));
    });
    document.querySelectorAll('[data-trigger-tool]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const toolId = el.dataset.triggerTool;
        if (!toolId) return;
        e.preventDefault();
        stopAutoCycle();
        executeToolChange(toolId, { scrollToSection: true });
      });
    });

    // Quote Builder controls
    els.divisionChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        els.divisionChips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        updateQuoteSummary();
      });
    });

    els.sectorChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        els.sectorChips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        updateQuoteSummary();
      });
    });

    els.scopeInputs.forEach((input) => input.addEventListener('change', updateQuoteSummary));
    if (els.cadRefNote) els.cadRefNote.addEventListener('input', updateQuoteSummary);

    if (els.copySpecBtn) {
      els.copySpecBtn.addEventListener('click', async () => {
        const txt = els.copySpecBtn.dataset.summaryText || '';
        try {
          await navigator.clipboard.writeText(txt);
        } catch (_) {
          const ta = document.createElement('textarea');
          ta.value = txt;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        els.copyToast.hidden = false;
        setTimeout(() => { els.copyToast.hidden = true; }, 2600);
      });
    }

    // Keep gantry & loaded horizontal tool locked sub-pixel exact across any resize
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncOnResize);
      ro.observe(els.cncStage);
    }
    window.addEventListener('resize', syncOnResize);
    window.addEventListener('load', syncOnResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  async function init() {
    try {
      const saved = localStorage.getItem('candc-theme');
      if (saved && ['cobalt', 'light', 'slate'].includes(saved)) setTheme(saved);
    } catch (_) { /* ignore */ }

    await loadGeometry();
    buildHeaderLayers();
    bindEvents();
    updateQuoteSummary();
    handleScroll();

    // Start gantry cleanly docked on right chrome rail, all 6 forks full,
    // then run an authentic intro toolchange loading C&C's signature T02 5t Boring Bar!
    renderGantry(geom.spindleChuck.gantryDockCx);
    setActiveCategoryUI('boring', null);

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      executeToolChange('boring', { scrollToSection: false, instant: true });
    } else {
      // Short settle delay so first paint shows full 6-tool magazine cleanly before gantry moves in!
      setTimeout(() => {
        if (state.animToken === 0) {
          executeToolChange('boring', { scrollToSection: false });
        }
      }, 380);
    }
  }

  // Diagnostics & QA hook for CDP verification
  window.__CC_FINAL_CNC__ = {
    getState: () => ({
      loadedToolId: state.loadedToolId,
      carriedToolId: state.carriedToolId,
      gantryCxPct: Number(state.gantryCxPct.toFixed(2)),
      toolAnchorXPct: Number(state.toolAnchorXPct.toFixed(2)),
      toolAnchorYPct: Number(state.toolAnchorYPct.toFixed(2)),
      toolAngleDeg: Number(state.toolAngleDeg.toFixed(1)),
      phase: state.phase
    }),
    selectTool: (id, opts) => executeToolChange(id, opts || { scrollToSection: false }),
    setTheme
  };

  init();
})();
