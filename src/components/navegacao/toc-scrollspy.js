import { stack, esc } from './_shared.js';

export const meta = {
  id: 'toc-scrollspy', name: 'Índice "nesta página"', category: 'navegacao', styles: ['minimal'],
  tags: ['indice', 'sumario', 'toc', 'table of contents', 'scrollspy', 'nesta pagina', 'ancoras', 'documentacao', 'artigo', 'progresso'],
  description: 'Sumário gerado dos títulos do conteúdo, que destaca a seção visível com um marcador deslizante e mostra o progresso da leitura.',
};

/** createToc(tocEl, { content: elemento com h3/h5, scroller = window }) */
export function createToc(toc, { content, scroller = window, selector = 'h3, h5' } = {}) {
  const hs = [...content.querySelectorAll(selector)];
  hs.forEach((h, i) => { h.id ||= `sec-${i}-${h.textContent.toLowerCase().normalize('NFD').replace(/[^\w]+/g, '-')}`; });
  toc.innerHTML = `<small>Nesta página</small><ul>${hs.map((h) => `<li><a href="#${h.id}" class="${h.tagName === 'H5' ? 'sub' : ''}">${esc(h.textContent)}</a></li>`).join('')}</ul><span class="toc-ind"></span><div class="toc-prog"><i></i><span>0%</span></div>`;
  const links = [...toc.querySelectorAll('a')], ind = toc.querySelector('.toc-ind');
  const sc = scroller === window ? document.documentElement : scroller;
  let lock = 0;
  const set = (i) => {
    links.forEach((a, k) => { a.classList.toggle('on', k === i); a.toggleAttribute('aria-current', k === i); });
    const a = links[i]; if (a) Object.assign(ind.style, { top: `${a.offsetTop}px`, height: `${a.offsetHeight}px` });
  };
  const upd = () => {
    const top = scroller === window ? 0 : scroller.getBoundingClientRect().top, max = sc.scrollHeight - sc.clientHeight, p = max > 0 ? sc.scrollTop / max : 1;
    toc.querySelector('.toc-prog').style.setProperty('--p', p); toc.querySelector('.toc-prog span').textContent = `${Math.round(p * 100)}%`;
    if (Date.now() < lock) return;
    let i = 0; hs.forEach((h, k) => { if (h.getBoundingClientRect().top - top < 60) i = k; });
    if (p > 0.995) i = hs.length - 1;
    set(i);
  };
  toc.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    const i = links.indexOf(a); set(i); lock = Date.now() + 600;
    hs[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  scroller.addEventListener('scroll', upd, { passive: true }); upd();
}

export function render(el) {
  const p = '<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>';
  const root = stack(el, `<div class="toc-w"><article class="toc-doc">
    <h3>Introdução</h3>${p}${p}<h3>Instalação</h3>${p}<h5>Com npm</h5>${p}<h5>Via CDN</h5>${p}<h3>Uso básico</h3>${p}${p}<h5>Opções</h5>${p}<h3>Acessibilidade</h3>${p}<h3>Perguntas frequentes</h3>${p}${p}
  </article><nav class="toc" aria-label="Nesta página"></nav></div>`, 'wide');
  createToc(root.querySelector('.toc'), { content: root.querySelector('.toc-doc'), scroller: root.querySelector('.toc-doc') });
}

export const code = `import { createToc } from './toc-scrollspy.js';

createToc(document.querySelector('nav.toc'), {
  content: document.querySelector('article'),
  selector: 'h2, h3',
  // scroller: window (padrão)
});`;
