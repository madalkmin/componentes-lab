import { demo } from './_engine.js';

export const meta = {
  id: 'select-multi-busca',
  name: 'Multi-select com busca',
  category: 'selects',
  styles: ['minimal', 'soft'],
  tags: ['dropdown','busca','multiplo','multiselect','chips','tags','checkbox'],
  description: 'Multiseleção com busca, chips removíveis, selecionar tudo e limpar.',
};

export function render(el) { demo(el, { search: true, multi: true, placeholder: 'Escolha países…' }); }

export const code = `import { createSelect } from './_engine.js';

createSelect(el, {
  options: [{ value: 'br', label: 'Brasil' }, { value: 'pt', label: 'Portugal' }],
  search: true,
  multi: true,
  placeholder: 'Escolha países…',
  onChange: (v) => console.log(v),
});`;
