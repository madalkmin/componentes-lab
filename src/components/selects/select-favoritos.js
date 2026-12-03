import { demo, DEMO_OPTIONS } from './_engine.js';

export const meta = {
  id: 'select-favoritos', name: 'Select com favoritos', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'favoritos', 'estrela', 'fixar', 'pin', 'topo', 'preferidos', 'busca'],
  description: 'Estrela em cada opção para fixar no grupo "Favoritos" no topo da lista.',
};

export function render(el) { demo(el, { options: DEMO_OPTIONS, search: true, favorites: ['brasil', 'portugal'], placeholder: 'Escolha um país…' }); }

export const code = `createSelect(el, { options, search: true, favorites: ['br', 'pt'] });`;
