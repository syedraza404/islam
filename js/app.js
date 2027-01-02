/* The Constellations of Islam — Upgraded Two-Tier Interactive Scholarly Atlas */
(function () {
  'use strict';

  const CHAPTERS = window.CHAPTERS_DATA || {};
  const BOOKS = window.BOOKS_DATA || {};
  if(window.ATLAS_GLOSSARY) BOOKS.glossary=window.ATLAS_GLOSSARY;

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
    activeHadithSub: 'origins',
    activeLawSub: 'formation',
    activeTradition: '',
    activeAuthorityTopic: '',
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
    if (pillar === 'hadith' || pillar === 'law') return window.AtlasAuthority.subnav[pillar];
    if (pillar === 'modernity') return (BOOKS.modernity && BOOKS.modernity.subtabs) || [];
    return [];
  }

  function getActiveSubForPillar(pillar) {
    if (pillar === 'lecture') return state.activeLecture;
    if (pillar === 'civilizations') return state.activeCivSub;
    if (pillar === 'hadith') return state.activeHadithSub;
    if (pillar === 'law') return state.activeLawSub;
    if (pillar === 'traditions') return state.activeTradition;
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

    const validPillars = ['network', 'traditions', 'lecture', 'law', 'controversies', 'civilizations', 'hadith', 'modernity', 'glossary'];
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
    } else if (pillar === 'traditions') {
      state.activeTradition = window.ATLAS_AUTHORITY_DATA.nodes.some(n=>n.id===subId) ? subId : '';
    } else if (pillar === 'law' || pillar === 'hadith') {
      if(pillar==='hadith' && subId==='traditions-modernity')subId='modern-reappraisals';
      const valid = window.AtlasAuthority.subnav[pillar].map(s=>s.id);
      const field=pillar==='law'?'activeLawSub':'activeHadithSub';
      if(subId && valid.includes(subId))state[field]=subId;
      const selected=window.ATLAS_AUTHORITY_DATA.modules[pillar].find(m=>m.id===state[field]);
      state.activeAuthorityTopic=selected?.topics.some(t=>t.id===options.topic)?options.topic:'';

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
    } else if (pillar === 'traditions') {
      window.AtlasAuthority.renderTraditions(document.getElementById('pillar-traditions'),state.activeTradition);
    } else if (pillar === 'law') {
      window.AtlasAuthority.renderModule(document.getElementById('pillar-law'),'law',state.activeLawSub,state.activeAuthorityTopic);
    } else if (pillar === 'hadith') {
      renderHadith();
    } else if (pillar === 'modernity') {
      renderModernity();
    } else if (pillar === 'glossary') {
      window.AtlasGlossary.mount(document.getElementById('pillar-glossary'));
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
        if((pillar==='law'||pillar==='hadith') && state.activeAuthorityTopic)hash += '/'+state.activeAuthorityTopic;
      }
      if (hash === '') {
        if (window.location.hash) {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } else if (window.location.hash !== hash) {
        if(options.pushHistory)history.pushState(null, '', hash);else history.replaceState(null, '', hash);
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
      navigate(first, second, { skipScroll: true, topic: parts[2] || '' });
    }
  }

  /* ==================== CONTROVERSIES ENGINE ==================== */
  function normalizeDomain(d) {
    return String(d || '').replace(/[\u2018\u2019]/g, "'").trim();
  }

  function getRelatedReferenceModule(c) {
    const id = c.id || '';
    const dom = normalizeDomain(c.domain);
    if(dom === 'Law, Madhhab & Applied Ethics' && !id.includes('salafi'))return {pillar:'law',sub:'reasoning',label:'Deep Dive: Law & Jurisprudence'};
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
  /* ==================== INTERACTIVE REFERENCE PILLARS ==================== */
  // State is local to these nine modules. Changing an explorer does not rerender
  // the main navigation or any other pillar, and selections persist when revisited.
  const referenceSelections = Object.create(null);

  function referenceViewConfig(id, mod) {
    const paragraph = value => value ? [value] : [];
    const field = (label, value) => ({ label, value });
    const link = item => item.controversy_id ? [{id:item.controversy_id,label:item.controversy_label}] : [];
    const badge = (text, style) => ({text,style:style || 'teal'});
    const list = (key, label, heading, items, compare) => ({key,label,heading,items,compare:!!compare});
    const topicLabels = {
      'middle-world':['Medina & the Umayyads','Abbasid revolution','Law & authority','Knowledge & society'],
      'middle-periods':['Regional sovereignties','War & recovery','Africa & the Maghreb','Asia & Indian Ocean','Intellectual life'],
      'gunpowder':['Imperial government','Confessional politics','Art & commerce','18th-century change'],
      'methods':['Early transmission','Verification','Hadith & legal judgment','Historical dating','Standards of evidence'],
      'canonization':['The two Sahihs','Making a canon','Other Sunni collections','Commentary & ritual'],
      'traditions-modernity':['Imami hadith','Akhbari & Usuli debates','Zaydi, Ismaili & Ibadi','Women & scholarship'],
      'transmutation':['Early renewal','Colonialism & states','Education & print','National sovereignty','Postcolonial movements'],
      'salafism-history':['The term & its genealogy','Medieval antecedents','Najd & Saudi state','Yemen, India & Arab reform','Global institutions'],
      'salafism-typology':['Theology','Jurisprudence & devotion','Politics & states','Militant rupture','Local & post-Salafi currents']
    };
    const history = (label, heading) => list('history',label,heading,[
      {id:'overview',label:'Overview',title:mod.title,paragraphs:mod.intro || []},
      ...(mod.narrative || []).map((section,i) => ({
        id:'topic-'+i,label:(topicLabels[id] || [])[i] || section.title,title:section.title,paragraphs:section.paragraphs || []
      })),
      {id:'interpretation',label:'Historical perspectives',title:'Historical perspectives & interpretive questions',paragraphs:paragraph(mod.historiography)}
    ],false);
    const timeline = (key,label,heading,items,labels) => ({
      ...list(key,label,heading,items.map((s,i)=>({
        id:'stage-'+i,label:labels[i] || s.title,title:s.title,date:s.phase.replace(/^(Stage\s+\d+|\d+)\s*·\s*/,''),paragraphs:paragraph(s.body)
      })),false),timeline:true
    });
    const matrix = (key,label,heading,rows,columns) => ({
      key,label,heading,type:'matrix',columns,rows
    });
    const collections = {
      'middle-world': () => [
        history('Historical trajectory','Explore the early Islamic world'),
        list('registers','Intellectual worlds',mod.registers_heading,mod.registers.map(r=>({
          id:r.id,label:r.name,title:r.name,badges:[badge(r.arabic,'gold')],lead:r.tagline,
          paragraphs:paragraph(r.body),fields:[field('Historical expressions',r.examples)],links:link(r)
        })),true)
      ],
      'middle-periods': () => [
        history('Historical trajectory','Explore the middle periods'),
        list('institutions','Institutions & networks',mod.pillars_heading,mod.pillars.map(p=>({
          id:p.id,label:p.name,title:p.name,badges:[badge(p.badge)],paragraphs:paragraph(p.body),
          fields:[field('Civilizational impact',p.stakes)]
        })),true)
      ],
      'gunpowder': () => [
        list('empires','Explore the empires','Explore the three empires',mod.empires.map(e=>({
          id:e.id,label:({ottoman:'Ottoman Empire',safavid:'Safavid Empire',mughal:'Mughal Empire'})[e.id] || e.name,
          title:e.name,badges:[badge(e.span,'gold'),badge(e.hodgson_tag)],
          fields:[field('Governance model',e.core_model),field('Religious settlement',e.religious_policy),field('Cultural life',e.cultural_hallmark)],links:link(e)
        })),true),
        matrix('imperial-matrix','Compare imperial systems','Compare the empires by dimension',mod.comparison_rows,[
          {key:'ottoman',label:'Ottoman Empire'},{key:'safavid',label:'Safavid Empire'},{key:'mughal',label:'Mughal Empire'}
        ]),
        history('Shared history','Explore the wider early-modern world')
      ],
      'methods': () => [
        list('paradigms','Methodological paradigms',mod.paradigms_heading,mod.paradigms.map(p=>({
          id:p.id,label:p.name,title:p.name,badges:[badge(p.badge,'lapis'),badge(p.figures,'gold')],
          fields:[field('Core methodology',p.core_method),field('Epistemic limits & critiques',p.blind_spots)]
        })),true),
        matrix('epistemology','Compare methodologies','Compare methodological approaches',mod.comparison_rows.map((r,i)=>({...r,memory:["How do reports acquire social meaning and authority?","Commentaries, biography, sermons, devotional practice and reception","Oral performance, written texts and the communities that transmit them","Meaning and use do not independently establish historical attribution or obligation"][i]})),[
          {key:'classical',label:'Classical ‘Ulum al-Hadith'},{key:'western_early',label:'Goldziher–Schacht skepticism'},{key:'icma',label:'Isnad-cum-matn analysis'},{key:'memory',label:'Memory, genre & reception'}
        ]),
        history('Foundations & transmission','Explore the history and practice of hadith')
      ],
      'canonization': () => [
        timeline('canon-timeline','Canonization timeline',mod.stages_heading,mod.stages,
          ['Compilation','Transmission networks','Common ground','Canonical culture','Modern reassessment']),
        history('Texts & authority','Explore the formation of the Sunni hadith canon')
      ],
      'traditions-modernity': () => [
        list('traditions','Religious traditions',mod.traditions_heading,mod.traditions.map(t=>({
          id:t.id,label:t.name,title:t.name,badges:[badge(t.badge)],paragraphs:paragraph(t.body)
        })),true),
        list('modern-arenas','Modern reappraisals',mod.modern_heading,mod.modern_arenas.map((t,i)=>({
          id:'arena-'+i,label:t.title,title:t.title,badges:[badge(t.badge,'crimson')],paragraphs:paragraph(t.body)
        })),true),
        history('Histories & debates','Explore distinct traditions of transmission')
      ],
      'transmutation': () => [
        list('currents','Reform movements',mod.currents_heading,mod.currents.map(c=>({
          id:c.id,label:c.name,title:c.name,badges:[badge(c.figure,'crimson')],
          fields:[field('Diagnosis of crisis',c.diagnosis),field('Program for renewal',c.prescription)]
        })),true),
        list('regions','Regional trajectories',mod.regional_heading,mod.regions.map((r,i)=>({
          id:'region-'+i,label:r.name,title:r.name,paragraphs:paragraph(r.body)
        })),true),
        history('Historical transformations','Explore modernity, empire and reform')
      ],
      'salafism-history': () => [
        timeline('salafi-timeline','Historical timeline',mod.timeline_heading,mod.timeline,
          ['Early traditionalism','Hanbali flourishing','Sunni theology','Ibn Taymiyya','Early-modern reform','Najd & Ahl-i Hadith','Print & reform','Globalization']),
        history('Genealogy & debates','Explore competing histories of Salafism')
      ],
      'salafism-typology': () => [
        list('doctrines','Doctrine & methodology',mod.pillars_heading,mod.doctrinal_pillars.map((p,i)=>({
          id:'doctrine-'+i,label:p.term,title:p.term,badges:[badge(p.arabic,'gold')],paragraphs:paragraph(p.body)
        })),true),
        matrix('dimensions','Dimensions of variation',mod.typology_heading,mod.typology_rows,[
          {key:'limit',label:'Framework & variables'},{key:'qadhi_upgrade',label:'Interpretive significance'}
        ]),
        list('strands','Contemporary currents',mod.strands_heading,mod.strands.map(s=>({
          id:s.id,label:s.name,title:s.name,badges:[badge(s.badge,'lapis')],paragraphs:paragraph(s.body),links:link(s)
        })),true),
        history('Theology & political life','Explore the contested boundaries of Salafi identity')
      ]
    };
    return collections[id] ? collections[id]() : [history('Historical context','Explore the historical context')];
  }

  function renderReferenceHeader(mod) {
    return '<div class="chapter-hero ref-chapter-hero">' +
      '<h2>'+esc(mod.title)+'</h2>' +
      '<div class="chapter-lead">'+esc(mod.subtitle)+'</div>' +
      '<div class="ref-takeaway"><p>'+esc(mod.takeaway)+'</p></div>' +
      '</div>';
  }

  function referenceDetail(item, accent, comparison) {
    if (!item) return '';
    const badges = (item.badges || []).filter(b=>b.text).map(b=>'<span class="badge-'+esc(b.style)+'">'+esc(b.text)+'</span>').join('');
    return '<article class="feature-detail-box ref-detail'+(comparison?' ref-compare-card':'')+'" style="--ref-accent:'+accent+'">' +
      (item.date ? '<div class="ref-date">'+esc(item.date)+'</div>' : '') +
      (badges ? '<div class="detail-badges">'+badges+'</div>' : '') +
      '<h3>'+esc(item.title)+'</h3>' +
      (item.lead ? '<p class="ref-detail-lead">'+esc(item.lead)+'</p>' : '') +
      (item.paragraphs || []).map(p=>'<p class="ref-copy">'+esc(p)+'</p>').join('') +
      (item.fields || []).filter(f=>f.value).map(f=>'<div class="sub-callout ref-field"><strong>'+esc(f.label)+':</strong> '+esc(f.value)+'</div>').join('') +
      (window.AtlasPeople ? window.AtlasPeople.chips([item.title,item.lead,...(item.paragraphs||[]),...(item.fields||[]).map(f=>f.value),...(item.badges||[]).map(b=>b.text)].filter(Boolean).join(' ')) : '') +
      (item.links || []).map(l=>'<button class="jump-link-btn" data-open-controversy="'+esc(l.id)+'">↗ '+esc(l.label)+'</button>').join('') +
      '</article>';
  }

  function referenceFooter(mod) {
    return '<div class="ref-footer">' +
      '<h3 class="section-heading">Connected Fault Lines in the Atlas</h3>' +
      '<div class="crosslink-strip">'+(mod.crosslinks || []).map(cl=>
        '<button class="jump-link-btn" data-open-controversy="'+esc(cl.id)+'">↗ '+esc(cl.label)+'</button>'
      ).join('')+'</div>' +
      '<details class="ref-readings"><summary>Sources &amp; Further Reading <span class="ref-source-count">'+(mod.sources || []).length+' references</span></summary>' +
      '<ul class="readings-list">'+(mod.sources || []).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></details></div>';
  }

  function renderReferenceModule(panel, id, mod, color) {
    if (!panel || !mod) return;
    const views = referenceViewConfig(id,mod);
    const accent = 'var(--accent-'+color+')';
    const selection = referenceSelections[id] || (referenceSelections[id]={view:views[0].key,views:Object.create(null)});
    if (!views.some(v=>v.key===selection.view)) selection.view=views[0].key;
    const activeView = () => views.find(v=>v.key===selection.view) || views[0];
    const viewState = view => selection.views[view.key] || (selection.views[view.key]={index:0,compare:false,left:0,right:1,all:false});
    const num = (value,min,max) => Math.max(min,Math.min(max,Number.isFinite(Number(value))?Number(value):min));
    panel.innerHTML = '<div class="reference-explorer" style="--ref-accent:'+accent+'">' +
      renderReferenceHeader(mod) +
      '<div class="ref-view-nav" role="group" aria-label="Explore by perspective">'+views.map(v=>
        '<button type="button" class="ref-view-tab'+(v.key===selection.view?' active':'')+'" data-ref-view="'+esc(v.key)+'" aria-pressed="'+String(v.key===selection.view)+'">'+esc(v.label)+'</button>'
      ).join('')+'</div>' +
      '<div class="ref-view-content"></div>' +
      referenceFooter(mod)+'</div>';

    const content = panel.querySelector('.ref-view-content');
    function setFocus(action,value) {
      if (!action) return;
      const controls = content.querySelectorAll('[data-ref-action]');
      const next = Array.from(controls).find(el=>el.dataset.refAction===action && (value===undefined || String(el.dataset.refValue)===String(value) || el.tagName==='SELECT'));
      if(next) next.focus({preventScroll:true});
    }
    function button(label,action,value,active,extraClass) {
      return '<button type="button" class="'+(extraClass || 'pill-btn ref-pill')+(active?' active':'')+'" data-ref-action="'+esc(action)+'" data-ref-value="'+esc(String(value))+'" aria-pressed="'+String(!!active)+'">'+label+'</button>';
    }
    function choiceSelect(items,current,action,label) {
      return '<label class="ref-compare-choice"><span>'+esc(label)+'</span><select data-ref-action="'+action+'">'+items.map((item,i)=>
        '<option value="'+i+'"'+(i===current?' selected':'')+'>'+esc(item.label)+'</option>'
      ).join('')+'</select></label>';
    }
    function renderMatrix(view,vs) {
      vs.index=num(vs.index,0,view.rows.length-1);
      const row=view.rows[vs.index];
      return '<div class="ref-section-head"><h3 class="section-heading">'+esc(view.heading)+'</h3>'+
        button(vs.all?'Show selected dimension':'Show full matrix','matrix-all','toggle',vs.all,'ref-mode-btn')+'</div>'+
        (vs.all ? '<div class="matrix-wrap"><table class="matrix-table"><thead><tr><th>Dimension</th>'+view.columns.map(c=>'<th>'+esc(c.label)+'</th>').join('')+
          '</tr></thead><tbody>'+view.rows.map(r=>'<tr><td>'+esc(r.axis)+'</td>'+view.columns.map(c=>'<td>'+esc(r[c.key])+'</td>').join('')+'</tr>').join('')+
          '</tbody></table></div>' :
          '<div class="selector-strip ref-options" role="group" aria-label="Choose comparison dimension">'+view.rows.map((r,i)=>button(esc(r.axis),'item',i,i===vs.index)).join('')+'</div>'+
          '<article class="feature-detail-box ref-detail"><h3>'+esc(row.axis)+'</h3><div class="ref-matrix-grid">'+view.columns.map(c=>
            '<section class="sub-callout ref-matrix-cell"><h4>'+esc(c.label)+'</h4><p>'+esc(row[c.key])+'</p></section>'
          ).join('')+'</div></article>');
    }
    function renderCollection(view,vs) {
      const items=view.items;
      vs.index=num(vs.index,0,items.length-1);
      vs.left=num(vs.left,0,items.length-1);
      vs.right=num(vs.right,0,items.length-1);
      const allowCompare=view.compare&&items.length>1;
      let html='<div class="ref-section-head"><h3 class="section-heading">'+esc(view.heading)+'</h3>';
      if(allowCompare) html+=button(vs.compare?'Single view':'Compare two','compare','toggle',vs.compare,'ref-mode-btn');
      html+='</div>';
      if(vs.compare && allowCompare) {
        return html+'<div class="ref-compare-grid">'+
          '<div class="ref-compare-side">'+choiceSelect(items,vs.left,'left','First item')+referenceDetail(items[vs.left],accent,true)+'</div>'+
          '<div class="ref-compare-side">'+choiceSelect(items,vs.right,'right','Second item')+referenceDetail(items[vs.right],accent,true)+'</div></div>';
      }
      if(view.timeline) {
        html+='<div class="ref-timeline" role="group" aria-label="Choose historical phase">'+items.map((item,i)=>
          button('<span class="ref-timeline-date">'+esc(item.date)+'</span><span class="ref-timeline-label">'+esc(item.label)+'</span>','item',i,i===vs.index,'ref-time-btn')
        ).join('')+'</div>';
      } else {
        html+='<div class="selector-strip ref-options" role="group" aria-label="Choose topic">'+items.map((item,i)=>button(esc(item.label),'item',i,i===vs.index)).join('')+'</div>';
      }
      html+=referenceDetail(items[vs.index],accent,false);
      if(view.timeline) html+='<div class="ref-step-nav"><button type="button" class="ref-step-btn" data-ref-action="previous" '+(vs.index===0?'disabled':'')+'>← Previous phase</button><span>Phase '+(vs.index+1)+' of '+items.length+'</span><button type="button" class="ref-step-btn" data-ref-action="next" '+(vs.index===items.length-1?'disabled':'')+'>Next phase →</button></div>';
      return html;
    }
    function paint(action,value) {
      const view=activeView(),vs=viewState(view);
      content.innerHTML=view.type==='matrix'?renderMatrix(view,vs):renderCollection(view,vs);
      bindControversyJumps(content);
      setFocus(action,value);
    }
    panel.querySelectorAll('[data-ref-view]').forEach(btn=>btn.addEventListener('click',()=>{
      selection.view=btn.dataset.refView;
      panel.querySelectorAll('[data-ref-view]').forEach(b=>{
        const selected=b.dataset.refView===selection.view;
        b.classList.toggle('active',selected);
        b.setAttribute('aria-pressed',String(selected));
      });
      paint();
    }));
    content.addEventListener('click',event=>{
      const button=event.target.closest('button[data-ref-action]');
      if(!button||button.disabled) return;
      const view=activeView(),vs=viewState(view);
      const action=button.dataset.refAction,value=button.dataset.refValue;
      if(action==='item')vs.index=Number(value);
      else if(action==='compare'){
        vs.compare=!vs.compare;
        if(vs.compare){vs.left=vs.index;vs.right=(vs.index+1)%view.items.length;}
        else vs.index=vs.left;
      } else if(action==='matrix-all')vs.all=!vs.all;
      else if(action==='previous'||action==='next'){
        vs.index+=action==='next'?1:-1;
        paint('item',vs.index);return;
      } else return;
      paint(action,value);
    });
    content.addEventListener('change',event=>{
      const control=event.target;
      if(control.tagName!=='SELECT'||!['left','right'].includes(control.dataset.refAction))return;
      const vs=viewState(activeView()),action=control.dataset.refAction;
      const other=action==='left'?'right':'left';
      const previous=vs[action];
      vs[action]=Number(control.value);
      if(vs[action]===vs[other])vs[other]=previous;
      paint(action);
    });
    bindControversyJumps(panel.querySelector('.ref-footer'));
    paint();
  }

  function renderCivilizations() {
    renderReferenceModule(document.getElementById('pillar-civilizations'),state.activeCivSub,BOOKS.civilizations.modules[state.activeCivSub],'teal');
  }
  function renderHadith() {
    const panel=document.getElementById('pillar-hadith');
    if(state.activeHadithSub==='methods'){
      panel.onclick=null;panel.onchange=null;panel.oninput=null;
      renderReferenceModule(panel,'methods',BOOKS.hadith.modules.methods,'gold');
    }else{
      window.AtlasAuthority.renderModule(panel,'hadith',state.activeHadithSub,state.activeAuthorityTopic);
    }
  }
  function renderModernity() {
    renderReferenceModule(document.getElementById('pillar-modernity'),state.activeModSub,BOOKS.modernity.modules[state.activeModSub],'crimson');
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
  function renderGlossary() {
    window.AtlasGlossary.mount(document.getElementById('modal-glossary-view'),true);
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

    if (!modal || !openBtn) return;

    const closeModal = () => { modal.hidden = true; };
    openBtn.addEventListener('click', () => {
      modal.hidden = false;
      renderGlossary();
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
          modernity_salafism: BOOKS.modernity,
          authority_explorers: window.ATLAS_AUTHORITY_DATA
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
    document.getElementById('glossary-tab-count').textContent=window.AtlasGlossary.count+' Terms';
    bindGlossaryModal();
    bindExports();
    parseHash();

    window.addEventListener('hashchange', parseHash);
  });
})();
