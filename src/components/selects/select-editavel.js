import { demo } from './_engine.js';

export const meta = {
  id: 'select-editavel', name: 'Combobox editável', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'combobox', 'editar', 'renomear', 'excluir', 'criar', 'crud', 'categorias', 'gerenciar'],
  description: 'Crie digitando, renomeie e exclua opções direto na lista (passe o mouse na opção).',
};

const opts = ['Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde'].map((l) => ({ value: l.toLowerCase(), label: l }));

export function render(el) { demo(el, { options: opts, creatable: true, editable: true, placeholder: 'Escolha uma categoria…' }, 'Categoria'); }

export const code = `createSelect(el, {
  options,
  creatable: true,
  editable: true,
  onEdit: (opcoes) => salvar(opcoes), // chamado ao renomear/excluir
});`;
