import { stack, IC } from './_shared.js';

export const meta = {
  id: 'paginacao', name: 'Paginação', category: 'navegacao', styles: ['minimal'],
  tags: ['paginacao', 'pagination', 'paginas', 'proxima', 'anterior', 'tabela', 'itens por pagina', 'reticencias'],
  description: 'Paginação com reticências inteligentes, itens por página, contador "1–10 de 248" e uma versão compacta.',
};

/** pages(cur, total, sib=1) → [1, '…', 4, 5, 6, '…', 25] */
export function pages(cur, total, sib = 1) {
  const max = sib * 2 + 5;
  if (total <= max) return Array.from({ length: total }, (_, i) => i + 1);
  const l = Math.max(cur - sib, 1), r = Math.min(cur + sib, total), out = [];
  const showL = l > 3, showR = r < total - 2;
  if (!showL) { for (let i = 1; i <= 3 + sib * 2; i++) out.push(i); out.push('…', total); }
  else if (!showR) { out.push(1, '…'); for (let i = total - (2 + sib * 2); i <= total; i++) out.push(i); }
  else { out.push(1, '…'); for (let i = l; i <= r; i++) out.push(i); out.push('…', total); }
  return out;
}

/** createPagination(el, { total, perPage, page, onChange({ page, perPage }) }) */
export function createPagination(root, { total = 100, perPage = 10, page = 1, onChange } = {}) {
  const draw = () => {
    const n = Math.max(1, Math.ceil(total / perPage)); page = Math.min(page, n);
    const a = (page - 1) * perPage + 1, b = Math.min(total, page * perPage);
    root.innerHTML = `<nav class="pg" aria-label="Paginação"><button type="button" data-p="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Página anterior">${IC.left}</button>
      ${pages(page, n).map((p) => (p === '…' ? '<span class="dots" aria-hidden="true">…</span>' : `<button type="button" data-p="${p}" ${p === page ? 'aria-current="page"' : ''} aria-label="Página ${p}">${p}</button>`)).join('')}
      <button type="button" data-p="${page + 1}" ${page === n ? 'disabled' : ''} aria-label="Próxima página">${IC.right}</button></nav>
      <div class="pg-foot"><span>Mostrando <b>${a}–${b}</b> de <b>${total.toLocaleString('pt-BR')}</b></span><label>Por página <select>${[10, 25, 50].map((v) => `<option ${v === perPage ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>`;
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; page = +b.dataset.p; draw(); root.querySelector(`[data-p="${page}"][aria-current]`)?.focus(); onChange?.({ page, perPage }); });
  root.addEventListener('change', (e) => { perPage = +e.target.value; page = 1; draw(); onChange?.({ page, perPage }); });
  draw();
}

/** createMiniPager(el, { total, onChange(page) }) — versão compacta "‹ 3 de 12 ›" */
export function createMiniPager(root, { total = 12, page = 1, onChange } = {}) {
  const draw = () => { root.innerHTML = `<div class="pg-mini"><button class="nv-btn" data-d="-1" ${page === 1 ? 'disabled' : ''} aria-label="Anterior">${IC.left}</button><span>Página <b>${page}</b> de <b>${total}</b></span><button class="nv-btn" data-d="1" ${page === total ? 'disabled' : ''} aria-label="Próxima">${IC.right}</button></div>`; };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (!b) return; page += +b.dataset.d; draw(); onChange?.(page); });
  draw();
}

export function render(el) {
  const root = stack(el, `<div data-a style="display:grid;gap:14px"></div><p class="nv-out">página 1</p><div data-b></div>`, 'wide');
  const o = root.querySelector('.nv-out');
  createPagination(root.querySelector('[data-a]'), { total: 248, onChange: ({ page, perPage }) => { o.textContent = `página ${page} · ${perPage} por página`; } });
  createMiniPager(root.querySelector('[data-b]'), { total: 12 });
}

export const code = `import { createPagination, createMiniPager, pages } from './paginacao.js';

createPagination(el, { total: 248, perPage: 10, onChange: ({ page, perPage }) => carregar(page, perPage) });
createMiniPager(el2, { total: 12, onChange: (p) => ... });
pages(5, 25); // [1, '…', 4, 5, 6, '…', 25]`;
