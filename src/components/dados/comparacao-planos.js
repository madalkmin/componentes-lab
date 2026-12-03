import { stack, IC, esc, num } from './_shared.js';

export const meta = {
  id: 'comparacao-planos', name: 'Comparação de planos', category: 'dados', styles: ['minimal', 'soft'],
  tags: ['planos', 'precos', 'pricing', 'assinatura', 'comparacao', 'mensal', 'anual', 'tabela de precos', 'saas', 'recursos'],
  description: 'Cards de preço com alternância mensal/anual (preço animado e economia), plano em destaque e recursos incluídos ou não.',
};

/** createPricing(el, { plans: [{ name, desc, month, year, features: [[texto, incluido]], cta, popular }], onChoose(plan, cycle) }) */
export function createPricing(root, { plans = [], onChoose } = {}) {
  let cycle = 'm';
  root.innerHTML = `<div class="pl-tog" role="radiogroup" aria-label="Ciclo de cobrança" style="display:inline-flex;gap:2px;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--c-text) 6%,transparent)">
      <button type="button" class="dx-btn" data-c="m" role="radio">Mensal</button><button type="button" class="dx-btn" data-c="y" role="radio">Anual <span class="dx-pill" style="--e:#10b981;padding:1px 7px;font-size:11px">−20%</span></button></div>
    <div class="pl">${plans.map((p, i) => `<div class="dx-card pl-c ${p.popular ? 'pop' : ''}">${p.popular ? '<span class="pl-badge">Mais escolhido</span>' : ''}<div><h4>${esc(p.name)}</h4><p>${esc(p.desc)}</p></div>
      <div><div class="pl-price"><small>R$</small><b data-i="${i}"></b><small>/mês</small></div><div class="pl-save" data-s="${i}"></div></div>
      <button type="button" class="dx-btn ${p.popular ? 'solid' : ''}" data-p="${i}">${esc(p.cta || 'Assinar')}</button>
      <ul>${p.features.map(([t, ok]) => `<li class="${ok ? '' : 'no'}">${ok ? IC.check : IC.x}<span>${esc(t)}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
  const draw = (anim) => {
    root.querySelectorAll('[data-c]').forEach((b) => { const on = b.dataset.c === cycle; b.setAttribute('aria-checked', on); b.style.background = on ? 'var(--c-surface)' : 'transparent'; b.style.borderColor = 'transparent'; b.style.boxShadow = on ? '0 1px 3px rgb(0 0 0/.12)' : 'none'; });
    plans.forEach((p, i) => {
      const b = root.querySelector(`[data-i="${i}"]`), v = cycle === 'm' ? p.month : p.year / 12;
      b.textContent = num(v); if (anim) { b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); }
      root.querySelector(`[data-s="${i}"]`).textContent = cycle === 'y' && p.month ? `R$ ${num(p.year)} por ano · economize R$ ${num(p.month * 12 - p.year)}` : p.month ? 'cobrado mensalmente' : 'para sempre';
    });
  };
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-c]'); if (c && c.dataset.c !== cycle) { cycle = c.dataset.c; draw(true); }
    const p = e.target.closest('[data-p]'); if (p) onChoose?.(plans[+p.dataset.p], cycle === 'm' ? 'mensal' : 'anual');
  });
  draw();
}

export function render(el) {
  const root = stack(el, `<div data-p style="display:grid;gap:22px;justify-items:center"></div><p class="dx-out">—</p>`, 'wide');
  createPricing(root.querySelector('[data-p]'), {
    plans: [
      { name: 'Grátis', desc: 'Para experimentar e projetos pessoais.', month: 0, year: 0, cta: 'Começar', features: [['3 projetos', 1], ['1 GB de armazenamento', 1], ['Suporte da comunidade', 1], ['Domínio próprio', 0], ['Relatórios avançados', 0]] },
      { name: 'Pro', desc: 'Para profissionais e pequenos times.', month: 49, year: 470, popular: true, cta: 'Assinar Pro', features: [['Projetos ilimitados', 1], ['100 GB de armazenamento', 1], ['Suporte por e-mail', 1], ['Domínio próprio', 1], ['Relatórios avançados', 0]] },
      { name: 'Empresa', desc: 'Para empresas com times grandes.', month: 149, year: 1430, cta: 'Falar com vendas', features: [['Tudo do Pro', 1], ['1 TB de armazenamento', 1], ['Suporte prioritário 24/7', 1], ['SSO e auditoria', 1], ['Relatórios avançados', 1]] },
    ],
    onChoose: (p, c) => { root.querySelector('.dx-out').textContent = `escolheu: ${p.name} (${c})`; },
  });
}

export const code = `import { createPricing } from './comparacao-planos.js';

createPricing(el, {
  plans: [{ name: 'Pro', desc: '...', month: 49, year: 470, popular: true, features: [['Projetos ilimitados', true], ['SSO', false]] }],
  onChoose: (plano, ciclo) => checkout(plano, ciclo),
});`;
