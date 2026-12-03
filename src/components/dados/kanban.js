import { stack, esc, avatar } from './_shared.js';

export const meta = {
  id: 'kanban', name: 'Kanban', category: 'dados', styles: ['soft', 'minimal'],
  tags: ['kanban', 'quadro', 'board', 'trello', 'arrastar', 'drag and drop', 'colunas', 'tarefas', 'cards', 'status'],
  description: 'Quadro de colunas com cards arrastáveis (mouse e toque), marcador de posição, contadores e teclado (setas movem o card focado).',
};

/** createKanban(el, { columns: [{ id, title, color }], cards: [{ id, col, title, tag, tagColor, who, due }], onMove(card, col, index) }) */
export function createKanban(root, { columns = [], cards = [], onMove } = {}) {
  let data = cards.map((c) => ({ ...c }));
  const card = (c) => `<article class="kb-c" tabindex="0" data-id="${c.id}" aria-roledescription="card arrastável"><span class="kb-tag" style="--e:${c.tagColor}">${esc(c.tag)}</span><b>${esc(c.title)}</b><footer><small>${esc(c.due)}</small>${avatar(c.who, c.id)}</footer></article>`;
  const draw = (focusId) => {
    root.innerHTML = `<div class="kb">${columns.map((col) => { const cs = data.filter((c) => c.col === col.id);
      return `<section class="kb-col" data-col="${col.id}" aria-label="${esc(col.title)}"><div class="kb-h"><i style="--e:${col.color}"></i>${esc(col.title)}<span>${cs.length}</span></div>${cs.map(card).join('')}</section>`; }).join('')}</div>`;
    if (focusId != null) root.querySelector(`[data-id="${focusId}"]`)?.focus();
  };
  const move = (id, col, idx) => {
    const c = data.find((x) => x.id === id); data = data.filter((x) => x !== c); c.col = col;
    const same = data.filter((x) => x.col === col), before = same[idx];
    data.splice(before ? data.indexOf(before) : data.length, 0, c); onMove?.(c, col, idx);
  };
  let drag = null;
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.kb-c'); if (!el || e.button !== 0) return;
    const r = el.getBoundingClientRect();
    drag = { el, id: +el.dataset.id, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, started: false, ph: null };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.started) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
      drag.started = true; drag.lift = drag.el.cloneNode(true); drag.lift.classList.add('lift'); drag.lift.style.width = `${drag.w}px`; document.body.append(drag.lift);
      drag.el.classList.add('ghost'); drag.ph = Object.assign(document.createElement('div'), { className: 'kb-ph' });
    }
    Object.assign(drag.lift.style, { left: `${e.clientX - drag.dx}px`, top: `${e.clientY - drag.dy}px` });
    const col = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList?.contains('kb-col'));
    root.querySelectorAll('.kb-col').forEach((c) => c.classList.toggle('over', c === col));
    if (!col) return drag.ph.remove();
    const after = [...col.querySelectorAll('.kb-c:not(.ghost)')].find((c) => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    after ? col.insertBefore(drag.ph, after) : col.append(drag.ph);
  });
  const end = () => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.started) return;
    d.lift.remove();
    const col = d.ph.parentElement;
    if (col) { const idx = [...col.children].filter((x) => x.matches('.kb-c:not(.ghost), .kb-ph')).indexOf(d.ph); move(d.id, col.dataset.col, idx); }
    draw();
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  root.addEventListener('keydown', (e) => {
    const el = e.target.closest('.kb-c'); if (!el) return;
    const id = +el.dataset.id, c = data.find((x) => x.id === id), ci = columns.findIndex((x) => x.id === c.col), same = data.filter((x) => x.col === c.col), i = same.indexOf(c);
    const k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k || !e.altKey && !e.shiftKey) return;
    e.preventDefault();
    if (k[0]) { const n = columns[ci + k[0]]; if (!n) return; move(id, n.id, data.filter((x) => x.col === n.id).length); }
    else { const j = Math.max(0, Math.min(same.length - 1, i + k[1])); if (j === i) return; move(id, c.col, j); }
    draw(id);
  });
  draw();
  return { get cards() { return data.map((c) => ({ ...c })); } };
}

export function render(el) {
  const root = stack(el, `<div data-k></div><p class="dx-out">Arraste os cards · teclado: foque um card e use Shift + setas</p>`, 'wide');
  const o = root.querySelector('.dx-out');
  const T = { Design: '#ec4899', Front: '#6d5efc', Back: '#0ea5e9', Bug: '#e5484d', Docs: '#10b981' };
  const mk = (id, col, title, tag, who, due) => ({ id, col, title, tag, tagColor: T[tag], who, due });
  createKanban(root.querySelector('[data-k]'), {
    columns: [{ id: 'todo', title: 'A fazer', color: '#94a3b8' }, { id: 'doing', title: 'Em andamento', color: '#f59e0b' }, { id: 'done', title: 'Concluído', color: '#10b981' }],
    cards: [mk(1, 'todo', 'Redesenhar tela de login', 'Design', 'Ana Souza', '5 dez'), mk(2, 'todo', 'Corrigir data no fuso UTC', 'Bug', 'Bruno Lima', '4 dez'), mk(3, 'todo', 'Documentar API de pagamentos', 'Docs', 'Karina Teles', '9 dez'),
      mk(4, 'doing', 'Componente de tabela', 'Front', 'Isabela Faria', 'Hoje'), mk(5, 'doing', 'Endpoint de relatórios', 'Back', 'Diego Rocha', 'Amanhã'),
      mk(6, 'done', 'Configurar CI', 'Back', 'Gabriela Nunes', '1 dez'), mk(7, 'done', 'Paleta de cores', 'Design', 'Ana Souza', '28 nov')],
    onMove: (c, col, i) => { o.textContent = `“${c.title}” → ${col} (posição ${i + 1})`; },
  });
}

export const code = `import { createKanban } from './kanban.js';

createKanban(el, {
  columns: [{ id: 'todo', title: 'A fazer', color: '#94a3b8' }],
  cards: [{ id: 1, col: 'todo', title: 'Tarefa', tag: 'Front', tagColor: '#6d5efc', who: 'Ana Souza', due: '5 dez' }],
  onMove: (card, coluna, indice) => salvar(card.id, coluna, indice),
});`;
