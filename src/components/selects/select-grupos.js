import { demo } from './_engine.js';

export const meta = {
  id: 'select-grupos', name: 'Select com grupos', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'grupos', 'secoes', 'optgroup', 'categorias', 'busca'],
  description: 'Opções separadas por seções com cabeçalho fixo ao rolar e busca.',
};

const opts = [
  ['América do Sul', ['Brasil', 'Argentina', 'Chile', 'Uruguai', 'Peru']],
  ['América do Norte', ['Estados Unidos', 'Canadá', 'México']],
  ['Europa', ['Portugal', 'Espanha', 'França', 'Alemanha', 'Itália', 'Noruega']],
  ['Ásia', ['Japão', 'Coreia do Sul', 'China', 'Índia']],
].flatMap(([group, items]) => items.map((label) => ({ value: label.toLowerCase(), label, group })));

export function render(el) { demo(el, { options: opts, search: true, placeholder: 'Escolha um país…' }); }

export const code = `createSelect(el, {
  search: true,
  options: [
    { value: 'br', label: 'Brasil', group: 'América do Sul' },
    { value: 'pt', label: 'Portugal', group: 'Europa' },
  ],
});`;
