import { createSelect } from './_engine.js';

export const meta = {
  id: 'select-cascata', name: 'Selects em cascata', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'cascata', 'dependente', 'pais', 'estado', 'cidade', 'encadeado'],
  description: 'País → estado → cidade: cada select libera o próximo.',
};

const DATA = {
  Brasil: { 'São Paulo': ['São Paulo', 'Campinas', 'Santos'], 'Minas Gerais': ['Belo Horizonte', 'Uberlândia', 'Ouro Preto'], 'Paraná': ['Curitiba', 'Londrina'] },
  Portugal: { Lisboa: ['Lisboa', 'Sintra', 'Cascais'], Porto: ['Porto', 'Vila Nova de Gaia'] },
  'Estados Unidos': { 'Califórnia': ['Los Angeles', 'São Francisco'], 'Nova York': ['Nova York', 'Buffalo'] },
};
const toOpts = (arr) => arr.map((l) => ({ value: l, label: l }));

export function render(el) {
  el.innerHTML = `<div class="cs-cascade">
    <div><label class="cs-demo-label">País</label><div data-s="0"></div></div>
    <div><label class="cs-demo-label">Estado</label><div data-s="1"></div></div>
    <div><label class="cs-demo-label">Cidade</label><div data-s="2"></div></div>
    <p class="cs-demo-out"></p></div>`;
  const val = { pais: null, estado: null, cidade: null };
  const out = el.querySelector('.cs-demo-out');
  const show = () => { out.textContent = `valor: ${JSON.stringify(val)}`; };
  const city = createSelect(el.querySelector('[data-s="2"]'), { disabled: true, search: true, placeholder: 'Escolha a cidade…', onChange: (v) => { val.cidade = v ?? null; show(); } });
  const state = createSelect(el.querySelector('[data-s="1"]'), {
    disabled: true, placeholder: 'Escolha o estado…',
    onChange: (v) => { val.estado = v; val.cidade = null; city.value = null; city.setOptions(toOpts(DATA[val.pais][v])); city.setDisabled(false); show(); },
  });
  createSelect(el.querySelector('[data-s="0"]'), {
    options: toOpts(Object.keys(DATA)), placeholder: 'Escolha o país…',
    onChange: (v) => {
      Object.assign(val, { pais: v, estado: null, cidade: null });
      state.value = null; state.setOptions(toOpts(Object.keys(DATA[v]))); state.setDisabled(false);
      city.value = null; city.setOptions([]); city.setDisabled(true); show();
    },
  });
  show();
}

export const code = `const cidade = createSelect(elCidade, { disabled: true });
const estado = createSelect(elEstado, {
  disabled: true,
  onChange: (uf) => { cidade.setOptions(cidadesDe(uf)); cidade.setDisabled(false); },
});
createSelect(elPais, {
  options: paises,
  onChange: (p) => { estado.setOptions(estadosDe(p)); estado.setDisabled(false); },
});`;
