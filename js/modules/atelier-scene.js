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

export const ATELIER_ROOMS = [
  {
    id: 'monograph',
    label: 'Portfolio Book',
    objectName: 'Archivum Monograph',
    accent: '#e6dfd5',
    cameraPos: [0.0, 2.75, 1.28],
    cameraTarget: [0.0, 0.14, 0.44],
    pinOffset: [0.0, 0.62, -0.62]
  },
  {
    id: 'about',
    label: 'Identity',
    objectName: 'Identity Cards',
    accent: '#93c5fd',
    // Shifted +X so cards sit dead-center in the left 60% clear of right 40% panel
    cameraPos: [2.42, 1.38, 1.72],
    cameraTarget: [2.44, 0.44, 0.42],
    pinOffset: [1.96, 0.5, -0.18]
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
    // Shifted +X so floating clipboard sits dead-center inside the left 60%
    cameraPos: [-1.82, 2.08, 1.82],
    cameraTarget: [-1.96, 0.36, 0.3],
    pinOffset: [-2.48, 0.52, -0.44]
  },
  {
    id: 'creative',
    label: 'Creative Works',
    objectName: 'Digital Pen',
    accent: '#c4b5fd',
    cameraPos: [-1.62, 1.18, 2.42],
    cameraTarget: [-1.62, 0.94, 0.24],
    pinOffset: [-1.62, 0.42, 0.34]
  },
  {
    id: 'stack',
    label: 'Tech Stack',
    objectName: 'Machined Drawer',
    accent: '#7dd3fc',
    cameraPos: [0.0, 2.75, 4.02],
    cameraTarget: [0.0, -0.28, 2.46],
    pinOffset: [0.0, -0.78, 2.55]
  },
  {
    id: 'contact',
    label: 'Contact',
    objectName: 'Chrome Orb',
    accent: '#f0abcb',
    // Shifted -X relative to orb at x=3.08 so orb sits cleanly centered in the RIGHT 50%
    cameraPos: [2.32, 1.22, 2.45],
    cameraTarget: [2.42, 0.38, 0.88],
    pinOffset: [3.08, 0.98, 0.88]
  },
  {
    id: 'coffee',
    label: 'Buy Me a Coffee',
    objectName: 'Espresso Cup',
    accent: '#d6a77a',
    // Shifted +X so coffee cup & buzzing fly sit centered in the LEFT 60%
    cameraPos: [-2.02, 1.25, 0.72],
    cameraTarget: [-2.12, 0.26, -0.92],
    pinOffset: [-2.52, 0.66, -0.92]
  }
];

const DEFAULT_CAMERA_POS = { x: 0.0, y: 4.55, z: 7.35 };
const DEFAULT_CAMERA_TARGET = { x: 0.0, y: -0.18, z: 0.14 };

const ALL_DRAWER_CARDS = [
  // Row 0 (Back - Tech Languages)
  { name: 'Java', slug: 'openjdk', cat: 'TECH' },
  { name: 'JS', slug: 'javascript', cat: 'TECH' },
  { name: 'TS', slug: 'typescript', cat: 'TECH' },
  { name: 'Python', slug: 'python', cat: 'TECH' },
  { name: 'PHP', slug: 'php', cat: 'TECH' },
  { name: 'Kotlin', slug: 'kotlin', cat: 'TECH' },
  { name: 'C', slug: 'c', cat: 'TECH' },
  { name: 'HTML5', slug: 'html5', cat: 'TECH' },
  { name: 'CSS3', slug: 'css3', cat: 'TECH' },
  // Row 1 (Middle - Tech Frameworks & Cloud)
  { name: 'React', slug: 'react', cat: 'TECH' },
  { name: 'Next.js', slug: 'nextdotjs', cat: 'TECH' },
  { name: 'Node.js', slug: 'nodedotjs', cat: 'TECH' },
  { name: 'Express', slug: 'express', cat: 'TECH' },
  { name: 'Postgres', slug: 'postgresql', cat: 'TECH' },
  { name: 'AWS', slug: 'amazonaws', cat: 'TECH' },
  { name: 'GCP', slug: 'googlecloud', cat: 'TECH' },
  { name: 'Vercel', slug: 'vercel', cat: 'TECH' },
  // Row 2 (Front - Creative & Dev Tools)
  { name: 'Figma', slug: 'figma', cat: 'CREATIVE' },
  { name: 'Canva', slug: 'canva', cat: 'CREATIVE' },
  { name: 'Ibis', slug: 'ibispaint', cat: 'CREATIVE' },
  { name: 'Photoshop', slug: 'adobephotoshop', cat: 'CREATIVE' },
  { name: 'AE', slug: 'adobeaftereffects', cat: 'CREATIVE' },
  { name: 'CapCut', slug: 'bytedance', cat: 'CREATIVE' },
  { name: 'DaVinci', slug: 'davinciresolve', cat: 'CREATIVE' },
  { name: 'Blender', slug: 'blender', cat: 'CREATIVE' },
  { name: 'GitHub', slug: 'github', cat: 'CREATIVE' },
  { name: 'VS Code', slug: 'visualstudiocode', cat: 'CREATIVE' },
  { name: 'Notion', slug: 'notion', cat: 'CREATIVE' }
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

function createTiledFloorTexture(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#07080c'; ctx.fillRect(0, 0, 512, 512);
  // Subtle large architectural floor tiles with recessed dark grout lines
  ctx.strokeStyle = 'rgba(255,255,255,0.032)'; ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254); ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254); ctx.strokeRect(257, 257, 254, 254);
  ctx.fillStyle = 'rgba(255,255,255,0.012)';
  ctx.fillRect(2, 2, 252, 252); ctx.fillRect(258, 258, 252, 252);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  return tex;
}

function createCheckeredSlateTextures(THREE, maxAniso) {
  const w = 1024, h = 512;
  const albedo = document.createElement('canvas'); albedo.width = w; albedo.height = h;
  const ctx = albedo.getContext('2d');
  const bump = document.createElement('canvas'); bump.width = w; bump.height = h;
  const bctx = bump.getContext('2d');

  const tile = 64;
  for (let y = 0; y < h; y += tile) {
    for (let x = 0; x < w; x += tile) {
      const alt = ((x / tile) + (y / tile)) % 2 === 0;
      ctx.fillStyle = alt ? '#0a0b10' : '#0f1118'; ctx.fillRect(x, y, tile, tile);
      bctx.fillStyle = alt ? '#7a7a7a' : '#868686'; bctx.fillRect(x, y, tile, tile);
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.032)'; ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += tile) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke(); }
  for (let y = 0; y <= h; y += tile) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1.5; ctx.strokeRect(48, 36, w - 96, h - 72);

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

  const draw = ({ portrait = false, kicker = '', title = '', body = [], items = [], pageLabel = '' }) => {
    ctx.fillStyle = '#14161e'; ctx.fillRect(0, 0, 1024, 1280);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.strokeRect(48, 48, 928, 1184);

    if (portrait) {
      ctx.fillStyle = 'rgba(10,11,16,0.92)'; ctx.fillRect(128, 148, 768, 840);
      ctx.strokeStyle = 'rgba(235,242,255,0.34)'; ctx.lineWidth = 2.5; ctx.strokeRect(128, 148, 768, 840);
      const g = ctx.createRadialGradient(512, 460, 40, 512, 540, 320);
      g.addColorStop(0, 'rgba(235,242,255,0.22)'); g.addColorStop(1, 'rgba(12,14,20,0)');
      ctx.fillStyle = g; ctx.fillRect(130, 150, 764, 836);
      ctx.strokeStyle = 'rgba(235,242,255,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(512, 430, 96, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(512, 740, 210, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f4f6fa'; ctx.font = '600 34px sans-serif';
      ctx.fillText('RICKSMER CABATINGAN', 512, 1068);
      ctx.fillStyle = 'rgba(185,196,216,0.58)'; ctx.font = '400 22px monospace';
      ctx.fillText('PORTRAIT PLACEHOLDER · CEBU CITY, PH', 512, 1114);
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

function createLiveLaptopScreen(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  let activeProject = null;
  let needsStaticRedraw = true;

  const drawProjectScreenshot = (proj) => {
    ctx.fillStyle = '#090b10'; ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = '#11141e'; ctx.fillRect(0, 0, 1024, 46);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(1024, 46); ctx.stroke();
    [26, 46, 66].forEach((cx) => { ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.arc(cx, 23, 5, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = 'rgba(210,220,238,0.55)'; ctx.font = '400 15px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`ricksmer.dev / ${proj.id}`, 512, 28);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(165,180,252,0.78)'; ctx.font = '500 15px monospace';
    ctx.fillText(proj.kicker, 48, 104);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 44px sans-serif';
    ctx.fillText(proj.name, 48, 156);

    ctx.fillStyle = '#121622'; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(48, 186, 928, 344, 12); ctx.fill(); ctx.stroke();

    if (proj.id === 'sarismart') {
      [110, 392, 674].forEach((mx, i) => {
        ctx.fillStyle = '#090b11'; ctx.strokeStyle = 'rgba(230,238,252,0.45)';
        ctx.beginPath(); ctx.roundRect(mx, 214, 198, 290, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f4f6fa'; ctx.font = '600 15px sans-serif';
        ctx.fillText(['Inventory', 'POS Checkout', 'Daily Sales'][i], mx + 22, 256);
        for (let r = 0; r < 4; r++) {
          ctx.fillStyle = r === 0 ? 'rgba(165,180,252,0.26)' : 'rgba(255,255,255,0.08)';
          ctx.fillRect(mx + 22, 278 + r * 48, 154, 34);
        }
      });
    } else if (proj.id === 'marketplace') {
      ctx.fillStyle = '#0b0d14'; ctx.fillRect(74, 212, 876, 44);
      ctx.fillStyle = '#ffffff'; ctx.font = '600 16px sans-serif'; ctx.fillText('MARKETPLACE  ·  CATALOG', 96, 240);
      for (let cIdx = 0; cIdx < 4; cIdx++) {
        const cx = 74 + cIdx * 224;
        ctx.fillStyle = '#0b0d14'; ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath(); ctx.roundRect(cx, 276, 204, 228, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(165,180,252,0.16)'; ctx.fillRect(cx + 14, 290, 176, 120);
        ctx.fillStyle = '#eef2fa'; ctx.font = '500 14px sans-serif'; ctx.fillText(`Product 0${cIdx + 1}`, cx + 14, 438);
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '400 13px monospace'; ctx.fillText('ADD TO CART +', cx + 14, 474);
      }
    } else if (proj.id === 'silentium') {
      ctx.fillStyle = '#0a0c12'; ctx.fillRect(74, 212, 876, 290);
      ['RAIN', 'WIND', 'LO-FI', 'BINAURAL', 'CAFE'].forEach((ch, idx) => {
        const x = 138 + idx * 172;
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x, 252); ctx.lineTo(x, 424); ctx.stroke();
        const knobY = 280 + ((idx * 37) % 110);
        ctx.fillStyle = '#f4f6fa'; ctx.beginPath(); ctx.arc(x, knobY, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(210,220,238,0.72)'; ctx.font = '500 14px monospace'; ctx.textAlign = 'center';
        ctx.fillText(ch, x, 466);
      });
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#0a0c12'; ctx.fillRect(74, 212, 220, 290);
      ctx.fillStyle = '#0a0c12'; ctx.fillRect(314, 212, 636, 136);
      ctx.fillStyle = '#0a0c12'; ctx.fillRect(314, 366, 308, 136);
      ctx.fillStyle = '#0a0c12'; ctx.fillRect(642, 366, 308, 136);
      ctx.fillStyle = '#f4f6fa'; ctx.font = '600 18px sans-serif'; ctx.fillText(proj.name, 336, 256);
      ctx.fillStyle = 'rgba(200,212,235,0.68)'; ctx.font = '400 15px monospace';
      ctx.fillText((proj.tags || []).join('  ·  '), 336, 294);
    }

    ctx.fillStyle = 'rgba(200,210,230,0.72)'; ctx.font = '400 16px sans-serif';
    ctx.fillText(proj.lead.slice(0, 88), 48, 578);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '400 14px monospace';
    ctx.fillText('CLICK PROJECT TO OPEN FULL CHROMA CASE STUDY ↗', 48, 610);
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

function createDynamicFrameCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 960;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const draw = (item = null) => {
    const bg = ctx.createLinearGradient(0, 0, 768, 960);
    bg.addColorStop(0, '#0a0c12'); bg.addColorStop(0.5, '#191e2b'); bg.addColorStop(1, '#06070b');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 768, 960);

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
  const g = ctx.createLinearGradient(0, 0, 768, 512);
  g.addColorStop(0, '#0a0c16'); g.addColorStop(0.5, '#1d2238'); g.addColorStop(1, '#080910');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 768, 512);
  ctx.strokeStyle = 'rgba(220,210,255,0.65)'; ctx.lineWidth = 4; ctx.strokeRect(18, 18, 732, 476);

  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = i === 1 ? 'rgba(255,255,255,0.92)' : 'rgba(196,181,253,0.4)';
    ctx.lineWidth = i === 1 ? 6 : 2;
    ctx.beginPath(); ctx.ellipse(384, 210, 90 + i * 38, 58 + i * 22, (idx + i) * 0.45, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(216,204,255,0.78)'; ctx.font = '500 20px monospace'; ctx.fillText(item.category, 384, 386);
  ctx.fillStyle = '#ffffff'; ctx.font = '600 40px sans-serif'; ctx.fillText(item.title, 384, 444);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  return tex;
}

function createClipboardPageCanvas(THREE, maxAniso) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1280;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;

  const draw = (exp, index, total) => {
    ctx.fillStyle = '#14161e'; ctx.fillRect(0, 0, 1024, 1280);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.strokeRect(48, 48, 928, 1184);

    const pg = ctx.createLinearGradient(88, 112, 936, 520);
    pg.addColorStop(0, '#0b0d14'); pg.addColorStop(0.5, '#1a242b'); pg.addColorStop(1, '#090b10');
    ctx.fillStyle = pg; ctx.fillRect(88, 112, 848, 410);
    ctx.strokeStyle = 'rgba(125,211,200,0.34)'; ctx.strokeRect(88, 112, 848, 410);

    ctx.strokeStyle = 'rgba(240,246,255,0.65)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(512, 316, 98 + index * 14, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.font = '600 42px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(exp.org.split(' ')[0], 512, 330);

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
  ctx.fillStyle = 'rgba(147,197,253,0.75)'; ctx.font = '500 24px monospace'; ctx.fillText(sub.toUpperCase(), 68, 108);
  ctx.fillStyle = '#f5f7fb'; ctx.font = '700 56px sans-serif'; ctx.fillText(heading, 68, 196);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(68, 240); ctx.lineTo(956, 240); ctx.stroke();
  ctx.fillStyle = 'rgba(218,224,238,0.82)'; ctx.font = '400 28px monospace';
  bodyLines.forEach((l, i) => ctx.fillText(l.slice(0, 48), 68, 314 + i * 54));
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
  onSelectRoom,
  onHoverChange,
  onCardSwap,
  onCreativeIndexChange,
  onReady
}) {
  const THREE = window.THREE;
  if (!THREE || !hostEl) { onReady?.(); return null; }

  const isCompact = window.innerWidth <= 768;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isCompact || reducedMotion) {
    onReady?.();
    return {
      pause: () => {}, resume: () => {}, focusRoom: (id) => onSelectRoom?.(id),
      resetCamera: () => {}, setExternalHover: () => {}, previewProject: () => {},
      previewAchievement: () => {}, setBookSpread: () => {}, setClipboardPage: () => {},
      swapIdentityCard: () => {}, setCreativeSlide: () => {}, destroy: () => {}
    };
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(hostEl.clientWidth, hostEl.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  hostEl.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050608, 0.036);
  const envRT = createStudioEnvMap(THREE, renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(36, hostEl.clientWidth / hostEl.clientHeight, 0.1, 50);
  camera.position.set(DEFAULT_CAMERA_POS.x, DEFAULT_CAMERA_POS.y, DEFAULT_CAMERA_POS.z);
  const lookTarget = new THREE.Vector3(DEFAULT_CAMERA_TARGET.x, DEFAULT_CAMERA_TARGET.y, DEFAULT_CAMERA_TARGET.z);
  camera.lookAt(lookTarget);

  // Centered Dramatic Architectural Lighting
  const ambient = new THREE.AmbientLight(0x131724, 0.65); scene.add(ambient);
  const lampSpot = new THREE.SpotLight(0xfff5e8, 30, 18, Math.PI / 2.7, 0.58, 1.3);
  lampSpot.position.set(0.0, 3.08, -0.82); lampSpot.target.position.set(0.0, 0.0, 0.15);
  lampSpot.castShadow = true; lampSpot.shadow.mapSize.width = 512; lampSpot.shadow.mapSize.height = 512;
  lampSpot.shadow.bias = -0.0008; lampSpot.shadow.radius = 3.5;
  scene.add(lampSpot); scene.add(lampSpot.target);

  const sweepLight = new THREE.PointLight(0xb8d4ff, 8.2, 13, 1.45);
  sweepLight.position.set(0, 2.4, 2.2); scene.add(sweepLight);

  const rimDir = new THREE.DirectionalLight(0xc7d2fe, 1.15);
  rimDir.position.set(0.0, 3.4, -4.5); scene.add(rimDir);

  // Depth-Respecting WebGL Isolation Veil (used on hover AND when darkening Pen backdrop!)
  const veilScene = new THREE.Scene();
  const veilCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veilMat = new THREE.MeshBasicMaterial({ color: 0x040509, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  veilScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veilMat));

  ambient.layers.enable(1); lampSpot.layers.enable(1); sweepLight.layers.enable(1); rimDir.layers.enable(1);
  const setGroupLayer = (group, layer) => {
    group.traverse((child) => { if (child.isMesh || child.isLineSegments || child.isSprite) child.layers.set(layer); });
  };

  // Shared PBR Materials
  const brushedBump = createBrushedMetalBump(THREE);
  const slateTex = createCheckeredSlateTextures(THREE, maxAniso);
  const tiledFloorTex = createTiledFloorTexture(THREE, maxAniso);

  const matDeskSlate = new THREE.MeshStandardMaterial({ map: slateTex.map, bumpMap: slateTex.bumpMap, bumpScale: 0.007, roughness: 0.5, metalness: 0.2 });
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
  // 0. Thick Architectural Desk, Plain Tiled Floor & Subtle Flush Door Room
  // =========================================================================
  const deskGroup = new THREE.Group(); scene.add(deskGroup);
  const deskSlab = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.26, 4.2), matDeskSlate);
  deskSlab.position.set(0, -0.13, 0); deskSlab.receiveShadow = true; deskGroup.add(deskSlab);
  const frontBevel = new THREE.Mesh(new THREE.BoxGeometry(8.22, 0.026, 0.03), matBrushedTitanium);
  frontBevel.position.set(0, -0.014, 2.105); deskGroup.add(frontBevel);

  const leftApron = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.58, 3.7), matMatteObsidian); leftApron.position.set(-2.78, -0.55, -0.06); deskGroup.add(leftApron);
  const rightApron = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.58, 3.7), matMatteObsidian); rightApron.position.set(2.78, -0.55, -0.06); deskGroup.add(rightApron);
  const backApron = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.58, 2.0), matMatteObsidian); backApron.position.set(0, -0.55, -0.88); deskGroup.add(backApron);

  [[-3.68, -1.78, 1.66], [3.68, -1.78, 1.66], [-3.68, -1.78, -1.66], [3.68, -1.78, -1.66]].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.056, 2.32, 20), matAnodizedBlack);
    leg.position.set(lx, ly, lz); leg.rotation.z = lx > 0 ? 0.04 : -0.04; leg.rotation.x = lz > 0 ? -0.03 : 0.03; deskGroup.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.056, 0.16, 20), matBrushedTitanium);
    foot.position.set(lx + (lx > 0 ? 0.045 : -0.045), ly - 1.1, lz + (lz > 0 ? 0.034 : -0.034)); deskGroup.add(foot);
  });
  const stretcher = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.065, 0.065), matAnodizedBlack);
  stretcher.position.set(0, -2.28, -1.66); deskGroup.add(stretcher);

  // Plain dark tiled studio room floor
  const studioFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: tiledFloorTex, roughness: 0.72, metalness: 0.12 })
  );
  studioFloor.rotation.x = -Math.PI / 2; studioFloor.position.y = -2.92; studioFloor.receiveShadow = true; scene.add(studioFloor);

  // Minimalist Dark Room Wall + Subtle Flush Architectural Door Directly Behind Desk
  const wallGroup = new THREE.Group(); wallGroup.position.set(0, 1.2, -4.6); scene.add(wallGroup);
  const matWall = new THREE.MeshStandardMaterial({ color: 0x07080d, roughness: 0.88, metalness: 0.05 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 10), matWall);
  wallGroup.add(backWall);

  // Subtle recessed baseboard molding
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(26, 0.16, 0.06), matMatteObsidian);
  baseboard.position.set(0, -4.04, 0.03); wallGroup.add(baseboard);

  // Subtle flush door directly behind center of desk (blends into wall with fine shadow-gap!)
  const doorShadowGap = new THREE.Mesh(
    new THREE.PlaneGeometry(2.14, 5.14),
    new THREE.MeshBasicMaterial({ color: 0x020204 })
  );
  doorShadowGap.position.set(0, -1.55, 0.015); wallGroup.add(doorShadowGap);

  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.06, 5.08, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x08090f, roughness: 0.84, metalness: 0.07 })
  );
  doorPanel.position.set(0, -1.55, 0.03); wallGroup.add(doorPanel);

  // Tiny subtle brushed-chrome flush door lever handle
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.06), matBrushedTitanium);
  doorHandle.position.set(0.76, -1.75, 0.07); wallGroup.add(doorHandle);

  // Centered Architectural Cantilever Lamp
  const lampGroup = new THREE.Group(); lampGroup.position.set(0, 0, -1.84); scene.add(lampGroup);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.055, 32), matAnodizedBlack); lampBase.position.y = 0.028; lampGroup.add(lampBase);
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 2.55, 16), matAnodizedBlack); lampPost.position.set(0, 1.28, -0.05); lampGroup.add(lampPost);
  const lampBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 1.25, 16), matAnodizedBlack); lampBoom.rotation.x = Math.PI / 2 - 0.18; lampBoom.position.set(0, 2.66, 0.56); lampGroup.add(lampBoom);
  const lampBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.048, 0.11), matAnodizedBlack); lampBar.position.set(0, 2.75, 1.15); lampGroup.add(lampBar);
  const lampDiffuser = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.072), new THREE.MeshBasicMaterial({ color: 0xfff6e8 })); lampDiffuser.rotation.x = Math.PI / 2; lampDiffuser.position.set(0, 2.724, 1.15); lampGroup.add(lampDiffuser);
  enableShadows(lampGroup);

  const propsGroup = new THREE.Group(); scene.add(propsGroup);
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 1.32), matBrushedTitanium); ruler.position.set(-3.36, 0.009, 0.52); ruler.rotation.y = 0.06; propsGroup.add(ruler);
  const bgBook1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 1.12), matMatteObsidian); bgBook1.position.set(-3.18, 0.06, -1.42); bgBook1.rotation.y = 0.22; propsGroup.add(bgBook1);
  const bgBook2 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.09, 1.04), matAnodizedBlack); bgBook2.position.set(-3.15, 0.165, -1.4); bgBook2.rotation.y = 0.34; propsGroup.add(bgBook2);
  const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 16), matAnodizedBlack); mouseBody.scale.set(0.82, 0.36, 1.32); mouseBody.position.set(0.32, 0.052, -0.56); propsGroup.add(mouseBody);
  enableShadows(propsGroup);

  // =========================================================================
  // Interactive Object Registry
  // =========================================================================
  const interactiveMap = new Map();
  const hitMeshes = [];

  const registerInteractive = (roomId, group, hitSize, hitOffset, animateFn) => {
    const outlineMat = attachTrueSilhouetteOutline(group);
    const hitMesh = new THREE.Mesh(new THREE.BoxGeometry(hitSize[0], hitSize[1], hitSize[2]), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(hitOffset[0], hitOffset[1], hitOffset[2]);
    hitMesh.userData.roomId = roomId;
    group.add(hitMesh);
    hitMeshes.push(hitMesh);
    interactiveMap.set(roomId, { group, hoverProgress: 0, focusProgress: 0, outlineMat, animateFn });
  };

  // =========================================================================
  // 1. CENTERPIECE: ARCHIVUM Book
  // =========================================================================
  const bookGroup = new THREE.Group(); bookGroup.position.set(0.0, 0, 0.44); scene.add(bookGroup);
  const coverTex = createMonographCoverTexture(THREE, maxAniso);
  const matBookCover = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.56, metalness: 0.12 });
  const leftPageCanvas = createBookPageCanvas(THREE, maxAniso);
  const rightPageCanvas = createBookPageCanvas(THREE, maxAniso);
  const flipLeafCanvas = createBookPageCanvas(THREE, maxAniso);

  const bookBack = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.032, 1.92), matAnodizedBlack); bookBack.position.y = 0.016; bookGroup.add(bookBack);
  const rightPageBlock = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.11, 1.84), matMatteObsidian); rightPageBlock.position.set(0.02, 0.088, 0); bookGroup.add(rightPageBlock);
  const rightPageMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.82), new THREE.MeshStandardMaterial({ map: rightPageCanvas.texture, roughness: 0.84 }));
  rightPageMesh.rotation.x = -Math.PI / 2; rightPageMesh.position.set(0.02, 0.145, 0); rightPageMesh.userData.skipOutline = true; bookGroup.add(rightPageMesh);

  const bookSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.92, 20, 1, false, Math.PI, Math.PI), matAnodizedBlack);
  bookSpine.rotation.x = Math.PI / 2; bookSpine.position.set(-0.74, 0.088, 0); bookGroup.add(bookSpine);

  const frontCoverPivot = new THREE.Group(); frontCoverPivot.position.set(-0.74, 0.15, 0); bookGroup.add(frontCoverPivot);
  const frontCover = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.032, 1.92), [matAnodizedBlack, matAnodizedBlack, matBookCover, matAnodizedBlack, matAnodizedBlack, matAnodizedBlack]);
  frontCover.position.set(0.76, 0, 0); frontCoverPivot.add(frontCover);

  const leftPageGeo = new THREE.PlaneGeometry(1.42, 1.82); leftPageGeo.rotateZ(Math.PI); leftPageGeo.rotateX(Math.PI / 2);
  const leftPageMesh = new THREE.Mesh(leftPageGeo, new THREE.MeshStandardMaterial({ map: leftPageCanvas.texture, roughness: 0.84 }));
  leftPageMesh.position.set(0.76, -0.018, 0); leftPageMesh.userData.skipOutline = true; frontCoverPivot.add(leftPageMesh);

  const bookLeafGeo = new THREE.PlaneGeometry(1.42, 1.82, 24, 1);
  bookLeafGeo.rotateX(-Math.PI / 2); bookLeafGeo.translate(0.71, 0, 0);
  const bookLeafBasePos = new Float32Array(bookLeafGeo.attributes.position.array);
  const bookLeafMesh = new THREE.Mesh(bookLeafGeo, new THREE.MeshStandardMaterial({ map: flipLeafCanvas.texture, roughness: 0.82, side: THREE.DoubleSide }));
  bookLeafMesh.position.set(-0.71, 0.152, 0); bookLeafMesh.visible = false; bookLeafMesh.userData.skipOutline = true; bookGroup.add(bookLeafMesh);

  enableShadows(bookGroup);
  registerInteractive('monograph', bookGroup, [1.66, 0.32, 2.04], [0, 0.16, 0], (h, f) => {
    frontCoverPivot.rotation.z = h * 0.14 + f * Math.PI;
    bookGroup.position.x = f * 0.74;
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
  const screenMat = new THREE.MeshStandardMaterial({ map: liveScreen.texture, emissive: new THREE.Color(0xdbe8ff), emissiveMap: liveScreen.texture, emissiveIntensity: 0.56, roughness: 0.08 });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.1), screenMat); screenMesh.position.set(0, 0.6, 0.004); screenMesh.userData.skipOutline = true; lidPivot.add(screenMesh);

  enableShadows(laptopGroup);
  registerInteractive('projects', laptopGroup, [2.0, 1.4, 1.4], [0, 0.65, -0.1], (h, f) => {
    const active = Math.max(h, f);
    screenMat.emissiveIntensity = 0.56 + active * 0.44;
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
    emissiveIntensity: 0.46, roughness: 0.14, transparent: true, opacity: 1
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
  const clipboardGroup = new THREE.Group(); clipboardGroup.position.set(-2.48, 0, 0.3); clipboardGroup.rotation.y = 0.14; scene.add(clipboardGroup);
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
    // Clipboard floats gracefully when clicked!
    clipboardGroup.position.y = f * 0.28 + (f > 0.2 ? Math.sin(t * 1.8) * 0.014 * f : 0);
    clipboardGroup.rotation.x = f * 0.22;
    stickyNote.position.x = 0.04 - f * 1.15;
    stickyNote.position.z = 0.08 + f * 0.25;
    stickyNote.position.y = 0.044 + h * 0.018;
    stickyNote.rotation.y = -0.08 + f * 0.22;
  });

  // =========================================================================
  // 5. DIGITAL STYLUS PEN → Steady Hover + Volumetric Glow + Darkened Backdrop
  // =========================================================================
  const penGroup = new THREE.Group(); penGroup.position.set(-1.62, 0.032, 0.34); scene.add(penGroup);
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

  const carouselRing = new THREE.Group(); projectorGroup.add(carouselRing);
  const creativeItems = portfolioData?.creativeShowcase || [];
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
    cardsGroup.position.y = fl * 0.44 + (fl > 0.2 ? Math.sin(t * 2.0) * 0.016 * fl : 0);
    cardsGroup.rotation.x = fl * 0.34;

    cardOrder.forEach((meshIdx, stackPos) => {
      if (meshIdx === swappingMeshIdx) return;
      const m = cardMeshes[meshIdx];
      const ro = restOffsets[stackPos] || { x: 0, z: 0, rot: 0 };
      const targetY = 0.012 + (cardOrder.length - 1 - stackPos) * (0.022 + sp * 0.008);
      const targetX = ro.x * (1 - sp) + sp * (stackPos * 0.11);
      const targetZ = ro.z * (1 - sp) + sp * (stackPos * 0.14);
      const targetRot = ro.rot * (1 - sp) + sp * (-stackPos * 0.05);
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
      const tl = gsap.timeline({ onComplete: () => { swappingMeshIdx = -1; } });
      tl.to(topMesh.position, { x: -1.35, y: 0.18, duration: 0.22, ease: 'power2.out' })
        .to(topMesh.position, { y: 0.012, z: 0.42, duration: 0.16, ease: 'power1.inOut' })
        .to(topMesh.position, { x: 0.33, y: 0.012, z: 0.42, duration: 0.24, ease: 'power2.inOut' });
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
  const DRAWER_CLOSED_Z = 1.42;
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

  // Chrome divider bar separating TECH (back 2 rows) and CREATIVE (front row)
  const dividerBar = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.036, 0.02), matBrushedTitanium);
  dividerBar.position.set(0, 0.19, 0.12); dividerBar.userData.skipOutline = true; drawerGroup.add(dividerBar);

  const drawerCardMeshes = [];
  const rowSizes = [9, 8, 11];
  const rowZ = [-0.56, -0.18, 0.36];
  let idxCursor = 0;
  rowSizes.forEach((count, rIdx) => {
    const cardW = count >= 11 ? 0.23 : 0.28;
    const cardD = 0.22;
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
    drawerGroup.position.z = DRAWER_CLOSED_Z + h * 0.14 + f * 1.56;
  });

  // =========================================================================
  // 8. CONTACT ORB (Right side clear of cards; centered in right 50% on focus)
  // =========================================================================
  const orbGroup = new THREE.Group(); orbGroup.position.set(3.08, 0, 0.88); scene.add(orbGroup);
  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.41, 0.045, 40), matAnodizedBlack); coaster.position.y = 0.0225; orbGroup.add(coaster);
  const coasterRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.015, 12, 40), matLiquidChrome); coasterRing.rotation.x = Math.PI / 2; coasterRing.position.y = 0.046; orbGroup.add(coasterRing);
  const orbSphere = new THREE.Mesh(new THREE.SphereGeometry(0.27, 42, 42), matLiquidChrome); orbSphere.position.y = 0.38; orbGroup.add(orbSphere);

  enableShadows(orbGroup);
  registerInteractive('contact', orbGroup, [0.92, 0.88, 0.92], [0, 0.4, 0], (h, f, t) => {
    const active = Math.max(h, f);
    orbSphere.position.y = 0.38 + Math.sin(t * 2.1) * 0.024 + active * 0.12;
  });

  // =========================================================================
  // 9. COFFEE CUP: Opening Lid + Animated 3D Buzzing Fly!
  // =========================================================================
  const cupGroup = new THREE.Group(); cupGroup.position.set(-2.52, 0, -0.92); scene.add(cupGroup);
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

  // Hover-Only Labels (Zero dash, Zero numbers)
  const pinElements = new Map();
  if (pinsLayerEl) {
    pinsLayerEl.innerHTML = '';
    ATELIER_ROOMS.forEach((room) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'atelier-pin'; btn.dataset.room = room.id;
      btn.innerHTML = `<span class="atelier-pin-label">${room.label}</span>`;
      pinsLayerEl.appendChild(btn);
      pinElements.set(room.id, { el: btn, anchor: new THREE.Vector3(...room.pinOffset) });
    });
  }

  // =========================================================================
  // Raycasting, Drag Carousel & Choreographed Open / Close Timelines
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(-10, -10);
  const pointerNorm = { x: 0, y: 0 };
  let hoveredRoomId = null;
  let hoveredDrawerCard = null;
  let externalHoverId = null;
  let focusedRoomId = null;
  let isTransitioning = false;
  let isPaused = false;
  let rafId = null;

  const updateHoverState = (nextId) => {
    if (hoveredRoomId === nextId) return;
    hoveredRoomId = nextId;
    renderer.domElement.style.cursor = nextId && !focusedRoomId ? 'pointer' : 'default';
    pinElements.forEach(({ el }, id) => el.classList.toggle('is-hovered', id === nextId));
    onHoverChange?.(nextId);
  };

  function setExternalHover(roomId) { externalHoverId = roomId; updateHoverState(roomId); }

  let pointerDirty = false;
  const onPointerDown = (e) => {
    if (focusedRoomId === 'creative') {
      isDraggingCarousel = true; dragStartX = e.clientX; dragStartAngle = carouselAngle;
      renderer.domElement.style.cursor = 'grabbing';
    }
  };
  const onPointerUp = () => {
    if (isDraggingCarousel) {
      isDraggingCarousel = false;
      renderer.domElement.style.cursor = focusedRoomId === 'creative' ? 'grab' : 'default';
    }
  };
  const onPointerMove = (e) => {
    if (isPaused) return;
    if (isDraggingCarousel && focusedRoomId === 'creative') {
      carouselAngle = dragStartAngle + (e.clientX - dragStartX) * 0.008;
      return;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerNDC.set(nx, ny); pointerNorm.x = nx; pointerNorm.y = ny;
    pointerDirty = true;
  };

  const onPointerClick = () => {
    if (isPaused || isTransitioning) return;
    if (focusedRoomId === 'about') {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && hits[0].object.userData.roomId === 'about') swapIdentityCard();
      return;
    }
    if (focusedRoomId === 'contact') {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && hits[0].object.userData.roomId === 'contact') {
        window.location.href = portfolioData?.contact?.email || 'mailto:ricksmer.cabatingan@cit.edu';
      }
      return;
    }
    if (focusedRoomId || !hoveredRoomId) return;
    focusRoom(hoveredRoomId);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('click', onPointerClick);

  function focusRoom(roomId) {
    const room = ATELIER_ROOMS.find((r) => r.id === roomId);
    if (!room) return;
    focusedRoomId = roomId;
    isTransitioning = true;
    renderer.domElement.style.cursor = roomId === 'creative' ? 'grab' : (roomId === 'about' || roomId === 'contact') ? 'pointer' : 'default';
    if (pinsLayerEl) pinsLayerEl.classList.add('is-hidden');
    if (orbPromptEl) orbPromptEl.classList.toggle('is-visible', roomId === 'contact');

    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(camera.position); gsap.killTweensOf(lookTarget);
      gsap.killTweensOf(orbGroup.position); gsap.killTweensOf(penAnim);
      gsap.killTweensOf(cardsAnim); gsap.killTweensOf(coffeeAnim);

      // Identity Cards: move orb aside FIRST, THEN float & spread cards!
      if (roomId === 'about') {
        const tl = gsap.timeline();
        tl.to(orbGroup.position, { x: 4.55, duration: 0.42, ease: 'power2.inOut' })
          .to(cardsAnim, { float: 1, spread: 1, duration: 0.5, ease: 'power3.out' }, '-=0.14');
      } else {
        gsap.to(orbGroup.position, { x: 3.08, duration: 0.55, ease: 'power2.out' });
      }

      // Digital Pen: settle horizontally FIRST, THEN project carousel!
      if (roomId === 'creative') {
        const tl = gsap.timeline();
        tl.to(penAnim, { lift: 1, duration: 0.54, ease: 'power3.out' })
          .to(penAnim, { proj: 1, duration: 0.44, ease: 'back.out(1.2)' });
      }

      // Coffee Cup: open lid FIRST, THEN fly emerges and buzzes!
      if (roomId === 'coffee') {
        const tl = gsap.timeline();
        tl.to(coffeeAnim, { lid: 1, duration: 0.42, ease: 'power2.out' })
          .to(coffeeAnim, { fly: 1, duration: 0.48, ease: 'power2.out' }, '-=0.1');
      }

      gsap.to(camera.position, { x: room.cameraPos[0], y: room.cameraPos[1], z: room.cameraPos[2], duration: 0.78, ease: 'power3.inOut' });
      gsap.to(lookTarget, {
        x: room.cameraTarget[0], y: room.cameraTarget[1], z: room.cameraTarget[2], duration: 0.78, ease: 'power3.inOut',
        onComplete: () => { isTransitioning = false; }
      });
    } else {
      camera.position.set(...room.cameraPos); lookTarget.set(...room.cameraTarget); isTransitioning = false;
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
    if (pinsLayerEl) pinsLayerEl.classList.remove('is-hidden');
    if (orbPromptEl) orbPromptEl.classList.remove('is-visible');

    const gsap = window.gsap;
    if (gsap) {
      gsap.killTweensOf(camera.position); gsap.killTweensOf(lookTarget);
      gsap.killTweensOf(orbGroup.position); gsap.killTweensOf(penAnim);
      gsap.killTweensOf(cardsAnim); gsap.killTweensOf(coffeeAnim);

      // Identity close: fold cards back into neat stack FIRST, THEN orb returns!
      if (prevRoom === 'about') {
        const tl = gsap.timeline();
        tl.to(cardsAnim, { spread: 0, float: 0, duration: 0.44, ease: 'power2.inOut' })
          .to(orbGroup.position, { x: 3.08, duration: 0.48, ease: 'power2.out' });
      } else {
        cardsAnim.spread = 0; cardsAnim.float = 0;
        gsap.to(orbGroup.position, { x: 3.08, duration: 0.55, ease: 'power2.out' });
      }

      // Digital Pen close: deproject cards FIRST, THEN pen lowers!
      if (prevRoom === 'creative') {
        const tl = gsap.timeline();
        tl.to(penAnim, { proj: 0, duration: 0.3, ease: 'power2.in' })
          .to(penAnim, { lift: 0, duration: 0.46, ease: 'power2.inOut' });
      } else { penAnim.proj = 0; penAnim.lift = 0; }

      // Coffee Cup close: fly zips back inside FIRST, THEN lid closes!
      if (prevRoom === 'coffee') {
        const tl = gsap.timeline();
        tl.to(coffeeAnim, { fly: 0, duration: 0.34, ease: 'power2.in' })
          .to(coffeeAnim, { lid: 0, duration: 0.38, ease: 'power2.inOut' });
      } else { coffeeAnim.fly = 0; coffeeAnim.lid = 0; }

      gsap.to(camera.position, { x: DEFAULT_CAMERA_POS.x, y: DEFAULT_CAMERA_POS.y, z: DEFAULT_CAMERA_POS.z, duration: 0.72, ease: 'power3.out' });
      gsap.to(lookTarget, {
        x: DEFAULT_CAMERA_TARGET.x, y: DEFAULT_CAMERA_TARGET.y, z: DEFAULT_CAMERA_TARGET.z, duration: 0.72, ease: 'power3.out',
        onComplete: () => { isTransitioning = false; }
      });
    } else {
      camera.position.set(DEFAULT_CAMERA_POS.x, DEFAULT_CAMERA_POS.y, DEFAULT_CAMERA_POS.z);
      lookTarget.set(DEFAULT_CAMERA_TARGET.x, DEFAULT_CAMERA_TARGET.y, DEFAULT_CAMERA_TARGET.z);
      isTransitioning = false;
    }
  }

  // Real Paper-Curl Book Flip
  const setBookSpread = (leftData, rightData, direction = 1, instant = false) => {
    const gsap = window.gsap;
    if (!gsap || instant) { leftPageCanvas.draw(leftData); rightPageCanvas.draw(rightData); return; }
    flipLeafCanvas.draw(direction > 0 ? rightData : leftData);
    bookLeafMesh.visible = true;
    const state = { p: direction > 0 ? 0 : 1 };
    const posAttr = bookLeafGeo.attributes.position;

    gsap.to(state, {
      p: direction > 0 ? 1 : 0, duration: 0.66, ease: 'power2.inOut',
      onUpdate: () => {
        const angle = state.p * Math.PI;
        const arch = Math.sin(state.p * Math.PI) * 0.28;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = bookLeafBasePos[i * 3];
          const bz = bookLeafBasePos[i * 3 + 2];
          const u = bx / 1.42;
          const lag = Math.sin(u * Math.PI * 0.85) * arch * (direction > 0 ? 1 : -1);
          const localAngle = Math.max(0, Math.min(Math.PI, angle - lag));
          const nx = Math.cos(localAngle) * bx;
          const ny = Math.sin(localAngle) * bx + Math.sin(u * Math.PI) * arch * 0.55;
          posAttr.setXYZ(i, nx, ny, bz);
        }
        posAttr.needsUpdate = true;
      },
      onComplete: () => { leftPageCanvas.draw(leftData); rightPageCanvas.draw(rightData); bookLeafMesh.visible = false; }
    });
  };

  // Real Clipboard Paper Curl: current page curls UP & BEHIND the top of the clipboard, revealing next page!
  const setClipboardPage = (exp, idx, total, instant = false) => {
    const gsap = window.gsap;
    if (!gsap || instant) {
      currentClipExp = exp; currentClipIdx = idx;
      clipPageCanvas.draw(exp, idx, total);
      return;
    }
    // Paint outgoing page onto bending leaf, and immediately reveal incoming page underneath!
    if (currentClipExp) clipFlipCanvas.draw(currentClipExp, currentClipIdx, total);
    currentClipExp = exp; currentClipIdx = idx;
    clipPageCanvas.draw(exp, idx, total);

    clipLeafMesh.visible = true;
    const state = { p: 0 };
    const posAttr = clipLeafGeo.attributes.position;
    gsap.to(state, {
      p: 1, duration: 0.62, ease: 'power2.inOut',
      onUpdate: () => {
        // Curls smoothly from 0° (flat on clipboard) up past 180° to tuck cleanly behind the board!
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

  const tick = () => {
    if (isPaused) { rafId = null; return; }
    rafId = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    if (t - lastScreenDraw >= 0.05) { lastScreenDraw = t; liveScreen.render(t); }

    trophyKnot.rotation.y = t * 0.35;

    // Clockwise auto-rotation on projected Creative Carousel + subtle shimmer on holographic glow
    if (focusedRoomId === 'creative' && penAnim.proj > 0.7) {
      if (!isDraggingCarousel) carouselAngle -= 0.0042;
      carouselRing.rotation.y += (carouselAngle - carouselRing.rotation.y) * 0.14;
      holoGlowSprite.material.opacity = 0.64 + Math.sin(t * 4.2) * 0.1;

      const norm = ((-carouselRing.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const frontIdx = Math.round((norm / (Math.PI * 2)) * creativeCount) % creativeCount;
      if (frontIdx !== lastReportedCreativeIdx) {
        lastReportedCreativeIdx = frontIdx;
        onCreativeIndexChange?.(frontIdx);
      }
    }

    const sweepTargetX = Math.sin(t * 0.42) * 2.4 + pointerNorm.x * 1.1;
    const sweepTargetZ = 1.8 + Math.cos(t * 0.35) * 1.2;
    sweepLight.position.x += (sweepTargetX - sweepLight.position.x) * 0.04;
    sweepLight.position.z += (sweepTargetZ - sweepLight.position.z) * 0.04;
    lampSpot.intensity = 29.5 + Math.sin(t * 0.75) * 1.8;

    // More noticeable smooth mouse panning on landing page (not too much!)
    if (!isTransitioning) {
      if (!focusedRoomId) {
        camera.position.x += (DEFAULT_CAMERA_POS.x + pointerNorm.x * 0.72 - camera.position.x) * 0.055;
        camera.position.y += (DEFAULT_CAMERA_POS.y + pointerNorm.y * 0.3 - camera.position.y) * 0.055;
        lookTarget.x += (DEFAULT_CAMERA_TARGET.x + pointerNorm.x * 0.16 - lookTarget.x) * 0.055;
      } else {
        const room = ATELIER_ROOMS.find((r) => r.id === focusedRoomId);
        if (room) {
          camera.position.x += (room.cameraPos[0] + pointerNorm.x * 0.06 - camera.position.x) * 0.05;
          camera.position.y += (room.cameraPos[1] + pointerNorm.y * 0.03 - camera.position.y) * 0.05;
        }
      }
    }
    camera.lookAt(lookTarget);

    if (pointerDirty && !isTransitioning) {
      pointerDirty = false;
      raycaster.setFromCamera(pointerNDC, camera);
      if (!focusedRoomId && !externalHoverId) {
        const hits = raycaster.intersectObjects(hitMeshes, false);
        updateHoverState(hits.length ? hits[0].object.userData.roomId : null);
      } else if (focusedRoomId === 'stack') {
        const cardHits = raycaster.intersectObjects(drawerCardMeshes, false);
        hoveredDrawerCard = cardHits.length ? cardHits[0].object : null;
        renderer.domElement.style.cursor = hoveredDrawerCard ? 'pointer' : 'default';
      }
    }

    // Hovered 3D drawer cards lift & tilt TOWARD THE CAMERA
    if (focusedRoomId === 'stack') {
      drawerCardMeshes.forEach((card) => {
        const target = card === hoveredDrawerCard ? 1 : 0;
        card.userData.hoverVal += (target - card.userData.hoverVal) * 0.16;
        const hv = card.userData.hoverVal;
        card.position.y = card.userData.baseY + hv * 0.18;
        card.position.z = card.userData.baseZ + hv * 0.06;
        card.rotation.x = hv * 0.62;
      });
    }

    let shadowDirty = false;
    interactiveMap.forEach((entry, roomId) => {
      const hTarget = roomId === hoveredRoomId && !focusedRoomId ? 1 : 0;
      const fTarget = roomId === focusedRoomId ? 1 : 0;
      const dh = hTarget - entry.hoverProgress;
      const df = fTarget - entry.focusProgress;
      if (Math.abs(dh) > 0.002 || Math.abs(df) > 0.002) shadowDirty = true;
      entry.hoverProgress += dh * 0.14;
      entry.focusProgress += df * 0.1;
      if (entry.outlineMat) entry.outlineMat.opacity = entry.hoverProgress * 0.82;
      entry.animateFn?.(entry.hoverProgress, entry.focusProgress, t);
    });
    if (shadowDirty) renderer.shadowMap.needsUpdate = true;

    // Depth-Accurate WebGL Isolation Veil: active on hover AND during Pen Hologram Focus!
    const isPenDarkFocus = focusedRoomId === 'creative' && penAnim.proj > 0.05;
    const isHoverIsolating = Boolean(hoveredRoomId && !focusedRoomId);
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
        if (isPenDarkFocus) renderer.clearDepth(); // Hologram pen & cards float cleanly above darkened room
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
      pinElements.forEach(({ el, anchor }) => {
        projVec.copy(anchor).project(camera);
        el.style.transform = `translate3d(${((projVec.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-projVec.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
    } else if (focusedRoomId === 'contact' && orbPromptEl) {
      // Position the "Send an email" screen directly ON the floating chrome orb!
      orbCenterVec.set(orbGroup.position.x, orbSphere.position.y, orbGroup.position.z).project(camera);
      orbPromptEl.style.transform = `translate3d(${((orbCenterVec.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-orbCenterVec.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  };

  const pause = () => { isPaused = true; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } };
  const resume = () => { if (!isPaused) return; isPaused = false; clock.getDelta(); tick(); };
  const onResize = () => {
    if (!hostEl) return;
    camera.aspect = hostEl.clientWidth / hostEl.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(hostEl.clientWidth, hostEl.clientHeight);
  };
  window.addEventListener('resize', onResize);
  tick();
  onReady?.();

  return {
    pause, resume, focusRoom, resetCamera, setExternalHover,
    previewProject: (proj) => { liveScreen.setProject(proj); liveScreen.render(clock.getElapsedTime()); },
    previewAchievement,
    setBookSpread, setClipboardPage, swapIdentityCard, setCreativeSlide,
    destroy: () => {
      pause();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onPointerClick);
      envRT.dispose(); renderer.dispose();
    }
  };
}
