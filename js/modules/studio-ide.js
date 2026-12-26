/**
 * Studio IDE Engine — Side Shortcuts + Navigation · Shared Resizable Dock (Items + Media Pool) · Browser-Tab File Editor
 * Distinct file types: Series, Item (unified standalone & child), Brand Strip Section, Brand Strip,
 * Summary Text, Summary Photo, Review, Media File, Assets Manager, Dev Records.
 */

const esc = (s = '') => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const slugId = (prefix = 'item') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const BRAND_STRIPS = [
  { id: 'logo', label: 'Logo Strip', sub: 'Logo photo & emblem mark' },
  { id: 'typography', label: 'Typography Strip', sub: 'Display & body typefaces' },
  { id: 'pattern', label: 'Pattern Strip', sub: 'Repeated emblem pattern' },
  { id: 'moodboard', label: 'Moodboard Strip', sub: 'Visual mood photo' },
  { id: 'palette', label: 'Color Palette Strip', sub: 'Interactive brand swatches' }
];

const SUMMARY_FILES = [
  { id: 'profile', label: 'Profile & Bio', type: 'text', sub: 'Name, headline & bio' },
  { id: 'portrait', label: 'Studio Portrait', type: 'photo', sub: 'Notebook portrait photo' },
  { id: 'contact', label: 'Contact Links', type: 'text', sub: 'Email, GitHub, phone & links' },
  { id: 'honors', label: 'Academic Honors', type: 'text', sub: 'Honors & scholarships' },
  { id: 'leadership', label: 'Leadership Roles', type: 'text', sub: 'Organizations & roles' },
  { id: 'focus', label: 'Focus Disciplines', type: 'text', sub: 'Core areas of craft' },
  { id: 'landing', label: 'Landing Copy', type: 'text', sub: 'Welcome & masthead text' }
];

const DEV_NAV = {
  main: [
    { id: 'projects', label: 'Projects', color: '#4c6ef5', ico: 'laptop' },
    { id: 'experience', label: 'Experience', color: '#2a9d74', ico: 'clipboard' },
    { id: 'achievements', label: 'Honors & Awards', color: '#c48a1e', ico: 'award' },
    { id: 'certifications', label: 'Certifications', color: '#0e8ea8', ico: 'cert' },
    { id: 'stack', label: 'Tech Stack', color: '#7c5cc4', ico: 'layers' }
  ],
  extra: [
    { id: 'summary', label: 'Summary', color: '#c94a6a', ico: 'user' },
    { id: 'reviews', label: 'Peer Reviews', color: '#c48a1e', ico: 'sticky' }
  ]
};

const ART_NAV = {
  main: [
    { id: 'art-pubmats', label: 'Pubmats & Campaigns', color: '#3b6fd8', ico: 'clipboard', artKey: 'pubmats', supportsSeries: true },
    { id: 'art-editorial', label: 'Editorial & Prints', color: '#d45d3a', ico: 'image', artKey: 'editorial', supportsSeries: true },
    { id: 'art-artifacts', label: 'Visual Artifacts', color: '#c94a6a', ico: 'layers', artKey: 'artifacts', supportsSeries: true },
    { id: 'art-branding', label: 'Brand Systems', color: '#2a9d74', ico: 'palette', artKey: 'branding', isBrand: true },
    { id: 'art-motion', label: 'Motion & Reels', color: '#7c5cc4', ico: 'film', artKey: 'motion', supportsSeries: false }
  ],
  extra: [
    { id: 'summary', label: 'Summary', color: '#c48a1e', ico: 'user' },
    { id: 'art-reviews', label: 'Creative Reviews', color: '#d97706', ico: 'sticky' }
  ]
};

export function createStudioIDE(ctx) {
  const {
    ICO,
    workspaceStore,
    ensureCreativeStudioBucket,
    getTechLogoUrl,
    getAdminPeerReviews,
    refreshAdminPeerReviews,
    mutateAndSync,
    applyStudioTheme,
    openAssetPicker,
    toast,
    wireMediaDropTargets,
    closeNavDrawer,
    isCompactViewport
  } = ctx;

  // Persistent IDE State
  const state = {
    portfolio: 'dev',
    section: 'projects',
    showItems: true,
    showMedia: false,
    orderMode: false,
    visFilter: 'all',
    searchQuery: '',
    reviewFilter: 'pending',
    expandedIds: new Set(),
    openTabs: [],
    activeTabKey: null,
    pickedKey: null,
    mediaFolderId: null,
    amFolderId: null,
    uploadCategory: 'mockup',
    amCategoryFilter: 'all'
  };

  // ==========================================================================
  // Custom Neumorphic Dropdown Enhancer (Replaces Native <select.st-select>)
  // ==========================================================================
  let activeDropdownMenu = null;
  let activeDropdownWrap = null;
  const closeActiveDropdown = () => {
    if (activeDropdownMenu) { activeDropdownMenu.remove(); activeDropdownMenu = null; }
    if (activeDropdownWrap) { activeDropdownWrap.classList.remove('is-open'); activeDropdownWrap = null; }
  };
  if (!window.__stDdGlobalWired) {
    window.__stDdGlobalWired = true;
    document.addEventListener('click', (e) => {
      if (activeDropdownMenu && !e.target.closest('.st-dd') && !e.target.closest('.st-dd-menu')) {
        closeActiveDropdown();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeActiveDropdown();
        closeImageLightbox();
      }
    });
    window.addEventListener('resize', closeActiveDropdown);
  }

  function enhanceCustomSelects(root) {
    if (!root) return;
    root.querySelectorAll('select.st-select').forEach((sel) => {
      const oldWrap = sel.closest('.st-dd');
      if (oldWrap) {
        // Refresh label if options changed dynamically
        const lbl = oldWrap.querySelector('.st-dd-label');
        const curOpt = sel.options[sel.selectedIndex];
        if (lbl && curOpt) lbl.textContent = curOpt.textContent;
        return;
      }
      const isSm = sel.classList.contains('st-select--sm');
      const wrap = document.createElement('div');
      wrap.className = `st-dd ${isSm ? 'is-sm' : ''}`;
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      sel.classList.add('st-dd-native');

      const trig = document.createElement('button');
      trig.type = 'button';
      trig.className = 'st-dd-trigger';
      trig.title = sel.title || '';
      const curText = sel.options[sel.selectedIndex]?.textContent || sel.value || 'Select';
      trig.innerHTML = `
        <span class="st-dd-label">${esc(curText)}</span>
        <svg class="st-dd-chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      `;
      wrap.appendChild(trig);

      trig.addEventListener('click', (e) => {
        e.stopPropagation();
        if (activeDropdownWrap === wrap) { closeActiveDropdown(); return; }
        closeActiveDropdown();
        const rect = trig.getBoundingClientRect();
        const menu = document.createElement('div');
        menu.className = 'st-dd-menu';
        menu.style.width = `${Math.max(170, Math.round(rect.width))}px`;
        menu.style.left = `${Math.min(window.innerWidth - Math.max(180, rect.width) - 10, Math.max(8, Math.round(rect.left)))}px`;
        const spaceBelow = window.innerHeight - rect.bottom;
        if (spaceBelow < 220 && rect.top > 220) {
          menu.style.bottom = `${Math.round(window.innerHeight - rect.top + 6)}px`;
        } else {
          menu.style.top = `${Math.round(rect.bottom + 6)}px`;
        }
        menu.innerHTML = Array.from(sel.options).map((o) => `
          <button type="button" class="st-dd-opt ${o.value === sel.value ? 'is-selected' : ''}" data-dd-val="${esc(o.value)}">
            <span>${esc(o.textContent)}</span>
            ${o.value === sel.value ? ICO.check : ''}
          </button>
        `).join('');
        document.body.appendChild(menu);
        wrap.classList.add('is-open');
        activeDropdownMenu = menu;
        activeDropdownWrap = wrap;

        menu.querySelectorAll('[data-dd-val]').forEach((optBtn) => {
          optBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            const v = optBtn.dataset.ddVal;
            sel.value = v;
            const chosen = Array.from(sel.options).find((o) => o.value === v);
            const lbl = trig.querySelector('.st-dd-label');
            if (lbl) lbl.textContent = chosen?.textContent || v;
            closeActiveDropdown();
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          });
        });
      });
    });
  }

  // ==========================================================================
  // Fullscreen Image Lightbox (Clicking Any Preview Image -> Overlay + Close X)
  // ==========================================================================
  function closeImageLightbox() {
    const lb = document.getElementById('studio-img-lightbox');
    if (lb) lb.hidden = true;
  }

  function openImageLightbox(src, alt = '') {
    if (!src) return;
    let lb = document.getElementById('studio-img-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'studio-img-lightbox';
      lb.className = 'st-img-lightbox';
      lb.hidden = true;
      lb.innerHTML = `
        <button type="button" class="st-img-lightbox-close" id="st-lb-close" aria-label="Close Preview" title="Close">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <img class="st-img-lightbox-img" id="st-lb-img" src="" alt="" />
      `;
      document.body.appendChild(lb);
      lb.querySelector('#st-lb-close')?.addEventListener('click', closeImageLightbox);
      lb.addEventListener('click', (e) => { if (e.target === lb) closeImageLightbox(); });
    }
    const img = lb.querySelector('#st-lb-img');
    if (img) { img.src = src; img.alt = alt || ''; }
    lb.hidden = false;
  }

  function wirePreviewLightboxes(root) {
    if (!root) return;
    root.querySelectorAll('img.dt-mini-thumb, img.fe-media-preview, img.fe-collab-thumb').forEach((img) => {
      if (img.dataset.lbWired) return;
      img.dataset.lbWired = '1';
      img.title = 'Click to view full image';
      img.addEventListener('click', (e) => {
        e.stopPropagation();
        if (img.src) openImageLightbox(img.src, img.alt || '');
      });
    });
  }

  // ==========================================================================
  // Media Categories + Nested Folder File System Helpers (Synced to Supabase!)
  // ==========================================================================
  const DEFAULT_MEDIA_CATEGORIES = [
    'mockup', 'logo', 'pubmat', 'poster', 'portrait', 'artifact',
    'brand', 'banner', 'screenshot', 'ui', 'audio', 'video', 'other'
  ];

  function ensureMediaMeta() {
    const c = workspaceStore.content || (workspaceStore.content = {});
    if (!c.mediaMeta || typeof c.mediaMeta !== 'object') {
      c.mediaMeta = { categories: [...DEFAULT_MEDIA_CATEGORIES], folders: [], assetFolders: {} };
    }
    if (!Array.isArray(c.mediaMeta.categories)) c.mediaMeta.categories = [...DEFAULT_MEDIA_CATEGORIES];
    if (!Array.isArray(c.mediaMeta.folders)) c.mediaMeta.folders = [];
    if (!c.mediaMeta.assetFolders || typeof c.mediaMeta.assetFolders !== 'object') c.mediaMeta.assetFolders = {};
    return c.mediaMeta;
  }

  function getAllCategories() {
    const mm = ensureMediaMeta();
    const set = new Set([...DEFAULT_MEDIA_CATEGORIES, ...(mm.categories || [])]);
    (workspaceStore.assets || []).forEach((a) => {
      if (a?.category && String(a.category).trim()) set.add(String(a.category).trim().toLowerCase());
    });
    return Array.from(set);
  }

  function addCustomCategoryInteractive(onAdded) {
    const raw = prompt('New category name (e.g. packaging, illustration, icon):');
    const clean = String(raw || '').trim().toLowerCase().replace(/\s+/g, '-');
    if (!clean) return;
    mutateAndSync(() => {
      const mm = ensureMediaMeta();
      if (!mm.categories.includes(clean)) mm.categories.push(clean);
    });
    toast(`Added category "${clean}"`);
    onAdded?.(clean);
  }

  function getFolderById(id) {
    if (!id) return null;
    return ensureMediaMeta().folders.find((f) => f.id === id) || null;
  }

  function getFolderPath(folderId) {
    const path = [];
    const seen = new Set();
    let cur = getFolderById(folderId);
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      path.unshift(cur);
      cur = getFolderById(cur.parentId);
    }
    return path;
  }

  function isDescendantFolder(possibleChildId, ancestorId) {
    if (!possibleChildId || !ancestorId) return false;
    if (possibleChildId === ancestorId) return true;
    const seen = new Set();
    let cur = getFolderById(possibleChildId);
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      if (cur.parentId === ancestorId) return true;
      cur = getFolderById(cur.parentId);
    }
    return false;
  }

  function getAllFoldersWithPath(parentId = null, prefix = '') {
    const mm = ensureMediaMeta();
    const out = [];
    mm.folders
      .filter((f) => (f.parentId || null) === (parentId || null))
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
      .forEach((f) => {
        const label = prefix ? `${prefix} / ${f.name}` : f.name;
        out.push({ id: f.id, label, folder: f });
        out.push(...getAllFoldersWithPath(f.id, label));
      });
    return out;
  }

  function createFolderIn(parentId = null, name = '') {
    const clean = String(name || '').trim();
    if (!clean) return null;
    const mm = ensureMediaMeta();
    const existing = mm.folders.find(
      (f) => (f.parentId || null) === (parentId || null) && String(f.name || '').toLowerCase() === clean.toLowerCase()
    );
    if (existing) return existing;
    const f = { id: slugId('fld'), name: clean, parentId: parentId || null };
    mutateAndSync(() => {
      ensureMediaMeta().folders.push(f);
    });
    return f;
  }

  function renameFolderInteractive(folderId, onDone) {
    const f = getFolderById(folderId);
    if (!f) return;
    const next = prompt('Rename folder:', f.name || '');
    const clean = String(next || '').trim();
    if (!clean || clean === f.name) return;
    mutateAndSync(() => {
      const target = ensureMediaMeta().folders.find((x) => x.id === folderId);
      if (target) target.name = clean;
    });
    toast(`Renamed folder to "${clean}"`);
    onDone?.();
  }

  function deleteFolderSafe(folderId, onDone) {
    const f = getFolderById(folderId);
    if (!f || !confirm(`Delete folder "${f.name}"? Items inside will move up to the parent folder.`)) return;
    const parentId = f.parentId || null;
    mutateAndSync(() => {
      const mm = ensureMediaMeta();
      mm.folders.forEach((child) => {
        if (child.parentId === folderId) child.parentId = parentId;
      });
      Object.keys(mm.assetFolders).forEach((aid) => {
        if (mm.assetFolders[aid] === folderId) {
          if (parentId) mm.assetFolders[aid] = parentId;
          else delete mm.assetFolders[aid];
        }
      });
      mm.folders = mm.folders.filter((x) => x.id !== folderId);
    });
    if (state.mediaFolderId === folderId) state.mediaFolderId = parentId;
    if (state.amFolderId === folderId) state.amFolderId = parentId;
    toast('Folder deleted');
    onDone?.();
  }

  function assignAssetToFolder(assetId, folderId) {
    mutateAndSync(() => {
      const mm = ensureMediaMeta();
      if (folderId) mm.assetFolders[String(assetId)] = folderId;
      else delete mm.assetFolders[String(assetId)];
    });
  }

  function moveFolderTo(folderId, targetParentId) {
    if (!folderId || folderId === targetParentId) return false;
    if (targetParentId && isDescendantFolder(targetParentId, folderId)) {
      toast('Cannot move a folder inside itself');
      return false;
    }
    mutateAndSync(() => {
      const target = ensureMediaMeta().folders.find((x) => x.id === folderId);
      if (target) target.parentId = targetParentId || null;
    });
    return true;
  }

  async function renameAssetInteractive(asset, onDone) {
    if (!asset) return;
    const next = prompt('Rename media:', asset.title || '');
    const clean = String(next || '').trim();
    if (!clean || clean === asset.title) return;
    try {
      await workspaceStore.updateAsset(asset.id, { title: clean });
      updateTabTitle(`media:${asset.id}`, clean);
      toast(`Renamed to "${clean}"`);
      onDone?.();
    } catch (err) {
      toast('Rename failed: ' + (err?.message || 'error'));
    }
  }

  // Strict Image-Only Filter for Folder Uploads (PNG, JPG, JPEG, WEBP, GIF, SVG, AVIF)
  function isImageFile(file) {
    if (!file) return false;
    const name = String(file.name || '');
    if (name.startsWith('.') || name.startsWith('._') || /^thumbs\.db$/i.test(name)) return false;
    if (file.type && file.type.startsWith('image/')) return true;
    return /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i.test(name);
  }

  async function uploadImageFolderBatch(entriesOrFiles, baseFolderId = null, category = 'mockup') {
    const items = Array.from(entriesOrFiles || []);
    if (!items.length) return;
    const valid = [];
    let skipped = 0;
    for (const item of items) {
      const file = item.file || item;
      const relPath = item.relPath ?? file.webkitRelativePath ?? file.name;
      if (isImageFile(file)) valid.push({ file, relPath });
      else skipped++;
    }
    if (!valid.length) {
      toast(`No image files found${skipped ? ` (skipped ${skipped} non-image files)` : ''}`);
      return;
    }
    toast(`Uploading ${valid.length} image(s)${skipped ? ` · skipping ${skipped} non-image` : ''}…`);
    let uploadedCount = 0;
    for (const { file, relPath } of valid) {
      const parts = String(relPath || '').split('/').filter(Boolean);
      const dirParts = parts.length > 1 ? parts.slice(0, -1) : [];
      let targetFolderId = baseFolderId || null;
      for (const dirName of dirParts) {
        const fld = createFolderIn(targetFolderId, dirName);
        if (fld) targetFolderId = fld.id;
      }
      try {
        const row = await workspaceStore.uploadAsset(file, { category: category || 'other' });
        if (row && targetFolderId) assignAssetToFolder(row.id, targetFolderId);
        uploadedCount++;
      } catch {}
    }
    renderDockMedia();
    renderFileEditor();
    toast(`Uploaded ${uploadedCount} image(s)${skipped ? ` · skipped ${skipped} non-image` : ''}`);
  }

  async function extractDroppedFolderItems(dataTransfer) {
    const dtItems = Array.from(dataTransfer?.items || []);
    const entries = dtItems.map((it) => it.webkitGetAsEntry?.()).filter(Boolean);
    const hasDir = entries.some((en) => en.isDirectory);
    if (!hasDir) return { hasDir: false, files: Array.from(dataTransfer?.files || []) };

    const collected = [];
    const walk = (entry, prefix = '') => new Promise((resolve) => {
      if (entry.isFile) {
        entry.file((file) => {
          collected.push({ file, relPath: prefix ? `${prefix}/${file.name}` : file.name });
          resolve();
        }, () => resolve());
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        const nextPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
        const readAll = () => {
          reader.readEntries(async (batch) => {
            if (!batch.length) { resolve(); return; }
            for (const child of batch) await walk(child, nextPrefix);
            readAll();
          }, () => resolve());
        };
        readAll();
      } else {
        resolve();
      }
    });
    for (const en of entries) await walk(en, '');
    return { hasDir: true, files: collected };
  }

  // Custom Floating Scroll Indicator (Zero Boring Native Browser Scrollbars!)
  function wireCustomScroll(pane) {
    if (!pane) return;
    const body = pane.querySelector('.dock-body');
    if (!body) return;
    let wrap = body.closest('.dock-scroll-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'dock-scroll-wrap';
      body.parentNode.insertBefore(wrap, body);
      wrap.appendChild(body);
    }
    let track = wrap.querySelector('.st-cscroll-track');
    if (!track) {
      track = document.createElement('div');
      track.className = 'st-cscroll-track';
      track.innerHTML = '<div class="st-cscroll-thumb"></div>';
      wrap.appendChild(track);
    }
    const thumb = track.querySelector('.st-cscroll-thumb');

    const update = () => {
      const sh = body.scrollHeight;
      const ch = body.clientHeight;
      const st = body.scrollTop;
      const maxScroll = Math.max(0, sh - ch);
      const needed = maxScroll > 4;
      track.classList.toggle('is-needed', needed);
      wrap.classList.toggle('is-can-up', needed && st > 6);
      wrap.classList.toggle('is-can-down', needed && st < maxScroll - 6);
      if (!needed || !thumb) return;
      const trackH = track.clientHeight || Math.max(40, ch - 16);
      const thumbH = Math.max(28, Math.round((ch / sh) * trackH));
      const maxTop = Math.max(1, trackH - thumbH);
      const top = Math.round((st / maxScroll) * maxTop);
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translateY(${top}px)`;
    };

    body.addEventListener('scroll', update, { passive: true });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(update);
      ro.observe(body);
      ro.observe(wrap);
    }

    // Drag custom thumb to scroll smoothly
    thumb?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const startY = e.clientY;
      const startScroll = body.scrollTop;
      const trackH = track.clientHeight || 1;
      const thumbH = thumb.offsetHeight || 28;
      const maxTop = Math.max(1, trackH - thumbH);
      const maxScroll = Math.max(1, body.scrollHeight - body.clientHeight);
      track.classList.add('is-active');
      const onMove = (ev) => {
        const dy = ev.clientY - startY;
        body.scrollTop = startScroll + (dy / maxTop) * maxScroll;
      };
      const onUp = () => {
        track.classList.remove('is-active');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Click track to jump
    track.addEventListener('pointerdown', (e) => {
      if (e.target === thumb) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      body.scrollTo({ top: ratio * (body.scrollHeight - body.clientHeight), behavior: 'smooth' });
    });

    requestAnimationFrame(update);
    setTimeout(update, 140);
  }

  try {
    const saved = JSON.parse(localStorage.getItem('atelier_ide_state_v4') || 'null');
    if (saved) {
      if (typeof saved.showItems === 'boolean') state.showItems = saved.showItems;
      if (typeof saved.showMedia === 'boolean') state.showMedia = saved.showMedia;
    }
  } catch {}

  const persistPrefs = () => {
    try {
      localStorage.setItem('atelier_ide_state_v4', JSON.stringify({
        showItems: state.showItems,
        showMedia: state.showMedia
      }));
    } catch {}
  };

  const getNavCfg = (port = state.portfolio) => (port === 'art' ? ART_NAV : DEV_NAV);
  const getAllTabsFor = (port = state.portfolio) => {
    const n = getNavCfg(port);
    return [...n.main, ...n.extra];
  };
  const getSectionMeta = (secId = state.section, port = state.portfolio) => {
    const all = getAllTabsFor(port);
    return all.find((x) => x.id === secId) || all[0];
  };

  const isSeriesObj = (obj) => Boolean(obj && (obj.itemType === 'series' || (Array.isArray(obj.works) && obj.works.length > 0)));

  const getSectionCount = (secId) => {
    const c = workspaceStore.content || {};
    const cs = ensureCreativeStudioBucket(c);
    const revs = getAdminPeerReviews() || [];
    switch (secId) {
      case 'projects': return (c.projects || []).length;
      case 'experience': return (c.experience || []).length;
      case 'achievements': return (c.achievements || []).length;
      case 'certifications': return (c.certifications || []).length;
      case 'stack': return (c.techStack || []).length;
      case 'reviews': return revs.filter((r) => (r.portfolio || 'dev') === 'dev').length;
      case 'art-reviews': return revs.filter((r) => r.portfolio === 'art').length;
      case 'art-pubmats': return (cs.pubmats || []).length;
      case 'art-editorial': return (cs.editorial || []).length;
      case 'art-artifacts': return (cs.artifacts || []).length;
      case 'art-branding': return (cs.branding || []).length;
      case 'art-motion': return (cs.motion || []).length;
      default: return null;
    }
  };

  // ==========================================================================
  // Interactive Color Boxes Component (ZERO Raw Hex Inputs!)
  // ==========================================================================
  function renderColorBoxesHtml(palette = [], attrKey = 'pal') {
    const list = Array.isArray(palette) && palette.length ? palette : ['#3b6fd8', '#d45d3a', '#2a9d74', '#c48a1e'];
    return `
      <div class="st-cbox-row" data-cbox-group="${esc(attrKey)}">
        ${list.map((hex, i) => `
          <span class="st-cbox-item" data-cbox-idx="${i}">
            <label class="st-cbox" style="background:${esc(hex)};" title="Click to change color">
              <input type="color" data-cbox-pick="${esc(attrKey)}" data-ci="${i}" value="${esc(/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#4c6ef5')}" />
            </label>
            ${list.length > 1 ? `<button type="button" class="st-cbox-del" data-cbox-del="${esc(attrKey)}" data-ci="${i}" title="Remove color">&times;</button>` : ''}
          </span>
        `).join('')}
        ${list.length < 8 ? `<button type="button" class="st-cbox-add" data-cbox-add="${esc(attrKey)}" title="Add color">${ICO.plus}</button>` : ''}
      </div>
    `;
  }

  function bindColorBoxes(root, attrKey, getArr, setArr, onAfter) {
    root.querySelectorAll(`[data-cbox-pick="${attrKey}"]`).forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = parseInt(inp.dataset.ci, 10);
        const box = inp.closest('.st-cbox');
        if (box) box.style.background = inp.value;
        mutateAndSync(() => {
          const arr = [...(getArr() || [])];
          arr[i] = inp.value;
          setArr(arr);
        });
      });
    });
    root.querySelectorAll(`[data-cbox-del="${attrKey}"]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.ci, 10);
        mutateAndSync(() => {
          const arr = [...(getArr() || [])];
          if (arr.length > 1) arr.splice(i, 1);
          setArr(arr);
        });
        onAfter?.();
      });
    });
    root.querySelector(`[data-cbox-add="${attrKey}"]`)?.addEventListener('click', () => {
      mutateAndSync(() => {
        const arr = [...(getArr() || ['#4c6ef5'])];
        arr.push('#4c6ef5');
        setArr(arr);
      });
      onAfter?.();
    });
  }

  // ==========================================================================
  // Auto-Caption Generator & Paraphraser / Improver for Every Notes Field
  // ==========================================================================
  function generateCaptionOrParaphrase(existingText, tab, fieldLabel = 'Notes') {
    const raw = String(existingText || '').trim();
    const title = String(tab?.title || 'This piece').replace(/^["']|["']$/g, '').trim();
    const secLabel = getSectionMeta(tab?.section || state.section, tab?.portfolio || state.portfolio)?.label || 'work';
    const secLower = secLabel.toLowerCase();

    // Case 1: EMPTY -> Generate fresh context-aware captions / notes
    if (!raw) {
      if (tab?.portfolio === 'dev' || tab?.type === 'dev-item') {
        return {
          mode: 'Generated Captions',
          options: [
            { tone: 'Editorial', text: `${title} was built to deliver a fast, dependable workflow — combining structured architecture with a clean, responsive interface.` },
            { tone: 'Technical', text: `Engineered ${title} with modular state management, clean data persistence, and streamlined interactions tailored for everyday use.` },
            { tone: 'Concise', text: `A focused ${secLower} build prioritizing clarity, reliability, and smooth performance across devices.` }
          ]
        };
      }
      return {
        mode: 'Generated Captions',
        options: [
          { tone: 'Editorial', text: `${title} pairs deliberate visual rhythm with bold typographic hierarchy — crafted for clarity and immediate presence across ${secLower}.` },
          { tone: 'Minimal', text: `A clean visual composition for ${title}, balancing contrast, negative space, and cohesive color discipline.` },
          { tone: 'Expressive', text: `Designed to capture attention at a glance, ${title} blends layered texture, sharp framing, and modern editorial craft.` }
        ]
      };
    }

    // Case 2: HAS CONTENT -> Suggest 3 clean paraphrases & improvements of the user's text!
    const cleanSentences = raw.replace(/\s+/g, ' ').trim();
    const sentences = cleanSentences.split(/(?<=[.!?])\s+/).filter(Boolean);
    const first = sentences[0] || cleanSentences;
    const rest = sentences.slice(1).join(' ');
    const stripEndDot = (s) => s.replace(/[.]+$/, '');

    // 1. Refined / Polished wording
    const refined = cleanSentences
      .replace(/\bvery\s+/gi, '')
      .replace(/\breally\s+/gi, '')
      .replace(/\bshows\b/gi, 'showcases')
      .replace(/\bmade for\b/gi, 'crafted for')
      .replace(/\bmade with\b/gi, 'built with')
      .replace(/\busing\b/gi, 'leveraging')
      .replace(/\bgood\b/gi, 'refined')
      .replace(/\bnice\b/gi, 'cohesive');
    const refinedFinal = refined !== cleanSentences
      ? refined
      : `${stripEndDot(first)} — crafted with deliberate visual clarity and balanced execution.${rest ? ` ${rest}` : ''}`;

    // 2. Concise / Tightened version
    const words = cleanSentences.split(/\s+/);
    const concise = words.length > 18
      ? `${stripEndDot(words.slice(0, 16).join(' '))} — distilled for clarity and impact.`
      : `${stripEndDot(first)} — built with focused precision.`;

    // 3. Elevated / Editorial reframe
    const lowerLead = first.charAt(0).toLowerCase() + first.slice(1);
    const elevated = `${title}: ${stripEndDot(lowerLead.replace(new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[:\\s-]*`, 'i'), ''))}.${rest ? ` ${rest}` : ' Designed for crisp hierarchy and lasting impression.'}`;

    return {
      mode: 'Paraphrase & Improve',
      options: [
        { tone: 'Refined', text: refinedFinal },
        { tone: 'Concise', text: concise },
        { tone: 'Editorial', text: elevated }
      ]
    };
  }

  // Non-Scrollable Expandable Textarea + Auto-Caption/Paraphraser Enhancer
  function enhanceTextareas(root, tab = null) {
    const syncH = (ta, expanded) => {
      ta.classList.toggle('is-expanded', expanded);
      if (expanded) {
        ta.style.height = 'auto';
        ta.style.height = `${Math.max(96, ta.scrollHeight + 10)}px`;
      } else {
        ta.style.height = '';
      }
    };
    root.querySelectorAll('textarea.st-textarea').forEach((ta) => {
      if (ta.closest('.st-ta-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'st-ta-wrap';
      ta.parentNode.insertBefore(wrap, ta);
      wrap.appendChild(ta);

      const tools = document.createElement('div');
      tools.className = 'st-ta-tools';

      const expBtn = document.createElement('button');
      expBtn.type = 'button';
      expBtn.className = 'st-expand-field-btn';
      expBtn.title = 'Expand / Collapse';
      expBtn.innerHTML = ICO.expand;

      const aiBtn = document.createElement('button');
      aiBtn.type = 'button';
      aiBtn.className = 'st-ai-field-btn';
      aiBtn.title = ta.value.trim() ? 'Paraphrase / Improve' : 'Auto-generate caption';
      aiBtn.innerHTML = ICO.sparkle;

      tools.appendChild(expBtn);
      tools.appendChild(aiBtn);
      wrap.appendChild(tools);

      expBtn.addEventListener('click', () => {
        const next = !ta.classList.contains('is-expanded');
        syncH(ta, next);
        expBtn.classList.toggle('is-expanded', next);
        expBtn.innerHTML = next ? ICO.collapse : ICO.expand;
      });
      ta.addEventListener('input', () => {
        aiBtn.title = ta.value.trim() ? 'Paraphrase / Improve' : 'Auto-generate caption';
        if (ta.classList.contains('is-expanded')) syncH(ta, true);
      });

      aiBtn.addEventListener('click', () => {
        const field = wrap.closest('.st-field') || wrap.parentNode;
        const existingTray = field.querySelector('.st-ai-tray');
        if (existingTray) {
          existingTray.remove();
          aiBtn.classList.remove('is-open');
          return;
        }
        const label = field.querySelector('label')?.textContent || 'Notes';
        const { mode, options } = generateCaptionOrParaphrase(ta.value, tab, label);
        const tray = document.createElement('div');
        tray.className = 'st-ai-tray';
        tray.innerHTML = `
          <div class="st-ai-tray-head">
            <span>${esc(mode)}</span>
            <button type="button" class="fe-tab-close" data-ai-close title="Close">&times;</button>
          </div>
          ${options.map((opt, oi) => `
            <button type="button" class="st-ai-option" data-ai-opt="${oi}">
              <span class="st-ai-option-tag">${esc(opt.tone)}</span>
              <span>${esc(opt.text)}</span>
            </button>
          `).join('')}
        `;
        field.appendChild(tray);
        aiBtn.classList.add('is-open');
        tray.querySelector('[data-ai-close]')?.addEventListener('click', () => {
          tray.remove();
          aiBtn.classList.remove('is-open');
        });
        tray.querySelectorAll('[data-ai-opt]').forEach((b) => {
          b.addEventListener('click', () => {
            const pick = options[parseInt(b.dataset.aiOpt, 10)];
            if (pick) {
              ta.value = pick.text;
              ta.dispatchEvent(new Event('input', { bubbles: true }));
              ta.dispatchEvent(new Event('change', { bubbles: true }));
              if (!ta.classList.contains('is-expanded')) {
                syncH(ta, true);
                expBtn.classList.add('is-expanded');
                expBtn.innerHTML = ICO.collapse;
              }
              toast(`Applied ${pick.tone} ${ta.value ? 'suggestion' : 'caption'}`);
            }
            tray.remove();
            aiBtn.classList.remove('is-open');
          });
        });
      });
    });
  }

  // ==========================================================================
  // File Editor Tab Management (IDE / Browser-Style Tabs)
  // ==========================================================================
  function openFileTab(spec) {
    const key = spec.key || `${spec.type}:${spec.portfolio || state.portfolio}:${spec.section || ''}:${spec.id || ''}:${spec.subId ?? ''}`;
    const existing = state.openTabs.find((t) => t.key === key);
    if (existing) {
      if (spec.title) existing.title = spec.title;
      state.activeTabKey = key;
    } else {
      state.openTabs.push({ ...spec, key });
      state.activeTabKey = key;
    }
    renderDockItems();
    renderFileEditor();
  }

  function closeFileTab(key) {
    const idx = state.openTabs.findIndex((t) => t.key === key);
    if (idx < 0) return;
    state.openTabs.splice(idx, 1);
    if (state.activeTabKey === key) {
      state.activeTabKey = state.openTabs[Math.min(idx, state.openTabs.length - 1)]?.key || null;
    }
    renderDockItems();
    renderFileEditor();
  }

  function updateTabTitle(key, title) {
    const tab = state.openTabs.find((t) => t.key === key);
    if (!tab) return;
    tab.title = title || 'Untitled';
    const el = document.querySelector(`.fe-tab[data-tab-key="${CSS.escape(key)}"] .fe-tab-title`);
    if (el) el.textContent = tab.title;
  }

  // ==========================================================================
  // 1. LEFT SIDE PANEL: SHORTCUT BUTTONS + NAVIGATION
  // ==========================================================================
  function renderSidePanel() {
    const rail = document.getElementById('details-rail');
    if (!rail) return;
    const nav = getNavCfg();
    const allTabs = getAllTabsFor();
    if (!allTabs.some((t) => t.id === state.section)) state.section = nav.main[0].id;
    const activeMeta = getSectionMeta();
    const viewDetails = document.getElementById('view-details');
    if (viewDetails && activeMeta?.color) viewDetails.style.setProperty('--sec-color', activeMeta.color);

    const revs = getAdminPeerReviews() || [];
    const devPending = revs.filter((r) => (r.portfolio || 'dev') === 'dev' && r.status === 'pending').length;
    const artPending = revs.filter((r) => r.portfolio === 'art' && r.status === 'pending').length;
    const curTheme = document.documentElement.getAttribute('data-studio-theme') || 'light';

    const renderNavBtn = (t) => {
      const pending = t.id === 'reviews' ? devPending : (t.id === 'art-reviews' ? artPending : 0);
      const cnt = getSectionCount(t.id);
      return `
        <button type="button" class="rail-btn ${state.section === t.id ? 'is-active' : ''}" data-nav-sec="${t.id}" style="--nav-c:${esc(t.color)};" title="${esc(t.label)}">
          <span class="st-nav-ico">${ICO[t.ico] || ICO.layers}</span>
          <span class="st-nav-copy"><span class="st-nav-label">${esc(t.label)}</span></span>
          ${pending > 0
            ? `<span class="rail-badge is-alert">${pending}</span>`
            : (cnt !== null ? `<span class="st-nav-count">${cnt}</span>` : '')}
        </button>
      `;
    };

    rail.innerHTML = `
      <div class="st-nav-header"><span class="st-nav-kicker">Shortcuts</span></div>
      <div class="st-shortcut-row">
        <button type="button" class="st-shortcut-sq ${state.showMedia ? 'is-on' : ''}" id="sc-toggle-media" style="--sc-c:#0e8ea8;" title="Media Pool" aria-label="Toggle Media Pool">
          ${ICO.image}
        </button>
        <button type="button" class="st-shortcut-sq ${state.showItems ? 'is-on' : ''}" id="sc-toggle-items" style="--sc-c:#4c6ef5;" title="Items Panel" aria-label="Toggle Items Panel">
          ${ICO.layers}
        </button>
        <button type="button" class="st-shortcut-sq" id="sc-toggle-theme" style="--sc-c:#c48a1e;" title="${curTheme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}" aria-label="Switch Theme">
          ${curTheme === 'dark'
            ? '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
            : '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'}
        </button>
      </div>

      <div class="st-side-divider"></div>

      <div class="st-nav-header"><span class="st-nav-kicker">Navigation</span></div>
      <div class="st-nav-list">
        ${nav.main.map(renderNavBtn).join('')}
      </div>
      <div class="st-side-divider"></div>
      <div class="st-nav-list">
        ${nav.extra.map(renderNavBtn).join('')}
      </div>
    `;

    rail.querySelector('#sc-toggle-media')?.addEventListener('click', () => {
      state.showMedia = !state.showMedia;
      persistPrefs();
      renderSidePanel();
      renderDock();
    });
    rail.querySelector('#sc-toggle-items')?.addEventListener('click', () => {
      state.showItems = !state.showItems;
      persistPrefs();
      renderSidePanel();
      renderDock();
    });
    rail.querySelector('#sc-toggle-theme')?.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-studio-theme') || 'light';
      applyStudioTheme(cur === 'dark' ? 'light' : 'dark');
      renderSidePanel();
    });
    rail.querySelectorAll('[data-nav-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.section = btn.dataset.navSec;
        state.orderMode = false;
        state.searchQuery = '';
        if (!state.showItems) {
          state.showItems = true;
          persistPrefs();
        }
        renderSidePanel();
        renderDock();
        if (isCompactViewport()) closeNavDrawer();
      });
    });
  }

  // ==========================================================================
  // 2. SHARED MIDDLE DOCK PANEL (Items Panel &/or Media Pool)
  // ==========================================================================
  function renderDock() {
    const dock = document.getElementById('studio-dock');
    const itemsPane = document.getElementById('dock-items-pane');
    const mediaPane = document.getElementById('dock-media-pane');
    const hResizer = document.getElementById('dock-h-resizer');
    const vResizer = document.getElementById('dock-v-resizer');
    if (!dock || !itemsPane || !mediaPane) return;

    const anyOn = state.showItems || state.showMedia;
    const bothOn = state.showItems && state.showMedia;
    dock.hidden = !anyOn;
    if (vResizer) vResizer.hidden = !anyOn;
    dock.classList.toggle('is-split', bothOn);
    itemsPane.hidden = !state.showItems;
    mediaPane.hidden = !state.showMedia;
    if (hResizer) hResizer.hidden = !bothOn;

    if (state.showItems) renderDockItems();
    if (state.showMedia) renderDockMedia();
  }

  // Horizontal split resizer between Items Panel & Media Pool when both are ON
  function initDockSplitResizer() {
    const hr = document.getElementById('dock-h-resizer');
    const dock = document.getElementById('studio-dock');
    if (!hr || !dock || hr.dataset.wired) return;
    hr.dataset.wired = '1';
    hr.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rect = dock.getBoundingClientRect();
      const onMove = (ev) => {
        const pct = Math.max(20, Math.min(80, ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100));
        document.documentElement.style.setProperty('--dock-top-pct', `${pct.toFixed(1)}%`);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  }

  function renderDockMedia() {
    const pane = document.getElementById('dock-media-pane');
    if (!pane) return;
    const mm = ensureMediaMeta();
    const cats = getAllCategories();
    if (!cats.includes(state.uploadCategory)) state.uploadCategory = cats[0] || 'mockup';
    const assets = workspaceStore.assets || [];
    const curFolderId = state.mediaFolderId || null;
    const path = getFolderPath(curFolderId);
    const subFolders = mm.folders
      .filter((f) => (f.parentId || null) === curFolderId)
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    const folderAssets = assets.filter((a) => (mm.assetFolders[String(a.id)] || null) === curFolderId);

    const isAudioUrl = (u = '') => /\.(mp3|wav|ogg|m4a|flac)(\?|$)/i.test(u);
    const isVideoUrl = (u = '') => /\.(mp4|webm|mov)(\?|$)/i.test(u);

    pane.innerHTML = `
      <div class="dock-head">
        <div class="dock-head-title">${ICO.image}<span>Media Pool</span></div>
        <div class="dock-head-actions">
          <button type="button" class="st-icon-btn" id="mp-open-assets-mgr" title="Files & Assets Manager" aria-label="Files & Assets">${ICO.folder}</button>
          <label class="st-icon-btn" title="Upload Image Folder" style="cursor:pointer;">
            ${ICO.folderUp}
            <input type="file" id="mp-dock-folder-upload" webkitdirectory directory multiple hidden />
          </label>
          <label class="st-icon-btn st-icon-btn--accent" title="Upload Files" style="cursor:pointer;">
            ${ICO.upload}
            <input type="file" id="mp-dock-upload" accept="image/*,video/*,audio/*" multiple hidden />
          </label>
        </div>
      </div>
      <div class="mp-cat-bar">
        <select class="st-select st-select--sm" id="mp-upload-cat" title="Upload Category">
          ${cats.map((ct) => `<option value="${esc(ct)}" ${state.uploadCategory === ct ? 'selected' : ''}>${esc(ct)}</option>`).join('')}
        </select>
        <button type="button" class="st-icon-btn" id="mp-add-cat" style="width:32px;height:32px;" title="Add Category">${ICO.plus}</button>
      </div>
      <div class="dock-body">
        <div class="mp-dropzone" id="mp-dock-drop">
          ${ICO.upload}<span>Drop files or image folders</span>
        </div>
        ${curFolderId ? `
          <div class="am-breadcrumbs" style="padding:5px 8px;">
            <button type="button" class="am-crumb" data-mp-crumb="">Root</button>
            ${path.map((f, i) => `
              <span class="am-crumb-sep">/</span>
              <button type="button" class="am-crumb ${i === path.length - 1 ? 'is-current' : ''}" data-mp-crumb="${esc(f.id)}">${esc(f.name)}</button>
            `).join('')}
          </div>
        ` : ''}
        ${subFolders.length ? `
          <div style="display:flex;flex-direction:column;gap:5px;">
            ${subFolders.map((f) => `
              <button type="button" class="am-mp-folder-pill" data-mp-folder="${esc(f.id)}">
                ${ICO.folder}<span style="flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(f.name)}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}
        <div class="mp-grid">
          ${folderAssets.length ? folderAssets.map((a) => {
            const url = a.public_url || '';
            const audio = a.category === 'audio' || isAudioUrl(url);
            const video = a.category === 'video' || isVideoUrl(url);
            const thumb = audio
              ? `<div class="mp-thumb-media">${ICO.music}</div>`
              : (video ? `<div class="mp-thumb-media">${ICO.video}</div>` : `<img class="mp-thumb" src="${esc(url)}" alt="" loading="lazy" />`);
            return `
              <div class="mp-tile" draggable="true" data-mp-open="${esc(a.id)}" data-media-url="${esc(url)}" title="Click to inspect · Drag to assign · Double-click name to rename">
                ${thumb}
                <span class="mp-name" data-mp-name="${esc(a.id)}">${esc(a.title || 'Media')}</span>
                <button type="button" class="mp-tile-rename" data-mp-rename="${esc(a.id)}" title="Rename">${ICO.edit}</button>
              </div>
            `;
          }).join('') : (!subFolders.length ? `<div class="dt-empty-inline">Empty folder.</div>` : '')}
        </div>
      </div>
    `;

    const doUpload = async (files) => {
      const arr = Array.from(files || []);
      if (!arr.length) return;
      toast(`Uploading ${arr.length} file(s)…`);
      for (const f of arr) {
        const cat = f.type.startsWith('audio/') ? 'audio' : (f.type.startsWith('video/') ? 'video' : (state.uploadCategory || 'other'));
        try {
          const row = await workspaceStore.uploadAsset(f, { category: cat });
          if (row && curFolderId) assignAssetToFolder(row.id, curFolderId);
        } catch {}
      }
      renderDockMedia();
      renderFileEditor();
      toast('Uploaded to Media Pool');
    };

    pane.querySelector('#mp-open-assets-mgr')?.addEventListener('click', () => {
      state.amFolderId = state.mediaFolderId;
      openFileTab({ key: 'assets-manager:all', type: 'assets-manager', title: 'Files & Assets', color: '#0e8ea8' });
    });
    pane.querySelector('#mp-upload-cat')?.addEventListener('change', (e) => {
      state.uploadCategory = e.target.value;
    });
    pane.querySelector('#mp-add-cat')?.addEventListener('click', () => {
      addCustomCategoryInteractive((nc) => {
        state.uploadCategory = nc;
        renderDockMedia();
        renderFileEditor();
      });
    });

    const upInp = pane.querySelector('#mp-dock-upload');
    const folderUpInp = pane.querySelector('#mp-dock-folder-upload');
    const dropEl = pane.querySelector('#mp-dock-drop');
    dropEl?.addEventListener('click', () => upInp?.click());
    upInp?.addEventListener('change', () => doUpload(upInp.files));
    folderUpInp?.addEventListener('change', () => uploadImageFolderBatch(folderUpInp.files, curFolderId, state.uploadCategory));
    dropEl?.addEventListener('dragover', (e) => { e.preventDefault(); dropEl.classList.add('is-drag'); });
    dropEl?.addEventListener('dragleave', () => dropEl.classList.remove('is-drag'));
    dropEl?.addEventListener('drop', async (e) => {
      e.preventDefault(); dropEl.classList.remove('is-drag');
      const res = await extractDroppedFolderItems(e.dataTransfer);
      if (res.hasDir) await uploadImageFolderBatch(res.files, curFolderId, state.uploadCategory);
      else if (res.files.length) await doUpload(res.files);
    });

    pane.querySelectorAll('[data-mp-crumb]').forEach((b) => {
      const targetId = b.dataset.mpCrumb || null;
      b.addEventListener('click', () => { state.mediaFolderId = targetId; renderDockMedia(); });
      b.addEventListener('dragover', (e) => {
        if (e.dataTransfer.types.includes('text/studio-asset-id')) { e.preventDefault(); b.classList.add('is-drag-over'); }
      });
      b.addEventListener('dragleave', () => b.classList.remove('is-drag-over'));
      b.addEventListener('drop', (e) => {
        b.classList.remove('is-drag-over');
        const aid = e.dataTransfer.getData('text/studio-asset-id');
        if (!aid) return;
        e.preventDefault();
        assignAssetToFolder(aid, targetId);
        renderDockMedia();
        renderFileEditor();
        toast('Moved file');
      });
    });

    pane.querySelectorAll('[data-mp-folder]').forEach((btn) => {
      const fid = btn.dataset.mpFolder;
      btn.addEventListener('click', () => { state.mediaFolderId = fid; renderDockMedia(); });
      btn.addEventListener('dragover', (e) => {
        if (e.dataTransfer.types.includes('text/studio-asset-id')) { e.preventDefault(); btn.classList.add('is-drag-over'); }
      });
      btn.addEventListener('dragleave', () => btn.classList.remove('is-drag-over'));
      btn.addEventListener('drop', (e) => {
        btn.classList.remove('is-drag-over');
        const aid = e.dataTransfer.getData('text/studio-asset-id');
        if (!aid) return;
        e.preventDefault();
        assignAssetToFolder(aid, fid);
        renderDockMedia();
        renderFileEditor();
        toast('Moved to folder');
      });
    });

    pane.querySelectorAll('[data-mp-rename]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const a = assets.find((x) => String(x.id) === String(btn.dataset.mpRename));
        renameAssetInteractive(a, () => { renderDockMedia(); renderFileEditor(); });
      });
    });

    pane.querySelectorAll('[data-mp-open]').forEach((tile) => {
      const aid = tile.dataset.mpOpen;
      tile.querySelector('[data-mp-name]')?.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        const a = assets.find((x) => String(x.id) === String(aid));
        renameAssetInteractive(a, () => { renderDockMedia(); renderFileEditor(); });
      });
      tile.addEventListener('click', (e) => {
        if (e.target.closest('[data-mp-rename]')) return;
        const a = (workspaceStore.assets || []).find((x) => String(x.id) === String(aid));
        if (!a) return;
        openFileTab({
          key: `media:${a.id}`,
          type: 'media',
          id: a.id,
          title: a.title || 'Media',
          color: '#0e8ea8'
        });
      });
      tile.addEventListener('dragstart', (e) => {
        const url = tile.dataset.mediaUrl || '';
        e.dataTransfer.setData('text/studio-media-url', url);
        e.dataTransfer.setData('text/studio-asset-id', String(aid));
        e.dataTransfer.setData('text/studio-file', JSON.stringify({ type: 'media', id: aid, title: tile.querySelector('.mp-name')?.textContent || 'Media', color: '#0e8ea8' }));
        e.dataTransfer.setData('text/plain', url);
      });
    });

    enhanceCustomSelects(pane);
    wireCustomScroll(pane);
  }

  // ==========================================================================
  // ITEMS PANEL (Hierarchical Tree + Drag Into/Out of Series + Order Mode)
  // ==========================================================================
  function renderDockItems() {
    renderDockItemsBody();
    wireCustomScroll(document.getElementById('dock-items-pane'));
  }

  function renderDockItemsBody() {
    const pane = document.getElementById('dock-items-pane');
    if (!pane) return;
    const meta = getSectionMeta();
    const c = workspaceStore.content || {};
    const cs = ensureCreativeStudioBucket(c);

    // 1. SUMMARY FILES (Text Files vs Photo File)
    if (state.section === 'summary') {
      const textFiles = SUMMARY_FILES.filter((f) => f.type === 'text');
      const photoFiles = SUMMARY_FILES.filter((f) => f.type === 'photo');
      pane.innerHTML = `
        <div class="dock-head">
          <div class="dock-head-title">${ICO.user}<span>Summary</span></div>
        </div>
        <div class="dock-body">
          <div class="tree-group-label">Text Files</div>
          ${textFiles.map((f) => {
            const k = `text:${state.portfolio}:summary:${f.id}:`;
            return `
              <div class="tree-standalone-row ${state.activeTabKey === k ? 'is-active' : ''}" draggable="true" data-open-sum="${f.id}" data-sum-type="text">
                <span class="st-nav-ico" style="width:28px;height:28px;--nav-c:#c48a1e;">${ICO.clipboard}</span>
                <div class="tree-title-btn"><span class="tree-title-text">${esc(f.label)}</span></div>
              </div>
            `;
          }).join('')}
          <div class="tree-group-label" style="margin-top:6px;">Photo File</div>
          ${photoFiles.map((f) => {
            const k = `photo:${state.portfolio}:summary:${f.id}:`;
            return `
              <div class="tree-standalone-row ${state.activeTabKey === k ? 'is-active' : ''}" draggable="true" data-open-sum="${f.id}" data-sum-type="photo">
                <span class="st-nav-ico" style="width:28px;height:28px;--nav-c:#c94a6a;">${ICO.image}</span>
                <div class="tree-title-btn"><span class="tree-title-text">${esc(f.label)}</span></div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      pane.querySelectorAll('[data-open-sum]').forEach((row) => {
        const fid = row.dataset.openSum;
        const ftype = row.dataset.sumType;
        const sf = SUMMARY_FILES.find((x) => x.id === fid);
        const spec = { type: ftype, portfolio: state.portfolio, section: 'summary', id: fid, title: sf?.label || fid, color: ftype === 'photo' ? '#c94a6a' : '#c48a1e' };
        const skey = `${ftype}:${state.portfolio}:summary:${fid}:`;
        row.classList.toggle('is-picked', state.pickedKey === skey);
        row.title = 'Double-click or drag to File Editor to open';
        row.addEventListener('click', () => { state.pickedKey = skey; renderDockItems(); });
        row.addEventListener('dblclick', () => openFileTab(spec));
        row.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/studio-file', JSON.stringify(spec)));
      });
      return;
    }

    // 2. PEER / CREATIVE REVIEWS (Each Review is a Draggable File!)
    if (state.section === 'reviews' || state.section === 'art-reviews') {
      const targetPort = state.section === 'art-reviews' ? 'art' : 'dev';
      const allRevs = (getAdminPeerReviews() || []).filter((r) => (r.portfolio || 'dev') === targetPort);
      const filtered = state.reviewFilter === 'all' ? allRevs : allRevs.filter((r) => r.status === state.reviewFilter);
      pane.innerHTML = `
        <div class="dock-head">
          <div class="dock-head-title">${ICO.sticky}<span>${targetPort === 'art' ? 'Creative Reviews' : 'Peer Reviews'}</span></div>
          <div class="dock-head-actions">
            <button type="button" class="st-icon-btn" id="rev-refresh-btn" title="Refresh">${ICO.reset}</button>
          </div>
        </div>
        <div class="dock-toolbar" style="flex-wrap:wrap;">
          ${['pending', 'approved', 'rejected', 'all'].map((k) => `
            <button type="button" class="dt-chip ${state.reviewFilter === k ? 'is-active' : ''}" data-rf="${k}">${k[0].toUpperCase() + k.slice(1)}</button>
          `).join('')}
        </div>
        <div class="dock-body">
          ${filtered.length ? filtered.map((r) => {
            const key = `review:${targetPort}:${state.section}:${r.id}:`;
            const shown = r.status === 'approved' && r.is_displayed !== false;
            return `
              <div class="tree-standalone-row ${state.activeTabKey === key ? 'is-active' : ''} ${state.pickedKey === key ? 'is-picked' : ''}" draggable="true" data-rev-open="${esc(r.id)}" title="Double-click or drag to File Editor">
                <span class="st-eye-btn ${shown ? 'is-shown' : 'is-hidden'}" style="width:28px;height:28px;pointer-events:none;">${shown ? ICO.eye : ICO.eyeOff}</span>
                <div class="tree-title-btn">
                  <span class="tree-title-text">${esc(r.reviewer_name || 'Reviewer')}</span>
                </div>
              </div>
            `;
          }).join('') : `<div class="dt-empty-inline">No ${state.reviewFilter} reviews.</div>`}
        </div>
      `;
      pane.querySelector('#rev-refresh-btn')?.addEventListener('click', () => refreshAdminPeerReviews());
      pane.querySelectorAll('[data-rf]').forEach((b) => {
        b.addEventListener('click', () => { state.reviewFilter = b.dataset.rf; renderDockItems(); });
      });
      pane.querySelectorAll('[data-rev-open]').forEach((row) => {
        const rev = allRevs.find((x) => String(x.id) === String(row.dataset.revOpen));
        if (!rev) return;
        const spec = { type: 'review', portfolio: targetPort, section: state.section, id: rev.id, title: rev.reviewer_name || 'Review', color: '#d97706' };
        const rkey = `review:${targetPort}:${state.section}:${rev.id}:`;
        row.addEventListener('click', () => { state.pickedKey = rkey; renderDockItems(); });
        row.addEventListener('dblclick', () => openFileTab(spec));
        row.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/studio-file', JSON.stringify(spec)));
      });
      return;
    }

    // 3. BRAND SYSTEMS (Strip Sections -> 5 Individual Strip Files!)
    if (meta.isBrand) {
      const list = cs.branding || [];
      const matches = (it) => {
        const visOk = state.visFilter === 'all' || (state.visFilter === 'shown' ? it.visible !== false : it.visible === false);
        const qOk = !state.searchQuery || `${it.title || ''} ${it.client || ''}`.toLowerCase().includes(state.searchQuery);
        return visOk && qOk;
      };
      const visibleList = state.orderMode ? list.filter((x) => x.visible !== false) : list.filter(matches);

      pane.innerHTML = `
        <div class="dock-head">
          <div class="dock-head-title">${ICO.palette}<span>Brand Systems</span></div>
          <div class="dock-head-actions">
            <button type="button" class="st-icon-btn st-icon-btn--accent" id="add-brand-sec-btn" title="New Strip Section">${ICO.plus}</button>
          </div>
        </div>
        ${renderItemsToolbar(true)}
        <div class="dock-body">
          ${state.orderMode ? renderOrderModeList(visibleList, 'art-branding', 'title') : visibleList.map((b) => {
            const open = state.expandedIds.has(b.id);
            const isVis = b.visible !== false;
            const secKey = `brand-section:art:art-branding:${b.id}:`;
            return `
              <div class="tree-series-block ${isVis ? '' : 'is-hidden'}">
                <div class="tree-row ${state.activeTabKey === secKey ? 'is-active' : ''}" data-brand-row="${esc(b.id)}">
                  <button type="button" class="tree-chev ${open ? 'is-open' : ''}" data-toggle-exp="${esc(b.id)}" aria-label="Expand">
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                  <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" data-eye-brand="${esc(b.id)}" style="width:28px;height:28px;" title="${isVis ? 'Hide' : 'Show'}">${isVis ? ICO.eye : ICO.eyeOff}</button>
                  <button type="button" class="tree-title-btn" data-open-brand="${esc(b.id)}" draggable="true">
                    <span class="tree-title-text">${esc(b.title || 'Brand')}</span>
                  </button>
                  <span class="tree-count">5</span>
                </div>
                ${open ? `
                  <div class="tree-children">
                    ${BRAND_STRIPS.map((st) => {
                      const sk = `brand-strip:art:art-branding:${b.id}:${st.id}`;
                      return `
                        <button type="button" class="tree-child-row ${state.activeTabKey === sk ? 'is-active' : ''}" data-open-strip="${esc(b.id)}:${st.id}" draggable="true">
                          ${st.id === 'palette' ? ICO.palette : (st.id === 'moodboard' || st.id === 'logo' ? ICO.image : ICO.single)}
                          <span class="tree-child-title">${esc(st.label)}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      bindItemsToolbar(pane, list);
      pane.querySelector('#add-brand-sec-btn')?.addEventListener('click', () => {
        const nid = slugId('brand');
        mutateAndSync((ct) => {
          const b = ensureCreativeStudioBucket(ct);
          b.branding.unshift({
            id: nid, title: 'New Brand System', client: '', year: '2026', visible: true,
            coverImage: '', moodImage: '', logoMark: 'MARK',
            fonts: { display: 'Poppins Bold', body: 'Poppins Regular' },
            palette: ['#2a9d74', '#3b6fd8', '#d45d3a', '#c48a1e'],
            summary: '', body: []
          });
        });
        state.expandedIds.add(nid);
        renderSidePanel();
        renderDockItems();
        openFileTab({ type: 'brand-section', portfolio: 'art', section: 'art-branding', id: nid, title: 'New Brand System', color: '#2a9d74' });
      });

      if (state.orderMode) {
        bindOrderModeDrag(pane, list, () => { renderDockItems(); });
        return;
      }

      pane.querySelectorAll('[data-toggle-exp]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.dataset.toggleExp;
          if (state.expandedIds.has(id)) state.expandedIds.delete(id); else state.expandedIds.add(id);
          renderDockItems();
        });
      });
      pane.querySelectorAll('[data-eye-brand]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const item = list.find((x) => x.id === btn.dataset.eyeBrand);
          if (!item) return;
          mutateAndSync(() => { item.visible = item.visible === false; });
          renderDockItems();
          renderFileEditor();
        });
      });
      pane.querySelectorAll('[data-open-brand]').forEach((btn) => {
        const id = btn.dataset.openBrand;
        const b = list.find((x) => x.id === id);
        const spec = { type: 'brand-section', portfolio: 'art', section: 'art-branding', id, title: b?.title || 'Brand', color: '#2a9d74' };
        const bkey = `brand-section:art:art-branding:${id}:`;
        const rowEl = btn.closest('.tree-row');
        if (rowEl) rowEl.classList.toggle('is-picked', state.pickedKey === bkey);
        btn.title = 'Click to expand · Double-click or drag to open';
        btn.addEventListener('click', () => {
          state.pickedKey = bkey;
          if (state.expandedIds.has(id)) state.expandedIds.delete(id); else state.expandedIds.add(id);
          renderDockItems();
        });
        btn.addEventListener('dblclick', () => openFileTab(spec));
        btn.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/studio-file', JSON.stringify(spec)));
      });
      pane.querySelectorAll('[data-open-strip]').forEach((btn) => {
        const [bid, sid] = btn.dataset.openStrip.split(':');
        const b = list.find((x) => x.id === bid);
        const st = BRAND_STRIPS.find((x) => x.id === sid);
        const spec = { type: 'brand-strip', portfolio: 'art', section: 'art-branding', id: bid, subId: sid, title: `${b?.title?.split('·')[0]?.trim() || 'Brand'} · ${st?.label.replace(' Strip', '')}`, color: '#2a9d74' };
        const skey = `brand-strip:art:art-branding:${bid}:${sid}`;
        btn.classList.toggle('is-picked', state.pickedKey === skey);
        btn.title = 'Double-click or drag to File Editor';
        btn.addEventListener('click', () => { state.pickedKey = skey; renderDockItems(); });
        btn.addEventListener('dblclick', () => openFileTab(spec));
        btn.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/studio-file', JSON.stringify(spec)));
      });
      return;
    }

    // 5. CREATIVE COLLECTIONS WITH SERIES + UNIFIED STANDALONE ITEMS (Pubmats, Editorial, Artifacts, Motion)
    if (meta.artKey) {
      const list = cs[meta.artKey] || [];
      const matches = (it) => {
        const visOk = state.visFilter === 'all' || (state.visFilter === 'shown' ? it.visible !== false : it.visible === false);
        const qOk = !state.searchQuery || `${it.title || ''} ${it.subtitle || ''} ${it.client || ''}`.toLowerCase().includes(state.searchQuery);
        return visOk && qOk;
      };
      const filtered = state.orderMode ? list.filter((x) => x.visible !== false) : list.filter(matches);
      const seriesList = filtered.filter((x) => isSeriesObj(x));
      const standaloneList = filtered.filter((x) => !isSeriesObj(x));

      const addHtml = meta.supportsSeries
        ? `
          <div class="st-add-menu-wrap">
            <button type="button" class="st-icon-btn st-icon-btn--accent" id="ide-add-trigger" title="Add">${ICO.plus}</button>
            <div class="st-add-dropdown" id="ide-add-menu" hidden>
              <button type="button" class="st-add-opt" id="ide-add-item">${ICO.single}<span>New Item</span></button>
              <button type="button" class="st-add-opt" id="ide-add-series">${ICO.series}<span>New Series</span></button>
            </div>
          </div>
        `
        : `<button type="button" class="st-icon-btn st-icon-btn--accent" id="ide-add-item" title="New Item">${ICO.plus}</button>`;

      pane.innerHTML = `
        <div class="dock-head">
          <div class="dock-head-title">${ICO[meta.ico]}<span>${esc(meta.label)}</span></div>
          <div class="dock-head-actions">${addHtml}</div>
        </div>
        ${renderItemsToolbar(meta.supportsSeries)}
        <div class="dock-body">
          ${state.orderMode ? renderOrderModeList(filtered, state.section, 'title') : `
            ${meta.supportsSeries ? `<div class="tree-group-label">Series (${seriesList.length})</div>` : ''}
            ${seriesList.map((s) => {
              const open = state.expandedIds.has(s.id);
              const isVis = s.visible !== false;
              const sk = `series:art:${state.section}:${s.id}:`;
              const works = Array.isArray(s.works) ? s.works : [];
              return `
                <div class="tree-series-block ${isVis ? '' : 'is-hidden'}" data-drop-series="${esc(s.id)}">
                  <div class="tree-row ${state.activeTabKey === sk ? 'is-active' : ''}">
                    <button type="button" class="tree-chev ${open ? 'is-open' : ''}" data-toggle-exp="${esc(s.id)}" aria-label="Expand">
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                    <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" data-eye-art="${esc(s.id)}" style="width:28px;height:28px;" title="${isVis ? 'Hide' : 'Show'}">${isVis ? ICO.eye : ICO.eyeOff}</button>
                    <button type="button" class="tree-title-btn" data-open-series="${esc(s.id)}" draggable="true">
                      <span class="tree-title-text">${esc(s.title || 'Untitled Series')}</span>
                    </button>
                    <span class="tree-count">${works.length}</span>
                  </div>
                  ${open ? `
                    <div class="tree-children">
                      ${works.length ? works.map((w, wi) => {
                        const wk = `item:art:${state.section}:${s.id}:${wi}`;
                        return `
                          <button type="button" class="tree-child-row ${state.activeTabKey === wk ? 'is-active' : ''}" data-open-child="${esc(s.id)}:${wi}" draggable="true">
                            ${ICO.single}
                            <span class="tree-child-title">${esc(w.title || `Item ${wi + 1}`)}</span>
                          </button>
                        `;
                      }).join('') : `<div class="dt-empty-inline" style="padding:8px;font-size:0.74rem;">Drop any item here</div>`}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}

            ${meta.supportsSeries ? `<div class="tree-group-label" style="margin-top:6px;">Items (${standaloneList.length})</div>` : ''}
            <div class="tree-drop-zone" id="ide-standalone-drop">
              ${standaloneList.length ? standaloneList.map((it) => {
                const isVis = it.visible !== false;
                const ik = `item:art:${state.section}:${it.id}:`;
                return `
                  <div class="tree-standalone-row ${isVis ? '' : 'is-hidden'} ${state.activeTabKey === ik ? 'is-active' : ''}" draggable="true" data-drag-standalone="${esc(it.id)}">
                    <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" data-eye-art="${esc(it.id)}" style="width:28px;height:28px;" title="${isVis ? 'Hide' : 'Show'}">${isVis ? ICO.eye : ICO.eyeOff}</button>
                    <button type="button" class="tree-title-btn" data-open-standalone="${esc(it.id)}">
                      ${ICO.single}
                      <span class="tree-title-text">${esc(it.title || 'Untitled Item')}</span>
                    </button>
                  </div>
                `;
              }).join('') : `<div class="dt-empty-inline" style="padding:10px;font-size:0.76rem;">No standalone items</div>`}
            </div>
          `}
        </div>
      `;

      bindItemsToolbar(pane, list);
      const addTrig = pane.querySelector('#ide-add-trigger');
      const addMenu = pane.querySelector('#ide-add-menu');
      if (addTrig && addMenu) {
        addTrig.addEventListener('click', (e) => { e.stopPropagation(); addMenu.hidden = !addMenu.hidden; });
        document.addEventListener('click', () => { addMenu.hidden = true; }, { once: true });
      }
      const createArt = (asSeries) => {
        const nid = slugId(asSeries ? 'series' : 'item');
        mutateAndSync((ct) => {
          const bucket = ensureCreativeStudioBucket(ct)[meta.artKey];
          bucket.unshift({
            id: nid,
            itemType: asSeries ? 'series' : 'item',
            title: asSeries ? 'New Series' : 'New Item',
            subtitle: '', client: '', year: '2026', visible: true,
            coverImage: '', palette: ['#3b6fd8', '#d45d3a', '#2a9d74', '#c48a1e'],
            summary: '', body: [],
            works: asSeries ? [] : undefined
          });
        });
        if (asSeries) state.expandedIds.add(nid);
        renderSidePanel();
        renderDockItems();
        openFileTab({ type: asSeries ? 'series' : 'item', portfolio: 'art', section: state.section, id: nid, title: asSeries ? 'New Series' : 'New Item', color: meta.color });
      };
      pane.querySelector('#ide-add-item')?.addEventListener('click', () => createArt(false));
      pane.querySelector('#ide-add-series')?.addEventListener('click', () => createArt(true));

      if (state.orderMode) {
        bindOrderModeDrag(pane, list, () => renderDockItems());
        return;
      }

      pane.querySelectorAll('[data-toggle-exp]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.dataset.toggleExp;
          if (state.expandedIds.has(id)) state.expandedIds.delete(id); else state.expandedIds.add(id);
          renderDockItems();
        });
      });
      pane.querySelectorAll('[data-eye-art]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const it = list.find((x) => x.id === btn.dataset.eyeArt);
          if (!it) return;
          mutateAndSync(() => { it.visible = it.visible === false; });
          renderDockItems();
          renderFileEditor();
        });
      });
      pane.querySelectorAll('[data-open-series]').forEach((btn) => {
        const id = btn.dataset.openSeries;
        const s = list.find((x) => x.id === id);
        const spec = { type: 'series', portfolio: 'art', section: state.section, id, title: s?.title || 'Series', color: meta.color };
        const skey = `series:art:${state.section}:${id}:`;
        const rowEl = btn.closest('.tree-row');
        if (rowEl) rowEl.classList.toggle('is-picked', state.pickedKey === skey);
        btn.title = 'Click to expand · Double-click or drag to open';
        btn.addEventListener('click', () => {
          state.pickedKey = skey;
          if (state.expandedIds.has(id)) state.expandedIds.delete(id); else state.expandedIds.add(id);
          renderDockItems();
        });
        btn.addEventListener('dblclick', () => openFileTab(spec));
        btn.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/studio-file', JSON.stringify(spec)));
      });
      pane.querySelectorAll('[data-open-child]').forEach((btn) => {
        const [sid, wiStr] = btn.dataset.openChild.split(':');
        const wi = parseInt(wiStr, 10);
        const s = list.find((x) => x.id === sid);
        const w = s?.works?.[wi];
        const spec = { type: 'item', portfolio: 'art', section: state.section, id: sid, subId: wi, title: w?.title || `Item ${wi + 1}`, color: meta.color };
        const ckey = `item:art:${state.section}:${sid}:${wi}`;
        btn.classList.toggle('is-picked', state.pickedKey === ckey);
        btn.title = 'Double-click or drag to File Editor';
        btn.addEventListener('click', () => { state.pickedKey = ckey; renderDockItems(); });
        btn.addEventListener('dblclick', () => openFileTab(spec));
        btn.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/studio-file', JSON.stringify(spec));
          e.dataTransfer.setData('text/studio-move-child', JSON.stringify({ sec: meta.artKey, seriesId: sid, workIdx: wi }));
        });
      });
      pane.querySelectorAll('[data-drag-standalone]').forEach((row) => {
        const id = row.dataset.dragStandalone;
        const it = list.find((x) => x.id === id);
        const spec = { type: 'item', portfolio: 'art', section: state.section, id, title: it?.title || 'Item', color: meta.color };
        const ikey = `item:art:${state.section}:${id}:`;
        row.classList.toggle('is-picked', state.pickedKey === ikey);
        row.title = 'Double-click or drag to File Editor';
        row.querySelector('[data-open-standalone]')?.addEventListener('click', () => { state.pickedKey = ikey; renderDockItems(); });
        row.querySelector('[data-open-standalone]')?.addEventListener('dblclick', () => openFileTab(spec));
        row.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/studio-file', JSON.stringify(spec));
          e.dataTransfer.setData('text/studio-move-item', JSON.stringify({ sec: meta.artKey, itemId: id }));
        });
      });

      // Drag Standalone Item INTO a Series (OR drag child Item from another Series into this Series!)
      pane.querySelectorAll('[data-drop-series]').forEach((box) => {
        const targetSid = box.dataset.dropSeries;
        box.addEventListener('dragover', (e) => {
          if (e.dataTransfer.types.includes('text/studio-move-item') || e.dataTransfer.types.includes('text/studio-move-child')) {
            e.preventDefault();
            box.classList.add('is-drag-over');
          }
        });
        box.addEventListener('dragleave', () => box.classList.remove('is-drag-over'));
        box.addEventListener('drop', (e) => {
          box.classList.remove('is-drag-over');
          const rawItem = e.dataTransfer.getData('text/studio-move-item');
          const rawChild = e.dataTransfer.getData('text/studio-move-child');
          if (rawItem) {
            e.preventDefault();
            const { sec, itemId } = JSON.parse(rawItem);
            if (sec !== meta.artKey || itemId === targetSid) return;
            mutateAndSync((ct) => {
              const arr = ensureCreativeStudioBucket(ct)[meta.artKey];
              const idx = arr.findIndex((x) => x.id === itemId);
              const target = arr.find((x) => x.id === targetSid);
              if (idx < 0 || !target) return;
              const [moved] = arr.splice(idx, 1);
              if (!Array.isArray(target.works)) target.works = [];
              target.itemType = 'series';
              target.works.push({
                id: moved.id,
                title: moved.title || 'Untitled',
                caption: moved.summary || '',
                image: moved.coverImage || '',
                year: moved.year || '2026'
              });
            });
            state.expandedIds.add(targetSid);
            renderSidePanel();
            renderDockItems();
            renderFileEditor();
            toast('Moved item into series');
          } else if (rawChild) {
            e.preventDefault();
            const { sec, seriesId, workIdx } = JSON.parse(rawChild);
            if (sec !== meta.artKey || seriesId === targetSid) return;
            mutateAndSync((ct) => {
              const arr = ensureCreativeStudioBucket(ct)[meta.artKey];
              const src = arr.find((x) => x.id === seriesId);
              const dst = arr.find((x) => x.id === targetSid);
              if (!src?.works?.[workIdx] || !dst) return;
              const [w] = src.works.splice(workIdx, 1);
              if (!Array.isArray(dst.works)) dst.works = [];
              dst.works.push(w);
            });
            state.expandedIds.add(targetSid);
            renderDockItems();
            renderFileEditor();
            toast('Moved item to series');
          }
        });
      });

      // Drag Child Item OUT of a Series -> Standalone Item!
      const standZone = pane.querySelector('#ide-standalone-drop');
      if (standZone) {
        standZone.addEventListener('dragover', (e) => {
          if (e.dataTransfer.types.includes('text/studio-move-child')) {
            e.preventDefault();
            standZone.classList.add('is-drag-over');
          }
        });
        standZone.addEventListener('dragleave', () => standZone.classList.remove('is-drag-over'));
        standZone.addEventListener('drop', (e) => {
          standZone.classList.remove('is-drag-over');
          const rawChild = e.dataTransfer.getData('text/studio-move-child');
          if (!rawChild) return;
          e.preventDefault();
          const { sec, seriesId, workIdx } = JSON.parse(rawChild);
          if (sec !== meta.artKey) return;
          mutateAndSync((ct) => {
            const arr = ensureCreativeStudioBucket(ct)[meta.artKey];
            const src = arr.find((x) => x.id === seriesId);
            if (!src?.works?.[workIdx]) return;
            const [w] = src.works.splice(workIdx, 1);
            arr.push({
              id: w.id || slugId('item'),
              itemType: 'item',
              title: w.title || 'Untitled Item',
              subtitle: '',
              client: src.client || '',
              year: w.year || src.year || '2026',
              visible: true,
              coverImage: w.image || '',
              palette: Array.isArray(src.palette) ? [...src.palette] : ['#3b6fd8', '#d45d3a'],
              summary: w.caption || '',
              body: []
            });
          });
          renderSidePanel();
          renderDockItems();
          renderFileEditor();
          toast('Moved out as standalone item');
        });
      }
      return;
    }

    // 6. DEV STUDIO SECTIONS (Projects, Experience, Achievements, Certifications, Tech Stack)
    const devMap = {
      projects: { key: 'projects', nameKey: 'name', def: () => ({ id: slugId('proj'), name: 'New Project', kicker: 'PROJECT', lead: '', tags: ['Web'], coverImage: '', repoUrl: '', liveUrl: '', body: [''], takeaway: { title: '// KEY TAKEAWAY', body: '' }, visible: true }) },
      experience: { key: 'experience', nameKey: 'org', def: () => ({ id: slugId('exp'), org: 'Organization', role: 'Role', period: '2026', coverImage: '', body: [''], visible: true }) },
      achievements: { key: 'achievements', nameKey: 'title', def: () => ({ id: slugId('ach'), title: 'New Honor', year: '2026', tag: 'AWARD', meta: '', coverImage: '', body: [''], visible: true }) },
      certifications: { key: 'certifications', nameKey: 'title', def: () => ({ id: slugId('cert'), title: 'New Certification', year: '2026', tag: 'CERTIFIED', issuer: '', credentialUrl: '', coverImage: '', body: [''], visible: true }) },
      stack: { key: 'techStack', nameKey: 'label', def: () => ({ id: slugId('stk'), label: 'NEW CATEGORY', code: 'CAT', items: [], visible: true }) }
    };
    const dCfg = devMap[state.section];
    if (!dCfg) return;
    if (!Array.isArray(c[dCfg.key])) c[dCfg.key] = [];
    const list = c[dCfg.key];
    const matches = (it) => {
      const visOk = state.visFilter === 'all' || (state.visFilter === 'shown' ? it.visible !== false : it.visible === false);
      const qOk = !state.searchQuery || String(it[dCfg.nameKey] || '').toLowerCase().includes(state.searchQuery);
      return visOk && qOk;
    };
    const visibleList = state.orderMode ? list.filter((x) => x.visible !== false) : list.filter(matches);

    pane.innerHTML = `
      <div class="dock-head">
        <div class="dock-head-title">${ICO[meta.ico]}<span>${esc(meta.label)}</span></div>
        <div class="dock-head-actions">
          <button type="button" class="st-icon-btn st-icon-btn--accent" id="dev-add-btn" title="Add">${ICO.plus}</button>
        </div>
      </div>
      ${renderItemsToolbar(false)}
      <div class="dock-body">
        ${state.orderMode ? renderOrderModeList(visibleList, state.section, dCfg.nameKey) : visibleList.map((it) => {
          const isVis = it.visible !== false;
          const k = `dev-item:dev:${state.section}:${it.id}:`;
          return `
            <div class="tree-standalone-row ${isVis ? '' : 'is-hidden'} ${state.activeTabKey === k ? 'is-active' : ''}" draggable="true" data-dev-row="${esc(it.id)}">
              <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" data-eye-dev="${esc(it.id)}" style="width:28px;height:28px;" title="${isVis ? 'Hide' : 'Show'}">${isVis ? ICO.eye : ICO.eyeOff}</button>
              <button type="button" class="tree-title-btn" data-open-dev="${esc(it.id)}">
                <span class="tree-title-text">${esc(it[dCfg.nameKey] || 'Untitled')}</span>
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    bindItemsToolbar(pane, list);
    pane.querySelector('#dev-add-btn')?.addEventListener('click', () => {
      const rec = dCfg.def();
      mutateAndSync((ct) => {
        if (!Array.isArray(ct[dCfg.key])) ct[dCfg.key] = [];
        ct[dCfg.key].unshift(rec);
      });
      renderSidePanel();
      renderDockItems();
      openFileTab({ type: 'dev-item', portfolio: 'dev', section: state.section, id: rec.id, title: rec[dCfg.nameKey], color: meta.color });
    });

    if (state.orderMode) {
      bindOrderModeDrag(pane, list, () => renderDockItems());
      return;
    }

    pane.querySelectorAll('[data-eye-dev]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const it = list.find((x) => x.id === btn.dataset.eyeDev);
        if (!it) return;
        mutateAndSync(() => { it.visible = it.visible === false; });
        renderDockItems();
        renderFileEditor();
      });
    });
    pane.querySelectorAll('[data-dev-row]').forEach((row) => {
      const id = row.dataset.devRow;
      const it = list.find((x) => x.id === id);
      const spec = { type: 'dev-item', portfolio: 'dev', section: state.section, id, title: it?.[dCfg.nameKey] || 'Item', color: meta.color };
      const dkey = `dev-item:dev:${state.section}:${id}:`;
      row.classList.toggle('is-picked', state.pickedKey === dkey);
      row.title = 'Double-click or drag to File Editor';
      row.querySelector('[data-open-dev]')?.addEventListener('click', () => { state.pickedKey = dkey; renderDockItems(); });
      row.querySelector('[data-open-dev]')?.addEventListener('dblclick', () => openFileTab(spec));
      row.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/studio-file', JSON.stringify(spec)));
    });
  }

  function renderItemsToolbar(hasLayers) {
    return `
      <div class="dock-toolbar">
        <div class="dt-search-wrap" style="height:34px;">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="search" class="dt-search-input" id="ide-item-search" value="${esc(state.searchQuery)}" placeholder="Search…" />
        </div>
        ${hasLayers ? `<button type="button" class="st-icon-btn" id="ide-collapse-layers" style="width:32px;height:32px;" title="Collapse All Series">${ICO.collapse}</button>` : ''}
        <div class="dt-vis-filter-seg">
          <button type="button" class="dt-vis-seg-btn ${state.visFilter === 'all' ? 'is-active' : ''}" data-vf="all" title="All">${ICO.all}</button>
          <button type="button" class="dt-vis-seg-btn ${state.visFilter === 'shown' ? 'is-active' : ''}" data-vf="shown" title="Visible">${ICO.eye}</button>
          <button type="button" class="dt-vis-seg-btn ${state.visFilter === 'hidden' ? 'is-active' : ''}" data-vf="hidden" title="Hidden">${ICO.eyeOff}</button>
        </div>
        <button type="button" class="st-icon-btn ${state.orderMode ? 'is-active' : ''}" id="ide-order-mode" style="width:32px;height:32px;" title="Order Mode (Drag Shown Layers)">${ICO.grip}</button>
      </div>
    `;
  }

  function bindItemsToolbar(pane) {
    const inp = pane.querySelector('#ide-item-search');
    inp?.addEventListener('input', () => {
      state.searchQuery = inp.value.trim().toLowerCase();
      renderDockItems();
      const next = document.getElementById('ide-item-search');
      if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
    });
    pane.querySelector('#ide-collapse-layers')?.addEventListener('click', () => {
      state.expandedIds.clear();
      renderDockItems();
    });
    pane.querySelectorAll('[data-vf]').forEach((b) => {
      b.addEventListener('click', () => { state.visFilter = b.dataset.vf; renderDockItems(); });
    });
    pane.querySelector('#ide-order-mode')?.addEventListener('click', () => {
      state.orderMode = !state.orderMode;
      renderDockItems();
    });
  }

  function renderOrderModeList(shownItems, sec, nameKey) {
    if (!shownItems.length) return `<div class="dt-empty-inline">No visible items to order.</div>`;
    return `
      <div class="tree-group-label">Drag layers to set live order</div>
      ${shownItems.map((it, i) => `
        <div class="order-layer-row" draggable="true" data-order-id="${esc(it.id)}">
          ${ICO.grip}
          <span class="order-idx">${String(i + 1).padStart(2, '0')}</span>
          ${isSeriesObj(it) ? ICO.series : ICO.single}
          <span class="tree-title-text">${esc(it[nameKey] || it.title || 'Untitled')}</span>
        </div>
      `).join('')}
    `;
  }

  function bindOrderModeDrag(pane, masterList, onDone) {
    let dragId = null;
    pane.querySelectorAll('[data-order-id]').forEach((row) => {
      row.addEventListener('dragstart', (e) => {
        dragId = row.dataset.orderId;
        e.dataTransfer.setData('text/plain', dragId);
      });
      row.addEventListener('dragover', (e) => {
        if (!dragId || dragId === row.dataset.orderId) return;
        e.preventDefault();
        row.classList.add('is-drag-over');
      });
      row.addEventListener('dragleave', () => row.classList.remove('is-drag-over'));
      row.addEventListener('drop', (e) => {
        row.classList.remove('is-drag-over');
        const targetId = row.dataset.orderId;
        if (!dragId || !targetId || dragId === targetId) return;
        e.preventDefault();
        mutateAndSync(() => {
          const a = masterList.findIndex((x) => x.id === dragId);
          const b = masterList.findIndex((x) => x.id === targetId);
          if (a >= 0 && b >= 0) {
            const [moved] = masterList.splice(a, 1);
            masterList.splice(b, 0, moved);
          }
        });
        dragId = null;
        onDone?.();
      });
    });
  }

  // ==========================================================================
  // 3. RIGHTMOST IDE FILE EDITOR (Browser Tabs + Distinct File Types)
  // ==========================================================================
  function getTabIcon(type) {
    if (type === 'series') return ICO.series;
    if (type === 'item') return ICO.single;
    if (type === 'brand-section') return ICO.palette;
    if (type === 'brand-strip') return ICO.layers;
    if (type === 'text') return ICO.clipboard;
    if (type === 'photo' || type === 'media') return ICO.image;
    if (type === 'review') return ICO.sticky;
    if (type === 'assets-manager') return ICO.folder;
    return ICO.laptop;
  }

  function renderFileEditor() {
    const tabbar = document.getElementById('fe-tabbar');
    const canvas = document.getElementById('fe-canvas');
    const editorEl = document.getElementById('file-editor');
    if (!tabbar || !canvas || !editorEl) return;

    // Wire File Editor as global drop target to open dragged items/media/reviews as tabs!
    if (!editorEl.dataset.dropWired) {
      editorEl.dataset.dropWired = '1';
      editorEl.addEventListener('dragover', (e) => {
        if (e.dataTransfer.types.includes('text/studio-file')) {
          e.preventDefault();
          editorEl.classList.add('is-drop-ready');
        }
      });
      editorEl.addEventListener('dragleave', () => editorEl.classList.remove('is-drop-ready'));
      editorEl.addEventListener('drop', (e) => {
        editorEl.classList.remove('is-drop-ready');
        if (e.target.closest('.dt-cover-row')) return; // let media field dropzone handle it!
        const raw = e.dataTransfer.getData('text/studio-file');
        if (!raw) return;
        e.preventDefault();
        try { openFileTab(JSON.parse(raw)); } catch {}
      });
    }

    // Fixed Left Action Bar (Close All + Expand/Collapse All — NEVER scrolled!) + Scrollable Tabs Strip
    const hasTabs = state.openTabs.length > 0;
    tabbar.innerHTML = `
      <div class="fe-tab-fixed">
        <button type="button" class="st-icon-btn" id="fe-close-all" style="width:32px;height:32px;" title="Close All Files" aria-label="Close All Files" ${hasTabs ? '' : 'disabled'}>${ICO.closeAll}</button>
        <button type="button" class="st-icon-btn" id="fe-expand-all" style="width:32px;height:32px;" title="Expand / Collapse All" aria-label="Expand or Collapse All" ${hasTabs ? '' : 'disabled'}>${ICO.collapse}</button>
      </div>
      <div class="fe-tabs-strip" id="fe-tabs-strip">
        ${state.openTabs.map((t) => `
          <div class="fe-tab ${t.key === state.activeTabKey ? 'is-active' : ''}" role="tab" draggable="true" data-tab-key="${esc(t.key)}" style="--tab-c:${esc(t.color || '#4c6ef5')};">
            <span class="fe-tab-ico">${getTabIcon(t.type)}</span>
            <span class="fe-tab-title">${esc(t.title || 'Untitled')}</span>
            <button type="button" class="fe-tab-close" data-tab-close="${esc(t.key)}" title="Close Tab">&times;</button>
          </div>
        `).join('')}
      </div>
    `;

    const strip = tabbar.querySelector('#fe-tabs-strip');
    strip?.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        strip.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });

    tabbar.querySelector('#fe-close-all')?.addEventListener('click', () => {
      state.openTabs = [];
      state.activeTabKey = null;
      renderDockItems();
      renderFileEditor();
    });

    let dragTabKey = null;
    tabbar.querySelectorAll('.fe-tab').forEach((el) => {
      const k = el.dataset.tabKey;
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-tab-close]')) return;
        state.activeTabKey = k;
        renderDockItems();
        renderFileEditor();
      });
      el.addEventListener('auxclick', (e) => { if (e.button === 1) closeFileTab(k); });
      el.addEventListener('dragstart', () => { dragTabKey = k; });
      el.addEventListener('dragover', (e) => { if (dragTabKey && dragTabKey !== k) e.preventDefault(); });
      el.addEventListener('drop', (e) => {
        if (!dragTabKey || dragTabKey === k) return;
        e.preventDefault();
        const a = state.openTabs.findIndex((x) => x.key === dragTabKey);
        const b = state.openTabs.findIndex((x) => x.key === k);
        if (a >= 0 && b >= 0) {
          const [m] = state.openTabs.splice(a, 1);
          state.openTabs.splice(b, 0, m);
          renderFileEditor();
        }
        dragTabKey = null;
      });
    });
    tabbar.querySelectorAll('[data-tab-close]').forEach((b) => {
      b.addEventListener('click', (e) => { e.stopPropagation(); closeFileTab(b.dataset.tabClose); });
    });

    const activeTab = state.openTabs.find((t) => t.key === state.activeTabKey);
    if (!activeTab) {
      canvas.innerHTML = `
        <div class="fe-empty">
          ${ICO.layers}
          <div><strong>File Editor</strong></div>
          <div>Double-click or drag any item, series, strip, review, or media file here to open it.</div>
        </div>
      `;
      return;
    }

    canvas.style.setProperty('--sec-color', activeTab.color || '#4c6ef5');
    renderActiveFile(canvas, activeTab);
    enhanceTextareas(canvas, activeTab);
    enhanceCustomSelects(canvas);
    wirePreviewLightboxes(canvas);
    wireMediaDropTargets(canvas);

    tabbar.querySelector('#fe-expand-all')?.addEventListener('click', () => {
      const accs = Array.from(canvas.querySelectorAll('details.st-acc'));
      const anyOpen = accs.length ? accs.some((d) => d.open) : Array.from(canvas.querySelectorAll('textarea.st-textarea')).some((t) => t.classList.contains('is-expanded'));
      const next = !anyOpen;
      accs.forEach((d) => { d.open = next; });
      canvas.querySelectorAll('.st-expand-field-btn').forEach((b) => {
        if (b.classList.contains('is-expanded') !== next) b.click();
      });
      const btn = tabbar.querySelector('#fe-expand-all');
      if (btn) btn.innerHTML = next ? ICO.collapse : ICO.expand;
    });
  }

  // ==========================================================================
  // RENDERERS FOR EACH DISTINCT FILE TYPE
  // ==========================================================================
  function renderActiveFile(canvas, tab) {
    const c = workspaceStore.content || {};
    const cs = ensureCreativeStudioBucket(c);

    // A. SERIES FILE
    if (tab.type === 'series') {
      const secMeta = getSectionMeta(tab.section, 'art');
      const list = cs[secMeta.artKey] || [];
      const item = list.find((x) => x.id === tab.id);
      if (!item) { closeFileTab(tab.key); return; }
      const works = Array.isArray(item.works) ? item.works : [];
      const isVis = item.visible !== false;

      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.series}<div class="dt-head-title" id="fe-h">${esc(item.title || 'Series')}</div></div>
            <div class="dt-head-actions">
              <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" id="fe-eye" title="${isVis ? 'Hide' : 'Show'}">${isVis ? ICO.eye : ICO.eyeOff}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="fe-del" title="Delete Series">${ICO.trash}</button>
            </div>
          </div>

          <details class="st-acc" open>
            <summary class="st-acc-head"><span class="st-acc-title">Series Info</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
            <div class="st-acc-body">
              <div class="dt-cover-row">
                ${item.coverImage ? `<img class="dt-mini-thumb" src="${esc(item.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
                <input class="st-input" data-sf="coverImage" value="${esc(item.coverImage || '')}" placeholder="Drop cover from Media Pool or paste URL" />
                <button type="button" class="st-icon-btn" id="fe-pick-cover" title="Choose Image">${ICO.image}</button>
              </div>
              <div class="dt-grid-2">
                <div class="st-field"><label>Series Title</label><input class="st-input" data-sf="title" value="${esc(item.title || '')}" /></div>
                <div class="st-field"><label>${secMeta.artKey === 'pubmats' ? 'Subtitle' : 'Year'}</label><input class="st-input" data-sf="${secMeta.artKey === 'pubmats' ? 'subtitle' : 'year'}" value="${esc(secMeta.artKey === 'pubmats' ? (item.subtitle || '') : (item.year || '2026'))}" /></div>
              </div>
              <div class="dt-grid-2">
                <div class="st-field"><label>Client</label><input class="st-input" data-sf="client" value="${esc(item.client || '')}" /></div>
                <div class="st-field"><label>Year</label><input class="st-input" data-sf="year" value="${esc(item.year || '2026')}" /></div>
              </div>
              <div class="st-field">
                <label>Colors</label>
                ${renderColorBoxesHtml(item.palette, 'series-pal')}
              </div>
              <div class="st-field"><label>Summary</label><textarea class="st-textarea" data-sf="summary">${esc(item.summary || '')}</textarea></div>
            </div>
          </details>

          <details class="st-acc" open>
            <summary class="st-acc-head"><span class="st-acc-title">Items Inside (${works.length})</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
            <div class="st-acc-body">
              <div style="display:flex;justify-content:flex-end;">
                <button type="button" class="st-pill-btn st-pill-btn--primary" id="fe-add-child">${ICO.plus}<span>Add Item</span></button>
              </div>
              <div class="fe-child-grid">
                ${works.length ? works.map((w, wi) => `
                  <button type="button" class="fe-child-card" data-open-child-tab="${wi}">
                    ${w.image ? `<img class="fe-child-thumb" src="${esc(w.image)}" alt="" />` : `<span class="fe-child-thumb"></span>`}
                    <span class="fe-child-meta">
                      <span class="fe-child-title">${esc(w.title || `Item ${wi + 1}`)}</span>
                      <span class="fe-child-sub">${esc(w.year || item.year || '2026')}</span>
                    </span>
                  </button>
                `).join('') : `<div class="dt-empty-inline">No items in this series yet.</div>`}
              </div>
            </div>
          </details>
        </div>
      `;

      canvas.querySelectorAll('[data-sf]').forEach((el) => {
        el.addEventListener('input', () => {
          mutateAndSync(() => { item[el.dataset.sf] = el.value; });
          if (el.dataset.sf === 'title') {
            const h = canvas.querySelector('#fe-h'); if (h) h.textContent = el.value || 'Series';
            updateTabTitle(tab.key, el.value || 'Series');
            renderDockItems();
          }
        });
      });
      bindColorBoxes(canvas, 'series-pal', () => item.palette, (arr) => { item.palette = arr; }, () => renderFileEditor());
      canvas.querySelector('#fe-pick-cover')?.addEventListener('click', () => {
        openAssetPicker(secMeta.artKey, (url) => { mutateAndSync(() => { item.coverImage = url; }); renderFileEditor(); });
      });
      canvas.querySelector('#fe-eye')?.addEventListener('click', () => {
        mutateAndSync(() => { item.visible = item.visible === false; });
        renderDockItems(); renderFileEditor();
      });
      canvas.querySelector('#fe-del')?.addEventListener('click', () => {
        if (!confirm('Delete this series?')) return;
        mutateAndSync(() => { const i = list.findIndex((x) => x.id === item.id); if (i >= 0) list.splice(i, 1); });
        closeFileTab(tab.key); renderSidePanel(); renderDockItems();
      });
      canvas.querySelector('#fe-add-child')?.addEventListener('click', () => {
        let nextIdx = 0;
        mutateAndSync(() => {
          if (!Array.isArray(item.works)) item.works = [];
          item.works.push({ id: slugId('item'), title: 'New Item', caption: '', image: '', year: item.year || '2026' });
          nextIdx = item.works.length - 1;
        });
        state.expandedIds.add(item.id);
        renderDockItems();
        openFileTab({ type: 'item', portfolio: 'art', section: tab.section, id: item.id, subId: nextIdx, title: 'New Item', color: tab.color });
      });
      canvas.querySelectorAll('[data-open-child-tab]').forEach((btn) => {
        const wi = parseInt(btn.dataset.openChildTab, 10);
        const w = item.works[wi];
        btn.addEventListener('click', () => openFileTab({ type: 'item', portfolio: 'art', section: tab.section, id: item.id, subId: wi, title: w?.title || `Item ${wi + 1}`, color: tab.color }));
      });
      return;
    }

    // B. UNIFIED ITEM FILE (Identical whether Standalone or inside a Series!)
    if (tab.type === 'item') {
      const secMeta = getSectionMeta(tab.section, 'art');
      const list = cs[secMeta.artKey] || [];
      const parentOrItem = list.find((x) => x.id === tab.id);
      if (!parentOrItem) { closeFileTab(tab.key); return; }
      const isChild = tab.subId !== undefined && tab.subId !== '' && tab.subId !== null;
      const item = isChild ? parentOrItem.works?.[parseInt(tab.subId, 10)] : parentOrItem;
      if (!item) { closeFileTab(tab.key); return; }

      const imgKey = isChild ? 'image' : 'coverImage';
      const descKey = isChild ? 'caption' : 'summary';

      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.single}<div class="dt-head-title" id="fe-h">${esc(item.title || 'Item')}</div></div>
            <div class="dt-head-actions">
              ${isChild
                ? `<button type="button" class="st-pill-btn" id="fe-open-parent">${ICO.series}<span>Parent Series</span></button>`
                : `<button type="button" class="st-eye-btn ${item.visible !== false ? 'is-shown' : 'is-hidden'}" id="fe-eye">${item.visible !== false ? ICO.eye : ICO.eyeOff}</button>`}
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="fe-del" title="Delete Item">${ICO.trash}</button>
            </div>
          </div>

          <details class="st-acc" open>
            <summary class="st-acc-head"><span class="st-acc-title">Artwork &amp; Details</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
            <div class="st-acc-body">
              <div class="dt-cover-row">
                ${item[imgKey] ? `<img class="dt-mini-thumb" src="${esc(item[imgKey])}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
                <input class="st-input" data-if="${imgKey}" value="${esc(item[imgKey] || '')}" placeholder="Drop image from Media Pool or paste URL" />
                <button type="button" class="st-icon-btn" id="fe-pick-img" title="Choose Image">${ICO.image}</button>
              </div>
              <div class="dt-grid-2">
                <div class="st-field"><label>Title</label><input class="st-input" data-if="title" value="${esc(item.title || '')}" /></div>
                <div class="st-field"><label>Year</label><input class="st-input" data-if="year" value="${esc(item.year || '2026')}" /></div>
              </div>
              ${!isChild ? `
                <div class="dt-grid-2">
                  <div class="st-field"><label>Client</label><input class="st-input" data-if="client" value="${esc(item.client || '')}" /></div>
                  <div class="st-field"><label>Colors</label>${renderColorBoxesHtml(item.palette, 'item-pal')}</div>
                </div>
              ` : ''}
              <div class="st-field"><label>Notes</label><textarea class="st-textarea" data-if="${descKey}">${esc(item[descKey] || '')}</textarea></div>
            </div>
          </details>
        </div>
      `;

      canvas.querySelectorAll('[data-if]').forEach((el) => {
        el.addEventListener('input', () => {
          mutateAndSync(() => { item[el.dataset.if] = el.value; });
          if (el.dataset.if === 'title') {
            const h = canvas.querySelector('#fe-h'); if (h) h.textContent = el.value || 'Item';
            updateTabTitle(tab.key, el.value || 'Item');
            renderDockItems();
          }
        });
      });
      if (!isChild) bindColorBoxes(canvas, 'item-pal', () => item.palette, (arr) => { item.palette = arr; }, () => renderFileEditor());
      canvas.querySelector('#fe-pick-img')?.addEventListener('click', () => {
        openAssetPicker(secMeta.artKey, (url) => { mutateAndSync(() => { item[imgKey] = url; }); renderFileEditor(); });
      });
      canvas.querySelector('#fe-open-parent')?.addEventListener('click', () => {
        openFileTab({ type: 'series', portfolio: 'art', section: tab.section, id: parentOrItem.id, title: parentOrItem.title || 'Series', color: tab.color });
      });
      canvas.querySelector('#fe-eye')?.addEventListener('click', () => {
        mutateAndSync(() => { item.visible = item.visible === false; });
        renderDockItems(); renderFileEditor();
      });
      canvas.querySelector('#fe-del')?.addEventListener('click', () => {
        if (!confirm('Delete this item?')) return;
        mutateAndSync(() => {
          if (isChild) parentOrItem.works.splice(parseInt(tab.subId, 10), 1);
          else { const i = list.findIndex((x) => x.id === item.id); if (i >= 0) list.splice(i, 1); }
        });
        closeFileTab(tab.key); renderSidePanel(); renderDockItems();
      });
      return;
    }

    // C. BRAND STRIP SECTION FILE
    if (tab.type === 'brand-section') {
      const list = cs.branding || [];
      const b = list.find((x) => x.id === tab.id);
      if (!b) { closeFileTab(tab.key); return; }
      const isVis = b.visible !== false;

      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.palette}<div class="dt-head-title" id="fe-h">${esc(b.title || 'Brand System')}</div></div>
            <div class="dt-head-actions">
              <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" id="fe-eye">${isVis ? ICO.eye : ICO.eyeOff}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="fe-del" title="Delete Brand">${ICO.trash}</button>
            </div>
          </div>
          <details class="st-acc" open>
            <summary class="st-acc-head"><span class="st-acc-title">Strip Section Details</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
            <div class="st-acc-body">
              <div class="dt-grid-2">
                <div class="st-field"><label>Brand Name</label><input class="st-input" data-bf="title" value="${esc(b.title || '')}" /></div>
                <div class="st-field"><label>Year</label><input class="st-input" data-bf="year" value="${esc(b.year || '2026')}" /></div>
              </div>
              <div class="st-field"><label>Client</label><input class="st-input" data-bf="client" value="${esc(b.client || '')}" /></div>
              <div class="st-field"><label>Summary</label><textarea class="st-textarea" data-bf="summary">${esc(b.summary || '')}</textarea></div>
            </div>
          </details>
          <details class="st-acc" open>
            <summary class="st-acc-head"><span class="st-acc-title">Individual Strips (5)</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
            <div class="st-acc-body">
              <div class="fe-child-grid">
                ${BRAND_STRIPS.map((st) => `
                  <button type="button" class="fe-child-card" data-open-bs="${st.id}">
                    <span class="st-nav-ico" style="width:36px;height:36px;--nav-c:#2a9d74;">${st.id === 'palette' ? ICO.palette : (st.id === 'logo' || st.id === 'moodboard' ? ICO.image : ICO.layers)}</span>
                    <span class="fe-child-meta">
                      <span class="fe-child-title">${esc(st.label)}</span>
                      <span class="fe-child-sub">${esc(st.sub)}</span>
                    </span>
                  </button>
                `).join('')}
              </div>
            </div>
          </details>
        </div>
      `;

      canvas.querySelectorAll('[data-bf]').forEach((el) => {
        el.addEventListener('input', () => {
          mutateAndSync(() => { b[el.dataset.bf] = el.value; });
          if (el.dataset.bf === 'title') {
            const h = canvas.querySelector('#fe-h'); if (h) h.textContent = el.value || 'Brand';
            updateTabTitle(tab.key, el.value || 'Brand');
            renderDockItems();
          }
        });
      });
      canvas.querySelector('#fe-eye')?.addEventListener('click', () => {
        mutateAndSync(() => { b.visible = b.visible === false; });
        renderDockItems(); renderFileEditor();
      });
      canvas.querySelector('#fe-del')?.addEventListener('click', () => {
        if (!confirm('Delete this brand system?')) return;
        mutateAndSync(() => { const i = list.findIndex((x) => x.id === b.id); if (i >= 0) list.splice(i, 1); });
        closeFileTab(tab.key); renderSidePanel(); renderDockItems();
      });
      canvas.querySelectorAll('[data-open-bs]').forEach((btn) => {
        const sid = btn.dataset.openBs;
        const st = BRAND_STRIPS.find((x) => x.id === sid);
        btn.addEventListener('click', () => openFileTab({
          type: 'brand-strip', portfolio: 'art', section: 'art-branding', id: b.id, subId: sid,
          title: `${b.title?.split('·')[0]?.trim() || 'Brand'} · ${st?.label.replace(' Strip', '')}`, color: '#2a9d74'
        }));
      });
      return;
    }

    // D. INDIVIDUAL BRAND STRIP FILE (Logo | Typography | Pattern | Moodboard | Color Palette)
    if (tab.type === 'brand-strip') {
      const list = cs.branding || [];
      const b = list.find((x) => x.id === tab.id);
      if (!b) { closeFileTab(tab.key); return; }
      const sid = tab.subId;
      const stMeta = BRAND_STRIPS.find((x) => x.id === sid) || BRAND_STRIPS[0];
      let bodyHtml = '';

      if (sid === 'logo') {
        bodyHtml = `
          <div class="dt-cover-row">
            ${b.coverImage ? `<img class="dt-mini-thumb" src="${esc(b.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
            <input class="st-input" id="bs-logo-img" value="${esc(b.coverImage || '')}" placeholder="Drop logo photo from Media Pool" />
            <button type="button" class="st-icon-btn" id="bs-pick-logo" title="Pick Logo">${ICO.image}</button>
          </div>
          <div class="st-field"><label>Logo Title / Lockup</label><input class="st-input" id="bs-logo-mark" value="${esc(b.logoMark || '')}" placeholder="e.g. GDGoC" /></div>
        `;
      } else if (sid === 'typography') {
        bodyHtml = `
          <div class="dt-grid-2">
            <div class="st-field"><label>Display Font</label><input class="st-input" id="bs-font-disp" value="${esc(b.fonts?.display || '')}" placeholder="e.g. Poppins Bold" /></div>
            <div class="st-field"><label>Body Font</label><input class="st-input" id="bs-font-body" value="${esc(b.fonts?.body || '')}" placeholder="e.g. Inter Regular" /></div>
          </div>
        `;
      } else if (sid === 'pattern') {
        bodyHtml = `
          <div class="st-field"><label>Repeated Pattern Mark</label><input class="st-input" id="bs-pat-mark" value="${esc(b.logoMark || '')}" placeholder="e.g. <GDG>" /></div>
          <div class="dt-cover-row">
            ${b.patternImage ? `<img class="dt-mini-thumb" src="${esc(b.patternImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
            <input class="st-input" id="bs-pat-img" value="${esc(b.patternImage || '')}" placeholder="Optional custom pattern image" />
            <button type="button" class="st-icon-btn" id="bs-pick-pat" title="Pick Pattern">${ICO.image}</button>
          </div>
        `;
      } else if (sid === 'moodboard') {
        bodyHtml = `
          <div class="dt-cover-row">
            ${b.moodImage ? `<img class="dt-mini-thumb" src="${esc(b.moodImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
            <input class="st-input" id="bs-mood-img" value="${esc(b.moodImage || '')}" placeholder="Drop moodboard photo from Media Pool" />
            <button type="button" class="st-icon-btn" id="bs-pick-mood" title="Pick Photo">${ICO.image}</button>
          </div>
          ${b.moodImage ? `<img class="fe-media-preview" src="${esc(b.moodImage)}" alt="" />` : ''}
        `;
      } else if (sid === 'palette') {
        bodyHtml = `
          <div class="st-field">
            <label>Color Palette Swatches (Click any box to edit)</label>
            ${renderColorBoxesHtml(b.palette, 'brand-pal')}
          </div>
        `;
      }

      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.layers}<div class="dt-head-title">${esc(stMeta.label)}</div></div>
            <div class="dt-head-actions">
              <button type="button" class="st-pill-btn" id="bs-back-sec">${ICO.palette}<span>${esc(b.title?.split('·')[0]?.trim() || 'Brand')}</span></button>
            </div>
          </div>
          <details class="st-acc" open>
            <summary class="st-acc-head"><span class="st-acc-title">${esc(stMeta.sub)}</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
            <div class="st-acc-body">${bodyHtml}</div>
          </details>
        </div>
      `;

      canvas.querySelector('#bs-back-sec')?.addEventListener('click', () => {
        openFileTab({ type: 'brand-section', portfolio: 'art', section: 'art-branding', id: b.id, title: b.title || 'Brand', color: '#2a9d74' });
      });
      canvas.querySelector('#bs-logo-img')?.addEventListener('input', (e) => mutateAndSync(() => { b.coverImage = e.target.value; }));
      canvas.querySelector('#bs-logo-mark')?.addEventListener('input', (e) => mutateAndSync(() => { b.logoMark = e.target.value; }));
      canvas.querySelector('#bs-pick-logo')?.addEventListener('click', () => openAssetPicker('branding', (u) => { mutateAndSync(() => { b.coverImage = u; }); renderFileEditor(); }));
      canvas.querySelector('#bs-font-disp')?.addEventListener('input', (e) => mutateAndSync(() => { if (!b.fonts) b.fonts = {}; b.fonts.display = e.target.value; }));
      canvas.querySelector('#bs-font-body')?.addEventListener('input', (e) => mutateAndSync(() => { if (!b.fonts) b.fonts = {}; b.fonts.body = e.target.value; }));
      canvas.querySelector('#bs-pat-mark')?.addEventListener('input', (e) => mutateAndSync(() => { b.logoMark = e.target.value; }));
      canvas.querySelector('#bs-pat-img')?.addEventListener('input', (e) => mutateAndSync(() => { b.patternImage = e.target.value; }));
      canvas.querySelector('#bs-pick-pat')?.addEventListener('click', () => openAssetPicker('branding', (u) => { mutateAndSync(() => { b.patternImage = u; }); renderFileEditor(); }));
      canvas.querySelector('#bs-mood-img')?.addEventListener('input', (e) => { mutateAndSync(() => { b.moodImage = e.target.value; }); });
      canvas.querySelector('#bs-pick-mood')?.addEventListener('click', () => openAssetPicker('branding', (u) => { mutateAndSync(() => { b.moodImage = u; }); renderFileEditor(); }));
      if (sid === 'palette') bindColorBoxes(canvas, 'brand-pal', () => b.palette, (arr) => { b.palette = arr; }, () => renderFileEditor());
      return;
    }

    // E. SUMMARY TEXT & PHOTO FILES
    if (tab.type === 'text' || tab.type === 'photo') {
      const p = c.profile || (c.profile = {});
      const a = c.about || (c.about = {});
      const ct = c.contact || (c.contact = {});
      const ld = c.landing || (c.landing = {});

      if (tab.id === 'portrait') {
        canvas.innerHTML = `
          <div class="fe-inner">
            <div class="dt-head"><div class="dt-head-title-wrap">${ICO.image}<div class="dt-head-title">Studio Portrait</div></div></div>
            <details class="st-acc" open>
              <summary class="st-acc-head"><span class="st-acc-title">Portrait Photo</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
              <div class="st-acc-body">
                <div class="dt-cover-row">
                  ${p.portraitImage ? `<img class="dt-mini-thumb" src="${esc(p.portraitImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
                  <input class="st-input" id="sum-portrait-inp" value="${esc(p.portraitImage || '')}" placeholder="Drop portrait from Media Pool" />
                  <button type="button" class="st-icon-btn" id="sum-pick-portrait">${ICO.image}</button>
                </div>
                ${p.portraitImage ? `<img class="fe-media-preview" src="${esc(p.portraitImage)}" alt="Portrait" />` : ''}
              </div>
            </details>
          </div>
        `;
        canvas.querySelector('#sum-portrait-inp')?.addEventListener('input', (e) => mutateAndSync(() => { p.portraitImage = e.target.value; }));
        canvas.querySelector('#sum-pick-portrait')?.addEventListener('click', () => openAssetPicker('identity', (u) => { mutateAndSync(() => { p.portraitImage = u; }); renderFileEditor(); }));
        return;
      }

      if (tab.id === 'profile') {
        canvas.innerHTML = `
          <div class="fe-inner">
            <div class="dt-head"><div class="dt-head-title-wrap">${ICO.clipboard}<div class="dt-head-title">Profile &amp; Bio</div></div></div>
            <details class="st-acc" open>
              <summary class="st-acc-head"><span class="st-acc-title">Text Details</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
              <div class="st-acc-body">
                <div class="dt-grid-2">
                  <div class="st-field"><label>Full Name</label><input class="st-input" data-pf="name" value="${esc(p.name || '')}" /></div>
                  <div class="st-field"><label>Program</label><input class="st-input" data-pf="program" value="${esc(p.program || '')}" /></div>
                </div>
                <div class="dt-grid-2">
                  <div class="st-field"><label>Institution</label><input class="st-input" data-pf="institution" value="${esc(p.institution || '')}" /></div>
                  <div class="st-field"><label>Role</label><input class="st-input" data-pf="role" value="${esc(p.role || '')}" /></div>
                </div>
                <div class="st-field"><label>Headline</label><input class="st-input" id="ab-lead" value="${esc(a.lead || '')}" /></div>
                <div class="st-field"><label>Bio</label><textarea class="st-textarea" id="ab-body">${esc((a.body || []).join('\n\n'))}</textarea></div>
              </div>
            </details>
          </div>
        `;
        canvas.querySelectorAll('[data-pf]').forEach((i) => i.addEventListener('input', () => mutateAndSync(() => { p[i.dataset.pf] = i.value; })));
        canvas.querySelector('#ab-lead')?.addEventListener('input', (e) => mutateAndSync(() => { a.lead = e.target.value; }));
        canvas.querySelector('#ab-body')?.addEventListener('input', (e) => mutateAndSync(() => { a.body = e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); }));
        return;
      }

      if (tab.id === 'contact') {
        canvas.innerHTML = `
          <div class="fe-inner">
            <div class="dt-head"><div class="dt-head-title-wrap">${ICO.clipboard}<div class="dt-head-title">Contact Links</div></div></div>
            <details class="st-acc" open>
              <summary class="st-acc-head"><span class="st-acc-title">Channels</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
              <div class="st-acc-body">
                <div class="dt-grid-2">
                  <div class="st-field"><label>Email</label><input class="st-input" data-cf="emailDisplay" value="${esc(ct.emailDisplay || '')}" /></div>
                  <div class="st-field"><label>Phone</label><input class="st-input" data-cf="phoneDisplay" value="${esc(ct.phoneDisplay || '')}" /></div>
                </div>
                <div class="dt-grid-2">
                  <div class="st-field"><label>GitHub URL</label><input class="st-input" data-cf="github" value="${esc(ct.github || '')}" /></div>
                  <div class="st-field"><label>Buy Me a Coffee</label><input class="st-input" data-cf="buyMeACoffee" value="${esc(ct.buyMeACoffee || '')}" /></div>
                </div>
                <div class="dt-grid-2">
                  <div class="st-field"><label>Developer Studio URL</label><input class="st-input" data-cf="devPortfolio" value="${esc(ct.devPortfolio || '')}" /></div>
                  <div class="st-field"><label>Creative Atelier URL</label><input class="st-input" data-cf="creativePortfolio" value="${esc(ct.creativePortfolio || '')}" /></div>
                </div>
              </div>
            </details>
          </div>
        `;
        canvas.querySelectorAll('[data-cf]').forEach((i) => i.addEventListener('input', () => mutateAndSync(() => {
          ct[i.dataset.cf] = i.value;
          if (i.dataset.cf === 'emailDisplay') ct.email = `mailto:${i.value.trim()}`;
          if (i.dataset.cf === 'phoneDisplay') ct.phone = `tel:${i.value.replace(/[^+\d]/g, '')}`;
        })));
        return;
      }

      if (tab.id === 'landing') {
        canvas.innerHTML = `
          <div class="fe-inner">
            <div class="dt-head"><div class="dt-head-title-wrap">${ICO.clipboard}<div class="dt-head-title">Landing Copy</div></div></div>
            <details class="st-acc" open>
              <summary class="st-acc-head"><span class="st-acc-title">Text</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
              <div class="st-acc-body">
                <div class="dt-grid-2">
                  <div class="st-field"><label>Wordmark</label><input class="st-input" data-lf="wordmark" value="${esc(ld.wordmark || '')}" /></div>
                  <div class="st-field"><label>Headline</label><input class="st-input" data-lf="headline" value="${esc(ld.headline || '')}" /></div>
                </div>
              </div>
            </details>
          </div>
        `;
        canvas.querySelectorAll('[data-lf]').forEach((i) => i.addEventListener('input', () => mutateAndSync(() => { ld[i.dataset.lf] = i.value; })));
        return;
      }

      // List-based text files (honors, leadership, focus)
      const listMap = { honors: 'academicHonors', leadership: 'leadershipRoles', focus: 'focusAreas' };
      const key = listMap[tab.id];
      if (key) {
        if (!Array.isArray(a[key])) a[key] = [];
        const arr = a[key];
        canvas.innerHTML = `
          <div class="fe-inner">
            <div class="dt-head">
              <div class="dt-head-title-wrap">${ICO.clipboard}<div class="dt-head-title">${esc(tab.title)}</div></div>
              <button type="button" class="st-icon-btn st-icon-btn--accent" id="add-txt-entry" title="Add Entry">${ICO.plus}</button>
            </div>
            ${arr.map((row, ri) => `
              <div class="dt-card" data-ri="${ri}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>Entry ${ri + 1}</strong>
                  <button type="button" class="st-icon-btn st-icon-btn--danger" data-rm-ri="${ri}">${ICO.trash}</button>
                </div>
                <div class="dt-grid-2">
                  <div class="st-field"><label>Title</label><input class="st-input" data-rf-k="title" value="${esc(row.title || '')}" /></div>
                  <div class="st-field"><label>Subtitle</label><input class="st-input" data-rf-k="meta" value="${esc(row.meta || row.org || '')}" /></div>
                </div>
                <div class="st-field"><label>Details</label><textarea class="st-textarea" data-rf-k="desc">${esc(row.desc || '')}</textarea></div>
              </div>
            `).join('')}
          </div>
        `;
        canvas.querySelector('#add-txt-entry')?.addEventListener('click', () => {
          mutateAndSync(() => { arr.push({ title: 'New Entry', meta: '', desc: '' }); });
          renderFileEditor();
        });
        canvas.querySelectorAll('[data-rm-ri]').forEach((b) => b.addEventListener('click', () => {
          mutateAndSync(() => { arr.splice(parseInt(b.dataset.rmRi, 10), 1); });
          renderFileEditor();
        }));
        canvas.querySelectorAll('[data-ri]').forEach((card) => {
          const ri = parseInt(card.dataset.ri, 10);
          card.querySelectorAll('[data-rf-k]').forEach((inp) => {
            inp.addEventListener('input', () => mutateAndSync(() => { arr[ri][inp.dataset.rfK] = inp.value; }));
          });
        });
        return;
      }
    }

    // F. REVIEW FILE
    if (tab.type === 'review') {
      const revs = getAdminPeerReviews() || [];
      const rev = revs.find((r) => String(r.id) === String(tab.id));
      if (!rev) { closeFileTab(tab.key); return; }
      const shown = rev.status === 'approved' && rev.is_displayed !== false;
      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.sticky}<div class="dt-head-title">${esc(rev.reviewer_name || 'Review')}</div></div>
            <div class="dt-head-actions">
              <button type="button" class="st-pill-btn st-pill-btn--primary" id="rev-approve">${ICO.check}<span>Approve</span></button>
              <button type="button" class="st-pill-btn" id="rev-reject">${ICO.close}<span>Reject</span></button>
              ${rev.status === 'approved' ? `<button type="button" class="st-eye-btn ${shown ? 'is-shown' : 'is-hidden'}" id="rev-eye" title="${shown ? 'Hide' : 'Show'}">${shown ? ICO.eye : ICO.eyeOff}</button>` : ''}
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="rev-del" title="Delete">${ICO.trash}</button>
            </div>
          </div>
          <div class="dt-card">
            <div style="display:flex;align-items:center;gap:14px;">
              ${rev.avatar_url ? `<img src="${esc(rev.avatar_url)}" alt="" style="width:56px;height:56px;border-radius:14px;object-fit:cover;" />` : ''}
              <div>
                <div style="font-size:1rem;font-weight:700;">${esc(rev.reviewer_name || '')}</div>
                <div style="font-size:0.84rem;color:var(--nm-muted);">${esc([rev.position, rev.organization].filter(Boolean).join(' · '))}</div>
              </div>
            </div>
            <p style="font-size:0.95rem;line-height:1.65;">“${esc(rev.review_text || '')}”</p>
          </div>
        </div>
      `;
      const modRev = async (status, disp) => {
        try {
          await workspaceStore.updatePeerReviewStatus(rev.id, status, disp);
          await refreshAdminPeerReviews();
          renderSidePanel(); renderDockItems(); renderFileEditor();
          toast('Review updated');
        } catch (err) { toast(err.message || 'Update failed'); }
      };
      canvas.querySelector('#rev-approve')?.addEventListener('click', () => modRev('approved', true));
      canvas.querySelector('#rev-reject')?.addEventListener('click', () => modRev('rejected', false));
      canvas.querySelector('#rev-eye')?.addEventListener('click', () => modRev('approved', !shown));
      canvas.querySelector('#rev-del')?.addEventListener('click', async () => {
        if (!confirm('Delete this review?')) return;
        try {
          await workspaceStore.deletePeerReview(rev.id);
          await refreshAdminPeerReviews();
          closeFileTab(tab.key); renderSidePanel(); renderDockItems();
          toast('Review deleted');
        } catch (err) { toast(err.message || 'Delete failed'); }
      });
      return;
    }

    // G. MEDIA FILE (Editable Name, Category Dropdown + Add Category, Folder Assignment!)
    if (tab.type === 'media') {
      const a = (workspaceStore.assets || []).find((x) => String(x.id) === String(tab.id));
      if (!a) { closeFileTab(tab.key); return; }
      const url = a.public_url || '';
      const isAudio = a.category === 'audio' || /\.(mp3|wav|ogg|m4a)(\?|$)/i.test(url);
      const isVideo = a.category === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(url);
      const cats = getAllCategories();
      const mm = ensureMediaMeta();
      const curFolder = mm.assetFolders[String(a.id)] || '';
      const allFolders = getAllFoldersWithPath();

      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.image}<div class="dt-head-title" id="med-head-title">${esc(a.title || 'Media File')}</div></div>
            <div class="dt-head-actions">
              <button type="button" class="st-icon-btn" id="med-copy" title="Copy URL">${ICO.copy}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="med-del" title="Delete File">${ICO.trash}</button>
            </div>
          </div>
          ${isAudio ? `<audio controls src="${esc(url)}" style="width:100%;"></audio>`
            : (isVideo ? `<video controls src="${esc(url)}" class="fe-media-preview"></video>`
              : `<img class="fe-media-preview" src="${esc(url)}" alt="${esc(a.title || '')}" />`)}
          <div class="dt-card">
            <div class="st-field">
              <label>Name</label>
              <input class="st-input" id="med-name-inp" value="${esc(a.title || '')}" placeholder="Asset name…" />
            </div>
            <div class="dt-grid-2">
              <div class="st-field">
                <label>Category</label>
                <div class="st-cat-row">
                  <select class="st-select" id="med-cat-sel">
                    ${cats.map((ct) => `<option value="${esc(ct)}" ${(a.category || 'other') === ct ? 'selected' : ''}>${esc(ct)}</option>`).join('')}
                  </select>
                  <button type="button" class="st-icon-btn" id="med-add-cat" title="Add Category">${ICO.plus}</button>
                </div>
              </div>
              <div class="st-field">
                <label>Folder</label>
                <select class="st-select" id="med-folder-sel">
                  <option value="" ${!curFolder ? 'selected' : ''}>Root</option>
                  ${allFolders.map((f) => `<option value="${esc(f.id)}" ${curFolder === f.id ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="st-field"><label>Public URL</label><input class="st-input" readonly value="${esc(url)}" /></div>
          </div>
        </div>
      `;

      const nameInp = canvas.querySelector('#med-name-inp');
      const saveTitle = async () => {
        const next = String(nameInp?.value || '').trim();
        if (!next || next === a.title) return;
        try {
          await workspaceStore.updateAsset(a.id, { title: next });
          const h = canvas.querySelector('#med-head-title');
          if (h) h.textContent = next;
          updateTabTitle(tab.key, next);
          renderDockMedia();
          toast('Renamed');
        } catch (err) { toast('Rename failed: ' + err.message); }
      };
      nameInp?.addEventListener('change', saveTitle);
      nameInp?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); nameInp.blur(); } });

      canvas.querySelector('#med-cat-sel')?.addEventListener('change', async (e) => {
        try {
          await workspaceStore.updateAsset(a.id, { category: e.target.value });
          renderDockMedia();
          toast(`Category: ${e.target.value}`);
        } catch (err) { toast(err.message); }
      });
      canvas.querySelector('#med-add-cat')?.addEventListener('click', () => {
        addCustomCategoryInteractive(async (nc) => {
          try { await workspaceStore.updateAsset(a.id, { category: nc }); } catch {}
          renderDockMedia();
          renderFileEditor();
        });
      });
      canvas.querySelector('#med-folder-sel')?.addEventListener('change', (e) => {
        assignAssetToFolder(a.id, e.target.value || null);
        renderDockMedia();
        toast('Folder updated');
      });
      canvas.querySelector('#med-copy')?.addEventListener('click', () => { navigator.clipboard?.writeText(url); toast('URL copied'); });
      canvas.querySelector('#med-del')?.addEventListener('click', async () => {
        if (!confirm('Delete this file from storage?')) return;
        try {
          await workspaceStore.deleteAsset(a);
          closeFileTab(tab.key); renderDockMedia();
          toast('Deleted');
        } catch (err) { toast(err.message); }
      });
      return;
    }

    // H. FILES & ASSETS MANAGER (Nested Folders + Folder Upload [Images Only] + Category Dropdown + Rename)
    if (tab.type === 'assets-manager') {
      const mm = ensureMediaMeta();
      const assets = workspaceStore.assets || [];
      const cats = getAllCategories();
      if (!cats.includes(state.uploadCategory)) state.uploadCategory = cats[0] || 'mockup';
      const curFolderId = state.amFolderId || null;
      const path = getFolderPath(curFolderId);
      const childFolders = mm.folders
        .filter((f) => (f.parentId || null) === curFolderId)
        .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
      const visibleAssets = assets.filter((a) => {
        const inFolder = (mm.assetFolders[String(a.id)] || null) === curFolderId;
        const catOk = state.amCategoryFilter === 'all' || (a.category || 'other') === state.amCategoryFilter;
        return inFolder && catOk;
      });
      const countInFolder = (fid) => {
        const subC = mm.folders.filter((x) => x.parentId === fid).length;
        const fileC = assets.filter((a) => mm.assetFolders[String(a.id)] === fid).length;
        const parts = [];
        if (subC) parts.push(`${subC} folder${subC > 1 ? 's' : ''}`);
        parts.push(`${fileC} file${fileC === 1 ? '' : 's'}`);
        return parts.join(' · ');
      };

      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.folder}<div class="dt-head-title">Files &amp; Assets</div></div>
            <div class="dt-head-actions">
              <button type="button" class="st-icon-btn" id="am-new-folder" title="New Folder">${ICO.folderPlus}</button>
              <label class="st-icon-btn" title="Upload Folder (Images Only)" style="cursor:pointer;">
                ${ICO.folderUp}
                <input type="file" id="am-folder-upload" webkitdirectory directory multiple hidden />
              </label>
              <label class="st-pill-btn st-pill-btn--primary" style="cursor:pointer;">
                ${ICO.upload}<span>Upload</span>
                <input type="file" id="am-upload" accept="image/*,video/*,audio/*" multiple hidden />
              </label>
            </div>
          </div>

          <div class="am-breadcrumbs">
            <button type="button" class="am-crumb ${!curFolderId ? 'is-current' : ''}" data-am-crumb="">All Files</button>
            ${path.map((f, i) => `
              <span class="am-crumb-sep">/</span>
              <button type="button" class="am-crumb ${i === path.length - 1 ? 'is-current' : ''}" data-am-crumb="${esc(f.id)}">${esc(f.name)}</button>
            `).join('')}
          </div>

          <div class="dt-grid-2">
            <div class="st-field">
              <label>Upload Category</label>
              <div class="st-cat-row">
                <select class="st-select" id="am-up-cat">
                  ${cats.map((ct) => `<option value="${esc(ct)}" ${state.uploadCategory === ct ? 'selected' : ''}>${esc(ct)}</option>`).join('')}
                </select>
                <button type="button" class="st-icon-btn" id="am-add-cat" title="Add Category">${ICO.plus}</button>
              </div>
            </div>
            <div class="st-field">
              <label>Filter by Category</label>
              <select class="st-select" id="am-filter-cat">
                <option value="all" ${state.amCategoryFilter === 'all' ? 'selected' : ''}>All Categories</option>
                ${cats.map((ct) => `<option value="${esc(ct)}" ${state.amCategoryFilter === ct ? 'selected' : ''}>${esc(ct)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="mp-dropzone" id="am-dropzone">
            ${ICO.folderUp}<span>Drop files or folders here (folders automatically filter images only)</span>
          </div>

          ${childFolders.length ? `
            <div class="am-section-label">Folders (${childFolders.length})</div>
            <div class="am-folder-grid">
              ${childFolders.map((f) => `
                <div class="am-folder-card" draggable="true" data-am-folder="${esc(f.id)}">
                  <span class="am-folder-ico">${ICO.folder}</span>
                  <div class="am-folder-meta">
                    <div class="am-folder-name">${esc(f.name)}</div>
                    <div class="am-folder-sub">${esc(countInFolder(f.id))}</div>
                  </div>
                  <div class="am-card-acts">
                    <button type="button" class="am-mini-btn" data-fld-ren="${esc(f.id)}" title="Rename Folder">${ICO.edit}</button>
                    <button type="button" class="am-mini-btn am-mini-btn--del" data-fld-del="${esc(f.id)}" title="Delete Folder">${ICO.trash}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div class="am-section-label">Files (${visibleAssets.length})</div>
          <div class="fe-child-grid">
            ${visibleAssets.length ? visibleAssets.map((a) => `
              <div class="fe-child-card" draggable="true" data-am-open="${esc(a.id)}">
                <img class="fe-child-thumb" src="${esc(a.public_url || '')}" alt="" onerror="this.style.display='none'" />
                <span class="fe-child-meta">
                  <span class="fe-child-title" data-am-title="${esc(a.id)}">${esc(a.title || 'File')}</span>
                  <span class="fe-child-sub">${esc(a.category || 'other')}</span>
                </span>
                <div class="am-card-acts">
                  <button type="button" class="am-mini-btn" data-am-ren="${esc(a.id)}" title="Rename">${ICO.edit}</button>
                </div>
              </div>
            `).join('') : `<div class="dt-empty-inline">No files in this folder yet.</div>`}
          </div>
        </div>
      `;

      const uploadFilesHere = async (fileList) => {
        const files = Array.from(fileList || []);
        if (!files.length) return;
        toast(`Uploading ${files.length} file(s)…`);
        for (const f of files) {
          const cat = f.type.startsWith('audio/') ? 'audio' : (f.type.startsWith('video/') ? 'video' : (state.uploadCategory || 'other'));
          try {
            const row = await workspaceStore.uploadAsset(f, { category: cat });
            if (row && curFolderId) assignAssetToFolder(row.id, curFolderId);
          } catch {}
        }
        renderDockMedia(); renderFileEditor(); toast('Uploaded');
      };

      canvas.querySelector('#am-new-folder')?.addEventListener('click', () => {
        const name = prompt('Folder name:');
        if (!String(name || '').trim()) return;
        createFolderIn(curFolderId, name);
        renderDockMedia(); renderFileEditor();
        toast(`Created folder "${name.trim()}"`);
      });
      canvas.querySelector('#am-upload')?.addEventListener('change', (e) => uploadFilesHere(e.target.files));
      canvas.querySelector('#am-folder-upload')?.addEventListener('change', (e) => uploadImageFolderBatch(e.target.files, curFolderId, state.uploadCategory));
      canvas.querySelector('#am-up-cat')?.addEventListener('change', (e) => { state.uploadCategory = e.target.value; renderDockMedia(); });
      canvas.querySelector('#am-filter-cat')?.addEventListener('change', (e) => { state.amCategoryFilter = e.target.value; renderFileEditor(); });
      canvas.querySelector('#am-add-cat')?.addEventListener('click', () => {
        addCustomCategoryInteractive((nc) => { state.uploadCategory = nc; renderDockMedia(); renderFileEditor(); });
      });

      const amDrop = canvas.querySelector('#am-dropzone');
      amDrop?.addEventListener('dragover', (e) => { e.preventDefault(); amDrop.classList.add('is-drag'); });
      amDrop?.addEventListener('dragleave', () => amDrop.classList.remove('is-drag'));
      amDrop?.addEventListener('drop', async (e) => {
        e.preventDefault(); amDrop.classList.remove('is-drag');
        const res = await extractDroppedFolderItems(e.dataTransfer);
        if (res.hasDir) await uploadImageFolderBatch(res.files, curFolderId, state.uploadCategory);
        else if (res.files.length) await uploadFilesHere(res.files);
      });

      // Breadcrumb navigation & drop targets (move folder or file up!)
      canvas.querySelectorAll('[data-am-crumb]').forEach((btn) => {
        const tid = btn.dataset.amCrumb || null;
        btn.addEventListener('click', () => { state.amFolderId = tid; renderFileEditor(); });
        btn.addEventListener('dragover', (e) => {
          if (e.dataTransfer.types.includes('text/studio-asset-id') || e.dataTransfer.types.includes('text/studio-folder-id')) {
            e.preventDefault(); btn.classList.add('is-drag-over');
          }
        });
        btn.addEventListener('dragleave', () => btn.classList.remove('is-drag-over'));
        btn.addEventListener('drop', (e) => {
          btn.classList.remove('is-drag-over');
          const aid = e.dataTransfer.getData('text/studio-asset-id');
          const fid = e.dataTransfer.getData('text/studio-folder-id');
          if (aid) { e.preventDefault(); assignAssetToFolder(aid, tid); renderDockMedia(); renderFileEditor(); toast('Moved file'); }
          else if (fid) { e.preventDefault(); if (moveFolderTo(fid, tid)) { renderDockMedia(); renderFileEditor(); toast('Moved folder'); } }
        });
      });

      // Nested Folders: click to open, drag to nest inside another folder, rename, delete
      canvas.querySelectorAll('[data-am-folder]').forEach((card) => {
        const fid = card.dataset.amFolder;
        card.addEventListener('click', (e) => {
          if (e.target.closest('.am-card-acts')) return;
          state.amFolderId = fid;
          renderFileEditor();
        });
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/studio-folder-id', fid);
        });
        card.addEventListener('dragover', (e) => {
          if (e.dataTransfer.types.includes('text/studio-asset-id') || e.dataTransfer.types.includes('text/studio-folder-id')) {
            e.preventDefault(); card.classList.add('is-drag-over');
          }
        });
        card.addEventListener('dragleave', () => card.classList.remove('is-drag-over'));
        card.addEventListener('drop', (e) => {
          card.classList.remove('is-drag-over');
          const aid = e.dataTransfer.getData('text/studio-asset-id');
          const srcFld = e.dataTransfer.getData('text/studio-folder-id');
          if (aid) { e.preventDefault(); assignAssetToFolder(aid, fid); renderDockMedia(); renderFileEditor(); toast('Moved file to folder'); }
          else if (srcFld && srcFld !== fid) { e.preventDefault(); if (moveFolderTo(srcFld, fid)) { renderDockMedia(); renderFileEditor(); toast('Moved folder inside folder'); } }
        });
      });
      canvas.querySelectorAll('[data-fld-ren]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation(); renameFolderInteractive(b.dataset.fldRen, () => { renderDockMedia(); renderFileEditor(); });
      }));
      canvas.querySelectorAll('[data-fld-del]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation(); deleteFolderSafe(b.dataset.fldDel, () => { renderDockMedia(); renderFileEditor(); });
      }));

      // Media File Cards: click to open in File Editor, drag to folder, inline rename & double-click rename
      canvas.querySelectorAll('[data-am-ren]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const a = assets.find((x) => String(x.id) === String(b.dataset.amRen));
        renameAssetInteractive(a, () => { renderDockMedia(); renderFileEditor(); });
      }));
      canvas.querySelectorAll('[data-am-open]').forEach((card) => {
        const aid = card.dataset.amOpen;
        const a = assets.find((x) => String(x.id) === String(aid));
        card.querySelector('[data-am-title]')?.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          renameAssetInteractive(a, () => { renderDockMedia(); renderFileEditor(); });
        });
        card.addEventListener('click', (e) => {
          if (e.target.closest('.am-card-acts')) return;
          if (a) openFileTab({ key: `media:${a.id}`, type: 'media', id: a.id, title: a.title || 'Media', color: '#0e8ea8' });
        });
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/studio-asset-id', String(aid));
          if (a?.public_url) e.dataTransfer.setData('text/studio-media-url', a.public_url);
          if (a) e.dataTransfer.setData('text/studio-file', JSON.stringify({ type: 'media', id: a.id, title: a.title || 'Media', color: '#0e8ea8' }));
        });
      });
      return;
    }

    // I. DEV ITEMS (Projects, Experience, Achievements, Certifications, Tech Stack)
    if (tab.type === 'dev-item') {
      const map = { projects: 'projects', experience: 'experience', achievements: 'achievements', certifications: 'certifications', stack: 'techStack' };
      const arr = c[map[tab.section]] || [];
      const item = arr.find((x) => x.id === tab.id);
      if (!item) { closeFileTab(tab.key); return; }
      const isVis = item.visible !== false;

      if (tab.section === 'stack') {
        canvas.innerHTML = `
          <div class="fe-inner">
            <div class="dt-head">
              <div class="dt-head-title-wrap">${ICO.layers}<div class="dt-head-title" id="fe-h">${esc(item.label || 'Stack')}</div></div>
              <div class="dt-head-actions">
                <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" id="fe-eye">${isVis ? ICO.eye : ICO.eyeOff}</button>
                <button type="button" class="st-icon-btn st-icon-btn--danger" id="fe-del">${ICO.trash}</button>
              </div>
            </div>
            <div class="dt-card">
              <div class="dt-grid-2">
                <div class="st-field"><label>Category</label><input class="st-input" id="stk-lbl" value="${esc(item.label || '')}" /></div>
                <div class="st-field"><label>Code</label><input class="st-input" id="stk-code" value="${esc(item.code || '')}" /></div>
              </div>
              <div class="dt-tag-list">
                ${(item.items || []).map((t, ti) => {
                  const logo = getTechLogoUrl(t);
                  return `<span class="dt-tag-pill">${logo ? `<img class="dt-tag-logo" src="${esc(logo)}" alt="" onerror="this.style.display='none'" />` : `<span class="dt-tag-dot"></span>`}<span>${esc(t)}</span><button type="button" data-rm-t="${ti}">&times;</button></span>`;
                }).join('')}
              </div>
              <div style="display:flex;gap:8px;">
                <input class="st-input" id="stk-new" placeholder="Add tool or language…" />
                <button type="button" class="st-icon-btn st-icon-btn--accent" id="stk-add">${ICO.plus}</button>
              </div>
            </div>
          </div>
        `;
        canvas.querySelector('#stk-lbl')?.addEventListener('input', (e) => { mutateAndSync(() => { item.label = e.target.value; }); updateTabTitle(tab.key, e.target.value); renderDockItems(); });
        canvas.querySelector('#stk-code')?.addEventListener('input', (e) => mutateAndSync(() => { item.code = e.target.value; }));
        canvas.querySelectorAll('[data-rm-t]').forEach((b) => b.addEventListener('click', () => { mutateAndSync(() => { item.items.splice(parseInt(b.dataset.rmT, 10), 1); }); renderFileEditor(); }));
        const addT = () => { const v = canvas.querySelector('#stk-new')?.value.trim(); if (!v) return; mutateAndSync(() => { item.items.push(v); }); renderFileEditor(); };
        canvas.querySelector('#stk-add')?.addEventListener('click', addT);
        canvas.querySelector('#stk-new')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addT(); } });
        canvas.querySelector('#fe-eye')?.addEventListener('click', () => { mutateAndSync(() => { item.visible = item.visible === false; }); renderDockItems(); renderFileEditor(); });
        canvas.querySelector('#fe-del')?.addEventListener('click', () => { if (!confirm('Delete category?')) return; mutateAndSync(() => { const i = arr.findIndex((x) => x.id === item.id); if (i >= 0) arr.splice(i, 1); }); closeFileTab(tab.key); renderSidePanel(); renderDockItems(); });
        return;
      }

      const titleField = tab.section === 'projects' ? 'name' : (tab.section === 'experience' ? 'org' : 'title');
      canvas.innerHTML = `
        <div class="fe-inner">
          <div class="dt-head">
            <div class="dt-head-title-wrap">${ICO.laptop}<div class="dt-head-title" id="fe-h">${esc(item[titleField] || 'Untitled')}</div></div>
            <div class="dt-head-actions">
              <button type="button" class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" id="fe-eye">${isVis ? ICO.eye : ICO.eyeOff}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="fe-del">${ICO.trash}</button>
            </div>
          </div>
          <details class="st-acc" open>
            <summary class="st-acc-head"><span class="st-acc-title">Details</span><svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></summary>
            <div class="st-acc-body">
              <div class="dt-cover-row">
                ${item.coverImage ? `<img class="dt-mini-thumb" src="${esc(item.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
                <input class="st-input" data-df="coverImage" value="${esc(item.coverImage || '')}" placeholder="Drop image from Media Pool" />
                <button type="button" class="st-icon-btn" id="fe-pick-dev">${ICO.image}</button>
              </div>
              <div class="dt-grid-2">
                <div class="st-field"><label>Title</label><input class="st-input" data-df="${titleField}" value="${esc(item[titleField] || '')}" /></div>
                <div class="st-field"><label>${tab.section === 'experience' ? 'Role' : (tab.section === 'projects' ? 'Category' : 'Year')}</label><input class="st-input" data-df="${tab.section === 'experience' ? 'role' : (tab.section === 'projects' ? 'kicker' : 'year')}" value="${esc(item[tab.section === 'experience' ? 'role' : (tab.section === 'projects' ? 'kicker' : 'year')] || '')}" /></div>
              </div>
              ${tab.section === 'projects' ? `
                <div class="dt-grid-2">
                  <div class="st-field"><label>Repo URL</label><input class="st-input" data-df="repoUrl" value="${esc(item.repoUrl || '')}" /></div>
                  <div class="st-field"><label>Live URL</label><input class="st-input" data-df="liveUrl" value="${esc(item.liveUrl || '')}" /></div>
                </div>
                <div class="st-field"><label>Summary</label><input class="st-input" data-df="lead" value="${esc(item.lead || '')}" /></div>
              ` : ''}
              ${tab.section === 'experience' ? `<div class="st-field"><label>Period</label><input class="st-input" data-df="period" value="${esc(item.period || '')}" /></div>` : ''}
              ${tab.section === 'certifications' ? `<div class="dt-grid-2"><div class="st-field"><label>Issuer</label><input class="st-input" data-df="issuer" value="${esc(item.issuer || '')}" /></div><div class="st-field"><label>Credential URL</label><input class="st-input" data-df="credentialUrl" value="${esc(item.credentialUrl || '')}" /></div></div>` : ''}
              <div class="st-field"><label>Description</label><textarea class="st-textarea" id="df-body">${esc((item.body || []).join('\n\n'))}</textarea></div>
            </div>
          </details>
          ${tab.section === 'projects' ? `
            <details class="st-acc" open>
              <summary class="st-acc-head">
                <span class="st-acc-title">Collaborators</span>
                <span class="st-acc-right">
                  <span class="st-acc-meta">${(item.collaborators || []).length}</span>
                  <svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </summary>
              <div class="st-acc-body">
                <div class="fe-collab-list">
                  ${(item.collaborators || []).length ? (item.collaborators || []).map((col, ci) => `
                    <div class="fe-collab-row" data-col-i="${ci}">
                      <div class="fe-collab-top">
                        ${col.photo
                          ? `<img class="fe-collab-thumb" src="${esc(col.photo)}" alt="${esc(col.name || '')}" />`
                          : `<span class="fe-collab-thumb">${esc((col.name || 'C').slice(0, 2).toUpperCase())}</span>`}
                        <div class="dt-cover-row" style="flex:1;margin:0;padding:4px 6px;">
                          <input class="st-input" data-col-f="photo" value="${esc(col.photo || '')}" placeholder="Photo URL (or drop from Media Pool)" />
                          <button type="button" class="st-icon-btn" data-col-pick="${ci}" title="Pick Photo">${ICO.image}</button>
                        </div>
                        <button type="button" class="st-icon-btn st-icon-btn--danger" data-col-del="${ci}" title="Remove Collaborator">${ICO.trash}</button>
                      </div>
                      <div class="dt-grid-2">
                        <div class="st-field"><label>Name</label><input class="st-input" data-col-f="name" value="${esc(col.name || '')}" placeholder="Collaborator name" /></div>
                        <div class="st-field"><label>Link (Optional)</label><input class="st-input" data-col-f="url" value="${esc(col.url || '')}" placeholder="https://portfolio-or-github…" /></div>
                      </div>
                    </div>
                  `).join('') : `<div class="dt-empty-inline" style="padding:10px;">No collaborators added yet.</div>`}
                </div>
                <button type="button" class="st-pill-btn st-pill-btn--primary" id="fe-add-collab" style="align-self:flex-start;">
                  ${ICO.plus}<span>Add Collaborator</span>
                </button>
              </div>
            </details>
          ` : ''}
        </div>
      `;
      canvas.querySelectorAll('[data-df]').forEach((el) => {
        el.addEventListener('input', () => {
          mutateAndSync(() => { item[el.dataset.df] = el.value; });
          if (el.dataset.df === titleField) {
            const h = canvas.querySelector('#fe-h'); if (h) h.textContent = el.value || 'Untitled';
            updateTabTitle(tab.key, el.value || 'Untitled');
            renderDockItems();
          }
        });
      });
      canvas.querySelector('#df-body')?.addEventListener('input', (e) => mutateAndSync(() => { item.body = e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); }));
      canvas.querySelector('#fe-pick-dev')?.addEventListener('click', () => openAssetPicker(tab.section, (u) => { mutateAndSync(() => { item.coverImage = u; }); renderFileEditor(); }));
      canvas.querySelector('#fe-eye')?.addEventListener('click', () => { mutateAndSync(() => { item.visible = item.visible === false; }); renderDockItems(); renderFileEditor(); });
      canvas.querySelector('#fe-del')?.addEventListener('click', () => { if (!confirm('Delete this item?')) return; mutateAndSync(() => { const i = arr.findIndex((x) => x.id === item.id); if (i >= 0) arr.splice(i, 1); }); closeFileTab(tab.key); renderSidePanel(); renderDockItems(); });

      if (tab.section === 'projects') {
        canvas.querySelector('#fe-add-collab')?.addEventListener('click', () => {
          mutateAndSync(() => {
            if (!Array.isArray(item.collaborators)) item.collaborators = [];
            item.collaborators.push({ id: slugId('col'), name: '', photo: '', url: '' });
          });
          renderFileEditor();
        });
        canvas.querySelectorAll('[data-col-i]').forEach((row) => {
          const ci = parseInt(row.dataset.colI, 10);
          row.querySelectorAll('[data-col-f]').forEach((inp) => {
            inp.addEventListener('input', () => {
              mutateAndSync(() => {
                if (!Array.isArray(item.collaborators)) item.collaborators = [];
                if (item.collaborators[ci]) item.collaborators[ci][inp.dataset.colF] = inp.value;
              });
              if (inp.dataset.colF === 'photo') {
                const th = row.querySelector('.fe-collab-thumb');
                if (th && inp.value) {
                  if (th.tagName === 'IMG') {
                    th.src = inp.value;
                  } else {
                    const ni = document.createElement('img');
                    ni.className = 'fe-collab-thumb';
                    ni.src = inp.value;
                    ni.alt = '';
                    th.replaceWith(ni);
                    wirePreviewLightboxes(row);
                  }
                }
              }
            });
          });
        });
        canvas.querySelectorAll('[data-col-pick]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const ci = parseInt(btn.dataset.colPick, 10);
            openAssetPicker('portrait', (u) => {
              mutateAndSync(() => { if (item.collaborators?.[ci]) item.collaborators[ci].photo = u; });
              renderFileEditor();
            });
          });
        });
        canvas.querySelectorAll('[data-col-del]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const ci = parseInt(btn.dataset.colDel, 10);
            mutateAndSync(() => { item.collaborators?.splice(ci, 1); });
            renderFileEditor();
          });
        });
      }
      return;
    }
  }

  // ==========================================================================
  // Public Controller API
  // ==========================================================================
  const syncAll = () => {
    initDockSplitResizer();
    renderSidePanel();
    renderDock();
    renderFileEditor();
  };

  return {
    setPortfolio: (port) => {
      state.portfolio = port === 'art' ? 'art' : 'dev';
      const nav = getNavCfg();
      if (!getAllTabsFor().some((t) => t.id === state.section)) state.section = nav.main[0].id;
      syncAll();
    },
    setSection: (sec, port = null) => {
      if (port) state.portfolio = port === 'art' ? 'art' : 'dev';
      state.section = (sec === 'identity' || sec === 'workspace') ? 'summary' : sec;
      if (!state.showItems) { state.showItems = true; persistPrefs(); }
      syncAll();
    },
    toggleMediaPool: (force) => {
      state.showMedia = typeof force === 'boolean' ? force : !state.showMedia;
      persistPrefs();
      renderSidePanel();
      renderDock();
    },
    toggleItemsPanel: (force) => {
      state.showItems = typeof force === 'boolean' ? force : !state.showItems;
      persistPrefs();
      renderSidePanel();
      renderDock();
    },
    enhanceSelects: enhanceCustomSelects,
    openFileTab,
    syncAll,
    getState: () => state
  };
}
