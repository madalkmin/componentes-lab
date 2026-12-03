import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'notification-center', name: 'Central de notificações', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['notificacoes', 'central', 'sino', 'inbox', 'lidas', 'nao lidas', 'painel', 'dropdown', 'avisos', 'atividade'],
  description: 'Sino com contador, painel com abas Todas/Não lidas, agrupado por dia, marcar como lida e limpar.',
};

const ago = (min) => (min < 60 ? `há ${min} min` : min < 1440 ? `há ${Math.floor(min / 60)} h` : `há ${Math.floor(min / 1440)} d`);
const SEED = [
  { who: 'AS', c: '#6d5efc', t: '<b>Ana Souza</b> comentou no seu componente “Toast”', min: 4, unread: true },
  { who: 'BL', c: '#0e9f7e', t: '<b>Bruno Lima</b> aprovou sua alteração', min: 38, unread: true },
  { who: '⚡', c: '#f59e0b', t: 'Seu plano será renovado em 3 dias', min: 140, unread: true },
  { who: 'CD', c: '#e2620f', t: '<b>Carla Dias</b> mencionou você em “Selects”', min: 1500, unread: false },
  { who: '✓', c: '#12a150', t: 'Deploy concluído com sucesso', min: 2900, unread: false },
];

/** createNotificationCenter(el, { items }) → { push(item) } */
export function createNotificationCenter(root, { items = SEED } = {}) {
  let list = items.map((x, i) => ({ id: i + 1, ...x })), tab = 'all', nextId = 100;
  root.innerHTML = `<div class="nc"><button class="bd-wrap" type="button" aria-label="Notificações" aria-haspopup="dialog">${IC.bell}<span class="bd-count"></span></button>
    <div class="nc-panel" role="dialog" aria-label="Notificações"><div class="nc-head"><b>Notificações</b><button type="button" data-all>Marcar todas como lidas</button></div>
    <div class="nc-tabs"><button type="button" data-t="all" class="on">Todas</button><button type="button" data-t="unread">Não lidas</button></div>
    <div class="nc-list"></div><div class="nc-foot"><button type="button" data-clear>Limpar lidas</button></div></div></div>`;
  const nc = root.firstElementChild, bell = nc.querySelector('.bd-wrap'), count = nc.querySelector('.bd-count'), body = nc.querySelector('.nc-list');
  const draw = () => {
    const unread = list.filter((x) => x.unread).length;
    count.textContent = unread > 99 ? '99+' : unread; count.classList.toggle('zero', !unread);
    nc.querySelector('[data-t="unread"]').innerHTML = `Não lidas${unread ? `<em>${unread}</em>` : ''}`;
    nc.querySelector('[data-all]').disabled = !unread;
    nc.querySelectorAll('.nc-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    const shown = tab === 'unread' ? list.filter((x) => x.unread) : list;
    if (!shown.length) { body.innerHTML = `<div class="nc-empty"><b>🎉</b>${tab === 'unread' ? 'Tudo lido por aqui!' : 'Nenhuma notificação'}</div>`; return; }
    let day = '';
    body.innerHTML = shown.map((n) => {
      const d = n.min < 1440 ? 'Hoje' : n.min < 2880 ? 'Ontem' : 'Anteriores';
      const head = d !== day ? `<div class="nc-day">${(day = d)}</div>` : '';
      return `${head}<div class="nc-item ${n.unread ? 'unread' : ''}" data-id="${n.id}"><span class="nc-ic" style="background:${n.c}">${esc(n.who)}</span><div class="nc-txt">${n.t}<small>${ago(n.min)}</small></div></div>`;
    }).join('');
  };
  const setOpen = (v) => nc.classList.toggle('open', v);
  bell.addEventListener('click', () => setOpen(!nc.classList.contains('open')));
  nc.querySelector('.nc-tabs').addEventListener('click', (e) => { const t = e.target.closest('button')?.dataset.t; if (t) { tab = t; draw(); } });
  nc.querySelector('[data-all]').addEventListener('click', () => { list.forEach((x) => (x.unread = false)); draw(); });
  nc.querySelector('[data-clear]').addEventListener('click', () => {
    body.querySelectorAll('.nc-item:not(.unread)').forEach((el) => el.classList.add('gone'));
    setTimeout(() => { list = list.filter((x) => x.unread); draw(); }, 200);
  });
  body.addEventListener('click', (e) => {
    const it = e.target.closest('.nc-item'); if (!it) return;
    const n = list.find((x) => x.id === +it.dataset.id); n.unread = !n.unread; draw();
  });
  const outside = (e) => { if (!root.isConnected) return document.removeEventListener('pointerdown', outside); if (!nc.contains(e.target)) setOpen(false); };
  document.addEventListener('pointerdown', outside);
  nc.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); bell.focus(); } });
  draw();
  return {
    push(n) {
      list.unshift({ id: nextId++, min: 0, unread: true, c: '#3b82f6', who: '•', ...n }); draw();
      count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump');
    },
    open: () => setOpen(true),
  };
}

export function render(el) {
  const root = stack(el, `<div class="fb-row" style="justify-content:space-between"><button class="fb-btn" data-push>Simular nova notificação</button><div data-nc></div></div><div style="height:300px"></div>`);
  const nc = createNotificationCenter(root.querySelector('[data-nc]'));
  const NEW = [{ who: 'DR', c: '#d6336c', t: '<b>Diego Rocha</b> curtiu seu componente “Slider”' }, { who: '📦', c: '#3b82f6', t: 'Nova versão 1.4 disponível' }, { who: 'EA', c: '#0ea5e9', t: '<b>Elisa Alves</b> começou a seguir você' }];
  let k = 0;
  root.querySelector('[data-push]').addEventListener('click', () => nc.push(NEW[k++ % NEW.length]));
  setTimeout(() => nc.open(), 400);
}

export const code = `import { createNotificationCenter } from './notification-center.js';

const central = createNotificationCenter(el, { items: [{ who: 'AS', c: '#6d5efc', t: 'Nova mensagem', min: 5, unread: true }] });
central.push({ t: 'Deploy concluído', who: '✓', c: '#12a150' });`;
