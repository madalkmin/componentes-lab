import { stack, IC, wait } from './_shared.js';

export const meta = {
  id: 'botao-loading', name: 'Botão com estados', category: 'botoes', styles: ['minimal'],
  tags: ['botao', 'loading', 'carregando', 'spinner', 'sucesso', 'erro', 'async', 'promise', 'enviar', 'salvar'],
  description: 'Botão que transita entre normal → carregando → sucesso/erro com check desenhado, tremida no erro e barra de progresso opcional. Recebe uma Promise.',
};

/** asyncButton(btn, { action: () => Promise, okText, errText, loadingText, progress? }) */
export function asyncButton(btn, { action, okText = 'Pronto', errText = 'Tente de novo', loadingText = '', reset = 1800 } = {}) {
  const label = btn.innerHTML;
  btn.classList.add('bt-ld');
  btn.innerHTML = `<span class="bt-lbl">${label}</span><span class="bt-st l"><i class="bt-spin"></i>${loadingText}</span><span class="bt-st o">${IC.check}${okText}</span><span class="bt-st e">${IC.x}${errText}</span><i class="bt-prog"></i>`;
  const prog = btn.querySelector('.bt-prog');
  const set = (s) => { btn.dataset.s = s; btn.setAttribute('aria-busy', s === 'loading'); };
  btn.style.minWidth = `${btn.offsetWidth}px`;
  btn.addEventListener('click', async () => {
    if (btn.dataset.s && btn.dataset.s !== 'idle') return;
    set('loading'); const live = btn.parentElement.querySelector('[aria-live]');
    try { await action((p) => { prog.style.transition = 'width .2s'; prog.style.width = `${p * 100}%`; }); set('ok'); if (live) live.textContent = okText; }
    catch { set('err'); if (live) live.textContent = errText; }
    await wait(reset); prog.style.transition = 'none'; prog.style.width = '0'; set('idle');
  });
  set('idle');
}

export function render(el) {
  const root = stack(el, `<div class="bt-row">
      <button type="button" class="bt" data-a>${IC.save} Salvar</button>
      <button type="button" class="bt ghost" data-b>Pagar R$ 49</button>
      <button type="button" class="bt dark" data-c>${IC.send} Enviar arquivo</button></div>
    <p class="bt-out" aria-live="polite">o do meio falha de propósito</p>`);
  asyncButton(root.querySelector('[data-a]'), { action: () => wait(1200), okText: 'Salvo' });
  asyncButton(root.querySelector('[data-b]'), { action: async () => { await wait(1100); throw new Error(); }, errText: 'Cartão recusado' });
  asyncButton(root.querySelector('[data-c]'), { okText: 'Enviado', loadingText: 'Enviando', action: async (p) => { for (let i = 1; i <= 10; i++) { await wait(160); p(i / 10); } } });
}

export const code = `import { asyncButton } from './botao-loading.js';

asyncButton(botao, {
  action: (progresso) => fetch('/salvar', { method: 'POST' }).then((r) => { if (!r.ok) throw r; }),
  okText: 'Salvo', errText: 'Falhou',
});`;
