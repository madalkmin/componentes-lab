import { field, wire, setState, stack, esc } from './_shared.js';

export const meta = {
  id: 'input-email', name: 'E-mail com sugestão de domínio', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['email', 'e-mail', 'dominio', 'sugestao', 'autocompletar', 'correcao', 'typo', 'gmail', 'voce quis dizer'],
  description: 'Completa o domínio em texto fantasma (Tab aceita) e corrige erros como "gmial.com".',
};

const DOMAINS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com.br', 'icloud.com', 'live.com', 'uol.com.br', 'bol.com.br', 'terra.com.br', 'yahoo.com'];
function dist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** Sugere correção de domínio ou null */
export function suggestDomain(email) {
  const [user, dom] = email.trim().toLowerCase().split('@');
  if (!user || !dom || DOMAINS.includes(dom)) return null;
  let best = null, bd = 3;
  DOMAINS.forEach((d) => { const x = dist(dom, d); if (x < bd) { bd = x; best = d; } });
  return best ? `${user}@${best}` : null;
}

export function render(el) {
  const root = stack(el, `<div>${field({ label: 'Seu e-mail', icon: 'mail', type: 'email', attrs: 'autocomplete="off" spellcheck="false"' })}<div data-x></div></div>
    <p class="in-out">teste: digite "ana@gm" (Tab completa) ou "ana@gmial.com" e saia do campo</p>`);
  wire(root);
  const input = root.querySelector('input'), box = input.closest('.fi-box'), fi = input.closest('.fi'), extra = root.querySelector('[data-x]');
  box.insertAdjacentHTML('beforeend', '<span class="em-ghost" aria-hidden="true"></span>');
  const ghost = box.querySelector('.em-ghost');
  let completion = '';
  const paintGhost = () => {
    const v = input.value, at = v.indexOf('@'); completion = '';
    if (at > 0 && document.activeElement === input) {
      const part = v.slice(at + 1).toLowerCase();
      if (!part) completion = 'gmail.com';
      else { const hit = DOMAINS.find((d) => d.startsWith(part) && d !== part); if (hit) completion = hit.slice(part.length); }
    }
    ghost.innerHTML = completion ? `${esc(v)}<span>${esc(completion)}</span><kbd>Tab</kbd>` : '';
    ghost.style.left = `${input.offsetLeft}px`;
  };
  const showChips = () => {
    const v = input.value.trim();
    extra.innerHTML = v.length > 1 && !v.includes('@') ? `<div class="em-chips">${DOMAINS.slice(0, 4).map((d) => `<button type="button" data-v="${esc(v)}@${d}">@${d}</button>`).join('')}</div>` : '';
  };
  input.addEventListener('input', () => { setState(fi, null); paintGhost(); showChips(); });
  input.addEventListener('focus', paintGhost);
  input.addEventListener('keydown', (e) => {
    if ((e.key === 'Tab' || e.key === 'ArrowRight') && completion && input.selectionStart === input.value.length) {
      e.preventDefault(); input.value += completion; input.dispatchEvent(new Event('input'));
    }
  });
  input.addEventListener('blur', () => {
    ghost.innerHTML = ''; const v = input.value.trim(); if (!v) return;
    const s = suggestDomain(v);
    if (s) { extra.innerHTML = `<div class="em-dym">🤔 Você quis dizer <button type="button" data-v="${esc(s)}">${esc(s)}</button>?</div>`; setState(fi, null); }
    else if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setState(fi, 'success', 'Tudo certo!'); extra.innerHTML = ''; }
    else setState(fi, 'error', 'E-mail inválido');
  });
  extra.addEventListener('pointerdown', (e) => e.preventDefault());
  extra.addEventListener('click', (e) => {
    const v = e.target.dataset.v; if (!v) return;
    input.value = v; input.dispatchEvent(new Event('input')); extra.innerHTML = ''; setState(fi, 'success', 'Tudo certo!');
  });
}

export const code = `import { suggestDomain } from './input-email.js';

suggestDomain('ana@gmial.com'); // "ana@gmail.com"
suggestDomain('ana@gmail.com'); // null`;
