import { stack, IC, esc, brl } from './_shared.js';

export const meta = {
  id: 'tabela-expansivel', name: 'Tabela com linhas expansíveis', category: 'dados', styles: ['minimal'],
  tags: ['tabela', 'expandir', 'detalhes', 'linha', 'acordeao', 'pedidos', 'master detail', 'sanfona'],
  description: 'Cada linha abre um painel de detalhes animado logo abaixo; botão para expandir/recolher todas.',
};

/** createExpandTable(el, { rows, columns: [{ key, label, num?, render? }], detail(row) → html }) */
export function createExpandTable(root, { rows = [], columns = [], detail } = {}) {
  root.innerHTML = `<div class="dx-card"><div class="dg-tools" style="justify-content:flex-end"><button class="dx-btn" type="button" data-all>Expandir todas</button></div><div class="dx-tw" style="max-height:none"><table class="dx-t"><thead><tr><th class="cb"></th>${columns.map((c) => `<th class="${c.num ? 'nr' : ''}"><button type="button" tabindex="-1" style="cursor:default">${esc(c.label)}</button></th>`).join('')}</tr></thead>
    <tbody>${rows.map((r, i) => `<tr><td class="cb"><button type="button" class="exp-tog" aria-expanded="false" aria-controls="ex-${i}" aria-label="Ver detalhes">${IC.chev}</button></td>${columns.map((c) => `<td class="${c.num ? 'nr' : ''}">${c.render ? c.render(r) : esc(r[c.key])}</td>`).join('')}</tr>
      <tr class="exp-row"><td colspan="${columns.length + 1}"><div class="exp-body" id="ex-${i}"><div>${detail(r)}</div></div></td></tr>`).join('')}</tbody></table></div></div>`;
  const set = (b, v) => { b.setAttribute('aria-expanded', v); root.querySelector(`#${b.getAttribute('aria-controls')}`).classList.toggle('open', v); };
  const sync = () => { const bs = [...root.querySelectorAll('.exp-tog')], allOpen = bs.every((b) => b.getAttribute('aria-expanded') === 'true'); root.querySelector('[data-all]').textContent = allOpen ? 'Recolher todas' : 'Expandir todas'; };
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-all]')) { const bs = [...root.querySelectorAll('.exp-tog')], v = !bs.every((b) => b.getAttribute('aria-expanded') === 'true'); bs.forEach((b) => set(b, v)); sync(); return; }
    const tr = e.target.closest('tbody tr:not(.exp-row)'); if (!tr) return;
    const b = tr.querySelector('.exp-tog'); set(b, b.getAttribute('aria-expanded') !== 'true'); sync();
  });
}

const ST = { Entregue: '#10b981', 'Em trânsito': '#0ea5e9', Processando: '#f59e0b', Cancelado: '#e5484d' };

export function render(el) {
  const orders = [
    { id: '#4821', cliente: 'Ana Souza', data: '02/12/2026', status: 'Em trânsito', items: [['Fone sem fio', 1, 349.9], ['Capa de silicone', 2, 39.9]], end: 'São Paulo · SP', pag: 'Pix' },
    { id: '#4820', cliente: 'Bruno Lima', data: '01/12/2026', status: 'Entregue', items: [['Teclado mecânico', 1, 489]], end: 'Curitiba · PR', pag: 'Cartão 3x' },
    { id: '#4819', cliente: 'Carla Mendes', data: '30/11/2026', status: 'Processando', items: [['Monitor 27"', 1, 1599], ['Suporte articulado', 1, 219], ['Cabo HDMI', 2, 29.9]], end: 'Belo Horizonte · MG', pag: 'Boleto' },
    { id: '#4818', cliente: 'Diego Rocha', data: '29/11/2026', status: 'Cancelado', items: [['Mouse vertical', 1, 259]], end: 'Recife · PE', pag: 'Pix' },
  ].map((o) => ({ ...o, total: o.items.reduce((s, [, q, p]) => s + q * p, 0) }));
  const root = stack(el, `<div data-t></div>`, 'wide');
  createExpandTable(root.querySelector('[data-t]'), {
    rows: orders,
    columns: [{ key: 'id', label: 'Pedido', render: (r) => `<b>${r.id}</b>` }, { key: 'cliente', label: 'Cliente' }, { key: 'data', label: 'Data' },
      { key: 'status', label: 'Status', render: (r) => `<span class="dx-pill" style="--e:${ST[r.status]}">${r.status}</span>` }, { key: 'total', label: 'Total', num: true, render: (r) => brl(r.total, 2) }],
    detail: (r) => `<div class="exp-in"><div>Entrega<b>${esc(r.end)}</b></div><div>Pagamento<b>${esc(r.pag)}</b></div><div>Itens<b>${r.items.reduce((s, [, q]) => s + q, 0)}</b></div>
      <div class="exp-items">${r.items.map(([n, q, p]) => `<div><span>${q}× ${esc(n)}</span><span>${brl(q * p, 2)}</span></div>`).join('')}</div></div>`,
  });
}

export const code = `import { createExpandTable } from './tabela-expansivel.js';

createExpandTable(el, {
  rows: pedidos,
  columns: [{ key: 'id', label: 'Pedido' }, { key: 'total', label: 'Total', num: true }],
  detail: (pedido) => \`<div>...detalhes de \${pedido.id}</div>\`,
});`;
