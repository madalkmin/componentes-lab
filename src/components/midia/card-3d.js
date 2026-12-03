import { stack, scene, reduce } from './_shared.js';

export const meta = {
  id: 'card-3d', name: 'Card com inclinação 3D', category: 'midia', styles: ['soft', 'glass'],
  tags: ['card', '3d', 'tilt', 'inclinar', 'perspectiva', 'hover', 'brilho', 'paralaxe', 'mouse', 'premium'],
  description: 'Card que inclina em 3D seguindo o cursor, com reflexo de luz que acompanha o mouse e camadas internas em paralaxe (translateZ).',
};

/** tilt(card, { max = 12 }) — card deve conter .mx-3d-in */
export function tilt(card, { max = 12 } = {}) {
  const inner = card.querySelector('.mx-3d-in');
  card.addEventListener('pointermove', (e) => {
    if (reduce() || e.pointerType === 'touch') return;
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.classList.add('hot');
    inner.style.setProperty('--ry', `${(x - 0.5) * max * 2}deg`); inner.style.setProperty('--rx', `${(0.5 - y) * max * 2}deg`);
    inner.style.setProperty('--gx', `${x * 100}%`); inner.style.setProperty('--gy', `${y * 100}%`);
  });
  card.addEventListener('pointerleave', () => { card.classList.remove('hot'); inner.style.setProperty('--rx', '0deg'); inner.style.setProperty('--ry', '0deg'); });
}

export function render(el) {
  const C = [['Novo', 'Coleção verão', 'Paisagens douradas'], ['Destaque', 'Viagens', 'Lagos e montanhas'], ['−30%', 'Oferta', 'Noites na cidade']];
  const root = stack(el, `<div class="mx-3d-grid">${C.map(([t, s, b], i) => `<div class="mx-3d"><div class="mx-3d-in" style="${scene([0, 1, 4][i])}"><span class="mx-tg">${t}</span><div class="z"><small>${s}</small><b>${b}</b></div></div></div>`).join('')}</div>`, 'wide');
  root.querySelectorAll('.mx-3d').forEach((c) => tilt(c));
}

export const code = `import { tilt } from './card-3d.js';

// <div class="mx-3d"><div class="mx-3d-in"><div class="z">conteúdo elevado</div></div></div>
tilt(card, { max: 12 });`;
