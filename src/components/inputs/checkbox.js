import { stack, out } from './_shared.js';

export const meta = {
  id: 'checkbox', name: 'Checkbox', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['checkbox', 'caixa', 'marcar', 'selecionar', 'todos', 'indeterminado', 'lista', 'termos'],
  description: 'Check desenhado com animação, estado indeterminado e "selecionar todos" com grupo.',
};

export const checkbox = (label, { checked = false, disabled = false, value = label, cls = '' } = {}) =>
  `<label class="cb ${cls}"><input type="checkbox" value="${value}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span class="cb-box">
    <svg class="ck" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <svg class="ind" viewBox="0 0 16 16"><path d="M4 8h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span><span>${label}</span></label>`;

export function render(el) {
  const items = ['Relatórios', 'Faturamento', 'Usuários', 'Integrações'];
  const root = stack(el, `<div>${checkbox('Todas as permissões', { cls: 'cb-parent' })}
    <div class="cb-group">${items.map((t, i) => checkbox(t, { checked: i < 2 })).join('')}</div></div>
    <div>${checkbox('Aceito os termos de uso')}${checkbox('Opção desabilitada', { disabled: true })}</div><p class="in-out"></p>`);
  const parent = root.querySelector('.cb-parent input'), kids = [...root.querySelectorAll('.cb-group input')], o = root.querySelector('.in-out');
  const sync = () => {
    const n = kids.filter((k) => k.checked).length;
    parent.checked = n === kids.length; parent.indeterminate = n > 0 && n < kids.length;
    o.textContent = out(kids.filter((k) => k.checked).map((k) => k.value));
  };
  parent.addEventListener('change', () => { kids.forEach((k) => (k.checked = parent.checked)); sync(); });
  kids.forEach((k) => k.addEventListener('change', sync)); sync();
}

export const code = `import { checkbox } from './checkbox.js';

el.innerHTML = checkbox('Aceito os termos', { checked: false });
// pai: input.indeterminate = algunsMarcados && !todosMarcados;`;
