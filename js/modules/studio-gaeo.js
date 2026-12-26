/**
 * Studio-Gaeo — Interactive Workspace Navigation & Action Helper
 * Searches across every Dev & Art item/series/record and executes Studio actions directly.
 */

export function initStudioGaeo(api) {
  if (document.getElementById('studio-gaeo-fab')) return;

  const esc = (s = '') => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.id = 'studio-gaeo-fab';
  fab.className = 'st-gaeo-fab';
  fab.title = 'Ask Studio-Gaeo';
  fab.setAttribute('aria-label', 'Open Studio-Gaeo Helper');
  fab.innerHTML = `
    <svg viewBox="0 0 36 36" width="24" height="24" fill="none" aria-hidden="true">
      <rect x="6" y="8" width="24" height="19" rx="6" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="14" cy="17.5" r="2.2" fill="currentColor"/>
      <circle cx="22" cy="17.5" r="2.2" fill="currentColor"/>
      <path d="M18 4v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="18" cy="3.5" r="1.6" fill="currentColor"/>
      <path d="M12 31h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    </svg>
  `;

  const panel = document.createElement('aside');
  panel.id = 'studio-gaeo-panel';
  panel.className = 'st-gaeo-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Studio-Gaeo Helper');
  panel.innerHTML = `
    <div class="st-gaeo-head">
      <div class="st-gaeo-id">
        <span class="st-gaeo-avatar" aria-hidden="true">
          <svg viewBox="0 0 36 36" width="18" height="18" fill="none">
            <rect x="6" y="8" width="24" height="19" rx="6" stroke="currentColor" stroke-width="2.3"/>
            <circle cx="14" cy="17.5" r="2.2" fill="currentColor"/>
            <circle cx="22" cy="17.5" r="2.2" fill="currentColor"/>
          </svg>
        </span>
        <div>
          <div class="st-gaeo-name">Gaeo</div>
          <div class="st-gaeo-sub">Studio Helper</div>
        </div>
      </div>
      <button type="button" class="st-icon-btn" id="st-gaeo-close" aria-label="Close Gaeo">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="st-gaeo-quick" id="st-gaeo-quick">
      <button type="button" class="st-gaeo-chip" data-gaeo-cmd="media">Media Pool</button>
      <button type="button" class="st-gaeo-chip" data-gaeo-cmd="audio">Audio</button>
      <button type="button" class="st-gaeo-chip" data-gaeo-cmd="reviews">Reviews</button>
      <button type="button" class="st-gaeo-chip" data-gaeo-cmd="hidden">Hidden</button>
      <button type="button" class="st-gaeo-chip" data-gaeo-cmd="theme">Theme</button>
      <button type="button" class="st-gaeo-chip" data-gaeo-cmd="reset-grid">Reset Panels</button>
    </div>

    <div class="st-gaeo-feed" id="st-gaeo-feed"></div>

    <form class="st-gaeo-form" id="st-gaeo-form">
      <input type="text" id="st-gaeo-input" class="st-input" placeholder="Find an item, section, or action…" autocomplete="off" />
      <button type="submit" class="st-icon-btn st-icon-btn--accent" aria-label="Send">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
      </button>
    </form>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const feedEl = panel.querySelector('#st-gaeo-feed');
  const inpEl = panel.querySelector('#st-gaeo-input');

  const pushMsg = (text, actions = [], fromUser = false) => {
    const div = document.createElement('div');
    div.className = `st-gaeo-msg ${fromUser ? 'is-user' : 'is-bot'}`;
    div.innerHTML = `<div class="st-gaeo-bubble">${esc(text)}</div>${actions.length ? `
      <div class="st-gaeo-actions">
        ${actions.map((a, i) => `<button type="button" class="st-gaeo-act" data-act-i="${i}">${esc(a.label)}</button>`).join('')}
      </div>
    ` : ''}`;
    actions.forEach((a, i) => {
      div.querySelector(`[data-act-i="${i}"]`)?.addEventListener('click', () => {
        a.run?.();
      });
    });
    feedEl.appendChild(div);
    feedEl.scrollTop = feedEl.scrollHeight;
  };

  const greet = () => {
    feedEl.innerHTML = '';
    const stats = api.getStats();
    pushMsg(`Hey! I can jump straight to any Dev or Art item, toggle your Media Pool, open Audio settings, find hidden works (${stats.hiddenCount} hidden), or switch themes.`);
  };

  const runCommand = (raw) => {
    const q = String(raw || '').trim();
    if (!q) return;
    const ql = q.toLowerCase();

    // Direct commands
    if (/^(media|pool|upload|files?|assets?)/.test(ql) || ql.includes('media pool')) {
      api.toggleMediaPool(true);
      pushMsg('Opened the Media Pool — upload files or drag any tile onto an image/audio field.');
      return;
    }
    if (ql.includes('audio') || ql.includes('music') || ql.includes('song') || ql.includes('volume') || ql.includes('sound')) {
      api.openAudioSettings();
      pushMsg('Switched to Model Mode and opened Studio Audio settings in the right inspector.');
      return;
    }
    if (ql.includes('theme') || ql.includes('dark') || ql.includes('light')) {
      const target = ql.includes('dark') ? 'dark' : (ql.includes('light') ? 'light' : null);
      const next = api.setTheme(target);
      pushMsg(`Switched Studio to ${next} theme.`);
      return;
    }
    if (ql.includes('reset grid') || ql.includes('reset layout') || ql.includes('reset panel')) {
      api.resetGrid();
      pushMsg('Reset panel widths to default layout.');
      return;
    }
    if (ql.includes('save') || ql.includes('publish')) {
      api.saveNow();
      pushMsg('Saving all changes to Supabase…');
      return;
    }
    if (ql.includes('expand')) {
      api.setAllExpanded(true);
      pushMsg('Expanded all sections and long text fields.');
      return;
    }
    if (ql.includes('collapse')) {
      api.setAllExpanded(false);
      pushMsg('Collapsed all sections and text fields.');
      return;
    }
    if (ql.includes('model')) {
      api.switchMode('model');
      pushMsg('Opened Model Mode.');
      return;
    }
    if (ql.includes('preview') || ql.includes('render')) {
      api.switchMode('render');
      pushMsg('Opened live 3D Preview.');
      return;
    }
    if (ql.includes('dev') && (ql.includes('switch') || ql.includes('open') || ql.includes('go'))) {
      api.switchPortfolio('dev');
      pushMsg('Switched to Developer Studio.');
      return;
    }
    if (ql.includes('art') && (ql.includes('switch') || ql.includes('open') || ql.includes('go'))) {
      api.switchPortfolio('art');
      pushMsg('Switched to Creative Atelier.');
      return;
    }
    if (ql.includes('review')) {
      const acts = [
        { label: 'Dev Reviews', run: () => api.goTo('dev', 'reviews') },
        { label: 'Art Reviews', run: () => api.goTo('art', 'art-reviews') }
      ];
      pushMsg('Choose which Peer Reviews queue to open:', acts);
      return;
    }
    if (ql.includes('hidden')) {
      const hidden = api.findHiddenItems();
      if (!hidden.length) {
        pushMsg('Everything is currently visible — zero hidden items!');
        return;
      }
      pushMsg(`Found ${hidden.length} hidden item(s):`, hidden.slice(0, 8).map((h) => ({
        label: `${h.portfolio.toUpperCase()} · ${h.title}`,
        run: () => api.goTo(h.portfolio, h.tab, h.id, h.title)
      })));
      return;
    }
    if (ql.includes('new series') || ql.includes('add series')) {
      api.triggerAdd('series');
      pushMsg('Created a new Series in the current section.');
      return;
    }
    if (ql.includes('new item') || ql.includes('add item')) {
      api.triggerAdd('item');
      pushMsg('Created a new Item in the current section.');
      return;
    }

    // Section navigation match
    const secHit = api.findSection(ql);
    if (secHit) {
      api.goTo(secHit.portfolio, secHit.tab);
      pushMsg(`Jumped to ${secHit.label} (${secHit.portfolio === 'art' ? 'Art' : 'Dev'}).`);
      return;
    }

    // Search all items & records across both portfolios
    const matches = api.searchRecords(ql);
    if (matches.length) {
      pushMsg(`Found ${matches.length} matching record(s):`, matches.slice(0, 7).map((m) => ({
        label: `${m.badge} · ${m.title}`,
        run: () => api.goTo(m.portfolio, m.tab, m.id, m.title)
      })));
      return;
    }

    pushMsg('Try typing an item title (e.g. "Pinoy Party", "RentTaBai"), a section ("Pubmats", "Brand Systems", "Projects"), or an action ("audio", "media pool", "hidden", "dark theme", "save").');
  };

  fab.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    fab.classList.toggle('is-open', open);
    if (open) {
      if (!feedEl.children.length) greet();
      setTimeout(() => inpEl?.focus(), 60);
    }
  });

  panel.querySelector('#st-gaeo-close')?.addEventListener('click', () => {
    panel.hidden = true;
    fab.classList.remove('is-open');
  });

  panel.querySelectorAll('[data-gaeo-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.gaeoCmd;
      if (cmd === 'reset-grid') runCommand('reset grid');
      else runCommand(cmd);
    });
  });

  panel.querySelector('#st-gaeo-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (inpEl?.value || '').trim();
    if (!val) return;
    pushMsg(val, [], true);
    inpEl.value = '';
    runCommand(val);
  });
}
