import { stack } from './_shared.js';

export const meta = {
  id: 'navbar-scroll', name: 'Navbar que some ao rolar', category: 'navegacao', styles: ['glass', 'minimal'],
  tags: ['navbar', 'header', 'cabecalho', 'topo', 'esconder', 'rolar', 'scroll', 'sticky', 'vidro', 'progresso', 'blur'],
  description: 'Cabeçalho de vidro que esconde ao rolar para baixo e volta ao subir, encolhe com sombra e mostra a barra de progresso da leitura.',
};

/** hideOnScroll(header, { scroller = window, threshold = 8 }) */
export function hideOnScroll(bar, { scroller = window, threshold = 8 } = {}) {
  let last = 0, acc = 0;
  const get = () => (scroller === window ? scrollY : scroller.scrollTop);
  const max = () => (scroller === window ? document.documentElement.scrollHeight - innerHeight : scroller.scrollHeight - scroller.clientHeight);
  const on = () => {
    const y = get(), d = y - last; last = y;
    acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
    if (acc > threshold && y > bar.offsetHeight) bar.classList.add('hide');
    else if (acc < -threshold || y < 4) bar.classList.remove('hide');
    bar.classList.toggle('scrolled', y > 4);
    bar.style.setProperty('--p', Math.min(1, y / Math.max(1, max())));
  };
  scroller.addEventListener('scroll', on, { passive: true }); on();
  bar.addEventListener('focusin', () => bar.classList.remove('hide'));
  return () => scroller.removeEventListener('scroll', on);
}

export function render(el) {
  const sec = (t) => `<div class="nv-card" style="padding:16px"><b>${t}</b><div class="nv-ph" style="margin-top:10px"><i></i><i></i><i></i><i></i></div></div>`;
  const root = stack(el, `<div class="ns"><header class="ns-bar"><b><span class="sb-logo" style="width:24px;height:24px;font-size:11px">◆</span>Acme</b><nav><a href="#" class="on">Produto</a><a href="#">Preços</a><a href="#">Blog</a></nav><button class="nv-btn solid" style="height:32px">Entrar</button><span class="ns-prog"></span></header>
    <div class="ns-body"><div class="ns-hero">Role esta caixa ↓</div>${['Recursos', 'Integrações', 'Depoimentos', 'Preços', 'Perguntas frequentes', 'Rodapé'].map(sec).join('')}</div></div>`, 'wide');
  root.querySelectorAll('.ns-bar nav a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  hideOnScroll(root.querySelector('.ns-bar'), { scroller: root.querySelector('.ns') });
}

export const code = `import { hideOnScroll } from './navbar-scroll.js';

// header com position: sticky; top: 0
hideOnScroll(document.querySelector('header')); // usa window
// classes: .hide (escondido), .scrolled (encolhido); var --p = progresso 0–1`;
