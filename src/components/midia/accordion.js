import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'accordion', name: 'Accordion', category: 'midia', styles: ['minimal', 'soft'],
  tags: ['accordion', 'acordeao', 'faq', 'perguntas', 'expandir', 'recolher', 'colapsar', 'sanfona', 'disclosure', 'duvidas'],
  description: 'Accordion com altura animada (grid 0fr→1fr, sem medir), ícone + que vira ×, modo um-por-vez ou vários, e setas para navegar entre perguntas.',
};

/** createAccordion(el, { items: [{ q, a }], single = true, open = [0] }) */
export function createAccordion(root, { items = [], single = true, open = [0], numbered = false } = {}) {
  const uid = Math.random().toString(36).slice(2, 7);
  root.innerHTML = `<div class="mx-card mx-acc">${items.map((it, i) => `<div class="mx-acc-it ${open.includes(i) ? 'open' : ''}">
    <h3 style="margin:0"><button type="button" class="mx-acc-h" id="ah-${uid}-${i}" aria-controls="ab-${uid}-${i}" aria-expanded="${open.includes(i)}">${numbered ? `<span class="mx-acc-num">${String(i + 1).padStart(2, '0')}</span>` : ''}${esc(it.q)}<span class="pi">${IC.plus}</span></button></h3>
    <div class="mx-acc-b" id="ab-${uid}-${i}" role="region" aria-labelledby="ah-${uid}-${i}"><div><p>${esc(it.a)}</p></div></div></div>`).join('')}</div>`;
  const its = [...root.querySelectorAll('.mx-acc-it')], hs = its.map((x) => x.querySelector('.mx-acc-h'));
  const set = (i, v) => { its[i].classList.toggle('open', v); hs[i].setAttribute('aria-expanded', v); };
  root.addEventListener('click', (e) => {
    const h = e.target.closest('.mx-acc-h'); if (!h) return; const i = hs.indexOf(h), v = !its[i].classList.contains('open');
    if (single && v) its.forEach((_, k) => k !== i && set(k, false)); set(i, v);
  });
  root.addEventListener('keydown', (e) => {
    const i = hs.indexOf(e.target); if (i < 0) return;
    const n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: hs.length - 1 }[e.key]; if (n == null) return;
    e.preventDefault(); hs[(n + hs.length) % hs.length].focus();
  });
}

export function render(el) {
  const root = stack(el, `<div data-a></div>`);
  createAccordion(root.querySelector('[data-a]'), { numbered: true, items: [
    { q: 'Posso personalizar as cores?', a: 'Sim. Todos os componentes leem variáveis CSS do tema (primária, destaque, texto, superfície e fonte), então trocar a paleta muda tudo de uma vez.' },
    { q: 'Funciona sem framework?', a: 'Funciona. Cada componente é JavaScript puro com uma função de criação; dá para usar em React, Vue ou HTML simples chamando a função num elemento.' },
    { q: 'É acessível?', a: 'Os componentes seguem os padrões WAI-ARIA: papéis corretos, navegação por teclado, foco visível e respeito ao "reduzir movimento" do sistema.' },
    { q: 'Como instalo?', a: 'Copie o arquivo do componente e o CSS da categoria para o seu projeto. Não há dependências externas.' },
  ] });
}

export const code = `import { createAccordion } from './accordion.js';

createAccordion(el, { single: true, open: [0], items: [{ q: 'Pergunta?', a: 'Resposta.' }] });`;
