/**
 * V5 Application Bootstrap — Landing Screen, Lightweight Summary & 3D Obsidian Atelier
 */

import { PORTFOLIO_DATA } from './data/portfolioData.js';
import { store } from './modules/store/contentStore.js';
import { initAtelierScene, ATELIER_ROOMS } from './modules/atelier-scene.js?v=14';
import { initChromaPanels, renderLightweightSummary } from './modules/chroma-panels.js?v=14';
import { initAdminAuth } from './modules/admin-auth.js';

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
  try {
    await store.init();
  } catch (err) {
    console.warn('[V5 Bootstrap] ContentStore init warning:', err);
  }

  initLiveClock();

  const landingEl = document.getElementById('atelier-landing');
  const landingStatusEl = document.getElementById('landing-status');
  const landingActionsEl = document.getElementById('landing-actions');
  const landingYesBtn = document.getElementById('landing-yes-btn');
  const landingSummaryBtn = document.getElementById('landing-summary-btn');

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

  // Pre-render lightweight one-page summary view
  if (summaryContentEl) {
    summaryContentEl.innerHTML = renderLightweightSummary(PORTFOLIO_DATA);
  }

  let atelier = null;

  const panels = initChromaPanels({
    leftPanelEl,
    rightPanelEl,
    bookBarEl,
    penPanelEl,
    globalBackBtn,
    detailOverlayEl,
    onFocusOpen: () => {
      topbarEl?.classList.add('is-receded');
    },
    onFocusClose: () => {
      topbarEl?.classList.remove('is-receded');
      atelier?.resetCamera();
    },
    onDetailOpen: () => {
      stageEl?.classList.add('is-detail-open');
      setTimeout(() => {
        if (panels?.isDetailOpen()) atelier?.pause();
      }, 420);
    },
    onDetailClose: () => {
      stageEl?.classList.remove('is-detail-open');
      atelier?.resume();
    },
    onProjectHover: (project) => atelier?.previewProject(project),
    onAchievementHover: (ach) => atelier?.previewAchievement(ach),
    onBookFlip: (left, right, dir, instant) => atelier?.setBookSpread(left, right, dir, instant),
    onClipboardFlip: (exp, idx, total, instant) => atelier?.setClipboardPage(exp, idx, total, instant),
    onSwapCard: () => atelier?.swapIdentityCard(),
    onCreativeSlide: (idx) => atelier?.setCreativeSlide(idx)
  });

  const focusObject = (roomId) => {
    if (panels?.isDetailOpen()) panels.closeDetail(false);
    if (atelier) atelier.focusRoom(roomId);
    else panels?.openFocus(roomId);
  };

  buildMobileGrid(mobileCardsEl, (roomId) => panels?.openFocus(roomId));

  // Initialize 3D Atelier in background while landing screen displays
  atelier = initAtelierScene({
    hostEl: canvasHost,
    pinsLayerEl: pinsLayer,
    orbPromptEl: orbPromptEl,
    portfolioData: PORTFOLIO_DATA,
    onSelectRoom: (roomId) => {
      setTimeout(() => panels?.openFocus(roomId), 260);
    },
    onCardSwap: (topCardIdx) => {
      panels?.refreshIdentityCard(topCardIdx);
    },
    onCreativeIndexChange: (idx) => {
      panels?.syncCreativeIndex(idx);
    },
    onReady: () => {
      if (landingStatusEl) landingStatusEl.textContent = 'ATELIER READY';
      landingActionsEl?.classList.add('is-ready');
      // Pause 3D loop until user clicks "Yes" so landing & summary stay lightweight!
      if (landingEl && !landingEl.classList.contains('is-dismissed')) {
        setTimeout(() => {
          if (!landingEl.classList.contains('is-dismissed')) atelier?.pause();
        }, 120);
      }
    }
  });

  // Landing screen controls
  const enter3DAtelier = () => {
    summaryOverlayEl?.classList.remove('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'true');
    landingEl?.classList.add('is-dismissed');
    atelier?.resume();
  };

  landingYesBtn?.addEventListener('click', enter3DAtelier);
  summaryEnter3dBtn?.addEventListener('click', enter3DAtelier);

  landingSummaryBtn?.addEventListener('click', () => {
    summaryOverlayEl?.classList.add('is-open');
    summaryOverlayEl?.setAttribute('aria-hidden', 'false');
    if (summaryContentEl) summaryContentEl.scrollTop = 0;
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

  // If user landed directly via deep-link hash, skip welcome screen
  if (window.location.hash) {
    enter3DAtelier();
    panels?.syncFromHash();
  }

  try {
    initAdminAuth();
  } catch (err) {
    console.warn('[V5 Bootstrap] AdminAuth init warning:', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
