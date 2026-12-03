import { stack } from './_shared.js';

export const meta = {
  id: 'dynamic-island', name: 'Ilha dinâmica', category: 'feedback', styles: ['minimal', 'dark'],
  tags: ['ilha', 'island', 'notificacao', 'status', 'pill', 'morph', 'chamada', 'timer', 'musica', 'live activity'],
  description: 'Pílula que se transforma com mola entre estados: chamada, timer, upload e player expandido.',
};

const R = 9, C = 2 * Math.PI * R;
const STATES = {
  idle: { w: 120, h: 34, r: 20, html: '' },
  call: { w: 250, h: 38, r: 22, html: `<span class="di-av"></span><span class="di-t di-g" data-clock>0:00</span><span class="di-wave"><i></i><i></i><i></i><i></i></span>` },
  timer: { w: 220, h: 38, r: 22, html: `<span class="di-t di-o">⏱ Timer</span><span class="di-t di-o" style="margin-left:auto" data-down>05:00</span>` },
  upload: { w: 230, h: 38, r: 22, html: `<span class="di-t">Enviando 3 fotos</span><svg class="di-ring" viewBox="0 0 22 22"><circle cx="11" cy="11" r="${R}" stroke="rgb(255 255 255/.2)"/><circle cx="11" cy="11" r="${R}" stroke="#3b82f6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-ring/></svg>` },
  music: { w: 340, h: 170, r: 36, html: `<div class="di-row"><span class="di-art"></span><span class="di-meta"><b>Noite Neon</b><small>Synthwave Mix</small></span><span class="di-wave" style="height:22px"><i style="background:#a78bfa"></i><i style="background:#a78bfa"></i><i style="background:#a78bfa"></i><i style="background:#a78bfa"></i></span></div><div class="di-bar"><i></i></div><div class="di-ctrl"><span>⏮</span><span>⏸</span><span>⏭</span></div>`, big: true },
  incoming: { w: 340, h: 84, r: 42, html: `<div class="di-row"><span class="di-av" style="width:44px;height:44px"></span><span class="di-meta"><small>celular</small><b>Ana Souza</b></span><div class="di-btns" style="margin-left:auto"><span style="background:#ef4444">✕</span><span style="background:#22c55e">✆</span></div></div>`, big: true },
};

/** createIsland(el) → { set(state) } — estados: idle, call, timer, upload, music, incoming */
export function createIsland(stage) {
  stage.insertAdjacentHTML('beforeend', `<div class="di" role="status" aria-live="polite">${Object.entries(STATES).map(([k, s]) => `<div class="di-c ${s.big ? 'di-big' : ''}" data-s="${k}">${s.html}</div>`).join('')}</div>`);
  const di = stage.querySelector('.di');
  let timers = [], cur = 'idle';
  const set = (k) => {
    timers.forEach(clearInterval); timers = []; cur = k;
    const s = STATES[k];
    Object.assign(di.style, { width: `${s.w}px`, height: `${s.h}px`, borderRadius: `${s.r}px` });
    di.querySelectorAll('.di-c').forEach((c) => c.classList.toggle('on', c.dataset.s === k));
    if (k === 'call') { let t = 0; const el = di.querySelector('[data-clock]'); el.textContent = '0:00'; timers.push(setInterval(() => { t++; el.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }, 1000)); }
    if (k === 'timer') { let t = 300; const el = di.querySelector('[data-down]'); timers.push(setInterval(() => { t = Math.max(0, t - 1); el.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }, 1000)); }
    if (k === 'upload') { let p = 0; const ring = di.querySelector('[data-ring]'); ring.style.strokeDashoffset = C; timers.push(setInterval(() => { p = Math.min(1, p + 0.07); ring.style.strokeDashoffset = C * (1 - p); if (p >= 1) { timers.forEach(clearInterval); setTimeout(() => cur === 'upload' && set('idle'), 600); } }, 200)); }
  };
  di.addEventListener('click', () => set(cur === 'call' ? 'incoming' : cur === 'idle' ? 'music' : 'idle'));
  set('idle');
  return { set, get state() { return cur; } };
}

export function render(el) {
  const root = stack(el, `<div class="di-stage"></div><div class="fb-row center">
    ${['idle:Repouso', 'call:Chamada', 'incoming:Recebendo', 'timer:Timer', 'upload:Upload', 'music:Player'].map((x) => { const [k, l] = x.split(':'); return `<button class="fb-btn" data-k="${k}">${l}</button>`; }).join('')}</div>`, 'wide');
  const island = createIsland(root.querySelector('.di-stage'));
  root.querySelector('.fb-row').addEventListener('click', (e) => { const k = e.target.dataset.k; if (k) island.set(k); });
}

export const code = `import { createIsland } from './dynamic-island.js';

const ilha = createIsland(containerEl);
ilha.set('call');   // idle | call | incoming | timer | upload | music`;
