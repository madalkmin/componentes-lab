import { stack, IC, SCENES, scene, reduce } from './_shared.js';

export const meta = {
  id: 'carrossel', name: 'Carrossel', category: 'midia', styles: ['minimal', 'soft'],
  tags: ['carrossel', 'slider', 'slides', 'galeria', 'arrastar', 'swipe', 'autoplay', 'scroll snap', 'banner', 'imagens'],
  description: 'Carrossel com scroll-snap nativo, arrastar com mouse, autoplay com progresso nos pontos (pausa no hover e foco), setas e teclado.',
};

/** createCarousel(el, { slides: [{ html, label }], autoplay = 4000 }) */
export function createCarousel(root, { slides = [], autoplay = 4000, label = 'Carrossel' } = {}) {
  root.innerHTML = `<div class="mx-car ${autoplay && !reduce() ? '' : 'noauto'}" role="region" aria-roledescription="carrossel" aria-label="${label}" style="--ap:${autoplay}ms">
    <div class="mx-track" tabindex="0">${slides.map((s, i) => `<figure class="mx-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${slides.length}" style="margin:0;${s.style || ''}">${s.html}</figure>`).join('')}</div>
    <div class="mx-car-nav"><div class="mx-dots">${slides.map((_, i) => `<button type="button" aria-label="Ir para slide ${i + 1}" data-i="${i}"></button>`).join('')}</div>
    <div class="mx-car-btns"><button type="button" class="mx-ib" data-d="-1" aria-label="Anterior">${IC.l}</button><button type="button" class="mx-ib" data-d="1" aria-label="Próximo">${IC.r}</button></div></div></div>`;
  const car = root.firstElementChild, tr = car.querySelector('.mx-track'), els = [...tr.children], dots = [...car.querySelectorAll('.mx-dots button')];
  let cur = 0, timer;
  const go = (i) => { i = (i + els.length) % els.length; const s = els[i]; tr.scrollTo({ left: s.offsetLeft - (tr.clientWidth - s.offsetWidth) / 2 }); };
  const mark = (i) => { if (i === cur && els[i].classList.contains('cur')) return; cur = i; els.forEach((s, k) => s.classList.toggle('cur', k === i)); dots.forEach((d, k) => { d.removeAttribute('aria-current'); if (k === i) { void d.offsetWidth; d.setAttribute('aria-current', 'true'); } }); arm(); };
  const nearest = () => { const c = tr.scrollLeft + tr.clientWidth / 2; return els.reduce((b, s, i) => (Math.abs(s.offsetLeft + s.offsetWidth / 2 - c) < Math.abs(els[b].offsetLeft + els[b].offsetWidth / 2 - c) ? i : b), 0); };
  const arm = () => { clearTimeout(timer); if (!autoplay || reduce() || car.classList.contains('paused')) return; timer = setTimeout(() => { if (root.isConnected) go(cur + 1); }, autoplay); };
  let st; tr.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => mark(nearest()), 60); });
  car.addEventListener('click', (e) => { const d = e.target.closest('[data-d]'), b = e.target.closest('[data-i]'); if (d) go(cur + +d.dataset.d); if (b) go(+b.dataset.i); });
  tr.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); else return; e.preventDefault(); });
  const pause = (v) => { car.classList.toggle('paused', v); if (v) clearTimeout(timer); else arm(); };
  car.addEventListener('pointerenter', () => pause(true)); car.addEventListener('pointerleave', () => pause(false));
  car.addEventListener('focusin', () => pause(true)); car.addEventListener('focusout', () => pause(false));
  // arrastar com mouse
  let sx, sl, moved;
  tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; sx = e.clientX; sl = tr.scrollLeft; moved = false; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); });
  tr.addEventListener('pointermove', (e) => { if (sx == null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; tr.scrollLeft = sl - dx; });
  tr.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; tr.classList.remove('drag'); const n = nearest(); go(Math.abs(dx) > 40 && n === cur ? cur - Math.sign(dx) : n); });
  tr.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  setTimeout(() => { go(0); mark(0); }, 30);
  return { go, next: () => go(cur + 1), prev: () => go(cur - 1) };
}

export function render(el) {
  const root = stack(el, `<div data-c></div>`, 'wide');
  createCarousel(root.querySelector('[data-c]'), {
    slides: SCENES.map((s, i) => ({ style: scene(i), html: `<figcaption>${s.t}<small>Coleção ${2020 + i} · ${12 + i * 7} fotos</small></figcaption>` })),
  });
}

export const code = `import { createCarousel } from './carrossel.js';

createCarousel(el, {
  autoplay: 4000, // 0 desliga
  slides: fotos.map((f) => ({ html: \`<img src="\${f.src}" alt="\${f.alt}"><figcaption>\${f.titulo}</figcaption>\` })),
});`;
