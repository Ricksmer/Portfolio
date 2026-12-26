/**
 * 3D Obsidian Atelier — Master Interactive Desk Scene (V5.6 Studio Polish)
 *
 * - Slightly tighter balanced desk composition + orb clear to the right
 * - Plain dark tiled studio floor + minimalist wall with subtle flush door behind desk
 * - More noticeable smooth mouse panning on landing page
 * - Honors & Awards: Crisp bright white auto-fitting plaque text + fade transitions,
 *   centered Plaque + Trophy + peeking Picture Frame
 * - Digital Pen: Volumetric holographic glow emitter (no hard cone), darkened background,
 *   steady horizontal hover, choreographed settle/project/deproject/lower, clockwise auto-spin + drag
 * - Tech Stack Drawer: All 28 tech & creative logo cards fit neatly inside drawer, hover faces camera
 * - Clipboard: Floats cleanly centered in left 60%, paper curls smoothly behind clipboard on flip
 * - Coffee Cup: Centered in left 60%; lid opens & 3D buzzing fly orbits cup (returns inside on close)
 * - Identity Cards: Slightly askew stack, top card boldly shows only "Ricksmer Cabatingan",
 *   folds back into stack BEFORE orb returns on close
 * - Contact Orb: Centered cleanly in right 50%, diegetic "Send an email" screen right on the orb
 */

import { createStudioAudio } from './studio-audio.js?v=3';

export const ATELIER_ROOMS = [
  {
    id: 'monograph',
    label: 'Portfolio Book',
    objectName: 'Archivum Monograph',
    accent: '#e6dfd5',
    cameraPos: [0.0, 2.75, 1.48],
    cameraTarget: [0.0, 0.14, 0.64],
    pinOffset: [0.0, 0.62, -0.42]
  },
  {
    id: 'about',
    label: 'Identity',
    objectName: 'Identity Cards',
    accent: '#93c5fd',
    // Centered cleanly inside the left 50% viewport while the 50% right Identity panel opens
    cameraPos: [2.62, 1.94, 2.74],
    cameraTarget: [2.60, 0.42, 0.52],
    pinOffset: [1.96, 0.5, -0.18]
  },
  {
    id: 'reviews',
    label: 'Peer Reviews',
    objectName: 'Sticky Notes',
    accent: '#f6d38b',
    // Centered cleanly inside the RIGHT 50% viewport while the 50% LEFT Peer Reviews panel opens
    cameraPos: [1.24, 1.80, 2.92],
    cameraTarget: [1.26, 0.22, 1.56],
    pinOffset: [1.88, 0.56, 1.56]
  },
  {
    id: 'projects',
    label: 'Projects',
    objectName: 'Studio Laptop',
    accent: '#818cf8',
    cameraPos: [-0.86, 1.32, 1.62],
    cameraTarget: [-0.86, 0.62, -0.72],
    pinOffset: [-0.86, 1.56, -1.12]
  },
  {
    id: 'achievements',
    label: 'Honors & Awards',
    objectName: 'Plaque, Frame & Trophy',
    accent: '#e6c78b',
    // Shifted slightly left so Plaque + Frame + Trophy sit centered between both panels
    cameraPos: [1.72, 1.22, 1.55],
    cameraTarget: [1.86, 0.52, -0.88],
    pinOffset: [1.92, 1.32, -0.88]
  },
  {
    id: 'experience',
    label: 'Experience',
    objectName: 'Clipboard',
    accent: '#7dd3c8',
    // Centered inside the left 50% viewport while the 50% right Experience panel opens
    cameraPos: [-1.68, 2.10, 2.50],
    cameraTarget: [-1.82, 0.36, 0.92],
    pinOffset: [-2.50, 0.52, 0.18]
  },
  {
    id: 'creative',
    label: 'Creative Works',
    objectName: 'Digital Pen',
    accent: '#c4b5fd',
    // Dead-centered directly onto the Digital Pen holographic ring!
    cameraPos: [-1.54, 1.12, 3.24],
    cameraTarget: [-1.54, 1.04, 1.04],
    pinOffset: [-1.54, 0.42, 1.12]
  },
  {
    id: 'certifications',
    label: 'Certifications',
    objectName: 'Certificate Stand',
    accent: '#6ee7b7',
    cameraPos: [-2.12, 1.12, 1.28],
    cameraTarget: [-2.58, 0.46, -0.78],
    pinOffset: [-2.58, 1.14, -0.78]
  },
  {
    id: 'stack',
    label: 'Tech Stack',
    objectName: 'Machined Drawer',
    accent: '#7dd3fc',
    // Zoomed out & aimed slightly forward so all 28 cards sit centered & lifted clear of side panels
    cameraPos: [0.0, 4.45, 5.95],
    cameraTarget: [0.0, -0.58, 3.25],
    pinOffset: [0.0, -0.78, 2.75]
  },
  {
    id: 'contact',
    label: 'Contact',
    objectName: 'Chrome Orb',
    accent: '#f0abcb',
    // Shifted -X relative to orb at x=3.26 so orb sits cleanly centered in the RIGHT 50%
    cameraPos: [2.50, 1.22, 2.45],
    cameraTarget: [2.60, 0.38, 0.88],
    pinOffset: [3.26, 0.98, 0.88]
  },
  {
    id: 'coffee',
    label: 'Buy Me a Coffee',
    objectName: 'Espresso Cup',
    accent: '#d6a77a',
    // Centered cleanly in the left 50% viewport for the 50/50 split
    cameraPos: [-2.84, 1.26, 2.02],
    cameraTarget: [-2.94, 0.26, 0.34],
    pinOffset: [-3.52, 0.66, 0.34]
  }
];

const DEFAULT_CAMERA_POS = { x: 0.0, y: 4.55, z: 7.35 };
const DEFAULT_CAMERA_TARGET = { x: 0.0, y: -0.18, z: 0.14 };

// Cached cross-origin image loader for live Supabase Storage covers on 3D surfaces
const _imgCache = new Map();
function drawCoverImage(ctx, url, x, y, w, h, onReady) {
  if (!url) return false;
  const cached = _imgCache.get(url);
  if (cached === 'error') return false;
  if (cached && cached.complete && cached.naturalWidth > 0) {
    const scale = Math.max(w / cached.naturalWidth, h / cached.naturalHeight);
    const dw = cached.naturalWidth * scale;
    const dh = cached.naturalHeight * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(cached, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
    return true;
  }
  if (!cached) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { _imgCache.set(url, img); onReady?.(); };
    img.onerror = () => { _imgCache.set(url, 'error'); };
    _imgCache.set(url, img);
    img.src = url;
  }
  return false;
}

const ALL_DRAWER_CARDS = [
  // Row 0 (Back - Programming & Markup Languages)
  { name: 'Java', slug: 'openjdk', cat: 'LANG' },
  { name: 'JS', slug: 'javascript', cat: 'LANG' },
  { name: 'TS', slug: 'typescript', cat: 'LANG' },
  { name: 'Python', slug: 'python', cat: 'LANG' },
  { name: 'PHP', slug: 'php', cat: 'LANG' },
  { name: 'Kotlin', slug: 'kotlin', cat: 'LANG' },
  { name: 'C', slug: 'c', cat: 'LANG' },
  { name: 'HTML5', slug: 'html5', cat: 'LANG' },
  { name: 'CSS3', slug: 'css3', cat: 'LANG' },
  // Row 1 (Front - Frameworks & Cloud)
  { name: 'React', slug: 'react', cat: 'INFRA' },
  { name: 'Next.js', slug: 'nextdotjs', cat: 'INFRA' },
  { name: 'Node.js', slug: 'nodedotjs', cat: 'INFRA' },
  { name: 'Express', slug: 'express', cat: 'INFRA' },
  { name: 'Postgres', slug: 'postgresql', cat: 'INFRA' },
  { name: 'AWS', slug: 'amazonaws', cat: 'INFRA' },
  { name: 'GCP', slug: 'googlecloud', cat: 'INFRA' },
  { name: 'Vercel', slug: 'vercel', cat: 'INFRA' }
];

// ============================================================================
// Procedural High-Resolution Textures
// ============================================================================

function createStudioEnvMap(THREE, renderer) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0.0, '#040508'); bg.addColorStop(0.32, '#0e111a');
  bg.addColorStop(0.47, '#3c4558'); bg.addColorStop(0.50, '#030407');
  bg.addColorStop(0.72, '#0b0d15'); bg.addColorStop(1.0, '#020204');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256);

  const keyStrip = ctx.createLinearGradient(60, 20, 452, 82);
  keyStrip.addColorStop(0, 'rgba(255,250,244,0)'); keyStrip.addColorStop(0.25, 'rgba(255,248,240,0.95)');
  keyStrip.addColorStop(0.5, 'rgba(255,255,255,1)'); keyStrip.addColorStop(0.75, 'rgba(220,234,255,0.9)');
  keyStrip.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = keyStrip; ctx.fillRect(56, 22, 400, 36);
  ctx.fillStyle = 'rgba(210,224,255,0.52)'; ctx.fillRect(0, 98, 512, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.fillRect(28, 52, 14, 72); ctx.fillRect(466, 48, 16, 78);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer); pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(tex);
  tex.dispose(); pmrem.dispose();
  return envRT;
}

function createTiledFloorTexture(THREE, maxAniso, isLight = false) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isLight ? '#e2e4e8' : '#07080c'; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = isLight ? 'rgba(20,24,32,0.085)' : 'rgba(255,255,255,0.032)'; ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254); ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254); ctx.strokeRect(257, 257, 254, 254);
  ctx.fillStyle = isLight ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.012)';
  ctx.fillRect(2, 2, 252, 252); ctx.fillRect(258, 258, 252, 252);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  return tex;
}

function createCheckeredSlateTextures(THREE, maxAniso, isLight = false) {
  const w = 1024, h = 512;
  const albedo = document.createElement('canvas'); albedo.width = w; albedo.height = h;
  const ctx = albedo.getContext('2d');
  const bump = document.createElement('canvas'); bump.width = w; bump.height = h;
  const bctx = bump.getContext('2d');

  const tile = 64;
  for (let y = 0; y < h; y += tile) {
    for (let x = 0; x < w; x += tile) {
      const alt = ((x / tile) + (y / tile)) % 2 === 0;
      ctx.fillStyle = isLight ? (alt ? '#e6e8ec' : '#dcdfe5') : (alt ? '#0a0b10' : '#0f1118');
      ctx.fillRect(x, y, tile, tile);
      bctx.fillStyle = alt ? '#7a7a7a' : '#868686'; bctx.fillRect(x, y, tile, tile);
    }
  }
  ctx.strokeStyle = isLight ? 'rgba(20,24,32,0.075)' : 'rgba(255,255,255,0.032)'; ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += tile) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke(); }
  for (let y = 0; y <= h; y += tile) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
  ctx.strokeStyle = isLight ? 'rgba(20,24,32,0.14)' : 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1.5; ctx.strokeRect(48, 36, w - 96, h - 72);

  const map = new THREE.CanvasTexture(albedo); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = maxAniso;
  const bumpMap = new THREE.CanvasTexture(bump); bumpMap.anisotropy = maxAniso;
  return { map, bumpMap };
}

function createBrushedMetalBump(THREE) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 114 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createHoloGlowTexture(THREE) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Soft volumetric upward-fanning holographic glow (no hard edges!)
  const g = ctx.createRadialGradient(128, 224, 6, 128, 138, 128);
  g.addColorStop(0.0, 'rgba(232, 224, 255, 0.92)');
  g.addColorStop(0.28, 'rgba(196, 181, 253, 0.36)');
  g.addColorStop(0.65, 'rgba(165, 180, 252, 0.11)');
  g.addColorStop(1.0, 'rgba(165, 180, 252, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle horizontal scanlines inside glow
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 20; y < 236; y += 8) ctx.fillRect(0, y, 256, 1.5);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMonographCoverTexture(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1280;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111218'; ctx.fillRect(0, 0, 1024, 1280);
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.arc(Math.random() * 1024, Math.random() * 1280, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,228,242,0.28)'; ctx.lineWidth = 2.5; ctx.strokeRect(56, 56, 912, 1168);
  ctx.strokeStyle = 'rgba(235,242,255,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(512, 420, 118, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(512, 420, 82, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = '#f4f6fa'; ctx.font = '700 84px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ARCHIVUM', 512, 680);
  ctx.fillStyle = 'rgba(205,214,232,0.72)'; ctx.font = '400 26px monospace';
  ctx.fillText('COLLECTED WORKS & MONOGRAPH', 512, 740);
  ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.beginPath(); ctx.moveTo(310, 796); ctx.lineTo(714, 796); ctx.stroke();
  ctx.fillStyle = 'rgba(240,244,252,0.88)'; ctx.font = '600 38px sans-serif';
  ctx.fillText('RICKSMER CABATINGAN', 512, 1086);
  ctx.fillStyle = 'rgba(180,190,210,0.52)'; ctx.font = '400 22px monospace';
  ctx.fillText('CEBU CITY · MMXXVI', 512, 1138);

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  return tex;
}

function createBookPageCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1280;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const wrapLines = (text, maxW) => {
    const words = String(text || '').split(' ');
    const out = []; let cur = '';
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW) { if (cur) out.push(cur); cur = w; } else cur = test;
    });
    if (cur) out.push(cur);
    return out;
  };

  const draw = (pageObj = {}) => {
    const {
      portrait = false,
      kicker = '',
      title = '',
      body = [],
      items = [],
      pageLabel = '',
      portraitImage = '',
      name = 'RICKSMER CABATINGAN'
    } = pageObj || {};

    ctx.fillStyle = '#14161e'; ctx.fillRect(0, 0, 1024, 1280);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.strokeRect(48, 48, 928, 1184);

    if (portrait) {
      ctx.fillStyle = 'rgba(10,11,16,0.92)'; ctx.fillRect(128, 148, 768, 840);
      ctx.strokeStyle = 'rgba(235,242,255,0.34)'; ctx.lineWidth = 2.5; ctx.strokeRect(128, 148, 768, 840);
      const drew = drawCoverImage(ctx, portraitImage, 130, 150, 764, 836, () => draw(pageObj));
      if (!drew) {
        const g = ctx.createRadialGradient(512, 460, 40, 512, 540, 320);
        g.addColorStop(0, 'rgba(235,242,255,0.22)'); g.addColorStop(1, 'rgba(12,14,20,0)');
        ctx.fillStyle = g; ctx.fillRect(130, 150, 764, 836);
        ctx.strokeStyle = 'rgba(235,242,255,0.45)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(512, 430, 96, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(512, 740, 210, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f4f6fa'; ctx.font = '600 34px sans-serif';
      ctx.fillText(String(name || 'RICKSMER CABATINGAN').toUpperCase(), 512, 1068);
      ctx.fillStyle = 'rgba(185,196,216,0.58)'; ctx.font = '400 22px monospace';
      ctx.fillText(drew ? 'STUDIO PORTRAIT · CEBU CITY, PH' : 'PORTRAIT PLACEHOLDER · CEBU CITY, PH', 512, 1114);
      tex.needsUpdate = true;
      return;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(185,196,216,0.55)'; ctx.font = '500 22px monospace';
    ctx.fillText(kicker.toUpperCase(), 86, 128);
    ctx.fillStyle = '#f4f6fa'; ctx.font = '700 56px sans-serif';
    ctx.fillText(title, 86, 206);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(86, 248); ctx.lineTo(938, 248); ctx.stroke();

    let y = 308;
    ctx.fillStyle = 'rgba(218,224,238,0.85)'; ctx.font = '400 25px sans-serif';
    body.forEach((para) => {
      wrapLines(para, 845).forEach((l) => { if (y < 1120) { ctx.fillText(l, 86, y); y += 38; } });
      y += 22;
    });

    items.forEach((it, idx) => {
      if (y > 1065) return;
      ctx.fillStyle = '#f2f5fc'; ctx.font = '600 29px sans-serif';
      ctx.fillText(it.heading, 86, y); y += 34;
      if (it.sub) {
        ctx.fillStyle = 'rgba(176,188,212,0.72)'; ctx.font = '500 20px monospace';
        ctx.fillText(it.sub.slice(0, 62), 86, y); y += 32;
      }
      if (it.desc) {
        ctx.fillStyle = 'rgba(214,222,238,0.82)'; ctx.font = '400 23px sans-serif';
        wrapLines(it.desc, 845).slice(0, 3).forEach((dl) => { if (y < 1110) { ctx.fillText(dl, 86, y); y += 33; } });
      }
      if (idx < items.length - 1 && y < 1095) {
        y += 14;
        ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(86, y); ctx.lineTo(938, y); ctx.stroke();
        y += 42;
      }
    });

    ctx.fillStyle = 'rgba(180,190,210,0.45)'; ctx.font = '400 22px monospace'; ctx.textAlign = 'right';
    ctx.fillText(pageLabel, 938, 1188);
    tex.needsUpdate = true;
  };
  return { texture: tex, draw };
}

function createKeyboardTextures(THREE, maxAniso) {
  const w = 1024, h = 384;
  const albedo = document.createElement('canvas'); albedo.width = w; albedo.height = h;
  const ctx = albedo.getContext('2d');
  const bump = document.createElement('canvas'); bump.width = w; bump.height = h;
  const bctx = bump.getContext('2d');
  ctx.fillStyle = '#07080c'; ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#202020'; bctx.fillRect(0, 0, w, h);

  const rows = [
    [{ l: 'esc', w: 1.35 }, { l: 'F1', w: 1 }, { l: 'F2', w: 1 }, { l: 'F3', w: 1 }, { l: 'F4', w: 1 }, { l: 'F5', w: 1 }, { l: 'F6', w: 1 }, { l: 'F7', w: 1 }, { l: 'F8', w: 1 }, { l: 'F9', w: 1 }, { l: 'F10', w: 1 }, { l: 'F11', w: 1 }, { l: 'F12', w: 1 }, { l: '⏻', w: 1.15 }],
    [{ l: '`', w: 1 }, { l: '1', w: 1 }, { l: '2', w: 1 }, { l: '3', w: 1 }, { l: '4', w: 1 }, { l: '5', w: 1 }, { l: '6', w: 1 }, { l: '7', w: 1 }, { l: '8', w: 1 }, { l: '9', w: 1 }, { l: '0', w: 1 }, { l: '-', w: 1 }, { l: '=', w: 1 }, { l: 'delete', w: 1.5 }],
    [{ l: 'tab', w: 1.5 }, { l: 'Q', w: 1 }, { l: 'W', w: 1 }, { l: 'E', w: 1 }, { l: 'R', w: 1 }, { l: 'T', w: 1 }, { l: 'Y', w: 1 }, { l: 'U', w: 1 }, { l: 'I', w: 1 }, { l: 'O', w: 1 }, { l: 'P', w: 1 }, { l: '[', w: 1 }, { l: ']', w: 1 }, { l: '\\', w: 1 }],
    [{ l: 'caps', w: 1.75 }, { l: 'A', w: 1 }, { l: 'S', w: 1 }, { l: 'D', w: 1 }, { l: 'F', w: 1 }, { l: 'G', w: 1 }, { l: 'H', w: 1 }, { l: 'J', w: 1 }, { l: 'K', w: 1 }, { l: 'L', w: 1 }, { l: ';', w: 1 }, { l: "'", w: 1 }, { l: 'return', w: 1.75 }],
    [{ l: 'shift', w: 2.25 }, { l: 'Z', w: 1 }, { l: 'X', w: 1 }, { l: 'C', w: 1 }, { l: 'V', w: 1 }, { l: 'B', w: 1 }, { l: 'N', w: 1 }, { l: 'M', w: 1 }, { l: ',', w: 1 }, { l: '.', w: 1 }, { l: '/', w: 1 }, { l: 'shift', w: 2.25 }],
    [{ l: 'fn', w: 1 }, { l: 'ctrl', w: 1 }, { l: 'opt', w: 1 }, { l: 'cmd', w: 1.25 }, { l: '', w: 5.5 }, { l: 'cmd', w: 1.25 }, { l: 'opt', w: 1 }, { l: '◀', w: 0.85 }, { l: '▲▼', w: 0.85 }, { l: '▶', w: 0.8 }]
  ];

  const padX = 22, padY = 18, gap = 8;
  const usableW = w - padX * 2, usableH = h - padY * 2;
  const rowH = (usableH - gap * (rows.length - 1)) / rows.length;
  rows.forEach((row, rIdx) => {
    const totalUnits = row.reduce((s, k) => s + k.w, 0);
    const unitW = (usableW - gap * (row.length - 1)) / totalUnits;
    const y = padY + rIdx * (rowH + gap);
    const hThis = rIdx === 0 ? rowH * 0.78 : rowH;
    const yThis = rIdx === 0 ? y + rowH * 0.22 : y;
    let x = padX;
    row.forEach((key) => {
      const kw = key.w * unitW;
      ctx.beginPath(); ctx.roundRect(x, yThis, kw, hThis, 6);
      ctx.fillStyle = '#141720'; ctx.fill();
      ctx.strokeStyle = 'rgba(210,224,248,0.24)'; ctx.lineWidth = 1.2; ctx.stroke();
      bctx.beginPath(); bctx.roundRect(x + 2, yThis + 2, kw - 4, hThis - 4, 5);
      bctx.fillStyle = '#dcdcdc'; bctx.fill();
      if (key.l) {
        ctx.fillStyle = 'rgba(238,244,255,0.82)';
        ctx.font = key.l.length > 2 ? '500 13px monospace' : '500 16px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(key.l, x + kw / 2, yThis + hThis / 2 + 1);
      }
      x += kw + gap;
    });
  });

  const map = new THREE.CanvasTexture(albedo); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = maxAniso;
  const bumpMap = new THREE.CanvasTexture(bump); bumpMap.anisotropy = maxAniso;
  return { map, bumpMap };
}

// Fit image inside exact window frame with zero cropping (or cover if matching ratio)
function drawContainImage(ctx, url, x, y, w, h, onReady) {
  if (!url) return false;
  const cached = _imgCache.get(url);
  if (cached === 'error') return false;
  if (cached && cached.complete && cached.naturalWidth > 0) {
    const imgAspect = cached.naturalWidth / cached.naturalHeight;
    const boxAspect = w / h;
    // If ratios are close (e.g. 16:10 vs 16:10 or 16:9), fill cleanly without side bars; otherwise contain cleanly
    const useCover = Math.abs(imgAspect - boxAspect) < 0.16;
    const scale = useCover
      ? Math.max(w / cached.naturalWidth, h / cached.naturalHeight)
      : Math.min(w / cached.naturalWidth, h / cached.naturalHeight);
    const dw = cached.naturalWidth * scale;
    const dh = cached.naturalHeight * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = '#090b10';
    ctx.fillRect(x, y, w, h);
    ctx.drawImage(cached, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
    return true;
  }
  if (!cached) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { _imgCache.set(url, img); onReady?.(); };
    img.onerror = () => { _imgCache.set(url, 'error'); };
    _imgCache.set(url, img);
    img.src = url;
  }
  return false;
}

function createLiveLaptopScreen(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  let activeProject = null;
  let needsStaticRedraw = true;

  const drawModernBlackSilverWallpaper = () => {
    // Sleek modern obsidian-black & liquid-silver minimalist desktop wallpaper
    const bg = ctx.createLinearGradient(0, 0, 1024, 640);
    bg.addColorStop(0.0, '#07080c');
    bg.addColorStop(0.45, '#13161f');
    bg.addColorStop(0.75, '#0b0d14');
    bg.addColorStop(1.0, '#050608');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 640);

    // Subtle sculptural liquid-silver diagonal sheen arcs
    const glow1 = ctx.createRadialGradient(780, 130, 18, 760, 150, 420);
    glow1.addColorStop(0, 'rgba(232, 238, 248, 0.22)');
    glow1.addColorStop(0.45, 'rgba(176, 186, 206, 0.08)');
    glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, 1024, 640);

    const glow2 = ctx.createRadialGradient(210, 520, 16, 220, 520, 360);
    glow2.addColorStop(0, 'rgba(210, 220, 238, 0.14)');
    glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, 1024, 640);

    // Delicate brushed-silver sweeping geometric curves
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const grad = ctx.createLinearGradient(40, 580 - i * 40, 980, 60 + i * 35);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.42, `rgba(226, 232, 244, ${0.14 - i * 0.035})`);
      grad.addColorStop(0.62, `rgba(255, 255, 255, ${0.22 - i * 0.05})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = i === 0 ? 34 : (i === 1 ? 12 : 2);
      ctx.beginPath();
      ctx.moveTo(-40, 520 + i * 28);
      ctx.bezierCurveTo(280, 380 - i * 26, 620, 220 + i * 22, 1064, 96 + i * 32);
      ctx.stroke();
    }
    ctx.restore();

    // Minimalist top OS status bar
    ctx.fillStyle = 'rgba(10, 12, 18, 0.55)';
    ctx.fillRect(0, 0, 1024, 24);
    ctx.fillStyle = 'rgba(228, 234, 244, 0.72)';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ATELIER OS', 16, 16);
    ctx.textAlign = 'right';
    ctx.font = '400 11px monospace';
    ctx.fillStyle = 'rgba(200, 210, 228, 0.65)';
    ctx.fillText('100%  ·  CEBU', 1008, 16);

    // Subtle glass dock pill at bottom of desktop
    ctx.fillStyle = 'rgba(226, 232, 244, 0.08)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(382, 608, 260, 22, 11);
    ctx.fill();
    ctx.stroke();
    for (let d = 0; d < 5; d++) {
      ctx.fillStyle = d === 2 ? 'rgba(255,255,255,0.78)' : 'rgba(210,218,232,0.34)';
      ctx.beginPath();
      ctx.arc(440 + d * 36, 619, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawProjectScreenshot = (proj) => {
    // 1. Clean modern black & silver desktop wallpaper (shown ONLY when Projects section is opened!)
    drawModernBlackSilverWallpaper();

    // 2. Minimized ~75% browser window matching exact 16:10 landing page aspect ratio (768 x 480 viewport)
    const winW = 768;
    const barH = 26;
    const viewH = 480; // Exact 16:10 (matches 1440x900 landing page screenshots with ZERO cropping!)
    const winH = barH + viewH;
    const winX = Math.round((1024 - winW) / 2); // 128
    const winY = Math.round((640 - winH) / 2) - 4; // 62

    // Soft elevated desktop window shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#0c0e14';
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 10);
    ctx.fill();
    ctx.restore();

    // Clip entire window to rounded corners
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 10);
    ctx.clip();

    // Sleek dark-silver browser tab bar
    const barGrad = ctx.createLinearGradient(winX, winY, winX, winY + barH);
    barGrad.addColorStop(0, '#1c202c');
    barGrad.addColorStop(1, '#12151e');
    ctx.fillStyle = barGrad;
    ctx.fillRect(winX, winY, winW, barH);

    // Subtle monochrome window control dots
    [16, 30, 44].forEach((ox, idx) => {
      ctx.fillStyle = idx === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(winX + ox, winY + barH / 2, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Opened browser tab pill showing project name / URL
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(winX + 64, winY + 4, 210, 18, 5);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(238, 242, 250, 0.88)';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(String(proj.name || 'Preview').slice(0, 26), winX + 74, winY + 17);

    // Clean address bar text right-aligned
    const urlText = proj.liveUrl
      ? proj.liveUrl.replace(/^https?:\/\//, '')
      : (proj.repoUrl ? proj.repoUrl.replace(/^https?:\/\//, '') : `ricksmer.dev/${proj.id}`);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(180, 190, 210, 0.52)';
    ctx.font = '400 10px monospace';
    ctx.fillText(urlText.slice(0, 44), winX + winW - 14, winY + 17);

    // Subtle divider under titlebar
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(winX, winY + barH);
    ctx.lineTo(winX + winW, winY + barH);
    ctx.stroke();

    // Render full uncropped landing page inside the 768x480 window viewport
    const customCover = proj.coverImage || (Array.isArray(proj.images) && proj.images[0]) || '';
    const drewCover = drawContainImage(ctx, customCover, winX, winY + barH, winW, viewH, () => {
      if (activeProject && activeProject.id === proj.id) { needsStaticRedraw = true; drawProjectScreenshot(proj); }
    });

    if (!drewCover) {
      ctx.fillStyle = '#0d1018';
      ctx.fillRect(winX, winY + barH, winW, viewH);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f4f6fa';
      ctx.font = '700 32px sans-serif';
      ctx.fillText(proj.name || 'Project', winX + winW / 2, winY + barH + viewH / 2 - 8);
      ctx.fillStyle = 'rgba(180, 192, 214, 0.65)';
      ctx.font = '400 14px monospace';
      ctx.fillText(proj.kicker || 'LOADING PREVIEW…', winX + winW / 2, winY + barH + viewH / 2 + 24);
    }
    ctx.restore();

    // Crisp silver-chrome window rim border
    ctx.strokeStyle = 'rgba(226, 234, 248, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 10);
    ctx.stroke();

    tex.needsUpdate = true;
  };

  const render = (t) => {
    if (activeProject) {
      if (needsStaticRedraw) { drawProjectScreenshot(activeProject); needsStaticRedraw = false; }
      return;
    }
    const bg = ctx.createLinearGradient(0, 0, 1024, 640);
    bg.addColorStop(0, '#07080d'); bg.addColorStop(0.5, '#0e111b'); bg.addColorStop(1, '#06070a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 640);
    ctx.save();
    const ribGrad = ctx.createLinearGradient(80, 520, 940, 120);
    ribGrad.addColorStop(0, 'rgba(129,140,248,0.2)'); ribGrad.addColorStop(0.5, 'rgba(244,248,255,0.92)'); ribGrad.addColorStop(1, 'rgba(165,205,255,0.24)');
    ctx.strokeStyle = ribGrad; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(76, 510);
    ctx.bezierCurveTo(320, 230 + Math.sin(t * 0.9) * 32, 640, 450 + Math.cos(t * 0.8) * 32, 948, 136);
    ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.48)'; ctx.font = '500 18px monospace'; ctx.fillText('SELECTED WORKS', 54, 72);
    ctx.fillStyle = '#f4f5f7'; ctx.font = '700 80px sans-serif'; ctx.fillText('PROJECTS', 50, 174);
    tex.needsUpdate = true;
  };

  render(0);
  return { texture: tex, setProject: (p) => { activeProject = p || null; needsStaticRedraw = true; }, render };
}

function createCurvedPlaqueShape(THREE) {
  const s = new THREE.Shape();
  s.moveTo(-0.26, 0); s.lineTo(0.24, 0);
  s.bezierCurveTo(0.22, 0.28, 0.31, 0.52, 0.4, 0.66);
  s.bezierCurveTo(0.22, 0.74, 0.06, 0.96, -0.14, 0.96);
  s.bezierCurveTo(-0.34, 0.96, -0.4, 0.68, -0.34, 0.36);
  s.bezierCurveTo(-0.31, 0.18, -0.28, 0.08, -0.26, 0);
  return s;
}

function createDynamicPlaqueCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 1024;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const draw = (title = 'Honors & Awards', subtitle = 'DISTINCTIONS', year = '') => {
    ctx.clearRect(0, 0, 768, 1024);

    // Wrap title tightly inside the curved plaque bounds (max 450px wide)
    ctx.font = '700 46px sans-serif';
    const words = title.split(' ');
    const lines = []; let cur = '';
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 450) { if (cur) lines.push(cur); cur = w; } else cur = test;
    });
    if (cur) lines.push(cur);

    // Dynamic vertical composition so crest + year + title + divider ALWAYS fit cleanly!
    const cx = 352;
    const blockH = (year ? 48 : 0) + lines.length * 56 + 96;
    const titleTopY = Math.max(380, 520 - blockH / 2 + (year ? 48 : 0));
    const crestY = Math.max(210, titleTopY - (year ? 156 : 118));

    // Bright pure white + soft glow shadow so it NEVER blends into the dark glass
    ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
    ctx.shadowBlur = 10;

    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, crestY, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, crestY, 27, 0, Math.PI * 2); ctx.stroke();

    ctx.textAlign = 'center';
    if (year) {
      ctx.fillStyle = '#ffffff'; ctx.font = '700 28px monospace';
      ctx.fillText(year, cx, titleTopY - 46);
    }

    ctx.fillStyle = '#ffffff'; ctx.font = '700 46px sans-serif';
    lines.forEach((l, i) => ctx.fillText(l, cx, titleTopY + i * 56));

    const divY = titleTopY + (lines.length - 1) * 56 + 44;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - 120, divY); ctx.lineTo(cx + 120, divY); ctx.stroke();

    ctx.fillStyle = '#ffffff'; ctx.font = '600 22px monospace';
    ctx.fillText(subtitle.slice(0, 32), cx, divY + 46);
    ctx.shadowBlur = 0;
    tex.needsUpdate = true;
  };
  draw();
  return { texture: tex, draw };
}

function createGaeoFaceCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 416;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  const drawRoundedRect = (x, y, w, h, r) => {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  const render = (t = 0, mood = 'idle', lookX = 0, lookY = 0, focused = false) => {
    // Deep matte-glass OLED screen background
    const bg = ctx.createRadialGradient(256, 175, 24, 256, 208, 310);
    bg.addColorStop(0, '#101622');
    bg.addColorStop(0.55, '#070a10');
    bg.addColorStop(1, '#020306');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 416);

    // Subtle glass sheen arc near top
    const sheen = ctx.createLinearGradient(0, 0, 0, 140);
    sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 512, 130);

    // Top camera sensor pill (matching reference photo)
    ctx.fillStyle = '#040508';
    ctx.beginPath();
    ctx.arc(256, 36, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182436';
    ctx.beginPath();
    ctx.arc(256, 36, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(94, 240, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(253, 33, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Natural periodic blink (~every 4.2s)
    const blinkCycle = (t % 4.2);
    let blinkScale = 1;
    if (mood !== 'shield' && mood !== 'thinking') {
      if (blinkCycle > 4.02) {
        const bp = (blinkCycle - 4.02) / 0.18;
        blinkScale = Math.max(0.08, Math.abs(Math.cos(bp * Math.PI)));
      }
    }

    const ox = Math.max(-24, Math.min(24, lookX * 22));
    const oy = Math.max(-16, Math.min(16, -lookY * 14));
    const pulse = 0.94 + Math.sin(t * 3.1) * 0.06;

    const eyeColor = mood === 'shield' ? '#ffbe4f' : '#45f5ff';
    const glowColor = mood === 'shield' ? 'rgba(255, 178, 56, 0.65)' : 'rgba(69, 245, 255, 0.72)';

    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = focused ? 34 : 26;
    ctx.fillStyle = eyeColor;
    ctx.strokeStyle = eyeColor;

    const leftX = 176 + ox;
    const rightX = 336 + ox;
    const baseY = 222 + oy;

    if (mood === 'happy') {
      // Joyful curved glowing cyan ^ ^ eyes
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      [leftX, rightX].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, baseY + 18, 44, Math.PI * 1.14, Math.PI * 1.86);
        ctx.stroke();
      });
      // Cute tiny cyan cheek glows
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(90, 246, 255, 0.34)';
      ctx.beginPath(); ctx.ellipse(leftX - 42, baseY + 46, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(rightX + 42, baseY + 46, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
    } else if (mood === 'thinking') {
      // Focused narrow cyan eyes looking up + animated 3 thinking dots below
      const ey = baseY - 12;
      drawRoundedRect(leftX - 52, ey - 24, 104, 48, 20); ctx.fill();
      drawRoundedRect(rightX - 52, ey - 24, 104, 48, 20); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const bounce = Math.sin(t * 7.5 - i * 0.9) * 8;
        ctx.globalAlpha = 0.55 + Math.max(0, Math.sin(t * 7.5 - i * 0.9)) * 0.45;
        ctx.beginPath();
        ctx.arc(216 + i * 40, 326 + bounce, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (mood === 'shield') {
      // Security Shield Alert: focused slanted amber eyes + shield indicator bar
      ctx.save();
      ctx.translate(leftX, baseY - 6);
      ctx.rotate(0.14);
      drawRoundedRect(-52, -26, 104, 52, 16);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(rightX, baseY - 6);
      ctx.rotate(-0.14);
      drawRoundedRect(-52, -26, 104, 52, 16);
      ctx.fill();
      ctx.restore();

      ctx.shadowBlur = 12;
      ctx.font = '700 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd078';
      ctx.fillText('SHIELD ACTIVE', 256, 344);
    } else {
      // Classic EMO-style glowing cyan rounded-square eyes (matches reference!)
      const lw = 104 * pulse;
      const lh = 94 * blinkScale * pulse;
      const rw = 112 * pulse;
      const rh = 102 * blinkScale * pulse;

      // Subtle outer bloom fill
      drawRoundedRect(leftX - lw * 0.5, baseY - lh * 0.5 + 4, lw, lh, 28);
      ctx.fill();
      drawRoundedRect(rightX - rw * 0.5, baseY - rh * 0.5, rw, rh, 30);
      ctx.fill();

      // Inner bright core highlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(218, 254, 255, 0.52)';
      if (blinkScale > 0.3) {
        drawRoundedRect(leftX - lw * 0.36, baseY - lh * 0.34 + 4, lw * 0.72, lh * 0.52, 16);
        ctx.fill();
        drawRoundedRect(rightX - rw * 0.36, baseY - rh * 0.34, rw * 0.72, rh * 0.52, 18);
        ctx.fill();
      }
    }
    ctx.restore();

    // Minimal tiny GAEO telemetry line near bottom edge when focused
    if (focused) {
      ctx.fillStyle = mood === 'shield' ? 'rgba(255,190,79,0.52)' : 'rgba(69,245,255,0.44)';
      ctx.font = '600 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DEV-GAEO // OBSIDIAN ATELIER', 256, 392);
    }

    tex.needsUpdate = true;
  };

  render(0, 'idle', 0, 0, false);
  return { texture: tex, render };
}

function createPeerReviewNoteCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 768;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  const draw = (review = null, idx = 0, total = 0) => {
    // Warm architectural champagne-cream sticky note paper (matte, zero glare)
    const bg = ctx.createLinearGradient(0, 0, 768, 768);
    bg.addColorStop(0, '#eee7d5');
    bg.addColorStop(0.75, '#e5dcc6');
    bg.addColorStop(1, '#d8ceb5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 768);

    // Subtle darker adhesive top strip
    ctx.fillStyle = 'rgba(130, 114, 82, 0.16)';
    ctx.fillRect(0, 0, 768, 108);
    ctx.strokeStyle = 'rgba(20, 22, 30, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(42, 108);
    ctx.lineTo(726, 108);
    ctx.stroke();

    // Subtle ruled lines on lower paper
    ctx.strokeStyle = 'rgba(20, 22, 30, 0.055)';
    ctx.lineWidth = 1.5;
    for (let y = 178; y < 710; y += 52) {
      ctx.beginPath();
      ctx.moveTo(46, y);
      ctx.lineTo(722, y);
      ctx.stroke();
    }

    // Header label
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#5c4d32';
    ctx.font = '700 22px monospace';
    ctx.fillText('PEER REVIEWS', 48, 66);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(42, 36, 26, 0.62)';
    ctx.font = '600 20px monospace';
    ctx.fillText(total > 0 ? `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : 'OPEN NOTES', 720, 66);

    if (!review) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#141720';
      ctx.font = '700 54px sans-serif';
      ctx.fillText('Peer Notes', 48, 228);
      ctx.fillText('& Reviews', 48, 294);

      ctx.fillStyle = 'rgba(22, 26, 36, 0.72)';
      ctx.font = '400 28px sans-serif';
      const emptyLines = [
        'Endorsements and experiences',
        'shared by teammates, peers,',
        'and collaborators.',
        '',
        'Click to read approved notes',
        'or leave your own review.'
      ];
      emptyLines.forEach((line, i) => ctx.fillText(line, 48, 378 + i * 44));

      // Corner fold shadow accent
      ctx.fillStyle = 'rgba(20, 22, 30, 0.09)';
      ctx.beginPath();
      ctx.moveTo(676, 768);
      ctx.lineTo(768, 676);
      ctx.lineTo(768, 768);
      ctx.closePath();
      ctx.fill();
      tex.needsUpdate = true;
      return;
    }

    // Circular profile avatar (or crisp initials badge)
    const avX = 96, avY = 194, avR = 48;
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#1b1f2b';
    ctx.fill();
    ctx.clip();

    const drewAvatar = review.avatar_url
      ? drawCoverImage(ctx, review.avatar_url, avX - avR, avY - avR, avR * 2, avR * 2, () => draw(review, idx, total))
      : false;
    if (!drewAvatar) {
      const initials = String(review.reviewer_name || 'P')
        .split(/\s+/)
        .map((w) => w[0] || '')
        .join('')
        .slice(0, 2)
        .toUpperCase();
      ctx.fillStyle = '#f6d38b';
      ctx.font = '700 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials || 'PR', avX, avY + 2);
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(20, 24, 34, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.stroke();

    // Reviewer Name, Position & Organization
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#11141d';
    ctx.font = '700 34px sans-serif';
    ctx.fillText(String(review.reviewer_name || 'Peer Reviewer').slice(0, 26), 166, 186);

    const roleLine = [review.position, review.organization].filter(Boolean).join(' · ') || 'Peer & Collaborator';
    ctx.fillStyle = '#5c4d32';
    ctx.font = '600 21px monospace';
    ctx.fillText(roleLine.slice(0, 36), 166, 224);

    // Big subtle opening quote mark
    ctx.fillStyle = 'rgba(130, 110, 70, 0.28)';
    ctx.font = '700 84px serif';
    ctx.fillText('“', 44, 340);

    // Wrapped Review Body Text
    ctx.fillStyle = '#181c26';
    ctx.font = '400 28px sans-serif';
    const words = String(review.review_text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 648 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    lines.slice(0, 7).forEach((l, i) => {
      const out = i === 6 && lines.length > 7 ? `${l.slice(0, 38)}…` : l;
      ctx.fillText(out, 52, 362 + i * 46);
    });

    // Bottom subtle verified note stamp + corner fold
    ctx.fillStyle = 'rgba(40, 36, 28, 0.5)';
    ctx.font = '600 18px monospace';
    ctx.fillText('VERIFIED PEER ENDORSEMENT', 52, 718);

    ctx.fillStyle = 'rgba(20, 22, 30, 0.1)';
    ctx.beginPath();
    ctx.moveTo(676, 768);
    ctx.lineTo(768, 676);
    ctx.lineTo(768, 768);
    ctx.closePath();
    ctx.fill();

    tex.needsUpdate = true;
  };

  draw(null, 0, 0);
  return { texture: tex, draw };
}

function createDynamicFrameCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 960;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const draw = (item = null) => {
    const bg = ctx.createLinearGradient(0, 0, 768, 960);
    bg.addColorStop(0, '#0a0c12'); bg.addColorStop(0.5, '#191e2b'); bg.addColorStop(1, '#06070b');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 768, 960);

    const coverUrl = item ? (item.coverImage || (Array.isArray(item.images) && item.images[0]) || '') : '';
    const useContain = item?.imageOrientation === 'portrait' || item?.imageOrientation === 'square' || item?.aspect === 'portrait';
    const drew = useContain
      ? drawContainImage(ctx, coverUrl, 48, 36, 672, 728, () => draw(item))
      : drawCoverImage(ctx, coverUrl, 48, 48, 672, 700, () => draw(item));
    if (!drew) {
      const seed = item ? item.id.length * 17 : 0;
      for (let i = 0; i < 6; i++) {
        const r = 74 + i * 44;
        const g = ctx.createLinearGradient(120, 180, 640, 740);
        g.addColorStop(0, 'rgba(255,255,255,0.82)'); g.addColorStop(0.5, 'rgba(230,199,139,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0.68)');
        ctx.strokeStyle = g; ctx.lineWidth = i === 2 ? 14 : 3;
        ctx.beginPath(); ctx.ellipse(384, 430, r, r * (0.62 + ((seed + i) % 3) * 0.14), (seed + i) * 0.35, 0, Math.PI * 2); ctx.stroke();
      }
      const rad = ctx.createRadialGradient(340, 380, 12, 384, 430, 118);
      rad.addColorStop(0, '#ffffff'); rad.addColorStop(0.35, '#9aa5ba'); rad.addColorStop(0.75, '#1b202e'); rad.addColorStop(1, 'rgba(220,232,250,0.65)');
      ctx.fillStyle = rad; ctx.beginPath(); ctx.arc(384, 430, 115, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(230,199,139,0.4)'; ctx.lineWidth = 3; ctx.strokeRect(48, 48, 672, 700);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff'; ctx.font = '600 30px sans-serif';
    ctx.fillText(item ? item.title.slice(0, 26) : 'CHROMA SPECIMEN', 384, 818);
    ctx.fillStyle = 'rgba(230,199,139,0.82)'; ctx.font = '400 20px monospace';
    ctx.fillText(item ? item.tag : 'EXHIBITION ARCHIVE', 384, 862);
    tex.needsUpdate = true;
  };
  draw(null);
  return { texture: tex, draw };
}

function createOrbTopScreenCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const draw = (isActive = false) => {
    ctx.clearRect(0, 0, 512, 512);
    // Deep pitch-black Magic 8-Ball liquid aperture cavity (ZERO blue tint!)
    const bg = ctx.createRadialGradient(256, 240, 14, 256, 256, 256);
    bg.addColorStop(0, isActive ? '#121318' : '#0b0c10');
    bg.addColorStop(0.75, '#050608');
    bg.addColorStop(1, '#020203');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(256, 256, 254, 0, Math.PI * 2); ctx.fill();

    // Machined silver inner aperture ring
    ctx.strokeStyle = isActive ? 'rgba(226, 232, 240, 0.42)' : 'rgba(226, 232, 240, 0.14)';
    ctx.lineWidth = isActive ? 5 : 3;
    ctx.beginPath(); ctx.arc(256, 256, 236, 0, Math.PI * 2); ctx.stroke();

    // Floating Magic 8-Ball Silver-Obsidian Triangular Die (Pure Silver & Black — NO Blue!)
    const triPts = [
      [256, 94],
      [112, 352],
      [400, 352]
    ];
    ctx.save();
    if (isActive) {
      ctx.shadowColor = 'rgba(235, 240, 248, 0.34)';
      ctx.shadowBlur = 24;
    }
    const triGrad = ctx.createLinearGradient(140, 110, 370, 360);
    if (isActive) {
      triGrad.addColorStop(0, '#30343d');
      triGrad.addColorStop(0.5, '#1b1d24');
      triGrad.addColorStop(1, '#0f1015');
    } else {
      triGrad.addColorStop(0, '#1c1e24');
      triGrad.addColorStop(1, '#0c0d11');
    }
    ctx.fillStyle = triGrad;
    ctx.beginPath();
    ctx.moveTo(triPts[0][0], triPts[0][1]);
    ctx.lineTo(triPts[1][0], triPts[1][1]);
    ctx.lineTo(triPts[2][0], triPts[2][1]);
    ctx.closePath();
    ctx.fill();

    // Crisp silver beveled rim around the floating triangle
    ctx.strokeStyle = isActive ? 'rgba(241, 245, 249, 0.85)' : 'rgba(203, 213, 225, 0.28)';
    ctx.lineWidth = isActive ? 4.5 : 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    if (!isActive) {
      // Minimal silver envelope icon inside idle triangle
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
      ctx.lineWidth = 4.5;
      ctx.strokeRect(218, 246, 76, 52);
      ctx.beginPath(); ctx.moveTo(218, 248); ctx.lineTo(256, 276); ctx.lineTo(294, 248); ctx.stroke();
      tex.needsUpdate = true;
      return;
    }

    // Crisp silver-white message inside the floating triangle (Send an Email)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 30px sans-serif';
    ctx.fillText('SEND AN', 256, 244);
    ctx.fillText('EMAIL', 256, 282);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.9)';
    ctx.font = '700 18px monospace';
    ctx.fillText('CLICK ORB ↗', 256, 326);

    tex.needsUpdate = true;
  };
  draw(false);
  return { texture: tex, draw };
}

function createDynamicCertificateCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const draw = (cert = null) => {
    const bg = ctx.createLinearGradient(0, 0, 1024, 768);
    bg.addColorStop(0, '#0a0d13'); bg.addColorStop(0.5, '#121822'); bg.addColorStop(1, '#080a0f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 768);

    const coverUrl = cert ? (cert.coverImage || (Array.isArray(cert.images) && cert.images[0]) || '') : '';
    const drew = drawContainImage(ctx, coverUrl, 36, 36, 952, 696, () => draw(cert));
    if (drew) {
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.38)';
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, 952, 696);
      tex.needsUpdate = true;
      return;
    }

    // Subtle double architectural certificate frame
    ctx.strokeStyle = 'rgba(226, 236, 248, 0.28)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(38, 38, 948, 692);
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.42)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(54, 54, 916, 660);

    // Corner filigree ticks
    [[54, 54, 1, 1], [970, 54, -1, 1], [54, 714, 1, -1], [970, 714, -1, -1]].forEach(([x, y, sx, sy]) => {
      ctx.strokeStyle = 'rgba(244, 248, 255, 0.72)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + sy * 24); ctx.lineTo(x, y); ctx.lineTo(x + sx * 24, y);
      ctx.stroke();
    });

    // Emerald-silver verification seal crest
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(512, 162, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(512, 162, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(498, 162); ctx.lineTo(508, 172); ctx.lineTo(527, 151); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(110, 231, 183, 0.92)';
    ctx.font = '600 22px monospace';
    ctx.fillText(cert ? `${cert.year || '2026'}  ·  ${(cert.tag || 'CERTIFIED').toUpperCase()}` : 'VERIFIED CREDENTIALS', 512, 252);

    // Wrapped certificate title
    const title = cert ? (cert.title || 'Certification') : 'Certifications';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 46px sans-serif';
    const words = title.split(' ');
    const lines = []; let cur = '';
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 760) { if (cur) lines.push(cur); cur = w; } else cur = test;
    });
    if (cur) lines.push(cur);
    const titleStartY = lines.length > 1 ? 336 : 362;
    lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 512, titleStartY + i * 58));

    // Divider line
    const divY = titleStartY + Math.min(lines.length, 3) * 58 + 26;
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(332, divY); ctx.lineTo(692, divY); ctx.stroke();

    // Issuer / Meta line
    ctx.fillStyle = 'rgba(226, 234, 248, 0.82)';
    ctx.font = '500 24px sans-serif';
    ctx.fillText(cert ? (cert.issuer || cert.meta || 'Credential Archive').slice(0, 56) : 'Technical Benchmarks & Official Accreditations', 512, divY + 52);

    // Recipient signature strip
    ctx.fillStyle = 'rgba(180, 194, 218, 0.56)';
    ctx.font = '500 18px monospace';
    ctx.fillText('AWARDED TO RICKSMER F. CABATINGAN', 512, 668);

    tex.needsUpdate = true;
  };
  draw(null);
  return { texture: tex, draw };
}

function createDrawerLogoCardTexture(THREE, maxAniso, card) {
  const c = document.createElement('canvas'); c.width = 384; c.height = 300;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const paintBase = (img = null) => {
    const g = ctx.createLinearGradient(0, 0, 384, 300);
    g.addColorStop(0, '#131620'); g.addColorStop(1, '#090b10');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 384, 300);
    ctx.strokeStyle = 'rgba(240,245,255,0.34)'; ctx.lineWidth = 4; ctx.strokeRect(12, 12, 360, 276);
    if (img) ctx.drawImage(img, 144, 54, 96, 96);
    else {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(192, 102, 42, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 34px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(card.name.slice(0, 2).toUpperCase(), 192, 114);
    }
    ctx.fillStyle = '#f4f6fa'; ctx.font = '600 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(card.name, 192, 232);
    tex.needsUpdate = true;
  };
  paintBase(null);
  const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => paintBase(img);
  img.src = `https://cdn.simpleicons.org/${card.slug}/ffffff`;
  return tex;
}

function createCreativeSlideTexture(THREE, maxAniso, item, idx) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 512;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const paint = () => {
    const g = ctx.createLinearGradient(0, 0, 768, 512);
    g.addColorStop(0, '#0a0c16'); g.addColorStop(0.5, '#1d2238'); g.addColorStop(1, '#080910');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 768, 512);
    const drew = drawCoverImage(ctx, item.coverImage || '', 22, 22, 724, 336, paint);
    if (!drew) {
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i === 1 ? 'rgba(255,255,255,0.92)' : 'rgba(196,181,253,0.4)';
        ctx.lineWidth = i === 1 ? 6 : 2;
        ctx.beginPath(); ctx.ellipse(384, 196, 90 + i * 38, 58 + i * 22, (idx + i) * 0.45, 0, Math.PI * 2); ctx.stroke();
      }
    } else {
      const fade = ctx.createLinearGradient(0, 240, 0, 360);
      fade.addColorStop(0, 'rgba(10,12,22,0)'); fade.addColorStop(1, 'rgba(10,12,22,0.85)');
      ctx.fillStyle = fade; ctx.fillRect(22, 240, 724, 120);
    }
    ctx.strokeStyle = 'rgba(220,210,255,0.65)'; ctx.lineWidth = 4; ctx.strokeRect(18, 18, 732, 476);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(216,204,255,0.78)'; ctx.font = '500 20px monospace'; ctx.fillText(item.category || '', 384, 392);
    ctx.fillStyle = '#ffffff'; ctx.font = '600 40px sans-serif'; ctx.fillText((item.title || '').slice(0, 28), 384, 448);
    tex.needsUpdate = true;
  };
  paint();
  return tex;
}

function createClipboardPageCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1280;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const draw = (exp, index, total) => {
    if (!exp) return;
    ctx.fillStyle = '#14161e'; ctx.fillRect(0, 0, 1024, 1280);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.strokeRect(48, 48, 928, 1184);

    const pg = ctx.createLinearGradient(88, 112, 936, 520);
    pg.addColorStop(0, '#0b0d14'); pg.addColorStop(0.5, '#1a242b'); pg.addColorStop(1, '#090b10');
    ctx.fillStyle = pg; ctx.fillRect(88, 112, 848, 410);
    const drew = drawCoverImage(ctx, exp.coverImage || (Array.isArray(exp.images) && exp.images[0]) || '', 90, 114, 844, 406, () => draw(exp, index, total));
    if (!drew) {
      ctx.strokeStyle = 'rgba(240,246,255,0.65)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(512, 316, 98 + index * 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.font = '600 42px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText((exp.org || '').split(' ')[0], 512, 330);
    }
    ctx.strokeStyle = 'rgba(125,211,200,0.34)'; ctx.strokeRect(88, 112, 848, 410);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(125,211,200,0.78)'; ctx.font = '500 24px monospace';
    ctx.fillText(`${exp.period}  ·  PAGE ${index + 1} OF ${total}`, 88, 594);
    ctx.fillStyle = '#f4f6fa'; ctx.font = '700 46px sans-serif';
    ctx.fillText(exp.org.slice(0, 32), 88, 670);
    ctx.fillStyle = 'rgba(206,216,236,0.85)'; ctx.font = '500 28px monospace';
    ctx.fillText(exp.role, 88, 724);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(88, 764); ctx.lineTo(936, 764); ctx.stroke();

    ctx.fillStyle = 'rgba(215,222,236,0.82)'; ctx.font = '400 26px sans-serif';
    const text = (exp.body && exp.body[0]) || '';
    let line = '', y = 826;
    text.split(' ').forEach((w) => {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 840) { ctx.fillText(line, 88, y); y += 40; line = w; } else line = test;
    });
    if (line) ctx.fillText(line, 88, y);
    tex.needsUpdate = true;
  };
  return { texture: tex, draw };
}

function createStickyNoteTexture(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#dde2ec'); g.addColorStop(1, '#bcc4d4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(0, 0, 512, 68);
  ctx.fillStyle = '#0d0f16'; ctx.font = '700 58px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Experience', 256, 268);
  ctx.fillStyle = 'rgba(13,15,22,0.58)'; ctx.font = '500 22px monospace';
  ctx.fillText('CLICK TO OPEN', 256, 336);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  return tex;
}

// Top Identity Card: ONLY "Ricksmer Cabatingan" boldly covering the whole card!
function createTopNameCardTexture(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#0f1118'); bg.addColorStop(1, '#181c28');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 640);
  ctx.strokeStyle = 'rgba(235,242,255,0.34)'; ctx.lineWidth = 3; ctx.strokeRect(28, 28, 968, 584);

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tg = ctx.createLinearGradient(120, 180, 900, 480);
  tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#93c5fd');
  ctx.fillStyle = tg;
  ctx.font = '700 112px sans-serif';
  ctx.fillText('RICKSMER', 512, 265);
  ctx.font = '700 94px sans-serif';
  ctx.fillText('CABATINGAN', 512, 392);

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  return tex;
}

function createIdentityCardTexture(THREE, maxAniso, heading, sub, bodyLines = []) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#0f1118'); bg.addColorStop(1, '#171a26');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 640);
  ctx.strokeStyle = 'rgba(235,242,255,0.28)'; ctx.lineWidth = 3; ctx.strokeRect(28, 28, 968, 584);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(147,197,253,0.78)'; ctx.font = '500 24px monospace'; ctx.fillText(sub.toUpperCase(), 68, 108);
  ctx.fillStyle = '#f5f7fb'; ctx.font = '700 54px sans-serif'; ctx.fillText(heading, 68, 194);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(68, 238); ctx.lineTo(956, 238); ctx.stroke();
  ctx.fillStyle = 'rgba(218,224,238,0.86)'; ctx.font = '400 26px monospace';
  bodyLines.forEach((l, i) => ctx.fillText(String(l || '').slice(0, 46), 68, 312 + i * 56));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  return tex;
}

// ============================================================================
// Main 3D Scene Controller
// ============================================================================

export function initAtelierScene({
  hostEl,
  pinsLayerEl,
  orbPromptEl,
  portfolioData,
  sceneLayout = null,
  initialTheme = 'dark',
  mode = 'render', // 'render' | 'model'
  onSelectRoom,
  onHoverChange,
  onCardSwap,
  onCreativeIndexChange,
  onModelSelect,
  onLayoutChange,
  onSafeClick,
  onThemeChange,
  onReady
}) {
  const THREE = window.THREE;
  if (!THREE || !hostEl) { onReady?.(); return null; }

  const isModelMode = mode === 'model';
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  let lastPointerIsTouch = isTouchDevice;
  const reducedMotion = !isModelMode && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    onReady?.();
    return {
      pause: () => {}, resume: () => {}, focusRoom: (id) => onSelectRoom?.(id),
      resetCamera: () => {}, setExternalHover: () => {}, previewProject: () => {},
      previewAchievement: () => {}, setBookSpread: () => {}, setClipboardPage: () => {},
      swapIdentityCard: () => {}, setCreativeSlide: () => {}, applySceneLayout: () => {},
      updatePortfolioData: () => {}, getCameraSnapshot: () => null, setCameraSnapshot: () => {},
      selectModelObject: () => {}, resize: () => {}, destroy: () => {}
    };
  }

  let liveData = portfolioData;
  let liveLayout = sceneLayout ? JSON.parse(JSON.stringify(sceneLayout)) : null;

  const overviewCamPos = { ...DEFAULT_CAMERA_POS };
  const overviewCamTarget = { ...DEFAULT_CAMERA_TARGET };

  const renderer = new THREE.WebGLRenderer({
    antialias: !isTouchDevice || isModelMode,
    alpha: true,
    powerPreference: 'high-performance'
  });
  // Smart GPU-tier detection so integrated Windows laptop GPUs & software renderers start silky smooth!
  let gpuRendererStr = '';
  try {
    const glCtx = renderer.getContext();
    const dbg = glCtx?.getExtension('WEBGL_debug_renderer_info');
    if (dbg) gpuRendererStr = String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
  } catch {}
  const isSoftwareGpu = /swiftshader|llvmpipe|software|microsoft basic render/i.test(gpuRendererStr);
  const isIntegratedLaptopGpu = !isTouchDevice && /intel\(r\)\s*(uhd|hd|iris)|radeon\(tm\)\s*graphics|vega\s*[3678]/i.test(gpuRendererStr);
  const nativeDpr = window.devicePixelRatio || 1;
  const maxDpr = isSoftwareGpu ? 0.75 : (isIntegratedLaptopGpu ? Math.min(nativeDpr, 1.0) : Math.min(nativeDpr, isTouchDevice ? 1.15 : 1.25));
  let currentDpr = maxDpr;
  let ecoPerfMode = isSoftwareGpu || isIntegratedLaptopGpu;

  renderer.setPixelRatio(currentDpr);
  renderer.setSize(Math.max(hostEl.clientWidth, 1), Math.max(hostEl.clientHeight, 1));
  renderer.domElement.style.touchAction = 'none';
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = isModelMode ? 1.05 : 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isModelMode && !isSoftwareGpu;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  hostEl.appendChild(renderer.domElement);

  const maxAniso = isTouchDevice ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : renderer.capabilities.getMaxAnisotropy();
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(isModelMode ? 0x090c14 : 0x050608, isModelMode ? 0.022 : 0.036);
  const envRT = createStudioEnvMap(THREE, renderer);
  if (!isModelMode) scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(36, Math.max(hostEl.clientWidth, 1) / Math.max(hostEl.clientHeight, 1), 0.1, 60);
  camera.position.set(overviewCamPos.x, overviewCamPos.y, overviewCamPos.z);
  scene.add(camera);
  const lookTarget = new THREE.Vector3(overviewCamTarget.x, overviewCamTarget.y, overviewCamTarget.z);
  camera.lookAt(lookTarget);

  // =========================================================================
  // First-Person POV Right Arm/Hand (World-Space Handle Contact!) + Floor Shadow
  // =========================================================================
  const createPovTransitionRig = () => {
    const S = 2.45; // Matches Dev Atelier world scale (desk height = 2.92 units)
    const rigRoot = new THREE.Group();
    rigRoot.visible = false;
    camera.add(rigRoot);

    const matSleeve = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.78, metalness: 0.08 });
    const matCuff = new THREE.MeshStandardMaterial({ color: 0xe6e2d8, roughness: 0.72, metalness: 0.02 });
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xd8b49a, roughness: 0.62, metalness: 0.02 });

    // Continuous anatomical forearm bridge: wrist ball + skin wrist + shirt cuff + sleeve share ONE seamless axis!
    const armBridge = new THREE.Group();
    rigRoot.add(armBridge);
    const wristBall = new THREE.Mesh(new THREE.SphereGeometry(0.027 * S, 14, 12), matSkin);
    armBridge.add(wristBall);
    const wristGeo = new THREE.CylinderGeometry(0.027 * S, 0.031 * S, 0.048 * S, 16);
    wristGeo.rotateX(Math.PI / 2);
    const wristMesh = new THREE.Mesh(wristGeo, matSkin);
    wristMesh.position.z = 0.024 * S;
    armBridge.add(wristMesh);
    const cuffGeo = new THREE.CylinderGeometry(0.035 * S, 0.039 * S, 0.036 * S, 18);
    cuffGeo.rotateX(Math.PI / 2);
    const cuffMesh = new THREE.Mesh(cuffGeo, matCuff);
    cuffMesh.position.z = 0.060 * S;
    armBridge.add(cuffMesh);
    const sleeveGeo = new THREE.CylinderGeometry(0.040 * S, 0.054 * S, 1.0, 18);
    sleeveGeo.rotateX(Math.PI / 2);
    sleeveGeo.translate(0, 0, 0.5);
    const sleeveMesh = new THREE.Mesh(sleeveGeo, matSleeve);
    sleeveMesh.position.z = 0.076 * S;
    armBridge.add(sleeveMesh);

    // Sculpted natural hand anchored directly at the wrist ball joint (ZERO wrist/sleeve separation!)
    const handGroup = new THREE.Group();
    rigRoot.add(handGroup);

    const handPivot = new THREE.Group();
    handGroup.add(handPivot);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.068 * S, 0.021 * S, 0.074 * S), matSkin);
    palm.position.set(0, 0, -0.036 * S); handPivot.add(palm);
    const palmBack = new THREE.Mesh(new THREE.SphereGeometry(0.034 * S, 14, 10), matSkin);
    palmBack.scale.set(1.04, 0.34, 1.08);
    palmBack.position.set(0, 0.004 * S, -0.036 * S); handPivot.add(palmBack);

    const fingerSpecs = [
      { x: -0.024 * S, len: 0.054 * S, r: 0.0078 * S },
      { x: -0.008 * S, len: 0.060 * S, r: 0.0082 * S },
      { x: 0.008 * S, len: 0.056 * S, r: 0.0078 * S },
      { x: 0.024 * S, len: 0.045 * S, r: 0.0068 * S }
    ];
    const fingerPivots = fingerSpecs.map((f) => {
      const base = new THREE.Group();
      base.position.set(f.x, 0, -0.072 * S); handPivot.add(base);
      const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(f.r * 0.88, f.r, f.len * 0.56, 10), matSkin);
      seg1.rotation.x = Math.PI / 2; seg1.position.z = -f.len * 0.28; base.add(seg1);
      const tipPivot = new THREE.Group(); tipPivot.position.z = -f.len * 0.55; base.add(tipPivot);
      const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(f.r * 0.66, f.r * 0.86, f.len * 0.48, 10), matSkin);
      seg2.rotation.x = Math.PI / 2; seg2.position.z = -f.len * 0.24; tipPivot.add(seg2);
      return { base, tipPivot };
    });

    const thumbBase = new THREE.Group();
    thumbBase.position.set(-0.037 * S, -0.004 * S, -0.032 * S);
    thumbBase.rotation.set(0.16, 0.50, -0.14);
    handPivot.add(thumbBase);
    const thumbMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.0074 * S, 0.009 * S, 0.048 * S, 10), matSkin);
    thumbMesh.rotation.x = Math.PI / 2; thumbMesh.position.z = -0.024 * S; thumbBase.add(thumbMesh);

    const handFill = new THREE.PointLight(0xdce6f8, 1.4, 4.5, 1.8);
    handFill.position.set(-0.22 * S, 0.25 * S, -0.18 * S);
    handGroup.add(handFill);

    // Feathered projected humanoid floor shadow (follows camera along the floor!)
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 512;
    const sctx = sc.getContext('2d');
    sctx.filter = 'blur(18px)';
    sctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    sctx.beginPath(); sctx.arc(256, 118, 42, 0, Math.PI * 2); sctx.fill();
    sctx.beginPath(); sctx.ellipse(256, 265, 96, 128, 0, 0, Math.PI * 2); sctx.fill();
    sctx.beginPath(); sctx.ellipse(144, 295, 28, 86, 0.14, 0, Math.PI * 2); sctx.fill();
    sctx.beginPath(); sctx.ellipse(368, 295, 28, 86, -0.14, 0, Math.PI * 2); sctx.fill();
    sctx.filter = 'none';
    const shadowTex = new THREE.CanvasTexture(sc);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false });
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.4), shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -2.905, 0);
    shadowMesh.visible = false;
    scene.add(shadowMesh);

    const shoulderLocal = new THREE.Vector3(0.36 * S, -0.44 * S, 0.18 * S);
    const zAxis = new THREE.Vector3(0, 0, 1);
    const tmpDir = new THREE.Vector3();
    const tmpHandleW = new THREE.Vector3();
    const tmpBackW = new THREE.Vector3();
    const tmpHandleL = new THREE.Vector3();
    const tmpCurL = new THREE.Vector3();

    const setCurl = (c) => {
      fingerPivots.forEach(({ base, tipPivot }, idx) => {
        const k = 0.85 + idx * 0.08;
        base.rotation.x = -c * 0.78 * k;
        tipPivot.rotation.x = -c * 0.90 * k;
      });
      thumbBase.rotation.y = 0.52 - c * 0.30;
    };

    const placeHand = (localPos, rx, ry, rz, curl) => {
      // Keep wrist safely in front of near clip plane & naturally aligned with forearm axis!
      const clampedX = Math.max(-0.18 * S, Math.min(0.46 * S, localPos.x));
      const clampedY = Math.max(-0.48 * S, Math.min(0.14 * S, localPos.y));
      const clampedZ = Math.min(-0.34 * S, Math.max(-0.88 * S, localPos.z));
      armBridge.position.set(clampedX, clampedY, clampedZ);
      tmpDir.copy(shoulderLocal).sub(armBridge.position);
      const len = Math.max(0.32 * S, tmpDir.length());
      tmpDir.normalize();
      armBridge.quaternion.setFromUnitVectors(zAxis, tmpDir);
      sleeveMesh.scale.set(1, 1, Math.max(0.22 * S, len - 0.072 * S));
      handGroup.position.set(clampedX, clampedY, clampedZ);
      handGroup.quaternion.copy(armBridge.quaternion);
      handPivot.rotation.set(rx, ry, rz);
      setCurl(curl);
    };

    const placeHandWithHandle = (idleLocalPos, handleObj, gripWeight, rx, ry, rz, curl) => {
      if (gripWeight > 0.001 && handleObj) {
        camera.updateMatrixWorld(true);
        handleObj.updateWorldMatrix(true, false);
        handleObj.getWorldPosition(tmpHandleW);
        // Offset cleanly toward the camera by 0.24 units so palm & fingers wrap the handle WITHOUT clipping the door!
        tmpBackW.copy(camera.position).sub(tmpHandleW).normalize().multiplyScalar(0.24);
        tmpHandleW.add(tmpBackW);
        tmpHandleL.copy(tmpHandleW);
        camera.worldToLocal(tmpHandleL);
        tmpCurL.copy(idleLocalPos).lerp(tmpHandleL, gripWeight);
        // Aim hand forward along the reach vector from shoulder -> handle
        placeHand(tmpCurL, rx, ry, rz, curl);
      } else {
        placeHand(idleLocalPos, rx, ry, rz, curl);
      }
    };

    const updateShadow = (px, pz, lookX, lookZ, sway = 0) => {
      const heading = Math.atan2(lookX - px, lookZ - pz);
      shadowMesh.position.set(px + Math.sin(heading) * 1.15, -2.905, pz + Math.cos(heading) * 1.15);
      shadowMesh.rotation.z = -heading + Math.PI + sway * 0.05;
    };

    return { rigRoot, shadowMesh, shadowMat, placeHand, placeHandWithHandle, updateShadow, S };
  };
  const povRig = createPovTransitionRig();

  // Model Mode Architectural Coordinate Grids
  let modelSelectionBox = null;
  if (isModelMode) {
    const floorGrid = new THREE.GridHelper(24, 48, 0x38bdf8, 0x1e293b);
    floorGrid.position.y = -2.91;
    floorGrid.material.opacity = 0.28;
    floorGrid.material.transparent = true;
    scene.add(floorGrid);

    const deskGrid = new THREE.GridHelper(8.2, 32, 0x7dd3fc, 0x334155);
    deskGrid.position.set(0, 0.004, 0);
    deskGrid.scale.set(1, 1, 4.2 / 8.2);
    deskGrid.material.opacity = 0.42;
    deskGrid.material.transparent = true;
    scene.add(deskGrid);
  }

  // Centered Dramatic Architectural Lighting
  // Dark Mode  = Desk Lamp ON (warm glowing tube + soft downward desk beam + lampSpot lighting the desk) & Room Ceiling Light OFF
  // Light Mode = Desk Lamp OFF (dark unlit diffuser, zero lamp beam/spot) & Room Ceiling Light ON from the top of the room!
  const ambient = new THREE.AmbientLight(0x131724, 0.65); scene.add(ambient);
  const lampSpot = new THREE.SpotLight(0xfff5e8, 26, 18, Math.PI / 2.7, 0.58, 1.3);
  lampSpot.position.set(0.0, 3.08, -0.82); lampSpot.target.position.set(0.0, 0.0, 0.15);
  lampSpot.castShadow = true; lampSpot.shadow.mapSize.width = 512; lampSpot.shadow.mapSize.height = 512;
  lampSpot.shadow.bias = -0.0008; lampSpot.shadow.radius = 3.5;
  scene.add(lampSpot); scene.add(lampSpot.target);

  // Room Ceiling Light from the TOP of the room (OFF in Dark Mode, clean neutral gallery white in Light Mode)
  const ceilingHemi = new THREE.HemisphereLight(0xffffff, 0xc2c5cc, 0);
  scene.add(ceilingHemi);

  const overheadSpot = new THREE.SpotLight(0xfbfbfd, 0, 36, Math.PI / 1.9, 0.80, 1.22);
  overheadSpot.position.set(0.0, 7.2, -0.2);
  overheadSpot.target.position.set(0.0, 0.0, 0.0);
  scene.add(overheadSpot); scene.add(overheadSpot.target);

  const overheadBounce = new THREE.PointLight(0xf4f5f8, 0, 18, 1.38);
  overheadBounce.position.set(0.0, 1.05, 0.35);
  scene.add(overheadBounce);

  const sweepLight = new THREE.PointLight(0xb8d4ff, 2.6, 12, 1.6);
  sweepLight.position.set(0, 2.4, 2.2); scene.add(sweepLight);

  const rimDir = new THREE.DirectionalLight(0xc7d2fe, 1.15);
  rimDir.position.set(0.0, 3.4, -4.5); scene.add(rimDir);

  // Depth-Respecting WebGL Isolation Veil (used on hover AND when darkening Pen backdrop!)
  const veilScene = new THREE.Scene();
  const veilCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veilMat = new THREE.MeshBasicMaterial({ color: 0x040509, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  veilScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veilMat));

  ambient.layers.enable(1); lampSpot.layers.enable(1); ceilingHemi.layers.enable(1); overheadSpot.layers.enable(1); overheadBounce.layers.enable(1); sweepLight.layers.enable(1); rimDir.layers.enable(1);
  const setGroupLayer = (group, layer) => {
    group.traverse((child) => { if (child.isMesh || child.isLineSegments || child.isSprite) child.layers.set(layer); });
  };

  // Shared PBR Materials (Dark + Light Mode texture pair for instant smooth switching)
  const brushedBump = createBrushedMetalBump(THREE);
  const slateTexDark = createCheckeredSlateTextures(THREE, maxAniso, false);
  const slateTexLight = createCheckeredSlateTextures(THREE, maxAniso, true);
  const tiledFloorDark = createTiledFloorTexture(THREE, maxAniso, false);
  const tiledFloorLight = createTiledFloorTexture(THREE, maxAniso, true);

  const matDeskSlate = new THREE.MeshStandardMaterial({ map: slateTexDark.map, bumpMap: slateTexDark.bumpMap, bumpScale: 0.007, roughness: 0.5, metalness: 0.2 });
  const matAnodizedBlack = new THREE.MeshStandardMaterial({ color: 0x0f1118, bumpMap: brushedBump, bumpScale: 0.003, roughness: 0.34, metalness: 0.72, envMapIntensity: 1.25 });
  const matMatteObsidian = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.72, metalness: 0.12 });
  const matLiquidChrome = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.04, metalness: 1.0, envMapIntensity: 1.85 });
  const matBrushedTitanium = new THREE.MeshStandardMaterial({ color: 0xbac4d4, bumpMap: brushedBump, bumpScale: 0.004, roughness: 0.24, metalness: 0.94, envMapIntensity: 1.45 });
  const matSmokedCrystal = new THREE.MeshPhysicalMaterial({ color: 0x0d1220, roughness: 0.05, metalness: 0.28, transparent: true, opacity: 0.76, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.9 });

  const enableShadows = (obj) => {
    obj.traverse((child) => { if (child.isMesh && !child.userData.isOutline) { child.castShadow = true; child.receiveShadow = true; } });
  };

  const attachTrueSilhouetteOutline = (group) => {
    const outlineMat = new THREE.MeshBasicMaterial({ color: 0xeef4ff, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false });
    const toClone = [];
    group.traverse((child) => {
      if (child.isMesh && child.material && child.material.visible !== false && !child.userData.skipOutline) toClone.push(child);
    });
    toClone.forEach((mesh) => {
      const shell = new THREE.Mesh(mesh.geometry, outlineMat);
      shell.scale.set(1.045, 1.045, 1.045);
      shell.userData.isOutline = true;
      mesh.add(shell);
    });
    return outlineMat;
  };

  // =========================================================================
  // 0. Thick Architectural Desk (Expanded Front & Right Margin for Peer Reviews Pad), Floor & Door Room
  // =========================================================================
  const deskGroup = new THREE.Group(); scene.add(deskGroup);
  const deskSlab = new THREE.Mesh(new THREE.BoxGeometry(8.64, 0.26, 4.48), matDeskSlate);
  deskSlab.position.set(0.14, -0.13, 0.14); deskSlab.receiveShadow = true; deskGroup.add(deskSlab);
  const frontBevel = new THREE.Mesh(new THREE.BoxGeometry(8.66, 0.026, 0.03), matBrushedTitanium);
  frontBevel.position.set(0.14, -0.014, 2.385); deskGroup.add(frontBevel);

  const leftApron = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.58, 3.92), matMatteObsidian); leftApron.position.set(-2.82, -0.55, 0.04); deskGroup.add(leftApron);
  const rightApron = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.58, 3.92), matMatteObsidian); rightApron.position.set(2.98, -0.55, 0.04); deskGroup.add(rightApron);
  const backApron = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.58, 2.1), matMatteObsidian); backApron.position.set(0, -0.55, -0.84); deskGroup.add(backApron);

  [[-3.72, -1.78, 1.88], [3.96, -1.78, 1.88], [-3.72, -1.78, -1.66], [3.96, -1.78, -1.66]].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.056, 2.32, 20), matAnodizedBlack);
    leg.position.set(lx, ly, lz); leg.rotation.z = lx > 0 ? 0.04 : -0.04; leg.rotation.x = lz > 0 ? -0.03 : 0.03; deskGroup.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.056, 0.16, 20), matBrushedTitanium);
    foot.position.set(lx + (lx > 0 ? 0.045 : -0.045), ly - 1.1, lz + (lz > 0 ? 0.034 : -0.034)); deskGroup.add(foot);
  });
  const stretcher = new THREE.Mesh(new THREE.BoxGeometry(7.68, 0.065, 0.065), matAnodizedBlack);
  stretcher.position.set(0.12, -2.28, -1.66); deskGroup.add(stretcher);

  // Plain architectural tiled studio floor
  const matStudioFloor = new THREE.MeshStandardMaterial({ map: tiledFloorDark, roughness: 0.72, metalness: 0.12 });
  const studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), matStudioFloor);
  studioFloor.rotation.x = -Math.PI / 2; studioFloor.position.y = -2.92; studioFloor.receiveShadow = true; scene.add(studioFloor);

  // Minimalist Room Wall + Subtle Flush Architectural Door Directly Behind Desk
  const wallGroup = new THREE.Group(); wallGroup.position.set(0, 1.2, -4.6); scene.add(wallGroup);
  const matWall = new THREE.MeshStandardMaterial({ color: 0x07080d, roughness: 0.88, metalness: 0.05 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 10), matWall);
  wallGroup.add(backWall);

  // Subtle recessed baseboard molding
  const matBaseboard = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.72, metalness: 0.12 });
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(26, 0.16, 0.06), matBaseboard);
  baseboard.position.set(0, -4.04, 0.03); wallGroup.add(baseboard);

  // Subtle flush door directly behind center of desk (blends into wall with fine shadow-gap; swings open into Creative Studio!)
  const matDoorGap = new THREE.MeshBasicMaterial({ color: 0x020204 });
  const doorShadowGap = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 5.14), matDoorGap);
  doorShadowGap.position.set(0, -1.55, 0.015); wallGroup.add(doorShadowGap);

  // Real 3D Sunlit Creative Studio Vestibule hidden behind the back door (revealed when walking into Creative Studio!)
  const portalVestibule = new THREE.Group();
  portalVestibule.position.set(0, -1.55, 0.018);
  portalVestibule.visible = false;
  wallGroup.add(portalVestibule);

  const vLinenMat = new THREE.MeshStandardMaterial({ color: 0xefe9de, emissive: 0xf6efe2, emissiveIntensity: 0.42, roughness: 0.88 });
  const vOakMat = new THREE.MeshStandardMaterial({ color: 0xd6b489, emissive: 0xb89364, emissiveIntensity: 0.25, roughness: 0.65 });
  const vDepth = 3.2;
  const vFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.4, vDepth), vOakMat);
  vFloor.rotation.x = -Math.PI / 2; vFloor.position.set(0, -2.52, -vDepth / 2); portalVestibule.add(vFloor);
  const vCeil = new THREE.Mesh(new THREE.PlaneGeometry(2.4, vDepth), vLinenMat);
  vCeil.rotation.x = Math.PI / 2; vCeil.position.set(0, 2.52, -vDepth / 2); portalVestibule.add(vCeil);
  const vLeft = new THREE.Mesh(new THREE.PlaneGeometry(vDepth, 5.08), vLinenMat);
  vLeft.rotation.y = Math.PI / 2; vLeft.position.set(-1.06, 0, -vDepth / 2); portalVestibule.add(vLeft);
  const vRight = new THREE.Mesh(new THREE.PlaneGeometry(vDepth, 5.08), vLinenMat);
  vRight.rotation.y = -Math.PI / 2; vRight.position.set(1.06, 0, -vDepth / 2); portalVestibule.add(vRight);
  const portalGlowMat = new THREE.MeshBasicMaterial({ color: 0xf7f1e5, transparent: true, opacity: 0 });
  const portalGlowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5.15), portalGlowMat);
  portalGlowPlane.position.set(0, 0, -vDepth); portalVestibule.add(portalGlowPlane);

  const portalSunLight = new THREE.PointLight(0xffe7c2, 0, 12, 1.4);
  portalSunLight.position.set(0, 0.35, -1.1);
  portalVestibule.add(portalSunLight);

  const backDoorPivot = new THREE.Group();
  backDoorPivot.position.set(-1.03, -1.55, 0.03);
  wallGroup.add(backDoorPivot);

  const matDoorPanel = new THREE.MeshStandardMaterial({ color: 0x08090f, roughness: 0.84, metalness: 0.07 });
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.06, 5.08, 0.04), matDoorPanel);
  doorPanel.position.set(1.03, 0, 0); backDoorPivot.add(doorPanel);

  // Tiny subtle brushed-chrome flush door lever handle (attached to swinging door leaf)
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.06), matBrushedTitanium);
  doorHandle.position.set(1.79, -0.20, 0.04); backDoorPivot.add(doorHandle);

  // Centered Architectural Cantilever Lamp — Clearly Visible in Atelier + Dangling Pull-Chain Switch!
  const lampGroup = new THREE.Group(); lampGroup.position.set(0, 0, -1.84); scene.add(lampGroup);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.055, 32), matAnodizedBlack); lampBase.position.y = 0.028; lampGroup.add(lampBase);
  const lampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.04, 20), matBrushedTitanium); lampCollar.position.set(0, 0.075, -0.04); lampGroup.add(lampCollar);
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.84, 16), matAnodizedBlack); lampPost.position.set(0, 0.96, -0.04); lampGroup.add(lampPost);
  const lampElbow = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 14), matBrushedTitanium); lampElbow.position.set(0, 1.88, -0.04); lampGroup.add(lampElbow);
  const lampBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 1.22, 16), matAnodizedBlack); lampBoom.rotation.x = Math.PI / 2 - 0.1; lampBoom.position.set(0, 1.94, 0.56); lampGroup.add(lampBoom);
  const lampBar = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.052, 0.12), matAnodizedBlack); lampBar.position.set(0, 2.0, 1.16); lampGroup.add(lampBar);
  const lampBarTrim = new THREE.Mesh(new THREE.BoxGeometry(1.49, 0.012, 0.124), matBrushedTitanium); lampBarTrim.position.set(0, 2.026, 1.16); lampGroup.add(lampBarTrim);
  // Visible 3D Frosted LED Light Bar along the bottom of the Desk Lamp (Glows warm white in Dark Mode, turns dark unlit charcoal in Light Mode!)
  const lampDiffuserMat = new THREE.MeshBasicMaterial({ color: 0xfff7e6 });
  const lampDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.022, 0.088), lampDiffuserMat);
  lampDiffuser.position.set(0, 1.968, 1.16);
  lampGroup.add(lampDiffuser);

  // Subtle Warm Downward Light Pool & Halo from the Desk Lamp (ON in Dark Mode, completely OFF in Light Mode!)
  const lampConeCanvas = document.createElement('canvas');
  lampConeCanvas.width = 128; lampConeCanvas.height = 256;
  const lcCtx = lampConeCanvas.getContext('2d');
  const lcGrad = lcCtx.createLinearGradient(0, 0, 0, 256);
  lcGrad.addColorStop(0.0, 'rgba(255, 244, 220, 0.36)');
  lcGrad.addColorStop(0.35, 'rgba(255, 238, 206, 0.13)');
  lcGrad.addColorStop(0.80, 'rgba(255, 234, 200, 0.02)');
  lcGrad.addColorStop(1.0, 'rgba(255, 234, 200, 0.0)');
  lcCtx.fillStyle = lcGrad;
  lcCtx.fillRect(0, 0, 128, 256);
  const lampConeTex = new THREE.CanvasTexture(lampConeCanvas);
  lampConeTex.colorSpace = THREE.SRGBColorSpace;
  const lampConeMat = new THREE.MeshBasicMaterial({
    map: lampConeTex, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
  });
  const lampConeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 2.35, 1.96, 28, 1, true), lampConeMat);
  lampConeMesh.position.set(0, 0.98, 1.16);
  lampConeMesh.userData.skipLowPoly = true;
  lampConeMesh.visible = !isModelMode;
  lampGroup.add(lampConeMesh);

  const lampHaloMat = new THREE.SpriteMaterial({
    map: createHoloGlowTexture(THREE), color: 0xfff2d6, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const lampHaloSprite = new THREE.Sprite(lampHaloMat);
  lampHaloSprite.scale.set(2.3, 0.62, 1);
  lampHaloSprite.position.set(0, 1.92, 1.16);
  lampHaloSprite.userData.skipLowPoly = true;
  lampHaloSprite.visible = !isModelMode;
  lampGroup.add(lampHaloSprite);

  // Dangling Chrome Pull-Chain Light Switch (Toggles Dark <-> Light Workspace Mode!)
  const switchChainPivot = new THREE.Group();
  switchChainPivot.position.set(0.56, 1.97, 1.16);
  lampGroup.add(switchChainPivot);

  const switchSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.024, 14), matBrushedTitanium);
  switchSocket.position.y = -0.01;
  switchChainPivot.add(switchSocket);

  const switchPullGroup = new THREE.Group();
  switchChainPivot.add(switchPullGroup);

  const chainCord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.44, 8), matBrushedTitanium);
  chainCord.position.y = -0.23;
  switchPullGroup.add(chainCord);

  // Fine metallic pull-chain beads
  for (let b = 0; b < 10; b++) {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), matLiquidChrome);
    bead.position.y = -0.05 - b * 0.042;
    switchPullGroup.add(bead);
  }

  // Weighted machined chrome pull fob at bottom tip
  const pullWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.025, 0.092, 18), matLiquidChrome);
  pullWeight.position.y = -0.49;
  switchPullGroup.add(pullWeight);

  const switchRingMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });
  const pullRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0045, 10, 20), switchRingMat);
  pullRing.rotation.x = Math.PI / 2;
  pullRing.position.y = -0.505;
  switchPullGroup.add(pullRing);

  const switchHitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.64, 0.28),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  switchHitMesh.position.set(0, -0.32, 0);
  switchHitMesh.userData.skipLowPoly = true;
  switchChainPivot.add(switchHitMesh);

  // Align spotlight nicely right below the visible lamp head
  lampSpot.position.set(0.0, 2.38, -0.68);
  enableShadows(lampGroup);

  const propsGroup = new THREE.Group(); scene.add(propsGroup);
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 1.18), matBrushedTitanium); ruler.position.set(-3.58, 0.009, -0.74); ruler.rotation.y = 0.06; propsGroup.add(ruler);
  const bgBook1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 1.12), matMatteObsidian); bgBook1.position.set(-3.18, 0.06, -1.42); bgBook1.rotation.y = 0.22; propsGroup.add(bgBook1);
  const bgBook2 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.09, 1.04), matAnodizedBlack); bgBook2.position.set(-3.15, 0.165, -1.4); bgBook2.rotation.y = 0.34; propsGroup.add(bgBook2);
  const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 16), matAnodizedBlack); mouseBody.scale.set(0.82, 0.36, 1.32); mouseBody.position.set(0.32, 0.052, -0.56); propsGroup.add(mouseBody);
  enableShadows(propsGroup);

  // =========================================================================
  // Interactive Object Registry
  // =========================================================================
  const interactiveMap = new Map();
  const hitMeshes = [];
  const basePositions = new Map();

  const wireEdgeMat = isModelMode
    ? new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.36 })
    : null;
  const lowPolyClayMat = isModelMode
    ? new THREE.MeshStandardMaterial({ color: 0x1e2636, roughness: 0.78, metalness: 0.15, flatShading: true })
    : null;

  const stylizeLowPolyGroup = (group) => {
    if (!isModelMode) return;
    const meshes = [];
    group.traverse((child) => {
      if (child.isMesh && !child.userData.isOutline && !child.userData.skipLowPoly && child.material?.visible !== false) {
        meshes.push(child);
      }
    });
    meshes.forEach((m) => {
      m.material = lowPolyClayMat;
      try {
        const edges = new THREE.EdgesGeometry(m.geometry, 26);
        const line = new THREE.LineSegments(edges, wireEdgeMat);
        line.userData.isWireframe = true;
        m.add(line);
      } catch { /* ignore non-indexed edge errors */ }
    });
  };

  if (isModelMode) {
    stylizeLowPolyGroup(deskGroup);
    stylizeLowPolyGroup(lampGroup);
    stylizeLowPolyGroup(propsGroup);
  }

  const registerInteractive = (roomId, group, hitSize, hitOffset, animateFn) => {
    stylizeLowPolyGroup(group);
    const outlineMat = isModelMode ? null : attachTrueSilhouetteOutline(group);
    const hitMesh = new THREE.Mesh(new THREE.BoxGeometry(hitSize[0], hitSize[1], hitSize[2]), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(hitOffset[0], hitOffset[1], hitOffset[2]);
    hitMesh.userData.roomId = roomId;
    hitMesh.userData.skipLowPoly = true;
    group.add(hitMesh);
    hitMeshes.push(hitMesh);
    basePositions.set(roomId, { x: group.position.x, y: group.position.y, z: group.position.z, rotY: group.rotation.y, scale: 1 });
    interactiveMap.set(roomId, { group, hoverProgress: 0, focusProgress: 0, outlineMat, animateFn });
  };

  // =========================================================================
  // 1. CENTERPIECE: ARCHIVUM Book (Zero-Jitter, Zero-Clipping Dual-Faced Page Flip)
  // =========================================================================
  const bookGroup = new THREE.Group(); bookGroup.position.set(0.0, 0, 0.64); scene.add(bookGroup);
  const coverTex = createMonographCoverTexture(THREE, maxAniso);
  const matBookCover = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.56, metalness: 0.12 });
  const leftPageCanvas = createBookPageCanvas(THREE, maxAniso);
  const rightPageCanvas = createBookPageCanvas(THREE, maxAniso);
  const flipFrontCanvas = createBookPageCanvas(THREE, maxAniso);
  const flipBackCanvas = createBookPageCanvas(THREE, maxAniso);

  const bookBack = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.032, 1.92), matAnodizedBlack); bookBack.position.y = 0.016; bookGroup.add(bookBack);
  const rightPageBlock = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.11, 1.84), matMatteObsidian); rightPageBlock.position.set(0.02, 0.088, 0); bookGroup.add(rightPageBlock);
  const rightPageMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 1.82),
    new THREE.MeshStandardMaterial({ map: rightPageCanvas.texture, color: 0xb4bac6, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.06 })
  );
  rightPageMesh.rotation.x = -Math.PI / 2; rightPageMesh.position.set(0.02, 0.145, 0); rightPageMesh.userData.skipOutline = true; bookGroup.add(rightPageMesh);

  const bookSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.92, 20, 1, false, Math.PI, Math.PI), matAnodizedBlack);
  bookSpine.rotation.x = Math.PI / 2; bookSpine.position.set(-0.74, 0.088, 0); bookGroup.add(bookSpine);

  const frontCoverPivot = new THREE.Group(); frontCoverPivot.position.set(-0.74, 0.15, 0); bookGroup.add(frontCoverPivot);
  const frontCover = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.032, 1.92), [matAnodizedBlack, matAnodizedBlack, matBookCover, matAnodizedBlack, matAnodizedBlack, matAnodizedBlack]);
  frontCover.position.set(0.76, 0, 0); frontCoverPivot.add(frontCover);

  const leftPageGeo = new THREE.PlaneGeometry(1.42, 1.82); leftPageGeo.rotateZ(Math.PI); leftPageGeo.rotateX(Math.PI / 2);
  const leftPageMesh = new THREE.Mesh(
    leftPageGeo,
    new THREE.MeshStandardMaterial({ map: leftPageCanvas.texture, color: 0xb4bac6, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.06 })
  );
  leftPageMesh.position.set(0.76, -0.018, 0); leftPageMesh.userData.skipOutline = true; frontCoverPivot.add(leftPageMesh);

  // Dual-faced curved paper leaf positioned strictly above BOTH opened pages (y = 0.176 > 0.168 & 0.145)
  const bookLeafGroup = new THREE.Group();
  bookLeafGroup.position.set(-0.72, 0.176, 0);
  bookLeafGroup.visible = false;
  bookGroup.add(bookLeafGroup);

  const bookLeafFrontGeo = new THREE.PlaneGeometry(1.42, 1.82, 32, 1);
  bookLeafFrontGeo.rotateX(-Math.PI / 2); bookLeafFrontGeo.translate(0.71, 0, 0);
  const bookLeafBasePos = new Float32Array(bookLeafFrontGeo.attributes.position.array);
  const bookLeafFrontMat = new THREE.MeshStandardMaterial({
    map: flipFrontCanvas.texture, color: 0xb4bac6, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.06, side: THREE.FrontSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  });
  const bookLeafFrontMesh = new THREE.Mesh(bookLeafFrontGeo, bookLeafFrontMat);
  bookLeafFrontMesh.userData.skipOutline = true; bookLeafFrontMesh.renderOrder = 5;
  bookLeafGroup.add(bookLeafFrontMesh);

  // Back face of the same leaf (un-mirrored UVs so landing left page reads cleanly throughout the turn!)
  const bookLeafBackGeo = new THREE.PlaneGeometry(1.42, 1.82, 32, 1);
  bookLeafBackGeo.rotateX(-Math.PI / 2); bookLeafBackGeo.translate(0.71, 0, 0);
  const backUv = bookLeafBackGeo.attributes.uv;
  for (let i = 0; i < backUv.count; i++) backUv.setX(i, 1 - backUv.getX(i));
  backUv.needsUpdate = true;
  const bookLeafBackMat = new THREE.MeshStandardMaterial({
    map: flipBackCanvas.texture, color: 0xb4bac6, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.06, side: THREE.BackSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  });
  const bookLeafBackMesh = new THREE.Mesh(bookLeafBackGeo, bookLeafBackMat);
  bookLeafBackMesh.userData.skipOutline = true; bookLeafBackMesh.renderOrder = 5;
  bookLeafGroup.add(bookLeafBackMesh);

  let curBookLeft = null;
  let curBookRight = null;
  let activeBookFlipTween = null;

  enableShadows(bookGroup);
  registerInteractive('monograph', bookGroup, [1.66, 0.32, 2.04], [0, 0.16, 0], (h, f) => {
    const bp = basePositions.get('monograph') || { x: 0 };
    frontCoverPivot.rotation.z = h * 0.14 + f * Math.PI;
    if (!isModelMode) bookGroup.position.x = bp.x + f * 0.74;
  });

  // =========================================================================
  // 2. STUDIO LAPTOP (Projects — Closer toward center)
  // =========================================================================
  const laptopGroup = new THREE.Group(); laptopGroup.position.set(-0.86, 0, -0.72); laptopGroup.rotation.y = 0.08; scene.add(laptopGroup);
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.056, 1.24), matAnodizedBlack); laptopBase.position.y = 0.028; laptopGroup.add(laptopBase);
  const laptopRim = new THREE.Mesh(new THREE.BoxGeometry(1.89, 0.008, 1.25), matBrushedTitanium); laptopRim.position.y = 0.056; laptopRim.userData.skipOutline = true; laptopGroup.add(laptopRim);

  const kbTex = createKeyboardTextures(THREE, maxAniso);
  const kbDeck = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.6), new THREE.MeshStandardMaterial({ map: kbTex.map, bumpMap: kbTex.bumpMap, bumpScale: 0.014, emissive: new THREE.Color(0xcbdcff), emissiveMap: kbTex.map, emissiveIntensity: 0.24, roughness: 0.42 }));
  kbDeck.rotation.x = -Math.PI / 2; kbDeck.position.set(0, 0.062, -0.14); kbDeck.userData.skipOutline = true; laptopGroup.add(kbDeck);
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.005, 0.36), matSmokedCrystal); trackpad.position.set(0, 0.059, 0.38); trackpad.userData.skipOutline = true; laptopGroup.add(trackpad);

  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.064, -0.6); lidPivot.rotation.x = -0.2; laptopGroup.add(lidPivot);
  const lidShell = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.2, 0.034), matAnodizedBlack); lidShell.position.set(0, 0.6, -0.017); lidPivot.add(lidShell);
  const liveScreen = createLiveLaptopScreen(THREE, maxAniso);
  const screenMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x06070a),
    map: liveScreen.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: liveScreen.texture,
    emissiveIntensity: 0.82,
    roughness: 0.98,
    metalness: 0.0,
    envMapIntensity: 0.02
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.1), screenMat); screenMesh.position.set(0, 0.6, 0.004); screenMesh.userData.skipOutline = true; lidPivot.add(screenMesh);

  enableShadows(laptopGroup);
  registerInteractive('projects', laptopGroup, [2.0, 1.4, 1.4], [0, 0.65, -0.1], (h, f) => {
    const active = Math.max(h, f);
    screenMat.emissiveIntensity = 0.78 + active * 0.22;
    lidPivot.rotation.x = -0.2 + h * 0.04 - f * 0.06;
  });

  // =========================================================================
  // 3. HONORS & AWARDS: Bright White Plaque + Trophy + Peeking Frame + Smooth Fade!
  // =========================================================================
  const plaquesGroup = new THREE.Group(); plaquesGroup.position.set(1.92, 0, -0.88); plaquesGroup.rotation.y = -0.18; scene.add(plaquesGroup);

  const plaqueBaseBottom = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.055, 0.34), matAnodizedBlack);
  plaqueBaseBottom.position.set(-0.56, 0.0275, 0.14); plaquesGroup.add(plaqueBaseBottom);
  const plaqueBaseTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.26), matMatteObsidian);
  plaqueBaseTop.position.set(-0.56, 0.075, 0.14); plaquesGroup.add(plaqueBaseTop);

  const plaqueExtrudeGeo = new THREE.ExtrudeGeometry(createCurvedPlaqueShape(THREE), {
    depth: 0.042, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3
  });
  const plaqueCrystalMesh = new THREE.Mesh(plaqueExtrudeGeo, matSmokedCrystal);
  plaqueCrystalMesh.position.set(-0.56, 0.095, 0.12);
  plaqueCrystalMesh.renderOrder = 2;
  plaquesGroup.add(plaqueCrystalMesh);

  const plaqueCanvas = createDynamicPlaqueCanvas(THREE, maxAniso);
  const plaqueFaceMat = new THREE.MeshBasicMaterial({
    map: plaqueCanvas.texture,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    toneMapped: false
  });
  const plaqueFaceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.78), plaqueFaceMat);
  plaqueFaceMesh.position.set(-0.56, 0.51, 0.186);
  plaqueFaceMesh.renderOrder = 10; // Always renders cleanly in front of crystal glass!
  plaqueFaceMesh.userData.skipOutline = true;
  plaquesGroup.add(plaqueFaceMesh);

  const trophyPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 32), matAnodizedBlack);
  trophyPedestal.position.set(0.56, 0.08, 0.14); plaquesGroup.add(trophyPedestal);
  const trophyKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.21, 0.048, 72, 14, 2, 3), matLiquidChrome);
  trophyKnot.position.set(0.56, 0.44, 0.14); plaquesGroup.add(trophyKnot);

  const frameCanvas = createDynamicFrameCanvas(THREE, maxAniso);
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.16, 0.055), matBrushedTitanium);
  frameOuter.position.set(0.0, 0.6, -0.26); frameOuter.rotation.x = -0.06; plaquesGroup.add(frameOuter);

  const frameArtMat = new THREE.MeshStandardMaterial({
    map: frameCanvas.texture, emissive: new THREE.Color(0xdbe6ff), emissiveMap: frameCanvas.texture,
    emissiveIntensity: 0.62, roughness: 0.76, metalness: 0.0, envMapIntensity: 0.1, transparent: true, opacity: 1
  });
  const frameArt = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.04), frameArtMat);
  frameArt.position.set(0.0, 0.6, -0.228); frameArt.rotation.x = -0.06; frameArt.userData.skipOutline = true; plaquesGroup.add(frameArt);

  enableShadows(plaquesGroup);
  registerInteractive('achievements', plaquesGroup, [2.05, 1.24, 0.96], [0, 0.56, 0], () => {});

  // Smooth fade-out -> redraw -> fade-in transition when switching awards!
  let lastPreviewAchId = null;
  const previewAchievement = (ach) => {
    const nextId = ach ? ach.id : '__default__';
    if (nextId === lastPreviewAchId) return;
    lastPreviewAchId = nextId;
    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(plaqueFaceMat); gsap.killTweensOf(frameArtMat);
      gsap.to([plaqueFaceMat, frameArtMat], {
        opacity: 0, duration: 0.14, ease: 'power1.in',
        onComplete: () => {
          if (ach) { plaqueCanvas.draw(ach.title, ach.tag, ach.year); frameCanvas.draw(ach); }
          else { plaqueCanvas.draw('Honors & Awards', 'DISTINCTIONS', ''); frameCanvas.draw(null); }
          gsap.to([plaqueFaceMat, frameArtMat], { opacity: 1, duration: 0.24, ease: 'power2.out' });
        }
      });
    } else {
      if (ach) { plaqueCanvas.draw(ach.title, ach.tag, ach.year); frameCanvas.draw(ach); }
      else { plaqueCanvas.draw('Honors & Awards', 'DISTINCTIONS', ''); frameCanvas.draw(null); }
    }
  };

  // =========================================================================
  // 4. EXPERIENCE: Floating Clipboard + Page Curling Up BEHIND Clipboard!
  // =========================================================================
  const clipboardGroup = new THREE.Group(); clipboardGroup.position.set(-2.50, 0, 0.92); clipboardGroup.rotation.y = 0.14; scene.add(clipboardGroup);
  const boardBase = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.032, 1.48), matAnodizedBlack); boardBase.position.y = 0.016; clipboardGroup.add(boardBase);
  const clipMetal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.048, 0.12), matLiquidChrome); clipMetal.position.set(0, 0.056, -0.66); clipboardGroup.add(clipMetal);

  const clipPageCanvas = createClipboardPageCanvas(THREE, maxAniso);
  const clipFlipCanvas = createClipboardPageCanvas(THREE, maxAniso);
  let currentClipExp = portfolioData?.experience?.[0] || null;
  let currentClipIdx = 0;
  if (currentClipExp) clipPageCanvas.draw(currentClipExp, 0, portfolioData.experience.length);

  const clipPageMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.32), new THREE.MeshStandardMaterial({ map: clipPageCanvas.texture, roughness: 0.82 }));
  clipPageMesh.rotation.x = -Math.PI / 2; clipPageMesh.position.set(0, 0.036, 0.03); clipPageMesh.userData.skipOutline = true; clipboardGroup.add(clipPageMesh);

  // Flexible paper leaf that curls cleanly UP & BEHIND the top of the clipboard!
  const clipLeafGeo = new THREE.PlaneGeometry(1.02, 1.32, 1, 24);
  clipLeafGeo.rotateX(-Math.PI / 2); clipLeafGeo.translate(0, 0, 0.66);
  const clipLeafBasePos = new Float32Array(clipLeafGeo.attributes.position.array);
  const clipLeafMesh = new THREE.Mesh(clipLeafGeo, new THREE.MeshStandardMaterial({ map: clipFlipCanvas.texture, roughness: 0.82, side: THREE.DoubleSide }));
  clipLeafMesh.position.set(0, 0.042, -0.63); clipLeafMesh.visible = false; clipLeafMesh.userData.skipOutline = true; clipboardGroup.add(clipLeafMesh);

  const stickyTex = createStickyNoteTexture(THREE, maxAniso);
  const stickyNote = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.008, 0.68), [matMatteObsidian, matMatteObsidian, new THREE.MeshStandardMaterial({ map: stickyTex, roughness: 0.85 }), matMatteObsidian, matMatteObsidian, matMatteObsidian]);
  stickyNote.position.set(0.04, 0.044, 0.08); stickyNote.rotation.y = -0.08; stickyNote.userData.skipOutline = true; clipboardGroup.add(stickyNote);

  enableShadows(clipboardGroup);
  registerInteractive('experience', clipboardGroup, [1.26, 0.24, 1.6], [0, 0.12, 0], (h, f, t) => {
    const bp = basePositions.get('experience') || { y: 0 };
    if (!isModelMode) clipboardGroup.position.y = bp.y + f * 0.28 + (f > 0.2 ? Math.sin(t * 1.8) * 0.014 * f : 0);
    clipboardGroup.rotation.x = f * 0.22;
    stickyNote.position.x = 0.04 - f * 1.15;
    stickyNote.position.z = 0.08 + f * 0.25;
    stickyNote.position.y = 0.044 + h * 0.018;
    stickyNote.rotation.y = -0.08 + f * 0.22;
  });

  // =========================================================================
  // 5. DIGITAL STYLUS PEN → Steady Hover + Volumetric Glow + Darkened Backdrop (Clear of Laptop!)
  // =========================================================================
  const penGroup = new THREE.Group(); penGroup.position.set(-1.54, 0.032, 1.12); scene.add(penGroup);
  const penBodyPivot = new THREE.Group(); penGroup.add(penBodyPivot);
  const penBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 1.05, 24), matAnodizedBlack); penBarrel.rotation.x = Math.PI / 2; penBodyPivot.add(penBarrel);
  const penChromeBand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 24), matLiquidChrome); penChromeBand.rotation.x = Math.PI / 2; penChromeBand.position.z = -0.14; penBodyPivot.add(penChromeBand);
  const penButton = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 0.16), matBrushedTitanium); penButton.position.set(0, 0.034, 0.08); penBodyPivot.add(penButton);
  const penNib = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.18, 24), matLiquidChrome); penNib.rotation.x = Math.PI / 2; penNib.position.z = 0.61; penBodyPivot.add(penNib);

  // Volumetric Holographic Emitter Glow (Additive soft glow sprite + glowing halo rings — NO plain cone!)
  const projectorGroup = new THREE.Group();
  projectorGroup.position.set(0, 1.06, -0.08);
  projectorGroup.scale.set(0.001, 0.001, 0.001);
  projectorGroup.visible = false;
  penGroup.add(projectorGroup);

  const holoGlowTex = createHoloGlowTexture(THREE);
  const holoGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: holoGlowTex, color: 0xc4b5fd, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  holoGlowSprite.scale.set(2.15, 1.15, 1);
  holoGlowSprite.position.set(0, -0.18, 0);
  projectorGroup.add(holoGlowSprite);

  // Delicate glowing holographic emitter rings above the pen
  [0.14, 0.34, 0.62].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + 0.009, 48),
      new THREE.MeshBasicMaterial({ color: 0xd8ccff, transparent: true, opacity: 0.38 - idx * 0.08, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.44 + idx * 0.14;
    ring.userData.skipOutline = true;
    projectorGroup.add(ring);
  });

  const resolveArtTeaserSlides = (dataObj) => {
    const st = dataObj?.creativeStudio;
    if (st && typeof st === 'object') {
      const tagSeries = (arr, fallbackCat) => (arr || [])
        .filter((x) => x && x.visible !== false)
        .map((x) => {
          const wCount = Array.isArray(x.works) ? x.works.length : 0;
          const catPrefix = x.seriesCode ? `${x.seriesCode} · ` : '';
          const countTag = wCount > 1 ? ` · ${wCount} PIECES` : '';
          return {
            ...x,
            category: `${catPrefix}${fallbackCat}${countTag}`,
            coverImage: x.coverImage || x.works?.[0]?.image || ''
          };
        });
      // Prioritize Art Series across all Creative disciplines so Dev Pen previews Art's Series cleanly!
      const all = [
        ...tagSeries(st.pubmats, 'PUBMAT SERIES'),
        ...tagSeries(st.editorial, 'POSTER SERIES'),
        ...tagSeries(st.branding, 'BRAND SYSTEM'),
        ...tagSeries(st.artifacts, 'ASSET SERIES')
      ];
      if (all.length) {
        const withImg = all.filter((x) => x.coverImage);
        const pick = [];
        const cats = ['PUBMAT SERIES', 'POSTER SERIES', 'BRAND SYSTEM', 'ASSET SERIES'];
        for (let round = 0; round < 3 && pick.length < 6; round++) {
          for (const cat of cats) {
            const matches = withImg.filter((x) => x.category.includes(cat));
            if (matches[round] && !pick.includes(matches[round]) && pick.length < 6) pick.push(matches[round]);
          }
        }
        for (const x of all) {
          if (pick.length >= 6) break;
          if (!pick.includes(x)) pick.push(x);
        }
        return pick;
      }
    }
    return dataObj?.creativeShowcase || [];
  };

  const carouselRing = new THREE.Group(); projectorGroup.add(carouselRing);
  const creativeItems = resolveArtTeaserSlides(portfolioData);
  const creativeCount = Math.max(creativeItems.length, 1);
  const carouselRadius = 0.84;
  creativeItems.forEach((item, i) => {
    const angle = (i / creativeCount) * Math.PI * 2;
    const slideTex = createCreativeSlideTexture(THREE, maxAniso, item, i);
    const slideMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.38),
      new THREE.MeshBasicMaterial({ map: slideTex, transparent: true, opacity: 0.92, blending: THREE.NormalBlending, side: THREE.DoubleSide })
    );
    slideMesh.position.set(Math.sin(angle) * carouselRadius, 0.06, Math.cos(angle) * carouselRadius);
    slideMesh.rotation.y = angle;
    slideMesh.userData.skipOutline = true;
    carouselRing.add(slideMesh);
  });

  const penAnim = { lift: 0, proj: 0 };
  let carouselAngle = 0;
  let lastReportedCreativeIdx = 0;
  let isDraggingCarousel = false;
  let dragStartX = 0, dragStartAngle = 0;

  const setCreativeSlide = (idx) => {
    const target = -(idx / creativeCount) * Math.PI * 2;
    const gsap = window.gsap;
    if (gsap) {
      const obj = { a: carouselAngle };
      gsap.to(obj, { a: target, duration: 0.55, ease: 'power2.out', onUpdate: () => { carouselAngle = obj.a; } });
    } else carouselAngle = target;
  };

  enableShadows(penGroup);
  registerInteractive('creative', penGroup, [0.36, 0.24, 1.32], [0, 0.05, 0.05], (h) => {
    // Steady horizontal hover in place (no up-and-down bobbing when opened!)
    penBodyPivot.position.y = h * 0.05 + penAnim.lift * 0.56;
    penBodyPivot.rotation.y = penAnim.lift * (Math.PI / 2);
    if (penAnim.proj > 0.01) {
      projectorGroup.visible = true;
      projectorGroup.scale.set(penAnim.proj, penAnim.proj, penAnim.proj);
    } else {
      projectorGroup.visible = false;
    }
  });

  // =========================================================================
  // 6. IDENTITY CARDS: Slightly Askew Stack, Bold Name-Only Top Card, Fold-Before-Orb!
  // =========================================================================
  const cardsGroup = new THREE.Group(); cardsGroup.position.set(1.96, 0, 0.42); cardsGroup.rotation.y = -0.14; scene.add(cardsGroup);
  const cardTextures = [
    createTopNameCardTexture(THREE, maxAniso), // Top card: ONLY "Ricksmer Cabatingan" covering whole card!
    createIdentityCardTexture(THREE, maxAniso, 'Academic Honors', 'SCHOLARSHIP & MERIT', ['DOST-SEI MERIT SCHOLAR', 'TOP 1 BSIT FRESHMAN BATCH', 'PRESIDENTIAL SCHOLAR', 'COLLEGE SCHOLAR AWARD']),
    createIdentityCardTexture(THREE, maxAniso, 'Leadership', 'CREATIVE DIRECTION', ['CHIEF CREATIVES · GDGoC', 'CREATIVES OFFICER · CMAP', 'CREATIVES · DOST SA SIETE']),
    createIdentityCardTexture(THREE, maxAniso, 'Focus Disciplines', 'ENGINEERING & DESIGN', ['UI/UX DESIGN SYSTEMS', 'FRONTEND & WEBGL MOTION', 'GAME DEV & PROTOTYPING'])
  ];

  // Resting slightly askew offsets (natural luxury stack look!)
  const restOffsets = [
    { x: 0.02, z: 0.01, rot: 0.068 },  // top card slightly askew!
    { x: -0.015, z: 0.01, rot: -0.02 },
    { x: 0.01, z: -0.015, rot: 0.015 },
    { x: -0.01, z: 0.012, rot: -0.01 }
  ];

  const cardMeshes = cardTextures.map((tex, idx) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.018, 0.74),
      [matBrushedTitanium, matBrushedTitanium, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.22 }), matMatteObsidian, matBrushedTitanium, matBrushedTitanium]
    );
    const ro = restOffsets[idx];
    mesh.position.set(ro.x, 0.012 + (cardTextures.length - 1 - idx) * 0.022, ro.z);
    mesh.rotation.y = ro.rot;
    cardsGroup.add(mesh);
    return mesh;
  });

  let cardOrder = [0, 1, 2, 3];
  let swappingMeshIdx = -1;
  const cardsAnim = { spread: 0, float: 0 };

  const updateCardTargets = (t) => {
    const sp = cardsAnim.spread;
    const fl = cardsAnim.float;
    const bp = basePositions.get('about') || { y: 0 };
    if (!isModelMode) cardsGroup.position.y = bp.y + fl * 0.36 + (fl > 0.2 ? Math.sin(t * 1.8) * 0.012 * fl : 0);
    cardsGroup.rotation.x = fl * 0.32;

    cardOrder.forEach((meshIdx, stackPos) => {
      if (meshIdx === swappingMeshIdx) return;
      const m = cardMeshes[meshIdx];
      const ro = restOffsets[stackPos] || { x: 0, z: 0, rot: 0 };
      const targetY = 0.012 + (cardOrder.length - 1 - stackPos) * (0.024 + sp * 0.01);
      const targetX = ro.x * (1 - sp) + sp * (stackPos * 0.072);
      const targetZ = ro.z * (1 - sp) + sp * (stackPos * 0.088);
      const targetRot = ro.rot * (1 - sp) + sp * (-stackPos * 0.036);
      m.position.x += (targetX - m.position.x) * 0.16;
      m.position.y += (targetY - m.position.y) * 0.16;
      m.position.z += (targetZ - m.position.z) * 0.16;
      m.rotation.y += (targetRot - m.rotation.y) * 0.16;
    });
  };

  const swapIdentityCard = () => {
    if (swappingMeshIdx !== -1) return cardOrder[0];
    const topIdx = cardOrder.shift();
    cardOrder.push(topIdx);
    const topMesh = cardMeshes[topIdx];
    const gsap = window.gsap;
    if (gsap && topMesh) {
      swappingMeshIdx = topIdx;
      const backStackPos = cardOrder.length - 1;
      const destX = backStackPos * 0.072;
      const destZ = backStackPos * 0.088;
      const tl = gsap.timeline({ onComplete: () => { swappingMeshIdx = -1; } });
      tl.to(topMesh.position, { x: -1.24, y: 0.16, duration: 0.22, ease: 'power2.out' })
        .to(topMesh.position, { y: 0.004, z: destZ, duration: 0.16, ease: 'power1.inOut' })
        .to(topMesh.position, { x: destX, y: 0.012, z: destZ, duration: 0.24, ease: 'power2.inOut' });
    }
    onCardSwap?.(cardOrder[0]);
    return cardOrder[0];
  };

  enableShadows(cardsGroup);
  registerInteractive('about', cardsGroup, [1.36, 0.24, 0.94], [0.05, 0.1, 0.05], (_h, _f, t) => {
    updateCardTargets(t);
  });

  // =========================================================================
  // 7. TECH STACK DRAWER: ALL 28 Smaller Logo Cards Segregated in 3 Neat Rows!
  // =========================================================================
  const drawerGroup = new THREE.Group();
  const DRAWER_CLOSED_Z = 1.66;
  drawerGroup.position.set(0, -0.44, DRAWER_CLOSED_Z);
  scene.add(drawerGroup);

  const drawerTray = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.36, 1.52), matMatteObsidian); drawerTray.position.set(0, 0, -0.18); drawerGroup.add(drawerTray);
  const drawerFront = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.42, 0.09), matAnodizedBlack); drawerFront.position.set(0, 0, 0.68); drawerGroup.add(drawerFront);
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.28, 20), matLiquidChrome);
  handleBar.rotation.z = Math.PI / 2; handleBar.position.set(0, 0.02, 0.82); drawerGroup.add(handleBar);
  [-0.48, 0.48].forEach((sx) => {
    const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 14), matBrushedTitanium);
    standoff.rotation.x = Math.PI / 2; standoff.position.set(sx, 0.02, 0.76); drawerGroup.add(standoff);
  });

  // Chrome divider bar separating Languages (back row) and Frameworks & Cloud (front row)
  const dividerBar = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.036, 0.02), matBrushedTitanium);
  dividerBar.position.set(0, 0.19, -0.06); dividerBar.userData.skipOutline = true; drawerGroup.add(dividerBar);

  const drawerCardMeshes = [];
  const rowSizes = [9, 8];
  const rowZ = [-0.38, 0.26];
  let idxCursor = 0;
  rowSizes.forEach((count, rIdx) => {
    const cardW = 0.285;
    const cardD = 0.28;
    const stepX = 2.84 / count;
    const startX = -((count - 1) * stepX) / 2;
    for (let c = 0; c < count; c++) {
      const card = ALL_DRAWER_CARDS[idxCursor++];
      if (!card) break;
      const cardTex = createDrawerLogoCardTexture(THREE, maxAniso, card);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(cardW, 0.026, cardD),
        [matBrushedTitanium, matBrushedTitanium, new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.36, metalness: 0.25 }), matMatteObsidian, matBrushedTitanium, matBrushedTitanium]
      );
      const bx = startX + c * stepX;
      const bz = rowZ[rIdx];
      mesh.position.set(bx, 0.192, bz);
      mesh.userData.drawerCard = card;
      mesh.userData.baseY = 0.192;
      mesh.userData.baseZ = bz;
      mesh.userData.hoverVal = 0;
      mesh.userData.skipOutline = true;
      drawerGroup.add(mesh);
      drawerCardMeshes.push(mesh);
    }
  });

  enableShadows(drawerGroup);
  registerInteractive('stack', drawerGroup, [3.16, 0.56, 0.75], [0, 0.02, 0.68], (h, f) => {
    const bp = basePositions.get('stack') || { z: DRAWER_CLOSED_Z };
    if (!isModelMode) drawerGroup.position.z = bp.z + h * 0.14 + f * 1.56;
  });

  // =========================================================================
  // 8. CONTACT ORB (Glossy Silverish-Black Magic 8-Ball — NO Blue; Recessed Window + Silver Die!)
  // =========================================================================
  const orbGroup = new THREE.Group(); orbGroup.position.set(3.26, 0, 0.88); scene.add(orbGroup);
  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.41, 0.045, 40), matAnodizedBlack); coaster.position.y = 0.0225; orbGroup.add(coaster);
  const coasterRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.014, 12, 40), matBrushedTitanium); coasterRing.rotation.x = Math.PI / 2; coasterRing.position.y = 0.046; orbGroup.add(coasterRing);

  // Glossy silverish-black obsidian 8-ball finish (pure monochrome dark chrome — zero blue!)
  const matMagicEightBall = new THREE.MeshPhysicalMaterial({
    color: 0x16181e,
    roughness: 0.06,
    metalness: 0.84,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.65
  });
  const orbSphere = new THREE.Mesh(new THREE.SphereGeometry(0.28, 44, 44), matMagicEightBall);
  orbSphere.position.y = 0.39;
  orbGroup.add(orbSphere);

  // Recessed Magic 8-Ball Circular Aperture Window + Floating Silver Triangle + Curved Glass Lens
  const orbTopScreen = createOrbTopScreenCanvas(THREE, maxAniso);
  const orbScreenGroup = new THREE.Group();
  // Angled cleanly toward the Contact camera on the upper-front face of the 8-ball
  orbScreenGroup.position.set(-0.04, 0.145, 0.215);
  orbScreenGroup.rotation.set(-0.56, -0.22, 0.0);
  orbSphere.add(orbScreenGroup);

  const orbOuterRim = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.012, 14, 36), matAnodizedBlack);
  orbOuterRim.position.z = 0.014;
  orbOuterRim.userData.skipOutline = true;
  orbScreenGroup.add(orbOuterRim);

  const orbBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.156, 0.036, 36), matMatteObsidian);
  orbBezel.rotation.x = Math.PI / 2;
  orbBezel.userData.skipOutline = true;
  orbScreenGroup.add(orbBezel);

  const orbBezelRing = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.006, 12, 36), matBrushedTitanium);
  orbBezelRing.position.z = 0.019;
  orbBezelRing.userData.skipOutline = true;
  orbScreenGroup.add(orbBezelRing);

  const orbScreenMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x050608),
    map: orbTopScreen.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: orbTopScreen.texture,
    emissiveIntensity: 0.24,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.04
  });
  const orbScreenFace = new THREE.Mesh(new THREE.CircleGeometry(0.132, 36), orbScreenMat);
  orbScreenFace.position.z = 0.018;
  orbScreenFace.userData.skipOutline = true;
  orbScreenGroup.add(orbScreenFace);

  // Glossy curved glass dome lens covering the recessed Magic 8-Ball window
  const orbGlassDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.134, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.28),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.02,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      depthWrite: false
    })
  );
  orbGlassDome.rotation.x = Math.PI / 2;
  orbGlassDome.position.z = -0.095;
  orbGlassDome.userData.skipOutline = true;
  orbScreenGroup.add(orbGlassDome);

  let orbScreenActive = false;
  enableShadows(orbGroup);
  registerInteractive('contact', orbGroup, [0.92, 0.92, 0.92], [0, 0.42, 0], (h, f, t) => {
    const active = Math.max(h, f);
    orbSphere.position.y = 0.39 + Math.sin(t * 2.1) * 0.02 + active * 0.11;
    const wantOn = f > 0.18;
    if (wantOn !== orbScreenActive) {
      orbScreenActive = wantOn;
      orbTopScreen.draw(wantOn);
    }
    orbScreenMat.emissiveIntensity = 0.24 + f * 0.82;
  });

  // =========================================================================
  // 9. COFFEE CUP: Opening Lid + Animated 3D Buzzing Fly! (Outer-Left Shifted Forward)
  // =========================================================================
  const cupGroup = new THREE.Group(); cupGroup.position.set(-3.52, 0, 0.34); scene.add(cupGroup);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.024, 28), matBrushedTitanium); saucer.position.y = 0.012; cupGroup.add(saucer);
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.125, 0.28, 28), matMatteObsidian); cupBody.position.y = 0.16; cupGroup.add(cupBody);
  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.009, 10, 28), matLiquidChrome); cupRim.rotation.x = Math.PI / 2; cupRim.position.y = 0.3; cupGroup.add(cupRim);
  const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 20, Math.PI), matMatteObsidian); cupHandle.position.set(0.155, 0.17, 0); cupHandle.rotation.z = -Math.PI / 2; cupGroup.add(cupHandle);

  // Hinged Espresso Cup Lid (opens on click, closes after fly returns!)
  const cupLidPivot = new THREE.Group();
  cupLidPivot.position.set(0, 0.305, -0.155);
  cupGroup.add(cupLidPivot);
  const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.164, 0.164, 0.024, 28), matAnodizedBlack);
  lidDisc.position.set(0, 0.012, 0.155); cupLidPivot.add(lidDisc);
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 14), matLiquidChrome);
  lidKnob.position.set(0, 0.036, 0.155); cupLidPivot.add(lidKnob);

  // Tiny 3D Buzzing Fly emerging from cup!
  const flyGroup = new THREE.Group();
  flyGroup.position.set(0, 0.2, 0);
  flyGroup.visible = false;
  cupGroup.add(flyGroup);
  const flyBody = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), matAnodizedBlack);
  flyBody.scale.set(0.8, 0.75, 1.45); flyGroup.add(flyBody);
  const wingMat = new THREE.MeshBasicMaterial({ color: 0xeef4ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
  const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.018), wingMat);
  wingL.position.set(-0.02, 0.01, 0); wingL.userData.skipOutline = true; flyGroup.add(wingL);
  const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.018), wingMat);
  wingR.position.set(0.02, 0.01, 0); wingR.userData.skipOutline = true; flyGroup.add(wingR);

  const coffeeAnim = { lid: 0, fly: 0 };

  enableShadows(cupGroup);
  registerInteractive('coffee', cupGroup, [0.64, 0.44, 0.64], [0, 0.2, 0], (h, _f, t) => {
    cupLidPivot.rotation.x = -(h * 0.14 + coffeeAnim.lid * 1.95);
    if (coffeeAnim.fly > 0.02) {
      flyGroup.visible = true;
      const r = coffeeAnim.fly * 0.22;
      // Playful figure-8 flight path orbiting above the open espresso cup!
      flyGroup.position.x = Math.sin(t * 3.8) * r;
      flyGroup.position.z = Math.sin(t * 7.6) * r * 0.55;
      flyGroup.position.y = 0.2 + coffeeAnim.fly * (0.28 + Math.sin(t * 5.4) * 0.05);
      flyGroup.rotation.y = Math.atan2(Math.cos(t * 3.8) * 3.8, Math.cos(t * 7.6) * 4.18);
      const flap = Math.sin(t * 58) * 0.65;
      wingL.rotation.z = flap;
      wingR.rotation.z = -flap;
    } else {
      flyGroup.visible = false;
    }
  });

  // =========================================================================
  // 10. CERTIFICATIONS: Architectural Brushed-Chrome Certificate Stand (Left Behind Clipboard)
  // =========================================================================
  const certStandGroup = new THREE.Group();
  certStandGroup.position.set(-2.58, 0, -0.78);
  certStandGroup.rotation.y = 0.22;
  scene.add(certStandGroup);

  // Weighted stepped anodized base + chrome inlay bar
  const certBaseBottom = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.044, 0.36), matAnodizedBlack);
  certBaseBottom.position.set(0, 0.022, 0.02);
  certStandGroup.add(certBaseBottom);
  const certBaseLip = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.016, 0.05), matBrushedTitanium);
  certBaseLip.position.set(0, 0.052, 0.16);
  certStandGroup.add(certBaseLip);

  // Twin vertical chrome stand risers & rear angled easel kickstand
  [-0.28, 0.28].forEach((sx) => {
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.54, 14), matBrushedTitanium);
    riser.position.set(sx, 0.31, -0.04);
    riser.rotation.x = -0.22;
    certStandGroup.add(riser);
  });
  const certKickstand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.02), matAnodizedBlack);
  certKickstand.position.set(0, 0.26, -0.18);
  certKickstand.rotation.x = 0.36;
  certStandGroup.add(certKickstand);

  // Tilted Landscape Architectural Certificate Frame
  const certFramePivot = new THREE.Group();
  certFramePivot.position.set(0, 0.45, 0.02);
  certFramePivot.rotation.x = -0.22;
  certStandGroup.add(certFramePivot);

  const certFrameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.78, 0.042), matBrushedTitanium);
  certFramePivot.add(certFrameOuter);
  const certFrameBack = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.74, 0.02), matMatteObsidian);
  certFrameBack.position.z = -0.014;
  certFramePivot.add(certFrameBack);

  const certCanvas = createDynamicCertificateCanvas(THREE, maxAniso);
  const certFaceMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x0a0d12),
    map: certCanvas.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: certCanvas.texture,
    emissiveIntensity: 0.76,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.06,
    transparent: true,
    opacity: 1
  });
  const certFaceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.69), certFaceMat);
  certFaceMesh.position.z = 0.023;
  certFaceMesh.userData.skipOutline = true;
  certFramePivot.add(certFaceMesh);

  enableShadows(certStandGroup);
  registerInteractive('certifications', certStandGroup, [1.18, 0.96, 0.56], [0, 0.44, 0], (h, f) => {
    const active = Math.max(h, f);
    certFaceMat.emissiveIntensity = 0.74 + active * 0.2;
    certFramePivot.rotation.x = -0.22 + f * 0.07;
  });

  let lastPreviewCertId = null;
  const previewCertification = (cert) => {
    const nextId = cert ? cert.id : '__default__';
    if (nextId === lastPreviewCertId) return;
    lastPreviewCertId = nextId;
    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(certFaceMat);
      gsap.to(certFaceMat, {
        opacity: 0, duration: 0.14, ease: 'power1.in',
        onComplete: () => {
          certCanvas.draw(cert || null);
          gsap.to(certFaceMat, { opacity: 1, duration: 0.24, ease: 'power2.out' });
        }
      });
    } else {
      certCanvas.draw(cert || null);
    }
  };

  // =========================================================================
  // 10B. PEER REVIEWS STICKY NOTES PAD (Front-Right-Center in Front of Identity Cards!)
  // Displays approved peer reviews live on the top note with smooth peel-flip transition!
  // =========================================================================
  const reviewsGroup = new THREE.Group();
  reviewsGroup.position.set(1.88, 0, 1.56);
  reviewsGroup.rotation.y = -0.08;
  scene.add(reviewsGroup);

  // Machined anodized-obsidian sticky-note tray base
  const noteTray = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.026, 1.04), matAnodizedBlack);
  noteTray.position.y = 0.013;
  reviewsGroup.add(noteTray);

  // Subtle brushed-titanium front lip on tray
  const noteTrayRim = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.008, 0.02), matBrushedTitanium);
  noteTrayRim.position.set(0, 0.028, 0.515);
  reviewsGroup.add(noteTrayRim);

  // Thick stacked paper block (champagne-cream layered edges)
  const matStickySide = new THREE.MeshStandardMaterial({ color: 0xd6ccb4, roughness: 0.88, metalness: 0.02 });
  const noteBlock = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.092, 0.94), matStickySide);
  noteBlock.position.y = 0.072;
  reviewsGroup.add(noteBlock);

  // Subtle slightly askew underlying sheet for tactile depth
  const subNote = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.008, 0.94), matStickySide);
  subNote.position.set(0.018, 0.121, 0.014);
  subNote.rotation.y = 0.045;
  reviewsGroup.add(subNote);

  // Sleek brushed-chrome micro bar weight at top edge of the notepad
  const noteClipBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.056), matLiquidChrome);
  noteClipBar.position.set(0, 0.136, -0.42);
  reviewsGroup.add(noteClipBar);

  // Live Top Sticky Note Surface
  const reviewNoteCanvas = createPeerReviewNoteCanvas(THREE, maxAniso);
  const reviewFlipCanvas = createPeerReviewNoteCanvas(THREE, maxAniso);
  const reviewTopMat = new THREE.MeshStandardMaterial({
    map: reviewNoteCanvas.texture,
    color: 0xdad6cc,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.08
  });
  const reviewTopMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), reviewTopMat);
  reviewTopMesh.rotation.x = -Math.PI / 2;
  reviewTopMesh.position.set(0, 0.127, 0);
  reviewTopMesh.userData.skipOutline = true;
  reviewsGroup.add(reviewTopMesh);

  // Flexible Peel-Curl Sticky Note Leaf (peels upward cleanly from bottom edge on review switch!)
  const reviewLeafGeo = new THREE.PlaneGeometry(0.94, 0.94, 1, 20);
  reviewLeafGeo.rotateX(-Math.PI / 2);
  reviewLeafGeo.translate(0, 0, 0.47);
  const reviewLeafBasePos = new Float32Array(reviewLeafGeo.attributes.position.array);
  const reviewLeafMat = new THREE.MeshStandardMaterial({
    map: reviewFlipCanvas.texture,
    color: 0xdad6cc,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.08,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1
  });
  const reviewLeafMesh = new THREE.Mesh(reviewLeafGeo, reviewLeafMat);
  reviewLeafMesh.position.set(0, 0.131, -0.47);
  reviewLeafMesh.visible = false;
  reviewLeafMesh.userData.skipOutline = true;
  reviewsGroup.add(reviewLeafMesh);

  let currentPeerReview = null;
  let currentPeerIdx = 0;
  let currentPeerTotal = 0;

  const setPeerReviewNote = (review, idx = 0, total = 0, instant = false) => {
    const nextId = review?.id || '__empty__';
    const prevId = currentPeerReview?.id || '__empty__';
    const gsap = window.gsap;
    if (!gsap || instant || nextId === prevId) {
      currentPeerReview = review || null;
      currentPeerIdx = idx;
      currentPeerTotal = total;
      reviewNoteCanvas.draw(currentPeerReview, idx, total);
      reviewLeafMesh.visible = false;
      return;
    }
    reviewFlipCanvas.draw(currentPeerReview, currentPeerIdx, currentPeerTotal);
    currentPeerReview = review || null;
    currentPeerIdx = idx;
    currentPeerTotal = total;
    reviewNoteCanvas.draw(currentPeerReview, idx, total);

    reviewLeafMesh.visible = true;
    reviewLeafMat.opacity = 1;
    const state = { p: 0 };
    const posAttr = reviewLeafGeo.attributes.position;
    gsap.killTweensOf(reviewLeafMat);
    gsap.to(state, {
      p: 1,
      duration: 0.54,
      ease: 'power2.inOut',
      onUpdate: () => {
        const angle = state.p * Math.PI * 0.88;
        const curl = Math.sin(state.p * Math.PI) * 0.24;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = reviewLeafBasePos[i * 3];
          const bz = reviewLeafBasePos[i * 3 + 2];
          const v = bz / 0.94;
          const localAngle = Math.max(0, angle - Math.sin(v * Math.PI * 0.85) * curl);
          const nz = Math.cos(localAngle) * bz;
          const ny = Math.sin(localAngle) * bz + Math.sin(v * Math.PI) * curl * 0.36;
          posAttr.setXYZ(i, bx, ny, nz);
        }
        posAttr.needsUpdate = true;
        reviewLeafMat.opacity = state.p > 0.65 ? Math.max(0, 1 - (state.p - 0.65) / 0.35) : 1;
      },
      onComplete: () => {
        reviewLeafMesh.visible = false;
        reviewLeafMat.opacity = 1;
      }
    });
  };

  enableShadows(reviewsGroup);
  registerInteractive('reviews', reviewsGroup, [1.14, 0.28, 1.14], [0, 0.1, 0], (h, f, t) => {
    const bp = basePositions.get('reviews') || { y: 0 };
    if (!isModelMode) reviewsGroup.position.y = bp.y + f * 0.16 + (f > 0.2 ? Math.sin(t * 1.8) * 0.008 * f : 0);
    reviewsGroup.rotation.x = f * 0.22;
    noteClipBar.position.y = 0.136 + h * 0.008;
  });

  // =========================================================================
  // 11. STEALTH MINI 3D SAFE BOX (Moved to Front-Right Corner of Desk — Subtle, Clickable, ZERO Hover Highlight)
  // =========================================================================
  const safeGroup = new THREE.Group();
  safeGroup.position.set(3.98, 0, 1.92);
  safeGroup.rotation.y = -0.34;
  safeGroup.scale.set(0.84, 0.84, 0.84);
  scene.add(safeGroup);

  const matStealthMetal = new THREE.MeshStandardMaterial({
    color: 0x2a2f3d,
    roughness: 0.48,
    metalness: 0.72,
    envMapIntensity: 0.65
  });

  // Four low-profile machined feet
  [[-0.17, -0.13], [0.17, -0.13], [-0.17, 0.13], [0.17, 0.13]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.018, 12), matMatteObsidian);
    foot.position.set(fx, 0.009, fz);
    safeGroup.add(foot);
  });

  // Heavy anodized obsidian safe chassis
  const safeBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 0.34), matMatteObsidian);
  safeBody.position.set(0, 0.168, 0);
  safeGroup.add(safeBody);

  // Subtle dark-metal door recess trim & armored door plate
  const safeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.356, 0.236, 0.012), matStealthMetal);
  safeTrim.position.set(0, 0.168, 0.169);
  safeGroup.add(safeTrim);

  const safeDoor = new THREE.Mesh(new THREE.BoxGeometry(0.336, 0.216, 0.018), matAnodizedBlack);
  safeDoor.position.set(0, 0.168, 0.175);
  safeGroup.add(safeDoor);

  // Right-side twin barrel hinges
  [0.225, 0.112].forEach((hy) => {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 12), matStealthMetal);
    hinge.position.set(0.178, hy, 0.178);
    safeGroup.add(hinge);
  });

  // Subtle recessed dark-metal keyhole escutcheon (left-center of door)
  const lockBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.014, 20), matStealthMetal);
  lockBezel.rotation.x = Math.PI / 2;
  lockBezel.position.set(-0.042, 0.172, 0.186);
  safeGroup.add(lockBezel);

  const lockInner = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.015, 18), matMatteObsidian);
  lockInner.rotation.x = Math.PI / 2;
  lockInner.position.set(-0.042, 0.172, 0.188);
  safeGroup.add(lockInner);

  // Keyhole silhouette (tiny dark bore + vertical key slot)
  const matKeyVoid = new THREE.MeshBasicMaterial({ color: 0x020204 });
  const keyHoleTop = new THREE.Mesh(new THREE.CircleGeometry(0.011, 14), matKeyVoid);
  keyHoleTop.position.set(-0.042, 0.18, 0.197);
  safeGroup.add(keyHoleTop);
  const keyHoleSlot = new THREE.Mesh(new THREE.PlaneGeometry(0.010, 0.024), matKeyVoid);
  keyHoleSlot.position.set(-0.042, 0.164, 0.197);
  safeGroup.add(keyHoleSlot);

  // Subtle dark-metal safe lever handle (right side of door)
  const safeHandlePivot = new THREE.Group();
  safeHandlePivot.position.set(0.088, 0.172, 0.188);
  safeGroup.add(safeHandlePivot);
  const handleHub = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.018, 14), matStealthMetal);
  handleHub.rotation.x = Math.PI / 2;
  safeHandlePivot.add(handleHub);
  const handleArm = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.012, 0.012), matStealthMetal);
  handleArm.position.set(0.022, 0, 0.01);
  safeHandlePivot.add(handleArm);

  enableShadows(safeGroup);
  if (isModelMode) stylizeLowPolyGroup(safeGroup);

  // Invisible click-only hit volume (NOT in hitMeshes, so ZERO hover highlight/veil/pin!)
  const safeHitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.42, 0.46),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  safeHitMesh.position.set(0, 0.18, 0.04);
  safeHitMesh.userData.skipLowPoly = true;
  safeGroup.add(safeHitMesh);

  // =========================================================================
  // 11B. 3D SQUARE STUDIO SPEAKER (Back-Right Corner — Ambient Music + Physical Toggle Switch!)
  // =========================================================================
  const studioAudio = !isModelMode ? createStudioAudio(liveLayout?.audio || {}) : null;
  const speakerGroup = new THREE.Group();
  speakerGroup.position.set(3.56, 0, -1.44);
  speakerGroup.rotation.y = -0.34;
  scene.add(speakerGroup);

  const matSpeakerBody = new THREE.MeshStandardMaterial({
    color: 0x181b24,
    roughness: 0.42,
    metalness: 0.32,
    envMapIntensity: 0.85
  });
  const matSpeakerGrille = new THREE.MeshStandardMaterial({
    color: 0x0b0d13,
    roughness: 0.72,
    metalness: 0.28,
    envMapIntensity: 0.45
  });
  const matSpeakerCone = new THREE.MeshStandardMaterial({
    color: 0x222634,
    roughness: 0.48,
    metalness: 0.46,
    envMapIntensity: 0.9
  });
  const speakerLedMat = new THREE.MeshStandardMaterial({
    color: 0x18261d,
    emissive: new THREE.Color(0x22c55e),
    emissiveIntensity: 0.0,
    roughness: 0.22,
    metalness: 0.1
  });

  // Four rubber-chrome isolation feet
  [[-0.25, -0.20], [0.25, -0.20], [-0.25, 0.20], [0.25, 0.20]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.026, 16), matBrushedTitanium);
    foot.position.set(fx, 0.013, fz);
    speakerGroup.add(foot);
  });

  // Square architectural obsidian cube cabinet
  const spkBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.56), matSpeakerBody);
  spkBox.position.set(0, 0.366, 0);
  speakerGroup.add(spkBox);

  // Fine brushed-titanium front perimeter bezel
  const spkBezelTop = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.018, 0.022), matBrushedTitanium);
  spkBezelTop.position.set(0, 0.70, 0.278); speakerGroup.add(spkBezelTop);
  const spkBezelBot = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.018, 0.022), matBrushedTitanium);
  spkBezelBot.position.set(0, 0.032, 0.278); speakerGroup.add(spkBezelBot);
  const spkBezelL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.68, 0.022), matBrushedTitanium);
  spkBezelL.position.set(-0.336, 0.366, 0.278); speakerGroup.add(spkBezelL);
  const spkBezelR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.68, 0.022), matBrushedTitanium);
  spkBezelR.position.set(0.336, 0.366, 0.278); speakerGroup.add(spkBezelR);

  // Recessed front acoustic baffle plate
  const spkBaffle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.016), matSpeakerGrille);
  spkBaffle.position.set(0, 0.366, 0.278);
  speakerGroup.add(spkBaffle);

  // Main Circular Woofer Assembly (Center-Lower Front)
  const wooferRing = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.016, 14, 36), matBrushedTitanium);
  wooferRing.position.set(0, 0.31, 0.292);
  speakerGroup.add(wooferRing);

  const wooferSurround = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.018, 12, 36), matAnodizedBlack);
  wooferSurround.position.set(0, 0.31, 0.289);
  speakerGroup.add(wooferSurround);

  const wooferPivot = new THREE.Group();
  wooferPivot.position.set(0, 0.31, 0.282);
  speakerGroup.add(wooferPivot);

  const wooferCone = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.064, 0.056, 32, 1, true), matSpeakerCone);
  wooferCone.rotation.x = Math.PI / 2;
  wooferCone.position.z = -0.01;
  wooferPivot.add(wooferCone);

  const wooferDustCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), matLiquidChrome);
  wooferDustCap.rotation.x = Math.PI / 2;
  wooferDustCap.position.z = -0.02;
  wooferPivot.add(wooferDustCap);

  // Upper Micro Tweeter Dome + Chrome Ring
  const tweeterRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 10, 28), matBrushedTitanium);
  tweeterRing.position.set(0, 0.575, 0.290);
  speakerGroup.add(tweeterRing);
  const tweeterDome = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), matAnodizedBlack);
  tweeterDome.rotation.x = Math.PI / 2;
  tweeterDome.position.set(0, 0.575, 0.280);
  speakerGroup.add(tweeterDome);

  // Front-Face Tiny Circular Power Indicator Bulb (Dark when OFF, Crisp Glowing Green when ON!)
  const frontLedRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 10, 24), matBrushedTitanium);
  frontLedRing.position.set(0.22, 0.585, 0.290);
  speakerGroup.add(frontLedRing);
  const frontLedBulb = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 14), speakerLedMat);
  frontLedBulb.position.set(0.22, 0.585, 0.292);
  frontLedBulb.userData.skipOutline = true;
  speakerGroup.add(frontLedBulb);

  const ledGlowCanvas = document.createElement('canvas');
  ledGlowCanvas.width = 64; ledGlowCanvas.height = 64;
  const lgCtx = ledGlowCanvas.getContext('2d');
  const lgGrad = lgCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  lgGrad.addColorStop(0, 'rgba(74, 222, 128, 0.95)');
  lgGrad.addColorStop(0.45, 'rgba(34, 197, 94, 0.42)');
  lgGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
  lgCtx.fillStyle = lgGrad; lgCtx.fillRect(0, 0, 64, 64);
  const frontLedHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(ledGlowCanvas), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  frontLedHalo.scale.set(0.14, 0.14, 1);
  frontLedHalo.position.set(0.22, 0.585, 0.312);
  frontLedHalo.userData.skipOutline = true;
  speakerGroup.add(frontLedHalo);

  // Top Control Deck: Physical Toggle Switch + Power LED Indicator + Rotary Volume Knob
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.012, 0.16), matAnodizedBlack);
  topPlate.position.set(0, 0.71, 0.12);
  speakerGroup.add(topPlate);

  // Machined Chrome Rotary Volume Dial (left of top deck)
  const volKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.050, 0.042, 24), matBrushedTitanium);
  volKnob.position.set(-0.16, 0.735, 0.12);
  speakerGroup.add(volKnob);

  // Power LED Status Dot (center of top deck)
  const ledBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.012, 16), matBrushedTitanium);
  ledBezel.position.set(0.0, 0.718, 0.12);
  speakerGroup.add(ledBezel);
  const ledDot = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.016, 16), speakerLedMat);
  ledDot.position.set(0.0, 0.720, 0.12);
  ledDot.userData.skipOutline = true;
  speakerGroup.add(ledDot);

  // Physical Flip Toggle Switch (right of top deck — flips cleanly ON <-> OFF!)
  const swBase = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.022, 18), matBrushedTitanium);
  swBase.position.set(0.16, 0.722, 0.12);
  speakerGroup.add(swBase);

  const speakerSwitchPivot = new THREE.Group();
  speakerSwitchPivot.position.set(0.16, 0.730, 0.12);
  speakerSwitchPivot.rotation.z = 0.44; // OFF tilt right
  speakerGroup.add(speakerSwitchPivot);

  const swLever = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.008, 0.075, 14), matLiquidChrome);
  swLever.position.y = 0.036;
  speakerSwitchPivot.add(swLever);
  const swTip = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), matLiquidChrome);
  swTip.position.y = 0.074;
  speakerSwitchPivot.add(swTip);

  enableShadows(speakerGroup);
  if (isModelMode) stylizeLowPolyGroup(speakerGroup);

  const speakerHitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.90, 0.74),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  speakerHitMesh.position.set(0, 0.42, 0.04);
  speakerHitMesh.userData.skipLowPoly = true;
  speakerGroup.add(speakerHitMesh);

  let isSpeakerHovered = false;
  let speakerPinEl = null;
  const speakerAnchor = new THREE.Vector3(3.56, 0.98, -1.44);

  const syncSpeakerPinText = () => {
    if (!speakerPinEl) return;
    const on = Boolean(studioAudio?.isPlaying?.());
    speakerPinEl.innerHTML = `<span class="atelier-pin-label">${on ? 'Music · On' : 'Music · Off'}</span>`;
  };

  const toggleSpeakerMusic = () => {
    if (!studioAudio) return;
    const nowPlaying = studioAudio.toggle();
    syncSpeakerPinText();
    const gsap = window.gsap;
    if (gsap) {
      gsap.to(speakerSwitchPivot.rotation, {
        z: nowPlaying ? -0.44 : 0.44,
        duration: 0.22,
        ease: 'back.out(2.2)'
      });
    } else {
      speakerSwitchPivot.rotation.z = nowPlaying ? -0.44 : 0.44;
    }
  };

  const ensureAudioPlaying = () => {
    if (!studioAudio || studioAudio.isPlaying()) return;
    toggleSpeakerMusic();
  };
  // Acts like an interactive desk companion (NOT a portfolio section in ARCHIVUM/Summary/Editor)
  // =========================================================================
  const gaeoGroup = new THREE.Group();
  gaeoGroup.position.set(-3.46, 0, 1.62);
  gaeoGroup.rotation.y = 0.38;
  scene.add(gaeoGroup);

  const matGaeoBody = new THREE.MeshStandardMaterial({
    color: 0x242834,
    roughness: 0.36,
    metalness: 0.24,
    envMapIntensity: 0.85
  });
  const matGaeoDark = new THREE.MeshStandardMaterial({
    color: 0x161922,
    roughness: 0.44,
    metalness: 0.28,
    envMapIntensity: 0.7
  });
  const matGaeoChrome = new THREE.MeshStandardMaterial({
    color: 0xbac3d2,
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 1.45
  });
  const matGaeoIndigo = new THREE.MeshStandardMaterial({
    color: 0x524ea8,
    roughness: 0.34,
    metalness: 0.32,
    envMapIntensity: 0.9
  });
  const matGaeoCyan = new THREE.MeshStandardMaterial({
    color: 0x3ceeff,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 0.95,
    roughness: 0.24,
    metalness: 0.18
  });

  // --- Hoverboard / Charging Skateboard Dock (Curved capsule deck with upturned kicks) ---
  const boardGroup = new THREE.Group();
  gaeoGroup.add(boardGroup);

  // Under-board low charging base
  const boardSub = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.028, 0.22), matGaeoDark);
  boardSub.position.set(0, 0.016, 0);
  boardGroup.add(boardSub);

  // Sculpted rounded skateboard deck shape
  const deckShape = new THREE.Shape();
  const dw = 0.36, dh = 0.145, dr = 0.11;
  deckShape.moveTo(-dw + dr, -dh);
  deckShape.lineTo(dw - dr, -dh);
  deckShape.quadraticCurveTo(dw, -dh, dw, 0);
  deckShape.quadraticCurveTo(dw, dh, dw - dr, dh);
  deckShape.lineTo(-dw + dr, dh);
  deckShape.quadraticCurveTo(-dw, dh, -dw, 0);
  deckShape.quadraticCurveTo(-dw, -dh, -dw + dr, -dh);

  const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3
  });
  deckGeo.rotateX(-Math.PI / 2);
  // Subtle skateboard kick-up curve on left & right ends
  const deckPos = deckGeo.attributes.position;
  for (let i = 0; i < deckPos.count; i++) {
    const px = deckPos.getX(i);
    const py = deckPos.getY(i);
    const kick = Math.max(0, Math.abs(px) - 0.21);
    deckPos.setY(i, py + kick * kick * 1.65);
  }
  deckGeo.computeVertexNormals();

  const deckMesh = new THREE.Mesh(deckGeo, matGaeoBody);
  deckMesh.position.y = 0.028;
  boardGroup.add(deckMesh);

  // Brushed silver deck perimeter accent ring
  const deckRimGeo = deckGeo.clone();
  const deckRimMesh = new THREE.Mesh(deckRimGeo, matGaeoChrome);
  deckRimMesh.scale.set(1.018, 0.45, 1.028);
  deckRimMesh.position.y = 0.041;
  boardGroup.add(deckRimMesh);

  // Subtle glowing cyan charging ring embedded in deck center
  const dockRing = new THREE.Mesh(new THREE.RingGeometry(0.088, 0.104, 32), matGaeoCyan);
  dockRing.rotation.x = -Math.PI / 2;
  dockRing.position.set(0, 0.06, 0);
  dockRing.userData.skipOutline = true;
  boardGroup.add(dockRing);

  // --- Robot Body Pivot (stands on the hoverboard deck) ---
  const gaeoBodyPivot = new THREE.Group();
  gaeoBodyPivot.position.set(0, 0.056, 0);
  gaeoGroup.add(gaeoBodyPivot);

  const buildGaeoLeg = (side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.105, 0.255, 0);

    // Upper articulated leg strut
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.19, 0.115), matGaeoBody);
    strut.position.set(0, -0.095, 0);
    legPivot.add(strut);

    // Inner leg cutout accent
    const innerGroove = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.13, 0.12), matGaeoDark);
    innerGroove.position.set(0, -0.09, 0);
    legPivot.add(innerGroove);

    // Small glowing violet ankle indicator pill
    const anklePin = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.032, 0.016), matGaeoIndigo);
    anklePin.position.set(0, -0.175, 0.06);
    legPivot.add(anklePin);

    // Chunky cute sneaker foot
    const footUpper = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.082, 0.19), matGaeoBody);
    footUpper.position.set(0, -0.205, 0.028);
    legPivot.add(footUpper);

    // Wide rounded sneaker sole with violet-indigo trim
    const soleRim = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.022, 0.222), matGaeoIndigo);
    soleRim.position.set(0, -0.244, 0.032);
    legPivot.add(soleRim);

    const soleBase = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.014, 0.216), matGaeoDark);
    soleBase.position.set(0, -0.254, 0.032);
    legPivot.add(soleBase);

    return legPivot;
  };

  const gaeoLeftLeg = buildGaeoLeg(-1);
  const gaeoRightLeg = buildGaeoLeg(1);
  // Subtle playful stance matching the reference photo (right foot slightly cocked)
  gaeoRightLeg.rotation.z = 0.08;
  gaeoRightLeg.position.y = 0.264;
  gaeoBodyPivot.add(gaeoLeftLeg, gaeoRightLeg);

  // --- Monitor Head Pivot ---
  const gaeoHeadPivot = new THREE.Group();
  gaeoHeadPivot.position.set(0, 0.445, 0.01);
  gaeoBodyPivot.add(gaeoHeadPivot);

  // Helper for rounded-rectangle 2D shape
  const makeRoundedShape = (w, h, r) => {
    const s = new THREE.Shape();
    const hw = w * 0.5, hh = h * 0.5;
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  };

  // Matte-obsidian rounded monitor chassis
  const headGeo = new THREE.ExtrudeGeometry(makeRoundedShape(0.36, 0.295, 0.072), {
    depth: 0.23,
    bevelEnabled: true,
    bevelThickness: 0.042,
    bevelSize: 0.034,
    bevelSegments: 5
  });
  headGeo.center();
  const headShell = new THREE.Mesh(headGeo, matGaeoBody);
  gaeoHeadPivot.add(headShell);

  // Brushed metallic silver front bezel frame (signature look from reference photo!)
  const bezelOuter = makeRoundedShape(0.375, 0.305, 0.076);
  const bezelHole = makeRoundedShape(0.312, 0.244, 0.056);
  bezelOuter.holes.push(bezelHole);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelOuter, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 3
  });
  bezelGeo.center();
  const bezelMesh = new THREE.Mesh(bezelGeo, matGaeoChrome);
  bezelMesh.position.set(0, 0, 0.164);
  gaeoHeadPivot.add(bezelMesh);

  // Live animated OLED Face Screen (sits cleanly at z=0.161 in front of headShell's z=0.157 front face, recessed inside bezel lip)
  const gaeoFace = createGaeoFaceCanvas(THREE, maxAniso);
  const gaeoFaceMat = new THREE.MeshStandardMaterial({
    map: gaeoFace.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: gaeoFace.texture,
    emissiveIntensity: 1.28,
    roughness: 0.16,
    metalness: 0.04,
    envMapIntensity: 0.35
  });
  const faceShape = makeRoundedShape(0.318, 0.252, 0.054);
  const faceGeo = new THREE.ShapeGeometry(faceShape, 12);
  // Normalize UVs cleanly onto [0,1]x[0,1] for the rounded screen
  const fPos = faceGeo.attributes.position;
  const fUv = faceGeo.attributes.uv;
  for (let i = 0; i < fPos.count; i++) {
    fUv.setXY(i, (fPos.getX(i) + 0.159) / 0.318, (fPos.getY(i) + 0.126) / 0.252);
  }
  fUv.needsUpdate = true;
  const gaeoFaceMesh = new THREE.Mesh(faceGeo, gaeoFaceMat);
  gaeoFaceMesh.position.set(0, 0, 0.161);
  gaeoFaceMesh.userData.skipOutline = true;
  gaeoHeadPivot.add(gaeoFaceMesh);

  // --- Over-Ear Violet-Indigo & Cyan Headphones ---
  const hpGroup = new THREE.Group();
  gaeoHeadPivot.add(hpGroup);

  // Arching headband over the top of the monitor head
  const bandArc = new THREE.TorusGeometry(0.242, 0.022, 14, 36, Math.PI * 1.06);
  const bandMesh = new THREE.Mesh(bandArc, matGaeoIndigo);
  bandMesh.rotation.z = -Math.PI * 0.03;
  bandMesh.position.set(0, 0.03, 0.01);
  bandMesh.scale.set(1.04, 0.94, 1.35);
  hpGroup.add(bandMesh);

  // Two glowing cyan accent sleeves near upper-left & upper-right of headband
  [-1, 1].forEach((side) => {
    const cyanBandArc = new THREE.TorusGeometry(0.242, 0.024, 12, 14, 0.24);
    const cyanBand = new THREE.Mesh(cyanBandArc, matGaeoCyan);
    cyanBand.rotation.z = side < 0 ? Math.PI * 0.72 : Math.PI * 0.16;
    cyanBand.position.set(0, 0.03, 0.01);
    cyanBand.scale.set(1.04, 0.94, 1.38);
    cyanBand.userData.skipOutline = true;
    hpGroup.add(cyanBand);

    // Sculpted earcup cushion + indigo outer shell + glowing cyan concentric trim ring
    const cupGroup = new THREE.Group();
    cupGroup.position.set(side * 0.236, 0.01, 0.01);
    hpGroup.add(cupGroup);

    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.094, 0.034, 24), matGaeoDark);
    cushion.rotation.z = Math.PI / 2;
    cushion.position.x = -side * 0.012;
    cupGroup.add(cushion);

    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.044, 24), matGaeoIndigo);
    shell.rotation.z = Math.PI / 2;
    shell.position.x = side * 0.014;
    cupGroup.add(shell);

    const cyanRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.008, 10, 24), matGaeoCyan);
    cyanRing.rotation.y = Math.PI / 2;
    cyanRing.position.x = side * 0.026;
    cyanRing.userData.skipOutline = true;
    cupGroup.add(cyanRing);

    const innerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.012, 20), matGaeoCyan);
    innerCap.rotation.z = Math.PI / 2;
    innerCap.position.x = side * 0.036;
    innerCap.userData.skipOutline = true;
    cupGroup.add(innerCap);
  });

  enableShadows(gaeoGroup);
  if (isModelMode) stylizeLowPolyGroup(gaeoGroup);

  let gaeoMood = 'idle';
  let gaeoMoodResetTimer = null;
  let gaeoBounce = 0;
  let lastGaeoDraw = 0;

  const setGaeoMood = (nextMood = 'idle') => {
    gaeoMood = nextMood;
    if (nextMood === 'happy' || nextMood === 'shield') gaeoBounce = 1;
    if (gaeoMoodResetTimer) {
      clearTimeout(gaeoMoodResetTimer);
      gaeoMoodResetTimer = null;
    }
    if (nextMood === 'happy' || nextMood === 'shield') {
      gaeoMoodResetTimer = setTimeout(() => {
        if (gaeoMood === nextMood) gaeoMood = 'idle';
      }, 3400);
    }
    gaeoFace.render(clock ? clock.getElapsedTime() : 0, gaeoMood, pointerNorm.x, pointerNorm.y, focusedRoomId === 'gaeo');
  };

  if (!isModelMode) {
    registerInteractive('gaeo', gaeoGroup, [0.84, 0.86, 0.64], [0, 0.42, 0], (h, f, t) => {
      const active = Math.max(h, f);
      gaeoBounce *= 0.91;
      const bounceY = Math.sin(t * 14) * 0.028 * gaeoBounce;
      gaeoBodyPivot.position.y = 0.056 + Math.sin(t * 2.4) * 0.005 + Math.max(0, bounceY);

      // Playful foot tap when happy or hovered
      const tapSpeed = gaeoMood === 'happy' ? 11.0 : 3.4;
      const tapAmp = gaeoMood === 'happy' ? 0.14 : (0.04 + active * 0.05);
      gaeoRightLeg.rotation.z = 0.08 + Math.sin(t * tapSpeed) * tapAmp;
      gaeoLeftLeg.rotation.z = -Math.sin(t * tapSpeed * 0.5) * 0.025;

      // Expressive head tilt: looks UP at the elevated overview camera (-0.34 rad), levels eye-to-eye (-0.08) when focused!
      const baseLookUpX = -0.34 * (1 - f) - 0.08 * f;
      const targetHeadY = (f > 0.2 ? -0.14 : 0.06) + pointerNorm.x * (0.24 * active);
      const targetHeadX = baseLookUpX + (gaeoMood === 'thinking' ? -0.12 : 0) - pointerNorm.y * (0.14 * active);
      const targetHeadZ = gaeoMood === 'shield'
        ? Math.sin(t * 24) * 0.11 * gaeoBounce
        : Math.sin(t * 1.8) * 0.04 + (gaeoMood === 'happy' ? Math.sin(t * 9) * 0.07 : 0);

      gaeoHeadPivot.rotation.y += (targetHeadY - gaeoHeadPivot.rotation.y) * 0.12;
      gaeoHeadPivot.rotation.x += (targetHeadX - gaeoHeadPivot.rotation.x) * 0.12;
      gaeoHeadPivot.rotation.z += (targetHeadZ - gaeoHeadPivot.rotation.z) * 0.14;

      // Subtle cyan glow boost on headphones & dock when hovered or focused
      matGaeoCyan.emissiveIntensity = 0.95 + active * 0.6 + Math.sin(t * 3.2) * 0.12;
      gaeoFaceMat.emissiveIntensity = 1.24 + active * 0.26;
    });
  }

  // Hover-Only Labels (Zero dash, Zero numbers)
  const pinElements = new Map();
  let switchPinEl = null;
  const switchAnchor = new THREE.Vector3(0.56, 1.32, -0.68);
  if (pinsLayerEl) {
    pinsLayerEl.innerHTML = '';
    ATELIER_ROOMS.forEach((room) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'atelier-pin'; btn.dataset.room = room.id;
      btn.innerHTML = `<span class="atelier-pin-label">${room.label}</span>`;
      btn.addEventListener('click', () => { if (!focusedRoomId && !isTransitioning) focusRoom(room.id); });
      pinsLayerEl.appendChild(btn);
      pinElements.set(room.id, { el: btn, anchor: new THREE.Vector3(...room.pinOffset) });
    });
    // Companion hover label for Dev-Gaeo (not in ATELIER_ROOMS)
    const gaeoPinBtn = document.createElement('button');
    gaeoPinBtn.type = 'button'; gaeoPinBtn.className = 'atelier-pin'; gaeoPinBtn.dataset.room = 'gaeo';
    gaeoPinBtn.innerHTML = '<span class="atelier-pin-label">Dev-Gaeo</span>';
    gaeoPinBtn.addEventListener('click', () => { if (!focusedRoomId && !isTransitioning) focusRoom('gaeo'); });
    pinsLayerEl.appendChild(gaeoPinBtn);
    pinElements.set('gaeo', { el: gaeoPinBtn, anchor: new THREE.Vector3(-3.46, 0.94, 1.62) });
    // Square Studio Speaker music toggle hover pin
    speakerPinEl = document.createElement('button');
    speakerPinEl.type = 'button'; speakerPinEl.className = 'atelier-pin'; speakerPinEl.dataset.room = 'speaker';
    syncSpeakerPinText();
    speakerPinEl.addEventListener('click', () => { if (!focusedRoomId && !isTransitioning) toggleSpeakerMusic(); });
    pinsLayerEl.appendChild(speakerPinEl);
    switchPinEl = document.createElement('button');
    switchPinEl.type = 'button'; switchPinEl.className = 'atelier-pin';
    switchPinEl.innerHTML = `<span class="atelier-pin-label">Light Mode</span>`;
    pinsLayerEl.appendChild(switchPinEl);
  }

  // =========================================================================
  // Dark <-> Light Workspace Theme Controller + Dangling Pull-Switch Physics
  // =========================================================================
  let isLightMode = initialTheme === 'light';
  let isSwitchHovered = false;
  let isPullingSwitch = false;
  const switchSway = { amp: 0, phase: 0 };
  // lampOn: 1 = Desk Lamp ON (Dark Mode), 0 = Desk Lamp OFF (Light Mode)
  // roomOn: 0 = Room Ceiling Light OFF (Dark Mode), 1 = Room Ceiling Light ON from top of room (Light Mode)
  const themeMix = { lampOn: isLightMode ? 0 : 1, roomOn: isLightMode ? 1 : 0 };

  const darkCol = {
    fog: new THREE.Color(0x050608),
    ambient: new THREE.Color(0x131724),
    wall: new THREE.Color(0x07080d),
    door: new THREE.Color(0x08090f),
    doorGap: new THREE.Color(0x020204),
    baseboard: new THREE.Color(0x0b0c10),
    diffuserOn: new THREE.Color(0xfff7e6),
    diffuserOff: new THREE.Color(0x1b1f28),
    ring: new THREE.Color(0xfff0c8),
    veil: new THREE.Color(0x040509),
    outline: new THREE.Color(0xeef4ff)
  };
  const lightCol = {
    fog: new THREE.Color(0xe0e2e6),
    ambient: new THREE.Color(0xf0f1f4),
    wall: new THREE.Color(0xe4e6ea),
    door: new THREE.Color(0xdadce1),
    doorGap: new THREE.Color(0xbac0c8),
    baseboard: new THREE.Color(0xcfd2d8),
    ring: new THREE.Color(0x38bdf8),
    veil: new THREE.Color(0xdce0e6),
    outline: new THREE.Color(0x0f172a)
  };

  const applyThemeMix = () => {
    const l = themeMix.lampOn; // 1 in Dark Mode (desk lamp ON), 0 in Light Mode (desk lamp OFF)
    const r = themeMix.roomOn; // 0 in Dark Mode (ceiling light OFF), 1 in Light Mode (ceiling light ON from top of room)
    if (!isModelMode) {
      // Desk Lamp: clearly glowing warm ON in Dark Mode -> clearly dark unlit OFF in Light Mode!
      lampDiffuserMat.color.copy(darkCol.diffuserOff).lerp(darkCol.diffuserOn, l);
      lampHaloSprite.visible = l > 0.01;
      lampHaloMat.opacity = l * 0.42;
      lampConeMesh.visible = l > 0.01;
      lampConeMat.opacity = l * 0.24;
      switchRingMat.color.copy(lightCol.ring).lerp(darkCol.ring, l);

      // Room Ceiling Light from the TOP of the room (clean gallery off-white — crisp white, zero blinding glare!)
      ceilingHemi.intensity = r * 0.85;
      overheadSpot.intensity = r * 42;
      overheadBounce.intensity = r * 3.8;

      // Room atmosphere responding cleanly to the ceiling light turning ON/OFF
      scene.fog.color.copy(darkCol.fog).lerp(lightCol.fog, r);
      scene.fog.density = 0.036 - r * 0.017;
      ambient.color.copy(darkCol.ambient).lerp(lightCol.ambient, r);
      ambient.intensity = 0.65 + r * 0.05;
      rimDir.intensity = 1.15 - r * 0.15;
      matWall.color.copy(darkCol.wall).lerp(lightCol.wall, r);
      matDoorPanel.color.copy(darkCol.door).lerp(lightCol.door, r);
      matDoorGap.color.copy(darkCol.doorGap).lerp(lightCol.doorGap, r);
      matBaseboard.color.copy(darkCol.baseboard).lerp(lightCol.baseboard, r);
      veilMat.color.copy(darkCol.veil).lerp(lightCol.veil, r);
      renderer.toneMappingExposure = 1.24 - r * 0.24;
      interactiveMap.forEach((entry) => {
        if (entry.outlineMat) entry.outlineMat.color.copy(darkCol.outline).lerp(lightCol.outline, r);
      });
    }
  };

  const swapSurfacesForTheme = (light) => {
    if (isModelMode) return;
    matDeskSlate.map = light ? slateTexLight.map : slateTexDark.map;
    matDeskSlate.needsUpdate = true;
    matStudioFloor.map = light ? tiledFloorLight : tiledFloorDark;
    matStudioFloor.needsUpdate = true;
    renderer.shadowMap.needsUpdate = true;
  };

  const setLightMode = (light, animate = true) => {
    isLightMode = Boolean(light);
    if (switchPinEl) {
      const lbl = switchPinEl.querySelector('.atelier-pin-label');
      if (lbl) lbl.textContent = isLightMode ? 'Dark Mode' : 'Light Mode';
    }
    if (animate && window.gsap) {
      window.gsap.killTweensOf(themeMix);
      if (isLightMode) {
        // Switching to Light Mode: Desk Lamp clicks OFF first -> Ceiling Room Light blooms ON from top of room!
        const tl = window.gsap.timeline({ onUpdate: applyThemeMix });
        tl.to(themeMix, { lampOn: 0.0, duration: 0.14, ease: 'power3.in' }, 0)
          .add(() => swapSurfacesForTheme(true), 0.20)
          .to(themeMix, { roomOn: 1.0, duration: 0.58, ease: 'power2.out' }, 0.12);
      } else {
        // Switching to Dark Mode: Ceiling Room Light shuts OFF -> Desk Lamp clicks back ON lighting the whole desk!
        const tl = window.gsap.timeline({ onUpdate: applyThemeMix });
        tl.to(themeMix, { roomOn: 0.0, duration: 0.34, ease: 'power2.inOut' }, 0)
          .add(() => swapSurfacesForTheme(false), 0.16)
          .to(themeMix, { lampOn: 1.0, duration: 0.24, ease: 'power2.out' }, 0.18);
      }
    } else {
      swapSurfacesForTheme(isLightMode);
      themeMix.lampOn = isLightMode ? 0 : 1;
      themeMix.roomOn = isLightMode ? 1 : 0;
      applyThemeMix();
    }
    onThemeChange?.(isLightMode ? 'light' : 'dark');
  };

  const pullLightSwitch = () => {
    if (isPullingSwitch || isModelMode) return;
    isPullingSwitch = true;
    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(switchPullGroup.position);
      gsap.killTweensOf(switchSway);
      const tl = gsap.timeline({ onComplete: () => { isPullingSwitch = false; } });
      tl.to(switchPullGroup.position, {
        y: -0.24, duration: 0.15, ease: 'power2.out',
        onComplete: () => setLightMode(!isLightMode, true)
      }).to(switchPullGroup.position, {
        y: 0, duration: 0.34, ease: 'back.out(2.4)'
      });
      switchSway.amp = 0.22;
      switchSway.phase = 0;
      gsap.to(switchSway, { amp: 0, duration: 1.9, ease: 'power2.out' });
    } else {
      setLightMode(!isLightMode, false);
      isPullingSwitch = false;
    }
  };

  // Always initialize lighting state cleanly (Dark = Lamp ON / Ceiling OFF; Light = Lamp OFF / Ceiling ON)
  setLightMode(isLightMode, false);

  // =========================================================================
  // Raycasting, Drag Carousel, Model Mode Orbit/Drag & Choreographed Timelines
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(-10, -10);
  const pointerNorm = { x: 0, y: 0 };
  let hoveredRoomId = null;
  let hoveredDrawerCard = null;
  let externalDrawerCard = null;
  let externalHoverId = null;
  let focusedRoomId = null;
  let selectedModelId = null;
  let isTransitioning = false;
  let isPaused = false;
  let rafId = null;

  // Model Mode Orbit / Pan / Drag-on-Desk State
  const modelOrbit = {
    isOrbiting: false,
    isPanning: false,
    isDraggingObj: false,
    dragRoomId: null,
    dragPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    dragOffset: new THREE.Vector3(),
    dragIntersect: new THREE.Vector3(),
    lastX: 0,
    lastY: 0,
    downX: 0,
    downY: 0,
    spherical: new THREE.Spherical()
  };

  const syncOrbitFromCamera = () => {
    const offset = camera.position.clone().sub(lookTarget);
    modelOrbit.spherical.setFromVector3(offset);
  };
  syncOrbitFromCamera();

  const updateSelectionBox = () => {
    if (!isModelMode) return;
    if (modelSelectionBox) {
      scene.remove(modelSelectionBox);
      modelSelectionBox.geometry?.dispose?.();
      modelSelectionBox = null;
    }
    if (selectedModelId && interactiveMap.has(selectedModelId)) {
      const grp = interactiveMap.get(selectedModelId).group;
      modelSelectionBox = new THREE.BoxHelper(grp, 0x38bdf8);
      scene.add(modelSelectionBox);
    }
  };

  const selectModelObject = (roomId) => {
    if (!isModelMode) return;
    selectedModelId = roomId || null;
    updateSelectionBox();
    onModelSelect?.(selectedModelId);
  };

  const emitObjectTransform = (roomId) => {
    const entry = interactiveMap.get(roomId);
    if (!entry || !onLayoutChange) return;
    const bp = basePositions.get(roomId) || { x: 0, y: 0, z: 0, rotY: 0, scale: 1 };
    bp.x = Number(entry.group.position.x.toFixed(3));
    bp.y = Number(entry.group.position.y.toFixed(3));
    bp.z = Number(entry.group.position.z.toFixed(3));
    bp.rotY = Number(entry.group.rotation.y.toFixed(3));
    bp.scale = Number(entry.group.scale.x.toFixed(3));
    basePositions.set(roomId, bp);
    onLayoutChange({
      type: 'object',
      roomId,
      transform: { ...bp }
    });
  };

  const getRoomCamera = (roomId) => {
    if (roomId === 'gaeo') {
      // Single 50% right chat panel -> frame front-left GAEO centered cleanly inside the left 50% viewport
      return {
        pos: [-2.30, 0.67, 3.18],
        target: [-2.92, 0.40, 1.46]
      };
    }
    const room = ATELIER_ROOMS.find((r) => r.id === roomId);
    if (!room) return null;
    const override = liveLayout?.roomCameras?.[roomId];
    return {
      pos: override?.pos || room.cameraPos,
      target: override?.target || room.cameraTarget
    };
  };

  const rebuildCreativeSlides = (items) => {
    const list = items || [];
    while (carouselRing.children.length > 0) {
      const ch = carouselRing.children[0];
      ch.geometry?.dispose?.();
      ch.material?.map?.dispose?.();
      ch.material?.dispose?.();
      carouselRing.remove(ch);
    }
    const count = Math.max(list.length, 1);
    list.forEach((item, i) => {
      const angle = (i / count) * Math.PI * 2;
      const slideTex = createCreativeSlideTexture(THREE, maxAniso, item, i);
      const slideMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.56, 0.38),
        new THREE.MeshBasicMaterial({ map: slideTex, transparent: true, opacity: 0.92, blending: THREE.NormalBlending, side: THREE.DoubleSide })
      );
      slideMesh.position.set(Math.sin(angle) * carouselRadius, 0.06, Math.cos(angle) * carouselRadius);
      slideMesh.rotation.y = angle;
      slideMesh.userData.skipOutline = true;
      carouselRing.add(slideMesh);
    });
  };

  const applySceneLayout = (nextLayout) => {
    if (!nextLayout) return;
    liveLayout = JSON.parse(JSON.stringify(nextLayout));
    if (studioAudio && liveLayout.audio) studioAudio.configure(liveLayout.audio);

    if (nextLayout.overviewCamera) {
      const ov = nextLayout.overviewCamera;
      if (Array.isArray(ov.pos) && ov.pos.length === 3) {
        overviewCamPos.x = ov.pos[0]; overviewCamPos.y = ov.pos[1]; overviewCamPos.z = ov.pos[2];
      }
      if (Array.isArray(ov.target) && ov.target.length === 3) {
        overviewCamTarget.x = ov.target[0]; overviewCamTarget.y = ov.target[1]; overviewCamTarget.z = ov.target[2];
      }
      if (ov.fov && camera.fov !== ov.fov) {
        camera.fov = Number(ov.fov) || 36;
        camera.updateProjectionMatrix();
      }
      if (!focusedRoomId && !isModelMode) {
        camera.position.set(overviewCamPos.x, overviewCamPos.y, overviewCamPos.z);
        lookTarget.set(overviewCamTarget.x, overviewCamTarget.y, overviewCamTarget.z);
      }
    }

    if (nextLayout.objects) {
      Object.entries(nextLayout.objects).forEach(([roomId, cfg]) => {
        const entry = interactiveMap.get(roomId);
        if (!entry || !cfg) return;
        const g = entry.group;
        if (typeof cfg.x === 'number') g.position.x = cfg.x;
        if (typeof cfg.y === 'number') g.position.y = cfg.y;
        if (typeof cfg.z === 'number') g.position.z = cfg.z;
        if (typeof cfg.rotY === 'number') g.rotation.y = cfg.rotY;
        const sc = typeof cfg.scale === 'number' ? Math.max(0.35, Math.min(2.5, cfg.scale)) : 1;
        g.scale.set(sc, sc, sc);
        g.visible = cfg.visible !== false;
        basePositions.set(roomId, { x: g.position.x, y: g.position.y, z: g.position.z, rotY: g.rotation.y, scale: sc });

        const pin = pinElements.get(roomId);
        if (pin) {
          pin.anchor.set(g.position.x, g.position.y + (roomId === 'projects' ? 1.56 : roomId === 'achievements' ? 1.32 : roomId === 'stack' ? -0.34 : 0.64), g.position.z);
          if (cfg.label) {
            const lbl = pin.el.querySelector('.atelier-pin-label');
            if (lbl) lbl.textContent = cfg.label;
          }
          pin.el.style.display = g.visible ? '' : 'none';
        }
      });
      if (modelSelectionBox) modelSelectionBox.update();
      renderer.shadowMap.needsUpdate = true;
    }

    if (nextLayout.theme?.deskTone && !isModelMode) {
      try { matDeskSlate.color.set(nextLayout.theme.deskTone).offsetHSL(0, 0, 0.35); } catch {}
    }
  };

  const updatePortfolioData = (nextData) => {
    if (!nextData) return;
    liveData = nextData;
    if (nextData.experience?.[0]) {
      currentClipExp = nextData.experience[0];
      currentClipIdx = 0;
      clipPageCanvas.draw(currentClipExp, 0, nextData.experience.length);
    }
    rebuildCreativeSlides(resolveArtTeaserSlides(nextData));
    if (focusedRoomId === 'projects' && nextData.projects?.[0]) {
      liveScreen.setProject(nextData.projects[0]);
      liveScreen.render(clock.getElapsedTime());
    }
  };

  if (liveLayout) applySceneLayout(liveLayout);

  const updateHoverState = (nextId) => {
    if (hoveredRoomId === nextId) return;
    hoveredRoomId = nextId;
    renderer.domElement.style.cursor = nextId && !focusedRoomId ? 'pointer' : 'default';
    pinElements.forEach(({ el }, id) => el.classList.toggle('is-hovered', id === nextId));
    onHoverChange?.(nextId);
  };

  function setExternalHover(roomId) { externalHoverId = roomId; updateHoverState(roomId); }

  const getPointerNDC = (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    return { nx, ny };
  };

  let pointerDirty = false;
  const onContextMenu = (e) => { if (isModelMode) e.preventDefault(); };

  // =========================================================================
  // Model Mode Non-Clipping Solid Collision Solver (Stops Cleanly — Zero Physics Pushing!)
  // =========================================================================
  const computeGroupCollisionBox = (group, outBox) => {
    outBox.makeEmpty();
    group.updateWorldMatrix(true, true);
    group.traverse((child) => {
      if (!child.isMesh || !child.visible) return;
      if (child.userData?.roomId || child.userData?.isOutline || child.userData?.skipLowPoly) return;
      if (child.material && child.material.visible === false) return;
      if (!child.geometry) return;
      if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
      if (child.geometry.boundingBox) {
        const b = child.geometry.boundingBox.clone().applyMatrix4(child.matrixWorld);
        outBox.union(b);
      }
    });
    return outBox;
  };

  const _tmpDragBox = new THREE.Box3();
  const _tmpOtherBox = new THREE.Box3();
  const _staticObstacleBoxes = new Map();

  const cacheStaticModelObstacles = (dragRoomId) => {
    _staticObstacleBoxes.clear();
    const PAD = 0.04;
    interactiveMap.forEach((entry, rid) => {
      if (rid === dragRoomId || !entry.group?.visible) return;
      const b = computeGroupCollisionBox(entry.group, new THREE.Box3());
      if (!b.isEmpty()) {
        b.expandByScalar(PAD);
        _staticObstacleBoxes.set(rid, b);
      }
    });
  };

  const collidesAtXZ = (dragRoomId, grp, testX, testZ) => {
    const ox = grp.position.x;
    const oz = grp.position.z;
    grp.position.x = testX;
    grp.position.z = testZ;
    computeGroupCollisionBox(grp, _tmpDragBox);
    grp.position.x = ox;
    grp.position.z = oz;
    if (_tmpDragBox.isEmpty()) return false;
    for (const [, otherBox] of _staticObstacleBoxes) {
      if (_tmpDragBox.intersectsBox(otherBox)) return true;
    }
    return false;
  };

  const moveModelObjectWithCollision = (roomId, targetX, targetZ) => {
    const grp = interactiveMap.get(roomId)?.group;
    if (!grp) return false;
    const clampX = Math.max(-3.9, Math.min(3.9, targetX));
    const clampZ = Math.max(-1.95, Math.min(2.15, targetZ));
    const prevX = grp.position.x;
    const prevZ = grp.position.z;
    if (!_staticObstacleBoxes.size) cacheStaticModelObstacles(roomId);

    let finalX = clampX;
    let finalZ = clampZ;
    let hitWall = false;

    if (collidesAtXZ(roomId, grp, clampX, clampZ)) {
      hitWall = true;
      // Slide cleanly along whichever single axis is unobstructed, or binary-search up to solid contact edge!
      const xClear = !collidesAtXZ(roomId, grp, clampX, prevZ);
      const zClear = !collidesAtXZ(roomId, grp, prevX, clampZ);
      if (xClear && !zClear) {
        finalX = clampX;
        let lo = 0, hi = 1;
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) * 0.5;
          if (!collidesAtXZ(roomId, grp, finalX, prevZ + (clampZ - prevZ) * mid)) lo = mid;
          else hi = mid;
        }
        finalZ = prevZ + (clampZ - prevZ) * lo;
      } else if (zClear && !xClear) {
        finalZ = clampZ;
        let lo = 0, hi = 1;
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) * 0.5;
          if (!collidesAtXZ(roomId, grp, prevX + (clampX - prevX) * mid, finalZ)) lo = mid;
          else hi = mid;
        }
        finalX = prevX + (clampX - prevX) * lo;
      } else {
        let lo = 0, hi = 1;
        for (let i = 0; i < 7; i++) {
          const mid = (lo + hi) * 0.5;
          if (!collidesAtXZ(roomId, grp, prevX + (clampX - prevX) * mid, prevZ + (clampZ - prevZ) * mid)) lo = mid;
          else hi = mid;
        }
        finalX = prevX + (clampX - prevX) * lo;
        finalZ = prevZ + (clampZ - prevZ) * lo;
      }
    }

    grp.position.x = finalX;
    grp.position.z = finalZ;
    if (modelSelectionBox) {
      modelSelectionBox.update();
      if (modelSelectionBox.material?.color) {
        modelSelectionBox.material.color.setHex(hitWall ? 0xf59e0b : 0x7dd3fc);
      }
    }
    return hitWall;
  };

  const onPointerDown = (e) => {
    if (isPaused) return;
    const { nx, ny } = getPointerNDC(e);
    pointerNDC.set(nx, ny);

    if (isModelMode) {
      modelOrbit.lastX = e.clientX;
      modelOrbit.lastY = e.clientY;
      modelOrbit.downX = e.clientX;
      modelOrbit.downY = e.clientY;

      if (e.button === 2 || e.shiftKey) {
        modelOrbit.isPanning = true;
        renderer.domElement.style.cursor = 'move';
        return;
      }

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length) {
        const rid = hits[0].object.userData.roomId;
        selectModelObject(rid);
        const grp = interactiveMap.get(rid)?.group;
        if (grp) {
          modelOrbit.isDraggingObj = true;
          modelOrbit.dragRoomId = rid;
          cacheStaticModelObstacles(rid);
          modelOrbit.dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), grp.position);
          if (raycaster.ray.intersectPlane(modelOrbit.dragPlane, modelOrbit.dragIntersect)) {
            modelOrbit.dragOffset.copy(grp.position).sub(modelOrbit.dragIntersect);
          }
          renderer.domElement.style.cursor = 'grabbing';
          return;
        }
      }

      modelOrbit.isOrbiting = true;
      syncOrbitFromCamera();
      renderer.domElement.style.cursor = 'grabbing';
      return;
    }

    if (focusedRoomId === 'creative') {
      isDraggingCarousel = true; dragStartX = e.clientX; dragStartAngle = carouselAngle;
      renderer.domElement.style.cursor = 'grabbing';
    }
  };

  const onPointerUp = () => {
    if (isModelMode) {
      if (modelOrbit.isDraggingObj && modelOrbit.dragRoomId) {
        const rid = modelOrbit.dragRoomId;
        if (modelSelectionBox?.material?.color) modelSelectionBox.material.color.setHex(0x7dd3fc);
        emitObjectTransform(rid);
        onLayoutChange?.({ type: 'dragEnd', roomId: rid });
      }
      _staticObstacleBoxes.clear();
      modelOrbit.isOrbiting = false;
      modelOrbit.isPanning = false;
      modelOrbit.isDraggingObj = false;
      modelOrbit.dragRoomId = null;
      renderer.domElement.style.cursor = 'default';
      return;
    }
    if (isDraggingCarousel) {
      isDraggingCarousel = false;
      renderer.domElement.style.cursor = focusedRoomId === 'creative' ? 'grab' : 'default';
    }
  };

  const onPointerMove = (e) => {
    if (isPaused) return;
    const { nx, ny } = getPointerNDC(e);
    pointerNDC.set(nx, ny); pointerNorm.x = nx; pointerNorm.y = ny;

    if (isModelMode) {
      const dx = e.clientX - modelOrbit.lastX;
      const dy = e.clientY - modelOrbit.lastY;
      modelOrbit.lastX = e.clientX;
      modelOrbit.lastY = e.clientY;

      if (modelOrbit.isDraggingObj && modelOrbit.dragRoomId) {
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(modelOrbit.dragPlane, modelOrbit.dragIntersect)) {
          const grp = interactiveMap.get(modelOrbit.dragRoomId)?.group;
          if (grp) {
            const nextX = modelOrbit.dragIntersect.x + modelOrbit.dragOffset.x;
            const nextZ = modelOrbit.dragIntersect.z + modelOrbit.dragOffset.z;
            moveModelObjectWithCollision(modelOrbit.dragRoomId, nextX, nextZ);
            emitObjectTransform(modelOrbit.dragRoomId);
          }
        }
        return;
      }

      if (modelOrbit.isOrbiting) {
        modelOrbit.spherical.theta -= dx * 0.007;
        modelOrbit.spherical.phi = Math.max(0.18, Math.min(Math.PI * 0.48, modelOrbit.spherical.phi - dy * 0.007));
        const offset = new THREE.Vector3().setFromSpherical(modelOrbit.spherical);
        camera.position.copy(lookTarget).add(offset);
        camera.lookAt(lookTarget);
        return;
      }

      if (modelOrbit.isPanning) {
        const panSpeed = modelOrbit.spherical.radius * 0.0014;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
        const delta = right.multiplyScalar(-dx * panSpeed).add(up.multiplyScalar(dy * panSpeed));
        camera.position.add(delta);
        lookTarget.add(delta);
        camera.lookAt(lookTarget);
        return;
      }
      return;
    }

    if (isDraggingCarousel && focusedRoomId === 'creative') {
      carouselAngle = dragStartAngle + (e.clientX - dragStartX) * 0.008;
      return;
    }
    lastPointerIsTouch = e.pointerType === 'touch';
    if (!lastPointerIsTouch) pointerDirty = true;
  };

  const onPointerLeave = () => {
    if (isModelMode || externalHoverId) return;
    if (isSwitchHovered) {
      isSwitchHovered = false;
      if (switchPinEl) switchPinEl.classList.remove('is-hovered');
      pullWeight.scale.setScalar(1.0);
    }
    if (isSpeakerHovered) {
      isSpeakerHovered = false;
      if (speakerPinEl) speakerPinEl.classList.remove('is-hovered');
    }
    hoveredDrawerCard = null;
    updateHoverState(null);
  };

  const onWheel = (e) => {
    if (!isModelMode || isPaused) return;
    e.preventDefault();
    syncOrbitFromCamera();
    modelOrbit.spherical.radius = Math.max(2.0, Math.min(18.0, modelOrbit.spherical.radius * (1 + e.deltaY * 0.001)));
    const offset = new THREE.Vector3().setFromSpherical(modelOrbit.spherical);
    camera.position.copy(lookTarget).add(offset);
    camera.lookAt(lookTarget);
  };

  const onPointerClick = (e) => {
    if (isPaused || isTransitioning) return;
    if (isModelMode) {
      const moved = Math.hypot(e.clientX - modelOrbit.downX, e.clientY - modelOrbit.downY);
      if (moved > 5) return;
      const { nx, ny } = getPointerNDC(e);
      pointerNDC.set(nx, ny);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      selectModelObject(hits.length ? hits[0].object.userData.roomId : null);
      return;
    }

    const { nx, ny } = getPointerNDC(e);
    pointerNDC.set(nx, ny);
    raycaster.setFromCamera(pointerNDC, camera);

    if (focusedRoomId === 'about') {
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && hits[0].object.userData.roomId === 'about') swapIdentityCard();
      return;
    }
    if (focusedRoomId === 'contact') {
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && hits[0].object.userData.roomId === 'contact') {
        window.location.href = liveData?.contact?.email || 'mailto:ricksmer.cabatingan@cit.edu';
      }
      return;
    }
    if (focusedRoomId === 'gaeo') {
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && hits[0].object.userData.roomId === 'gaeo') {
        setGaeoMood('happy');
      }
      return;
    }
    if (focusedRoomId) return;

    // Dangling Lamp Pull-Chain Light Switch click check (pulls down & toggles Dark/Light Mode!)
    const swHits = raycaster.intersectObject(switchHitMesh, false);
    if (swHits.length) {
      pullLightSwitch();
      return;
    }

    // 3D Square Studio Speaker toggle click check (flips physical switch & toggles ambient music!)
    const spkHits = raycaster.intersectObject(speakerHitMesh, false);
    if (spkHits.length) {
      toggleSpeakerMusic();
      return;
    }

    // Stealth 3D Safe Box click check (triggers password prompt — no hover highlight!)
    if (onSafeClick) {
      const safeHits = raycaster.intersectObject(safeHitMesh, false);
      if (safeHits.length) {
        if (window.gsap) {
          window.gsap.fromTo(safeHandlePivot.rotation, { z: 0 }, { z: -0.45, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.inOut' });
        }
        onSafeClick();
        return;
      }
    }

    // On touch devices, raycast directly on tap so mobile landscape needs no hover!
    let targetRoom = hoveredRoomId;
    if (!targetRoom) {
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length) targetRoom = hits[0].object.userData.roomId;
    }
    if (targetRoom) focusRoom(targetRoom);
  };

  renderer.domElement.addEventListener('contextmenu', onContextMenu);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  renderer.domElement.addEventListener('click', onPointerClick);

  function focusRoom(roomId) {
    if (isModelMode) {
      selectModelObject(roomId);
      const cam = getRoomCamera(roomId);
      if (cam && window.gsap) {
        window.gsap.to(camera.position, { x: cam.pos[0], y: cam.pos[1], z: cam.pos[2], duration: 0.6, ease: 'power2.inOut', onUpdate: () => camera.lookAt(lookTarget), onComplete: syncOrbitFromCamera });
        window.gsap.to(lookTarget, { x: cam.target[0], y: cam.target[1], z: cam.target[2], duration: 0.6, ease: 'power2.inOut' });
      }
      return;
    }
    const cam = getRoomCamera(roomId);
    if (!cam) return;
    updateHoverState(null);
    if (isSwitchHovered) { isSwitchHovered = false; switchPinEl?.classList.remove('is-hovered'); pullWeight.scale.setScalar(1.0); }
    if (isSpeakerHovered) { isSpeakerHovered = false; speakerPinEl?.classList.remove('is-hovered'); }
    focusedRoomId = roomId;
    isTransitioning = true;
    renderer.domElement.style.cursor = roomId === 'creative' ? 'grab' : (roomId === 'about' || roomId === 'contact') ? 'pointer' : 'default';
    if (pinsLayerEl) pinsLayerEl.classList.add('is-hidden');
    if (orbPromptEl) orbPromptEl.classList.remove('is-visible');
    if (roomId !== 'reviews') setPeerReviewNote(null, 0, 0, true);

    const orbRestX = basePositions.get('contact')?.x ?? 3.08;
    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(camera.position); gsap.killTweensOf(lookTarget);
      gsap.killTweensOf(orbGroup.position); gsap.killTweensOf(penAnim);
      gsap.killTweensOf(cardsAnim); gsap.killTweensOf(coffeeAnim);

      if (roomId === 'about') {
        const tl = gsap.timeline();
        tl.to(orbGroup.position, { x: orbRestX + 1.47, duration: 0.42, ease: 'power2.inOut' })
          .to(cardsAnim, { float: 1, spread: 1, duration: 0.5, ease: 'power3.out' }, '-=0.14');
      } else {
        gsap.to(orbGroup.position, { x: orbRestX, duration: 0.55, ease: 'power2.out' });
      }

      if (roomId === 'creative') {
        const tl = gsap.timeline();
        tl.to(penAnim, { lift: 1, duration: 0.54, ease: 'power3.out' })
          .to(penAnim, { proj: 1, duration: 0.44, ease: 'back.out(1.2)' });
      }

      if (roomId === 'coffee') {
        const tl = gsap.timeline();
        tl.to(coffeeAnim, { lid: 1, duration: 0.42, ease: 'power2.out' })
          .to(coffeeAnim, { fly: 1, duration: 0.48, ease: 'power2.out' }, '-=0.1');
      }

      if (roomId === 'gaeo') {
        setGaeoMood('happy');
      }

      gsap.to(camera.position, { x: cam.pos[0], y: cam.pos[1], z: cam.pos[2], duration: 0.78, ease: 'power3.inOut' });
      gsap.to(lookTarget, {
        x: cam.target[0], y: cam.target[1], z: cam.target[2], duration: 0.78, ease: 'power3.inOut',
        onComplete: () => { isTransitioning = false; }
      });
    } else {
      camera.position.set(...cam.pos); lookTarget.set(...cam.target); isTransitioning = false;
    }
    onSelectRoom?.(roomId);
  }

  function resetCamera() {
    const prevRoom = focusedRoomId;
    focusedRoomId = null;
    hoveredDrawerCard = null;
    isTransitioning = true;
    liveScreen.setProject(null);
    previewAchievement(null);
    previewCertification(null);
    setPeerReviewNote(null, 0, 0, true);
    if (prevRoom === 'gaeo') setGaeoMood('idle');
    if (pinsLayerEl) pinsLayerEl.classList.remove('is-hidden');
    if (orbPromptEl) orbPromptEl.classList.remove('is-visible');

    const orbRestX = basePositions.get('contact')?.x ?? 3.08;
    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(camera.position); gsap.killTweensOf(lookTarget);
      gsap.killTweensOf(orbGroup.position); gsap.killTweensOf(penAnim);
      gsap.killTweensOf(cardsAnim); gsap.killTweensOf(coffeeAnim);

      if (prevRoom === 'about') {
        const tl = gsap.timeline();
        tl.to(cardsAnim, { spread: 0, float: 0, duration: 0.44, ease: 'power2.inOut' })
          .to(orbGroup.position, { x: orbRestX, duration: 0.48, ease: 'power2.out' });
      } else {
        cardsAnim.spread = 0; cardsAnim.float = 0;
        gsap.to(orbGroup.position, { x: orbRestX, duration: 0.55, ease: 'power2.out' });
      }

      if (prevRoom === 'creative') {
        const tl = gsap.timeline();
        tl.to(penAnim, { proj: 0, duration: 0.3, ease: 'power2.in' })
          .to(penAnim, { lift: 0, duration: 0.46, ease: 'power2.inOut' });
      } else { penAnim.proj = 0; penAnim.lift = 0; }

      if (prevRoom === 'coffee') {
        const tl = gsap.timeline();
        tl.to(coffeeAnim, { fly: 0, duration: 0.34, ease: 'power2.in' })
          .to(coffeeAnim, { lid: 0, duration: 0.38, ease: 'power2.inOut' });
      } else { coffeeAnim.fly = 0; coffeeAnim.lid = 0; }

      gsap.to(camera.position, { x: overviewCamPos.x, y: overviewCamPos.y, z: overviewCamPos.z, duration: 0.72, ease: 'power3.out' });
      gsap.to(lookTarget, {
        x: overviewCamTarget.x, y: overviewCamTarget.y, z: overviewCamTarget.z, duration: 0.72, ease: 'power3.out',
        onComplete: () => { isTransitioning = false; syncOrbitFromCamera(); }
      });
    } else {
      camera.position.set(overviewCamPos.x, overviewCamPos.y, overviewCamPos.z);
      lookTarget.set(overviewCamTarget.x, overviewCamTarget.y, overviewCamTarget.z);
      isTransitioning = false;
      syncOrbitFromCamera();
    }
  }

  // Silky-Smooth Dual-Faced Paper-Curl Book Flip (Zero Jitter, Zero Clipping!)
  const setBookSpread = (leftData, rightData, direction = 1, instant = false) => {
    const gsap = window.gsap;
    const resolvedPortrait = liveData?.profile?.portraitImage || liveData?.identity?.portraitImage || 'https://dccpthjjdrlzfyazjgvt.supabase.co/storage/v1/object/public/portfolio-assets/profile/ricksmer-portrait.jpg?v=1797815584917';
    const enrichedLeft = leftData?.portrait
      ? { ...leftData, portraitImage: resolvedPortrait, name: liveData?.profile?.name || 'Ricksmer Cabatingan' }
      : leftData;

    if (activeBookFlipTween) {
      activeBookFlipTween.kill();
      activeBookFlipTween = null;
    }

    if (!gsap || instant || !curBookLeft || !curBookRight) {
      curBookLeft = enrichedLeft;
      curBookRight = rightData;
      leftPageCanvas.draw(enrichedLeft);
      rightPageCanvas.draw(rightData);
      bookLeafGroup.visible = false;
      return;
    }

    const forward = direction > 0;
    if (forward) {
      // Forward turn: leaf carries outgoing RIGHT on front & incoming LEFT on back; reveal new RIGHT underneath immediately!
      flipFrontCanvas.draw(curBookRight);
      flipBackCanvas.draw(enrichedLeft);
      rightPageCanvas.draw(rightData);
    } else {
      // Backward turn: leaf carries outgoing LEFT on back & incoming RIGHT on front; reveal new LEFT underneath immediately!
      flipBackCanvas.draw(curBookLeft);
      flipFrontCanvas.draw(rightData);
      leftPageCanvas.draw(enrichedLeft);
    }

    curBookLeft = enrichedLeft;
    curBookRight = rightData;

    const frontPos = bookLeafFrontGeo.attributes.position;
    const backPos = bookLeafBackGeo.attributes.position;
    const applyBend = (p) => {
      const clampedP = Math.max(0, Math.min(1, p));
      const baseAngle = clampedP * Math.PI;
      const lift = Math.sin(clampedP * Math.PI);
      const arch = lift * 0.22;
      // Gently clear both pages throughout the arc so zero clipping occurs at start or finish
      const clearanceY = lift * 0.025;
      for (let i = 0; i < frontPos.count; i++) {
        const bx = bookLeafBasePos[i * 3];
        const bz = bookLeafBasePos[i * 3 + 2];
        const u = bx / 1.42;
        const lag = Math.sin(u * Math.PI * 0.85) * arch * (forward ? 0.85 : -0.85);
        const localAngle = Math.max(0, Math.min(Math.PI, baseAngle - lag));
        const nx = Math.cos(localAngle) * bx;
        const ny = Math.sin(localAngle) * bx + Math.sin(u * Math.PI) * arch * 0.42 + clearanceY;
        frontPos.setXYZ(i, nx, ny, bz);
        backPos.setXYZ(i, nx, ny, bz);
      }
      frontPos.needsUpdate = true;
      backPos.needsUpdate = true;
      bookLeafFrontGeo.computeVertexNormals();
      bookLeafBackGeo.computeVertexNormals();
    };

    const state = { p: forward ? 0 : 1 };
    applyBend(state.p);
    bookLeafGroup.visible = true;

    activeBookFlipTween = gsap.to(state, {
      p: forward ? 1 : 0,
      duration: 0.58,
      ease: 'sine.inOut',
      onUpdate: () => applyBend(state.p),
      onComplete: () => {
        leftPageCanvas.draw(curBookLeft);
        rightPageCanvas.draw(curBookRight);
        bookLeafGroup.visible = false;
        activeBookFlipTween = null;
      }
    });
  };

  // Real Clipboard Paper Curl
  const setClipboardPage = (exp, idx, total, instant = false) => {
    const gsap = window.gsap;
    if (!gsap || instant) {
      currentClipExp = exp; currentClipIdx = idx;
      clipPageCanvas.draw(exp, idx, total);
      return;
    }
    if (currentClipExp) clipFlipCanvas.draw(currentClipExp, currentClipIdx, total);
    currentClipExp = exp; currentClipIdx = idx;
    clipPageCanvas.draw(exp, idx, total);

    clipLeafMesh.visible = true;
    const state = { p: 0 };
    const posAttr = clipLeafGeo.attributes.position;
    gsap.to(state, {
      p: 1, duration: 0.62, ease: 'power2.inOut',
      onUpdate: () => {
        const angle = state.p * Math.PI * 1.04;
        const curl = Math.sin(state.p * Math.PI) * 0.26;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = clipLeafBasePos[i * 3];
          const bz = clipLeafBasePos[i * 3 + 2];
          const v = bz / 1.32;
          const localAngle = Math.max(0, angle - Math.sin(v * Math.PI * 0.85) * curl);
          const nz = Math.cos(localAngle) * bz;
          const ny = Math.sin(localAngle) * bz + Math.sin(v * Math.PI) * curl * 0.42;
          posAttr.setXYZ(i, bx, ny, nz);
        }
        posAttr.needsUpdate = true;
      },
      onComplete: () => { clipLeafMesh.visible = false; }
    });
  };

  // =========================================================================
  // Live Render Loop
  // =========================================================================
  const clock = new THREE.Clock();
  const projVec = new THREE.Vector3();
  const orbCenterVec = new THREE.Vector3();
  let lastScreenDraw = 0;
  let veilAlpha = 0;
  let lastVeilRoomId = null;

  // Real-time Adaptive FPS / Dynamic Resolution Scaler (keeps laptops at smooth 60fps!)
  let drsFrames = 0;
  let drsWindowStart = performance.now();
  let drsGoodWindows = 0;

  const tick = () => {
    if (isPaused) { rafId = null; return; }
    rafId = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    if (!isModelMode) {
      drsFrames++;
      if (drsFrames >= 32) {
        const nowMs = performance.now();
        const elapsed = Math.max(1, nowMs - drsWindowStart);
        const fps = (drsFrames * 1000) / elapsed;
        drsFrames = 0;
        drsWindowStart = nowMs;
        if (fps < 42) {
          drsGoodWindows = 0;
          ecoPerfMode = true;
          const nextDpr = Math.max(0.7, Number((currentDpr - 0.14).toFixed(2)));
          if (nextDpr < currentDpr - 0.02) {
            currentDpr = nextDpr;
            renderer.setPixelRatio(currentDpr);
          }
        } else if (fps > 56 && currentDpr < maxDpr) {
          drsGoodWindows++;
          if (drsGoodWindows >= 3) {
            drsGoodWindows = 0;
            currentDpr = Math.min(maxDpr, Number((currentDpr + 0.08).toFixed(2)));
            renderer.setPixelRatio(currentDpr);
          }
        } else {
          drsGoodWindows = 0;
        }
      }
    }

    if (isModelMode) {
      camera.lookAt(lookTarget);
      if (modelSelectionBox) modelSelectionBox.update();
      renderer.render(scene, camera);
      return;
    }

    const screenInterval = focusedRoomId === 'projects' ? 0.12 : (ecoPerfMode ? 0.45 : (isTouchDevice ? 0.18 : 0.16));
    if (t - lastScreenDraw >= screenInterval) { lastScreenDraw = t; liveScreen.render(t); }
    const gaeoInterval = focusedRoomId === 'gaeo' ? 0.075 : (hoveredRoomId === 'gaeo' ? 0.10 : (ecoPerfMode ? 0.40 : 0.20));
    if (t - lastGaeoDraw >= gaeoInterval) {
      lastGaeoDraw = t;
      gaeoFace.render(t, gaeoMood, pointerNorm.x, pointerNorm.y, focusedRoomId === 'gaeo');
    }

    trophyKnot.rotation.y = t * 0.35;

    const liveCreativeCount = Math.max(resolveArtTeaserSlides(liveData).length, 1);
    if (focusedRoomId === 'creative' && penAnim.proj > 0.7) {
      if (!isDraggingCarousel) carouselAngle -= 0.0042;
      carouselRing.rotation.y += (carouselAngle - carouselRing.rotation.y) * 0.14;
      holoGlowSprite.material.opacity = 0.64 + Math.sin(t * 4.2) * 0.1;

      const norm = ((-carouselRing.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const frontIdx = Math.round((norm / (Math.PI * 2)) * liveCreativeCount) % liveCreativeCount;
      if (frontIdx !== lastReportedCreativeIdx) {
        lastReportedCreativeIdx = frontIdx;
        onCreativeIndexChange?.(frontIdx);
      }
    }

    const sweepTargetX = Math.sin(t * 0.42) * 2.4 + pointerNorm.x * 1.1;
    const sweepTargetZ = 1.8 + Math.cos(t * 0.35) * 1.2;
    sweepLight.position.x += (sweepTargetX - sweepLight.position.x) * 0.04;
    sweepLight.position.z += (sweepTargetZ - sweepLight.position.z) * 0.04;
    const targetSweepIntensity = (2.6 - themeMix.roomOn * 2.1) * ((focusedRoomId === 'projects' || focusedRoomId === 'monograph') ? 0.28 : 1.0);
    sweepLight.intensity += (targetSweepIntensity - sweepLight.intensity) * 0.08;
    const bookLampDim = focusedRoomId === 'monograph' ? 0.52 : 1.0;
    // Desk lamp lights the entire desk in Dark Mode (lampOn = 1) and turns completely OFF in Light Mode (lampOn = 0)!
    const targetLampIntensity = themeMix.lampOn * (25.0 * bookLampDim + Math.sin(t * 0.75) * 1.2 * bookLampDim);
    lampSpot.intensity += (targetLampIntensity - lampSpot.intensity) * 0.14;

    // Natural gentle dangling pendulum sway + pull impulse on the lamp switch chain
    switchSway.phase += 0.14;
    switchChainPivot.rotation.z = Math.sin(t * 1.45) * 0.022 + Math.sin(switchSway.phase) * switchSway.amp;
    switchChainPivot.rotation.x = Math.cos(t * 1.1) * 0.012 + Math.cos(switchSway.phase * 0.8) * switchSway.amp * 0.35;

    // 3D Square Studio Speaker: pure realistic woofer boom-boom excursion + subtle cabinet vibration!
    if (studioAudio) {
      const musicOn = studioAudio.isPlaying();
      const pulse = studioAudio.getPulse();
      const thump = musicOn ? Math.pow(Math.max(0, pulse), 1.6) : 0;
      wooferPivot.position.z = 0.282 + thump * 0.026;
      const coneScale = 1 + thump * 0.055;
      wooferPivot.scale.set(coneScale, coneScale, 1);

      // Subtle tactile bass cabinet vibration & tiny thump on the beat (completely still when OFF)
      const cabScaleXZ = 1 + thump * 0.011;
      const cabScaleY = 1 + thump * 0.014;
      speakerGroup.scale.set(cabScaleXZ, cabScaleY, cabScaleXZ);
      speakerGroup.position.y = thump * 0.004;
      speakerGroup.rotation.z = musicOn ? Math.sin(t * 28) * thump * 0.006 : 0;
      speakerLedMat.color.setHex(musicOn ? 0x4ade80 : 0x18261d);
      speakerLedMat.emissiveIntensity = musicOn ? (1.65 + thump * 0.75) : 0.0;
      frontLedHalo.material.opacity = musicOn ? (0.72 + thump * 0.25) : 0.0;
    }

    if (!isTransitioning) {
      if (!focusedRoomId) {
        const panScale = lastPointerIsTouch ? 0 : 1;
        camera.position.x += (overviewCamPos.x + pointerNorm.x * 0.72 * panScale - camera.position.x) * 0.055;
        camera.position.y += (overviewCamPos.y + pointerNorm.y * 0.3 * panScale - camera.position.y) * 0.055;
        lookTarget.x += (overviewCamTarget.x + pointerNorm.x * 0.16 * panScale - lookTarget.x) * 0.055;
      } else {
        const cam = getRoomCamera(focusedRoomId);
        if (cam) {
          // Keep Monograph Book, Identity Cards & Pen Hologram rock-steady centered when focused!
          const panScale = (lastPointerIsTouch || focusedRoomId === 'monograph' || focusedRoomId === 'about' || focusedRoomId === 'creative') ? 0 : 1;
          camera.position.x += (cam.pos[0] + pointerNorm.x * 0.06 * panScale - camera.position.x) * 0.08;
          camera.position.y += (cam.pos[1] + pointerNorm.y * 0.03 * panScale - camera.position.y) * 0.08;
        }
      }
    }
    camera.lookAt(lookTarget);

    if (pointerDirty && !isTransitioning) {
      pointerDirty = false;
      raycaster.setFromCamera(pointerNDC, camera);
      if (!focusedRoomId && !externalHoverId) {
        const swHits = raycaster.intersectObject(switchHitMesh, false);
        const nowSw = swHits.length > 0;
        if (nowSw !== isSwitchHovered) {
          isSwitchHovered = nowSw;
          if (switchPinEl) switchPinEl.classList.toggle('is-hovered', nowSw);
          pullWeight.scale.setScalar(nowSw ? 1.15 : 1.0);
        }
        const spkHits = !nowSw ? raycaster.intersectObject(speakerHitMesh, false) : [];
        const nowSpk = spkHits.length > 0;
        if (nowSpk !== isSpeakerHovered) {
          isSpeakerHovered = nowSpk;
          if (speakerPinEl) speakerPinEl.classList.toggle('is-hovered', nowSpk);
        }
        if (nowSw || nowSpk) {
          updateHoverState(null);
          renderer.domElement.style.cursor = 'pointer';
        } else {
          const hits = raycaster.intersectObjects(hitMeshes, false);
          updateHoverState(hits.length ? hits[0].object.userData.roomId : null);
        }
      } else if (focusedRoomId === 'stack') {
        const cardHits = raycaster.intersectObjects(drawerCardMeshes, false);
        hoveredDrawerCard = cardHits.length ? cardHits[0].object : null;
        renderer.domElement.style.cursor = hoveredDrawerCard ? 'pointer' : 'default';
      }
    }

    if (focusedRoomId === 'stack') {
      const activeCard = hoveredDrawerCard || externalDrawerCard;
      drawerCardMeshes.forEach((card, idx) => {
        const target = card === activeCard ? 1 : 0;
        card.userData.hoverVal += (target - card.userData.hoverVal) * 0.16;
        const hv = card.userData.hoverVal;
        const floatBob = hv > 0.02 ? Math.sin(t * 4.4 + idx * 0.6) * 0.016 * hv : 0;
        card.position.y = card.userData.baseY + hv * 0.22 + floatBob;
        card.position.z = card.userData.baseZ + hv * 0.075;
        card.rotation.x = hv * 0.68;
        card.rotation.z = hv > 0.02 ? Math.sin(t * 3.2 + idx) * 0.045 * hv : 0;
        const topMat = Array.isArray(card.material) ? card.material[2] : null;
        if (topMat && topMat.emissive) {
          topMat.emissive.setHex(0x7dd3fc);
          topMat.emissiveIntensity = hv * 0.24;
        }
      });
    }

    let shadowDirty = false;
    interactiveMap.forEach((entry, roomId) => {
      const hTarget = roomId === hoveredRoomId && !focusedRoomId ? 1 : 0;
      const fTarget = roomId === focusedRoomId ? 1 : 0;
      const dh = hTarget - entry.hoverProgress;
      const df = fTarget - entry.focusProgress;
      // Only re-render shadow map when geometry actually opens/moves (focus changes), not on every mouse hover!
      if (Math.abs(df) > 0.005) shadowDirty = true;
      entry.hoverProgress += dh * 0.14;
      entry.focusProgress += df * 0.1;
      if (entry.outlineMat) entry.outlineMat.opacity = entry.hoverProgress * 0.82;
      entry.animateFn?.(entry.hoverProgress, entry.focusProgress, t);
    });
    if (shadowDirty) renderer.shadowMap.needsUpdate = true;

    const isPenDarkFocus = focusedRoomId === 'creative' && penAnim.proj > 0.05;
    const isHoverIsolating = !ecoPerfMode && Boolean(hoveredRoomId && !focusedRoomId);
    if (isPenDarkFocus) lastVeilRoomId = 'creative';
    else if (isHoverIsolating) lastVeilRoomId = hoveredRoomId;
    const targetVeil = isPenDarkFocus ? 0.74 * penAnim.proj : (isHoverIsolating ? 0.62 : 0.0);
    veilAlpha += (targetVeil - veilAlpha) * 0.11;

    if (veilAlpha > 0.004 && lastVeilRoomId) {
      const isoEntry = interactiveMap.get(lastVeilRoomId);
      renderer.autoClear = false;
      renderer.clear();
      camera.layers.set(0);
      renderer.render(scene, camera);
      veilMat.opacity = veilAlpha;
      renderer.render(veilScene, veilCamera);
      if (isoEntry) {
        if (isPenDarkFocus) renderer.clearDepth();
        setGroupLayer(isoEntry.group, 1);
        camera.layers.set(1);
        renderer.render(scene, camera);
        setGroupLayer(isoEntry.group, 0);
        camera.layers.set(0);
      }
      renderer.autoClear = true;
    } else {
      lastVeilRoomId = null;
      renderer.autoClear = true;
      camera.layers.set(0);
      renderer.render(scene, camera);
    }

    const w = hostEl.clientWidth, h = hostEl.clientHeight;
    if (!focusedRoomId) {
      // Only project & position the currently hovered pin (avoids 10 invisible DOM layout writes every frame!)
      if (hoveredRoomId && pinElements.has(hoveredRoomId)) {
        const { el, anchor } = pinElements.get(hoveredRoomId);
        projVec.copy(anchor).project(camera);
        el.style.transform = `translate3d(${((projVec.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-projVec.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
      } else if (isSwitchHovered && switchPinEl) {
        projVec.copy(switchAnchor).project(camera);
        switchPinEl.style.transform = `translate3d(${((projVec.x * 0.5 + 0.5) * w + 56).toFixed(1)}px, ${((-projVec.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(0, -50%)`;
      } else if (isSpeakerHovered && speakerPinEl) {
        projVec.copy(speakerAnchor).project(camera);
        speakerPinEl.style.transform = `translate3d(${((projVec.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-projVec.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    } else if (focusedRoomId === 'contact' && orbPromptEl) {
      orbCenterVec.set(orbGroup.position.x, orbSphere.position.y, orbGroup.position.z).project(camera);
      orbPromptEl.style.transform = `translate3d(${((orbCenterVec.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-orbCenterVec.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  };

  const pause = () => { isPaused = true; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } };
  const resume = () => { if (!isPaused) return; isPaused = false; clock.getDelta(); tick(); };
  let baseDesktopFov = 36;
  const applyResponsiveFov = (w, h) => {
    const aspect = w / Math.max(h, 1);
    const mobileWideBoost = (!isModelMode && aspect > 1.92 && h < 540)
      ? Math.min(7, (aspect - 1.82) * 14)
      : 0;
    camera.fov = baseDesktopFov + mobileWideBoost;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  const resize = () => {
    if (!hostEl) return;
    const w = Math.max(hostEl.clientWidth, 1);
    const h = Math.max(hostEl.clientHeight, 1);
    applyResponsiveFov(w, h);
    renderer.setSize(w, h);
  };
  applyResponsiveFov(Math.max(hostEl.clientWidth, 1), Math.max(hostEl.clientHeight, 1));

  let pausedByHidden = false;
  const onVisChange = () => {
    if (document.hidden) {
      if (!isPaused) { pausedByHidden = true; pause(); }
    } else if (pausedByHidden) {
      pausedByHidden = false; resume();
    }
  };
  document.addEventListener('visibilitychange', onVisChange);
  const getCameraSnapshot = () => ({
    pos: [Number(camera.position.x.toFixed(3)), Number(camera.position.y.toFixed(3)), Number(camera.position.z.toFixed(3))],
    target: [Number(lookTarget.x.toFixed(3)), Number(lookTarget.y.toFixed(3)), Number(lookTarget.z.toFixed(3))],
    fov: Math.round(camera.fov)
  });
  const setCameraSnapshot = ({ pos, target, fov } = {}) => {
    if (Array.isArray(pos) && pos.length === 3) camera.position.set(pos[0], pos[1], pos[2]);
    if (Array.isArray(target) && target.length === 3) lookTarget.set(target[0], target[1], target[2]);
    if (fov) { camera.fov = Number(fov); camera.updateProjectionMatrix(); }
    camera.lookAt(lookTarget);
    syncOrbitFromCamera();
  };

  // Unmistakable First-Person Human Eye-Blink Overlay (rock-solid explicit vh travel, zero idle edge shadow)
  const triggerPovBlink = (closeDur = 0.17, holdDur = 0.095, openDur = 0.24) => {
    const gsap = window.gsap;
    if (!gsap) return;
    let wrap = document.getElementById('pov-blink-overlay');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'pov-blink-overlay';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:10050;pointer-events:none;overflow:hidden;visibility:hidden;';
      const vig = document.createElement('div');
      vig.className = 'pov-lid-vig';
      vig.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse 72% 58% at 50% 50%, rgba(0,0,0,0) 28%, rgba(0,0,0,0.95) 100%);opacity:0;';
      const topLid = document.createElement('div');
      topLid.className = 'pov-lid-top';
      topLid.style.cssText = 'position:absolute;left:-14vw;right:-14vw;top:-78vh;height:62vh;background:#010205;box-shadow:0 28px 64px 28px #010205;border-bottom-left-radius:50% 18%;border-bottom-right-radius:50% 18%;will-change:transform;';
      const botLid = document.createElement('div');
      botLid.className = 'pov-lid-bot';
      botLid.style.cssText = 'position:absolute;left:-14vw;right:-14vw;bottom:-78vh;height:62vh;background:#010205;box-shadow:0 -28px 64px 28px #010205;border-top-left-radius:50% 18%;border-top-right-radius:50% 18%;will-change:transform;';
      wrap.append(vig, topLid, botLid);
      document.body.appendChild(wrap);
    }
    const vig = wrap.querySelector('.pov-lid-vig');
    const topLid = wrap.querySelector('.pov-lid-top');
    const botLid = wrap.querySelector('.pov-lid-bot');
    if (!topLid || !botLid) return;
    gsap.killTweensOf([vig, topLid, botLid]);
    wrap.style.visibility = 'visible';
    const btl = gsap.timeline({ onComplete: () => { wrap.style.visibility = 'hidden'; } });
    btl.fromTo(topLid, { y: '0vh' }, { y: '76vh', duration: closeDur, ease: 'power2.in' }, 0)
      .fromTo(botLid, { y: '0vh' }, { y: '-76vh', duration: closeDur, ease: 'power2.in' }, 0)
      .fromTo(vig, { opacity: 0 }, { opacity: 0.96, duration: closeDur, ease: 'power1.in' }, 0)
      .to(topLid, { y: '0vh', duration: openDur, ease: 'power2.out' }, closeDur + holdDur)
      .to(botLid, { y: '0vh', duration: openDur, ease: 'power2.out' }, closeDur + holdDur)
      .to(vig, { opacity: 0, duration: openDur, ease: 'power1.out' }, closeDur + holdDur);
  };

  // 3D Back-Wall Door Portal Transition -> Grounded Human POV: Blink, Walk AROUND Desk, Look at Handle, Grab & Open Door, Walk Through!
  const openCreativeDoorPortal = (onComplete) => {
    focusedRoomId = null;
    isTransitioning = true;
    updateHoverState(null);
    if (pinsLayerEl) pinsLayerEl.classList.add('is-hidden');
    if (orbPromptEl) orbPromptEl.classList.remove('is-visible');
    portalVestibule.visible = true;

    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(lookTarget);
      gsap.killTweensOf(penAnim);

      // Walk calmly AROUND the right side of the desk at grounded eye level to stand at arm's reach in front of the door handle!
      const walkPosCurve = new THREE.CatmullRomCurve3([
        camera.position.clone(),
        new THREE.Vector3(1.25, 1.55, 4.10),
        new THREE.Vector3(4.95, 1.24, 2.65),
        new THREE.Vector3(5.28, 1.15, -0.45),
        new THREE.Vector3(3.55, 1.12, -3.15),
        new THREE.Vector3(0.42, 0.88, -2.62)
      ], false, 'catmullrom', 0.45);

      // Gaze naturally ahead while walking, then lock directly DOWN onto the brushed-chrome door handle (0.76, -0.55, -4.53)!
      const walkLookCurve = new THREE.CatmullRomCurve3([
        lookTarget.clone(),
        new THREE.Vector3(3.1, 0.25, 1.2),
        new THREE.Vector3(4.85, 0.25, -1.2),
        new THREE.Vector3(2.2, 0.15, -3.6),
        new THREE.Vector3(0.65, -0.10, -4.55),
        new THREE.Vector3(0.76, -0.48, -4.53)
      ], false, 'catmullrom', 0.45);

      const S = povRig.S;
      const walkState = { t: 0 };
      const hs = { yOff: -0.52 * S, grip: 0, rx: 0.10, ry: -0.10, rz: 0.06, curl: 0.28, shOp: 0, swing: 0, env: 0 };
      const ptPos = new THREE.Vector3(), ptLook = new THREE.Vector3();
      const idleLocal = new THREE.Vector3();

      povRig.rigRoot.visible = true;
      povRig.shadowMesh.visible = true;

      const syncHandFrame = () => {
        camera.lookAt(lookTarget);
        idleLocal.set(0.30 * S, hs.yOff + Math.abs(hs.swing) * 0.022 * S * hs.env, -0.46 * S - hs.swing * 0.048 * S * hs.env);
        povRig.placeHandWithHandle(idleLocal, doorHandle, hs.grip, hs.rx, hs.ry, hs.rz, hs.curl);
        povRig.shadowMat.opacity = hs.shOp;
      };
      syncHandFrame();

      const tl = gsap.timeline();
      // 0. Clear natural human blink JUST BEFORE walking toward the door + mid-walk & doorway blinks!
      tl.add(() => triggerPovBlink(0.16, 0.085, 0.22), 0.06)
        .add(() => triggerPovBlink(0.14, 0.07, 0.20), 2.52)
        .add(() => triggerPovBlink(0.15, 0.075, 0.21), 5.34)
        // 1. Calmly deproject Digital Pen & bring up relaxed walking hand + floor shadow
        .to(penAnim, { proj: 0, lift: 0, duration: 0.65, ease: 'power2.inOut' }, 0)
        .to(hs, { yOff: -0.34 * S, shOp: 0.42, duration: 0.85, ease: 'power2.out', onUpdate: syncHandFrame }, 0.35)
        // 2. Unhurried grounded walk AROUND the desk right up to arm's reach of the door handle
        .to(walkState, {
          t: 1,
          duration: 3.65,
          ease: 'power1.inOut',
          onUpdate: () => {
            walkPosCurve.getPoint(walkState.t, ptPos);
            walkLookCurve.getPoint(walkState.t, ptLook);
            hs.env = Math.sin(walkState.t * Math.PI);
            hs.swing = Math.sin(walkState.t * Math.PI * 12);
            camera.position.set(ptPos.x, ptPos.y + hs.swing * 0.044 * hs.env, ptPos.z);
            lookTarget.copy(ptLook);
            syncHandFrame();
            povRig.updateShadow(ptPos.x, ptPos.z, ptLook.x, ptLook.z, hs.swing * hs.env);
          }
        }, 0.35)
        // 3. Look closely at door handle & reach hand directly onto the 3D handle (exact world-space contact!)
        .to(hs, { grip: 1, rx: -0.05, ry: 0.08, rz: 0.06, curl: 0.82, duration: 0.72, ease: 'power2.out', onUpdate: syncHandFrame }, 4.05)
        // 4. Press & turn the handle down with your hand locked onto it!
        .to(doorHandle.rotation, { z: -0.30, duration: 0.32, ease: 'power2.out', onUpdate: syncHandFrame }, 4.82)
        .to(hs, { rz: -0.32, duration: 0.32, ease: 'power2.out', onUpdate: syncHandFrame }, 4.82)
        .to(doorHandle.rotation, { z: 0, duration: 0.38, ease: 'power2.inOut', onUpdate: syncHandFrame }, 5.18)
        // 5. Push the door wide open while your hand stays physically attached to the swinging handle!
        .to(backDoorPivot.rotation, { y: -1.52, duration: 1.65, ease: 'power2.inOut', onUpdate: syncHandFrame }, 5.12)
        .to(portalGlowMat, { opacity: 1, duration: 1.15, ease: 'power2.out' }, 5.12)
        .to(portalSunLight, { intensity: 5.4, duration: 1.25, ease: 'power2.out' }, 5.12)
        // Look up from the handle into the sunlit room as the door swings open!
        .to(lookTarget, { x: 0.0, y: 0.45, z: -8.6, duration: 1.35, ease: 'power2.inOut', onUpdate: syncHandFrame }, 5.45)
        // Release the handle smoothly once the door swings past arm's reach (~60% open) so hand NEVER clips!
        .to(hs, { grip: 0, yOff: -0.40 * S, curl: 0.25, rz: 0.04, duration: 0.72, ease: 'power2.inOut', onUpdate: syncHandFrame }, 5.95)
        // 6. Step calmly forward THROUGH the open doorway into the sunlit Creative Studio
        .to(camera.position, {
          x: 0.0, y: 0.86, z: -6.10, duration: 1.75, ease: 'power1.inOut',
          onUpdate: () => {
            syncHandFrame();
            povRig.updateShadow(camera.position.x, camera.position.z, lookTarget.x, lookTarget.z, 0);
          }
        }, 6.18)
        .to(hs, { shOp: 0.08, duration: 0.9, ease: 'power2.in', onUpdate: syncHandFrame }, 6.75)
        .add(() => onComplete?.(), 7.12);
    } else {
      onComplete?.();
    }
  };

  // Grounded First-Person Human Walk-In Arrival (Steady Eye-Level Walking Around Desk — NO Drone Flying!)
  const playDoorArrival = () => {
    focusedRoomId = null;
    isTransitioning = true;
    updateHoverState(null);
    portalVestibule.visible = true;
    portalGlowMat.opacity = 0.85;
    portalSunLight.intensity = 3.2;
    backDoorPivot.rotation.y = -1.48;
    camera.position.set(0.0, 1.08, -4.45);
    lookTarget.set(0.0, 0.25, -1.2);
    camera.lookAt(lookTarget);

    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(lookTarget);

      // Phase A: Grounded standing eye-level walk (y stays ~1.12–1.25 — NO flying up into mid-air!)
      const arrivePosCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 1.08, -4.45),
        new THREE.Vector3(3.15, 1.12, -3.35),
        new THREE.Vector3(5.25, 1.16, -0.35),
        new THREE.Vector3(4.65, 1.22, 2.95),
        new THREE.Vector3(1.85, 1.38, 4.95),
        new THREE.Vector3(0.0, 1.55, 5.45)
      ], false, 'catmullrom', 0.45);

      const arriveLookCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.25, -1.2),
        new THREE.Vector3(2.2, 0.20, -1.4),
        new THREE.Vector3(2.4, 0.12, 0.6),
        new THREE.Vector3(0.8, 0.05, 0.5),
        new THREE.Vector3(0.0, -0.05, 0.2),
        new THREE.Vector3(DEFAULT_CAMERA_TARGET.x, DEFAULT_CAMERA_TARGET.y, DEFAULT_CAMERA_TARGET.z)
      ], false, 'catmullrom', 0.45);

      const S = povRig.S;
      const st = { t: 0 };
      const arrHand = { yOff: -0.34 * S, shOp: 0.40 };
      const pPos = new THREE.Vector3(), pLook = new THREE.Vector3();
      const idleLocal = new THREE.Vector3();

      povRig.rigRoot.visible = true;
      povRig.shadowMesh.visible = true;

      const tl = gsap.timeline({
        onComplete: () => {
          portalVestibule.visible = false;
          povRig.rigRoot.visible = false;
          povRig.shadowMesh.visible = false;
          isTransitioning = false;
          syncOrbitFromCamera();
        }
      });

      // 1. Slow, steady, grounded human walk out of doorway & around the desk (4.4s) + clear POV blinks!
      tl.add(() => triggerPovBlink(0.15, 0.075, 0.21), 0.92)
        .add(() => triggerPovBlink(0.14, 0.07, 0.20), 3.18)
        .to(st, {
        t: 1,
        duration: 4.40,
        ease: 'power1.inOut',
        onUpdate: () => {
          arrivePosCurve.getPoint(st.t, pPos);
          arriveLookCurve.getPoint(st.t, pLook);
          const env = Math.sin(st.t * Math.PI);
          const swing = Math.sin(st.t * Math.PI * 14);
          camera.position.set(pPos.x, pPos.y + swing * 0.042 * env, pPos.z);
          lookTarget.copy(pLook);
          camera.lookAt(lookTarget);
          idleLocal.set(0.30 * S, arrHand.yOff + Math.abs(swing) * 0.022 * S * env, -0.46 * S - swing * 0.048 * S * env);
          povRig.placeHand(idleLocal, 0.08 + swing * 0.07 * env, -0.10, 0.06, 0.28);
          povRig.shadowMat.opacity = arrHand.shOp;
          povRig.updateShadow(pPos.x, pPos.z, pLook.x, pLook.z, swing * env);
        }
      }, 0.15)
        // Door swings quietly shut behind you as you walk away
        .to(backDoorPivot.rotation, { y: 0, duration: 1.55, ease: 'power2.inOut' }, 0.85)
        .to(portalSunLight, { intensity: 0, duration: 1.15, ease: 'power2.in' }, 0.85)
        .to(portalGlowMat, { opacity: 0, duration: 1.10, ease: 'power2.in' }, 0.85)
        // Tuck hand & shadow cleanly away once you finish walking to the front of the desk
        .to(arrHand, { yOff: -0.68 * S, shOp: 0, duration: 0.75, ease: 'power2.in' }, 3.85)
        // 2. Calm final step back/settle into the interactive desk view AFTER your walk ends
        .to(camera.position, { x: DEFAULT_CAMERA_POS.x, y: DEFAULT_CAMERA_POS.y, z: DEFAULT_CAMERA_POS.z, duration: 1.45, ease: 'power2.inOut' }, 4.55)
        .to(lookTarget, { x: DEFAULT_CAMERA_TARGET.x, y: DEFAULT_CAMERA_TARGET.y, z: DEFAULT_CAMERA_TARGET.z, duration: 1.45, ease: 'power2.inOut' }, 4.55);
    } else {
      backDoorPivot.rotation.y = 0;
      portalVestibule.visible = false;
      camera.position.set(DEFAULT_CAMERA_POS.x, DEFAULT_CAMERA_POS.y, DEFAULT_CAMERA_POS.z);
      lookTarget.set(DEFAULT_CAMERA_TARGET.x, DEFAULT_CAMERA_TARGET.y, DEFAULT_CAMERA_TARGET.z);
      isTransitioning = false;
    }
  };

  window.addEventListener('resize', resize);
  tick();
  onReady?.();

  return {
    pause, resume, resize, focusRoom, resetCamera, setExternalHover,
    applySceneLayout, updatePortfolioData, selectModelObject,
    nudgeSelectedObject: (dx = 0, dz = 0) => {
      if (!isModelMode || !selectedModelId) return false;
      const grp = interactiveMap.get(selectedModelId)?.group;
      if (!grp) return false;
      cacheStaticModelObstacles(selectedModelId);
      const hit = moveModelObjectWithCollision(selectedModelId, grp.position.x + dx, grp.position.z + dz);
      _staticObstacleBoxes.clear();
      emitObjectTransform(selectedModelId);
      onLayoutChange?.({ type: 'dragEnd', roomId: selectedModelId });
      return hit;
    },
    getCameraSnapshot, setCameraSnapshot, setLightMode, pullLightSwitch,
    openCreativeDoorPortal, playDoorArrival,
    previewProject: (proj) => { liveScreen.setProject(proj); liveScreen.render(clock.getElapsedTime()); },
    previewAchievement,
    previewCertification,
    hoverDrawerTool: (toolName) => {
      if (!toolName) { externalDrawerCard = null; return; }
      const q = String(toolName).toLowerCase().replace(/[^a-z0-9]/g, '');
      externalDrawerCard = drawerCardMeshes.find((m) => {
        const n = String(m.userData.drawerCard?.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const s = String(m.userData.drawerCard?.slug || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return n === q || s === q || n.includes(q) || q.includes(n);
      }) || null;
    },
    setPeerReviewNote,
    setGaeoMood,
    toggleSpeakerMusic,
    ensureAudioPlaying,
    setBookSpread, setClipboardPage, swapIdentityCard, setCreativeSlide,
    destroy: () => {
      pause();
      studioAudio?.destroy?.();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('visibilitychange', onVisChange);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('click', onPointerClick);
      if (renderer.domElement.parentNode === hostEl) hostEl.removeChild(renderer.domElement);
      envRT.dispose(); renderer.dispose();
    }
  };
}
