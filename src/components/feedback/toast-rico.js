import { stack } from './_shared.js';
import { toast } from './toast.js';

export const meta = {
  id: 'toast-rico', name: 'Toast com imagem', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['toast', 'imagem', 'avatar', 'preview', 'foto', 'mensagem', 'notificacao', 'rico', 'midia'],
  description: 'Toast com prévia de imagem, avatar de quem enviou ou capa, mais ação contextual.',
};

const av = (ini, a, b) => `<svg viewBox="0 0 44 44"><defs><linearGradient id="g${ini}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="44" height="44" fill="url(#g${ini})"/><text x="22" y="28" font-size="15" font-family="sans-serif" font-weight="700" fill="#fff" text-anchor="middle">${ini}</text></svg>`;
const photo = `<svg viewBox="0 0 44 44"><rect width="44" height="44" fill="#7dd3fc"/><circle cx="32" cy="12" r="5" fill="#fde68a"/><path d="M0 34l12-12 9 9 7-6 16 13v6H0z" fill="#10b981"/><path d="M0 38l10-7 10 6 10-5 14 8v4H0z" fill="#047857"/></svg>`;
const cover = `<svg viewBox="0 0 44 44"><rect width="44" height="44" fill="#1e1b4b"/><circle cx="22" cy="22" r="13" fill="none" stroke="#a78bfa" stroke-width="2"/><circle cx="22" cy="22" r="4" fill="#f472b6"/></svg>`;

export function render(el) {
  const root = stack(el, `<div class="fb-row center">
    <button class="fb-btn" data-k="msg">Nova mensagem</button><button class="fb-btn" data-k="photo">Foto enviada</button><button class="fb-btn" data-k="music">Tocando agora</button></div>`);
  root.addEventListener('click', (e) => {
    const k = e.target.dataset.k; if (!k) return;
    if (k === 'msg') toast('Ana Souza', { media: av('AS', '#6d5efc', '#ec4899'), description: 'Oi! Vi o componente novo, ficou demais 😍', action: { label: 'Responder', onClick: () => toast('Abrindo conversa…') } });
    if (k === 'photo') toast('Foto enviada', { media: photo, description: 'praia-2026.jpg · 2,4 MB', action: { label: 'Ver', onClick: () => {} } });
    if (k === 'music') toast('Tocando agora', { media: cover, description: 'Noite Neon — Synthwave Mix', duration: 5000 });
  });
}

export const code = `import { toast } from './toast.js';

toast('Ana Souza', {
  media: '<img src="avatar.jpg">',
  description: 'Oi! Tudo certo?',
  action: { label: 'Responder', onClick: abrirChat },
});`;
