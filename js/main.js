/**
 * V5 Application Bootstrap — Supabase-Synced Obsidian Atelier, Stealth Keyhole & Mobile Landscape Gate
 */

import { workspaceStore, applyWorkspaceTheme } from './modules/supabase-client.js?v=28';
import { initAtelierScene, ATELIER_ROOMS } from './modules/atelier-scene.js?v=45';
import { initChromaPanels, renderLightweightSummary } from './modules/chroma-panels.js?v=32';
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
  const { content, sceneLayout, peerReviews } = await workspaceStore.load();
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
    onSelectRoom: (roomId) => setTimeout(() => panels?.openFocus(roomId), 260),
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

  // Populate initial 3D Peer Reviews sticky note with top approved endorsement
  if (peerReviews?.length) {
    atelier?.setPeerReviewNote?.(peerReviews[0], 0, peerReviews.length, true);
  }

  // Live Supabase Realtime + Cross-Tab Studio Sync
  workspaceStore.connectRealtime();
  workspaceStore.subscribe(({ content: nextContent, sceneLayout: nextLayout, peerReviews: nextReviews }, ev) => {
    applyWorkspaceTheme(nextLayout, nextContent);
    syncOrbEmail(nextContent);
    if (summaryContentEl) summaryContentEl.innerHTML = renderLightweightSummary(nextContent);
    panels?.updateData(nextContent);
    panels?.updatePeerReviews?.(nextReviews);
    atelier?.updatePortfolioData(nextContent);
    atelier?.applySceneLayout(nextLayout);
    if (ev?.type === 'PEER_REVIEWS_UPDATED' || ev?.type === 'REMOTE_SYNC') {
      atelier?.setPeerReviewNote?.(nextReviews?.[0] || null, 0, nextReviews?.length || 0, true);
    }
  });

  // =========================================================================
  // Guided Atelier Auto-Tour (Play / Stop / Resume + Left Section Picker)
  // =========================================================================
  const DEV_TOUR_ORDER = [
    { id: 'monograph', label: 'Portfolio Book' },
    { id: 'about', label: 'Identity' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'achievements', label: 'Honors & Awards' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'stack', label: 'Tech Stack' },
    { id: 'reviews', label: 'Peer Reviews' },
    { id: 'creative', label: 'Creative Works' },
    { id: 'contact', label: 'Contact' },
    { id: 'coffee', label: 'Buy Me a Coffee' }
  ];

  const devTourPanelEl = document.getElementById('dev-tour-panel');
  const devTourListEl = document.getElementById('dev-tour-list');
  const devTourPlayBtn = document.getElementById('dev-tour-play-btn');
  const devCornerSummaryBtn = document.getElementById('dev-corner-summary-btn');

  let devTourOpen = false;
  let devTourPlaying = false;
  let devTourIdx = 0;
  let devTourToken = 0;
  let devTourTimers = [];

  const clearDevTourTimers = () => {
    devTourTimers.forEach((id) => clearTimeout(id));
    devTourTimers = [];
  };

  const syncDevTourUI = () => {
    const playSvg = devTourPlayBtn?.querySelector('.icon-play');
    const stopSvg = devTourPlayBtn?.querySelector('.icon-stop');
    if (playSvg) playSvg.hidden = devTourPlaying;
    if (stopSvg) stopSvg.hidden = !devTourPlaying;
    devTourPlayBtn?.classList.toggle('is-playing', devTourPlaying);
    devTourPlayBtn?.setAttribute('aria-label', devTourPlaying ? 'Stop Guided Tour' : 'Play Guided Tour');
    devTourPlayBtn?.setAttribute('title', devTourPlaying ? 'Stop Guided Tour' : 'Play Guided Tour');

    devTourPanelEl?.classList.toggle('is-open', devTourOpen);
    devTourPanelEl?.setAttribute('aria-hidden', devTourOpen ? 'false' : 'true');
    document.body.classList.toggle('is-tour-open', devTourOpen);

    if (devTourListEl) {
      devTourListEl.querySelectorAll('.tour-item-btn').forEach((btn, i) => {
        btn.classList.toggle('is-active', devTourOpen && i === devTourIdx);
      });
    }
  };

  function stopDevTour({ closePanel = false, resetIdx = false } = {}) {
    devTourToken++;
    clearDevTourTimers();
    devTourPlaying = false;
    if (closePanel) devTourOpen = false;
    if (resetIdx) devTourIdx = 0;
    syncDevTourUI();
  }

  const scheduleDevStep = (ms, token, fn) => {
    const tid = setTimeout(() => {
      if (token !== devTourToken || !devTourPlaying) return;
      fn();
    }, ms);
    devTourTimers.push(tid);
  };

  const runDevTourAt = (idx) => {
    if (!devTourPlaying) return;
    if (idx >= DEV_TOUR_ORDER.length) {
      stopDevTour({ closePanel: true, resetIdx: true });
      if (panels?.isFocusOpen()) panels.closeFocus();
      return;
    }

    const token = ++devTourToken;
    clearDevTourTimers();
    devTourIdx = idx;
    devTourOpen = true;
    syncDevTourUI();

    const step = DEV_TOUR_ORDER[idx];
    const live = workspaceStore.content || content;
    const liveRevs = workspaceStore.peerReviews || peerReviews || [];
    if (panels?.getActiveRoom?.() !== step.id) {
      focusObject(step.id);
    }

    const next = () => runDevTourAt(idx + 1);

    if (step.id === 'monograph') {
      const total = Math.max(panels?.getBookSpreadCount?.() || 4, 1);
      let t = 2200;
      for (let s = 1; s < total; s++) {
        scheduleDevStep(t, token, () => panels?.stepBookSpread?.(s));
        t += 2200;
      }
      scheduleDevStep(t + 600, token, next);
      return;
    }

    if (step.id === 'about') {
      let t = 2000;
      for (let c = 1; c < 4; c++) {
        scheduleDevStep(t, token, () => panels?.stepIdentitySwap?.());
        t += 1650;
      }
      scheduleDevStep(t + 550, token, next);
      return;
    }

    if (step.id === 'projects') {
      const list = live.projects || [];
      let t = 1850;
      for (let i = 1; i < Math.min(list.length, 4); i++) {
        scheduleDevStep(t, token, () => atelier?.previewProject?.(list[i]));
        t += 1550;
      }
      scheduleDevStep(t + 550, token, next);
      return;
    }

    if (step.id === 'experience') {
      const list = live.experience || [];
      let t = 2100;
      for (let i = 1; i < Math.min(list.length, 4); i++) {
        scheduleDevStep(t, token, () => panels?.stepClipboardPage?.(i));
        t += 1900;
      }
      scheduleDevStep(t + 550, token, next);
      return;
    }

    if (step.id === 'achievements') {
      const list = live.achievements || [];
      let t = 1850;
      for (let i = 0; i < Math.min(list.length, 4); i++) {
        scheduleDevStep(t, token, () => atelier?.previewAchievement?.(list[i]));
        t += 1550;
      }
      scheduleDevStep(t + 550, token, next);
      return;
    }

    if (step.id === 'certifications') {
      const list = live.certifications || [];
      let t = 1850;
      for (let i = 1; i < Math.min(list.length, 4); i++) {
        scheduleDevStep(t, token, () => atelier?.previewCertification?.(list[i]));
        t += 1550;
      }
      scheduleDevStep(t + 550, token, next);
      return;
    }

    if (step.id === 'reviews') {
      const count = Math.min(liveRevs.length, 3);
      let t = 2100;
      for (let i = 1; i < count; i++) {
        scheduleDevStep(t, token, () => panels?.stepPeerReview?.(i));
        t += 1650;
      }
      scheduleDevStep(t + 650, token, next);
      return;
    }

    if (step.id === 'creative') {
      const list = live.creativeShowcase || [];
      let t = 2300;
      for (let i = 1; i < Math.min(list.length, 4); i++) {
        scheduleDevStep(t, token, () => panels?.stepCreativeSlide?.(i));
        t += 1600;
      }
      scheduleDevStep(t + 600, token, next);
      return;
    }

    // stack, contact, coffee
    scheduleDevStep(3400, token, next);
  };

  if (devTourListEl) {
    devTourListEl.innerHTML = DEV_TOUR_ORDER.map((item, i) => `
      <button type="button" class="tour-item-btn" data-tour-idx="${i}">
        <span class="tour-item-dot" aria-hidden="true"></span>
        <span>${item.label}</span>
      </button>
    `).join('');

    devTourListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tour-idx]');
      if (!btn) return;
      const picked = parseInt(btn.dataset.tourIdx, 10);
      if (Number.isNaN(picked) || !DEV_TOUR_ORDER[picked]) return;
      // Selecting a section stops play immediately and focuses that section; pressing Play resumes from here!
      stopDevTour({ closePanel: false, resetIdx: false });
      devTourIdx = picked;
      devTourOpen = true;
      syncDevTourUI();
      focusObject(DEV_TOUR_ORDER[picked].id);
    });
  }

  devTourPlayBtn?.addEventListener('click', () => {
    if (devTourPlaying) {
      stopDevTour({ closePanel: false, resetIdx: false });
      return;
    }
    const curRoom = panels?.getActiveRoom?.();
    if (!curRoom) {
      devTourIdx = 0;
    } else {
      const match = DEV_TOUR_ORDER.findIndex((x) => x.id === curRoom);
      if (match >= 0) devTourIdx = match;
    }
    devTourOpen = true;
    devTourPlaying = true;
    syncDevTourUI();
    runDevTourAt(devTourIdx);
  });

  devCornerSummaryBtn?.addEventListener('click', () => {
    if (devTourPlaying) stopDevTour({ closePanel: false, resetIdx: false });
    openSummary();
  });

  const enter3DAtelier = () => {
    inAtelierMode = true;
    summaryOverlayEl?.classList.remove('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'true');
    landingEl?.classList.add('is-dismissed');
    evaluateOrientationGate();
  };

  const openSummary = () => {
    inAtelierMode = false;
    landscapeGateEl?.classList.remove('is-visible');
    atelier?.pause();
    summaryOverlayEl?.classList.add('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'false');
    if (summaryContentEl) summaryContentEl.scrollTop = 0;
  };

  landingYesBtn?.addEventListener('click', enter3DAtelier);
  summaryEnter3dBtn?.addEventListener('click', enter3DAtelier);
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
    enter3DAtelier();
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
