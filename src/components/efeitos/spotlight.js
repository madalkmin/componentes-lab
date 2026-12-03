import { stack } from './_shared.js';

export const meta = {
  id: 'spotlight', name: 'Spotlight', category: 'efeitos', styles: ['dark'],
  tags: ['spotlight', 'holofote', 'lanterna', 'luz', 'mouse', 'revelar', 'hero', 'grade de pontos', 'mascara', 'escuro'],
  description: 'Holofote que segue o cursor revelando uma grade de pontos e um halo colorido, e texto que se acende só onde a luz passa.',
};

/** spotlight(el) — atualiza --x/--y (px) no elemento conforme o ponteiro; volta ao centro ao sair */
export function spotlight(el, { rest = ['50%', '40%'] } = {}) {
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--x', `${e.clientX - r.left}px`); el.style.setProperty('--y', `${e.clientY - r.top}px`); });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--x', rest[0]); el.style.setProperty('--y', rest[1]); });
}

export function render(el) {
  const root = stack(el, `<div class="fx-spot"><i class="ring2"></i><h3>Ilumine o que importa</h3><p>Mova o cursor por aqui: a grade de pontos e o halo seguem a luz.</p></div>
    <div class="fx-spot" style="padding:38px 28px"><i class="ring2"></i><h3 class="fx-reveal"><span class="base">Passe a luz para ler</span><span class="top" aria-hidden="true">Passe a luz para ler</span></h3></div>`, 'wide');
  root.querySelectorAll('.fx-spot').forEach((s) => spotlight(s));
  const rv = root.querySelector('.fx-reveal'), host = rv.closest('.fx-spot');
  host.addEventListener('pointermove', (e) => { const r = rv.getBoundingClientRect(); rv.style.setProperty('--x', `${e.clientX - r.left}px`); rv.style.setProperty('--y', `${e.clientY - r.top}px`); });
  rv.style.setProperty('--x', '-200px'); host.addEventListener('pointerleave', () => rv.style.setProperty('--x', '-200px'));
}

export const code = `import { spotlight } from './spotlight.js';

// <section class="fx-spot"><h3>Título</h3></section>
spotlight(secao);`;
