import { stack } from './_shared.js';

export const meta = {
  id: 'typing', name: 'Indicador "digitando…"', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['digitando', 'typing', 'chat', 'mensagem', 'conversa', 'pontos', 'bolha', 'ia', 'assistente'],
  description: 'Bolha com pontos ondulando e linha "fulano está digitando", num chat simulado.',
};

export const typingBubble = () => `<div class="msg them typing" aria-label="Digitando"><i></i><i></i><i></i></div>`;

export function render(el) {
  const root = stack(el, `<div class="chat" aria-live="polite"><div class="msg them">Oi! Conseguiu ver o novo componente?</div></div>
    <div class="typing-line" hidden><span class="sp-dots"><i></i><i></i><i></i></span>Ana está digitando…</div>
    <div class="fb-row center"><button class="fb-btn solid" data-send>Enviar mensagem</button></div>`);
  const chat = root.querySelector('.chat'), line = root.querySelector('.typing-line');
  const replies = ['Ficou incrível! 😍', 'Adorei as animações.', 'Bora pro próximo!', 'Manda o link 👀'];
  let k = 0, busy = false;
  root.querySelector('[data-send]').addEventListener('click', () => {
    if (busy) return; busy = true;
    chat.insertAdjacentHTML('beforeend', `<div class="msg me">${['Vi sim!', 'Olha esse aqui', 'O que achou?', 'Terminei mais um'][k % 4]}</div>`);
    setTimeout(() => { chat.insertAdjacentHTML('beforeend', typingBubble()); line.hidden = false; }, 400);
    setTimeout(() => { chat.querySelector('.typing')?.remove(); line.hidden = true; chat.insertAdjacentHTML('beforeend', `<div class="msg them">${replies[k++ % 4]}</div>`);
      while (chat.children.length > 5) chat.firstElementChild.remove(); busy = false; }, 2200);
  });
}

export const code = `<div class="msg them typing"><i></i><i></i><i></i></div>
<div class="typing-line"><span class="sp-dots"><i></i><i></i><i></i></span>Ana está digitando…</div>`;
