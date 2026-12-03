import { stack, IC } from './_shared.js';

export const meta = {
  id: 'steps', name: 'Etapas (stepper)', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['etapas', 'steps', 'stepper', 'passos', 'wizard', 'checkout', 'progresso', 'fluxo', 'onboarding'],
  description: 'Indicador de etapas com linha que preenche, etapa atual destacada e navegação.',
};

/** createSteps(el, { steps: [{ name, desc }], current, onChange }) */
export function createSteps(root, { steps, current = 0, onChange }) {
  root.innerHTML = `<div class="st" role="list">${steps.map((s, i) => `<div class="st-item" role="listitem"><span class="st-dot">${i + 1}</span><span class="st-name">${s.name}${s.desc ? `<small>${s.desc}</small>` : ''}</span></div>`).join('')}</div>`;
  const items = [...root.querySelectorAll('.st-item')];
  const set = (c) => {
    current = Math.max(0, Math.min(steps.length, c));
    items.forEach((it, i) => {
      it.classList.toggle('done', i < current); it.classList.toggle('cur', i === current);
      it.querySelector('.st-dot').innerHTML = i < current ? IC.check : i + 1;
      it.setAttribute('aria-current', i === current ? 'step' : 'false');
    });
    onChange?.(current);
  };
  set(current);
  return { next: () => set(current + 1), back: () => set(current - 1), get current() { return current; }, set current(v) { set(v); } };
}

export function render(el) {
  const steps = [{ name: 'Carrinho', desc: '3 itens' }, { name: 'Entrega', desc: 'Endereço' }, { name: 'Pagamento', desc: 'Cartão ou Pix' }, { name: 'Revisão' }];
  const panels = ['Revise os itens do seu carrinho.', 'Informe o endereço de entrega.', 'Escolha a forma de pagamento.', 'Confira tudo e finalize.', '🎉 Pedido realizado com sucesso!'];
  const root = stack(el, `<div data-s></div><div class="st-panel"></div><div class="fb-row center"><button class="fb-btn" data-b>Voltar</button><button class="fb-btn solid" data-n>Continuar</button></div>`, 'wide');
  const panel = root.querySelector('.st-panel'), back = root.querySelector('[data-b]'), next = root.querySelector('[data-n]');
  const s = createSteps(root.querySelector('[data-s]'), { steps, current: 1, onChange: (c) => {
    panel.textContent = panels[c]; panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = '';
    back.disabled = c === 0; next.textContent = c >= steps.length ? 'Recomeçar' : c === steps.length - 1 ? 'Finalizar' : 'Continuar';
  } });
  back.addEventListener('click', () => s.back());
  next.addEventListener('click', () => (s.current >= steps.length ? (s.current = 0) : s.next()));
}

export const code = `import { createSteps } from './steps.js';

const s = createSteps(el, { steps: [{ name: 'Carrinho' }, { name: 'Pagamento' }], current: 0 });
s.next(); s.back(); s.current = 2;`;
