import { stack, esc } from './_shared.js';

export const meta = {
  id: 'diff', name: 'Diff de texto', category: 'dados', styles: ['minimal'],
  tags: ['diff', 'comparar', 'antes e depois', 'alteracoes', 'versoes', 'codigo', 'git', 'lado a lado', 'mudancas', 'historico'],
  description: 'Compara duas versões linha a linha (LCS), destaca as palavras alteradas, alterna entre unificado e lado a lado e recolhe trechos iguais.',
};

/** diffLines(a, b) → [{ t: 'eq'|'add'|'del', a?, b?, ai, bi }] (LCS) */
export function diffLines(A, B) {
  const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { out.push({ t: 'eq', a: A[i], b: B[j], ai: ++i, bi: ++j }); }
    else if (i < n && (j === m || L[i + 1][j] >= L[i][j + 1])) out.push({ t: 'del', a: A[i], ai: ++i });
    else out.push({ t: 'add', b: B[j], bi: ++j });
  }
  return out;
}
/** destaca palavras diferentes entre duas linhas */
function words(a, b) {
  const A = a.split(/(\s+|\b)/), B = b.split(/(\s+|\b)/), d = diffLines(A, B);
  return [d.map((x) => (x.t === 'eq' ? esc(x.a) : x.t === 'del' ? `<del>${esc(x.a)}</del>` : '')).join(''), d.map((x) => (x.t === 'eq' ? esc(x.b) : x.t === 'add' ? `<ins>${esc(x.b)}</ins>` : '')).join('')];
}

/** createDiff(el, { before, after, name, mode: 'unified'|'split', context = 2 }) */
export function createDiff(root, { before = '', after = '', name = 'arquivo.txt', mode = 'unified', context = 2 } = {}) {
  const d = diffLines(before.split('\n'), after.split('\n'));
  // pareia del+add vizinhos para destacar palavras
  for (let i = 0; i < d.length; i++) if (d[i].t === 'del') { let j = i; while (d[j]?.t === 'del') j++; let k = 0; while (d[i + k]?.t === 'del' && d[j + k]?.t === 'add') { const [x, y] = words(d[i + k].a, d[j + k].b); d[i + k].h = x; d[j + k].h = y; d[i + k].pair = d[j + k]; d[j + k].pair = d[i + k]; k++; } }
  const adds = d.filter((x) => x.t === 'add').length, dels = d.filter((x) => x.t === 'del').length;
  const near = d.map((x, i) => x.t !== 'eq' || d.slice(Math.max(0, i - context), i + context + 1).some((y) => y.t !== 'eq'));
  root.innerHTML = `<div class="dx-card"><div class="df-h"><b>${esc(name)}</b><span class="df-st"><span class="a">+${adds}</span><span class="r">−${dels}</span></span>
    <div role="radiogroup" aria-label="Modo" style="display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:color-mix(in srgb,var(--c-text) 6%,transparent)"><button type="button" class="dx-btn" data-m="unified" style="height:28px">Unificado</button><button type="button" class="dx-btn" data-m="split" style="height:28px">Lado a lado</button></div></div><div class="df"></div></div>`;
  const box = root.querySelector('.df');
  const code = (x) => x.h ?? esc(x.t === 'add' ? x.b : x.a);
  const foldRow = (n, cols, g) => `<tr class="fold" data-g="${g}"><td colspan="${cols}">↕ Mostrar ${n} linha${n > 1 ? 's' : ''} sem alteração</td></tr>`;
  const draw = () => {
    root.querySelectorAll('[data-m]').forEach((b) => { const on = b.dataset.m === mode; b.setAttribute('aria-checked', on); b.style.background = on ? 'var(--c-surface)' : 'transparent'; b.style.borderColor = 'transparent'; b.style.boxShadow = on ? '0 1px 3px rgb(0 0 0/.12)' : 'none'; });
    let rows = '', g = 0, i = 0;
    const cols = mode === 'split' ? 6 : 4;
    const rowsFor = (x) => {
      if (mode === 'unified') return `<tr class="${x.t}"><td class="ln">${x.ai ?? ''}</td><td class="ln">${x.t === 'del' ? '' : x.bi}</td><td class="sgn">${x.t === 'add' ? '+' : x.t === 'del' ? '−' : ''}</td><td class="code">${x.t === 'eq' ? esc(x.a) : code(x)}</td></tr>`;
      if (x.t === 'eq') return `<tr><td class="ln">${x.ai}</td><td class="sgn"></td><td class="code">${esc(x.a)}</td><td class="ln">${x.bi}</td><td class="sgn"></td><td class="code">${esc(x.b)}</td></tr>`;
      if (x.t === 'add' && x.pair) return '';
      const l = x.t === 'del' ? x : null, r = x.t === 'add' ? x : x.pair;
      return `<tr><td class="ln ${l ? '' : 'e'}" style="${l ? 'background:color-mix(in srgb,#e5484d 9%,transparent)' : ''}">${l?.ai ?? ''}</td><td class="sgn ${l ? '' : 'e'}" style="color:#e5484d;${l ? 'background:color-mix(in srgb,#e5484d 9%,transparent)' : ''}">${l ? '−' : ''}</td><td class="code ${l ? '' : 'e'}" style="${l ? 'background:color-mix(in srgb,#e5484d 9%,transparent)' : ''}">${l ? code(l) : ''}</td>
        <td class="ln ${r ? '' : 'e'}" style="${r ? 'background:color-mix(in srgb,#10b981 10%,transparent)' : ''}">${r?.bi ?? ''}</td><td class="sgn ${r ? '' : 'e'}" style="color:#10a36c;${r ? 'background:color-mix(in srgb,#10b981 10%,transparent)' : ''}">${r ? '+' : ''}</td><td class="code ${r ? '' : 'e'}" style="${r ? 'background:color-mix(in srgb,#10b981 10%,transparent)' : ''}">${r ? code(r) : ''}</td></tr>`;
    };
    while (i < d.length) {
      if (near[i]) { rows += rowsFor(d[i]); i++; continue; }
      let j = i; while (j < d.length && !near[j]) j++;
      g++; rows += foldRow(j - i, cols, g) + d.slice(i, j).map((x) => rowsFor(x).replace('<tr', `<tr data-in="${g}" class="hide"`).replace('class="hide" class="', 'class="hide ')).join('');
      i = j;
    }
    box.className = `df ${mode === 'split' ? 'split' : ''}`;
    box.innerHTML = `<table>${rows}</table>`;
  };
  root.addEventListener('click', (e) => {
    const m = e.target.closest('[data-m]'); if (m) { mode = m.dataset.m; draw(); return; }
    const f = e.target.closest('tr.fold'); if (f) { box.querySelectorAll(`[data-in="${f.dataset.g}"]`).forEach((r) => r.classList.remove('hide')); f.remove(); }
  });
  draw();
}

export function render(el) {
  const before = `import { createSelect } from './engine.js';

export function render(el) {
  const sel = createSelect(el, {
    placeholder: 'Escolha uma cidade',
    options: cidades,
    search: false,
  });
  sel.on('change', (v) => console.log(v));
  return sel;
}

// utilitários
const formatar = (v) => v.trim();
const limpar = (v) => v.replace(/\\s+/g, ' ');
export { formatar, limpar };`;
  const after = `import { createSelect } from './engine.js';
import { toast } from '../feedback/toast.js';

export function render(el) {
  const sel = createSelect(el, {
    placeholder: 'Buscar cidade…',
    options: cidades,
    search: true,
    multi: true,
  });
  sel.on('change', (v) => toast(\`\${v.length} selecionadas\`));
  return sel;
}

// utilitários
const formatar = (v) => v.trim();
const limpar = (v) => v.replace(/\\s+/g, ' ');
export { formatar, limpar };`;
  const root = stack(el, `<div data-d></div>`, 'wide');
  createDiff(root.querySelector('[data-d]'), { before, after, name: 'select-cidades.js' });
}

export const code = `import { createDiff, diffLines } from './diff.js';

createDiff(el, { before: textoAntigo, after: textoNovo, name: 'arquivo.js', mode: 'split', context: 2 });
diffLines(['a', 'b'], ['a', 'c']); // [{ t: 'eq' }, { t: 'del' }, { t: 'add' }]`;
