import { stack, reduce } from './_shared.js';
import { scene } from '../midia/_shared.js';

export const meta = {
  id: 'cursor-personalizado', name: 'Cursor personalizado', category: 'efeitos', styles: ['minimal', 'dark'],
  tags: ['cursor', 'mouse', 'ponteiro', 'personalizado', 'seguir', 'atraso', 'hover', 'blend', 'portfolio', 'interativo'],
  description: 'Cursor com ponto preciso e anel que segue com atraso suave, cresce em links, vira "Ver" em imagens e encolhe ao clicar. Modo blend opcional. Some em telas de toque.',
};

/** customCursor(area, { lag = .18 }) → destroy() — use data-cursor="view|link" nos alvos */
export function customCursor(area, { lag = 0.18 } = {}) {
  area.insertAdjacentHTML('beforeend', '<i class="fx-cur-ring" aria-hidden="true"></i><i class="fx-cur-dot" aria-hidden="true"></i>');
  const ring = area.querySelector('.fx-cur-ring'), dot = area.querySelector('.fx-cur-dot');
  let tx = 0, ty = 0, x = 0, y = 0, t, on = true;
  const k = reduce() ? 1 : lag;
  const loop = () => { x += (tx - x) * k; y += (ty - y) * k; ring.style.transform = `translate(${x}px,${y}px)`; if (on) t = setTimeout(loop, 16); };
  area.addEventListener('pointermove', (e) => {
    const r = area.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; dot.style.transform = `translate(${tx}px,${ty}px)`;
    const tg = e.target.closest('[data-cursor],a,button'), kind = tg ? tg.dataset.cursor || 'link' : '';
    ring.classList.toggle('link', kind === 'link'); ring.classList.toggle('view', kind === 'view'); ring.textContent = kind === 'view' ? 'Ver' : '';
  });
  area.addEventListener('pointerenter', (e) => { const r = area.getBoundingClientRect(); x = tx = e.clientX - r.left; y = ty = e.clientY - r.top; });
  area.addEventListener('pointerdown', () => ring.classList.add('down')); area.addEventListener('pointerup', () => ring.classList.remove('down'));
  loop();
  return () => { on = false; clearTimeout(t); ring.remove(); dot.remove(); };
}

export function render(el) {
  const root = stack(el, `<div class="fx-cz"><div class="fx-cz-items"><a href="#" onclick="return false">Link</a><button type="button">Botão</button></div>
    <div class="fx-cz-items"><div class="fx-ph" data-cursor="view" style="${scene(0)}"></div><div class="fx-ph" data-cursor="view" style="${scene(1)}"></div></div></div>
    <div class="fx-btns"><button type="button" class="fx-btn" data-m>Modo blend: desligado</button></div>`, 'wide');
  const z = root.querySelector('.fx-cz'), stop = customCursor(z);
  const b = root.querySelector('[data-m]'); b.addEventListener('click', () => { const v = z.classList.toggle('blend'); b.textContent = `Modo blend: ${v ? 'ligado' : 'desligado'}`; });
  const o = new MutationObserver(() => { if (!root.isConnected) { stop(); o.disconnect(); } }); o.observe(document.body, { childList: true, subtree: true });
}

export const code = `import { customCursor } from './cursor.js';

// alvos: <img data-cursor="view">, links e botões viram "link" automaticamente
const destroy = customCursor(document.querySelector('.fx-cz'), { lag: 0.18 });`;
