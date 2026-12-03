import { stack, out } from './_shared.js';

export const meta = {
  id: 'switch', name: 'Switch', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['switch', 'toggle', 'liga', 'desliga', 'interruptor', 'on', 'off', 'preferencias', 'configuracoes'],
  description: 'Interruptor com mola elástica, esticada ao pressionar, 3 tamanhos e estado desabilitado.',
};

/** Liga todos os .sw dentro do root. */
export function wireSwitches(root, onChange) {
  root.querySelectorAll('.sw').forEach((b) => b.addEventListener('click', () => {
    const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); onChange?.(b.dataset.k, v);
  }));
}
const sw = (k, on, extra = '') => `<button type="button" role="switch" class="sw ${extra}" aria-checked="${on}" data-k="${k}" aria-label="${k}"></button>`;

export function render(el) {
  const st = { email: true, push: false, sms: false };
  const root = stack(el, `<div class="sw-list">
    <div class="sw-row"><div><b>Notificações por e-mail</b><small>Resumo semanal da conta</small></div>${sw('email', true)}</div>
    <div class="sw-row"><div><b>Push no celular</b><small>Alertas em tempo real</small></div>${sw('push', false)}</div>
    <div class="sw-row"><div><b>SMS</b><small>Indisponível no seu plano</small></div><button type="button" role="switch" class="sw" aria-checked="false" disabled aria-label="sms"></button></div></div>
    <div class="sw-sizes">${sw('p', true, 'sm')}${sw('m', true)}${sw('g', true, 'lg')}</div><p class="in-out"></p>`);
  const o = root.querySelector('.in-out'); const show = () => { o.textContent = out(st); };
  wireSwitches(root, (k, v) => { if (k in st) { st[k] = v; show(); } }); show();
}

export const code = `<button role="switch" class="sw" aria-checked="false"></button>
<!-- tamanhos: .sw.sm · .sw · .sw.lg -->

wireSwitches(container, (key, ligado) => console.log(key, ligado));`;
