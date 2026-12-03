import { field, wire, stack, out, esc } from './_shared.js';
import { mask } from './input-mascara.js';

export const meta = {
  id: 'input-telefone', name: 'Telefone com país', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['telefone', 'celular', 'pais', 'ddi', 'bandeira', 'internacional', 'whatsapp', 'phone', 'mascara'],
  description: 'Seletor de país com bandeira, DDI e busca; a máscara muda conforme o país.',
};

const C = [
  ['br', 'Brasil', '55', '(99) 99999-9999'], ['pt', 'Portugal', '351', '999 999 999'], ['us', 'Estados Unidos', '1', '(999) 999-9999'],
  ['ar', 'Argentina', '54', '99 9999-9999'], ['es', 'Espanha', '34', '999 99 99 99'], ['fr', 'França', '33', '9 99 99 99 99'],
  ['de', 'Alemanha', '49', '9999 9999999'], ['it', 'Itália', '39', '999 999 9999'], ['gb', 'Reino Unido', '44', '9999 999999'],
  ['mx', 'México', '52', '99 9999 9999'], ['cl', 'Chile', '56', '9 9999 9999'], ['jp', 'Japão', '81', '99-9999-9999'],
];
const flag = (c) => `<img class="flag" src="https://flagcdn.com/w40/${c}.png" alt="" loading="lazy">`;
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const CHEV = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 7.5l5 5 5-5"/></svg>';

/** createPhone(el, { country, onChange({ country, e164, valid }) }) */
export function createPhone(root, { country = 'br', onChange } = {}) {
  let cur = C.find((c) => c[0] === country) ?? C[0], act = 0, list = C;
  root.innerHTML = `<div class="ph">${field({ label: 'Telefone', attrs: 'inputmode="tel" autocomplete="tel-national"', clearable: true })}
    <div class="ipop"><input class="ph-search" placeholder="Buscar país ou código…" aria-label="Buscar país"><div class="ph-list" role="listbox"></div></div></div>`;
  const ph = root.firstElementChild, box = ph.querySelector('.fi-box'), input = ph.querySelector('.fi-input');
  const search = ph.querySelector('.ph-search'), lst = ph.querySelector('.ph-list'), label = ph.querySelector('.fi-label');
  box.insertAdjacentHTML('afterbegin', `<button type="button" class="ph-cc" aria-haspopup="listbox" aria-label="Escolher país"></button>`);
  const cc = box.querySelector('.ph-cc');
  wire(root);
  const paintCC = () => { cc.innerHTML = `${flag(cur[0])}+${cur[2]}${CHEV}`; label.style.left = `${cc.offsetLeft + cc.offsetWidth + 10}px`; };
  const emit = () => {
    const d = input.value.replace(/\D/g, '');
    onChange?.({ country: cur[0], e164: d ? `+${cur[2]}${d}` : null, valid: d.length === cur[3].replace(/[^9]/g, '').length });
  };
  const drawList = () => {
    const q = norm(search.value.trim()).replace('+', '');
    list = C.filter((c) => !q || norm(c[1]).includes(q) || c[2].startsWith(q));
    act = Math.max(0, Math.min(act, list.length - 1));
    lst.innerHTML = list.map((c, i) => `<button type="button" class="ph-opt ${c === cur ? 'sel' : ''} ${i === act ? 'active' : ''}" data-i="${i}">${flag(c[0])}<span>${esc(c[1])}</span><small>+${c[2]}</small></button>`).join('')
      || '<p class="in-out" style="padding:10px">Nenhum país</p>';
  };
  const setOpen = (v) => {
    ph.classList.toggle('open', v);
    if (v) { search.value = ''; act = C.indexOf(cur); drawList(); setTimeout(() => search.focus(), 30); lst.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); }
  };
  const choose = (c) => { cur = c; paintCC(); input.value = mask(input.value, cur[3]); setOpen(false); input.focus(); emit(); };
  cc.addEventListener('click', () => setOpen(!ph.classList.contains('open')));
  search.addEventListener('input', () => { act = 0; drawList(); });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { act = Math.min(act + 1, list.length - 1); drawList(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { act = Math.max(act - 1, 0); drawList(); e.preventDefault(); }
    if (e.key === 'Enter' && list[act]) { choose(list[act]); e.preventDefault(); }
    if (e.key === 'Escape') { setOpen(false); cc.focus(); }
  });
  lst.addEventListener('click', (e) => { const b = e.target.closest('.ph-opt'); if (b) choose(list[+b.dataset.i]); });
  input.addEventListener('input', () => { input.value = mask(input.value, cur[3]); emit(); });
  const outside = (e) => { if (!root.isConnected) return document.removeEventListener('pointerdown', outside); if (!ph.contains(e.target)) setOpen(false); };
  document.addEventListener('pointerdown', outside);
  paintCC(); setTimeout(paintCC, 50);
}

export function render(el) {
  const root = stack(el, `<div data-ph></div><p class="in-out"></p>`);
  const o = root.querySelector('.in-out'); o.textContent = out({ country: 'br', e164: null, valid: false });
  createPhone(root.querySelector('[data-ph]'), { onChange: (v) => { o.textContent = out(v); } });
}

export const code = `import { createPhone } from './input-telefone.js';

createPhone(el, { country: 'br', onChange: ({ e164, valid }) => console.log(e164, valid) }); // "+5511987654321"`;
