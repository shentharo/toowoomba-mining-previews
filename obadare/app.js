/* ==========================================================================
   Obadare Group — Interactive Photorealistic CNC Toolchanger Engine
   ========================================================================== */

(() => {
  'use strict';

  const DEFAULT_GEOMETRY = {
    headerWidthPx: 1344, headerHeightPx: 378, headerAspect: 3.555556,
    railTravelMinCx: 28.5714, railTravelMaxCx: 85.2679,
    gantryY: 0.0, gantryWidth: 16.4435, gantryHeight: 88.0952,
    gantryClawAnchorX: 55.6561, gantryClawAnchorY: 79.8799,
    pockets: [
      { index: 0, id: 'cnc', toolNumber: 'T01', label: 'CNC', toolName: 'MAZAK 350MY & LARGE-BORE', sectionId: 'cnc', xMm: 112.0, toolFile: './assets/cnc/tool-1-cnc.webp', plateLeft: 25.0744, plateTop: 28.3069, plateWidth: 7.0685, plateHeight: 7.672, plateCx: 28.5714, toolCx: 28.5714, toolTop: 35.9788, toolWidth: 7.7381, toolHeight: 32.8042 },
      { index: 1, id: 'rigs', toolNumber: 'T02', label: 'RIGS', toolName: 'API 4F & 8C RIG BUILDS', sectionId: 'rigs', xMm: 328.5, toolFile: './assets/cnc/tool-2-boring.webp', plateLeft: 33.0357, plateTop: 28.3069, plateWidth: 7.2917, plateHeight: 7.672, plateCx: 36.6443, toolCx: 36.6815, toolTop: 35.9788, toolWidth: 6.25, toolHeight: 58.7302 },
      { index: 2, id: 'fab', toolNumber: 'T03', label: 'FAB', toolName: 'CERTIFIED HEAVY FAB', sectionId: 'fab', xMm: 545.0, toolFile: './assets/cnc/tool-3-fab.webp', plateLeft: 41.2202, plateTop: 28.3069, plateWidth: 7.1429, plateHeight: 7.672, plateCx: 44.7545, toolCx: 44.7917, toolTop: 35.9788, toolWidth: 8.631, toolHeight: 57.1429 },
      { index: 3, id: 'iis', toolNumber: 'T04', label: 'INSPECT', toolName: 'IIS CAT IV & NDT', sectionId: 'iis', xMm: 761.5, toolFile: './assets/cnc/tool-4-rebuilds.webp', plateLeft: 49.3304, plateTop: 28.3069, plateWidth: 7.2173, plateHeight: 7.672, plateCx: 52.9018, toolCx: 52.9018, toolTop: 35.9788, toolWidth: 7.1429, toolHeight: 48.6772 },
      { index: 4, id: 'tubular', toolNumber: 'T05', label: 'TUBULAR', toolName: 'COMMAND TUBULAR OCTG', sectionId: 'tubular', xMm: 978.0, toolFile: './assets/cnc/tool-5-products.webp', plateLeft: 57.4405, plateTop: 28.3069, plateWidth: 7.2917, plateHeight: 7.672, plateCx: 61.0491, toolCx: 61.0863, toolTop: 35.9788, toolWidth: 6.25, toolHeight: 44.4444 },
      { index: 5, id: 'quote', toolNumber: 'T06', label: 'QUOTE', toolName: 'PROJECT SCOPE RFQ', sectionId: 'quote', xMm: 1194.5, toolFile: './assets/cnc/tool-6-quote.webp', plateLeft: 65.625, plateTop: 28.3069, plateWidth: 7.1429, plateHeight: 7.672, plateCx: 69.1592, toolCx: 69.1964, toolTop: 35.9788, toolWidth: 6.25, toolHeight: 48.1481 }
    ],
    spindleChuck: { cx: 89.2857, cy: 71.6931, boreLeft: 87.9464, boreRight: 90.625, boreDiameterY: 12.6984, toolLoadLen: 14.5089, gantryDockCx: 85.2679 }
  };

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
    replayBtns: [document.getElementById('replayToolBtn'), document.getElementById('heroReplayBtn')].filter(Boolean),
    cycleBtns: [document.getElementById('autoCycleBtn'), document.getElementById('heroCycleBtn')].filter(Boolean),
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

  const geom = DEFAULT_GEOMETRY;
  const forkToolEls = new Map(), plateBtnEls = new Map(), mobileKeyEls = new Map(), dockNavEls = new Map();
  const state = {
    loadedToolId: null, carriedToolId: null, gantryCxPct: 85.2679,
    toolAnchorXPct: 0, toolAnchorYPct: 0, toolAngleDeg: 0, toolVisible: false,
    phase: 'idle', animToken: 0, autoCycleRunning: false, autoCycleTimer: null
  };

  const padMm = (v) => { const [w, d] = Math.abs(v).toFixed(3).split('.'); return `${w.padStart(4, '0')}.${d}`; };
  const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const getPocket = (id) => geom.pockets.find((p) => p.id === id) || geom.pockets[0];
  const getStageSize = () => { const r = els.cncStage.getBoundingClientRect(); return { w: r.width || 1140, h: r.height || 320.6 }; };

  function animateTween({ duration, token, ease = easeInOutCubic, onUpdate }) {
    return new Promise((resolve) => {
      if (duration <= 0) { if (token === state.animToken) onUpdate(1); resolve(token === state.animToken); return; }
      const start = performance.now();
      function frame(now) {
        if (token !== state.animToken) { resolve(false); return; }
        const raw = Math.min(1, (now - start) / duration);
        onUpdate(ease(raw));
        if (raw < 1) requestAnimationFrame(frame); else resolve(true);
      }
      requestAnimationFrame(frame);
    });
  }
  const pauseMs = (ms, token) => new Promise((r) => setTimeout(() => r(token === state.animToken), ms));

  function renderGantry(cxPct) {
    state.gantryCxPct = cxPct;
    const { w } = getStageSize();
    const leftPx = ((cxPct - (geom.gantryWidth * geom.gantryClawAnchorX) / 100) / 100) * w;
    els.cncGantry.style.transform = `translate3d(${leftPx.toFixed(2)}px, 0, 0)`;
    els.cncGantry.dataset.cxPct = cxPct.toFixed(2);
    els.cncGantry.dataset.xPx = leftPx.toFixed(1);
  }

  function setCarriedToolSprite(toolId) {
    state.carriedToolId = toolId;
    if (!toolId) { state.toolVisible = false; els.cncCarriedTool.classList.remove('is-visible', 'is-loaded'); return; }
    const p = getPocket(toolId);
    if (els.cncCarriedToolImg.getAttribute('src') !== p.toolFile) els.cncCarriedToolImg.src = p.toolFile;
    els.cncCarriedToolImg.alt = `${p.toolNumber} ${p.toolName}`;
    state.toolVisible = true;
    els.cncCarriedTool.classList.add('is-visible');
    renderCarriedTool(state.toolAnchorXPct, state.toolAnchorYPct, state.toolAngleDeg);
  }

  function renderCarriedTool(anchorXPct, anchorYPct, angleDeg) {
    state.toolAnchorXPct = anchorXPct; state.toolAnchorYPct = anchorYPct; state.toolAngleDeg = angleDeg;
    if (!state.carriedToolId) return;
    const p = getPocket(state.carriedToolId);
    const { w, h } = getStageSize();
    const tw = (p.toolWidth / 100) * w, th = (p.toolHeight / 100) * h;
    els.cncCarriedTool.style.width = `${tw.toFixed(2)}px`;
    els.cncCarriedTool.style.height = `${th.toFixed(2)}px`;
    const tx = (anchorXPct / 100) * w - tw / 2, ay = (anchorYPct / 100) * h;
    els.cncCarriedTool.style.transform = `translate3d(${tx.toFixed(2)}px, ${ay.toFixed(2)}px, 0) rotate(${angleDeg.toFixed(2)}deg)`;
  }

  function setForkToolInRack(toolId, inRack) {
    const img = forkToolEls.get(toolId);
    if (img) { img.classList.toggle('is-removed', !inRack); img.dataset.inRack = inRack ? 'true' : 'false'; }
  }

  function setPhase(phase, statusText) {
    state.phase = phase;
    els.cncStage.dataset.phase = phase;
    els.cncGantry.dataset.phase = phase;
    els.dockLed.classList.toggle('is-locked', phase === 'idle');
    els.dockLed.classList.toggle('is-moving', phase !== 'idle');
    if (statusText) els.dockReadout.textContent = statusText;
  }

  function setActiveCategoryUI(activeId, targetId = null) {
    els.cncStage.dataset.activeTool = activeId || '';
    plateBtnEls.forEach((b, id) => {
      b.classList.toggle('is-active', id === activeId);
      b.classList.toggle('is-target', Boolean(targetId && id === targetId && id !== activeId));
      b.setAttribute('aria-current', id === activeId ? 'true' : 'false');
    });
    mobileKeyEls.forEach((b, id) => b.classList.toggle('is-active', id === activeId));
    dockNavEls.forEach((b, id) => b.classList.toggle('is-active', id === activeId));
  }

  function pulseSpindleChuck() {
    els.cncSpindlePulse.classList.remove('is-flash');
    void els.cncSpindlePulse.offsetWidth;
    els.cncSpindlePulse.classList.add('is-flash');
  }

  const pctToMm = (cx) => 112.0 + Math.max(0, Math.min(1, (cx - geom.railTravelMinCx) / Math.max(1, geom.railTravelMaxCx - geom.railTravelMinCx))) * 1368.0;

  function buildHeaderLayers() {
    els.cncForkTools.innerHTML = ''; els.cncMobileKeypad.innerHTML = ''; els.cncDockNav.innerHTML = '';
    els.cncPlateNav.querySelectorAll('.cnc-plate-btn').forEach((n) => n.remove());
    forkToolEls.clear(); plateBtnEls.clear(); mobileKeyEls.clear(); dockNavEls.clear();

    geom.pockets.forEach((p) => {
      const toolImg = document.createElement('img');
      toolImg.src = p.toolFile; toolImg.alt = ''; toolImg.className = 'cnc-fork-tool'; toolImg.draggable = false;
      toolImg.dataset.toolId = p.id; toolImg.dataset.inRack = 'true';
      toolImg.style.left = `${(p.toolCx - p.toolWidth / 2).toFixed(4)}%`;
      toolImg.style.top = `${p.toolTop.toFixed(4)}%`;
      toolImg.style.width = `${p.toolWidth.toFixed(4)}%`;
      toolImg.style.height = `${p.toolHeight.toFixed(4)}%`;
      els.cncForkTools.appendChild(toolImg);
      forkToolEls.set(p.id, toolImg);

      const plateBtn = document.createElement('button');
      plateBtn.type = 'button'; plateBtn.className = 'cnc-plate-btn';
      plateBtn.dataset.toolId = p.id; plateBtn.dataset.toolNum = p.toolNumber;
      plateBtn.setAttribute('aria-label', `${p.toolNumber} ${p.label} — Load ${p.toolName} and jump to section`);
      plateBtn.style.left = `${(p.plateLeft - 0.34).toFixed(4)}%`;
      plateBtn.style.top = `${(p.plateTop - 0.9).toFixed(4)}%`;
      plateBtn.style.width = `${(p.plateWidth + 0.68).toFixed(4)}%`;
      plateBtn.style.height = `${(p.plateHeight + 1.9).toFixed(4)}%`;
      plateBtn.innerHTML = `<span class="cnc-plate-label">${p.label}</span><span class="cnc-plate-led" aria-hidden="true"></span>`;
      plateBtn.addEventListener('click', () => { stopAutoCycle(); executeToolChange(p.id, { scrollToSection: true }); });
      els.cncPlateNav.appendChild(plateBtn);
      plateBtnEls.set(p.id, plateBtn);

      const mBtn = document.createElement('button');
      mBtn.type = 'button'; mBtn.className = 'mobile-key-btn'; mBtn.dataset.mobileTool = p.id;
      mBtn.innerHTML = `<span class="mobile-key-name">${p.label}</span><span class="mobile-key-code">${p.toolNumber}</span>`;
      mBtn.addEventListener('click', () => { stopAutoCycle(); executeToolChange(p.id, { scrollToSection: true }); });
      els.cncMobileKeypad.appendChild(mBtn);
      mobileKeyEls.set(p.id, mBtn);

      const dBtn = document.createElement('button');
      dBtn.type = 'button'; dBtn.className = 'dock-nav-btn'; dBtn.dataset.dockTool = p.id; dBtn.textContent = p.label;
      dBtn.addEventListener('click', () => { stopAutoCycle(); executeToolChange(p.id, { scrollToSection: true }); });
      els.cncDockNav.appendChild(dBtn);
      dockNavEls.set(p.id, dBtn);
    });
  }

  async function executeToolChange(targetId, { scrollToSection = false, instant = false } = {}) {
    const next = getPocket(targetId);
    const token = ++state.animToken;
    const prevId = state.loadedToolId;
    const prev = prevId ? getPocket(prevId) : null;
    const chuckInsertX = 90.9, chuckClearX = 81.2, chuckY = geom.spindleChuck.cy, dockCx = geom.spindleChuck.gantryDockCx, preDockCx = 76.2;

    if (instant) {
      geom.pockets.forEach((p) => setForkToolInRack(p.id, p.id !== next.id));
      state.loadedToolId = next.id; setCarriedToolSprite(next.id);
      renderGantry(dockCx); renderCarriedTool(chuckInsertX, chuckY, 90);
      els.cncCarriedTool.classList.add('is-loaded'); setActiveCategoryUI(next.id, null);
      setPhase('idle', `${next.toolNumber} · ${next.toolName} LOADED · X ${padMm(next.xMm)}mm`);
      return;
    }
    if (prevId === targetId && state.phase === 'idle') {
      pulseSpindleChuck(); setPhase('idle', `${next.toolNumber} · ${next.toolName} LOCKED · X ${padMm(next.xMm)}mm`);
      if (scrollToSection) document.getElementById(next.sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    setActiveCategoryUI(prevId, next.id);
    els.cncCarriedTool.classList.remove('is-loaded');

    if (prev) {
      setPhase('unload', `M05 · UNLOADING ${prev.toolNumber} ${prev.toolName} FROM SPINDLE`);
      if (Math.abs(state.gantryCxPct - dockCx) > 0.6) {
        const s0 = state.gantryCxPct;
        if (!(await animateTween({ duration: 240, token, onUpdate: (t) => renderGantry(s0 + (dockCx - s0) * t) }))) return;
      }
      setCarriedToolSprite(prev.id);
      if (!(await animateTween({ duration: 230, token, onUpdate: (t) => { renderGantry(dockCx + (preDockCx - dockCx) * t); renderCarriedTool(chuckInsertX + (chuckClearX - chuckInsertX) * t, chuckY, 90); } }))) return;
      const carryYPrev = prev.toolTop + 14.5;
      if (!(await animateTween({ duration: 230, token, onUpdate: (t) => renderCarriedTool(chuckClearX + (preDockCx - chuckClearX) * t, chuckY + (carryYPrev - chuckY) * t, 90 * (1 - t)) }))) return;
      const retMs = Math.max(300, Math.min(620, 200 + Math.abs(preDockCx - prev.toolCx) * 6.5));
      if (!(await animateTween({ duration: retMs, token, onUpdate: (t) => { const cx = preDockCx + (prev.toolCx - preDockCx) * t; renderGantry(cx); renderCarriedTool(cx, carryYPrev, 0); els.dockReadout.textContent = `G00 X ${padMm(pctToMm(cx))}mm · RETURNING ${prev.toolNumber} TO FORK`; } }))) return;
      if (!(await animateTween({ duration: 200, token, ease: easeOutCubic, onUpdate: (t) => renderCarriedTool(prev.toolCx, carryYPrev + (prev.toolTop - carryYPrev) * t, 0) }))) return;
      setForkToolInRack(prev.id, true); setCarriedToolSprite(null); state.loadedToolId = null;
      if (!(await pauseMs(70, token))) return;
    }

    const startCx = state.gantryCxPct;
    const travelMs = Math.max(240, Math.min(620, 180 + Math.abs(next.toolCx - startCx) * 6.8));
    setPhase('rapid', `G00 X ${padMm(next.xMm)}mm · RAPID TO ${next.toolNumber} ${next.label}`);
    if (!(await animateTween({ duration: travelMs, token, onUpdate: (t) => { const cx = startCx + (next.toolCx - startCx) * t; renderGantry(cx); els.dockReadout.textContent = `G00 X ${padMm(pctToMm(cx))}mm · RAPID TO ${next.toolNumber} ${next.label}`; } }))) return;

    setPhase('grab', `M06 ${next.toolNumber} · CLAMPING ${next.toolName}`);
    setForkToolInRack(next.id, false); setCarriedToolSprite(next.id);
    const carryYNext = next.toolTop + 14.5;
    if (!(await animateTween({ duration: 210, token, onUpdate: (t) => renderCarriedTool(next.toolCx, next.toolTop + (carryYNext - next.toolTop) * t, 0) }))) return;

    setPhase('carry', `CARRYING ${next.toolNumber} ${next.toolName} → SPINDLE CHUCK`);
    const carryMs = Math.max(320, Math.min(650, 210 + Math.abs(preDockCx - next.toolCx) * 6.8));
    if (!(await animateTween({ duration: carryMs, token, onUpdate: (t) => { const cx = next.toolCx + (preDockCx - next.toolCx) * t; renderGantry(cx); renderCarriedTool(cx, carryYNext, 0); els.dockReadout.textContent = `G00 X ${padMm(pctToMm(cx))}mm · LOADING ${next.toolNumber} ${next.toolName}`; } }))) return;

    setPhase('insert', `M06 ${next.toolNumber} · 90° PIVOT & SPINDLE CHUCK INSERT`);
    if (!(await animateTween({ duration: 240, token, onUpdate: (t) => renderCarriedTool(preDockCx + (chuckClearX - preDockCx) * t, carryYNext + (chuckY - carryYNext) * t, 90 * t) }))) return;
    if (!(await animateTween({ duration: 240, token, ease: easeOutCubic, onUpdate: (t) => { renderGantry(preDockCx + (dockCx - preDockCx) * t); renderCarriedTool(chuckClearX + (chuckInsertX - chuckClearX) * t, chuckY, 90); } }))) return;

    state.loadedToolId = next.id;
    els.cncCarriedTool.classList.add('is-loaded');
    pulseSpindleChuck(); setActiveCategoryUI(next.id, null);
    setPhase('idle', `${next.toolNumber} · ${next.toolName} LOADED · X ${padMm(next.xMm)}mm`);
    if (scrollToSection) document.getElementById(next.sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function updateCycleBtnUI(running) {
    els.cycleBtns.forEach((b) => {
      b.classList.toggle('is-running', running); b.setAttribute('aria-pressed', running ? 'true' : 'false');
      const ic = b.querySelector('.cycle-icon'), lb = b.querySelector('.cycle-label');
      if (ic) ic.textContent = running ? '■' : '▶'; if (lb) lb.textContent = running ? 'Stop Cycle' : 'Auto-Cycle';
    });
  }
  function stopAutoCycle() {
    if (!state.autoCycleRunning) return;
    state.autoCycleRunning = false;
    if (state.autoCycleTimer) { clearTimeout(state.autoCycleTimer); state.autoCycleTimer = null; }
    updateCycleBtnUI(false);
  }
  async function toggleAutoCycle() {
    if (state.autoCycleRunning) { stopAutoCycle(); return; }
    state.autoCycleRunning = true; updateCycleBtnUI(true);
    if (window.scrollY > 140) window.scrollTo({ top: 0, behavior: 'smooth' });
    const seq = ['rigs', 'fab', 'iis', 'tubular', 'quote', 'cnc'].filter((id) => id !== state.loadedToolId).slice(0, 3);
    for (let i = 0; i < seq.length; i += 1) {
      if (!state.autoCycleRunning) return;
      await executeToolChange(seq[i], { scrollToSection: false });
      if (!state.autoCycleRunning) return;
      if (i < seq.length - 1) await new Promise((r) => { state.autoCycleTimer = setTimeout(r, 950); });
    }
    stopAutoCycle();
  }
  function replayCurrentOrNext() {
    stopAutoCycle();
    if (window.scrollY > 140) window.scrollTo({ top: 0, behavior: 'smooth' });
    const order = ['cnc', 'rigs', 'fab', 'iis', 'tubular', 'quote'];
    executeToolChange(order[(order.indexOf(state.loadedToolId) + 1) % order.length], { scrollToSection: false });
  }

  function setTheme(themeKey) {
    els.html.setAttribute('data-theme', themeKey);
    els.themeBtns.forEach((b) => {
      const a = b.dataset.themeSet === themeKey;
      b.classList.toggle('is-active', a); b.setAttribute('aria-selected', a ? 'true' : 'false');
    });
    try { localStorage.setItem('obadare-theme', themeKey); } catch (_) {}
  }

  function updateQuoteSummary() {
    const activeDiv = els.divisionChips.find((c) => c.classList.contains('is-active')) || els.divisionChips[0];
    const activeSec = els.sectorChips.find((c) => c.classList.contains('is-active')) || els.sectorChips[0];
    const checked = els.scopeInputs.filter((i) => i.checked);
    els.scopeInputs.forEach((i) => i.closest('.module-card')?.classList.toggle('is-checked', i.checked));

    const divLabel = activeDiv ? activeDiv.dataset.division : 'Precision CNC Machining';
    const secLabel = activeSec ? activeSec.dataset.sector : 'Surat Basin';
    const isUrgent = secLabel.includes('URGENT');
    const minDays = isUrgent ? 1 : Math.max(2, Number(activeDiv?.dataset.baseDays || 3) + Number(activeSec?.dataset.secDays || 1) + Math.floor(checked.reduce((s, i) => s + Number(i.dataset.days || 0), 0) * 0.5));
    const maxDays = isUrgent ? 2 : minDays + 4;

    els.estDays.textContent = `${minDays}–${maxDays}`;
    els.sumDivision.textContent = divLabel;
    els.sumSector.textContent = secLabel;
    els.sumCount.textContent = `${checked.length} ${checked.length === 1 ? 'item' : 'items'}`;
    els.sumList.innerHTML = checked.length ? checked.map((i) => `<li>${i.value}</li>`).join('') : '<li>General engineering / API project enquiry</li>';

    const note = (els.cadRefNote?.value || '').trim();
    const lines = [
      'Obadare Group — Project & CNC Engineering Enquiry',
      '------------------------------------------------------------',
      `Division: ${divLabel}`,
      `Basin / Region: ${secLabel}`,
      `Indicative Lead Window: ${minDays}–${maxDays} days`,
      '', 'Selected Scope:',
      ...(checked.length ? checked.map((i) => `- ${i.value}`) : ['- General engineering enquiry']),
      ...(note ? ['', `Project / Drawing Notes: ${note}`] : []),
      '', 'Please note: CAD drawings, tender specs or ITPs will be attached directly to this email.'
    ];
    const bodyText = lines.join('\n');
    els.mailtoBtn.href = `mailto:admin@obadare.com.au?subject=${encodeURIComponent(`Project Enquiry — ${divLabel}`)}&body=${encodeURIComponent(bodyText)}`;
    els.copySpecBtn.dataset.summaryText = bodyText;
  }

  function applyQuotePreset(key) {
    const map = {
      rigs: { div: 'API 4F/8C Rig Build', sec: 'Surat Basin / Roma' },
      fab: { div: 'Certified Heavy Fab', sec: 'Surat Basin / Roma' },
      iis: { div: 'IIS Inspection / NDT', sec: 'Cooper Basin' },
      tubular: { div: 'Command Tubular', sec: 'Surat Basin / Roma' }
    };
    const cfg = map[key]; if (!cfg) return;
    els.divisionChips.forEach((c) => c.classList.toggle('is-active', c.textContent.trim() === cfg.div));
    els.sectorChips.forEach((c) => c.classList.toggle('is-active', c.textContent.trim() === cfg.sec));
    updateQuoteSummary();
  }

  function syncOnResize() {
    renderGantry(state.gantryCxPct);
    if (state.toolVisible && state.carriedToolId) renderCarriedTool(state.toolAnchorXPct, state.toolAnchorYPct, state.toolAngleDeg);
  }

  function init() {
    try { const saved = localStorage.getItem('obadare-theme'); if (saved && ['obadare', 'light', 'hivis'].includes(saved)) setTheme(saved); } catch (_) {}
    buildHeaderLayers();
    els.themeBtns.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.themeSet)));
    els.replayBtns.forEach((b) => b.addEventListener('click', replayCurrentOrNext));
    els.cycleBtns.forEach((b) => b.addEventListener('click', toggleAutoCycle));
    document.querySelectorAll('[data-preset]').forEach((el) => el.addEventListener('click', () => applyQuotePreset(el.dataset.preset)));
    document.querySelectorAll('[data-trigger-tool]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); stopAutoCycle(); executeToolChange(el.dataset.triggerTool, { scrollToSection: true }); }));
    els.divisionChips.forEach((c) => c.addEventListener('click', () => { els.divisionChips.forEach((x) => x.classList.remove('is-active')); c.classList.add('is-active'); updateQuoteSummary(); }));
    els.sectorChips.forEach((c) => c.addEventListener('click', () => { els.sectorChips.forEach((x) => x.classList.remove('is-active')); c.classList.add('is-active'); updateQuoteSummary(); }));
    els.scopeInputs.forEach((i) => i.addEventListener('change', updateQuoteSummary));
    if (els.cadRefNote) els.cadRefNote.addEventListener('input', updateQuoteSummary);
    if (els.copySpecBtn) els.copySpecBtn.addEventListener('click', async () => {
      const t = els.copySpecBtn.dataset.summaryText || '';
      try { await navigator.clipboard.writeText(t); } catch (_) {}
      els.copyToast.hidden = false; setTimeout(() => { els.copyToast.hidden = true; }, 2600);
    });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(syncOnResize).observe(els.cncStage);
    window.addEventListener('resize', syncOnResize);
    window.addEventListener('load', syncOnResize);
    window.addEventListener('scroll', () => { els.cncDockBar.classList.toggle('is-scrolled', window.scrollY > (els.cncHeaderWrap.offsetTop + els.cncHeaderWrap.offsetHeight - 40)); }, { passive: true });

    updateQuoteSummary();
    renderGantry(geom.spindleChuck.gantryDockCx);
    setActiveCategoryUI('cnc', null);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) executeToolChange('cnc', { scrollToSection: false, instant: true });
    else setTimeout(() => { if (state.animToken === 0) executeToolChange('cnc', { scrollToSection: false }); }, 280);
  }

  window.__OBADARE_CNC__ = {
    getState: () => ({ loadedToolId: state.loadedToolId, carriedToolId: state.carriedToolId, gantryCxPct: Number(state.gantryCxPct.toFixed(2)), toolAngleDeg: Number(state.toolAngleDeg.toFixed(1)), phase: state.phase }),
    selectTool: (id, opts) => executeToolChange(id, opts || { scrollToSection: false }),
    setTheme
  };

  init();
})();
