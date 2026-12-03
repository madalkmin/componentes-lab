import { CATEGORIES, STYLES, COMPONENTS } from './core/registry.js';
import { search } from './core/search.js';
import { mountCustomizer } from './core/theme.js';

const $ = (s) => document.querySelector(s);
const LABELS = Object.fromEntries([...CATEGORIES, ...STYLES].map((x) => [x.id, x.label]));
const state = { style: null };

function filtered() {
  return COMPONENTS;
}

const openGroups = new Set(JSON.parse(localStorage.getItem('clab-open') || '[]'));
const saveOpen = () => localStorage.setItem('clab-open', JSON.stringify([...openGroups]));
let query = '';

function renderNav() {
  const q = query.trim();
  const list = q ? search(filtered(), q, LABELS) : filtered();
  const current = location.hash.split('/')[2];
  const html = CATEGORIES.map((cat) => {
    const items = list.filter((c) => c.category === cat.id);
    if (q && !items.length) return '';
    const isOpen = q || openGroups.has(cat.id) || items.some((c) => c.id === current);
    return `<div class="nav-group ${isOpen ? 'open' : ''}" data-cat="${cat.id}">
      <button class="nav-title" aria-expanded="${!!isOpen}"><svg class="nav-chev" viewBox="0 0 20 20"><path d="M7.5 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>${cat.label}<span>${items.length}</span></button>
      <div class="nav-items"><div>${items.map((c) => `<a href="#/c/${c.id}" class="nav-item ${c.id === current ? 'active' : ''}">${c.name}</a>`).join('') || '<span class="nav-none">Vazio por enquanto</span>'}</div></div></div>`;
  }).join('');
  $('#nav').innerHTML = html || `<p class="nav-none">Nada encontrado para “${q.replace(/</g, '&lt;')}”</p>`;
}

$('#nav').addEventListener('click', (e) => {
  const t = e.target.closest('.nav-title'); if (!t || query.trim()) return;
  const g = t.parentElement, id = g.dataset.cat;
  const open = !g.classList.contains('open');
  g.classList.toggle('open', open); t.setAttribute('aria-expanded', open);
  open ? openGroups.add(id) : openGroups.delete(id); saveOpen();
});

const card = (c) => `<a class="card" data-id="${c.id}" href="#/c/${c.id}"><strong>${c.name}</strong><p>${c.description ?? ''}</p>
  <div class="tags">${(c.styles ?? []).map((s) => `<span>${LABELS[s] ?? s}</span>`).join('')}</div></a>`;

function grid(title, items, sub = '') {
  return `<h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}
    ${items.length ? `<div class="grid">${items.map(card).join('')}</div>`
      : `<div class="empty">Nenhum componente aqui ainda. Bora construir o primeiro.</div>`}`;
}

let renderedCat = null, spy;

function renderCategory(catId) {
  const cat = CATEGORIES.find((x) => x.id === catId);
  const items = filtered().filter((c) => c.category === catId);
  const view = $('#view');
  if (!items.length) { view.innerHTML = grid(cat?.label ?? catId, [], cat?.hint); return; }
  view.innerHTML = `<h1>${cat?.label ?? catId}</h1><p class="muted">${items.length} componentes${cat?.hint ? ` · ${cat.hint}` : ''}</p>
    ${items.map((c) => `<section class="comp" id="comp-${c.id}" data-id="${c.id}">
      <div class="comp-head"><h2><a href="#/c/${c.id}">${c.name}</a></h2>
        <div class="tags">${(c.styles ?? []).map((s) => `<span>${LABELS[s] ?? s}</span>`).join('')}</div></div>
      <p class="muted">${c.description ?? ''}</p>
      <div class="preview"></div>
      ${c.code ? `<details class="code-wrap"><summary>Ver código</summary><pre class="code"><code></code></pre></details>` : ''}
    </section>`).join('')}`;
  items.forEach((c) => {
    const sec = view.querySelector(`#comp-${c.id}`);
    if (c.code) sec.querySelector('code').textContent = c.code;
    c.render(sec.querySelector('.preview'));
  });
  // destaca na sidebar o componente visível
  spy?.disconnect();
  spy = new IntersectionObserver((entries) => {
    const vis = entries.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top)[0];
    if (!vis) return;
    const id = vis.target.dataset.id;
    document.querySelectorAll('.nav-item').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#/c/${id}`));
  }, { rootMargin: '-15% 0px -70% 0px' });
  view.querySelectorAll('.comp').forEach((s) => spy.observe(s));
}

var route = function () {
  const [, kind, id] = location.hash.split('/');
  const view = $('#view');
  renderNav();
  if (kind === 'c') {
    const c = COMPONENTS.find((x) => x.id === id);
    if (!c) { renderedCat = null; view.innerHTML = grid('Não encontrado', []); return; }
    const isNew = renderedCat !== c.category;
    if (isNew) { renderCategory(c.category); renderedCat = c.category; }
    const go = (b) => document.getElementById(`comp-${c.id}`)?.scrollIntoView({ behavior: b, block: 'start' });
    requestAnimationFrame(() => go(isNew ? 'auto' : 'smooth'));
    if (isNew) setTimeout(() => go('auto'), 400);
  } else if (kind === 't') {
    renderCategory(id); renderedCat = id; window.scrollTo({ top: 0 });
  } else {
    renderedCat = null; spy?.disconnect();
    view.innerHTML = grid('Todos os componentes', filtered(), `${COMPONENTS.length} componentes · ${CATEGORIES.length} tipos`);
  }
}

// Busca na sidebar
const input = $('#sideSearch');
input.addEventListener('input', () => { query = input.value; renderNav(); });
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { const first = $('#nav .nav-item'); if (first) { location.hash = first.getAttribute('href'); input.blur(); } }
  if (e.key === 'Escape') { input.value = ''; query = ''; renderNav(); input.blur(); }
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.focus(); input.select(); }
  else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); pInput.focus(); }
});

$('#themeToggle').addEventListener('click', () => { const c = $('#customizer'); c.hidden = !c.hidden; });

mountCustomizer($('#customizer'));
window.addEventListener('hashchange', () => route());

// Busca da página (filtra os componentes visíveis)
const pInput = $('#pageSearch'), pBox = $('#pageSearchBox');
function applyPageSearch() {
  const q = pInput.value.trim();
  const els = [...document.querySelectorAll('#view .comp, #view .card')];
  const ids = els.map((e) => e.dataset.id);
  const pool = COMPONENTS.filter((c) => ids.includes(c.id));
  const hits = new Set((q ? search(pool, q, LABELS) : pool).map((c) => c.id));
  let n = 0;
  els.forEach((e) => { const on = hits.has(e.dataset.id); e.hidden = !on; if (on) n++; });
  pBox.classList.toggle('has-q', !!q);
  $('#pageCount').textContent = els.length ? (q ? `${n} de ${els.length}` : `${els.length}`) : '';
  let empty = $('#view .ps-empty');
  if (q && !n && els.length) {
    if (!empty) { empty = document.createElement('div'); empty.className = 'empty ps-empty'; $('#view').append(empty); }
    empty.textContent = `Nenhum componente encontrado para “${q}”`;
  } else empty?.remove();
}
pInput.addEventListener('input', applyPageSearch);
pInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { pInput.value = ''; applyPageSearch(); pInput.blur(); }
  if (e.key === 'Enter') { const f = document.querySelector('#view .comp:not([hidden]), #view .card:not([hidden])'); f?.scrollIntoView({ behavior: 'smooth', block: 'start' }); pInput.blur(); }
});
$('#pageClear').addEventListener('click', () => { pInput.value = ''; applyPageSearch(); pInput.focus(); });
const _route = route;
route = function () {
  const [, kind, id] = location.hash.split('/');
  const cat = kind === 'c' ? COMPONENTS.find((c) => c.id === id)?.category : kind === 't' ? id : null;
  const label = cat ? LABELS[cat] : null;
  if (pInput.dataset.scope !== (cat ?? 'all')) { pInput.value = ''; pInput.dataset.scope = cat ?? 'all'; }
  pInput.placeholder = label ? `Buscar em ${label}…` : 'Buscar em todos os componentes…';
  _route(); applyPageSearch();
};
route();
