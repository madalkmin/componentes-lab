import { demo } from './_engine.js';

export const meta = {
  id: 'select-busca',
  name: 'Select com busca',
  category: 'selects',
  styles: ['minimal', 'soft'],
  tags: ['dropdown','busca','pesquisa','filtro','combobox','autocomplete'],
  description: 'Select com campo de busca, destaque do termo, navegação por teclado e scroll personalizado.',
};

export function render(el) { demo(el, { search: true, multi: false, placeholder: 'Escolha um país…' }); }

export const code = `import { createSelect } from './_engine.js';

createSelect(el, {
  options: [{ value: 'br', label: 'Brasil' }, { value: 'pt', label: 'Portugal' }],
  search: true,
  multi: false,
  placeholder: 'Escolha um país…',
  onChange: (v) => console.log(v),
});`;
