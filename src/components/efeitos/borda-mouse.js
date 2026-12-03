import { stack } from './_shared.js';

export const meta = {
  id: 'borda-mouse', name: 'Brilho que segue o mouse', category: 'efeitos', styles: ['soft', 'dark'],
  tags: ['gradiente', 'mouse', 'brilho', 'glow', 'borda', 'hover', 'cards', 'luz', 'seguir cursor', 'premium', 'bento'],
  description: 'Grade de cards em que um brilho de gradiente percorre as bordas e o fundo seguindo o cursor — um único listener para a grade toda. Inclui botão com luz.',
};

/** glowGrid(container, selector = '.fx-glow') — atualiza --x/--y de cada card relativo ao cursor */
export function glowGrid(box, sel = '.fx-glow') {
  box.addEventListener('pointermove', (e) => {
    box.querySelectorAll(sel).forEach((c) => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', `${e.clientX - r.left}px`); c.style.setProperty('--y', `${e.clientY - r.top}px`); });
  });
}

const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export function render(el) {
  const C = [[I('<path d="M13 3L4 14h7l-1 7 9-11h-7z"/>'), 'Rápido de verdade', 'Sem dependências e com animações que rodam na GPU.'], [I('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'), 'Acessível', 'Teclado, leitores de tela e reduzir movimento.'],
    [I('<path d="M12 3a9 9 0 100 18c1 0 1.5-.8 1.5-1.6 0-1.4 1-1.9 2.2-1.9H18a3 3 0 003-3A9 9 0 0012 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>'), 'Seu tema', 'Troque cores e fonte e tudo acompanha.'], [I('<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>'), 'Copie e use', 'Cada componente é um arquivo só.']];
  const root = stack(el, `<div class="fx-glow-grid">${C.map(([i, b, p]) => `<div class="fx-glow"><div class="fx-glow-in"><i>${i}</i><b>${b}</b><p>${p}</p></div></div>`).join('')}</div>
    <button type="button" class="fx-gbtn">Explorar componentes</button>`, 'wide');
  glowGrid(root.querySelector('.fx-glow-grid'));
  const b = root.querySelector('.fx-gbtn');
  b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`); });
}

export const code = `import { glowGrid } from './borda-mouse.js';

// <div class="fx-glow-grid"><div class="fx-glow"><div class="fx-glow-in">...</div></div></div>
glowGrid(document.querySelector('.fx-glow-grid'));`;
