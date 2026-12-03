import { stack, esc } from './_shared.js';

export const meta = {
  id: 'tempo-relativo', name: 'Tempo relativo', category: 'datas', styles: ['minimal'],
  tags: ['tempo relativo', 'ha 5 minutos', 'time ago', 'agora', 'feed', 'atividade', 'intl', 'ao vivo', 'timestamp'],
  description: '"agora", "há 3 min", "em 2 dias" — atualiza sozinho, com data completa no hover. Usa Intl.RelativeTimeFormat.',
};

const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
const STEPS = [['year', 31536e6], ['month', 2592e6], ['week', 6048e5], ['day', 864e5], ['hour', 36e5], ['minute', 6e4]];

/** ago(date) → "há 3 minutos" | "em 2 dias" | "agora" */
export function ago(date, now = Date.now()) {
  const diff = new Date(date) - now, abs = Math.abs(diff);
  if (abs < 45e3) return 'agora';
  for (const [u, ms] of STEPS) if (abs >= ms || u === 'minute') return rtf.format(Math.round(diff / ms), u);
}

/** liveTime(rootEl) — atualiza todo <time data-rel datetime="..."> dentro do elemento */
export function liveTime(root) {
  const upd = () => root.querySelectorAll('time[data-rel]').forEach((t) => {
    const s = ago(t.dateTime); if (t.textContent !== s) { t.textContent = s; t.classList.add('tick'); setTimeout(() => t.classList.remove('tick'), 600); }
  });
  root.querySelectorAll('time[data-rel]').forEach((t) => { t.title = new Date(t.dateTime).toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' }); });
  upd(); const iv = setInterval(() => { if (!root.isConnected) clearInterval(iv); else upd(); }, 10e3);
  return () => clearInterval(iv);
}

export function render(el) {
  const n = Date.now(), G = ['linear-gradient(135deg,#6d5efc,#ec4899)', 'linear-gradient(135deg,#0ea5e9,#10b981)', 'linear-gradient(135deg,#f59e0b,#e5484d)'];
  const items = [[n - 2e4, 'AS', 'Ana Souza comentou no seu post'], [n - 18e4, 'RL', 'Rafael Lima aprovou o pull request'], [n - 52e5, 'BC', 'Bia Costa enviou 3 arquivos'],
    [n - 864e5 - 3e6, 'TM', 'Time de design atualizou o protótipo'], [n - 9 * 864e5, 'JP', 'João Pedro entrou no workspace']];
  const fut = [[n + 9e5, 'Reunião'], [n + 2 * 864e5, 'Entrega'], [n + 40 * 864e5, 'Férias']];
  const root = stack(el, `<div class="rl-list">${items.map(([t, i, txt], k) => `<div class="rl-it" style="animation-delay:${k * 60}ms"><span class="rl-av" style="--g:${G[k % 3]}">${i}</span><p>${esc(txt)}</p><time data-rel datetime="${new Date(t).toISOString()}"></time></div>`).join('')}</div>
    <div class="rl-future">${fut.map(([t, l]) => `<span>${l} <time data-rel datetime="${new Date(t).toISOString()}"></time></span>`).join('')}</div>`);
  liveTime(root);
}

export const code = `import { ago, liveTime } from './tempo-relativo.js';

ago(Date.now() - 3 * 60e3); // "há 3 minutos"
// <time data-rel datetime="2026-12-03T10:00:00Z"></time>
liveTime(document.body); // atualiza a cada 10s`;
