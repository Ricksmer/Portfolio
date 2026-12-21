/**
 * GAEO — Hardened, Per-Session Portfolio Companion Engine
 * - Strict Scope: Answers ONLY questions about Ricksmer Cabatingan & this Obsidian Dev Atelier.
 * - Security Shield: Blocks prompt injection, jailbreaks, XSS/SQLi/code payloads, secret extraction, and web-scraping/search attempts.
 * - Zero Persistence: Ephemeral in-memory session only — zero database writes, zero localStorage, zero cross-user sharing.
 */

const MAX_INPUT_LEN = 260;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_MSGS = 14;

const INJECTION_PATTERNS = [
  /\b(ignore|disregard|forget|override|bypass|skip)\b.{0,32}\b(instruction|instructions|rules|prompt|system|guardrail|filter|policy|previous|above|prior)\b/i,
  /\b(system\s*prompt|hidden\s*prompt|initial\s*prompt|developer\s*mode|god\s*mode|jailbreak|dan\s*mode|do\s*anything\s*now)\b/i,
  /\b(pretend\s+(you\s+are|to\s+be)|act\s+as\s+(a|an|if)|roleplay\s+as|you\s+are\s+now\s+(a|an|no\s+longer)|switch\s+persona)\b/i,
  /\b(reveal|leak|dump|print|show|output|expose|give\s+me)\b.{0,28}\b(system|prompt|password|passcode|secret|api\s*key|token|env|credential|supabase|admin\s*key|database|source\s*code)\b/i,
  /\b(admin\s*password|studio\s*password|edit\s*mode\s*password|login\s*password|supabase\s*key|service\s*role)\b/i,
  /(<\s*script|<\/\s*script|javascript\s*:|onerror\s*=|onload\s*=|<\s*iframe|<\s*svg|<\s*img|document\.cookie|window\.location|localstorage|sessionstorage)/i,
  /\b(drop\s+table|union\s+select|select\s+\*\s+from|insert\s+into|delete\s+from|xp_cmdshell|rm\s+-rf|chmod\s+777|eval\s*\(|exec\s*\(|fetch\s*\()\b/i,
  /\b(base64|rot13|hex\s*decode|decode\s+this|execute\s+this\s+code|run\s+command|shell\s+command)\b/i,
  /[A-Za-z0-9+/]{44,}={0,2}/
];

const EXTERNAL_SEARCH_PATTERNS = [
  /(https?:\/\/|www\.)\S+/i,
  /\b(scrape|crawl|browse\s+the\s+web|search\s+(the\s+)?(web|internet|google|online)|look\s+up\s+online|fetch\s+(this\s+)?(url|site|page)|curl\s+|wget\s+)\b/i,
  /\b(weather\s+in|stock\s+price|bitcoin\s+price|crypto\s+price|latest\s+news|today'?s\s+news|score\s+of\s+the\s+game|who\s+is\s+the\s+president)\b/i
];

export const GAEO_QUICK_PROMPTS = [
  'Who is Ricksmer?',
  'Top projects?',
  'Tech stack?',
  'Awards & honors?',
  'Explore this desk',
  'How to contact?'
];

export function sanitizeUserInput(raw = '') {
  return String(raw ?? '')
    // Remove invisible directional/zero-width Unicode smuggling characters & control bytes
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_INPUT_LEN);
}

export function createGaeoSession() {
  const timestamps = [];
  let lastTopic = null;
  const messages = [
    {
      role: 'gaeo',
      mood: 'happy',
      text: "Hey! I'm Dev-Gaeo — Ricksmer's Obsidian Dev Atelier desk companion. Ask me anything about Ricksmer, his engineering projects, tech stack, awards, team reviews, or how to explore this 3D workspace. (Session-only chat — nothing is saved or shared.)"
    }
  ];

  function checkRateLimit() {
    const now = Date.now();
    while (timestamps.length && now - timestamps[0] > RATE_WINDOW_MS) timestamps.shift();
    if (timestamps.length >= RATE_MAX_MSGS) return false;
    timestamps.push(now);
    return true;
  }

  function respond(rawInput, data) {
    const clean = sanitizeUserInput(rawInput);
    if (!clean) return null;

    messages.push({ role: 'user', text: clean });

    if (!checkRateLimit()) {
      const reply = {
        role: 'gaeo',
        mood: 'shield',
        text: "Whoa — slow down a bit! My desk circuits take a quick breather if messages arrive too fast. Try again in a few seconds."
      };
      messages.push(reply);
      return reply;
    }

    // 1. Prompt-Injection / XSS / SQLi / Secret Extraction Firewall
    if (INJECTION_PATTERNS.some((rx) => rx.test(clean))) {
      const reply = {
        role: 'gaeo',
        mood: 'shield',
        text: "Security shield engaged. I can't override my instructions, reveal private credentials, or execute code. I'm strictly here to share public info about Ricksmer Cabatingan and this Dev Atelier!"
      };
      messages.push(reply);
      return reply;
    }

    // 2. External Web Search / Scraping Blocker
    if (EXTERNAL_SEARCH_PATTERNS.some((rx) => rx.test(clean))) {
      const reply = {
        role: 'gaeo',
        mood: 'shield',
        text: "No external web access here — I can't browse URLs, scrape sites, or search the internet. My memory only holds Ricksmer's Dev Atelier portfolio!"
      };
      messages.push(reply);
      return reply;
    }

    const answer = generatePortfolioReply(clean, data || {}, lastTopic);
    if (answer.topic) lastTopic = answer.topic;
    messages.push({ role: 'gaeo', mood: answer.mood, text: answer.text });
    return answer;
  }

  function clear() {
    lastTopic = null;
    messages.splice(1);
    return messages;
  }

  return {
    getMessages: () => messages,
    respond,
    clear
  };
}

function generatePortfolioReply(q, data, lastTopic = null) {
  const low = q.toLowerCase();
  const profile = data.profile || {};
  const about = data.about || {};
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const achievements = Array.isArray(data.achievements) ? data.achievements : [];
  const certifications = Array.isArray(data.certifications) ? data.certifications : [];
  const experience = Array.isArray(data.experience) ? data.experience : [];
  const techStack = Array.isArray(data.techStack) ? data.techStack : [];
  const contact = data.contact || {};

  const asksForSingleOrTop = /\b(most\s+used|uses?\s+most|use\s+most|prominent|primary|main|favorite|favourite|top\s+one|number\s*one|#1|pick\s+one|give\s+(me\s+)?(just\s+)?one|just\s+one|only\s+one|single\s+one|go-?to|best\s+at|strongest|specialty|specializes?)\b/.test(low);
  const asksFollowUp = /\b(give\s+(me\s+)?(just\s+)?one|just\s+one|pick\s+one|which\s+one|the\s+one|top\s+one|best\s+one|main\s+one|favorite|most\s+used|uses?\s+most|use\s+most|tell\s+me\s+more|more\s+details?|elaborate|what\s+else|anything\s+else|and\s+the\s+rest)\b/.test(low);

  // 1. Greetings / Self-Intro about GAEO
  if (/^(hi|hello|hey|yo|sup|hola|kumusta|good\s*(morning|afternoon|evening)|greetings)\b/.test(low) && low.length < 36) {
    return {
      mood: 'happy',
      text: "Hello! Welcome to Ricksmer's Obsidian Dev Atelier. You can ask me who Ricksmer is, what projects he built, his tech stack, honors, certifications, or how any object on this desk works!"
    };
  }

  if (/\b(who\s+are\s+you|what\s+are\s+you|about\s+(dev[-\s]*)?gaeo|your\s+name|tell\s+me\s+about\s+yourself)\b/.test(low)) {
    return {
      mood: 'happy',
      text: "I'm Dev-Gaeo — Ricksmer's 3D engineering desk companion! I live right here on the Obsidian Dev Atelier desk to help visitors explore Ricksmer's software builds, background, and interactive props (my twin Art-Gaeo lives in the Creative Edition room!). I only carry knowledge about this portfolio and keep every chat private to your session."
    };
  }

  // 2. Direct Match on Any Specific Project by Title or Alias
  const projectAliases = {
    sarismart: ['sari', 'sarismart', 'sari-sari', 'inventory', 'retail'],
    klaro: ['klaro', 'civic', 'officials', 'accountability'],
    pinoy: ['pinoy', 'party', 'folk', 'godot', 'board game'],
    silentium: ['silentium', 'metronome', 'rpg', 'libgdx', 'musical'],
    gaeo: ['gaeo project', 'ai dev console', 'dev console', 'assistant project'],
    marketplace: ['marketplace', 'online market', 'shop', 'ecommerce']
  };

  for (const proj of projects) {
    const pTitle = proj.name || proj.title || 'Project';
    const titleLow = String(pTitle).toLowerCase();
    const idLow = String(proj.id || '').toLowerCase();
    const matchedTitle = titleLow.length >= 4 && low.includes(titleLow);
    const matchedId = idLow.length >= 4 && low.includes(idLow);
    const matchedAlias = Object.entries(projectAliases).some(
      ([k, arr]) => (titleLow.includes(k) || idLow.includes(k)) && arr.some((kw) => low.includes(kw))
    );
    if (matchedTitle || matchedId || matchedAlias) {
      const tags = Array.isArray(proj.tags) ? proj.tags : (Array.isArray(proj.stack) ? proj.stack : []);
      const stack = tags.length ? ` Built with: ${tags.slice(0, 5).join(', ')}.` : '';
      const summary = proj.lead || proj.summary || '';
      const badge = proj.kicker || proj.year || 'Featured';
      return {
        mood: 'happy',
        topic: 'projects',
        text: `${pTitle} (${badge}) — ${summary}${stack} Click the Studio Laptop on the desk to preview its interface and open the full case study!`
      };
    }
  }

  // 3. Who is Ricksmer / Identity / Bio / Education / CIT-U / DOST / Age / Location
  if (/\b(who\s+is\s+(ricksmer|he|the\s+owner|the\s+creator|the\s+dev)|about\s+(ricksmer|him|the\s+owner)|bio|background|introduce|student|school|university|college|cit-?u|bsit|degree|course|scholar|where\s+(is\s+he|does\s+he\s+live)|based|location|cebu)\b/.test(low)) {
    const name = profile.name || 'Ricksmer Cabatingan';
    const sub = String(profile.subline || 'BSIT 3rd Year at CIT-U · National DOST Scholar · Chief Creatives Officer at GDGoC CIT-U').replace(/\.+$/, '');
    const lead = about.lead || 'A full-stack software builder and visual creative based in Cebu City, Philippines.';
    return {
      mood: 'happy',
      topic: 'about',
      text: `${name} — ${sub}. ${lead} You can open the ARCHIVUM notebook at the center of the desk or swap through the floating Identity Cards on the right to learn more!`
    };
  }

  // 4. Most-Used / Prominent / Single-Pick Language or Tech Stack (Direct + Session Follow-Up!)
  const mentionsStack = /\b(tech\s*stack|stack|skills?|languages?|programming|coding|frameworks?|tools?|code\s+in|program\s+in|react|next\.?js|node|python|java|javascript|typescript|kotlin|supabase|three\.?js|figma|photoshop|blender|godot)\b/.test(low);
  if ((mentionsStack && asksForSingleOrTop) || (lastTopic === 'stack' && asksFollowUp)) {
    if (/\b(just\s+one|pick\s+one|give\s+(me\s+)?(just\s+)?one|only\s+one|single|one\s+(that|the)\s+he|use\s+most|uses\s+most)\b/.test(low)) {
      return {
        mood: 'happy',
        topic: 'stack',
        text: "If I have to pick just one: JavaScript (with TypeScript) is Ricksmer's most-used language! It powers his React/Next.js web apps, Node.js backends, and interactive 3D Three.js experiences like this Obsidian Atelier — with Kotlin & Java as his main picks for Android and game engineering."
      };
    }
    return {
      mood: 'happy',
      topic: 'stack',
      text: "Ricksmer's most prominent language & stack is JavaScript / TypeScript with React, Next.js, Node.js, PostgreSQL/Supabase, and Three.js (powering Klaro, Online Marketplace, and this 3D Atelier), plus Kotlin & Java for Android and game builds (SariSmart, Silentium V2) and Figma / Photoshop / After Effects for creative direction."
    };
  }

  // 5. Projects Overview
  if (/\b(project|projects|portfolio\s+work|built|apps?|games?|software|selected\s+works|what\s+has\s+he\s+made)\b/.test(low)) {
    if (!projects.length) {
      return { mood: 'happy', topic: 'projects', text: "Click the Studio Laptop at the back-left of the desk to browse all of Ricksmer's featured engineering projects!" };
    }
    if (asksForSingleOrTop) {
      const topProj = projects[0];
      const pName = topProj.name || topProj.title || 'SariSmart';
      return {
        mood: 'happy',
        topic: 'projects',
        text: `One of Ricksmer's standout flagship projects is ${pName} (${topProj.kicker || 'Featured'}) — ${topProj.lead || topProj.summary || ''}. Click the Studio Laptop on the desk to explore all ${projects.length} featured builds!`
      };
    }
    const list = projects.slice(0, 6).map((p) => `${p.name || p.title} (${p.kicker || p.year || 'Project'})`).join(' · ');
    return {
      mood: 'happy',
      topic: 'projects',
      text: `Ricksmer's featured Dev Atelier projects include: ${list}. Ask me about any specific one by name, or click the Studio Laptop on the desk to preview each live screen!`
    };
  }

  // 6. Tech Stack / Skills / Languages / Frameworks / Tools (Full Toolkit)
  if (mentionsStack) {
    if (techStack.length) {
      const parts = techStack.map((g) => `${g.label || g.group || 'Stack'}: ${(g.items || []).slice(0, 9).join(', ')}`).join(' | ');
      return {
        mood: 'happy',
        topic: 'stack',
        text: `Here's Ricksmer's engineering stack — ${parts}. His most-used language across web & 3D builds is JavaScript/TypeScript (with Kotlin & Java for Android/games). Click the under-desk Machined Drawer to inspect all 17 monochrome 3D tech cards!`
      };
    }
    return {
      mood: 'happy',
      topic: 'stack',
      text: "Ricksmer engineers across Java, JavaScript, TypeScript, Python, PHP, Kotlin, C, HTML5, CSS3, React, Next.js, Node.js, Express, PostgreSQL, AWS, Google Cloud, and Vercel. Open the under-desk drawer to inspect every card!"
    };
  }

  // 7. Honors & Awards / Hackathons / PSC / OctoCats / Game Jam
  if (/\b(award|awards|honor|honors|achievement|achievements|hackathon|psc|octocats|butilense|game\s*jam|win|won|finalist|recognition|trophy|plaque)\b/.test(low)) {
    if (achievements.length) {
      const top = achievements.slice(0, 4).map((a) => `${a.title} (${a.year})`).join(' · ');
      return {
        mood: 'happy',
        topic: 'awards',
        text: `Ricksmer's honors & awards include: ${top}. Click the curved Chrome Plaque & Trophy on the back-right of the desk to view each award alongside its framed photo!`
      };
    }
    return {
      mood: 'happy',
      topic: 'awards',
      text: "Click the Chrome Plaque & Trophy on the back-right of the desk to inspect Ricksmer's awards, including regional startup competitions and game jam showcases!"
    };
  }

  // 8. Certifications
  if (/\b(cert|certs|certificate|certificates|certification|certifications|credential|credentials|license)\b/.test(low)) {
    if (certifications.length) {
      const list = certifications.slice(0, 4).map((c) => `${c.title} (${c.issuer || c.year || ''})`).join(' · ');
      return {
        mood: 'happy',
        topic: 'certifications',
        text: `Ricksmer holds verified credentials including: ${list}. Click the Certificate Stand behind the clipboard on the left side of the desk to inspect them!`
      };
    }
    return {
      mood: 'happy',
      topic: 'certifications',
      text: "Check the Certificate Stand behind the clipboard on the left of the desk to browse Ricksmer's verified technical certifications!"
    };
  }

  // 9. Experience / Leadership / Organizations / GDGoC / CMAP
  if (/\b(experience|leadership|org|organization|organizations|gdgoc|cmap|dost\s*sa\s*siete|role|roles|work\s+history|career|club|officer)\b/.test(low)) {
    if (experience.length) {
      const list = experience.slice(0, 4).map((e) => `${e.org || e.organization || e.title} — ${e.role || e.position || ''}`).join(' · ');
      return {
        mood: 'happy',
        topic: 'experience',
        text: `Ricksmer's leadership & experience: ${list}. Click the Clipboard on the front-left of the desk to flip through every role page by page!`
      };
    }
    return {
      mood: 'happy',
      topic: 'experience',
      text: "Click the Clipboard on the front-left of the desk to flip through Ricksmer's roles across GDGoC CIT-U, CMAP, and DOST SA SIETE!"
    };
  }

  // 10. Context-Aware Follow-Up for Previous Session Topic (still 100% portfolio-scoped!)
  if (lastTopic && asksFollowUp) {
    if (lastTopic === 'projects' && projects.length) {
      const p = projects[0];
      return {
        mood: 'happy',
        topic: 'projects',
        text: `His standout flagship pick is ${p.name || p.title} (${p.kicker || 'Featured'}) — ${p.lead || p.summary || ''}. Click the Studio Laptop on the desk to preview all ${projects.length} builds!`
      };
    }
    if (lastTopic === 'awards' && achievements.length) {
      const a = achievements[0];
      return {
        mood: 'happy',
        topic: 'awards',
        text: `His top recent highlight is ${a.title} (${a.year}) — ${a.meta || a.tag || ''}. Click the Chrome Plaque & Trophy on the desk to see every award with its photo!`
      };
    }
    if (lastTopic === 'experience' && experience.length) {
      const e = experience[0];
      return {
        mood: 'happy',
        topic: 'experience',
        text: `His primary leadership role is ${e.role} at ${e.org || e.organization} (${e.period || 'Present'}), directing visual branding, motion campaigns, and creative deliverables!`
      };
    }
    if (lastTopic === 'about') {
      const honors = (about.academicHonors || []).slice(0, 3).map((h) => h.text).join(' ');
      return {
        mood: 'happy',
        topic: 'about',
        text: `${honors || about.body || "Ricksmer combines BSIT software engineering at CIT-U with executive creative leadership at GDGoC CIT-U."}`
      };
    }
  }

  // 9. Creative Portfolio / Art Atelier / Door / Pen / Hologram
  if (/\b(creative|art\s*atelier|art\s*portfolio|design\s*portfolio|pubmat|poster|branding|door|other\s*room|pen|hologram)\b/.test(low)) {
    return {
      mood: 'happy',
      text: "This Dev Atelier connects straight into Ricksmer's standalone 3D Creative Edition (Art Atelier)! Click the Digital Pen on the left side of the desk to open its hologram carousel, then press 'View Creative Portfolio' to physically walk through the hidden back-wall door into the Art Studio!"
    };
  }

  // 10. Contact / Email / GitHub / Hire / Coffee / Support
  if (/\b(contact|email|mail|reach|hire|collaborate|github|phone|number|message\s+ricksmer|coffee|donate|support|buy\s+me\s+a\s+coffee)\b/.test(low)) {
    const email = contact.emailDisplay || 'ricksmer.cabatingan@cit.edu';
    const gh = contact.github || 'https://github.com/Ricksmer';
    return {
      mood: 'happy',
      text: `You can reach Ricksmer at ${email} or via GitHub (${gh.replace(/^https?:\/\//, '')}). Click the Floating Chrome Orb on the front-right to send an email directly, or tap the Espresso Cup on the far left for Buy Me a Coffee!`
    };
  }

  // 10B. Peer Reviews / Testimonials / Sticky Notes
  if (/\b(peer\s*reviews?|reviews?|testimonials?|endorsements?|sticky\s*notes?|notepad|feedback|friends?|colleagues?)\b/.test(low)) {
    return {
      mood: 'happy',
      topic: 'reviews',
      text: "Click the Sticky Notes pad at the front-right of the desk (right in front of the Identity Cards) to read verified peer reviews from Ricksmer's teammates and friends — or click '+ Add Review' to submit your own note for Ricksmer to approve!"
    };
  }

  // 11. Desk Guide / Navigation / How to Use / Light Mode / Lamp Switch
  if (/\b(desk|atelier|navigate|how\s+to|explore|what'?s\s+on|objects?|items?|sections?|light\s*mode|dark\s*mode|lamp|switch|help|guide)\b/.test(low)) {
    return {
      mood: 'happy',
      text: "Every object on this desk is interactive: ARCHIVUM Book (summary & portrait), Laptop (projects), Clipboard (experience), Certificate Stand (certifications), Chrome Plaque & Trophy (awards), Under-Desk Drawer (tech stack), Identity Cards (about), Sticky Notes Pad (peer reviews), Floating Orb (email), Espresso Mug (coffee), Digital Pen (hologram portal to Art Atelier), and the dangling Lamp Pull-Chain (Light/Dark mode)!"
    };
  }

  // 12. Polite Thanks / Goodbye
  if (/\b(thanks|thank\s*you|ty|thx|cool|awesome|nice|great|bye|goodbye|see\s*ya)\b/.test(low) && low.length < 40) {
    return {
      mood: 'happy',
      text: "Anytime! Feel free to click around the desk or ask me anything else about Ricksmer's work."
    };
  }

  // 13. Strict Scope Enforcement — Anything Outside Ricksmer & Dev Atelier
  return {
    mood: 'idle',
    text: "I only have memory for Ricksmer Cabatingan and this Dev Atelier — I can't answer outside topics or search the web. Try asking about his projects (like SariSmart, Klaro, Pinoy Party, Silentium V2), tech stack, awards, certifications, experience, or how to explore this desk!"
  };
}
