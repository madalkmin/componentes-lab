import { stack, position } from './_shared.js';

export const meta = {
  id: 'hover-card', name: 'Hover card', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['hover card', 'previa', 'perfil', 'cartao', 'passar o mouse', 'preview', 'usuario', 'link', 'mencao'],
  description: 'Prévia rica ao passar o mouse num link, com atraso de abertura e "ponte" para o cursor entrar no cartão.',
};

/** hoverCard(trigger, html | () => html, { openDelay, closeDelay, placement }) */
export function hoverCard(trigger, content, { openDelay = 400, closeDelay = 250, placement = 'bottom' } = {}) {
  let card = null, tOpen, tClose;
  const show = () => {
    if (card) return;
    card = document.createElement('div'); card.className = 'fl hc'; card.setAttribute('role', 'dialog');
    card.innerHTML = typeof content === 'function' ? content() : content;
    document.body.append(card); position(trigger, card, { placement, offset: 10 });
    card.addEventListener('pointerenter', () => clearTimeout(tClose));
    card.addEventListener('pointerleave', hideSoon);
  };
  const hide = () => { if (!card) return; const c = card; card = null; c.classList.add('out'); setTimeout(() => c.remove(), 120); };
  const hideSoon = () => { clearTimeout(tOpen); clearTimeout(tClose); tClose = setTimeout(hide, closeDelay); };
  trigger.addEventListener('pointerenter', () => { clearTimeout(tClose); tOpen = setTimeout(show, openDelay); });
  trigger.addEventListener('pointerleave', hideSoon);
  trigger.addEventListener('focus', () => { tOpen = setTimeout(show, 150); });
  trigger.addEventListener('blur', hideSoon);
  document.addEventListener('scroll', hide, { capture: true, passive: true });
}

const PEOPLE = {
  ana: { n: 'Ana Souza', u: '@anasouza', b: 'Design de produto · cria componentes com obsessão por detalhes ✨', g: 'linear-gradient(135deg,#6d5efc,#ec4899)', s: [128, '2,4 mil', 86] },
  bruno: { n: 'Bruno Lima', u: '@brunolima', b: 'Engenharia frontend · performance e acessibilidade em primeiro lugar.', g: 'linear-gradient(135deg,#0e9f7e,#3b82f6)', s: [342, '5,1 mil', 210] },
  lab: { n: 'Componentes Lab', u: 'lab.dev', b: 'Coleção de componentes premium e personalizáveis para web.', g: 'linear-gradient(135deg,#f59e0b,#ef4444)', s: [57, '12 mil', 9] },
};
const card = (p) => `<div class="hc-cover" style="--g:${p.g}"></div><div class="hc-top"><span class="hc-av" style="--g:${p.g}">${p.n.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><button class="ov-btn solid" type="button">Seguir</button></div>
  <h4>${p.n}</h4><small>${p.u}</small><p>${p.b}</p><div class="hc-stats"><span><b>${p.s[0]}</b> projetos</span><span><b>${p.s[1]}</b> seguidores</span><span><b>${p.s[2]}</b> seguindo</span></div>`;

export function render(el) {
  const root = stack(el, `<p class="hc-text">Ontem a <a class="hc-link" tabindex="0" data-p="ana">Ana Souza</a> e o <a class="hc-link" tabindex="0" data-p="bruno">Bruno Lima</a> publicaram novos componentes no <a class="hc-link" tabindex="0" data-p="lab">Componentes Lab</a>.</p>
    <p class="ov-out">Passe o mouse nos nomes (dá para mover o cursor para dentro do cartão)</p>`);
  root.querySelectorAll('[data-p]').forEach((a) => hoverCard(a, () => card(PEOPLE[a.dataset.p])));
}

export const code = `import { hoverCard } from './hover-card.js';

hoverCard(link, () => '<h4>Ana Souza</h4><p>Bio…</p>', { openDelay: 400, placement: 'bottom' });`;
