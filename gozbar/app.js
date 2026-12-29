/* ==========================================================================
   GOZBAR Truck Bullbars — Interactive Chrome Header & Real-Time 3D Studio
   ========================================================================== */

(() => {
  'use strict';

  // ---- THEME SWITCHER ----
  const html = document.documentElement;
  const themeBtns = Array.from(document.querySelectorAll('[data-theme-set]'));
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-theme-set');
      html.setAttribute('data-theme', t);
      themeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
    });
  });

  // ---- BULLBAR HEADER: HIGH BEAMS, POLISH SHEEN & PLATE NAV ----
  const bullbarStage = document.getElementById('bullbarStage');
  const chromeSheen = document.getElementById('chromeSheen');
  const headerBeamsBtn = document.getElementById('headerBeamsBtn');
  const headerBeamsLabel = document.getElementById('headerBeamsLabel');
  const chromeFlashBtn = document.getElementById('chromeFlashBtn');
  const navPlates = Array.from(document.querySelectorAll('[data-nav]'));

  function triggerSheen() {
    if (!chromeSheen) return;
    chromeSheen.classList.remove('is-sweeping');
    void chromeSheen.offsetWidth;
    chromeSheen.classList.add('is-sweeping');
  }

  let headerBeamsOn = false;
  function setHeaderBeams(on) {
    headerBeamsOn = Boolean(on);
    if (bullbarStage) bullbarStage.setAttribute('data-beams', headerBeamsOn ? 'on' : 'off');
    if (headerBeamsBtn) headerBeamsBtn.setAttribute('aria-pressed', String(headerBeamsOn));
    if (headerBeamsLabel) headerBeamsLabel.textContent = headerBeamsOn ? 'High Beams: ON' : 'High Beams: OFF';
    triggerSheen();
  }

  if (headerBeamsBtn) {
    headerBeamsBtn.addEventListener('click', () => {
      setHeaderBeams(!headerBeamsOn);
      state.nightHaul = headerBeamsOn;
      syncNightBtn();
    });
  }
  if (chromeFlashBtn) chromeFlashBtn.addEventListener('click', triggerSheen);

  // Sweep chrome glint gently on load
  setTimeout(triggerSheen, 450);

  // ---- 3D BULLBAR CONFIGURATOR STATE ----
  const TRUCKS = {
    'kenworth-t909': { label: 'Kenworth T909 / T659 / T950', short: 'KENWORTH T909', grille: 'kw-tall' },
    'kenworth-k200': { label: 'Kenworth K200 / T610 / SAR', short: 'KENWORTH K200', grille: 'kw-cabover' },
    'western-star': { label: 'Western Star 4800 / 4900', short: 'WESTERN STAR 4900', grille: 'wstar' },
    'mack': { label: 'MACK Superliner & Titan', short: 'MACK SUPERLINER', grille: 'mack' },
    'daf-cf': { label: 'DAF Current CF', short: 'DAF CF', grille: 'daf' },
  };

  const state = {
    truck: 'kenworth-t909',
    style: 'roadtrain', // roadtrain | hiway | bumper
    posts: 4,           // 4 | 5
    postSize: 90,       // 90 | 106
    knuckles: 1,        // 1 | 2 | 3 | 4
    lower: 'tube',      // tube | rail
    finish: 'mirror',   // mirror | raw | black
    backingColor: '#14161a',
    backingName: 'Gloss Black',
    markers: true,
    spots: true,
    fourBolts: false,
    mudflaps: true,
    signText: 'GOZBAR',
    autoSpin: true,
    nightHaul: false,
    yaw: -0.42,
    pitch: 0.16,
    targetYaw: -0.42,
    targetPitch: 0.16,
    zoom: 1.0,
    dragActive: false,
    lastX: 0,
    lastY: 0,
  };

  // ---- DOM BINDINGS ----
  const canvas = document.getElementById('gozbar3dCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const truckSelect = document.getElementById('truckSelect');
  const vpModelChip = document.getElementById('vpModelChip');
  const vpSpecChip = document.getElementById('vpSpecChip');
  const hudFinish = document.getElementById('hudFinish');
  const structuralOptionsBlock = document.getElementById('structuralOptionsBlock');
  const backingColorReadout = document.getElementById('backingColorReadout');
  const customBackingColor = document.getElementById('customBackingColor');
  const customSignText = document.getElementById('customSignText');
  const optMarkers = document.getElementById('optMarkers');
  const optSpots = document.getElementById('optSpots');
  const optFourBolts = document.getElementById('optFourBolts');
  const optMudflaps = document.getElementById('optMudflaps');
  const vpSpinBtn = document.getElementById('vpSpinBtn');
  const vpNightBtn = document.getElementById('vpNightBtn');
  const vpFrontBtn = document.getElementById('vpFrontBtn');
  const vpAngleBtn = document.getElementById('vpAngleBtn');
  const builderMailtoBtn = document.getElementById('builderMailtoBtn');
  const copyBuildBtn = document.getElementById('copyBuildBtn');
  const copyToast = document.getElementById('copyToast');

  function syncNightBtn() {
    if (!vpNightBtn) return;
    vpNightBtn.classList.toggle('is-active', state.nightHaul);
    vpNightBtn.setAttribute('aria-pressed', String(state.nightHaul));
    vpNightBtn.textContent = state.nightHaul ? '☀ Night Haul: ON' : '☾ Night Haul';
  }

  function buildSpecText() {
    const truck = TRUCKS[state.truck].label;
    const styleName = state.style === 'roadtrain' ? 'Road Train Bullbar' : state.style === 'hiway' ? 'Hi-Way Bullbar (High-Clearance)' : 'Custom Boxed Bumper';
    const finishName = state.finish === 'mirror' ? 'Mirror Polish (Cutting Edge)' : state.finish === 'raw' ? 'Raw Mill Alloy' : 'Satin Black Powdercoat';
    const lines = [
      'GOZBAR Custom Build Request (via Interactive 3D Demo)',
      '----------------------------------------------------',
      `Truck Make / Model: ${truck}`,
      `Bar Style:          ${styleName}`,
    ];
    if (state.style !== 'bumper') {
      lines.push(`Post Layout:        ${state.posts}-Post (${state.postSize}mm posts & tubing)`);
      if (state.style === 'roadtrain') {
        const knLabel = state.knuckles === 2 ? '2 Knuckles (Radar Compatible)' : `${state.knuckles} Knuckle${state.knuckles > 1 ? 's' : ''}`;
        lines.push(`Lower Bracing:      ${knLabel} · ${state.lower === 'tube' ? 'Bottom Tube' : 'Bottom Rail'}`);
      }
    }
    lines.push(`Alloy Finish:       ${finishName}`);
    lines.push(`Backing Plate:      ${state.backingName} (${state.backingColor})`);
    lines.push(`Lighting:           ${state.markers ? 'Amber LED Markers' : 'No Markers'} / ${state.spots ? 'Twin LED Spotlight Strips' : 'No Spotlights'}`);
    lines.push(`Recovery Hardware:  ${state.fourBolts ? '4x Chrome Eyebolts + 20t Steel Tow Pin' : '2x Standard Chrome Eyebolts + Steel Tow Pin'}`);
    lines.push(`Mudflaps:           ${state.mudflaps ? 'GOZBAR Mudflaps Included' : 'Standard Mudflap Provisions'}`);
    lines.push(`Custom Sign Plate:  ${(state.signText || 'GOZBAR').trim().toUpperCase()}`);
    lines.push('Target Lead Time:   4-6 Weeks (Wellcamp QLD 4350)');
    return lines.join('\n');
  }

  function updateUI() {
    const truck = TRUCKS[state.truck];
    const styleShort = state.style === 'roadtrain' ? 'ROAD TRAIN' : state.style === 'hiway' ? 'HI-WAY' : 'CUSTOM BUMPER';
    if (vpModelChip) vpModelChip.textContent = `${truck.short} · ${styleShort}`;
    if (vpSpecChip) {
      if (state.style === 'bumper') {
        vpSpecChip.textContent = `LOW-PROFILE BOX CHANNEL · ${state.backingName.toUpperCase()}`;
      } else if (state.style === 'hiway') {
        vpSpecChip.textContent = `${state.posts}-POST HI-CLEARANCE · ${state.postSize}MM ALLOY`;
      } else {
        const kn = state.knuckles === 2 ? '2 KNUCKLES (RADAR)' : `${state.knuckles} KNUCKLE${state.knuckles > 1 ? 'S' : ''}`;
        vpSpecChip.textContent = `${state.posts}-POST · ${state.postSize}MM · ${kn}`;
      }
    }
    if (hudFinish) {
      hudFinish.textContent = state.finish === 'mirror' ? 'MIRROR POLISH (CUTTING EDGE)' : state.finish === 'raw' ? 'RAW STRUCTURAL MILL ALLOY' : 'SATIN BLACK POWDERCOAT';
    }
    if (structuralOptionsBlock) {
      structuralOptionsBlock.style.opacity = state.style === 'bumper' ? '0.4' : '1';
      structuralOptionsBlock.style.pointerEvents = state.style === 'bumper' ? 'none' : 'auto';
    }
    if (backingColorReadout) {
      backingColorReadout.textContent = `Backing Plate: ${state.backingName} (${state.backingColor.toUpperCase()})`;
    }
    if (builderMailtoBtn) {
      const subj = encodeURIComponent(`GOZBAR Build Quote — ${truck.short} ${styleShort}`);
      const body = encodeURIComponent(buildSpecText());
      builderMailtoBtn.href = `mailto:sales@gozbar.com.au?subject=${subj}&body=${body}`;
    }
    syncNightBtn();
  }

  function bindSegGroup(groupId, attr, onSelect) {
    const grp = document.getElementById(groupId);
    if (!grp) return;
    const btns = Array.from(grp.querySelectorAll('.seg-btn'));
    btns.forEach((b) => {
      b.addEventListener('click', () => {
        btns.forEach((x) => x.classList.remove('is-active'));
        b.classList.add('is-active');
        onSelect(b.getAttribute(attr));
        updateUI();
        triggerSheen();
      });
    });
  }

  if (truckSelect) {
    truckSelect.addEventListener('change', () => {
      state.truck = truckSelect.value;
      updateUI();
    });
  }
  bindSegGroup('barStyleGroup', 'data-style', (v) => { state.style = v; });
  bindSegGroup('postCountGroup', 'data-posts', (v) => { state.posts = Number(v); });
  bindSegGroup('postSizeGroup', 'data-postsize', (v) => { state.postSize = Number(v); });
  bindSegGroup('knuckleGroup', 'data-knuckles', (v) => { state.knuckles = Number(v); });
  bindSegGroup('lowerGuardGroup', 'data-lower', (v) => { state.lower = v; });
  bindSegGroup('finishGroup', 'data-finish', (v) => { state.finish = v; });

  const colorDots = Array.from(document.querySelectorAll('#backingColorGroup .color-dot'));
  colorDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      colorDots.forEach((d) => d.classList.remove('is-active'));
      dot.classList.add('is-active');
      state.backingColor = dot.getAttribute('data-color');
      state.backingName = dot.getAttribute('data-cname');
      updateUI();
    });
  });
  if (customBackingColor) {
    customBackingColor.addEventListener('input', () => {
      colorDots.forEach((d) => d.classList.remove('is-active'));
      state.backingColor = customBackingColor.value;
      state.backingName = 'Custom Fleet Colour';
      updateUI();
    });
  }
  if (optMarkers) optMarkers.addEventListener('change', () => { state.markers = optMarkers.checked; updateUI(); });
  if (optSpots) optSpots.addEventListener('change', () => { state.spots = optSpots.checked; updateUI(); });
  if (optFourBolts) optFourBolts.addEventListener('change', () => { state.fourBolts = optFourBolts.checked; updateUI(); });
  if (optMudflaps) optMudflaps.addEventListener('change', () => { state.mudflaps = optMudflaps.checked; updateUI(); });
  if (customSignText) customSignText.addEventListener('input', () => { state.signText = customSignText.value; updateUI(); });

  if (vpSpinBtn) {
    vpSpinBtn.addEventListener('click', () => {
      state.autoSpin = !state.autoSpin;
      vpSpinBtn.classList.toggle('is-active', state.autoSpin);
      vpSpinBtn.setAttribute('aria-pressed', String(state.autoSpin));
    });
  }
  if (vpNightBtn) {
    vpNightBtn.addEventListener('click', () => {
      state.nightHaul = !state.nightHaul;
      setHeaderBeams(state.nightHaul);
      updateUI();
    });
  }
  if (vpFrontBtn) {
    vpFrontBtn.addEventListener('click', () => {
      state.autoSpin = false;
      if (vpSpinBtn) vpSpinBtn.classList.remove('is-active');
      state.targetYaw = 0;
      state.targetPitch = 0.08;
    });
  }
  if (vpAngleBtn) {
    vpAngleBtn.addEventListener('click', () => {
      state.autoSpin = false;
      if (vpSpinBtn) vpSpinBtn.classList.remove('is-active');
      state.targetYaw = -0.48;
      state.targetPitch = 0.18;
    });
  }

  // Preset load buttons from product cards & header plates
  function loadStylePreset(style) {
    state.style = style;
    const grp = document.getElementById('barStyleGroup');
    if (grp) {
      grp.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-style') === style);
      });
    }
    updateUI();
    triggerSheen();
  }

  document.querySelectorAll('.load-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      loadStylePreset(btn.getAttribute('data-preset'));
      document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  navPlates.forEach((p) => {
    p.addEventListener('click', () => {
      const target = p.getAttribute('data-nav');
      navPlates.forEach((x) => x.classList.toggle('is-active', x.getAttribute('data-nav') === target));
      if (target === 'hiway' || target === 'roadtrain' || target === 'bumper') {
        loadStylePreset(target);
      } else {
        triggerSheen();
      }
    });
  });

  if (copyBuildBtn) {
    copyBuildBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildSpecText());
        if (copyToast) {
          copyToast.hidden = false;
          setTimeout(() => { copyToast.hidden = true; }, 2600);
        }
      } catch (_) {}
    });
  }

  // Pointer drag orbit
  if (canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      state.dragActive = true;
      state.autoSpin = false;
      if (vpSpinBtn) vpSpinBtn.classList.remove('is-active');
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!state.dragActive) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.targetYaw += dx * 0.0085;
      state.targetPitch = Math.max(-0.22, Math.min(0.45, state.targetPitch + dy * 0.006));
    });
    const endDrag = () => { state.dragActive = false; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  // ========================================================================
  // REAL-TIME 3D PBR METALLIC CHROME BULLBAR RENDERER (Zero External CDN)
  // ========================================================================
  function hexToRgb(hex) {
    const clean = (hex || '#14161a').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function shadeColor(rgb, factor, spec = 0) {
    const r = Math.min(255, Math.max(0, Math.round(rgb[0] * factor + 255 * spec)));
    const g = Math.min(255, Math.max(0, Math.round(rgb[1] * factor + 250 * spec)));
    const b = Math.min(255, Math.max(0, Math.round(rgb[2] * factor + 242 * spec)));
    return `rgb(${r},${g},${b})`;
  }

  function finishPalette() {
    if (state.finish === 'black') {
      return { base: [24, 27, 33], hi: [98, 106, 120], dark: [8, 10, 14], specPow: 0.32, rim: 'rgba(255,255,255,0.22)' };
    }
    if (state.finish === 'raw') {
      return { base: [164, 173, 184], hi: [226, 232, 240], dark: [82, 90, 102], specPow: 0.42, rim: 'rgba(255,255,255,0.45)' };
    }
    // Mirror Polish (Cutting Edge)
    return { base: [204, 214, 228], hi: [255, 255, 255], dark: [52, 62, 78], specPow: 0.92, rim: 'rgba(255,252,240,0.88)' };
  }

  function projectPoint(x, y, z, w, h) {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    // Rotate Y (yaw)
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate X (pitch)
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const camDist = 4.55 / state.zoom;
    const depth = camDist + z2;
    const fov = Math.min(w, h) * 1.24;
    const scale = fov / Math.max(0.8, depth);
    return {
      sx: w * 0.5 + x1 * scale,
      sy: h * 0.55 - y2 * scale,
      z: z2,
      scale,
    };
  }

  function makeBox(cx, cy, cz, sx, sy, sz, material, label = '') {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const v = [
      [cx - hx, cy - hy, cz - hz],
      [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz],
      [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz],
      [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz],
      [cx - hx, cy + hy, cz + hz],
    ];
    const faces = [
      { idx: [0, 1, 2, 3], n: [0, 0, -1], front: true },
      { idx: [5, 4, 7, 6], n: [0, 0, 1] },
      { idx: [4, 0, 3, 7], n: [-1, 0, 0] },
      { idx: [1, 5, 6, 2], n: [1, 0, 0] },
      { idx: [3, 2, 6, 7], n: [0, 1, 0] },
      { idx: [4, 5, 1, 0], n: [0, -1, 0] },
    ];
    return faces.map((f) => ({
      type: 'quad',
      pts: f.idx.map((i) => v[i]),
      n: f.n,
      material,
      label: f.front ? label : '',
    }));
  }

  function makeTube(p1, p2, radius, material = 'metal', segments = 1) {
    const out = [];
    for (let i = 0; i < segments; i++) {
      const t0 = i / segments;
      const t1 = (i + 1) / segments;
      out.push({
        type: 'tube',
        a: [p1[0] + (p2[0] - p1[0]) * t0, p1[1] + (p2[1] - p1[1]) * t0, p1[2] + (p2[2] - p1[2]) * t0],
        b: [p1[0] + (p2[0] - p1[0]) * t1, p1[1] + (p2[1] - p1[1]) * t1, p1[2] + (p2[2] - p1[2]) * t1],
        radius,
        material,
      });
    }
    return out;
  }

  function buildScenePrimitives() {
    const prims = [];
    const isRT = state.style === 'roadtrain';
    const isHW = state.style === 'hiway';
    const isBumper = state.style === 'bumper';

    // ---- 1. SUBTLE DARK TRUCK GRILLE & CAB SILHOUETTE BEHIND THE BAR ----
    const grilleType = TRUCKS[state.truck].grille;
    const gW = grilleType === 'kw-cabover' || grilleType === 'daf' ? 2.65 : 1.52;
    const gH = grilleType === 'kw-cabover' ? 1.55 : grilleType === 'daf' ? 1.35 : 1.62;
    const gY = grilleType === 'kw-cabover' || grilleType === 'daf' ? 0.52 : 0.56;
    prims.push(...makeBox(0, gY, 0.92, gW, gH, 0.72, 'cab-dark'));
    // Radiator chrome surround frame & slats
    prims.push(...makeBox(0, gY, 0.55, gW * 0.84, gH * 0.84, 0.04, 'grille-recess'));
    const slatCount = grilleType === 'daf' ? 5 : 9;
    for (let s = 0; s < slatCount; s++) {
      const sy = (gY - gH * 0.36) + (s / (slatCount - 1)) * (gH * 0.72);
      prims.push(...makeTube([-gW * 0.38, sy, 0.52], [gW * 0.38, sy, 0.52], 0.012, 'grille-slat', 1));
    }
    // Front fenders & headlights silhouette
    prims.push(...makeBox(-1.18, -0.05, 0.88, 0.56, 0.62, 0.68, 'cab-dark'));
    prims.push(...makeBox(1.18, -0.05, 0.88, 0.56, 0.62, 0.68, 'cab-dark'));
    prims.push({ type: 'lamp', p: [-1.18, -0.02, 0.52], r: 0.11, kind: 'headlight' });
    prims.push({ type: 'lamp', p: [1.18, -0.02, 0.52], r: 0.11, kind: 'headlight' });

    // ---- 2. COLOR-MATCHED STEEL BACKING PLATE ----
    const bpW = 3.16;
    const bpH = isBumper ? 0.52 : isHW ? 0.44 : 0.54;
    const bpY = isHW ? -0.34 : -0.42;
    prims.push(...makeBox(0, bpY, 0.15, bpW, bpH, 0.09, 'backing'));

    // ---- 3. MAIN POLISHED ALUMINIUM BOX-CHANNEL BUMPER BEAM ----
    const bmW = 3.26;
    const bmH = isBumper ? 0.58 : isHW ? 0.48 : 0.62;
    const bmY = isHW ? -0.34 : -0.44;
    const bmD = isBumper ? 0.34 : 0.30;
    prims.push(...makeBox(0, bmY, -0.04, bmW, bmH, bmD, 'metal'));
    // Swept winged bumper ends (classic Kenworth / Gozbar angled returns)
    prims.push(...makeBox(-bmW * 0.5 - 0.14, bmY, 0.12, 0.34, bmH * 0.96, 0.24, 'metal'));
    prims.push(...makeBox(bmW * 0.5 + 0.14, bmY, 0.12, 0.34, bmH * 0.96, 0.24, 'metal'));

    // Recessed tow-pin box + steel 20t tow pin + removable alloy number plate mount
    prims.push(...makeBox(0, bmY - 0.02, -0.20, 0.54, 0.26, 0.06, 'recess'));
    prims.push(...makeTube([0, bmY - 0.16, -0.22], [0, bmY + 0.14, -0.22], 0.036, 'steel-pin', 1));

    // Chrome Eyebolts (2 standard, or 4 upgraded)
    const boltXs = state.fourBolts ? [-0.95, -0.44, 0.44, 0.95] : [-0.46, 0.46];
    boltXs.forEach((bx) => {
      prims.push({ type: 'eyebolt', p: [bx, bmY + 0.02, -0.22] });
    });

    // Optional GOZBAR branded mudflaps hanging below bumper channel
    if (state.mudflaps) {
      const mfY = bmY - bmH * 0.5 - 0.22;
      prims.push(...makeBox(-1.26, mfY, 0.02, 0.58, 0.42, 0.025, 'mudflap', 'GOZBAR'));
      prims.push(...makeBox(1.26, mfY, 0.02, 0.58, 0.42, 0.025, 'mudflap', 'GOZBAR'));
    }

    // ---- 4. STRUCTURAL POSTS, CROSS-TUBES, KNUCKLES & SIGN PLATE (Road Train & Hi-Way) ----
    if (!isBumper) {
      const postThick = state.postSize === 106 ? 0.145 : 0.118;
      const postDepth = state.postSize === 106 ? 0.24 : 0.20;
      const barTopY = isRT ? 1.18 : 0.86;
      const outerTopY = isRT ? 1.00 : 0.72;
      const baseTopY = bmY + bmH * 0.44;
      const centerPostH = barTopY - baseTopY;
      const outerPostH = outerTopY - baseTopY;

      // 4 primary vertical alloy posts (2 inner upright + 2 outer)
      const innerX = 0.64;
      const outerX = 1.48;
      prims.push(...makeBox(-innerX, baseTopY + centerPostH * 0.5, -0.05, postThick, centerPostH, postDepth, 'metal'));
      prims.push(...makeBox(innerX, baseTopY + centerPostH * 0.5, -0.05, postThick, centerPostH, postDepth, 'metal'));
      prims.push(...makeBox(-outerX, baseTopY + outerPostH * 0.5, 0.02, postThick * 0.92, outerPostH, postDepth * 0.88, 'metal'));
      prims.push(...makeBox(outerX, baseTopY + outerPostH * 0.5, 0.02, postThick * 0.92, outerPostH, postDepth * 0.88, 'metal'));

      // Optional 5th Centre Post!
      if (state.posts === 5) {
        prims.push(...makeBox(0, baseTopY + centerPostH * 0.5, -0.05, postThick * 0.94, centerPostH, postDepth * 0.92, 'metal'));
      }

      // Horizontal Tubular Cross-Rails (90mm / 106mm)
      const tubeR = state.postSize === 106 ? 0.072 : 0.058;
      const railYs = isRT ? [baseTopY + 0.34, baseTopY + 0.74, barTopY - 0.05] : [baseTopY + 0.30, barTopY - 0.05];
      railYs.forEach((ry, idx) => {
        const isTop = idx === railYs.length - 1;
        // Centre span
        prims.push(...makeTube([-innerX, ry, -0.08], [innerX, ry, -0.08], tubeR, 'metal', 3));
        // Outer wings angled slightly back to match cab sweep
        const wingY = isTop ? outerTopY - 0.04 : ry - 0.04;
        prims.push(...makeTube([-innerX, ry, -0.08], [-outerX - 0.10, wingY, 0.04], tubeR * 0.94, 'metal', 3));
        prims.push(...makeTube([innerX, ry, -0.08], [outerX + 0.10, wingY, 0.04], tubeR * 0.94, 'metal', 3));
        // Outer return wrap-around bars
        prims.push(...makeTube([-outerX - 0.10, wingY, 0.04], [-outerX - 0.18, wingY - 0.03, 0.34], tubeR * 0.86, 'metal', 2));
        prims.push(...makeTube([outerX + 0.10, wingY, 0.04], [outerX + 0.18, wingY - 0.03, 0.34], tubeR * 0.86, 'metal', 2));
      });

      // Lower Protection: Bottom Tube or Bottom Rail + 1/2/3/4 Knuckles (Road Train)
      if (isRT) {
        const lowY = bmY - bmH * 0.5 - 0.11;
        if (state.lower === 'tube') {
          prims.push(...makeTube([-1.56, lowY, -0.06], [1.56, lowY, -0.06], tubeR * 0.82, 'metal', 4));
        } else {
          prims.push(...makeBox(0, lowY, -0.06, 3.12, 0.13, 0.12, 'metal'));
        }
        // Knuckle gussets connecting bumper channel down to bottom tube/rail
        const knuckleLayout = {
          1: [0],
          2: [-0.46, 0.46], // 2 with radar gap in centre!
          3: [-0.88, 0, 0.88],
          4: [-1.05, -0.36, 0.36, 1.05],
        }[state.knuckles] || [0];
        knuckleLayout.forEach((kx) => {
          prims.push(...makeBox(kx, bmY - bmH * 0.5 - 0.04, -0.07, 0.11, 0.18, 0.16, 'metal'));
        });
      }

      // Live Custom Laser-Cut Fleet Sign Plate mounted across top centre!
      const cleanSign = (state.signText || 'GOZBAR').trim().toUpperCase().slice(0, 18) || 'GOZBAR';
      const signY = barTopY - 0.24;
      prims.push(...makeBox(0, signY, -0.01, 1.14, 0.26, 0.045, 'signplate', cleanSign));
    } else {
      // Bumper custom centre nameplate
      const cleanSign = (state.signText || 'GOZBAR').trim().toUpperCase().slice(0, 18) || 'GOZBAR';
      prims.push(...makeBox(0, bmY + 0.14, -0.21, 1.08, 0.20, 0.03, 'signplate', cleanSign));
    }

    // ---- 5. AMBER LED MARKER LIGHTS ----
    if (state.markers) {
      const mY = bmY - 0.02;
      [-1.50, -1.04, 1.04, 1.50].forEach((mx) => {
        prims.push({ type: 'lamp', p: [mx, mY, -0.20], r: 0.045, kind: 'amber' });
      });
      if (!isBumper) {
        prims.push({ type: 'lamp', p: [-1.56, isRT ? 0.94 : 0.68, 0.04], r: 0.045, kind: 'amber' });
        prims.push({ type: 'lamp', p: [1.56, isRT ? 0.94 : 0.68, 0.04], r: 0.045, kind: 'amber' });
      }
    }

    // ---- 6. TWIN CHROME LED SPOTLIGHTS ----
    if (state.spots) {
      const spY = isBumper ? bmY + bmH * 0.5 + 0.14 : (isRT ? 0.16 : 0.12);
      const spZ = -0.18;
      [-0.32, 0.32].forEach((sx) => {
        prims.push({ type: 'spotlight', p: [sx, spY, spZ], r: 0.155 });
      });
    }

    return prims;
  }

  function renderFrame() {
    if (!ctx || !canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(320, Math.round(rect.width * dpr));
    const ch = Math.max(220, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    if (state.autoSpin && !state.dragActive) {
      state.targetYaw += 0.0048;
    }
    state.yaw += (state.targetYaw - state.yaw) * 0.12;
    state.pitch += (state.targetPitch - state.pitch) * 0.12;

    const w = canvas.width;
    const h = canvas.height;
    const pal = finishPalette();
    const backingRgb = hexToRgb(state.backingColor);

    // ---- Studio Background (Outback Showroom vs Night Haul) ----
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.36, w * 0.04, w * 0.5, h * 0.5, w * 0.72);
    if (state.nightHaul) {
      bgGrad.addColorStop(0, '#121826');
      bgGrad.addColorStop(0.55, '#070a11');
      bgGrad.addColorStop(1, '#020306');
    } else {
      bgGrad.addColorStop(0, '#1e2736');
      bgGrad.addColorStop(0.55, '#0c1119');
      bgGrad.addColorStop(1, '#05070b');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Studio floor perspective grid & chrome reflection pool
    const floorY = h * 0.76;
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
    floorGrad.addColorStop(0, state.nightHaul ? 'rgba(255, 224, 150, 0.05)' : 'rgba(210, 226, 250, 0.07)');
    floorGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let gx = -4; gx <= 4; gx++) {
      const pA = projectPoint(gx * 0.75, -1.05, -1.6, w, h);
      const pB = projectPoint(gx * 0.75, -1.05, 1.8, w, h);
      ctx.beginPath(); ctx.moveTo(pA.sx, pA.sy); ctx.lineTo(pB.sx, pB.sy); ctx.stroke();
    }
    for (let gz = -2; gz <= 2; gz++) {
      const pA = projectPoint(-3.0, -1.05, gz * 0.75, w, h);
      const pB = projectPoint(3.0, -1.05, gz * 0.75, w, h);
      ctx.beginPath(); ctx.moveTo(pA.sx, pA.sy); ctx.lineTo(pB.sx, pB.sy); ctx.stroke();
    }

    // Soft turntable contact shadow
    const shC = projectPoint(0, -1.02, 0.05, w, h);
    const shGrad = ctx.createRadialGradient(shC.sx, shC.sy, w * 0.02, shC.sx, shC.sy, w * 0.34);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.72)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(shC.sx, shC.sy, w * 0.34, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // ---- Project & Depth-Sort All 3D Primitives ----
    const prims = buildScenePrimitives();
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const lightDir = [0.42, 0.68, -0.60];
    const lightLen = Math.hypot(...lightDir);
    const lx = lightDir[0] / lightLen, ly = lightDir[1] / lightLen, lz = lightDir[2] / lightLen;

    const drawables = [];
    for (const pr of prims) {
      if (pr.type === 'quad') {
        const proj = pr.pts.map((pt) => projectPoint(pt[0], pt[1], pt[2], w, h));
        // Rotate normal
        const nx1 = pr.n[0] * cy - pr.n[2] * sy;
        const nz1 = pr.n[0] * sy + pr.n[2] * cy;
        const ny2 = pr.n[1] * cp - nz1 * sp;
        const nz2 = pr.n[1] * sp + nz1 * cp;
        // Backface cull for solid boxes
        const ax = proj[1].sx - proj[0].sx, ay = proj[1].sy - proj[0].sy;
        const bx = proj[2].sx - proj[0].sx, by = proj[2].sy - proj[0].sy;
        if (ax * by - ay * bx > 0) continue;
        const avgZ = (proj[0].z + proj[1].z + proj[2].z + proj[3].z) * 0.25;
        const ndotl = Math.max(0, nx1 * lx + ny2 * ly + nz2 * lz);
        const spec = Math.pow(Math.max(0, (nx1 * 0.22 + ny2 * 0.42 - nz2 * 0.88)), 10);
        drawables.push({ kind: 'quad', z: avgZ, proj, ndotl, spec, material: pr.material, label: pr.label });
      } else if (pr.type === 'tube') {
        const pa = projectPoint(pr.a[0], pr.a[1], pr.a[2], w, h);
        const pb = projectPoint(pr.b[0], pr.b[1], pr.b[2], w, h);
        const avgZ = (pa.z + pb.z) * 0.5;
        const avgScale = (pa.scale + pb.scale) * 0.5;
        drawables.push({ kind: 'tube', z: avgZ, pa, pb, rPx: pr.radius * avgScale, material: pr.material });
      } else if (pr.type === 'lamp' || pr.type === 'spotlight' || pr.type === 'eyebolt') {
        const pp = projectPoint(pr.p[0], pr.p[1], pr.p[2], w, h);
        drawables.push({ kind: pr.type, z: pp.z - 0.05, pp, rPx: (pr.r || 0.07) * pp.scale, lampKind: pr.kind });
      }
    }

    // Painter's algorithm: far -> near
    drawables.sort((a, b) => b.z - a.z);

    for (const d of drawables) {
      if (d.kind === 'quad') {
        ctx.beginPath();
        ctx.moveTo(d.proj[0].sx, d.proj[0].sy);
        ctx.lineTo(d.proj[1].sx, d.proj[1].sy);
        ctx.lineTo(d.proj[2].sx, d.proj[2].sy);
        ctx.lineTo(d.proj[3].sx, d.proj[3].sy);
        ctx.closePath();

        if (d.material === 'cab-dark') {
          ctx.fillStyle = shadeColor([20, 24, 32], 0.55 + d.ndotl * 0.55);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.05)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (d.material === 'grille-recess') {
          ctx.fillStyle = '#07090e';
          ctx.fill();
          ctx.strokeStyle = 'rgba(180,196,216,0.22)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (d.material === 'backing') {
          const factor = 0.52 + d.ndotl * 0.62;
          ctx.fillStyle = shadeColor(backingRgb, factor, d.spec * 0.25);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (d.material === 'recess') {
          ctx.fillStyle = '#0b0e14';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.2)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (d.material === 'mudflap') {
          ctx.fillStyle = '#11141a';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1;
          ctx.stroke();
          if (d.label) drawQuadText(d.proj, d.label, '#dc1f26', '#d7a029', 0.42);
        } else if (d.material === 'signplate') {
          ctx.fillStyle = shadeColor(backingRgb, 0.65 + d.ndotl * 0.45, d.spec * 0.18);
          ctx.fill();
          ctx.strokeStyle = pal.rim;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          if (d.label) drawQuadText(d.proj, d.label, '#f7f9fc', '#d7a029', 0.52);
        } else {
          // Metallic chrome / alloy panel with realistic horizon reflection band!
          const minY = Math.min(...d.proj.map((p) => p.sy));
          const maxY = Math.max(...d.proj.map((p) => p.sy));
          const grad = ctx.createLinearGradient(0, minY, 0, maxY || minY + 1);
          const lit = state.nightHaul ? 0.78 : 1.0;
          if (state.finish === 'mirror') {
            grad.addColorStop(0.0, shadeColor(pal.hi, (0.72 + d.ndotl * 0.35) * lit, 0.35));
            grad.addColorStop(0.28, shadeColor(pal.base, (0.75 + d.ndotl * 0.35) * lit, d.spec * 0.55));
            grad.addColorStop(0.49, shadeColor(pal.dark, (0.62 + d.ndotl * 0.4) * lit));
            grad.addColorStop(0.55, shadeColor(pal.hi, (0.86 + d.ndotl * 0.25) * lit, 0.48));
            grad.addColorStop(1.0, shadeColor(pal.base, (0.58 + d.ndotl * 0.42) * lit));
          } else {
            grad.addColorStop(0, shadeColor(pal.hi, (0.62 + d.ndotl * 0.45) * lit));
            grad.addColorStop(0.55, shadeColor(pal.base, (0.58 + d.ndotl * 0.48) * lit));
            grad.addColorStop(1, shadeColor(pal.dark, (0.65 + d.ndotl * 0.35) * lit));
          }
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = pal.rim;
          ctx.lineWidth = Math.max(0.8, 1.15 * dpr);
          ctx.stroke();
        }
      } else if (d.kind === 'tube') {
        const dx = d.pb.sx - d.pa.sx, dy = d.pb.sy - d.pa.sy;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const r = Math.max(1.5, d.rPx);

        if (d.material === 'grille-slat') {
          ctx.strokeStyle = 'rgba(185, 200, 220, 0.24)';
          ctx.lineWidth = Math.max(1.2, r * 1.4);
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(d.pa.sx, d.pa.sy); ctx.lineTo(d.pb.sx, d.pb.sy); ctx.stroke();
          continue;
        }
        if (d.material === 'steel-pin') {
          ctx.strokeStyle = '#d7a029';
          ctx.lineWidth = r * 2;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(d.pa.sx, d.pa.sy); ctx.lineTo(d.pb.sx, d.pb.sy); ctx.stroke();
          continue;
        }

        // Cylindrical chrome cross-gradient perpendicular to tube axis
        const mx = (d.pa.sx + d.pb.sx) * 0.5, my = (d.pa.sy + d.pb.sy) * 0.5;
        const tGrad = ctx.createLinearGradient(mx - nx * r, my - ny * r, mx + nx * r, my + ny * r);
        const lit = state.nightHaul ? 0.82 : 1.0;
        if (state.finish === 'mirror') {
          tGrad.addColorStop(0.0, shadeColor(pal.dark, 0.65 * lit));
          tGrad.addColorStop(0.24, shadeColor(pal.hi, 1.0 * lit, 0.55));
          tGrad.addColorStop(0.46, shadeColor(pal.base, 0.85 * lit));
          tGrad.addColorStop(0.68, shadeColor(pal.dark, 0.55 * lit));
          tGrad.addColorStop(0.88, shadeColor(pal.hi, 0.88 * lit, 0.25));
          tGrad.addColorStop(1.0, shadeColor(pal.dark, 0.6 * lit));
        } else {
          tGrad.addColorStop(0.0, shadeColor(pal.dark, 0.7 * lit));
          tGrad.addColorStop(0.32, shadeColor(pal.hi, 0.92 * lit));
          tGrad.addColorStop(0.68, shadeColor(pal.base, 0.82 * lit));
          tGrad.addColorStop(1.0, shadeColor(pal.dark, 0.68 * lit));
        }
        ctx.strokeStyle = tGrad;
        ctx.lineWidth = r * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.pa.sx, d.pa.sy);
        ctx.lineTo(d.pb.sx, d.pb.sy);
        ctx.stroke();
      } else if (d.kind === 'eyebolt') {
        const r = Math.max(5, d.rPx * 1.15);
        ctx.strokeStyle = '#eef4fc';
        ctx.lineWidth = Math.max(2.2, r * 0.34);
        ctx.beginPath();
        ctx.arc(d.pp.sx, d.pp.sy, r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (d.kind === 'lamp') {
        const r = Math.max(3.5, d.rPx);
        if (d.lampKind === 'amber') {
          const glowR = r * (state.nightHaul ? 5.2 : 3.2);
          const g = ctx.createRadialGradient(d.pp.sx, d.pp.sy, r * 0.2, d.pp.sx, d.pp.sy, glowR);
          g.addColorStop(0, '#fff3c4');
          g.addColorStop(0.35, 'rgba(255, 165, 25, 0.95)');
          g.addColorStop(1, 'rgba(255, 110, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(d.pp.sx, d.pp.sy, glowR, 0, Math.PI * 2); ctx.fill();
        } else if (d.lampKind === 'headlight') {
          const glowR = r * (state.nightHaul ? 3.2 : 1.5);
          const g = ctx.createRadialGradient(d.pp.sx, d.pp.sy, r * 0.15, d.pp.sx, d.pp.sy, glowR);
          g.addColorStop(0, state.nightHaul ? 'rgba(255,250,232,0.85)' : 'rgba(220,232,248,0.38)');
          g.addColorStop(1, 'rgba(255,240,200,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(d.pp.sx, d.pp.sy, glowR, 0, Math.PI * 2); ctx.fill();
        }
      } else if (d.kind === 'spotlight') {
        const r = Math.max(10, d.rPx);
        // Chrome housing ring
        ctx.fillStyle = '#0c1018';
        ctx.strokeStyle = '#edf3fb';
        ctx.lineWidth = Math.max(2.2, r * 0.18);
        ctx.beginPath(); ctx.arc(d.pp.sx, d.pp.sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // LED inner optics
        const lens = ctx.createRadialGradient(d.pp.sx - r * 0.2, d.pp.sy - r * 0.2, r * 0.1, d.pp.sx, d.pp.sy, r * 0.85);
        if (state.nightHaul) {
          lens.addColorStop(0, '#ffffff');
          lens.addColorStop(0.55, '#fff0c2');
          lens.addColorStop(1, '#d99b26');
        } else {
          lens.addColorStop(0, '#f4f8ff');
          lens.addColorStop(0.6, '#7a889e');
          lens.addColorStop(1, '#1c2330');
        }
        ctx.fillStyle = lens;
        ctx.beginPath(); ctx.arc(d.pp.sx, d.pp.sy, r * 0.78, 0, Math.PI * 2); ctx.fill();

        // Volumetric High-Beam Flare in Night Haul mode!
        if (state.nightHaul) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const flare = ctx.createRadialGradient(d.pp.sx, d.pp.sy, r * 0.3, d.pp.sx, d.pp.sy, r * 7.2);
          flare.addColorStop(0, 'rgba(255, 252, 236, 0.95)');
          flare.addColorStop(0.22, 'rgba(255, 232, 168, 0.52)');
          flare.addColorStop(0.55, 'rgba(255, 198, 100, 0.14)');
          flare.addColorStop(1, 'rgba(255, 180, 80, 0)');
          ctx.fillStyle = flare;
          ctx.beginPath(); ctx.arc(d.pp.sx, d.pp.sy, r * 7.2, 0, Math.PI * 2); ctx.fill();
          // Horizontal anamorphic lens streak
          const streak = ctx.createLinearGradient(d.pp.sx - r * 6, d.pp.sy, d.pp.sx + r * 6, d.pp.sy);
          streak.addColorStop(0, 'rgba(255,244,210,0)');
          streak.addColorStop(0.5, 'rgba(255,248,225,0.65)');
          streak.addColorStop(1, 'rgba(255,244,210,0)');
          ctx.fillStyle = streak;
          ctx.fillRect(d.pp.sx - r * 6, d.pp.sy - r * 0.18, r * 12, r * 0.36);
          ctx.restore();
        }
      }
    }

    requestAnimationFrame(renderFrame);
  }

  function drawQuadText(proj, text, fill, stroke, heightFrac) {
    const cx = (proj[0].sx + proj[1].sx + proj[2].sx + proj[3].sx) * 0.25;
    const cy = (proj[0].sy + proj[1].sy + proj[2].sy + proj[3].sy) * 0.25;
    const widthPx = Math.hypot(proj[1].sx - proj[0].sx, proj[1].sy - proj[0].sy);
    const heightPx = Math.hypot(proj[3].sx - proj[0].sx, proj[3].sy - proj[0].sy);
    if (widthPx < 24) return;
    const angle = Math.atan2(proj[1].sy - proj[0].sy, proj[1].sx - proj[0].sx);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const fontSize = Math.max(9, Math.min(heightPx * heightFrac, (widthPx * 0.88) / Math.max(4, text.length * 0.58)));
    ctx.font = `800 ${fontSize}px 'Barlow Condensed', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(1.2, fontSize * 0.08);
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, 0, 1);
    ctx.fillStyle = fill;
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  // Expose QA hook
  window.__GOZBAR_DEMO__ = {
    getState: () => ({ ...state, headerBeamsOn }),
    setStyle: (s) => loadStylePreset(s),
    setNightHaul: (on) => { state.nightHaul = Boolean(on); setHeaderBeams(Boolean(on)); updateUI(); },
    setSignText: (txt) => { state.signText = txt; if (customSignText) customSignText.value = txt; updateUI(); },
    setBackingColor: (hex, name) => { state.backingColor = hex; state.backingName = name || 'Custom'; updateUI(); },
    setCamera: (yaw, pitch) => { state.autoSpin = false; state.yaw = state.targetYaw = yaw; state.pitch = state.targetPitch = pitch; },
  };

  updateUI();
  requestAnimationFrame(renderFrame);
})();
