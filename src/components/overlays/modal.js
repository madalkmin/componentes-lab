import { stack, IC, esc, pushLayer, lockScroll, trapFocus } from './_shared.js';

export const meta = {
  id: 'modal', name: 'Modal', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['modal', 'dialog', 'janela', 'popup', 'caixa', 'overlay', 'foco', 'esc', 'formulario'],
  description: 'Entrada com mola, foco preso, Esc e clique fora para fechar, trava a rolagem e 4 tamanhos.',
};

/**
 * openModal({ title, desc, body, size: 'sm'|'md'|'lg'|'full', icon, tone, buttons: [{ label, solid, danger, onClick(close) }], dismissible })
 * Retorna { el, close }
 */
export function openModal({ title, desc, body = '', size = 'md', icon, cls = '', buttons = [], dismissible = true, onClose } = {}) {
  const back = document.createElement('div'); back.className = 'ov-back';
  const wrap = document.createElement('div'); wrap.className = 'md-wrap';
  const id = `md-${Math.random().toString(36).slice(2)}`;
  wrap.innerHTML = `<div class="md ${size} ${cls}" role="dialog" aria-modal="true" aria-labelledby="${id}" tabindex="-1">
    <div class="md-head">${icon ? `<span class="md-ic">${icon}</span>` : ''}<div style="flex:1"><h3 id="${id}">${esc(title)}</h3>${desc ? `<p>${esc(desc)}</p>` : ''}</div>
      <button class="ov-x" type="button" data-close aria-label="Fechar">${IC.x}</button></div>
    <div class="md-body">${body}</div>
    ${buttons.length ? `<div class="md-foot">${buttons.map((b, i) => `<button type="button" class="ov-btn ${b.solid ? 'solid' : ''} ${b.danger ? 'danger' : ''}" data-b="${i}" ${b.disabled ? 'disabled' : ''}>${esc(b.label)}</button>`).join('')}</div>` : ''}
  </div>`;
  document.body.append(back, wrap);
  const box = wrap.firstElementChild;
  const unlock = lockScroll(), untrap = trapFocus(box);
  let closed = false;
  const close = (result) => {
    if (closed) return; closed = true;
    unlayer(); untrap(); unlock();
    wrap.classList.add('out'); back.classList.add('out');
    setTimeout(() => { wrap.remove(); back.remove(); }, 200);
    onClose?.(result);
  };
  const unlayer = pushLayer(() => (dismissible ? close() : nudge()));
  const nudge = () => { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); };
  wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) dismissible ? close() : nudge(); });
  wrap.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
    const b = e.target.closest('[data-b]'); if (b) { const cfg = buttons[+b.dataset.b]; cfg.onClick ? cfg.onClick(close) : close(cfg.value); }
  });
  return { el: box, close };
}

const LOREM = 'Este é um modal premium: ele prende o foco do teclado (Tab circula só aqui dentro), trava a rolagem da página, fecha com Esc ou clicando fora e devolve o foco para o botão que o abriu.';

export function render(el) {
  const root = stack(el, `<div class="ov-row">
    <button class="ov-btn" data-s="sm">Pequeno</button><button class="ov-btn solid" data-s="md">Médio</button><button class="ov-btn" data-s="lg">Grande</button><button class="ov-btn" data-s="full">Tela cheia</button></div>
    <div class="ov-row"><button class="ov-btn" data-form>Com formulário</button><button class="ov-btn" data-lock>Não dispensável</button></div><p class="ov-out">&nbsp;</p>`);
  const out = root.querySelector('.ov-out');
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) openModal({ title: { sm: 'Modal pequeno', md: 'Bem-vindo ao Lab', lg: 'Modal grande', full: 'Tela cheia' }[b.dataset.s], desc: 'Componente reutilizável', size: b.dataset.s, icon: IC.star,
      body: `<p style="margin:0">${LOREM}</p>${b.dataset.s !== 'sm' ? `<p>${LOREM}</p>` : ''}`, buttons: [{ label: 'Cancelar' }, { label: 'Entendi', solid: true, value: 'ok' }], onClose: (r) => { out.textContent = `fechou: ${r ?? 'dispensado'}`; } });
    if ('form' in b.dataset) {
      const m = openModal({ title: 'Novo projeto', desc: 'Dê um nome e escolha a visibilidade.', icon: IC.plus,
        body: `<div class="md-field"><label for="np">Nome do projeto</label><input id="np" autofocus placeholder="Ex.: Componentes Lab" autocomplete="off"></div>`,
        buttons: [{ label: 'Cancelar' }, { label: 'Criar projeto', solid: true, onClick: (close) => { const v = m.el.querySelector('#np').value.trim(); if (!v) { m.el.querySelector('#np').focus(); return; } close(v); } }],
        onClose: (r) => { out.textContent = r ? `criado: "${r}"` : 'cancelado'; } });
      m.el.querySelector('#np').addEventListener('keydown', (k) => { if (k.key === 'Enter') m.el.querySelector('[data-b="1"]').click(); });
    }
    if ('lock' in b.dataset) openModal({ title: 'Ação obrigatória', desc: 'Esc e clique fora não fecham este modal.', dismissible: false, icon: IC.alert,
      body: '<p style="margin:0">Tente clicar fora ou apertar Esc: o modal pulsa avisando que precisa de uma decisão.</p>', buttons: [{ label: 'Decidir depois' }, { label: 'Aceitar', solid: true, value: 'aceito' }],
      onClose: (r) => { out.textContent = `fechou: ${r ?? 'decidir depois'}`; } });
  });
}

export const code = `import { openModal } from './modal.js';

const m = openModal({
  title: 'Bem-vindo', desc: 'Subtítulo', size: 'md', // sm | md | lg | full
  body: '<p>Conteúdo</p>',
  buttons: [{ label: 'Cancelar' }, { label: 'Salvar', solid: true, onClick: (close) => close('ok') }],
  onClose: (resultado) => console.log(resultado),
});`;
