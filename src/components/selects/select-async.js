import { demo } from './_engine.js';

export const meta = {
  id: 'select-async', name: 'Select assíncrono', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'api', 'remoto', 'async', 'fetch', 'carregando', 'loading', 'skeleton'],
  description: 'Busca opções numa API enquanto digita, com debounce, spinner e skeleton.',
};

const CITIES = ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Salvador', 'Fortaleza', 'Curitiba', 'Recife', 'Porto Alegre', 'Manaus', 'Belém', 'Goiânia', 'Campinas', 'Florianópolis', 'Vitória', 'Natal', 'São Luís', 'Maceió', 'João Pessoa', 'Santos', 'Londrina'];
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// API simulada (latência de 600–1000ms)
const fakeApi = (q) => new Promise((r) => setTimeout(() => r(
  CITIES.filter((c) => norm(c).includes(norm(q))).map((c) => ({ value: c, label: c, icon: '📍' }))), 600 + Math.random() * 400));

export function render(el) { demo(el, { load: fakeApi, placeholder: 'Busque uma cidade…' }, 'Cidade'); }

export const code = `createSelect(el, {
  load: async (q) => {
    const res = await fetch('/api/cidades?q=' + encodeURIComponent(q));
    return (await res.json()).map((c) => ({ value: c.id, label: c.nome }));
  },
});`;
