import { stack, pad } from './_shared.js';

export const meta = {
  id: 'countdown', name: 'Contagem regressiva', category: 'datas', styles: ['neo', 'soft'],
  tags: ['countdown', 'contagem', 'regressiva', 'timer', 'flip', 'lancamento', 'black friday', 'oferta', 'cronometro'],
  description: 'Dígitos estilo flip-clock animados virando a cada segundo, com estado final quando o tempo acaba.',
};

const flipHTML = (v) => `<div class="flip" data-v="${v}"><span class="t"><i>${v}</i></span><span class="b"><i>${v}</i></span></div>`;

function setFlip(f, v) {
  if (f.dataset.v === String(v)) return;
  const old = f.dataset.v; f.dataset.v = v;
  f.innerHTML = `<span class="t"><i>${v}</i></span><span class="b"><i>${old}</i></span><span class="ft"><i>${old}</i></span><span class="fb"><i>${v}</i></span>`;
  void f.offsetHeight; f.classList.remove('go'); void f.offsetHeight; f.classList.add('go');
  clearTimeout(f._t); f._t = setTimeout(() => { f.classList.remove('go'); f.innerHTML = `<span class="t"><i>${v}</i></span><span class="b"><i>${v}</i></span>`; }, 650);
}

/** createCountdown(el, { to: Date, labels, onEnd }) → { stop } */
export function createCountdown(root, { to, onEnd, doneText = 'Chegou a hora! 🎉' } = {}) {
  const units = [['d', 'Dias'], ['h', 'Horas'], ['m', 'Min'], ['s', 'Seg']];
  root.innerHTML = `<div class="cd" role="timer" aria-live="off">${units.map(([k, l], i) => `${i ? '<span class="cd-sep">:</span>' : ''}<div class="cd-unit"><div class="cd-digits" data-u="${k}">${flipHTML(0)}${flipHTML(0)}</div><small>${l}</small></div>`).join('')}</div>`;
  let iv;
  const tick = () => {
    const ms = Math.max(0, to - Date.now()), s = Math.floor(ms / 1000);
    const v = { d: Math.min(99, Math.floor(s / 86400)), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) { const [a, b] = root.querySelectorAll(`[data-u="${k}"] .flip`), p = pad(v[k]); setFlip(a, p[0]); setFlip(b, p[1]); }
    root.firstElementChild.setAttribute('aria-label', `${v.d} dias, ${v.h} horas, ${v.m} minutos`);
    if (!ms) { clearInterval(iv); root.insertAdjacentHTML('beforeend', `<div class="cd-done">${doneText}</div>`); onEnd?.(); }
  };
  tick(); iv = setInterval(tick, 1000);
  return { stop: () => clearInterval(iv) };
}

export function render(el) {
  const root = stack(el, `<div data-a></div><div style="display:flex;gap:8px;justify-content:center"><button class="dt-btn" data-s="12">Testar 12s</button><button class="dt-btn" data-s="0">Lançamento (3 dias)</button></div><div data-b></div>`);
  let c;
  const mount = (sec) => { c?.stop(); const box = root.querySelector('[data-a]'); c = createCountdown(box, { to: Date.now() + (sec ? sec * 1000 : 3 * 864e5 + 4 * 36e5 + 1234e3) }); };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) mount(+b.dataset.s); });
  mount(0);
}

export const code = `import { createCountdown } from './countdown.js';

const c = createCountdown(el, { to: new Date('2026-12-25T00:00:00'), onEnd: () => liberar() });
// c.stop();`;
