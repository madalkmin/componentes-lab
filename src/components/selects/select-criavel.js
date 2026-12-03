import { demo } from './_engine.js';

export const meta = {
  id: 'select-criavel', name: 'Select de tags (criável)', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'tags', 'criar', 'creatable', 'multiplo', 'chips', 'etiquetas'],
  description: 'Multiseleção que cria novas opções ao digitar. Backspace remove a última tag.',
};

const opts = ['Frontend', 'Backend', 'Design', 'Urgente', 'Bug', 'Melhoria'].map((l) => ({ value: l, label: l }));

export function render(el) { demo(el, { options: opts, multi: true, creatable: true, placeholder: 'Adicione tags…' }, 'Tags'); }

export const code = `createSelect(el, {
  multi: true,
  creatable: true,
  options: [{ value: 'bug', label: 'Bug' }],
});`;
