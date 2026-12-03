import { stack } from './_shared.js';

export const meta = {
  id: 'pin-teclado', name: 'PIN com teclado numérico', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['pin', 'senha', 'teclado', 'numerico', 'keypad', 'bloqueio', 'codigo', 'banco', 'seguranca', 'embaralhar'],
  description: 'Teclado na tela com ripple, teclado físico, opção de embaralhar e feedback de acerto/erro.',
};

const LET = ['', '', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'];
const BK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';

/** createPin(el, { length, shuffle, onComplete(pin) => boolean | Promise<boolean> }) */
export function createPin(root, { length = 4, shuffle = false, onComplete } = {}) {
  let pin = '', busy = false, order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  root.innerHTML = `<div class="pin"><div class="pin-dots" aria-live="polite">${'<i></i>'.repeat(length)}</div><div class="pin-pad"></div><p class="pin-msg"></p></div>`;
  const box = root.firstElementChild, pad = box.querySelector('.pin-pad'), dots = [...box.querySelectorAll('.pin-dots i')], msg = box.querySelector('.pin-msg');
  const key = (n) => `<button type="button" class="pin-key" data-n="${n}">${n}<small>${LET[n] || '&nbsp;'}</small></button>`;
  const drawPad = () => {
    if (shuffle) order = [...order].sort(() => Math.random() - 0.5);
    pad.innerHTML = order.slice(0, 9).map(key).join('')
      + `<button type="button" class="pin-key fn" data-shuf>${shuffle ? 'Fixo' : 'Misturar'}</button>${key(order[9])}<button type="button" class="pin-key fn" data-del aria-label="Apagar">${BK}</button>`;
  };
  const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < pin.length));
  const press = async (n) => {
    if (busy || pin.length >= length) return;
    pin += n; paint(); box.classList.remove('bad', 'ok'); msg.textContent = '';
    if (pin.length < length) return;
    busy = true; const ok = await onComplete?.(pin);
    box.classList.add(ok ? 'ok' : 'bad'); msg.textContent = ok ? 'Desbloqueado ✓' : 'PIN incorreto';
    setTimeout(() => { pin = ''; paint(); box.classList.remove('bad', 'ok'); busy = false; if (!ok) msg.textContent = 'Tente de novo'; }, ok ? 1400 : 700);
  };
  const del = () => { if (!busy) { pin = pin.slice(0, -1); paint(); } };
  pad.addEventListener('pointerdown', (e) => {
    const k = e.target.closest('.pin-key'); if (!k) return;
    const r = k.getBoundingClientRect(), s = Math.max(r.width, r.height), rip = document.createElement('span');
    rip.className = 'pin-rip'; rip.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    k.append(rip); setTimeout(() => rip.remove(), 500);
  });
  pad.addEventListener('click', (e) => {
    const k = e.target.closest('.pin-key'); if (!k) return;
    if (k.dataset.n) press(k.dataset.n);
    else if ('del' in k.dataset) del();
    else if ('shuf' in k.dataset) { shuffle = !shuffle; order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]; drawPad(); }
  });
  const onKey = (e) => {
    if (!root.isConnected) return document.removeEventListener('keydown', onKey);
    if (!box.matches(':hover') && !box.contains(document.activeElement)) return;
    if (/^\d$/.test(e.key)) { press(e.key); pad.querySelector(`[data-n="${e.key}"]`)?.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], 150); }
    if (e.key === 'Backspace') del();
  };
  document.addEventListener('keydown', onKey);
  drawPad();
}

export function render(el) {
  const root = stack(el, `<div data-pin></div><p class="in-out" style="text-align:center">PIN de teste: 1234 · aceita o teclado físico com o mouse em cima</p>`);
  createPin(root.querySelector('[data-pin]'), { onComplete: async (p) => { await new Promise((r) => setTimeout(r, 250)); return p === '1234'; } });
}

export const code = `import { createPin } from './pin-teclado.js';

createPin(el, { length: 4, shuffle: true, onComplete: async (pin) => api.checkPin(pin) });`;
