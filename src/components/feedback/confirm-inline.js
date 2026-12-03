import { stack, IC } from './_shared.js';

export const meta = {
  id: 'confirm-inline', name: 'Confirmação inline', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['confirmar', 'confirmacao', 'excluir', 'deletar', 'apagar', 'segurar', 'hold', 'perigo', 'destrutivo', 'botao'],
  description: 'Ações destrutivas sem modal: clique duplo com prazo ou segurar para confirmar.',
};

/** confirmClick(btn, onConfirm, ms=3000) — 1º clique arma, 2º confirma */
export function confirmClick(btn, onConfirm, ms = 3000) {
  let t;
  btn.addEventListener('click', () => {
    if (!btn.classList.contains('armed')) { btn.classList.add('armed'); t = setTimeout(() => btn.classList.remove('armed'), ms); return; }
    clearTimeout(t); btn.classList.remove('armed'); onConfirm();
  });
  btn.addEventListener('blur', () => { clearTimeout(t); btn.classList.remove('armed'); });
}

/** holdToConfirm(btn, onConfirm, ms=1200) */
export function holdToConfirm(btn, onConfirm, ms = 1200) {
  let t;
  btn.querySelector('.hd-fill').style.transitionDuration = '';
  const start = (e) => { if (btn.classList.contains('done')) return; e.preventDefault?.(); btn.classList.add('holding'); t = setTimeout(() => { btn.classList.remove('holding'); btn.classList.add('done'); onConfirm(); }, ms); };
  const stop = () => { if (!btn.classList.contains('holding')) return; clearTimeout(t); btn.classList.remove('holding'); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); };
  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
  btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); });
  btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
}

export function render(el) {
  const root = stack(el, `<div class="fb-row center" style="gap:16px">
      <button class="fb-btn cf" type="button"><span class="cf-a">${IC.trash}Excluir projeto</span><span class="cf-b">Clique para confirmar</span><span class="cf-timer"></span></button>
      <button class="fb-btn hd" type="button"><span class="hd-fill"></span><span data-l>${IC.trash}Segure para excluir</span></button></div>
    <p class="fb-lbl" style="text-align:center;margin:0" data-o>&nbsp;</p>`);
  const o = root.querySelector('[data-o]');
  confirmClick(root.querySelector('.cf'), () => { o.textContent = 'Projeto excluído (clique duplo)'; });
  const hd = root.querySelector('.hd');
  holdToConfirm(hd, () => { hd.querySelector('[data-l]').innerHTML = `${IC.check}Excluído`; o.textContent = 'Excluído (segurou)';
    setTimeout(() => { hd.classList.remove('done'); hd.querySelector('[data-l]').innerHTML = `${IC.trash}Segure para excluir`; }, 1800); });
}

export const code = `import { confirmClick, holdToConfirm } from './confirm-inline.js';

confirmClick(btn, () => excluir());     // <button class="fb-btn cf">…cf-a / cf-b / cf-timer
holdToConfirm(btn2, () => excluir());   // <button class="fb-btn hd"><span class="hd-fill"></span>…`;
