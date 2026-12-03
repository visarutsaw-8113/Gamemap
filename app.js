/* ==========================================================================
   Aethelgard Interactive Fantasy World Map — Core Application Engine
   Features:
   - Smooth inertial Pan & Zoom (Mouse drag, Wheel toward cursor, Touch pinch)
   - Animated camera flyTo(x, y, zoom) for regions & sub-locations
   - Dynamic sub-location visibility (auto-reveals on zoom or region select)
   - Slide-out Lore Drawer with Tabs, Sub-location navigation, & Breadcrumbs
   - Regions Directory with live search across regions & sub-locations
   - Coordinate Picker mode (hotkey C) to easily customize data/regions.js
   - Synthesized Ambient Wind/Drone Audio via Web Audio API (no external files)
   ========================================================================== */

(function () {
  'use strict';

  const CONFIG = window.MAP_CONFIG || {};
  const REGIONS = window.REGIONS || [];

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
    worldTitleIndex: document.getElementById('world-title-index'),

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
    coordLive: document.getElementById('coord-live'),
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
    mapWidth: 1920,
    mapHeight: 1080,
    minZoom: 1,
    maxZoom: 3.8,
    subPinZoomThreshold: 1.65,

    // Camera transform (x, y in screen px of stage top-left; scale)
    x: 0,
    y: 0,
    scale: 1,
    targetX: 0,
    targetY: 0,
    targetScale: 1,
    isAnimating: false,

    // Pointer / Dragging
    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    stageStartX: 0,
    stageStartY: 0,
    pinchStartDist: 0,
    pinchStartScale: 1,

    // UI Selection
    selectedRegionId: null,
    selectedSubId: null,
    activeTab: 'lore',
    alwaysShowSubpins: false,
    pinMode: false,
    indexOpen: false,
    drawerOpen: false,

    // Audio
    audioOn: false,
    audioCtx: null,
    audioGain: null
  };

  // Marker DOM caches
  const regionMarkerEls = new Map();
  const subMarkerEls = new Map();

  // ------------------------------------------------------------------------
  // Initialization
  // ------------------------------------------------------------------------
  function init() {
    if (CONFIG.worldName) {
      dom.hudTitle.textContent = CONFIG.worldName.toUpperCase();
      dom.worldTitleIndex.textContent = CONFIG.worldName.toUpperCase();
      document.title = `${CONFIG.worldName} — Interactive Fantasy World Map`;
    }
    if (CONFIG.worldSubtitle) {
      dom.hudSubtitle.textContent = CONFIG.worldSubtitle.toUpperCase();
    }
    if (CONFIG.mapImage) {
      dom.mapImage.src = CONFIG.mapImage;
    }

    const onImageReady = () => {
      state.mapWidth = dom.mapImage.naturalWidth || 1920;
      state.mapHeight = dom.mapImage.naturalHeight || 1080;
      dom.stage.style.width = `${state.mapWidth}px`;
      dom.stage.style.height = `${state.mapHeight}px`;
      fitMapToViewport(false);
    };

    if (dom.mapImage.complete && dom.mapImage.naturalWidth > 0) {
      onImageReady();
    } else {
      dom.mapImage.addEventListener('load', onImageReady, { once: true });
      dom.mapImage.addEventListener('error', onImageReady, { once: true });
    }

    renderMarkers();
    renderIndexList('');
    bindEvents();
    requestAnimationFrame(animationLoop);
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
    // Cover the viewport nicely (like map.leagueoflegends.com)
    return Math.max(scaleX, scaleY) * 1.02;
  }

  function clampCamera(x, y, scale) {
    const { w, h } = getViewportSize();
    const minS = computeMinZoom();
    const clampedScale = Math.max(minS, Math.min(state.maxZoom, scale));

    const scaledW = state.mapWidth * clampedScale;
    const scaledH = state.mapHeight * clampedScale;

    let clampedX = x;
    let clampedY = y;

    if (scaledW <= w) {
      clampedX = (w - scaledW) / 2;
    } else {
      const minX = w - scaledW;
      const maxX = 0;
      clampedX = Math.max(minX, Math.min(maxX, x));
    }

    if (scaledH <= h) {
      clampedY = (h - scaledH) / 2;
    } else {
      const minY = h - scaledH;
      const maxY = 0;
      clampedY = Math.max(minY, Math.min(maxY, y));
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
    const desiredScale = Math.min(state.maxZoom, Math.max(minS * zoomMultiplier, minS * 1.45));

    // Shift center left so focused pin sits cleanly in the visible map area beside the right drawer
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

    const baseScale = state.isAnimating ? state.targetScale : state.scale;
    const baseX = state.isAnimating ? state.targetX : state.x;
    const baseY = state.isAnimating ? state.targetY : state.y;

    const nextScale = Math.max(computeMinZoom(), Math.min(state.maxZoom, baseScale * factor));
    const ratio = nextScale / baseScale;

    const nextX = px - (px - baseX) * ratio;
    const nextY = py - (py - baseY) * ratio;

    const clamped = clampCamera(nextX, nextY, nextScale);
    state.targetX = clamped.x;
    state.targetY = clamped.y;
    state.targetScale = clamped.scale;
    state.isAnimating = true;
  }

  function applyTransform() {
    dom.stage.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) scale(${state.scale})`;

    // Keep markers visually balanced when zooming (inverse partial scale)
    const minS = computeMinZoom() || 1;
    const relZoom = state.scale / minS;
    const invScale = 1 / Math.pow(state.scale, 0.78);
    dom.markersLayer.style.setProperty('--inv-scale', invScale.toFixed(4));

    // Update zoom readout relative to base fit
    dom.zoomReadout.textContent = `${Math.round(relZoom * 100)}%`;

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

    REGIONS.forEach((region) => {
      // 1. Region Medallion Marker
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'marker-region';
      btn.style.left = `${region.x}%`;
      btn.style.top = `${region.y}%`;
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

      btn.addEventListener('click', (e) => {
        if (state.pinMode) return;
        e.stopPropagation();
        selectRegion(region.id, true);
      });

      btn.addEventListener('mouseenter', (e) => {
        showTooltip(
          'REGION',
          `${region.name} · ${region.nameTh}`,
          `${region.tagline} (${(region.subLocations || []).length} สถานที่ย่อย)`,
          e
        );
      });
      btn.addEventListener('mousemove', moveTooltip);
      btn.addEventListener('mouseleave', hideTooltip);

      dom.markersLayer.appendChild(btn);
      regionMarkerEls.set(region.id, btn);

      // 2. Sub-location Pins
      (region.subLocations || []).forEach((sub) => {
        const subBtn = document.createElement('button');
        subBtn.type = 'button';
        subBtn.className = 'marker-sub';
        subBtn.style.left = `${sub.x}%`;
        subBtn.style.top = `${sub.y}%`;
        subBtn.dataset.regionId = region.id;
        subBtn.dataset.subId = sub.id;
        subBtn.setAttribute('aria-label', `${sub.name} (${sub.nameTh})`);

        const iconSvg = SUBTYPE_ICONS[sub.type] || SUBTYPE_ICONS['แลนด์มาร์ก'];
        subBtn.innerHTML = `
          <span class="sub-pin-diamond">${iconSvg}</span>
          <span class="sub-pin-label">${sub.nameTh}</span>
        `;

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
  }

  function updateSubMarkerVisibility(relZoom) {
    const showByZoom = relZoom >= state.subPinZoomThreshold;
    subMarkerEls.forEach((el) => {
      const rId = el.dataset.regionId;
      const isSelectedRegion = state.selectedRegionId === rId;
      const shouldShow = state.alwaysShowSubpins || showByZoom || isSelectedRegion;
      el.classList.toggle('is-visible', shouldShow);
    });
  }

  function updateConnections() {
    dom.connections.innerHTML = '';
    if (!state.selectedRegionId) return;
    const region = REGIONS.find((r) => r.id === state.selectedRegionId);
    if (!region || !region.subLocations) return;

    region.subLocations.forEach((sub) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', region.x);
      line.setAttribute('y1', region.y);
      line.setAttribute('x2', sub.x);
      line.setAttribute('y2', sub.y);
      line.setAttribute('class', 'connection-line');
      dom.connections.appendChild(line);
    });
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
  function selectRegion(regionId, shouldFly = true) {
    const region = REGIONS.find((r) => r.id === regionId);
    if (!region) return;

    state.selectedRegionId = region.id;
    state.selectedSubId = null;
    state.activeTab = 'lore';
    openDrawer();
    renderRegionDrawer(region);
    syncActiveMarkerClasses();

    if (shouldFly) {
      flyToPercent(region.x, region.y, region.focusZoom || 1.95);
    }
  }

  function selectSubLocation(regionId, subId, shouldFly = true) {
    const region = REGIONS.find((r) => r.id === regionId);
    if (!region) return;
    const sub = (region.subLocations || []).find((s) => s.id === subId);
    if (!sub) return;

    state.selectedRegionId = region.id;
    state.selectedSubId = sub.id;
    openDrawer();
    renderSubLocationDrawer(region, sub);
    syncActiveMarkerClasses();

    if (shouldFly) {
      flyToPercent(sub.x, sub.y, 2.6);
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
    dom.drawerEyebrow.textContent = 'REGION · ภูมิภาค';
    dom.drawerTitle.textContent = region.name;
    dom.drawerSubtitleTh.textContent = region.nameTh || '';
    dom.drawerTagline.textContent = region.tagline || '';

    const subCount = (region.subLocations || []).length;
    dom.tabLocCount.textContent = String(subCount);

    updateDrawerTabButtons();
    renderRegionTabContent(region);

    // Footer navigation across regions
    const idx = REGIONS.findIndex((r) => r.id === region.id);
    dom.navCounter.textContent = `${idx + 1} / ${REGIONS.length}`;
    dom.btnPrevItem.textContent = '← ภูมิภาคก่อนหน้า';
    dom.btnNextItem.textContent = 'ภูมิภาคถัดไป →';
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
        { label: 'สภาพแวดล้อม', value: region.environment || '-' },
        { label: 'พลังเวท / เทคโนโลยี', value: region.magicLevel || '-' },
        { label: 'ทัศนคติต่อโลกภายนอก', value: region.attitude || '-' }
      ];

      const paragraphs = (region.lore || [])
        .map((p) => `<p class="lore-paragraph">${escapeHtml(p)}</p>`)
        .join('');

      const traits = (region.traits || [])
        .map((t) => `<span class="trait-chip">${escapeHtml(t)}</span>`)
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

        <div class="lore-section-title">ประวัติและตำนาน</div>
        ${paragraphs}

        ${
          traits
            ? `<div class="lore-section-title">เอกลักษณ์ประจำภูมิภาค</div>
               <div class="trait-list">${traits}</div>`
            : ''
        }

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
        dom.drawerBody.innerHTML = `<div class="index-empty">ยังไม่มีสถานที่ย่อยในภูมิภาคนี้</div>`;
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
          <div class="meta-label">ภูมิภาคต้นสังกัด</div>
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

    // Footer navigation across sub-locations of this region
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

    REGIONS.forEach((region) => {
      const regionMatch =
        !q ||
        region.name.toLowerCase().includes(q) ||
        (region.nameTh || '').toLowerCase().includes(q) ||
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
          <div class="index-item-sub">${escapeHtml(region.nameTh)} — ${escapeHtml(region.tagline)}</div>
        </span>
        <span class="index-item-count">${(region.subLocations || []).length}</span>
      `;
      item.addEventListener('click', () => {
        selectRegion(region.id, true);
        if (window.innerWidth < 900) toggleIndexPanel(false);
      });
      dom.indexList.appendChild(item);

      // Show matching sub-locations indented under the region when searching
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
      dom.indexList.innerHTML = `<div class="index-empty">ไม่พบภูมิภาคหรือสถานที่ที่ตรงกับ "${escapeHtml(query)}"</div>`;
    }
  }

  // ------------------------------------------------------------------------
  // Tooltip & Toast
  // ------------------------------------------------------------------------
  function showTooltip(type, title, desc, event) {
    if (state.isDragging || state.pinMode) return;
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
  // Coordinate Picker Mode (Developer / Customization Helper)
  // ------------------------------------------------------------------------
  function togglePinMode(forceState) {
    state.pinMode = typeof forceState === 'boolean' ? forceState : !state.pinMode;
    dom.viewport.classList.toggle('is-pin-mode', state.pinMode);
    dom.btnPinMode.classList.toggle('is-active', state.pinMode);
    dom.btnPinMode.setAttribute('aria-pressed', String(state.pinMode));
    dom.coordBanner.hidden = !state.pinMode;
    if (state.pinMode) {
      hideTooltip();
      showToast('เปิดโหมดหาพิกัดแล้ว — คลิกบนแผนที่เพื่อคัดลอกค่า x, y');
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
  // Synthesized Ambient Sound (Web Audio API — zero external assets)
  // ------------------------------------------------------------------------
  function toggleAudio() {
    if (!state.audioOn) {
      try {
        if (!state.audioCtx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          const ctx = new AudioCtx();

          // Soft filtered brown/pink-ish wind noise + deep harmonic drone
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
          osc.frequency.value = 73.42; // D2 atmospheric drone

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

        if (state.audioCtx.state === 'suspended') {
          state.audioCtx.resume();
        }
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
    // Mouse Drag Pan
    dom.viewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('.map-controls, .coord-banner')) return;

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
      if (!state.isDragging) return;
      state.isDragging = false;
      dom.viewport.classList.remove('is-dragging');

      // Handle coordinate picker click
      if (state.pinMode && !state.dragMoved && e.target.closest('#map-viewport') && !e.target.closest('.coord-banner, .map-controls')) {
        const pt = clientToMapPercent(e.clientX, e.clientY);
        const snippet = `x: ${pt.x}, y: ${pt.y}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(snippet).catch(() => {});
        }
        showToast(`คัดลอกพิกัดแล้ว: ${snippet}`);
      }
    });

    // Wheel Zoom toward cursor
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
          const factor = targetScale / state.scale;
          zoomAtScreenPoint(factor, midX, midY);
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
      } else if (state.selectedRegionId) {
        openDrawer();
      } else if (REGIONS.length > 0) {
        selectRegion(REGIONS[0].id, true);
      }
    });

    dom.btnPinMode.addEventListener('click', () => togglePinMode());
    dom.btnExitPinMode.addEventListener('click', () => togglePinMode(false));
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
    dom.regionSearch.addEventListener('input', (e) => {
      renderIndexList(e.target.value);
    });

    // Bottom-right Zoom & Pin Controls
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
      if (state.selectedRegionId) {
        selectRegion(state.selectedRegionId, true);
      }
    });

    dom.btnFocusCurrent.addEventListener('click', () => {
      const region = REGIONS.find((r) => r.id === state.selectedRegionId);
      if (!region) return;
      if (state.selectedSubId) {
        const sub = (region.subLocations || []).find((s) => s.id === state.selectedSubId);
        if (sub) flyToPercent(sub.x, sub.y, 2.7);
      } else {
        flyToPercent(region.x, region.y, region.focusZoom || 2.0);
      }
    });

    dom.drawerTabs.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.drawer-tab');
      if (!tabBtn) return;
      state.activeTab = tabBtn.dataset.tab;
      updateDrawerTabButtons();
      const region = REGIONS.find((r) => r.id === state.selectedRegionId);
      if (region) renderRegionTabContent(region);
    });

    dom.btnPrevItem.addEventListener('click', () => navigateDrawer(-1));
    dom.btnNextItem.addEventListener('click', () => navigateDrawer(1));

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        if (!dom.helpModal.hidden) {
          dom.helpModal.hidden = true;
        } else if (state.pinMode) {
          togglePinMode(false);
        } else if (state.drawerOpen) {
          closeDrawer();
        } else if (state.indexOpen) {
          toggleIndexPanel(false);
        }
      } else if (e.key === '+' || e.key === '=') {
        const rect = dom.viewport.getBoundingClientRect();
        zoomAtScreenPoint(1.25, rect.left + rect.width / 2, rect.top + rect.height / 2);
      } else if (e.key === '-' || e.key === '_') {
        const rect = dom.viewport.getBoundingClientRect();
        zoomAtScreenPoint(0.8, rect.left + rect.width / 2, rect.top + rect.height / 2);
      } else if (e.key === '0') {
        fitMapToViewport(true);
      } else if (e.key.toLowerCase() === 'c') {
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
    if (!state.selectedRegionId) return;
    const rIdx = REGIONS.findIndex((r) => r.id === state.selectedRegionId);
    if (rIdx < 0) return;

    if (state.selectedSubId) {
      const subs = REGIONS[rIdx].subLocations || [];
      if (!subs.length) return;
      const sIdx = subs.findIndex((s) => s.id === state.selectedSubId);
      const nextSub = subs[(sIdx + direction + subs.length) % subs.length];
      selectSubLocation(REGIONS[rIdx].id, nextSub.id, true);
    } else {
      const nextRegion = REGIONS[(rIdx + direction + REGIONS.length) % REGIONS.length];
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
