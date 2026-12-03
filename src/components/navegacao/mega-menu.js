import { stack, IC, esc, onOutside } from './_shared.js';

export const meta = {
  id: 'mega-menu', name: 'Mega menu', category: 'navegacao', styles: ['minimal', 'soft'],
  tags: ['mega menu', 'menu', 'navbar', 'dropdown', 'site', 'produtos', 'header', 'hover', 'marketing'],
  description: 'Menu de site com painéis ricos (ícone, título, descrição e destaque) que abrem no hover e deslizam ao trocar de aba.',
};

/** createMegaMenu(el, { brand, menus: [{ label, items: [{ label, desc, icon, color }], feature?: { title, text } }] }) */
export function createMegaMenu(root, { brand = 'Acme', menus = [], cta = 'Começar grátis' } = {}) {
  root.innerHTML = `<nav class="mm" aria-label="Principal"><span class="mm-logo">◆ ${esc(brand)}</span>${menus.map((m, i) => `<button type="button" class="mm-tr" data-i="${i}" aria-expanded="false" aria-haspopup="true">${esc(m.label)}${IC.down}</button>`).join('')}
    <button class="nv-btn solid mm-cta" type="button">${esc(cta)}</button>
    <div class="mm-pop">${menus.map((m, i) => `<div class="mm-pane" data-i="${i}">${m.items.map((it) => `<a href="#" class="mm-it" style="--e:${it.color}"><span>${IC[it.icon]}</span><div><b>${esc(it.label)}</b><small>${esc(it.desc)}</small></div></a>`).join('')}${m.feature ? `<a href="#" class="mm-feat"><small>NOVO</small><b>${esc(m.feature.title)}</b>${esc(m.feature.text)} →</a>` : ''}</div>`).join('')}</div></nav>`;
  const nav = root.firstElementChild, pop = nav.querySelector('.mm-pop');
  let cur = -1, t, off;
  const open = (i) => {
    clearTimeout(t); if (i === cur) return;
    const d = cur < 0 ? 0 : Math.sign(i - cur);
    nav.querySelectorAll('.mm-tr').forEach((b) => b.setAttribute('aria-expanded', +b.dataset.i === i));
    nav.querySelectorAll('.mm-pane').forEach((p) => { const on = +p.dataset.i === i; p.classList.toggle('on', on); if (on) p.style.setProperty('--d', d); });
    pop.classList.add('open'); cur = i;
    off ??= onOutside([nav], close);
  };
  const close = () => { cur = -1; pop.classList.remove('open'); nav.querySelectorAll('.mm-tr').forEach((b) => b.setAttribute('aria-expanded', false)); off?.(); off = null; };
  const later = () => { clearTimeout(t); t = setTimeout(close, 180); };
  nav.addEventListener('pointerover', (e) => { const b = e.target.closest('.mm-tr'); if (b && e.pointerType === 'mouse') open(+b.dataset.i); else if (e.target.closest('.mm-pop')) clearTimeout(t); });
  nav.addEventListener('pointerleave', later);
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.mm-tr'); if (b) { +b.dataset.i === cur ? close() : open(+b.dataset.i); return; }
    if (e.target.closest('a')) { e.preventDefault(); close(); }
  });
  nav.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cur >= 0) { nav.querySelector(`.mm-tr[data-i="${cur}"]`).focus(); close(); } });
}

export function render(el) {
  const root = stack(el, `<div data-m></div><div style="height:250px"></div>`, 'wide');
  createMegaMenu(root.querySelector('[data-m]'), { menus: [
    { label: 'Produto', items: [
      { label: 'Análises', desc: 'Painéis em tempo real', icon: 'chart', color: '#6d5efc' }, { label: 'Automação', desc: 'Fluxos sem código', icon: 'bolt', color: '#f59e0b' },
      { label: 'Segurança', desc: 'SSO, auditoria e LGPD', icon: 'shield', color: '#10b981' }, { label: 'Integrações', desc: '+120 apps conectados', icon: 'grid', color: '#0ea5e9' },
      { label: 'Agenda', desc: 'Calendário do time', icon: 'cal', color: '#ec4899' }, { label: 'Chat', desc: 'Mensagens em contexto', icon: 'chat', color: '#e5484d' },
    ], feature: { title: 'Conheça a IA do Acme', text: 'Resumos automáticos das suas reuniões' } },
    { label: 'Recursos', items: [
      { label: 'Documentação', desc: 'Guias e referência da API', icon: 'book', color: '#6d5efc' }, { label: 'Exemplos', desc: 'Código pronto para copiar', icon: 'code', color: '#0ea5e9' },
      { label: 'Comunidade', desc: 'Fórum e eventos', icon: 'user', color: '#10b981' }, { label: 'Blog', desc: 'Novidades do produto', icon: 'edit', color: '#f59e0b' },
    ], feature: { title: 'Acme Conf 2026', text: 'Inscrições abertas' } },
    { label: 'Empresa', items: [
      { label: 'Sobre', desc: 'Nossa história', icon: 'home', color: '#6d5efc' }, { label: 'Carreiras', desc: '12 vagas abertas', icon: 'folder', color: '#10b981' },
      { label: 'Contato', desc: 'Fale com vendas', icon: 'chat', color: '#0ea5e9' },
    ] },
  ] });
}

export const code = `import { createMegaMenu } from './mega-menu.js';

createMegaMenu(el, {
  brand: 'Acme',
  menus: [{ label: 'Produto', items: [{ label: 'Análises', desc: 'Painéis', icon: 'chart', color: '#6d5efc' }], feature: { title: 'Novo', text: '...' } }],
});`;
