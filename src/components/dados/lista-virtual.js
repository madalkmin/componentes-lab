import { stack, IC, esc, num, brl, avatar, norm } from './_shared.js';

export const meta = {
  id: 'lista-virtual', name: 'Lista virtual (10 mil itens)', category: 'dados', styles: ['minimal'],
  tags: ['lista virtual', 'virtualizacao', 'virtual scroll', 'performance', 'muitos itens', 'grande', 'janela', 'infinito', 'busca'],
  description: 'Rola 10.000 linhas renderizando só as ~20 visíveis. Busca instantânea e contador de nós no DOM.',
};

/** createVirtualList(el, { items, rowHeight = 52, height = 340, renderRow(item, i) → html }) */
export function createVirtualList(root, { items = [], rowHeight = 52, overscan = 6, renderRow } = {}) {
  let list = items;
  root.innerHTML = '<div class="vl" tabindex="0" role="list"><div class="vl-sp"></div></div>';
  const vl = root.firstElementChild, sp = vl.firstElementChild;
  let a0 = -1, a1 = -1;
  const draw = (force) => {
    const h = vl.clientHeight || 340, st = vl.scrollTop;
    const s = Math.max(0, Math.floor(st / rowHeight) - overscan), e = Math.min(list.length, Math.ceil((st + h) / rowHeight) + overscan);
    if (!force && s === a0 && e === a1) return; a0 = s; a1 = e;
    let html = ''; for (let i = s; i < e; i++) html += `<div class="vl-it" role="listitem" style="top:${i * rowHeight}px;height:${rowHeight}px">${renderRow(list[i], i)}</div>`;
    sp.innerHTML = html;
    root.dispatchEvent(new CustomEvent('vl:render', { detail: { start: s, end: e, nodes: e - s } }));
  };
  const setItems = (l) => { list = l; sp.style.height = `${l.length * rowHeight}px`; vl.scrollTop = 0; draw(true); };
  vl.addEventListener('scroll', () => draw(), { passive: true });
  new ResizeObserver(() => draw(true)).observe(vl);
  setItems(items);
  return { setItems, scrollToIndex: (i) => { vl.scrollTop = i * rowHeight; } };
}

export function render(el) {
  const F = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Felipe', 'Gabriela', 'Heitor', 'Isabela', 'João', 'Karina', 'Lucas', 'Marina', 'Nicolas', 'Olívia', 'Pedro', 'Rafaela', 'Sofia', 'Tiago', 'Valentina'];
  const L = ['Souza', 'Lima', 'Mendes', 'Rocha', 'Prado', 'Araújo', 'Nunes', 'Campos', 'Faria', 'Teles', 'Moreira', 'Costa', 'Ribeiro', 'Martins', 'Barros'];
  const C = ['São Paulo', 'Rio de Janeiro', 'Curitiba', 'Recife', 'Salvador', 'Porto Alegre', 'Belo Horizonte', 'Fortaleza', 'Manaus', 'Goiânia'];
  let s = 42; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const items = Array.from({ length: 10000 }, (_, i) => ({ n: i + 1, nome: `${F[Math.floor(r() * F.length)]} ${L[Math.floor(r() * L.length)]}`, cidade: C[Math.floor(r() * C.length)], v: Math.round(r() * 9000 + 100) }));
  const root = stack(el, `<div class="dx-card"><div class="dg-tools"><label class="dg-search">${IC.search}<input type="search" placeholder="Filtrar 10.000 pessoas…" aria-label="Filtrar"></label><button class="dx-btn" data-go type="button">Ir para #7500</button></div>
    <div class="vl-meta"><span><b data-tot>10.000</b> itens</span><span>no DOM agora: <b data-nodes>0</b> linhas</span></div><div data-l></div></div>`, 'wide');
  const box = root.querySelector('[data-l]');
  box.addEventListener('vl:render', (e) => { root.querySelector('[data-nodes]').textContent = e.detail.nodes; });
  const vl = createVirtualList(box, { items, renderRow: (it) => `<span class="n">#${num(it.n)}</span>${avatar(it.nome, it.n)}<b>${esc(it.nome)}</b><small>${esc(it.cidade)}</small><small style="width:90px;text-align:right">${brl(it.v)}</small>` });
  root.querySelector('input').addEventListener('input', (e) => {
    const q = norm(e.target.value.trim()), l = q ? items.filter((it) => norm(it.nome).includes(q) || norm(it.cidade).includes(q)) : items;
    vl.setItems(l); root.querySelector('[data-tot]').textContent = num(l.length);
  });
  root.querySelector('[data-go]').onclick = () => { root.querySelector('input').value = ''; vl.setItems(items); root.querySelector('[data-tot]').textContent = num(items.length); vl.scrollToIndex(7499); };
}

export const code = `import { createVirtualList } from './lista-virtual.js';

const vl = createVirtualList(el, {
  items: dezMilItens,
  rowHeight: 52,
  renderRow: (item, i) => \`<b>\${item.nome}</b>\`,
});
vl.setItems(filtrados); vl.scrollToIndex(500);`;
