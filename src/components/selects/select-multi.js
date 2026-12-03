import { demo } from './_engine.js';

export const meta = {
  id: 'select-multi',
  name: 'Multi-select',
  category: 'selects',
  styles: ['minimal', 'soft'],
  tags: ['dropdown','multiplo','multiselect','chips','checkbox'],
  description: 'Multiseleção sem busca, com chips removíveis e checkboxes animados.',
};

export function render(el) { demo(el, { search: false, multi: true, placeholder: 'Escolha países…' }); }

export const code = `import { createSelect } from './_engine.js';

createSelect(el, {
  options: [{ value: 'br', label: 'Brasil' }, { value: 'pt', label: 'Portugal' }],
  search: false,
  multi: true,
  placeholder: 'Escolha países…',
  onChange: (v) => console.log(v),
});`;
