import { stack, IC, scene } from './_shared.js';

export const meta = {
  id: 'antes-depois', name: 'Antes e depois', category: 'midia', styles: ['minimal'],
  tags: ['antes e depois', 'comparar', 'comparacao', 'slider', 'imagem', 'reforma', 'edicao', 'filtro', 'before after', 'divisor'],
  description: 'Compara duas imagens arrastando um divisor (ou clicando em qualquer ponto). Acessível por teclado com setas, Home e End.',
};

/** beforeAfter(el, { before: html, after: html, start = 50, labels }) */
export function beforeAfter(root, { before, after, start = 50, labels = ['Antes', 'Depois'], onChange } = {}) {
  root.innerHTML = `<div class="mx-ba" style="--p:${start}%"><div class="af">${after}<span class="lbl">${labels[1]}</span></div><div class="bf">${before}<span class="lbl">${labels[0]}</span></div>
    <i class="mx-hd"></i><button type="button" class="kn" role="slider" aria-label="Posição da comparação" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${start}"><span>${IC.l}${IC.r}</span></button></div>`;
  const ba = root.firstElementChild, kn = ba.querySelector('.kn');
  let p = start;
  const set = (v) => { p = Math.max(0, Math.min(100, v)); ba.style.setProperty('--p', `${p}%`); kn.setAttribute('aria-valuenow', Math.round(p)); onChange?.(p); };
  const at = (e) => { const r = ba.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
  ba.addEventListener('pointerdown', (e) => { ba.setPointerCapture(e.pointerId); ba.classList.add('drag'); set(at(e)); kn.focus({ preventScroll: true }); });
  ba.addEventListener('pointermove', (e) => { if (ba.classList.contains('drag')) set(at(e)); });
  ba.addEventListener('pointerup', () => ba.classList.remove('drag'));
  kn.addEventListener('keydown', (e) => {
    const s = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') set(p - s); else if (e.key === 'ArrowRight') set(p + s); else if (e.key === 'Home') set(0); else if (e.key === 'End') set(100); else return;
    e.preventDefault();
  });
  return { set };
}

export function render(el) {
  const img = (style) => `<div style="position:absolute;inset:0;${style}"></div>`;
  const root = stack(el, `<div data-b></div><p class="mx-out">arraste, clique ou use as setas</p>`, 'wide');
  beforeAfter(root.querySelector('[data-b]'), {
    before: img(`${scene(0)};filter:grayscale(1) contrast(.85) brightness(.9)`),
    after: img(`${scene(0)};filter:saturate(1.25)`),
    labels: ['Original', 'Editada'],
    onChange: (p) => { root.querySelector('.mx-out').textContent = `${Math.round(p)}%`; },
  });
}

export const code = `import { beforeAfter } from './antes-depois.js';

beforeAfter(el, {
  before: '<img src="antes.jpg" alt="Sala antes da reforma">',
  after: '<img src="depois.jpg" alt="Sala depois da reforma">',
  start: 50, labels: ['Antes', 'Depois'],
});`;
