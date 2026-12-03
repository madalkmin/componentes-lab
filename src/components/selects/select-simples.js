import { demo } from './_engine.js';

export const meta = {
  id: 'select-simples',
  name: 'Select simples',
  category: 'selects',
  styles: ['minimal', 'soft'],
  tags: ['dropdown','simples','basico','opcoes'],
  description: 'Select limpo, sem busca, com scroll personalizado e teclado.',
};

export function render(el) { demo(el, { search: false, multi: false, placeholder: 'Escolha um país…' }); }

export const code = `import { createSelect } from './_engine.js';

createSelect(el, {
  options: [{ value: 'br', label: 'Brasil' }, { value: 'pt', label: 'Portugal' }],
  search: false,
  multi: false,
  placeholder: 'Escolha um país…',
  onChange: (v) => console.log(v),
});`;
