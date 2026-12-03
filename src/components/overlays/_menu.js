import { IC, esc, position, pushLayer, onOutside } from './_shared.js';

/**
 * Motor de menu usado pelo dropdown e pelo menu de contexto.
 * items: [{ label, icon, kbd, danger, disabled, value, sub: [...], type: 'check'|'radio', checked, group } | { sep: true } | { heading } | { html }]
 * openMenu(anchor | {x,y}, items, { placement, onSelect(item), onClose }) → { close }
 */
export function openMenu(anchor, items, { placement = 'bottom-start', onSelect, onClose, parent } = {}) {
  const el = document.createElement('div');
  el.className = 'fl mn'; el.setAttribute('role', 'menu'); el.tabIndex = -1;
  el.innerHTML = items.map((it, i) => {
    if (it.sep) return '<div class="mn-sep" role="separator"></div>';
    if (it.heading) return `<div class="mn-lbl">${esc(it.heading)}</div>`;
    if (it.html) return it.html;
    const role = it.type === 'check' ? 'menuitemcheckbox' : it.type === 'radio' ? 'menuitemradio' : 'menuitem';
    const lead = it.type === 'check' ? `<span class="mn-chk">${IC.check}</span>` : it.type === 'radio' ? '<span class="mn-dot"></span>' : it.icon ?? '';
    return `<button type="button" class="mn-it ${it.danger ? 'danger' : ''}" role="${role}" data-i="${i}" ${it.disabled ? 'disabled' : ''} ${it.type ? `aria-checked="${!!it.checked}"` : ''} ${it.sub ? 'aria-haspopup="menu"' : ''} tabindex="-1">
      ${lead}<span>${esc(it.label)}</span>${it.kbd ? `<kbd>${esc(it.kbd)}</kbd>` : ''}${it.sub ? `<svg class="mn-sub" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7.5 5l5 5-5 5"/></svg>` : ''}</button>`;
  }).join('');
  document.body.append(el);
  const rect = anchor.getBoundingClientRect ? anchor : { getBoundingClientRect: () => ({ left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0, height: 0 }) };
  const place = () => position(rect, el, { placement, offset: parent ? -4 : 6 });
  place();
  // ancorado a um elemento: acompanha a rolagem; aberto num ponto (clique direito): fecha ao rolar
  const onScroll = (e) => { if (el.contains(e.target)) return; if (!anchor.getBoundingClientRect) return close();
    const r = anchor.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return close(); place(); };
  document.addEventListener('scroll', onScroll, true); window.addEventListener('resize', onScroll);
  const btns = () => [...el.querySelectorAll('.mn-it:not(:disabled)')];
  let act = -1, child = null, closed = false, hoverT;
  const setAct = (i, focus = true) => { const b = btns(); act = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('act', k === act)); if (focus) b[act]?.focus({ preventScroll: true }); };
  const closeChild = () => { child?.close(true); child = null; };
  const openSub = (btn) => {
    const it = items[+btn.dataset.i]; if (!it.sub || child?.btn === btn) return;
    closeChild();
    child = openMenu(btn, it.sub, { placement: 'right-start', parent: api, onSelect: (x) => { onSelect?.(x); close(); } });
    child.btn = btn;
  };
  const close = (silent) => {
    if (closed) return; closed = true; closeChild(); unlayer(); offOut?.();
    document.removeEventListener('scroll', onScroll, true); window.removeEventListener('resize', onScroll);
    el.classList.add('out'); setTimeout(() => el.remove(), 120);
    if (!silent) onClose?.();
  };
  const api = { close, el };
  const unlayer = pushLayer(() => close());
  const offOut = parent ? null : onOutside([el], (e) => { if (!e.target.closest('.mn')) close(); });
  el.addEventListener('pointermove', (e) => {
    const b = e.target.closest('.mn-it'); if (!b || b.disabled) return;
    const i = btns().indexOf(b); if (i !== act) setAct(i, false);
    clearTimeout(hoverT); hoverT = setTimeout(() => { if (items[+b.dataset.i].sub) openSub(b); else closeChild(); }, 120);
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.mn-it'); if (!b || b.disabled) return;
    const it = items[+b.dataset.i];
    if (it.sub) { openSub(b); child?.el.querySelector('.mn-it')?.focus(); return; }
    if (it.type === 'check') { it.checked = !it.checked; b.setAttribute('aria-checked', it.checked); onSelect?.(it); return; }
    if (it.type === 'radio') { items.filter((x) => x.group === it.group).forEach((x) => (x.checked = x === it)); el.querySelectorAll('[role=menuitemradio]').forEach((x) => { const o = items[+x.dataset.i]; if (o.group === it.group) x.setAttribute('aria-checked', !!o.checked); }); onSelect?.(it); return; }
    onSelect?.(it); close(); if (parent) parent.close();
  });
  el.addEventListener('keydown', (e) => {
    const b = btns();
    if (e.key === 'ArrowDown') { e.preventDefault(); setAct(act + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(act - 1); }
    else if (e.key === 'Home') { e.preventDefault(); setAct(0); }
    else if (e.key === 'End') { e.preventDefault(); setAct(b.length - 1); }
    else if (e.key === 'ArrowRight' && b[act] && items[+b[act].dataset.i].sub) { e.preventDefault(); openSub(b[act]); setTimeout(() => child?.focusFirst(), 20); }
    else if (e.key === 'ArrowLeft' && parent) { e.preventDefault(); e.stopPropagation(); close(true); child?.btn; parent.el.querySelector('.mn-it.act')?.focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b[act]?.click(); }
    else if (e.key === 'Tab') { e.preventDefault(); close(); }
    else if (e.key.length === 1) { const k = e.key.toLowerCase(); const i = b.findIndex((x, n) => n > act && x.textContent.trim().toLowerCase().startsWith(k)); const j = i >= 0 ? i : b.findIndex((x) => x.textContent.trim().toLowerCase().startsWith(k)); if (j >= 0) setAct(j); }
    if (parent) e.stopPropagation();
  });
  api.focusFirst = () => setAct(0);
  setTimeout(() => (parent ? null : el.focus({ preventScroll: true })), 20);
  return api;
}
