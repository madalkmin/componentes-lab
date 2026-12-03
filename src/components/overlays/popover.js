import { stack, IC, position, pushLayer, onOutside } from './_shared.js';

export const meta = {
  id: 'popover', name: 'Popover', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['popover', 'balao', 'flutuante', 'popup', 'seta', 'formulario', 'compartilhar', 'interativo', 'ancorado'],
  description: 'Painel ancorado com seta, posição automática (inverte e desliza), conteúdo interativo e foco.',
};

/** createPopover(trigger, html | (close) => html, { placement, onOpen(el, close) }) */
export function createPopover(trigger, content, { placement = 'bottom', onOpen } = {}) {
  let pop = null;
  trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false');
  const close = () => {
    if (!pop) return; const p = pop; pop = null;
    p._off(); p.classList.add('out'); setTimeout(() => p.remove(), 120);
    trigger.setAttribute('aria-expanded', 'false'); window.removeEventListener('resize', p._re); document.removeEventListener('scroll', p._re, true);
  };
  const open = () => {
    pop = document.createElement('div'); pop.className = 'fl pop'; pop.setAttribute('role', 'dialog'); pop.tabIndex = -1;
    pop.innerHTML = `<span class="fl-arrow"></span>${typeof content === 'function' ? content(close) : content}`;
    document.body.append(pop);
    const arrow = pop.querySelector('.fl-arrow');
    pop._re = () => position(trigger, pop, { placement, offset: 12, arrow });
    pop._re(); window.addEventListener('resize', pop._re); document.addEventListener('scroll', pop._re, true);
    const unlayer = pushLayer(() => { close(); trigger.focus(); }), offOut = onOutside([pop, trigger], close);
    pop._off = () => { unlayer(); offOut(); };
    trigger.setAttribute('aria-expanded', 'true');
    onOpen?.(pop, close);
    setTimeout(() => (pop?.querySelector('input,button:not(.fl-arrow)') ?? pop)?.focus({ preventScroll: true }), 30);
  };
  trigger.addEventListener('click', () => (pop ? close() : open()));
  return { open, close };
}

export function render(el) {
  const root = stack(el, `<div class="ov-row" style="gap:14px">
    <button class="ov-btn" data-a>${IC.edit}Editar nome</button><button class="ov-btn solid" data-b>${IC.share}Compartilhar</button><button class="ov-btn" data-c>Topo</button><button class="ov-btn" data-d>Direita</button></div><p class="ov-out">&nbsp;</p>`);
  const out = root.querySelector('.ov-out');
  createPopover(root.querySelector('[data-a]'), `<h4>Renomear projeto</h4><p>O nome aparece para todo o time.</p><label>Nome<input value="Componentes Lab" data-n></label><div class="ov-row"><button class="ov-btn" data-x>Cancelar</button><button class="ov-btn solid" data-ok>Salvar</button></div>`,
    { onOpen: (p, close) => {
      const save = () => { out.textContent = `salvo: "${p.querySelector('[data-n]').value}"`; close(); };
      p.querySelector('[data-x]').onclick = close; p.querySelector('[data-ok]').onclick = save;
      p.querySelector('[data-n]').addEventListener('keydown', (e) => e.key === 'Enter' && save());
    } });
  createPopover(root.querySelector('[data-b]'), `<h4>Compartilhar link</h4><p>Qualquer pessoa com o link pode ver.</p><div class="pop-share"><input readonly value="https://lab.dev/p/x7k2"><button class="ov-btn solid" data-cp>Copiar</button></div>`,
    { onOpen: (p) => { const b = p.querySelector('[data-cp]'); b.onclick = async () => { try { await navigator.clipboard.writeText(p.querySelector('input').value); } catch {} b.textContent = 'Copiado ✓'; out.textContent = 'link copiado'; }; } });
  createPopover(root.querySelector('[data-c]'), '<h4>Popover no topo</h4><p style="margin:0">Se faltar espaço em cima, ele inverte sozinho para baixo.</p>', { placement: 'top' });
  createPopover(root.querySelector('[data-d]'), '<h4>À direita</h4><p style="margin:0">A seta sempre aponta para o centro do botão.</p>', { placement: 'right' });
}

export const code = `import { createPopover } from './popover.js';

createPopover(botao, '<h4>Título</h4><p>Conteúdo</p>', {
  placement: 'bottom', // top | bottom | left | right (+ -start / -end)
  onOpen: (el, close) => { el.querySelector('button').onclick = close; },
});`;
