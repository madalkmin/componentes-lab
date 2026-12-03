import { stack } from './_shared.js';

export const meta = {
  id: 'empty-state', name: 'Empty state', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['vazio', 'empty', 'sem resultados', 'nada', 'ilustracao', 'zero', 'lista vazia', '404', 'onboarding'],
  description: 'Telas vazias com ilustração animada, texto e ação: sem resultados, caixa vazia e erro.',
};

const ART = {
  search: `<svg class="es-art" viewBox="0 0 150 110" fill="none"><rect x="20" y="22" width="88" height="66" rx="10" fill="color-mix(in srgb,var(--c-primary) 8%,transparent)" stroke="color-mix(in srgb,var(--c-primary) 30%,transparent)"/>
    <rect x="32" y="36" width="44" height="6" rx="3" fill="color-mix(in srgb,var(--c-text) 14%,transparent)"/><rect x="32" y="50" width="62" height="6" rx="3" fill="color-mix(in srgb,var(--c-text) 9%,transparent)"/><rect x="32" y="64" width="36" height="6" rx="3" fill="color-mix(in srgb,var(--c-text) 9%,transparent)"/>
    <g class="float"><circle cx="104" cy="62" r="20" fill="var(--c-surface)" stroke="var(--c-primary)" stroke-width="4"/><path d="M118 76l14 14" stroke="var(--c-primary)" stroke-width="6" stroke-linecap="round"/><path d="M98 56l12 12M110 56L98 68" stroke="var(--c-primary)" stroke-width="3" stroke-linecap="round"/></g></svg>`,
  inbox: `<svg class="es-art" viewBox="0 0 150 110" fill="none"><ellipse cx="75" cy="98" rx="44" ry="5" fill="color-mix(in srgb,var(--c-text) 7%,transparent)"/>
    <path d="M35 58l12-28h56l12 28v26a6 6 0 01-6 6H41a6 6 0 01-6-6z" fill="color-mix(in srgb,var(--c-primary) 8%,transparent)" stroke="color-mix(in srgb,var(--c-primary) 35%,transparent)" stroke-width="2"/>
    <path d="M35 58h24l4 9h24l4-9h24" stroke="color-mix(in srgb,var(--c-primary) 35%,transparent)" stroke-width="2"/>
    <g class="float"><rect x="58" y="10" width="34" height="24" rx="4" fill="var(--c-surface)" stroke="var(--c-primary)" stroke-width="2.5"/><path d="M60 13l15 11 15-11" stroke="var(--c-primary)" stroke-width="2.5" stroke-linejoin="round"/></g>
    <circle class="float2" cx="112" cy="22" r="4" fill="var(--c-accent)"/><circle class="float" cx="36" cy="32" r="3" fill="color-mix(in srgb,var(--c-primary) 50%,transparent)"/></svg>`,
  error: `<svg class="es-art" viewBox="0 0 150 110" fill="none"><g class="float"><path d="M75 16l42 74H33z" fill="color-mix(in srgb,var(--err) 10%,transparent)" stroke="var(--err)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M75 44v22M75 77v.5" stroke="var(--err)" stroke-width="5" stroke-linecap="round"/></g><ellipse cx="75" cy="100" rx="38" ry="4" fill="color-mix(in srgb,var(--c-text) 7%,transparent)"/></svg>`,
};
const STATES = {
  search: ['Nenhum resultado', 'Não encontramos nada para “relatório 2019”. Tente outros termos ou remova filtros.', ['Limpar filtros', 'Nova busca']],
  inbox: ['Caixa de entrada vazia', 'Tudo em dia! Quando chegarem novas mensagens, elas aparecem aqui.', ['Escrever mensagem']],
  error: ['Algo deu errado', 'Não conseguimos carregar seus dados. Verifique a conexão e tente de novo.', ['Tentar novamente']],
};

/** emptyState(kind | { art, title, text, actions }) → HTML */
export function emptyState(k) {
  const [title, text, acts] = typeof k === 'string' ? STATES[k] : [k.title, k.text, k.actions ?? []];
  const art = typeof k === 'string' ? ART[k] : k.art ?? '';
  return `<div class="es">${art}<h3>${title}</h3><p>${text}</p><div class="es-acts">${acts.map((a, i) => `<button class="fb-btn ${i === acts.length - 1 ? 'solid' : ''}" type="button">${a}</button>`).join('')}</div></div>`;
}

export function render(el) {
  const root = stack(el, `<div class="es-tabs">${Object.keys(STATES).map((k, i) => `<button class="fb-btn ${i ? '' : 'solid'}" data-k="${k}">${{ search: 'Sem resultados', inbox: 'Vazio', error: 'Erro' }[k]}</button>`).join('')}</div><div data-es>${emptyState('search')}</div>`);
  root.querySelector('.es-tabs').addEventListener('click', (e) => {
    const k = e.target.dataset.k; if (!k) return;
    root.querySelectorAll('.es-tabs button').forEach((b) => b.classList.toggle('solid', b === e.target));
    root.querySelector('[data-es]').innerHTML = emptyState(k);
  });
}

export const code = `import { emptyState } from './empty-state.js';

el.innerHTML = emptyState('inbox'); // 'search' | 'inbox' | 'error'
el.innerHTML = emptyState({ art: '<svg…>', title: 'Sem projetos', text: 'Crie o primeiro.', actions: ['Criar projeto'] });`;
