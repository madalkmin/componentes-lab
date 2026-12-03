import { stack, IC } from './_shared.js';

export const meta = {
  id: 'botao-curtir', name: 'Curtir e salvar', category: 'botoes', styles: ['minimal', 'soft'],
  tags: ['curtir', 'like', 'coracao', 'favoritar', 'salvar', 'bookmark', 'toggle', 'contador', 'micro interacao', 'social'],
  description: 'Botão de curtir com coração que estoura em partículas, anel de onda e contador que rola. Mais um botão de salvar com toggle.',
};

/** likeButton(btn, { count, liked, onChange(liked, count) }) */
export function likeButton(btn, { count = 0, liked = false, onChange } = {}) {
  const C = ['#e5484d', '#f59e0b', '#ec4899', '#8b5cf6', '#10b981', '#0ea5e9'];
  const pts = Array.from({ length: 8 }, (_, i) => `<i class="pt" style="--a:${i * 45}deg;--pc:${C[i % 6]}"></i>`).join('');
  btn.classList.add('bt-like');
  btn.innerHTML = `<span class="hw">${IC.heart}<i class="bt-rng"></i>${pts}</span><span class="cnt"><span></span></span>`;
  const cnt = btn.querySelector('.cnt'), fmt = (n) => (n >= 1000 ? `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : String(n));
  const draw = (dir) => {
    btn.classList.toggle('on', liked); btn.setAttribute('aria-pressed', liked); btn.setAttribute('aria-label', `${liked ? 'Descurtir' : 'Curtir'} · ${count}`);
    if (!dir) { cnt.innerHTML = `<span>${fmt(count)}</span>`; return; }
    const old = cnt.firstElementChild, nu = Object.assign(document.createElement('span'), { textContent: fmt(count) });
    nu.style.cssText = `grid-area:1/1;transform:translateY(${dir * 100}%)`; old.style.gridArea = '1/1'; cnt.append(nu);
    setTimeout(() => { old.style.transform = `translateY(${-dir * 100}%)`; nu.style.transform = 'none'; }, 10);
    setTimeout(() => old.remove(), 330);
  };
  btn.addEventListener('click', () => {
    liked = !liked; count += liked ? 1 : -1;
    btn.classList.remove('bt-pop'); if (liked) { void btn.offsetWidth; btn.classList.add('bt-pop'); }
    draw(liked ? 1 : -1); onChange?.(liked, count);
  });
  draw();
}

export function render(el) {
  const root = stack(el, `<div class="bt-row"><button type="button" data-a></button><button type="button" data-b></button>
    <button type="button" class="bt ghost bt-save" aria-pressed="false" aria-label="Salvar">${IC.bookmark}</button></div><p class="bt-out">—</p>`);
  const out = root.querySelector('.bt-out');
  likeButton(root.querySelector('[data-a]'), { count: 128, onChange: (l, c) => { out.textContent = `${l ? 'curtiu' : 'descurtiu'} · ${c}`; } });
  likeButton(root.querySelector('[data-b]'), { count: 2399, liked: true });
  const s = root.querySelector('.bt-save');
  s.addEventListener('click', () => { const on = !s.classList.contains('on'); s.classList.toggle('on', on); s.setAttribute('aria-pressed', on); out.textContent = on ? 'salvo' : 'removido dos salvos'; });
}

export const code = `import { likeButton } from './curtir.js';

likeButton(botao, { count: 128, liked: false, onChange: (curtiu, total) => api.like(id, curtiu) });`;
