/* The Constellations of Islam — Upgraded Two-Tier Interactive Scholarly Atlas */
(function () {
  'use strict';

  const CHAPTERS = window.CHAPTERS_DATA || {};
  const BOOKS = window.BOOKS_DATA || {};

  function compareChrono(a, b) {
    const ya = Number.isFinite(Number(a.chrono_year)) ? Number(a.chrono_year) : 9999;
    const yb = Number.isFinite(Number(b.chrono_year)) ? Number(b.chrono_year) : 9999;
    if (ya !== yb) return ya - yb;
    return String(a.title || '').localeCompare(String(b.title || ''));
  }

  const CONTROVERSIES = (window.CONTROVERSIES_DATA || []).slice().sort(compareChrono);

  const LECTURE_MODULES = [
    { id: 'constellations', label: 'Constellations & Maxims' },
    { id: 'boundary', label: 'Who Is a Muslim?' },
    { id: 'sources', label: 'Sources & Historiography' },
    { id: 'arabia', label: 'Arabia & Prophetic Revolution' },
    { id: 'saqifah', label: 'Saqifah & Sunni Synthesis' },
    { id: 'shia', label: 'Shi‘i Constellations' },
    { id: 'global', label: 'Global Presence & Debates' }
  ];

  const LECTURE_IDS = LECTURE_MODULES.map(m => m.id);

  const DOMAINS = [
    'All Domains',
    'Theology & Metaphysics',
    "Qur'anic Sciences & Hadith",
    'Law, Madhhab & Applied Ethics',
    'Modernity, Hermeneutics & Reform',
    'Mysticism, Aesthetics & Culture',
    'Regional Constellations',
    "Intra-Shi'i & Sectarian Boundaries",
    'Politics, Economy & Geopolitics'
  ];

  const SPLIT_TYPES = ['All Split Types', 'Intra-tradition', 'Inter-tradition', 'Cross-school'];
  const ERAS = ['All Eras', 'Formative', 'Classical & Post-Classical', 'Early Modern', 'Modern & Contemporary'];
  const GEOGRAPHIES = [
    'All Regions',
    'Global & Transregional',
    'MENA & Levant',
    'Iran & Iraq',
    'South Asia',
    'Southeast Asia',
    'Sub-Saharan Africa',
    'Eurasia & Ottoman',
    'West & Diaspora'
  ];

  const QUICK_JUMPS = [
    { id: 'theo-2a-athari-taymiyyan', label: 'Athari vs. Taymiyyan' },
    { id: 'mod-blackamerican-islam', label: 'Blackamerican Islam' },
    { id: 'mod-islamic-secular', label: 'The Islamic Secular' },
    { id: 'mod-ghamidi', label: 'Ghamidi & Critical Traditionalism' },
    { id: 'mod-soroush-abuzayd', label: 'Soroush & Abu Zayd' },
    { id: 'mod-ramadan-kadivar', label: 'Ramadan & Kadivar' },
    { id: 'mod-post-salafism', label: 'Post-Salafism' },
    { id: 'shia-wilayat-faqih', label: 'Wilayat al-Faqih' },
    { id: 'shia-shirazi-school', label: 'Shirazi School' },
    { id: 'mod-feminism-gender', label: 'Islamic Feminism' },
    { id: 'mod-lgbtq-sexuality', label: 'LGBTQ+ & Sexuality' },
    { id: 'pol-capitalism-socialism', label: 'Capitalism & Socialism' },
    { id: 'reg-deobandi-barelvi', label: 'Deobandi vs. Barelvi' },
    { id: 'mys-wine-poetry', label: 'Wine Poetry Paradox' }
  ];

  const state = {
    activePillar: 'network',
    activeLecture: 'constellations',
    activeCivSub: 'middle-world',
    activeHadithSub: 'methods',
    activeModSub: 'transmutation',
    // Interactive selections inside Lecture
    selectedTriad: 'pretext',
    selectedMaxim: 'niyya',
    selectedBoundary: 'ahl-qibla',
    selectedDecision: 'icma',
    selectedSaqifah: 'sunni-shura',
    selectedShiaBranch: 'twelver',
    // Interactive selections inside new pillars
    selectedRegister: 'shari-vision',
    selectedEmpire: 'ottoman',
    selectedHadithParadigm: 'classical-ulum',
    selectedHadithTradition: 'hadith-law',
    selectedModernCurrent: 'purist-revival',
    // Controversies filters
    domain: 'All Domains',
    splitType: 'All Split Types',
    era: 'All Eras',
    geography: 'All Regions',
    search: '',
    selectedControversyId: CONTROVERSIES[0] ? CONTROVERSIES[0].id : null
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ==================== TWO-TIER ROUTING ==================== */
  function getSubtabsForPillar(pillar) {
    if (pillar === 'lecture') return LECTURE_MODULES;
    if (pillar === 'civilizations') return (BOOKS.civilizations && BOOKS.civilizations.subtabs) || [];
    if (pillar === 'hadith') return (BOOKS.hadith && BOOKS.hadith.subtabs) || [];
    if (pillar === 'modernity') return (BOOKS.modernity && BOOKS.modernity.subtabs) || [];
    return [];
  }

  function getActiveSubForPillar(pillar) {
    if (pillar === 'lecture') return state.activeLecture;
    if (pillar === 'civilizations') return state.activeCivSub;
    if (pillar === 'hadith') return state.activeHadithSub;
    if (pillar === 'modernity') return state.activeModSub;
    return null;
  }

  function renderSubNav() {
    const wrap = document.getElementById('sub-nav-wrap');
    const nav = document.getElementById('sub-nav');
    if (!wrap || !nav) return;

    const subtabs = getSubtabsForPillar(state.activePillar);
    if (!subtabs.length) {
      wrap.hidden = true;
      nav.innerHTML = '';
      return;
    }

    wrap.hidden = false;
    const activeSub = getActiveSubForPillar(state.activePillar);
    const isLecture = state.activePillar === 'lecture';

    nav.innerHTML = subtabs.map((s, idx) => `
      <button class="sub-nav-tab ${s.id === activeSub ? 'active' : ''}" role="tab" data-sub="${esc(s.id)}" aria-selected="${s.id === activeSub ? 'true' : 'false'}">
        ${isLecture ? `<span class="sub-nav-num">${idx + 1}</span>` : ''}
        <span>${esc(s.label)}</span>
      </button>
    `).join('');

    nav.querySelectorAll('.sub-nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate(state.activePillar, btn.dataset.sub);
      });
    });
  }

  function renderLecturePager() {
    const pager = document.getElementById('lecture-pager');
    if (!pager) return;
    const idx = LECTURE_IDS.indexOf(state.activeLecture);
    const prev = idx > 0 ? LECTURE_MODULES[idx - 1] : null;
    const next = idx < LECTURE_MODULES.length - 1 ? LECTURE_MODULES[idx + 1] : null;

    pager.innerHTML = `
      <button class="pager-btn" id="lecture-prev-btn" ${prev ? '' : 'disabled'}>
        &larr; ${prev ? esc(prev.label) : 'Start of Lecture'}
      </button>
      <div class="lecture-pager-meta">Lecture Module ${idx + 1} of ${LECTURE_MODULES.length}</div>
      <button class="pager-btn" id="lecture-next-btn" ${next ? '' : 'disabled'}>
        ${next ? esc(next.label) : 'End of Lecture'} &rarr;
      </button>
    `;

    const prevBtn = document.getElementById('lecture-prev-btn');
    const nextBtn = document.getElementById('lecture-next-btn');
    if (prevBtn && prev) prevBtn.addEventListener('click', () => navigate('lecture', prev.id));
    if (nextBtn && next) nextBtn.addEventListener('click', () => navigate('lecture', next.id));
  }

  function navigate(pillar, subId, opts) {
    const options = opts || {};
    // Backward compatibility: if someone passes a legacy Lecture chapter ID directly as pillar
    if (LECTURE_IDS.includes(pillar)) {
      subId = pillar;
      pillar = 'lecture';
    }

    const validPillars = ['network', 'lecture', 'controversies', 'civilizations', 'hadith', 'modernity'];
    if (!validPillars.includes(pillar)) pillar = 'network';
    state.activePillar = pillar;

    if (pillar === 'network') {
      if (window.IslamNetwork && typeof window.IslamNetwork.onActivate === 'function') {
        window.IslamNetwork.onActivate(subId || null);
      }
    } else if (pillar === 'lecture') {
      if (subId && LECTURE_IDS.includes(subId)) state.activeLecture = subId;
    } else if (pillar === 'civilizations') {
      const valid = (BOOKS.civilizations.subtabs || []).map(s => s.id);
      if (subId && valid.includes(subId)) state.activeCivSub = subId;
    } else if (pillar === 'hadith') {
      const valid = (BOOKS.hadith.subtabs || []).map(s => s.id);
      if (subId && valid.includes(subId)) state.activeHadithSub = subId;
    } else if (pillar === 'modernity') {
      const valid = (BOOKS.modernity.subtabs || []).map(s => s.id);
      if (subId && valid.includes(subId)) state.activeModSub = subId;
    }

    // Update top-level nav tabs
    document.querySelectorAll('.nav-tab').forEach(btn => {
      const isActive = btn.dataset.pillar === pillar;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Update pillar panels
    document.querySelectorAll('.pillar-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === 'pillar-' + pillar);
    });

    // Update nested lecture panels
    if (pillar === 'lecture') {
      document.querySelectorAll('#pillar-lecture .chapter-panel').forEach(p => {
        p.classList.toggle('active', p.id === 'panel-' + state.activeLecture);
      });
      renderLecturePager();
    } else if (pillar === 'civilizations') {
      renderCivilizations();
    } else if (pillar === 'hadith') {
      renderHadith();
    } else if (pillar === 'modernity') {
      renderModernity();
    } else if (pillar === 'controversies' && subId) {
      openControversyById(subId);
    }

    renderSubNav();

    // Update URL hash cleanly
    if (!options.skipHash) {
      let hash = '';
      if (pillar === 'network' && !subId) {
        hash = '';
      } else if (pillar === 'network' && subId) {
        hash = `#network/${subId}`;
      } else if (pillar === 'lecture' && state.activeLecture === 'constellations') {
        hash = '#lecture/constellations';
      } else if (pillar === 'controversies') {
        hash = state.selectedControversyId ? `#controversies/${state.selectedControversyId}` : '#controversies';
      } else {
        const sub = getActiveSubForPillar(pillar);
        hash = sub ? `#${pillar}/${sub}` : `#${pillar}`;
      }
      if (hash === '') {
        if (window.location.hash) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } else if (window.location.hash !== hash) {
        history.replaceState(null, '', hash);
      }
    }

    if (!options.skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function parseHash() {
    const raw = (window.location.hash || '').replace(/^#/, '');
    if (!raw) {
      navigate('network', null, { skipScroll: true });
      return;
    }
    const parts = raw.split('/');
    const first = parts[0];
    const second = parts[1] || null;
    if (LECTURE_IDS.includes(first)) {
      navigate('lecture', first, { skipScroll: true });
    } else {
      navigate(first, second, { skipScroll: true });
    }
  }

  /* ==================== CONTROVERSIES ENGINE ==================== */
  function normalizeDomain(d) {
    return String(d || '').replace(/[\u2018\u2019]/g, "'").trim();
  }

  function getRelatedReferenceModule(c) {
    const id = c.id || '';
    const dom = normalizeDomain(c.domain);
    if (dom === "Qur'anic Sciences & Hadith" || id === 'law-ray-hadith' || id === 'mod-modernist-traditionalist') {
      return { pillar: 'hadith', sub: id === 'qur-isnad-matn' ? 'canonization' : 'methods', label: 'Deep Dive: Hadith & Canon' };
    }
    if (
      id.includes('salaf') || id.includes('wahhabi') || id === 'theo-2a-athari-taymiyyan' ||
      id === 'pol-quietism-arabspring' || id === 'pol-jihad-war'
    ) {
      return { pillar: 'modernity', sub: 'salafism-typology', label: 'Deep Dive: Salafism & Modernity' };
    }
    if (dom === 'Modernity, Hermeneutics & Reform' || id === 'pol-nationalism-ummah' || id === 'pol-islamism-postislamism' || id === 'reg-composite-nationalism') {
      return { pillar: 'modernity', sub: 'transmutation', label: 'Deep Dive: Western Transmutation & Reform' };
    }
    if (id === 'reg-kadizadelis' || id === 'shia-akhbari-usuli' || id === 'mys-wujud-shuhud') {
      return { pillar: 'civilizations', sub: 'gunpowder', label: 'Deep Dive: Gunpowder Empires' };
    }
    if (id === 'mys-wine-poetry' || id === 'pol-caliphate-siyasa' || id === 'theo-mihna-quran' || id === 'mys-antinomian-sharia') {
      return { pillar: 'civilizations', sub: 'middle-world', label: 'Deep Dive: Civilizations & Empires' };
    }
    return null;
  }

  function openControversyById(id) {
    const match = CONTROVERSIES.find(c => c.id === id);
    if (!match) return;
    const filtered = getFilteredControversies();
    if (!filtered.some(c => c.id === id)) {
      state.domain = 'All Domains';
      state.splitType = 'All Split Types';
      state.era = 'All Eras';
      state.geography = 'All Regions';
      state.search = '';
      syncFilterControls();
    }
    state.selectedControversyId = id;
    renderControversies();
  }

  function getFilteredControversies() {
    const q = state.search.trim().toLowerCase();
    const targetDomain = normalizeDomain(state.domain);
    return CONTROVERSIES.filter(c => {
      if (targetDomain !== 'All Domains' && normalizeDomain(c.domain) !== targetDomain) return false;
      if (state.splitType !== 'All Split Types' && c.split_type !== state.splitType) return false;
      if (state.era !== 'All Eras' && !(c.era_tags || []).includes(state.era)) return false;
      if (state.geography !== 'All Regions' && !(c.geo_tags || []).includes(state.geography)) return false;
      if (q) {
        const hay = [
          c.title, c.domain, c.split_type, c.era, c.geography, c.era_catalyst,
          c.core_question, c.summary, c.institutional_stakes, c.trajectory,
          (c.anchor_readings || []).join(' '),
          (c.poles || []).map(p => `${p.label} ${(p.figures || []).join(' ')} ${p.position}`).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort(compareChrono);
  }

  function syncFilterControls() {
    const searchEl = document.getElementById('controversy-search');
    const splitEl = document.getElementById('filter-split');
    const eraEl = document.getElementById('filter-era');
    const geoEl = document.getElementById('filter-geo');
    if (searchEl) searchEl.value = state.search;
    if (splitEl) splitEl.value = state.splitType;
    if (eraEl) eraEl.value = state.era;
    if (geoEl) geoEl.value = state.geography;
    document.querySelectorAll('.domain-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.domain === state.domain);
    });
  }

  function renderControversyFilters() {
    const quickWrap = document.getElementById('quick-jump-chips');
    if (quickWrap) {
      quickWrap.innerHTML = QUICK_JUMPS.map(q =>
        `<button class="quick-chip" data-jump="${esc(q.id)}">${esc(q.label)}</button>`
      ).join('');
      quickWrap.querySelectorAll('.quick-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          openControversyById(btn.dataset.jump);
          const detail = document.getElementById('controversy-detail-pane');
          if (detail && window.innerWidth < 980) detail.scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    const domainRow = document.getElementById('domain-pills-row');
    if (domainRow) {
      domainRow.innerHTML = DOMAINS.map(d =>
        `<button class="domain-pill ${state.domain === d ? 'active' : ''}" data-domain="${esc(d)}">${esc(d)}</button>`
      ).join('');
      domainRow.querySelectorAll('.domain-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          state.domain = btn.dataset.domain;
          syncFilterControls();
          renderControversies();
          const listPane = document.querySelector('.controversies-list-pane');
          if (listPane) listPane.scrollTop = 0;
        });
      });
    }

    const splitSel = document.getElementById('filter-split');
    const eraSel = document.getElementById('filter-era');
    const geoSel = document.getElementById('filter-geo');
    if (splitSel) splitSel.innerHTML = SPLIT_TYPES.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
    if (eraSel) eraSel.innerHTML = ERAS.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
    if (geoSel) geoSel.innerHTML = GEOGRAPHIES.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');

    document.getElementById('controversy-search').addEventListener('input', e => {
      state.search = e.target.value;
      renderControversies();
    });
    splitSel.addEventListener('change', e => { state.splitType = e.target.value; renderControversies(); });
    eraSel.addEventListener('change', e => { state.era = e.target.value; renderControversies(); });
    geoSel.addEventListener('change', e => { state.geography = e.target.value; renderControversies(); });

    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      state.domain = 'All Domains';
      state.splitType = 'All Split Types';
      state.era = 'All Eras';
      state.geography = 'All Regions';
      state.search = '';
      syncFilterControls();
      renderControversies();
    });
  }

  function renderControversies() {
    const filtered = getFilteredControversies();
    const listWrap = document.getElementById('controversies-list');
    const statusEl = document.getElementById('list-status-bar');
    const detailWrap = document.getElementById('controversy-detail-pane');

    if (statusEl) {
      const targetDomain = normalizeDomain(state.domain);
      if (filtered.length === 0) {
        statusEl.textContent = targetDomain === 'All Domains'
          ? 'No matching debates found'
          : `No matching debates in ${state.domain}`;
      } else if (targetDomain !== 'All Domains') {
        const domainTotal = CONTROVERSIES.filter(c => normalizeDomain(c.domain) === targetDomain).length;
        statusEl.textContent = filtered.length === domainTotal
          ? `Showing ${filtered.length} debates in ${state.domain} · Chronological`
          : `Showing ${filtered.length} of ${domainTotal} debates in ${state.domain} · Chronological`;
      } else {
        statusEl.textContent = filtered.length === CONTROVERSIES.length
          ? `Showing all ${filtered.length} scholarly debates · Chronological`
          : `Showing ${filtered.length} of ${CONTROVERSIES.length} scholarly debates · Chronological`;
      }
    }

    if (filtered.length === 0) {
      listWrap.innerHTML = '<div class="empty-state">No debates match your current filters. Try clearing your search or resetting filters.</div>';
      detailWrap.innerHTML = '<div class="empty-state">Select a broader filter combination to explore the atlas.</div>';
      return;
    }

    if (!filtered.some(c => c.id === state.selectedControversyId)) {
      state.selectedControversyId = filtered[0].id;
      if (state.activePillar === 'controversies') {
        history.replaceState(null, '', `#controversies/${state.selectedControversyId}`);
      }
    }

    const activeIdx = filtered.findIndex(c => c.id === state.selectedControversyId);
    const active = filtered[activeIdx];

    listWrap.innerHTML = filtered.map(c => `
      <button class="controversy-item ${c.id === active.id ? 'active' : ''}" data-id="${esc(c.id)}">
        <div class="controversy-item-title">${esc(c.title)}</div>
        <div class="controversy-item-meta">
          ${c.chrono_label ? `<span><strong>${esc(c.chrono_label)}</strong></span><span>&middot;</span>` : ''}
          <span>${esc(c.domain)}</span>
          <span>&middot;</span>
          <span>${esc(c.split_type)}</span>
        </div>
      </button>
    `).join('');

    listWrap.querySelectorAll('.controversy-item').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedControversyId = btn.dataset.id;
        renderControversies();
        if (state.activePillar === 'controversies') {
          history.replaceState(null, '', `#controversies/${state.selectedControversyId}`);
        }
        if (window.innerWidth < 980) {
          detailWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    const polesHtml = (active.poles || []).map(p => `
      <div class="pole-card">
        <h4 class="pole-label">${esc(p.label)}</h4>
        <div class="pole-figures">${esc((p.figures || []).join(' · '))}</div>
        <p class="pole-position">${esc(p.position)}</p>
      </div>
    `).join('');

    const readingsHtml = (active.anchor_readings || []).map(r => `<li>${esc(r)}</li>`).join('');
    const refLink = getRelatedReferenceModule(active);

    detailWrap.innerHTML = `
      <div class="detail-badges">
        <span class="badge-lapis">${esc(active.domain)}</span>
        <span class="badge-crimson">${esc(active.split_type)}</span>
        <span class="badge-gold">${esc(active.era)}</span>
        <span class="badge-teal">${esc(active.geography)}</span>
      </div>
      <h3 class="detail-title">${esc(active.title)}</h3>
      <div class="detail-catalyst"><strong>Historical Catalyst &amp; Context:</strong> ${esc(active.era_catalyst)}</div>

      <div class="core-question-box">
        <div class="core-question-label">Core Epistemological or Institutional Question</div>
        <div class="core-question-text">${esc(active.core_question)}</div>
      </div>

      <p class="detail-summary">${esc(active.summary)}</p>

      <h4 class="poles-section-title">Competing Positions &amp; Scholarly Poles</h4>
      <div class="poles-grid">${polesHtml}</div>

      <div class="stakes-grid">
        <div class="stakes-card">
          <h4>Institutional Stakes</h4>
          <p>${esc(active.institutional_stakes)}</p>
        </div>
        <div class="stakes-card">
          <h4>Historical Trajectory &amp; Modern Afterlife</h4>
          <p>${esc(active.trajectory)}</p>
        </div>
      </div>

      <div class="readings-box">
        <h4>Anchor Secondary Literature</h4>
        <ul class="readings-list">${readingsHtml}</ul>
      </div>

      <div class="detail-footer-nav">
        <div class="crosslink-strip" style="margin-top:0;">
          <button class="jump-link-btn" id="detail-chapter-jump" data-chapter="${esc(active.linked_chapter)}">
            &rarr; Lecture: ${esc(active.linked_label || 'Explore Related Module')}
          </button>
          ${refLink ? `
            <button class="jump-link-btn jump-link-secondary" id="detail-ref-jump" data-pillar="${esc(refLink.pillar)}" data-sub="${esc(refLink.sub)}">
              &rarr; ${esc(refLink.label)}
            </button>
          ` : ''}
        </div>
        <div class="pager-group">
          <button class="pager-btn" id="prev-debate-btn" ${activeIdx <= 0 ? 'disabled' : ''}>&larr; Previous</button>
          <button class="pager-btn" id="next-debate-btn" ${activeIdx >= filtered.length - 1 ? 'disabled' : ''}>Next &rarr;</button>
        </div>
      </div>
    `;

    const jumpBtn = document.getElementById('detail-chapter-jump');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => navigate('lecture', jumpBtn.dataset.chapter));
    }
    const refBtn = document.getElementById('detail-ref-jump');
    if (refBtn) {
      refBtn.addEventListener('click', () => navigate(refBtn.dataset.pillar, refBtn.dataset.sub));
    }
    const prevBtn = document.getElementById('prev-debate-btn');
    if (prevBtn && activeIdx > 0) {
      prevBtn.addEventListener('click', () => {
        state.selectedControversyId = filtered[activeIdx - 1].id;
        renderControversies();
        detailWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    const nextBtn = document.getElementById('next-debate-btn');
    if (nextBtn && activeIdx < filtered.length - 1) {
      nextBtn.addEventListener('click', () => {
        state.selectedControversyId = filtered[activeIdx + 1].id;
        renderControversies();
        detailWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  /* ==================== PRESERVED LECTURE CHAPTER RENDERERS ==================== */
  function renderHero(chapter) {
    return `
      <div class="chapter-hero">
        <h2>${esc(chapter.title)}</h2>
        <div class="chapter-lead">${esc(chapter.subtitle)}</div>
        <div class="chapter-prose">
          ${(chapter.intro || []).map(p => `<p>${esc(p)}</p>`).join('')}
        </div>
      </div>
    `;
  }

  function renderConstellations() {
    const ch = CHAPTERS.constellations;
    const panel = document.getElementById('panel-constellations');
    const activeTriad = ch.triad.find(t => t.id === state.selectedTriad) || ch.triad[0];
    const activeMaxim = ch.maxims.find(m => m.id === state.selectedMaxim) || ch.maxims[0];

    panel.innerHTML = `
      ${renderHero(ch)}
      <h3 class="section-heading">Shahab Ahmed's Revelatory Triad</h3>
      <div class="selector-strip" id="triad-selector">
        ${ch.triad.map(t => `<button class="pill-btn ${t.id === activeTriad.id ? 'active' : ''}" data-triad="${esc(t.id)}">${esc(t.name)}</button>`).join('')}
      </div>
      <div class="feature-detail-box">
        <span class="arabic-tag">${esc(activeTriad.arabic)}</span>
        <h3>${esc(activeTriad.name)}</h3>
        <p style="font-weight:600;color:var(--accent-teal);margin-top:0;">${esc(activeTriad.tagline)}</p>
        <p>${esc(activeTriad.body)}</p>
        <div class="sub-callout"><strong>Historical Expressions:</strong> ${esc(activeTriad.examples)}</div>
      </div>

      <h3 class="section-heading">The Five Universal Legal Maxims (al-Qawa'id al-Fiqhiyya al-Kubra)</h3>
      <div class="selector-strip" id="maxim-selector">
        ${ch.maxims.map(m => `<button class="pill-btn pill-teal ${m.id === activeMaxim.id ? 'active' : ''}" data-maxim="${esc(m.id)}">${esc(m.title)}</button>`).join('')}
      </div>
      <div class="feature-detail-box" style="border-left-color:var(--accent-teal);">
        <span class="arabic-tag">${esc(activeMaxim.arabic)}</span>
        <h3>${esc(activeMaxim.title)}</h3>
        <p>${esc(activeMaxim.summary)}</p>
        <div class="grid-2" style="margin-top:1rem;">
          <div class="sub-callout" style="margin-top:0;"><strong>Classical Juristic Applications:</strong> ${esc(activeMaxim.classical_application)}</div>
          <div class="sub-callout" style="margin-top:0;"><strong>Contemporary Ethical Extensions:</strong> ${esc(activeMaxim.modern_extension)}</div>
        </div>
      </div>
    `;

    panel.querySelectorAll('[data-triad]').forEach(b => b.addEventListener('click', () => {
      state.selectedTriad = b.dataset.triad;
      renderConstellations();
    }));
    panel.querySelectorAll('[data-maxim]').forEach(b => b.addEventListener('click', () => {
      state.selectedMaxim = b.dataset.maxim;
      renderConstellations();
    }));
  }

  function renderBoundary() {
    const ch = CHAPTERS.boundary;
    const panel = document.getElementById('panel-boundary');
    const active = ch.cases.find(c => c.id === state.selectedBoundary) || ch.cases[0];

    panel.innerHTML = `
      ${renderHero(ch)}
      <h3 class="section-heading">Interactive Contested Boundary Cases</h3>
      <div class="selector-strip">
        ${ch.cases.map(c => `<button class="pill-btn pill-crimson ${c.id === active.id ? 'active' : ''}" data-boundary="${esc(c.id)}">${esc(c.title.split(':')[0])}</button>`).join('')}
      </div>
      <div class="feature-detail-box" style="border-left-color:var(--accent-crimson);">
        <div class="detail-badges">
          <span class="badge-lapis">${esc(active.category)}</span>
          <span class="badge-crimson">${esc(active.stance)}</span>
        </div>
        <h3>${esc(active.title)}</h3>
        <p>${esc(active.body)}</p>
        <button class="jump-link-btn" data-open-controversy="${esc(active.linked_controversy)}">&rarr; Read Full Debate in Controversies &amp; Fault Lines</button>
      </div>
    `;

    panel.querySelectorAll('[data-boundary]').forEach(b => b.addEventListener('click', () => {
      state.selectedBoundary = b.dataset.boundary;
      renderBoundary();
    }));
    bindControversyJumps(panel);
  }

  function renderSources() {
    const ch = CHAPTERS.sources;
    const panel = document.getElementById('panel-sources');
    const active = ch.decision_tree.find(d => d.id === state.selectedDecision) || ch.decision_tree[0];

    panel.innerHTML = `
      ${renderHero(ch)}
      <h3 class="section-heading">Prophetic Reality Decision Tree</h3>
      <div class="selector-strip">
        ${ch.decision_tree.map(d => `<button class="pill-btn ${d.id === active.id ? 'active' : ''}" data-decision="${esc(d.id)}">${esc(d.label)}</button>`).join('')}
      </div>
      <div class="feature-detail-box">
        <div class="detail-badges">
          <span class="badge-gold">${esc(active.badge)}</span>
          <span class="badge-teal">${esc(active.verdict)}</span>
        </div>
        <h3>${esc(active.label)}</h3>
        <div class="sub-callout" style="margin-top:0.5rem;margin-bottom:1rem;"><strong>Diagnostic Premise:</strong> ${esc(active.premise)}</div>
        <p>${esc(active.body)}</p>
        <div class="sub-callout"><strong>Scholarly Critique &amp; Limits:</strong> ${esc(active.critique)}</div>
        <div class="crosslink-strip">
          <button class="jump-link-btn" data-open-controversy="${esc(active.linked_controversy)}">&rarr; Explore Methodological Debate</button>
          <button class="jump-link-btn jump-link-secondary" data-nav-pillar="hadith" data-nav-sub="methods">&rarr; Open Full Hadith &amp; Canon Pillar</button>
        </div>
      </div>

      <h3 class="section-heading">Four Pillars of Historical Evidence</h3>
      <div class="grid-2">
        ${ch.source_pillars.map(sp => `
          <div class="card">
            <h4 style="margin:0 0 0.5rem;font-family:var(--font-serif);font-size:1.35rem;">${esc(sp.title)}</h4>
            <p style="margin:0;color:var(--ink-secondary);">${esc(sp.body)}</p>
          </div>
        `).join('')}
      </div>
    `;

    panel.querySelectorAll('[data-decision]').forEach(b => b.addEventListener('click', () => {
      state.selectedDecision = b.dataset.decision;
      renderSources();
    }));
    bindControversyJumps(panel);
    bindPillarJumps(panel);
  }

  function renderArabia() {
    const ch = CHAPTERS.arabia;
    const panel = document.getElementById('panel-arabia');
    panel.innerHTML = `
      ${renderHero(ch)}
      <h3 class="section-heading">Five Structural Transformations of Early Islam</h3>
      ${ch.stages.map(s => `
        <div class="timeline-stage">
          <div class="stage-phase">${esc(s.phase)}</div>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.body)}</p>
        </div>
      `).join('')}
    `;
  }

  function renderSaqifah() {
    const ch = CHAPTERS.saqifah;
    const panel = document.getElementById('panel-saqifah');
    const active = ch.saqifah_matrix.find(s => s.id === state.selectedSaqifah) || ch.saqifah_matrix[0];

    panel.innerHTML = `
      ${renderHero(ch)}
      <h3 class="section-heading">The Saqifah Interpretive Matrix</h3>
      <div class="selector-strip">
        ${ch.saqifah_matrix.map(s => `<button class="pill-btn pill-crimson ${s.id === active.id ? 'active' : ''}" data-saqifah="${esc(s.id)}">${esc(s.title.split('&')[0].trim())}</button>`).join('')}
      </div>
      <div class="feature-detail-box" style="border-left-color:var(--accent-crimson);">
        <span class="badge-crimson">${esc(active.tradition)}</span>
        <h3 style="margin-top:0.5rem;">${esc(active.title)}</h3>
        <div class="sub-callout" style="margin-top:0.5rem;margin-bottom:0.9rem;"><strong>Core Claim:</strong> ${esc(active.core_claim)}</div>
        <p>${esc(active.body)}</p>
        <div class="sub-callout"><strong>Long-Term Institutional Stakes:</strong> ${esc(active.stakes)}</div>
      </div>

      <h3 class="section-heading">The Four Classical Sunni Legal Schools (Madhhabs)</h3>
      <div class="grid-2">
        ${ch.madhhabs.map(m => `
          <div class="card">
            <span class="badge-gold">${esc(m.founder)}</span>
            <h4 style="margin:0.5rem 0 0.45rem;font-family:var(--font-serif);font-size:1.45rem;">${esc(m.name)} School</h4>
            <p style="margin:0 0 0.6rem;color:var(--ink-secondary);"><strong>Methodology:</strong> ${esc(m.method)}</p>
            <p style="margin:0;color:var(--ink-muted);font-size:0.88rem;"><strong>Historical &amp; Modern Reach:</strong> ${esc(m.geography)}</p>
          </div>
        `).join('')}
      </div>

      <h3 class="section-heading">Sunni Theological Constellations (Kalam &amp; Traditionalism)</h3>
      <div class="grid-3">
        ${ch.kalams.map(k => `
          <div class="card">
            <span class="badge-teal">${esc(k.founder)}</span>
            <h4 style="margin:0.5rem 0 0.45rem;font-family:var(--font-serif);font-size:1.35rem;">${esc(k.name)}</h4>
            <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;">${esc(k.summary)}</p>
          </div>
        `).join('')}
      </div>
    `;

    panel.querySelectorAll('[data-saqifah]').forEach(b => b.addEventListener('click', () => {
      state.selectedSaqifah = b.dataset.saqifah;
      renderSaqifah();
    }));
  }

  function renderShia() {
    const ch = CHAPTERS.shia;
    const panel = document.getElementById('panel-shia');
    const active = ch.branches.find(b => b.id === state.selectedShiaBranch) || ch.branches[0];

    panel.innerHTML = `
      ${renderHero(ch)}
      <h3 class="section-heading">Comparative Shi‘i Constellations Explorer</h3>
      <div class="selector-strip">
        ${ch.branches.map(b => `<button class="pill-btn pill-teal ${b.id === active.id ? 'active' : ''}" data-shia="${esc(b.id)}">${esc(b.name)}</button>`).join('')}
      </div>
      <div class="feature-detail-box" style="border-left-color:var(--accent-teal);">
        <span class="badge-teal">${esc(active.share)}</span>
        <h3 style="margin-top:0.5rem;">${esc(active.name)}</h3>
        <div class="grid-3" style="margin-top:1rem;">
          <div class="sub-callout" style="margin-top:0;"><strong>Concept of Imamate:</strong> ${esc(active.imamate)}</div>
          <div class="sub-callout" style="margin-top:0;"><strong>Law &amp; Theology:</strong> ${esc(active.law_theology)}</div>
          <div class="sub-callout" style="margin-top:0;"><strong>Political Horizon:</strong> ${esc(active.political_horizon)}</div>
        </div>
        <button class="jump-link-btn" id="shia-controversies-jump">&rarr; Explore All Intra-Shi‘i Debates in Controversies &amp; Fault Lines</button>
      </div>

      <h3 class="section-heading">Foundational Pillars of Shi‘i Memory &amp; Institution-Building</h3>
      <div class="grid-2">
        ${ch.pillars.map(p => `
          <div class="card">
            <h4 style="margin:0 0 0.5rem;font-family:var(--font-serif);font-size:1.38rem;">${esc(p.title)}</h4>
            <p style="margin:0;color:var(--ink-secondary);">${esc(p.body)}</p>
          </div>
        `).join('')}
      </div>
    `;

    panel.querySelectorAll('[data-shia]').forEach(b => b.addEventListener('click', () => {
      state.selectedShiaBranch = b.dataset.shia;
      renderShia();
    }));
    const jump = document.getElementById('shia-controversies-jump');
    if (jump) {
      jump.addEventListener('click', () => {
        state.domain = "Intra-Shi'i & Sectarian Boundaries";
        state.splitType = 'All Split Types';
        state.era = 'All Eras';
        state.geography = 'All Regions';
        state.search = '';
        syncFilterControls();
        renderControversies();
        navigate('controversies');
      });
    }
  }

  function renderGlobal() {
    const ch = CHAPTERS.global;
    const panel = document.getElementById('panel-global');
    panel.innerHTML = `
      ${renderHero(ch)}
      <h3 class="section-heading">Regional Islamicate Worlds</h3>
      <div class="grid-2">
        ${ch.regions.map(r => `
          <div class="card">
            <span class="badge-gold">${esc(r.scope)}</span>
            <h4 style="margin:0.55rem 0 0.5rem;font-family:var(--font-serif);font-size:1.45rem;">${esc(r.name)}</h4>
            <p style="margin:0;color:var(--ink-secondary);">${esc(r.body)}</p>
            <button class="jump-link-btn" data-open-controversy="${esc(r.linked_controversy)}">&rarr; Explore Key Regional Controversy</button>
          </div>
        `).join('')}
      </div>
    `;
    bindControversyJumps(panel);
  }

  /* ==================== NEW PILLAR HELPERS ==================== */
  function renderModuleHeader(mod) {
    return `
      <div class="chapter-hero">
        <h2>${esc(mod.title)}</h2>
        <div class="chapter-lead">${esc(mod.subtitle)}</div>
        <div class="plain-takeaway">
          <div class="plain-takeaway-label">At a Glance &middot; Accessible Overview</div>
          <p>${esc(mod.takeaway)}</p>
        </div>
        <div class="chapter-prose">
          ${(mod.intro || []).map(p => `<p>${esc(p)}</p>`).join('')}
        </div>
      </div>
    `;
  }

  function renderModuleFooter(mod) {
    return `
      <details class="scholarly-drawer">
        <summary>Historiographical Note &amp; Anchor Sources</summary>
        <div class="scholarly-drawer-body">
          <p style="margin:0 0 0.75rem;">${esc(mod.historiography)}</p>
          <strong>Anchor Volumes:</strong>
          <ul class="readings-list" style="margin-top:0.35rem;">
            ${(mod.sources || []).map(s => `<li>${esc(s)}</li>`).join('')}
          </ul>
        </div>
      </details>

      <h3 class="section-heading">Connected Fault Lines in the Atlas</h3>
      <div class="crosslink-strip">
        ${(mod.crosslinks || []).map(cl => `
          <button class="jump-link-btn" data-open-controversy="${esc(cl.id)}">&rarr; ${esc(cl.label)}</button>
        `).join('')}
      </div>
    `;
  }

  /* ==================== PILLAR 3: CIVILIZATIONS & EMPIRES ==================== */
  function renderCivilizations() {
    const panel = document.getElementById('pillar-civilizations');
    const mod = BOOKS.civilizations.modules[state.activeCivSub];
    if (!panel || !mod) return;

    let bodyHtml = '';
    if (state.activeCivSub === 'middle-world') {
      const active = mod.registers.find(r => r.id === state.selectedRegister) || mod.registers[0];
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.registers_heading)}</h3>
        <div class="selector-strip">
          ${mod.registers.map(r => `<button class="pill-btn ${r.id === active.id ? 'active' : ''}" data-register="${esc(r.id)}">${esc(r.name)}</button>`).join('')}
        </div>
        <div class="feature-detail-box">
          <span class="arabic-tag">${esc(active.arabic)}</span>
          <h3>${esc(active.name)}</h3>
          <p style="font-weight:600;color:var(--accent-teal);margin-top:0;">${esc(active.tagline)}</p>
          <p>${esc(active.body)}</p>
          <div class="sub-callout"><strong>Historical Expressions:</strong> ${esc(active.examples)}</div>
          <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(active.source)}</span></div>
          <button class="jump-link-btn" data-open-controversy="${esc(active.controversy_id)}">&rarr; ${esc(active.controversy_label)}</button>
        </div>
      `;
    } else if (state.activeCivSub === 'middle-periods') {
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.pillars_heading)}</h3>
        <div class="grid-2">
          ${mod.pillars.map(p => `
            <div class="card">
              <span class="badge-teal">${esc(p.badge)}</span>
              <h4 style="margin:0.55rem 0 0.45rem;font-family:var(--font-serif);font-size:1.42rem;">${esc(p.name)}</h4>
              <p style="margin:0 0 0.7rem;color:var(--ink-secondary);">${esc(p.body)}</p>
              <div class="sub-callout" style="margin-top:0;"><strong>Civilizational Impact:</strong> ${esc(p.stakes)}</div>
              <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(p.source)}</span></div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (state.activeCivSub === 'gunpowder') {
      const active = mod.empires.find(e => e.id === state.selectedEmpire) || mod.empires[0];
      bodyHtml = `
        <h3 class="section-heading">Interactive Gunpowder Empires Explorer</h3>
        <div class="selector-strip">
          ${mod.empires.map(e => `<button class="pill-btn pill-teal ${e.id === active.id ? 'active' : ''}" data-empire="${esc(e.id)}">${esc(e.name)}</button>`).join('')}
        </div>
        <div class="feature-detail-box" style="border-left-color:var(--accent-teal);">
          <div class="detail-badges">
            <span class="badge-gold">${esc(active.span)}</span>
            <span class="badge-teal">${esc(active.hodgson_tag)}</span>
          </div>
          <h3>${esc(active.name)}</h3>
          <div class="grid-3" style="margin-top:0.9rem;">
            <div class="sub-callout" style="margin-top:0;"><strong>Governance Model:</strong> ${esc(active.core_model)}</div>
            <div class="sub-callout" style="margin-top:0;"><strong>Religious Settlement:</strong> ${esc(active.religious_policy)}</div>
            <div class="sub-callout" style="margin-top:0;"><strong>Cultural Hallmark:</strong> ${esc(active.cultural_hallmark)}</div>
          </div>
          <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(active.source)}</span></div>
          <button class="jump-link-btn" data-open-controversy="${esc(active.controversy_id)}">&rarr; ${esc(active.controversy_label)}</button>
        </div>

        <h3 class="section-heading">Side-by-Side Imperial Comparison Matrix</h3>
        <div class="matrix-wrap">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>Analytical Axis</th>
                <th>Ottoman Empire</th>
                <th>Safavid Empire</th>
                <th>Mughal Empire</th>
              </tr>
            </thead>
            <tbody>
              ${mod.comparison_rows.map(r => `
                <tr>
                  <td>${esc(r.axis)}</td>
                  <td>${esc(r.ottoman)}</td>
                  <td>${esc(r.safavid)}</td>
                  <td>${esc(r.mughal)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    panel.innerHTML = `${renderModuleHeader(mod)}${bodyHtml}${renderModuleFooter(mod)}`;

    panel.querySelectorAll('[data-register]').forEach(b => b.addEventListener('click', () => {
      state.selectedRegister = b.dataset.register;
      renderCivilizations();
    }));
    panel.querySelectorAll('[data-empire]').forEach(b => b.addEventListener('click', () => {
      state.selectedEmpire = b.dataset.empire;
      renderCivilizations();
    }));
    bindControversyJumps(panel);
  }

  /* ==================== PILLAR 4: HADITH & CANON ==================== */
  function renderHadith() {
    const panel = document.getElementById('pillar-hadith');
    const mod = BOOKS.hadith.modules[state.activeHadithSub];
    if (!panel || !mod) return;

    let bodyHtml = '';
    if (state.activeHadithSub === 'methods') {
      const active = mod.paradigms.find(p => p.id === state.selectedHadithParadigm) || mod.paradigms[0];
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.paradigms_heading)}</h3>
        <div class="selector-strip">
          ${mod.paradigms.map(p => `<button class="pill-btn ${p.id === active.id ? 'active' : ''}" data-hparadigm="${esc(p.id)}">${esc(p.name)}</button>`).join('')}
        </div>
        <div class="feature-detail-box">
          <div class="detail-badges">
            <span class="badge-lapis">${esc(active.badge)}</span>
            <span class="badge-gold">${esc(active.figures)}</span>
          </div>
          <h3>${esc(active.name)}</h3>
          <div class="sub-callout" style="margin-top:0.65rem;"><strong>Core Methodology:</strong> ${esc(active.core_method)}</div>
          <div class="sub-callout"><strong>Epistemic Limits &amp; Critiques:</strong> ${esc(active.blind_spots)}</div>
          <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(active.source)}</span></div>
        </div>

        <h3 class="section-heading">Comparative Epistemology Matrix</h3>
        <div class="matrix-wrap">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>Dimension</th>
                <th>Classical ‘Ulum al-Hadith</th>
                <th>Goldziher–Schacht Skepticism</th>
                <th>Isnad-cum-Matn (ICMA)</th>
              </tr>
            </thead>
            <tbody>
              ${mod.comparison_rows.map(r => `
                <tr>
                  <td>${esc(r.axis)}</td>
                  <td>${esc(r.classical)}</td>
                  <td>${esc(r.western_early)}</td>
                  <td>${esc(r.icma)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (state.activeHadithSub === 'canonization') {
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.stages_heading)}</h3>
        ${mod.stages.map(s => `
          <div class="timeline-stage">
            <div class="stage-phase">${esc(s.phase)}</div>
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.body)}</p>
            <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(s.source)}</span></div>
          </div>
        `).join('')}
      `;
    } else if (state.activeHadithSub === 'traditions-modernity') {
      const active = mod.traditions.find(t => t.id === state.selectedHadithTradition) || mod.traditions[0];
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.traditions_heading)}</h3>
        <div class="selector-strip">
          ${mod.traditions.map(t => `<button class="pill-btn pill-teal ${t.id === active.id ? 'active' : ''}" data-htrad="${esc(t.id)}">${esc(t.name)}</button>`).join('')}
        </div>
        <div class="feature-detail-box" style="border-left-color:var(--accent-teal);">
          <span class="badge-teal">${esc(active.badge)}</span>
          <h3 style="margin-top:0.45rem;">${esc(active.name)}</h3>
          <p>${esc(active.body)}</p>
          <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(active.source)}</span></div>
        </div>

        <h3 class="section-heading">${esc(mod.modern_heading)}</h3>
        <div class="grid-3">
          ${mod.modern_arenas.map(a => `
            <div class="card">
              <span class="badge-crimson">${esc(a.badge)}</span>
              <h4 style="margin:0.5rem 0 0.45rem;font-family:var(--font-serif);font-size:1.35rem;">${esc(a.title)}</h4>
              <p style="margin:0;color:var(--ink-secondary);font-size:0.91rem;">${esc(a.body)}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    panel.innerHTML = `${renderModuleHeader(mod)}${bodyHtml}${renderModuleFooter(mod)}`;

    panel.querySelectorAll('[data-hparadigm]').forEach(b => b.addEventListener('click', () => {
      state.selectedHadithParadigm = b.dataset.hparadigm;
      renderHadith();
    }));
    panel.querySelectorAll('[data-htrad]').forEach(b => b.addEventListener('click', () => {
      state.selectedHadithTradition = b.dataset.htrad;
      renderHadith();
    }));
    bindControversyJumps(panel);
  }

  /* ==================== PILLAR 5: MODERNITY, REFORM & SALAFISM ==================== */
  function renderModernity() {
    const panel = document.getElementById('pillar-modernity');
    const mod = BOOKS.modernity.modules[state.activeModSub];
    if (!panel || !mod) return;

    let bodyHtml = '';
    if (state.activeModSub === 'transmutation') {
      const active = mod.currents.find(c => c.id === state.selectedModernCurrent) || mod.currents[0];
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.currents_heading)}</h3>
        <div class="selector-strip">
          ${mod.currents.map(c => `<button class="pill-btn pill-crimson ${c.id === active.id ? 'active' : ''}" data-mcurrent="${esc(c.id)}">${esc(c.name.split('(')[0].trim())}</button>`).join('')}
        </div>
        <div class="feature-detail-box" style="border-left-color:var(--accent-crimson);">
          <span class="badge-crimson">${esc(active.figure)}</span>
          <h3 style="margin-top:0.45rem;">${esc(active.name)}</h3>
          <div class="grid-2" style="margin-top:0.9rem;">
            <div class="sub-callout" style="margin-top:0;"><strong>Diagnosis of Crisis:</strong> ${esc(active.diagnosis)}</div>
            <div class="sub-callout" style="margin-top:0;"><strong>Program for Renewal:</strong> ${esc(active.prescription)}</div>
          </div>
          <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(active.source)}</span></div>
        </div>

        <h3 class="section-heading">${esc(mod.regional_heading)}</h3>
        <div class="grid-2">
          ${mod.regions.map(r => `
            <div class="card">
              <h4 style="margin:0 0 0.45rem;font-family:var(--font-serif);font-size:1.38rem;">${esc(r.name)}</h4>
              <p style="margin:0;color:var(--ink-secondary);">${esc(r.body)}</p>
            </div>
          `).join('')}
        </div>
      `;
    } else if (state.activeModSub === 'salafism-history') {
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.timeline_heading)}</h3>
        ${mod.timeline.map(t => `
          <div class="timeline-stage">
            <div class="stage-phase">${esc(t.phase)}</div>
            <h3>${esc(t.title)}</h3>
            <p>${esc(t.body)}</p>
            <div class="source-citation-bar"><span class="badge-gold">Source</span> <span>${esc(t.source)}</span></div>
          </div>
        `).join('')}
      `;
    } else if (state.activeModSub === 'salafism-typology') {
      bodyHtml = `
        <h3 class="section-heading">${esc(mod.pillars_heading)}</h3>
        <div class="grid-2">
          ${mod.doctrinal_pillars.map(p => `
            <div class="card">
              <span class="arabic-tag">${esc(p.arabic)}</span>
              <h4 style="margin:0 0 0.45rem;font-family:var(--font-serif);font-size:1.38rem;">${esc(p.term)}</h4>
              <p style="margin:0;color:var(--ink-secondary);">${esc(p.body)}</p>
            </div>
          `).join('')}
        </div>

        <h3 class="section-heading">${esc(mod.typology_heading)}</h3>
        <div class="matrix-wrap">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>Analytical Model</th>
                <th>Framework &amp; Variables</th>
                <th>Scholarly Assessment (Qadhi)</th>
              </tr>
            </thead>
            <tbody>
              ${mod.typology_rows.map(r => `
                <tr>
                  <td>${esc(r.axis)}</td>
                  <td>${esc(r.limit)}</td>
                  <td>${esc(r.qadhi_upgrade)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <h3 class="section-heading">${esc(mod.strands_heading)}</h3>
        <div class="grid-3">
          ${mod.strands.map(s => `
            <div class="card">
              <span class="badge-lapis">${esc(s.badge)}</span>
              <h4 style="margin:0.5rem 0 0.45rem;font-family:var(--font-serif);font-size:1.35rem;">${esc(s.name)}</h4>
              <p style="margin:0;color:var(--ink-secondary);font-size:0.91rem;">${esc(s.body)}</p>
              <button class="jump-link-btn" data-open-controversy="${esc(s.controversy_id)}">&rarr; ${esc(s.controversy_label)}</button>
            </div>
          `).join('')}
        </div>
      `;
    }

    panel.innerHTML = `${renderModuleHeader(mod)}${bodyHtml}${renderModuleFooter(mod)}`;

    panel.querySelectorAll('[data-mcurrent]').forEach(b => b.addEventListener('click', () => {
      state.selectedModernCurrent = b.dataset.mcurrent;
      renderModernity();
    }));
    bindControversyJumps(panel);
  }

  /* ==================== JUMP BINDERS ==================== */
  function bindControversyJumps(container) {
    container.querySelectorAll('[data-open-controversy]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate('controversies', btn.dataset.openControversy);
      });
    });
  }

  function bindPillarJumps(container) {
    container.querySelectorAll('[data-nav-pillar]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate(btn.dataset.navPillar, btn.dataset.navSub || null);
      });
    });
  }

  /* ==================== GLOSSARY & BIBLIOGRAPHY MODAL ==================== */
  function renderGlossary(query) {
    const list = document.getElementById('glossary-list');
    if (!list) return;
    const q = (query || '').trim().toLowerCase();
    const items = (BOOKS.glossary || []).filter(g => {
      if (!q) return true;
      return (g.term + ' ' + g.source + ' ' + g.definition).toLowerCase().includes(q);
    });

    if (!items.length) {
      list.innerHTML = '<div class="empty-state">No glossary terms match your search.</div>';
      return;
    }

    list.innerHTML = items.map(g => `
      <div class="glossary-card">
        <span class="badge-gold">${esc(g.source)}</span>
        <h4 style="margin-top:0.35rem;">${esc(g.term)}</h4>
        <p>${esc(g.definition)}</p>
      </div>
    `).join('');
  }

  function renderBibliography() {
    const list = document.getElementById('bibliography-list');
    if (!list) return;
    list.innerHTML = (BOOKS.bibliography || []).map(b => `
      <div class="bib-card">
        <span class="badge-teal">${esc(b.modules)}</span>
        <h4>${esc(b.title)}</h4>
        <div style="font-size:0.84rem;font-weight:600;color:var(--accent-gold);margin-bottom:0.35rem;">${esc(b.author)} &middot; ${esc(b.pub)}</div>
        <p>${esc(b.role)}</p>
      </div>
    `).join('');
  }

  function bindGlossaryModal() {
    const modal = document.getElementById('glossary-modal');
    const openBtn = document.getElementById('open-glossary-btn');
    const closeBtn = document.getElementById('close-glossary-btn');
    const tabGloss = document.getElementById('modal-tab-glossary');
    const tabBib = document.getElementById('modal-tab-bib');
    const viewGloss = document.getElementById('modal-glossary-view');
    const viewBib = document.getElementById('modal-bib-view');
    const searchInput = document.getElementById('glossary-search');

    if (!modal || !openBtn) return;

    const closeModal = () => { modal.hidden = true; };
    openBtn.addEventListener('click', () => {
      modal.hidden = false;
      renderGlossary(searchInput ? searchInput.value : '');
      renderBibliography();
    });
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

    tabGloss.addEventListener('click', () => {
      tabGloss.classList.add('active');
      tabBib.classList.remove('active');
      viewGloss.hidden = false;
      viewBib.hidden = true;
    });
    tabBib.addEventListener('click', () => {
      tabBib.classList.add('active');
      tabGloss.classList.remove('active');
      viewBib.hidden = false;
      viewGloss.hidden = true;
    });

    if (searchInput) {
      searchInput.addEventListener('input', e => renderGlossary(e.target.value));
    }
  }

  /* ==================== EXPORTS (JSON & CSV) ==================== */
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function bindExports() {
    document.getElementById('export-json-btn').addEventListener('click', () => {
      const fullPayload = {
        atlas: 'The Constellations of Islam',
        exported_at: new Date().toISOString(),
        controversies_count: CONTROVERSIES.length,
        controversies: CONTROVERSIES,
        reference_pillars: {
          civilizations: BOOKS.civilizations,
          hadith: BOOKS.hadith,
          modernity_salafism: BOOKS.modernity
        },
        glossary: BOOKS.glossary,
        bibliography: BOOKS.bibliography
      };
      downloadFile('constellations-of-islam-full-atlas.json', JSON.stringify(fullPayload, null, 2), 'application/json');
    });

    document.getElementById('export-csv-btn').addEventListener('click', () => {
      const headers = ['id', 'title', 'domain', 'split_type', 'era', 'geography', 'era_catalyst', 'core_question', 'summary', 'poles', 'institutional_stakes', 'trajectory', 'anchor_readings'];
      const escCsv = v => `"${String(v || '').replace(/"/g, '""')}"`;
      const rows = [headers.join(',')];
      CONTROVERSIES.forEach(c => {
        const poles = (c.poles || []).map(p => `${p.label} (${(p.figures || []).join(', ')}): ${p.position}`).join(' || ');
        rows.push([
          c.id, c.title, c.domain, c.split_type, c.era, c.geography,
          c.era_catalyst, c.core_question, c.summary, poles,
          c.institutional_stakes, c.trajectory, (c.anchor_readings || []).join(' ; ')
        ].map(escCsv).join(','));
      });
      downloadFile('constellations-of-islam-controversies.csv', '\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8;');
    });
  }

  /* ==================== INIT ==================== */
  window.AtlasNavigate = navigate;
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.pillar));
    });

    renderConstellations();
    renderBoundary();
    renderSources();
    renderArabia();
    renderSaqifah();
    renderShia();
    renderGlobal();
    renderControversyFilters();
    renderControversies();
    renderCivilizations();
    renderHadith();
    renderModernity();
    bindGlossaryModal();
    bindExports();
    parseHash();

    window.addEventListener('hashchange', parseHash);
  });
})();
