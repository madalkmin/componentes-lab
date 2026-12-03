import { stack, IC, esc, pushLayer, lockScroll, trapFocus } from './_shared.js';

export const meta = {
  id: 'lightbox', name: 'Lightbox de imagens', category: 'overlays', styles: ['minimal', 'dark'],
  tags: ['lightbox', 'galeria', 'imagem', 'foto', 'zoom', 'ampliar', 'carrossel', 'visualizador', 'arrastar', 'swipe'],
  description: 'Abre a partir da miniatura, zoom com duplo clique ou roda, arrastar para mover, setas e swipe.',
};

/** openLightbox(images: [{ src, title, caption }], index) */
export function openLightbox(images, index = 0) {
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Visualizador de imagens'); lb.tabIndex = -1;
  lb.innerHTML = `<div class="lb-stage"><img class="lb-img" src="${images[index].src}" alt="${esc(images[index].title ?? '')}" draggable="false"></div>
    <button class="lb-btn lb-prev" type="button" aria-label="Anterior">${IC.left}</button><button class="lb-btn lb-next" type="button" aria-label="Próxima">${IC.right}</button>
    <button class="lb-btn lb-zoom" type="button" aria-label="Zoom">${IC.zoom}</button><button class="lb-btn lb-close" type="button" aria-label="Fechar">${IC.x}</button>
    <div class="lb-cap"><div></div><div class="lb-dots">${images.map(() => '<i></i>').join('')}</div></div>`;
  document.body.append(lb);
  const img = lb.querySelector('.lb-img'), cap = lb.querySelector('.lb-cap div');
  let i = index, z = 1, tx = 0, ty = 0;
  const apply = () => { img.style.transform = `translate(${tx}px,${ty}px) scale(${z})`; img.classList.toggle('zoomed', z > 1); };
  const reset = () => { z = 1; tx = ty = 0; apply(); };
  const show = (n, dir = 0) => {
    i = (n + images.length) % images.length; const im = images[i];
    img.src = im.src; img.alt = im.title ?? ''; reset();
    img.classList.remove('slide-l', 'slide-r'); void img.offsetWidth; if (dir) img.classList.add(dir > 0 ? 'slide-r' : 'slide-l');
    cap.innerHTML = `<b>${esc(im.title ?? '')}</b>${esc(im.caption ?? '')} · ${i + 1}/${images.length}`;
    lb.querySelectorAll('.lb-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  };
  const zoomTo = (nz, cx, cy) => {
    const r = img.getBoundingClientRect(), ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2);
    const f = nz / z; tx = (tx - ox) * f + ox; ty = (ty - oy) * f + oy; z = nz; if (z <= 1) { z = 1; tx = ty = 0; } apply();
  };
  const unlock = lockScroll(), untrap = trapFocus(lb, lb);
  let closed = false;
  const close = () => { if (closed) return; closed = true; unlayer(); untrap(); unlock(); document.removeEventListener('keydown', key); lb.classList.add('out'); setTimeout(() => lb.remove(), 200); };
  const unlayer = pushLayer(close);
  const key = (e) => { if (e.key === 'ArrowRight') show(i + 1, 1); if (e.key === 'ArrowLeft') show(i - 1, -1); if (e.key === '+' || e.key === '=') zoomTo(Math.min(4, z * 1.5), innerWidth / 2, innerHeight / 2); if (e.key === '-') zoomTo(Math.max(1, z / 1.5), innerWidth / 2, innerHeight / 2); };
  document.addEventListener('keydown', key);
  lb.querySelector('.lb-prev').onclick = () => show(i - 1, -1);
  lb.querySelector('.lb-next').onclick = () => show(i + 1, 1);
  lb.querySelector('.lb-close').onclick = close;
  lb.querySelector('.lb-zoom').onclick = () => zoomTo(z > 1 ? 1 : 2.2, innerWidth / 2, innerHeight / 2);
  img.addEventListener('dblclick', (e) => zoomTo(z > 1 ? 1 : 2.4, e.clientX, e.clientY));
  lb.addEventListener('wheel', (e) => { e.preventDefault(); zoomTo(Math.min(4, Math.max(1, z * (e.deltaY < 0 ? 1.15 : 0.87))), e.clientX, e.clientY); }, { passive: false });
  lb.addEventListener('pointerdown', (e) => { if (e.target === lb || e.target.classList.contains('lb-stage')) { lb._bg = true; } });
  lb.addEventListener('click', (e) => { if (lb._bg && (e.target === lb || e.target.classList.contains('lb-stage')) && z === 1) close(); lb._bg = false; });
  let drag = null;
  img.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, tx, ty, moved: false }; img.setPointerCapture(e.pointerId); img.classList.add('panning'); });
  img.addEventListener('pointermove', (e) => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (z > 1) { tx = drag.tx + dx; ty = drag.ty + dy; } else { tx = dx; ty = dy * 0.3; img.style.opacity = String(1 - Math.min(0.5, Math.abs(dx) / 600)); }
    apply();
  });
  const end = (e) => {
    if (!drag) return; img.classList.remove('panning'); img.style.opacity = '';
    const dx = e.clientX - drag.x; const was = drag; drag = null;
    if (z === 1) { if (dx < -70) show(i + 1, 1); else if (dx > 70) show(i - 1, -1); else reset(); }
    void was;
  };
  img.addEventListener('pointerup', end); img.addEventListener('pointercancel', end);
  show(i);
  return { close, show };
}

const scene = (a, b, c, sun, k) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#s)"/><circle cx="${300 + k * 140}" cy="${260 + (k % 2) * 60}" r="90" fill="${sun}" opacity=".9"/><path d="M0 560 L${200 + k * 30} ${360 + k * 10} L${460 + k * 20} 520 L${700 - k * 15} ${330 + k * 15} L1000 500 L1200 ${400 + k * 10} V800 H0Z" fill="${c}" opacity=".85"/><path d="M0 650 L300 540 L620 640 L900 560 L1200 640 V800 H0Z" fill="${c}"/></svg>`)}`;
const IMGS = [
  { src: scene('#fbcfe8', '#fde68a', '#7c3aed', '#fff7ed', 0), title: 'Amanhecer', caption: 'Serra da Mantiqueira' },
  { src: scene('#bae6fd', '#e0f2fe', '#0f766e', '#fef9c3', 1), title: 'Lago', caption: 'Patagônia' },
  { src: scene('#1e1b4b', '#6d28d9', '#0f172a', '#fde68a', 2), title: 'Noite', caption: 'Atacama' },
  { src: scene('#fed7aa', '#fca5a5', '#9a3412', '#fffbeb', 3), title: 'Deserto', caption: 'Jalapão' },
  { src: scene('#d9f99d', '#ecfccb', '#166534', '#ffffff', 1), title: 'Campos', caption: 'Toscana' },
  { src: scene('#c7d2fe', '#f5d0fe', '#4338ca', '#fdf4ff', 2), title: 'Crepúsculo', caption: 'Lofoten' },
];

export function render(el) {
  const root = stack(el, `<div class="lb-grid">${IMGS.map((im, k) => `<button class="lb-thumb" type="button" data-k="${k}" aria-label="Abrir ${im.title}"><img src="${im.src}" alt="${im.title}"></button>`).join('')}</div>
    <p class="ov-out">Duplo clique ou roda do mouse para zoom · arraste para mover/trocar · ← →</p>`);
  root.querySelector('.lb-grid').addEventListener('click', (e) => { const t = e.target.closest('[data-k]'); if (t) openLightbox(IMGS, +t.dataset.k); });
}

export const code = `import { openLightbox } from './lightbox.js';

openLightbox([{ src: 'foto1.jpg', title: 'Praia', caption: 'Bahia' }, { src: 'foto2.jpg' }], 0);`;
