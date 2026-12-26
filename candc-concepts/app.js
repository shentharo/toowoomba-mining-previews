/* ==========================================================================
   C&C Machining & Engineering — Interactive 3-Concept CNC Toolchanger Engine
   Real X/Z/Swing-Arm mechanical kinematics, live DRO mm telemetry, Auto-Demo
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     CUSTOM MACHINED CNC TOOL SVGs (BT50 Taper + Distinct C&C Division Tools)
     ------------------------------------------------------------------------ */
  const BT50_SHANK = `
    <!-- Pull-stud + BT50 V-flange collar -->
    <rect x="26" y="1" width="12" height="5" rx="1.5" fill="url(#cc-st-body)"/>
    <path d="M18 6 H46 L48 11 H16 Z" fill="url(#cc-st-dark)" stroke="#94a3b8" stroke-width="0.6"/>
    <rect x="19" y="11" width="26" height="4" rx="1" fill="url(#cc-st-body)"/>
    <rect x="22" y="15" width="20" height="4" fill="#18202c"/>
  `;

  const TOOL_SVGS = {
    // T01: Ø80mm 6-Flute Indexable Face Mill with TiN Carbide Inserts
    cnc: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${BT50_SHANK}
        <rect x="24" y="19" width="16" height="10" fill="url(#cc-st-body)"/>
        <path d="M11 29 H53 L55 34 V51 L49 56 H15 L9 51 V34 Z" fill="url(#cc-st-dark)" stroke="#9fb0c5" stroke-width="1"/>
        <rect x="12" y="34" width="40" height="4" fill="url(#cc-st-body)" opacity="0.65"/>
        <!-- Flute recesses -->
        <path d="M16 41 H23 V55 H16 Z M29 41 H35 V55 H29 Z M41 41 H48 V55 H41 Z" fill="#090d14"/>
        <!-- Gold TiN Indexable Carbide Inserts -->
        <polygon points="10,45 17,44 17,55 11,53" fill="url(#cc-carbide-gold)" stroke="#fff3d1" stroke-width="0.5"/>
        <polygon points="24,45 30,45 29,56 24,56" fill="url(#cc-carbide-gold)" stroke="#fff3d1" stroke-width="0.5"/>
        <polygon points="35,45 41,45 41,56 36,56" fill="url(#cc-carbide-gold)" stroke="#fff3d1" stroke-width="0.5"/>
        <polygon points="47,44 54,45 53,53 47,55" fill="url(#cc-carbide-gold)" stroke="#fff3d1" stroke-width="0.5"/>
      </svg>
    `,

    // T02: Heavy 5t Extended Carbide Line-Boring Bar
    boring: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${BT50_SHANK}
        <rect x="21" y="19" width="22" height="7" rx="1" fill="url(#cc-st-dark)" stroke="#94a3b8" stroke-width="0.7"/>
        <!-- Long precision steel boring bar shank -->
        <rect x="27" y="26" width="10" height="33" rx="1.5" fill="url(#cc-st-body)"/>
        <line x1="32" y1="27" x2="32" y2="57" stroke="#222c3a" stroke-width="1" stroke-dasharray="3 2"/>
        <!-- Micrometer fine-boring bridge & dual carbide tips -->
        <rect x="19" y="45" width="26" height="8" rx="1.5" fill="url(#cc-st-dark)" stroke="#a7b7ca" stroke-width="0.8"/>
        <polygon points="13,47 20,45 20,53 15,52" fill="url(#cc-carbide-gold)"/>
        <polygon points="51,47 44,45 44,53 49,52" fill="url(#cc-carbide-gold)"/>
        <circle cx="32" cy="49" r="2.2" fill="#38bdf8"/>
      </svg>
    `,

    // T03: Heavy Industrial TIG/MIG Welding Torch Head & Copper Diffuser Nozzle
    fab: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${BT50_SHANK}
        <!-- Insulated torch collet body -->
        <rect x="23" y="19" width="18" height="11" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="0.9"/>
        <rect x="25" y="22" width="14" height="3" fill="#1d6fe8"/>
        <!-- Heavy copper gas shroud & diffuser -->
        <path d="M22 30 H42 L39 49 H25 Z" fill="url(#cc-copper-nozzle)" stroke="#f0b694" stroke-width="0.7"/>
        <line x1="24" y1="36" x2="40" y2="36" stroke="#5c2b18" stroke-width="1.2"/>
        <line x1="25" y1="42" x2="39" y2="42" stroke="#5c2b18" stroke-width="1.2"/>
        <!-- Tungsten electrode tip + crisp ready spark dot -->
        <path d="M29 49 H35 L32 58 Z" fill="url(#cc-st-body)"/>
        <circle cx="32" cy="59.5" r="2.2" fill="#38bdf8"/>
      </svg>
    `,

    // T04: Helical Gear Cutter / Heavy Gearbox Rebuild Arbor
    rebuilds: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${BT50_SHANK}
        <rect x="27" y="19" width="10" height="39" rx="1" fill="url(#cc-st-body)"/>
        <!-- Precision helical gear-hob cutter head -->
        <rect x="15" y="28" width="34" height="22" rx="2" fill="url(#cc-st-dark)" stroke="#a7b6c8" stroke-width="0.9"/>
        <!-- Machined helical teeth grooves -->
        <path d="M16 32 L48 29 M16 37 L48 34 M16 42 L48 39 M16 47 L48 44" stroke="#d5e0ee" stroke-width="1.8"/>
        <path d="M12 31 H15 V35 H12 Z M12 38 H15 V42 H12 Z M12 45 H15 V49 H12 Z" fill="#9fb0c5"/>
        <path d="M49 30 H52 V34 H49 Z M49 37 H52 V41 H49 Z M49 44 H52 V48 H49 Z" fill="#9fb0c5"/>
        <rect x="24" y="53" width="16" height="5" rx="1" fill="url(#cc-carbide-gold)"/>
      </svg>
    `,

    // T05: Echidna Pump Impeller / Rotor Profile Mill
    products: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${BT50_SHANK}
        <rect x="25" y="19" width="14" height="10" fill="url(#cc-st-body)"/>
        <!-- Stepped rotor/impeller profile cutter -->
        <path d="M19 29 H45 L49 37 L43 44 L47 52 L39 58 H25 L17 52 L21 44 L15 37 Z" fill="url(#cc-st-body)" stroke="#38bdf8" stroke-width="0.9"/>
        <path d="M23 31 L39 56 M41 31 L25 56" stroke="#192332" stroke-width="2.4"/>
        <circle cx="32" cy="43" r="4.5" fill="#0d131d" stroke="#38bdf8" stroke-width="1.2"/>
        <circle cx="32" cy="43" r="1.8" fill="#38bdf8"/>
      </svg>
    `,

    // T06: Renishaw-Style Precision Ruby-Tip Touch Probe (CAD / Quote)
    quote: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${BT50_SHANK}
        <!-- Machined stainless metrology probe housing -->
        <rect x="19" y="19" width="26" height="17" rx="3" fill="url(#cc-st-dark)" stroke="#b6c4d6" stroke-width="0.9"/>
        <rect x="20" y="25" width="24" height="4" fill="#1d6fe8"/>
        <circle cx="25" cy="27" r="1.3" fill="#38bdf8"/>
        <circle cx="39" cy="27" r="1.3" fill="#38bdf8"/>
        <!-- Tapered probe collar & slender carbon stylus -->
        <path d="M25 36 H39 L35 42 H29 Z" fill="url(#cc-st-body)"/>
        <rect x="30.8" y="42" width="2.4" height="12" fill="#e2e8f0"/>
        <!-- Polished crimson ruby metrology sphere -->
        <circle cx="32" cy="56" r="4.5" fill="#dc2626" stroke="#fca5a5" stroke-width="0.8"/>
        <circle cx="30.4" cy="54.4" r="1.4" fill="#ffffff" opacity="0.85"/>
      </svg>
    `
  };

  /* ------------------------------------------------------------------------
     6 REAL C&C MACHINING & ENGINEERING CATEGORIES
     ------------------------------------------------------------------------ */
  const TOOLS = [
    {
      id: 'cnc',
      code: 'T01',
      label: 'CNC Machining',
      shortLabel: 'CNC',
      toolName: 'Ø80 FACE MILL',
      pocketSub: 'Ø80 Face Mill',
      xMm: 112.0,
      rpm: 3200,
      rpmUnit: 'RPM',
      lockText: 'T01 · FACE MILL · CLAMPED · 3200 RPM',
      eyebrow: '8 INDUSTRIAL CNC MACHINES · OKUMA & MULTI-AXIS',
      camLabel: 'BAY 01 · MULTI-AXIS CNC',
      title: 'Precision Multi-Axis CNC Turning & Milling',
      desc: 'Multi-axis CNC turning and milling with bar feeders handling components from 3mm precision fittings up to 8 tonnes — machining duplex stainless, titanium, Inconel & aerospace billet aluminium with full QA traceability.',
      specs: [
        '8 CNC Machines · Okuma & Bar-Fed Cells',
        '3mm Precision Fittings up to 8 Tonnes',
        'Titanium, Inconel, Duplex & Billet Al',
        'Preferred ADF Defence & Aerospace Supplier'
      ],
      ctaText: 'Send STEP / DXF for CNC Quote',
      ctaTarget: 'quote',
      photo: './research/photos/05-billet-cnc-aluminium.jpg',
      photoCaption: 'Defence & aerospace precision CNC-milled billet aluminium parts — Wilsonton QLD'
    },
    {
      id: 'boring',
      code: 'T02',
      label: '5t Line Boring',
      shortLabel: '5T BORE',
      toolName: 'BORING BAR',
      pocketSub: '5t Boring Bar',
      xMm: 328.5,
      rpm: 1800,
      rpmUnit: 'RPM',
      lockText: 'T02 · BORING BAR · CLAMPED · 1800 RPM',
      eyebrow: 'DOOSAN DB 130 FLOOR-TYPE MILL · 5T–8T CAPACITY',
      camLabel: 'BAY 02 · DOOSAN DB 130 BORING',
      title: 'Heavy Large-Part Machining & 5t–8t Line Boring',
      desc: 'Flagship Doosan DB 130 floor-type horizontal boring mill tackling earthmoving track frames, booms, turntables, mining housings and large pipe/flange interpolation — with rapid breakdown turnaround.',
      specs: [
        'Doosan DB 130 Floor-Type Boring Mill',
        '5t Line Boring · Up to 8t Bed Capacity',
        'Track Frames, Booms & Crusher Housings',
        'Urgent Breakdown & Shutdown Turnaround'
      ],
      ctaText: 'Book Heavy 5t Machining Capacity',
      ctaTarget: 'quote',
      photo: './research/photos/02-doosan-db130-boring-mill.jpg',
      photoCaption: 'C&C’s Doosan DB 130 floor-type horizontal boring mill & ATC arm in Wilsonton'
    },
    {
      id: 'fab',
      code: 'T03',
      label: 'Welding & Fab',
      shortLabel: 'WELD/FAB',
      toolName: 'WELD HEAD',
      pocketSub: 'TIG/MIG Head',
      xMm: 545.0,
      rpm: 280,
      rpmUnit: 'AMP',
      lockText: 'T03 · WELD HEAD · CLAMPED · 280 AMPS',
      eyebrow: 'TASWELD 1982 HERITAGE · FABRICATION & POST-MACHINING',
      camLabel: 'BAY 03 · HEAVY FABRICATION',
      title: 'Metal Fabrication, Special Welding & Post-Machining',
      desc: 'Built on Tasweld Engineering’s 1982 special-welding roots — seamlessly integrating heavy mild steel, stainless and aluminium weldments directly with in-house CNC post-machining, coating and skid assembly.',
      specs: [
        'Complex Steel, Stainless & Aluminium',
        'Weld-Then-CNC Post-Machine Under 1 Roof',
        'Pressure Vessels & Turbine Manifolds',
        'Industrial Coatings & Turnkey Skids'
      ],
      ctaText: 'Submit Fabrication Drawings',
      ctaTarget: 'quote',
      photo: './research/photos/07-fabrication-manifold.jpg',
      photoCaption: 'Fabricated heavy-steel Hypersonic Wind Turbine Manifold with CNC bolt flanges'
    },
    {
      id: 'rebuilds',
      code: 'T04',
      label: 'Rebuilds',
      shortLabel: 'REBUILDS',
      toolName: 'GEAR ARBOR',
      pocketSub: 'Helical Arbor',
      xMm: 761.5,
      rpm: 1150,
      rpmUnit: 'RPM',
      lockText: 'T04 · GEAR ARBOR · CLAMPED · 1150 RPM',
      eyebrow: 'GEARBOX & PUMP OVERHAULS · FORENSIC NDT ANALYSIS',
      camLabel: 'BAY 04 · REBUILDS & NDT',
      title: 'Large Gearbox, Pump Rebuilds & Forensic Analysis',
      desc: 'Heavy mechanical overhauls, dye-penetrant NDT crack testing and root-cause failure analysis for power stations, coal conveyors and mining plants — specialists in Merger, Falk, Mixtec, Lightnin & Hansen gearboxes.',
      specs: [
        'Merger, Falk, Mixtec, Lightnin & Hansen',
        'Forensic Failure Analysis & NDT Testing',
        'Part Re-Manufacture & Longevity Redesign',
        'Multistage, Vacuum & Slurry Pump Overhauls'
      ],
      ctaText: 'Schedule Rebuild & NDT Inspection',
      ctaTarget: 'quote',
      photo: './research/photos/09-gearbox-internals-rebuild.jpg',
      photoCaption: 'Precision helical gearset & tapered roller bearings inside industrial gearbox rebuild'
    },
    {
      id: 'products',
      code: 'T05',
      label: 'Products',
      shortLabel: 'PRODUCTS',
      toolName: 'IMPELLER MILL',
      pocketSub: 'Pump Cutter',
      xMm: 978.0,
      rpm: 2400,
      rpmUnit: 'RPM',
      lockText: 'T05 · IMPELLER MILL · CLAMPED · 2400 RPM',
      eyebrow: 'AUSTRALIAN-MADE · ECHIDNA GEAR PUMPS & WIDETRACT',
      camLabel: 'BAY 05 · ECHIDNA & WIDETRACT',
      title: 'Echidna Gear Pumps, Widetract & Custom Pump Skids',
      desc: 'Over 25 years manufacturing Echidna positive-displacement gear pumps (2.2 L/rev for molasses, bitumen, tallow & sludge) plus Widetract 3–4m Controlled Traffic Farming axle extensions in Toowoomba.',
      specs: [
        'Echidna Pumps · 2.2 L/rev · 80mm Table D',
        'Handles Molasses, Bitumen & Particulates',
        'Widetract 3–4m CTF Wheel & Axle Kits',
        'Custom VFD Skids & Full Local Spares'
      ],
      ctaText: 'Enquire on Echidna / Widetract',
      ctaTarget: 'quote',
      photo: './research/photos/12-echidna-pump-cad-exploded.jpg',
      photoCaption: 'Exploded 3D CAD assembly of C&C’s Australian-made Echidna Gear Pump'
    },
    {
      id: 'quote',
      code: 'T06',
      label: 'Submit CAD / Quote',
      shortLabel: 'CAD/RFQ',
      toolName: 'TOUCH PROBE',
      pocketSub: 'Ruby Probe',
      xMm: 1194.5,
      rpm: 0,
      rpmUnit: 'PROBE',
      lockText: 'T06 · TOUCH PROBE · CLAMPED · METROLOGY',
      eyebrow: '2 ORFORD COURT, WILSONTON QLD 4350 · 07 46 332 344',
      camLabel: 'BAY 06 · SOLIDWORKS & RFQ DESK',
      title: 'SolidWorks / Inventor CAD Drafting & Direct RFQ',
      desc: 'Send STEP, IGES, DXF or PDF engineering drawings straight to our Toowoomba engineering desk. Licensed SolidWorks & Autodesk Inventor drafting, design-for-manufacture advice and fast production quoting.',
      specs: [
        'SolidWorks & Autodesk Inventor CAD/CAM',
        'Accepts STEP · IGES · DXF · PDF Files',
        'Direct Desk: 07 46 332 344',
        'Email: info@candcmachining.com.au'
      ],
      ctaText: 'Email Drawings: info@candcmachining.com.au',
      ctaHref: 'mailto:info@candcmachining.com.au?subject=CAD%20Quote%20Enquiry%20%E2%80%94%20C%26C%20Machining',
      photo: './research/photos/14-design-cad-calipers.jpg',
      photoCaption: 'SolidWorks tolerance drawings, vernier calipers & mirror-polished C&C ball valve'
    }
  ];

  const CONCEPT_META = {
    a: {
      pill: 'LINEAR BILLET OVERHEAD ATC',
      rapidBaseMs: 420,
      rapidPerPx: 0.42,
      quillDropPx: 30,
      zDropMm: -68.0
    },
    b: {
      pill: 'TWIN-ARM 180° SWING-ARM',
      rapidBaseMs: 360,
      rapidPerPx: 0.36,
      quillDropPx: 22,
      zDropMm: -54.0
    },
    c: {
      pill: '5T BORING MILL BRIDGE + DRO',
      rapidBaseMs: 520,
      rapidPerPx: 0.54,
      quillDropPx: 34,
      zDropMm: -85.0
    }
  };

  /* ------------------------------------------------------------------------
     DOM REFERENCES
     ------------------------------------------------------------------------ */
  const els = {
    body: document.body,
    cncHeader: document.getElementById('cncHeader'),
    conceptModePill: document.getElementById('conceptModePill'),
    conceptTabs: Array.from(document.querySelectorAll('.concept-tab')),
    boardCards: Array.from(document.querySelectorAll('.board-card')),
    activateBtns: Array.from(document.querySelectorAll('[data-activate-concept]')),
    autoDemoBtn: document.getElementById('autoDemoBtn'),
    gantryBay: document.getElementById('gantryBay'),
    gantryCarriage: document.getElementById('gantryCarriage'),
    railBallscrewThreads: document.querySelector('.rail-ballscrew__threads'),
    carriageToolCode: document.getElementById('carriageToolCode'),
    spindleQuill: document.getElementById('spindleQuill'),
    spindleClampRing: document.getElementById('spindleClampRing'),
    spindleToolMount: document.getElementById('spindleToolMount'),
    swingArmRig: document.getElementById('swingArmRig'),
    swingArmBar: document.getElementById('swingArmBar'),
    swingGripperSlotA: document.getElementById('swingGripperSlotA'),
    swingGripperSlotB: document.getElementById('swingGripperSlotB'),
    toolMagazine: document.getElementById('toolMagazine'),
    droX: document.getElementById('droX'),
    droZ: document.getElementById('droZ'),
    droRpm: document.getElementById('droRpm'),
    droRpmUnit: document.getElementById('droRpmUnit'),
    droArm: document.getElementById('droArm'),
    droGcode: document.getElementById('droGcode'),
    spindleLed: document.getElementById('spindleLed'),
    spindleLockBadge: document.getElementById('spindleLockBadge'),
    sequenceSteps: Array.from(document.querySelectorAll('.seq-step')),
    cncHint: document.getElementById('cncHint'),
    divToolTag: document.getElementById('divToolTag'),
    divEyebrow: document.getElementById('divEyebrow'),
    divTitle: document.getElementById('divTitle'),
    divDesc: document.getElementById('divDesc'),
    divSpecs: document.getElementById('divSpecs'),
    divPrimaryCta: document.getElementById('divPrimaryCta'),
    divPhoto: document.getElementById('divPhoto'),
    divPhotoCaption: document.getElementById('divPhotoCaption'),
    viewportCamLabel: document.getElementById('viewportCamLabel'),
    viewportToolHud: document.getElementById('viewportToolHud'),
    workshopGrid: document.getElementById('workshopGrid'),
    originalLogoRef: document.getElementById('originalLogoRef'),
    originalLogoImg: document.getElementById('originalLogoImg'),
    lightbox: document.getElementById('lightbox'),
    lightboxBackdrop: document.getElementById('lightboxBackdrop'),
    lightboxClose: document.getElementById('lightboxClose'),
    lightboxTitle: document.getElementById('lightboxTitle'),
    lightboxImg: document.getElementById('lightboxImg')
  };

  /* ------------------------------------------------------------------------
     APPLICATION STATE
     ------------------------------------------------------------------------ */
  const state = {
    concept: 'a',
    loadedToolId: 'cnc',
    targetToolId: 'cnc',
    currentXPx: 0,
    currentXMm: 112.0,
    currentZPx: 0,
    currentZMm: 0.0,
    currentRpm: 3200,
    currentArmAngle: 0,
    ballscrewPhase: 0,
    animToken: 0,
    autoDemoActive: false,
    autoDemoTimer: null
  };

  const pocketButtons = new Map();
  const workshopTiles = new Map();

  /* ------------------------------------------------------------------------
     UTILITIES & EASING FUNCTIONS
     ------------------------------------------------------------------------ */
  const padMm = (val) => {
    const sign = val < 0 ? '-' : '';
    const abs = Math.abs(val);
    const fixed = abs.toFixed(3);
    const [whole, dec] = fixed.split('.');
    return `${sign}${whole.padStart(4, '0')}.${dec}`;
  };

  const padZ = (val) => {
    const sign = val < 0 ? '-' : '';
    const abs = Math.abs(val);
    const fixed = abs.toFixed(3);
    const [whole, dec] = fixed.split('.');
    return `${sign}${whole.padStart(3, '0')}.${dec}`;
  };

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const easeInOutQuart = (t) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const getTool = (id) => TOOLS.find((t) => t.id === id) || TOOLS[0];

  function animateTween({ duration, token, ease = easeInOutCubic, onUpdate }) {
    return new Promise((resolve) => {
      if (duration <= 0) {
        if (token === state.animToken) onUpdate(1);
        resolve(token === state.animToken);
        return;
      }
      const start = performance.now();
      function step(now) {
        if (token !== state.animToken) {
          resolve(false);
          return;
        }
        const raw = Math.min(1, (now - start) / duration);
        onUpdate(ease(raw));
        if (raw < 1) {
          requestAnimationFrame(step);
        } else {
          resolve(true);
        }
      }
      requestAnimationFrame(step);
    });
  }

  function pauseMs(ms, token) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(token === state.animToken), ms);
    });
  }

  /* ------------------------------------------------------------------------
     GEOMETRY & VISUAL APPLY HELPERS
     ------------------------------------------------------------------------ */
  function getPocketTargetXPx(toolId) {
    const btn = pocketButtons.get(toolId);
    if (!btn || !els.gantryBay || !els.gantryCarriage) return 0;
    const bayRect = els.gantryBay.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const carriageW = els.gantryCarriage.offsetWidth || 118;
    const center = (btnRect.left - bayRect.left) + (btnRect.width / 2);
    const rawX = center - (carriageW / 2);
    const maxX = Math.max(0, bayRect.width - carriageW);
    return Math.max(0, Math.min(maxX, rawX));
  }

  function applyCarriageX(px, mm) {
    const prevPx = state.currentXPx;
    state.currentXPx = px;
    state.currentXMm = mm;
    els.gantryCarriage.style.transform = `translate3d(${px.toFixed(2)}px, 0, 0)`;
    els.gantryCarriage.dataset.xPx = px.toFixed(1);
    els.gantryCarriage.dataset.xMm = mm.toFixed(3);
    els.droX.textContent = padMm(mm);

    // Rotate exposed helical ballscrew proportionally to X carriage travel
    const deltaPx = px - prevPx;
    if (Math.abs(deltaPx) > 0.001 && els.railBallscrewThreads) {
      state.ballscrewPhase = (state.ballscrewPhase + deltaPx * 0.65) % 24;
      els.railBallscrewThreads.style.transform = `translate3d(${state.ballscrewPhase.toFixed(2)}px, 0, 0)`;
    }
  }

  function applyQuillZ(px, mm) {
    state.currentZPx = px;
    state.currentZMm = mm;
    els.spindleQuill.style.transform = `translate3d(0, ${px.toFixed(2)}px, 0)`;
    els.spindleQuill.dataset.zMm = mm.toFixed(3);
    els.droZ.textContent = padZ(mm);
  }

  function applyRpm(rpm, unit = null) {
    state.currentRpm = rpm;
    els.droRpm.textContent = String(Math.round(rpm)).padStart(4, '0');
    if (unit && els.droRpmUnit) {
      els.droRpmUnit.textContent = unit;
    }
  }

  const ARM_PARK_DEG = -18;

  function applySwingArm(deg, yOffset = 0) {
    state.currentArmAngle = deg;
    els.swingArmRig.dataset.armAngle = deg.toFixed(1);
    els.swingArmBar.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg)`;
    if (els.droArm) {
      els.droArm.textContent = `${Math.round(deg)}°`;
    }
  }

  function setPhase(phase, gcodeText) {
    els.cncHeader.dataset.phase = phase;
    els.gantryCarriage.dataset.phase = phase;

    if (gcodeText) {
      els.droGcode.textContent = gcodeText;
    }

    const moving = phase !== 'idle' && phase !== 'locked';
    els.spindleLed.classList.toggle('is-locked', !moving);
    els.spindleLed.classList.toggle('is-moving', moving);
    els.spindleLockBadge.classList.toggle('is-changing', moving);

    els.sequenceSteps.forEach((el) => {
      const step = el.dataset.step;
      el.classList.remove('is-active', 'is-working');
      if ((phase === 'idle' || phase === 'locked') && step === 'locked') {
        el.classList.add('is-active');
      } else if (phase === step || (phase === 'swing' && step === 'load')) {
        el.classList.add('is-working');
      }
    });
  }

  function setPocketInMagazine(toolId, inPocket) {
    const btn = pocketButtons.get(toolId);
    if (btn) {
      btn.dataset.inPocket = inPocket ? 'true' : 'false';
    }
  }

  function mountToolInSpindle(toolId) {
    if (!toolId) {
      els.spindleToolMount.innerHTML = '';
      els.spindleToolMount.classList.remove('is-spinning');
      els.carriageToolCode.textContent = '---';
      els.gantryCarriage.dataset.tool = 'empty';
      return;
    }
    const tool = getTool(toolId);
    els.spindleToolMount.innerHTML = TOOL_SVGS[tool.id] || '';
    els.carriageToolCode.textContent = tool.code;
    els.gantryCarriage.dataset.tool = tool.id;
  }

  function setActivePocketVisuals(activeId, targetId = null) {
    pocketButtons.forEach((btn, id) => {
      btn.classList.toggle('is-active', id === activeId);
      btn.classList.toggle('is-target', Boolean(targetId && id === targetId && id !== activeId));
      btn.setAttribute('aria-current', id === activeId ? 'page' : 'false');
    });
    workshopTiles.forEach((tile, id) => {
      tile.classList.toggle('is-active', id === activeId);
    });
  }

  function flashClampLock() {
    els.spindleClampRing.classList.remove('is-unclamped');
    els.spindleClampRing.classList.add('is-lock-flash');
    setTimeout(() => {
      els.spindleClampRing.classList.remove('is-lock-flash');
    }, 260);
  }

  /* ------------------------------------------------------------------------
     LIVE DIVISION PREVIEW HERO UPDATER
     ------------------------------------------------------------------------ */
  function updateDivisionPreview(toolId) {
    const tool = getTool(toolId);
    els.divToolTag.textContent = `${tool.code} · ${tool.toolName} LOADED`;
    els.divEyebrow.textContent = tool.eyebrow;
    els.divTitle.textContent = tool.title;
    els.divDesc.textContent = tool.desc;
    els.viewportCamLabel.textContent = tool.camLabel;
    els.viewportToolHud.textContent = `BT50 · ${tool.code}`;

    els.divSpecs.innerHTML = tool.specs.map((s) => `<li>${s}</li>`).join('');

    els.divPrimaryCta.textContent = tool.ctaText;
    els.divPrimaryCta.dataset.targetTool = tool.ctaTarget || '';
    els.divPrimaryCta.dataset.href = tool.ctaHref || '';

    els.divPhoto.classList.add('is-swapping');
    setTimeout(() => {
      els.divPhoto.src = tool.photo;
      els.divPhoto.alt = tool.photoCaption;
      els.divPhotoCaption.textContent = tool.photoCaption;
      els.divPhoto.classList.remove('is-swapping');
    }, 110);
  }

  /* ------------------------------------------------------------------------
     RENDER 6 TOOL POCKETS & WORKSHOP STRIP
     ------------------------------------------------------------------------ */
  function renderToolMagazine() {
    els.toolMagazine.innerHTML = '';
    pocketButtons.clear();

    TOOLS.forEach((tool) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pocket-btn';
      btn.dataset.toolId = tool.id;
      btn.dataset.toolCode = tool.code;
      btn.dataset.inPocket = tool.id === state.loadedToolId ? 'false' : 'true';
      btn.setAttribute('aria-label', `${tool.code} ${tool.label}`);

      btn.innerHTML = `
        <div class="pocket-head">
          <span class="pocket-code">${tool.code}</span>
          <span class="pocket-led" aria-hidden="true"></span>
        </div>
        <div class="pocket-cradle" aria-hidden="true">
          <div class="pocket-tool-svg">${TOOL_SVGS[tool.id]}</div>
          <span class="pocket-empty-label">IN SPINDLE</span>
        </div>
        <span class="pocket-label pocket-label-full">${tool.label}</span>
        <span class="pocket-label pocket-label-short">${tool.shortLabel}</span>
        <span class="pocket-sub">${tool.pocketSub}</span>
      `;

      btn.addEventListener('click', () => {
        stopAutoDemo();
        executeToolChange(tool.id);
      });

      els.toolMagazine.appendChild(btn);
      pocketButtons.set(tool.id, btn);
    });
  }

  function renderWorkshopGrid() {
    els.workshopGrid.innerHTML = '';
    workshopTiles.clear();

    TOOLS.forEach((tool) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'workshop-tile';
      tile.dataset.workshopTool = tool.id;
      tile.innerHTML = `
        <div class="workshop-tile__media">
          <img src="${tool.photo}" alt="${tool.photoCaption}" class="workshop-tile__img" loading="lazy">
        </div>
        <div class="workshop-tile__meta">
          <span class="workshop-tile__code">${tool.code} · ${tool.toolName}</span>
          <span class="workshop-tile__name">${tool.label}</span>
        </div>
      `;
      tile.addEventListener('click', () => {
        stopAutoDemo();
        els.cncHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        executeToolChange(tool.id);
      });
      els.workshopGrid.appendChild(tile);
      workshopTiles.set(tool.id, tile);
    });
  }

  /* ------------------------------------------------------------------------
     FULL MECHANICAL TOOLCHANGE SEQUENCE ENGINE (CONCEPTS A, B, C)
     ------------------------------------------------------------------------ */
  async function executeToolChange(targetId) {
    const nextTool = getTool(targetId);
    const token = ++state.animToken;
    const prevId = state.loadedToolId;
    const prevTool = prevId ? getTool(prevId) : null;
    const cfg = CONCEPT_META[state.concept];

    // If clicking the already-loaded tool while idle, do a tactile spindle verify pulse
    if (prevId === targetId && els.cncHeader.dataset.phase === 'idle') {
      flashClampLock();
      els.droGcode.textContent = `M06 ${nextTool.code} ALREADY CLAMPED · X${padMm(nextTool.xMm)}`;
      return;
    }

    state.targetToolId = targetId;
    setActivePocketVisuals(prevId, targetId);
    els.spindleToolMount.classList.remove('is-spinning');
    els.swingGripperSlotA.innerHTML = '';
    els.swingGripperSlotB.innerHTML = '';
    applySwingArm(ARM_PARK_DEG, 0);

    const easeTravel = state.concept === 'c' ? easeInOutQuart : easeInOutCubic;

    // ======================================================================
    // STEP 1: UNLOAD CURRENT TOOL BACK INTO ITS OWN POCKET
    // ======================================================================
    if (prevTool) {
      setPhase('unload', `N10 M05 ; SPINDLE STOP · RETURN ${prevTool.code}`);
      els.spindleLockBadge.textContent = `UNCLAMPING ${prevTool.code} · ${prevTool.toolName}`;

      // Decelerate spindle RPM to 0
      const startRpm = state.currentRpm;
      if (startRpm > 0) {
        const okRpm = await animateTween({
          duration: 150,
          token,
          ease: easeOutCubic,
          onUpdate: (t) => applyRpm(startRpm * (1 - t))
        });
        if (!okRpm) return;
      }

      // Rapid back to old tool's pocket if carriage is not already centered over it
      const oldPocketPx = getPocketTargetXPx(prevTool.id);
      const distOld = Math.abs(oldPocketPx - state.currentXPx);
      if (distOld > 2) {
        const fromPx = state.currentXPx;
        const fromMm = state.currentXMm;
        const okReturn = await animateTween({
          duration: Math.min(460, 180 + distOld * 0.35),
          token,
          ease: easeTravel,
          onUpdate: (t) => {
            applyCarriageX(
              fromPx + (oldPocketPx - fromPx) * t,
              fromMm + (prevTool.xMm - fromMm) * t
            );
          }
        });
        if (!okReturn) return;
      }

      if (state.concept === 'b') {
        // CONCEPT B: Twin-Arm sweeps out from standby (-18° -> 72°), extracts old tool, 180° arc into pot, parks
        els.droGcode.textContent = `M06 ATC-ARM EXTRACT ${prevTool.code} · 180° RETURN`;
        const okSwingGrab = await animateTween({
          duration: 180,
          token,
          onUpdate: (t) => applySwingArm(ARM_PARK_DEG + (72 - ARM_PARK_DEG) * t, 4 * t)
        });
        if (!okSwingGrab) return;

        els.spindleClampRing.classList.add('is-unclamped');
        els.swingGripperSlotA.innerHTML = TOOL_SVGS[prevTool.id];
        mountToolInSpindle(null);

        const okSwingDrop = await animateTween({
          duration: 240,
          token,
          ease: easeInOutCubic,
          onUpdate: (t) => {
            applySwingArm(72 + 108 * t, 4 + 14 * Math.sin(Math.PI * t));
            applyQuillZ(10 * Math.sin(Math.PI * t), -22 * Math.sin(Math.PI * t));
          }
        });
        if (!okSwingDrop) return;

        els.swingGripperSlotA.innerHTML = '';
        setPocketInMagazine(prevTool.id, true);
        state.loadedToolId = null;

        const okPark = await animateTween({
          duration: 170,
          token,
          onUpdate: (t) => applySwingArm(180 + (ARM_PARK_DEG - 180) * t, 0)
        });
        if (!okPark) return;
      } else {
        // CONCEPTS A & C: Vertical Z-axis quill plunge, drawbar unclamp, re-seat, retract
        const zDropPx = cfg.quillDropPx;
        const zDropMm = cfg.zDropMm;
        els.droGcode.textContent = `N20 G01 Z${zDropMm.toFixed(1)} · UNCLAMP ${prevTool.code}`;

        const okDown = await animateTween({
          duration: state.concept === 'c' ? 230 : 185,
          token,
          onUpdate: (t) => applyQuillZ(zDropPx * t, zDropMm * t)
        });
        if (!okDown) return;

        els.spindleClampRing.classList.add('is-unclamped');
        mountToolInSpindle(null);
        setPocketInMagazine(prevTool.id, true);
        state.loadedToolId = null;

        if (!(await pauseMs(75, token))) return;

        const okUp = await animateTween({
          duration: state.concept === 'c' ? 210 : 170,
          token,
          onUpdate: (t) => applyQuillZ(zDropPx * (1 - t), zDropMm * (1 - t))
        });
        if (!okUp) return;
      }
    }

    // ======================================================================
    // STEP 2: RAPID X-AXIS TRAVERSE TO TARGET TOOL POCKET
    // ======================================================================
    const targetPx = getPocketTargetXPx(nextTool.id);
    const startXPx = state.currentXPx;
    const startXMm = state.currentXMm;
    const travelPx = Math.abs(targetPx - startXPx);
    const travelDuration = Math.max(260, Math.min(820, cfg.rapidBaseMs + travelPx * cfg.rapidPerPx));

    setPhase('rapid', `N30 G00 X${padMm(nextTool.xMm)} · RAPID TO ${nextTool.code}`);
    els.spindleLockBadge.textContent = `RAPID X → ${nextTool.code} (${nextTool.shortLabel})`;

    const okRapid = await animateTween({
      duration: travelDuration,
      token,
      ease: easeTravel,
      onUpdate: (t) => {
        applyCarriageX(
          startXPx + (targetPx - startXPx) * t,
          startXMm + (nextTool.xMm - startXMm) * t
        );
      }
    });
    if (!okRapid) return;

    // ======================================================================
    // STEP 3: PICKUP & CLAMP NEW TOOL (Distinct mechanics for Concept B vs A/C)
    // ======================================================================
    if (state.concept === 'b') {
      // CONCEPT B: Twin-Arm Dual-Gripper 180° Arc Pickup & Spindle Lock
      setPhase('swing', `M06 T${nextTool.code.slice(1)} · 180° TWIN-ARM LOAD ARC`);
      els.spindleLockBadge.textContent = `SWING-ARM 180° SWAP · ${nextTool.code}`;

      // Arm sweeps out & down from parked angle (-18° -> 90°) to grip new tool in pot
      const okReach = await animateTween({
        duration: 200,
        token,
        onUpdate: (t) => {
          applySwingArm(ARM_PARK_DEG + (90 - ARM_PARK_DEG) * t, 14 * t);
          applyQuillZ(10 * t, -26 * t);
        }
      });
      if (!okReach) return;

      // Lift new tool from pocket into Gripper B
      setPocketInMagazine(nextTool.id, false);
      els.swingGripperSlotB.innerHTML = TOOL_SVGS[nextTool.id];

      // Execute unmistakable crisp 180-degree cam arc rotation (90° -> 270°)
      const okArc = await animateTween({
        duration: 360,
        token,
        ease: easeInOutCubic,
        onUpdate: (t) => {
          applySwingArm(90 + 180 * t, 14 * (1 - t));
          applyQuillZ(10 + 8 * Math.sin(Math.PI * t), -26 - 20 * Math.sin(Math.PI * t));
        }
      });
      if (!okArc) return;

      // Seat tool into BT50 spindle taper & lock drawbar
      els.swingGripperSlotB.innerHTML = '';
      mountToolInSpindle(nextTool.id);
      state.loadedToolId = nextTool.id;
      flashClampLock();

      // Quill retracts to Z0 & arm swings neatly back to standby (-18°)
      const okParkFinal = await animateTween({
        duration: 210,
        token,
        onUpdate: (t) => {
          applySwingArm(270 + ((360 + ARM_PARK_DEG) - 270) * t, 0);
          applyQuillZ(10 * (1 - t), -26 * (1 - t));
        }
      });
      if (!okParkFinal) return;
      applySwingArm(ARM_PARK_DEG, 0);
    } else {
      // CONCEPTS A & C: Precision Z-Quill Drop, Hydraulic Drawbar Clamp, Retract
      const zDropPx = cfg.quillDropPx;
      const zDropMm = cfg.zDropMm;
      setPhase('load', `N40 G01 Z${zDropMm.toFixed(1)} · CLAMP ${nextTool.code} (${nextTool.toolName})`);
      els.spindleLockBadge.textContent = `CLAMPING ${nextTool.code} · ${nextTool.toolName}`;

      const okDrop = await animateTween({
        duration: state.concept === 'c' ? 250 : 195,
        token,
        onUpdate: (t) => applyQuillZ(zDropPx * t, zDropMm * t)
      });
      if (!okDrop) return;

      // Transfer tool cleanly from pocket into spindle nose + hydraulic lock flash
      setPocketInMagazine(nextTool.id, false);
      mountToolInSpindle(nextTool.id);
      state.loadedToolId = nextTool.id;
      flashClampLock();

      if (!(await pauseMs(95, token))) return;

      // Retract Z-quill cleanly back to Z 0.000
      const okRetract = await animateTween({
        duration: state.concept === 'c' ? 240 : 185,
        token,
        onUpdate: (t) => applyQuillZ(zDropPx * (1 - t), zDropMm * (1 - t))
      });
      if (!okRetract) return;
    }

    // ======================================================================
    // STEP 4: SPINDLE LOCK, RPM RAMP & DIVISION HERO UPDATE
    // ======================================================================
    els.cncHeader.dataset.activeTool = nextTool.id;
    setActivePocketVisuals(nextTool.id, null);
    updateDivisionPreview(nextTool.id);

    const targetRpm = nextTool.rpm;
    if (els.droRpmUnit) {
      els.droRpmUnit.textContent = nextTool.rpmUnit;
    }
    if (targetRpm > 0) {
      await animateTween({
        duration: 220,
        token,
        ease: easeOutCubic,
        onUpdate: (t) => applyRpm(targetRpm * t, nextTool.rpmUnit)
      });
      if (token !== state.animToken) return;
      els.spindleToolMount.classList.add('is-spinning');
    } else {
      applyRpm(0, nextTool.rpmUnit);
    }

    const gcodeFinal = state.concept === 'c'
      ? `G00 X${padMm(nextTool.xMm)} · M06 ${nextTool.code} · S${targetRpm} M03 · SPINDLE LOCKED`
      : `G00 X${padMm(nextTool.xMm)} · M06 ${nextTool.code} · ${nextTool.toolName} LOCKED`;

    els.spindleLockBadge.textContent = nextTool.lockText;
    setPhase('idle', gcodeFinal);
    els.cncHint.textContent = `Loaded ${nextTool.code} (${nextTool.label}). Click any other tool pocket to execute the next M06 changeover.`;
  }

  /* ------------------------------------------------------------------------
     CONCEPT SWITCHING (A / B / C)
     ------------------------------------------------------------------------ */
  function setConcept(conceptKey, { runDemoSwap = false } = {}) {
    if (!CONCEPT_META[conceptKey]) return;
    state.concept = conceptKey;
    els.body.dataset.concept = conceptKey;
    els.cncHeader.dataset.concept = conceptKey;
    els.cncHeader.className = `cnc-header cnc-header--${conceptKey}`;
    els.conceptModePill.textContent = CONCEPT_META[conceptKey].pill;

    els.conceptTabs.forEach((tab) => {
      const active = tab.dataset.concept === conceptKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    els.boardCards.forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.boardConcept === conceptKey);
    });

    // Re-center carriage immediately after layout changes (e.g. Concept C housing width)
    requestAnimationFrame(() => {
      const currentTool = getTool(state.loadedToolId || 'cnc');
      const snapPx = getPocketTargetXPx(currentTool.id);
      applyCarriageX(snapPx, currentTool.xMm);
      applyQuillZ(0, 0);
      applySwingArm(ARM_PARK_DEG, 0);

      if (runDemoSwap) {
        const nextDemoMap = { a: 'boring', b: 'fab', c: 'boring' };
        const desired = nextDemoMap[conceptKey] === state.loadedToolId ? 'rebuilds' : nextDemoMap[conceptKey];
        executeToolChange(desired);
      }
    });
  }

  /* ------------------------------------------------------------------------
     PLAY FULL AUTO-DEMO (Cycles through 3 categories hands-free)
     ------------------------------------------------------------------------ */
  function stopAutoDemo() {
    if (!state.autoDemoActive) return;
    state.autoDemoActive = false;
    if (state.autoDemoTimer) {
      clearTimeout(state.autoDemoTimer);
      state.autoDemoTimer = null;
    }
    els.autoDemoBtn.classList.remove('is-running');
    els.autoDemoBtn.setAttribute('aria-pressed', 'false');
    els.autoDemoBtn.querySelector('.demo-btn__icon').textContent = '▶';
    els.autoDemoBtn.querySelector('.demo-btn__text').textContent = 'Play Full Auto-Demo';
  }

  async function startAutoDemo() {
    if (state.autoDemoActive) {
      stopAutoDemo();
      return;
    }

    state.autoDemoActive = true;
    els.autoDemoBtn.classList.add('is-running');
    els.autoDemoBtn.setAttribute('aria-pressed', 'true');
    els.autoDemoBtn.querySelector('.demo-btn__icon').textContent = '■';
    els.autoDemoBtn.querySelector('.demo-btn__text').textContent = 'Stop Auto-Demo';

    // Pick 3 distinct categories different from current loaded tool
    const candidateOrder = ['boring', 'rebuilds', 'quote', 'products', 'fab', 'cnc'];
    const queue = candidateOrder.filter((id) => id !== state.loadedToolId).slice(0, 3);

    for (let i = 0; i < queue.length; i += 1) {
      if (!state.autoDemoActive) return;
      await executeToolChange(queue[i]);
      if (!state.autoDemoActive) return;
      if (i < queue.length - 1) {
        await new Promise((resolve) => {
          state.autoDemoTimer = setTimeout(resolve, 1100);
        });
      }
    }

    stopAutoDemo();
  }

  /* ------------------------------------------------------------------------
     OPTIONAL HYDRATION FROM @scout's cc_inventory.json (If present)
     ------------------------------------------------------------------------ */
  async function hydrateScoutInventory() {
    try {
      const res = await fetch('./research/cc_inventory.json', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== 'object') return;

      // Display original logo reference if @scout downloaded it
      const origLogo = data.original_logo || data.logo || (data.assets && data.assets.logo);
      if (origLogo) {
        const logoPath = typeof origLogo === 'string' ? origLogo : (origLogo.rel_path || origLogo.relative_path || origLogo.filename);
        if (logoPath && els.originalLogoImg && els.originalLogoRef) {
          const cleanPath = logoPath.startsWith('./') || logoPath.startsWith('/') ? logoPath : `./research/photos/${logoPath}`;
          els.originalLogoImg.src = cleanPath;
          els.originalLogoRef.hidden = false;
        }
      }
    } catch (_) {
      // Static photo mapping already configured; ignore when opened over file://
    }
  }

  /* ------------------------------------------------------------------------
     LIGHTBOX MODAL FOR PHOTOREALISTIC CONCEPT BOARDS & LOGO
     ------------------------------------------------------------------------ */
  function openLightbox(src, title) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = title;
    els.lightboxTitle.textContent = title;
    els.lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  /* ------------------------------------------------------------------------
     EVENT BINDINGS & BOOTSTRAP
     ------------------------------------------------------------------------ */
  function bindEvents() {
    els.conceptTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        stopAutoDemo();
        setConcept(tab.dataset.concept);
      });
    });

    els.activateBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoDemo();
        const key = btn.dataset.activateConcept;
        els.cncHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setConcept(key, { runDemoSwap: true });
      });
    });

    els.autoDemoBtn.addEventListener('click', startAutoDemo);

    els.divPrimaryCta.addEventListener('click', () => {
      const href = els.divPrimaryCta.dataset.href;
      const targetTool = els.divPrimaryCta.dataset.targetTool;
      if (href) {
        window.location.href = href;
      } else if (targetTool) {
        stopAutoDemo();
        els.cncHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        executeToolChange(targetTool);
      }
    });

    document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxTitle || 'Concept Preview');
      });
    });

    els.lightboxClose.addEventListener('click', closeLightbox);
    els.lightboxBackdrop.addEventListener('click', closeLightbox);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.lightbox.hidden) {
        closeLightbox();
      }
    });

    // Keep gantry carriage aligned to pocket center on viewport resize
    const syncPosition = () => {
      if (els.cncHeader.dataset.phase === 'idle') {
        const active = getTool(state.loadedToolId || 'cnc');
        applyCarriageX(getPocketTargetXPx(active.id), active.xMm);
      }
    };

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncPosition);
      ro.observe(els.gantryBay);
    }
    window.addEventListener('resize', syncPosition);
    window.addEventListener('load', syncPosition);
  }

  function init() {
    renderToolMagazine();
    renderWorkshopGrid();
    bindEvents();

    // Mount initial tool T01 cleanly in spindle and center carriage directly above pocket T01
    const initial = getTool(state.loadedToolId);
    mountToolInSpindle(initial.id);
    els.spindleToolMount.classList.add('is-spinning');
    setActivePocketVisuals(initial.id, null);
    updateDivisionPreview(initial.id);

    requestAnimationFrame(() => {
      const initX = getPocketTargetXPx(initial.id);
      applyCarriageX(initX, initial.xMm);
      applyQuillZ(0, 0);
      applyRpm(initial.rpm, initial.rpmUnit);
      setPhase('idle', `G00 X${padMm(initial.xMm)} · M06 ${initial.code} · ${initial.toolName} LOCKED`);
    });
  }

  // Expose tiny read-only diagnostics handle for interactive QA
  window.__CC_CNC_DEMO__ = {
    getState: () => ({
      concept: state.concept,
      loadedToolId: state.loadedToolId,
      xPx: Number(state.currentXPx.toFixed(2)),
      xMm: Number(state.currentXMm.toFixed(3)),
      zMm: Number(state.currentZMm.toFixed(3)),
      rpm: Math.round(state.currentRpm),
      armAngle: Number(state.currentArmAngle.toFixed(1)),
      phase: els.cncHeader.dataset.phase
    }),
    setConcept,
    selectTool: executeToolChange
  };

  init();
})();
