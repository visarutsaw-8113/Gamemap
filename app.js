/* ==========================================================================
   Multi-Continent Interactive World Map — Core Application Engine
   Features:
   - Multi-Continent Globe Rotation (Left/Right Arrows + 3D Spin Transition)
   - Smooth inertial Pan & Zoom (Mouse drag, Wheel toward cursor, Touch pinch)
   - Animated camera flyTo(x, y, zoom) for regions & sub-locations
   - Dynamic sub-location visibility (auto-reveals on zoom or region select)
   - Slide-out Lore Drawer with Tabs, Rich Sections, & Sub-location tour
   - Regions Directory with live search across active continent
   - Coordinate Picker mode (hotkey C) to customize data/regions.js
   - Synthesized Ambient Wind/Drone Audio via Web Audio API
   ========================================================================== */

(function () {
  'use strict';

  const CONTINENTS = window.CONTINENTS || [];
  if (!CONTINENTS.length) return;

  // ------------------------------------------------------------------------
  // SVG Icon Library (Region Crests & Sub-location Type Badges)
  // ------------------------------------------------------------------------
  const CREST_SVGS = {
    frost: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 3v26M5 9.5l22 13M27 9.5l-22 13"/>
      <path d="M12.5 6.5L16 10l3.5-3.5M12.5 25.5L16 22l3.5 3.5"/>
      <circle cx="16" cy="16" r="3" fill="currentColor"/>
    </svg>`,
    shield: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 3l10 4v8c0 6.5-4.2 11.4-10 14-5.8-2.6-10-7.5-10-14V7l10-4z"/>
      <path d="M16 7v17M11 13h10"/>
    </svg>`,
    axe: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 4v24"/>
      <path d="M16 9c4-3 8-3 10-1-1 4-1 8 0 11-2 2-6 2-10-1"/>
      <path d="M16 9c-4-3-8-3-10-1 1 4 1 8 0 11 2 2 6 2 10-1"/>
    </svg>`,
    lotus: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 5c3.5 5 3.5 11 0 16-3.5-5-3.5-11 0-16z"/>
      <path d="M16 21c-5-1-9-5-10-10 5 0 8.5 2.5 10 6.5"/>
      <path d="M16 21c5-1 9-5 10-10-5 0-8.5 2.5-10 6.5"/>
      <path d="M8 25h16"/>
    </svg>`,
    gear: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="16" cy="16" r="5"/>
      <path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M24.5 7.5l-2.8 2.8M10.3 21.7l-2.8 2.8"/>
    </svg>`,
    sun: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="16" cy="16" r="4.5" fill="currentColor"/>
      <path d="M16 3l2 6h-4l2-6zM16 29l2-6h-4l2 6zM3 16l6-2v4l-6-2zM29 16l-6-2v4l6-2z"/>
      <path d="M7.5 7.5l4.2 4.2M24.5 24.5l-4.2-4.2M24.5 7.5l-4.2 4.2M7.5 24.5l4.2-4.2"/>
    </svg>`,
    peak: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 26L16 6l12 20H4z"/>
      <path d="M11.5 14l4.5 3.5L20.5 14"/>
      <circle cx="16" cy="4" r="1.5" fill="currentColor"/>
    </svg>`,
    leaf: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 4C9 8 6 15 8 23c6 2 14-1 16-8 1.5-5-2-9-8-11z"/>
      <path d="M16 4v24M16 14l-5-3M16 19l5-3"/>
    </svg>`,
    anchor: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="16" cy="7.5" r="2.5"/>
      <path d="M16 10v17M10 14h12M7 19c0 5 4 8 9 8s9-3 9-8"/>
    </svg>`,
    mist: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 4c-5 4-7 8.5-7 13a7 7 0 0 0 14 0c0-4.5-2-9-7-13z"/>
      <circle cx="16" cy="17.5" r="2.6" fill="currentColor"/>
      <path d="M6 26h20"/>
    </svg>`,
    globe: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="16" cy="16" r="11"/>
      <path d="M5.5 12h21M5.5 20h21"/>
      <path d="M16 5a16 16 0 0 0 0 22 16 16 0 0 0 0-22z"/>
    </svg>`
  };

  const SUBTYPE_ICONS = {
    'เมืองหลวง': `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1l2 4.2 4.5.7-3.3 3.2.8 4.6L8 11.5 4 13.7l.8-4.6L1.5 5.9 6 5.2z"/></svg>`,
    'ป้อมปราการ': `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 14V5h2v2h2V5h2v2h2V5h2v9H3z"/></svg>`,
    'ซากโบราณ': `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 14h12M4 14V6M8 14V6M12 14V6M2 6l6-4 6 4"/></svg>`,
    'ท่าเรือ': `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="3.5" r="1.5"/><path d="M8 5v8M5 7.5h6M3.5 10.5c0 2.2 2 3.5 4.5 3.5s4.5-1.3 4.5-3.5"/></svg>`,
    'สถานที่ศักดิ์สิทธิ์': `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2l5 6-5 6-5-6 5-6z"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/></svg>`,
    'แลนด์มาร์ก': `<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="8" r="3.2"/></svg>`
  };

  // ------------------------------------------------------------------------
  // DOM References
  // ------------------------------------------------------------------------
  const dom = {
    viewport: document.getElementById('map-viewport'),
    globeRotor: document.getElementById('globe-rotor'),
    stage: document.getElementById('map-stage'),
    mapImage: document.getElementById('map-image'),
    connections: document.getElementById('map-connections'),
    markersLayer: document.getElementById('markers-layer'),
    tooltip: document.getElementById('map-tooltip'),
    tooltipType: document.getElementById('tooltip-type'),
    tooltipTitle: document.getElementById('tooltip-title'),
    tooltipDesc: document.getElementById('tooltip-desc'),

    hudSubtitle: document.getElementById('hud-world-subtitle'),
    hudTitle: document.getElementById('hud-world-title'),
    hudEra: document.getElementById('hud-world-era'),
    worldTitleIndex: document.getElementById('world-title-index'),

    globeSwitcherName: document.getElementById('globe-switcher-name'),
    globeDots: document.getElementById('globe-dots'),
    btnContinentInfo: document.getElementById('btn-continent-info'),
    btnGlobePrev: document.getElementById('btn-globe-prev'),
    btnGlobeNext: document.getElementById('btn-globe-next'),
    globePrevName: document.getElementById('globe-prev-name'),
    globeNextName: document.getElementById('globe-next-name'),

    btnHome: document.getElementById('btn-home'),
    btnRegions: document.getElementById('btn-regions'),
    btnCodex: document.getElementById('btn-codex'),
    btnPinMode: document.getElementById('btn-pin-mode'),
    btnAudio: document.getElementById('btn-audio'),
    btnHelp: document.getElementById('btn-help'),

    indexPanel: document.getElementById('index-panel'),
    btnCloseIndex: document.getElementById('btn-close-index'),
    regionSearch: document.getElementById('region-search'),
    indexList: document.getElementById('index-list'),

    coordBanner: document.getElementById('coord-banner'),
    coordHint: document.getElementById('coord-hint'),
    coordLive: document.getElementById('coord-live'),
    btnExportRegions: document.getElementById('btn-export-regions'),
    btnResetPositions: document.getElementById('btn-reset-positions'),
    btnExitPinMode: document.getElementById('btn-exit-pin-mode'),

    btnToggleSubpins: document.getElementById('btn-toggle-subpins'),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnResetView: document.getElementById('btn-reset-view'),
    zoomReadout: document.getElementById('zoom-readout'),

    loreDrawer: document.getElementById('lore-drawer'),
    drawerHeroBg: document.getElementById('drawer-hero-bg'),
    btnDrawerBack: document.getElementById('btn-drawer-back'),
    drawerBackLabel: document.getElementById('drawer-back-label'),
    btnFocusCurrent: document.getElementById('btn-focus-current'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    drawerEmblem: document.getElementById('drawer-emblem'),
    drawerEyebrow: document.getElementById('drawer-eyebrow'),
    drawerTitle: document.getElementById('drawer-title'),
    drawerSubtitleTh: document.getElementById('drawer-subtitle-th'),
    drawerTagline: document.getElementById('drawer-tagline'),
    drawerTabs: document.getElementById('drawer-tabs'),
    tabLocCount: document.getElementById('tab-loc-count'),
    drawerBody: document.getElementById('drawer-body'),
    drawerFooter: document.getElementById('drawer-footer'),
    btnPrevItem: document.getElementById('btn-prev-item'),
    btnNextItem: document.getElementById('btn-next-item'),
    navCounter: document.getElementById('nav-counter'),

    toast: document.getElementById('toast'),
    helpModal: document.getElementById('help-modal'),
    btnCloseHelp: document.getElementById('btn-close-help')
  };

  // ------------------------------------------------------------------------
  // Application State
  // ------------------------------------------------------------------------
  const state = {
    continentIndex: 0,
    isSpinningGlobe: false,

    mapWidth: 1920,
    mapHeight: 1080,
    minZoom: 1,
    maxZoom: 4.0,
    subPinZoomThreshold: 1.55,

    x: 0,
    y: 0,
    scale: 1,
    targetX: 0,
    targetY: 0,
    targetScale: 1,
    isAnimating: false,

    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    stageStartX: 0,
    stageStartY: 0,
    pinchStartDist: 0,
    pinchStartScale: 1,

    selectedRegionId: null,
    selectedSubId: null,
    showingContinentOverview: false,
    activeTab: 'lore',
    alwaysShowSubpins: false,
    pinMode: false,
    draggingPin: null, // { type: 'region'|'sub', el, dataObj, label }
    indexOpen: false,
    drawerOpen: false,

    audioOn: false,
    audioCtx: null,
    audioGain: null
  };

  const regionMarkerEls = new Map();
  const subMarkerEls = new Map();

  function getContinent() {
    return CONTINENTS[state.continentIndex];
  }

  function getRegions() {
    return getContinent().regions || [];
  }

  // ------------------------------------------------------------------------
  // Initialization & Continent Loading
  // ------------------------------------------------------------------------
  const DRAFT_STORAGE_KEY = 'interactive_world_map_pin_draft_v1';

  function applySavedDraftPositions() {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      CONTINENTS.forEach((c) => {
        const cDraft = draft[c.id];
        if (!cDraft) return;
        (c.regions || []).forEach((r) => {
          if (cDraft.regions && cDraft.regions[r.id]) {
            r.x = cDraft.regions[r.id].x;
            r.y = cDraft.regions[r.id].y;
          }
          (r.subLocations || []).forEach((s) => {
            const key = `${r.id}:${s.id}`;
            if (cDraft.subs && cDraft.subs[key]) {
              s.x = cDraft.subs[key].x;
              s.y = cDraft.subs[key].y;
            }
          });
        });
      });
    } catch (_) {}
  }

  function saveDraftPositions() {
    try {
      const draft = {};
      CONTINENTS.forEach((c) => {
        const regionsMap = {};
        const subsMap = {};
        (c.regions || []).forEach((r) => {
          regionsMap[r.id] = { x: r.x, y: r.y };
          (r.subLocations || []).forEach((s) => {
            subsMap[`${r.id}:${s.id}`] = { x: s.x, y: s.y };
          });
        });
        draft[c.id] = { regions: regionsMap, subs: subsMap };
      });
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch (_) {}
  }

  function exportRegionsJs() {
    const header = `/* ==========================================================================
   Multi-Continent Interactive World Map — Editable Data File
   Exported from Pin Editor Mode
   นำไฟล์นี้ไปวางทับที่ data/regions.js ได้ทันที
   ========================================================================== */\n\n`;
    const metaStr = `window.WORLD_META = ${JSON.stringify(window.WORLD_META || {}, null, 2)};\n\n`;
    const contStr = `window.CONTINENTS = ${JSON.stringify(CONTINENTS, null, 2)};\n`;
    const blob = new Blob([header + metaStr + contStr], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'regions.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('ดาวน์โหลดไฟล์ regions.js แล้ว! นำไปวางทับในโฟลเดอร์ data/ ได้เลย');
  }

  function init() {
    applySavedDraftPositions();
    renderGlobeDots();
    loadContinent(0, false);
    bindEvents();
    requestAnimationFrame(animationLoop);
  }

  function renderGlobeDots() {
    dom.globeDots.innerHTML = '';
    CONTINENTS.forEach((c, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'globe-dot';
      dot.title = `${c.name} (${c.nameTh})`;
      dot.addEventListener('click', () => {
        if (idx === state.continentIndex || state.isSpinningGlobe) return;
        const dir = idx > state.continentIndex ? 1 : -1;
        rotateGlobeTo(idx, dir);
      });
      dom.globeDots.appendChild(dot);
    });
  }

  function updateGlobeControlsUI() {
    const cur = getContinent();
    const prevIdx = (state.continentIndex - 1 + CONTINENTS.length) % CONTINENTS.length;
    const nextIdx = (state.continentIndex + 1) % CONTINENTS.length;

    dom.hudTitle.textContent = cur.name.toUpperCase();
    dom.hudSubtitle.textContent = (cur.subtitle || 'WORLD MAP').toUpperCase();
    dom.hudEra.textContent = cur.era || '';
    dom.worldTitleIndex.textContent = cur.name.toUpperCase();
    dom.globeSwitcherName.textContent = cur.nameTh || cur.name;
    document.title = `${cur.name} — Interactive Fantasy World Map`;

    dom.globePrevName.textContent = CONTINENTS[prevIdx].name;
    dom.globeNextName.textContent = CONTINENTS[nextIdx].name;

    // Hide arrows if only 1 continent exists
    const multi = CONTINENTS.length > 1;
    dom.btnGlobePrev.hidden = !multi;
    dom.btnGlobeNext.hidden = !multi;

    dom.globeDots.querySelectorAll('.globe-dot').forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === state.continentIndex);
    });
  }

  function rotateGlobe(direction) {
    if (CONTINENTS.length < 2 || state.isSpinningGlobe) return;
    const nextIdx = (state.continentIndex + direction + CONTINENTS.length) % CONTINENTS.length;
    rotateGlobeTo(nextIdx, direction);
  }

  function rotateGlobeTo(nextIdx, direction) {
    if (state.isSpinningGlobe || nextIdx === state.continentIndex) return;
    state.isSpinningGlobe = true;
    hideTooltip();

    if (state.drawerOpen) closeDrawer();

    // Step 1: 3D spin out
    const outClass = direction > 0 ? 'spin-out-left' : 'spin-out-right';
    const prepClass = direction > 0 ? 'spin-prep-right' : 'spin-prep-left';
    dom.globeRotor.classList.add(outClass);

    setTimeout(() => {
      // Step 2: Swap continent & prep opposite side
      loadContinent(nextIdx, false);
      dom.globeRotor.classList.remove(outClass);
      dom.globeRotor.classList.add(prepClass);

      // Force reflow then spin smoothly into center
      void dom.globeRotor.offsetWidth;
      requestAnimationFrame(() => {
        dom.globeRotor.classList.remove(prepClass);
        setTimeout(() => {
          state.isSpinningGlobe = false;
          const c = getContinent();
          showToast(`หมุนลูกโลกมาที่ ${c.nameTh || c.name}`);
        }, 360);
      });
    }, 310);
  }

  function loadContinent(idx, animateFit = false) {
    state.continentIndex = idx;
    state.selectedRegionId = null;
    state.selectedSubId = null;
    state.showingContinentOverview = false;

    const continent = getContinent();
    dom.viewport.style.background = continent.oceanBg || '#030910';
    updateGlobeControlsUI();

    const onImageReady = () => {
      state.mapWidth = dom.mapImage.naturalWidth || 1920;
      state.mapHeight = dom.mapImage.naturalHeight || 1080;
      dom.stage.style.width = `${state.mapWidth}px`;
      dom.stage.style.height = `${state.mapHeight}px`;
      fitMapToViewport(animateFit);
    };

    dom.mapImage.onload = onImageReady;
    dom.mapImage.onerror = onImageReady;
    dom.mapImage.src = continent.mapImage;
    if (dom.mapImage.complete && dom.mapImage.naturalWidth > 0) {
      onImageReady();
    }

    renderMarkers();
    dom.connections.innerHTML = '';
    dom.regionSearch.value = '';
    renderIndexList('');
  }

  // ------------------------------------------------------------------------
  // Camera / Viewport Math
  // ------------------------------------------------------------------------
  function getViewportSize() {
    const rect = dom.viewport.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }

  function computeMinZoom() {
    const { w, h } = getViewportSize();
    const scaleX = w / state.mapWidth;
    const scaleY = h / state.mapHeight;
    const fitMode = getContinent().fitMode || 'cover';
    if (fitMode === 'contain') {
      return Math.min(scaleX, scaleY) * 0.94;
    }
    return Math.max(scaleX, scaleY) * 1.02;
  }

  function clampCamera(x, y, scale) {
    const { w, h } = getViewportSize();
    const minS = computeMinZoom();
    const maxS = Math.max(minS * state.maxZoom, state.maxZoom);
    const clampedScale = Math.max(minS, Math.min(maxS, scale));

    const scaledW = state.mapWidth * clampedScale;
    const scaledH = state.mapHeight * clampedScale;

    const drawerW = state.drawerOpen && window.innerWidth > 768 ? (dom.loreDrawer.offsetWidth || 420) : 0;
    const visibleW = Math.max(200, w - drawerW);

    let clampedX = x;
    let clampedY = y;

    if (scaledW <= visibleW) {
      clampedX = (visibleW - scaledW) / 2;
    } else {
      clampedX = Math.max(visibleW - scaledW, Math.min(0, x));
    }

    if (scaledH <= h) {
      clampedY = (h - scaledH) / 2;
    } else {
      clampedY = Math.max(h - scaledH, Math.min(0, y));
    }

    return { x: clampedX, y: clampedY, scale: clampedScale };
  }

  function fitMapToViewport(animate = true) {
    const { w, h } = getViewportSize();
    const minS = computeMinZoom();
    state.minZoom = minS;
    const targetScale = minS;
    const targetX = (w - state.mapWidth * targetScale) / 2;
    const targetY = (h - state.mapHeight * targetScale) / 2;

    if (animate) {
      state.targetX = targetX;
      state.targetY = targetY;
      state.targetScale = targetScale;
      state.isAnimating = true;
    } else {
      state.x = state.targetX = targetX;
      state.y = state.targetY = targetY;
      state.scale = state.targetScale = targetScale;
      applyTransform();
    }
  }

  function flyToPercent(xPct, yPct, zoomMultiplier = 2.0) {
    const { w, h } = getViewportSize();
    const minS = computeMinZoom();
    const maxS = Math.max(minS * state.maxZoom, state.maxZoom);
    const desiredScale = Math.min(maxS, Math.max(minS * zoomMultiplier, minS * 1.45));

    const drawerW = state.drawerOpen && window.innerWidth > 768 ? (dom.loreDrawer.offsetWidth || 420) : 0;
    const focusCenterX = (w - drawerW) / 2;
    const focusCenterY = h / 2;

    const mapPxX = (xPct / 100) * state.mapWidth;
    const mapPxY = (yPct / 100) * state.mapHeight;

    const rawX = focusCenterX - mapPxX * desiredScale;
    const rawY = focusCenterY - mapPxY * desiredScale;

    const clamped = clampCamera(rawX, rawY, desiredScale);
    state.targetX = clamped.x;
    state.targetY = clamped.y;
    state.targetScale = clamped.scale;
    state.isAnimating = true;
  }

  function zoomAtScreenPoint(factor, clientX, clientY) {
    const rect = dom.viewport.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    const minS = computeMinZoom();
    const maxS = Math.max(minS * state.maxZoom, state.maxZoom);

    const baseScale = state.isAnimating ? state.targetScale : state.scale;
    const baseX = state.isAnimating ? state.targetX : state.x;
    const baseY = state.isAnimating ? state.targetY : state.y;

    const nextScale = Math.max(minS, Math.min(maxS, baseScale * factor));
    const ratio = nextScale / baseScale;

    const nextX = px - (px - baseX) * ratio;
    const nextY = py - (py - baseY) * ratio;

    const clamped = clampCamera(nextX, nextY, nextScale);
    state.targetX = clamped.x;
    state.targetY = clamped.y;
    state.targetScale = clamped.scale;
    state.isAnimating = true;
  }

  function mapPercentToScreen(xPct, yPct) {
    return {
      x: state.x + (xPct / 100) * state.mapWidth * state.scale,
      y: state.y + (yPct / 100) * state.mapHeight * state.scale
    };
  }

  function positionOverlayElements() {
    regionMarkerEls.forEach((el) => {
      const pt = mapPercentToScreen(Number(el.dataset.xPct), Number(el.dataset.yPct));
      el.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0) translate(-50%, -50%)`;
    });

    subMarkerEls.forEach((el) => {
      const pt = mapPercentToScreen(Number(el.dataset.xPct), Number(el.dataset.yPct));
      el.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0) translate(-50%, -50%)`;
    });

    dom.connections.querySelectorAll('line').forEach((line) => {
      const p1 = mapPercentToScreen(Number(line.dataset.x1), Number(line.dataset.y1));
      const p2 = mapPercentToScreen(Number(line.dataset.x2), Number(line.dataset.y2));
      line.setAttribute('x1', p1.x.toFixed(1));
      line.setAttribute('y1', p1.y.toFixed(1));
      line.setAttribute('x2', p2.x.toFixed(1));
      line.setAttribute('y2', p2.y.toFixed(1));
    });
  }

  function applyTransform() {
    dom.stage.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) scale(${state.scale})`;

    const minS = computeMinZoom() || 1;
    const relZoom = state.scale / minS;
    dom.zoomReadout.textContent = `${Math.round(relZoom * 100)}%`;

    positionOverlayElements();
    updateSubMarkerVisibility(relZoom);
  }

  function animationLoop() {
    if (state.isAnimating) {
      const ease = 0.14;
      const dx = state.targetX - state.x;
      const dy = state.targetY - state.y;
      const ds = state.targetScale - state.scale;

      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25 && Math.abs(ds) < 0.0008) {
        state.x = state.targetX;
        state.y = state.targetY;
        state.scale = state.targetScale;
        state.isAnimating = false;
      } else {
        state.x += dx * ease;
        state.y += dy * ease;
        state.scale += ds * ease;
      }
      applyTransform();
    }
    requestAnimationFrame(animationLoop);
  }

  // ------------------------------------------------------------------------
  // Markers Rendering & Visibility
  // ------------------------------------------------------------------------
  function renderMarkers() {
    dom.markersLayer.innerHTML = '';
    regionMarkerEls.clear();
    subMarkerEls.clear();

    getRegions().forEach((region) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'marker-region';
      btn.dataset.xPct = String(region.x);
      btn.dataset.yPct = String(region.y);
      btn.style.setProperty('--region-accent', region.accentColor || 'rgba(200,170,110,0.65)');
      btn.dataset.regionId = region.id;
      btn.setAttribute('aria-label', `${region.name} (${region.nameTh})`);

      btn.innerHTML = `
        <span class="marker-medallion">
          <span class="marker-ring"></span>
          ${CREST_SVGS[region.crest] || CREST_SVGS.shield}
        </span>
        <span class="marker-label">${region.name}</span>
      `;

      btn.addEventListener('mousedown', (e) => {
        if (!state.pinMode || e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        startDraggingPin('region', btn, region, region.name);
      });

      btn.addEventListener('click', (e) => {
        if (state.pinMode) return;
        e.stopPropagation();
        selectRegion(region.id, true);
      });

      btn.addEventListener('mouseenter', (e) => {
        const cap = region.capital ? `เมืองหลวง: ${region.capital} · ` : '';
        showTooltip(
          'COUNTRY / REGION',
          `${region.name} · ${region.nameTh}`,
          `${cap}${region.tagline}`,
          e
        );
      });
      btn.addEventListener('mousemove', moveTooltip);
      btn.addEventListener('mouseleave', hideTooltip);

      dom.markersLayer.appendChild(btn);
      regionMarkerEls.set(region.id, btn);

      (region.subLocations || []).forEach((sub) => {
        const subBtn = document.createElement('button');
        subBtn.type = 'button';
        subBtn.className = 'marker-sub';
        subBtn.dataset.xPct = String(sub.x);
        subBtn.dataset.yPct = String(sub.y);
        subBtn.dataset.regionId = region.id;
        subBtn.dataset.subId = sub.id;
        subBtn.setAttribute('aria-label', `${sub.name} (${sub.nameTh})`);

        const iconSvg = SUBTYPE_ICONS[sub.type] || SUBTYPE_ICONS['แลนด์มาร์ก'];
        subBtn.innerHTML = `
          <span class="sub-pin-diamond">${iconSvg}</span>
          <span class="sub-pin-label">${sub.nameTh}</span>
        `;

        subBtn.addEventListener('mousedown', (e) => {
          if (!state.pinMode || e.button !== 0) return;
          e.stopPropagation();
          e.preventDefault();
          startDraggingPin('sub', subBtn, sub, `${region.name} › ${sub.nameTh}`);
        });

        subBtn.addEventListener('click', (e) => {
          if (state.pinMode) return;
          e.stopPropagation();
          selectSubLocation(region.id, sub.id, true);
        });

        subBtn.addEventListener('mouseenter', (e) => {
          showTooltip(sub.type || 'LOCATION', `${sub.name} · ${sub.nameTh}`, sub.summary, e);
        });
        subBtn.addEventListener('mousemove', moveTooltip);
        subBtn.addEventListener('mouseleave', hideTooltip);

        dom.markersLayer.appendChild(subBtn);
        subMarkerEls.set(`${region.id}:${sub.id}`, subBtn);
      });
    });

    positionOverlayElements();
  }

  function startDraggingPin(type, el, dataObj, label) {
    state.draggingPin = { type, el, dataObj, label };
    el.classList.add('marker-dragging');
    dom.coordHint.textContent = `กำลังย้าย: ${label}`;
    dom.coordLive.textContent = `x: ${dataObj.x}, y: ${dataObj.y}`;
    hideTooltip();
  }

  function updateSubMarkerVisibility(relZoom) {
    const showByZoom = relZoom >= state.subPinZoomThreshold;
    subMarkerEls.forEach((el) => {
      const rId = el.dataset.regionId;
      const isSelectedRegion = state.selectedRegionId === rId;
      const shouldShow = state.pinMode || state.alwaysShowSubpins || showByZoom || isSelectedRegion;
      el.classList.toggle('is-visible', shouldShow);
    });
  }

  function updateConnections() {
    dom.connections.innerHTML = '';
    if (!state.selectedRegionId) return;
    const region = getRegions().find((r) => r.id === state.selectedRegionId);
    if (!region || !region.subLocations) return;

    region.subLocations.forEach((sub) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.dataset.x1 = String(region.x);
      line.dataset.y1 = String(region.y);
      line.dataset.x2 = String(sub.x);
      line.dataset.y2 = String(sub.y);
      line.setAttribute('class', 'connection-line');
      dom.connections.appendChild(line);
    });
    positionOverlayElements();
  }

  function syncActiveMarkerClasses() {
    regionMarkerEls.forEach((el, id) => {
      el.classList.toggle('is-active', id === state.selectedRegionId);
    });
    subMarkerEls.forEach((el, key) => {
      el.classList.toggle('is-active', key === `${state.selectedRegionId}:${state.selectedSubId}`);
    });
    const relZoom = state.scale / (computeMinZoom() || 1);
    updateSubMarkerVisibility(relZoom);
    updateConnections();
    renderIndexList(dom.regionSearch.value);
  }

  // ------------------------------------------------------------------------
  // Selection & Lore Drawer Rendering
  // ------------------------------------------------------------------------
  function showContinentOverview() {
    const c = getContinent();
    state.selectedRegionId = null;
    state.selectedSubId = null;
    state.showingContinentOverview = true;
    openDrawer();
    syncActiveMarkerClasses();

    dom.drawerHeroBg.style.background =
      'radial-gradient(circle at 75% 25%, rgba(200, 170, 110, 0.36), #091420 75%)';
    dom.btnDrawerBack.hidden = true;
    dom.drawerTabs.hidden = true;

    dom.drawerEmblem.innerHTML = CREST_SVGS.globe;
    dom.drawerEyebrow.textContent = c.era || 'CONTINENT OVERVIEW';
    dom.drawerTitle.textContent = c.name;
    dom.drawerSubtitleTh.textContent = c.nameTh || '';
    dom.drawerTagline.textContent = (c.overview && c.overview.tagline) || '';

    const paragraphs = ((c.overview && c.overview.summary) || [])
      .map((p) => `<p class="lore-paragraph">${escapeHtml(p)}</p>`)
      .join('');

    const highlights = ((c.overview && c.overview.highlights) || [])
      .map((h) => `<li>${escapeHtml(h)}</li>`)
      .join('');

    const countryCards = getRegions()
      .map(
        (r) => `
      <button type="button" class="subloc-card" data-region-jump="${escapeHtml(r.id)}">
        <div class="subloc-card-top">
          <span class="subloc-card-title">${escapeHtml(r.name)}</span>
          <span class="subloc-card-type">${escapeHtml(r.capital ? `เมืองหลวง ${r.capital}` : r.nameTh)}</span>
        </div>
        <div class="subloc-card-sub">${escapeHtml(r.nameTh)}</div>
        <div class="subloc-card-desc">${escapeHtml(r.tagline)}</div>
      </button>`
      )
      .join('');

    dom.drawerBody.innerHTML = `
      <div class="lore-section-title">ภาพรวมทวีป</div>
      ${paragraphs}
      ${highlights ? `<div class="lore-section-title">ข้อมูลสำคัญ</div><ul class="fact-list">${highlights}</ul>` : ''}
      <div class="lore-section-title">รายชื่อประเทศในทวีป (${getRegions().length})</div>
      <div class="subloc-list">${countryCards}</div>
    `;

    dom.drawerBody.querySelectorAll('[data-region-jump]').forEach((btn) => {
      btn.addEventListener('click', () => selectRegion(btn.dataset.regionJump, true));
    });
    dom.drawerBody.scrollTop = 0;

    dom.navCounter.textContent = `ทวีป ${state.continentIndex + 1} / ${CONTINENTS.length}`;
    dom.btnPrevItem.textContent = '← ทวีปก่อนหน้า';
    dom.btnNextItem.textContent = 'ทวีปถัดไป →';
  }

  function selectRegion(regionId, shouldFly = true) {
    const region = getRegions().find((r) => r.id === regionId);
    if (!region) return;

    state.selectedRegionId = region.id;
    state.selectedSubId = null;
    state.showingContinentOverview = false;
    state.activeTab = 'lore';
    openDrawer();
    renderRegionDrawer(region);
    syncActiveMarkerClasses();

    if (shouldFly) {
      flyToPercent(region.x, region.y, region.focusZoom || 1.95);
    }
  }

  function selectSubLocation(regionId, subId, shouldFly = true) {
    const region = getRegions().find((r) => r.id === regionId);
    if (!region) return;
    const sub = (region.subLocations || []).find((s) => s.id === subId);
    if (!sub) return;

    state.selectedRegionId = region.id;
    state.selectedSubId = sub.id;
    state.showingContinentOverview = false;
    openDrawer();
    renderSubLocationDrawer(region, sub);
    syncActiveMarkerClasses();

    if (shouldFly) {
      flyToPercent(sub.x, sub.y, 2.5);
    }
  }

  function openDrawer() {
    state.drawerOpen = true;
    dom.loreDrawer.classList.add('is-open');
    document.body.classList.add('drawer-open');
    dom.btnCodex.classList.add('is-active');
    dom.btnCodex.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    state.drawerOpen = false;
    state.selectedRegionId = null;
    state.selectedSubId = null;
    state.showingContinentOverview = false;
    dom.loreDrawer.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    dom.btnCodex.classList.remove('is-active');
    dom.btnCodex.setAttribute('aria-expanded', 'false');
    syncActiveMarkerClasses();
  }

  function renderRegionDrawer(region) {
    dom.drawerHeroBg.style.background =
      region.bannerGradient ||
      `radial-gradient(circle at 70% 25%, ${region.accentColor || '#c8aa6e'}55, #091420 75%)`;

    dom.btnDrawerBack.hidden = true;
    dom.drawerTabs.hidden = false;

    dom.drawerEmblem.innerHTML = CREST_SVGS[region.crest] || CREST_SVGS.shield;
    dom.drawerEyebrow.textContent = region.capital
      ? `เมืองหลวง · ${region.capital}`
      : 'REGION · ภูมิภาค';
    dom.drawerTitle.textContent = region.name;
    dom.drawerSubtitleTh.textContent = region.nameTh || '';
    dom.drawerTagline.textContent = region.tagline || '';

    const subCount = (region.subLocations || []).length;
    dom.tabLocCount.textContent = String(subCount);

    updateDrawerTabButtons();
    renderRegionTabContent(region);

    const regions = getRegions();
    const idx = regions.findIndex((r) => r.id === region.id);
    dom.navCounter.textContent = `${idx + 1} / ${regions.length}`;
    dom.btnPrevItem.textContent = '← ประเทศก่อนหน้า';
    dom.btnNextItem.textContent = 'ประเทศถัดไป →';
  }

  function updateDrawerTabButtons() {
    dom.drawerTabs.querySelectorAll('.drawer-tab').forEach((btn) => {
      const active = btn.dataset.tab === state.activeTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderRegionTabContent(region) {
    if (state.activeTab === 'lore') {
      const metaEntries = [
        { label: 'การปกครอง', value: region.governance || '-' },
        { label: 'ภูมิศาสตร์', value: region.environment || '-' },
        { label: 'ศาสนา / ความเชื่อ', value: region.religion || region.magicLevel || '-' },
        { label: 'การทหาร', value: region.military || region.attitude || '-' }
      ];

      const paragraphs = (region.lore || [])
        .map((p) => `<p class="lore-paragraph">${escapeHtml(p)}</p>`)
        .join('');

      const traits = (region.traits || [])
        .map((t) => `<span class="trait-chip">${escapeHtml(t)}</span>`)
        .join('');

      const customSections = (region.sections || [])
        .map(
          (sec) => `
          <div class="lore-section-title">${escapeHtml(sec.title)}</div>
          <ul class="fact-list">
            ${(sec.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>`
        )
        .join('');

      const facts = (region.notableFacts || [])
        .map((f) => `<li>${escapeHtml(f)}</li>`)
        .join('');

      dom.drawerBody.innerHTML = `
        <div class="meta-grid">
          ${metaEntries
            .map(
              (m) => `
            <div class="meta-card">
              <div class="meta-label">${escapeHtml(m.label)}</div>
              <div class="meta-value">${escapeHtml(m.value)}</div>
            </div>`
            )
            .join('')}
        </div>

        <div class="lore-section-title">ประวัติและภาพรวม</div>
        ${paragraphs}

        ${
          traits
            ? `<div class="lore-section-title">เอกลักษณ์ประจำประเทศ</div>
               <div class="trait-list">${traits}</div>`
            : ''
        }

        ${customSections}

        ${
          facts
            ? `<div class="lore-section-title">เกร็ดสำคัญ</div>
               <ul class="fact-list">${facts}</ul>`
            : ''
        }
      `;
    } else {
      const subs = region.subLocations || [];
      if (!subs.length) {
        dom.drawerBody.innerHTML = `<div class="index-empty">ยังไม่มีสถานที่ย่อยในประเทศนี้</div>`;
        return;
      }

      dom.drawerBody.innerHTML = `
        <div class="subloc-list">
          ${subs
            .map(
              (sub) => `
            <button type="button" class="subloc-card" data-sub-id="${escapeHtml(sub.id)}">
              <div class="subloc-card-top">
                <span class="subloc-card-title">${escapeHtml(sub.name)}</span>
                <span class="subloc-card-type">${escapeHtml(sub.type || 'สถานที่')}</span>
              </div>
              <div class="subloc-card-sub">${escapeHtml(sub.nameTh)}</div>
              <div class="subloc-card-desc">${escapeHtml(sub.summary)}</div>
            </button>`
            )
            .join('')}
        </div>
      `;

      dom.drawerBody.querySelectorAll('.subloc-card').forEach((card) => {
        card.addEventListener('click', () => {
          selectSubLocation(region.id, card.dataset.subId, true);
        });
      });
    }
    dom.drawerBody.scrollTop = 0;
  }

  function renderSubLocationDrawer(region, sub) {
    dom.drawerHeroBg.style.background =
      region.bannerGradient ||
      `radial-gradient(circle at 70% 25%, ${region.accentColor || '#c8aa6e'}55, #091420 75%)`;

    dom.btnDrawerBack.hidden = false;
    dom.drawerBackLabel.textContent = `กลับไป ${region.name}`;
    dom.drawerTabs.hidden = true;

    dom.drawerEmblem.innerHTML = SUBTYPE_ICONS[sub.type] || SUBTYPE_ICONS['แลนด์มาร์ก'];
    dom.drawerEyebrow.textContent = `${region.name} · ${sub.type || 'LOCATION'}`;
    dom.drawerTitle.textContent = sub.name;
    dom.drawerSubtitleTh.textContent = sub.nameTh || '';
    dom.drawerTagline.textContent = sub.summary || '';

    const paragraphs = (sub.lore || [sub.summary])
      .map((p) => `<p class="lore-paragraph">${escapeHtml(p)}</p>`)
      .join('');

    const highlights = (sub.highlights || [])
      .map((h) => `<li>${escapeHtml(h)}</li>`)
      .join('');

    dom.drawerBody.innerHTML = `
      <div class="meta-grid">
        <div class="meta-card">
          <div class="meta-label">ประเทศต้นสังกัด</div>
          <div class="meta-value">${escapeHtml(region.nameTh)}</div>
        </div>
        <div class="meta-card">
          <div class="meta-label">ประเภทสถานที่</div>
          <div class="meta-value">${escapeHtml(sub.type || 'สถานที่สำคัญ')}</div>
        </div>
      </div>

      <div class="lore-section-title">รายละเอียดสถานที่</div>
      ${paragraphs}

      ${
        highlights
          ? `<div class="lore-section-title">จุดเด่นที่น่าสนใจ</div>
             <ul class="fact-list">${highlights}</ul>`
          : ''
      }
    `;
    dom.drawerBody.scrollTop = 0;

    const subs = region.subLocations || [];
    const idx = subs.findIndex((s) => s.id === sub.id);
    dom.navCounter.textContent = `${idx + 1} / ${subs.length}`;
    dom.btnPrevItem.textContent = '← สถานที่ก่อนหน้า';
    dom.btnNextItem.textContent = 'สถานที่ถัดไป →';
  }

  // ------------------------------------------------------------------------
  // Regions Index Panel (Left Directory & Search)
  // ------------------------------------------------------------------------
  function toggleIndexPanel(forceState) {
    state.indexOpen = typeof forceState === 'boolean' ? forceState : !state.indexOpen;
    dom.indexPanel.classList.toggle('is-open', state.indexOpen);
    dom.btnRegions.classList.toggle('is-active', state.indexOpen);
    dom.btnRegions.setAttribute('aria-expanded', String(state.indexOpen));
    if (state.indexOpen) {
      setTimeout(() => dom.regionSearch.focus(), 200);
    }
  }

  function renderIndexList(query) {
    const q = (query || '').trim().toLowerCase();
    dom.indexList.innerHTML = '';

    let matchCount = 0;

    getRegions().forEach((region) => {
      const regionMatch =
        !q ||
        region.name.toLowerCase().includes(q) ||
        (region.nameTh || '').toLowerCase().includes(q) ||
        (region.capital || '').toLowerCase().includes(q) ||
        (region.tagline || '').toLowerCase().includes(q);

      const matchingSubs = (region.subLocations || []).filter(
        (sub) =>
          q &&
          (sub.name.toLowerCase().includes(q) ||
            (sub.nameTh || '').toLowerCase().includes(q) ||
            (sub.type || '').toLowerCase().includes(q))
      );

      if (!regionMatch && matchingSubs.length === 0) return;
      matchCount++;

      const item = document.createElement('button');
      item.type = 'button';
      item.className = `index-item${state.selectedRegionId === region.id ? ' is-selected' : ''}`;
      item.innerHTML = `
        <span class="index-item-crest">${CREST_SVGS[region.crest] || CREST_SVGS.shield}</span>
        <span class="index-item-info">
          <div class="index-item-name">${escapeHtml(region.name)}</div>
          <div class="index-item-sub">${escapeHtml(region.nameTh)}${region.capital ? ` · เมืองหลวง ${escapeHtml(region.capital)}` : ''}</div>
        </span>
        <span class="index-item-count">${(region.subLocations || []).length}</span>
      `;
      item.addEventListener('click', () => {
        selectRegion(region.id, true);
        if (window.innerWidth < 900) toggleIndexPanel(false);
      });
      dom.indexList.appendChild(item);

      matchingSubs.forEach((sub) => {
        const subEl = document.createElement('button');
        subEl.type = 'button';
        subEl.className = 'index-sub-match';
        subEl.innerHTML = `
          <span>◆ ${escapeHtml(sub.nameTh)} (${escapeHtml(sub.name)})</span>
          <span>${escapeHtml(sub.type || '')}</span>
        `;
        subEl.addEventListener('click', () => {
          selectSubLocation(region.id, sub.id, true);
          if (window.innerWidth < 900) toggleIndexPanel(false);
        });
        dom.indexList.appendChild(subEl);
      });
    });

    if (matchCount === 0) {
      dom.indexList.innerHTML = `<div class="index-empty">ไม่พบประเทศหรือสถานที่ที่ตรงกับ "${escapeHtml(query)}"</div>`;
    }
  }

  // ------------------------------------------------------------------------
  // Tooltip & Toast
  // ------------------------------------------------------------------------
  function showTooltip(type, title, desc, event) {
    if (state.isDragging || state.pinMode || state.isSpinningGlobe) return;
    dom.tooltipType.textContent = type;
    dom.tooltipTitle.textContent = title;
    dom.tooltipDesc.textContent = desc || '';
    dom.tooltip.hidden = false;
    moveTooltip(event);
  }

  function moveTooltip(event) {
    if (dom.tooltip.hidden) return;
    const pad = 16;
    const tw = dom.tooltip.offsetWidth || 220;
    const th = dom.tooltip.offsetHeight || 80;
    let left = event.clientX + pad;
    let top = event.clientY + pad;

    if (left + tw > window.innerWidth - 12) left = event.clientX - tw - pad;
    if (top + th > window.innerHeight - 12) top = event.clientY - th - pad;

    dom.tooltip.style.left = `${left}px`;
    dom.tooltip.style.top = `${top}px`;
  }

  function hideTooltip() {
    dom.tooltip.hidden = true;
  }

  let toastTimer = null;
  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2600);
  }

  // ------------------------------------------------------------------------
  // Coordinate Picker Mode
  // ------------------------------------------------------------------------
  function togglePinMode(forceState) {
    state.pinMode = typeof forceState === 'boolean' ? forceState : !state.pinMode;
    dom.viewport.classList.toggle('is-pin-mode', state.pinMode);
    dom.btnPinMode.classList.toggle('is-active', state.pinMode);
    dom.btnPinMode.setAttribute('aria-pressed', String(state.pinMode));
    dom.coordBanner.hidden = !state.pinMode;
    const relZoom = state.scale / (computeMinZoom() || 1);
    updateSubMarkerVisibility(relZoom);
    if (state.pinMode) {
      hideTooltip();
      dom.coordHint.textContent = 'โหมดจัดตำแหน่ง: ลากหมุดประเทศหรือสถานที่ย่อยเพื่อย้ายตำแหน่ง';
      showToast('เปิดโหมดจัดตำแหน่งหมุดแล้ว — ลากย้ายหมุดได้เลย แล้วกด "บันทึก regions.js"');
    } else {
      state.draggingPin = null;
    }
  }

  function clientToMapPercent(clientX, clientY) {
    const rect = dom.viewport.getBoundingClientRect();
    const vx = clientX - rect.left;
    const vy = clientY - rect.top;
    const mapX = (vx - state.x) / state.scale;
    const mapY = (vy - state.y) / state.scale;
    const xPct = Math.max(0, Math.min(100, (mapX / state.mapWidth) * 100));
    const yPct = Math.max(0, Math.min(100, (mapY / state.mapHeight) * 100));
    return { x: Number(xPct.toFixed(1)), y: Number(yPct.toFixed(1)) };
  }

  // ------------------------------------------------------------------------
  // Synthesized Ambient Sound
  // ------------------------------------------------------------------------
  function toggleAudio() {
    if (!state.audioOn) {
      try {
        if (!state.audioCtx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          const ctx = new AudioCtx();
          const bufferSize = ctx.sampleRate * 3;
          const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          let lastOut = 0;
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = output[i];
            output[i] *= 2.4;
          }

          const noise = ctx.createBufferSource();
          noise.buffer = noiseBuffer;
          noise.loop = true;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 340;

          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = 73.42;

          const oscGain = ctx.createGain();
          oscGain.gain.value = 0.04;

          const masterGain = ctx.createGain();
          masterGain.gain.value = 0.001;

          noise.connect(filter);
          filter.connect(masterGain);
          osc.connect(oscGain);
          oscGain.connect(masterGain);
          masterGain.connect(ctx.destination);

          noise.start();
          osc.start();

          state.audioCtx = ctx;
          state.audioGain = masterGain;
        }

        if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
        state.audioGain.gain.cancelScheduledValues(state.audioCtx.currentTime);
        state.audioGain.gain.linearRampToValueAtTime(0.14, state.audioCtx.currentTime + 0.8);
        state.audioOn = true;
        showToast('เปิดเสียงบรรยากาศแล้ว');
      } catch (_) {
        showToast('เบราว์เซอร์ไม่รองรับเสียงสังเคราะห์');
      }
    } else {
      if (state.audioCtx && state.audioGain) {
        state.audioGain.gain.cancelScheduledValues(state.audioCtx.currentTime);
        state.audioGain.gain.linearRampToValueAtTime(0.0001, state.audioCtx.currentTime + 0.4);
      }
      state.audioOn = false;
      showToast('ปิดเสียงบรรยากาศแล้ว');
    }

    dom.btnAudio.setAttribute('aria-pressed', String(state.audioOn));
    dom.btnAudio.classList.toggle('is-active', state.audioOn);
  }

  // ------------------------------------------------------------------------
  // Event Binding
  // ------------------------------------------------------------------------
  function bindEvents() {
    // Globe Rotation Arrows & Continent Overview
    dom.btnGlobePrev.addEventListener('click', (e) => {
      e.stopPropagation();
      rotateGlobe(-1);
    });
    dom.btnGlobeNext.addEventListener('click', (e) => {
      e.stopPropagation();
      rotateGlobe(1);
    });
    dom.btnContinentInfo.addEventListener('click', (e) => {
      e.stopPropagation();
      showContinentOverview();
    });

    // Mouse Drag Pan
    dom.viewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('.map-controls, .coord-banner, .globe-arrow, .globe-switcher')) return;

      state.isDragging = true;
      state.dragMoved = false;
      state.isAnimating = false;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.stageStartX = state.x;
      state.stageStartY = state.y;
      dom.viewport.classList.add('is-dragging');
      hideTooltip();
    });

    window.addEventListener('mousemove', (e) => {
      if (state.draggingPin) {
        const pt = clientToMapPercent(e.clientX, e.clientY);
        const { el, dataObj } = state.draggingPin;
        dataObj.x = pt.x;
        dataObj.y = pt.y;
        el.dataset.xPct = String(pt.x);
        el.dataset.yPct = String(pt.y);
        dom.coordLive.textContent = `x: ${pt.x}, y: ${pt.y}`;
        updateConnections();
        positionOverlayElements();
        return;
      }

      if (state.pinMode) {
        const pt = clientToMapPercent(e.clientX, e.clientY);
        dom.coordLive.textContent = `x: ${pt.x}, y: ${pt.y}`;
      }
      if (!state.isDragging) return;

      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) state.dragMoved = true;

      const clamped = clampCamera(state.stageStartX + dx, state.stageStartY + dy, state.scale);
      state.x = state.targetX = clamped.x;
      state.y = state.targetY = clamped.y;
      applyTransform();
    });

    window.addEventListener('mouseup', (e) => {
      if (state.draggingPin) {
        const { el, label, dataObj } = state.draggingPin;
        el.classList.remove('marker-dragging');
        state.draggingPin = null;
        saveDraftPositions();
        dom.coordHint.textContent = 'โหมดจัดตำแหน่ง: ลากหมุดประเทศหรือสถานที่ย่อยเพื่อย้ายตำแหน่ง';
        showToast(`ย้าย ${label} → (x: ${dataObj.x}, y: ${dataObj.y}) แล้ว`);
        return;
      }

      if (!state.isDragging) return;
      state.isDragging = false;
      dom.viewport.classList.remove('is-dragging');

      if (
        state.pinMode &&
        !state.dragMoved &&
        e.target.closest('#map-viewport') &&
        !e.target.closest('.coord-banner, .map-controls, .globe-arrow, .globe-switcher, .marker-region, .marker-sub')
      ) {
        const pt = clientToMapPercent(e.clientX, e.clientY);
        const snippet = `x: ${pt.x}, y: ${pt.y}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(snippet).catch(() => {});
        }
        showToast(`คัดลอกพิกัดแล้ว: ${snippet}`);
      }
    });

    // Wheel Zoom
    dom.viewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.18 : 0.85;
        zoomAtScreenPoint(factor, e.clientX, e.clientY);
      },
      { passive: false }
    );

    // Touch Pan & Pinch-to-Zoom
    dom.viewport.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          state.isDragging = true;
          state.isAnimating = false;
          state.dragStartX = e.touches[0].clientX;
          state.dragStartY = e.touches[0].clientY;
          state.stageStartX = state.x;
          state.stageStartY = state.y;
        } else if (e.touches.length === 2) {
          state.isDragging = false;
          state.isAnimating = false;
          state.pinchStartDist = getTouchDist(e.touches);
          state.pinchStartScale = state.scale;
        }
      },
      { passive: true }
    );

    dom.viewport.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 1 && state.isDragging) {
          const dx = e.touches[0].clientX - state.dragStartX;
          const dy = e.touches[0].clientY - state.dragStartY;
          const clamped = clampCamera(state.stageStartX + dx, state.stageStartY + dy, state.scale);
          state.x = state.targetX = clamped.x;
          state.y = state.targetY = clamped.y;
          applyTransform();
        } else if (e.touches.length === 2 && state.pinchStartDist > 0) {
          e.preventDefault();
          const dist = getTouchDist(e.touches);
          const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
          const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
          const targetScale = state.pinchStartScale * (dist / state.pinchStartDist);
          zoomAtScreenPoint(targetScale / state.scale, midX, midY);
        }
      },
      { passive: false }
    );

    dom.viewport.addEventListener('touchend', () => {
      state.isDragging = false;
      state.pinchStartDist = 0;
    });

    // Left Rail Buttons
    dom.btnHome.addEventListener('click', () => {
      closeDrawer();
      fitMapToViewport(true);
    });

    dom.btnRegions.addEventListener('click', () => toggleIndexPanel());
    dom.btnCloseIndex.addEventListener('click', () => toggleIndexPanel(false));

    dom.btnCodex.addEventListener('click', () => {
      if (state.drawerOpen) {
        closeDrawer();
      } else {
        showContinentOverview();
      }
    });

    dom.btnPinMode.addEventListener('click', () => togglePinMode());
    dom.btnExitPinMode.addEventListener('click', () => togglePinMode(false));
    dom.btnExportRegions.addEventListener('click', exportRegionsJs);
    dom.btnResetPositions.addEventListener('click', () => {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      showToast('ล้างตำแหน่งที่แก้ชั่วคราวแล้ว — กำลังโหลดตำแหน่งเดิม...');
      setTimeout(() => location.reload(), 450);
    });
    dom.btnAudio.addEventListener('click', toggleAudio);

    dom.btnHelp.addEventListener('click', () => {
      dom.helpModal.hidden = false;
    });
    dom.btnCloseHelp.addEventListener('click', () => {
      dom.helpModal.hidden = true;
    });
    dom.helpModal.addEventListener('click', (e) => {
      if (e.target === dom.helpModal) dom.helpModal.hidden = true;
    });

    // Search Input
    dom.regionSearch.addEventListener('input', (e) => renderIndexList(e.target.value));

    // Bottom-right Controls
    dom.btnZoomIn.addEventListener('click', () => {
      const rect = dom.viewport.getBoundingClientRect();
      zoomAtScreenPoint(1.3, rect.left + rect.width / 2, rect.top + rect.height / 2);
    });

    dom.btnZoomOut.addEventListener('click', () => {
      const rect = dom.viewport.getBoundingClientRect();
      zoomAtScreenPoint(0.75, rect.left + rect.width / 2, rect.top + rect.height / 2);
    });

    dom.btnResetView.addEventListener('click', () => fitMapToViewport(true));

    dom.btnToggleSubpins.addEventListener('click', () => {
      state.alwaysShowSubpins = !state.alwaysShowSubpins;
      dom.btnToggleSubpins.setAttribute('aria-pressed', String(state.alwaysShowSubpins));
      const relZoom = state.scale / (computeMinZoom() || 1);
      updateSubMarkerVisibility(relZoom);
      showToast(state.alwaysShowSubpins ? 'แสดงหมุดสถานที่ย่อยทั้งหมด' : 'แสดงหมุดสถานที่ย่อยเมื่อซูมเข้า');
    });

    // Lore Drawer Controls
    dom.btnCloseDrawer.addEventListener('click', closeDrawer);
    dom.btnDrawerBack.addEventListener('click', () => {
      if (state.selectedRegionId) selectRegion(state.selectedRegionId, true);
    });

    dom.btnFocusCurrent.addEventListener('click', () => {
      if (state.showingContinentOverview) {
        fitMapToViewport(true);
        return;
      }
      const region = getRegions().find((r) => r.id === state.selectedRegionId);
      if (!region) return;
      if (state.selectedSubId) {
        const sub = (region.subLocations || []).find((s) => s.id === state.selectedSubId);
        if (sub) flyToPercent(sub.x, sub.y, 2.6);
      } else {
        flyToPercent(region.x, region.y, region.focusZoom || 2.0);
      }
    });

    dom.drawerTabs.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.drawer-tab');
      if (!tabBtn) return;
      state.activeTab = tabBtn.dataset.tab;
      updateDrawerTabButtons();
      const region = getRegions().find((r) => r.id === state.selectedRegionId);
      if (region) renderRegionTabContent(region);
    });

    dom.btnPrevItem.addEventListener('click', () => navigateDrawer(-1));
    dom.btnNextItem.addEventListener('click', () => navigateDrawer(1));

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        if (!dom.helpModal.hidden) dom.helpModal.hidden = true;
        else if (state.pinMode) togglePinMode(false);
        else if (state.drawerOpen) closeDrawer();
        else if (state.indexOpen) toggleIndexPanel(false);
      } else if (e.key === 'ArrowLeft') {
        rotateGlobe(-1);
      } else if (e.key === 'ArrowRight') {
        rotateGlobe(1);
      } else if (e.key === '+' || e.key === '=') {
        const rect = dom.viewport.getBoundingClientRect();
        zoomAtScreenPoint(1.25, rect.left + rect.width / 2, rect.top + rect.height / 2);
      } else if (e.key === '-' || e.key === '_') {
        const rect = dom.viewport.getBoundingClientRect();
        zoomAtScreenPoint(0.8, rect.left + rect.width / 2, rect.top + rect.height / 2);
      } else if (e.key === '0') {
        fitMapToViewport(true);
      } else if (e.key.toLowerCase() === 'c' || e.key.toLowerCase() === 'e') {
        togglePinMode();
      }
    });

    // Window Resize
    window.addEventListener('resize', () => {
      const clamped = clampCamera(state.x, state.y, state.scale);
      state.x = state.targetX = clamped.x;
      state.y = state.targetY = clamped.y;
      state.scale = state.targetScale = clamped.scale;
      applyTransform();
    });
  }

  function navigateDrawer(direction) {
    if (state.showingContinentOverview) {
      rotateGlobe(direction);
      return;
    }
    const regions = getRegions();
    if (!state.selectedRegionId) return;
    const rIdx = regions.findIndex((r) => r.id === state.selectedRegionId);
    if (rIdx < 0) return;

    if (state.selectedSubId) {
      const subs = regions[rIdx].subLocations || [];
      if (!subs.length) return;
      const sIdx = subs.findIndex((s) => s.id === state.selectedSubId);
      const nextSub = subs[(sIdx + direction + subs.length) % subs.length];
      selectSubLocation(regions[rIdx].id, nextSub.id, true);
    } else {
      const nextRegion = regions[(rIdx + direction + regions.length) % regions.length];
      selectRegion(nextRegion.id, true);
    }
  }

  function getTouchDist(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  init();
})();
