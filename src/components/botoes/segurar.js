import { stack, IC } from './_shared.js';

export const meta = {
  id: 'segurar-confirmar', name: 'Segurar para confirmar', category: 'botoes', styles: ['minimal'],
  tags: ['segurar', 'pressionar', 'hold', 'confirmar', 'excluir', 'perigo', 'destrutivo', 'long press', 'seguranca', 'apagar'],
  description: 'Ação destrutiva que só dispara após segurar o botão. A cor preenche da esquerda para a direita e recua com mola se soltar antes. Funciona com Espaço/Enter.',
};

/** holdButton(btn, { duration = 1200, label, doneLabel, onConfirm }) */
export function holdButton(btn, { duration = 1200, label = 'Segure para excluir', doneLabel = 'Excluído', onConfirm, onCancel } = {}) {
  btn.classList.add('bt', 'bt-hold'); btn.style.setProperty('--d', `${duration}ms`);
  const inner = (t) => `${IC.trash}<span>${t}</span>`;
  btn.innerHTML = `<i class="fill"></i><span class="lb2">${inner(label)}</span><span class="lb2 top" aria-hidden="true">${inner(label)}</span>`;
  let t, start, holding = false;
  const begin = () => {
    if (holding || btn.classList.contains('done')) return;
    holding = true; start = Date.now(); btn.classList.remove('rel'); btn.classList.add('holding');
    t = setTimeout(() => { holding = false; btn.classList.remove('holding'); btn.classList.add('done'); btn.querySelectorAll('.lb2').forEach((s) => (s.innerHTML = inner(doneLabel))); onConfirm?.(); }, duration);
  };
  const end = () => { if (!holding) return; holding = false; clearTimeout(t); btn.classList.remove('holding'); btn.classList.add('rel'); onCancel?.(Math.min(1, (Date.now() - start) / duration)); };
  btn.addEventListener('pointerdown', (e) => { btn.setPointerCapture(e.pointerId); begin(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => btn.addEventListener(ev, end));
  btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin(); } });
  btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') end(); });
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  return { reset() { btn.classList.remove('done', 'rel'); btn.querySelectorAll('.lb2').forEach((s) => (s.innerHTML = inner(label))); } };
}

export function render(el) {
  const root = stack(el, `<button type="button" data-h></button><p class="bt-hold-hint">Segure por 1,2 s · solte antes para cancelar</p><p class="bt-out" role="status">—</p>`);
  const out = root.querySelector('.bt-out');
  const h = holdButton(root.querySelector('[data-h]'), {
    label: 'Segure para excluir projeto',
    onConfirm: () => { out.textContent = 'projeto excluído · volta em 2 s'; setTimeout(() => { h.reset(); out.textContent = '—'; }, 2000); },
    onCancel: (p) => { out.textContent = `cancelado em ${Math.round(p * 100)}%`; },
  });
}

export const code = `import { holdButton } from './segurar.js';

holdButton(botao, { duration: 1200, label: 'Segure para excluir', onConfirm: () => excluir() });`;
