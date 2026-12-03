import { stack, IC, slideTo, esc } from './_shared.js';

export const meta = {
  id: 'tabs', name: 'Abas com indicador deslizante', category: 'navegacao', styles: ['minimal', 'soft'],
  tags: ['tabs', 'abas', 'guias', 'indicador', 'sublinhado', 'pill', 'deslizante', 'teclado', 'navegacao'],
  description: 'Abas com indicador que desliza com mola entre itens, em duas variantes (sublinhado e pílula), setas do teclado e contadores.',
};

/** createTabs(el, { tabs: [{ id, label, icon?, count?, content }], variant: 'line'|'pill', onChange(id) }) */
export function createTabs(root, { tabs = [], variant = 'line', value, onChange } = {}) {
  let cur = value ?? tabs[0]?.id;
  const uid = Math.random().toString(36).slice(2, 7);
  root.innerHTML = `<div class="tb ${variant}" role="tablist"><span class="tb-ind"></span>${tabs.map((t) => `<button type="button" role="tab" id="t-${uid}-${t.id}" data-id="${t.id}" aria-controls="p-${uid}">${t.icon ? IC[t.icon] : ''}${esc(t.label)}${t.count != null ? `<span class="n">${t.count}</span>` : ''}</button>`).join('')}</div><div class="tb-panel" role="tabpanel" id="p-${uid}" tabindex="0"></div>`;
  const bar = root.querySelector('.tb'), ind = bar.querySelector('.tb-ind'), panel = root.querySelector('.tb-panel');
  root.querySelectorAll('.tb svg').forEach((s) => Object.assign(s.style, { width: '16px', height: '16px' }));
  const select = (id, focus) => {
    cur = id; const t = tabs.find((x) => x.id === id);
    bar.querySelectorAll('[role=tab]').forEach((b) => { const on = b.dataset.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    const btn = bar.querySelector(`[data-id="${id}"]`); slideTo(ind, btn, bar); btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    panel.setAttribute('aria-labelledby', btn.id); panel.innerHTML = t.content; panel.style.animation = 'none'; void panel.offsetHeight; panel.style.animation = '';
    onChange?.(id);
  };
  bar.addEventListener('click', (e) => { const b = e.target.closest('[role=tab]'); if (b) select(b.dataset.id); });
  bar.addEventListener('keydown', (e) => {
    const i = tabs.findIndex((x) => x.id === cur), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n == null) return; e.preventDefault(); select(tabs[(n + tabs.length) % tabs.length].id, true);
  });
  new ResizeObserver(() => slideTo(ind, bar.querySelector(`[data-id="${cur}"]`), bar)).observe(bar);
  select(cur);
  return { select };
}

const P = (t) => `<div class="nv-ph"><b style="color:var(--c-text)">${t}</b><i></i><i></i><i></i></div>`;

export function render(el) {
  const root = stack(el, `<div data-a></div><div data-b></div>`, 'wide');
  createTabs(root.querySelector('[data-a]'), { tabs: [
    { id: 'geral', label: 'Visão geral', icon: 'chart', content: P('Visão geral do projeto') },
    { id: 'tarefas', label: 'Tarefas', icon: 'check', count: 12, content: P('12 tarefas abertas') },
    { id: 'arquivos', label: 'Arquivos', icon: 'folder', count: 3, content: P('3 arquivos anexados') },
    { id: 'config', label: 'Configurações', icon: 'gear', content: P('Configurações do projeto') },
  ] });
  createTabs(root.querySelector('[data-b]'), { variant: 'pill', tabs: [
    { id: 'm', label: 'Mensal', content: 'R$ 49/mês, cobrado todo mês.' }, { id: 'a', label: 'Anual', content: 'R$ 39/mês, cobrado R$ 468 por ano (economize 20%).' }, { id: 'v', label: 'Vitalício', content: 'R$ 990 uma única vez.' },
  ] });
}

export const code = `import { createTabs } from './tabs.js';

createTabs(el, {
  variant: 'line', // ou 'pill'
  tabs: [{ id: 'geral', label: 'Visão geral', icon: 'chart', count: 3, content: '<p>...</p>' }],
  onChange: (id) => console.log(id),
});`;
