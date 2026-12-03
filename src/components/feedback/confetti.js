import { stack } from './_shared.js';

export const meta = {
  id: 'confetti', name: 'Confete de comemoração', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['confete', 'confetti', 'comemorar', 'celebracao', 'sucesso', 'conquista', 'festa', 'particulas', 'canvas'],
  description: 'Explosão de confete em canvas com física (gravidade, giro, arrasto) a partir de qualquer ponto.',
};

const PALETTE = () => {
  const cs = getComputedStyle(document.documentElement);
  return [cs.getPropertyValue('--c-primary').trim() || '#6d5efc', cs.getPropertyValue('--c-accent').trim() || '#22d3a6', '#f59e0b', '#ec4899', '#3b82f6', '#facc15'];
};

/** confetti({ x, y, count, spread, power }) — x/y em px da janela (padrão: centro) */
export function confetti({ x = innerWidth / 2, y = innerHeight / 2, count = 120, spread = 70, power = 13, angle = 90 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'cft-canvas';
  const dpr = devicePixelRatio || 1; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  document.body.append(cv);
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  const colors = PALETTE();
  const ps = Array.from({ length: count }, () => {
    const a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180, v = power * (0.55 + Math.random() * 0.6);
    return { x, y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4,
      c: colors[(Math.random() * colors.length) | 0], shape: Math.random() < 0.3 ? 'circle' : 'rect', life: 1, tilt: Math.random() * 6.28 };
  });
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(2, (now - last) / 16.7); last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    for (const p of ps) {
      if (p.life <= 0) continue;
      p.vx *= 0.985 ** dt; p.vy = p.vy * 0.985 ** dt + 0.32 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.tilt += 0.1 * dt;
      if (p.vy > 0) p.life -= 0.006 * dt;
      if (p.y > innerHeight + 20) p.life = 0;
      if (p.life <= 0) continue;
      alive++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c;
      if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, p.h / 2, 0, 6.28); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, (-p.h / 2) * Math.abs(Math.cos(p.tilt)), p.w, p.h * Math.abs(Math.cos(p.tilt)));
      ctx.restore();
    }
    if (alive) requestAnimationFrame(tick); else cv.remove();
  };
  requestAnimationFrame(tick);
}

/** Atalho: dispara a partir do centro de um elemento */
export const confettiFrom = (el, opts) => { const r = el.getBoundingClientRect(); confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, ...opts }); };

export function render(el) {
  const tasks = ['Criar os selects', 'Criar os inputs', 'Criar o feedback'];
  const root = stack(el, `<div class="task-list">${tasks.map((t, i) => `<div class="task ${i < 2 ? 'done' : ''}" role="checkbox" tabindex="0" aria-checked="${i < 2}"><i></i><span>${t}</span></div>`).join('')}</div>
    <div class="fb-row center"><button class="fb-btn solid" data-boom>🎉 Comemorar</button><button class="fb-btn" data-side>Canhões laterais</button></div>
    <p class="fb-lbl" style="text-align:center;margin:0">Conclua todas as tarefas para comemorar</p>`);
  const list = root.querySelector('.task-list');
  const toggle = (t) => {
    const on = !t.classList.contains('done'); t.classList.toggle('done', on); t.setAttribute('aria-checked', on);
    if (on && [...list.children].every((x) => x.classList.contains('done'))) confettiFrom(list, { count: 160, power: 14 });
  };
  list.addEventListener('click', (e) => { const t = e.target.closest('.task'); if (t) toggle(t); });
  list.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('task')) { e.preventDefault(); toggle(e.target); } });
  root.querySelector('[data-boom]').addEventListener('click', (e) => confettiFrom(e.currentTarget));
  root.querySelector('[data-side]').addEventListener('click', () => {
    confetti({ x: 0, y: innerHeight * 0.7, angle: 60, spread: 50, power: 18, count: 90 });
    confetti({ x: innerWidth, y: innerHeight * 0.7, angle: 120, spread: 50, power: 18, count: 90 });
  });
}

export const code = `import { confetti, confettiFrom } from './confetti.js';

confettiFrom(botao);                               // explode a partir do botão
confetti({ x: 0, y: 600, angle: 60, power: 18 });  // canhão lateral`;
