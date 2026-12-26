/**
 * Supabase Client, Secure Auth & Live Synced Workspace Store
 * Single Source of Truth across:
 *   - Public Portfolio (index.html)
 *   - Studio Editor: Render Mode, Model Mode & Details Mode (studio.html)
 *
 * Security:
 *   - Zero passwords or password hashes in client code.
 *   - Authentication uses Supabase Auth (bcrypt + signed JWT).
 *   - Postgres RLS & Storage RLS restrict all writes exclusively to ADMIN_EMAIL.
 */

import { PORTFOLIO_DATA } from '../data/portfolioData.js';

export const SUPABASE_URL = 'https://dccpthjjdrlzfyazjgvt.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_g-JZorBRovpXQnEPmHPI3w_eEHAvU83';
export const ADMIN_EMAIL = 'ricksmer.cabatingan@cit.edu';
export const ASSETS_BUCKET = 'portfolio-assets';

let _client = null;
const syncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel('atelier_workspace_sync')
  : null;

export function getSupabase() {
  if (_client) return _client;
  const factory = window.supabase?.createClient;
  if (!factory) {
    throw new Error('Supabase JS SDK failed to load.');
  }
  _client = factory(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: 'atelier_supabase_auth'
    }
  });
  return _client;
}

// ============================================================================
// Default Workspace Blueprint (Fallback & Reset Baseline)
// ============================================================================

export function createDefaultSceneLayout() {
  return {
    overviewCamera: { pos: [0.0, 4.55, 7.35], target: [0.0, -0.18, 0.14], fov: 36 },
    objects: {
      monograph: { x: 0.0, y: 0.0, z: 0.64, rotY: 0.0, scale: 1.0, visible: true, label: 'Portfolio Book', accent: '#e6dfd5' },
      projects: { x: -0.86, y: 0.0, z: -0.72, rotY: 0.08, scale: 1.0, visible: true, label: 'Projects', accent: '#818cf8' },
      achievements: { x: 1.92, y: 0.0, z: -0.88, rotY: -0.18, scale: 1.0, visible: true, label: 'Honors & Awards', accent: '#e6c78b' },
      certifications: { x: -2.58, y: 0.0, z: -0.78, rotY: 0.22, scale: 1.0, visible: true, label: 'Certifications', accent: '#6ee7b7' },
      experience: { x: -2.50, y: 0.0, z: 0.92, rotY: 0.14, scale: 1.0, visible: true, label: 'Experience', accent: '#7dd3c8' },
      creative: { x: -1.54, y: 0.032, z: 1.12, rotY: 0.0, scale: 1.0, visible: true, label: 'Creative Works', accent: '#c4b5fd' },
      about: { x: 1.96, y: 0.0, z: 0.42, rotY: -0.14, scale: 1.0, visible: true, label: 'Identity', accent: '#93c5fd' },
      reviews: { x: 1.88, y: 0.0, z: 1.56, rotY: -0.08, scale: 1.0, visible: true, label: 'Peer Reviews', accent: '#f6d38b' },
      stack: { x: 0.0, y: -0.44, z: 1.66, rotY: 0.0, scale: 1.0, visible: true, label: 'Tech Stack', accent: '#7dd3fc' },
      contact: { x: 3.26, y: 0.0, z: 0.88, rotY: 0.0, scale: 1.0, visible: true, label: 'Contact', accent: '#f0abcb' },
      coffee: { x: -3.52, y: 0.0, z: 0.34, rotY: 0.0, scale: 1.0, visible: true, label: 'Buy Me a Coffee', accent: '#d6a77a' }
    },
    roomCameras: {},
    theme: {
      borderColor: 'rgba(255, 255, 255, 0.14)',
      borderWidth: 1,
      borderRadius: 0,
      surfaceBg: '#060608',
      panelOpacity: 0.94,
      deskTone: '#0a0b10'
    }
  };
}

export function createDefaultContent() {
  const base = JSON.parse(JSON.stringify(PORTFOLIO_DATA));
  base.profile = { portraitImage: 'https://dccpthjjdrlzfyazjgvt.supabase.co/storage/v1/object/public/portfolio-assets/profile/ricksmer-portrait.jpg?v=1797815584917', ...base.profile };
  base.contact = { buyMeACoffee: 'https://buymeacoffee.com/ricksmer', ...base.contact };
  base.landing = {
    headline: 'Get to know Ricksmer?',
    yesLabel: 'Yes',
    summaryLabel: 'Summary',
    wordmark: 'RICKSMER',
    subIndex: 'ATELIER · MMXXVI'
  };
  base.sectionsMeta = {
    monograph: { title: 'Portfolio Book', kicker: 'ARCHIVUM', accent: '#e6dfd5', visible: true },
    about: { title: 'Identity', kicker: 'IDENTITY CARDS', accent: '#93c5fd', visible: true },
    reviews: { title: 'Peer Reviews', kicker: 'STICKY NOTES · ENDORSEMENTS', accent: '#f6d38b', visible: true },
    projects: { title: 'Selected Works', kicker: 'STUDIO LAPTOP', accent: '#818cf8', visible: true },
    achievements: { title: 'Honors & Awards', kicker: 'PLAQUE & GALLERY FRAME', accent: '#e6c78b', visible: true },
    certifications: { title: 'Certifications', kicker: 'CERTIFICATE STAND', accent: '#6ee7b7', visible: true },
    experience: { title: 'Experience', kicker: 'CLIPBOARD', accent: '#7dd3c8', visible: true },
    creative: { title: 'Creative Works', kicker: 'DIGITAL PEN', accent: '#c4b5fd', visible: true },
    stack: { title: 'Tech Stack', kicker: 'MACHINED DRAWER', accent: '#7dd3fc', visible: true },
    contact: { title: 'Contact', kicker: 'DIRECT CHANNELS', accent: '#f0abcb', visible: true },
    coffee: { title: 'Buy Me a Coffee', kicker: 'STUDIO ESPRESSO', accent: '#d6a77a', visible: true }
  };
  base.certifications = base.certifications || [];
  base.customSections = [];
  return base;
}

function deepMergeDefaults(defaults, incoming) {
  if (!incoming || typeof incoming !== 'object') return JSON.parse(JSON.stringify(defaults));
  const out = Array.isArray(defaults) ? [...incoming] : { ...defaults };
  if (!Array.isArray(defaults)) {
    for (const key of Object.keys(incoming)) {
      const val = incoming[key];
      if (val && typeof val === 'object' && !Array.isArray(val) && defaults[key] && typeof defaults[key] === 'object' && !Array.isArray(defaults[key])) {
        out[key] = deepMergeDefaults(defaults[key], val);
      } else if (val !== undefined) {
        out[key] = val;
      }
    }
  }
  return out;
}

// ============================================================================
// Secure Supabase Authentication (Zero Local Passwords)
// ============================================================================

export async function signInAdmin(password) {
  const sb = getSupabase();
  const { data, error } = await sb.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password: String(password || '').trim()
  });
  if (error) throw new Error(error.message || 'Invalid password');
  if (data?.user?.email !== ADMIN_EMAIL) {
    await sb.auth.signOut();
    throw new Error('Unauthorized account.');
  }
  return data.session;
}

export async function restoreAdminSessionFromHash() {
  try {
    const raw = window.location.hash || '';
    if (!raw.includes('sb_at=') || !raw.includes('sb_rt=')) return null;
    const params = new URLSearchParams(raw.replace(/^#/, ''));
    const access_token = params.get('sb_at');
    const refresh_token = params.get('sb_rt');
    // Immediately scrub tokens from URL bar before anything else
    history.replaceState(null, '', window.location.pathname + window.location.search);
    if (!access_token || !refresh_token) return null;
    const sb = getSupabase();
    const { data, error } = await sb.auth.setSession({ access_token, refresh_token });
    if (error || !data?.session || data.session.user?.email !== ADMIN_EMAIL) return null;
    return data.session;
  } catch {
    return null;
  }
}

export async function signOutAdmin() {
  const sb = getSupabase();
  await sb.auth.signOut();
}

export async function getAdminSession() {
  try {
    const sb = getSupabase();
    const { data, error } = await sb.auth.getSession();
    if (error || !data?.session) return null;
    if (data.session.user?.email !== ADMIN_EMAIL) return null;
    return data.session;
  } catch {
    return null;
  }
}

export async function changeAdminPassword(newPassword) {
  const trimmed = String(newPassword || '').trim();
  if (trimmed.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }
  const sb = getSupabase();
  const { error } = await sb.auth.updateUser({ password: trimmed });
  if (error) throw new Error(error.message || 'Failed to update password');
  return true;
}

// ============================================================================
// Workspace Theme CSS Variable Sync
// ============================================================================

export function applyWorkspaceTheme(sceneLayout, content) {
  const root = document.documentElement;
  const theme = sceneLayout?.theme || {};
  if (theme.borderColor) root.style.setProperty('--border-hairline', theme.borderColor);
  if (theme.borderWidth !== undefined) root.style.setProperty('--workspace-border-w', `${Number(theme.borderWidth) || 1}px`);
  if (theme.borderRadius !== undefined) root.style.setProperty('--workspace-radius', `${Number(theme.borderRadius) || 0}px`);
  if (theme.surfaceBg) root.style.setProperty('--bg-obsidian', theme.surfaceBg);
  if (theme.panelOpacity !== undefined) root.style.setProperty('--workspace-panel-opacity', String(theme.panelOpacity));

  // Sync landing & masthead copy if present in DOM
  if (content?.landing) {
    const hl = document.querySelector('.landing-headline');
    if (hl && content.landing.headline) hl.textContent = content.landing.headline;
    const yesBtn = document.getElementById('landing-yes-btn');
    if (yesBtn && content.landing.yesLabel) yesBtn.textContent = content.landing.yesLabel;
    const sumBtn = document.getElementById('landing-summary-btn');
    if (sumBtn && content.landing.summaryLabel) sumBtn.textContent = content.landing.summaryLabel;
    const wm = document.getElementById('atelier-home-link');
    if (wm && content.landing.wordmark) wm.textContent = content.landing.wordmark;
    const sub = document.querySelector('.atelier-sub-index');
    if (sub && content.landing.subIndex) sub.textContent = content.landing.subIndex;
  }
}

// ============================================================================
// Live Synced Workspace Store (Database + Storage + Realtime)
// ============================================================================

class WorkspaceStore {
  constructor() {
    this.content = createDefaultContent();
    this.sceneLayout = createDefaultSceneLayout();
    this.assets = [];
    this.peerReviews = [];
    this.updatedAt = null;
    this.listeners = new Set();
    this.realtimeChannel = null;
    this._saving = false;

    if (syncChannel) {
      syncChannel.onmessage = (ev) => {
        if (ev.data?.type === 'WORKSPACE_SYNC') {
          this.content = deepMergeDefaults(createDefaultContent(), ev.data.content);
          this.sceneLayout = deepMergeDefaults(createDefaultSceneLayout(), ev.data.sceneLayout);
          if (Array.isArray(ev.data.assets)) this.assets = ev.data.assets;
          if (Array.isArray(ev.data.peerReviews)) this.peerReviews = ev.data.peerReviews;
          this.updatedAt = ev.data.updatedAt || new Date().toISOString();
          this.notify({ type: 'REMOTE_SYNC' });
        }
      };
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(event = { type: 'CHANGE' }) {
    for (const fn of this.listeners) {
      try {
        fn({
          content: this.content,
          sceneLayout: this.sceneLayout,
          assets: this.assets,
          peerReviews: this.peerReviews,
          updatedAt: this.updatedAt
        }, event);
      } catch (err) {
        console.error('[WorkspaceStore] listener error:', err);
      }
    }
  }

  async load() {
    try {
      const sb = getSupabase();
      const [wsRes, assetRes, revRes] = await Promise.all([
        sb.from('portfolio_workspace').select('content, scene_layout, updated_at').eq('id', 'main').maybeSingle(),
        sb.from('portfolio_assets').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false }),
        sb.from('peer_reviews').select('*').eq('portfolio', 'dev').eq('status', 'approved').eq('is_displayed', true).order('featured_order', { ascending: true }).order('created_at', { ascending: false })
      ]);

      if (wsRes.data) {
        this.content = deepMergeDefaults(createDefaultContent(), wsRes.data.content);
        this.sceneLayout = deepMergeDefaults(createDefaultSceneLayout(), wsRes.data.scene_layout);
        this.updatedAt = wsRes.data.updated_at;
      }
      if (Array.isArray(assetRes.data)) {
        this.assets = assetRes.data;
      }
      if (Array.isArray(revRes.data)) {
        this.peerReviews = revRes.data;
      }
      this.notify({ type: 'LOADED' });
    } catch (err) {
      console.warn('[WorkspaceStore] Falling back to bundled defaults:', err);
    }
    return {
      content: this.content,
      sceneLayout: this.sceneLayout,
      assets: this.assets,
      peerReviews: this.peerReviews
    };
  }

  connectRealtime() {
    if (this.realtimeChannel) return;
    try {
      const sb = getSupabase();
      this.realtimeChannel = sb
        .channel('portfolio-live-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_workspace', filter: 'id=eq.main' }, (payload) => {
          if (this._saving) return;
          if (payload.new) {
            this.content = deepMergeDefaults(createDefaultContent(), payload.new.content);
            this.sceneLayout = deepMergeDefaults(createDefaultSceneLayout(), payload.new.scene_layout);
            this.updatedAt = payload.new.updated_at;
            this.notify({ type: 'REALTIME_WORKSPACE' });
          }
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_assets' }, async () => {
          await this.refreshAssets();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'peer_reviews' }, async () => {
          await this.refreshApprovedPeerReviews();
        })
        .subscribe();
    } catch (err) {
      console.warn('[WorkspaceStore] Realtime unavailable:', err);
    }
  }

  async refreshApprovedPeerReviews() {
    try {
      const sb = getSupabase();
      const { data, error } = await sb
        .from('peer_reviews')
        .select('*')
        .eq('portfolio', 'dev')
        .eq('status', 'approved')
        .eq('is_displayed', true)
        .order('featured_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        this.peerReviews = data;
        this.notify({ type: 'PEER_REVIEWS_UPDATED' });
      }
    } catch (err) {
      console.warn('[WorkspaceStore] Peer reviews refresh failed:', err);
    }
    return this.peerReviews;
  }

  async loadAllPeerReviewsAdmin() {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('peer_reviews')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async uploadPeerAvatar(file) {
    if (!file) return '';
    if (!/^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.type || '')) {
      throw new Error('Please upload a JPG, PNG, or WebP image.');
    }
    // Center-crop & compress client-side to a crisp 240x240 JPEG avatar (< 40 KB)
    const blob = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 240;
          canvas.height = 240;
          const ctx = canvas.getContext('2d');
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = (img.height - side) / 2;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, 240, 240);
          canvas.toBlob((out) => (out ? resolve(out) : reject(new Error('Image compression failed.'))), 'image/jpeg', 0.86);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    const sb = getSupabase();
    const rand = Math.random().toString(36).slice(2, 8);
    const storagePath = `peer-avatars/${Date.now()}-${rand}.jpg`;
    const { error: upErr } = await sb.storage
      .from(ASSETS_BUCKET)
      .upload(storagePath, blob, { cacheControl: '3600', upsert: false, contentType: 'image/jpeg' });
    if (upErr) throw upErr;

    const { data: urlData } = sb.storage.from(ASSETS_BUCKET).getPublicUrl(storagePath);
    return urlData?.publicUrl || '';
  }

  async submitPeerReview({ reviewer_name, organization = '', position = '', review_text, avatarFile = null, avatar_url = '', portfolio = 'dev' }) {
    const cleanName = String(reviewer_name || '').trim().slice(0, 80);
    const cleanOrg = String(organization || '').trim().slice(0, 120);
    const cleanPos = String(position || '').trim().slice(0, 120);
    const cleanText = String(review_text || '').trim().slice(0, 500);
    const targetPortfolio = portfolio === 'art' ? 'art' : 'dev';
    if (!cleanName) throw new Error('Please enter your name.');
    if (cleanText.length < 5) throw new Error('Please write at least a short review (5+ characters).');

    let finalAvatar = String(avatar_url || '').trim().slice(0, 500);
    if (avatarFile) {
      finalAvatar = await this.uploadPeerAvatar(avatarFile);
    }

    const sb = getSupabase();
    // Do NOT chain .select() here because anon RLS SELECT only allows status='approved'
    const { error } = await sb.from('peer_reviews').insert([{
      reviewer_name: cleanName,
      organization: cleanOrg,
      position: cleanPos,
      avatar_url: finalAvatar,
      review_text: cleanText,
      portfolio: targetPortfolio,
      status: 'pending'
    }]);
    if (error) throw error;
    return true;
  }

  async moderatePeerReview(id, patch) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('peer_reviews')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    await this.refreshApprovedPeerReviews();
    if (syncChannel) {
      syncChannel.postMessage({
        type: 'WORKSPACE_SYNC',
        content: this.content,
        sceneLayout: this.sceneLayout,
        assets: this.assets,
        peerReviews: this.peerReviews,
        updatedAt: new Date().toISOString()
      });
    }
    return data;
  }

  async addAdminPeerReview({ reviewer_name, organization = '', position = '', review_text, avatar_url = '', status = 'approved', is_displayed = true, portfolio = 'dev' }) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('peer_reviews')
      .insert([{
        reviewer_name: String(reviewer_name || 'Peer Reviewer').trim().slice(0, 80),
        organization: String(organization || '').trim().slice(0, 120),
        position: String(position || '').trim().slice(0, 120),
        avatar_url: String(avatar_url || '').trim().slice(0, 500),
        review_text: String(review_text || 'Great collaborator to work with.').trim().slice(0, 500),
        portfolio: portfolio === 'art' ? 'art' : 'dev',
        status,
        is_displayed: is_displayed !== false
      }])
      .select('*')
      .single();
    if (error) throw error;
    await this.refreshApprovedPeerReviews();
    return data;
  }

  async deletePeerReview(id) {
    const sb = getSupabase();
    const { error } = await sb.from('peer_reviews').delete().eq('id', id);
    if (error) throw error;
    await this.refreshApprovedPeerReviews();
    return true;
  }

  async refreshAssets() {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('portfolio_assets')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      this.assets = data;
      this.notify({ type: 'ASSETS_UPDATED' });
    }
    return this.assets;
  }

  updateLocal(mutator, eventType = 'LOCAL_EDIT') {
    mutator(this.content, this.sceneLayout);
    this.notify({ type: eventType });
    if (syncChannel) {
      syncChannel.postMessage({
        type: 'WORKSPACE_SYNC',
        content: this.content,
        sceneLayout: this.sceneLayout,
        assets: this.assets,
        updatedAt: new Date().toISOString()
      });
    }
  }

  async save({ snapshotLabel = null } = {}) {
    const sb = getSupabase();
    this._saving = true;
    try {
      const payload = {
        id: 'main',
        content: this.content,
        scene_layout: this.sceneLayout
      };
      const { data, error } = await sb
        .from('portfolio_workspace')
        .upsert(payload, { onConflict: 'id' })
        .select('updated_at')
        .single();
      if (error) throw error;
      this.updatedAt = data?.updated_at || new Date().toISOString();

      if (snapshotLabel) {
        await sb.from('portfolio_revisions').insert({
          workspace_id: 'main',
          label: snapshotLabel,
          content: this.content,
          scene_layout: this.sceneLayout
        });
      }

      if (syncChannel) {
        syncChannel.postMessage({
          type: 'WORKSPACE_SYNC',
          content: this.content,
          sceneLayout: this.sceneLayout,
          assets: this.assets,
          updatedAt: this.updatedAt
        });
      }
      this.notify({ type: 'SAVED' });
      return true;
    } finally {
      setTimeout(() => { this._saving = false; }, 400);
    }
  }

  async uploadAsset(file, { title = '', description = '', category = 'general', linkedRecordId = null } = {}) {
    const sb = getSupabase();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').toLowerCase();
    const storagePath = `${category}/${Date.now()}-${safeName}`;

    const { error: uploadErr } = await sb.storage
      .from(ASSETS_BUCKET)
      .upload(storagePath, file, { cacheControl: '3600', upsert: false, contentType: file.type });
    if (uploadErr) throw uploadErr;

    const { data: urlData } = sb.storage.from(ASSETS_BUCKET).getPublicUrl(storagePath);
    const publicUrl = urlData?.publicUrl;

    const { data: row, error: dbErr } = await sb
      .from('portfolio_assets')
      .insert({
        storage_path: storagePath,
        public_url: publicUrl,
        title: title || file.name.replace(/\.[^.]+$/, ''),
        description,
        category,
        linked_record_id: linkedRecordId,
        mime_type: file.type,
        size_bytes: file.size
      })
      .select('*')
      .single();

    if (dbErr) throw dbErr;
    this.assets = [row, ...this.assets];
    this.notify({ type: 'ASSET_UPLOADED', asset: row });
    return row;
  }

  async updateAsset(id, patch) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('portfolio_assets')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    this.assets = this.assets.map((a) => (a.id === id ? data : a));
    this.notify({ type: 'ASSET_UPDATED', asset: data });
    return data;
  }

  async deleteAsset(asset) {
    const sb = getSupabase();
    if (asset.storage_path) {
      await sb.storage.from(ASSETS_BUCKET).remove([asset.storage_path]);
    }
    const { error } = await sb.from('portfolio_assets').delete().eq('id', asset.id);
    if (error) throw error;
    this.assets = this.assets.filter((a) => a.id !== asset.id);
    this.notify({ type: 'ASSET_DELETED', id: asset.id });
    return true;
  }

  async listRevisions() {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('portfolio_revisions')
      .select('id, label, created_at')
      .eq('workspace_id', 'main')
      .order('created_at', { ascending: false })
      .limit(15);
    if (error) throw error;
    return data || [];
  }

  async restoreRevision(revisionId) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('portfolio_revisions')
      .select('content, scene_layout')
      .eq('id', revisionId)
      .single();
    if (error) throw error;
    this.content = deepMergeDefaults(createDefaultContent(), data.content);
    this.sceneLayout = deepMergeDefaults(createDefaultSceneLayout(), data.scene_layout);
    await this.save();
    return true;
  }
}

export function filterVisibleContent(content) {
  if (!content || typeof content !== 'object') return content;
  const vis = (arr) => (Array.isArray(arr) ? arr.filter((x) => x && x.visible !== false) : []);
  const cs = content.creativeStudio && typeof content.creativeStudio === 'object'
    ? {
        ...content.creativeStudio,
        pubmats: vis(content.creativeStudio.pubmats),
        editorial: vis(content.creativeStudio.editorial),
        branding: vis(content.creativeStudio.branding),
        motion: vis(content.creativeStudio.motion),
        artifacts: vis(content.creativeStudio.artifacts)
      }
    : content.creativeStudio;
  return {
    ...content,
    projects: vis(content.projects),
    achievements: vis(content.achievements),
    certifications: vis(content.certifications),
    experience: vis(content.experience),
    techStack: vis(content.techStack),
    creativeShowcase: vis(content.creativeShowcase),
    customSections: vis(content.customSections).map((sec) => ({
      ...sec,
      items: vis(sec.items)
    })),
    creativeStudio: cs
  };
}

export const workspaceStore = new WorkspaceStore();
