import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'wizard', name: 'Wizard de etapas', category: 'navegacao', styles: ['minimal', 'soft'],
  tags: ['wizard', 'etapas', 'passo a passo', 'stepper', 'onboarding', 'checkout', 'cadastro', 'formulario', 'validacao'],
  description: 'Fluxo em etapas com validação antes de avançar, voltar para etapas concluídas, transição direcional e tela de sucesso.',
};

/** createWizard(el, { steps: [{ label, html, validate?(pane) → string|null }], onFinish(data) }) */
export function createWizard(root, { steps = [], onFinish } = {}) {
  let cur = 0, max = 0, done = false;
  root.innerHTML = `<div class="nv-card wz"><ol class="wz-steps">${steps.map((s, i) => `<li><button type="button" data-s="${i}"><span class="wz-n">${i + 1}</span><span class="wz-lb">${esc(s.label)}</span></button></li>`).join('')}</ol>
    <div class="wz-body" aria-live="polite"></div><div class="wz-foot"><button type="button" class="nv-btn" data-back>${IC.left}Voltar</button><small></small><button type="button" class="nv-btn solid" data-next></button></div></div>`;
  const body = root.querySelector('.wz-body'), panes = steps.map((s) => Object.assign(document.createElement('div'), { className: 'wz-pane', innerHTML: s.html }));
  const draw = (dir = 1) => {
    root.querySelectorAll('.wz-steps li').forEach((li, i) => {
      li.className = done || i < cur ? 'done' : i === cur ? 'cur' : '';
      li.querySelector('.wz-n').innerHTML = done || i < cur ? IC.check : i + 1;
      li.querySelector('button').disabled = done || i > max;
      li.toggleAttribute('aria-current', i === cur && !done);
    });
    if (done) {
      body.innerHTML = `<div class="wz-pane wz-done"><span>${IC.check}</span><h4>Tudo pronto!</h4><p>Sua conta foi criada. Enviamos um e-mail de confirmação.</p></div>`;
      root.querySelector('.wz-foot').innerHTML = '<span></span><button type="button" class="nv-btn" data-reset>Recomeçar</button>';
      return;
    }
    body.replaceChildren(panes[cur]); panes[cur].style.setProperty('--d', dir); panes[cur].style.animation = 'none'; void panes[cur].offsetHeight; panes[cur].style.animation = '';
    root.querySelector('[data-back]').disabled = cur === 0;
    root.querySelector('[data-next]').innerHTML = cur === steps.length - 1 ? `Concluir ${IC.check}` : `Continuar ${IC.right}`;
    root.querySelector('.wz-foot small').textContent = `Etapa ${cur + 1} de ${steps.length}`;
    steps[cur].enter?.(panes[cur], panes);
  };
  const go = (i) => { const dir = Math.sign(i - cur) || 1; cur = i; max = Math.max(max, i); draw(dir); panes[cur].querySelector('input')?.focus({ preventScroll: true }); };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('back' in b.dataset) go(cur - 1);
    else if (b.dataset.s) go(+b.dataset.s);
    else if ('next' in b.dataset) {
      const li = root.querySelectorAll('.wz-steps li')[cur];
      if (steps[cur].validate && !steps[cur].validate(panes[cur])) { li.classList.add('err'); return; }
      if (cur < steps.length - 1) go(cur + 1); else { done = true; draw(); onFinish?.(Object.fromEntries(panes.flatMap((p) => [...p.querySelectorAll('input')]).filter((i) => i.type !== 'radio' || i.checked).map((i) => [i.name, i.value]))); }
    } else if ('reset' in b.dataset) { root.innerHTML = ''; createWizard(root, { steps, onFinish }); }
  });
  draw();
}

/** helper: valida campos [name]: regra → mensagem */
const check = (pane, rules) => {
  let ok = true;
  for (const [name, [test, msg]] of Object.entries(rules)) {
    const inp = pane.querySelector(`[name="${name}"]`), f = inp.closest('.wz-f'), bad = !test(inp.value.trim());
    f.classList.toggle('bad', bad); f.querySelector('small').textContent = bad ? msg : ''; if (bad && ok) { inp.focus(); ok = false; }
    if (bad) { f.style.animation = 'none'; void f.offsetHeight; f.style.animation = ''; }
  }
  return ok;
};
const field = (name, label, type = 'text', ph = '') => `<label class="wz-f">${label}<input name="${name}" type="${type}" placeholder="${ph}" autocomplete="off"><small></small></label>`;

export function render(el) {
  const root = stack(el, `<div data-w></div><p class="nv-out"></p>`, 'wide');
  createWizard(root.querySelector('[data-w]'), {
    steps: [
      { label: 'Conta', html: `<h4>Crie sua conta</h4><p>Leva menos de um minuto.</p>${field('nome', 'Nome', 'text', 'Ana Souza')}${field('email', 'E-mail', 'email', 'ana@exemplo.com')}`,
        validate: (p) => check(p, { nome: [(v) => v.length >= 2, 'Informe seu nome'], email: [(v) => /^\S+@\S+\.\S+$/.test(v), 'E-mail inválido'] }) },
      { label: 'Plano', html: `<h4>Escolha um plano</h4><p>Você pode mudar quando quiser.</p><div class="wz-plans">${[['Grátis', 'R$ 0'], ['Pro', 'R$ 39'], ['Time', 'R$ 99']].map(([n, v], i) => `<label><input type="radio" name="plano" value="${n}" ${i === 1 ? 'checked' : ''}><span>${n}</span><b>${v}</b><small style="color:var(--c-muted)">/mês</small></label>`).join('')}</div>` },
      { label: 'Revisão', html: '<h4>Revise e confirme</h4><div class="wz-sum"></div>',
        enter: (p, all) => { const v = (n) => all.flatMap((x) => [...x.querySelectorAll(`[name="${n}"]`)]).find((i) => i.type !== 'radio' || i.checked)?.value || '—';
          p.querySelector('.wz-sum').innerHTML = [['Nome', v('nome')], ['E-mail', v('email')], ['Plano', v('plano')]].map(([k, x]) => `<div><span>${k}</span><b>${esc(x)}</b></div>`).join(''); } },
    ],
    onFinish: (d) => { root.querySelector('.nv-out').textContent = `valor: ${JSON.stringify(d)}`; },
  });
}

export const code = `import { createWizard } from './wizard.js';

createWizard(el, {
  steps: [
    { label: 'Conta', html: '<input name="email">', validate: (pane) => pane.querySelector('input').value !== '' },
    { label: 'Plano', html: '...' },
    { label: 'Revisão', html: '...', enter: (pane, todas) => preencherResumo(pane) },
  ],
  onFinish: (dados) => enviar(dados),
});`;
