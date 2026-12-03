import { stack, wire, field, ICONS, esc } from './_shared.js';

export const meta = {
  id: 'input-busca', name: 'Busca com sugestões', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['input', 'busca', 'pesquisa', 'search', 'sugestoes', 'autocomplete', 'recentes', 'atalho', 'teclado'],
  description: 'Atalho Ctrl+J, buscas recentes, sugestões com termo destacado e navegação por setas.',
};

const DATA = ['Relatório de vendas', 'Relatório financeiro', 'Clientes ativos', 'Clientes inativos', 'Configurações da conta', 'Faturas pendentes', 'Faturas pagas', 'Equipe e permissões', 'Integrações', 'Notificações', 'Produtos em estoque', 'Pedidos recentes'];
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function render(el) {
  const root = stack(el, `<div class="sb">${field({ label: 'Buscar no painel…', icon: 'search', clearable: true, attrs: 'autocomplete="off" role="combobox" aria-expanded="false"', trailing: '<kbd>Ctrl J</kbd>' })}<div class="sb-pop" role="listbox"></div></div><p class="in-out">Pressione Ctrl+J em qualquer lugar da página</p>`);
  wire(root);
  const sb = root.querySelector('.sb'), input = sb.querySelector('input'), pop = sb.querySelector('.sb-pop');
  input.closest('.fi-box').querySelector('.fi-label').style.cssText = 'top:50%;transform:translateY(-50%)';
  input.addEventListener('input', () => { input.closest('.fi-box').querySelector('.fi-label').style.opacity = input.value ? 0 : 1; });
  let recent = ['Faturas pendentes', 'Clientes ativos'], items = [], act = 0;
  const hl = (t, q) => { const i = norm(t).indexOf(norm(q)); return i < 0 || !q ? esc(t) : esc(t.slice(0, i)) + `<mark>${esc(t.slice(i, i + q.length))}</mark>` + esc(t.slice(i + q.length)); };
  const draw = () => {
    const q = input.value.trim();
    let html = '';
    if (!q) {
      items = recent.slice();
      html = recent.length ? `<div class="sb-sec">Recentes<button type="button" data-clear>Limpar</button></div>` + items.map((t, i) => `<div class="sb-item ${i === act ? 'active' : ''}" data-i="${i}">${ICONS.clock}${esc(t)}</div>`).join('') : `<div class="sb-empty">Comece a digitar para buscar</div>`;
    } else {
      items = DATA.filter((t) => norm(t).includes(norm(q))).slice(0, 6);
      html = items.length ? `<div class="sb-sec">Sugestões</div>` + items.map((t, i) => `<div class="sb-item ${i === act ? 'active' : ''}" data-i="${i}">${ICONS.search}<span>${hl(t, q)}</span><small>↵</small></div>`).join('') : `<div class="sb-empty">Nenhum resultado para “${esc(q)}”</div>`;
    }
    pop.innerHTML = html;
  };
  const setOpen = (v) => { sb.classList.toggle('open', v); input.setAttribute('aria-expanded', v); if (v) { act = 0; draw(); } };
  const choose = (t) => { if (!t) return; recent = [t, ...recent.filter((x) => x !== t)].slice(0, 5); input.value = t; input.dispatchEvent(new Event('input')); setOpen(false); input.blur(); root.querySelector('.in-out').textContent = `buscou: "${t}"`; };
  input.addEventListener('focus', () => setOpen(true));
  input.addEventListener('blur', () => setTimeout(() => setOpen(false), 120));
  input.addEventListener('input', () => { act = 0; draw(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { act = Math.min(act + 1, items.length - 1); draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { act = Math.max(act - 1, 0); draw(); e.preventDefault(); }
    else if (e.key === 'Enter') choose(items[act] ?? input.value.trim());
    else if (e.key === 'Escape') input.blur();
  });
  pop.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.target.closest('[data-clear]')) { recent = []; draw(); return; }
    const it = e.target.closest('.sb-item'); if (it) choose(items[+it.dataset.i]);
  });
  const key = (e) => {
    if (!root.isConnected) return document.removeEventListener('keydown', key);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); input.focus(); }
  };
  document.addEventListener('keydown', key);
}

export const code = `// Atalho global para focar a busca
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'j') { e.preventDefault(); input.focus(); }
});`;
