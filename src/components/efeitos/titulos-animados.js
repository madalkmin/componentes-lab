import { stack, esc, reduce, onGone } from './_shared.js';

export const meta = {
  id: 'titulos-animados', name: 'Títulos animados', category: 'efeitos', styles: ['minimal', 'soft'],
  tags: ['titulo', 'texto animado', 'revelar', 'letras', 'palavras', 'scramble', 'embaralhar', 'grifar', 'marca texto', 'hero', 'entrada'],
  description: 'Quatro entradas de título: letras que sobem com blur, palavras reveladas por máscara, texto embaralhado que decodifica e marca-texto desenhado.',
};

const onView = (el, fn) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.4 }); io.observe(el); };

/** splitReveal(el, text, 'rise' | 'mask') — anima ao entrar na tela; retorna replay() */
export function splitReveal(el, text, mode = 'rise') {
  el.setAttribute('aria-label', text); el.classList.add('fx-title', mode === 'mask' ? 'fx-mask' : 'fx-rise');
  let i = 0;
  el.innerHTML = text.split(' ').map((w) => (mode === 'mask'
    ? `<span class="wd" aria-hidden="true"><span style="--i:${i++}">${esc(w)}</span></span>`
    : `<span aria-hidden="true" style="display:inline-block;white-space:nowrap">${[...w].map((c) => `<span class="fx-ch" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`)).join(' ');
  const play = () => { el.classList.remove('go'); void el.offsetWidth; setTimeout(() => el.classList.add('go'), 20); };
  onView(el, play); return play;
}

/** scramble(el, text, { duration = 1200 }) — decodifica caracteres aleatórios até o texto final */
export function scramble(el, text, { duration = 1200, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*' } = {}) {
  el.setAttribute('aria-label', text); el.classList.add('fx-title', 'fx-scr');
  let t;
  const play = () => {
    clearTimeout(t); if (reduce()) { el.textContent = text; return; }
    const t0 = performance.now(), order = [...text].map((_, i) => (i / text.length) * 0.7 + Math.random() * 0.3);
    const tick = () => {
      const p = (performance.now() - t0) / duration;
      el.innerHTML = [...text].map((c, i) => (c === ' ' || p >= order[i] ? esc(c) : `<span class="x">${chars[Math.floor(Math.random() * chars.length)]}</span>`)).join('');
      if (p < 1) t = setTimeout(tick, 40);
    };
    tick();
  };
  onView(el, play); return play;
}

export function render(el) {
  const root = stack(el, `<h2 data-a></h2><h2 data-b></h2><h2 data-c></h2><h2 class="fx-hl" data-d>Componentes que deixam seu site <mark>com cara de premium</mark>.</h2>
    <div class="fx-btns"><button type="button" class="fx-btn">Repetir animações</button></div>`, 'wide');
  const fns = [splitReveal(root.querySelector('[data-a]'), 'Design que encanta', 'rise'), splitReveal(root.querySelector('[data-b]'), 'Feito para durar anos', 'mask'), scramble(root.querySelector('[data-c]'), 'ACESSO LIBERADO')];
  const hl = root.querySelector('[data-d]'), hlPlay = () => { hl.classList.remove('go'); void hl.offsetWidth; setTimeout(() => hl.classList.add('go'), 20); };
  onView(hl, hlPlay);
  root.querySelector('.fx-btn').addEventListener('click', () => { fns.forEach((f) => f()); hlPlay(); });
  onGone(root, () => {});
}

export const code = `import { splitReveal, scramble } from './titulos-animados.js';

splitReveal(h1, 'Design que encanta', 'rise'); // ou 'mask'
scramble(h2, 'ACESSO LIBERADO', { duration: 1200 });
// marca-texto: <h2 class="fx-hl go">texto <mark>grifado</mark></h2>`;
