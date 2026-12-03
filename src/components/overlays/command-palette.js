import { stack, IC, esc, pushLayer, lockScroll, trapFocus } from './_shared.js';

export const meta = {
  id: 'command-palette', name: 'Paleta de comandos', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['paleta', 'comandos', 'command palette', 'ctrl k', 'spotlight', 'busca', 'acoes', 'atalho', 'launcher'],
  description: 'Busca de ações com grupos, termo destacado, recentes, setas e Enter. Atalho Ctrl+Shift+K na demo.',
};

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function score(q, t) { // subsequência com bônus para início de palavra
  if (!q) return 1; let ti = 0, s = 0;
  for (const ch of q) { const i = t.indexOf(ch, ti); if (i < 0) return 0; s += i === ti ? 3 : i === 0 || t[i - 1] === ' ' ? 2 : 1; ti = i + 1; }
  return s + (t.startsWith(q) ? 10 : t.includes(q) ? 5 : 0);
}
const hl = (label, q) => {
  if (!q) return esc(label);
  const n = norm(label), i = n.indexOf(q);
  if (i >= 0) return esc(label.slice(0, i)) + `<mark>${esc(label.slice(i, i + q.length))}</mark>` + esc(label.slice(i + q.length));
  let ti = 0, out = ''; [...label].forEach((ch, k) => { if (ti < q.length && n[k] === q[ti]) { out += `<mark>${esc(ch)}</mark>`; ti++; } else out += esc(ch); });
  return out;
};

/** openPalette({ commands: [{ id, label, group, icon, hint, keywords, run }], placeholder, recent }) */
export function openPalette({ commands, placeholder = 'Digite um comando ou busque…', recent = [] } = {}) {
  const back = document.createElement('div'); back.className = 'ov-back';
  const wrap = document.createElement('div'); wrap.className = 'cp-wrap';
  wrap.innerHTML = `<div class="cp" role="dialog" aria-modal="true" aria-label="Paleta de comandos"><div class="cp-in">${IC.search}<input placeholder="${esc(placeholder)}" role="combobox" aria-expanded="true" aria-controls="cp-l" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>
    <div class="cp-list" id="cp-l" role="listbox"></div>
    <div class="cp-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>↵</kbd> executar</span><span><kbd>Esc</kbd> fechar</span></div></div>`;
  document.body.append(back, wrap);
  const box = wrap.firstElementChild, input = box.querySelector('input'), list = box.querySelector('.cp-list');
  let shown = [], act = 0;
  const draw = () => {
    const q = norm(input.value.trim());
    if (!q) {
      const rec = recent.map((id) => commands.find((c) => c.id === id)).filter(Boolean).map((c) => ({ ...c, group: 'Recentes' }));
      shown = [...rec, ...commands.filter((c) => !recent.includes(c.id))];
    } else shown = commands.map((c) => ({ c, s: Math.max(score(q, norm(c.label)), score(q, norm(c.keywords ?? '')) * 0.6) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.c);
    act = Math.min(act, Math.max(0, shown.length - 1));
    if (!shown.length) { list.innerHTML = `<div class="cp-empty">Nenhum comando para “${esc(input.value)}”</div>`; return; }
    let g = '';
    list.innerHTML = shown.map((c, i) => `${!q && c.group !== g ? `<div class="cp-grp">${esc((g = c.group))}</div>` : ''}<div class="cp-it ${i === act ? 'act' : ''}" role="option" aria-selected="${i === act}" data-i="${i}"><span class="cp-ic">${c.icon ?? IC.chev}</span><span>${hl(c.label, q)}</span>${c.hint ? `<small>${esc(c.hint)}</small>` : ''}</div>`).join('');
    list.querySelector('.act')?.scrollIntoView({ block: 'nearest' });
  };
  const unlock = lockScroll(), untrap = trapFocus(box, input);
  let closed = false;
  const close = () => { if (closed) return; closed = true; unlayer(); untrap(); unlock(); wrap.classList.add('out'); back.classList.add('out'); setTimeout(() => { wrap.remove(); back.remove(); }, 160); };
  const unlayer = pushLayer(close);
  const run = (c) => { if (!c) return; close(); recent.splice(0, recent.length, c.id, ...recent.filter((x) => x !== c.id).slice(0, 2)); setTimeout(() => c.run?.(c), 120); };
  input.addEventListener('input', () => { act = 0; draw(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); act = (act + 1) % shown.length; draw(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); act = (act - 1 + shown.length) % shown.length; draw(); }
    if (e.key === 'Enter') { e.preventDefault(); run(shown[act]); }
  });
  list.addEventListener('pointermove', (e) => { const it = e.target.closest('.cp-it'); if (it && +it.dataset.i !== act) { act = +it.dataset.i; list.querySelectorAll('.cp-it').forEach((x) => x.classList.toggle('act', x === it)); } });
  list.addEventListener('click', (e) => { const it = e.target.closest('.cp-it'); if (it) run(shown[+it.dataset.i]); });
  wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) close(); });
  draw();
  return { close };
}

export function render(el) {
  const root = stack(el, `<div class="ov-row"><button class="ov-btn solid" data-open>${IC.search}Abrir paleta <kbd style="font:inherit;font-size:11px;opacity:.8;margin-left:4px">Ctrl Shift K</kbd></button></div><p class="ov-out">&nbsp;</p>`);
  const out = root.querySelector('.ov-out');
  const say = (c) => { out.textContent = `executou: ${c.label}`; };
  const recent = ['tema'];
  const commands = [
    { id: 'novo', label: 'Criar novo projeto', group: 'Ações', icon: IC.plus, hint: 'Ctrl N', run: say },
    { id: 'conv', label: 'Convidar pessoa para o time', group: 'Ações', icon: IC.user, keywords: 'membro equipe', run: say },
    { id: 'dup', label: 'Duplicar página atual', group: 'Ações', icon: IC.copy, run: say },
    { id: 'link', label: 'Copiar link da página', group: 'Ações', icon: IC.link, hint: 'Ctrl L', run: say },
    { id: 'home', label: 'Ir para o início', group: 'Navegação', icon: IC.home, hint: 'G H', run: say },
    { id: 'cfg', label: 'Abrir configurações', group: 'Navegação', icon: IC.gear, hint: 'Ctrl ,', keywords: 'preferencias opcoes', run: say },
    { id: 'fav', label: 'Ver favoritos', group: 'Navegação', icon: IC.star, run: say },
    { id: 'tema', label: 'Alternar tema claro/escuro', group: 'Preferências', icon: IC.moon, keywords: 'dark mode noturno', run: say },
    { id: 'sair', label: 'Sair da conta', group: 'Preferências', icon: IC.out, keywords: 'logout deslogar', run: say },
  ];
  const open = () => openPalette({ commands, recent });
  root.querySelector('[data-open]').addEventListener('click', open);
  const key = (e) => { if (!root.isConnected) return document.removeEventListener('keydown', key); if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } };
  document.addEventListener('keydown', key);
}

export const code = `import { openPalette } from './command-palette.js';

openPalette({
  commands: [
    { id: 'novo', label: 'Criar projeto', group: 'Ações', hint: 'Ctrl N', keywords: 'adicionar', run: () => criar() },
  ],
  recent: ['novo'],
});`;
