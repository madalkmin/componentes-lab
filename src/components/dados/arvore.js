import { stack, IC, esc, norm } from './_shared.js';

export const meta = {
  id: 'arvore', name: 'Árvore de pastas', category: 'dados', styles: ['minimal'],
  tags: ['arvore', 'tree view', 'pastas', 'arquivos', 'hierarquia', 'explorador', 'expandir', 'aninhado', 'busca', 'teclado'],
  description: 'Tree view com pastas animadas, ícones por tipo, busca que abre os caminhos encontrados e navegação completa por teclado.',
};

const EXT = { js: '#f59e0b', ts: '#0ea5e9', css: '#6d5efc', html: '#e5484d', md: '#64748b', json: '#10b981', png: '#ec4899', svg: '#ec4899' };

/** createTree(el, { data: [{ name, children? }], onSelect(path) }) */
export function createTree(root, { data = [], onSelect } = {}) {
  let q = '', sel = null;
  const open = new Set(['0']);
  const match = (n) => !q || norm(n.name).includes(q) || (n.children || []).some(match);
  const hl = (s) => { if (!q) return esc(s); const i = norm(s).indexOf(q); return i < 0 ? esc(s) : `${esc(s.slice(0, i))}<mark>${esc(s.slice(i, i + q.length))}</mark>${esc(s.slice(i + q.length))}`; };
  const node = (n, path, lvl) => {
    if (!match(n)) return '';
    const dir = !!n.children, isOpen = dir && (open.has(path) || !!q), ext = n.name.split('.').pop();
    return `<li role="none"><div class="tr-n ${sel === path ? 'sel' : ''}" role="treeitem" tabindex="-1" data-p="${path}" aria-level="${lvl}" ${dir ? `aria-expanded="${isOpen}"` : ''} aria-selected="${sel === path}">
      ${IC.chev.replace('<svg', `<svg class="tr-tw ${dir ? '' : 'no'}"`)}<span class="ico" style="--e:${dir ? 'var(--c-primary)' : EXT[ext] || 'var(--c-muted)'}">${dir ? IC.folder : IC.file}</span>${hl(n.name)}${dir ? `<small>${n.children.length}</small>` : ''}</div>
      ${dir ? `<div class="tr-kids ${isOpen ? 'open' : ''}"><ul role="group">${n.children.map((c, i) => node(c, `${path}.${i}`, lvl + 1)).join('')}</ul></div>` : ''}</li>`;
  };
  root.innerHTML = `<div class="dx-card"><div class="dg-tools"><label class="dg-search">${IC.search}<input type="search" placeholder="Buscar arquivo…" aria-label="Buscar arquivo"></label></div><div class="tr" role="tree" aria-label="Arquivos"></div></div>`;
  const tr = root.querySelector('.tr');
  const draw = (focus) => {
    tr.innerHTML = `<ul>${data.map((n, i) => node(n, String(i), 1)).join('')}</ul>` || '';
    if (!tr.querySelector('.tr-n')) tr.innerHTML = '<div class="dg-empty">Nenhum arquivo encontrado</div>';
    const f = tr.querySelector(`[data-p="${focus ?? sel}"]`) || tr.querySelector('.tr-n'); if (f) { f.tabIndex = 0; if (focus) f.focus(); }
  };
  const get = (p) => p.split('.').reduce((a, i, k) => (k ? a.children[i] : data[i]), null);
  const names = (p) => p.split('.').map((_, k, a) => get(a.slice(0, k + 1).join('.')).name).join('/');
  const toggle = (el) => {
    const p = el.dataset.p, kids = el.nextElementSibling; if (!kids) return;
    const v = el.getAttribute('aria-expanded') !== 'true'; v ? open.add(p) : open.delete(p);
    el.setAttribute('aria-expanded', v); kids.classList.toggle('open', v);
  };
  const choose = (el) => { sel = el.dataset.p; tr.querySelectorAll('.tr-n').forEach((x) => { x.classList.toggle('sel', x === el); x.setAttribute('aria-selected', x === el); x.tabIndex = x === el ? 0 : -1; }); onSelect?.(names(sel)); };
  tr.addEventListener('click', (e) => { const el = e.target.closest('.tr-n'); if (!el) return; if (el.hasAttribute('aria-expanded')) toggle(el); choose(el); el.focus(); });
  tr.addEventListener('keydown', (e) => {
    const el = e.target.closest('.tr-n'); if (!el) return;
    const vis = [...tr.querySelectorAll('.tr-n')].filter((x) => !x.closest('.tr-kids:not(.open)')), i = vis.indexOf(el), exp = el.getAttribute('aria-expanded');
    const go = (n) => { if (n) { el.tabIndex = -1; n.tabIndex = 0; n.focus(); } };
    if (e.key === 'ArrowDown') go(vis[i + 1]);
    else if (e.key === 'ArrowUp') go(vis[i - 1]);
    else if (e.key === 'ArrowRight') { if (exp === 'false') toggle(el); else if (exp === 'true') go(vis[i + 1]); }
    else if (e.key === 'ArrowLeft') { if (exp === 'true') toggle(el); else go(el.closest('.tr-kids')?.previousElementSibling); }
    else if (e.key === 'Enter' || e.key === ' ') { if (exp) toggle(el); choose(el); }
    else if (e.key === 'Home') go(vis[0]); else if (e.key === 'End') go(vis.at(-1));
    else return;
    e.preventDefault();
  });
  root.querySelector('input').addEventListener('input', (e) => { q = norm(e.target.value.trim()); draw(); });
  draw();
}

export function render(el) {
  const f = (name, ...children) => (children.length ? { name, children } : { name });
  const root = stack(el, `<div data-t></div><p class="dx-out">clique ou use as setas</p>`);
  createTree(root.querySelector('[data-t]'), {
    data: [f('componentes-lab',
      f('src', f('components', f('datas', f('calendario.js'), f('countdown.js'), f('datas.css')), f('navegacao', f('tabs.js'), f('dock.js'), f('nav.css')), f('dados', f('tabela.js'), f('kanban.js'), f('arvore.js'))),
        f('core', f('registry.js'), f('search.js'), f('theme.js')), f('styles', f('base.css')), f('main.js')),
      f('public', f('favicon.svg'), f('og-image.png')), f('index.html'), f('package.json'), f('README.md'))],
    onSelect: (p) => { root.querySelector('.dx-out').textContent = p; },
  });
}

export const code = `import { createTree } from './arvore.js';

createTree(el, {
  data: [{ name: 'src', children: [{ name: 'main.js' }, { name: 'styles', children: [{ name: 'base.css' }] }] }],
  onSelect: (caminho) => abrir(caminho), // "src/styles/base.css"
});`;
