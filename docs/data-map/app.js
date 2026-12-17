/* Assist'RH — docs/data-map/app.js — carte interactive du patrimoine de données.
   Vanilla JS, aucune dépendance, aucun appel réseau (sauf fetch relatif de data-map.json).
   Source de vérité : data-map.json (mêmes données que data-dictionary.md/.csv). */
(function () {
'use strict';
var NS = 'http://www.w3.org/2000/svg';
function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function arr(v) { return Array.isArray(v) ? v : (v ? [v] : []); }
function norm(s) {
  return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
var LEVEL_COLOR = { exploited: '#16a34a', underexploited: '#ea8a04', unused: '#dc2626', missing: '#7c3aed', toQualify: '#9ca3af' };
var ROW_H = 30, NODE_H = 26, FAM_X = 300, ITEM_X = 610, ROOT_W = 250;

var state = {
  data: null, cssText: '',
  collapsed: {},            // id famille repliée
  view: { x: 30, y: 40, k: 1 },
  sel: null,
  filters: { q: '', exp: 'all', src: 'all', fam: 'all', strat: false },
  positions: {},            // id -> {x,y,w,h,kind}
  allFold: false
};

/* ---------- chargement ---------- */
function load() {
  fetch('data-map.json', { cache: 'no-store' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (d) {
    state.data = d;
    try { fetch('styles.css').then(function (r) { return r.text(); }).then(function (t) { state.cssText = t; }); } catch (e) {}
    init();
  }).catch(function (e) {
    var err = $('err');
    err.style.display = 'block';
    err.innerHTML = 'Impossible de charger <code>data-map.json</code> (' + esc(e.message) + '). ' +
      'En <code>file://</code>, les navigateurs bloquent ce chargement : sers le dossier en local, ex. ' +
      '<code>python -m http.server 8000 --bind 127.0.0.1</code> depuis la racine du dépôt, puis ouvre ' +
      '<code>http://localhost:8000/docs/data-map/</code>. Sur GitHub Pages, ouvre directement ' +
      '<code>https://FFF3347.github.io/EAP/docs/data-map/</code>.';
  });
}

/* ---------- filtres & visibilité ---------- */
function itemMatches(it, q) {
  if (!q) return true;
  var hay = norm([it.id, it.label, it.tech, it.desc, it.location, it.type, it.format].concat(arr(it.consumers), arr(it.relations)).join(' '));
  return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
}
function visibleFamilies() {
  var d = state.data;
  var fams = d.families.slice();
  if (state.filters.fam !== 'all') fams = fams.filter(function (f) { return f.id === state.filters.fam; });
  return fams.filter(function (f) {
    return d.items.some(function (it) { return it.family === f.id && visibleItem(it); });
  });
}
function visibleItem(it) {
  var f = state.filters;
  if (f.exp !== 'all' && it.exploitation !== f.exp) return false;
  if (f.src !== 'all' && it.source !== f.src) return false;
  if (f.strat && !it.strategic) return false;
  if (f.fam !== 'all' && it.family !== f.fam) return false;
  if (!itemMatches(it, norm(f.q).trim())) return false;
  return true;
}
function familyItems(f) {
  var d = state.data;
  return d.items.filter(function (it) { return it.family === f.id && visibleItem(it); });
}

/* ---------- mise en page (arbre horizontal) ---------- */
function layout() {
  var pos = {};
  var y = 0;
  pos.__root = { x: 0, y: y, w: ROOT_W, h: 34, kind: 'root' };
  y += 60;
  visibleFamilies().forEach(function (f) {
    var its = familyItems(f);
    var collapsed = state.collapsed[f.id] || state.allFold;
    var n = collapsed ? 0 : its.length;
    var h = NODE_H;
    var fy = y + Math.max(0, n) * ROW_H / 2;
    pos[f.id] = { x: FAM_X, y: fy - h / 2, w: 270, h: h, kind: 'family' };
    if (!collapsed) {
      its.forEach(function (it) {
        pos[it.id] = { x: ITEM_X, y: y, w: textW(it), h: h, kind: 'item' };
        y += ROW_H;
      });
    }
    y += ROW_H + 14;
  });
  state.positions = pos;
  state.contentH = Math.max(400, y);
}
function textW(it) {
  var w = it.label.length * 6.6 + 16 + (it.strategic ? 16 : 0) + 18;
  return Math.min(560, Math.max(220, Math.round(w)));
}

/* ---------- rendu SVG ---------- */
function el(name, attrs, parent) {
  var e = document.createElementNS(NS, name);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function render() {
  layout();
  var nodes = $('nodes'), edges = $('edges');
  nodes.textContent = ''; edges.textContent = '';
  var d = state.data, pos = state.positions;

  // arête racine -> familles
  visibleFamilies().forEach(function (f) {
    edge(pos.__root, pos[f.id], edges, '');
  });
  // arêtes famille -> items
  visibleFamilies().forEach(function (f) {
    if (state.collapsed[f.id] || state.allFold) return;
    familyItems(f).forEach(function (it) {
      edge(pos[f.id], pos[it.id], edges, '');
    });
  });

  // nœud racine
  var root = nodeEl('__root', pos.__root, 'root', d.meta.project + ' — patrimoine de données', d.items.length + ' items · v' + d.meta.version, '');
  nodes.appendChild(root);

  // familles
  visibleFamilies().forEach(function (f) {
    var n = familyItems(f).length;
    var collapsed = state.collapsed[f.id] || state.allFold;
    var label = f.label + (collapsed ? '  (' + d.items.filter(function(i){return i.family===f.id;}).length + ' ▸)' : '  (' + n + ' ▾)');
    var g = nodeEl(f.id, pos[f.id], 'family', label, f.desc.slice(0, 60) + '…', f.color);
    g.querySelector('rect').style.setProperty('--fc', f.color);
    g.dataset.famcolor = f.color;
    nodes.appendChild(g);
  });

  // items
  d.items.forEach(function (it) {
    var p = pos[it.id];
    if (!p) return; // filtré
    var lv = d.meta.exploitationLevels[it.exploitation];
    var g = nodeEl(it.id, p, 'item', it.label, (it.strategic ? '★ ' : '') + it.tech.slice(0, 70), '');
    var dot = el('circle', { class: 'dot', cx: p.x + 10, cy: p.y + p.h / 2, r: 6, fill: LEVEL_COLOR[it.exploitation] || '#999' }, g);
    if (it.strategic) {
      var st = el('text', { class: 'star', x: p.x + 20, y: p.y + p.h / 2 + 4, 'font-size': 12 }, g);
      st.textContent = '★';
    }
    var tip = el('title', {}, g);
    tip.textContent = it.id + ' — ' + it.label + ' — ' + lv.emoji + ' ' + lv.label + (it.strategic ? ' — ★ stratégique' : '') + ' — source : ' + (d.meta.sources[it.source] || it.source);
    nodes.appendChild(g);
  });

  // arêtes de relations entre items visibles (pointillés)
  var drawn = 0;
  d.items.forEach(function (it) {
    if (!pos[it.id]) return;
    arr(it.relations).forEach(function (rid) {
      if (!pos[rid] || rid < it.id) return; // chaque paire une fois
      if (drawn > 260) return;
      drawn++;
      edge(pos[it.id], pos[rid], edges, 'rel');
    });
  });

  applyFilters();
  applyView();
}
function nodeEl(id, p, kind, label, sub, famcolor) {
  var g = el('g', { class: 'node ' + kind, 'data-id': id, tabindex: '0', role: 'button', 'aria-label': label });
  var x0 = kind === 'root' ? p.x : p.x;
  el('rect', { x: p.x, y: p.y, width: p.w, height: p.h, rx: 8 }, g);
  if (kind === 'family') {
    g.style.setProperty('--fc', famcolor || '#888');
    g.querySelector('rect').style.fill = famcolor || '#888';
  }
  var t = el('text', { class: 'label', x: p.x + (kind === 'item' ? 38 : 12), y: p.y + (sub ? 12 : p.h / 2 + 4) }, g);
  t.textContent = truncate(label, kind === 'family' ? 44 : 62);
  if (sub && kind !== 'family') {
    var s = el('text', { class: 'sub', x: p.x + 38, y: p.y + 21 }, g);
    s.textContent = truncate(sub, 78);
  }
  return g;
}
function truncate(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function edge(a, b, parent, cls) {
  if (!a || !b) return;
  var x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2;
  var mx = (x1 + x2) / 2;
  el('path', { class: 'edge ' + cls, d: 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ', ' + mx + ' ' + y2 + ', ' + x2 + ' ' + y2, 'data-a': a.kind === 'item' ? '' : '' }, parent);
}
function applyView() {
  var v = state.view;
  $('viewport').setAttribute('transform', 'translate(' + v.x + ',' + v.y + ') scale(' + v.k + ')');
  $('zoomval').textContent = Math.round(v.k * 100) + ' %';
}
function applyFilters() {
  var d = state.data, q = norm(state.filters.q).trim();
  var nodes = $('nodes').children;
  for (var i = 0; i < nodes.length; i++) {
    var g = nodes[i], id = g.getAttribute('data-id');
    g.classList.remove('dim', 'hit');
    if (g.classList.contains('item')) {
      var it = byId(id);
      if (q && itemMatches(it, q)) g.classList.add('hit');
      else if (q && !itemMatches(it, q) && !familyHasMatch(it.family, q)) g.classList.add('dim');
    } else if (g.classList.contains('family')) {
      if (q && !familyHasMatch(id, q)) g.classList.add('dim');
    }
  }
}
function familyHasMatch(fid, q) {
  return state.data.items.some(function (it) { return it.family === fid && itemMatches(it, q); });
}
function byId(id) {
  return state.data.items.find(function (i) { return i.id === id; }) ||
    { id: id, label: id, family: id, familyLabel: id };
}

/* ---------- sélection / panneau détail ---------- */
function select(id) {
  var d = state.data, it = d.items.find(function (i) { return i.id === id; });
  if (!it) return;
  state.sel = id;
  var lv = d.meta.exploitationLevels[it.exploitation];
  var fam = d.families.find(function (f) { return f.id === it.family; });
  var relBtns = arr(it.relations).map(function (r) {
    var t = byId(r); return '<button class="relbtn" data-rel="' + esc(r) + '">' + esc(r) + (t.label ? ' · ' + esc(t.label.slice(0, 40)) : '') + '</button>';
  }).join(' ');
  var links = arr(it.links).map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u.replace('https://github.com/FFF3347/EAP/blob/main/', '…/blob/main/')) + '</a>'; }).join('<br>');
  $('detail').innerHTML =
    '<button class="close-x" id="dclose" aria-label="Fermer le détail">✕</button>' +
    '<h2>' + esc(it.id) + ' — ' + esc(it.label) + '</h2>' +
    '<div class="badges">' +
    '<span class="badge exp" style="background:' + LEVEL_COLOR[it.exploitation] + '">' + lv.emoji + ' ' + esc(lv.label) + '</span>' +
    (it.strategic ? '<span class="badge strat">★ stratégique</span>' : '') +
    '<span class="badge">' + esc(d.meta.sources[it.source] || it.source) + '</span>' +
    '<span class="badge">' + esc(d.meta.sensitivities[it.sensitivity] || it.sensitivity) + '</span>' +
    '<span class="badge">' + esc(fam ? fam.label : it.family) + '</span>' +
    '</div>' +
    '<div class="actions">' +
    '<button id="diso" data-fam="' + esc(it.family) + '">🎯 Isoler la famille ' + esc(it.family) + '</button>' +
    '<button id="dcenter">🎯 Centrer</button>' +
    '</div>' +
    '<dl>' +
    '<dt>Nom technique</dt><dd><code>' + esc(it.tech) + '</code></dd>' +
    '<dt>Description</dt><dd>' + esc(it.desc) + '</dd>' +
    '<dt>Emplacement</dt><dd>' + esc(it.location) + '</dd>' +
    '<dt>Type</dt><dd>' + esc(it.type) + '</dd>' +
    '<dt>Format</dt><dd>' + esc(it.format) + '</dd>' +
    '<dt>Valeurs / contraintes</dt><dd>' + esc(it.values) + '</dd>' +
    '<dt>Actualisation</dt><dd>' + esc(it.refresh) + '</dd>' +
    '<dt>Consommateurs</dt><dd><ul>' + arr(it.consumers).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></dd>' +
    '<dt>Relations</dt><dd>' + (relBtns || '—') + '</dd>' +
    '<dt>Transformations</dt><dd><ul>' + arr(it.transforms).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></dd>' +
    '<dt>Qualité</dt><dd>' + esc(it.quality) + '</dd>' +
    '<dt>Potentiel</dt><dd><ul>' + arr(it.potential).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></dd>' +
    '<dt>Recommandations</dt><dd><ul>' + arr(it.recommendations).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></dd>' +
    '<dt>Liens (GitHub)</dt><dd>' + (links || '—') + '</dd>' +
    '</dl>';
  $('detail').classList.add('open');
  $('dclose').onclick = function () { $('detail').classList.remove('open'); state.sel = null; highlightSel(); };
  $('diso').onclick = function () { state.filters.fam = it.family; $('f-fam').value = it.family; render(); };
  $('dcenter').onclick = function () { centerOn(it.id); };
  Array.prototype.forEach.call(document.querySelectorAll('.relbtn'), function (b) {
    b.onclick = function () { select(b.getAttribute('data-rel')); };
  });
  highlightSel();
}
function highlightSel() {
  var sel = state.sel;
  Array.prototype.forEach.call(document.querySelectorAll('#nodes .node'), function (g) {
    g.classList.toggle('selected', g.getAttribute('data-id') === sel);
  });
  var rels = sel ? arr(byId(sel).relations) : [];
  Array.prototype.forEach.call(document.querySelectorAll('#nodes .node'), function (g) {
    var id = g.getAttribute('data-id');
    g.classList.toggle('hl-rel', sel && id !== sel && rels.indexOf(id) >= 0);
  });
}
function centerOn(id) {
  var p = state.positions[id];
  if (!p) return;
  var wrap = $('mapwrap');
  state.view.x = wrap.clientWidth / 2 - (p.x + p.w / 2) * state.view.k;
  state.view.y = wrap.clientHeight / 2 - (p.y + p.h / 2) * state.view.k;
  applyView();
}

/* ---------- interactions carte ---------- */
function initMap() {
  var svg = $('map'), wrap = $('mapwrap');
  svg.addEventListener('wheel', function (e) {
    e.preventDefault();
    var k = state.view.k * Math.exp(-e.deltaY * 0.0012);
    k = Math.min(3, Math.max(0.15, k));
    var rect = svg.getBoundingClientRect();
    var mx = e.clientX - rect.left, my = e.clientY - rect.top;
    var v = state.view;
    v.x = mx - (mx - v.x) * (k / v.k);
    v.y = my - (my - v.y) * (k / v.k);
    v.k = k;
    applyView();
  }, { passive: false });
  var drag = null;
  svg.addEventListener('pointerdown', function (e) {
    drag = { x: e.clientX, y: e.clientY, vx: state.view.x, vy: state.view.y, moved: false };
    svg.classList.add('dragging');
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) { state.view.x = drag.vx + dx; state.view.y = drag.vy + dy; applyView(); }
  });
  svg.addEventListener('pointerup', function (e) {
    svg.classList.remove('dragging');
    var wasDrag = drag && drag.moved;
    drag = null;
    if (wasDrag) return;
    var under = document.elementFromPoint(e.clientX, e.clientY);
    var g = under && under.closest ? under.closest('.node') : null;
    if (!g) return;
    var id = g.getAttribute('data-id');
    if (g.classList.contains('family')) {
      state.collapsed[id] = !(state.collapsed[id] || state.allFold);
      render();
    } else if (g.classList.contains('item')) {
      select(id);
    }
  });
  svg.addEventListener('keydown', function (e) {
    var g = e.target.closest ? e.target.closest('.node') : null;
    if (g && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      var id = g.getAttribute('data-id');
      if (g.classList.contains('family')) { state.collapsed[id] = !(state.collapsed[id] || state.allFold); render(); }
      else select(id);
    }
    if (e.key === '+' || e.key === '=') zoomStep(1.25);
    if (e.key === '-' || e.key === '_') zoomStep(0.8);
    if (e.key === '0') resetView();
    if (e.key === 'Escape') { $('detail').classList.remove('open'); $('dash').classList.remove('open'); state.sel = null; highlightSel(); }
    if (e.key === 'ArrowLeft') { state.view.x += 60; applyView(); }
    if (e.key === 'ArrowRight') { state.view.x -= 60; applyView(); }
    if (e.key === 'ArrowUp') { state.view.y += 60; applyView(); }
    if (e.key === 'ArrowDown') { state.view.y -= 60; applyView(); }
  });
  $('zin').onclick = function () { zoomStep(1.25); };
  $('zout').onclick = function () { zoomStep(0.8); };
  $('zreset').onclick = resetView;
}
function zoomStep(f) {
  var v = state.view, wrap = $('mapwrap');
  var k = Math.min(3, Math.max(0.15, v.k * f));
  var cx = wrap.clientWidth / 2, cy = wrap.clientHeight / 2;
  v.x = cx - (cx - v.x) * (k / v.k);
  v.y = cy - (cy - v.y) * (k / v.k);
  v.k = k;
  applyView();
}
function resetView() { state.view = { x: 30, y: 40, k: 1 }; applyView(); }

/* ---------- filtres UI ---------- */
function initFilters() {
  var d = state.data;
  var src = $('f-src');
  Object.keys(d.meta.sources).forEach(function (k) {
    var o = document.createElement('option'); o.value = k; o.textContent = d.meta.sources[k]; src.appendChild(o);
  });
  var fam = $('f-fam');
  var o0 = document.createElement('option'); o0.value = 'all'; o0.textContent = 'Famille : toutes'; fam.appendChild(o0);
  d.families.forEach(function (f) {
    var o = document.createElement('option'); o.value = f.id; o.textContent = f.id + ' — ' + f.label; fam.appendChild(o);
  });
  $('q').addEventListener('input', function () {
    state.filters.q = $('q').value;
    // déplier les familles qui contiennent un résultat
    var q = norm(state.filters.q).trim();
    if (q) d.families.forEach(function (f) { if (familyHasMatch(f.id, q)) state.collapsed[f.id] = false; });
    render();
  });
  $('q').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var q = norm(state.filters.q).trim();
      if (!q) return;
      var first = state.data.items.find(function (it) { return itemMatches(it, q); });
      if (first) { select(first.id); centerOn(first.id); }
    }
  });
  $('f-exp').addEventListener('change', function () { state.filters.exp = this.value; render(); });
  $('f-src').addEventListener('change', function () { state.filters.src = this.value; render(); });
  $('f-fam').addEventListener('change', function () { state.filters.fam = this.value; render(); });
  $('f-strat').addEventListener('change', function () { state.filters.strat = this.checked; render(); });
  $('btn-fold').addEventListener('click', function () {
    state.allFold = !state.allFold;
    if (state.allFold) Object.keys(state.collapsed).forEach(function (k) { state.collapsed[k] = false; });
    this.textContent = state.allFold ? '⇅ Déplier' : '⇅ Replier';
    render();
  });
  $('btn-dash').addEventListener('click', function () {
    var open = $('dash').classList.toggle('open');
    this.setAttribute('aria-pressed', String(open));
    if (open) renderDash();
  });
  $('btn-svg').addEventListener('click', function () { exportFile('svg'); });
  $('btn-png').addEventListener('click', function () { exportFile('png'); });
  $('btn-fs').addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  });
}

/* ---------- tableau de bord (règles de calcul affichées) ---------- */
function stats() {
  var d = state.data, items = d.items;
  var byExp = {}, bySrc = {};
  items.forEach(function (it) {
    byExp[it.exploitation] = (byExp[it.exploitation] || 0) + 1;
    bySrc[it.source] = (bySrc[it.source] || 0) + 1;
  });
  var total = items.length;
  var missing = byExp.missing || 0;
  var exploited = byExp.exploited || 0;
  var under = byExp.underexploited || 0;
  var denom = total - missing;
  var famLabel = {}; (d.families || []).forEach(function (f) { famLabel[f.id] = f.label || ""; });
  var prod = items.filter(function (it) { return !/NON impl/i.test(famLabel[it.family] || ""); }); // produit réel (hors opportunités futures F10)
  var missP = prod.filter(function (i) { return i.exploitation === "missing"; }).length;
  var expP = prod.filter(function (i) { return i.exploitation === "exploited"; }).length;
  var undP = prod.filter(function (i) { return i.exploitation === "underexploited"; }).length;
  var tauxProd = (prod.length - missP) > 0 ? (expP + 0.5 * undP) / (prod.length - missP) : null;
  return {
    total: total,
    strategic: items.filter(function (i) { return i.strategic; }).length,
    byExp: byExp, bySrc: bySrc,
    missing: missing,
    taux: denom > 0 ? (exploited + 0.5 * under) / denom : 0,
    tauxProd: tauxProd, // taux du produit réel hors familles « NON implémenté » (F10)
    risks: d.risks
  };
}
function renderDash() {
  var d = state.data, s = stats();
  var lv = d.meta.exploitationLevels;
  var expRows = Object.keys(lv).map(function (k) {
    var n = s.byExp[k] || 0;
    return '<div class="bar"><span>' + lv[k].emoji + ' ' + esc(lv[k].label) + '</span>' +
      '<span class="track"><span class="fill" style="width:' + (s.total ? Math.round(100 * n / s.total) : 0) + '%;background:' + LEVEL_COLOR[k] + '"></span></span>' +
      '<span>' + n + ' (' + (s.total ? Math.round(1000 * n / s.total) / 10 : 0) + ' %)</span></div>';
  }).join('');
  var srcRows = Object.keys(s.bySrc).sort(function (a, b) { return s.bySrc[b] - s.bySrc[a]; }).slice(0, 10).map(function (k) {
    var n = s.bySrc[k];
    return '<div class="bar"><span>' + esc(d.meta.sources[k] || k) + '</span>' +
      '<span class="track"><span class="fill" style="width:' + Math.round(100 * n / s.total) + '%;background:#0e7490"></span></span>' +
      '<span>' + n + '</span></div>';
  }).join('');
  var missRows = d.items.filter(function (i) { return i.exploitation === 'missing'; }).map(function (i) {
    return '<tr><td>' + esc(i.id) + '</td><td>' + esc(i.label) + '</td><td>' + esc(arr(i.potential).join(' ; ')) + '</td><td>' + esc(arr(i.recommendations).join(' ; ')) + '</td></tr>';
  }).join('');
  var riskRows = d.risks.map(function (r) {
    return '<tr><td>' + esc(r.id) + '</td><td>' + esc(r.kind) + '</td><td>' + esc(r.severity) + '</td><td>' + esc(r.text) + '</td><td>' + esc(r.evidence) + '</td></tr>';
  }).join('');
  $('dash').innerHTML =
    '<h2>📊 Tableau de bord synthétique — maturité données</h2>' +
    '<p style="font-size:12px;color:var(--muted)">Projet ' + esc(d.meta.project) + ' · v' + esc(d.meta.version) + ' · commit <code>' + esc(d.meta.commit.slice(0, 10)) + '</code> · analyse du ' + esc(d.meta.analyzedAt) + '</p>' +
    '<p style="font-size:12px;background:#fff8e1;border:1px solid #fde68a;border-radius:8px;padding:6px 10px"><b>Règles de calcul (aucun indicateur estimé présenté comme vérifié) :</b> ' + esc(d.meta.countingRules) +
    ' Taux d\'exploitation = (🟢 + 0,5 × 🟠) / (total − 🟣 manquantes) = (' + (s.byExp.exploited || 0) + ' + 0,5 × ' + (s.byExp.underexploited || 0) + ') / ' + (s.total - s.missing) + ' = <b>' + Math.round(s.taux * 1000) / 10 + ' %</b>' + (s.tauxProd != null && Math.abs(s.tauxProd - s.taux) > 0.0001 ? ' · <b>taux produit hors opportunités futures</b> (familles « NON implémenté », ex. F10) = <b>' + Math.round(s.tauxProd * 1000) / 10 + ' %</b>' : '') + '.</p>' +
    '<div class="cards">' +
    card(s.total, 'données recensées', '1 item = 1 donnée ou groupe homogène (items[])') +
    card(s.strategic, '★ stratégiques', 'champ strategic=true dans data-map.json') +
    card(Math.round(s.taux * 1000) / 10 + ' %', "taux d'exploitation", '(🟢+0,5×🟠)/(total−🟣), règle ci-dessus' + (s.tauxProd != null && Math.abs(s.tauxProd - s.taux) > 0.0001 ? ' · produit: ' + Math.round(s.tauxProd * 1000) / 10 + ' %' : '')) +
    card(s.missing, '🟣 manquantes identifiées', 'exploitation=missing') +
    card((s.byExp.unused || 0), '🔴 non exploitées', 'exploitation=unused (0 = dépôt resserré)') +
    card(d.families.length, 'familles', 'families[]') +
    card(d.flows.length, 'flux cartographiés', 'flows[] — voir data-flows.md') +
    card(d.risks.length, 'risques / anomalies', 'risks[] — avérés vs risques distingués') +
    '</div>' +
    '<h3>Répartition par niveau d\'exploitation</h3><div class="bars">' + expRows + '</div>' +
    '<h3>Répartition par source (top 10)</h3><div class="bars">' + srcRows + '</div>' +
    '<h3>🟣 Données manquantes à forte valeur ajoutée</h3>' +
    '<table><tr><th>id</th><th>donnée</th><th>potentiel</th><th>recommandation</th></tr>' + missRows + '</table>' +
    '<h3>Risques & anomalies (audit)</h3>' +
    '<table><tr><th>id</th><th>type</th><th>sévérité</th><th>constat</th><th>preuve dans le dépôt</th></tr>' + riskRows + '</table>' +
    '<p><button id="dash-close">✕ Fermer le tableau de bord</button></p>';
  $('dash-close').onclick = function () { $('dash').classList.remove('open'); $('btn-dash').setAttribute('aria-pressed', 'false'); };
}
function card(n, t, rule) { return '<div class="card"><div class="n">' + esc(n) + '</div><div class="t">' + esc(t) + '</div><div class="rule">' + esc(rule) + '</div></div>'; }

/* ---------- export SVG / PNG ---------- */
function exportFile(kind) {
  var svg = $('map').cloneNode(true);
  svg.setAttribute('xmlns', NS);
  var wrap = $('mapwrap');
  var w = Math.max(wrap.clientWidth, 1200), h = Math.max(wrap.clientHeight, state.contentH + 120);
  svg.setAttribute('width', w); svg.setAttribute('height', h);
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  // aplatir la vue courante dans le clone (transform sur viewport conservé)
  var style = document.createElementNS(NS, 'style');
  style.textContent = state.cssText || '';
  svg.insertBefore(style, svg.firstChild);
  var str = new XMLSerializer().serializeToString(svg);
  if (kind === 'svg') {
    download(new Blob([str], { type: 'image/svg+xml;charset=utf-8' }), 'assistrh-data-map.svg');
    return str;
  }
  var img = new Image();
  img.onload = function () {
    var c = document.createElement('canvas');
    c.width = w * 2; c.height = h * 2;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#f6f8fa'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(function (b) { download(b, 'assistrh-data-map.png'); }, 'image/png');
  };
  img.onerror = function () { alert('Export PNG indisponible dans ce contexte — utilisez l\'export SVG.'); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
  return str;
}
function download(blob, name) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

/* ---------- init ---------- */
function init() {
  var d = state.data, m = d.meta;
  $('verline').textContent = m.project + ' v' + m.version;
  $('metaline').textContent = 'commit ' + m.commit.slice(0, 10) + ' · analysé le ' + m.analyzedAt + ' · ' + d.items.length + ' items, ' + d.families.length + ' familles';
  $('footmeta').textContent = 'généré le ' + (m.auto.generatedAt || m.analyzedAt) + ' — régénération : tools/inventory-data.py';
  var lv = $('legend-levels');
  Object.keys(m.exploitationLevels).forEach(function (k) {
    var L = m.exploitationLevels[k];
    lv.insertAdjacentHTML('beforeend', '<div class="row"><span class="chip" style="background:' + LEVEL_COLOR[k] + '"></span><span>' + L.emoji + ' ' + esc(L.label) + '</span></div>');
  });
  initFilters();
  initMap();
  render();
  window.__DM = { state: state, stats: stats, exportSVG: function () { return exportFile('svg'); }, render: render, select: select, byId: byId };
}
load();
})();
