import { stack, out } from './_shared.js';

export const meta = {
  id: 'radio', name: 'Radio e cards de opção', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['radio', 'opcao', 'escolha', 'unica', 'plano', 'card', 'cartao', 'grupo', 'assinatura'],
  description: 'Radio com ponto elástico e versão em cards (planos) com brilho que segue o mouse.',
};

export function render(el) {
  const plans = [['free', 'Grátis', 'Para testar', 'R$ 0'], ['pro', 'Pro', 'Para profissionais', 'R$ 49'], ['team', 'Equipe', 'Até 20 pessoas', 'R$ 199']];
  const root = stack(el, `<div class="rc-grid" role="radiogroup" aria-label="Plano">${plans.map(([v, t, d, p], i) => `<label class="rc"><input type="radio" name="plano" value="${v}" ${i === 1 ? 'checked' : ''}>
      <span class="rc-in glow"><span class="rd-dot"></span><span class="rc-txt"><b>${t}</b><small>${d}</small></span><span class="rc-price">${p}<small style="font-weight:400;color:var(--c-muted)">/mês</small></span></span></label>`).join('')}</div>
    <div role="radiogroup" aria-label="Cobrança">${['Mensal', 'Anual (2 meses grátis)'].map((t, i) => `<label class="rd"><input type="radio" name="ciclo" value="${i ? 'anual' : 'mensal'}" ${i ? '' : 'checked'}><span class="rd-dot"></span>${t}</label>`).join('')}</div>
    <p class="in-out"></p>`);
  const o = root.querySelector('.in-out');
  const show = () => { o.textContent = out({ plano: root.querySelector('[name=plano]:checked').value, ciclo: root.querySelector('[name=ciclo]:checked').value }); };
  root.addEventListener('change', show); show();
}

export const code = `<label class="rd"><input type="radio" name="x"><span class="rd-dot"></span>Opção</label>

<label class="rc"><input type="radio" name="plano">
  <span class="rc-in glow"><span class="rd-dot"></span><span class="rc-txt"><b>Pro</b><small>…</small></span></span>
</label>`;
