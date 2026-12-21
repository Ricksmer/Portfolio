/**
 * V5 Application Bootstrap — Supabase-Synced Obsidian Atelier, Stealth Keyhole & Mobile Landscape Gate
 */

import { workspaceStore, applyWorkspaceTheme } from './modules/supabase-client.js?v=26';
import { initAtelierScene, ATELIER_ROOMS } from './modules/atelier-scene.js?v=38';
import { initChromaPanels, renderLightweightSummary } from './modules/chroma-panels.js?v=28';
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
