import './formularios.css';

const P = (d, w = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  mail: P('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>'), lock: P('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>'),
  eye: P('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), eyeOff: P('<path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3 3.9M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 005.4-1.6M9.9 9.9a3 3 0 004.2 4.2"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6), x: P('<path d="M6 6l12 12M18 6L6 18"/>', 2.2), card: P('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/>'),
  user: P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'), pin: P('<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  search: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'), chev: P('<path d="M6 9l6 6 6-6"/>', 2.2), shield: P('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function stack(el, html, cls = '') { el.innerHTML = `<div class="fm-demo ${cls}">${html}</div>`; return el.firstElementChild; }
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/** campo com label, ícone e mensagem */
export const field = ({ id, label, type = 'text', icon = '', ph = '', auto = '', extra = '', mode = '' }) => `<div class="fm-f" data-f="${id}"><label for="${id}">${esc(label)}</label>
  <div class="fm-in">${icon}<input id="${id}" name="${id}" type="${type}" placeholder="${esc(ph)}" ${auto ? `autocomplete="${auto}"` : ''} ${mode ? `inputmode="${mode}"` : ''} aria-describedby="${id}-m">${extra}</div><small class="fm-msg" id="${id}-m" aria-live="polite"></small></div>`;
/** marca erro/ok num campo */
export function mark(root, id, err) {
  const f = root.querySelector(`[data-f="${id}"]`), inp = f.querySelector('input,select');
  f.classList.toggle('err', !!err); f.classList.toggle('ok', err === ''); inp.setAttribute('aria-invalid', !!err); f.querySelector('.fm-msg').textContent = err || '';
  if (err) { f.classList.remove('shk'); void f.offsetWidth; f.classList.add('shk'); }
  return !err;
}
