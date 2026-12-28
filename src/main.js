import Lenis from 'lenis';
import data from './data/skills.json';
import { initWorldDepthLayer } from './world.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SKILLS = data.skills || [];
const CATEGORIES = data.meta?.categories || [];
const GUIDES = data.guides || [];

/* ==========================================================================
   CHAPTERS FOR THE HYBRID 3D DIORAMA SCROLL WORLD (Option B)
   Exact hex backgrounds sampled from the corners of each generated WebP
   so every diorama floats seamlessly with zero visible edges.
   ========================================================================== */
const CHAPTERS = [
  {
    id: 'world-hero',
    shortLabel: 'Intro',
    hudLabel: 'Abhi Designer · Add-On',
    eyebrow: `${SKILLS.length} Production Skills · ${GUIDES.length} PDF Guides`,
    title: 'Every prompt.\nOne living world.',
    body: 'An interactive studio companion to abhydesigner.studio—housing AI camera moves, VFX workflows, ad briefs, brand systems, and copy-ready skills.',
    tags: [],
    media: 'assets/hero-world.webp',
    alt: 'Isometric miniature AI filmmaking and design studio island diorama',
    bg: [248, 245, 238], // #F8F5EE
    isHero: true,
    categoryFilter: 'all',
  },
  {
    id: 'cinema-camera',
    shortLabel: 'Cinema',
    hudLabel: 'World 01 · Cinema & Camera',
    eyebrow: '11 Skills · Seedance 2.5 · Anamorphic · Blender',
    title: 'Cinema &\nCamera Moves.',
    body: 'Previz blocking, 25 universal camera angles, shot plans, take diagnostics, and anamorphic lens physics built to direct AI like a real film set.',
    tags: ['Seedance 2.5', 'Previz to Film', 'Anamorphic'],
    media: 'assets/diorama-cinema.webp',
    alt: 'Isometric miniature cinema camera dolly soundstage diorama on sky blue backdrop',
    bg: [194, 225, 246], // #C2E1F6
    categoryFilter: 'cinema-camera',
  },
  {
    id: 'vfx-3d',
    shortLabel: 'VFX & 3D',
    hudLabel: 'World 02 · VFX & 3D Worlds',
    eyebrow: '07 Skills · Fable 5.2 · Blender Track · Realism',
    title: 'VFX &\n3D Worlds.',
    body: 'Tracked X-ray reveals, photoreal creature sculpt pipelines, timed realism prompts, bodycam simulation, and Soul Cinema film locations.',
    tags: ['X-Ray VFX', 'Creature Sculpt', 'Timed Realism'],
    media: 'assets/diorama-vfx.webp',
    alt: 'Isometric miniature VFX and 3D creature sculpting lab diorama on mint backdrop',
    bg: [187, 236, 207], // #BBECCF
    categoryFilter: 'vfx-3d',
  },
  {
    id: 'ads-ugc',
    shortLabel: 'Ads & UGC',
    hudLabel: 'World 03 · Ads & Commercials',
    eyebrow: '05 Skills · Meta Ads · Opus 5.6 · MiniMax H3',
    title: 'Ads &\nCommercials.',
    body: 'Luxury product shoot prompts, 10 Meta ad creative templates, UGC marketing systems, and motion-design launch spot formulas.',
    tags: ['Meta Ads', 'UGC System', 'Luxury Commercial'],
    media: 'assets/diorama-ads.webp',
    alt: 'Isometric miniature commercial product photography set diorama on butter yellow backdrop',
    bg: [249, 234, 140], // #F9EA8C
    categoryFilter: 'ads-ugc',
  },
  {
    id: 'brand-design',
    shortLabel: 'Brand',
    hudLabel: 'World 04 · Brand & Systems',
    eyebrow: '04 Skills · HIGZ Brand Guide · Vector · Web',
    title: 'Brand &\nSystems.',
    body: 'End-to-end brandbook architecture, pixel-precise vector logo redraws, multi-panel garment product sheets, and bespoke lookbook websites.',
    tags: ['Brandbook', 'Logo Redraw', 'Garment Sheets'],
    media: 'assets/diorama-brand.webp',
    alt: 'Isometric miniature brand design atelier diorama on pastel pink backdrop',
    bg: [247, 204, 223], // #F7CCDF
    categoryFilter: 'brand-design',
  },
  {
    id: 'faceless-channels',
    shortLabel: 'Shorts',
    hudLabel: 'World 05 · Faceless & Shorts',
    eyebrow: '07 Skills · Code 3D · YouTube Packaging',
    title: 'Faceless &\nShorts Lab.',
    body: 'High-retention science scripts, code-rendered 3D shorts pipelines, full video production systems, and curiosity-gap thumbnail packaging.',
    tags: ['Code 3D Shorts', 'Retention Scripts', 'Packaging'],
    media: 'assets/diorama-creator.webp',
    alt: 'Isometric miniature YouTube creator editing desk diorama on sky blue backdrop',
    bg: [193, 226, 245], // #C1E2F5
    categoryFilter: 'faceless-channels',
  },
  {
    id: 'acting-direction',
    shortLabel: 'Directing',
    hudLabel: 'World 06 · Acting & Directing',
    eyebrow: '06 Skills · Short Drama · Choreography',
    title: 'Acting &\nDirection.',
    body: 'Write authentic ACTING TASK blocks that keep faces alive, choreograph dance prompts from reference clips, and script cinematic short dramas.',
    tags: ['Acting Task', 'Short Drama', 'Choreography'],
    media: 'assets/diorama-direct.webp',
    alt: 'Isometric miniature acting and choreography rehearsal stage diorama on pink backdrop',
    bg: [245, 201, 222], // #F5C9DE
    categoryFilter: 'acting-direction',
  },
];

const GUIDE_COLORS = {
  pink: '#f7ccdf',
  butter: '#f9ea8c',
  sky: '#c2e1f6',
  mint: '#bbeccf',
};

const state = {
  activeCategory: 'all',
  query: '',
  sort: 'curated',
  activeChapter: 0,
};

let lenisInstance = null;
const fullMdCache = new Map();

/* ==========================================================================
   1. SMOOTH SCROLL (LENIS)
   ========================================================================== */
function initLenis() {
  if (reducedMotion) return null;
  const lenis = new Lenis({
    duration: 1.05,
    smoothWheel: true,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  return lenis;
}

function scrollToTarget(target) {
  if (!target) return;
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset: 0, duration: 0.95 });
  } else {
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }
}

/* ==========================================================================
   2. BUILD & DRIVE THE 3D DIORAMA SCROLL WORLD
   ========================================================================== */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Linger easing curve (inspired by oso95/scroll-world):
 * camera moves faster at scene edges and settles calmly at midpoint.
 */
function lingerEase(u, amount = 0.42) {
  const c = clamp01(u);
  const s = 0.5 + 0.5 * Math.sin((c - 0.5) * Math.PI);
  return lerp(c, s * s * (3 - 2 * s), amount * 0.45);
}

function buildScrollWorld() {
  const stage = document.getElementById('world-stage');
  const copyStack = document.getElementById('world-copy-stack');
  const rail = document.getElementById('chapter-rail');
  const backdrop = document.getElementById('world-backdrop');
  const worldEl = document.getElementById('world');
  const hudIndex = document.getElementById('hud-index');
  const hudLabel = document.getElementById('hud-label');
  const scrollCue = document.getElementById('world-scroll-cue');

  if (!stage || !copyStack || !rail || !worldEl) return;

  // Render diorama plates (all chapters)
  stage.innerHTML = CHAPTERS.map(
    (ch, i) => `
      <div class="world-plate ${ch.isHero ? 'is-hero' : ''}" data-plate="${i}">
        <div class="plate-media-wrap">
          <img
            class="plate-media"
            src="${ch.media}"
            alt="${ch.alt}"
            ${i === 0 ? 'fetchpriority="high"' : 'loading="eager"'}
            decoding="async"
          />
        </div>
      </div>
    `
  ).join('');

  // Render remaining chapter copy panels (index 0 stays pre-rendered in HTML for LCP)
  CHAPTERS.forEach((ch, i) => {
    if (i === 0) return;
    const count = SKILLS.filter((s) => s.category === ch.categoryFilter).length;
    const article = document.createElement('article');
    article.className = 'chapter-copy';
    article.dataset.chapter = String(i);
    article.innerHTML = `
      <p class="chapter-eyebrow">${ch.eyebrow}</p>
      <h2 class="chapter-title">${ch.title.replace('\n', '<br />')}</h2>
      <p class="chapter-body">${ch.body}</p>
      <ul class="chapter-tags">
        ${ch.tags.map((t) => `<li class="chapter-tag">${t}</li>`).join('')}
      </ul>
      <div class="chapter-actions">
        <button type="button" class="btn btn-primary" data-jump-category="${ch.categoryFilter}">
          View ${count} Skills →
        </button>
        <button type="button" class="btn btn-ghost" data-next-chapter="${i + 1}">
          ${i < CHAPTERS.length - 1 ? 'Next world ↓' : 'Enter vault ↓'}
        </button>
      </div>
    `;
    copyStack.appendChild(article);
  });

  // Render chapter jump rail
  rail.innerHTML = CHAPTERS.map(
    (ch, i) => `
      <button
        type="button"
        class="rail-dot ${i === 0 ? 'is-active' : ''}"
        data-rail-chapter="${i}"
        aria-label="Jump to ${ch.shortLabel}"
      >
        <span class="rail-dot-label">${ch.shortLabel}</span>
        <span class="rail-dot-bar"></span>
      </button>
    `
  ).join('');

  const plates = [...stage.querySelectorAll('.world-plate')];
  const copies = [...copyStack.querySelectorAll('.chapter-copy')];
  const dots = [...rail.querySelectorAll('.rail-dot')];

  const depthLayer = initWorldDepthLayer(document.getElementById('world-canvas'));

  // Pointer micro-tilt for tactile 3D diorama inspection
  let ptrX = 0;
  let ptrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      ptrX = (e.clientX / window.innerWidth - 0.5) * 2;
      ptrY = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  // Jump button wiring
  const jumpToChapter = (idx) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    const maxScroll = worldEl.offsetHeight - window.innerHeight;
    const targetY =
      worldEl.offsetTop + (clamped / (CHAPTERS.length - 1)) * Math.max(0, maxScroll);
    if (lenisInstance) {
      lenisInstance.scrollTo(targetY, { duration: 1.05 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  rail.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rail-chapter]');
    if (!btn) return;
    jumpToChapter(Number(btn.dataset.railChapter));
  });

  document.getElementById('btn-start-flight')?.addEventListener('click', () => {
    jumpToChapter(1);
  });

  copyStack.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-jump-category]');
    if (catBtn) {
      const cat = catBtn.dataset.jumpCategory;
      setCategory(cat);
      scrollToTarget(document.getElementById('vault'));
      return;
    }
    const nextBtn = e.target.closest('[data-next-chapter]');
    if (nextBtn) {
      const nextIdx = Number(nextBtn.dataset.nextChapter);
      if (nextIdx >= CHAPTERS.length) {
        scrollToTarget(document.getElementById('vault'));
      } else {
        jumpToChapter(nextIdx);
      }
    }
  });

  if (reducedMotion) {
    // Clean static stacked showcase
    plates.forEach((p, i) => {
      p.style.backgroundColor = `rgb(${CHAPTERS[i].bg.join(',')})`;
    });
    return;
  }

  let currentProgress = 0;

  function renderFrame() {
    const maxScroll = Math.max(1, worldEl.offsetHeight - window.innerHeight);
    const raw = (window.scrollY - worldEl.offsetTop) / maxScroll;
    const p = clamp01(raw);
    currentProgress += (p - currentProgress) * 0.14;
    smoothPtrX += (ptrX - smoothPtrX) * 0.08;
    smoothPtrY += (ptrY - smoothPtrY) * 0.08;

    const span = CHAPTERS.length - 1;
    const pos = currentProgress * span; // 0 .. 6
    const baseIdx = Math.min(span - 1, Math.floor(pos));
    const localT = clamp01(pos - baseIdx);

    // Smoothly interpolate full-bleed background sweep color
    const cA = CHAPTERS[baseIdx].bg;
    const cB = CHAPTERS[Math.min(span, baseIdx + 1)].bg;
    const mix = smoothstep(0.18, 0.82, localT);
    const r = Math.round(lerp(cA[0], cB[0], mix));
    const g = Math.round(lerp(cA[1], cB[1], mix));
    const b = Math.round(lerp(cA[2], cB[2], mix));
    backdrop.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;

    // Drive WebGL depth layer
    depthLayer.setScroll(currentProgress);

    // Update active HUD chapter
    const activeIdx = Math.round(pos);
    if (activeIdx !== state.activeChapter) {
      state.activeChapter = activeIdx;
      hudIndex.textContent = `${String(activeIdx).padStart(2, '0')} / 0${span}`;
      hudLabel.textContent = CHAPTERS[activeIdx].hudLabel;
      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === activeIdx));
    }

    if (scrollCue) {
      scrollCue.style.opacity = String(1 - smoothstep(0.02, 0.16, currentProgress));
    }

    // 3D dive-in + crossfade + linger choreography per diorama plate
    plates.forEach((plate, i) => {
      const dist = pos - i; // -1 entering, 0 centered, +1 exiting
      const absD = Math.abs(dist);

      if (absD > 1.35) {
        plate.style.opacity = '0';
        plate.style.visibility = 'hidden';
        return;
      }

      plate.style.visibility = 'visible';
      const eased = lingerEase(0.5 + dist * 0.5, 0.5) * 2 - 1; // softened around 0

      // Fade cleanly across seam
      const alpha = 1 - smoothstep(0.32, 0.92, absD);
      plate.style.opacity = alpha.toFixed(3);

      // Camera fly-through motion: enters slightly small/right/rotated -> settles -> zooms past camera
      const scale = dist < 0 ? lerp(1.0, 0.78, absD) : lerp(1.0, 1.32, absD);
      const tx = -eased * 4.5 + smoothPtrX * 1.4;
      const ty = -eased * 2.8 + smoothPtrY * 1.0;
      const rz = -eased * 2.2;
      const rx = smoothPtrY * -3.5 + eased * 4.0;
      const ry = smoothPtrX * 5.0 - eased * 7.5;

      plate.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${scale.toFixed(3)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    });

    // Editorial copy transitions (settle sharply mid-chapter)
    copies.forEach((copy, i) => {
      const dist = pos - i;
      const absD = Math.abs(dist);
      const alpha = 1 - smoothstep(0.24, 0.62, absD);
      const isLive = alpha > 0.45;
      copy.classList.toggle('is-active', isLive);
      copy.style.opacity = alpha.toFixed(3);
      copy.style.transform = `translate3d(0, ${(dist * -42).toFixed(1)}px, 0)`;
    });

    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}

/* ==========================================================================
   3. HEADER SCROLL STATE & NATIVE SCROLL-PROGRESS FALLBACK
   ========================================================================== */
function initChromeBehaviors() {
  const header = document.getElementById('site-header');
  const progress = document.getElementById('scroll-progress');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const needsProgressFallback =
    progress && !CSS.supports('animation-timeline', 'scroll()') && !reducedMotion;

  const sectionEls = ['world', 'shelf', 'vault', 'guides']
    .map((id) => ({ id, el: document.getElementById(id) }))
    .filter((x) => x.el);

  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 48);

    if (needsProgressFallback) {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.transform = `scaleX(${clamp01(y / scrollable).toFixed(4)})`;
    }

    let current = 'world';
    for (const s of sectionEls) {
      const top = s.el.getBoundingClientRect().top;
      if (top <= window.innerHeight * 0.38) current = s.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Smooth anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target);
    });
  });
}

/* ==========================================================================
   4. PROMPT SKILLS VAULT: CHIPS, SEARCH, SORT, RENDER
   ========================================================================== */
function setCategory(cat) {
  state.activeCategory = cat;
  renderFilterChips();
  renderSkillsGrid();
}

function renderFilterChips() {
  const wrap = document.getElementById('filter-chips');
  if (!wrap) return;

  const allChip = {
    id: 'all',
    label: 'All Skills',
    accent: '#0B0B0B',
    count: SKILLS.length,
  };
  const list = [allChip, ...CATEGORIES];

  wrap.innerHTML = list
    .map((c) => {
      const active = state.activeCategory === c.id;
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${active}"
          class="chip-btn ${active ? 'is-active' : ''}"
          data-category="${c.id}"
        >
          ${c.id !== 'all' ? `<span class="chip-swatch" style="background:${c.accent}" aria-hidden="true"></span>` : ''}
          <span>${c.label}</span>
          <span class="chip-count">${c.count}</span>
        </button>
      `;
    })
    .join('');
}

function getFilteredSkills() {
  const q = state.query.trim().toLowerCase();
  let list = SKILLS.filter((s) => {
    if (state.activeCategory !== 'all' && s.category !== state.activeCategory) return false;
    if (!q) return true;
    const hay = [
      s.title,
      s.summary,
      s.categoryLabel,
      s.sourceFolder,
      ...(s.tools || []),
      ...(s.sections || []),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  if (state.sort === 'alpha') {
    list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  } else if (state.sort === 'depth') {
    list = [...list].sort((a, b) => b.wordCount - a.wordCount);
  } else if (state.sort === 'refs') {
    list = [...list].sort((a, b) => b.referenceCount - a.referenceCount || b.wordCount - a.wordCount);
  }
  return list;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const FEATURED_SHELF_IDS = [
  'higgsfield-blocking-skill',
  'anamorphic-look',
  'higgsfield-film-scene-plan',
  'higgsfield-film-asset-prompts',
  'higgsfield-film-take-check',
  'higgsfield-prompt-writing',
  'higgsfield-locations',
  'higgsfield-timed-prompts',
  'luxury-eyewear-commercial-asset-prompts',
  'higgsfield-website-skill',
  'higgsfield-faceless-script',
  'higgsfield-acting-director',
];

function renderFolioShelf() {
  const shelf = document.getElementById('folio-shelf');
  const prevBtn = document.getElementById('shelf-prev');
  const nextBtn = document.getElementById('shelf-next');
  if (!shelf) return;

  const featured = FEATURED_SHELF_IDS
    .map((id) => SKILLS.find((s) => s.id === id))
    .filter(Boolean);

  shelf.innerHTML = featured
    .map(
      (s, i) => `
      <li class="folio-item">
        <button
          type="button"
          class="folio-card"
          style="--folio-accent:${s.accent}"
          data-open-skill="${escapeHtml(s.id)}"
          aria-label="Inspect ${escapeHtml(s.title)}"
        >
          <img class="folio-cover" src="${s.media}" alt="${escapeHtml(s.title)} cover" loading="lazy" decoding="async" />
          <div class="folio-scrim" aria-hidden="true"></div>
          <div class="folio-top">
            <span>${String(i + 1).padStart(2, '0')} / ${String(featured.length).padStart(2, '0')}</span>
            <span>${escapeHtml(s.categoryLabel)}</span>
          </div>
          <div class="folio-bottom">
            <h3 class="folio-title">${escapeHtml(s.title)}</h3>
            <span class="folio-tool">${escapeHtml((s.tools && s.tools[0]) || 'Skill')}</span>
          </div>
        </button>
      </li>
    `
    )
    .join('');

  prevBtn?.addEventListener('click', () => {
    shelf.scrollBy({ left: -320, behavior: reducedMotion ? 'auto' : 'smooth' });
  });
  nextBtn?.addEventListener('click', () => {
    shelf.scrollBy({ left: 320, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  // Progressive-enhancement fallback for browsers without view(inline) timeline
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    !reducedMotion
  ) {
    const items = [...shelf.querySelectorAll('.folio-item')];
    const anims = new Map();
    items.forEach((el) => {
      const anim = el.animate(
        {
          transform: ['rotateY(22deg) scale(0.88)', 'rotateY(0deg) scale(1)', 'rotateY(-22deg) scale(0.88)'],
          opacity: [0.62, 1, 0.62],
        },
        { duration: 1, fill: 'both' }
      );
      anim.pause();
      anims.set(el, anim);
    });
    const updateShelf = () => {
      const rect = shelf.getBoundingClientRect();
      items.forEach((el) => {
        const er = el.getBoundingClientRect();
        const prog = clamp01((er.left + er.width / 2 - rect.left) / Math.max(1, rect.width));
        const a = anims.get(el);
        if (a) a.currentTime = prog;
      });
    };
    shelf.addEventListener('scroll', updateShelf, { passive: true });
    window.addEventListener('resize', updateShelf, { passive: true });
    requestAnimationFrame(updateShelf);
  }
}

function renderSkillsGrid() {
  const grid = document.getElementById('skills-grid');
  const empty = document.getElementById('empty-state');
  const countEl = document.getElementById('result-count');
  if (!grid || !empty || !countEl) return;

  const list = getFilteredSkills();
  countEl.textContent = `${list.length} ${list.length === 1 ? 'skill' : 'skills'}`;

  if (!list.length) {
    grid.innerHTML = '';
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = list
    .map(
      (s) => `
      <article class="skill-card" data-skill-card="${escapeHtml(s.id)}">
        <div class="card-media" style="--card-bg:${s.accent}">
          <img src="${s.media}" alt="${escapeHtml(s.categoryLabel)} 3D diorama" loading="lazy" decoding="async" />
          <span class="card-plate-tag">${escapeHtml(s.categoryLabel)}</span>
          ${s.referenceCount > 0 ? `<span class="card-refs-badge">+${s.referenceCount} refs</span>` : ''}
        </div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(s.title)}</h3>
          <p class="card-desc">${escapeHtml(s.summary || 'Complete workflow and prompt engineering skill from the Higgsfield Master Kit.')}</p>
          <div class="card-tools">
            ${(s.tools || [])
              .slice(0, 3)
              .map((t) => `<span class="tool-pill">${escapeHtml(t)}</span>`)
              .join('')}
          </div>
        </div>
        <footer class="card-foot">
          <span class="card-meta-text">${s.fileSizeKB} KB · ~${s.readMinutes} min</span>
          <div class="card-actions">
            <a
              class="card-dl-link"
              href="${s.downloadUrl}"
              download="${escapeHtml(s.id)}.md"
              aria-label="Download ${escapeHtml(s.title)} markdown file"
              title="Download .md"
            >↓</a>
            <button type="button" class="card-open-btn" data-open-skill="${escapeHtml(s.id)}">
              Inspect →
            </button>
          </div>
        </footer>
      </article>
    `
    )
    .join('');
}

function renderGuides() {
  const wrap = document.getElementById('guides-grid');
  if (!wrap) return;
  wrap.innerHTML = GUIDES.map(
    (g) => `
      <article class="guide-card" style="--guide-bg:${GUIDE_COLORS[g.plate] || '#f7ccdf'}">
        <div>
          <div class="guide-top">
            <span>PDF Playbook</span>
            <span>${g.sizeMB >= 1 ? `${g.sizeMB} MB` : `${Math.round(g.sizeMB * 1024)} KB`}</span>
          </div>
          <h3 class="guide-title">${escapeHtml(g.title)}</h3>
          <p class="guide-desc">${escapeHtml(g.description)}</p>
        </div>
        <div class="guide-actions">
          <a href="${g.url}" target="_blank" rel="noreferrer" class="btn btn-primary">
            Open PDF ↗
          </a>
          <a href="${g.url}" download="${escapeHtml(g.fileName)}" class="btn btn-secondary">
            Download ↓
          </a>
        </div>
      </article>
    `
  ).join('');
}

/* ==========================================================================
   5. MODERN COPY BUTTON (Invoker Commands + Live Region + VoiceOver Guard)
   ========================================================================== */
const copyTimers = new WeakMap();
let lastCopyMessage = '';

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  const labelSpan = button.querySelector('.copy-label, .icon-copy');
  if (labelSpan && !button.dataset.origLabel) {
    button.dataset.origLabel = labelSpan.textContent;
  }
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');
  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastCopyMessage) message += '\u00A0';
  lastCopyMessage = message;
  if (tip) tip.textContent = '';
  if (labelSpan) labelSpan.textContent = ok ? 'Copied' : 'Failed';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  if (tip) requestAnimationFrame(() => (tip.textContent = message));
  copyTimers.set(
    button,
    setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (labelSpan && button.dataset.origLabel) {
        labelSpan.textContent = button.dataset.origLabel;
      }
      if (tip) tip.textContent = '';
    }, 2000)
  );
}

async function copyFromTarget(button, target) {
  const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    reportCopy(button, true);
  } catch {
    reportCopy(button, legacyCopy(text));
  }
}

function initCopyHandlers() {
  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy') copyFromTarget(event.source, event.target);
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyFromTarget(button, target);
    });
  }
}

/* ==========================================================================
   6. NATIVE LIGHT-DISMISS DIALOG (with Safari/Firefox Exit & Backdrop Fallback)
   ========================================================================== */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
}

async function closeTopLayer(dialog) {
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function initSkillDialog() {
  const dialog = document.getElementById('skill-dialog');
  const closeBtn = document.getElementById('dialog-close');
  if (!dialog || !closeBtn) return;

  const elHeader = document.getElementById('dialog-header');
  const elCat = document.getElementById('dialog-category');
  const elTitle = document.getElementById('dialog-title');
  const elSource = document.getElementById('dialog-source');
  const elImg = document.getElementById('dialog-image');
  const elStats = document.getElementById('dialog-stats-row');
  const elSummary = document.getElementById('dialog-summary');
  const elTools = document.getElementById('dialog-tools-row');
  const elDownload = document.getElementById('dialog-download');
  const elOutlineWrap = document.getElementById('dialog-outline-wrap');
  const elOutline = document.getElementById('dialog-outline');
  const elSnippetWrap = document.getElementById('dialog-snippet-wrap');
  const elPromptCode = document.getElementById('dialog-prompt-code');
  const elFullMeta = document.getElementById('dialog-full-meta');
  const elFullContent = document.getElementById('dialog-full-content');
  const elFullDetails = document.getElementById('dialog-full-details');

  closeBtn.addEventListener('click', () => closeTopLayer(dialog));

  // Prevent wheel events over the dialog backdrop/header or past scroll bounds from moving the page underneath
  dialog.addEventListener(
    'wheel',
    (e) => {
      const scroller = e.target.closest('.full-md-pre, #dialog-body');
      if (!scroller) {
        e.preventDefault();
        return;
      }
      const atTop = scroller.scrollTop <= 0 && e.deltaY < 0;
      const atBottom =
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        const parentBody = scroller.id === 'dialog-body' ? null : document.getElementById('dialog-body');
        if (parentBody) {
          const pTop = parentBody.scrollTop <= 0 && e.deltaY < 0;
          const pBottom =
            parentBody.scrollTop + parentBody.clientHeight >= parentBody.scrollHeight - 1 &&
            e.deltaY > 0;
          if (!pTop && !pBottom) return;
        }
        e.preventDefault();
      }
    },
    { passive: false }
  );

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeTopLayer(dialog);
  });

  // Fallback for browsers without closedby="any"
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!inside) closeTopLayer(dialog);
    });
  }

  dialog.addEventListener('close', () => {
    lenisInstance?.start();
  });

  async function openSkill(skillId) {
    const skill = SKILLS.find((s) => s.id === skillId);
    if (!skill) return;

    elHeader.style.setProperty('--dialog-accent', skill.accent);
    elCat.textContent = skill.categoryLabel;
    elTitle.textContent = skill.title;
    elSource.textContent = `From: ${skill.sourceFolder}`;
    elImg.src = skill.media;
    elImg.alt = `${skill.categoryLabel} diorama`;
    elSummary.textContent =
      skill.summary || 'Production-ready prompt engineering skill from your Higgsfield Master Kit.';

    elStats.innerHTML = `
      <div class="dstat"><span class="dstat-val">${skill.wordCount.toLocaleString()}</span><span class="dstat-lbl">Words</span></div>
      <div class="dstat"><span class="dstat-val">${skill.fileSizeKB} KB</span><span class="dstat-lbl">Markdown</span></div>
      <div class="dstat"><span class="dstat-val">~${skill.readMinutes} min</span><span class="dstat-lbl">Read time</span></div>
      ${skill.referenceCount > 0 ? `<div class="dstat"><span class="dstat-val">${skill.referenceCount}</span><span class="dstat-lbl">Ref docs</span></div>` : ''}
    `;

    elTools.innerHTML = (skill.tools || [])
      .map((t) => `<span class="tool-pill">${escapeHtml(t)}</span>`)
      .join('');

    elDownload.href = skill.downloadUrl;
    elDownload.setAttribute('download', `${skill.id}.md`);

    if (skill.sections?.length) {
      elOutlineWrap.hidden = false;
      elOutline.innerHTML = skill.sections.map((sec) => `<li>${escapeHtml(sec)}</li>`).join('');
    } else {
      elOutlineWrap.hidden = true;
    }

    if (skill.promptSnippet) {
      elSnippetWrap.hidden = false;
      elPromptCode.textContent = skill.promptSnippet;
    } else {
      elSnippetWrap.hidden = true;
      elPromptCode.textContent = '';
    }

    elFullDetails.open = false;
    elFullMeta.textContent = `${skill.id}.md · ${skill.fileSizeKB} KB`;
    elFullContent.textContent = 'Loading full SKILL.md…';

    const elBody = document.getElementById('dialog-body');
    if (elBody) elBody.scrollTop = 0;

    lenisInstance?.stop();
    dialog.showModal();
    requestAnimationFrame(() => {
      if (elBody) elBody.scrollTop = 0;
    });

    // Load full skill markdown lazily from bundled chunk (zero network 403s anywhere)
    if (fullMdCache.has(skill.id)) {
      elFullContent.textContent = fullMdCache.get(skill.id);
    } else {
      try {
        const mod = await import('./data/skills-content.json');
        const map = mod.default || mod;
        Object.entries(map).forEach(([k, v]) => fullMdCache.set(k, v));
        elFullContent.textContent =
          fullMdCache.get(skill.id) ||
          skill.promptSnippet ||
          skill.summary ||
          'Use Download .md to open locally.';
      } catch {
        elFullContent.textContent =
          skill.promptSnippet || skill.summary || 'Use Download .md to open locally.';
      }
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-skill]');
    if (btn) {
      openSkill(btn.dataset.openSkill);
      return;
    }
    const card = e.target.closest('[data-skill-card]');
    if (card && !e.target.closest('a, button')) {
      openSkill(card.dataset.skillCard);
    }
  });
}

/* ==========================================================================
   7. BOOTSTRAP
   ========================================================================== */
function init() {
  lenisInstance = initLenis();
  buildScrollWorld();
  initChromeBehaviors();
  renderFolioShelf();
  renderFilterChips();
  renderSkillsGrid();
  renderGuides();
  initCopyHandlers();
  initSkillDialog();

  const chips = document.getElementById('filter-chips');
  const search = document.getElementById('vault-search');
  const clearBtn = document.getElementById('clear-search');
  const sortSel = document.getElementById('vault-sort');
  const resetBtn = document.getElementById('reset-filters-btn');
  const statSkills = document.getElementById('stat-skills');

  if (statSkills) statSkills.textContent = String(SKILLS.length);

  chips?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    setCategory(btn.dataset.category);
  });

  search?.addEventListener('input', () => {
    state.query = search.value;
    if (clearBtn) clearBtn.hidden = !state.query;
    renderSkillsGrid();
  });

  clearBtn?.addEventListener('click', () => {
    state.query = '';
    if (search) {
      search.value = '';
      search.focus();
    }
    clearBtn.hidden = true;
    renderSkillsGrid();
  });

  sortSel?.addEventListener('change', () => {
    state.sort = sortSel.value;
    renderSkillsGrid();
  });

  resetBtn?.addEventListener('click', () => {
    state.query = '';
    state.activeCategory = 'all';
    state.sort = 'curated';
    if (search) search.value = '';
    if (clearBtn) clearBtn.hidden = true;
    if (sortSel) sortSel.value = 'curated';
    renderFilterChips();
    renderSkillsGrid();
  });
}

init();
