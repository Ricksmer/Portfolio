/**
 * Atelier Studio Controller — Render · Model · Details
 * All three modes stay 100% in sync via Supabase-backed `workspaceStore`.
 */

import {
  workspaceStore,
  applyWorkspaceTheme,
  filterVisibleContent,
  getAdminSession,
  restoreAdminSessionFromHash,
  signInAdmin,
  signOutAdmin,
  changeAdminPassword,
  createDefaultSceneLayout
} from './modules/supabase-client.js?v=31';
import { initAtelierScene, ATELIER_ROOMS } from './modules/atelier-scene.js?v=61';
import { initChromaPanels } from './modules/chroma-panels.js?v=35';
import { initStudioGaeo } from './modules/studio-gaeo.js?v=3';
import { createStudioIDE } from './modules/studio-ide.js?v=2';

// ============================================================================
// Crisp Minimal SVG Icons
// ============================================================================
const ICO = {
  folder: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
  laptop: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
  award: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>',
  clipboard: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>',
  pen: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>',
  layers: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
  book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>',
  coffee: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="18 15 12 9 6 15"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="6 9 12 15 18 9"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  image: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  upload: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  eye: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  reset: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l2.1 6.4L20.5 10.5l-6.4 2.1L12 19l-2.1-6.4L3.5 10.5l6.4-2.1L12 2z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>',
  cert: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="13" rx="2"/><circle cx="12" cy="10.5" r="2.5"/><path d="M10.5 13v7l1.5-1 1.5 1v-7"/></svg>',
  palette: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.75 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-9-10-9z"/><circle cx="7.5" cy="11.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="8" r="1.1" fill="currentColor" stroke="none"/><circle cx="17.5" cy="11.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
  folderPlus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>',
  folderUp: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><polyline points="15 14 12 11 9 14"/><line x1="12" y1="11" x2="12" y2="17"/></svg>',
  closeAll: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 6V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/><line x1="7.5" y1="10.5" x2="12.5" y2="15.5"/><line x1="12.5" y1="10.5" x2="7.5" y2="15.5"/></svg>',
  window: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="3" width="16" height="18" rx="1"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="4" y1="12" x2="20" y2="12"/></svg>',
  film: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="7" y1="4" x2="7" y2="20"/><line x1="17" y1="4" x2="17" y2="20"/></svg>',
  sticky: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  grip: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>',
  expand: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
  collapse: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
  series: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/></svg>',
  single: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/></svg>',
  music: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>',
  stop: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  video: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
  all: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>'
};

const ROOM_ICONS = {
  monograph: ICO.book,
  projects: ICO.laptop,
  achievements: ICO.award,
  certifications: ICO.cert,
  experience: ICO.clipboard,
  creative: ICO.pen,
  about: ICO.user,
  reviews: ICO.sticky,
  stack: ICO.layers,
  contact: ICO.mail,
  coffee: ICO.coffee
};

const ROOM_TO_DETAILS_TAB = {
  monograph: 'identity',
  about: 'identity',
  reviews: 'reviews',
  projects: 'projects',
  achievements: 'achievements',
  certifications: 'certifications',
  experience: 'experience',
  creative: 'creative',
  stack: 'stack',
  contact: 'identity',
  coffee: 'workspace'
};

const DETAILS_TABS = [
  { id: 'projects', label: 'Projects', short: 'Software & Apps', group: 'Portfolio Pages', color: '#6366f1', icon: ICO.laptop },
  { id: 'experience', label: 'Experience', short: 'Roles & Leadership', group: 'Portfolio Pages', color: '#10b981', icon: ICO.clipboard },
  { id: 'achievements', label: 'Honors & Awards', short: 'Distinctions & Wins', group: 'Portfolio Pages', color: '#f59e0b', icon: ICO.award },
  { id: 'certifications', label: 'Certifications', short: 'Verified Credentials', group: 'Portfolio Pages', color: '#06b6d4', icon: ICO.cert },
  { id: 'stack', label: 'Tech Stack', short: 'Languages & Tools', group: 'Portfolio Pages', color: '#8b5cf6', icon: ICO.layers },
  { id: 'reviews', label: 'Peer Reviews', short: 'Approve & Display', group: 'Community', color: '#eab308', icon: ICO.sticky },
  { id: 'assets', label: 'Files & Assets', short: 'Uploads & Media', group: 'Library & Studio', color: '#0ea5e9', icon: ICO.folder },
  { id: 'identity', label: 'Identity & Contact', short: 'Bio, Portrait & Links', group: 'Library & Studio', color: '#ec4899', icon: ICO.user },
  { id: 'workspace', label: 'Theme & Desk', short: 'Colors, Borders & Layout', group: 'Library & Studio', color: '#64748b', icon: ICO.sliders }
];

const ART_DETAILS_TABS = [
  { id: 'art-pubmats', label: 'Pubmats & Campaigns', short: 'Corkboard Series', group: 'Creative Pages', color: '#2563eb', icon: ICO.clipboard },
  { id: 'art-editorial', label: 'Editorial & Prints', short: 'Flippable Easel', group: 'Creative Pages', color: '#e05a33', icon: ICO.image },
  { id: 'art-artifacts', label: 'Visual Artifacts', short: 'Ring-Bound Cards', group: 'Creative Pages', color: '#e11d48', icon: ICO.layers },
  { id: 'art-branding', label: 'Brand Systems', short: 'Logos, Fonts & Swatches', group: 'Creative Pages', color: '#10b981', icon: ICO.palette },
  { id: 'art-motion', label: 'Motion & Reels', short: 'Kinetic Direction', group: 'Creative Pages', color: '#8b5cf6', icon: ICO.film },
  { id: 'art-reviews', label: 'Creative Reviews', short: 'Approve & Display', group: 'Community', color: '#f59e0b', icon: ICO.sticky },
  { id: 'assets', label: 'Files & Assets', short: 'Uploads & Media', group: 'Library & Studio', color: '#0ea5e9', icon: ICO.folder },
  { id: 'identity', label: 'Identity & Portrait', short: 'Profile, Bio & Contact', group: 'Library & Studio', color: '#d97706', icon: ICO.user }
];

const TECH_ICON_SLUGS = {
  java: 'openjdk', javascript: 'javascript', js: 'javascript', typescript: 'typescript', ts: 'typescript',
  python: 'python', php: 'php', kotlin: 'kotlin', c: 'c', 'c++': 'cplusplus', 'c#': 'csharp',
  html: 'html5', html5: 'html5', css: 'css3', css3: 'css3', react: 'react', 'next.js': 'nextdotjs',
  nextjs: 'nextdotjs', 'node.js': 'nodedotjs', nodejs: 'nodedotjs', express: 'express',
  postgres: 'postgresql', postgresql: 'postgresql', mysql: 'mysql', mongodb: 'mongodb',
  supabase: 'supabase', firebase: 'firebase', aws: 'amazonaws', gcp: 'googlecloud',
  vercel: 'vercel', docker: 'docker', git: 'git', github: 'github', figma: 'figma',
  tailwind: 'tailwindcss', tailwindcss: 'tailwindcss', flutter: 'flutter', dart: 'dart',
  'three.js': 'threedotjs', threejs: 'threedotjs', vite: 'vite', unity: 'unity',
  aseprite: 'aseprite', blender: 'blender', photoshop: 'adobephotoshop', illustrator: 'adobeillustrator',
  'after effects': 'adobeaftereffects', canva: 'canva', linux: 'linux'
};

function getTechLogoUrl(name = '') {
  const key = String(name).trim().toLowerCase();
  const slug = TECH_ICON_SLUGS[key] || TECH_ICON_SLUGS[key.replace(/\s+/g, '')];
  return slug ? `https://cdn.simpleicons.org/${slug}/cbd5e1` : '';
}

function stAcc(title, pill, bodyHtml, { open = true, accent = '' } = {}) {
  const styleAttr = accent ? ` style="--acc-accent:${accent};"` : '';
  return `
    <details class="st-acc" ${open ? 'open' : ''}${styleAttr}>
      <summary class="st-acc-head">
        <span class="st-acc-title">${title}</span>
        <span class="st-acc-right">
          ${pill ? `<span class="st-acc-meta">${pill}</span>` : ''}
          <svg class="st-acc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </span>
      </summary>
      <div class="st-acc-body">${bodyHtml}</div>
    </details>
  `;
}

const ART_MODEL_ROOMS = [
  { id: 'pubmats', label: 'Pubmats & Campaigns', icon: ICO.clipboard, tab: 'art-pubmats', accent: '#2563eb', pos: [0.56, 1.66, -1.755], rotY: 0, scale: 1 },
  { id: 'editorial', label: 'Editorial & Prints', icon: ICO.image, tab: 'art-editorial', accent: '#d9532f', pos: [-0.56, 0.76, -1.04], rotY: 0.20, scale: 1 },
  { id: 'artifacts', label: 'Visual Artifacts', icon: ICO.layers, tab: 'art-artifacts', accent: '#be4b6d', pos: [-1.12, 0.768, -0.60], rotY: 0.26, scale: 1 },
  { id: 'monograph', label: 'Summary', icon: ICO.book, tab: 'identity', accent: '#c98a1e', pos: [0.0, 0.77, -0.52], rotY: 0, scale: 1 },
  { id: 'branding', label: 'Brand Systems', icon: ICO.palette, tab: 'art-branding', accent: '#1f8a5b', pos: [-0.76, 0.774, -0.22], rotY: 0.24, scale: 1 },
  { id: 'motion', label: 'Motion & Reels', icon: ICO.film, tab: 'art-motion', accent: '#6366f1', pos: [0.72, 0.77, -0.24], rotY: -0.10, scale: 1 },
  { id: 'stack', label: 'Creative Tools', icon: ICO.sliders, tab: 'assets', accent: '#0284c7', pos: [0.0, 0.576, -0.40], rotY: 0, scale: 1 },
  { id: 'coffee', label: 'Buy Me a Coffee', icon: ICO.coffee, tab: 'identity', accent: '#b4693a', pos: [-1.28, 0.76, -0.20], rotY: 0, scale: 1 },
  { id: 'contact', label: 'Contact Me', icon: ICO.mail, tab: 'identity', accent: '#d9532f', pos: [0.86, 0.76, -0.92], rotY: 0, scale: 1 },
  { id: 'watch', label: 'Dev Projects', icon: ICO.pen, tab: 'assets', accent: '#6366f1', pos: [1.32, 0.766, -0.44], rotY: -0.22, scale: 1 }
];

function ensureArtLayoutBucket(sceneLayout) {
  if (!sceneLayout.artLayout || typeof sceneLayout.artLayout !== 'object') {
    sceneLayout.artLayout = {
      camera: { pos: [0.0, 2.16, 3.34], target: [0.0, 1.18, -0.82], fov: 38 },
      objects: {}
    };
  }
  if (!sceneLayout.artLayout.objects || typeof sceneLayout.artLayout.objects !== 'object') {
    sceneLayout.artLayout.objects = {};
  }
  ART_MODEL_ROOMS.forEach((r) => {
    if (!sceneLayout.artLayout.objects[r.id]) {
      sceneLayout.artLayout.objects[r.id] = { pos: [...r.pos], rotY: r.rotY, scale: r.scale, label: r.label, accent: r.accent };
    }
  });
  return sceneLayout.artLayout;
}

function ensureCreativeStudioBucket(content) {
  if (!content.creativeStudio || typeof content.creativeStudio !== 'object') {
    content.creativeStudio = {
      pubmats: [],
      editorial: [],
      branding: [],
      motion: [],
      artifacts: [],
      windowSection: {
        kicker: 'STUDIO WINDOW · CEBU HILLSIDE',
        title: 'Outside Looking In',
        lead: 'Where sunlight, architecture, and everyday Cebu scenery feed every palette and layout.',
        notes: [
          { label: 'ATMOSPHERE', title: 'Golden-Hour Daylight & Botanicals', desc: 'Natural daylight and living foliage keep creative decisions grounded in real color temperature.' },
          { label: 'INFLUENCES', title: 'Swiss Grids · Analog Print · Spatial 3D', desc: 'Inspired by International Typographic Style posters, Risograph zines, and tactile paper craft.' },
          { label: 'LOCATION', title: 'Cebu City, Philippines (UTC+8)', desc: 'Working between CIT-U tech communities, regional startups, and late-night design explorations.' }
        ]
      }
    };
  }
  ['pubmats', 'editorial', 'branding', 'motion', 'artifacts'].forEach((k) => {
    if (!Array.isArray(content.creativeStudio[k])) content.creativeStudio[k] = [];
  });
  if (!content.creativeStudio.windowSection) {
    content.creativeStudio.windowSection = { kicker: 'STUDIO WINDOW', title: 'Outside Looking In', lead: '', notes: [] };
  }
  return content.creativeStudio;
}

function esc(s = '') {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugId(prefix = 'item') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

// ============================================================================
// Context-Aware Auto-Description Suggestion Generator
// ============================================================================
function aiFieldHead(label, aiKind) {
  return `
    <div class="st-field-head">
      <label>${label}</label>
      <button type="button" class="st-ai-btn" data-ai-gen="${aiKind}" title="Auto-suggest description" aria-label="Suggest ${label}">
        ${ICO.sparkle}
      </button>
    </div>
  `;
}

function generateSuggestions(kind, ctx = {}) {
  const tags = Array.isArray(ctx.tags) && ctx.tags.length ? ctx.tags.join(', ') : 'modern web technologies';
  const primaryTag = Array.isArray(ctx.tags) && ctx.tags[0] ? ctx.tags[0] : 'modern architecture';

  if (kind === 'project-lead') {
    const name = ctx.name || 'This project';
    const kicker = (ctx.kicker || 'digital system').toLowerCase();
    return [
      { tone: 'Editorial', text: `A deliberate ${kicker} crafted with ${tags} — balancing structural clarity with fluid, tactile interaction.` },
      { tone: 'Technical', text: `${name} is a modular ${kicker} engineered on ${tags}, designed for predictable state, low latency, and clean maintainability.` },
      { tone: 'Concise', text: `Purpose-built ${kicker} powered by ${tags} for responsive, real-world workflows.` }
    ];
  }
  if (kind === 'project-body') {
    const name = ctx.name || 'This project';
    const kicker = (ctx.kicker || 'software system').toLowerCase();
    return [
      {
        tone: 'Editorial',
        text: `${name} explores how a ${kicker} can remain both technically rigorous and effortless to navigate. Built with ${tags}, every surface and interaction was refined for clarity under real-world usage.\n\nFrom core data modeling to micro-interactions, the architecture prioritizes responsiveness, visual hierarchy, and clean separation of concerns.`
      },
      {
        tone: 'Technical',
        text: `Engineered with ${tags}, ${name} implements a decoupled architecture centered on predictable state transitions, resilient data persistence, and fast client rendering.\n\nSpecial focus was placed on edge-case handling, clean component boundaries, and smooth performance across desktop and mobile viewports.`
      },
      {
        tone: 'Impact',
        text: `Designed to eliminate friction in everyday ${kicker} workflows, ${name} brings together ${primaryTag} engineering and minimalist interface design.\n\nThe result is a focused, dependable tool that turns complex actions into fast, intuitive steps.`
      }
    ];
  }
  if (kind === 'project-takeaway') {
    return [
      { tone: 'Architecture', text: `Decoupled ${primaryTag} modules with strict state boundaries, defensive error handling, and zero-jank UI transitions across ${tags}.` },
      { tone: 'Performance', text: `Prioritized minimal render overhead, clean data contracts, and progressive enhancement using ${tags} for dependable speed.` },
      { tone: 'Craft', text: `Unified design-system tokens with disciplined ${primaryTag} architecture so visual polish and code clarity scale together.` }
    ];
  }
  if (kind === 'asset-desc') {
    const title = ctx.title || 'Visual specimen';
    const cat = ctx.category || 'portfolio';
    return [
      { tone: 'Editorial', text: `${title} — curated ${cat} visual showcasing composition, typography, and interface craft.` },
      { tone: 'Minimal', text: `High-resolution ${cat} asset for ${title}, prepared for the Obsidian Atelier exhibition.` },
      { tone: 'Showcase', text: `Detail capture from ${title}, highlighting layout rhythm, surface depth, and visual hierarchy.` }
    ];
  }
  if (kind === 'ach-body') {
    const title = ctx.title || 'this distinction';
    const tag = (ctx.tag || 'recognition').toLowerCase();
    const year = ctx.year ? ` (${ctx.year})` : '';
    const meta = ctx.meta ? ` — ${ctx.meta}` : '';
    return [
      {
        tone: 'Editorial',
        text: `Recognized in ${title}${year} as a ${tag}${meta}. Delivered a focused technical and visual solution under tight competition constraints.\n\nContributed across system architecture, interface craft, and rapid iteration to bring the concept from prototype to live demonstration.`
      },
      {
        tone: 'Impact',
        text: `Earned ${tag} honors at ${title}${year}${meta}, standing out for execution speed, clear problem framing, and cohesive design-engineering craft.`
      },
      {
        tone: 'Concise',
        text: `Awarded ${tag} at ${title}${year}. Built and presented an end-to-end solution combining solid engineering fundamentals with refined visual communication.`
      }
    ];
  }
  if (kind === 'exp-body') {
    const role = ctx.role || 'Lead';
    const org = ctx.org || 'the organization';
    const period = ctx.period ? ` (${ctx.period})` : '';
    return [
      {
        tone: 'Editorial',
        text: `Serving as ${role} at ${org}${period}, shaping visual direction, editorial consistency, and high-craft digital deliverables across flagship initiatives.\n\nCollaborates across engineering and creative teams to translate complex technical programs into clear, memorable campaigns and design systems.`
      },
      {
        tone: 'Leadership',
        text: `Directed creative workflows and brand standards as ${role} for ${org}${period}, mentoring contributors and raising visual cohesion across events, publications, and digital touchpoints.`
      },
      {
        tone: 'Concise',
        text: `Led design execution and multimedia production as ${role} at ${org}${period}, unifying brand identity across campus and community launches.`
      }
    ];
  }
  if (kind === 'creative-desc') {
    const title = ctx.title || 'This piece';
    const cat = (ctx.category || 'visual design').toLowerCase();
    const aspect = (ctx.aspect || 'digital composition').toLowerCase();
    return [
      { tone: 'Editorial', text: `${title} explores ${cat} through disciplined grids, metallic contrast, and high-impact ${aspect}.` },
      { tone: 'Curatorial', text: `A ${aspect} study in ${cat} — balancing stark monochrome surfaces, kinetic typography, and atmospheric depth.` },
      { tone: 'Concise', text: `Selected ${cat} work featuring custom ${aspect} crafted for modern digital storytelling.` }
    ];
  }
  if (kind === 'about-lead') {
    const role = ctx.role || 'creative technologist';
    return [
      { tone: 'Editorial', text: `Engineering software with architectural restraint — where clean systems, fluid motion, and deliberate visual craft meet.` },
      { tone: 'Balanced', text: `Building dependable software and directing refined visual systems as ${role}, bridging technical depth with design precision.` },
      { tone: 'Minimal', text: `Obsessive about craft at the intersection of software engineering, interactive 3D, and visual direction.` }
    ];
  }
  if (kind === 'about-body') {
    const prog = ctx.program || 'Information Technology student';
    const inst = ctx.institution || 'university';
    const sch = ctx.scholarship || 'merit scholar';
    const role = ctx.role || 'creative director';
    return [
      {
        tone: 'Editorial',
        text: `${prog} at ${inst} and ${sch}, working at the intersection of software engineering and visual direction. Whether architecting an offline-first application or leading creative output as ${role}, every deliverable is built with the same discipline — structurally sound, responsive, and clear at a glance.`
      },
      {
        tone: 'Technical & Creative',
        text: `Combining full-stack and mobile engineering with hands-on visual design as ${role}. Recognized as a ${sch} at ${inst}, turning hackathons, game jams, and developer communities into real shipped experiences.`
      },
      {
        tone: 'Concise',
        text: `${prog} (${inst}), ${sch}, and ${role} — crafting fast software, interactive web experiences, and cohesive visual systems.`
      }
    ];
  }
  return [];
}

function bindAiButtons(container, getCtx) {
  container.querySelectorAll('[data-ai-gen]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const field = btn.closest('.st-field');
      if (!field) return;
      const existing = field.querySelector('.st-ai-tray');
      if (existing) { existing.remove(); return; }

      const targetInput = field.querySelector('textarea, input');
      if (!targetInput) return;

      const options = generateSuggestions(btn.dataset.aiGen, getCtx());
      if (!options.length) return;

      const tray = document.createElement('div');
      tray.className = 'st-ai-tray';
      tray.innerHTML = options.map((opt, i) => `
        <button type="button" class="st-ai-option" data-ai-pick="${i}">
          <span class="st-ai-option-tag">${esc(opt.tone)}</span>
          ${esc(opt.text)}
        </button>
      `).join('');
      field.appendChild(tray);

      tray.addEventListener('click', (ev) => {
        const pick = ev.target.closest('[data-ai-pick]');
        if (!pick) return;
        const chosen = options[parseInt(pick.dataset.aiPick, 10)];
        if (chosen) {
          targetInput.value = chosen.text;
          targetInput.dispatchEvent(new Event('input', { bubbles: true }));
          targetInput.dispatchEvent(new Event('change', { bubbles: true }));
          toast(`Applied ${chosen.tone} suggestion`);
        }
        tray.remove();
      });
    });
  });
}

// ============================================================================
// Toast & Sync Indicator
// ============================================================================
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('studio-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
}

function setSyncState(state) {
  const pill = document.getElementById('studio-sync-status');
  if (!pill) return;
  pill.classList.remove('is-dirty', 'is-saving');
  const lbl = pill.querySelector('.sync-label');
  if (state === 'dirty') {
    pill.classList.add('is-dirty');
    if (lbl) lbl.textContent = 'Unsaved';
  } else if (state === 'saving') {
    pill.classList.add('is-saving');
    if (lbl) lbl.textContent = 'Saving';
  } else {
    if (lbl) lbl.textContent = 'Synced';
  }
}

// ============================================================================
// Studio Modal Helper
// ============================================================================
function openDialog(title, html, onBind) {
  const backdrop = document.getElementById('studio-dialog');
  const titleEl = document.getElementById('studio-dialog-title');
  const bodyEl = document.getElementById('studio-dialog-body');
  if (!backdrop || !bodyEl) return;
  if (titleEl) titleEl.textContent = title;
  bodyEl.innerHTML = html;
  backdrop.hidden = false;
  onBind?.(bodyEl, () => { backdrop.hidden = true; });
}

function closeDialog() {
  const backdrop = document.getElementById('studio-dialog');
  if (backdrop) backdrop.hidden = true;
}

// ============================================================================
// Main Studio Application
// ============================================================================
async function initStudio() {
  const gateEl = document.getElementById('studio-gate');
  const shellEl = document.getElementById('studio-shell');
  const gateForm = document.getElementById('studio-gate-form');
  const gatePass = document.getElementById('studio-gate-pass');
  const gateErr = document.getElementById('studio-gate-error');
  const gateBtn = document.getElementById('studio-gate-submit');

  document.getElementById('studio-dialog-close')?.addEventListener('click', closeDialog);
  document.getElementById('studio-dialog')?.addEventListener('click', (e) => {
    if (e.target.id === 'studio-dialog') closeDialog();
  });

  // Single sign-in handoff from either portfolio locker (zero double login!)
  const session = (await restoreAdminSessionFromHash()) || (await getAdminSession());
  if (session) {
    gateEl.hidden = true;
    shellEl.hidden = false;
    await mountStudioShell();
    return;
  }

  gateForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pwd = (gatePass?.value || '').trim();
    if (!pwd) return;
    if (gateErr) { gateErr.hidden = true; gateErr.textContent = ''; }
    if (gateBtn) gateBtn.disabled = true;
    try {
      await signInAdmin(pwd);
      gateEl.hidden = true;
      shellEl.hidden = false;
      await mountStudioShell();
    } catch {
      if (gateErr) { gateErr.hidden = false; gateErr.textContent = 'Invalid password.'; }
      gatePass?.select();
    } finally {
      if (gateBtn) gateBtn.disabled = false;
    }
  });
}

async function mountStudioShell() {
  await workspaceStore.load();
  workspaceStore.connectRealtime();
  applyWorkspaceTheme(workspaceStore.sceneLayout, workspaceStore.content);

  const urlParams = new URLSearchParams(window.location.search);
  const initialModeParam = urlParams.get('mode');
  const initialTabParam = urlParams.get('tab');
  let activePortfolio = urlParams.get('portfolio') === 'art' ? 'art' : 'dev';
  let activeMode = ['details', 'model', 'render'].includes(initialModeParam) ? initialModeParam : 'details';
  let activeDetailsTab = initialTabParam || (activePortfolio === 'art' ? 'art-pubmats' : 'projects');
  let activeAssetFilter = 'all';
  let activeReviewFilter = 'pending';
  let adminPeerReviews = [];
  let selectedModelRoom = 'projects';
  let autoSaveTimer = null;
  let ide = null;

  // Theme Toggle (Light Neumorphism Default <-> Dark Neumorphism)
  const applyStudioTheme = (theme) => {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-studio-theme', next);
    try { localStorage.setItem('atelier_studio_theme', next); } catch {}
    return next;
  };

  // Resizable Sidebar, Shared Dock & Model Inspector Panels
  document.querySelectorAll('.st-resizer').forEach((handle) => {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const target = handle.dataset.resize;
      const startX = e.clientX;
      const rootStyle = getComputedStyle(document.documentElement);
      const varMap = {
        'details-nav': { v: '--nav-w', min: 180, max: 380, def: 244 },
        'details-dock': { v: '--dock-w', min: 220, max: 520, def: 310 },
        'model-left': { v: '--model-left-w', min: 185, max: 360, def: 248 },
        'model-right': { v: '--model-right-w', min: 240, max: 480, def: 320 }
      };
      const cfg = varMap[target] || varMap['details-nav'];
      const startW = parseFloat(rootStyle.getPropertyValue(cfg.v)) || cfg.def;
      const isRight = target === 'model-right';
      handle.classList.add('is-dragging');
      document.body.classList.add('is-resizing');
      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const raw = isRight ? (startW - dx) : (startW + dx);
        const clamped = Math.max(cfg.min, Math.min(cfg.max, raw));
        document.documentElement.style.setProperty(cfg.v, `${Math.round(clamped)}px`);
      };
      const onUp = () => {
        handle.classList.remove('is-dragging');
        document.body.classList.remove('is-resizing');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        modelScene?.resize?.();
        renderScene?.resize?.();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  });

  // Preview audio player for Model Mode Studio Audio inspector
  let inspectorPreviewAudio = null;
  const stopAudioPreview = () => {
    if (inspectorPreviewAudio) {
      inspectorPreviewAudio.pause();
      inspectorPreviewAudio = null;
    }
  };

  // Collapsible Navigation Sidebar + Mobile Burger Drawer
  const burgerBtn = document.getElementById('studio-burger-btn');
  const navBackdrop = document.getElementById('studio-nav-backdrop');
  const isCompactViewport = () => window.innerWidth <= 1040;
  const closeNavDrawer = () => {
    document.body.classList.remove('st-nav-drawer-open');
    burgerBtn?.setAttribute('aria-expanded', String(!document.body.classList.contains('st-nav-collapsed')));
  };
  burgerBtn?.addEventListener('click', () => {
    if (isCompactViewport()) {
      const open = document.body.classList.toggle('st-nav-drawer-open');
      burgerBtn.setAttribute('aria-expanded', String(open));
    } else {
      const collapsed = document.body.classList.toggle('st-nav-collapsed');
      burgerBtn.setAttribute('aria-expanded', String(!collapsed));
      setTimeout(() => { modelScene?.resize?.(); renderScene?.resize?.(); }, 220);
    }
  });
  navBackdrop?.addEventListener('click', closeNavDrawer);

  const refreshAdminPeerReviews = async () => {
    try {
      adminPeerReviews = await workspaceStore.loadAllPeerReviewsAdmin();
      renderDetailsRail();
      if (activeMode === 'details' && (activeDetailsTab === 'reviews' || activeDetailsTab === 'art-reviews')) renderDetailsStage();
    } catch (err) {
      console.warn('[Studio] Could not load peer reviews:', err);
    }
  };
  await refreshAdminPeerReviews();

  let renderScene = null;
  let renderPanels = null;
  let modelScene = null;

  // ==========================================================================
  // Unified Undo / Redo History Stack (Syncs Model Mode, Details Mode & Render!)
  // ==========================================================================
  const MAX_HISTORY = 60;
  const cloneWorkspaceSnap = () => ({
    content: JSON.parse(JSON.stringify(workspaceStore.content)),
    sceneLayout: JSON.parse(JSON.stringify(workspaceStore.sceneLayout))
  });
  let historyStack = [cloneWorkspaceSnap()];
  let historyIdx = 0;
  let lastHistoryCommitTs = 0;
  let isApplyingHistory = false;

  const undoBtn = document.getElementById('studio-undo-btn');
  const redoBtn = document.getElementById('studio-redo-btn');

  const syncUndoRedoButtons = () => {
    if (undoBtn) undoBtn.disabled = historyIdx <= 0;
    if (redoBtn) redoBtn.disabled = historyIdx >= historyStack.length - 1;
  };
  syncUndoRedoButtons();

  const recordHistorySnapshot = (coalesce = false) => {
    if (isApplyingHistory) return;
    const now = Date.now();
    const snap = cloneWorkspaceSnap();
    if (historyIdx < historyStack.length - 1) {
      historyStack = historyStack.slice(0, historyIdx + 1);
    }
    if (coalesce && historyIdx > 0 && now - lastHistoryCommitTs < 650) {
      historyStack[historyIdx] = snap;
    } else {
      historyStack.push(snap);
      if (historyStack.length > MAX_HISTORY) historyStack.shift();
      historyIdx = historyStack.length - 1;
    }
    lastHistoryCommitTs = now;
    syncUndoRedoButtons();
  };

  const applyHistoryAt = (nextIdx, verb) => {
    if (nextIdx < 0 || nextIdx >= historyStack.length) return;
    isApplyingHistory = true;
    historyIdx = nextIdx;
    const snap = historyStack[historyIdx];
    workspaceStore.updateLocal((c, l) => {
      Object.keys(c).forEach((k) => { delete c[k]; });
      Object.assign(c, JSON.parse(JSON.stringify(snap.content)));
      Object.keys(l).forEach((k) => { delete l[k]; });
      Object.assign(l, JSON.parse(JSON.stringify(snap.sceneLayout)));
    });
    const visContent = filterVisibleContent(workspaceStore.content);
    applyWorkspaceTheme(workspaceStore.sceneLayout, visContent);
    renderPanels?.updateData(visContent);
    renderScene?.updatePortfolioData(visContent);
    renderScene?.applySceneLayout(workspaceStore.sceneLayout);
    modelScene?.updatePortfolioData(workspaceStore.content);
    modelScene?.applySceneLayout(workspaceStore.sceneLayout);
    const al = ensureArtLayoutBucket(workspaceStore.sceneLayout);
    postToArtModel({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: al, selectedId: selectedArtRoom });
    postToArtRender({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: al });
    if (activeMode === 'model') {
      renderModelOutliner();
      renderModelInspector();
    } else if (activeMode === 'details') {
      renderDetailsStage();
    }
    isApplyingHistory = false;
    syncUndoRedoButtons();
    scheduleSave();
    toast(verb);
  };

  const undoEdit = () => {
    if (historyIdx <= 0) { toast('Nothing to undo'); return; }
    applyHistoryAt(historyIdx - 1, 'Undone');
  };

  const redoEdit = () => {
    if (historyIdx >= historyStack.length - 1) { toast('Nothing to redo'); return; }
    applyHistoryAt(historyIdx + 1, 'Redone');
  };

  undoBtn?.addEventListener('click', undoEdit);
  redoBtn?.addEventListener('click', redoEdit);

  // Debounced auto-save to Supabase so every edit persists & syncs effortlessly
  const scheduleSave = () => {
    setSyncState('dirty');
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(async () => {
      await persistToSupabase();
    }, 1100);
  };

  async function persistToSupabase(snapshotLabel = null) {
    clearTimeout(autoSaveTimer);
    setSyncState('saving');
    try {
      await workspaceStore.save({ snapshotLabel });
      setSyncState('synced');
      if (snapshotLabel) toast(`Saved snapshot: ${snapshotLabel}`);
    } catch (err) {
      setSyncState('dirty');
      toast('Save failed: ' + (err?.message || 'Check session'));
    }
  }

  const mutateAndSync = (fn, { rerenderDetails = false, rerenderInspector = false } = {}) => {
    workspaceStore.updateLocal(fn);
    // Coalesce rapid text/slider typing bursts into 1 clean Undo step; commit structural edits immediately!
    recordHistorySnapshot(!rerenderDetails && !rerenderInspector);
    const visContent = filterVisibleContent(workspaceStore.content);
    applyWorkspaceTheme(workspaceStore.sceneLayout, visContent);
    renderPanels?.updateData(visContent);
    renderScene?.updatePortfolioData(visContent);
    renderScene?.applySceneLayout(workspaceStore.sceneLayout);
    modelScene?.updatePortfolioData(workspaceStore.content);
    modelScene?.applySceneLayout(workspaceStore.sceneLayout);
    if (rerenderInspector) renderModelInspector();
    if (rerenderDetails) renderDetailsStage();
    scheduleSave();
  };

  // Subscribe to remote / realtime updates
  workspaceStore.subscribe(async ({ content, sceneLayout, peerReviews }, ev) => {
    if (ev.type === 'PEER_REVIEWS_UPDATED') {
      renderPanels?.updatePeerReviews?.(peerReviews);
      if (renderPanels?.getActiveRoom?.() === 'reviews') {
        renderScene?.setPeerReviewNote?.(peerReviews?.[0] || null, 0, peerReviews?.length || 0, true);
      }
      await refreshAdminPeerReviews();
      return;
    }
    if (ev.type === 'REALTIME_WORKSPACE' || ev.type === 'REMOTE_SYNC' || ev.type === 'ASSETS_UPDATED') {
      const visContent = filterVisibleContent(content);
      applyWorkspaceTheme(sceneLayout, visContent);
      renderPanels?.updateData(visContent);
      renderPanels?.updatePeerReviews?.(peerReviews);
      renderScene?.updatePortfolioData(visContent);
      renderScene?.applySceneLayout(sceneLayout);
      modelScene?.updatePortfolioData(content);
      modelScene?.applySceneLayout(sceneLayout);
      if (activeMode === 'model') renderModelInspector();
      if (activeMode === 'details') renderDetailsStage();
    }
  });

  // ==========================================================================
  // MODE 1: RENDER MODE (Live Final 3D Preview — Clickable, Read-Only)
  // ==========================================================================
  function ensureRenderMode() {
    if (renderScene) return;
    const leftPanelEl = document.getElementById('render-focus-left');
    const rightPanelEl = document.getElementById('render-focus-right');
    const bookBarEl = document.getElementById('render-book-bar');
    const penPanelEl = document.getElementById('render-pen-panel');
    const globalBackBtn = document.getElementById('render-global-back');
    const detailOverlayEl = document.getElementById('render-chroma-overlay');
    const orbPromptEl = document.getElementById('render-orb-prompt');
    const initialVis = filterVisibleContent(workspaceStore.content);

    renderPanels = initChromaPanels({
      portfolioData: initialVis,
      peerReviews: workspaceStore.peerReviews,
      syncHash: false,
      leftPanelEl,
      rightPanelEl,
      bookBarEl,
      penPanelEl,
      globalBackBtn,
      detailOverlayEl,
      onFocusClose: () => renderScene?.resetCamera(),
      onDetailOpen: () => setTimeout(() => { if (renderPanels?.isDetailOpen()) renderScene?.pause(); }, 360),
      onDetailClose: () => { if (activeMode === 'render') renderScene?.resume(); },
      onProjectHover: (proj) => renderScene?.previewProject(proj),
      onAchievementHover: (ach) => renderScene?.previewAchievement(ach),
      onCertificationHover: (cert) => renderScene?.previewCertification(cert),
      onBookFlip: (l, r, d, instant) => renderScene?.setBookSpread(l, r, d, instant),
      onClipboardFlip: (e, idx, total, instant) => renderScene?.setClipboardPage(e, idx, total, instant),
      onSwapCard: () => renderScene?.swapIdentityCard(),
      onCreativeSlide: (idx) => renderScene?.setCreativeSlide(idx),
      onPeerReviewSelect: (rev, idx, total, instant) => renderScene?.setPeerReviewNote?.(rev, idx, total, instant),
      onSubmitPeerReview: async (payload) => {
        await workspaceStore.submitPeerReview(payload);
        await refreshAdminPeerReviews();
      },
      onGaeoMood: (m) => renderScene?.setGaeoMood?.(m)
    });

    renderScene = initAtelierScene({
      hostEl: document.getElementById('render-canvas-host'),
      pinsLayerEl: document.getElementById('render-pins-layer'),
      orbPromptEl,
      portfolioData: initialVis,
      sceneLayout: workspaceStore.sceneLayout,
      initialTheme: localStorage.getItem('atelier_theme_mode') === 'light' ? 'light' : 'dark',
      mode: 'render',
      onSelectRoom: (rid) => setTimeout(() => renderPanels?.openFocus(rid, false), 220),
      onCardSwap: (topIdx) => renderPanels?.refreshIdentityCard(topIdx),
      onCreativeIndexChange: (idx) => renderPanels?.syncCreativeIndex(idx),
      onThemeChange: (nextTheme) => {
        document.documentElement.dataset.theme = nextTheme;
        try { localStorage.setItem('atelier_theme_mode', nextTheme); } catch {}
      }
    });
    // Keep Peer Reviews sticky note on clean "Peer Reviews" cover until opened!
  }

  // ==========================================================================
  // MODE 2: MODEL MODE (Dual Low-Poly 3D Workbench — Dev Atelier & Art Atelier!)
  // ==========================================================================
  let selectedArtRoom = 'pubmats';

  function getCreativeModelUrl() {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return `http://${host}:4174/?studioMode=model`;
    const saved = workspaceStore.content?.contact?.creativePortfolio || '';
    if (saved && /^https?:\/\//.test(saved) && !saved.includes('github.com/Ricksmer')) return `${saved}${saved.includes('?') ? '&' : '?'}studioMode=model`;
    return 'https://cabatingan-creative.vercel.app/?studioMode=model';
  }

  function postToArtModel(msg) {
    const frame = document.getElementById('model-art-frame');
    if (frame && !frame.hidden && frame.contentWindow) {
      frame.contentWindow.postMessage(msg, '*');
    }
  }

  function postToArtRender(msg) {
    const frame = document.getElementById('render-art-frame');
    if (frame && !frame.hidden && frame.contentWindow) {
      frame.contentWindow.postMessage(msg, '*');
    }
  }

  function ensureAudioCfg(port) {
    if (port === 'art') {
      const al = ensureArtLayoutBucket(workspaceStore.sceneLayout);
      if (!al.audio || typeof al.audio !== 'object') {
        al.audio = { volume: 0.56, trackUrl: '', trackName: 'Circe by Zak Azoury' };
      }
      return al.audio;
    }
    if (!workspaceStore.sceneLayout.audio || typeof workspaceStore.sceneLayout.audio !== 'object') {
      workspaceStore.sceneLayout.audio = { volume: 0.62, trackUrl: '', trackName: 'Obsidian Lo-Fi Synth' };
    }
    return workspaceStore.sceneLayout.audio;
  }

  function renderStudioAudioAccordion(port) {
    const cfg = ensureAudioCfg(port);
    const pct = Math.round((typeof cfg.volume === 'number' ? cfg.volume : (port === 'art' ? 0.56 : 0.62)) * 100);
    const defaultLabel = port === 'art' ? 'Circe by Zak Azoury (Default)' : 'Obsidian Lo-Fi Synth (Default)';
    return stAcc('Studio Audio', `${pct}%`, `
      <div class="st-field">
        <label>Volume</label>
        <div class="st-audio-row">
          <input class="st-range" type="range" min="0" max="100" step="1" id="insp-audio-vol" value="${pct}" />
          <span class="st-range-val" id="insp-audio-vol-val">${pct}%</span>
        </div>
      </div>
      <div class="st-field">
        <label>Background Track</label>
        <div class="dt-cover-row" data-media-drop="audio">
          <input class="st-input" type="text" id="insp-audio-url" value="${esc(cfg.trackUrl || '')}" placeholder="${esc(defaultLabel)}" />
          <label class="st-icon-btn" title="Import Song (.mp3 / .wav / .ogg)" style="cursor:pointer;">
            ${ICO.upload}
            <input type="file" id="insp-audio-file" accept="audio/*" hidden />
          </label>
          <button type="button" class="st-icon-btn" id="insp-audio-play" title="Preview Track">${ICO.play}</button>
          <button type="button" class="st-icon-btn" id="insp-audio-reset" title="Reset Default Track">${ICO.reset}</button>
        </div>
      </div>
    `, { open: true, accent: '#2a9d74' });
  }

  function bindStudioAudioInspector(insp, port, onPush) {
    const volInp = insp.querySelector('#insp-audio-vol');
    const volVal = insp.querySelector('#insp-audio-vol-val');
    const urlInp = insp.querySelector('#insp-audio-url');
    const fileInp = insp.querySelector('#insp-audio-file');
    const playBtn = insp.querySelector('#insp-audio-play');
    const resetBtn = insp.querySelector('#insp-audio-reset');

    volInp?.addEventListener('input', () => {
      const pct = Math.max(0, Math.min(100, parseInt(volInp.value, 10) || 0));
      if (volVal) volVal.textContent = `${pct}%`;
      const vol = Number((pct / 100).toFixed(2));
      mutateAndSync(() => { ensureAudioCfg(port).volume = vol; });
      if (inspectorPreviewAudio) inspectorPreviewAudio.volume = vol;
      onPush?.();
    });

    urlInp?.addEventListener('input', () => {
      const v = urlInp.value.trim();
      mutateAndSync(() => { ensureAudioCfg(port).trackUrl = v; });
      onPush?.();
    });

    fileInp?.addEventListener('change', async () => {
      const file = fileInp.files?.[0];
      if (!file) return;
      try {
        toast('Uploading audio…');
        const row = await workspaceStore.uploadAsset(file, { category: 'audio' });
        const url = row.public_url || row.url || '';
        mutateAndSync(() => {
          const cfg = ensureAudioCfg(port);
          cfg.trackUrl = url;
          cfg.trackName = file.name;
        }, { rerenderInspector: true });
        onPush?.();
        toast('Song imported');
      } catch (err) {
        toast(err.message || 'Audio upload failed');
      }
    });

    playBtn?.addEventListener('click', () => {
      if (inspectorPreviewAudio) {
        stopAudioPreview();
        playBtn.innerHTML = ICO.play;
        return;
      }
      const cfg = ensureAudioCfg(port);
      const src = cfg.trackUrl || (port === 'art' ? 'https://cabatingan-creative.vercel.app/assets/audio/circe-zak-azoury.mp3' : '');
      if (!src) {
        toast('Using procedural synth — open Preview to listen');
        return;
      }
      inspectorPreviewAudio = new Audio(src);
      inspectorPreviewAudio.volume = typeof cfg.volume === 'number' ? cfg.volume : 0.6;
      inspectorPreviewAudio.onended = () => { inspectorPreviewAudio = null; playBtn.innerHTML = ICO.play; };
      inspectorPreviewAudio.play().then(() => {
        playBtn.innerHTML = ICO.stop;
      }).catch(() => {
        stopAudioPreview();
        toast('Could not preview track');
      });
    });

    resetBtn?.addEventListener('click', () => {
      stopAudioPreview();
      mutateAndSync(() => {
        const cfg = ensureAudioCfg(port);
        cfg.trackUrl = '';
        cfg.volume = port === 'art' ? 0.56 : 0.62;
      }, { rerenderInspector: true });
      onPush?.();
      toast('Audio reset to default');
    });

    wireMediaDropTargets(insp);
  }

  function renderModelOutliner() {
    const outliner = document.getElementById('model-outliner');
    if (!outliner) return;
    if (activePortfolio === 'art') {
      const artLayout = ensureArtLayoutBucket(workspaceStore.sceneLayout);
      outliner.innerHTML = `
        <div class="st-nav-header">
          <span class="st-nav-kicker">Scene Objects</span>
        </div>
        <div class="st-outliner-list">
          ${ART_MODEL_ROOMS.map((r) => {
            const obj = artLayout.objects?.[r.id] || r;
            const label = obj.label || r.label;
            const accent = obj.accent || r.accent || '#d45d3a';
            return `
              <button type="button" class="st-outliner-btn ${selectedArtRoom === r.id ? 'is-active' : ''}" data-select-room="${r.id}" style="--nav-c:${esc(accent)};" title="${esc(label)}">
                <span class="st-nav-ico">${r.icon || ICO.layers}</span>
                <span class="st-outliner-name">${esc(label)}</span>
                <span class="st-outliner-dot"></span>
              </button>
            `;
          }).join('')}
        </div>
      `;
      return;
    }
    outliner.innerHTML = `
      <div class="st-nav-header">
        <span class="st-nav-kicker">Scene Objects</span>
      </div>
      <div class="st-outliner-list">
        ${ATELIER_ROOMS.map((r) => {
          const obj = workspaceStore.sceneLayout.objects?.[r.id] || {};
          const label = obj.label || r.label;
          const accent = obj.accent || r.accent || '#4c6ef5';
          const hidden = obj.visible === false;
          return `
            <button type="button" class="st-outliner-btn ${selectedModelRoom === r.id ? 'is-active' : ''} ${hidden ? 'is-muted' : ''}" data-select-room="${r.id}" style="--nav-c:${esc(accent)};" title="${esc(label)}">
              <span class="st-nav-ico">${ROOM_ICONS[r.id] || ICO.layers}</span>
              <span class="st-outliner-name">${esc(label)}</span>
              <span class="st-outliner-dot"></span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderModelInspector() {
    const insp = document.getElementById('model-inspector');
    if (!insp) return;

    if (activePortfolio === 'art') {
      const artLayout = ensureArtLayoutBucket(workspaceStore.sceneLayout);
      const rid = selectedArtRoom;
      const room = ART_MODEL_ROOMS.find((r) => r.id === rid);
      const obj = artLayout.objects?.[rid];
      const cam = artLayout.camera || { fov: 38 };
      if (!rid || !obj) {
        insp.innerHTML = `<div class="insp-head"><span class="insp-title">Art Atelier</span></div><p class="insp-empty-copy">Click any 3D object in the Art Studio or left outliner to move, scale, or customize it.</p>`;
        return;
      }
      insp.innerHTML = `
        <div class="insp-head">
          <div class="insp-head-meta">
            <span class="insp-kicker">ART OBJECT</span>
            <span class="insp-title">${esc(obj.label || room?.label || rid)}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="st-icon-btn" id="art-insp-jump-details" title="Edit Art Records in Details Mode">
              ${ICO.edit}
            </button>
            <button type="button" class="st-icon-btn" id="art-insp-reset-obj" title="Reset Object Transform">
              ${ICO.reset}
            </button>
          </div>
        </div>
        ${stAcc('Position & Transform', 'XYZ', `
          <div class="insp-grid-3">
            <div class="st-field"><label>X</label><input class="st-input" type="number" step="0.04" data-art-pos="0" value="${Number(obj.pos?.[0] ?? 0).toFixed(2)}" /></div>
            <div class="st-field"><label>Y</label><input class="st-input" type="number" step="0.04" data-art-pos="1" value="${Number(obj.pos?.[1] ?? 0).toFixed(2)}" /></div>
            <div class="st-field"><label>Z</label><input class="st-input" type="number" step="0.04" data-art-pos="2" value="${Number(obj.pos?.[2] ?? 0).toFixed(2)}" /></div>
          </div>
          <div class="insp-grid-2">
            <div class="st-field"><label>Rot Y (rad)</label><input class="st-input" type="number" step="0.04" data-art-num="rotY" value="${Number(obj.rotY ?? 0).toFixed(2)}" /></div>
            <div class="st-field"><label>Scale</label><input class="st-input" type="number" step="0.05" min="0.4" max="2.2" data-art-num="scale" value="${Number(obj.scale ?? 1).toFixed(2)}" /></div>
          </div>
        `, { open: true, accent: obj.accent || room?.accent || '#e05a33' })}
        ${stAcc('Object Identity', 'Label', `
          <div class="st-field"><label>Hover Label</label><input class="st-input" type="text" id="art-insp-label" value="${esc(obj.label || '')}" /></div>
          <div class="st-field"><label>Accent Color</label><input class="st-color" type="color" id="art-insp-accent" value="${esc(obj.accent || room?.accent || '#2563eb')}" /></div>
        `, { open: true, accent: '#2563eb' })}
        ${stAcc('Studio Camera', `${Number(cam.fov || 38)}°`, `
          <div class="st-field"><label>Field of View (FOV)</label><input class="st-input" type="number" min="24" max="65" step="1" id="art-insp-fov" value="${Number(cam.fov || 38)}" /></div>
        `, { open: false, accent: '#7c5cc4' })}
        ${renderStudioAudioAccordion('art')}
      `;

      const pushArtUpdate = () => {
        const latest = ensureArtLayoutBucket(workspaceStore.sceneLayout);
        postToArtModel({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: latest, selectedId: rid });
        postToArtRender({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: latest });
      };

      insp.querySelector('#art-insp-jump-details')?.addEventListener('click', () => {
        const targetTab = room?.tab === 'identity' ? 'summary' : (room?.tab || 'art-pubmats');
        activeDetailsTab = targetTab;
        ide?.setSection(targetTab, 'art');
        switchMode('details');
      });
      insp.querySelector('#art-insp-reset-obj')?.addEventListener('click', () => {
        if (!room) return;
        mutateAndSync((_c, l) => {
          const al = ensureArtLayoutBucket(l);
          al.objects[rid] = { pos: [...room.pos], rotY: room.rotY, scale: room.scale, label: room.label, accent: room.accent };
        }, { rerenderInspector: true });
        pushArtUpdate();
        toast('Art object reset');
      });
      insp.querySelectorAll('[data-art-pos]').forEach((el) => {
        el.addEventListener('input', () => {
          const val = parseFloat(el.value);
          if (Number.isNaN(val)) return;
          const axis = parseInt(el.dataset.artPos, 10);
          mutateAndSync((_c, l) => {
            const al = ensureArtLayoutBucket(l);
            if (!Array.isArray(al.objects[rid].pos)) al.objects[rid].pos = [...(room?.pos || [0, 0, 0])];
            al.objects[rid].pos[axis] = val;
          });
          pushArtUpdate();
        });
      });
      insp.querySelectorAll('[data-art-num]').forEach((el) => {
        el.addEventListener('input', () => {
          const val = parseFloat(el.value);
          if (Number.isNaN(val)) return;
          mutateAndSync((_c, l) => { ensureArtLayoutBucket(l).objects[rid][el.dataset.artNum] = val; });
          pushArtUpdate();
        });
      });
      insp.querySelector('#art-insp-label')?.addEventListener('input', (e) => {
        mutateAndSync((_c, l) => { ensureArtLayoutBucket(l).objects[rid].label = e.target.value; });
        renderModelOutliner();
        pushArtUpdate();
      });
      insp.querySelector('#art-insp-accent')?.addEventListener('input', (e) => {
        mutateAndSync((_c, l) => { ensureArtLayoutBucket(l).objects[rid].accent = e.target.value; });
        pushArtUpdate();
      });
      insp.querySelector('#art-insp-fov')?.addEventListener('input', (e) => {
        const fov = Math.max(24, Math.min(65, parseInt(e.target.value, 10) || 38));
        mutateAndSync((_c, l) => { ensureArtLayoutBucket(l).camera.fov = fov; });
        pushArtUpdate();
      });
      bindStudioAudioInspector(insp, 'art', pushArtUpdate);
      return;
    }

    const rid = selectedModelRoom;
    const room = ATELIER_ROOMS.find((r) => r.id === rid);
    const obj = workspaceStore.sceneLayout.objects?.[rid];
    const secMeta = workspaceStore.content.sectionsMeta?.[rid] || {};
    const ovCam = workspaceStore.sceneLayout.overviewCamera || { fov: 36 };
    const theme = workspaceStore.sceneLayout.theme || {};

    if (!rid || !obj) {
      insp.innerHTML = `<div class="insp-head"><span class="insp-title">Scene</span></div><p style="font-size:0.8rem;color:var(--ink-secondary);">Click any low-poly object on the desk or left rail to move, scale, or edit it.</p>`;
      return;
    }

    insp.innerHTML = `
      <div class="insp-head">
        <div class="insp-head-meta">
          <span class="insp-kicker">DEV OBJECT</span>
          <span class="insp-title">${esc(obj.label || room?.label || rid)}</span>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="st-icon-btn" id="insp-toggle-vis" title="${obj.visible === false ? 'Show' : 'Hide'}">
            ${obj.visible === false ? ICO.eyeOff : ICO.eye}
          </button>
          <button type="button" class="st-icon-btn" id="insp-jump-details" title="Edit Records in Details Mode">
            ${ICO.edit}
          </button>
          <button type="button" class="st-icon-btn" id="insp-reset-obj" title="Reset Object Transform">
            ${ICO.reset}
          </button>
        </div>
      </div>

      ${stAcc('Position & Transform', 'XYZ', `
        <div class="insp-grid-3">
          <div class="st-field"><label>X</label><input class="st-input" type="number" step="0.05" data-obj-prop="x" value="${Number(obj.x ?? 0).toFixed(2)}" /></div>
          <div class="st-field"><label>Y</label><input class="st-input" type="number" step="0.05" data-obj-prop="y" value="${Number(obj.y ?? 0).toFixed(2)}" /></div>
          <div class="st-field"><label>Z</label><input class="st-input" type="number" step="0.05" data-obj-prop="z" value="${Number(obj.z ?? 0).toFixed(2)}" /></div>
        </div>
        <div class="insp-grid-2">
          <div class="st-field"><label>Rot Y (rad)</label><input class="st-input" type="number" step="0.05" data-obj-prop="rotY" value="${Number(obj.rotY ?? 0).toFixed(2)}" /></div>
          <div class="st-field"><label>Scale</label><input class="st-input" type="number" step="0.05" min="0.35" max="2.5" data-obj-prop="scale" value="${Number(obj.scale ?? 1).toFixed(2)}" /></div>
        </div>
      `, { open: true, accent: secMeta.accent || obj.accent || '#6366f1' })}

      ${stAcc('Object & Section Identity', 'Label', `
        <div class="st-field"><label>Desk Label</label><input class="st-input" type="text" data-obj-str="label" value="${esc(obj.label || '')}" /></div>
        <div class="st-field"><label>Section Title</label><input class="st-input" type="text" data-sec-str="title" value="${esc(secMeta.title || '')}" /></div>
        <div class="st-field"><label>Kicker</label><input class="st-input" type="text" data-sec-str="kicker" value="${esc(secMeta.kicker || '')}" /></div>
        <div class="st-field"><label>Accent Color</label><input class="st-color" type="color" data-accent-color="1" value="${esc(secMeta.accent || obj.accent || '#818cf8')}" /></div>
      `, { open: true, accent: '#06b6d4' })}

      ${stAcc('Camera & Borders', `${Number(ovCam.fov || 36)}°`, `
        <div class="insp-grid-2">
          <div class="st-field"><label>FOV</label><input class="st-input" type="number" min="22" max="65" step="1" id="insp-fov" value="${Number(ovCam.fov || 36)}" /></div>
          <div class="st-field"><label>Border px</label><input class="st-input" type="number" min="0" max="4" step="1" id="insp-bw" value="${Number(theme.borderWidth ?? 1)}" /></div>
        </div>
        <div class="insp-grid-2">
          <div class="st-field"><label>Radius px</label><input class="st-input" type="number" min="0" max="20" step="1" id="insp-br" value="${Number(theme.borderRadius ?? 0)}" /></div>
          <div class="st-field"><label>Desk Tone</label><input class="st-color" type="color" id="insp-desk-tone" value="${esc(theme.deskTone || '#0a0b10')}" /></div>
        </div>
      `, { open: false, accent: '#7c5cc4' })}

      ${renderStudioAudioAccordion('dev')}
    `;

    insp.querySelector('#insp-toggle-vis')?.addEventListener('click', () => {
      mutateAndSync((_c, l) => {
        l.objects[rid].visible = l.objects[rid].visible === false;
      }, { rerenderInspector: true });
    });

    insp.querySelector('#insp-jump-details')?.addEventListener('click', () => {
      const mapped = ROOM_TO_DETAILS_TAB[rid] || 'workspace';
      const targetTab = mapped === 'identity' ? 'summary' : mapped;
      activeDetailsTab = targetTab;
      ide?.setSection(targetTab, 'dev');
      switchMode('details');
    });

    insp.querySelector('#insp-reset-obj')?.addEventListener('click', () => {
      const def = createDefaultSceneLayout().objects[rid];
      if (!def) return;
      mutateAndSync((_c, l) => { l.objects[rid] = { ...def }; }, { rerenderInspector: true });
      toast('Object reset');
    });

    insp.querySelectorAll('[data-obj-prop]').forEach((el) => {
      el.addEventListener('input', () => {
        const val = parseFloat(el.value);
        if (Number.isNaN(val)) return;
        mutateAndSync((_c, l) => { l.objects[rid][el.dataset.objProp] = val; });
      });
    });

    insp.querySelectorAll('[data-obj-str]').forEach((el) => {
      el.addEventListener('input', () => {
        mutateAndSync((_c, l) => { l.objects[rid][el.dataset.objStr] = el.value; });
        renderModelOutliner();
      });
    });

    insp.querySelectorAll('[data-sec-str]').forEach((el) => {
      el.addEventListener('input', () => {
        mutateAndSync((c) => {
          if (!c.sectionsMeta[rid]) c.sectionsMeta[rid] = {};
          c.sectionsMeta[rid][el.dataset.secStr] = el.value;
        });
      });
    });

    insp.querySelector('[data-accent-color]')?.addEventListener('input', (e) => {
      mutateAndSync((c, l) => {
        l.objects[rid].accent = e.target.value;
        if (!c.sectionsMeta[rid]) c.sectionsMeta[rid] = {};
        c.sectionsMeta[rid].accent = e.target.value;
      });
    });

    insp.querySelector('#insp-fov')?.addEventListener('input', (e) => {
      const fov = Math.max(22, Math.min(65, parseInt(e.target.value, 10) || 36));
      mutateAndSync((_c, l) => { l.overviewCamera.fov = fov; });
    });

    insp.querySelector('#insp-bw')?.addEventListener('input', (e) => {
      mutateAndSync((_c, l) => { l.theme.borderWidth = parseInt(e.target.value, 10) || 0; });
    });

    insp.querySelector('#insp-br')?.addEventListener('input', (e) => {
      mutateAndSync((_c, l) => { l.theme.borderRadius = parseInt(e.target.value, 10) || 0; });
    });

    insp.querySelector('#insp-desk-tone')?.addEventListener('input', (e) => {
      mutateAndSync((_c, l) => { l.theme.deskTone = e.target.value; });
    });

    bindStudioAudioInspector(insp, 'dev', () => {
      renderScene?.applySceneLayout?.(workspaceStore.sceneLayout);
    });
  }

  let modelEventsWired = false;
  function ensureModelEvents() {
    if (modelEventsWired) return;
    modelEventsWired = true;

    document.getElementById('model-outliner')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select-room]');
      if (!btn) return;
      if (activePortfolio === 'art') {
        selectedArtRoom = btn.dataset.selectRoom;
        postToArtModel({ type: 'ART_MODEL_SELECT_OBJ', id: selectedArtRoom });
      } else {
        selectedModelRoom = btn.dataset.selectRoom;
        modelScene?.selectModelObject(selectedModelRoom);
      }
      renderModelOutliner();
      renderModelInspector();
    });

    document.getElementById('model-cam-set-overview')?.addEventListener('click', () => {
      if (activePortfolio === 'art') {
        postToArtModel({ type: 'ART_MODEL_GET_CAM', purpose: 'overview' });
        return;
      }
      const snap = modelScene?.getCameraSnapshot();
      if (!snap) return;
      mutateAndSync((_c, l) => { l.overviewCamera = snap; }, { rerenderInspector: true });
      toast('Overview camera updated');
    });

    document.getElementById('model-cam-set-room')?.addEventListener('click', () => {
      if (activePortfolio === 'art') {
        postToArtModel({ type: 'ART_MODEL_GET_CAM', purpose: 'overview' });
        return;
      }
      const snap = modelScene?.getCameraSnapshot();
      if (!snap || !selectedModelRoom) return;
      mutateAndSync((_c, l) => {
        if (!l.roomCameras) l.roomCameras = {};
        l.roomCameras[selectedModelRoom] = { pos: snap.pos, target: snap.target };
      });
      toast(`Focus camera saved for ${selectedModelRoom}`);
    });

    document.getElementById('model-cam-reset')?.addEventListener('click', () => {
      if (activePortfolio === 'art') {
        const defArtCam = { pos: [0.0, 2.16, 3.34], target: [0.0, 1.18, -0.82], fov: 38 };
        mutateAndSync((_c, l) => { ensureArtLayoutBucket(l).camera = defArtCam; }, { rerenderInspector: true });
        postToArtModel({ type: 'ART_MODEL_SET_CAM', camera: defArtCam });
        postToArtRender({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: ensureArtLayoutBucket(workspaceStore.sceneLayout) });
        toast('Art overview camera reset');
        return;
      }
      const defCam = createDefaultSceneLayout().overviewCamera;
      modelScene?.setCameraSnapshot(defCam);
      mutateAndSync((_c, l) => { l.overviewCamera = defCam; }, { rerenderInspector: true });
      toast('Overview camera reset');
    });

    // Live postMessage sync from Art Atelier Model Mode iframe!
    window.addEventListener('message', (e) => {
      const msg = e.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'ART_MODEL_READY') {
        const al = ensureArtLayoutBucket(workspaceStore.sceneLayout);
        postToArtModel({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: al, selectedId: selectedArtRoom });
      } else if (msg.type === 'ART_MODEL_SELECT' && msg.payload?.id) {
        selectedArtRoom = msg.payload.id;
        workspaceStore.updateLocal((_c, l) => {
          const al = ensureArtLayoutBucket(l);
          al.objects[selectedArtRoom] = {
            ...(al.objects[selectedArtRoom] || {}),
            pos: msg.payload.pos,
            rotY: msg.payload.rotY,
            scale: msg.payload.scale
          };
        });
        if (activePortfolio === 'art' && activeMode === 'model') {
          renderModelOutliner();
          renderModelInspector();
        }
      } else if (msg.type === 'ART_MODEL_TRANSFORM' && msg.payload?.id) {
        const rid = msg.payload.id;
        workspaceStore.updateLocal((_c, l) => {
          const al = ensureArtLayoutBucket(l);
          al.objects[rid] = {
            ...(al.objects[rid] || {}),
            pos: msg.payload.pos,
            rotY: msg.payload.rotY,
            scale: msg.payload.scale
          };
        });
        if (msg.payload.dragEnd) recordHistorySnapshot(false);
        postToArtRender({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: ensureArtLayoutBucket(workspaceStore.sceneLayout) });
        if (activePortfolio === 'art' && activeMode === 'model') renderModelInspector();
        scheduleSave();
      } else if (msg.type === 'ART_MODEL_CAM_SNAP' && msg.camera) {
        mutateAndSync((_c, l) => { ensureArtLayoutBucket(l).camera = msg.camera; }, { rerenderInspector: true });
        postToArtRender({ type: 'ART_MODEL_APPLY_LAYOUT', artLayout: ensureArtLayoutBucket(workspaceStore.sceneLayout) });
        toast('Art overview camera updated');
      } else if (msg.type === 'STUDIO_KEY_SHORTCUT') {
        handleStudioShortcut(msg);
      }
    });
  }

  function ensureModelMode() {
    ensureModelEvents();
    if (modelScene) return;
    renderModelOutliner();
    renderModelInspector();

    modelScene = initAtelierScene({
      hostEl: document.getElementById('model-canvas-host'),
      portfolioData: workspaceStore.content,
      sceneLayout: workspaceStore.sceneLayout,
      mode: 'model',
      onModelSelect: (rid) => {
        if (rid) {
          selectedModelRoom = rid;
          renderModelOutliner();
          renderModelInspector();
        }
      },
      onLayoutChange: (evt) => {
        if (evt.type === 'dragEnd') {
          recordHistorySnapshot(false);
          return;
        }
        if (evt.type === 'object' && evt.roomId) {
          workspaceStore.updateLocal((_c, l) => {
            if (!l.objects[evt.roomId]) l.objects[evt.roomId] = {};
            Object.assign(l.objects[evt.roomId], evt.transform);
          });
          renderScene?.applySceneLayout(workspaceStore.sceneLayout);
          renderModelInspector();
          scheduleSave();
        }
      }
    });

    modelScene?.selectModelObject(selectedModelRoom);
  }

  // ==========================================================================
  // ASSET PICKER DIALOG (Choose from Supabase Storage OR Direct Upload)
  // ==========================================================================
  function openAssetPicker(category, onPick) {
    const assets = workspaceStore.assets || [];
    const defaultCats = ['mockup', 'logo', 'pubmat', 'poster', 'portrait', 'artifact', 'brand', 'banner', 'screenshot', 'ui', 'audio', 'video', 'other'];
    const c = workspaceStore.content || {};
    const customCats = Array.isArray(c.mediaMeta?.categories) ? c.mediaMeta.categories : [];
    const catSet = new Set([...defaultCats, ...customCats]);
    assets.forEach((a) => { if (a?.category) catSet.add(String(a.category).toLowerCase()); });
    const cats = Array.from(catSet);
    const initCat = cats.includes(String(category || '').toLowerCase()) ? String(category).toLowerCase() : 'mockup';

    const html = `
      <div class="dt-grid-2">
        <div class="st-field">
          <label>Name (Optional)</label>
          <input class="st-input" id="picker-title" placeholder="Uses filename if blank…" />
        </div>
        <div class="st-field">
          <label>Category</label>
          <div class="st-cat-row">
            <select class="st-select" id="picker-cat">
              ${cats.map((ct) => `<option value="${esc(ct)}" ${initCat === ct ? 'selected' : ''}>${esc(ct)}</option>`).join('')}
            </select>
            <button type="button" class="st-icon-btn" id="picker-add-cat" title="Add Category">${ICO.plus}</button>
          </div>
        </div>
      </div>
      <div class="dt-dropzone" id="picker-drop">
        ${ICO.upload}<span>Upload Image</span>
        <input type="file" id="picker-file" accept="image/*" hidden />
      </div>
      <div class="dt-asset-grid">
        ${assets.length ? assets.map((a) => `
          <button type="button" class="dt-asset-card" data-pick-url="${esc(a.public_url)}" style="text-align:left;">
            <img class="dt-asset-thumb" src="${esc(a.public_url)}" alt="" />
            <div class="dt-asset-body" style="padding:8px;">
              <div style="font-size:0.78rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(a.title || 'Untitled')}</div>
              <div style="font-size:0.68rem;color:var(--nm-muted);text-transform:uppercase;">${esc(a.category || 'other')}</div>
            </div>
          </button>
        `).join('') : '<p style="font-size:0.8rem;color:var(--nm-muted);">No uploaded files yet — upload one above.</p>'}
      </div>
    `;
    openDialog('Select Image', html, (body, close) => {
      const drop = body.querySelector('#picker-drop');
      const fileInp = body.querySelector('#picker-file');
      const catSel = body.querySelector('#picker-cat');
      const titleInp = body.querySelector('#picker-title');
      body.querySelector('#picker-add-cat')?.addEventListener('click', () => {
        const raw = prompt('New category name:');
        const clean = String(raw || '').trim().toLowerCase().replace(/\s+/g, '-');
        if (!clean) return;
        mutateAndSync((ct) => {
          if (!ct.mediaMeta) ct.mediaMeta = { categories: [...defaultCats], folders: [], assetFolders: {} };
          if (!Array.isArray(ct.mediaMeta.categories)) ct.mediaMeta.categories = [...defaultCats];
          if (!ct.mediaMeta.categories.includes(clean)) ct.mediaMeta.categories.push(clean);
        });
        if (catSel && !Array.from(catSel.options).some((o) => o.value === clean)) {
          const opt = document.createElement('option');
          opt.value = clean;
          opt.textContent = clean;
          catSel.appendChild(opt);
        }
        if (catSel) catSel.value = clean;
        toast(`Added category "${clean}"`);
      });
      drop?.addEventListener('click', () => fileInp?.click());
      fileInp?.addEventListener('change', async () => {
        const file = fileInp.files?.[0];
        if (!file) return;
        toast('Uploading…');
        try {
          const row = await workspaceStore.uploadAsset(file, {
            title: String(titleInp?.value || '').trim(),
            category: catSel?.value || initCat
          });
          toast('Uploaded');
          onPick(row.public_url);
          ide?.syncAll?.();
          close();
        } catch (err) {
          toast('Upload failed: ' + err.message);
        }
      });
      body.addEventListener('click', (e) => {
        const card = e.target.closest('[data-pick-url]');
        if (card) { onPick(card.dataset.pickUrl); close(); }
      });
    });
  }

  // ==========================================================================
  // MODE 3: DETAILS MODE (Studio IDE — Shortcuts + Shared Dock + File Editor)
  // ==========================================================================
  function getCreativePreviewUrl() {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return `http://${host}:4174/?portal=door`;
    const saved = workspaceStore.content?.contact?.creativePortfolio || '';
    if (saved && /^https?:\/\//.test(saved) && !saved.includes('github.com/Ricksmer')) return `${saved}${saved.includes('?') ? '&' : '?'}portal=door`;
    return 'https://cabatingan-creative.vercel.app/?portal=door';
  }

  ide = createStudioIDE({
    ICO,
    workspaceStore,
    ensureCreativeStudioBucket,
    getTechLogoUrl,
    getAdminPeerReviews: () => adminPeerReviews,
    refreshAdminPeerReviews,
    mutateAndSync,
    applyStudioTheme,
    openAssetPicker,
    toast,
    wireMediaDropTargets: (root) => wireMediaDropTargets(root),
    closeNavDrawer,
    isCompactViewport
  });
  ide.setSection(activeDetailsTab, activePortfolio);

  function renderDetailsRail() {
    ide?.syncAll();
  }

  const selectedByTab = {
    assets: null,
    projects: null,
    achievements: null,
    certifications: null,
    experience: null,
    reviews: null,
    'art-reviews': null,
    creative: null,
    stack: null,
    'art-pubmats': null,
    'art-editorial': null,
    'art-branding': null,
    'art-motion': null,
    'art-artifacts': null,
    identity: 'profile',
    workspace: 'theme'
  };

  function renderSideItemRow({ id, selected, visible = true, thumb = '', name, kicker, isSeries = false, pieceCount = null }) {
    const isVis = visible !== false;
    const initials = String(name || 'U').trim().slice(0, 2).toUpperCase();
    const kindText = isSeries
      ? `Series${pieceCount !== null ? ` · ${pieceCount} pcs` : ''}`
      : (kicker || 'Item');
    return `
      <div class="dt-side-row ${isVis ? '' : 'is-hidden'} ${selected ? 'is-selected-row' : ''} ${isSeries ? 'is-series-row' : ''}" data-vis-state="${isVis ? 'shown' : 'hidden'}" data-search-text="${esc(`${name || ''} ${kicker || ''}`.toLowerCase())}">
        <label class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" title="${isVis ? 'Visible — click to hide' : 'Hidden — click to show'}">
          <input type="checkbox" class="sr-only" data-toggle-vis="${esc(id)}" ${isVis ? 'checked' : ''} aria-label="Toggle visibility for ${esc(name)}" />
          ${isVis ? ICO.eye : ICO.eyeOff}
        </label>
        <button type="button" class="dt-side-item ${selected ? 'is-selected' : ''}" data-pick-item="${esc(id)}">
          ${thumb
            ? `<img class="dt-side-thumb" src="${esc(thumb)}" alt="" />`
            : `<span class="dt-side-monogram" aria-hidden="true">${esc(initials)}</span>`}
          <div class="dt-side-meta">
            <span class="dt-side-name">${esc(name || 'Untitled')}</span>
            <span class="dt-side-kind ${isSeries ? 'is-series' : ''}">
              ${isSeries ? ICO.series : ICO.single}
              <span>${esc(kindText)}</span>
            </span>
          </div>
        </button>
      </div>
    `;
  }

  function renderVisTogglePill(visible = true) {
    const isVis = visible !== false;
    return `
      <label class="st-eye-btn ${isVis ? 'is-shown' : 'is-hidden'}" title="${isVis ? 'Visible on portfolio — click to hide' : 'Hidden from portfolio — click to show'}">
        <input type="checkbox" class="sr-only" data-item-vis-head="1" ${isVis ? 'checked' : ''} />
        ${isVis ? ICO.eye : ICO.eyeOff}
      </label>
    `;
  }

  function countVisLabel(list) {
    const arr = Array.isArray(list) ? list : [];
    const shown = arr.filter((x) => x && x.visible !== false).length;
    return shown === arr.length ? `${arr.length}` : `${shown}/${arr.length}`;
  }

  function renderMediaPoolHtml() {
    const assets = workspaceStore.assets || [];
    const isAudioUrl = (u = '') => /\.(mp3|wav|ogg|m4a|flac)(\?|$)/i.test(u);
    const isVideoUrl = (u = '') => /\.(mp4|webm|mov)(\?|$)/i.test(u);
    return `
      <div class="mp-dropzone" id="mp-dropzone" title="Click or drop images, videos, or songs here">
        ${ICO.upload}
        <span>Drop or upload media</span>
        <input type="file" id="mp-file-inp" accept="image/*,video/*,audio/*" multiple hidden />
      </div>
      <div class="mp-grid" id="mp-grid">
        ${assets.length ? assets.map((a) => {
          const url = a.public_url || '';
          const audio = a.category === 'audio' || isAudioUrl(url);
          const video = a.category === 'video' || isVideoUrl(url);
          const thumbHtml = audio
            ? `<div class="mp-thumb-media">${ICO.music}</div>`
            : (video
              ? `<div class="mp-thumb-media">${ICO.video}</div>`
              : `<img class="mp-thumb" src="${esc(url)}" alt="" loading="lazy" />`);
          return `
            <div class="mp-tile" draggable="true" data-media-url="${esc(url)}" data-media-id="${esc(a.id)}" title="Drag onto any image or audio field · ${esc(a.title || 'Media')}">
              ${thumbHtml}
              <span class="mp-name">${esc(a.title || 'File')}</span>
              <button type="button" class="mp-del" data-mp-del="${esc(a.id)}" title="Delete file">${ICO.close}</button>
            </div>
          `;
        }).join('') : `<div class="dt-empty-inline">Upload files above, then drag them onto any field.</div>`}
      </div>
    `;
  }

  function renderSideShell({ icon, title, count, actionHtml = '', subHtml = '', itemsHtml, detailHtml, enableSearch = true }) {
    const meta = getActiveTabMeta();
    const secColor = meta?.color || '#4c6ef5';
    const hasVisRows = itemsHtml && itemsHtml.includes('data-vis-state=');
    const showMedia = !!modLayout.showMedia && activeDetailsTab !== 'assets';
    const activeMods = modLayout.order.filter((k) => showMedia || k !== 'media');
    const getSpan = (k) => {
      if (!showMedia && k === 'editor') return Math.min(12, Math.max(5, 12 - (modLayout.cols.items || 4)));
      return Math.max(3, Math.min(12, modLayout.cols[k] || DEFAULT_MOD_LAYOUT.cols[k] || 4));
    };

    const gripSvg = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="11" y1="3" x2="3" y2="11"/><line x1="13" y1="8" x2="8" y2="13"/></svg>`;

    const modHtmlMap = {
      items: `
        <section class="st-mod-win" data-mod="items" style="--mod-cols:${getSpan('items')};">
          <div class="st-mod-head">
            <div class="st-mod-head-left">
              <span class="st-mod-drag" draggable="true" data-drag-mod="items" title="Drag to rearrange">${ICO.grip}</span>
              <span class="st-mod-ico">${icon}</span>
              <span class="st-mod-title">${title}</span>
            </div>
            <div class="st-mod-head-actions">${actionHtml}</div>
          </div>
          <div class="st-mod-body">
            ${enableSearch ? `
              <div class="dt-side-tools">
                <div class="dt-search-wrap">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input type="search" class="dt-search-input" data-side-search="1" placeholder="Search…" />
                </div>
                ${hasVisRows ? `
                  <div class="dt-vis-filter-seg" role="group" aria-label="Filter visibility">
                    <button type="button" class="dt-vis-seg-btn is-active" data-side-vis="all" title="All">${ICO.all}</button>
                    <button type="button" class="dt-vis-seg-btn" data-side-vis="shown" title="Visible">${ICO.eye}</button>
                    <button type="button" class="dt-vis-seg-btn" data-side-vis="hidden" title="Hidden">${ICO.eyeOff}</button>
                  </div>
                ` : ''}
              </div>
            ` : ''}
            ${subHtml ? `<div class="dt-side-sub">${subHtml}</div>` : ''}
            <div class="dt-side-list">${itemsHtml}</div>
          </div>
          <span class="st-mod-resize-grip" data-resize-mod="items" title="Drag to resize width (grid-locked)">${gripSvg}</span>
        </section>
      `,
      editor: `
        <section class="st-mod-win" data-mod="editor" style="--mod-cols:${getSpan('editor')};">
          <div class="st-mod-head">
            <div class="st-mod-head-left">
              <span class="st-mod-drag" draggable="true" data-drag-mod="editor" title="Drag to rearrange">${ICO.grip}</span>
              <span class="st-mod-title">${esc(meta?.label || title)}</span>
            </div>
            <div class="st-mod-head-actions">
              <button type="button" class="st-icon-btn" data-acc-toggle-all="1" title="Expand / Collapse All Sections & Fields">${ICO.collapse}</button>
            </div>
          </div>
          <div class="st-mod-body">${detailHtml}</div>
          <span class="st-mod-resize-grip" data-resize-mod="editor" title="Drag to resize width (grid-locked)">${gripSvg}</span>
        </section>
      `,
      media: `
        <section class="st-mod-win" data-mod="media" style="--mod-cols:${getSpan('media')};">
          <div class="st-mod-head">
            <div class="st-mod-head-left">
              <span class="st-mod-drag" draggable="true" data-drag-mod="media" title="Drag to rearrange">${ICO.grip}</span>
              <span class="st-mod-ico">${ICO.image}</span>
              <span class="st-mod-title">Media Pool</span>
            </div>
            <div class="st-mod-head-actions">
              <button type="button" class="st-icon-btn" id="mp-close-win-btn" title="Hide Media Pool">${ICO.close}</button>
            </div>
          </div>
          <div class="st-mod-body">${renderMediaPoolHtml()}</div>
          <span class="st-mod-resize-grip" data-resize-mod="media" title="Drag to resize width (grid-locked)">${gripSvg}</span>
        </section>
      `
    };

    return `
      <div class="st-mod-grid" id="st-mod-grid" style="--sec-color:${esc(secColor)};">
        ${activeMods.map((k) => modHtmlMap[k] || '').join('')}
      </div>
    `;
  }

  function wireMediaDropTargets(root) {
    if (!root) return;
    root.querySelectorAll('.dt-cover-row').forEach((row) => {
      if (row.dataset.mediaWired) return;
      row.dataset.mediaWired = '1';
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        row.classList.add('is-media-over');
      });
      row.addEventListener('dragleave', () => row.classList.remove('is-media-over'));
      row.addEventListener('drop', async (e) => {
        e.preventDefault();
        row.classList.remove('is-media-over');
        const inp = row.querySelector('input[type="text"], input:not([type])');
        if (!inp) return;
        let url = e.dataTransfer?.getData('text/studio-media-url') || '';
        const files = e.dataTransfer?.files;
        if (!url && files && files.length) {
          const f = files[0];
          const cat = f.type.startsWith('audio/') ? 'audio' : (f.type.startsWith('video/') ? 'video' : activeDetailsTab);
          try {
            toast('Uploading…');
            const uploaded = await workspaceStore.uploadAsset(f, { category: cat });
            url = uploaded.public_url || '';
            toast('Uploaded & assigned');
          } catch (err) {
            toast('Upload failed: ' + err.message);
            return;
          }
        }
        if (!url) return;
        inp.value = url;
        const img = row.querySelector('img.dt-mini-thumb');
        if (img) img.src = url;
        else {
          const blank = row.querySelector('div.dt-mini-thumb');
          if (blank && !/\.(mp3|wav|ogg|m4a)$/i.test(url)) {
            const ni = document.createElement('img');
            ni.className = 'dt-mini-thumb';
            ni.src = url;
            blank.replaceWith(ni);
          }
        }
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        toast('Media assigned');
      });
    });
  }

  function wireSideShellExtras(stage) {
    if (!stage) return;

    // 1. Search & Icon Visibility Filter
    const searchInp = stage.querySelector('[data-side-search]');
    const visBtns = stage.querySelectorAll('[data-side-vis]');
    let visFilter = 'all';
    const applyFilter = () => {
      const q = (searchInp?.value || '').trim().toLowerCase();
      stage.querySelectorAll('.dt-side-list > *').forEach((row) => {
        const txt = (row.dataset.searchText || row.textContent || '').toLowerCase();
        const vs = row.dataset.visState || 'shown';
        row.style.display = ((!q || txt.includes(q)) && (visFilter === 'all' || vs === visFilter)) ? '' : 'none';
      });
    };
    searchInp?.addEventListener('input', applyFilter);
    visBtns.forEach((b) => {
      b.addEventListener('click', () => {
        visFilter = b.dataset.sideVis || 'all';
        visBtns.forEach((x) => x.classList.toggle('is-active', x === b));
        applyFilter();
      });
    });

    // 2. Single '+' Add Dropdown Toggle
    const addTrig = stage.querySelector('#st-add-drop-trigger');
    const addMenu = stage.querySelector('#st-add-dropdown');
    if (addTrig && addMenu) {
      addTrig.addEventListener('click', (e) => {
        e.stopPropagation();
        addMenu.hidden = !addMenu.hidden;
      });
      document.addEventListener('click', () => { addMenu.hidden = true; }, { once: true });
    }

    // 3. Non-Scrollable Expandable Textareas (Right-Side Expand Button on Every Long Field!)
    const syncTextareaHeight = (ta, expanded) => {
      ta.classList.toggle('is-expanded', expanded);
      if (expanded) {
        ta.style.height = 'auto';
        ta.style.height = `${Math.max(96, ta.scrollHeight + 8)}px`;
      } else {
        ta.style.height = '';
      }
    };
    stage.querySelectorAll('textarea.st-textarea').forEach((ta) => {
      if (ta.closest('.st-ta-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'st-ta-wrap';
      ta.parentNode.insertBefore(wrap, ta);
      wrap.appendChild(ta);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-expand-field-btn';
      btn.title = 'Expand / Collapse field';
      btn.innerHTML = ICO.expand;
      wrap.appendChild(btn);
      btn.addEventListener('click', () => {
        const next = !ta.classList.contains('is-expanded');
        syncTextareaHeight(ta, next);
        btn.classList.toggle('is-expanded', next);
        btn.innerHTML = next ? ICO.collapse : ICO.expand;
      });
      ta.addEventListener('input', () => {
        if (ta.classList.contains('is-expanded')) syncTextareaHeight(ta, true);
      });
    });

    // 4. Universal Expand / Collapse All (Accordions + All Long Fields!)
    const toggleAllBtn = stage.querySelector('[data-acc-toggle-all]');
    const setSectionExpanded = (wantOpen) => {
      stage.querySelectorAll('details.st-acc, details.dt-work-acc').forEach((d) => { d.open = wantOpen; });
      stage.querySelectorAll('textarea.st-textarea').forEach((ta) => {
        syncTextareaHeight(ta, wantOpen);
        const btn = ta.closest('.st-ta-wrap')?.querySelector('.st-expand-field-btn');
        if (btn) {
          btn.classList.toggle('is-expanded', wantOpen);
          btn.innerHTML = wantOpen ? ICO.collapse : ICO.expand;
        }
      });
      if (toggleAllBtn) {
        toggleAllBtn.innerHTML = wantOpen ? ICO.collapse : ICO.expand;
        toggleAllBtn.title = wantOpen ? 'Collapse All' : 'Expand All';
      }
    };
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        const accs = Array.from(stage.querySelectorAll('details.st-acc'));
        const anyOpen = accs.length ? accs.some((d) => d.open) : Array.from(stage.querySelectorAll('textarea.st-textarea')).some((t) => t.classList.contains('is-expanded'));
        setSectionExpanded(!anyOpen);
      });
    }
    stage.querySelectorAll('.dt-work-actions button').forEach((b) => {
      b.addEventListener('click', (e) => e.stopPropagation());
    });

    // 5. Modular Grid Drag-to-Rearrange (Windows Auto-Swap & Reflow!)
    let draggingMod = null;
    stage.querySelectorAll('[data-drag-mod]').forEach((handle) => {
      handle.addEventListener('dragstart', (e) => {
        draggingMod = handle.dataset.dragMod;
        e.dataTransfer.setData('text/studio-mod', draggingMod);
        handle.closest('.st-mod-win')?.classList.add('is-dragging-mod');
      });
      handle.addEventListener('dragend', () => {
        draggingMod = null;
        stage.querySelectorAll('.st-mod-win').forEach((w) => w.classList.remove('is-dragging-mod', 'is-drop-target'));
      });
    });
    stage.querySelectorAll('.st-mod-win').forEach((win) => {
      win.addEventListener('dragover', (e) => {
        if (!draggingMod || draggingMod === win.dataset.mod) return;
        e.preventDefault();
        win.classList.add('is-drop-target');
      });
      win.addEventListener('dragleave', () => win.classList.remove('is-drop-target'));
      win.addEventListener('drop', (e) => {
        const fromMod = draggingMod || e.dataTransfer?.getData('text/studio-mod');
        const toMod = win.dataset.mod;
        win.classList.remove('is-drop-target');
        if (!fromMod || !toMod || fromMod === toMod) return;
        e.preventDefault();
        const a = modLayout.order.indexOf(fromMod);
        const b = modLayout.order.indexOf(toMod);
        if (a >= 0 && b >= 0) {
          [modLayout.order[a], modLayout.order[b]] = [modLayout.order[b], modLayout.order[a]];
          saveModLayout();
          renderDetailsStage();
        }
      });
    });

    // 6. Grid-Locked Resize Grip (Snaps Smoothly to 12-Col Grid!)
    const gridEl = stage.querySelector('#st-mod-grid');
    stage.querySelectorAll('[data-resize-mod]').forEach((grip) => {
      grip.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const modKey = grip.dataset.resizeMod;
        const win = grip.closest('.st-mod-win');
        if (!win || !gridEl) return;
        const startX = e.clientX;
        const startCols = parseInt(getComputedStyle(win).getPropertyValue('--mod-cols'), 10) || 4;
        const colPx = Math.max(40, gridEl.clientWidth / 12);
        const onMove = (ev) => {
          const deltaCols = Math.round((ev.clientX - startX) / colPx);
          const nextCols = Math.max(3, Math.min(12, startCols + deltaCols));
          modLayout.cols[modKey] = nextCols;
          win.style.setProperty('--mod-cols', String(nextCols));
        };
        const onUp = () => {
          saveModLayout();
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });

    // 7. Built-In Media Pool Window (Upload, Drag-to-Assign, Delete, Close)
    stage.querySelector('#mp-close-win-btn')?.addEventListener('click', () => {
      modLayout.showMedia = false;
      syncMediaToggleBtn();
      saveModLayout();
      renderDetailsStage();
    });
    const mpDrop = stage.querySelector('#mp-dropzone');
    const mpFile = stage.querySelector('#mp-file-inp');
    const uploadPoolFiles = async (fileList) => {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      toast(`Uploading ${files.length} file(s)…`);
      for (const f of files) {
        const cat = f.type.startsWith('audio/') ? 'audio' : (f.type.startsWith('video/') ? 'video' : activeDetailsTab);
        try { await workspaceStore.uploadAsset(f, { category: cat }); } catch {}
      }
      renderDetailsRail();
      renderDetailsStage();
      toast('Added to Media Pool');
    };
    mpDrop?.addEventListener('click', () => mpFile?.click());
    mpFile?.addEventListener('change', () => uploadPoolFiles(mpFile.files));
    mpDrop?.addEventListener('dragover', (e) => { e.preventDefault(); mpDrop.classList.add('is-drag'); });
    mpDrop?.addEventListener('dragleave', () => mpDrop.classList.remove('is-drag'));
    mpDrop?.addEventListener('drop', (e) => {
      e.preventDefault();
      mpDrop.classList.remove('is-drag');
      if (e.dataTransfer?.files?.length) uploadPoolFiles(e.dataTransfer.files);
    });
    stage.querySelectorAll('.mp-tile[draggable="true"]').forEach((tile) => {
      tile.addEventListener('dragstart', (e) => {
        const url = tile.dataset.mediaUrl || '';
        e.dataTransfer.setData('text/studio-media-url', url);
        e.dataTransfer.setData('text/plain', url);
      });
    });
    stage.querySelectorAll('[data-mp-del]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.dataset.mpDel;
        const asset = (workspaceStore.assets || []).find((a) => String(a.id) === String(id));
        if (!asset || !confirm('Delete this media file?')) return;
        try {
          await workspaceStore.deleteAsset(asset);
          renderDetailsRail();
          renderDetailsStage();
          toast('Removed from Media Pool');
        } catch (err) {
          toast('Delete failed: ' + err.message);
        }
      });
    });

    wireMediaDropTargets(stage);
  }

  function renderDetailsStage() {
    ide?.syncAll();
  }

  function renderDetailsStageBody(stage) {
    const c = workspaceStore.content;
    const l = workspaceStore.sceneLayout;

    // =========================================================================
    // ART ATELIER UNIFIED TABS (Pubmats, Flippable Canvas, Brand Systems, Motion, Artifact Cards, Window)
    // =========================================================================
    const artCollections = {
      'art-pubmats': { key: 'pubmats', title: 'Pubmats', icon: ICO.clipboard, label: 'Pubmat', supportsSeries: true },
      'art-editorial': { key: 'editorial', title: 'Editorial', icon: ICO.image, label: 'Print', supportsSeries: true },
      'art-branding': { key: 'branding', title: 'Brands', icon: ICO.palette, label: 'Brand', isBrand: true },
      'art-motion': { key: 'motion', title: 'Motion', icon: ICO.film, label: 'Reel', supportsSeries: false },
      'art-artifacts': { key: 'artifacts', title: 'Artifacts', icon: ICO.layers, label: 'Artifact', supportsSeries: true }
    };
    if (artCollections[activeDetailsTab]) {
      const cfg = artCollections[activeDetailsTab];
      const cs = ensureCreativeStudioBucket(c);
      const list = cs[cfg.key];
      let idx = list.findIndex((x) => x.id === selectedByTab[activeDetailsTab]);
      if (idx < 0) idx = list.length ? 0 : -1;
      const item = idx >= 0 ? list[idx] : null;
      selectedByTab[activeDetailsTab] = item?.id || null;
      const isSeriesItem = item ? (item.itemType === 'series' || (Array.isArray(item.works) && item.works.length > 0)) : false;

      const sideActionsHtml = cfg.supportsSeries
        ? `
          <div class="st-add-menu-wrap">
            <button type="button" class="st-icon-btn st-icon-btn--accent" id="st-add-drop-trigger" title="Add New Item or Series" aria-label="Add">${ICO.plus}</button>
            <div class="st-add-dropdown" id="st-add-dropdown" hidden>
              <button type="button" class="st-add-opt" id="add-art-raw-btn">${ICO.single}<span>New Item</span></button>
              <button type="button" class="st-add-opt" id="add-art-series-btn">${ICO.series}<span>New Series</span></button>
            </div>
          </div>
        `
        : `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-art-raw-btn" title="Add ${cfg.label}">${ICO.plus}</button>`;

      stage.innerHTML = renderSideShell({
        icon: cfg.icon,
        title: cfg.title,
        count: countVisLabel(list),
        actionHtml: sideActionsHtml,
        itemsHtml: list.map((it) => {
          const itSeries = it.itemType === 'series' || (Array.isArray(it.works) && it.works.length > 0);
          return renderSideItemRow({
            id: it.id,
            selected: item?.id === it.id,
            visible: it.visible !== false,
            thumb: it.coverImage || '',
            name: it.title || 'Untitled',
            kicker: it.year || '2026',
            isSeries: itSeries,
            pieceCount: itSeries ? (it.works || []).length : null
          });
        }).join(''),
        detailHtml: item ? `
          <div class="dt-head">
            <div class="dt-head-title-wrap">
              <div class="dt-head-title" id="dt-active-heading">${esc(item.title || 'Untitled')}</div>
            </div>
            <div class="dt-head-actions">
              ${cfg.supportsSeries ? `
                <button type="button" class="st-kind-btn ${isSeriesItem ? 'is-series' : ''}" id="toggle-art-type-btn" title="Switch between Series and Single Item">
                  ${isSeriesItem ? ICO.series : ICO.single}
                  <span>${isSeriesItem ? 'Series' : 'Item'}</span>
                </button>
              ` : ''}
              ${renderVisTogglePill(item.visible !== false)}
              <button type="button" class="st-icon-btn" data-art-move="-1" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${ICO.up}</button>
              <button type="button" class="st-icon-btn" data-art-move="1" title="Move Down" ${idx === list.length - 1 ? 'disabled' : ''}>${ICO.down}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" data-art-del="1" title="Delete">${ICO.trash}</button>
            </div>
          </div>
          ${stAcc('Basics', `${item.year || '2026'}`, `
            <div class="dt-cover-row">
              ${item.coverImage ? `<img class="dt-mini-thumb" src="${esc(item.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
              <input class="st-input" data-af="coverImage" value="${esc(item.coverImage || '')}" placeholder="${cfg.isBrand ? 'Drop or paste brand logo URL' : 'Drop from Media Pool or paste artwork URL'}" />
              <button type="button" class="st-icon-btn" data-pick-art-cover="1" title="Pick or Upload Image">${ICO.image}</button>
            </div>
            <div class="dt-grid-2">
              <div class="st-field"><label>Title</label><input class="st-input" data-af="title" value="${esc(item.title || '')}" /></div>
              <div class="st-field"><label>${cfg.key === 'pubmats' ? 'Subtitle' : 'Year'}</label><input class="st-input" data-af="${cfg.key === 'pubmats' ? 'subtitle' : 'year'}" value="${esc(cfg.key === 'pubmats' ? (item.subtitle || '') : (item.year || '2026'))}" /></div>
            </div>
            <div class="dt-grid-2">
              <div class="st-field"><label>Client</label><input class="st-input" data-af="client" value="${esc(item.client || '')}" /></div>
              <div class="st-field">
                <label>Palette <span class="dt-swatch-dots">${(item.palette || ['#2563eb', '#d9532f', '#1f8a5b', '#e5a928']).slice(0, 5).map((hex) => `<i style="background:${esc(hex)}"></i>`).join('')}</span></label>
                <input class="st-input" data-art-pal="1" value="${esc((item.palette || ['#2563eb', '#d9532f', '#1f8a5b', '#e5a928']).join(', '))}" />
              </div>
            </div>
          `, { open: true })}
          ${cfg.isBrand ? stAcc('Brand Visuals', 'Identity', `
            <div class="dt-grid-2">
              <div class="st-field"><label>Logo Mark</label><input class="st-input" data-af="logoMark" value="${esc(item.logoMark || '')}" placeholder="e.g. GDGoC" /></div>
              <div class="st-field"><label>Display Font</label><input class="st-input" data-art-font="display" value="${esc(item.fonts?.display || '')}" placeholder="e.g. Poppins Bold" /></div>
            </div>
            <div class="dt-grid-2">
              <div class="st-field"><label>Body Font</label><input class="st-input" data-art-font="body" value="${esc(item.fonts?.body || '')}" placeholder="e.g. Inter" /></div>
              <div class="st-field"><label>Year</label><input class="st-input" data-af="year" value="${esc(item.year || '2026')}" /></div>
            </div>
            <div class="dt-cover-row">
              ${item.moodImage ? `<img class="dt-mini-thumb" src="${esc(item.moodImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
              <input class="st-input" data-af="moodImage" value="${esc(item.moodImage || '')}" placeholder="Drop mood photo from Media Pool" />
              <button type="button" class="st-icon-btn" data-pick-art-mood="1" title="Pick Mood Photo">${ICO.image}</button>
            </div>
          `, { open: true, accent: '#2a9d74' }) : ''}
          ${stAcc('Creative Notes', '', `
            <div class="st-field">${aiFieldHead('Summary', 'ach-body')}<textarea class="st-textarea" data-af="summary">${esc(item.summary || '')}</textarea></div>
            <div class="st-field"><label>Notes</label><textarea class="st-textarea" data-art-body="1">${esc((item.body || []).join('\n\n'))}</textarea></div>
          `, { open: !isSeriesItem })}
          ${(cfg.supportsSeries && isSeriesItem) ? stAcc('Pieces', `${(item.works || []).length}`, `
            <div class="dt-series-works-head">
              <span class="dt-sub-hint">Drop images from Media Pool onto any piece below.</span>
              <button type="button" class="st-pill-btn st-pill-btn--primary" id="add-series-piece-btn">${ICO.plus}<span>Add Piece</span></button>
            </div>
            <div class="dt-series-works-list">
              ${(item.works || []).length ? (item.works || []).map((w, wi) => `
                <details class="dt-work-row dt-work-acc" data-work-idx="${wi}" ${wi === 0 ? 'open' : ''}>
                  <summary class="dt-work-row-head">
                    <div class="dt-work-sum-left">
                      ${w.image ? `<img class="dt-work-mini-thumb" src="${esc(w.image)}" alt="" />` : `<span class="dt-work-mini-thumb is-blank"></span>`}
                      <span class="dt-work-badge">${String(wi + 1).padStart(2, '0')}</span>
                      <span class="dt-work-sum-title">${esc(w.title || 'Untitled Piece')}</span>
                    </div>
                    <div class="dt-work-actions">
                      <button type="button" class="st-icon-btn" data-work-move="-1" title="Move Up" ${wi === 0 ? 'disabled' : ''}>${ICO.up}</button>
                      <button type="button" class="st-icon-btn" data-work-move="1" title="Move Down" ${wi === (item.works || []).length - 1 ? 'disabled' : ''}>${ICO.down}</button>
                      <button type="button" class="st-icon-btn st-icon-btn--danger" data-work-del="1" title="Remove Piece">${ICO.trash}</button>
                    </div>
                  </summary>
                  <div class="dt-work-acc-body">
                    <div class="dt-cover-row">
                      ${w.image ? `<img class="dt-mini-thumb" src="${esc(w.image)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
                      <input class="st-input" data-wf="image" value="${esc(w.image || '')}" placeholder="Piece Image URL" />
                      <button type="button" class="st-icon-btn" data-pick-work-img="1" title="Pick or Upload Image">${ICO.image}</button>
                    </div>
                    <div class="dt-grid-2">
                      <div class="st-field"><label>Piece Title</label><input class="st-input" data-wf="title" value="${esc(w.title || '')}" /></div>
                      <div class="st-field"><label>Year</label><input class="st-input" data-wf="year" value="${esc(w.year || item.year || '2026')}" /></div>
                    </div>
                    <div class="st-field"><label>Caption</label><textarea class="st-textarea" style="min-height:52px;" data-wf="caption">${esc(w.caption || '')}</textarea></div>
                  </div>
                </details>
              `).join('') : `<div class="dt-empty-inline">No pieces inside this series yet. Click "+ Add Piece" to attach artworks.</div>`}
            </div>
          `, { open: true }) : ''}
        ` : `<div class="dt-empty">${cfg.icon}<span>Click + Item or + Series to add to ${cfg.title}</span></div>`
      });

      const createArtRecord = (asSeries) => {
        const nid = slugId(asSeries ? 'series' : cfg.key.slice(0, 3));
        selectedByTab[activeDetailsTab] = nid;
        mutateAndSync((ct) => {
          const b = ensureCreativeStudioBucket(ct);
          const nextNum = String((b[cfg.key]?.length || 0) + 1).padStart(2, '0');
          const rec = {
            id: nid,
            itemType: asSeries ? 'series' : 'raw',
            seriesCode: asSeries ? `SERIES ${nextNum}` : '',
            title: asSeries ? `New ${cfg.label} Series` : `New ${cfg.label}`,
            subtitle: asSeries ? 'Campaign Collection' : 'Single Artwork',
            kicker: `${cfg.title.toUpperCase()} · 2026`,
            client: 'Ricksmer Studio',
            year: '2026',
            palette: ['#2563eb', '#d9532f', '#1f8a5b', '#e5a928'],
            motif: 'bauhaus',
            visible: true,
            summary: asSeries ? 'Curated series overview and visual art direction.' : 'Single visual artwork and design notes.',
            coverImage: '',
            body: ['Detailed creative notes and process overview.'],
            deliverables: asSeries ? 'Series Collection' : 'Single Piece'
          };
          if (asSeries) {
            rec.works = [{
              id: slugId('wk'),
              title: `${cfg.label} 01`,
              caption: 'First piece in this series.',
              image: '',
              year: '2026'
            }];
          }
          if (cfg.isBrand) {
            rec.logoMark = 'BRAND';
            rec.fonts = { display: 'Instrument Serif', body: 'Plus Jakarta Sans', specimen: 'Aa · Brand' };
            rec.moodImage = '';
          }
          b[cfg.key].unshift(rec);
        }, { rerenderDetails: true });
        toast(asSeries ? `Added new ${cfg.label} Series` : `Added new raw ${cfg.label}`);
      };

      stage.querySelector('#add-art-raw-btn')?.addEventListener('click', () => createArtRecord(false));
      stage.querySelector('#add-art-series-btn')?.addEventListener('click', () => createArtRecord(true));

      stage.querySelectorAll('[data-pick-item]').forEach((btn) => {
        btn.addEventListener('click', () => { selectedByTab[activeDetailsTab] = btn.dataset.pickItem; renderDetailsStage(); });
      });
      stage.querySelectorAll('[data-toggle-vis]').forEach((chk) => {
        chk.addEventListener('change', () => {
          const target = list.find((x) => x.id === chk.dataset.toggleVis);
          if (!target) return;
          mutateAndSync(() => { target.visible = chk.checked; }, { rerenderDetails: true });
          toast(chk.checked ? 'Displayed on Art Atelier' : 'Hidden from Art Atelier');
        });
      });
      if (item) {
        stage.querySelector('#toggle-art-type-btn')?.addEventListener('click', () => {
          mutateAndSync(() => {
            if (isSeriesItem) {
              item.itemType = 'raw';
              if (Array.isArray(item.works) && item.works.length > 0 && !item.coverImage) {
                item.coverImage = item.works[0].image || '';
              }
              item.works = [];
            } else {
              item.itemType = 'series';
              item.seriesCode = item.seriesCode || `SERIES ${String(idx + 1).padStart(2, '0')}`;
              item.works = [{
                id: slugId('wk'),
                title: item.title || 'Piece 01',
                caption: item.summary || '',
                image: item.coverImage || '',
                year: item.year || '2026'
              }];
            }
          }, { rerenderDetails: true });
          toast(isSeriesItem ? 'Converted to Raw Single Item' : 'Converted to Series Container');
        });
        stage.querySelector('[data-item-vis-head]')?.addEventListener('change', (e) => {
          mutateAndSync(() => { item.visible = e.target.checked; }, { rerenderDetails: true });
          toast(e.target.checked ? 'Displayed on Art Atelier' : 'Hidden from Art Atelier');
        });
        stage.querySelectorAll('[data-af]').forEach((inp) => {
          inp.addEventListener('input', () => {
            mutateAndSync(() => { item[inp.dataset.af] = inp.value; });
            if (inp.dataset.af === 'title') {
              const h = stage.querySelector('#dt-active-heading'); if (h) h.textContent = inp.value || 'Untitled';
              const sn = stage.querySelector(`.dt-side-item[data-pick-item="${CSS.escape(item.id)}"] .dt-side-name`); if (sn) sn.textContent = inp.value || 'Untitled';
            }
          });
        });
        stage.querySelectorAll('[data-art-font]').forEach((inp) => {
          inp.addEventListener('input', () => {
            mutateAndSync(() => {
              item.fonts = item.fonts && typeof item.fonts === 'object' ? item.fonts : { display: '', body: '', specimen: 'Aa' };
              item.fonts[inp.dataset.artFont] = inp.value;
            });
          });
        });
        stage.querySelector('[data-art-pal]')?.addEventListener('input', (e) => {
          mutateAndSync(() => { item.palette = e.target.value.split(',').map((s) => s.trim()).filter(Boolean); });
        });
        stage.querySelector('[data-art-body]')?.addEventListener('input', (e) => {
          mutateAndSync(() => { item.body = e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); });
        });
        stage.querySelector('[data-pick-art-cover]')?.addEventListener('click', () => {
          openAssetPicker('creative', (url) => mutateAndSync(() => { item.coverImage = url; }, { rerenderDetails: true }));
        });
        stage.querySelector('[data-pick-art-mood]')?.addEventListener('click', () => {
          openAssetPicker('creative', (url) => mutateAndSync(() => { item.moodImage = url; }, { rerenderDetails: true }));
        });
        stage.querySelector('#add-series-piece-btn')?.addEventListener('click', () => {
          mutateAndSync(() => {
            item.itemType = 'series';
            item.works = Array.isArray(item.works) ? item.works : [];
            item.works.push({
              id: slugId('wk'),
              title: `${cfg.label} ${String(item.works.length + 1).padStart(2, '0')}`,
              caption: '',
              image: '',
              year: item.year || '2026'
            });
          }, { rerenderDetails: true });
        });
        stage.querySelectorAll('[data-work-idx]').forEach((row) => {
          const wi = parseInt(row.dataset.workIdx, 10);
          row.querySelectorAll('[data-wf]').forEach((inp) => {
            inp.addEventListener('input', () => {
              mutateAndSync(() => {
                if (item.works && item.works[wi]) item.works[wi][inp.dataset.wf] = inp.value;
              });
            });
          });
          row.querySelector('[data-pick-work-img]')?.addEventListener('click', () => {
            openAssetPicker('creative', (url) => mutateAndSync(() => {
              if (item.works && item.works[wi]) {
                item.works[wi].image = url;
                if (wi === 0 && !item.coverImage) item.coverImage = url;
              }
            }, { rerenderDetails: true }));
          });
          row.querySelectorAll('[data-work-move]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const next = wi + parseInt(btn.dataset.workMove, 10);
              if (!item.works || next < 0 || next >= item.works.length) return;
              mutateAndSync(() => { const [m] = item.works.splice(wi, 1); item.works.splice(next, 0, m); }, { rerenderDetails: true });
            });
          });
          row.querySelector('[data-work-del]')?.addEventListener('click', () => {
            if (!confirm('Remove this piece from the series?')) return;
            mutateAndSync(() => { item.works.splice(wi, 1); }, { rerenderDetails: true });
          });
        });
        stage.querySelectorAll('[data-art-move]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = idx + parseInt(btn.dataset.artMove, 10);
            if (next < 0 || next >= list.length) return;
            mutateAndSync(() => { const [m] = list.splice(idx, 1); list.splice(next, 0, m); }, { rerenderDetails: true });
          });
        });
        stage.querySelector('[data-art-del]')?.addEventListener('click', () => {
          if (!confirm('Remove this creative record?')) return;
          selectedByTab[activeDetailsTab] = list[idx + 1]?.id || list[idx - 1]?.id || null;
          mutateAndSync(() => { list.splice(idx, 1); }, { rerenderDetails: true });
        });
        bindAiButtons(stage, () => item);
      }
      return;
    }

    if (activeDetailsTab === 'art-window') {
      const cs = ensureCreativeStudioBucket(c);
      const ws = cs.windowSection;
      stage.innerHTML = renderSideShell({
        icon: ICO.window,
        title: 'Studio Window',
        count: (ws.notes || []).length,
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-win-note" title="Add Note">${ICO.plus}</button>`,
        itemsHtml: `<button type="button" class="dt-side-item is-selected"><div class="dt-side-meta"><span class="dt-side-name">${esc(ws.title || 'Outside Looking In')}</span><span class="dt-side-kicker">WINDOW INSPIRATION</span></div></button>`,
        detailHtml: `
          <div class="dt-head"><div class="dt-head-title">Studio Window · Outside View</div></div>
          <div class="dt-grid-2">
            <div class="st-field"><label>Kicker</label><input class="st-input" id="ws-kicker" value="${esc(ws.kicker || '')}" /></div>
            <div class="st-field"><label>Title</label><input class="st-input" id="ws-title" value="${esc(ws.title || '')}" /></div>
          </div>
          <div class="st-field"><label>Lead</label><textarea class="st-textarea" id="ws-lead">${esc(ws.lead || '')}</textarea></div>
          <div class="dt-list" style="margin-top:12px;">
            ${(ws.notes || []).map((n, ni) => `
              <div class="dt-card" style="padding:12px;gap:8px;" data-wn="${ni}">
                <div class="dt-grid-2">
                  <input class="st-input" data-wnf="label" value="${esc(n.label || '')}" placeholder="Label (e.g. ATMOSPHERE)" />
                  <input class="st-input" data-wnf="title" value="${esc(n.title || '')}" placeholder="Heading" />
                </div>
                <textarea class="st-textarea" data-wnf="desc" style="min-height:56px;">${esc(n.desc || '')}</textarea>
              </div>
            `).join('')}
          </div>
        `
      });
      stage.querySelector('#ws-kicker')?.addEventListener('input', (e) => mutateAndSync(() => { ws.kicker = e.target.value; }));
      stage.querySelector('#ws-title')?.addEventListener('input', (e) => mutateAndSync(() => { ws.title = e.target.value; }));
      stage.querySelector('#ws-lead')?.addEventListener('input', (e) => mutateAndSync(() => { ws.lead = e.target.value; }));
      stage.querySelector('#add-win-note')?.addEventListener('click', () => {
        mutateAndSync(() => { ws.notes = ws.notes || []; ws.notes.push({ label: 'NOTE', title: 'New Inspiration', desc: '' }); }, { rerenderDetails: true });
      });
      stage.querySelectorAll('[data-wn]').forEach((card) => {
        const ni = parseInt(card.dataset.wn, 10);
        card.querySelectorAll('[data-wnf]').forEach((inp) => {
          inp.addEventListener('input', () => mutateAndSync(() => { ws.notes[ni][inp.dataset.wnf] = inp.value; }));
        });
      });
      return;
    }

    // 1. ASSETS & FILES ORGANIZER (Side list + single asset inspector)
    if (activeDetailsTab === 'assets') {
      const cats = ['all', 'projects', 'achievements', 'certifications', 'experience', 'creative', 'portrait', 'general'];
      const list = activeAssetFilter === 'all'
        ? workspaceStore.assets
        : workspaceStore.assets.filter((a) => a.category === activeAssetFilter);

      let sel = list.find((a) => a.id === selectedByTab.assets) || list[0] || null;
      selectedByTab.assets = sel?.id || null;

      const recordOptions = [
        { id: '', label: 'Unlinked' },
        { id: 'profile:portrait', label: 'Book Portrait' },
        ...(c.projects || []).map((p) => ({ id: `project:${p.id}`, label: `Project · ${p.name}` })),
        ...(c.achievements || []).map((a) => ({ id: `achievement:${a.id}`, label: `Honor · ${a.title}` })),
        ...(c.certifications || []).map((ce) => ({ id: `certification:${ce.id}`, label: `Cert · ${ce.title}` })),
        ...(c.experience || []).map((e) => ({ id: `experience:${e.id}`, label: `Exp · ${e.org}` })),
        ...(c.creativeShowcase || []).map((cr) => ({ id: `creative:${cr.id}`, label: `Creative · ${cr.title}` }))
      ];

      stage.innerHTML = renderSideShell({
        icon: ICO.folder,
        title: 'Files',
        count: list.length,
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="asset-upload-trigger" title="Upload Files">${ICO.upload}</button><input type="file" id="asset-file-input" accept="image/*" multiple hidden />`,
        subHtml: `
          <div class="dt-dropzone" id="asset-dropzone" style="padding:10px;font-size:0.6rem;">${ICO.upload}<span>Drop or Upload</span></div>
          <div class="dt-filter-row">${cats.map((cat) => `<button type="button" class="dt-chip ${activeAssetFilter === cat ? 'is-active' : ''}" data-asset-cat="${cat}">${cat}</button>`).join('')}</div>
        `,
        itemsHtml: list.length ? list.map((a) => `
          <button type="button" class="dt-side-item ${sel?.id === a.id ? 'is-selected' : ''}" data-pick-item="${esc(a.id)}">
            <img class="dt-side-thumb" src="${esc(a.public_url)}" alt="" loading="lazy" />
            <div class="dt-side-meta">
              <span class="dt-side-name">${esc(a.title || 'Untitled')}</span>
              <span class="dt-side-kicker">${esc(a.category)}</span>
            </div>
          </button>
        `).join('') : '<div class="dt-empty" style="padding:24px 0;">No files</div>',
        detailHtml: sel ? `
          <div class="dt-head">
            <div class="dt-head-title" id="dt-active-heading">${esc(sel.title || 'Untitled')}</div>
            <div class="dt-head-actions">
              <button type="button" class="st-icon-btn" id="asset-copy-url" title="Copy URL">${ICO.copy}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="asset-del-btn" title="Delete File">${ICO.trash}</button>
            </div>
          </div>
          <img class="dt-preview-banner" src="${esc(sel.public_url)}" alt="${esc(sel.title)}" />
          <div class="dt-grid-2">
            <div class="st-field"><label>Title</label><input class="st-input" data-asset-field="title" value="${esc(sel.title)}" /></div>
            <div class="st-field"><label>Category</label>
              <select class="st-select" data-asset-field="category">
                ${cats.filter((x) => x !== 'all').map((cat) => `<option value="${cat}" ${sel.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="st-field"><label>Attach as Cover Image</label>
            <select class="st-select" id="asset-link-select">
              ${recordOptions.map((o) => `<option value="${esc(o.id)}" ${sel.linked_record_id === o.id ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
            </select>
          </div>
          <div class="st-field">${aiFieldHead('Description', 'asset-desc')}<textarea class="st-textarea" data-asset-field="description">${esc(sel.description || '')}</textarea></div>
        ` : `<div class="dt-empty">${ICO.upload}<span>Upload or select a file on the left</span></div>`
      });

      const handleFiles = async (files) => {
        const cat = activeAssetFilter === 'all' ? 'general' : activeAssetFilter;
        let lastRow = null;
        for (const file of Array.from(files || [])) {
          if (!file.type.startsWith('image/')) continue;
          toast(`Uploading ${file.name}…`);
          try { lastRow = await workspaceStore.uploadAsset(file, { category: cat }); }
          catch (err) { toast('Upload error: ' + err.message); }
        }
        if (lastRow) selectedByTab.assets = lastRow.id;
        renderDetailsStage();
        if (lastRow) toast('Uploaded to Supabase');
      };

      const fileInp = stage.querySelector('#asset-file-input');
      const dz = stage.querySelector('#asset-dropzone');
      stage.querySelector('#asset-upload-trigger')?.addEventListener('click', () => fileInp?.click());
      dz?.addEventListener('click', () => fileInp?.click());
      fileInp?.addEventListener('change', () => handleFiles(fileInp.files));
      dz?.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('is-drag'); });
      dz?.addEventListener('dragleave', () => dz.classList.remove('is-drag'));
      dz?.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('is-drag'); handleFiles(e.dataTransfer.files); });

      stage.querySelectorAll('[data-asset-cat]').forEach((b) => {
        b.addEventListener('click', () => { activeAssetFilter = b.dataset.assetCat; renderDetailsStage(); });
      });
      stage.querySelectorAll('[data-pick-item]').forEach((b) => {
        b.addEventListener('click', () => { selectedByTab.assets = b.dataset.pickItem; renderDetailsStage(); });
      });

      if (sel) {
        stage.querySelectorAll('[data-asset-field]').forEach((inp) => {
          inp.addEventListener('change', async () => {
            try {
              await workspaceStore.updateAsset(sel.id, { [inp.dataset.assetField]: inp.value });
              if (inp.dataset.assetField === 'title') {
                const h = stage.querySelector('#dt-active-heading');
                if (h) h.textContent = inp.value || 'Untitled';
                const sn = stage.querySelector(`.dt-side-item[data-pick-item="${CSS.escape(sel.id)}"] .dt-side-name`);
                if (sn) sn.textContent = inp.value || 'Untitled';
              }
              toast('Asset saved');
            } catch (err) { toast(err.message); }
          });
        });

        stage.querySelector('#asset-link-select')?.addEventListener('change', async (e) => {
          const val = e.target.value;
          try {
            await workspaceStore.updateAsset(sel.id, { linked_record_id: val || null });
            if (val) {
              const [type, recId] = val.split(':');
              mutateAndSync((content) => {
                if (type === 'profile' && recId === 'portrait') content.profile.portraitImage = sel.public_url;
                if (type === 'project') { const p = content.projects.find((x) => x.id === recId); if (p) p.coverImage = sel.public_url; }
                if (type === 'achievement') { const a = content.achievements.find((x) => x.id === recId); if (a) a.coverImage = sel.public_url; }
                if (type === 'certification') { const ce = (content.certifications || []).find((x) => x.id === recId); if (ce) ce.coverImage = sel.public_url; }
                if (type === 'experience') { const ex = content.experience.find((x) => x.id === recId); if (ex) ex.coverImage = sel.public_url; }
                if (type === 'creative') { const cr = content.creativeShowcase.find((x) => x.id === recId); if (cr) cr.coverImage = sel.public_url; }
              });
              toast('Attached as cover image');
            }
          } catch (err) { toast(err.message); }
        });

        stage.querySelector('#asset-copy-url')?.addEventListener('click', () => {
          navigator.clipboard?.writeText(sel.public_url);
          toast('URL copied');
        });
        stage.querySelector('#asset-del-btn')?.addEventListener('click', async () => {
          if (!confirm('Delete this image from Supabase Storage?')) return;
          try {
            await workspaceStore.deleteAsset(sel);
            selectedByTab.assets = null;
            renderDetailsStage();
            toast('Deleted');
          } catch (err) { toast(err.message); }
        });
        bindAiButtons(stage, () => sel);
      }
      return;
    }

    // 2. PROJECTS (Side list + single project editor)
    if (activeDetailsTab === 'projects') {
      const list = c.projects || [];
      let idx = list.findIndex((x) => x.id === selectedByTab.projects);
      if (idx < 0) idx = list.length ? 0 : -1;
      const p = idx >= 0 ? list[idx] : null;
      selectedByTab.projects = p?.id || null;

      stage.innerHTML = renderSideShell({
        icon: ICO.laptop,
        title: 'Projects',
        count: countVisLabel(list),
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-rec-btn" title="Add Project">${ICO.plus}</button>`,
        itemsHtml: list.map((it) => renderSideItemRow({
          id: it.id, selected: p?.id === it.id, visible: it.visible !== false,
          thumb: it.coverImage || '', name: it.name || 'Untitled', kicker: it.kicker || 'PROJECT'
        })).join(''),
        detailHtml: p ? `
          <div class="dt-head dt-head-card">
            <div class="dt-head-title" id="dt-active-heading">${esc(p.name || 'Untitled')}</div>
            <div class="dt-head-actions">
              ${renderVisTogglePill(p.visible !== false)}
              <button type="button" class="st-icon-btn" data-move="-1" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${ICO.up}</button>
              <button type="button" class="st-icon-btn" data-move="1" title="Move Down" ${idx === list.length - 1 ? 'disabled' : ''}>${ICO.down}</button>
              <button type="button" class="st-icon-btn" data-dup="1" title="Duplicate">${ICO.copy}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" data-del="1" title="Delete">${ICO.trash}</button>
            </div>
          </div>
          ${stAcc('Cover & Overview', p.kicker || 'PROJECT', `
            <div class="dt-cover-row">
              ${p.coverImage ? `<img class="dt-mini-thumb" src="${esc(p.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
              <input class="st-input" type="text" data-f="coverImage" value="${esc(p.coverImage || '')}" placeholder="Cover Image URL" />
              <button type="button" class="st-icon-btn" data-pick-cover="1" title="Pick or Upload Image">${ICO.image}</button>
            </div>
            <div class="dt-grid-2">
              <div class="st-field"><label>Title</label><input class="st-input" data-f="name" value="${esc(p.name)}" /></div>
              <div class="st-field"><label>Kicker</label><input class="st-input" data-f="kicker" value="${esc(p.kicker)}" /></div>
            </div>
            <div class="st-field">${aiFieldHead('Summary', 'project-lead')}<input class="st-input" data-f="lead" value="${esc(p.lead)}" /></div>
          `, { open: true })}
          ${stAcc('Links & Tech Tags', `${(p.tags || []).length} tags`, `
            <div class="dt-grid-3">
              <div class="st-field"><label>Tags (comma)</label><input class="st-input" data-tags="1" value="${esc((p.tags || []).join(', '))}" /></div>
              <div class="st-field"><label>Repo URL</label><input class="st-input" data-f="repoUrl" value="${esc(p.repoUrl || '')}" /></div>
              <div class="st-field"><label>Live URL</label><input class="st-input" data-f="liveUrl" value="${esc(p.liveUrl || '')}" /></div>
            </div>
          `, { open: true })}
          ${stAcc('Notes & Architecture', '', `
            <div class="st-field">${aiFieldHead('Description', 'project-body')}<textarea class="st-textarea" data-body="1">${esc((p.body || []).join('\n\n'))}</textarea></div>
            <div class="st-field">${aiFieldHead('Key Takeaway', 'project-takeaway')}<textarea class="st-textarea" data-takeaway="1">${esc(p.takeaway?.body || '')}</textarea></div>
          `, { open: true })}
        ` : `<div class="dt-empty">${ICO.laptop}<span>Click + to add a project</span></div>`
      });

      stage.querySelector('#add-rec-btn')?.addEventListener('click', () => {
        const nid = slugId('proj');
        selectedByTab.projects = nid;
        mutateAndSync((ct) => {
          ct.projects.unshift({
            id: nid, name: 'New Project', kicker: 'PROJECT', lead: 'Short description',
            tags: ['Web'], coverImage: '', images: [], repoUrl: '', liveUrl: '',
            body: ['Project details here.'], takeaway: { title: '// KEY TAKEAWAY & ARCHITECTURE', body: '' }
          });
        }, { rerenderDetails: true });
      });

      bindSingleRecord(stage, 'projects', 'projects', idx, p, 'name', () => {
        stage.querySelector('[data-tags]')?.addEventListener('input', (e) => {
          mutateAndSync(() => { p.tags = e.target.value.split(',').map((s) => s.trim()).filter(Boolean); });
        });
        stage.querySelector('[data-body]')?.addEventListener('input', (e) => {
          mutateAndSync(() => { p.body = e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); });
        });
        stage.querySelector('[data-takeaway]')?.addEventListener('input', (e) => {
          mutateAndSync(() => {
            if (!p.takeaway) p.takeaway = { title: '// KEY TAKEAWAY & ARCHITECTURE', body: '' };
            p.takeaway.body = e.target.value;
          });
        });
        stage.querySelector('[data-pick-cover]')?.addEventListener('click', () => {
          openAssetPicker('projects', (url) => mutateAndSync(() => { p.coverImage = url; }, { rerenderDetails: true }));
        });
        bindAiButtons(stage, () => p);
      });
      return;
    }

    // 3. HONORS & AWARDS (Side list + single honor editor)
    if (activeDetailsTab === 'achievements') {
      const list = c.achievements || [];
      let idx = list.findIndex((x) => x.id === selectedByTab.achievements);
      if (idx < 0) idx = list.length ? 0 : -1;
      const a = idx >= 0 ? list[idx] : null;
      selectedByTab.achievements = a?.id || null;

      stage.innerHTML = renderSideShell({
        icon: ICO.award,
        title: 'Honors',
        count: countVisLabel(list),
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-rec-btn" title="Add Honor">${ICO.plus}</button>`,
        itemsHtml: list.map((it) => renderSideItemRow({
          id: it.id, selected: a?.id === it.id, visible: it.visible !== false,
          thumb: it.coverImage || '', name: it.title || 'Untitled', kicker: `${it.year || ''} · ${it.tag || ''}`
        })).join(''),
        detailHtml: a ? `
          <div class="dt-head dt-head-card">
            <div class="dt-head-title" id="dt-active-heading">${esc(a.title || 'Untitled')}</div>
            <div class="dt-head-actions">
              ${renderVisTogglePill(a.visible !== false)}
              <button type="button" class="st-icon-btn" data-move="-1" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${ICO.up}</button>
              <button type="button" class="st-icon-btn" data-move="1" title="Move Down" ${idx === list.length - 1 ? 'disabled' : ''}>${ICO.down}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" data-del="1" title="Delete">${ICO.trash}</button>
            </div>
          </div>
          ${stAcc('Award Details & Photo', `${a.year || '2026'} · ${a.tag || 'AWARD'}`, `
            <div class="dt-cover-row">
              ${a.coverImage ? `<img class="dt-mini-thumb" src="${esc(a.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
              <input class="st-input" data-f="coverImage" value="${esc(a.coverImage || '')}" placeholder="Frame Image URL" />
              <button type="button" class="st-icon-btn" data-pick-cover="1" title="Pick or Upload Image">${ICO.image}</button>
            </div>
            <div class="dt-grid-3">
              <div class="st-field"><label>Title</label><input class="st-input" data-f="title" value="${esc(a.title)}" /></div>
              <div class="st-field"><label>Year</label><input class="st-input" data-f="year" value="${esc(a.year)}" /></div>
              <div class="st-field"><label>Tag</label><input class="st-input" data-f="tag" value="${esc(a.tag)}" /></div>
            </div>
            <div class="st-field"><label>Meta</label><input class="st-input" data-f="meta" value="${esc(a.meta)}" /></div>
          `, { open: true })}
          ${stAcc('Story & Description', 'Narrative', `
            <div class="st-field">${aiFieldHead('Description', 'ach-body')}<textarea class="st-textarea" style="min-height:120px;" data-body="1">${esc((a.body || []).join('\n\n'))}</textarea></div>
          `, { open: true })}
        ` : `<div class="dt-empty">${ICO.award}<span>Click + to add an honor</span></div>`
      });

      stage.querySelector('#add-rec-btn')?.addEventListener('click', () => {
        const nid = slugId('ach');
        selectedByTab.achievements = nid;
        mutateAndSync((ct) => {
          ct.achievements.unshift({
            id: nid, year: '2026', title: 'New Distinction', tag: 'AWARD',
            meta: 'Organization · Details', coverImage: '', images: [], body: ['Achievement overview.']
          });
        }, { rerenderDetails: true });
      });

      bindSingleRecord(stage, 'achievements', 'achievements', idx, a, 'title', () => {
        stage.querySelector('[data-body]')?.addEventListener('input', (e) => {
          mutateAndSync(() => { a.body = e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); });
        });
        stage.querySelector('[data-pick-cover]')?.addEventListener('click', () => {
          openAssetPicker('achievements', (url) => mutateAndSync(() => { a.coverImage = url; }, { rerenderDetails: true }));
        });
        bindAiButtons(stage, () => a);
      });
      return;
    }

    // 3B. CERTIFICATIONS (Side list + single certification editor)
    if (activeDetailsTab === 'certifications') {
      if (!Array.isArray(c.certifications)) c.certifications = [];
      const list = c.certifications;
      let idx = list.findIndex((x) => x.id === selectedByTab.certifications);
      if (idx < 0) idx = list.length ? 0 : -1;
      const cert = idx >= 0 ? list[idx] : null;
      selectedByTab.certifications = cert?.id || null;

      stage.innerHTML = renderSideShell({
        icon: ICO.cert,
        title: 'Certifications',
        count: countVisLabel(list),
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-rec-btn" title="Add Certification">${ICO.plus}</button>`,
        itemsHtml: list.map((it) => renderSideItemRow({
          id: it.id, selected: cert?.id === it.id, visible: it.visible !== false,
          thumb: it.coverImage || '', name: it.title || 'Untitled', kicker: `${it.year || ''} · ${it.tag || 'CERTIFIED'}`
        })).join(''),
        detailHtml: cert ? `
          <div class="dt-head dt-head-card">
            <div class="dt-head-title" id="dt-active-heading">${esc(cert.title || 'Untitled')}</div>
            <div class="dt-head-actions">
              ${renderVisTogglePill(cert.visible !== false)}
              <button type="button" class="st-icon-btn" data-move="-1" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${ICO.up}</button>
              <button type="button" class="st-icon-btn" data-move="1" title="Move Down" ${idx === list.length - 1 ? 'disabled' : ''}>${ICO.down}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" data-del="1" title="Delete">${ICO.trash}</button>
            </div>
          </div>
          ${stAcc('Credential & Verification', `${cert.year || '2026'}`, `
            <div class="dt-cover-row">
              ${cert.coverImage ? `<img class="dt-mini-thumb" src="${esc(cert.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
              <input class="st-input" data-f="coverImage" value="${esc(cert.coverImage || '')}" placeholder="Certificate Image URL" />
              <button type="button" class="st-icon-btn" data-pick-cover="1" title="Pick or Upload Image">${ICO.image}</button>
            </div>
            <div class="dt-grid-3">
              <div class="st-field"><label>Title</label><input class="st-input" data-f="title" value="${esc(cert.title)}" /></div>
              <div class="st-field"><label>Year</label><input class="st-input" data-f="year" value="${esc(cert.year)}" /></div>
              <div class="st-field"><label>Badge / Tag</label><input class="st-input" data-f="tag" value="${esc(cert.tag || '')}" /></div>
            </div>
            <div class="dt-grid-2">
              <div class="st-field"><label>Issuer / Organization</label><input class="st-input" data-f="issuer" value="${esc(cert.issuer || cert.meta || '')}" /></div>
              <div class="st-field"><label>Verification URL</label><input class="st-input" data-f="credentialUrl" value="${esc(cert.credentialUrl || '')}" placeholder="https://..." /></div>
            </div>
          `, { open: true })}
          ${stAcc('Overview & Notes', 'Details', `
            <div class="st-field">${aiFieldHead('Description', 'ach-body')}<textarea class="st-textarea" style="min-height:120px;" data-body="1">${esc((cert.body || []).join('\n\n'))}</textarea></div>
          `, { open: true })}
        ` : `<div class="dt-empty">${ICO.cert}<span>Click + to add a certification</span></div>`
      });

      stage.querySelector('#add-rec-btn')?.addEventListener('click', () => {
        const nid = slugId('cert');
        selectedByTab.certifications = nid;
        mutateAndSync((ct) => {
          if (!Array.isArray(ct.certifications)) ct.certifications = [];
          ct.certifications.unshift({
            id: nid, year: '2026', title: 'New Certification', tag: 'CERTIFIED',
            issuer: 'Issuing Organization', meta: 'Verified Credential', credentialUrl: '', coverImage: '', images: [], body: ['Certification overview.']
          });
        }, { rerenderDetails: true });
      });

      bindSingleRecord(stage, 'certifications', 'certifications', idx, cert, 'title', () => {
        stage.querySelector('[data-body]')?.addEventListener('input', (e) => {
          mutateAndSync(() => { cert.body = e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); });
        });
        stage.querySelector('[data-pick-cover]')?.addEventListener('click', () => {
          openAssetPicker('certifications', (url) => mutateAndSync(() => { cert.coverImage = url; }, { rerenderDetails: true }));
        });
        bindAiButtons(stage, () => cert);
      });
      return;
    }

    // 4. EXPERIENCE (Side list + single experience editor)
    if (activeDetailsTab === 'experience') {
      const list = c.experience || [];
      let idx = list.findIndex((x) => x.id === selectedByTab.experience);
      if (idx < 0) idx = list.length ? 0 : -1;
      const ex = idx >= 0 ? list[idx] : null;
      selectedByTab.experience = ex?.id || null;

      stage.innerHTML = renderSideShell({
        icon: ICO.clipboard,
        title: 'Experience',
        count: countVisLabel(list),
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-rec-btn" title="Add Experience">${ICO.plus}</button>`,
        itemsHtml: list.map((it) => renderSideItemRow({
          id: it.id, selected: ex?.id === it.id, visible: it.visible !== false,
          thumb: it.coverImage || '', name: it.org || 'Organization', kicker: it.role || ''
        })).join(''),
        detailHtml: ex ? `
          <div class="dt-head dt-head-card">
            <div class="dt-head-title" id="dt-active-heading">${esc(ex.org || 'Organization')}</div>
            <div class="dt-head-actions">
              ${renderVisTogglePill(ex.visible !== false)}
              <button type="button" class="st-icon-btn" data-move="-1" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${ICO.up}</button>
              <button type="button" class="st-icon-btn" data-move="1" title="Move Down" ${idx === list.length - 1 ? 'disabled' : ''}>${ICO.down}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" data-del="1" title="Delete">${ICO.trash}</button>
            </div>
          </div>
          ${stAcc('Role & Organization', ex.period || 'ROLE', `
            <div class="dt-cover-row">
              ${ex.coverImage ? `<img class="dt-mini-thumb" src="${esc(ex.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
              <input class="st-input" data-f="coverImage" value="${esc(ex.coverImage || '')}" placeholder="Clipboard Photo URL" />
              <button type="button" class="st-icon-btn" data-pick-cover="1" title="Pick or Upload Image">${ICO.image}</button>
            </div>
            <div class="dt-grid-3">
              <div class="st-field"><label>Organization</label><input class="st-input" data-f="org" value="${esc(ex.org)}" /></div>
              <div class="st-field"><label>Role</label><input class="st-input" data-f="role" value="${esc(ex.role)}" /></div>
              <div class="st-field"><label>Period</label><input class="st-input" data-f="period" value="${esc(ex.period)}" /></div>
            </div>
          `, { open: true })}
          ${stAcc('Impact & Highlights', 'Summary', `
            <div class="st-field">${aiFieldHead('Description', 'exp-body')}<textarea class="st-textarea" style="min-height:130px;" data-body="1">${esc((ex.body || []).join('\n\n'))}</textarea></div>
          `, { open: true })}
        ` : `<div class="dt-empty">${ICO.clipboard}<span>Click + to add experience</span></div>`
      });

      stage.querySelector('#add-rec-btn')?.addEventListener('click', () => {
        const nid = slugId('exp');
        selectedByTab.experience = nid;
        mutateAndSync((ct) => {
          ct.experience.unshift({
            id: nid, org: 'Organization Name', role: 'Role Title',
            period: '2026 – Present', coverImage: '', images: [], body: ['Role impact and deliverables.']
          });
        }, { rerenderDetails: true });
      });

      bindSingleRecord(stage, 'experience', 'experience', idx, ex, 'org', () => {
        stage.querySelector('[data-body]')?.addEventListener('input', (e) => {
          mutateAndSync(() => { ex.body = e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean); });
        });
        stage.querySelector('[data-pick-cover]')?.addEventListener('click', () => {
          openAssetPicker('experience', (url) => mutateAndSync(() => { ex.coverImage = url; }, { rerenderDetails: true }));
        });
        bindAiButtons(stage, () => ex);
      });
      return;
    }

    // 5. CREATIVE WORKS (Side list + single creative slide editor)
    if (activeDetailsTab === 'creative') {
      const list = c.creativeShowcase || [];
      let idx = list.findIndex((x) => x.id === selectedByTab.creative);
      if (idx < 0) idx = list.length ? 0 : -1;
      const cr = idx >= 0 ? list[idx] : null;
      selectedByTab.creative = cr?.id || null;

      stage.innerHTML = renderSideShell({
        icon: ICO.pen,
        title: 'Creative',
        count: list.length,
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-rec-btn" title="Add Creative Work">${ICO.plus}</button>`,
        itemsHtml: list.map((it) => `
          <button type="button" class="dt-side-item ${cr?.id === it.id ? 'is-selected' : ''}" data-pick-item="${esc(it.id)}">
            ${it.coverImage ? `<img class="dt-side-thumb" src="${esc(it.coverImage)}" alt="" />` : ''}
            <div class="dt-side-meta">
              <span class="dt-side-name">${esc(it.title || 'Untitled')}</span>
              <span class="dt-side-kicker">${esc(it.category || '')}</span>
            </div>
          </button>
        `).join(''),
        detailHtml: cr ? `
          <div class="dt-head">
            <div class="dt-head-title" id="dt-active-heading">${esc(cr.title || 'Untitled')}</div>
            <div class="dt-head-actions">
              <button type="button" class="st-icon-btn" data-move="-1" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${ICO.up}</button>
              <button type="button" class="st-icon-btn" data-move="1" title="Move Down" ${idx === list.length - 1 ? 'disabled' : ''}>${ICO.down}</button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" data-del="1" title="Delete">${ICO.trash}</button>
            </div>
          </div>
          <div class="dt-cover-row">
            ${cr.coverImage ? `<img class="dt-mini-thumb" src="${esc(cr.coverImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
            <input class="st-input" data-f="coverImage" value="${esc(cr.coverImage || '')}" placeholder="Hologram Image URL" />
            <button type="button" class="st-icon-btn" data-pick-cover="1" title="Pick or Upload Image">${ICO.image}</button>
          </div>
          <div class="dt-grid-3">
            <div class="st-field"><label>Title</label><input class="st-input" data-f="title" value="${esc(cr.title)}" /></div>
            <div class="st-field"><label>Category</label><input class="st-input" data-f="category" value="${esc(cr.category)}" /></div>
            <div class="st-field"><label>Aspect</label><input class="st-input" data-f="aspect" value="${esc(cr.aspect)}" /></div>
          </div>
          <div class="st-field">${aiFieldHead('Caption', 'creative-desc')}<textarea class="st-textarea" style="min-height:96px;" data-f="previewText">${esc(cr.previewText)}</textarea></div>
        ` : `<div class="dt-empty">${ICO.pen}<span>Click + to add creative work</span></div>`
      });

      stage.querySelector('#add-rec-btn')?.addEventListener('click', () => {
        const nid = slugId('cr');
        selectedByTab.creative = nid;
        mutateAndSync((ct) => {
          ct.creativeShowcase.push({
            id: nid, title: 'New Artwork', category: 'DESIGN', aspect: 'VISUAL',
            coverImage: '', previewText: 'Short creative work description.'
          });
        }, { rerenderDetails: true });
      });

      bindSingleRecord(stage, 'creative', 'creativeShowcase', idx, cr, 'title', () => {
        stage.querySelector('[data-pick-cover]')?.addEventListener('click', () => {
          openAssetPicker('creative', (url) => mutateAndSync(() => { cr.coverImage = url; }, { rerenderDetails: true }));
        });
        bindAiButtons(stage, () => cr);
      });
      return;
    }

    // 5B. PEER REVIEWS MODERATION (Separate Dev Team Reviews vs Creative/Art Reviews!)
    if (activeDetailsTab === 'reviews' || activeDetailsTab === 'art-reviews') {
      const targetPort = activeDetailsTab === 'art-reviews' ? 'art' : 'dev';
      const scopedReviews = adminPeerReviews.filter((r) => (r.portfolio || 'dev') === targetPort);
      const approvedList = scopedReviews.filter((r) => r.status === 'approved');
      const displayedCount = approvedList.filter((r) => r.is_displayed !== false).length;
      const counts = {
        pending: scopedReviews.filter((r) => r.status === 'pending').length,
        approved: approvedList.length,
        rejected: scopedReviews.filter((r) => r.status === 'rejected').length,
        all: scopedReviews.length
      };
      const filtered = activeReviewFilter === 'all'
        ? scopedReviews
        : scopedReviews.filter((r) => r.status === activeReviewFilter);

      let selRev = filtered.find((r) => r.id === selectedByTab[activeDetailsTab]) || filtered[0] || null;
      selectedByTab[activeDetailsTab] = selRev?.id || null;

      const filterSub = `
        <div class="dt-filter-row">
          ${[
            ['pending', `Pending (${counts.pending})`],
            ['approved', `Approved (${displayedCount}/${counts.approved} shown)`],
            ['rejected', `Rejected (${counts.rejected})`],
            ['all', `All (${counts.all})`]
          ].map(([k, lbl]) => `
            <button type="button" class="dt-chip ${activeReviewFilter === k ? 'is-active' : ''}" data-rev-filter="${k}">${lbl}</button>
          `).join('')}
        </div>
      `;

      stage.innerHTML = renderSideShell({
        icon: ICO.sticky,
        title: targetPort === 'art' ? 'Creative Reviews' : 'Dev Peer Reviews',
        count: `${displayedCount}/${counts.approved}`,
        subHtml: filterSub,
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-admin-rev-btn" title="Add Approved ${targetPort === 'art' ? 'Creative' : 'Dev'} Review">${ICO.plus}</button>`,
        itemsHtml: filtered.length ? filtered.map((r) => {
          const isApproved = r.status === 'approved';
          const isShown = r.is_displayed !== false;
          return `
            <div class="dt-side-row ${isApproved && !isShown ? 'is-hidden' : ''}">
              ${isApproved ? `
                <label class="dt-vis-wrap" title="${isShown ? 'Displayed on live portfolio (click to hide)' : 'Approved but hidden from live portfolio (click to display)'}">
                  <input type="checkbox" class="dt-vis-chk" data-toggle-rev-vis="${esc(r.id)}" ${isShown ? 'checked' : ''} />
                </label>
              ` : ''}
              <button type="button" class="dt-side-item ${selRev?.id === r.id ? 'is-selected' : ''}" data-pick-rev="${esc(r.id)}">
                ${r.avatar_url
                  ? `<img class="dt-side-thumb" style="border-radius:50%;object-fit:cover;" src="${esc(r.avatar_url)}" alt="" />`
                  : `<div class="dt-side-thumb dt-rev-initials">${esc((r.reviewer_name || 'PR').slice(0, 2).toUpperCase())}</div>`}
                <div class="dt-side-meta">
                  <span class="dt-side-name">${esc(r.reviewer_name || 'Anonymous')}${isApproved && !isShown ? '<span class="dt-hidden-tag">Hidden</span>' : ''}</span>
                  <span class="dt-side-kicker">${esc([r.position, r.organization].filter(Boolean).join(' · ') || 'Peer')}</span>
                </div>
                <span class="st-rev-pill st-rev-pill--${esc(r.status)}">${esc(r.status)}</span>
              </button>
            </div>
          `;
        }).join('') : `<div class="dt-empty" style="padding:28px 12px;">${ICO.sticky}<span>No ${activeReviewFilter} reviews</span></div>`,
        detailHtml: selRev ? `
          <div class="dt-head">
            <div class="dt-head-title">
              <span>${esc(selRev.reviewer_name || 'Peer Review')}</span>
              <span class="st-rev-pill st-rev-pill--${esc(selRev.status)}">${esc(selRev.status)}</span>
            </div>
            <div class="dt-head-actions">
              ${selRev.status === 'approved' ? renderVisTogglePill(selRev.is_displayed !== false) : ''}
              <button type="button" class="st-mod-btn st-mod-btn--approve ${selRev.status === 'approved' ? 'is-current' : ''}" data-rev-status="approved" title="Approve Review">${ICO.check}<span>Approve</span></button>
              <button type="button" class="st-mod-btn st-mod-btn--pending ${selRev.status === 'pending' ? 'is-current' : ''}" data-rev-status="pending" title="Move back to Pending">Pending</button>
              <button type="button" class="st-mod-btn st-mod-btn--reject ${selRev.status === 'rejected' ? 'is-current' : ''}" data-rev-status="rejected" title="Reject Review">${ICO.close}<span>Reject</span></button>
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="del-rev-btn" title="Delete Permanently">${ICO.trash}</button>
            </div>
          </div>

          <div class="dt-cover-row">
            ${selRev.avatar_url
              ? `<img class="dt-mini-thumb" style="border-radius:50%;object-fit:cover;" src="${esc(selRev.avatar_url)}" alt="" />`
              : `<div class="dt-mini-thumb dt-rev-initials" style="border-radius:50%;">${esc((selRev.reviewer_name || 'PR').slice(0, 2).toUpperCase())}</div>`}
            <input class="st-input" id="rev-f-avatar" value="${esc(selRev.avatar_url || '')}" placeholder="Profile Picture URL (or upload)" />
            <label class="st-icon-btn" title="Upload Profile Photo" style="cursor:pointer;">
              ${ICO.upload}
              <input type="file" id="rev-upload-avatar" accept="image/jpeg,image/png,image/webp" hidden />
            </label>
          </div>

          <div class="dt-grid-3">
            <div class="st-field"><label>Reviewer Name</label><input class="st-input" id="rev-f-name" value="${esc(selRev.reviewer_name || '')}" /></div>
            <div class="st-field"><label>Position / Role</label><input class="st-input" id="rev-f-pos" value="${esc(selRev.position || '')}" /></div>
            <div class="st-field"><label>Organization / Affiliation</label><input class="st-input" id="rev-f-org" value="${esc(selRev.organization || '')}" /></div>
          </div>

          <div class="dt-grid-2">
            <div class="st-field"><label>Display Order (lower = shown first)</label><input class="st-input" type="number" id="rev-f-order" value="${Number(selRev.featured_order || 0)}" /></div>
            <div class="st-field"><label>Submitted At</label><input class="st-input" value="${esc(selRev.created_at ? new Date(selRev.created_at).toLocaleString() : '')}" disabled /></div>
          </div>

          <div class="st-field">
            <label>Review / Experience</label>
            <textarea class="st-textarea" id="rev-f-text" style="min-height:130px;">${esc(selRev.review_text || '')}</textarea>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" class="studio-primary-btn" id="save-rev-btn" style="width:auto;padding:10px 20px;">Save Review Changes</button>
          </div>
        ` : `<div class="dt-empty">${ICO.sticky}<span>Select a submission or click + to add a peer review</span></div>`
      });

      stage.querySelectorAll('[data-rev-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeReviewFilter = btn.dataset.revFilter;
          renderDetailsStage();
        });
      });

      stage.querySelectorAll('[data-pick-rev]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedByTab[activeDetailsTab] = btn.dataset.pickRev;
          renderDetailsStage();
        });
      });

      stage.querySelectorAll('[data-toggle-rev-vis]').forEach((chk) => {
        chk.addEventListener('change', async () => {
          const revId = chk.dataset.toggleRevVis;
          const nextVis = chk.checked;
          try {
            await workspaceStore.moderatePeerReview(revId, { is_displayed: nextVis });
            await refreshAdminPeerReviews();
            toast(nextVis ? 'Review displayed on live portfolio' : 'Approved review hidden from live portfolio');
          } catch (err) {
            chk.checked = !nextVis;
            toast('Visibility update failed: ' + err.message);
          }
        });
      });

      stage.querySelector('#add-admin-rev-btn')?.addEventListener('click', async () => {
        try {
          const created = await workspaceStore.addAdminPeerReview({
            reviewer_name: targetPort === 'art' ? 'New Creative Peer' : 'New Dev Teammate',
            position: targetPort === 'art' ? 'Co-Designer' : 'Teammate',
            organization: 'GDGoC CIT-U',
            review_text: targetPort === 'art'
              ? 'Ricksmer brings clean Swiss taste, strong visual hierarchy, and reliable art direction to every campaign.'
              : 'Working with Ricksmer on engineering builds was seamless — sharp technical execution paired with strong visual polish.',
            portfolio: targetPort,
            status: 'approved'
          });
          activeReviewFilter = 'approved';
          selectedByTab[activeDetailsTab] = created.id;
          await refreshAdminPeerReviews();
          toast(`Added approved ${targetPort === 'art' ? 'creative' : 'dev'} review`);
        } catch (err) {
          toast('Failed to add review: ' + err.message);
        }
      });

      if (selRev) {
        stage.querySelector('[data-item-vis-head]')?.addEventListener('change', async (e) => {
          const nextVis = e.target.checked;
          try {
            await workspaceStore.moderatePeerReview(selRev.id, { is_displayed: nextVis });
            await refreshAdminPeerReviews();
            toast(nextVis ? 'Review displayed on live portfolio' : 'Approved review hidden from live portfolio');
          } catch (err) {
            e.target.checked = !nextVis;
            toast('Visibility update failed: ' + err.message);
          }
        });

        stage.querySelectorAll('[data-rev-status]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const nextStatus = btn.dataset.revStatus;
            try {
              await workspaceStore.moderatePeerReview(selRev.id, { status: nextStatus });
              await refreshAdminPeerReviews();
              toast(nextStatus === 'approved' ? 'Review approved & live on 3D desk!' : `Marked as ${nextStatus}`);
            } catch (err) {
              toast('Update failed: ' + err.message);
            }
          });
        });

        stage.querySelector('#rev-upload-avatar')?.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            toast('Uploading avatar…');
            const url = await workspaceStore.uploadPeerAvatar(file);
            await workspaceStore.moderatePeerReview(selRev.id, { avatar_url: url });
            await refreshAdminPeerReviews();
            toast('Avatar updated');
          } catch (err) {
            toast('Avatar upload failed: ' + err.message);
          }
        });

        stage.querySelector('#save-rev-btn')?.addEventListener('click', async () => {
          try {
            await workspaceStore.moderatePeerReview(selRev.id, {
              reviewer_name: stage.querySelector('#rev-f-name')?.value.trim() || selRev.reviewer_name,
              position: stage.querySelector('#rev-f-pos')?.value.trim() || '',
              organization: stage.querySelector('#rev-f-org')?.value.trim() || '',
              avatar_url: stage.querySelector('#rev-f-avatar')?.value.trim() || '',
              featured_order: parseInt(stage.querySelector('#rev-f-order')?.value || '0', 10) || 0,
              review_text: stage.querySelector('#rev-f-text')?.value.trim() || selRev.review_text
            });
            await refreshAdminPeerReviews();
            toast('Peer review saved');
          } catch (err) {
            toast('Save failed: ' + err.message);
          }
        });

        stage.querySelector('#del-rev-btn')?.addEventListener('click', async () => {
          if (!confirm(`Delete peer review from "${selRev.reviewer_name}" permanently?`)) return;
          try {
            await workspaceStore.deletePeerReview(selRev.id);
            selectedByTab[activeDetailsTab] = null;
            await refreshAdminPeerReviews();
            toast('Peer review deleted');
          } catch (err) {
            toast('Delete failed: ' + err.message);
          }
        });
      }
      return;
    }

    // 6. TECH STACK (Side list of groups + selected group's tools)
    if (activeDetailsTab === 'stack') {
      const list = c.techStack || [];
      let idx = list.findIndex((x) => x.id === selectedByTab.stack);
      if (idx < 0) idx = list.length ? 0 : -1;
      const grp = idx >= 0 ? list[idx] : null;
      selectedByTab.stack = grp?.id || null;

      stage.innerHTML = renderSideShell({
        icon: ICO.layers,
        title: 'Stack',
        count: countVisLabel(list),
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-stack-grp" title="Add Category">${ICO.plus}</button>`,
        itemsHtml: list.map((g) => renderSideItemRow({
          id: g.id, selected: grp?.id === g.id, visible: g.visible !== false,
          name: g.label || 'Category', kicker: `${(g.items || []).length} items`
        })).join(''),
        detailHtml: grp ? `
          <div class="dt-head dt-head-card">
            <div class="dt-head-title" id="dt-active-heading">${esc(grp.label || 'Category')}</div>
            <div class="dt-head-actions">
              ${renderVisTogglePill(grp.visible !== false)}
              <button type="button" class="st-icon-btn st-icon-btn--danger" id="del-stack-grp" title="Delete Category">${ICO.trash}</button>
            </div>
          </div>
          ${stAcc('Category Settings', grp.code || 'STACK', `
            <div class="dt-grid-2">
              <div class="st-field"><label>Category Title</label><input class="st-input" data-gl="label" value="${esc(grp.label)}" /></div>
              <div class="st-field"><label>Code</label><input class="st-input" data-gl="code" value="${esc(grp.code || '')}" /></div>
            </div>
          `, { open: true })}
          ${stAcc('Tools & Brand Logos', `${(grp.items || []).length} items`, `
            <div class="dt-tag-list">
              ${(grp.items || []).map((it, iIdx) => {
                const logo = getTechLogoUrl(it);
                return `
                  <span class="dt-tag-pill">
                    ${logo ? `<img class="dt-tag-logo" src="${esc(logo)}" alt="" onerror="this.style.display='none'" />` : `<span class="dt-tag-dot"></span>`}
                    <span>${esc(it)}</span>
                    <button type="button" data-rm-tag="${iIdx}" aria-label="Remove">&times;</button>
                  </span>
                `;
              }).join('')}
            </div>
            <div style="display:flex;gap:8px;margin-top:6px;">
              <input class="st-input" id="new-stack-tag" placeholder="Add tool or language (e.g. React, Docker, Figma)…" />
              <button type="button" class="st-pill-btn st-pill-btn--primary" id="add-stack-tag" title="Add">${ICO.plus}<span>Add</span></button>
            </div>
          `, { open: true })}
        ` : `<div class="dt-empty">${ICO.layers}<span>Click + to add a stack category</span></div>`
      });

      stage.querySelector('#add-stack-grp')?.addEventListener('click', () => {
        const nid = slugId('stk');
        selectedByTab.stack = nid;
        mutateAndSync((ct) => { ct.techStack.push({ id: nid, label: 'NEW CATEGORY', code: 'CAT', items: [] }); }, { rerenderDetails: true });
      });
      stage.querySelectorAll('[data-pick-item]').forEach((b) => {
        b.addEventListener('click', () => { selectedByTab.stack = b.dataset.pickItem; renderDetailsStage(); });
      });
      stage.querySelectorAll('[data-toggle-vis]').forEach((chk) => {
        chk.addEventListener('change', () => {
          const target = list.find((x) => x.id === chk.dataset.toggleVis);
          if (!target) return;
          mutateAndSync(() => { target.visible = chk.checked; }, { rerenderDetails: true });
          toast(chk.checked ? 'Displayed on portfolio' : 'Hidden from portfolio');
        });
      });

      if (grp) {
        stage.querySelector('[data-item-vis-head]')?.addEventListener('change', (e) => {
          mutateAndSync(() => { grp.visible = e.target.checked; }, { rerenderDetails: true });
          toast(e.target.checked ? 'Displayed on portfolio' : 'Hidden from portfolio');
        });
        stage.querySelectorAll('[data-gl]').forEach((inp) => {
          inp.addEventListener('input', () => {
            mutateAndSync(() => { grp[inp.dataset.gl] = inp.value; });
            if (inp.dataset.gl === 'label') {
              const h = stage.querySelector('#dt-active-heading');
              if (h) h.textContent = inp.value || 'Category';
              const sn = stage.querySelector(`.dt-side-item[data-pick-item="${CSS.escape(grp.id)}"] .dt-side-name`);
              if (sn) sn.textContent = inp.value || 'Category';
            }
          });
        });
        stage.querySelector('#del-stack-grp')?.addEventListener('click', () => {
          mutateAndSync((ct) => { ct.techStack.splice(idx, 1); }, { rerenderDetails: true });
        });
        stage.querySelectorAll('[data-rm-tag]').forEach((b) => {
          b.addEventListener('click', () => mutateAndSync(() => { grp.items.splice(parseInt(b.dataset.rmTag, 10), 1); }, { rerenderDetails: true }));
        });
        const addTag = () => {
          const inp = stage.querySelector('#new-stack-tag');
          const val = (inp?.value || '').trim();
          if (!val) return;
          mutateAndSync(() => { grp.items.push(val); }, { rerenderDetails: true });
        };
        stage.querySelector('#add-stack-tag')?.addEventListener('click', addTag);
        stage.querySelector('#new-stack-tag')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } });
      }
      return;
    }

    // 7. IDENTITY & CONTACT (Side panel of clean sub-groups)
    if (activeDetailsTab === 'identity') {
      const p = c.profile || {};
      const a = c.about || {};
      const ct = c.contact || {};
      const ld = c.landing || {};
      const subItems = [
        { id: 'profile', name: 'Profile & Portrait', sub: p.name || 'Bio' },
        { id: 'contact', name: 'Contact & Links', sub: ct.emailDisplay || 'Channels' },
        { id: 'honors', name: 'Academic Honors', sub: `${(a.academicHonors || []).length} entries` },
        { id: 'leadership', name: 'Leadership Roles', sub: `${(a.leadershipRoles || []).length} entries` },
        { id: 'focus', name: 'Focus Disciplines', sub: `${(a.focusAreas || []).length} entries` },
        { id: 'landing', name: 'Landing & Header', sub: ld.wordmark || 'Welcome' }
      ];
      const selSub = subItems.some((s) => s.id === selectedByTab.identity) ? selectedByTab.identity : 'profile';
      selectedByTab.identity = selSub;

      let detailHtml = '';
      if (selSub === 'profile') {
        detailHtml = `
          <div class="dt-head"><div class="dt-head-title">Profile &amp; Portrait</div></div>
          <div class="dt-cover-row">
            ${p.portraitImage ? `<img class="dt-mini-thumb" src="${esc(p.portraitImage)}" alt="" />` : `<div class="dt-mini-thumb"></div>`}
            <input class="st-input" data-path="profile.portraitImage" value="${esc(p.portraitImage || '')}" placeholder="Book Portrait Image URL" />
            <button type="button" class="st-icon-btn" id="pick-portrait-btn" title="Pick or Upload Portrait">${ICO.image}</button>
          </div>
          <div class="dt-grid-3">
            <div class="st-field"><label>Full Name</label><input class="st-input" data-path="profile.name" value="${esc(p.name)}" /></div>
            <div class="st-field"><label>Role</label><input class="st-input" data-path="profile.role" value="${esc(p.role)}" /></div>
            <div class="st-field"><label>Status</label><input class="st-input" data-path="profile.status" value="${esc(p.status)}" /></div>
          </div>
          <div class="dt-grid-3">
            <div class="st-field"><label>Program</label><input class="st-input" data-path="profile.program" value="${esc(p.program)}" /></div>
            <div class="st-field"><label>Institution</label><input class="st-input" data-path="profile.institution" value="${esc(p.institution)}" /></div>
            <div class="st-field"><label>Scholarship</label><input class="st-input" data-path="profile.scholarship" value="${esc(p.scholarship)}" /></div>
          </div>
          <div class="st-field"><label>Subline</label><input class="st-input" data-path="profile.subline" value="${esc(p.subline)}" /></div>
          <div class="st-field">${aiFieldHead('Lead Statement', 'about-lead')}<textarea class="st-textarea" style="min-height:64px;" data-path="about.lead">${esc(a.lead)}</textarea></div>
          <div class="st-field">${aiFieldHead('Bio', 'about-body')}<textarea class="st-textarea" style="min-height:110px;" data-path="about.body">${esc(a.body)}</textarea></div>
        `;
      } else if (selSub === 'contact') {
        detailHtml = `
          <div class="dt-head"><div class="dt-head-title">Contact &amp; Links</div></div>
          <div class="dt-grid-2">
            <div class="st-field"><label>Email Display</label><input class="st-input" data-path="contact.emailDisplay" value="${esc(ct.emailDisplay)}" /></div>
            <div class="st-field"><label>Email Href</label><input class="st-input" data-path="contact.email" value="${esc(ct.email)}" /></div>
            <div class="st-field"><label>Phone Display</label><input class="st-input" data-path="contact.phoneDisplay" value="${esc(ct.phoneDisplay)}" /></div>
            <div class="st-field"><label>GitHub URL</label><input class="st-input" data-path="contact.github" value="${esc(ct.github)}" /></div>
            <div class="st-field"><label>Creative Portfolio URL</label><input class="st-input" data-path="contact.creativePortfolio" value="${esc(ct.creativePortfolio)}" /></div>
            <div class="st-field"><label>Buy Me a Coffee URL</label><input class="st-input" data-path="contact.buyMeACoffee" value="${esc(ct.buyMeACoffee || '')}" /></div>
            <div class="st-field"><label>Location</label><input class="st-input" data-path="contact.location" value="${esc(ct.location || '')}" /></div>
            <div class="st-field"><label>Timezone</label><input class="st-input" data-path="contact.timezoneDisplay" value="${esc(ct.timezoneDisplay || '')}" /></div>
          </div>
        `;
      } else if (selSub === 'honors') {
        detailHtml = `
          <div class="dt-head">
            <div class="dt-head-title">Academic Honors</div>
            <button type="button" class="st-icon-btn st-icon-btn--accent" id="add-acad-btn" title="Add Honor">${ICO.plus}</button>
          </div>
          <div class="dt-list">
            ${(a.academicHonors || []).map((h, i) => `
              <div style="display:flex;gap:8px;align-items:center;" data-ah="${i}">
                <input class="st-input" value="${esc(h.text)}" />
                <button type="button" class="st-icon-btn st-icon-btn--danger" data-del-ah="${i}" title="Remove">${ICO.trash}</button>
              </div>
            `).join('')}
          </div>
        `;
      } else if (selSub === 'leadership') {
        detailHtml = `
          <div class="dt-head">
            <div class="dt-head-title">Leadership Roles</div>
            <button type="button" class="st-icon-btn st-icon-btn--accent" id="add-lead-btn" title="Add Role">${ICO.plus}</button>
          </div>
          <div class="dt-list">
            ${(a.leadershipRoles || []).map((r, i) => `
              <div style="display:flex;gap:8px;align-items:center;" data-lr="${i}">
                <input class="st-input" value="${esc(r.text)}" />
                <button type="button" class="st-icon-btn st-icon-btn--danger" data-del-lr="${i}" title="Remove">${ICO.trash}</button>
              </div>
            `).join('')}
          </div>
        `;
      } else if (selSub === 'focus') {
        detailHtml = `
          <div class="dt-head">
            <div class="dt-head-title">Focus Disciplines</div>
            <button type="button" class="st-icon-btn st-icon-btn--accent" id="add-focus-btn" title="Add Focus">${ICO.plus}</button>
          </div>
          <div class="dt-list">
            ${(a.focusAreas || []).map((f, i) => `
              <div class="dt-grid-3" style="align-items:center;" data-fa="${i}">
                <input class="st-input" data-fa-k="title" value="${esc(f.title)}" placeholder="Title" />
                <input class="st-input" data-fa-k="desc" value="${esc(f.desc)}" placeholder="Description" />
                <div style="display:flex;gap:6px;">
                  <input class="st-input" data-fa-k="tag" value="${esc(f.tag)}" placeholder="Tag" />
                  <button type="button" class="st-icon-btn st-icon-btn--danger" data-del-fa="${i}" title="Remove">${ICO.trash}</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        detailHtml = `
          <div class="dt-head"><div class="dt-head-title">Landing &amp; Header</div></div>
          <div class="dt-grid-2">
            <div class="st-field"><label>Headline</label><input class="st-input" data-path="landing.headline" value="${esc(ld.headline)}" /></div>
            <div class="st-field"><label>Wordmark</label><input class="st-input" data-path="landing.wordmark" value="${esc(ld.wordmark)}" /></div>
            <div class="st-field"><label>Sub-Index</label><input class="st-input" data-path="landing.subIndex" value="${esc(ld.subIndex)}" /></div>
            <div class="st-field"><label>Enter Button</label><input class="st-input" data-path="landing.yesLabel" value="${esc(ld.yesLabel || 'Yes')}" /></div>
            <div class="st-field"><label>Summary Button</label><input class="st-input" data-path="landing.summaryLabel" value="${esc(ld.summaryLabel || 'Summary')}" /></div>
          </div>
        `;
      }

      stage.innerHTML = renderSideShell({
        icon: ICO.user,
        title: 'Identity',
        itemsHtml: subItems.map((s) => `
          <button type="button" class="dt-side-item ${selSub === s.id ? 'is-selected' : ''}" data-pick-item="${s.id}">
            <div class="dt-side-meta">
              <span class="dt-side-name">${esc(s.name)}</span>
              <span class="dt-side-kicker">${esc(s.sub)}</span>
            </div>
          </button>
        `).join(''),
        detailHtml
      });

      stage.querySelectorAll('[data-pick-item]').forEach((b) => {
        b.addEventListener('click', () => { selectedByTab.identity = b.dataset.pickItem; renderDetailsStage(); });
      });
      stage.querySelector('#pick-portrait-btn')?.addEventListener('click', () => {
        openAssetPicker('portrait', (url) => mutateAndSync((content) => { content.profile.portraitImage = url; }, { rerenderDetails: true }));
      });
      stage.querySelectorAll('[data-path]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const [rootKey, fieldKey] = inp.dataset.path.split('.');
          mutateAndSync((content) => {
            if (!content[rootKey]) content[rootKey] = {};
            content[rootKey][fieldKey] = inp.value;
          });
        });
      });
      stage.querySelector('#add-acad-btn')?.addEventListener('click', () => {
        mutateAndSync((content) => { content.about.academicHonors.push({ id: slugId('hon'), text: '' }); }, { rerenderDetails: true });
      });
      stage.querySelectorAll('[data-ah]').forEach((row) => {
        const i = parseInt(row.dataset.ah, 10);
        row.querySelector('input')?.addEventListener('input', (e) => mutateAndSync((content) => { content.about.academicHonors[i].text = e.target.value; }));
        row.querySelector('[data-del-ah]')?.addEventListener('click', () => mutateAndSync((content) => { content.about.academicHonors.splice(i, 1); }, { rerenderDetails: true }));
      });
      stage.querySelector('#add-lead-btn')?.addEventListener('click', () => {
        mutateAndSync((content) => { content.about.leadershipRoles.push({ id: slugId('lead'), text: '' }); }, { rerenderDetails: true });
      });
      stage.querySelectorAll('[data-lr]').forEach((row) => {
        const i = parseInt(row.dataset.lr, 10);
        row.querySelector('input')?.addEventListener('input', (e) => mutateAndSync((content) => { content.about.leadershipRoles[i].text = e.target.value; }));
        row.querySelector('[data-del-lr]')?.addEventListener('click', () => mutateAndSync((content) => { content.about.leadershipRoles.splice(i, 1); }, { rerenderDetails: true }));
      });
      stage.querySelector('#add-focus-btn')?.addEventListener('click', () => {
        mutateAndSync((content) => { content.about.focusAreas.push({ id: slugId('fa'), title: 'Discipline', desc: '', tag: 'SPEC' }); }, { rerenderDetails: true });
      });
      stage.querySelectorAll('[data-fa]').forEach((row) => {
        const i = parseInt(row.dataset.fa, 10);
        row.querySelectorAll('[data-fa-k]').forEach((inp) => {
          inp.addEventListener('input', () => mutateAndSync((content) => { content.about.focusAreas[i][inp.dataset.faK] = inp.value; }));
        });
        row.querySelector('[data-del-fa]')?.addEventListener('click', () => mutateAndSync((content) => { content.about.focusAreas.splice(i, 1); }, { rerenderDetails: true }));
      });
      bindAiButtons(stage, () => p);
      return;
    }

    // 8. WORKSPACE, SECTIONS & BORDERS (Side panel: Theme + every Atelier Section + Custom Sections)
    if (activeDetailsTab === 'workspace') {
      const theme = l.theme || {};
      const customSecs = c.customSections || [];
      const sideItems = [
        { id: 'theme', name: 'Borders & Theme', sub: `${theme.borderWidth ?? 1}px · ${theme.borderRadius ?? 0}px`, color: '#94a3b8' },
        ...ATELIER_ROOMS.map((r) => {
          const m = c.sectionsMeta?.[r.id] || {};
          const o = l.objects?.[r.id] || {};
          return { id: `sec:${r.id}`, name: m.title || r.label, sub: r.objectName, color: m.accent || o.accent || r.accent };
        }),
        ...customSecs.map((cs) => ({ id: `custom:${cs.id}`, name: cs.title || 'Custom Section', sub: `Custom · ${(cs.items || []).length} items`, color: '#e2e8f0' }))
      ];
      const selWs = sideItems.some((s) => s.id === selectedByTab.workspace) ? selectedByTab.workspace : 'theme';
      selectedByTab.workspace = selWs;

      let detailHtml = '';
      if (selWs === 'theme') {
        detailHtml = `
          <div class="dt-head"><div class="dt-head-title">Borders &amp; Surface Theme</div></div>
          <div class="dt-grid-3">
            <div class="st-field"><label>Border Color</label><input class="st-input" data-theme="borderColor" value="${esc(theme.borderColor || 'rgba(255, 255, 255, 0.14)')}" /></div>
            <div class="st-field"><label>Border Width (px)</label><input class="st-input" type="number" min="0" max="4" data-theme-num="borderWidth" value="${Number(theme.borderWidth ?? 1)}" /></div>
            <div class="st-field"><label>Corner Radius (px)</label><input class="st-input" type="number" min="0" max="20" data-theme-num="borderRadius" value="${Number(theme.borderRadius ?? 0)}" /></div>
            <div class="st-field"><label>Surface Background</label><input class="st-color" type="color" data-theme="surfaceBg" value="${esc(theme.surfaceBg || '#060608')}" /></div>
            <div class="st-field"><label>Desk Slate Tone</label><input class="st-color" type="color" data-theme="deskTone" value="${esc(theme.deskTone || '#0a0b10')}" /></div>
            <div class="st-field"><label>Panel Opacity</label><input class="st-input" type="number" min="0.5" max="1" step="0.02" data-theme-num="panelOpacity" value="${Number(theme.panelOpacity ?? 0.94)}" /></div>
          </div>
        `;
      } else if (selWs.startsWith('sec:')) {
        const rid = selWs.slice(4);
        const r = ATELIER_ROOMS.find((x) => x.id === rid);
        const m = c.sectionsMeta?.[rid] || {};
        const o = l.objects?.[rid] || {};
        detailHtml = `
          <div class="dt-head">
            <div class="dt-head-title" id="dt-active-heading">${esc(m.title || r?.label || rid)}</div>
            <button type="button" class="st-icon-btn" id="ws-sec-vis" title="Toggle Visibility">${o.visible === false ? ICO.eyeOff : ICO.eye}</button>
          </div>
          <div class="dt-grid-2">
            <div class="st-field"><label>Section Title</label><input class="st-input" data-sm="title" value="${esc(m.title || r?.label || '')}" /></div>
            <div class="st-field"><label>Kicker</label><input class="st-input" data-sm="kicker" value="${esc(m.kicker || '')}" /></div>
          </div>
          <div class="dt-grid-2">
            <div class="st-field"><label>Accent Color</label><input class="st-color" type="color" data-sm="accent" value="${esc(m.accent || o.accent || r?.accent || '#818cf8')}" /></div>
            <div class="st-field"><label>3D Hover Label</label><input class="st-input" id="ws-obj-label" value="${esc(o.label || r?.label || '')}" /></div>
          </div>
        `;
      } else if (selWs.startsWith('custom:')) {
        const csid = selWs.slice(7);
        const sIdx = customSecs.findIndex((x) => x.id === csid);
        const sec = customSecs[sIdx];
        if (sec) {
          detailHtml = `
            <div class="dt-head">
              <div class="dt-head-title" id="dt-active-heading">${esc(sec.title || 'Custom Section')}</div>
              <div class="dt-head-actions">
                <button type="button" class="st-icon-btn st-icon-btn--accent" id="cs-add-item" title="Add Item">${ICO.plus}</button>
                <button type="button" class="st-icon-btn st-icon-btn--danger" id="cs-del-sec" title="Delete Section">${ICO.trash}</button>
              </div>
            </div>
            <div class="dt-grid-2">
              <div class="st-field"><label>Section Title</label><input class="st-input" data-cs="title" value="${esc(sec.title)}" /></div>
              <div class="st-field"><label>Description</label><input class="st-input" data-cs="description" value="${esc(sec.description || '')}" /></div>
            </div>
            <div class="dt-list">
              ${(sec.items || []).map((it, iIdx) => `
                <div class="dt-card" style="padding:12px;${it.visible === false ? 'opacity:0.55;' : ''}" data-cs-item="${iIdx}">
                  <div class="dt-grid-2">
                    <input class="st-input" data-csi="title" value="${esc(it.title)}" placeholder="Item Title" />
                    <input class="st-input" data-csi="url" value="${esc(it.url || '')}" placeholder="Link URL" />
                  </div>
                  <div style="display:flex;gap:8px;align-items:center;">
                    <label class="st-vis-pill ${it.visible === false ? 'is-off' : ''}" title="Toggle display">
                      <input type="checkbox" data-csi-vis="1" ${it.visible !== false ? 'checked' : ''} />
                      <span>${it.visible !== false ? 'Shown' : 'Hidden'}</span>
                    </label>
                    <input class="st-input" data-csi="description" value="${esc(it.description)}" placeholder="Description" />
                    <button type="button" class="st-icon-btn" data-csi-img="1" title="Image">${ICO.image}</button>
                    <button type="button" class="st-icon-btn st-icon-btn--danger" data-csi-del="1" title="Delete">${ICO.trash}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `;
        }
      }

      stage.innerHTML = renderSideShell({
        icon: ICO.sliders,
        title: 'Workspace',
        actionHtml: `<button type="button" class="st-icon-btn st-icon-btn--accent" id="add-custom-sec" title="Add Custom Section">${ICO.plus}</button>`,
        itemsHtml: sideItems.map((s) => `
          <button type="button" class="dt-side-item ${selWs === s.id ? 'is-selected' : ''}" data-pick-item="${esc(s.id)}">
            <span class="dt-side-dot" style="background:${esc(s.color)};"></span>
            <div class="dt-side-meta">
              <span class="dt-side-name">${esc(s.name)}</span>
              <span class="dt-side-kicker">${esc(s.sub)}</span>
            </div>
          </button>
        `).join(''),
        detailHtml
      });

      stage.querySelectorAll('[data-pick-item]').forEach((b) => {
        b.addEventListener('click', () => { selectedByTab.workspace = b.dataset.pickItem; renderDetailsStage(); });
      });
      stage.querySelector('#add-custom-sec')?.addEventListener('click', () => {
        const nid = slugId('sec');
        selectedByTab.workspace = `custom:${nid}`;
        mutateAndSync((ct) => {
          if (!ct.customSections) ct.customSections = [];
          ct.customSections.push({ id: nid, title: 'New Section', description: '', visible: true, items: [] });
        }, { rerenderDetails: true });
      });

      if (selWs === 'theme') {
        stage.querySelectorAll('[data-theme]').forEach((inp) => {
          inp.addEventListener('input', () => mutateAndSync((_ct, ly) => { ly.theme[inp.dataset.theme] = inp.value; }));
        });
        stage.querySelectorAll('[data-theme-num]').forEach((inp) => {
          inp.addEventListener('input', () => mutateAndSync((_ct, ly) => { ly.theme[inp.dataset.themeNum] = parseFloat(inp.value) || 0; }));
        });
      } else if (selWs.startsWith('sec:')) {
        const rid = selWs.slice(4);
        stage.querySelectorAll('[data-sm]').forEach((inp) => {
          inp.addEventListener('input', () => {
            mutateAndSync((ct, ly) => {
              if (!ct.sectionsMeta[rid]) ct.sectionsMeta[rid] = {};
              ct.sectionsMeta[rid][inp.dataset.sm] = inp.value;
              if (inp.dataset.sm === 'accent' && ly.objects[rid]) ly.objects[rid].accent = inp.value;
            });
            if (inp.dataset.sm === 'title') {
              const h = stage.querySelector('#dt-active-heading');
              if (h) h.textContent = inp.value || rid;
              const sn = stage.querySelector(`.dt-side-item[data-pick-item="sec:${rid}"] .dt-side-name`);
              if (sn) sn.textContent = inp.value || rid;
            }
          });
        });
        stage.querySelector('#ws-obj-label')?.addEventListener('input', (e) => {
          mutateAndSync((_ct, ly) => { if (ly.objects[rid]) ly.objects[rid].label = e.target.value; });
        });
        stage.querySelector('#ws-sec-vis')?.addEventListener('click', () => {
          mutateAndSync((ct, ly) => {
            const next = ly.objects[rid].visible === false;
            ly.objects[rid].visible = next;
            if (!ct.sectionsMeta[rid]) ct.sectionsMeta[rid] = {};
            ct.sectionsMeta[rid].visible = next;
          }, { rerenderDetails: true });
        });
      } else if (selWs.startsWith('custom:')) {
        const csid = selWs.slice(7);
        const sIdx = customSecs.findIndex((x) => x.id === csid);
        const sec = customSecs[sIdx];
        if (sec) {
          stage.querySelectorAll('[data-cs]').forEach((inp) => {
            inp.addEventListener('input', () => {
              mutateAndSync(() => { sec[inp.dataset.cs] = inp.value; });
              if (inp.dataset.cs === 'title') {
                const h = stage.querySelector('#dt-active-heading');
                if (h) h.textContent = inp.value || 'Custom Section';
                const sn = stage.querySelector(`.dt-side-item[data-pick-item="custom:${csid}"] .dt-side-name`);
                if (sn) sn.textContent = inp.value || 'Custom Section';
              }
            });
          });
          stage.querySelector('#cs-del-sec')?.addEventListener('click', () => {
            selectedByTab.workspace = 'theme';
            mutateAndSync((ct) => { ct.customSections.splice(sIdx, 1); }, { rerenderDetails: true });
          });
          stage.querySelector('#cs-add-item')?.addEventListener('click', () => {
            mutateAndSync(() => { sec.items.push({ id: slugId('ci'), title: 'Item', kicker: '', description: '', url: '', image: '' }); }, { rerenderDetails: true });
          });
          stage.querySelectorAll('[data-cs-item]').forEach((ir) => {
            const iIdx = parseInt(ir.dataset.csItem, 10);
            const it = sec.items[iIdx];
            if (!it) return;
            ir.querySelectorAll('[data-csi]').forEach((inp) => {
              inp.addEventListener('input', () => mutateAndSync(() => { it[inp.dataset.csi] = inp.value; }));
            });
            ir.querySelector('[data-csi-vis]')?.addEventListener('change', (e) => {
              mutateAndSync(() => { it.visible = e.target.checked; }, { rerenderDetails: true });
            });
            ir.querySelector('[data-csi-img]')?.addEventListener('click', () => {
              openAssetPicker('general', (url) => mutateAndSync(() => { it.image = url; }, { rerenderDetails: true }));
            });
            ir.querySelector('[data-csi-del]')?.addEventListener('click', () => {
              mutateAndSync(() => { sec.items.splice(iIdx, 1); }, { rerenderDetails: true });
            });
          });
        }
      }
    }
  }

  function bindSingleRecord(stage, tabKey, listKey, idx, item, titleField, extraBinder) {
    const arr = workspaceStore.content[listKey] || [];
    stage.querySelectorAll('[data-pick-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedByTab[tabKey] = btn.dataset.pickItem;
        renderDetailsStage();
      });
    });
    stage.querySelectorAll('[data-toggle-vis]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const target = arr.find((x) => x.id === chk.dataset.toggleVis);
        if (!target) return;
        mutateAndSync(() => { target.visible = chk.checked; }, { rerenderDetails: true });
        toast(chk.checked ? 'Displayed on portfolio' : 'Hidden from portfolio');
      });
    });
    if (!item || idx < 0) return;

    stage.querySelector('[data-item-vis-head]')?.addEventListener('change', (e) => {
      mutateAndSync(() => { item.visible = e.target.checked; }, { rerenderDetails: true });
      toast(e.target.checked ? 'Displayed on portfolio' : 'Hidden from portfolio');
    });

    stage.querySelectorAll('[data-f]').forEach((inp) => {
      inp.addEventListener('input', () => {
        mutateAndSync(() => { item[inp.dataset.f] = inp.value; });
        if (inp.dataset.f === titleField) {
          const h = stage.querySelector('#dt-active-heading');
          if (h) h.textContent = inp.value || 'Untitled';
          const sn = stage.querySelector(`.dt-side-item[data-pick-item="${CSS.escape(item.id)}"] .dt-side-name`);
          if (sn) sn.textContent = inp.value || 'Untitled';
        }
      });
    });

    stage.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = parseInt(btn.dataset.move, 10);
        const next = idx + delta;
        if (next < 0 || next >= arr.length) return;
        mutateAndSync((ct) => {
          const [m] = ct[listKey].splice(idx, 1);
          ct[listKey].splice(next, 0, m);
        }, { rerenderDetails: true });
      });
    });

    stage.querySelector('[data-dup]')?.addEventListener('click', () => {
      const clone = JSON.parse(JSON.stringify(item));
      clone.id = slugId(listKey.slice(0, 3));
      if (clone[titleField]) clone[titleField] += ' (Copy)';
      selectedByTab[tabKey] = clone.id;
      mutateAndSync((ct) => { ct[listKey].splice(idx + 1, 0, clone); }, { rerenderDetails: true });
    });

    stage.querySelector('[data-del]')?.addEventListener('click', () => {
      if (!confirm('Remove this record?')) return;
      const nextFallback = arr[idx + 1]?.id || arr[idx - 1]?.id || null;
      selectedByTab[tabKey] = nextFallback;
      mutateAndSync((ct) => { ct[listKey].splice(idx, 1); }, { rerenderDetails: true });
    });

    extraBinder?.();
  }

  document.getElementById('details-rail')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dt-tab]');
    if (!btn) return;
    activeDetailsTab = btn.dataset.dtTab;
    renderDetailsRail();
    renderDetailsStage();
    if (isCompactViewport()) closeNavDrawer();
  });

  function applyPortfolioSwitchUI() {
    document.body.dataset.portfolio = activePortfolio;
    document.querySelectorAll('.st-port-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.portfolio === activePortfolio);
    });
    const backLink = document.getElementById('studio-live-back');
    if (backLink) backLink.href = activePortfolio === 'art' ? getCreativePreviewUrl() : 'index.html';

    const artRenderFrame = document.getElementById('render-art-frame');
    if (artRenderFrame) {
      if (activePortfolio === 'art' && activeMode === 'render') {
        artRenderFrame.hidden = false;
        const target = getCreativePreviewUrl();
        if (artRenderFrame.src !== target) artRenderFrame.src = target;
        renderScene?.pause();
      } else {
        artRenderFrame.hidden = true;
      }
    }

    const artModelFrame = document.getElementById('model-art-frame');
    if (artModelFrame) {
      if (activePortfolio === 'art' && activeMode === 'model') {
        ensureModelEvents();
        artModelFrame.hidden = false;
        const target = getCreativeModelUrl();
        if (artModelFrame.src !== target) artModelFrame.src = target;
        modelScene?.pause();
      } else {
        artModelFrame.hidden = true;
      }
    }
  }

  document.querySelectorAll('.st-port-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePortfolio = btn.dataset.portfolio === 'art' ? 'art' : 'dev';
      applyPortfolioSwitchUI();
      ide?.setPortfolio(activePortfolio);
      if (activeMode === 'model') {
        if (activePortfolio === 'dev') {
          ensureModelMode();
          modelScene?.applySceneLayout(workspaceStore.sceneLayout);
          setTimeout(() => { modelScene?.resize(); modelScene?.resume(); }, 40);
        }
        renderModelOutliner();
        renderModelInspector();
      } else if (activeMode === 'render') {
        if (activePortfolio === 'dev') {
          ensureRenderMode();
          setTimeout(() => { renderScene?.resize(); renderScene?.resume(); }, 40);
        }
      }
      toast(activePortfolio === 'art' ? 'Creative Atelier' : 'Developer Studio');
    });
  });

  // ==========================================================================
  // 3-Mode Switching (Render · Model · Details)
  // ==========================================================================
  function switchMode(nextMode) {
    activeMode = nextMode;
    document.querySelectorAll('.studio-mode-btn').forEach((b) => {
      const on = b.dataset.mode === nextMode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    document.querySelectorAll('.studio-view').forEach((v) => {
      v.classList.toggle('is-active', v.id === `view-${nextMode}`);
    });
    applyPortfolioSwitchUI();

    if (nextMode === 'render') {
      modelScene?.pause();
      if (activePortfolio === 'dev') {
        ensureRenderMode();
        const visContent = filterVisibleContent(workspaceStore.content);
        renderScene?.applySceneLayout(workspaceStore.sceneLayout);
        renderScene?.updatePortfolioData(visContent);
        renderPanels?.updateData(visContent);
        setTimeout(() => { renderScene?.resize(); renderScene?.resume(); }, 40);
      }
    } else if (nextMode === 'model') {
      renderScene?.pause();
      if (activePortfolio === 'dev') {
        ensureModelMode();
        modelScene?.applySceneLayout(workspaceStore.sceneLayout);
        setTimeout(() => { modelScene?.resize(); modelScene?.resume(); }, 40);
      } else {
        ensureModelEvents();
      }
      renderModelOutliner();
      renderModelInspector();
    } else {
      renderScene?.pause();
      modelScene?.pause();
      renderDetailsRail();
      renderDetailsStage();
    }
  }

  document.querySelectorAll('.studio-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
  });

  // Topbar Global Actions & Keyboard Shortcuts (Model + Details Modes!)
  document.getElementById('studio-save-btn')?.addEventListener('click', () => persistToSupabase('Manual Save'));

  const handleStudioShortcut = (e, isTypingTarget = false) => {
    const mod = !!(e.ctrlKey || e.metaKey);
    const key = String(e.key || '').toLowerCase();

    // Ctrl/Cmd + S -> Save to Supabase
    if (mod && key === 's') {
      e.preventDefault?.();
      persistToSupabase('Manual Save');
      return;
    }

    // Ctrl/Cmd + Z -> Undo | Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y -> Redo (Works across Model & Details!)
    if (mod && key === 'z') {
      e.preventDefault?.();
      if (e.shiftKey) redoEdit();
      else undoEdit();
      return;
    }
    if (mod && key === 'y') {
      e.preventDefault?.();
      redoEdit();
      return;
    }

    // Escape -> Close open modal or deselect active object in Model Mode
    if (key === 'escape') {
      const dlg = document.getElementById('studio-dialog');
      if (dlg && !dlg.hidden) {
        closeDialog();
        return;
      }
      if (activeMode === 'model') {
        if (activePortfolio === 'art') postToArtModel({ type: 'ART_MODEL_SELECT_OBJ', id: null });
        else modelScene?.selectModelObject?.(null);
      }
      return;
    }

    // Non-modifier shortcuts only fire when not typing inside an input/textarea/select
    if (isTypingTarget || mod) return;

    // 1 / 2 / 3 -> Switch between Render, Model & Details modes
    if (key === '1') { switchMode('render'); return; }
    if (key === '2') { switchMode('model'); return; }
    if (key === '3') { switchMode('details'); return; }

    // Model Mode Precision Controls: Arrows (Collision-Safe Nudge), R (Reset Selected Object), 0 (Reset Camera)
    if (activeMode === 'model') {
      if (key === '0') {
        document.getElementById('model-cam-reset')?.click();
        return;
      }
      if (key === 'r') {
        const resetBtn = document.getElementById('insp-reset-obj') || document.getElementById('art-insp-reset-obj');
        if (resetBtn) {
          e.preventDefault?.();
          resetBtn.click();
        }
        return;
      }
      if (key.startsWith('arrow')) {
        e.preventDefault?.();
        const step = e.shiftKey ? 0.025 : 0.08;
        const dx = key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0;
        const dz = key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0;
        if (activePortfolio === 'art') {
          const isWall = selectedArtRoom === 'pubmats';
          postToArtModel({
            type: 'ART_MODEL_NUDGE',
            dx,
            dy: isWall ? -dz : 0,
            dz: isWall ? 0 : dz
          });
        } else {
          modelScene?.nudgeSelectedObject?.(dx, dz);
        }
      }
    }
  };

  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
    handleStudioShortcut(e, isTyping);
  });

  document.getElementById('studio-history-btn')?.addEventListener('click', async () => {
    try {
      const revs = await workspaceStore.listRevisions();
      openDialog('Snapshots', `
        <div style="display:flex;gap:8px;">
          <input class="st-input" id="snap-label" placeholder="Snapshot label…" />
          <button type="button" class="st-icon-btn st-icon-btn--accent" id="snap-create" title="Create Snapshot">${ICO.plus}</button>
        </div>
        <div class="dt-list">
          ${revs.length ? revs.map((r) => `
            <div class="dt-card" style="padding:10px 12px;display:flex;flex-direction:row;align-items:center;justify-content:space-between;">
              <div>
                <div style="font-size:0.84rem;font-weight:600;">${esc(r.label)}</div>
                <div style="font-family:var(--font-mono);font-size:0.62rem;color:var(--ink-muted);">${new Date(r.created_at).toLocaleString()}</div>
              </div>
              <button type="button" class="st-icon-btn" data-restore="${r.id}" title="Restore">${ICO.reset}</button>
            </div>
          `).join('') : '<p style="font-size:0.8rem;color:var(--ink-muted);">No snapshots yet.</p>'}
        </div>
      `, (body, close) => {
        body.querySelector('#snap-create')?.addEventListener('click', async () => {
          const lbl = body.querySelector('#snap-label')?.value.trim() || 'Snapshot';
          await persistToSupabase(lbl);
          close();
        });
        body.querySelectorAll('[data-restore]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!confirm('Restore this snapshot?')) return;
            await workspaceStore.restoreRevision(parseInt(btn.dataset.restore, 10));
            applyWorkspaceTheme(workspaceStore.sceneLayout, workspaceStore.content);
            renderScene?.applySceneLayout(workspaceStore.sceneLayout);
            modelScene?.applySceneLayout(workspaceStore.sceneLayout);
            renderPanels?.updateData(workspaceStore.content);
            if (activeMode === 'details') renderDetailsStage();
            if (activeMode === 'model') renderModelInspector();
            toast('Snapshot restored');
            close();
          });
        });
      });
    } catch (err) {
      toast('Could not load history: ' + err.message);
    }
  });

  document.getElementById('studio-pass-btn')?.addEventListener('click', () => {
    openDialog('Change Password', `
      <form id="chg-pass-form" style="display:grid;gap:12px;">
        <div class="st-field">
          <label>New Supabase Password (min 8 chars)</label>
          <input class="st-input" type="password" id="new-pass-inp" minlength="8" required />
        </div>
        <button type="submit" class="studio-primary-btn">Update Password</button>
      </form>
    `, (body, close) => {
      body.querySelector('#chg-pass-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = body.querySelector('#new-pass-inp')?.value;
        try {
          await changeAdminPassword(val);
          toast('Password updated in Supabase Auth');
          close();
        } catch (err) {
          toast(err.message);
        }
      });
    });
  });

  document.getElementById('studio-logout-btn')?.addEventListener('click', async () => {
    await signOutAdmin();
    window.location.href = 'index.html';
  });

  // Mount Studio-Gaeo Navigation & Action Helper
  initStudioGaeo({
    getStats: () => {
      const hidden = [];
      const c = workspaceStore.content || {};
      const cs = c.creativeStudio || {};
      ['projects', 'experience', 'achievements', 'certifications', 'techStack'].forEach((k) => {
        (c[k] || []).forEach((x) => { if (x && x.visible === false) hidden.push(x); });
      });
      ['pubmats', 'editorial', 'artifacts', 'branding', 'motion'].forEach((k) => {
        (cs[k] || []).forEach((x) => { if (x && x.visible === false) hidden.push(x); });
      });
      return { hiddenCount: hidden.length };
    },
    switchPortfolio: (port) => {
      activePortfolio = port === 'art' ? 'art' : 'dev';
      applyPortfolioSwitchUI();
      ide?.setPortfolio(activePortfolio);
      if (activeMode === 'model') { renderModelOutliner(); renderModelInspector(); }
    },
    switchMode: (m) => switchMode(m),
    goTo: (port, tab, itemId = null, itemTitle = null) => {
      activePortfolio = port === 'art' ? 'art' : 'dev';
      const normTab = tab === 'identity' ? 'summary' : tab;
      activeDetailsTab = normTab;
      applyPortfolioSwitchUI();
      ide?.setSection(normTab, activePortfolio);
      if (itemId) {
        if (activePortfolio === 'art') {
          const cs = ensureCreativeStudioBucket(workspaceStore.content);
          const keyMap = { 'art-pubmats': 'pubmats', 'art-editorial': 'editorial', 'art-artifacts': 'artifacts', 'art-branding': 'branding', 'art-motion': 'motion' };
          if (normTab === 'art-branding') {
            const b = (cs.branding || []).find((x) => x.id === itemId);
            ide?.openFileTab({ type: 'brand-section', portfolio: 'art', section: normTab, id: itemId, title: itemTitle || b?.title || 'Brand System' });
          } else if (normTab === 'art-reviews') {
            ide?.openFileTab({ type: 'review', portfolio: 'art', section: normTab, id: itemId, title: itemTitle || 'Review' });
          } else if (keyMap[normTab]) {
            const obj = (cs[keyMap[normTab]] || []).find((x) => x.id === itemId);
            const isSer = obj && (obj.itemType === 'series' || (Array.isArray(obj.works) && obj.works.length > 0));
            ide?.openFileTab({ type: isSer ? 'series' : 'item', portfolio: 'art', section: normTab, id: itemId, title: itemTitle || obj?.title || 'Item' });
          }
        } else {
          if (normTab === 'reviews') {
            ide?.openFileTab({ type: 'review', portfolio: 'dev', section: normTab, id: itemId, title: itemTitle || 'Review' });
          } else {
            ide?.openFileTab({ type: 'dev-item', portfolio: 'dev', section: normTab, id: itemId, title: itemTitle || 'Item' });
          }
        }
      }
      if (activeMode !== 'details') switchMode('details');
    },
    toggleMediaPool: (force) => {
      ide?.toggleMediaPool(force);
      if (activeMode !== 'details') switchMode('details');
    },
    openAudioSettings: () => {
      switchMode('model');
      setTimeout(() => {
        const insp = document.getElementById('model-inspector');
        const vol = insp?.querySelector('#insp-audio-vol');
        vol?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    },
    setTheme: (t) => {
      const cur = document.documentElement.getAttribute('data-studio-theme') || 'light';
      const next = applyStudioTheme(t || (cur === 'dark' ? 'light' : 'dark'));
      ide?.syncAll();
      return next;
    },
    resetGrid: () => {
      document.documentElement.style.removeProperty('--nav-w');
      document.documentElement.style.removeProperty('--dock-w');
      document.documentElement.style.removeProperty('--dock-top-pct');
      document.documentElement.style.removeProperty('--model-left-w');
      document.documentElement.style.removeProperty('--model-right-w');
      toast('Panels reset');
    },
    saveNow: () => persistToSupabase('Gaeo Save'),
    setAllExpanded: (open) => {
      const canvas = document.getElementById('fe-canvas');
      if (!canvas) return;
      canvas.querySelectorAll('details.st-acc').forEach((d) => { d.open = open; });
      canvas.querySelectorAll('.st-expand-field-btn').forEach((b) => {
        const isExp = b.classList.contains('is-expanded');
        if (isExp !== open) b.click();
      });
    },
    triggerAdd: (kind) => {
      if (activeMode !== 'details') switchMode('details');
      if (kind === 'series') document.getElementById('ide-add-series')?.click();
      else (document.getElementById('ide-add-item') || document.getElementById('ide-add-brand') || document.getElementById('dev-add-btn'))?.click();
    },
    findSection: (ql) => {
      const all = [
        { portfolio: 'dev', tab: 'projects', label: 'Projects' },
        { portfolio: 'dev', tab: 'experience', label: 'Experience' },
        { portfolio: 'dev', tab: 'achievements', label: 'Honors & Awards' },
        { portfolio: 'dev', tab: 'certifications', label: 'Certifications' },
        { portfolio: 'dev', tab: 'stack', label: 'Tech Stack' },
        { portfolio: 'dev', tab: 'summary', label: 'Summary' },
        { portfolio: 'dev', tab: 'reviews', label: 'Peer Reviews' },
        { portfolio: 'dev', tab: 'workspace', label: 'Theme & Desk' },
        { portfolio: 'art', tab: 'art-pubmats', label: 'Pubmats & Campaigns' },
        { portfolio: 'art', tab: 'art-editorial', label: 'Editorial & Prints' },
        { portfolio: 'art', tab: 'art-artifacts', label: 'Visual Artifacts' },
        { portfolio: 'art', tab: 'art-branding', label: 'Brand Systems' },
        { portfolio: 'art', tab: 'art-motion', label: 'Motion & Reels' },
        { portfolio: 'art', tab: 'art-reviews', label: 'Creative Reviews' }
      ];
      return all.find((s) => ql.includes(s.label.toLowerCase()) || ql.includes(s.tab.replace('art-', '')));
    },
    findHiddenItems: () => {
      const out = [];
      const c = workspaceStore.content || {};
      const cs = c.creativeStudio || {};
      const scan = (port, tab, arr, nameKey) => (arr || []).forEach((x) => {
        if (x && x.visible === false) out.push({ portfolio: port, tab, id: x.id, title: x[nameKey] || x.title || 'Untitled' });
      });
      scan('dev', 'projects', c.projects, 'name');
      scan('dev', 'experience', c.experience, 'org');
      scan('dev', 'achievements', c.achievements, 'title');
      scan('dev', 'certifications', c.certifications, 'title');
      scan('art', 'art-pubmats', cs.pubmats, 'title');
      scan('art', 'art-editorial', cs.editorial, 'title');
      scan('art', 'art-artifacts', cs.artifacts, 'title');
      scan('art', 'art-branding', cs.branding, 'title');
      scan('art', 'art-motion', cs.motion, 'title');
      return out;
    },
    searchRecords: (ql) => {
      const out = [];
      const c = workspaceStore.content || {};
      const cs = c.creativeStudio || {};
      const scan = (port, tab, badge, arr, nameKey) => (arr || []).forEach((x) => {
        if (!x) return;
        const hay = `${x[nameKey] || ''} ${x.title || ''} ${x.subtitle || ''} ${x.client || ''} ${x.role || ''}`.toLowerCase();
        if (hay.includes(ql)) out.push({ portfolio: port, tab, badge, id: x.id, title: x[nameKey] || x.title || 'Untitled' });
      });
      scan('dev', 'projects', 'Project', c.projects, 'name');
      scan('dev', 'experience', 'Exp', c.experience, 'org');
      scan('dev', 'achievements', 'Honor', c.achievements, 'title');
      scan('dev', 'certifications', 'Cert', c.certifications, 'title');
      scan('art', 'art-pubmats', 'Pubmat', cs.pubmats, 'title');
      scan('art', 'art-editorial', 'Print', cs.editorial, 'title');
      scan('art', 'art-artifacts', 'Artifact', cs.artifacts, 'title');
      scan('art', 'art-branding', 'Brand', cs.branding, 'title');
      scan('art', 'art-motion', 'Motion', cs.motion, 'title');
      return out;
    }
  });

  // Boot directly into Details Mode (or ?mode=model|render) for instant zero-lag editing!
  switchMode(activeMode);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStudio);
} else {
  initStudio();
}
