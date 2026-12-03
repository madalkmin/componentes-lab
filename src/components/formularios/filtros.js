import { stack, IC, esc, brl, norm } from './_shared.js';

export const meta = {
  id: 'busca-filtros', name: 'Busca com filtros', category: 'formularios', styles: ['minimal'],
  tags: ['filtros', 'busca facetada', 'facetas', 'pesquisa', 'loja', 'catalogo', 'faixa de preco', 'ordenar', 'chips', 'ecommerce', 'filtrar produtos'],
  description: 'Busca facetada: contagens que se atualizam conforme os filtros, faixa de preço com dois controles, chips removíveis, ordenação e grupos recolhíveis.',
};

/** createFacetSearch(el, { items: [{ name, ...campos, price }], facets: [{ key, label, colors? }], max }) */
export function createFacetSearch(root, { items = [], facets = [], max = 1000, onChange } = {}) {
  const st = { q: '', sel: Object.fromEntries(facets.map((f) => [f.key, new Set()])), lo: 0, hi: max, sort: 'rel' };
  const vals = (k) => [...new Set(items.map((i) => i[k]))].sort((a, b) => String(a).localeCompare(String(b), 'pt'));
  root.innerHTML = `<div class="fm-flt"><aside class="fm-card fm-side" aria-label="Filtros">
    ${facets.map((f) => `<div class="fm-grp" data-k="${f.key}"><button type="button" aria-expanded="true">${esc(f.label)}${IC.chev}</button><div class="fm-grp-b"><div>${vals(f.key).map((v) => `<label class="fm-opt" data-v="${esc(v)}"><span class="fm-chk"><input type="checkbox" value="${esc(v)}"></span>${f.colors ? `<i class="fm-sw" style="--sw:${f.colors[v]}"></i>` : ''}${esc(v)}<span class="n"></span></label>`).join('')}</div></div></div>`).join('')}
    <div class="fm-grp" data-k="__p"><button type="button" aria-expanded="true">Preço${IC.chev}</button><div class="fm-grp-b"><div class="fm-price"><div class="fm-rng"><i class="tk"></i><i class="fm-fl"></i><input type="range" min="0" max="${max}" step="10" value="0" aria-label="Preço mínimo"><input type="range" min="0" max="${max}" step="10" value="${max}" aria-label="Preço máximo"></div><div class="fm-rng-v"><span data-lo></span><span data-hi></span></div></div></div></div></aside>
    <div class="fm-main"><div class="fm-bar"><label class="fm-in">${IC.search}<input type="search" placeholder="Buscar produtos…" aria-label="Buscar produtos"></label>
      <select class="fm-sort" aria-label="Ordenar"><option value="rel">Relevância</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option><option value="az">Nome A–Z</option></select></div>
      <div class="fm-chips" aria-live="polite"></div><div class="fm-grid"></div></div></div>`;
  const box = root.firstElementChild, grid = box.querySelector('.fm-grid'), chips = box.querySelector('.fm-chips'), [rLo, rHi] = box.querySelectorAll('.fm-rng input');
  const pass = (i, skip) => (!st.q || norm(i.name).includes(st.q)) && i.price >= st.lo && i.price <= st.hi && facets.every((f) => f.key === skip || !st.sel[f.key].size || st.sel[f.key].has(String(i[f.key])));
  const draw = () => {
    let res = items.filter((i) => pass(i));
    if (st.sort === 'asc') res.sort((a, b) => a.price - b.price); else if (st.sort === 'desc') res.sort((a, b) => b.price - a.price); else if (st.sort === 'az') res.sort((a, b) => a.name.localeCompare(b.name, 'pt'));
    grid.innerHTML = res.length ? res.map((p, i) => `<article class="fm-prod" style="--i:${i}"><i style="--g:${p.g}"></i><div><b>${esc(p.name)}</b><small>${esc(facets.map((f) => p[f.key]).join(' · '))}</small><span>${brl(p.price)}</span></div></article>`).join('') : '<div class="fm-none">Nenhum produto com esses filtros.<br><button type="button" class="fm-link" data-clear>Limpar filtros</button></div>';
    facets.forEach((f) => box.querySelectorAll(`[data-k="${f.key}"] .fm-opt`).forEach((o) => { const n = items.filter((i) => String(i[f.key]) === o.dataset.v && pass(i, f.key)).length; o.querySelector('.n').textContent = n; o.classList.toggle('zero', !n && !st.sel[f.key].has(o.dataset.v)); }));
    const cs = facets.flatMap((f) => [...st.sel[f.key]].map((v) => `<button type="button" class="fm-chip" data-ck="${f.key}" data-cv="${esc(v)}" aria-label="Remover ${esc(v)}">${esc(v)}${IC.x}</button>`));
    if (st.lo > 0 || st.hi < max) cs.push(`<button type="button" class="fm-chip" data-ck="__p" aria-label="Remover faixa de preço">${brl(st.lo)} – ${brl(st.hi)}${IC.x}</button>`);
    chips.innerHTML = `<span>${res.length} ${res.length === 1 ? 'produto' : 'produtos'}</span>${cs.join('')}${cs.length > 1 ? '<button type="button" class="fm-link" data-clear style="font-size:12.5px;margin-left:4px">Limpar tudo</button>' : ''}`;
    const fl = box.querySelector('.fm-rng .fm-fl'); fl.style.left = `${(st.lo / max) * 100}%`; fl.style.right = `${100 - (st.hi / max) * 100}%`;
    box.querySelector('[data-lo]').textContent = brl(st.lo); box.querySelector('[data-hi]').textContent = brl(st.hi);
    onChange?.(res);
  };
  const clear = () => { facets.forEach((f) => st.sel[f.key].clear()); box.querySelectorAll('.fm-opt input').forEach((c) => (c.checked = false)); st.lo = 0; st.hi = max; rLo.value = 0; rHi.value = max; st.q = ''; box.querySelector('[type=search]').value = ''; draw(); };
  box.addEventListener('change', (e) => { const c = e.target.closest('.fm-opt input'); if (!c) return; const k = c.closest('[data-k]').dataset.k; c.checked ? st.sel[k].add(c.value) : st.sel[k].delete(c.value); draw(); });
  box.addEventListener('click', (e) => {
    const g = e.target.closest('.fm-grp>button'); if (g) { const cl = g.parentElement.classList.toggle('closed'); g.setAttribute('aria-expanded', !cl); }
    if (e.target.closest('[data-clear]')) clear();
    const ch = e.target.closest('.fm-chip'); if (ch) { const k = ch.dataset.ck; if (k === '__p') { st.lo = 0; st.hi = max; rLo.value = 0; rHi.value = max; } else { st.sel[k].delete(ch.dataset.cv); box.querySelector(`[data-k="${k}"] input[value="${CSS.escape(ch.dataset.cv)}"]`).checked = false; } draw(); }
  });
  const rng = () => { let a = +rLo.value, b = +rHi.value; if (a > b - 10) { if (document.activeElement === rLo) a = b - 10; else b = a + 10; rLo.value = a; rHi.value = b; } st.lo = a; st.hi = b; draw(); };
  rLo.addEventListener('input', rng); rHi.addEventListener('input', rng);
  let t; box.querySelector('[type=search]').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { st.q = norm(e.target.value.trim()); draw(); }, 120); });
  box.querySelector('.fm-sort').addEventListener('change', (e) => { st.sort = e.target.value; draw(); });
  draw();
  return { clear };
}

export function render(el) {
  const CO = { Preto: '#18181b', Branco: '#fafafa', Azul: '#3b82f6', Verde: '#10b981', Rosa: '#ec4899' };
  const raw = [['Tênis Corrida', 'Calçados', 'Azul', 'Aurora', 399], ['Tênis Casual', 'Calçados', 'Branco', 'Nimbus', 279], ['Mochila Urbana', 'Acessórios', 'Preto', 'Vértice', 229], ['Jaqueta Corta-vento', 'Roupas', 'Verde', 'Aurora', 459], ['Camiseta Básica', 'Roupas', 'Branco', 'Nimbus', 79], ['Boné Esportivo', 'Acessórios', 'Rosa', 'Polaris', 89],
    ['Moletom Capuz', 'Roupas', 'Preto', 'Vértice', 249], ['Sandália Leve', 'Calçados', 'Rosa', 'Polaris', 149], ['Garrafa Térmica', 'Acessórios', 'Azul', 'Nimbus', 119], ['Shorts Treino', 'Roupas', 'Azul', 'Aurora', 99], ['Bota Trilha', 'Calçados', 'Preto', 'Vértice', 589], ['Meia Kit 3', 'Acessórios', 'Branco', 'Polaris', 49]];
  const items = raw.map(([name, cat, cor, marca, price]) => ({ name, Categoria: cat, Cor: cor, Marca: marca, price, g: `linear-gradient(135deg,${CO[cor]},color-mix(in srgb,${CO[cor]} 55%,#94a3b8))` }));
  const root = stack(el, `<div data-f></div>`, 'wide');
  createFacetSearch(root.querySelector('[data-f]'), { items, max: 600, facets: [{ key: 'Categoria', label: 'Categoria' }, { key: 'Cor', label: 'Cor', colors: CO }, { key: 'Marca', label: 'Marca' }] });
}

export const code = `import { createFacetSearch } from './filtros.js';

createFacetSearch(el, {
  items: produtos, // [{ name, Categoria, Cor, price, g }]
  facets: [{ key: 'Categoria', label: 'Categoria' }, { key: 'Cor', label: 'Cor', colors: { Azul: '#3b82f6' } }],
  max: 600, onChange: (resultados) => {},
});`;
