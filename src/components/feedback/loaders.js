import { stack } from './_shared.js';

export const meta = {
  id: 'loaders', name: 'Spinners e skeleton', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['loading', 'carregando', 'spinner', 'skeleton', 'esqueleto', 'placeholder', 'shimmer', 'aguarde'],
  description: '4 spinners (anel, pontos, barras, pulso) e skeleton com brilho que vira conteúdo real.',
};

const SK = `<div class="sk-card"><div class="sk sk-av"></div><div class="sk-lines"><div class="sk sk-l" style="width:45%"></div><div class="sk sk-l"></div><div class="sk sk-l" style="width:80%"></div></div></div>`;
const REAL = `<div class="sk-card sk-real"><div class="av">AS</div><div><b>Ana Souza</b><p>Publicou uma nova coleção de componentes premium e personalizáveis.</p></div></div>`;

export function render(el) {
  const root = stack(el, `<div class="ld-grid">
      <div class="ld-cell"><span class="sp-ring" role="status" aria-label="Carregando"></span>Anel</div>
      <div class="ld-cell"><span class="sp-dots"><i></i><i></i><i></i></span>Pontos</div>
      <div class="ld-cell"><span class="sp-bars"><i></i><i></i><i></i><i></i></span>Barras</div>
      <div class="ld-cell"><span class="sp-pulse"></span>Pulso</div></div>
    <div data-sk>${SK}${SK}</div>
    <div class="fb-row center"><button class="fb-btn" data-r>Recarregar skeleton</button><button class="fb-btn" data-btn><span class="sp-ring" style="width:16px;height:16px;border-width:2px;display:none"></span><span>Botão com loading</span></button></div>`);
  const box = root.querySelector('[data-sk]');
  box.style.cssText = 'display:grid;gap:10px';
  const cycle = () => { box.innerHTML = SK + SK; setTimeout(() => { box.innerHTML = REAL + REAL; }, 1800); };
  root.querySelector('[data-r]').addEventListener('click', cycle); cycle();
  const btn = root.querySelector('[data-btn]');
  btn.addEventListener('click', () => {
    const [sp, tx] = btn.children; if (btn.disabled) return;
    btn.disabled = true; sp.style.display = 'block'; tx.textContent = 'Salvando…';
    setTimeout(() => { btn.disabled = false; sp.style.display = 'none'; tx.textContent = 'Salvo ✓'; setTimeout(() => (tx.textContent = 'Botão com loading'), 1200); }, 1500);
  });
}

export const code = `<span class="sp-ring"></span>
<span class="sp-dots"><i></i><i></i><i></i></span>
<span class="sp-bars"><i></i><i></i><i></i><i></i></span>
<span class="sp-pulse"></span>

<!-- skeleton: qualquer elemento com .sk ganha o brilho -->
<div class="sk" style="height:12px;width:60%"></div>`;
