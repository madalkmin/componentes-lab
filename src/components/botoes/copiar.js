import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'botao-copiar', name: 'Botão de copiar', category: 'botoes', styles: ['minimal'],
  tags: ['copiar', 'clipboard', 'area de transferencia', 'codigo', 'comando', 'link', 'botao', 'copiado', 'compartilhar'],
  description: 'Copia texto para a área de transferência com troca animada de ícone para check e balão "Copiado!". Versões só ícone e com texto.',
};

async function writeClip(text) {
  try { await navigator.clipboard.writeText(text); }
  catch { const t = Object.assign(document.createElement('textarea'), { value: text }); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
}

/** copyButton(btn, getText: () => string, { label? }) */
export function copyButton(btn, getText, { label, done = 'Copiado!' } = {}) {
  btn.classList.add('bt-cp'); if (label) btn.classList.add('bt-cpw');
  btn.innerHTML = `${IC.copy.replace('<svg', '<svg class="c"')}${IC.check.replace('<svg', '<svg class="k"')}${label ? `<span>${esc(label)}</span>` : `<span class="bt-cp-tip" role="status"></span>`}`;
  if (!btn.getAttribute('aria-label') && !label) btn.setAttribute('aria-label', 'Copiar');
  let t;
  btn.addEventListener('click', async () => {
    await writeClip(getText());
    btn.classList.add('done'); const s = btn.querySelector('span'); if (label) s.textContent = done; else s.textContent = done;
    clearTimeout(t); t = setTimeout(() => { btn.classList.remove('done'); if (label) s.textContent = label; else s.textContent = ''; }, 1600);
  });
}

export function render(el) {
  const root = stack(el, `<div class="bt-copy-box"><code>npm install componentes-lab</code><button type="button" data-a></button></div>
    <div class="bt-copy-box" style="font-family:var(--font-ui)"><code style="font-family:inherit" data-u>https://exemplo.com/convite/a8f3k2</code><button type="button" data-b></button></div>`);
  copyButton(root.querySelector('[data-a]'), () => 'npm install componentes-lab');
  copyButton(root.querySelector('[data-b]'), () => root.querySelector('[data-u]').textContent, { label: 'Copiar link', done: 'Copiado' });
}

export const code = `import { copyButton } from './copiar.js';

copyButton(botao, () => 'npm install componentes-lab');
copyButton(botao2, () => link, { label: 'Copiar link', done: 'Copiado' });`;
