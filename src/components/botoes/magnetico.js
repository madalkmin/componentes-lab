import { stack, IC, reduce } from './_shared.js';

export const meta = {
  id: 'botao-magnetico', name: 'Botão magnético', category: 'botoes', styles: ['minimal', 'soft'],
  tags: ['botao', 'magnetico', 'atrair', 'mouse', 'hover', 'cta', 'interativo', 'premium', 'efeito'],
  description: 'Botão que é puxado na direção do cursor quando ele se aproxima e volta com mola ao sair. Conteúdo interno se move em paralaxe.',
};

/** magnetic(btn, { strength = .35, radius = 90 }) → destroy() */
export function magnetic(btn, { strength = 0.35, radius = 90 } = {}) {
  const inner = btn.querySelector('.bt-mag-in');
  const move = (e) => {
    if (reduce()) return;
    const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy, reach = Math.max(r.width, r.height) / 2 + radius;
    if (Math.hypot(dx, dy) > reach) return reset();
    btn.classList.add('near');
    btn.style.transform = `translate(${dx * strength}px,${dy * strength}px)`;
    if (inner) inner.style.transform = `translate(${dx * strength * 0.4}px,${dy * strength * 0.4}px)`;
  };
  const reset = () => { btn.classList.remove('near'); btn.style.transform = ''; if (inner) inner.style.transform = ''; };
  document.addEventListener('pointermove', move);
  btn.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') reset(); });
  return () => { document.removeEventListener('pointermove', move); reset(); };
}

export function render(el) {
  const root = stack(el, `<div class="bt-mag-zone bt-row" style="gap:44px">
      <button type="button" class="bt bt-mag"><span class="bt-mag-in">Começar agora ${IC.arrow}</span></button>
      <button type="button" class="bt bt-mag round dark" aria-label="Avançar"><span class="bt-mag-in">${IC.arrow}</span></button></div>
    <p class="bt-out">aproxime o mouse</p>`);
  const offs = [...root.querySelectorAll('.bt-mag')].map((b, i) => magnetic(b, { strength: i ? 0.45 : 0.3 }));
  const obs = new MutationObserver(() => { if (!root.isConnected) { offs.forEach((f) => f()); obs.disconnect(); } });
  obs.observe(document.body, { childList: true, subtree: true });
}

export const code = `import { magnetic } from './magnetico.js';

// <button class="bt bt-mag"><span class="bt-mag-in">Começar</span></button>
const destroy = magnetic(botao, { strength: 0.35, radius: 90 });`;
