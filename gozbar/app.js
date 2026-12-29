/* ==========================================================================
   GOZBAR Truck Bullbars v2 — Truck Impact Intro, Chrome Spark Burst,
   Interactive Cutout Showcase & Clean Spec Builder Modal
   ========================================================================== */

(() => {
  'use strict';

  const body = document.body;
  const introOverlay = document.getElementById('introOverlay');
  const introTruckRig = document.getElementById('introTruckRig');
  const introFlash = document.getElementById('introFlash');
  const introSparks = document.getElementById('introSparks');
  const introSkipBtn = document.getElementById('introSkipBtn');
  const replayIntroBtn = document.getElementById('replayIntroBtn');
  const roadCorridor = document.getElementById('roadCorridor');
  const weldedHeader = document.getElementById('weldedHeader');
  const weldedSheen = document.getElementById('weldedSheen');

  let introTimers = [];

  function clearIntroTimers() {
    introTimers.forEach((t) => clearTimeout(t));
    introTimers = [];
  }

  function triggerNavSheen() {
    if (!weldedSheen) return;
    weldedSheen.classList.remove('is-sweeping');
    void weldedSheen.offsetWidth;
    weldedSheen.classList.add('is-sweeping');
  }

  // Metallic welding/chrome spark burst when the bullbar hits the front of the screen!
  function fireImpactSparks() {
    if (!introSparks) return;
    const ctx = introSparks.getContext('2d');
    if (!ctx) return;
    const w = (introSparks.width = window.innerWidth);
    const h = (introSparks.height = window.innerHeight);
    const sparks = [];
    for (let i = 0; i < 68; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.15;
      const spd = 7 + Math.random() * 20;
      const side = Math.random() < 0.5 ? -1 : 1;
      sparks.push({
        x: w * (0.28 + Math.random() * 0.44),
        y: h * (0.42 + Math.random() * 0.22),
        vx: Math.cos(ang) * spd * side,
        vy: Math.sin(ang) * spd - 5,
        life: 1.0,
        decay: 0.025 + Math.random() * 0.03,
        size: 1.6 + Math.random() * 2.6,
        gold: Math.random() < 0.6,
      });
    }

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const s of sparks) {
        if (s.life <= 0) continue;
        alive = true;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.52;
        s.life -= s.decay;
        ctx.strokeStyle = s.gold
          ? `rgba(255, 224, 130, ${Math.max(0, s.life)})`
          : `rgba(255, 255, 255, ${Math.max(0, s.life)})`;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 1.7, s.y - s.vy * 1.7);
        ctx.stroke();
      }
      frame++;
      if (alive && frame < 45) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(step);
  }

  function finishIntroImmediate() {
    clearIntroTimers();
    body.classList.remove('intro-active');
    if (introOverlay) {
      introOverlay.classList.remove('is-retracting');
      introOverlay.classList.add('is-done');
    }
    triggerNavSheen();
  }

  function runTruckImpactIntro() {
    clearIntroTimers();
    if (!introOverlay || !introTruckRig) {
      finishIntroImmediate();
      return;
    }

    body.classList.add('intro-active');
    introOverlay.classList.remove('is-done', 'is-retracting');
    introTruckRig.classList.remove('is-charging');
    if (introFlash) introFlash.classList.remove('is-flashing');
    if (roadCorridor) roadCorridor.classList.remove('is-impact-shake');
    if (weldedHeader) weldedHeader.classList.remove('is-slam-in');

    void introTruckRig.offsetWidth;
    introTruckRig.classList.add('is-charging');

    // 1.24s: Bullbar hits the front glass!
    introTimers.push(setTimeout(() => {
      if (introFlash) introFlash.classList.add('is-flashing');
      fireImpactSparks();
    }, 1220));

    // 1.48s: Overlay retracts upward -> chrome & TIG-welded navbar slams into place!
    introTimers.push(setTimeout(() => {
      introOverlay.classList.add('is-retracting');
      body.classList.remove('intro-active');
      if (roadCorridor) roadCorridor.classList.add('is-impact-shake');
      if (weldedHeader) weldedHeader.classList.add('is-slam-in');
      triggerNavSheen();
    }, 1480));

    // 2.15s: Clean up overlay completely
    introTimers.push(setTimeout(() => {
      introOverlay.classList.add('is-done');
      if (roadCorridor) roadCorridor.classList.remove('is-impact-shake');
      if (weldedHeader) weldedHeader.classList.remove('is-slam-in');
    }, 2150));
  }

  if (introSkipBtn) introSkipBtn.addEventListener('click', finishIntroImmediate);
  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      runTruckImpactIntro();
    });
  }

  const params = new URLSearchParams(window.location.search);
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (params.get('intro') === '0' || reducedMotion) {
    finishIntroImmediate();
  } else {
    runTruckImpactIntro();
  }

  // ---- MOBILE MENU DRAWER ----
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- EX-GUARD STYLE INTERACTIVE STUDIO CUTOUT SHOWCASE ----
  const SHOWCASE_DATA = {
    roadtrain: {
      desc: 'Built for long-haul and outback highway work — massive 90mm or 106mm structural alloy posts, 1–4 lower knuckles (2 with radar), optional 5th centre post, and 20-tonne steel tow pin recovery.',
      k1: 'POSTS & TUBING', v1: '90MM STD / 106MM HD', s1: '4-post standard or 5th centre post upgrade',
      k2: 'LOWER BRACING', v2: '1–4 KNUCKLES (2 RADAR)', s2: 'Bottom tube or rail + 20t steel tow pin',
      k3: 'HARDWARE & LIGHTS', v3: '2–4 CHROME EYEBOLTS', s3: 'Spotlight strips, markers & alloy plate mount',
      topTag: 'ROAD TRAIN SPEC',
      floatKicker: 'FLAGSHIP OUTBACK',
      floatTitle: 'ROAD TRAIN BULLBAR',
      floatSub: '4–6 Week Wellcamp Build · Nationwide Freight',
      btnText: 'QUOTE ROAD TRAIN BULLBAR →',
      img: './assets/cutout-t950-roadtrain.webp',
      alt: 'GOZBAR Road Train heavy-duty aluminium bullbar on Kenworth T950',
      goldPlate: false,
    },
    hiway: {
      desc: 'The lighter, high-clearance 4-post option tailored for city deliveries, general highway work, tippers, and earthmoving — maximising approach angle over rough site entries without giving up radiator protection.',
      k1: 'HIGH CLEARANCE', v1: 'LIGHTER 4-POST BUILD', s1: 'Optimised approach angle for tippers & civil',
      k2: 'RECOVERY & PLATE', v2: '2× CHROME EYEBOLTS', s2: 'Removable alloy plate mount over tow box or tube',
      k3: 'CUSTOM EXTRAS', v3: 'SPOTLIGHT STRIPS', s3: 'Lowest tube & top outer strips + LED markers',
      topTag: 'HI-WAY SPEC',
      floatKicker: 'HIGH CLEARANCE · TIPPER & HIGHWAY',
      floatTitle: 'HI-WAY BULLBAR',
      floatSub: 'Lightweight Structural Alloy · 4–6 Week Build',
      btnText: 'QUOTE HI-WAY BULLBAR →',
      img: './assets/cutout-hiway-kw.webp',
      alt: 'GOZBAR Hi-Way high-clearance 4-post bullbar on Kenworth truck',
      goldPlate: true,
    },
    bumper: {
      desc: 'Sharp, mirror-polished protection when overall truck length is tight or your fleet runs metro and regional freight — finished with a standard black or red steel backing plate, or custom-matched to your chassis colour.',
      k1: 'BACKING PLATE', v1: 'BLACK, RED OR CUSTOM', s1: 'Colour-matched directly to your truck chassis',
      k2: 'CLEAN FITMENT', v2: 'ALLOY NUMBER PLATE', s2: 'Corrosion-resistant mount + mudflap provisions',
      k3: 'CUSTOM STYLE', v3: 'MARKERS & SIGNAGE', s3: 'Optional amber LED markers & fleet laser signage',
      topTag: 'BUMPER / TEXAS SPEC',
      floatKicker: 'METRO & REGIONAL LINEHAUL',
      floatTitle: 'CUSTOM BUMPER',
      floatSub: 'Mirror-Polished Finish · Chassis-Matched Plate',
      btnText: 'QUOTE CUSTOM BUMPER →',
      img: './assets/cutout-bumper-kw.webp',
      alt: 'GOZBAR custom mirror-polished bumper fitted to Kenworth truck',
      goldPlate: false,
    },
  };

  const scTabs = Array.from(document.querySelectorAll('.sc-tab'));
  const scCutoutImg = document.getElementById('scCutoutImg');
  const angledBackplate = document.getElementById('angledBackplate');
  const scQuoteBtn = document.getElementById('scQuoteBtn');
  let activeBarTab = 'roadtrain';

  function selectShowcase(key) {
    const d = SHOWCASE_DATA[key];
    if (!d) return;
    activeBarTab = key;
    scTabs.forEach((t) => {
      const on = t.getAttribute('data-sc') === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('scDesc', d.desc);
    setText('scK1', d.k1); setText('scV1', d.v1); setText('scS1', d.s1);
    setText('scK2', d.k2); setText('scV2', d.v2); setText('scS2', d.s2);
    setText('scK3', d.k3); setText('scV3', d.v3); setText('scS3', d.s3);
    setText('scTopTag', d.topTag);
    setText('scFloatKicker', d.floatKicker);
    setText('scFloatTitle', d.floatTitle);
    setText('scFloatSub', d.floatSub);
    if (scQuoteBtn) {
      scQuoteBtn.textContent = d.btnText;
      scQuoteBtn.setAttribute('data-preset', key);
    }
    if (angledBackplate) angledBackplate.classList.toggle('is-gold', d.goldPlate);
    if (scCutoutImg) {
      scCutoutImg.classList.add('is-swapping');
      setTimeout(() => {
        scCutoutImg.src = d.img;
        scCutoutImg.alt = d.alt;
        scCutoutImg.classList.remove('is-swapping');
      }, 140);
    }
    triggerNavSheen();
  }

  scTabs.forEach((t) => t.addEventListener('click', () => selectShowcase(t.getAttribute('data-sc'))));
  document.querySelectorAll('[data-select-bar]').forEach((el) => {
    el.addEventListener('click', () => selectShowcase(el.getAttribute('data-select-bar')));
  });

  // ---- CLEAN SPEC BUILDER MODAL ----
  const specModal = document.getElementById('specModal');
  const closeSpecModal = document.getElementById('closeSpecModal');
  const mTruck = document.getElementById('mTruck');
  const mStyleBtns = Array.from(document.querySelectorAll('#mStyleGroup .m-seg'));
  const mStructuralRow = document.getElementById('mStructuralRow');
  const mPosts = document.getElementById('mPosts');
  const mKnuckles = document.getElementById('mKnuckles');
  const mBacking = document.getElementById('mBacking');
  const mSignage = document.getElementById('mSignage');
  const mMarkers = document.getElementById('mMarkers');
  const mSpots = document.getElementById('mSpots');
  const mFourBolts = document.getElementById('mFourBolts');
  const mMudflaps = document.getElementById('mMudflaps');
  const mMailtoBtn = document.getElementById('mMailtoBtn');
  const mCopyBtn = document.getElementById('mCopyBtn');
  const mToast = document.getElementById('mToast');
  let modalStyle = 'roadtrain';

  function buildModalSpec() {
    const labelMap = { roadtrain: 'Road Train Bullbar', hiway: 'Hi-Way Bullbar', bumper: 'Custom Bumper', repair: 'Bullbar Repair & Cutting Edge Polish' };
    const lines = [
      'GOZBAR Truck Bullbars — Quote Request',
      '-------------------------------------',
      `Truck Make / Model: ${mTruck ? mTruck.value : ''}`,
      `Product / Service:  ${labelMap[modalStyle] || modalStyle}`,
    ];
    if (modalStyle === 'roadtrain' || modalStyle === 'hiway') {
      lines.push(`Posts & Section:    ${mPosts ? mPosts.value : ''}`);
      if (modalStyle === 'roadtrain') lines.push(`Lower Guard:        ${mKnuckles ? mKnuckles.value : ''}`);
    }
    lines.push(`Backing Plate:      ${mBacking ? mBacking.value : ''}`);
    if (mSignage && mSignage.value.trim()) lines.push(`Custom Signage:     ${mSignage.value.trim()}`);
    lines.push(`Extras:             ${[
      mMarkers?.checked ? 'Amber LED Markers' : null,
      mSpots?.checked ? 'Spotlight Strips' : null,
      mFourBolts?.checked ? '4x Chrome Eyebolts + 20t Tow Pin' : 'Standard Chrome Eyebolts',
      mMudflaps?.checked ? 'GOZBAR Mudflaps' : null,
    ].filter(Boolean).join(', ')}`);
    return lines.join('\n');
  }

  function syncModal() {
    if (mStructuralRow) {
      const show = modalStyle === 'roadtrain' || modalStyle === 'hiway';
      mStructuralRow.style.display = show ? 'grid' : 'none';
    }
    if (mMailtoBtn) {
      const subj = encodeURIComponent(`GOZBAR Quote — ${mTruck ? mTruck.value : 'Truck Bullbar'}`);
      const bodyTxt = encodeURIComponent(buildModalSpec());
      mMailtoBtn.href = `mailto:sales@gozbar.com.au?subject=${subj}&body=${bodyTxt}`;
    }
  }

  function openModal(preset) {
    if (!specModal) return;
    modalStyle = preset || activeBarTab || 'roadtrain';
    mStyleBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-val') === modalStyle));
    syncModal();
    specModal.hidden = false;
  }

  function closeModal() {
    if (specModal) specModal.hidden = true;
  }

  document.querySelectorAll('.open-spec-trigger').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn.getAttribute('data-preset'));
    });
  });
  if (closeSpecModal) closeSpecModal.addEventListener('click', closeModal);
  if (specModal) {
    specModal.addEventListener('click', (e) => { if (e.target === specModal) closeModal(); });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  mStyleBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modalStyle = b.getAttribute('data-val');
      mStyleBtns.forEach((x) => x.classList.toggle('is-active', x === b));
      syncModal();
    });
  });
  [mTruck, mPosts, mKnuckles, mBacking, mSignage, mMarkers, mSpots, mFourBolts, mMudflaps].forEach((el) => {
    if (el) el.addEventListener('change', syncModal);
    if (el && el.tagName === 'INPUT' && el.type === 'text') el.addEventListener('input', syncModal);
  });

  if (mCopyBtn) {
    mCopyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildModalSpec());
        if (mToast) {
          mToast.hidden = false;
          setTimeout(() => { mToast.hidden = true; }, 2400);
        }
      } catch (_) {}
    });
  }

  window.__GOZBAR_V2__ = {
    replayIntro: runTruckImpactIntro,
    skipIntro: finishIntroImmediate,
    selectShowcase,
    openModal,
    closeModal,
    getState: () => ({
      activeBarTab,
      introDone: introOverlay ? introOverlay.classList.contains('is-done') : true,
    }),
  };

  syncModal();
})();
