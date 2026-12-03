import { stack, out } from './_shared.js';

export const meta = {
  id: 'rating', name: 'Avaliação (estrelas)', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['avaliacao', 'estrelas', 'rating', 'nota', 'review', 'feedback', 'meia estrela'],
  description: 'Estrelas com meia nota, prévia ao passar o mouse, rótulo, teclado e versão somente leitura.',
};

const STAR = '<path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z" fill="currentColor"/>';
const LABELS = ['', 'Péssimo', 'Ruim', 'Ok', 'Bom', 'Excelente'];

/** createRating(el, { value, max, half, readonly, size, onChange }) */
export function createRating(root, { value = 0, max = 5, half = true, readonly = false, size = '', onChange, label = true } = {}) {
  root.innerHTML = `<div class="rt ${size}" ${readonly ? '' : 'tabindex="0" role="slider"'} aria-valuemin="0" aria-valuemax="${max}">
    ${Array.from({ length: max }, () => `<span class="rt-star"><svg class="bg" viewBox="0 0 24 24">${STAR}</svg><svg class="fg" viewBox="0 0 24 24">${STAR}</svg></span>`).join('')}
    ${label ? '<span class="rt-txt"></span>' : ''}</div>`;
  const rt = root.firstElementChild, stars = [...rt.querySelectorAll('.rt-star')], txt = rt.querySelector('.rt-txt');
  const paint = (v, hover) => {
    stars.forEach((s, i) => { s.style.setProperty('--f', `${Math.max(0, Math.min(1, v - i)) * 100}%`); s.classList.toggle('hot', hover && Math.ceil(v) === i + 1); });
    if (txt) { txt.textContent = v ? `${String(v).replace('.', ',')} · ${LABELS[Math.ceil(v)] ?? ''}` : 'Sem nota'; txt.style.color = hover ? 'var(--c-text)' : ''; }
    rt.setAttribute('aria-valuenow', v);
  };
  const at = (e) => { const s = e.target.closest('.rt-star'); if (!s) return null; const i = stars.indexOf(s); const r = s.getBoundingClientRect();
    return half && e.clientX - r.left < r.width / 2 ? i + 0.5 : i + 1; };
  const set = (v) => { value = v === value ? 0 : v; rt.classList.remove('pop'); void rt.offsetWidth; if (value) rt.classList.add('pop'); stars.forEach((s, i) => (s.style.animationDelay = `${i * 40}ms`)); paint(value); onChange?.(value); };
  if (!readonly) {
    rt.addEventListener('pointermove', (e) => { const v = at(e); if (v) paint(v, true); });
    rt.addEventListener('pointerleave', () => paint(value));
    rt.addEventListener('click', (e) => { const v = at(e); if (v) set(v); });
    rt.addEventListener('keydown', (e) => { const st = half ? 0.5 : 1; const d = { ArrowRight: st, ArrowUp: st, ArrowLeft: -st, ArrowDown: -st }[e.key];
      if (d) { e.preventDefault(); value = Math.max(0, Math.min(max, value + d)); paint(value); onChange?.(value); } });
  }
  paint(value);
  return { get value() { return value; } };
}

export function render(el) {
  const root = stack(el, `<div><span class="in-lbl">Como foi sua experiência?</span><div data-a></div></div>
    <div><span class="in-lbl">Somente leitura (4,5)</span><div data-b></div></div><p class="in-out"></p>`);
  const o = root.querySelector('.in-out'); o.textContent = out(0);
  createRating(root.querySelector('[data-a]'), { onChange: (v) => { o.textContent = out(v); } });
  createRating(root.querySelector('[data-b]'), { value: 4.5, readonly: true, size: 'sm', label: false });
}

export const code = `import { createRating } from './rating.js';

createRating(el, { value: 0, half: true, onChange: (nota) => console.log(nota) });
createRating(el2, { value: 4.5, readonly: true, size: 'sm', label: false });`;
