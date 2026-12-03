import { stack } from './_shared.js';

export const meta = {
  id: 'progress', name: 'Barra de progresso', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['progresso', 'progress', 'barra', 'porcentagem', 'circular', 'anel', 'indeterminado', 'carregamento', 'upload'],
  description: 'Linear, listrada, indeterminada e circular com número, com transições suaves e estado concluído.',
};

const R = 36, C = 2 * Math.PI * R;
export const ring = (v, cls = '') => `<div class="ring ${cls}" role="progressbar" aria-valuenow="${v}"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="${R}"/><circle class="fg" cx="42" cy="42" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - v / 100)}"/></svg><b>${v}%</b></div>`;
export function setRing(el, v) { el.querySelector('.fg').style.strokeDashoffset = C * (1 - v / 100); el.querySelector('b').textContent = `${Math.round(v)}%`; el.classList.toggle('done', v >= 100); el.setAttribute('aria-valuenow', v); }
export function setBar(el, v) { el.style.setProperty('--v', `${v}%`); el.classList.toggle('done', v >= 100); el.setAttribute('aria-valuenow', v); }

export function render(el) {
  const root = stack(el, `
    <div><div class="pg-top"><span>Enviando arquivos</span><span data-n>0%</span></div><div class="pg" data-a role="progressbar"><i></i></div></div>
    <div><div class="pg-top"><span>Instalando</span><span data-n2>0%</span></div><div class="pg striped" data-b role="progressbar"><i></i></div></div>
    <div><div class="pg-top"><span>Processando…</span><span></span></div><div class="pg thin indet" role="progressbar"><i></i></div></div>
    <div class="fb-row center" style="gap:24px">${ring(0)}${ring(25, 'indet sm').replace(/<b>.*<\/b>/, '')}${ring(0, 'sm')}</div>
    <div class="fb-row center"><button class="fb-btn solid" data-go>Simular progresso</button></div>`);
  const [a, b] = [root.querySelector('[data-a]'), root.querySelector('[data-b]')];
  const rings = root.querySelectorAll('.ring:not(.indet)');
  let t;
  const go = () => {
    clearInterval(t); let v = 0;
    t = setInterval(() => {
      v = Math.min(100, v + Math.random() * 9 + 2);
      setBar(a, v); setBar(b, Math.min(100, v * 0.8 + 10));
      root.querySelector('[data-n]').textContent = `${Math.round(v)}%`;
      root.querySelector('[data-n2]').textContent = `${Math.round(Math.min(100, v * 0.8 + 10))}%`;
      rings.forEach((r) => setRing(r, v));
      if (v >= 100) clearInterval(t);
    }, 220);
  };
  root.querySelector('[data-go]').addEventListener('click', go);
  setTimeout(go, 300);
}

export const code = `import { setBar, ring, setRing } from './progress.js';

// <div class="pg"><i></i></div>   variações: .striped .indet .thin
setBar(barEl, 65);
el.innerHTML = ring(0); setRing(el.firstElementChild, 80);`;
