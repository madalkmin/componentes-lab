import { stack, icon, IC, esc } from './_shared.js';

export const meta = {
  id: 'toast', name: 'Toast', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['toast', 'notificacao', 'snackbar', 'mensagem', 'alerta', 'desfazer', 'undo', 'promise', 'carregando', 'pilha'],
  description: 'Pilha que se expande ao passar o mouse, pausa o tempo, barra de progresso, desfazer e promise.',
};

const hosts = {};
function host(pos) {
  if (hosts[pos]?.isConnected) return hosts[pos];
  const h = document.createElement('section');
  h.className = `tst-host ${pos}`; h.setAttribute('aria-live', 'polite'); h.setAttribute('aria-label', 'Notificações');
  h._list = []; h._exp = false;
  h.addEventListener('mouseenter', () => { h._exp = true; h._list.forEach((t) => t._pause()); layout(h); });
  h.addEventListener('mouseleave', () => { h._exp = false; h._list.forEach((t) => t._resume()); layout(h); });
  document.body.append(h); return (hosts[pos] = h);
}

const GAP = 10, MAX = 3;
function layout(h) {
  const top = h.classList.contains('top-center') ? 1 : -1;
  const front = h._list[0]?._h ?? 0; let y = 0;
  h._list.forEach((t, i) => {
    const hidden = i >= MAX && !h._exp;
    t.classList.toggle('hidden', hidden);
    if (h._exp) { t.style.transform = `translateY(${top * y}px)`; t.style.height = `${t._h}px`; y += t._h + GAP; }
    else { t.style.transform = `translateY(${top * i * 12}px) scale(${1 - i * 0.05})`; t.style.height = `${i ? front : t._h}px`; }
    t.style.zIndex = 100 - i;
  });
  h.style.height = `${h._exp ? y : front + Math.min(h._list.length - 1, MAX - 1) * 12}px`;
}

/**
 * toast(title, { type, description, duration, action: { label, onClick }, position, media: '<img…>' })
 * type: 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading'
 * Retorna { update(opts), dismiss() }
 */
export function toast(title, opts = {}) {
  const h = host(opts.position ?? 'bottom-right');
  const t = document.createElement('div');
  t.className = 'tst enter'; t.setAttribute('role', opts.type === 'error' ? 'alert' : 'status');
  let remaining, start, timer;
  const paint = (o) => {
    const type = o.type ?? 'default';
    t.dataset.tone = type;
    t.innerHTML = `${o.media ? `<span class="tst-media">${o.media}</span>` : type === 'loading' ? '<span class="fb-ic spin"></span>' : type === 'default' ? '' : icon(type)}
      <div class="tst-body"><div class="tst-title">${esc(o.title)}</div>${o.description ? `<div class="tst-desc">${esc(o.description)}</div>` : ''}</div>
      ${o.action ? `<button class="tst-act" type="button">${esc(o.action.label)}</button>` : ''}
      <button class="tst-x" type="button" aria-label="Fechar">${IC.x}</button>
      ${type !== 'loading' && o.duration !== Infinity ? '<span class="tst-bar"></span>' : ''}`;
    t.querySelector('.tst-x').onclick = dismiss;
    if (o.action) t.querySelector('.tst-act').onclick = () => { o.action.onClick?.(); dismiss(); };
    t.style.height = 'auto'; t._h = t.offsetHeight; layout(h);
    clearTimeout(timer);
    remaining = type === 'loading' ? Infinity : (o.duration ?? 4000);
    if (remaining !== Infinity) { const bar = t.querySelector('.tst-bar'); bar?.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: remaining, fill: 'forwards' }); t._bar = bar; run(); }
  };
  const run = () => { if (remaining === Infinity) return; start = Date.now(); timer = setTimeout(dismiss, remaining); };
  t._pause = () => { if (remaining === Infinity || !start) return; clearTimeout(timer); remaining -= Date.now() - start; start = 0; t._bar?.getAnimations().forEach((a) => a.pause()); };
  t._resume = () => { if (remaining === Infinity || start) return; t._bar?.getAnimations().forEach((a) => a.play()); run(); };
  function dismiss() {
    clearTimeout(timer); if (!h._list.includes(t)) return;
    t.classList.add('leave'); h._list = h._list.filter((x) => x !== t);
    setTimeout(() => { t.remove(); layout(h); if (!h._list.length) h._exp = false; }, 220);
    setTimeout(() => layout(h), 60);
  }
  h.prepend(t); h._list.unshift(t);
  let state = { ...opts, title };
  paint(state);
  if (h._exp) t._pause();
  void t.offsetHeight; setTimeout(() => t.classList.remove('enter'), 16);
  return { update: (o) => { state = { ...state, ...o }; paint(state); if (h._exp) t._pause(); }, dismiss };
}

/** toast.promise(promise, { loading, success, error }) */
toast.promise = (p, msgs) => {
  const t = toast(msgs.loading, { type: 'loading' });
  p.then((r) => t.update({ type: 'success', title: typeof msgs.success === 'function' ? msgs.success(r) : msgs.success, description: undefined }))
   .catch((e) => t.update({ type: 'error', title: typeof msgs.error === 'function' ? msgs.error(e) : msgs.error }));
  return p;
};

export function render(el) {
  const root = stack(el, `<p class="fb-lbl">Tipos</p><div class="fb-row">
      <button class="fb-btn" data-t="success" style="--b:var(--ok)">Sucesso</button><button class="fb-btn" data-t="error" style="--b:var(--err)">Erro</button>
      <button class="fb-btn" data-t="warning" style="--b:var(--warn)">Aviso</button><button class="fb-btn" data-t="info" style="--b:var(--info)">Info</button><button class="fb-btn" data-t="default">Simples</button></div>
    <p class="fb-lbl">Interações</p><div class="fb-row">
      <button class="fb-btn" data-x="undo">Com desfazer</button><button class="fb-btn" data-x="promise">Promise</button>
      <button class="fb-btn" data-x="top">Topo central</button><button class="fb-btn solid" data-x="many">Disparar 4</button></div>`);
  const MSG = {
    success: ['Alterações salvas', 'Seu perfil foi atualizado com sucesso.'], error: ['Falha no pagamento', 'Verifique os dados do cartão e tente de novo.'],
    warning: ['Armazenamento quase cheio', 'Você usou 92% do seu espaço.'], info: ['Nova versão disponível', 'Atualize para ver as novidades.'], default: ['Link copiado para a área de transferência'],
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { const [t, d] = MSG[b.dataset.t]; toast(t, { type: b.dataset.t, description: d }); }
    if (b.dataset.x === 'undo') toast('Arquivo movido para a lixeira', { description: 'relatorio-2026.pdf', action: { label: 'Desfazer', onClick: () => toast('Arquivo restaurado', { type: 'success' }) }, duration: 6000 });
    if (b.dataset.x === 'promise') toast.promise(new Promise((r, j) => setTimeout(() => (Math.random() > 0.25 ? r(12) : j()), 1800)), { loading: 'Enviando arquivos…', success: (n) => `${n} arquivos enviados`, error: 'Erro ao enviar' });
    if (b.dataset.x === 'top') toast('Conectado novamente', { type: 'success', position: 'top-center', duration: 2500 });
    if (b.dataset.x === 'many') ['success', 'info', 'warning', 'error'].forEach((k, i) => setTimeout(() => toast(MSG[k][0], { type: k, description: MSG[k][1] }), i * 180));
  });
}

export const code = `import { toast } from './toast.js';

toast('Alterações salvas', { type: 'success', description: 'Perfil atualizado.' });
toast('Arquivo excluído', { action: { label: 'Desfazer', onClick: restaurar } });
toast.promise(salvar(), { loading: 'Salvando…', success: 'Salvo!', error: 'Erro' });
const t = toast('Processando', { type: 'loading' }); t.update({ type: 'success', title: 'Pronto' });`;
