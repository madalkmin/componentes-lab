import { field, wire, stack, out } from './_shared.js';

export const meta = {
  id: 'input-moeda', name: 'Input de moeda', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['input', 'moeda', 'dinheiro', 'real', 'brl', 'valor', 'preco', 'currency', 'financeiro'],
  description: 'Formatação em R$ ao digitar (centavos da direita pra esquerda) e atalhos de valor.',
};

const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Liga um input como moeda. Retorna { get cents, set cents } */
export function currency(input, { onChange, max = 99999999999 } = {}) {
  let cents = 0;
  const paint = () => { input.value = cents ? fmt.format(cents / 100) : ''; input.dispatchEvent(new Event('sync')); onChange?.(cents / 100); };
  input.addEventListener('input', () => { cents = Math.min(+(input.value.replace(/\D/g, '') || 0), max); paint(); input.setSelectionRange(input.value.length, input.value.length); });
  input.addEventListener('focus', () => requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length)));
  return { get cents() { return cents; }, set cents(v) { cents = v; paint(); } };
}

export function render(el) {
  const root = stack(el, `<div class="cur-big">${field({ label: 'Valor da transferência', attrs: 'inputmode="numeric" autocomplete="off"', clearable: true })}</div>
    <div class="cur-chips">${[50, 100, 250, 500, 1000].map((v) => `<button type="button" data-v="${v}">+ ${fmt.format(v).replace(',00', '')}</button>`).join('')}</div>
    <p class="in-out"></p>`);
  wire(root);
  const input = root.querySelector('input'), o = root.querySelector('.in-out');
  const fi = root.querySelector('.fi');
  input.addEventListener('sync', () => fi.classList.toggle('is-filled', !!input.value));
  const c = currency(input, { onChange: (v) => { o.textContent = out(v); } });
  root.querySelector('.cur-chips').addEventListener('click', (e) => { const v = e.target.dataset.v; if (v) { c.cents += v * 100; } });
  o.textContent = out(0);
}

export const code = `import { currency } from './input-moeda.js';

const valor = currency(input, { onChange: (reais) => console.log(reais) });
valor.cents = 15000; // R$ 150,00`;
