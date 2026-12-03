import { field, wire, setState, stack } from './_shared.js';

export const meta = {
  id: 'input-texto', name: 'Input de texto', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['input', 'texto', 'label flutuante', 'floating', 'icone', 'limpar', 'validacao', 'erro', 'email'],
  description: 'Label flutuante, ícone, botão de limpar e validação com estados de erro e sucesso.',
};

export function render(el) {
  const root = stack(el, `
    ${field({ label: 'Nome completo', icon: 'user', clearable: true, hint: 'Como aparece no documento' })}
    ${field({ label: 'E-mail', icon: 'mail', type: 'email', clearable: true, attrs: 'data-email autocomplete="off"' })}
    ${field({ label: 'Sem ícone', clearable: true })}`);
  wire(root);
  const email = root.querySelector('[data-email]'), fi = email.closest('.fi');
  const check = () => {
    const v = email.value.trim();
    if (!v) return setState(fi, null);
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? setState(fi, 'success', 'E-mail válido') : setState(fi, 'error', 'Digite um e-mail válido');
  };
  email.addEventListener('blur', check);
  email.addEventListener('input', () => fi.dataset.state && check());
}

export const code = `import { field, wire, setState } from './_shared.js';

el.innerHTML = field({ label: 'E-mail', icon: 'mail', clearable: true, hint: 'Usaremos para contato' });
wire(el);
setState(el.querySelector('.fi'), 'error', 'E-mail inválido'); // 'success' | null`;
