/**
 * Spatial Focus Panels, Icon-Only Controls, Pen Bottom Carousel & Dark CHROMA Details
 * - Book Spread 1: Left = Portrait Placeholder, Right = Page 1 Summary; Spread 2 = Identity
 * - Digital Pen: Bottom Panel ONLY syncing with 3D holographic carousel (fade text on spin)
 * - Contact Orb: Left 50vw Panel ONLY (+ floating "Contact Me" mailto trigger on the 3D orb)
 * - Tech Stack: Segregated Tech (Left) & Creative (Right) leaving center clear for 3D logo cards
 * - Single top-left icon back button (←) — zero duplicate buttons, zero nav boxes/words
 */

import { PORTFOLIO_DATA } from '../data/portfolioData.js';

export const SECTION_ACCENTS = {
  monograph: '#e6dfd5',
  about: '#93c5fd',
  projects: '#818cf8',
  achievements: '#e6c78b',
  experience: '#7dd3c8',
  creative: '#c4b5fd',
  stack: '#7dd3fc',
  contact: '#f0abcb',
  coffee: '#d6a77a',
  project: '#818cf8',
  achievement: '#e6c78b'
};

function applySectionAccent(key) {
  const color = SECTION_ACCENTS[key] || '#cbd5e1';
  document.documentElement.style.setProperty('--section-accent', color);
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
  return `<span class="tech-logo-tile">${imgHtml}<span class="tech-logo-name">${escapeHtml(name)}</span></span>`;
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
          <a href="https://buymeacoffee.com/ricksmer" target="_blank" rel="noopener noreferrer">Buy Me a Coffee &#8599;</a>
        </div>
      </section>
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

function renderDualProjects(data) {
  const half = Math.ceil(data.projects.length / 2);
  return {
    leftHtml: `
      <div class="focus-header">
        <div class="focus-kicker">STUDIO LAPTOP</div>
        <h2 class="focus-title text-chrome">Selected Works</h2>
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
  return {
    leftHtml: `
      <div class="focus-header">
        <div class="focus-kicker">PLAQUE &amp; GALLERY FRAME</div>
        <h2 class="focus-title text-chrome">Honors &amp; Awards</h2>
        <p class="focus-hint">Hover an honor to sync both the curved chrome plaque and framed artwork.</p>
      </div>
      <div class="focus-card-stack">${data.achievements.slice(0, half).map(renderAwardCard).join('')}</div>
    `,
    rightHtml: `
      <div class="focus-header">
        <div class="focus-kicker">CERTIFICATIONS &amp; MERIT</div>
        <h2 class="focus-title text-chrome">Distinctions</h2>
        <p class="focus-hint">National benchmark certifications and scholarship recognitions.</p>
      </div>
      <div class="focus-card-stack">${data.achievements.slice(half).map(renderAwardCard).join('')}</div>
    `
  };
}

function renderDualStack(data) {
  const [languages, frameworks, tools] = data.techStack;
  return {
    leftHtml: `
      <div class="focus-header">
        <div class="focus-kicker">BACK TRAY · TECH</div>
        <h2 class="focus-title text-chrome">Engineering</h2>
        <p class="focus-hint">Hover the 3D logo cards inside the drawer to lift them.</p>
      </div>
      <div class="focus-stack-groups">
        ${[languages, frameworks].filter(Boolean).map((g) => `
          <div class="focus-stack-group">
            <div class="focus-stack-head">${escapeHtml(g.label)}</div>
            <div class="tech-logo-grid">${(g.items || []).map(renderTechLogoChip).join('')}</div>
          </div>
        `).join('')}
      </div>
    `,
    rightHtml: `
      <div class="focus-header">
        <div class="focus-kicker">FRONT TRAY · CREATIVE</div>
        <h2 class="focus-title text-chrome">Creative &amp; Dev</h2>
        <p class="focus-hint">Visual design, motion production, 3D modeling, and workflow tools.</p>
      </div>
      <div class="focus-stack-groups">
        ${tools ? `
          <div class="focus-stack-group">
            <div class="focus-stack-head">${escapeHtml(tools.label)}</div>
            <div class="tech-logo-grid">${(tools.items || []).map(renderTechLogoChip).join('')}</div>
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

function renderCoffeeSupportPanel() {
  return `
    <div class="focus-header">
      <div class="focus-kicker">STUDIO ESPRESSO</div>
      <h2 class="focus-title text-chrome">Buy Me a Coffee</h2>
      <p class="focus-hint">Fuel late-night software engineering, open-source tools, and creative WebGL experiments.</p>
    </div>
    <p class="focus-lead">Enjoyed exploring the Obsidian Atelier?</p>
    <p class="focus-prose">If any of my projects, open-source components, or design experiments inspired you, you can support my work with a cup of espresso.</p>
    <a class="chrome-cta-btn" href="https://buymeacoffee.com/ricksmer" target="_blank" rel="noopener noreferrer" style="margin-top: 22px;">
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

function renderDetailPage(type, id, data) {
  if (type === 'project') {
    const project = data.projects.find((p) => p.id === id);
    if (!project) return null;
    return {
      breadcrumb: `PROJECTS // ${project.name.toUpperCase()}`,
      html: `
        <div class="case-study-wrap">
          ${renderChromaMasthead({ kicker: project.kicker, title: project.name, curatorial: project.lead })}
          <div class="case-study-body">${(project.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div>
          ${project.takeaway ? `<div class="case-study-takeaway"><h4>${escapeHtml(project.takeaway.title)}</h4><p>${escapeHtml(project.takeaway.body)}</p></div>` : ''}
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
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: `${ach.year} · ${ach.tag}`, title: ach.title, curatorial: ach.meta })}<div class="case-study-body">${(ach.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div></div>`
    };
  }
  if (type === 'experience') {
    const exp = data.experience.find((e) => e.id === id);
    if (!exp) return null;
    return {
      breadcrumb: `EXPERIENCE // ${exp.role.toUpperCase()}`,
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: `${exp.period} · ${exp.org}`, title: exp.role, curatorial: exp.org })}<div class="case-study-body">${(exp.body || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</div></div>`
    };
  }
  if (type === 'creative') {
    const item = (data.creativeShowcase || []).find((c) => c.id === id);
    if (!item) return null;
    return {
      breadcrumb: `CREATIVE // ${item.title.toUpperCase()}`,
      html: `<div class="case-study-wrap">${renderChromaMasthead({ kicker: `${item.category} · ${item.aspect}`, title: item.title, curatorial: item.previewText })}<div class="case-study-actions"><a class="chrome-cta-btn" href="${escapeHtml(data.contact.creativePortfolio)}" target="_blank" rel="noopener noreferrer">OPEN EXTERNAL ARCHIVE &#8599;</a></div></div>`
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
  onBookFlip,
  onClipboardFlip,
  onSwapCard,
  onCreativeSlide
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

  const detailContentEl = detailOverlayEl?.querySelector('#chroma-panel-content');
  const detailScrollEl = detailOverlayEl?.querySelector('#chroma-panel-scroll');
  const detailBreadcrumbEl = detailOverlayEl?.querySelector('#chroma-breadcrumb-room');
  const detailBackBtn = detailOverlayEl?.querySelector('#chroma-back-btn');

  const bookSpreads = getBookSpreads(PORTFOLIO_DATA);
  const creativeItems = PORTFOLIO_DATA.creativeShowcase || [];
  let activeRoom = null;
  let activeDetail = null;
  let bookSpreadIdx = 0;
  let clipPageIdx = 0;
  let identityCardIdx = 0;
  let creativeIdx = 0;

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

  function openFocus(roomId, pushHash = true) {
    activeRoom = roomId;
    applySectionAccent(roomId);
    leftPanelEl?.classList.remove('is-open', 'is-half-screen', 'is-compact-stack');
    rightPanelEl?.classList.remove('is-open', 'is-wide-single', 'is-compact-stack');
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
      const { leftHtml, rightHtml } = renderDualProjects(PORTFOLIO_DATA);
      if (leftContentEl) { leftContentEl.innerHTML = leftHtml; leftContentEl.scrollTop = 0; }
      if (rightContentEl) { rightContentEl.innerHTML = rightHtml; rightContentEl.scrollTop = 0; }
      leftPanelEl?.classList.add('is-open');
      rightPanelEl?.classList.add('is-open');
      onProjectHover?.(PORTFOLIO_DATA.projects[0]);
    } else if (roomId === 'achievements') {
      const { leftHtml, rightHtml } = renderDualAchievements(PORTFOLIO_DATA);
      if (leftContentEl) { leftContentEl.innerHTML = leftHtml; leftContentEl.scrollTop = 0; }
      if (rightContentEl) { rightContentEl.innerHTML = rightHtml; rightContentEl.scrollTop = 0; }
      leftPanelEl?.classList.add('is-open');
      rightPanelEl?.classList.add('is-open');
    } else if (roomId === 'stack') {
      const { leftHtml, rightHtml } = renderDualStack(PORTFOLIO_DATA);
      if (leftContentEl) { leftContentEl.innerHTML = leftHtml; leftContentEl.scrollTop = 0; }
      if (rightContentEl) { rightContentEl.innerHTML = rightHtml; rightContentEl.scrollTop = 0; }
      leftPanelEl?.classList.add('is-open', 'is-compact-stack');
      rightPanelEl?.classList.add('is-open', 'is-compact-stack');
    } else if (roomId === 'contact') {
      if (leftContentEl) {
        leftContentEl.innerHTML = renderLeftHalfContact(PORTFOLIO_DATA);
        leftContentEl.scrollTop = 0;
      }
      leftPanelEl?.classList.add('is-open', 'is-half-screen');
    } else if (roomId === 'experience') {
      clipPageIdx = 0;
      if (rightContentEl) {
        rightContentEl.innerHTML = renderWideClipboardExperience(PORTFOLIO_DATA, clipPageIdx);
        rightContentEl.scrollTop = 0;
      }
      rightPanelEl?.classList.add('is-open', 'is-wide-single');
      onClipboardFlip?.(PORTFOLIO_DATA.experience[0], 0, PORTFOLIO_DATA.experience.length, true);
    } else if (roomId === 'about') {
      if (rightContentEl) {
        rightContentEl.innerHTML = renderWideIdentityCards(PORTFOLIO_DATA, identityCardIdx);
        rightContentEl.scrollTop = 0;
      }
      rightPanelEl?.classList.add('is-open', 'is-wide-single');
    } else if (roomId === 'coffee') {
      if (rightContentEl) {
        rightContentEl.innerHTML = renderCoffeeSupportPanel();
        rightContentEl.scrollTop = 0;
      }
      rightPanelEl?.classList.add('is-open', 'is-wide-single');
    }

    if (pushHash) {
      const target = `#${roomId}`;
      if (window.location.hash !== target) history.pushState(null, '', target);
    }
    onFocusOpen?.(roomId);
  }

  function closeFocus(pushHash = true) {
    if (!activeRoom) return;
    activeRoom = null;
    leftPanelEl?.classList.remove('is-open', 'is-half-screen', 'is-compact-stack');
    rightPanelEl?.classList.remove('is-open', 'is-wide-single', 'is-compact-stack');
    bookBarEl?.classList.remove('is-open');
    penPanelEl?.classList.remove('is-open');
    globalBackBtn?.classList.remove('is-visible');
    onProjectHover?.(null);
    onAchievementHover?.(null);
    if (pushHash && window.location.hash) {
      history.pushState(null, '', window.location.pathname + window.location.search);
    }
    onFocusClose?.();
  }

  function openDetail(type, id, pushHash = true) {
    const rendered = renderDetailPage(type, id, PORTFOLIO_DATA);
    if (!rendered || !detailOverlayEl || !detailContentEl) return;
    applySectionAccent(type);
    activeDetail = { type, id };
    detailContentEl.innerHTML = rendered.html;
    if (detailBreadcrumbEl) detailBreadcrumbEl.textContent = rendered.breadcrumb;
    if (detailScrollEl) detailScrollEl.scrollTop = 0;
    detailOverlayEl.classList.add('is-open');
    detailOverlayEl.setAttribute('aria-hidden', 'false');
    if (pushHash) {
      const target = `#detail/${type}/${id}`;
      if (window.location.hash !== target) history.pushState(null, '', target);
    }
    onDetailOpen?.(type, id);
  }

  function closeDetail(pushHash = true) {
    if (!activeDetail) return;
    activeDetail = null;
    detailOverlayEl?.classList.remove('is-open');
    detailOverlayEl?.setAttribute('aria-hidden', 'true');
    if (pushHash) {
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
        const total = PORTFOLIO_DATA.experience.length;
        clipPageIdx = (clipPageIdx + delta + total) % total;
        rightContentEl.innerHTML = renderWideClipboardExperience(PORTFOLIO_DATA, clipPageIdx);
        onClipboardFlip?.(PORTFOLIO_DATA.experience[clipPageIdx], clipPageIdx, total, false);
        return;
      }
      const clipJump = e.target.closest('[data-clip-jump]');
      if (clipJump) {
        clipPageIdx = parseInt(clipJump.dataset.clipJump, 10);
        const total = PORTFOLIO_DATA.experience.length;
        rightContentEl.innerHTML = renderWideClipboardExperience(PORTFOLIO_DATA, clipPageIdx);
        onClipboardFlip?.(PORTFOLIO_DATA.experience[clipPageIdx], clipPageIdx, total, false);
        return;
      }
      const swapBtn = e.target.closest('[data-swap-card]');
      if (swapBtn) {
        const nextIdx = onSwapCard?.();
        identityCardIdx = typeof nextIdx === 'number' ? nextIdx : (identityCardIdx + 1) % 4;
        rightContentEl.innerHTML = renderWideIdentityCards(PORTFOLIO_DATA, identityCardIdx);
      }
    });

    container.addEventListener('pointerover', (e) => {
      const projCard = e.target.closest('[data-preview-project]');
      if (projCard) {
        const proj = PORTFOLIO_DATA.projects.find((p) => p.id === projCard.dataset.previewProject);
        if (proj) onProjectHover?.(proj);
        return;
      }
      const achCard = e.target.closest('[data-preview-achievement]');
      if (achCard) {
        const ach = PORTFOLIO_DATA.achievements.find((a) => a.id === achCard.dataset.previewAchievement);
        if (ach) onAchievementHover?.(ach);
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
    creativeIdx = (creativeIdx - 1 + creativeItems.length) % creativeItems.length;
    onCreativeSlide?.(creativeIdx);
    updatePenText(true);
  });

  penNextBtn?.addEventListener('click', () => {
    creativeIdx = (creativeIdx + 1) % creativeItems.length;
    onCreativeSlide?.(creativeIdx);
    updatePenText(true);
  });

  penTextWrap?.addEventListener('click', () => {
    if (penTextWrap.dataset.creativeId) openDetail('creative', penTextWrap.dataset.creativeId);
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
  window.addEventListener('hashchange', syncFromHash);

  return {
    openFocus, closeFocus, openDetail, closeDetail, syncFromHash,
    refreshIdentityCard: (idx) => {
      identityCardIdx = idx;
      if (activeRoom === 'about' && rightContentEl) {
        rightContentEl.innerHTML = renderWideIdentityCards(PORTFOLIO_DATA, identityCardIdx);
      }
    },
    syncCreativeIndex: (idx) => {
      if (activeRoom !== 'creative' || idx === creativeIdx) return;
      creativeIdx = idx;
      updatePenText(true);
    },
    isDetailOpen: () => activeDetail !== null,
    isFocusOpen: () => activeRoom !== null
  };
}
