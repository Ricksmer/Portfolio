/**
 * Spatial Focus Panels, Icon-Only Controls, Pen Bottom Carousel & Dark CHROMA Details
 * - Book Spread 1: Left = Portrait Placeholder, Right = Page 1 Summary; Spread 2 = Identity
 * - Digital Pen: Bottom Panel ONLY syncing with 3D holographic carousel (fade text on spin)
 * - Contact Orb: Left 50vw Panel ONLY (+ floating "Contact Me" mailto trigger on the 3D orb)
 * - Tech Stack: Segregated Tech (Left) & Creative (Right) leaving center clear for 3D logo cards
 * - Single top-left icon back button (←) — zero duplicate buttons, zero nav boxes/words
 */

import { PORTFOLIO_DATA } from '../data/portfolioData.js';
import { createGaeoSession, GAEO_QUICK_PROMPTS } from './gaeo-assistant.js?v=5';

export const SECTION_ACCENTS = {
  monograph: '#e6dfd5',
  about: '#93c5fd',
  reviews: '#f6d38b',
  projects: '#818cf8',
  achievements: '#e6c78b',
  certifications: '#6ee7b7',
  experience: '#7dd3c8',
  creative: '#c4b5fd',
  stack: '#7dd3fc',
  contact: '#f0abcb',
  coffee: '#d6a77a',
  gaeo: '#38e8ff',
  project: '#818cf8',
  achievement: '#e6c78b',
  certification: '#6ee7b7'
};

function applySectionAccent(key, data) {
  const metaColor = data?.sectionsMeta?.[key]?.accent;
  const color = metaColor || SECTION_ACCENTS[key] || '#cbd5e1';
  document.documentElement.style.setProperty('--section-accent', color);
}

function renderGalleryImages(item) {
  const urls = [];
  if (item?.coverImage) urls.push(item.coverImage);
  if (Array.isArray(item?.images)) {
    item.images.forEach((u) => { if (typeof u === 'string' && u && !urls.includes(u)) urls.push(u); });
  }
  if (!urls.length) return '';
  const isPortrait = item?.imageOrientation === 'portrait' || item?.aspect === 'portrait';
  const isSquare = item?.imageOrientation === 'square';
  const gridStyle = isPortrait
    ? 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,360px));justify-content:center;gap:18px;margin:24px 0;'
    : isSquare
      ? 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin:24px 0;'
      : 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:24px 0;';
  const imgStyle = isPortrait
    ? 'display:block;width:100%;aspect-ratio:2/3;object-fit:contain;background:#090b10;'
    : isSquare
      ? 'display:block;width:100%;aspect-ratio:1/1;object-fit:contain;background:#090b10;'
      : 'display:block;width:100%;aspect-ratio:16/10;object-fit:cover;';
  return `
    <div class="chroma-gallery-grid" style="${gridStyle}">
      ${urls.map((u) => `<figure style="margin:0;border:var(--workspace-border-w,1px) solid var(--border-hairline,rgba(255,255,255,0.14));border-radius:var(--workspace-radius,0px);overflow:hidden;background:#090b10;"><img src="${escapeHtml(u)}" alt="" loading="lazy" style="${imgStyle}" /></figure>`).join('')}
    </div>
  `;
}

function resolveArtTeasers(data) {
  const studio = data?.creativeStudio;
  if (studio && typeof studio === 'object') {
    const combined = [
      ...(studio.pubmats || []).map((x) => ({ ...x, _cat: x.kicker || 'PUBMATS & CAMPAIGNS' })),
      ...(studio.editorial || []).map((x) => ({ ...x, _cat: x.kicker || 'EDITORIAL & PRINTS' })),
      ...(studio.branding || []).map((x) => ({ ...x, _cat: x.kicker || 'BRAND SYSTEMS' })),
      ...(studio.motion || []).map((x) => ({ ...x, _cat: x.kicker || 'MOTION & REELS' })),
      ...(studio.artifacts || []).map((x) => ({ ...x, _cat: x.kicker || 'VISUAL ARTIFACTS' }))
    ];
    if (combined.length) {
      // Showcase items with cover images first, then top Art Atelier highlights (up to 6 slides)
      const sorted = [
        ...combined.filter((x) => x.coverImage),
        ...combined.filter((x) => !x.coverImage)
      ].slice(0, 6);
      return sorted.map((it) => ({
        id: it.id,
        title: it.title || 'Creative Work',
        category: it._cat,
        previewText: it.summary || '',
        coverImage: it.coverImage || ''
      }));
    }
  }
  return data?.creativeShowcase || [];
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const TECH_ICON_SLUGS = {
  Java: 'openjdk', JavaScript: 'javascript', TypeScript: 'typescript', Python: 'python',
  PHP: 'php', Kotlin: 'kotlin', C: 'c', HTML5: 'html5', CSS3: 'css3',
  React: 'react', 'Next.js': 'nextdotjs', 'Node.js': 'nodedotjs', Express: 'express',
  PostgreSQL: 'postgresql', AWS: 'amazonaws', 'Google Cloud': 'googlecloud', Vercel: 'vercel',
  Figma: 'figma', Canva: 'canva', 'Ibis Paint': 'ibispaint', Photoshop: 'adobephotoshop',
  'After Effects': 'adobeaftereffects', CapCut: 'bytedance', 'DaVinci Resolve': 'davinciresolve',
  Blender: 'blender', GitHub: 'github', 'VS Code': 'visualstudiocode', Notion: 'notion'
};

function renderTechLogoChip(name) {
  const slug = TECH_ICON_SLUGS[name];
  const imgHtml = slug
    ? `<img class="tech-bw-logo" src="https://cdn.simpleicons.org/${slug}/ffffff" alt="" loading="lazy" onerror="this.style.display='none'" />`
    : '';
  return `<span class="tech-logo-tile" data-hover-tool="${escapeHtml(name)}">${imgHtml}<span class="tech-logo-name">${escapeHtml(name)}</span></span>`;
}

// Book Spreads: Spread 1 = Portrait (Left) + Page 1 Summary (Right); Spread 2 = Identity + Honors
export function getBookSpreads(data) {
  return [
    {
      left: { portrait: true },
      right: {
        kicker: 'ARCHIVUM · SUMMARY',
        title: data.profile.name,
        body: [data.profile.subline, data.about.lead],
        items: [
          { heading: data.profile.program, sub: data.profile.institution, desc: 'Focused on full-stack engineering, mobile systems, and interactive front-end craft.' },
          { heading: data.profile.scholarship, sub: data.profile.role, desc: 'Combining academic excellence with executive creative direction across campus developer communities.' }
        ],
        pageLabel: 'PAGE I'
      }
    },
    {
      left: {
        kicker: 'ABOUT & PRACTICE',
        title: 'Identity',
        body: [data.about.body],
        items: data.about.focusAreas.map((f) => ({ heading: f.title, sub: f.tag, desc: f.desc })),
        pageLabel: 'PAGE II'
      },
      right: {
        kicker: 'MERIT & DIRECTION',
        title: 'Honors & Roles',
        body: [],
        items: [
          ...data.about.academicHonors.slice(0, 2).map((h) => ({ heading: 'Academic Merit', sub: 'CIT-U · DOST', desc: h.text })),
          ...data.about.leadershipRoles.map((r) => ({ heading: 'Creative Leadership', sub: 'EXECUTIVE ROLE', desc: r.text }))
        ],
        pageLabel: 'PAGE III'
      }
    },
    {
      left: {
        kicker: 'SELECTED WORKS',
        title: 'Projects I',
        body: [],
        items: data.projects.slice(0, 4).map((p) => ({ heading: p.name, sub: `${p.kicker} · ${p.tags.join(', ')}`, desc: p.lead })),
        pageLabel: 'PAGE IV'
      },
      right: {
        kicker: 'SELECTED WORKS',
        title: 'Projects II',
        body: [],
        items: data.projects.slice(4).map((p) => ({ heading: p.name, sub: `${p.kicker} · ${p.tags.join(', ')}`, desc: p.lead })),
        pageLabel: 'PAGE V'
      }
    },
    {
      left: {
        kicker: 'DISTINCTIONS',
        title: 'Honors & Awards',
        body: [],
        items: data.achievements.slice(0, 4).map((a) => ({ heading: a.title, sub: `${a.year} · ${a.tag}`, desc: a.meta })),
        pageLabel: 'PAGE VI'
      },
      right: {
        kicker: 'RECORD',
        title: 'Experience',
        body: [],
        items: data.experience.map((e) => ({ heading: e.org, sub: `${e.role} · ${e.period}`, desc: (e.body && e.body[0]) || '' })),
        pageLabel: 'PAGE VII'
      }
    },
    {
      left: {
        kicker: 'INSTRUMENTS',
        title: 'Tech Stack',
        body: [],
        items: data.techStack.map((g) => ({ heading: g.label, sub: g.code || '', desc: g.items.join(' · ') })),
        pageLabel: 'PAGE VIII'
      },
      right: {
        kicker: 'INQUIRIES',
        title: 'Contact',
        body: ['Open for software engineering internships, design-engineering roles, and creative collaborations across web, mobile, and interactive 3D.'],
        items: [
          { heading: 'Direct Email', sub: data.contact.emailDisplay, desc: 'Fastest way to reach me for internships, commissions, or collaborations.' },
          { heading: 'GitHub', sub: 'github.com/Ricksmer', desc: 'Open-source repositories, mobile apps, and frontend experiments.' },
          { heading: 'Location', sub: data.contact.location, desc: `Timezone: ${data.contact.timezoneDisplay}` }
        ],
        pageLabel: 'COLOPHON'
      }
    }
  ];
}

export function renderLightweightSummary(data = PORTFOLIO_DATA) {
  const { profile, about, projects, achievements, experience, techStack, contact } = data;
  return `
    <div class="summary-sheet">
      <header class="summary-hero">
        <div class="summary-kicker">${escapeHtml(profile.kicker)}</div>
        <h1 class="summary-name text-chrome">${escapeHtml(profile.name)}</h1>
        <p class="summary-lead">${escapeHtml(about.lead)}</p>
        <p class="summary-body">${escapeHtml(about.body)}</p>
        <div class="summary-meta-strip">
          <span>${escapeHtml(profile.program)}</span>
          <span>${escapeHtml(profile.scholarship)}</span>
          <span>${escapeHtml(profile.role)}</span>
          <span>${escapeHtml(profile.based)}</span>
        </div>
      </header>

      <section class="summary-section">
        <h2 class="summary-sec-title">Selected Works</h2>
        <div class="summary-grid">
          ${projects.map((p) => `
            <article class="summary-card">
              <div class="summary-card-kicker">${escapeHtml(p.kicker)}</div>
              <h3>${escapeHtml(p.name)}</h3>
              <p>${escapeHtml(p.lead)}</p>
              <div class="summary-card-tags">${(p.tags || []).map(escapeHtml).join(' · ')}</div>
              ${p.repoUrl ? `<a class="summary-card-link" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Repository &#8599;</a>` : ''}
            </article>
          `).join('')}
        </div>
      </section>

      <section class="summary-section">
        <h2 class="summary-sec-title">Honors &amp; Awards</h2>
        <div class="summary-list">
          ${achievements.map((a) => `
            <div class="summary-row">
              <div class="summary-row-year">${escapeHtml(a.year)}</div>
              <div>
                <h3>${escapeHtml(a.title)}</h3>
                <p>${escapeHtml(a.meta)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      ${(data.certifications || []).length ? `
      <section class="summary-section">
        <h2 class="summary-sec-title">Certifications</h2>
        <div class="summary-list">
          ${(data.certifications || []).map((cert) => `
            <div class="summary-row">
              <div class="summary-row-year">${escapeHtml(cert.year)}</div>
              <div>
                <h3>${escapeHtml(cert.title)}</h3>
                <p>${escapeHtml(cert.issuer || cert.meta)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </section>` : ''}

      <section class="summary-section">
        <h2 class="summary-sec-title">Experience</h2>
        <div class="summary-list">
          ${experience.map((e) => `
            <div class="summary-row">
              <div class="summary-row-year">${escapeHtml(e.period)}</div>
              <div>
                <h3>${escapeHtml(e.org)}</h3>
                <div class="summary-row-sub">${escapeHtml(e.role)}</div>
                <p>${escapeHtml((e.body && e.body[0]) || '')}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="summary-section">
        <h2 class="summary-sec-title">Tech Stack</h2>
        <div class="summary-stack-grid">
          ${techStack.map((g) => `
            <div>
              <div class="summary-card-kicker">${escapeHtml(g.label)}</div>
              <div class="tech-logo-grid" style="margin-top: 12px;">
                ${(g.items || []).map(renderTechLogoChip).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="summary-section summary-footer">
        <h2 class="summary-sec-title">Contact</h2>
        <div class="summary-contact-links">
          <a href="${escapeHtml(contact.email)}">${escapeHtml(contact.emailDisplay)} &#8599;</a>
          <a href="${escapeHtml(contact.github)}" target="_blank" rel="noopener noreferrer">github.com/Ricksmer &#8599;</a>
          <a href="${escapeHtml(contact.phone)}">${escapeHtml(contact.phoneDisplay)}</a>
          <a href="${escapeHtml(contact.buyMeACoffee || 'https://buymeacoffee.com/ricksmer')}" target="_blank" rel="noopener noreferrer">Buy Me a Coffee &#8599;</a>
        </div>
      </section>

      ${(data.customSections || []).filter((s) => s.visible !== false).map((sec) => `
        <section class="summary-section">
          <h2 class="summary-sec-title">${escapeHtml(sec.title)}</h2>
          ${sec.description ? `<p class="summary-body" style="margin-bottom:18px;">${escapeHtml(sec.description)}</p>` : ''}
          <div class="summary-grid">
            ${(sec.items || []).map((it) => `
              <article class="summary-card">
                ${it.image ? `<img src="${escapeHtml(it.image)}" alt="" style="width:100%;aspect-ratio:16/10;object-fit:cover;margin-bottom:8px;" />` : ''}
                ${it.kicker ? `<div class="summary-card-kicker">${escapeHtml(it.kicker)}</div>` : ''}
                <h3>${escapeHtml(it.title)}</h3>
                <p>${escapeHtml(it.description)}</p>
                ${it.url ? `<a class="summary-card-link" href="${escapeHtml(it.url)}" target="_blank" rel="noopener noreferrer">Open &#8599;</a>` : ''}
              </article>
            `).join('')}
          </div>
        </section>
      `).join('')}
    </div>
  `;
}

// ============================================================================
// Panel Renderers
// ============================================================================

function renderProjectCard(p) {
  return `
    <button type="button" class="focus-project-card" data-open-detail="project:${escapeHtml(p.id)}" data-preview-project="${escapeHtml(p.id)}">
      <div class="focus-item-kicker">${escapeHtml(p.kicker)}</div>
      <div class="focus-item-title">${escapeHtml(p.name)}</div>
      <div class="focus-item-sub">${escapeHtml(p.lead)}</div>
      <div class="focus-project-foot">
        <span class="focus-item-meta">${(p.tags || []).map(escapeHtml).join(' &middot; ')}</span>
        <span class="focus-project-arrow" aria-hidden="true">&#8599;</span>
      </div>
    </button>
  `;
}

function renderAwardCard(a) {
  return `
    <button type="button" class="focus-project-card" data-open-detail="achievement:${escapeHtml(a.id)}" data-preview-achievement="${escapeHtml(a.id)}">
      <div class="focus-item-kicker">${escapeHtml(a.year)} &middot; ${escapeHtml(a.tag)}</div>
      <div class="focus-item-title">${escapeHtml(a.title)}</div>
      <div class="focus-item-sub">${escapeHtml(a.meta)}</div>
      <div class="focus-project-foot">
        <span class="focus-item-meta">Inspect Record</span>
        <span class="focus-project-arrow" aria-hidden="true">&#8599;</span>
      </div>
    </button>
  `;
}

function renderCertCard(cert) {
  return `
    <button type="button" class="focus-project-card" data-open-detail="certification:${escapeHtml(cert.id)}" data-preview-certification="${escapeHtml(cert.id)}">
      <div class="focus-item-kicker">${escapeHtml(cert.year)} &middot; ${escapeHtml(cert.tag || 'CERTIFIED')}</div>
      <div class="focus-item-title">${escapeHtml(cert.title)}</div>
      <div class="focus-item-sub">${escapeHtml(cert.issuer || cert.meta || '')}</div>
      <div class="focus-project-foot">
        <span class="focus-item-meta">Inspect Credential</span>
        <span class="focus-project-arrow" aria-hidden="true">&#8599;</span>
      </div>
    </button>
  `;
}

function renderDualProjects(data) {
  const half = Math.ceil(data.projects.length / 2);
  const meta = data.sectionsMeta?.projects || {};
  return {
    leftHtml: `
      <div class="focus-header">
        <div class="focus-kicker">${escapeHtml(meta.kicker || 'STUDIO LAPTOP')}</div>
        <h2 class="focus-title text-chrome">${escapeHtml(meta.title || 'Selected Works')}</h2>
        <p class="focus-hint">Hover any project to preview it live on the display. Click for its CHROMA case study.</p>
      </div>
      <div class="focus-card-stack">${data.projects.slice(0, half).map(renderProjectCard).join('')}</div>
    `,
    rightHtml: `
      <div class="focus-header">
        <div class="focus-kicker">SYSTEMS &amp; INTERACTION</div>
        <h2 class="focus-title text-chrome">Engineering</h2>
        <p class="focus-hint">Interactive platforms, component architecture, and API suites.</p>
      </div>
      <div class="focus-card-stack">${data.projects.slice(half).map(renderProjectCard).join('')}</div>
    `
  };
}

function renderDualAchievements(data) {
  const half = Math.ceil(data.achievements.length / 2);
  const meta = data.sectionsMeta?.achievements || {};
  return {
    leftHtml: `
      <div class="focus-header">
        <div class="focus-kicker">${escapeHtml(meta.kicker || 'PLAQUE & GALLERY FRAME')}</div>
        <h2 class="focus-title text-chrome">${escapeHtml(meta.title || 'Honors & Awards')}</h2>
        <p class="focus-hint">Hover an honor to sync both the curved chrome plaque and framed artwork.</p>
      </div>
      <div class="focus-card-stack">${data.achievements.slice(0, half).map(renderAwardCard).join('')}</div>
    `,
    rightHtml: `
      <div class="focus-header">
        <div class="focus-kicker">RECOGNITION &amp; MERIT</div>
        <h2 class="focus-title text-chrome">Distinctions</h2>
        <p class="focus-hint">Regional showcases, hackathons, and national scholarship recognitions.</p>
      </div>
      <div class="focus-card-stack">${data.achievements.slice(half).map(renderAwardCard).join('')}</div>
    `
  };
}

function renderDualCertifications(data) {
  const certs = data.certifications || [];
  const half = Math.ceil(certs.length / 2);
  const meta = data.sectionsMeta?.certifications || {};
  return {
    leftHtml: `
      <div class="focus-header">
        <div class="focus-kicker">${escapeHtml(meta.kicker || 'CERTIFICATE STAND')}</div>
        <h2 class="focus-title text-chrome">${escapeHtml(meta.title || 'Certifications')}</h2>
        <p class="focus-hint">Hover any credential to display it live on the desk certificate stand.</p>
      </div>
      <div class="focus-card-stack">${certs.slice(0, half).map(renderCertCard).join('') || '<p class="focus-hint">Add certifications in Studio Editor.</p>'}</div>
    `,
    rightHtml: `
      <div class="focus-header">
        <div class="focus-kicker">VERIFIED CREDENTIALS</div>
        <h2 class="focus-title text-chrome">Accreditations</h2>
        <p class="focus-hint">Official programming benchmarks, technical evaluations, and verified licenses.</p>
      </div>
      <div class="focus-card-stack">${certs.slice(half).map(renderCertCard).join('')}</div>
    `
  };
}

function renderDualStack(data) {
  const stack = (data.techStack || []).filter((g) => g && g.id !== 'tools' && !/creative/i.test(g.label || ''));
  const languages = stack[0];
  const frameworks = stack[1];
  return {
    leftHtml: `
      <div class="focus-header">
        <div class="focus-kicker">BACK ROW · LANGUAGES</div>
        <h2 class="focus-title text-chrome">Languages</h2>
        <p class="focus-hint">Hover the 3D logo cards inside the drawer to lift them.</p>
      </div>
      <div class="focus-stack-groups">
        ${languages ? `
          <div class="focus-stack-group">
            <div class="focus-stack-head">${escapeHtml(languages.label)}</div>
            <div class="tech-logo-grid">${(languages.items || []).map(renderTechLogoChip).join('')}</div>
          </div>
        ` : ''}
      </div>
    `,
    rightHtml: `
      <div class="focus-header">
        <div class="focus-kicker">FRONT ROW · INFRA</div>
        <h2 class="focus-title text-chrome">Frameworks</h2>
        <p class="focus-hint">Application frameworks, databases, and cloud platforms powering production builds.</p>
      </div>
      <div class="focus-stack-groups">
        ${frameworks ? `
          <div class="focus-stack-group">
            <div class="focus-stack-head">${escapeHtml(frameworks.label)}</div>
            <div class="tech-logo-grid">${(frameworks.items || []).map(renderTechLogoChip).join('')}</div>
          </div>
        ` : ''}
      </div>
    `
  };
}

function renderLeftHalfContact(data) {
  const { contact, profile } = data;
  return `
    <div class="contact-panel-layout">
      <div class="focus-header">
        <div class="focus-kicker">DIRECT CHANNELS &middot; ${escapeHtml(profile.based)}</div>
        <h2 class="focus-title text-chrome">Contact</h2>
        <p class="focus-hint">Click the floating chrome orb on the right to compose an email directly, or connect through any channel below.</p>
      </div>

      <div class="contact-availability">
        <div class="focus-item-kicker">AVAILABILITY</div>
        <p class="focus-prose" style="margin-bottom: 0;">${escapeHtml(profile.status)} — open to software engineering internships, design-engineering collaborations, and creative tech commissions.</p>
      </div>

      <div class="focus-specs contact-specs-grid">
        <a class="focus-spec-line is-link" href="${escapeHtml(contact.email)}">
          <span>DIRECT EMAIL</span><strong>${escapeHtml(contact.emailDisplay)} &#8599;</strong>
        </a>
        <a class="focus-spec-line is-link" href="${escapeHtml(contact.github)}" target="_blank" rel="noopener noreferrer">
          <span>GITHUB</span><strong>github.com/Ricksmer &#8599;</strong>
        </a>
        <a class="focus-spec-line is-link" href="${escapeHtml(contact.phone)}">
          <span>MOBILE</span><strong>${escapeHtml(contact.phoneDisplay)}</strong>
        </a>
        <div class="focus-spec-line">
          <span>LOCATION</span><strong>${escapeHtml(contact.location)}</strong>
        </div>
        <div class="focus-spec-line">
          <span>TIMEZONE</span><strong>${escapeHtml(contact.timezoneDisplay)}</strong>
        </div>
      </div>
    </div>
  `;
}

function renderWideClipboardExperience(data, activeIdx) {
  const exp = data.experience[activeIdx] || data.experience[0];
  return `
    <div class="focus-header">
      <div class="focus-kicker">CLIPBOARD &middot; ${activeIdx + 1} / ${data.experience.length}</div>
      <h2 class="focus-title text-chrome">Experience</h2>
    </div>

    <div class="focus-icon-pager">
      <button type="button" class="icon-circle-btn" data-clip-flip="-1" aria-label="Previous Page">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 18l-6-6 6-6"/></svg>
      </button>
      <button type="button" class="icon-circle-btn" data-clip-flip="1" aria-label="Next Page">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 18l6-6-6-6"/></svg>
      </button>
    </div>

    <div class="focus-active-card">
      <div class="focus-item-kicker">${escapeHtml(exp.period)}</div>
      <div class="focus-active-title">${escapeHtml(exp.org)}</div>
      <div class="focus-active-org">${escapeHtml(exp.role)}</div>
      <div class="focus-active-body">${(exp.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div>
      <button type="button" class="focus-detail-trigger" data-open-detail="experience:${escapeHtml(exp.id)}">
        OPEN FULL RECORD &#8599;
      </button>
    </div>

    <div class="focus-card-stack" style="margin-top: 22px;">
      ${data.experience.map((e, i) => `
        <button type="button" class="focus-project-card ${i === activeIdx ? 'is-selected' : ''}" data-clip-jump="${i}">
          <div class="focus-item-kicker">${escapeHtml(e.period)}</div>
          <div class="focus-item-title">${escapeHtml(e.org)}</div>
          <div class="focus-item-sub">${escapeHtml(e.role)}</div>
        </button>
      `).join('')}
    </div>
  `;
}

function renderWideIdentityCards(data, activeCardIdx) {
  const { profile, about } = data;
  const cardViews = [
    {
      title: profile.name,
      html: `
        <p class="focus-lead">${escapeHtml(about.lead)}</p>
        <p class="focus-prose">${escapeHtml(about.body)}</p>
        <div class="focus-specs">
          <div class="focus-spec-line"><span>PROGRAM</span><strong>${escapeHtml(profile.program)}</strong></div>
          <div class="focus-spec-line"><span>INSTITUTION</span><strong>${escapeHtml(profile.institution)}</strong></div>
          <div class="focus-spec-line"><span>SCHOLARSHIP</span><strong>${escapeHtml(profile.scholarship)}</strong></div>
          <div class="focus-spec-line"><span>LEADERSHIP</span><strong>${escapeHtml(profile.role)}</strong></div>
          <div class="focus-spec-line"><span>LOCATION</span><strong>${escapeHtml(profile.based)}</strong></div>
        </div>
      `
    },
    {
      title: 'Academic Honors',
      html: `<ul class="focus-bullet-list">${about.academicHonors.map((h) => `<li>${escapeHtml(h.text)}</li>`).join('')}</ul>`
    },
    {
      title: 'Leadership Roles',
      html: `<ul class="focus-bullet-list">${about.leadershipRoles.map((r) => `<li>${escapeHtml(r.text)}</li>`).join('')}</ul>`
    },
    {
      title: 'Focus Disciplines',
      html: `<div class="focus-card-stack">${about.focusAreas.map((f) => `<div class="focus-project-card" style="cursor:default;"><div class="focus-item-title">${escapeHtml(f.title)}</div><div class="focus-item-sub">${escapeHtml(f.desc)}</div></div>`).join('')}</div>`
    }
  ];

  const cur = cardViews[activeCardIdx % cardViews.length];
  return `
    <div class="focus-header">
      <div class="focus-kicker">IDENTITY CARDS &middot; ${(activeCardIdx % cardViews.length) + 1} / ${cardViews.length}</div>
      <h2 class="focus-title text-chrome">${escapeHtml(cur.title)}</h2>
      <p class="focus-hint">Click the 3D card stack or press the swap icon to cycle the front card cleanly to the back.</p>
    </div>

    <div class="focus-icon-pager">
      <button type="button" class="icon-circle-btn" data-swap-card="1" aria-label="Swap Top Card to Back">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>
      </button>
    </div>

    <div class="focus-card-content-wrap">${cur.html}</div>

    <button type="button" class="focus-detail-trigger" data-open-detail="about:full">
      OPEN COMPLETE DOSSIER &#8599;
    </button>
  `;
}

function renderCoffeeSupportPanel(data) {
  const meta = data?.sectionsMeta?.coffee || {};
  const bmc = data?.contact?.buyMeACoffee || 'https://buymeacoffee.com/ricksmer';
  return `
    <div class="focus-header">
      <div class="focus-kicker">${escapeHtml(meta.kicker || 'STUDIO ESPRESSO')}</div>
      <h2 class="focus-title text-chrome">${escapeHtml(meta.title || 'Buy Me a Coffee')}</h2>
      <p class="focus-hint">Fuel late-night software engineering, open-source tools, and creative WebGL experiments.</p>
    </div>
    <p class="focus-lead">Enjoyed exploring the Obsidian Atelier?</p>
    <p class="focus-prose">If any of my projects, open-source components, or design experiments inspired you, you can support my work with a cup of espresso.</p>
    <a class="chrome-cta-btn" href="${escapeHtml(bmc)}" target="_blank" rel="noopener noreferrer" style="margin-top: 22px;">
      BUY ME A COFFEE &#8599;
    </a>
  `;
}

// ============================================================================
// Dark CHROMA Full-Screen Detail Pages
// ============================================================================

function renderChromaMasthead({ kicker, title, curatorial }) {
  return `
    <header class="chroma-masthead">
      <div>
        <div class="chroma-kicker">${escapeHtml(kicker)}</div>
        <h1 class="chroma-title text-chrome">${escapeHtml(title)}</h1>
      </div>
      <p class="chroma-curatorial">${escapeHtml(curatorial)}</p>
    </header>
  `;
}

function normalizeExternalUrl(raw = '') {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^(https?:\/\/|mailto:)/i.test(s)) return s;
  return `https://${s}`;
}

function renderCollaborators(project) {
  const list = Array.isArray(project?.collaborators)
    ? project.collaborators.filter((c) => c && (c.name || c.photo))
    : [];
  if (!list.length) return '';
  return `
    <div class="case-study-collabs">
      <div class="case-study-collabs-title">COLLABORATORS</div>
      <div class="case-study-collabs-list">
        ${list.map((col) => {
          const name = String(col.name || 'Collaborator').trim();
          const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'C';
          const avatar = col.photo
            ? `<img class="collab-avatar" src="${escapeHtml(col.photo)}" alt="${escapeHtml(name)}" />`
            : `<span class="collab-avatar">${escapeHtml(initials)}</span>`;
          const href = normalizeExternalUrl(col.url);
          if (href) {
            return `<a class="collab-chip" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${avatar}<span>${escapeHtml(name)}</span><span class="collab-arrow">&#8599;</span></a>`;
          }
          return `<span class="collab-chip">${avatar}<span>${escapeHtml(name)}</span></span>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderDetailPage(type, id, data) {
  if (type === 'project') {
    const project = data.projects.find((p) => p.id === id);
    if (!project) return null;
    return {
      breadcrumb: `PROJECTS // ${project.name.toUpperCase()}`,
      html: `
        <div class="case-study-wrap">
          ${renderChromaMasthead({ kicker: project.kicker, title: project.name, curatorial: project.lead })}
          ${renderGalleryImages(project)}
          <div class="case-study-body">${(project.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div>
          ${project.takeaway ? `<div class="case-study-takeaway"><h4>${escapeHtml(project.takeaway.title)}</h4><p>${escapeHtml(project.takeaway.body)}</p></div>` : ''}
          ${renderCollaborators(project)}
          <div class="case-study-tags">${(project.tags || []).map((t) => `<span class="chrome-tag">${escapeHtml(t)}</span>`).join('')}</div>
          <div class="case-study-actions">
            ${project.repoUrl ? `<a class="chrome-cta-btn" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">VIEW REPOSITORY &#8599;</a>` : ''}
            ${project.liveUrl ? `<a class="chrome-ghost-btn" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer">LIVE PREVIEW &#8599;</a>` : ''}
          </div>
        </div>
      `
    };
  }
  if (type === 'achievement') {
    const ach = data.achievements.find((a) => a.id === id);
    if (!ach) return null;
    return {
      breadcrumb: `HONORS // ${ach.title.toUpperCase()}`,
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: `${ach.year} · ${ach.tag}`, title: ach.title, curatorial: ach.meta })}${renderGalleryImages(ach)}<div class="case-study-body">${(ach.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div></div>`
    };
  }
  if (type === 'certification') {
    const cert = (data.certifications || []).find((c) => c.id === id);
    if (!cert) return null;
    return {
      breadcrumb: `CERTIFICATIONS // ${cert.title.toUpperCase()}`,
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: `${cert.year} · ${cert.tag || 'CERTIFIED'}`, title: cert.title, curatorial: cert.issuer || cert.meta || '' })}${renderGalleryImages(cert)}<div class="case-study-body">${(cert.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div>${cert.credentialUrl ? `<div class="case-study-actions"><a class="chrome-cta-btn" href="${escapeHtml(cert.credentialUrl)}" target="_blank" rel="noopener noreferrer">VERIFY CREDENTIAL &#8599;</a></div>` : ''}</div>`
    };
  }
  if (type === 'experience') {
    const exp = data.experience.find((e) => e.id === id);
    if (!exp) return null;
    return {
      breadcrumb: `EXPERIENCE // ${exp.role.toUpperCase()}`,
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: `${exp.period} · ${exp.org}`, title: exp.role, curatorial: exp.org })}${renderGalleryImages(exp)}<div class="case-study-body">${(exp.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div></div>`
    };
  }
  if (type === 'creative') {
    const item = (data.creativeShowcase || []).find((c) => c.id === id);
    if (!item) return null;
    return {
      breadcrumb: `CREATIVE // ${item.title.toUpperCase()}`,
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: `${item.category} · ${item.aspect}`, title: item.title, curatorial: item.previewText })}${renderGalleryImages(item)}<div class="case-study-actions"><a class="chrome-cta-btn" href="${escapeHtml(data.contact.creativePortfolio)}" target="_blank" rel="noopener noreferrer">OPEN EXTERNAL ARCHIVE &#8599;</a></div></div>`
    };
  }
  if (type === 'about') {
    const { profile, about } = data;
    return {
      breadcrumb: 'IDENTITY // COMPLETE DOSSIER',
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: profile.kicker, title: profile.name, curatorial: about.lead })}<div class="case-study-body"><p>${escapeHtml(about.body)}</p></div><div class="editorial-two-col"><div class="editorial-list-block"><h3>ACADEMIC HONORS</h3><ul>${about.academicHonors.map((h) => `<li>${escapeHtml(h.text)}</li>`).join('')}</ul></div><div class="editorial-list-block"><h3>LEADERSHIP ROLES</h3><ul>${about.leadershipRoles.map((r) => `<li>${escapeHtml(r.text)}</li>`).join('')}</ul></div></div></div>`
    };
  }
  return null;
}

// ============================================================================
// Controller
// ============================================================================

export function initChromaPanels({
  portfolioData = PORTFOLIO_DATA,
  peerReviews = [],
  syncHash = true,
  leftPanelEl,
  rightPanelEl,
  bookBarEl,
  penPanelEl,
  globalBackBtn,
  detailOverlayEl,
  onFocusOpen,
  onFocusClose,
  onDetailOpen,
  onDetailClose,
  onProjectHover,
  onAchievementHover,
  onCertificationHover,
  onToolHover,
  onBookFlip,
  onClipboardFlip,
  onSwapCard,
  onCreativeSlide,
  onPeerReviewSelect,
  onSubmitPeerReview,
  onGaeoMood
}) {
  const leftContentEl = leftPanelEl?.querySelector('#atelier-focus-left-content');
  const rightContentEl = rightPanelEl?.querySelector('#atelier-focus-right-content');

  const bookPrevBtn = bookBarEl?.querySelector('#book-prev-btn');
  const bookNextBtn = bookBarEl?.querySelector('#book-next-btn');

  const penPrevBtn = penPanelEl?.querySelector('#pen-prev-btn');
  const penNextBtn = penPanelEl?.querySelector('#pen-next-btn');
  const penTextWrap = penPanelEl?.querySelector('#pen-carousel-text');
  const penCatEl = penPanelEl?.querySelector('#pen-item-cat');
  const penTitleEl = penPanelEl?.querySelector('#pen-item-title');
  const penDescEl = penPanelEl?.querySelector('#pen-item-desc');
  const penPortfolioBtn = penPanelEl?.querySelector('#pen-portfolio-btn');

  const detailContentEl = detailOverlayEl?.querySelector('#chroma-panel-content');
  const detailScrollEl = detailOverlayEl?.querySelector('#chroma-panel-scroll');
  const detailBreadcrumbEl = detailOverlayEl?.querySelector('#chroma-breadcrumb-room');
  const detailBackBtn = detailOverlayEl?.querySelector('#chroma-back-btn');

  let liveData = portfolioData || PORTFOLIO_DATA;
  let livePeerReviews = Array.isArray(peerReviews) ? peerReviews : [];
  let peerReviewIdx = 0;
  let reviewFormOpen = false;
  let bookSpreads = getBookSpreads(liveData);
  let creativeItems = resolveArtTeasers(liveData);
  let activeRoom = null;
  let activeDetail = null;
  let bookSpreadIdx = 0;
  let clipPageIdx = 0;
  let identityCardIdx = 0;
  let creativeIdx = 0;

  // Ephemeral per-tab GAEO session (never persisted or shared across users)
  const gaeoSession = createGaeoSession();
  let gaeoReplyTimer = null;

  const getInitials = (name = '') => String(name || 'PR')
    .split(/\s+/)
    .map((w) => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'PR';

  const mountPeerReviewsPanel = (container) => {
    if (!container) return;
    container.innerHTML = '';

    const shell = document.createElement('div');
    shell.className = 'reviews-panel-shell';

    // Header + Mode Toggle ("+ Leave a Review" <-> "Browse Reviews")
    const head = document.createElement('div');
    head.className = 'reviews-panel-head';

    const titleWrap = document.createElement('div');
    const kicker = document.createElement('div');
    kicker.className = 'focus-kicker';
    kicker.textContent = liveData?.sectionsMeta?.reviews?.kicker || 'STICKY NOTES · ENDORSEMENTS';
    const title = document.createElement('h2');
    title.className = 'focus-title';
    title.style.marginBottom = '2px';
    title.textContent = liveData?.sectionsMeta?.reviews?.title || 'Peer Reviews';
    titleWrap.append(kicker, title);

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'reviews-toggle-btn';
    toggleBtn.textContent = reviewFormOpen ? '← View Notes' : '+ Add Review';
    toggleBtn.addEventListener('click', () => {
      reviewFormOpen = !reviewFormOpen;
      mountPeerReviewsPanel(container);
    });

    head.append(titleWrap, toggleBtn);
    shell.appendChild(head);

    if (reviewFormOpen) {
      // Submission Form View (Submits directly to Supabase as status='pending' for Ricksmer's approval)
      const noteBanner = document.createElement('p');
      noteBanner.className = 'reviews-sub-note';
      noteBanner.textContent = 'Share your experience working or collaborating with Ricksmer. Submissions are reviewed by Ricksmer before appearing on the desk.';
      shell.appendChild(noteBanner);

      const form = document.createElement('form');
      form.className = 'reviews-form';
      form.setAttribute('autocomplete', 'off');

      // Profile Picture Uploader Row
      let selectedAvatarFile = null;
      const avatarRow = document.createElement('div');
      avatarRow.className = 'reviews-avatar-row';

      const avatarPreview = document.createElement('div');
      avatarPreview.className = 'reviews-avatar-preview';
      avatarPreview.textContent = 'PR';

      const avatarControls = document.createElement('div');
      avatarControls.className = 'reviews-avatar-controls';

      const fileLabel = document.createElement('label');
      fileLabel.className = 'reviews-upload-btn';
      fileLabel.textContent = 'Upload Profile Photo';

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/jpeg,image/png,image/webp';
      fileInput.hidden = true;
      fileLabel.appendChild(fileInput);

      const fileHint = document.createElement('span');
      fileHint.className = 'reviews-upload-hint';
      fileHint.textContent = 'Optional · JPG, PNG or WebP (auto-cropped square)';

      avatarControls.append(fileLabel, fileHint);
      avatarRow.append(avatarPreview, avatarControls);
      form.appendChild(avatarRow);

      fileInput.addEventListener('change', () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        selectedAvatarFile = f;
        fileHint.textContent = f.name.slice(0, 32);
        const reader = new FileReader();
        reader.onload = () => {
          avatarPreview.innerHTML = '';
          const img = document.createElement('img');
          img.src = reader.result;
          img.alt = '';
          avatarPreview.appendChild(img);
        };
        reader.readAsDataURL(f);
      });

      const makeField = (labelText, placeholder, maxLen, required = false, isTextarea = false) => {
        const wrap = document.createElement('div');
        wrap.className = 'reviews-field';
        const lbl = document.createElement('label');
        lbl.textContent = labelText;
        const el = document.createElement(isTextarea ? 'textarea' : 'input');
        if (!isTextarea) el.type = 'text';
        el.className = isTextarea ? 'reviews-textarea' : 'reviews-input';
        el.placeholder = placeholder;
        el.maxLength = maxLen;
        if (required) el.required = true;
        wrap.append(lbl, el);
        return { wrap, el };
      };

      const fName = makeField('Your Name *', 'e.g., Alex Santos', 80, true);
      const fPos = makeField('Position / Role *', 'e.g., Lead Developer · Teammate', 120, true);
      const fOrg = makeField('Organization / Affiliation *', 'e.g., GDGoC CIT-U · CIT-University', 120, true);
      const fText = makeField('Review / Experience *', 'What was it like working or collaborating with Ricksmer?', 480, true, true);

      const counter = document.createElement('div');
      counter.className = 'reviews-char-count';
      counter.textContent = '0 / 480';
      fText.wrap.appendChild(counter);
      fText.el.addEventListener('input', () => {
        counter.textContent = `${fText.el.value.length} / 480`;
      });
      fName.el.addEventListener('input', () => {
        if (!selectedAvatarFile) avatarPreview.textContent = getInitials(fName.el.value);
      });

      const gridRow = document.createElement('div');
      gridRow.className = 'reviews-form-grid';
      gridRow.append(fPos.wrap, fOrg.wrap);

      const statusBox = document.createElement('div');
      statusBox.className = 'reviews-form-status';
      statusBox.hidden = true;

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'reviews-submit-btn';
      submitBtn.textContent = 'Submit Review for Approval';

      form.append(fName.wrap, gridRow, fText.wrap, statusBox, submitBtn);
      shell.appendChild(form);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!onSubmitPeerReview) return;
        statusBox.hidden = true;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting…';
        try {
          await onSubmitPeerReview({
            reviewer_name: fName.el.value,
            position: fPos.el.value,
            organization: fOrg.el.value,
            review_text: fText.el.value,
            avatarFile: selectedAvatarFile
          });
          statusBox.hidden = false;
          statusBox.className = 'reviews-form-status is-success';
          statusBox.textContent = 'Submitted! Your note is now in Ricksmer’s moderation queue and will appear on the desk once approved.';
          form.reset();
          selectedAvatarFile = null;
          avatarPreview.innerHTML = 'PR';
          fileHint.textContent = 'Optional · JPG, PNG or WebP (auto-cropped square)';
          counter.textContent = '0 / 480';
        } catch (err) {
          statusBox.hidden = false;
          statusBox.className = 'reviews-form-status is-error';
          statusBox.textContent = err?.message || 'Could not submit review right now. Please try again.';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Review for Approval';
        }
      });
    } else {
      // Browse Approved Peer Reviews View
      if (!livePeerReviews.length) {
        const empty = document.createElement('div');
        empty.className = 'reviews-empty-card';
        const emptyTitle = document.createElement('h3');
        emptyTitle.textContent = 'No approved notes on the pad yet';
        const emptyDesc = document.createElement('p');
        emptyDesc.textContent = 'Worked with Ricksmer on a project, hackathon, or creative team? Drop a sticky note — once Ricksmer approves it in Studio Edit Mode, it will appear right here and on the 3D desk.';
        const emptyCta = document.createElement('button');
        emptyCta.type = 'button';
        emptyCta.className = 'reviews-submit-btn';
        emptyCta.textContent = '+ Be the First to Leave a Review';
        emptyCta.addEventListener('click', () => {
          reviewFormOpen = true;
          mountPeerReviewsPanel(container);
        });
        empty.append(emptyTitle, emptyDesc, emptyCta);
        shell.appendChild(empty);
      } else {
        if (peerReviewIdx >= livePeerReviews.length) peerReviewIdx = 0;

        if (livePeerReviews.length > 1) {
          const navRow = document.createElement('div');
          navRow.className = 'reviews-nav-row';
          const countLbl = document.createElement('span');
          countLbl.className = 'reviews-count-lbl';
          countLbl.textContent = `${livePeerReviews.length} VERIFIED NOTES · CLICK ANY NOTE TO PEEL`;

          const btnGroup = document.createElement('div');
          btnGroup.className = 'reviews-nav-btns';
          const prevBtn = document.createElement('button');
          prevBtn.type = 'button';
          prevBtn.className = 'icon-circle-btn icon-circle-btn--sm';
          prevBtn.setAttribute('aria-label', 'Previous review');
          prevBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 18l-6-6 6-6"/></svg>';
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'icon-circle-btn icon-circle-btn--sm';
          nextBtn.setAttribute('aria-label', 'Next review');
          nextBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18l6-6-6-6"/></svg>';

          prevBtn.addEventListener('click', () => {
            peerReviewIdx = (peerReviewIdx - 1 + livePeerReviews.length) % livePeerReviews.length;
            onPeerReviewSelect?.(livePeerReviews[peerReviewIdx], peerReviewIdx, livePeerReviews.length, false);
            mountPeerReviewsPanel(container);
          });
          nextBtn.addEventListener('click', () => {
            peerReviewIdx = (peerReviewIdx + 1) % livePeerReviews.length;
            onPeerReviewSelect?.(livePeerReviews[peerReviewIdx], peerReviewIdx, livePeerReviews.length, false);
            mountPeerReviewsPanel(container);
          });

          btnGroup.append(prevBtn, nextBtn);
          navRow.append(countLbl, btnGroup);
          shell.appendChild(navRow);
        }

        const listEl = document.createElement('div');
        listEl.className = 'reviews-list';

        livePeerReviews.forEach((rev, i) => {
          const card = document.createElement('article');
          card.className = `review-note-card${i === peerReviewIdx ? ' is-selected' : ''}`;

          const top = document.createElement('div');
          top.className = 'review-card-top';

          const av = document.createElement('div');
          av.className = 'review-card-avatar';
          if (rev.avatar_url) {
            const img = document.createElement('img');
            img.src = rev.avatar_url;
            img.alt = '';
            img.loading = 'lazy';
            img.onerror = () => { av.textContent = getInitials(rev.reviewer_name); };
            av.appendChild(img);
          } else {
            av.textContent = getInitials(rev.reviewer_name);
          }

          const meta = document.createElement('div');
          meta.className = 'review-card-meta';
          const nameEl = document.createElement('div');
          nameEl.className = 'review-card-name';
          nameEl.textContent = rev.reviewer_name || 'Peer Reviewer';
          const subEl = document.createElement('div');
          subEl.className = 'review-card-sub';
          subEl.textContent = [rev.position, rev.organization].filter(Boolean).join(' · ') || 'Collaborator';
          meta.append(nameEl, subEl);

          top.append(av, meta);

          const quoteEl = document.createElement('p');
          quoteEl.className = 'review-card-quote';
          quoteEl.textContent = `“${rev.review_text || ''}”`;

          card.append(top, quoteEl);
          card.addEventListener('click', () => {
            peerReviewIdx = i;
            onPeerReviewSelect?.(rev, i, livePeerReviews.length, false);
            listEl.querySelectorAll('.review-note-card').forEach((c, idx) => c.classList.toggle('is-selected', idx === i));
          });

          listEl.appendChild(card);
        });

        shell.appendChild(listEl);
      }
    }

    container.appendChild(shell);
  };

  const mountGaeoChatPanel = (container) => {
    if (!container) return;
    container.innerHTML = '';

    const shell = document.createElement('div');
    shell.className = 'gaeo-chat-shell';

    // Header
    const head = document.createElement('div');
    head.className = 'gaeo-chat-head';
    head.innerHTML = `
      <div class="gaeo-chat-head-row">
        <div>
          <div class="focus-kicker">DESK COMPANION &middot; SESSION ONLY</div>
          <h2 class="focus-title" style="margin-bottom:4px;">Dev-Gaeo</h2>
        </div>
        <button type="button" class="icon-circle-btn gaeo-reset-btn" id="gaeo-reset-btn" title="Clear session chat" aria-label="Clear session chat">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
      </div>
      <div class="gaeo-security-badge">
        <span class="gaeo-status-dot" aria-hidden="true"></span>
        <span>PORTFOLIO-SCOPED &middot; NO WEB ACCESS &middot; PRIVATE SESSION</span>
      </div>
    `;
    shell.appendChild(head);

    // Messages Log (strictly textContent-rendered -> XSS proof)
    const logEl = document.createElement('div');
    logEl.className = 'gaeo-chat-log';
    logEl.setAttribute('role', 'log');
    logEl.setAttribute('aria-live', 'polite');
    shell.appendChild(logEl);

    const renderMessages = (showTyping = false) => {
      logEl.innerHTML = '';
      gaeoSession.getMessages().forEach((msg) => {
        const bubble = document.createElement('div');
        bubble.className = `gaeo-msg gaeo-msg--${msg.role}${msg.mood === 'shield' ? ' gaeo-msg--shield' : ''}`;

        const meta = document.createElement('div');
        meta.className = 'gaeo-msg-meta';
        meta.textContent = msg.role === 'user' ? 'YOU' : (msg.mood === 'shield' ? 'DEV-GAEO · SHIELD' : 'DEV-GAEO');
        bubble.appendChild(meta);

        const body = document.createElement('div');
        body.className = 'gaeo-msg-text';
        body.textContent = msg.text;
        bubble.appendChild(body);

        logEl.appendChild(bubble);
      });

      if (showTyping) {
        const typing = document.createElement('div');
        typing.className = 'gaeo-msg gaeo-msg--gaeo gaeo-msg--typing';
        typing.innerHTML = '<div class="gaeo-msg-meta">DEV-GAEO</div><div class="gaeo-typing-dots"><span></span><span></span><span></span></div>';
        logEl.appendChild(typing);
      }

      logEl.scrollTop = logEl.scrollHeight;
    };

    // Quick-prompt chips
    const chipsWrap = document.createElement('div');
    chipsWrap.className = 'gaeo-chips';
    GAEO_QUICK_PROMPTS.forEach((promptText) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'gaeo-chip';
      chip.textContent = promptText;
      chip.addEventListener('click', () => submitQuery(promptText));
      chipsWrap.appendChild(chip);
    });
    shell.appendChild(chipsWrap);

    // Input form
    const form = document.createElement('form');
    form.className = 'gaeo-chat-form';
    form.setAttribute('autocomplete', 'off');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'gaeo-chat-input';
    input.placeholder = 'Ask Dev-Gaeo about Ricksmer or this Atelier…';
    input.maxLength = 260;
    input.setAttribute('aria-label', 'Message GAEO');

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'gaeo-send-btn';
    sendBtn.setAttribute('aria-label', 'Send message');
    sendBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';

    form.appendChild(input);
    form.appendChild(sendBtn);
    shell.appendChild(form);

    const submitQuery = (rawText) => {
      const cleaned = String(rawText || '').trim();
      if (!cleaned) return;
      if (gaeoReplyTimer) {
        clearTimeout(gaeoReplyTimer);
        gaeoReplyTimer = null;
      }

      // Preview user bubble immediately + trigger GAEO thinking animation
      const previewHistory = gaeoSession.getMessages();
      const tempUser = { role: 'user', text: cleaned.slice(0, 260) };
      logEl.innerHTML = '';
      [...previewHistory, tempUser].forEach((msg) => {
        const bubble = document.createElement('div');
        bubble.className = `gaeo-msg gaeo-msg--${msg.role}${msg.mood === 'shield' ? ' gaeo-msg--shield' : ''}`;
        const meta = document.createElement('div');
        meta.className = 'gaeo-msg-meta';
        meta.textContent = msg.role === 'user' ? 'YOU' : (msg.mood === 'shield' ? 'DEV-GAEO · SHIELD' : 'DEV-GAEO');
        const body = document.createElement('div');
        body.className = 'gaeo-msg-text';
        body.textContent = msg.text;
        bubble.append(meta, body);
        logEl.appendChild(bubble);
      });
      const typing = document.createElement('div');
      typing.className = 'gaeo-msg gaeo-msg--gaeo gaeo-msg--typing';
      typing.innerHTML = '<div class="gaeo-msg-meta">GAEO</div><div class="gaeo-typing-dots"><span></span><span></span><span></span></div>';
      logEl.appendChild(typing);
      logEl.scrollTop = logEl.scrollHeight;

      onGaeoMood?.('thinking');
      input.value = '';

      gaeoReplyTimer = setTimeout(() => {
        gaeoReplyTimer = null;
        const reply = gaeoSession.respond(cleaned, liveData);
        renderMessages(false);
        onGaeoMood?.(reply?.mood || 'idle');
      }, 340);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitQuery(input.value);
    });

    head.querySelector('#gaeo-reset-btn')?.addEventListener('click', () => {
      if (gaeoReplyTimer) {
        clearTimeout(gaeoReplyTimer);
        gaeoReplyTimer = null;
      }
      gaeoSession.clear();
      renderMessages(false);
      onGaeoMood?.('happy');
    });

    container.appendChild(shell);
    renderMessages(false);
    setTimeout(() => {
      if (activeRoom === 'gaeo' && window.innerWidth > 900) input.focus();
    }, 260);
  };

  if (penPortfolioBtn && liveData.contact?.creativePortfolio) {
    penPortfolioBtn.href = liveData.contact.creativePortfolio;
  }

  const updateBookButtons = () => {
    if (bookPrevBtn) bookPrevBtn.disabled = bookSpreadIdx === 0;
    if (bookNextBtn) bookNextBtn.disabled = bookSpreadIdx >= bookSpreads.length - 1;
  };

  const updatePenText = (animate = true) => {
    const item = creativeItems[creativeIdx];
    if (!item || !penTextWrap) return;
    const apply = () => {
      if (penCatEl) penCatEl.textContent = item.category;
      if (penTitleEl) penTitleEl.textContent = item.title;
      if (penDescEl) penDescEl.textContent = item.previewText;
      penTextWrap.dataset.creativeId = item.id;
    };
    if (animate) {
      penTextWrap.classList.add('is-fading');
      setTimeout(() => {
        apply();
        penTextWrap.classList.remove('is-fading');
      }, 170);
    } else {
      apply();
    }
  };

  function openFocus(roomId, pushHash = syncHash) {
    activeRoom = roomId;
    document.body.classList.toggle('is-gaeo-open', roomId === 'gaeo');
    applySectionAccent(roomId, liveData);
    leftPanelEl?.classList.remove('is-open', 'is-half-screen', 'is-compact-stack', 'is-reviews-panel');
    rightPanelEl?.classList.remove('is-open', 'is-wide-single', 'is-compact-stack', 'is-gaeo-chat', 'is-reviews-panel');
    leftPanelEl?.setAttribute('aria-hidden', 'true');
    rightPanelEl?.setAttribute('aria-hidden', 'true');
    bookBarEl?.classList.remove('is-open');
    penPanelEl?.classList.remove('is-open');
    globalBackBtn?.classList.add('is-visible');

    if (roomId === 'monograph') {
      bookSpreadIdx = 0;
      const spread = bookSpreads[0];
      onBookFlip?.(spread.left, spread.right, 1, true);
      updateBookButtons();
      bookBarEl?.classList.add('is-open');
    } else if (roomId === 'creative') {
      creativeIdx = 0;
      onCreativeSlide?.(0);
      updatePenText(false);
      penPanelEl?.classList.add('is-open');
    } else if (roomId === 'projects') {
      const { leftHtml, rightHtml } = renderDualProjects(liveData);
      if (leftContentEl) { leftContentEl.innerHTML = leftHtml; leftContentEl.scrollTop = 0; }
      if (rightContentEl) { rightContentEl.innerHTML = rightHtml; rightContentEl.scrollTop = 0; }
      leftPanelEl?.classList.add('is-open');
      rightPanelEl?.classList.add('is-open');
      if (liveData.projects?.[0]) onProjectHover?.(liveData.projects[0]);
    } else if (roomId === 'achievements') {
      const { leftHtml, rightHtml } = renderDualAchievements(liveData);
      if (leftContentEl) { leftContentEl.innerHTML = leftHtml; leftContentEl.scrollTop = 0; }
      if (rightContentEl) { rightContentEl.innerHTML = rightHtml; rightContentEl.scrollTop = 0; }
      leftPanelEl?.classList.add('is-open');
      rightPanelEl?.classList.add('is-open');
    } else if (roomId === 'certifications') {
      const { leftHtml, rightHtml } = renderDualCertifications(liveData);
      if (leftContentEl) { leftContentEl.innerHTML = leftHtml; leftContentEl.scrollTop = 0; }
      if (rightContentEl) { rightContentEl.innerHTML = rightHtml; rightContentEl.scrollTop = 0; }
      leftPanelEl?.classList.add('is-open');
      rightPanelEl?.classList.add('is-open');
      if (liveData.certifications?.[0]) onCertificationHover?.(liveData.certifications[0]);
    } else if (roomId === 'stack') {
      const { leftHtml, rightHtml } = renderDualStack(liveData);
      if (leftContentEl) { leftContentEl.innerHTML = leftHtml; leftContentEl.scrollTop = 0; }
      if (rightContentEl) { rightContentEl.innerHTML = rightHtml; rightContentEl.scrollTop = 0; }
      leftPanelEl?.classList.add('is-open', 'is-compact-stack');
      rightPanelEl?.classList.add('is-open', 'is-compact-stack');
    } else if (roomId === 'contact') {
      if (leftContentEl) {
        leftContentEl.innerHTML = renderLeftHalfContact(liveData);
        leftContentEl.scrollTop = 0;
      }
      leftPanelEl?.classList.add('is-open', 'is-half-screen');
    } else if (roomId === 'experience') {
      clipPageIdx = 0;
      if (rightContentEl) {
        rightContentEl.innerHTML = renderWideClipboardExperience(liveData, clipPageIdx);
        rightContentEl.scrollTop = 0;
      }
      rightPanelEl?.classList.add('is-open', 'is-wide-single');
      if (liveData.experience?.[0]) onClipboardFlip?.(liveData.experience[0], 0, liveData.experience.length, true);
    } else if (roomId === 'about') {
      if (rightContentEl) {
        rightContentEl.innerHTML = renderWideIdentityCards(liveData, identityCardIdx);
        rightContentEl.scrollTop = 0;
      }
      rightPanelEl?.classList.add('is-open', 'is-wide-single');
    } else if (roomId === 'coffee') {
      if (rightContentEl) {
        rightContentEl.innerHTML = renderCoffeeSupportPanel(liveData);
        rightContentEl.scrollTop = 0;
      }
      rightPanelEl?.classList.add('is-open', 'is-wide-single');
    } else if (roomId === 'reviews') {
      reviewFormOpen = false;
      if (peerReviewIdx >= livePeerReviews.length) peerReviewIdx = 0;
      if (leftContentEl) {
        mountPeerReviewsPanel(leftContentEl);
      }
      leftPanelEl?.classList.add('is-open', 'is-half-screen', 'is-reviews-panel');
      onPeerReviewSelect?.(livePeerReviews[peerReviewIdx] || null, peerReviewIdx, livePeerReviews.length, true);
    } else if (roomId === 'gaeo') {
      if (rightContentEl) {
        mountGaeoChatPanel(rightContentEl);
      }
      rightPanelEl?.classList.add('is-open', 'is-wide-single', 'is-gaeo-chat');
    }

    const leftIsOpen = !!leftPanelEl?.classList.contains('is-open');
    const rightIsOpen = !!rightPanelEl?.classList.contains('is-open');
    if (leftIsOpen) leftPanelEl.setAttribute('aria-hidden', 'false');
    if (rightIsOpen) rightPanelEl.setAttribute('aria-hidden', 'false');
    // Slide bottom navigation horizontally into the item's free viewport space when a single side panel is open!
    document.body.classList.toggle('nav-align-left', rightIsOpen && !leftIsOpen);
    document.body.classList.toggle('nav-align-right', leftIsOpen && !rightIsOpen);

    if (pushHash && syncHash && roomId !== 'gaeo') {
      const target = `#${roomId}`;
      if (window.location.hash !== target) history.pushState(null, '', target);
    }
    onFocusOpen?.(roomId);
  }

  function closeFocus(pushHash = syncHash) {
    if (!activeRoom) return;
    activeRoom = null;
    document.body.classList.remove('is-gaeo-open', 'nav-align-left', 'nav-align-right');
    if (gaeoReplyTimer) {
      clearTimeout(gaeoReplyTimer);
      gaeoReplyTimer = null;
    }
    leftPanelEl?.classList.remove('is-open', 'is-half-screen', 'is-compact-stack', 'is-reviews-panel');
    rightPanelEl?.classList.remove('is-open', 'is-wide-single', 'is-compact-stack', 'is-gaeo-chat', 'is-reviews-panel');
    leftPanelEl?.setAttribute('aria-hidden', 'true');
    rightPanelEl?.setAttribute('aria-hidden', 'true');
    bookBarEl?.classList.remove('is-open');
    penPanelEl?.classList.remove('is-open');
    globalBackBtn?.classList.remove('is-visible');
    onProjectHover?.(null);
    onAchievementHover?.(null);
    onCertificationHover?.(null);
    if (pushHash && syncHash && window.location.hash) {
      history.pushState(null, '', window.location.pathname + window.location.search);
    }
    onFocusClose?.();
  }

  function openDetail(type, id, pushHash = syncHash) {
    const rendered = renderDetailPage(type, id, liveData);
    if (!rendered || !detailOverlayEl || !detailContentEl) return;
    applySectionAccent(type, liveData);
    activeDetail = { type, id };
    detailContentEl.innerHTML = rendered.html;
    if (detailBreadcrumbEl) detailBreadcrumbEl.textContent = rendered.breadcrumb;
    if (detailScrollEl) detailScrollEl.scrollTop = 0;
    detailOverlayEl.classList.add('is-open');
    detailOverlayEl.setAttribute('aria-hidden', 'false');
    if (pushHash && syncHash) {
      const target = `#detail/${type}/${id}`;
      if (window.location.hash !== target) history.pushState(null, '', target);
    }
    onDetailOpen?.(type, id);
  }

  function closeDetail(pushHash = syncHash) {
    if (!activeDetail) return;
    activeDetail = null;
    detailOverlayEl?.classList.remove('is-open');
    detailOverlayEl?.setAttribute('aria-hidden', 'true');
    if (pushHash && syncHash) {
      const target = activeRoom ? `#${activeRoom}` : window.location.pathname + window.location.search;
      history.pushState(null, '', target);
    }
    onDetailClose?.();
  }

  const wirePanelEvents = (container) => {
    if (!container) return;
    container.addEventListener('click', (e) => {
      const detailBtn = e.target.closest('[data-open-detail]');
      if (detailBtn) {
        const [type, id] = detailBtn.dataset.openDetail.split(':');
        openDetail(type, id);
        return;
      }
      const clipFlip = e.target.closest('[data-clip-flip]');
      if (clipFlip) {
        const delta = parseInt(clipFlip.dataset.clipFlip, 10);
        const total = Math.max(liveData.experience.length, 1);
        clipPageIdx = (clipPageIdx + delta + total) % total;
        rightContentEl.innerHTML = renderWideClipboardExperience(liveData, clipPageIdx);
        onClipboardFlip?.(liveData.experience[clipPageIdx], clipPageIdx, total, false);
        return;
      }
      const clipJump = e.target.closest('[data-clip-jump]');
      if (clipJump) {
        clipPageIdx = parseInt(clipJump.dataset.clipJump, 10);
        const total = Math.max(liveData.experience.length, 1);
        rightContentEl.innerHTML = renderWideClipboardExperience(liveData, clipPageIdx);
        onClipboardFlip?.(liveData.experience[clipPageIdx], clipPageIdx, total, false);
        return;
      }
      const swapBtn = e.target.closest('[data-swap-card]');
      if (swapBtn) {
        const nextIdx = onSwapCard?.();
        identityCardIdx = typeof nextIdx === 'number' ? nextIdx : (identityCardIdx + 1) % 4;
        rightContentEl.innerHTML = renderWideIdentityCards(liveData, identityCardIdx);
      }
    });

    container.addEventListener('pointerover', (e) => {
      const projCard = e.target.closest('[data-preview-project]');
      if (projCard) {
        const proj = liveData.projects.find((p) => p.id === projCard.dataset.previewProject);
        if (proj) onProjectHover?.(proj);
        return;
      }
      const achCard = e.target.closest('[data-preview-achievement]');
      if (achCard) {
        const ach = liveData.achievements.find((a) => a.id === achCard.dataset.previewAchievement);
        if (ach) onAchievementHover?.(ach);
        return;
      }
      const certCard = e.target.closest('[data-preview-certification]');
      if (certCard) {
        const cert = (liveData.certifications || []).find((c) => c.id === certCard.dataset.previewCertification);
        if (cert) onCertificationHover?.(cert);
      }
      const toolTile = e.target.closest('[data-hover-tool]');
      if (toolTile) onToolHover?.(toolTile.dataset.hoverTool);
    });
    container.addEventListener('pointerout', (e) => {
      if (e.target.closest('[data-hover-tool]') && !e.relatedTarget?.closest?.('[data-hover-tool]')) {
        onToolHover?.(null);
      }
    });
  };

  wirePanelEvents(leftContentEl);
  wirePanelEvents(rightContentEl);

  globalBackBtn?.addEventListener('click', () => closeFocus());
  detailBackBtn?.addEventListener('click', () => closeDetail());

  bookPrevBtn?.addEventListener('click', () => {
    if (bookSpreadIdx <= 0) return;
    bookSpreadIdx--;
    const spread = bookSpreads[bookSpreadIdx];
    onBookFlip?.(spread.left, spread.right, -1, false);
    updateBookButtons();
  });

  bookNextBtn?.addEventListener('click', () => {
    if (bookSpreadIdx >= bookSpreads.length - 1) return;
    bookSpreadIdx++;
    const spread = bookSpreads[bookSpreadIdx];
    onBookFlip?.(spread.left, spread.right, 1, false);
    updateBookButtons();
  });

  penPrevBtn?.addEventListener('click', () => {
    if (!creativeItems.length) return;
    creativeIdx = (creativeIdx - 1 + creativeItems.length) % creativeItems.length;
    onCreativeSlide?.(creativeIdx);
    updatePenText(true);
  });

  penNextBtn?.addEventListener('click', () => {
    if (!creativeItems.length) return;
    creativeIdx = (creativeIdx + 1) % creativeItems.length;
    onCreativeSlide?.(creativeIdx);
    updatePenText(true);
  });

  penTextWrap?.addEventListener('click', () => {
    // All full creative case studies live exclusively in the Creative Edition (Art Portfolio)
    penPortfolioBtn?.click();
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, [contenteditable="true"]')) return;
    if (e.key === 'Escape') {
      if (activeDetail) closeDetail();
      else if (activeRoom) closeFocus();
    } else if (activeRoom === 'monograph') {
      if (e.key === 'ArrowRight') bookNextBtn?.click();
      if (e.key === 'ArrowLeft') bookPrevBtn?.click();
    } else if (activeRoom === 'creative') {
      if (e.key === 'ArrowRight') penNextBtn?.click();
      if (e.key === 'ArrowLeft') penPrevBtn?.click();
    }
  });

  const syncFromHash = () => {
    if (!syncHash) return;
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) {
      if (activeDetail) closeDetail(false);
      if (activeRoom) closeFocus(false);
      return;
    }
    if (raw.startsWith('detail/')) {
      const [, type, id] = raw.split('/');
      if (type && id) openDetail(type, id, false);
      return;
    }
    openFocus(raw, false);
  };
  if (syncHash) window.addEventListener('hashchange', syncFromHash);

  const updateData = (nextData) => {
    if (!nextData) return;
    liveData = nextData;
    bookSpreads = getBookSpreads(liveData);
    creativeItems = resolveArtTeasers(liveData);
    if (penPortfolioBtn && liveData.contact?.creativePortfolio) {
      penPortfolioBtn.href = liveData.contact.creativePortfolio;
    }
    if (activeRoom) openFocus(activeRoom, false);
    if (activeDetail) openDetail(activeDetail.type, activeDetail.id, false);
  };

  const updatePeerReviews = (nextReviews) => {
    livePeerReviews = Array.isArray(nextReviews) ? nextReviews : [];
    if (peerReviewIdx >= livePeerReviews.length) peerReviewIdx = 0;
    if (activeRoom === 'reviews' && !reviewFormOpen && rightContentEl) {
      mountPeerReviewsPanel(rightContentEl);
      onPeerReviewSelect?.(livePeerReviews[peerReviewIdx] || null, peerReviewIdx, livePeerReviews.length, true);
    }
  };

  return {
    openFocus, closeFocus, openDetail, closeDetail, syncFromHash, updateData, updatePeerReviews,
    refreshIdentityCard: (idx) => {
      identityCardIdx = idx;
      if (activeRoom === 'about' && rightContentEl) {
        rightContentEl.innerHTML = renderWideIdentityCards(liveData, identityCardIdx);
      }
    },
    syncCreativeIndex: (idx) => {
      if (activeRoom !== 'creative' || idx === creativeIdx) return;
      creativeIdx = idx;
      updatePenText(true);
    },
    stepBookSpread: (idx) => {
      if (activeRoom !== 'monograph' || !bookSpreads.length) return;
      const clamped = Math.max(0, Math.min(bookSpreads.length - 1, idx));
      if (clamped === bookSpreadIdx) return;
      const dir = clamped > bookSpreadIdx ? 1 : -1;
      bookSpreadIdx = clamped;
      const spread = bookSpreads[bookSpreadIdx];
      onBookFlip?.(spread.left, spread.right, dir, false);
      updateBookButtons();
    },
    getBookSpreadCount: () => bookSpreads.length,
    stepClipboardPage: (idx) => {
      if (activeRoom !== 'experience' || !liveData.experience?.length) return;
      const total = liveData.experience.length;
      clipPageIdx = ((idx % total) + total) % total;
      if (rightContentEl) rightContentEl.innerHTML = renderWideClipboardExperience(liveData, clipPageIdx);
      onClipboardFlip?.(liveData.experience[clipPageIdx], clipPageIdx, total, false);
    },
    stepIdentitySwap: () => {
      if (activeRoom !== 'about') return;
      const nextIdx = onSwapCard?.();
      identityCardIdx = typeof nextIdx === 'number' ? nextIdx : (identityCardIdx + 1) % 4;
      if (rightContentEl) rightContentEl.innerHTML = renderWideIdentityCards(liveData, identityCardIdx);
    },
    stepCreativeSlide: (idx) => {
      if (activeRoom !== 'creative' || !creativeItems.length) return;
      creativeIdx = ((idx % creativeItems.length) + creativeItems.length) % creativeItems.length;
      onCreativeSlide?.(creativeIdx);
      updatePenText(true);
    },
    getCreativeSlideCount: () => creativeItems.length,
    stepPeerReview: (idx) => {
      if (activeRoom !== 'reviews' || !livePeerReviews.length) return;
      peerReviewIdx = ((idx % livePeerReviews.length) + livePeerReviews.length) % livePeerReviews.length;
      onPeerReviewSelect?.(livePeerReviews[peerReviewIdx], peerReviewIdx, livePeerReviews.length, false);
      rightContentEl?.querySelectorAll('.review-note-card').forEach((c, i) => c.classList.toggle('is-selected', i === peerReviewIdx));
    },
    getActiveRoom: () => activeRoom,
    isDetailOpen: () => activeDetail !== null,
    isFocusOpen: () => activeRoom !== null
  };
}
