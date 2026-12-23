/**
 * V5 Application Bootstrap — Supabase-Synced Obsidian Atelier, Stealth Keyhole & Mobile Landscape Gate
 */

import { workspaceStore, applyWorkspaceTheme, filterVisibleContent } from './modules/supabase-client.js?v=30';
import { initAtelierScene, ATELIER_ROOMS } from './modules/atelier-scene.js?v=55';
import { initChromaPanels, renderLightweightSummary } from './modules/chroma-panels.js?v=35';
import { initStealthKeyholeAuth } from './modules/admin-auth.js?v=20';

function initLiveClock() {
  const clockEl = document.getElementById('atelier-live-time');
  if (!clockEl) return;

  const update = () => {
    try {
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Manila',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
      clockEl.textContent = `CEBU ${formatted} PHT`;
    } catch {
      clockEl.textContent = 'CEBU PHT';
    }
  };
  update();
  setInterval(update, 1000);
}

function isMobilePortrait() {
  const coarse = window.matchMedia('(pointer: coarse)').matches || Math.min(window.innerWidth, window.innerHeight) <= 768;
  return coarse && window.innerHeight > window.innerWidth;
}

function buildMobileGrid(container, onSelect) {
  if (!container) return;
  container.innerHTML = ATELIER_ROOMS.map(
    (room) => `
      <button type="button" class="atelier-mobile-card" data-room="${room.id}">
        <span class="atelier-mobile-card-title">${room.label}</span>
        <span class="atelier-mobile-card-obj">${room.objectName}</span>
      </button>
    `
  ).join('');

  container.addEventListener('click', (e) => {
    const card = e.target.closest('[data-room]');
    if (card) onSelect?.(card.dataset.room);
  });
}

async function bootstrap() {
  initLiveClock();
  const stealthAuth = initStealthKeyholeAuth();

  // Restore saved Dark / Light Mode toggled via the 3D dangling lamp switch
  const savedTheme = localStorage.getItem('atelier_theme_mode') === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = savedTheme;

  // Load canonical portfolio content, 3D workspace layout & approved peer reviews from Supabase
  const { content: rawContent, sceneLayout, peerReviews } = await workspaceStore.load();
  const content = filterVisibleContent(rawContent);
  applyWorkspaceTheme(sceneLayout, content);

  const landingEl = document.getElementById('atelier-landing');
  const landingStatusEl = document.getElementById('landing-status');
  const landingActionsEl = document.getElementById('landing-actions');
  const landingYesBtn = document.getElementById('landing-yes-btn');
  const landingSummaryBtn = document.getElementById('landing-summary-btn');

  const landscapeGateEl = document.getElementById('landscape-gate');
  const landscapeSummaryBtn = document.getElementById('landscape-summary-btn');
  const landscapeBackBtn = document.getElementById('landscape-back-btn');

  const summaryOverlayEl = document.getElementById('summary-overlay');
  const summaryContentEl = document.getElementById('summary-content');
  const summaryBackBtn = document.getElementById('summary-back-btn');
  const summaryEnter3dBtn = document.getElementById('summary-enter-3d-btn');

  const stageEl = document.getElementById('atelier-stage');
  const topbarEl = document.getElementById('atelier-topbar');
  const canvasHost = document.getElementById('atelier-canvas-host');
  const pinsLayer = document.getElementById('atelier-pins-layer');
  const orbPromptEl = document.getElementById('orb-contact-prompt');
  const mobileCardsEl = document.getElementById('atelier-mobile-cards');
  const leftPanelEl = document.getElementById('atelier-focus-left');
  const rightPanelEl = document.getElementById('atelier-focus-right');
  const bookBarEl = document.getElementById('book-flip-bar');
  const penPanelEl = document.getElementById('pen-carousel-panel');
  const globalBackBtn = document.getElementById('atelier-global-back');
  const detailOverlayEl = document.getElementById('chroma-overlay');
  const homeLink = document.getElementById('atelier-home-link');
  const sayHiBtn = document.getElementById('atelier-say-hi-btn');
  const keyholeBtn = document.getElementById('landing-keyhole-btn');

  const syncOrbEmail = (c) => {
    if (orbPromptEl && c?.contact?.email) orbPromptEl.href = c.contact.email;
  };
  syncOrbEmail(content);

  if (summaryContentEl) {
    summaryContentEl.innerHTML = renderLightweightSummary(content);
  }

  let atelier = null;
  let inAtelierMode = false;

  const panels = initChromaPanels({
    portfolioData: content,
    peerReviews,
    leftPanelEl,
    rightPanelEl,
    bookBarEl,
    penPanelEl,
    globalBackBtn,
    detailOverlayEl,
    onFocusOpen: () => {
      topbarEl?.classList.add('is-receded');
      keyholeBtn?.classList.add('is-behind-panel');
    },
    onFocusClose: () => {
      document.body.classList.remove('is-pen-carousel-open');
      topbarEl?.classList.remove('is-receded');
      keyholeBtn?.classList.remove('is-behind-panel');
      stopDevTour?.({ closePanel: true, resetIdx: true });
      atelier?.resetCamera();
    },
    onDetailOpen: () => {
      stageEl?.classList.add('is-detail-open');
      setTimeout(() => { if (panels?.isDetailOpen()) atelier?.pause(); }, 420);
    },
    onDetailClose: () => {
      stageEl?.classList.remove('is-detail-open');
      if (!isMobilePortrait()) atelier?.resume();
    },
    onProjectHover: (project) => atelier?.previewProject(project),
    onAchievementHover: (ach) => atelier?.previewAchievement(ach),
    onCertificationHover: (cert) => atelier?.previewCertification(cert),
    onToolHover: (toolName) => atelier?.hoverDrawerTool?.(toolName),
    onBookFlip: (left, right, dir, instant) => atelier?.setBookSpread(left, right, dir, instant),
    onClipboardFlip: (exp, idx, total, instant) => atelier?.setClipboardPage(exp, idx, total, instant),
    onSwapCard: () => atelier?.swapIdentityCard(),
    onCreativeSlide: (idx) => atelier?.setCreativeSlide(idx),
    onPeerReviewSelect: (rev, idx, total, instant) => atelier?.setPeerReviewNote?.(rev, idx, total, instant),
    onSubmitPeerReview: (payload) => workspaceStore.submitPeerReview(payload),
    onGaeoMood: (mood) => atelier?.setGaeoMood?.(mood)
  });

  const focusObject = (roomId) => {
    if (panels?.isDetailOpen()) panels.closeDetail(false);
    if (atelier) atelier.focusRoom(roomId);
    else panels?.openFocus(roomId);
  };

  buildMobileGrid(mobileCardsEl, (roomId) => panels?.openFocus(roomId));

  // Enforce landscape gate smoothly on mobile portrait while inside Atelier
  const evaluateOrientationGate = () => {
    if (!inAtelierMode) {
      landscapeGateEl?.classList.remove('is-visible');
      return;
    }
    if (isMobilePortrait()) {
      landscapeGateEl?.classList.add('is-visible');
      atelier?.pause();
    } else {
      landscapeGateEl?.classList.remove('is-visible');
      if (!panels?.isDetailOpen()) {
        atelier?.resize();
        atelier?.resume();
      }
    }
  };

  window.addEventListener('resize', evaluateOrientationGate);
  window.addEventListener('orientationchange', () => setTimeout(evaluateOrientationGate, 120));

  atelier = initAtelierScene({
    hostEl: canvasHost,
    pinsLayerEl: pinsLayer,
    orbPromptEl: orbPromptEl,
    portfolioData: content,
    sceneLayout: sceneLayout,
    initialTheme: savedTheme,
    mode: 'render',
    onSelectRoom: (roomId) => {
      document.body.classList.toggle('is-pen-carousel-open', roomId === 'creative');
      const mIdx = DEV_TOUR_ORDER.findIndex((x) => x.id === roomId);
      if (mIdx >= 0) {
        devTourIdx = mIdx;
        if (devTourOpen) syncDevTourUI();
      }
      setTimeout(() => panels?.openFocus(roomId), 260);
    },
    onCardSwap: (topCardIdx) => panels?.refreshIdentityCard(topCardIdx),
    onCreativeIndexChange: (idx) => panels?.syncCreativeIndex(idx),
    onSafeClick: () => stealthAuth?.openModal(),
    onThemeChange: (nextTheme) => {
      document.documentElement.dataset.theme = nextTheme;
      try { localStorage.setItem('atelier_theme_mode', nextTheme); } catch {}
    },
    onReady: () => {
      if (landingStatusEl) landingStatusEl.textContent = 'ATELIER READY';
      landingActionsEl?.classList.add('is-ready');
      if (!inAtelierMode) {
        setTimeout(() => { if (!inAtelierMode) atelier?.pause(); }, 120);
      }
    }
  });

  // Keep Peer Reviews sticky note on clean "Peer Reviews" cover until the Peer Reviews section is opened!

  // Live Supabase Realtime + Cross-Tab Studio Sync
  workspaceStore.connectRealtime();
  workspaceStore.subscribe(({ content: rawNextContent, sceneLayout: nextLayout, peerReviews: nextReviews }, ev) => {
    const nextContent = filterVisibleContent(rawNextContent);
    applyWorkspaceTheme(nextLayout, nextContent);
    syncOrbEmail(nextContent);
    if (summaryContentEl) summaryContentEl.innerHTML = renderLightweightSummary(nextContent);
    panels?.updateData(nextContent);
    panels?.updatePeerReviews?.(nextReviews);
    atelier?.updatePortfolioData(nextContent);
    atelier?.applySceneLayout(nextLayout);
    if ((ev?.type === 'PEER_REVIEWS_UPDATED' || ev?.type === 'REMOTE_SYNC') && panels?.getActiveRoom?.() === 'reviews') {
      atelier?.setPeerReviewNote?.(nextReviews?.[0] || null, 0, nextReviews?.length || 0, true);
    }
  });

  // =========================================================================
  // Guided Atelier Navigator (Bottom Dock · Upward Expand · Icons + Captions · Pixel-Cube Trail!)
  // =========================================================================
  const DEV_NAV_ICONS = {
    monograph: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    about: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2.2"/><path d="M15 9h3"/><path d="M15 13h3"/><path d="M6.5 16c.8-1.5 2-2.2 3.5-2.2s2.7.7 3.5 2.2"/></svg>',
    projects: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
    experience: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>',
    achievements: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    certifications: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    stack: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    reviews: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    creative: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>',
    contact: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/><path d="M12 8l4 4-4 4"/></svg>',
    coffee: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/></svg>'
  };

  const DEV_TOUR_ORDER = [
    { id: 'monograph', label: 'Portfolio Book', caption: 'Overview & Monograph', accent: '#e6dfd5', hint: 'Use left & right arrows to flip book spreads.' },
    { id: 'about', label: 'Identity', caption: 'Profile & Bio Cards', accent: '#93c5fd', hint: 'Click the floating cards or swap to cycle bio.' },
    { id: 'projects', label: 'Projects', caption: 'Engineering Builds', accent: '#818cf8', hint: 'Hover a project to preview · click for details.' },
    { id: 'experience', label: 'Experience', caption: 'Roles & Leadership', accent: '#7dd3c8', hint: 'Flip clipboard pages with arrows or list items.' },
    { id: 'achievements', label: 'Honors & Awards', caption: 'Wins & Distinctions', accent: '#e6c78b', hint: 'Hover to preview plaque · click for full story.' },
    { id: 'certifications', label: 'Certifications', caption: 'Verified Credentials', accent: '#6ee7b7', hint: 'Hover a credential to preview on the stand.' },
    { id: 'stack', label: 'Tech Stack', caption: 'Languages & Cloud', accent: '#7dd3fc', hint: 'Hover any tool card to float and inspect it.' },
    { id: 'reviews', label: 'Peer Reviews', caption: 'Verified Sticky Notes', accent: '#f6d38b', hint: 'Click notes to flip, or tap + Add Review.' },
    { id: 'contact', label: 'Contact', caption: 'Direct Channels', accent: '#f0abcb', hint: 'Click the floating orb to send an email.' },
    { id: 'coffee', label: 'Buy Me a Coffee', caption: 'Support Studio', accent: '#d6a77a', hint: 'Click the support button to fuel late builds.' }
  ];

  const PLAY_ICON_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="7,5 19,12 7,19"/></svg>';
  const STOP_ICON_SVG = '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>';

  const devTourPanelEl = document.getElementById('dev-tour-panel');
  const devTourListEl = document.getElementById('dev-tour-list');
  const devTourCounterEl = document.getElementById('dev-tour-counter');
  const devTourTitleEl = document.getElementById('dev-tour-title');
  const devTourCaptionEl = document.getElementById('dev-tour-caption');
  const devTourIconEl = document.getElementById('dev-tour-icon');
  const devTourTriggerEl = document.getElementById('dev-tour-trigger');
  const devTourPrevEl = document.getElementById('dev-tour-prev');
  const devTourNextEl = document.getElementById('dev-tour-next');
  const devTourHintTextEl = document.getElementById('dev-tour-hint-text');
  const devTourPlayBtn = document.getElementById('dev-tour-play-btn');
  const devTourExitBtn = document.getElementById('dev-tour-exit-btn');
  const devCornerSummaryBtn = document.getElementById('dev-corner-summary-btn');
  const devInterstitialEl = document.getElementById('dev-tour-interstitial');
  const devInterstitialKicker = document.getElementById('dev-tour-interstitial-kicker');
  const devInterstitialPhrase = document.getElementById('dev-tour-interstitial-phrase');
  let isDevInterstitialRunning = false;

  const playDevTourInterstitial = (phrase, kicker, onMidpoint) => {
    if (!devInterstitialEl || !window.gsap) {
      onMidpoint?.();
      return;
    }
    if (isDevInterstitialRunning) return;
    isDevInterstitialRunning = true;
    const inner = devInterstitialEl.querySelector('.tour-interstitial-inner');
    if (devInterstitialKicker) devInterstitialKicker.textContent = kicker || '';
    if (devInterstitialPhrase) devInterstitialPhrase.textContent = phrase || '';
    devInterstitialEl.classList.add('is-visible');
    devInterstitialEl.setAttribute('aria-hidden', 'false');

    const gsap = window.gsap;
    gsap.killTweensOf([devInterstitialEl, inner]);
    const tl = gsap.timeline({
      onComplete: () => {
        devInterstitialEl.classList.remove('is-visible');
        devInterstitialEl.setAttribute('aria-hidden', 'true');
        isDevInterstitialRunning = false;
      }
    });
    tl.fromTo(devInterstitialEl, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power2.out' }, 0)
      .fromTo(inner, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.36, ease: 'power3.out' }, 0.06)
      .add(() => { onMidpoint?.(); }, 0.42)
      .to(inner, { opacity: 0, y: -10, duration: 0.32, ease: 'power2.in' }, 1.04)
      .to(devInterstitialEl, { opacity: 0, duration: 0.38, ease: 'power2.inOut' }, 1.12);
  };

  let devTourOpen = false;
  let devTourIdx = 0;

  // Pixel / Cube brick move & trail burst on Dev navigation interactions
  const spawnDevCubeTrail = (originEl, dir = 1, accent = '#93c5fd') => {
    if (!originEl || !window.gsap) return;
    originEl.classList.remove('is-cube-pulse');
    void originEl.offsetWidth;
    originEl.classList.add('is-cube-pulse');
    setTimeout(() => originEl.classList.remove('is-cube-pulse'), 660);

    const rect = originEl.getBoundingClientRect();
    const ox = rect.left + rect.width * 0.5;
    const oy = rect.top + rect.height * 0.5;
    for (let i = 0; i < 6; i++) {
      const b = document.createElement('span');
      b.className = 'dev-trail-brick';
      b.style.setProperty('--brick-color', accent);
      b.style.left = `${ox + (Math.random() - 0.5) * 14}px`;
      b.style.top = `${oy + (Math.random() - 0.5) * 12}px`;
      document.body.appendChild(b);
      window.gsap.fromTo(
        b,
        { opacity: 0.95, scale: 1.15, x: 0, y: 0 },
        {
          opacity: 0,
          scale: 0.25,
          x: dir * (22 + i * 10 + Math.random() * 14),
          y: (Math.random() - 0.5) * 26 - 8,
          duration: 0.42 + i * 0.05,
          ease: 'steps(6)',
          onComplete: () => b.remove()
        }
      );
    }
  };

  const setDevDropdownExpanded = (expanded) => {
    devTourPanelEl?.classList.toggle('is-expanded', !!expanded);
    devTourTriggerEl?.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  };

  const syncDevTourUI = () => {
    const item = DEV_TOUR_ORDER[devTourIdx] || DEV_TOUR_ORDER[0];
    document.body.classList.toggle('is-tour-active', devTourOpen);
    if (devTourPlayBtn) {
      devTourPlayBtn.innerHTML = `${PLAY_ICON_SVG}<span>Navigate</span>`;
      devTourPlayBtn.classList.toggle('is-playing', devTourOpen);
      devTourPlayBtn.setAttribute('aria-label', 'Navigate Atelier');
      devTourPlayBtn.setAttribute('title', 'Navigate Atelier');
    }
    if (devTourCounterEl) {
      devTourCounterEl.textContent = `${String(devTourIdx + 1).padStart(2, '0')}/${String(DEV_TOUR_ORDER.length).padStart(2, '0')}`;
    }
    if (devTourTitleEl && item) devTourTitleEl.textContent = item.label;
    if (devTourCaptionEl && item) devTourCaptionEl.textContent = item.caption;
    if (devTourIconEl && item) {
      devTourIconEl.innerHTML = DEV_NAV_ICONS[item.id] || '';
      devTourIconEl.style.color = item.accent;
    }
    if (devTourHintTextEl && item) devTourHintTextEl.textContent = item.hint;
    devTourPanelEl?.classList.toggle('is-open', devTourOpen);
    devTourPanelEl?.setAttribute('aria-hidden', devTourOpen ? 'false' : 'true');
    if (!devTourOpen) setDevDropdownExpanded(false);

    if (devTourListEl) {
      devTourListEl.querySelectorAll('.tour-item-btn').forEach((btn, i) => {
        btn.classList.toggle('is-active', devTourOpen && i === devTourIdx);
      });
    }
  };

  function stopDevTour({ closePanel = false, resetIdx = false } = {}) {
    if (closePanel) devTourOpen = false;
    if (resetIdx) devTourIdx = 0;
    setDevDropdownExpanded(false);
    syncDevTourUI();
  }

  const jumpDevTourSection = (idx, dir = 1, srcEl = devTourTriggerEl) => {
    const total = DEV_TOUR_ORDER.length;
    devTourIdx = ((idx % total) + total) % total;
    devTourOpen = true;
    setDevDropdownExpanded(false);
    syncDevTourUI();
    spawnDevCubeTrail(srcEl, dir, DEV_TOUR_ORDER[devTourIdx].accent);
    focusObject(DEV_TOUR_ORDER[devTourIdx].id);
  };

  if (devTourListEl) {
    devTourListEl.innerHTML = DEV_TOUR_ORDER.map((item, i) => `
      <button type="button" class="tour-item-btn" data-tour-idx="${i}" style="--tour-accent:${item.accent}">
        <span class="tour-item-icon" aria-hidden="true">${DEV_NAV_ICONS[item.id] || ''}</span>
        <span class="tour-item-copy">
          <span class="tour-item-label">${item.label}</span>
          <span class="tour-item-cap">${item.caption}</span>
        </span>
        <span class="tour-item-idx">${String(i + 1).padStart(2, '0')}</span>
      </button>
    `).join('');

    devTourListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tour-idx]');
      if (!btn) return;
      const picked = parseInt(btn.dataset.tourIdx, 10);
      if (Number.isNaN(picked) || !DEV_TOUR_ORDER[picked]) return;
      jumpDevTourSection(picked, picked >= devTourIdx ? 1 : -1, devTourTriggerEl);
    });
  }

  devTourTriggerEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    const next = !devTourPanelEl?.classList.contains('is-expanded');
    setDevDropdownExpanded(next);
    if (next) spawnDevCubeTrail(devTourTriggerEl, 0, DEV_TOUR_ORDER[devTourIdx]?.accent);
  });

  devTourPrevEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    jumpDevTourSection(devTourIdx - 1, -1, devTourPrevEl);
  });

  devTourNextEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    jumpDevTourSection(devTourIdx + 1, 1, devTourNextEl);
  });

  document.addEventListener('click', (e) => {
    if (devTourOpen && devTourPanelEl?.classList.contains('is-expanded') && !devTourPanelEl.contains(e.target)) {
      setDevDropdownExpanded(false);
    }
  });

  devTourPlayBtn?.addEventListener('click', () => {
    if (devTourOpen || isDevInterstitialRunning) return;
    playDevTourInterstitial('Navigating the atelier…', 'GUIDED WALKTHROUGH', () => {
      const curRoom = panels?.getActiveRoom?.();
      if (!curRoom) {
        jumpDevTourSection(0);
      } else {
        const match = DEV_TOUR_ORDER.findIndex((x) => x.id === curRoom);
        devTourIdx = match >= 0 ? match : 0;
        devTourOpen = true;
        syncDevTourUI();
      }
    });
  });

  devTourExitBtn?.addEventListener('click', () => {
    if (!devTourOpen || isDevInterstitialRunning) return;
    playDevTourInterstitial('Stepping back to the desk…', 'FREE EXPLORATION', () => {
      stopDevTour({ closePanel: true, resetIdx: false });
      if (panels?.isDetailOpen()) panels.closeDetail();
      if (panels?.isFocusOpen()) panels.closeFocus();
    });
  });

  devCornerSummaryBtn?.addEventListener('click', () => {
    if (devTourOpen) stopDevTour({ closePanel: true, resetIdx: false });
    openSummary();
  });

  // =========================================================================
  // Landing Quote -> Particle Scatter/Clump Shrink into Play Button -> Glide to Corner!
  // =========================================================================
  let isLandingMorphing = false;

  const enter3DAtelierInstant = (autoAudio = true) => {
    inAtelierMode = true;
    summaryOverlayEl?.classList.remove('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'true');
    landingEl?.classList.remove('is-morphing');
    landingEl?.classList.add('is-dismissed');
    evaluateOrientationGate();
    if (autoAudio) atelier?.ensureAudioPlaying?.();
  };

  const runDevParticleClumpMorph = () => {
    if (isLandingMorphing) return;
    if (isMobilePortrait() || !window.gsap || !landingEl) {
      enter3DAtelierInstant(true);
      return;
    }
    // Start studio music immediately inside the user's "Yes" click gesture!
    atelier?.ensureAudioPlaying?.();
    isLandingMorphing = true;
    const gsap = window.gsap;
    const innerEl = document.getElementById('dev-landing-inner');
    const quoteEl = document.getElementById('dev-landing-quote');
    const backdropEl = document.getElementById('dev-landing-backdrop');
    const canvas = document.getElementById('dev-morph-canvas');
    const morphBtn = document.getElementById('dev-morph-btn');
    const morphSvg = morphBtn?.querySelector('svg');
    const morphLabel = morphBtn?.querySelector('.landing-morph-label');

    // Start rendering the 3D Atelier immediately underneath the opaque landing backdrop!
    inAtelierMode = true;
    summaryOverlayEl?.classList.remove('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'true');
    evaluateOrientationGate();
    landingEl.classList.add('is-morphing');

    // Hide the real Play button briefly until our morphed button glides right into its slot
    if (devTourPlayBtn) devTourPlayBtn.style.opacity = '0';

    // Setup high-DPI crisp pixel-cube particle assembly canvas (Zero AI blur/glow!)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cx = W * 0.5;
    const cy = H * 0.5;
    const maxR = Math.hypot(cx, cy) * 1.12;
    const isLight = document.documentElement.dataset.theme === 'light';
    if (backdropEl) {
      backdropEl.style.opacity = '1';
      backdropEl.style.clipPath = `circle(${maxR.toFixed(1)}px at 50% 50%)`;
    }

    let pRaf = null;
    const cubes = [];
    const trailCubes = [];
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = W < 820 ? 84 : 132;
      const palette = isLight
        ? ['#0f172a', '#334155', '#64748b', '#1e293b']
        : ['#ffffff', '#dce3ef', '#94a3b8', '#cbd5e1'];
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
        const dist = 64 + Math.random() * maxR * 0.85;
        cubes.push({
          sx: cx + Math.cos(ang) * dist,
          sy: cy + Math.sin(ang) * dist,
          tx: cx + (Math.random() - 0.5) * 28,
          ty: cy + (Math.random() - 0.5) * 24,
          size: [3, 4, 5, 6][i % 4],
          color: palette[i % palette.length],
          delay: (i % 12) * 0.024,
          alpha: 0.45 + Math.random() * 0.55
        });
      }
    }

    const anim = { clipR: maxR, clump: 0, pAlpha: 0, glideT: 0, trailOn: 0 };
    const targetRect = devTourPlayBtn?.getBoundingClientRect();
    const targetDx = targetRect ? (targetRect.left + targetRect.width * 0.5 - cx) : (W * 0.5 - 64);
    const targetDy = targetRect ? (targetRect.top + targetRect.height * 0.5 - cy) : (H * 0.5 - 43);

    let lastTrailEmit = 0;
    const renderCubesFrame = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, W, H);

      // 1. Crisp square architectural cubes snapping inward on 4px quantized grid into the button core!
      if (anim.pAlpha > 0.005) {
        for (let i = 0; i < cubes.length; i++) {
          const cb = cubes[i];
          const localP = Math.max(0, Math.min(1, (anim.clump - cb.delay) / Math.max(0.18, 1 - cb.delay)));
          const eased = 1 - Math.pow(1 - localP, 3);
          const x = Math.round((cb.sx + (cb.tx - cb.sx) * eased) / 3) * 3;
          const y = Math.round((cb.sy + (cb.ty - cb.sy) * eased) / 3) * 3;
          const sz = Math.max(2, Math.round(cb.size * (1.1 - eased * 0.25)));
          ctx.globalAlpha = cb.alpha * anim.pAlpha * (1 - localP * 0.35);
          ctx.fillStyle = cb.color;
          ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
        }
      }

      // 2. Stepped pixel-cube trail behind the gliding [ ▶ Navigate ] pill
      const now = performance.now();
      if (anim.trailOn > 0.5 && now - lastTrailEmit > 28) {
        lastTrailEmit = now;
        const bx = cx + targetDx * anim.glideT;
        const by = cy + targetDy * anim.glideT;
        for (let k = 0; k < 2; k++) {
          trailCubes.push({
            x: Math.round((bx + (Math.random() - 0.5) * 36) / 4) * 4,
            y: Math.round((by + (Math.random() - 0.5) * 20) / 4) * 4,
            vx: -targetDx * 0.0022 + (Math.random() - 0.5) * 1.1,
            vy: -targetDy * 0.0022 + (Math.random() - 0.5) * 1.1,
            sz: Math.random() > 0.5 ? 5 : 4,
            life: 1
          });
        }
      }
      for (let i = trailCubes.length - 1; i >= 0; i--) {
        const tc = trailCubes[i];
        tc.x += tc.vx;
        tc.y += tc.vy;
        tc.life -= 0.065;
        if (tc.life <= 0) { trailCubes.splice(i, 1); continue; }
        ctx.globalAlpha = tc.life * 0.85;
        ctx.fillStyle = isLight ? '#0f172a' : '#dce3ef';
        const qx = Math.round(tc.x / 3) * 3;
        const qy = Math.round(tc.y / 3) * 3;
        ctx.fillRect(qx, qy, tc.sz, tc.sz);
      }
      ctx.globalAlpha = 1;
    };

    const drawParticles = () => {
      renderCubesFrame();
      pRaf = requestAnimationFrame(drawParticles);
    };

    const tl = gsap.timeline({
      onComplete: () => {
        if (pRaf) cancelAnimationFrame(pRaf);
        ctx?.clearRect(0, 0, W, H);
        if (devTourPlayBtn) {
          devTourPlayBtn.style.opacity = '';
          devTourPlayBtn.classList.add('is-intro-arrived');
          setTimeout(() => devTourPlayBtn.classList.remove('is-intro-arrived'), 450);
        }
        landingEl.classList.remove('is-morphing');
        landingEl.classList.add('is-dismissed');
        isLandingMorphing = false;
      }
    });

    // 1. Fade out "Get to know Ricksmer?" + actions + keyhole cleanly
    tl.to([innerEl, keyholeBtn].filter(Boolean), { opacity: 0, y: -12, duration: 0.36, ease: 'power2.in' }, 0)
      // 2. Reveal single-line Dev quote interstitial for a calm ~2.1s reading beat
      .to(quoteEl, { opacity: 1, y: '-50%', duration: 0.52, ease: 'power3.out' }, 0.34)
      // 3. Fade quote out, leaving solid obsidian backdrop (zero desk flash!)
      .to(quoteEl, { opacity: 0, y: '-58%', duration: 0.42, ease: 'power2.in' }, 2.45)
      // 4. Start crisp pixel-cube assembly synchronously before shrinking the solid backdrop down to 21px!
      .add(() => {
        renderCubesFrame();
        pRaf = requestAnimationFrame(drawParticles);
      }, 2.86)
      .to(anim, { pAlpha: 1, duration: 0.22, ease: 'power2.out' }, 2.86)
      .to(anim, {
        clipR: 21,
        clump: 1,
        duration: 1.0,
        ease: 'expo.inOut',
        onUpdate: () => {
          if (backdropEl) backdropEl.style.clipPath = `circle(${anim.clipR.toFixed(1)}px at 50% 50%)`;
        }
      }, 2.88)
      // Reveal centered silver circle strictly BEFORE clearing backdrop so it never flashes!
      .to(morphBtn, { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out' }, 3.74)
      .to(backdropEl, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 3.88)
      .to(anim, { pAlpha: 0, duration: 0.22, ease: 'steps(4)' }, 3.88)
      // 5. Crisp mechanical snap of Play icon + pill width expansion (no AI glow/pulse ring!)
      .to(morphSvg, { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(1.6)' }, 3.94)
      .to(morphBtn, { gap: 8, paddingLeft: 14, paddingRight: 18, duration: 0.3, ease: 'power3.out' }, 4.10)
      .to(morphLabel, { maxWidth: 96, opacity: 1, duration: 0.3, ease: 'power3.out' }, 4.10)
      // 6. Glide the brushed-silver [ ▶ NAVIGATE ] pill smoothly into the bottom-right corner with stepped cube trail!
      .add(() => { anim.trailOn = 1; }, 4.46)
      .to(anim, { glideT: 1, duration: 0.68, ease: 'power3.inOut' }, 4.46)
      .to(morphBtn, {
        x: targetDx,
        y: targetDy,
        duration: 0.68,
        ease: 'power3.inOut'
      }, 4.46)
      .add(() => { anim.trailOn = 0; }, 5.06)
      .to(morphBtn, { opacity: 0, duration: 0.12, ease: 'power1.out' }, 5.10);
  };

  const openSummary = () => {
    inAtelierMode = false;
    landscapeGateEl?.classList.remove('is-visible');
    atelier?.pause();
    summaryOverlayEl?.classList.add('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'false');
    if (summaryContentEl) summaryContentEl.scrollTop = 0;
  };

  landingYesBtn?.addEventListener('click', runDevParticleClumpMorph);
  summaryEnter3dBtn?.addEventListener('click', enter3DAtelierInstant);
  landingSummaryBtn?.addEventListener('click', openSummary);
  landscapeSummaryBtn?.addEventListener('click', openSummary);

  landscapeBackBtn?.addEventListener('click', () => {
    inAtelierMode = false;
    landscapeGateEl?.classList.remove('is-visible');
    landingEl?.classList.remove('is-dismissed');
    atelier?.pause();
  });

  summaryBackBtn?.addEventListener('click', () => {
    summaryOverlayEl?.classList.remove('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'true');
    if (landingEl?.classList.contains('is-dismissed')) {
      inAtelierMode = true;
      evaluateOrientationGate();
    }
  });

  homeLink?.addEventListener('click', (e) => {
    e.preventDefault();
    if (panels?.isDetailOpen()) panels.closeDetail();
    if (panels?.isFocusOpen()) panels.closeFocus();
  });

  sayHiBtn?.addEventListener('click', () => focusObject('contact'));

  // Resolve Creative Portfolio URL (localhost:4174 in local dev, or standalone Vercel production URL)
  const resolveCreativeUrl = () => {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `http://${host}:4174/?portal=door`;
    }
    const saved = workspaceStore.content?.contact?.creativePortfolio || '';
    if (saved && /^https?:\/\//.test(saved) && !saved.includes('github.com/Ricksmer')) {
      const sep = saved.includes('?') ? '&' : '?';
      return `${saved}${sep}portal=door`;
    }
    return 'https://cabatingan-creative.vercel.app/?portal=door';
  };

  // Pressing "View Creative Portfolio" on the Digital Pen swings open the flush back-wall door & enters it!
  const penPortfolioBtn = document.getElementById('pen-portfolio-btn');
  if (penPortfolioBtn) {
    penPortfolioBtn.removeAttribute('target');
    penPortfolioBtn.addEventListener('click', (e) => {
      e.preventDefault();
      stopDevTour({ closePanel: true, resetIdx: true });
      if (panels?.isDetailOpen()) panels.closeDetail(false);
      if (panels?.isFocusOpen()) {
        // Close panels cleanly without snapping camera back to overview
        leftPanelEl?.classList.remove('is-open', 'is-half-screen', 'is-compact-stack');
        rightPanelEl?.classList.remove('is-open', 'is-wide-single', 'is-compact-stack');
        bookBarEl?.classList.remove('is-open');
        penPanelEl?.classList.remove('is-open');
        globalBackBtn?.classList.remove('is-visible');
      }
      const targetUrl = resolveCreativeUrl();
      let veil = document.getElementById('dev-portal-veil');
      if (!veil) {
        veil = document.createElement('div');
        veil.id = 'dev-portal-veil';
        veil.style.cssText = 'position:fixed;inset:0;z-index:99;background:#f4efe8;opacity:0;pointer-events:none;transition:opacity 0.95s cubic-bezier(0.22,1,0.36,1);';
        document.body.appendChild(veil);
      }
      if (atelier?.openCreativeDoorPortal) {
        atelier.openCreativeDoorPortal(() => {
          veil.style.opacity = '1';
          setTimeout(() => { window.location.href = targetUrl; }, 920);
        });
      } else {
        window.location.href = targetUrl;
      }
    });
  }

  // Seamless zero-flash walk-in arrival when returning from Creative Studio through the doorway (?portal=door)
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('portal') === 'door' || document.documentElement.classList.contains('is-portal-entry')) {
    history.replaceState(null, '', window.location.pathname);
    enter3DAtelierInstant(false);
    // Start studio audio cleanly on first gesture after doorway arrival (browser autoplay policy)
    window.addEventListener('pointerdown', () => atelier?.ensureAudioPlaying?.(), { once: true });
    atelier?.playDoorArrival?.();
    const entryVeil = document.getElementById('portal-entry-veil');
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (entryVeil) {
          entryVeil.classList.add('is-fading');
          setTimeout(() => {
            entryVeil.style.display = 'none';
            document.documentElement.classList.remove('is-portal-entry');
          }, 1050);
        } else {
          document.documentElement.classList.remove('is-portal-entry');
        }
      }, 160);
    });
  }

  // Always clear stale room hash on reload so returning to the Atelier never leaves old panels open!
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
