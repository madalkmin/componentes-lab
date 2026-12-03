import './midia.css';

const P = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  l: P('<path d="M15 6l-6 6 6 6"/>', 2.2), r: P('<path d="M9 6l6 6-6 6"/>', 2.2), chev: P('<path d="M6 9l6 6 6-6"/>', 2.2),
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 001.5.9l10.5-6.5a1 1 0 000-1.8L9.5 4.6A1 1 0 008 5.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect fill="currentColor" x="6" y="5" width="4.2" height="14" rx="1.2"/><rect fill="currentColor" x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
  vol: P('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7"/>', 1.8), mute: P('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>', 1.8),
  back: P('<path d="M3 12a9 9 0 109-9"/><path d="M3 4v5h5"/>', 1.8), fwd: P('<path d="M21 12a9 9 0 11-9-9"/><path d="M21 4v5h-5"/>', 1.8), plus: P('<path d="M12 5v14M5 12h14"/>', 2.2),
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function stack(el, html, cls = '') { el.innerHTML = `<div class="mx-demo ${cls}">${html}</div>`; return el.firstElementChild; }
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** "Fotos" geradas: gradientes com formas, sem dependência de imagens externas */
export const SCENES = [
  { t: 'Serra ao amanhecer', g: 'linear-gradient(160deg,#fbbf24 0%,#f97316 38%,#7c3aed 100%)', s: 'radial-gradient(circle at 70% 35%,#fff7 0 9%,transparent 10%),linear-gradient(170deg,transparent 58%,#1e1b4b 58.5%)' },
  { t: 'Lago azul', g: 'linear-gradient(180deg,#38bdf8 0%,#0ea5e9 45%,#0f766e 100%)', s: 'radial-gradient(ellipse at 30% 75%,#ffffff40 0 18%,transparent 19%),linear-gradient(195deg,transparent 48%,#064e3b 48.5%)' },
  { t: 'Deserto', g: 'linear-gradient(180deg,#fde68a 0%,#fb923c 55%,#b45309 100%)', s: 'radial-gradient(circle at 25% 30%,#fffbeb 0 7%,transparent 8%),radial-gradient(ellipse at 70% 105%,#92400e 0 40%,transparent 41%)' },
  { t: 'Floresta', g: 'linear-gradient(180deg,#a7f3d0 0%,#10b981 50%,#064e3b 100%)', s: 'linear-gradient(75deg,transparent 60%,#065f4699 60.5%),linear-gradient(105deg,#022c22aa 35%,transparent 35.5%)' },
  { t: 'Noite na cidade', g: 'linear-gradient(180deg,#1e1b4b 0%,#4c1d95 55%,#be185d 100%)', s: 'radial-gradient(circle at 78% 22%,#fef9c3 0 5%,transparent 6%),linear-gradient(0deg,#0f0a1f 22%,transparent 22.5%)' },
  { t: 'Praia', g: 'linear-gradient(180deg,#7dd3fc 0%,#22d3ee 50%,#fde68a 50.5%,#fcd34d 100%)', s: 'radial-gradient(circle at 80% 20%,#fff 0 6%,transparent 7%)' },
];
export const scene = (i) => `background:${SCENES[i % SCENES.length].s},${SCENES[i % SCENES.length].g}`;
export const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
