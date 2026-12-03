import { stack, esc, reduce, wait, onGone } from './_shared.js';

export const meta = {
  id: 'texto-digitando', name: 'Texto digitando', category: 'efeitos', styles: ['minimal'],
  tags: ['digitando', 'typewriter', 'maquina de escrever', 'texto animado', 'cursor', 'terminal', 'hero', 'frases', 'loop', 'apagar'],
  description: 'Efeito máquina de escrever que digita, apaga e troca de palavra em loop, com cursor piscando e ritmo humano. Também em modo terminal.',
};

/** typewriter(el, { words: string[], prefix, speed = 70, del = 35, hold = 1400, loop = true }) → stop() */
export function typewriter(root, { words = [], prefix = '', speed = 70, del = 35, hold = 1400, loop = true } = {}) {
  root.innerHTML = `${esc(prefix)}<span class="w"></span><span class="fx-caret" aria-hidden="true"></span><span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${esc(prefix + words.join(', '))}</span>`;
  const w = root.querySelector('.w'), c = root.querySelector('.fx-caret'); w.setAttribute('aria-hidden', 'true');
  if (reduce()) { w.textContent = words[0]; return () => {}; }
  let alive = true;
  (async () => {
    for (let k = 0; alive; k++) {
      const word = words[k % words.length]; c.classList.add('busy');
      for (let i = 1; i <= word.length && alive; i++) { w.textContent = word.slice(0, i); await wait(speed * (0.6 + Math.random() * 0.8) + (/[,.]/.test(word[i - 1]) ? 180 : 0)); }
      c.classList.remove('busy'); if (!loop && k === words.length - 1) return; await wait(hold); c.classList.add('busy');
      for (let i = word.length; i >= 0 && alive; i--) { w.textContent = word.slice(0, i); await wait(del); }
      await wait(250);
    }
  })();
  return () => { alive = false; };
}

/** terminal(el, lines: [{ cmd } | { out }]) — digita comandos e mostra saídas */
export async function terminal(root, lines, { speed = 45 } = {}) {
  root.innerHTML = ''; let alive = true; const stop = () => { alive = false; };
  (async () => {
    for (const l of lines) {
      if (!alive) return;
      const row = document.createElement('div'); root.append(row);
      if (l.out) { await wait(220); row.innerHTML = `<span class="d">${esc(l.out)}</span>`; continue; }
      row.innerHTML = `<span class="p">❯</span> <span class="t"></span><span class="fx-caret busy"></span>`;
      const t = row.querySelector('.t');
      for (let i = 1; i <= l.cmd.length && alive; i++) { t.textContent = l.cmd.slice(0, i); await wait(reduce() ? 0 : speed * (0.5 + Math.random())); }
      await wait(350); row.querySelector('.fx-caret').remove();
    }
    if (alive) { const r = document.createElement('div'); r.innerHTML = '<span class="p">❯</span> <span class="fx-caret"></span>'; root.append(r); }
  })();
  return stop;
}

export function render(el) {
  const root = stack(el, `<h2 class="fx-type" data-a></h2><div class="fx-term" data-b></div><div class="fx-btns"><button type="button" class="fx-btn">Repetir terminal</button></div>`);
  const s1 = typewriter(root.querySelector('[data-a]'), { prefix: 'Crie interfaces ', words: ['bonitas.', 'acessíveis.', 'rápidas.', 'memoráveis.'] });
  const L = [{ cmd: 'npm create componentes-lab@latest' }, { out: '✔ Projeto criado em ./meu-app' }, { cmd: 'cd meu-app && npm run dev' }, { out: 'VITE pronto em 312 ms → http://localhost:5173' }];
  let s2; const run = async () => { s2?.(); s2 = await terminal(root.querySelector('[data-b]'), L); };
  run(); root.querySelector('.fx-btn').addEventListener('click', run);
  onGone(root, () => { s1(); s2?.(); });
}

export const code = `import { typewriter, terminal } from './texto-digitando.js';

const parar = typewriter(h1, { prefix: 'Crie interfaces ', words: ['bonitas.', 'rápidas.'], speed: 70, hold: 1400 });
terminal(div, [{ cmd: 'npm run dev' }, { out: 'pronto em 312 ms' }]);`;
