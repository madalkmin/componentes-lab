import { demo } from './_engine.js';

export const meta = {
  id: 'select-infinito', name: 'Select com rolagem infinita', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'infinito', 'infinite scroll', 'paginacao', 'carregar mais', 'lazy', 'api', 'lista grande'],
  description: 'Carrega mais opções ao chegar no fim da lista, com skeleton e aviso de fim.',
};

const NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Iara', 'João', 'Kátia', 'Leo', 'Marina', 'Nina', 'Otávio', 'Paula', 'Rafa', 'Sofia', 'Téo', 'Vera'];
const SUR = ['Souza', 'Lima', 'Dias', 'Rocha', 'Alves', 'Costa', 'Melo', 'Nunes'];
const fakePage = (p) => new Promise((r) => setTimeout(() => r({
  items: Array.from({ length: 15 }, (_, i) => { const n = p * 15 + i; return { value: n, label: `${NAMES[n % 20]} ${SUR[(n * 7) % 8]}`, desc: `#${String(n + 1).padStart(3, '0')} · cliente` }; }),
  more: p < 4,
}), 700));

export function render(el) { demo(el, { pages: fakePage, placeholder: 'Escolha um cliente…' }, 'Cliente'); }

export const code = `createSelect(el, {
  pages: async (page) => {
    const r = await fetch('/api/clientes?page=' + page).then((r) => r.json());
    return { items: r.data.map((c) => ({ value: c.id, label: c.nome })), more: r.hasNext };
  },
});`;
