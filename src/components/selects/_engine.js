import './select.css';

export const DEMO_OPTIONS = [
  'Brasil', 'Argentina', 'Portugal', 'Espanha', 'França', 'Alemanha', 'Itália', 'Japão',
  'Canadá', 'Estados Unidos', 'México', 'Chile', 'Uruguai', 'Noruega', 'Suécia', 'Holanda',
].map((label) => ({ value: label.toLowerCase(), label }));

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let uid = 0;

/**
 * createSelect(el, opts)
 *  options:   [{ value, label, group?, icon?, desc? }]   icon = emoji/texto/HTML (img, svg)
 *  search, multi, placeholder, value, onChange
 *  creatable: permite criar opção digitando (requer search)
 *  load:      async (query) => options   — busca remota (ativa search)
 *  disabled:  boolean
 *  pages:     async (page) => ({ items, more }) — rolagem infinita
 *  favorites: true | [values] — estrela para fixar no topo
 *  editable:  renomear/excluir opções inline (onEdit(options))
 */
export function createSelect(root, opts = {}) {
  const { multi = false, placeholder = 'Selecione…', onChange, creatable = false, load, pages, editable = false, onEdit } = opts;
  const search = opts.search || creatable || !!load;
  const id = `cs-${++uid}`;
  let options = [...(opts.options ?? [])];
  const known = new Map(options.map((o) => [o.value, o]));
  let selected = new Set([].concat(opts.value ?? []));
  let query = '', open = false, active = -1, visible = options, loading = false, disabled = !!opts.disabled, timer, reqId = 0;
  let page = 0, more = !!pages, editing = null;
  const favs = opts.favorites ? new Set(Array.isArray(opts.favorites) ? opts.favorites : []) : null;

  root.innerHTML = `
    <div class="cs ${multi ? 'cs--multi' : ''}">
      <button type="button" class="cs-trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}">
        <span class="cs-value"></span>
        <svg class="cs-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="cs-pop" role="presentation">
        ${search ? `<div class="cs-search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13.5 13.5L17 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input type="text" placeholder="${creatable ? 'Buscar ou criar…' : 'Buscar…'}" aria-label="Buscar opções"><span class="cs-spin" aria-hidden="true"></span></div>` : ''}
        ${multi ? `<div class="cs-actions"><button type="button" data-act="all">Selecionar tudo</button><button type="button" data-act="none">Limpar</button></div>` : ''}
        <ul class="cs-list" role="listbox" id="${id}" ${multi ? 'aria-multiselectable="true"' : ''}></ul>
      </div>
    </div>`;

  const wrap = root.firstElementChild;
  const trigger = wrap.querySelector('.cs-trigger');
  const valueEl = wrap.querySelector('.cs-value');
  const list = wrap.querySelector('.cs-list');
  const input = wrap.querySelector('.cs-search input');

  wrap.addEventListener('pointermove', (e) => {
    const t = e.target.closest('.cs-trigger, .cs-opt'); if (!t) return;
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', `${e.clientX - r.left}px`);
    t.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  const optOf = (v) => known.get(v) ?? { value: v, label: String(v) };
  const lead = (o) => (o.icon ? `<span class="cs-lead">${o.icon}</span>` : '');

  function drawValue() {
    wrap.classList.toggle('is-disabled', disabled); trigger.disabled = disabled;
    if (!selected.size) { valueEl.innerHTML = `<span class="cs-ph">${esc(placeholder)}</span>`; return; }
    if (!multi) { const o = optOf([...selected][0]); valueEl.innerHTML = `${lead(o)}<span class="cs-single">${esc(o.label)}</span>`; return; }
    const vals = [...selected], max = 3;
    valueEl.innerHTML = vals.slice(0, max).map((v) => { const o = optOf(v);
      return `<span class="cs-chip">${o.icon ? `<span class="cs-chip-ic">${o.icon}</span>` : ''}${esc(o.label)}<span class="cs-chip-x" role="button" aria-label="Remover ${esc(o.label)}" data-rm="${esc(String(v))}">×</span></span>`; }).join('')
      + (vals.length > max ? `<span class="cs-chip cs-chip--more">+${vals.length - max}</span>` : '');
  }

  function highlight(label) {
    if (!query) return esc(label);
    const i = norm(label).indexOf(norm(query));
    if (i < 0) return esc(label);
    return esc(label.slice(0, i)) + `<mark>${esc(label.slice(i, i + query.length))}</mark>` + esc(label.slice(i + query.length));
  }

  function computeVisible() {
    visible = load || !query ? options : options.filter((o) => norm(o.label).includes(norm(query)) || (o.desc && norm(o.desc).includes(norm(query))));
    const q = query.trim();
    if (favs) visible = [...visible.filter((o) => favs.has(o.value)).map((o) => ({ ...o, group: 'Favoritos' })), ...visible.filter((o) => !favs.has(o.value)).map((o) => ({ ...o, group: favs.size ? 'Todos' : undefined }))];
    if (creatable && q && !options.some((o) => norm(o.label) === norm(q))) visible = [...visible, { value: q, label: q, create: true }];
  }

  function drawList() {
    computeVisible();
    if (active >= visible.length) active = visible.length - 1;
    let lastGroup;
    const rows = visible.map((o, i) => {
      let head = '';
      if (o.group && o.group !== lastGroup) { head = `<li class="cs-group" role="presentation">${esc(o.group)}</li>`; lastGroup = o.group; }
      if (o.create) return `<li class="cs-opt cs-opt--create ${i === active ? 'is-active' : ''}" role="option" data-i="${i}"><span class="cs-plus">+</span><span class="cs-label">Criar “<b>${esc(o.label)}</b>”</span></li>`;
      const on = selected.has(o.value);
      return head + `<li class="cs-opt ${on ? 'is-on' : ''} ${i === active ? 'is-active' : ''} ${o.desc ? 'has-desc' : ''}" role="option" aria-selected="${on}" data-i="${i}">
        ${multi ? `<span class="cs-box"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` : ''}
        ${lead(o)}
        ${editing === o.value ? `<input class="cs-edit-in" value="${esc(o.label)}" aria-label="Renomear">` : `<span class="cs-label">${highlight(o.label)}${o.desc ? `<small>${esc(o.desc)}</small>` : ''}</span>`}
        ${favs ? `<button type="button" tabindex="-1" class="cs-mini cs-fav ${favs.has(o.value) ? 'on' : ''}" aria-label="Favoritar"><svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg></button>` : ''}
        ${editable && editing !== o.value ? `<span class="cs-tools"><button type="button" tabindex="-1" class="cs-mini cs-edit" aria-label="Renomear"><svg viewBox="0 0 20 20"><path d="M12.5 4.5l3 3L7 16H4v-3z"/></svg></button><button type="button" tabindex="-1" class="cs-mini cs-del" aria-label="Excluir"><svg viewBox="0 0 20 20"><path d="M4.5 6h11M8 6V4.5h4V6M6 6l.7 10h6.6L14 6"/></svg></button></span>` : ''}
        ${!multi ? `<svg class="cs-tick" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}
      </li>`;
    }).join('');
    wrap.classList.toggle('is-loading', loading);
    if (loading && !visible.length) list.innerHTML = Array.from({ length: 4 }, () => `<li class="cs-skel"><span></span></li>`).join('');
    else if (load && !query.trim() && !visible.length) list.innerHTML = `<li class="cs-empty">Digite para buscar…</li>`;
    else if (pages && !options.length && more) list.innerHTML = Array.from({ length: 5 }, () => `<li class="cs-skel"><span></span></li>`).join('');
    else list.innerHTML = rows + (pages && more ? `<li class="cs-skel cs-more"><span></span></li><li class="cs-skel"><span></span></li>` : pages && options.length ? `<li class="cs-end">${options.length} itens · fim da lista</li>` : '') || `<li class="cs-empty">${query ? `Nada encontrado para “${esc(query)}”` : 'Sem opções'}</li>`;
    if (multi) {
      const c = wrap.querySelector('[data-act="none"]');
      c.textContent = selected.size ? `Limpar (${selected.size})` : 'Limpar';
    }
  }

  function fetchRemote() {
    clearTimeout(timer);
    const q = query.trim(), my = ++reqId;
    if (!q) { options = []; loading = false; drawList(); return; }
    loading = true; drawList();
    timer = setTimeout(async () => {
      try {
        const res = await load(q);
        if (my !== reqId) return;
        options = res; res.forEach((o) => known.set(o.value, o));
      } catch { if (my === reqId) options = []; }
      if (my !== reqId) return;
      loading = false; active = 0; drawList();
    }, 250);
  }

  function scrollActive() { list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' }); }

  function setOpen(v) {
    if (open === v || (v && disabled)) return;
    open = v; wrap.classList.toggle('is-open', v); trigger.setAttribute('aria-expanded', v);
    if (v) {
      query = ''; if (input) input.value = '';
      if (load) options = [];
      if (pages && !options.length) loadPage();
      active = Math.max(0, options.findIndex((o) => selected.has(o.value)));
      drawList(); scrollActive();
      if (input) setTimeout(() => input.focus(), 30);
      document.addEventListener('pointerdown', outside, true);
    } else {
      document.removeEventListener('pointerdown', outside, true);
    }
  }
  const outside = (e) => { if (!wrap.contains(e.target)) setOpen(false); };

  function emit() { drawValue(); drawList(); onChange?.(multi ? [...selected] : [...selected][0]); }

  function pick(i) {
    let o = visible[i]; if (!o) return;
    if (o.create) {
      o = { value: o.label, label: o.label }; options.push(o); known.set(o.value, o);
      query = ''; if (input) input.value = '';
      if (multi) { selected.add(o.value); emit(); input?.focus(); return; }
    }
    if (multi) { selected.has(o.value) ? selected.delete(o.value) : selected.add(o.value); active = i; emit(); }
    else { selected = new Set([o.value]); emit(); setOpen(false); trigger.focus(); }
  }

  trigger.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm]');
    if (rm) { selected.forEach((v) => { if (String(v) === rm.dataset.rm) selected.delete(v); }); emit(); return; }
    setOpen(!open);
  });
  async function loadPage() {
    if (!more || loading) return;
    loading = true; drawList();
    const { items, more: m } = await pages(page++);
    items.forEach((o) => known.set(o.value, o)); options = [...options, ...items]; more = m; loading = false; drawList();
  }
  list.addEventListener('scroll', () => { if (pages && list.scrollTop + list.clientHeight > list.scrollHeight - 60) loadPage(); });
  const saveEdit = (inp) => {
    const v = editing, label = inp.value.trim(); editing = null;
    const o = options.find((x) => x.value === v);
    if (o && label) { o.label = label; known.set(v, o); onEdit?.(options); }
    drawValue(); drawList();
  };
  list.addEventListener('click', (e) => {
    const li = e.target.closest('.cs-opt'); if (!li) return;
    const o = visible[+li.dataset.i];
    if (e.target.closest('.cs-fav')) { favs.has(o.value) ? favs.delete(o.value) : favs.add(o.value); drawList(); return; }
    if (e.target.closest('.cs-edit')) { editing = o.value; drawList(); const inp = list.querySelector('.cs-edit-in'); inp.focus(); inp.select();
      inp.addEventListener('keydown', (k) => { k.stopPropagation(); if (k.key === 'Enter') saveEdit(inp); if (k.key === 'Escape') { editing = null; drawList(); } });
      inp.addEventListener('blur', () => editing !== null && saveEdit(inp)); return; }
    if (e.target.closest('.cs-del')) { options = options.filter((x) => x.value !== o.value); selected.delete(o.value); onEdit?.(options); emit(); return; }
    if (e.target.closest('.cs-edit-in')) return;
    pick(+li.dataset.i);
  });
  list.addEventListener('pointermove', (e) => {
    const li = e.target.closest('.cs-opt'); if (!li || +li.dataset.i === active) return;
    active = +li.dataset.i;
    list.querySelectorAll('.cs-opt').forEach((x) => x.classList.toggle('is-active', x === li));
  });
  wrap.querySelector('.cs-actions')?.addEventListener('click', (e) => {
    const a = e.target.dataset.act; if (!a) return;
    if (a === 'all') visible.forEach((o) => !o.create && selected.add(o.value)); else selected.clear();
    emit();
  });
  input?.addEventListener('input', () => { query = input.value; active = 0; list.scrollTop = 0; load ? fetchRemote() : drawList(); });

  wrap.addEventListener('keydown', (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key) && e.target === trigger) { e.preventDefault(); setOpen(true); }
      return;
    }
    if (e.key === 'ArrowDown') { active = Math.min(active + 1, visible.length - 1); drawList(); scrollActive(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { active = Math.max(active - 1, 0); drawList(); scrollActive(); e.preventDefault(); }
    else if (e.key === 'Enter' || (e.key === ' ' && e.target !== input)) { pick(active); e.preventDefault(); }
    else if (e.key === 'Escape') { setOpen(false); trigger.focus(); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key === 'Backspace' && multi && input && !input.value && selected.size) { selected.delete([...selected].pop()); emit(); }
  });

  drawValue();
  return {
    get value() { return multi ? [...selected] : [...selected][0]; },
    set value(v) { selected = new Set([].concat(v ?? [])); drawValue(); drawList(); },
    setOptions(next) { options = [...next]; next.forEach((o) => known.set(o.value, o)); selected = new Set([...selected].filter((v) => next.some((o) => o.value === v))); drawValue(); if (open) drawList(); },
    setDisabled(v) { disabled = v; if (v) setOpen(false); drawValue(); },
    open: () => setOpen(true), close: () => setOpen(false),
  };
}

export function demo(el, cfg, label = 'País') {
  el.innerHTML = `<div class="cs-demo"><label class="cs-demo-label">${label}</label><div></div><p class="cs-demo-out"></p></div>`;
  const out = el.querySelector('.cs-demo-out');
  const show = (v) => { out.textContent = `valor: ${JSON.stringify(v ?? null)}`; };
  show(cfg.multi ? [] : null);
  return createSelect(el.querySelector('.cs-demo > div'), { options: DEMO_OPTIONS, onChange: show, ...cfg });

}
