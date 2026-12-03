import { field, wire, stack, ICONS } from './_shared.js';

export const meta = {
  id: 'input-senha', name: 'Input de senha', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['input', 'senha', 'password', 'forca', 'mostrar', 'ocultar', 'seguranca', 'requisitos'],
  description: 'Mostrar/ocultar, medidor de força em 4 níveis e checklist de requisitos ao vivo.',
};

const RULES = [['len', '8+ caracteres', (v) => v.length >= 8], ['up', 'Letra maiúscula', (v) => /[A-Z]/.test(v)],
  ['num', 'Um número', (v) => /\d/.test(v)], ['sym', 'Um símbolo', (v) => /[^A-Za-z0-9]/.test(v)]];
const LEVELS = [['', ''], ['Fraca', '#e5484d'], ['Razoável', '#f59e0b'], ['Boa', '#3b82f6'], ['Forte', '#12a150']];

export function render(el) {
  const root = stack(el, `<div>
    ${field({ label: 'Senha', icon: 'lock', type: 'password', attrs: 'autocomplete="new-password"',
      trailing: `<button type="button" class="fi-btn" data-eye aria-label="Mostrar senha">${ICONS.eye}</button>` })}
    <div class="pw-meter">${'<span></span>'.repeat(4)}</div>
    <div class="pw-info"><span>Força da senha</span><b></b></div>
    <ul class="pw-rules">${RULES.map(([k, t]) => `<li data-r="${k}">${t}</li>`).join('')}</ul></div>`);
  wire(root);
  const input = root.querySelector('input'), eye = root.querySelector('[data-eye]');
  eye.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    eye.innerHTML = show ? ICONS.eyeOff : ICONS.eye; eye.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
    input.focus(); input.setSelectionRange(input.value.length, input.value.length);
  });
  input.addEventListener('input', () => {
    const v = input.value;
    const ok = RULES.map(([k, , fn]) => { const p = fn(v); root.querySelector(`[data-r="${k}"]`).classList.toggle('ok', p); return p; });
    let score = v ? ok.filter(Boolean).length : 0;
    if (v.length >= 12 && score === 4) score = 4; else if (score === 4 && v.length < 10) score = 3;
    const [txt, c] = LEVELS[score];
    root.style.setProperty('--pw-c', c);
    root.querySelectorAll('.pw-meter span').forEach((s, i) => s.classList.toggle('on', i < score));
    root.querySelector('.pw-info b').textContent = txt;
  });
}

export const code = `// medidor: conta regras cumpridas (tamanho, maiúscula, número, símbolo)
const score = rules.filter((r) => r.test(senha)).length; // 0–4
meter.style.setProperty('--pw-c', cores[score]);`;
