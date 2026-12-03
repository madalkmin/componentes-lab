import { demo } from './_engine.js';

export const meta = {
  id: 'select-rico', name: 'Select com ícone e descrição', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'icone', 'avatar', 'bandeira', 'descricao', 'usuario', 'rico'],
  description: 'Cada opção com ícone, avatar ou bandeira e uma linha de descrição.',
};

const av = (n, c) => `<svg viewBox="0 0 32 32"><rect width="32" height="32" fill="${c}"/><text x="16" y="21" font-size="13" font-family="sans-serif" font-weight="700" fill="#fff" text-anchor="middle">${n}</text></svg>`;
const opts = [
  { value: 'ana', label: 'Ana Souza', desc: 'Design · ana@empresa.com', icon: av('AS', '#6d5efc') },
  { value: 'bruno', label: 'Bruno Lima', desc: 'Engenharia · bruno@empresa.com', icon: av('BL', '#0e9f7e') },
  { value: 'carla', label: 'Carla Dias', desc: 'Produto · carla@empresa.com', icon: av('CD', '#e2620f') },
  { value: 'diego', label: 'Diego Rocha', desc: 'Marketing · diego@empresa.com', icon: av('DR', '#d6336c') },
  { value: 'br', label: 'Brasil', desc: 'Português · BRL', icon: '🇧🇷' },
  { value: 'pt', label: 'Portugal', desc: 'Português · EUR', icon: '🇵🇹' },
  { value: 'pro', label: 'Plano Pro', desc: 'Recursos avançados para times', icon: '⚡' },
];

export function render(el) { demo(el, { options: opts, search: true, placeholder: 'Escolha um responsável…' }, 'Responsável'); }

export const code = `createSelect(el, {
  search: true,
  options: [
    { value: 'ana', label: 'Ana Souza', desc: 'Design', icon: '<img src="ana.jpg">' },
    { value: 'br', label: 'Brasil', desc: 'BRL', icon: '🇧🇷' },
  ],
});`;
