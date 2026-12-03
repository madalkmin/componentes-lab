import { stack, icon, IC, esc } from './_shared.js';

export const meta = {
  id: 'alert', name: 'Alert e banner', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['alert', 'alerta', 'aviso', 'banner', 'mensagem', 'erro', 'sucesso', 'info', 'callout', 'fechar'],
  description: 'Alertas inline em 4 tons (suave e sólido), com ações, fechar animado e banner de anúncio.',
};

/** alert({ tone, title, text, actions: [label], dismissible, solid }) → HTML */
export const alertHtml = ({ tone = 'info', title, text, actions = [], dismissible = true, solid = false }) => `
  <div class="al ${solid ? 'solid' : ''}" data-tone="${tone}" role="${tone === 'error' ? 'alert' : 'status'}"><div><div class="al-in">${icon(tone)}
    <div class="al-body">${title ? `<b>${esc(title)}</b>` : ''}<p>${esc(text)}</p>${actions.length ? `<div class="al-acts">${actions.map((a) => `<button type="button">${esc(a)}</button>`).join('')}</div>` : ''}</div>
    ${dismissible ? `<button class="al-x" type="button" aria-label="Fechar">${IC.x}</button>` : ''}</div></div></div>`;

export function wireAlerts(root) {
  root.addEventListener('click', (e) => { const x = e.target.closest('.al-x'); if (!x) return; const a = x.closest('.al, .bn'); a.classList.add('gone'); if (a.classList.contains('bn')) a.remove(); });
}

export function render(el) {
  const items = [
    { tone: 'info', title: 'Atualização agendada', text: 'O sistema ficará indisponível domingo, das 2h às 4h.', actions: ['Ver detalhes'] },
    { tone: 'success', title: 'Pagamento confirmado', text: 'Recebemos seu pagamento de R$ 249,90.' },
    { tone: 'warning', text: 'Seu plano expira em 3 dias. Renove para não perder o acesso.', actions: ['Renovar agora', 'Lembrar depois'] },
    { tone: 'error', title: 'Não foi possível salvar', text: 'Verifique sua conexão e tente novamente.', actions: ['Tentar de novo'] },
  ];
  const root = stack(el, `<div class="bn" role="status">🎉 Lançamos o modo escuro! <a>Experimente</a><button class="al-x" type="button" aria-label="Fechar">${IC.x}</button></div>
    ${items.map(alertHtml).join('')}${alertHtml({ tone: 'success', title: 'Versão sólida', text: 'Para mensagens de mais destaque.', solid: true })}
    <div class="fb-row"><button class="fb-btn" data-reset>Mostrar todos de novo</button></div>`, 'wide');
  wireAlerts(root);
  root.querySelector('[data-reset]').addEventListener('click', () => render(el));
}

export const code = `import { alertHtml, wireAlerts } from './alert.js';

el.innerHTML = alertHtml({ tone: 'warning', title: 'Atenção', text: 'Seu plano expira em 3 dias.', actions: ['Renovar'] });
wireAlerts(el); // tons: info | success | warning | error · solid: true`;
