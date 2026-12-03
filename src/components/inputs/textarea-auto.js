import { stack, wire, esc, nid } from './_shared.js';

export const meta = {
  id: 'textarea-auto', name: 'Textarea autoajustável', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['textarea', 'texto longo', 'autosize', 'crescer', 'contador', 'caracteres', 'limite', 'mensagem', 'comentario'],
  description: 'Cresce com o conteúdo, label flutuante e contador com anel de progresso que avisa perto do limite.',
};

export function autosize(ta, maxRows = 10) {
  const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22;
  const fit = () => { ta.style.height = 'auto'; const h = Math.min(ta.scrollHeight, lh * maxRows + 34); ta.style.height = `${h}px`; ta.style.overflowY = ta.scrollHeight > h ? 'auto' : 'hidden'; };
  ta.addEventListener('input', fit); requestAnimationFrame(fit); return fit;
}

export function render(el) {
  const id = nid(), max = 280, R = 7, C = 2 * Math.PI * R;
  const root = stack(el, `<div><div class="fi" data-field><div class="fi-box">
      <textarea class="fi-input" id="${id}" rows="2" placeholder=" " maxlength="${max + 40}"></textarea>
      <label class="fi-label" for="${id}">${esc('Escreva sua mensagem')}</label></div></div>
    <div class="ta-foot"><span>Shift+Enter para nova linha</span><span class="ta-count"><svg class="ta-ring" viewBox="0 0 18 18"><circle class="bg" cx="9" cy="9" r="${R}"/><circle class="fg" cx="9" cy="9" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><span>0/${max}</span></span></div></div>`);
  wire(root);
  const ta = root.querySelector('textarea'), cnt = root.querySelector('.ta-count'), fg = root.querySelector('.fg');
  autosize(ta);
  ta.addEventListener('input', () => {
    const n = ta.value.length, p = Math.min(n / max, 1);
    fg.style.strokeDashoffset = C * (1 - p);
    cnt.lastElementChild.textContent = n > max ? `-${n - max}` : `${n}/${max}`;
    cnt.classList.toggle('warn', n >= max * 0.85 && n <= max); cnt.classList.toggle('over', n > max);
  });
}

export const code = `import { autosize } from './textarea-auto.js';

autosize(textarea, 10); // cresce até 10 linhas, depois rola`;
