/* The Constellations of Islam — Interactive Intellectual Network & ID Profile Card Engine */
(function () {
  'use strict';

  const PERIOD_RANGES = ['theological', '7-8', '9-10', '11-12', '13-15', '16-18', '19-20', '21'];
  const THEOLOGICAL_ERAS = {
    '-6': 'Theological · Revelatory Mediation',
    '-5': 'Theological · Primordial & Antediluvian Era',
    '-4': 'Theological · Abrahamic & Levantine Era',
    '-3': 'Theological · Mosaic, Israelite & Davidic Era',
    '-2': 'Theological · Gospel & Late Antique Prophetic Era',
    '-1': 'Theological · Pre-Islamic Arabian Lineage & Hanifs'
  };
  const TEACHER_TYPES = new Set(['teacher', 'mentorship', 'traditional']);
  const TEXT_TYPES = new Set(['influence', 'textual', 'commentary']);
  const TRANSMISSION_TYPES = new Set(['teacher', 'mentorship', 'traditional', 'influence', 'textual', 'commentary']);

  let DATA = null;
  let nodes = [];
  let nodeMap = new Map();
  let lineages = [];
  let debates = [];
  let traditionMap = new Map();
  let sourceMap = new Map();
  let visibleNodes = [];

  let scope = 'theological';
  let activeTradition = '';
  let currentLayout = 'tree';
  let selectedId = null;
  let egoId = null;
  let activeChain = null;
  let chainStepIdx = -1;
  let cardScale = 1;
  let compact = false;

  let showTeachers = true;
  let showInfluences = true;
  let showOther = true;
  let showProvisional = false;
  let showDebates = false;
  let showNames = true;

  let edgeFrame = 0;
  let initialized = false;

  // DOM refs
  let els = {};

  function esc(x) {
    return String(x == null ? '' : x)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isLead(e) {
    return e.type === 'provisional' || /unverified/i.test(e.evidence_status || '');
  }

  function edgeVisible(e) {
    if (isLead(e)) return showProvisional;
    if (TEACHER_TYPES.has(e.type)) return showTeachers;
    if (TEXT_TYPES.has(e.type)) return showInfluences;
    return showOther;
  }

  function formatDates(n) {
    if (n.date_label) return n.date_label;
    const b = n.born < 0 ? Math.abs(n.born) + ' BCE' : String(n.born);
    const d = n.died == null ? (n.born < 1920 ? 'unknown' : 'present') : String(n.died);
    return b + '–' + d;
  }

  function centuryLabel(c) {
    if (c < 0) return THEOLOGICAL_ERAS[String(c)] || 'Theological Era';
    const mod100 = c % 100;
    const suffix = mod100 >= 11 && mod100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[c % 10] || 'th');
    return c + suffix + ' Century CE';
  }

  function centuryShort(c) {
    return c < 0 ? 'Theological' : (c + 'c');
  }

  function initialsFor(name) {
    const cleaned = String(name || '').replace(/\(.*?\)/g, '').trim();
    const parts = cleaned.split(/\s+/).filter(w => !/^(al-|ibn|bin|bint|abu|umm|shaykh|imam|ayatollah|grand|maulana|allama|shah|sayyid|mir|mulla|kyai|haji|mufti|sir|qadi|emir)$/i.test(w));
    const use = parts.length ? parts : cleaned.split(/\s+/);
    if (use.length >= 2) return (use[0][0] + use[use.length - 1][0]).toUpperCase();
    return cleaned.slice(0, 2).toUpperCase();
  }

  function scopeFor(n) {
    if (n.century < 0) return 'theological';
    if (n.century >= 21) return '21';
    for (const r of PERIOD_RANGES) {
      if (!r.includes('-')) continue;
      const [a, b] = r.split('-').map(Number);
      if (n.century >= a && n.century <= b) return r;
    }
    return 'all';
  }

  function inScope(n) {
    if (scope === 'ego') {
      const center = nodeMap.get(egoId);
      const ids = new Set([egoId, ...(activeChain || [])]);
      if (center) {
        center.parents.forEach(e => ids.add(e.id));
        center.children.forEach(e => ids.add(e.id));
        center.debates.forEach(e => ids.add(e.source === egoId ? e.target : e.source));
      }
      return ids.has(n.id);
    }
    if (scope === 'theological') return n.century < 0 || n.id === 'muhammad';
    if (scope === 'all') return true;
    if (!scope.includes('-')) return n.century === Number(scope);
    const [a, b] = scope.split('-').map(Number);
    return n.century >= a && n.century <= b;
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(els.toast._t);
    els.toast._t = setTimeout(() => els.toast.classList.remove('show'), 2600);
  }

  function loadDataset(raw, label) {
    DATA = raw;
    traditionMap = new Map();
    (raw.traditions || []).forEach(t => traditionMap.set(t.id, t));

    sourceMap = new Map();
    (raw.sources || []).forEach(s => sourceMap.set(s.id, s.citation));

    nodeMap = new Map();
    nodes = (raw.thinkers || []).map(t => {
      const tr = traditionMap.get(t.tradition) || { label: t.tradition, color: '#A47832', desc: '' };
      const node = Object.assign({}, t, {
        color: tr.color,
        traditionLabel: tr.label,
        parents: [],
        children: [],
        debates: []
      });
      nodeMap.set(node.id, node);
      return node;
    });

    lineages = (raw.lineages || []).filter(e => nodeMap.has(e.source) && nodeMap.has(e.target));
    lineages.forEach(e => {
      const s = nodeMap.get(e.source);
      const t = nodeMap.get(e.target);
      t.parents.push(Object.assign({ id: e.source }, e));
      s.children.push(Object.assign({ id: e.target }, e));
    });

    debates = (raw.debates || []).filter(d => nodeMap.has(d.source) && nodeMap.has(d.target));
    debates.forEach(d => {
      nodeMap.get(d.source).debates.push(d);
      nodeMap.get(d.target).debates.push(d);
    });

    // Populate tradition select
    if (els.traditionSelect) {
      const counts = new Map();
      nodes.forEach(n => counts.set(n.tradition, (counts.get(n.tradition) || 0) + 1));
      els.traditionSelect.innerHTML = '<option value="">All traditions (' + nodes.length + ')</option>' +
        (raw.traditions || []).map(t =>
          `<option value="${esc(t.id)}">${esc(t.label)} (${counts.get(t.id) || 0})</option>`
        ).join('');
    }

    // Update top tab badge & summary stat
    const tabCount = document.getElementById('network-tab-count');
    if (tabCount) tabCount.textContent = nodes.length + ' Thinkers';
    if (els.statBadge) {
      els.statBadge.textContent = `${nodes.length} thinkers · ${lineages.length} lineages · ${debates.length} debates`;
    }

    buildKeyModal();
    computeLayout(currentLayout, true);
    if (label) showToast('Loaded ' + label + ' (' + nodes.length + ' thinkers)');
  }

  function directNeighbors() {
    const s = new Set(activeChain || []);
    const n = nodeMap.get(selectedId);
    if (n) {
      s.add(n.id);
      n.parents.filter(edgeVisible).forEach(e => s.add(e.id));
      n.children.filter(edgeVisible).forEach(e => s.add(e.id));
      if (showDebates) {
        n.debates.forEach(e => { s.add(e.source); s.add(e.target); });
      }
    }
    return s;
  }

  function computeLayout(mode, instant) {
    currentLayout = mode;
    if (els.layoutSelect) els.layoutSelect.value = mode;
    if (els.periodSelect) {
      const egoOpt = els.periodSelect.querySelector('option[value="ego"]');
      if (egoOpt) egoOpt.hidden = scope !== 'ego';
      els.periodSelect.value = scope;
    }

    visibleNodes = nodes
      .filter(n => inScope(n) && (!activeTradition || n.tradition === activeTradition))
      .sort((a, b) => a.century - b.century || a.born - b.born || a.name.localeCompare(b.name));

    const ids = new Set(visibleNodes.map(n => n.id));
    const visLinks = lineages.filter(e => ids.has(e.source) && ids.has(e.target) && edgeVisible(e));
    if (els.scopeStatus) {
      els.scopeStatus.textContent = `${visibleNodes.length} thinker${visibleNodes.length === 1 ? '' : 's'} · ${visLinks.length} visible relationship${visLinks.length === 1 ? '' : 's'}`;
    }

    els.graphContent.className = 'net-graph-content' + (mode === 'spread' ? ' spread' : '') + (compact ? ' overview' : '');
    els.graphContent.replaceChildren(els.canvas);

    const groups = new Map();
    for (const n of visibleNodes) {
      const key = mode === 'spread' ? n.tradition : n.century;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(n);
    }

    if (!visibleNodes.length) {
      const empty = document.createElement('div');
      empty.className = 'net-empty';
      empty.textContent = 'No thinkers match this period and tradition filter. Try broadening the selection.';
      els.graphContent.append(empty);
    }

    for (const [key, arr] of groups) {
      const section = document.createElement('section');
      section.className = 'net-group';
      const header = document.createElement('h3');
      header.textContent = (mode === 'spread' ? (traditionMap.get(key)?.label || key) : centuryLabel(key)) + ' · ' + arr.length;
      section.append(header);

      const cards = document.createElement('div');
      cards.className = 'net-cards';
      section.append(cards);

      for (const n of arr) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'net-card' + (n.landmark ? ' landmark' : '');
        b.dataset.node = n.id;
        b.style.setProperty('--node-color', n.color);
        b.title = n.name + ' · ' + n.traditionLabel;
        b.setAttribute('aria-label', n.name + ', ' + formatDates(n) + ', ' + n.traditionLabel);
        const count = n.parents.length + n.children.length + n.debates.length;
        const shortTags = (n.creed_tags || '').split(';').map(s => s.trim()).filter(Boolean).slice(0, 2).join(' · ');
        b.innerHTML =
          `<div class="net-card-top"><strong>${esc(n.name)}</strong>${n.landmark ? '<span class="net-star" title="Landmark figure">◆</span>' : ''}</div>` +
          `<span class="net-date">${esc(formatDates(n))} · ${esc(n.traditionLabel)}</span>` +
          (shortTags ? `<span class="net-topic">${esc(shortTags)}</span>` : '') +
          (count ? `<span class="net-count">${count} recorded connection${count === 1 ? '' : 's'}</span>` : '');
        b.onclick = () => { openDrawer(n.id); focusNode(n.id); };
        cards.append(b);
      }
      els.graphContent.append(section);
    }

    refreshSelection();
    scheduleEdges();
    if (instant && els.viewport) {
      els.viewport.scrollTop = 0;
      els.viewport.scrollLeft = 0;
    }
  }

  function refreshSelection() {
    const related = directNeighbors();
    els.graphContent.querySelectorAll('.net-card').forEach(b => {
      const id = b.dataset.node;
      b.classList.toggle('selected', id === selectedId);
      b.classList.toggle('related', id !== selectedId && related.has(id));
      b.classList.toggle('faded', !!selectedId && !related.has(id));
      b.classList.toggle('no-names', !showNames);
      b.setAttribute('aria-pressed', String(id === selectedId));
    });
    scheduleEdges();
  }

  function scheduleEdges() {
    if (edgeFrame) cancelAnimationFrame(edgeFrame);
    edgeFrame = requestAnimationFrame(() => {
      edgeFrame = 0;
      drawEdges();
    });
  }

  function drawEdges() {
    if (!els.graphContent || !els.graphContent.isConnected) return;
    const W = els.graphContent.clientWidth;
    const H = els.graphContent.clientHeight;
    if (!W || !H) return;

    const canvas = els.canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 8192 / Math.max(W, H));
    canvas.width = Math.max(1, Math.round(W * ratio));
    canvas.height = Math.max(1, Math.round(H * ratio));
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (currentLayout === 'centuries' && !selectedId && !showDebates) return;

    const bounds = els.graphContent.getBoundingClientRect();
    const cardRects = new Map();
    els.graphContent.querySelectorAll('.net-card').forEach(b => {
      const r = b.getBoundingClientRect();
      cardRects.set(b.dataset.node, {
        x: r.left - bounds.left,
        y: r.top - bounds.top,
        w: r.width,
        h: r.height
      });
    });

    const chainSet = new Set(activeChain || []);

    function drawEdge(e, isDebate) {
      const a = cardRects.get(e.source);
      const b = cardRects.get(e.target);
      if (!a || !b) return;
      const direct = selectedId && (e.source === selectedId || e.target === selectedId);
      const inChain = chainSet.has(e.source) && chainSet.has(e.target);
      if (selectedId && !direct && !inChain) return;

      let x1 = a.x + a.w / 2, y1 = a.y + a.h / 2;
      let x2 = b.x + b.w / 2, y2 = b.y + b.h / 2;
      const dx = x2 - x1, dy = y2 - y1;
      if (Math.abs(dy) <= Math.min(a.h, b.h) * 0.65) {
        x1 = dx > 0 ? a.x + a.w : a.x;
        x2 = dx > 0 ? b.x : b.x + b.w;
        y1 = a.y + a.h / 2;
        y2 = b.y + b.h / 2;
      } else {
        y1 = dy > 0 ? a.y + a.h : a.y;
        y2 = dy > 0 ? b.y : b.y + b.h;
      }

      ctx.save();
      ctx.globalAlpha = (direct || inChain) ? 0.96 : isDebate ? 0.72 : 0.55;
      ctx.lineWidth = (direct || inChain) ? 2.3 : 1.25;

      if (inChain) ctx.strokeStyle = '#A47832';
      else if (direct) ctx.strokeStyle = e.target === selectedId ? '#A47832' : '#1F5C4E';
      else if (isDebate) ctx.strokeStyle = e.type === 'critique' ? '#9B2C2C' : '#1F5C4E';
      else if (isLead(e)) ctx.strokeStyle = '#94A3B8';
      else if (TEACHER_TYPES.has(e.type)) ctx.strokeStyle = '#A47832';
      else if (TEXT_TYPES.has(e.type)) ctx.strokeStyle = '#1F5C4E';
      else ctx.strokeStyle = '#6D4C9E';

      if (isDebate) ctx.setLineDash(e.type === 'critique' ? [6, 4] : []);
      else if (isLead(e)) ctx.setLineDash([2, 5]);
      else if (TEXT_TYPES.has(e.type)) ctx.setLineDash([4, 4]);
      else if (TEACHER_TYPES.has(e.type)) ctx.setLineDash([]);
      else ctx.setLineDash([8, 4]);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      if (Math.abs(dy) < 30) {
        const mid = (x1 + x2) / 2;
        ctx.bezierCurveTo(mid, y1, mid, y2, x2, y2);
      } else {
        const mid = (y1 + y2) / 2;
        ctx.bezierCurveTo(x1, mid, x2, mid, x2, y2);
      }
      ctx.stroke();

      if (direct || inChain) {
        const ang = Math.atan2(y2 - y1, x2 - x1);
        const len = 6;
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - len * Math.cos(ang - 0.45), y2 - len * Math.sin(ang - 0.45));
        ctx.lineTo(x2 - len * Math.cos(ang + 0.45), y2 - len * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    const edgeList = (currentLayout !== 'centuries' || selectedId) ? lineages.filter(edgeVisible) : [];
    const debateList = showDebates ? debates : [];
    for (const e of edgeList) drawEdge(e, false);
    for (const d of debateList) drawEdge(d, true);
  }

  function focusNode(id) {
    const n = nodeMap.get(id);
    if (!n) return;
    let b = els.graphContent.querySelector(`[data-node="${CSS.escape(id)}"]`);
    if (!b) {
      scope = scopeFor(n);
      activeTradition = '';
      if (els.traditionSelect) els.traditionSelect.value = '';
      computeLayout(currentLayout, true);
      b = els.graphContent.querySelector(`[data-node="${CSS.escape(id)}"]`);
    }
    if (b) {
      b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      refreshSelection();
      scheduleEdges();
    }
  }

  function computeShortestChain(targetId) {
    if (!nodeMap.has(targetId)) return [];
    const startNode = nodeMap.get(targetId);
    const traceTheological = startNode.century < 0 || startNode.id === 'muhammad';
    const queue = [[targetId]];
    const visited = new Set([targetId]);
    let earliest = [targetId];
    let terminal = null;

    while (queue.length) {
      const path = queue.shift();
      const curr = nodeMap.get(path[0]);
      if (traceTheological ? (curr.id === 'adam' || curr.id === 'jibril') : (curr.century === 7)) return path;
      if (curr.born < nodeMap.get(earliest[0]).born) earliest = path;
      const parents = curr.parents.filter(p => TRANSMISSION_TYPES.has(p.type) && !isLead(p) && edgeVisible(p));
      if (!parents.length && (!terminal || curr.born < nodeMap.get(terminal[0]).born)) {
        terminal = path;
      }
      for (const p of parents) {
        if (!visited.has(p.id)) {
          visited.add(p.id);
          queue.push([p.id, ...path]);
        }
      }
    }
    return terminal || earliest;
  }

  function findRelatedControversies(n) {
    const list = window.CONTROVERSIES_DATA || [];
    if (!list.length) return [];
    // Build search tokens from last name or distinctive name
    const base = n.name.replace(/\(.*?\)/g, '').trim();
    const parts = base.split(/\s+/);
    const candidates = [base];
    if (parts.length >= 2) {
      const lastTwo = parts.slice(-2).join(' ');
      if (lastTwo.length >= 6) candidates.push(lastTwo);
      const last = parts[parts.length - 1];
      if (last.length >= 6 && !/^(khan|ali|ibn|shah|efendi|pasha|ahmad|muhammad|hasan|husayn)$/i.test(last)) {
        candidates.push(last);
      }
    }
    const lowerCands = candidates.map(c => c.toLowerCase());
    const hits = [];
    for (const c of list) {
      const hay = (c.title + ' ' + c.summary + ' ' + (c.poles || []).map(p => (p.figures || []).join(' ') + ' ' + p.position).join(' ')).toLowerCase();
      if (lowerCands.some(tok => hay.includes(tok))) {
        hits.push(c);
        if (hits.length >= 4) break;
      }
    }
    return hits;
  }

  function relationCard(e, other, dir) {
    if (!other) return '';
    const typeLabel = e.type === 'teacher' ? 'Mentorship' : e.type === 'influence' ? 'Textual influence' : e.type === 'traditional' ? 'Lineage / family' : 'Association';
    return `<div class="net-rel-card">
      <button type="button" class="net-link-chip ${dir}" data-jump="${esc(other.id)}">
        <span class="net-dot" style="background:${esc(other.color)}"></span>
        <strong>${esc(other.name)}</strong>
        <span class="net-chip-meta">${esc(formatDates(other))} · ${esc(typeLabel)}</span>
      </button>
      <div class="net-rel-note">${esc(e.note || '')}</div>
    </div>`;
  }

  function profileBody(n, popup = false) {
    const tags = (n.creed_tags || '').split(';').map(s => s.trim()).filter(Boolean);
    const works = (n.works || '').split(';').map(s => s.trim()).filter(Boolean);
    const srcIds = (n.sources || '').split(';').map(s => s.trim()).filter(Boolean);

    let html = `
      <div class="net-id-stats">
        <div class="net-id-stat"><span>${n.century < 0 ? 'Period' : 'Century'}</span><strong>${esc(n.century < 0 ? 'Theological' : centuryLabel(n.century).replace(' CE', ''))}</strong></div>
        <div class="net-id-stat"><span>Earlier</span><strong>${n.parents.length}</strong></div>
        <div class="net-id-stat"><span>Later</span><strong>${n.children.length}</strong></div>
        <div class="net-id-stat"><span>Debates</span><strong>${n.debates.length}</strong></div>
      </div>
      <div class="net-evidence">${esc(n.review_status || 'Scholarly atlas profile')}</div>
    `;

    if (tags.length) {
      html += `<div class="net-tag-row">${tags.map(t => `<span class="net-tag">${esc(t)}</span>`).join('')}</div>`;
    }

    html += `<p class="net-summary">${esc(n.summary || '')}</p>`;

    if (n.disputed) {
      html += `<div class="net-disputed"><strong>Disputed / Scholarly Debate</strong>${esc(n.disputed)}</div>`;
    }

    if (popup) {
      html += `<div class="net-drawer-actions"><button type="button" class="net-btn net-btn-primary" data-profile-network="${esc(n.id)}">Explore this person's connections in the network →</button></div>`;
    } else {
    html += `<div class="net-drawer-actions">
      <button type="button" class="net-btn net-btn-primary" id="netBtnEgo">Show this thinker's connections</button>
      <button type="button" class="net-btn net-btn-teal" id="netBtnChain">Trace earlier intellectual transmission</button>
      <div id="netChainContainer" style="display:none;margin-top:8px;"></div>
    </div>`;

    }
    if (works.length) {
      html += `<div><div class="net-sec-label">Major Works</div><div class="net-tag-row">${works.map(w => `<span class="net-tag net-tag-work">${esc(w)}</span>`).join('')}</div></div>`;
    }

    if (n.parents.length) {
      html += `<div><div class="net-sec-label">Earlier Connections (${n.parents.length})</div>${n.parents.map(p => relationCard(p, nodeMap.get(p.id), 'up')).join('')}</div>`;
    }

    if (n.children.length) {
      html += `<div><div class="net-sec-label">Later Connections (${n.children.length})</div>${n.children.map(c => relationCard(c, nodeMap.get(c.id), 'down')).join('')}</div>`;
    }

    if (n.debates.length) {
      html += `<div><div class="net-sec-label">Books &amp; Debates (${n.debates.length})</div>${n.debates.map(d => {
        const other = nodeMap.get(d.source === n.id ? d.target : d.source);
        const role = d.type === 'critique'
          ? (d.source === n.id ? `Critiqued ${other.name}` : `Critiqued by ${other.name}`)
          : (d.source === n.id ? `Defended / Synthesized ${other.name}` : `Defended by ${other.name}`);
        return `<div class="net-debate-card ${esc(d.type)}">
          <div class="net-debate-head">
            <button type="button" class="net-debate-jump" data-jump="${esc(other.id)}">${esc(role)}</button>
            <span class="net-debate-work">· ${esc(d.work)}</span>
          </div>
          <div class="net-debate-desc">${esc(d.description)}</div>
          <div class="net-evidence-sm">${esc(d.citation || d.work)}</div>
        </div>`;
      }).join('')}</div>`;
    }

    const relControversies = findRelatedControversies(n);
    if (relControversies.length) {
      html += `<div><div class="net-sec-label">Related Atlas Controversies (${relControversies.length})</div><div class="net-controversy-links">${relControversies.map(c =>
        `<button type="button" class="net-controversy-chip" data-controversy="${esc(c.id)}"><strong>${esc(c.title)}</strong><span>${esc(c.domain)}</span></button>`
      ).join('')}</div></div>`;
    }

    if (srcIds.length) {
      html += `<div><div class="net-sec-label">Bibliographic Sources</div>${srcIds.map(sid =>
        `<div class="net-source-item"><strong>[${esc(sid)}]</strong> ${esc(sourceMap.get(sid) || sid)}</div>`
      ).join('')}</div>`;
    }

    const refYear = n.died || (n.born + 40);
    const relatedCtx = n.century < 0
      ? (DATA.context || []).filter(e => e.kind === 'Theological Era' && (e.era === n.century || n.century === -6)).slice(0, 4)
      : (DATA.context || []).filter(e => e.kind !== 'Theological Era' && Math.abs(e.year - refYear) <= 45).slice(0, 4);
    if (relatedCtx.length) {
      html += `<div><div class="net-sec-label">${n.century < 0 ? 'Sacred &amp; Historical Context' : 'Historical Context (Temporal Proximity)'}</div>${relatedCtx.map(e =>
        `<div class="net-ctx-card"><strong>${esc(e.year_label || (e.year + ' CE'))} · ${esc(e.title)}</strong><p>${esc(e.description)}</p></div>`
      ).join('')}</div>`;
    }

    return html;
  }

  function showProfile(id) {
    if (!initialized) init();
    const n = nodeMap.get(id);
    const dialog = document.getElementById('atlas-profile-dialog');
    if (!n || !dialog) return;
    const avatar=dialog.querySelector('.net-id-avatar');
    avatar.textContent=initialsFor(n.name); avatar.style.background=n.color;
    dialog.querySelector('.net-drawer-title').textContent=n.name;
    dialog.querySelector('.net-drawer-meta').innerHTML =
        `<span class="net-id-trad" style="border-left:4px solid ${esc(n.color)}">${esc(n.traditionLabel)}</span>` +
        `<span class="net-id-sep">·</span><span>${esc(n.date_label ? n.date_label : formatDates(n) + " CE")}</span>` +
        (n.location ? `<span class="net-id-sep">·</span><span>${esc(n.location)}</span>` : '');
    const body=dialog.querySelector('.net-drawer-body');
    body.innerHTML=profileBody(n,true); body.scrollTop=0;
    if (!dialog.dataset.bound) {
      dialog.dataset.bound='true';
      dialog.addEventListener('click',e=>{
        const action=e.target.closest('[data-jump],[data-controversy],[data-profile-network],[data-profile-close]');
        if (action) {
          if (action.hasAttribute('data-profile-close')) dialog.close();
          else if (action.dataset.jump) showProfile(action.dataset.jump);
          else {
            dialog.close();
            const modal=document.getElementById('glossary-modal');
            if(modal)modal.hidden=true;
            if(action.dataset.profileNetwork) window.AtlasNavigate('network',action.dataset.profileNetwork);
            else if(action.dataset.controversy) window.AtlasNavigate('controversies',action.dataset.controversy);
          }
        } else if(e.target===dialog) {
          const rect=dialog.getBoundingClientRect();
          if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
        }
      });
      // The native dialog handles Escape; stop the existing drawer/modal listeners from also closing.
      dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
    }
    if(!dialog.open)dialog.showModal();
    dialog.querySelector('[data-profile-close]').focus({preventScroll:true});
  }

  function openDrawer(id) {
    const n = nodeMap.get(id);
    if (!n) return;
    selectedId = id;
    activeChain = null;
    chainStepIdx = -1;

    // Populate ID Profile Card header
    if (els.dAvatar) {
      els.dAvatar.textContent = initialsFor(n.name);
      els.dAvatar.style.background = n.color;
    }
    if (els.dName) els.dName.textContent = n.name;
    if (els.dMeta) {
      els.dMeta.innerHTML =
        `<span class="net-id-trad" style="border-left:4px solid ${esc(n.color)}">${esc(n.traditionLabel)}</span>` +
        `<span class="net-id-sep">·</span><span>${esc(n.date_label ? n.date_label : formatDates(n) + " CE")}</span>` +
        (n.location ? `<span class="net-id-sep">·</span><span>${esc(n.location)}</span>` : '');
    }

    const html = profileBody(n);
    els.drawerBody.innerHTML = html;
    els.drawer.classList.add('open');
    els.drawerBody.scrollTop = 0;
    refreshSelection();

    // Wire internal buttons
    els.drawerBody.querySelectorAll('[data-jump]').forEach(el => {
      el.addEventListener('click', () => {
        openDrawer(el.dataset.jump);
        focusNode(el.dataset.jump);
      });
    });

    els.drawerBody.querySelectorAll('[data-controversy]').forEach(el => {
      el.addEventListener('click', () => {
        if (typeof window.AtlasNavigate === 'function') {
          window.AtlasNavigate('controversies', el.dataset.controversy);
        }
      });
    });

    const btnEgo = document.getElementById('netBtnEgo');
    if (btnEgo) {
      btnEgo.onclick = () => {
        egoId = n.id;
        scope = 'ego';
        activeTradition = '';
        if (els.traditionSelect) els.traditionSelect.value = '';
        computeLayout(currentLayout, true);
        focusNode(n.id);
      };
    }

    const btnChain = document.getElementById('netBtnChain');
    if (btnChain) {
      btnChain.onclick = () => {
        activeChain = computeShortestChain(n.id);
        chainStepIdx = activeChain.length - 1;
        renderChainBox();
        egoId = n.id;
        scope = 'ego';
        activeTradition = '';
        if (els.traditionSelect) els.traditionSelect.value = '';
        computeLayout(currentLayout, true);
        focusNode(activeChain[chainStepIdx]);
      };
    }

    try {
      const targetHash = '#network/' + n.id;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    } catch (_) {}
  }

  function renderChainBox() {
    const box = document.getElementById('netChainContainer');
    if (!activeChain || !box) return;
    box.style.display = 'block';
    const rootNode = nodeMap.get(activeChain[0]);
    const reachedTheol = rootNode && rootNode.century < 0;
    const reached7th = rootNode && rootNode.century === 7;
    box.innerHTML = `<div class="net-chain-box">
      <div class="net-chain-head">
        <span class="net-sec-label" style="margin:0;color:var(--accent-teal);">Transmission Path (${activeChain.length} profiles)</span>
        <div style="display:flex;gap:4px;">
          <button type="button" class="net-btn net-btn-xs" id="netChainPrev">← Earlier</button>
          <button type="button" class="net-btn net-btn-xs" id="netChainNext">Later →</button>
        </div>
      </div>
      <p class="net-evidence-sm">${reachedTheol
        ? 'Path traces back through the Theological period (Adam to Prophet Muhammad) via recorded prophetic and genealogical transmission links.'
        : reached7th
          ? 'Path traces back to a 7th-century formative figure via recorded mentorship and textual transmission links.'
          : 'Showing the earliest reachable profile through currently enabled transmission links.'}</p>
      ${activeChain.map((cid, idx) => {
        const cn = nodeMap.get(cid);
        const rel = idx > 0 ? cn.parents.find(p => p.id === activeChain[idx - 1] && TRANSMISSION_TYPES.has(p.type)) : null;
        return `<button type="button" class="net-chain-step ${idx === chainStepIdx ? 'current' : ''}" data-cidx="${idx}">
          <span class="net-dot" style="background:${esc(cn.color)}"></span>
          <span>${idx + 1}. ${esc(cn.name)}${rel ? `<small>${esc(rel.type)}</small>` : ''}</span>
          <span class="net-chain-c">${esc(centuryShort(cn.century))}</span>
        </button>`;
      }).join('')}
    </div>`;

    box.querySelectorAll('[data-cidx]').forEach(el => {
      el.addEventListener('click', () => {
        chainStepIdx = Number(el.dataset.cidx);
        focusNode(activeChain[chainStepIdx]);
        renderChainBox();
      });
    });
    const prevBtn = document.getElementById('netChainPrev');
    const nextBtn = document.getElementById('netChainNext');
    if (prevBtn) prevBtn.onclick = () => { if (chainStepIdx > 0) { chainStepIdx--; focusNode(activeChain[chainStepIdx]); renderChainBox(); } };
    if (nextBtn) nextBtn.onclick = () => { if (chainStepIdx < activeChain.length - 1) { chainStepIdx++; focusNode(activeChain[chainStepIdx]); renderChainBox(); } };
  }

  function closeDrawer() {
    if (els.drawer) els.drawer.classList.remove('open');
    selectedId = null;
    activeChain = null;
    refreshSelection();
    try {
      if (window.location.hash.startsWith('#network/')) {
        history.replaceState(null, '', '#network');
      }
    } catch (_) {}
  }

  function buildKeyModal() {
    if (!els.keyGrid || !DATA) return;
    els.keyGrid.innerHTML = (DATA.traditions || []).map(t =>
      `<div class="net-key-item">
        <div class="net-key-head"><span class="net-dot" style="background:${esc(t.color)}"></span>${esc(t.label)}</div>
        <div class="net-key-desc">${esc(t.desc)}</div>
      </div>`
    ).join('');
  }

  function updateCardSize() {
    document.documentElement.style.setProperty('--net-card-width', Math.round(200 * cardScale) + 'px');
    document.documentElement.style.setProperty('--net-card-font', (0.88 * cardScale).toFixed(3) + 'rem');
    if (els.zoomReadout) els.zoomReadout.textContent = Math.round(cardScale * 100) + '%';
    scheduleEdges();
  }

  function exportNetworkJson() {
    if (!DATA) return;
    const blob = new Blob([JSON.stringify(DATA, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'islam-intellectual-network.json';
    a.click();
    showToast('Exported islam-intellectual-network.json');
  }

  function exportNetworkCsv() {
    if (!DATA) return;
    const cols = ['id', 'name', 'born', 'died', 'century', 'tradition', 'location', 'landmark', 'creed_tags', 'works', 'summary'];
    const lines = [cols.join(',')];
    for (const t of DATA.thinkers) {
      lines.push(cols.map(c => '"' + String(t[c] == null ? '' : t[c]).replace(/"/g, '""') + '"').join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'islam-intellectual-network-thinkers.csv';
    a.click();
    showToast('Exported thinkers CSV spreadsheet');
  }

  function copyCurrentLink() {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => showToast('Link copied to clipboard')).catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Link copied to clipboard'); } catch (_) {}
    document.body.removeChild(ta);
  }

  function bindEvents() {
    els.periodSelect.onchange = () => {
      scope = els.periodSelect.value;
      if (scope !== 'ego') { egoId = null; activeChain = null; }
      computeLayout(currentLayout, true);
    };

    els.traditionSelect.onchange = () => {
      activeTradition = els.traditionSelect.value;
      computeLayout(currentLayout, true);
    };

    els.layoutSelect.onchange = () => {
      computeLayout(els.layoutSelect.value, true);
    };

    // Live search
    els.searchInput.oninput = () => {
      const q = els.searchInput.value.trim().toLowerCase();
      if (!q) { els.searchResults.style.display = 'none'; return; }
      const matches = nodes.filter(n =>
        n.name.toLowerCase().includes(q) ||
        (n.creed_tags || '').toLowerCase().includes(q) ||
        (n.works || '').toLowerCase().includes(q) ||
        (n.location || '').toLowerCase().includes(q) ||
        (n.traditionLabel || '').toLowerCase().includes(q) ||
        (n.summary || '').toLowerCase().includes(q)
      ).slice(0, 14);

      if (!matches.length) {
        els.searchResults.innerHTML = '<div class="net-search-empty">No matching thinkers found</div>';
      } else {
        els.searchResults.innerHTML = matches.map(n =>
          `<button type="button" class="net-search-item" data-pick="${esc(n.id)}">
            <div>
              <div class="net-search-name"><span class="net-dot" style="background:${esc(n.color)}"></span>${esc(n.name)}</div>
              <div class="net-search-meta">${esc(formatDates(n))} · ${esc(n.traditionLabel)} · ${esc(n.location || '')}</div>
            </div>
            <span class="net-search-c">${esc(centuryShort(n.century))}</span>
          </button>`
        ).join('');
        els.searchResults.querySelectorAll('[data-pick]').forEach(btn => {
          btn.onclick = () => {
            els.searchResults.style.display = 'none';
            els.searchInput.value = '';
            openDrawer(btn.dataset.pick);
            focusNode(btn.dataset.pick);
          };
        });
      }
      els.searchResults.style.display = 'block';
    };

    document.addEventListener('click', e => {
      if (els.searchWrap && !els.searchWrap.contains(e.target)) {
        els.searchResults.style.display = 'none';
      }
      document.querySelectorAll('.net-more-control[open]').forEach(d => {
        if (!d.contains(e.target)) d.removeAttribute('open');
      });
    });

    // Edge toggles
    function wireToggle(btnId, getter, setter, extraClass) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.onclick = () => {
        const next = !getter();
        setter(next);
        btn.classList.toggle(extraClass || 'toggle-on', next);
        btn.setAttribute('aria-pressed', String(next));
        computeLayout(currentLayout, false);
      };
    }
    wireToggle('netToggleTeachers', () => showTeachers, v => { showTeachers = v; });
    wireToggle('netToggleInfluences', () => showInfluences, v => { showInfluences = v; });
    wireToggle('netToggleOther', () => showOther, v => { showOther = v; });
    wireToggle('netToggleProvisional', () => showProvisional, v => { showProvisional = v; });
    wireToggle('netToggleDebates', () => showDebates, v => { showDebates = v; }, 'debates-on');
    wireToggle('netToggleNames', () => showNames, v => { showNames = v; });

    // Zoom & compact overview
    document.getElementById('netBtnZoomOut').onclick = () => { cardScale = Math.max(0.82, cardScale - 0.1); updateCardSize(); };
    document.getElementById('netBtnZoomIn').onclick = () => { cardScale = Math.min(1.4, cardScale + 0.1); updateCardSize(); };
    document.getElementById('netBtnFit').onclick = () => {
      cardScale = 1;
      compact = false;
      const ov = document.getElementById('netBtnOverview');
      if (ov) { ov.setAttribute('aria-pressed', 'false'); ov.textContent = 'Compact overview'; ov.classList.remove('toggle-on'); }
      updateCardSize();
      computeLayout(currentLayout, true);
    };
    document.getElementById('netBtnCopyLink').onclick = copyCurrentLink;

    document.getElementById('netBtnOverview').onclick = function () {
      compact = !compact;
      this.setAttribute('aria-pressed', String(compact));
      this.classList.toggle('toggle-on', compact);
      this.textContent = compact ? 'Detailed cards' : 'Compact overview';
      computeLayout(currentLayout, false);
    };

    // Drawer close & copy ID link
    els.drawerClose.onclick = closeDrawer;
    const copyIdBtn = document.getElementById('netDrawerCopy');
    if (copyIdBtn) copyIdBtn.onclick = copyCurrentLink;

    // Key modal & exports
    document.getElementById('netBtnKey').onclick = () => { els.keyModal.hidden = false; };
    document.getElementById('netKeyClose').onclick = () => { els.keyModal.hidden = true; };
    els.keyModal.addEventListener('click', e => { if (e.target === els.keyModal) els.keyModal.hidden = true; });
    document.getElementById('netExportJson').onclick = exportNetworkJson;
    document.getElementById('netExportCsv').onclick = exportNetworkCsv;

    // Upload custom JSON dataset
    const uploadBtn = document.getElementById('netBtnUpload');
    const fileInput = document.getElementById('netFileInput');
    if (uploadBtn && fileInput) {
      uploadBtn.onclick = () => fileInput.click();
      fileInput.onchange = () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            if (!Array.isArray(parsed.thinkers)) throw new Error('Missing thinkers array');
            loadDataset(parsed, file.name);
          } catch (err) {
            showToast('Could not parse JSON dataset: ' + err.message);
          }
        };
        reader.readAsText(file);
        fileInput.value = '';
      };
    }

    // Resize observer for crisp edge repaint
    if (typeof ResizeObserver !== 'undefined') {
      let lastSize = '';
      const ro = new ResizeObserver(() => {
        const sz = els.graphContent.clientWidth + 'x' + els.graphContent.clientHeight;
        if (sz !== lastSize) { lastSize = sz; scheduleEdges(); }
      });
      ro.observe(els.graphContent);
      ro.observe(els.viewport);
    }
    window.addEventListener('resize', scheduleEdges, { passive: true });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (els.keyModal && !els.keyModal.hidden) els.keyModal.hidden = true;
        else if (els.drawer && els.drawer.classList.contains('open')) closeDrawer();
      }
    });
  }

  function init() {
    if (initialized) return;
    const root = document.getElementById('pillar-network');
    if (!root) return;
    initialized = true;

    els = {
      periodSelect: document.getElementById('netPeriodSelect'),
      traditionSelect: document.getElementById('netTraditionSelect'),
      layoutSelect: document.getElementById('netLayoutSelect'),
      searchWrap: document.getElementById('netSearchWrap'),
      searchInput: document.getElementById('netSearchInput'),
      searchResults: document.getElementById('netSearchResults'),
      scopeStatus: document.getElementById('netScopeStatus'),
      statBadge: document.getElementById('netStatBadge'),
      viewport: document.getElementById('netGraphViewport'),
      graphContent: document.getElementById('netGraphContent'),
      canvas: document.getElementById('netBoard'),
      drawer: document.getElementById('netDrawer'),
      dAvatar: document.getElementById('netDAvatar'),
      dName: document.getElementById('netDName'),
      dMeta: document.getElementById('netDMeta'),
      drawerBody: document.getElementById('netDrawerBody'),
      drawerClose: document.getElementById('netDrawerClose'),
      keyModal: document.getElementById('netKeyModal'),
      keyGrid: document.getElementById('netKeyGrid'),
      toast: document.getElementById('netToast')
    };

    bindEvents();

    if (window.ISLAM_NETWORK_DATA) {
      loadDataset(window.ISLAM_NETWORK_DATA);
    } else if (els.graphContent) {
      els.graphContent.innerHTML = '<div class="net-empty">Network dataset not loaded. Use Data &amp; key → Load .json dataset.</div>';
    }
  }

  window.IslamNetwork = {
    init,
    showProfile,
    onActivate(subId) {
      if (!initialized) init();
      if (subId && nodeMap.has(subId)) {
        openDrawer(subId);
        focusNode(subId);
      } else {
        scheduleEdges();
      }
    },
    openThinker(id) {
      if (!initialized) init();
      if (nodeMap.has(id)) {
        openDrawer(id);
        focusNode(id);
      }
    }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
