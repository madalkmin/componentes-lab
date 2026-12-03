import { stack, pad, out } from './_shared.js';

export const meta = {
  id: 'time-picker', name: 'Seletor de horário', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['hora', 'horario', 'time picker', 'roleta', 'wheel', 'relogio', 'clock', 'ios', 'android', 'minutos', 'alarme'],
  description: 'Duas versões: roleta estilo iOS (rolar, clicar, teclado) e relógio analógico de arrastar o ponteiro.',
};

/** createWheel(el, { h, m, step, onChange({ h, m }) }) */
export function createWheel(root, { h = 9, m = 30, step = 5, onChange } = {}) {
  const hours = Array.from({ length: 24 }, (_, i) => i), mins = Array.from({ length: 60 / step }, (_, i) => i * step);
  const col = (arr, lbl) => `<div class="tw-col" tabindex="0" role="listbox" aria-label="${lbl}"><div class="pad"></div>${arr.map((v) => `<div data-v="${v}">${pad(v)}</div>`).join('')}<div class="pad"></div></div>`;
  root.innerHTML = `<div class="tw">${col(hours, 'Horas')}<span class="tw-sep">:</span>${col(mins, 'Minutos')}</div>`;
  const [ch, cm] = root.querySelectorAll('.tw-col');
  const val = { h, m: Math.round(m / step) * step % 60 };
  const ROW = 44;
  const mark = (c, v) => c.querySelectorAll('[data-v]').forEach((d) => d.classList.toggle('on', +d.dataset.v === v));
  const scrollTo = (c, arr, v, smooth) => c.scrollTo({ top: arr.indexOf(v) * ROW, behavior: smooth ? 'smooth' : 'auto' });
  const wire = (c, arr, key) => {
    let t;
    c.addEventListener('scroll', () => {
      const i = Math.max(0, Math.min(arr.length - 1, Math.round(c.scrollTop / ROW)));
      if (arr[i] !== val[key]) { val[key] = arr[i]; mark(c, val[key]); clearTimeout(t); t = setTimeout(() => onChange?.({ ...val }), 120); }
    }, { passive: true });
    c.addEventListener('click', (e) => { const d = e.target.closest('[data-v]'); if (d) scrollTo(c, arr, +d.dataset.v, true); });
    c.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault();
      const i = (arr.indexOf(val[key]) + d + arr.length) % arr.length; scrollTo(c, arr, arr[i], true);
    });
  };
  wire(ch, hours, 'h'); wire(cm, mins, 'm');
  mark(ch, val.h); mark(cm, val.m);
  requestAnimationFrame(() => { scrollTo(ch, hours, val.h); scrollTo(cm, mins, val.m); });
  setTimeout(() => { scrollTo(ch, hours, val.h); scrollTo(cm, mins, val.m); }, 60);
  return { get value() { return { ...val }; } };
}

/** createClock(el, { h, m, onChange({ h, m }) }) — 24h com anel interno para 13–00 */
export function createClock(root, { h = 14, m = 0, onChange } = {}) {
  let mode = 'h';
  const val = { h, m };
  root.innerHTML = `<div class="ck"><div class="ck-disp"><button type="button" data-md="h"></button>:<button type="button" data-md="m"></button></div><div class="ck-face" role="slider" tabindex="0" aria-label="Relógio"><div class="ck-hand"></div></div></div>`;
  const face = root.querySelector('.ck-face'), hand = root.querySelector('.ck-hand');
  const R = 120, OUT = 96, IN = 62;
  const draw = () => {
    root.querySelector('[data-md="h"]').textContent = pad(val.h); root.querySelector('[data-md="m"]').textContent = pad(val.m);
    root.querySelectorAll('[data-md]').forEach((b) => b.classList.toggle('on', b.dataset.md === mode));
    face.querySelectorAll('.ck-num').forEach((n) => n.remove());
    const nums = mode === 'h' ? [...Array.from({ length: 12 }, (_, i) => ({ v: i === 0 ? 12 : i, r: OUT })), ...Array.from({ length: 12 }, (_, i) => ({ v: i === 0 ? 0 : i + 12, r: IN, inner: true }))]
      : Array.from({ length: 12 }, (_, i) => ({ v: i * 5, r: OUT }));
    face.insertAdjacentHTML('beforeend', nums.map((n, i) => { const a = ((i % 12) / 12) * 2 * Math.PI; const cur = mode === 'h' ? val.h : val.m;
      return `<span class="ck-num ${n.inner ? 'inner' : ''} ${n.v === cur ? 'on' : ''}" style="left:${R + Math.sin(a) * n.r}px;top:${R - Math.cos(a) * n.r}px">${mode === 'm' ? pad(n.v) : n.v === 0 ? '00' : n.v}</span>`; }).join(''));
    const isIn = mode === 'h' && (val.h === 0 || val.h > 12);
    const ang = mode === 'h' ? (val.h % 12) * 30 : val.m * 6;
    hand.style.height = `${isIn ? IN : OUT}px`; hand.style.transform = `rotate(${ang + 180}deg)`;
    face.setAttribute('aria-valuenow', mode === 'h' ? val.h : val.m);
  };
  const fromPoint = (e) => {
    const r = face.getBoundingClientRect(), x = e.clientX - r.left - R, y = e.clientY - r.top - R;
    let a = (Math.atan2(x, -y) * 180) / Math.PI; if (a < 0) a += 360;
    if (mode === 'h') { let v = Math.round(a / 30) % 12; const inner = Math.hypot(x, y) < (OUT + IN) / 2; val.h = inner ? (v === 0 ? 0 : v + 12) : (v === 0 ? 12 : v); }
    else val.m = Math.round(a / 6) % 60;
    draw();
  };
  let drag = false;
  face.addEventListener('pointerdown', (e) => { drag = true; face.classList.add('drag'); face.setPointerCapture(e.pointerId); fromPoint(e); });
  face.addEventListener('pointermove', (e) => drag && fromPoint(e));
  face.addEventListener('pointerup', () => { drag = false; face.classList.remove('drag'); onChange?.({ ...val }); if (mode === 'h') { mode = 'm'; setTimeout(draw, 150); } });
  face.addEventListener('keydown', (e) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault();
    if (mode === 'h') val.h = (val.h + d + 24) % 24; else val.m = (val.m + d + 60) % 60; draw(); onChange?.({ ...val });
  });
  root.querySelector('.ck-disp').addEventListener('click', (e) => { const md = e.target.dataset.md; if (md) { mode = md; draw(); } });
  draw();
  return { get value() { return { ...val }; } };
}

export function render(el) {
  const root = stack(el, `<div class="ck-mode" style="justify-content:center"><button class="dt-btn solid" data-v="w">Roleta</button><button class="dt-btn" data-v="c">Relógio</button></div><div data-t></div><p class="dt-out"></p>`);
  const o = root.querySelector('.dt-out'), box = root.querySelector('[data-t]');
  const show = (v) => { o.textContent = out(`${pad(v.h)}:${pad(v.m)}`); };
  const mount = (k) => { root.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('solid', b.dataset.v === k)); const c = (k === 'w' ? createWheel : createClock)(box, { onChange: show }); show(c.value); };
  root.querySelector('.ck-mode').addEventListener('click', (e) => { const k = e.target.dataset.v; if (k) mount(k); });
  mount('w');
}

export const code = `import { createWheel, createClock } from './time-picker.js';

createWheel(el, { h: 9, m: 30, step: 5, onChange: ({ h, m }) => console.log(h, m) });
createClock(el2, { h: 14, m: 0, onChange: ({ h, m }) => console.log(h, m) });`;
