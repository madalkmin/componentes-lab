import { stack, IC, esc, brl, norm, avatar, PEOPLE } from './_shared.js';

export const meta = {
  id: 'tabela', name: 'Tabela de dados', category: 'dados', styles: ['minimal'],
  tags: ['tabela', 'data table', 'grid', 'ordenar', 'filtrar', 'busca', 'selecionar', 'linhas', 'acoes em massa', 'csv', 'admin'],
  description: 'Tabela com ordenação por coluna, busca com destaque, filtro, seleção de linhas (com shift) e barra de ações em massa.',
};

const STATUS = { Ativo: '#10b981', Férias: '#f59e0b', Inativo: '#94a3b8' };

/** createTable(el, { rows, columns: [{ key, label, num?, render?(row, hl) }], searchKeys, filter: { key, options } }) */
export function createTable(root, { rows = [], columns = [], searchKeys = [], filter, onSelect, onDelete } = {}) {
  let data = [...rows], q = '', f = '', sort = null, dir = 1, sel = new Set(), last = null;
  root.innerHTML = `<div class="dx-card dg-wrap"><div class="dg-tools"><label class="dg-search">${IC.search}<input type="search" placeholder="Buscar…" aria-label="Buscar na tabela"></label>
    ${filter ? `<select class="dx-sel" aria-label="Filtrar">${['', ...filter.options].map((o) => `<option value="${o}">${o || filter.label}</option>`).join('')}</select>` : ''}
    <button class="dx-btn" data-csv type="button">${IC.dl}CSV</button></div>
    <div class="dx-tw"><table class="dx-t"><thead><tr><th class="cb"><input type="checkbox" class="dx-chk" data-all aria-label="Selecionar todos"></th>${columns.map((c) => `<th class="${c.num ? 'nr' : ''}" data-k="${c.key}"><button type="button">${esc(c.label)}${IC.sort}</button></th>`).join('')}</tr></thead><tbody></tbody></table></div>
    <div class="dg-foot"><span data-c></span><span data-s></span></div>
    <div class="dg-bulk" role="toolbar" aria-label="Ações em massa"><span data-n></span><button class="dx-btn" data-clear type="button">Limpar</button><button class="dx-btn" data-del type="button">${IC.trash}Excluir</button></div></div>`;
  const tb = root.querySelector('tbody'), all = root.querySelector('[data-all]');
  const hl = (s) => { s = esc(s); if (!q) return s; const n = norm(s), i = n.indexOf(norm(q)); return i < 0 ? s : `${s.slice(0, i)}<mark>${s.slice(i, i + q.length)}</mark>${s.slice(i + q.length)}`; };
  const view = () => {
    let v = data.filter((r) => (!f || r[filter.key] === f) && (!q || searchKeys.some((k) => norm(r[k]).includes(norm(q)))));
    if (sort) v = [...v].sort((a, b) => (typeof a[sort] === 'number' ? a[sort] - b[sort] : String(a[sort]).localeCompare(String(b[sort]), 'pt-BR')) * dir);
    return v;
  };
  const draw = () => {
    const v = view();
    tb.innerHTML = v.length ? v.map((r) => `<tr data-id="${r.id}" class="${sel.has(r.id) ? 'sel' : ''}"><td class="cb"><input type="checkbox" class="dx-chk" ${sel.has(r.id) ? 'checked' : ''} aria-label="Selecionar linha"></td>${columns.map((c) => `<td class="${c.num ? 'nr' : ''}">${c.render ? c.render(r, hl) : hl(r[c.key])}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${columns.length + 1}" class="dg-empty">Nada encontrado para “${esc(q)}”</td></tr>`;
    root.querySelectorAll('th[data-k]').forEach((th) => { if (th.dataset.k === sort) th.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
    const vis = v.filter((r) => sel.has(r.id)).length;
    all.checked = v.length > 0 && vis === v.length; all.indeterminate = vis > 0 && vis < v.length;
    root.querySelector('[data-c]').textContent = `${v.length} de ${data.length} registros`;
    root.querySelector('[data-s]').textContent = sel.size ? `${sel.size} selecionado${sel.size > 1 ? 's' : ''}` : '';
    root.querySelector('[data-n]').textContent = `${sel.size} selecionado${sel.size > 1 ? 's' : ''}`;
    root.querySelector('.dg-bulk').classList.toggle('show', sel.size > 0);
    onSelect?.([...sel]);
  };
  root.querySelector('input[type=search]').addEventListener('input', (e) => { q = e.target.value.trim(); draw(); });
  root.querySelector('select')?.addEventListener('change', (e) => { f = e.target.value; draw(); });
  root.querySelector('thead').addEventListener('click', (e) => { const th = e.target.closest('th[data-k]'); if (!th) return; const k = th.dataset.k; if (sort === k) { if (dir === -1) sort = null; else dir = -1; } else { sort = k; dir = 1; } draw(); });
  all.addEventListener('change', () => { const v = view(); v.forEach((r) => (all.checked ? sel.add(r.id) : sel.delete(r.id))); draw(); });
  tb.addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-id]'); if (!tr || e.target.closest('a,button')) return;
    const id = +tr.dataset.id, v = view().map((r) => r.id), on = !sel.has(id);
    if (e.shiftKey && last != null) { const [a, b] = [v.indexOf(last), v.indexOf(id)].sort((x, y) => x - y); v.slice(a, b + 1).forEach((x) => (on ? sel.add(x) : sel.delete(x))); document.getSelection()?.removeAllRanges(); }
    else on ? sel.add(id) : sel.delete(id);
    last = id; draw();
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('clear' in b.dataset) { sel.clear(); draw(); }
    if ('del' in b.dataset) { const ids = [...sel]; data = data.filter((r) => !sel.has(r.id)); sel.clear(); draw(); onDelete?.(ids); }
    if ('csv' in b.dataset) {
      const v = view(), csv = [columns.map((c) => c.label), ...v.map((r) => columns.map((c) => r[c.key]))].map((l) => l.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\n');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })), download: 'dados.csv' }); a.click(); URL.revokeObjectURL(a.href);
    }
  });
  draw();
  return { get selected() { return [...sel]; }, setRows(r) { data = [...r]; sel.clear(); draw(); } };
}

export function render(el) {
  const root = stack(el, `<div data-t></div><p class="dx-out">Clique na linha para selecionar · Shift+clique seleciona um intervalo</p>`, 'wide');
  createTable(root.querySelector('[data-t]'), {
    rows: PEOPLE, searchKeys: ['nome', 'area'], filter: { key: 'status', label: 'Todos os status', options: Object.keys(STATUS) },
    columns: [
      { key: 'nome', label: 'Nome', render: (r, hl) => `<span class="who">${avatar(r.nome, r.id)}${hl(r.nome)}</span>` },
      { key: 'area', label: 'Área' },
      { key: 'status', label: 'Status', render: (r) => `<span class="dx-pill" style="--e:${STATUS[r.status]}">${r.status}</span>` },
      { key: 'salario', label: 'Salário', num: true, render: (r) => brl(r.salario) },
      { key: 'desde', label: 'Desde', render: (r) => new Date(`${r.desde}T12:00`).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }) },
    ],
  });
}

export const code = `import { createTable } from './tabela.js';

createTable(el, {
  rows, // [{ id, nome, area, status, salario }]
  searchKeys: ['nome', 'area'],
  filter: { key: 'status', label: 'Todos', options: ['Ativo', 'Inativo'] },
  columns: [{ key: 'nome', label: 'Nome' }, { key: 'salario', label: 'Salário', num: true, render: (r) => brl(r.salario) }],
  onSelect: (ids) => ..., onDelete: (ids) => ...,
});`;
