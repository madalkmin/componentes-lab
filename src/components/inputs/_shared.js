import './inputs.css';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let uid = 0;
export const nid = (p = 'fi') => `${p}-${++uid}`;

const P = (d) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  mail: P('<rect x="2.5" y="4" width="15" height="12" rx="2.5"/><path d="M3 5.5l7 5 7-5"/>'),
  user: P('<circle cx="10" cy="7" r="3.2"/><path d="M3.5 17c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/>'),
  lock: P('<rect x="4" y="9" width="12" height="8.5" rx="2"/><path d="M6.5 9V6.5a3.5 3.5 0 017 0V9"/>'),
  eye: P('<path d="M1.8 10S5 4 10 4s8.2 6 8.2 6-3.2 6-8.2 6-8.2-6-8.2-6z"/><circle cx="10" cy="10" r="2.6"/>'),
  eyeOff: P('<path d="M3 3l14 14M8.3 4.3A8 8 0 0110 4c5 0 8.2 6 8.2 6a14 14 0 01-2.6 3.3M5.2 6.1A14 14 0 001.8 10S5 16 10 16a7.6 7.6 0 004-1.1"/><path d="M8.2 8.3a2.6 2.6 0 003.5 3.5"/>'),
  search: P('<circle cx="9" cy="9" r="5.5"/><path d="M13.5 13.5L17 17"/>'),
  x: P('<path d="M6 6l8 8M14 6l-8 8"/>'),
  check: P('<path d="M4.5 10.5l3.5 3.5 7.5-8"/>'),
  alert: P('<circle cx="10" cy="10" r="7.5"/><path d="M10 6.5v4M10 13.5h.01"/>'),
  phone: P('<path d="M5 2.5h3l1.5 4-2 1.2a9 9 0 004.8 4.8l1.2-2 4 1.5v3a2 2 0 01-2 2A14.5 14.5 0 013 4.5a2 2 0 012-2z"/>'),
  card: P('<rect x="2" y="4.5" width="16" height="11" rx="2"/><path d="M2 8h16M5 12.5h3"/>'),
  pin: P('<path d="M10 18s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z"/><circle cx="10" cy="8" r="2.2"/>'),
  cal: P('<rect x="3" y="4" width="14" height="13" rx="2"/><path d="M3 8h14M7 2.5v3M13 2.5v3"/>'),
  id: P('<rect x="2.5" y="4" width="15" height="12" rx="2"/><circle cx="7.5" cy="9" r="1.8"/><path d="M5 13.2c.5-1.2 1.4-1.8 2.5-1.8s2 .6 2.5 1.8M12 8h3M12 11h3"/>'),
  upload: P('<path d="M10 13V3.5M6 7l4-4 4 4M3.5 13v2a2 2 0 002 2h9a2 2 0 002-2v-2"/>'),
  file: P('<path d="M11.5 2.5H6a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V7z"/><path d="M11.5 2.5V7H16"/>'),
  clock: P('<circle cx="10" cy="10" r="7.5"/><path d="M10 6v4l2.5 2"/>'),
  minus: P('<path d="M5 10h10"/>'),
  plus: P('<path d="M10 5v10M5 10h10"/>'),
};

/** Campo com label flutuante. Retorna HTML. */
export function field({ id = nid(), label, icon, type = 'text', value = '', clearable = false, attrs = '', trailing = '', hint = '' }) {
  return `<div class="fi" data-field>
    <div class="fi-box">
      ${icon ? `<span class="fi-ic">${ICONS[icon] ?? icon}</span>` : ''}
      <input class="fi-input" id="${id}" type="${type}" placeholder=" " value="${esc(value)}" ${attrs}>
      <label class="fi-label" for="${id}">${esc(label)}</label>
      ${clearable ? `<button type="button" class="fi-btn fi-clear" aria-label="Limpar" tabindex="-1">${ICONS.x}</button>` : ''}
      ${trailing}
      <span class="fi-state" aria-hidden="true"></span>
    </div>
    <p class="fi-msg" data-hint="${esc(hint)}">${esc(hint)}</p>
  </div>`;
}

/** Define estado visual: 'error' | 'success' | null */
export function setState(fi, state, msg) {
  fi.dataset.state = state ?? '';
  const m = fi.querySelector('.fi-msg');
  m.textContent = msg ?? m.dataset.hint;
  fi.querySelector('.fi-state').innerHTML = state === 'error' ? ICONS.alert : state === 'success' ? ICONS.check : '';
}

/** Liga comportamentos genéricos (brilho do mouse, limpar, filled). Chamar uma vez por container. */
export function wire(root) {
  root.querySelectorAll('[data-field]').forEach((fi) => {
    const input = fi.querySelector('input, textarea');
    const sync = () => fi.classList.toggle('is-filled', !!input.value);
    input.addEventListener('input', sync); sync();
    fi.querySelector('.fi-clear')?.addEventListener('click', () => {
      input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus();
    });
  });
}

document.addEventListener('pointermove', (e) => {
  const t = e.target.closest?.('.fi-box, .glow'); if (!t) return;
  const r = t.getBoundingClientRect();
  t.style.setProperty('--mx', `${e.clientX - r.left}px`);
  t.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });

export function stack(el, html, cls = '') { el.innerHTML = `<div class="in-demo ${cls}">${html}</div>`; return el.firstElementChild; }
export const out = (v) => `valor: ${JSON.stringify(v)}`;
