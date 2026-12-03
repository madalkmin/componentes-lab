import { stack, IC } from './_shared.js';

export const meta = {
  id: 'badge', name: 'Badges e status', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['badge', 'contador', 'notificacao', 'status', 'online', 'offline', 'pill', 'etiqueta', 'tag', 'novo', 'indicador'],
  description: 'Contador com pulo ao mudar, ponto de presença com pulso e pills de status.',
};

/** setCount(wrapEl, n) — anima o contador; 0 esconde, >99 vira 99+ */
export function setCount(wrap, n) {
  const c = wrap.querySelector('.bd-count');
  c.textContent = n > 99 ? '99+' : n; c.classList.toggle('zero', n <= 0);
  c.classList.remove('bump'); void c.offsetWidth; if (n > 0) c.classList.add('bump');
}

export function render(el) {
  const av = (ini, bg, tone, t) => `<span class="bd-av" style="background:${bg}" title="${t}">${ini}<span class="bd-dot" data-tone="${tone}"></span></span>`;
  const root = stack(el, `<p class="fb-lbl">Contadores</p><div class="fb-row">
      <button class="bd-wrap" type="button" data-c="bell" aria-label="Notificações">${IC.bell}<span class="bd-count">3</span></button>
      <button class="bd-wrap" type="button" data-c="mail" aria-label="Mensagens">${IC.mail}<span class="bd-count">98</span></button>
      <button class="bd-wrap" type="button" data-c="cart" aria-label="Carrinho">${IC.cart}<span class="bd-count zero">0</span></button>
      <span style="flex:1"></span><button class="fb-btn" data-add>+1</button><button class="fb-btn" data-clr>Zerar</button></div>
    <p class="fb-lbl">Presença</p><div class="fb-row" style="gap:14px">
      ${av('AS', '#6d5efc', 'success', 'Online')}${av('BL', '#0e9f7e', 'warning', 'Ausente')}${av('CD', '#e2620f', 'error', 'Ocupado')}${av('DR', '#64748b', 'offline', 'Offline')}</div>
    <p class="fb-lbl">Status</p><div class="fb-row">
      <span class="pill" data-tone="success">Ativo</span><span class="pill" data-tone="warning">Pendente</span><span class="pill" data-tone="error">Cancelado</span>
      <span class="pill" data-tone="info">Em análise</span><span class="pill solid" data-tone="success">Pago</span><span class="pill new">Novo</span></div>`);
  const counts = { bell: 3, mail: 98, cart: 0 };
  root.querySelector('[data-add]').addEventListener('click', () => Object.keys(counts).forEach((k) => setCount(root.querySelector(`[data-c=${k}]`), ++counts[k])));
  root.querySelector('[data-clr]').addEventListener('click', () => Object.keys(counts).forEach((k) => setCount(root.querySelector(`[data-c=${k}]`), (counts[k] = 0))));
  root.querySelectorAll('.bd-wrap').forEach((b) => b.addEventListener('click', () => setCount(b, (counts[b.dataset.c] = 0))));
}

export const code = `<button class="bd-wrap">🔔<span class="bd-count">3</span></button>
setCount(btn, 4);

<span class="bd-av">AS<span class="bd-dot" data-tone="success"></span></span>
<span class="pill" data-tone="warning">Pendente</span>  <!-- .solid · .new -->`;
