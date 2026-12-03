import { stack, IC, field, mark, wait, brl, esc } from './_shared.js';

export const meta = {
  id: 'form-checkout', name: 'Checkout', category: 'formularios', styles: ['minimal', 'soft'],
  tags: ['checkout', 'pagamento', 'cartao', 'cartao de credito', 'pix', 'boleto', 'cep', 'endereco', 'carrinho', 'cupom', 'compra', 'resumo do pedido'],
  description: 'Checkout com cartão que se atualiza ao digitar (bandeira detectada, Luhn), máscaras, CEP com preenchimento, Pix/boleto, cupom e resumo do pedido.',
};

const BRANDS = [['Visa', /^4/, '#1a1f71,#2563eb'], ['Mastercard', /^(5[1-5]|2[2-7])/, '#111827,#eb001b'], ['Amex', /^3[47]/, '#0e7490,#22d3ee'], ['Elo', /^(4011|4312|4389|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/, '#111,#f59e0b']];
const brandOf = (n) => BRANDS.slice().sort((a, b) => b[1].source.length - a[1].source.length).find((b) => b[1].test(n));
const luhn = (n) => { let s = 0; [...n].reverse().forEach((d, i) => { let x = +d; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; }); return n.length >= 13 && s % 10 === 0; };
const only = (v) => v.replace(/\D/g, '');
const masks = {
  'co-num': (v) => only(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '), 'co-val': (v) => only(v).slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2'),
  'co-cvv': (v) => only(v).slice(0, 4), 'co-cep': (v) => only(v).slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2'),
};
const CEPS = { '01310100': ['Avenida Paulista', 'Bela Vista', 'São Paulo/SP'], '20040020': ['Avenida Rio Branco', 'Centro', 'Rio de Janeiro/RJ'] };
const qr = () => { let s = 11; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const f = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7 && !((x - a === 1 || x - a === 5) && y - b > 0 && y - b < 6) && !((y - b === 1 || y - b === 5) && x - a > 0 && x - a < 6)); return Array.from({ length: 441 }, (_, i) => { const x = i % 21, y = Math.floor(i / 21), inF = [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); return `<i class="${(inF ? f(x, y) : r() > 0.5) ? '' : 'o'}"></i>`; }).join(''); };

/** createCheckout(el, { items: [{ name, desc, price, qty, g }], shipping, coupons: { CODIGO: 0.1 }, onPay(data) }) */
export function createCheckout(root, { items = [], shipping = 0, coupons = {}, onPay = () => wait(1400) } = {}) {
  let pay = 'card', disc = 0;
  root.innerHTML = `<form class="fm-co" novalidate><div class="fm-card">
    <div class="fm-sec"><h4><span>1</span>Entrega</h4>${field({ id: 'co-nome', label: 'Nome completo', icon: IC.user, ph: 'Ana Souza', auto: 'name' })}
      <div class="fm-3">${field({ id: 'co-cep', label: 'CEP', icon: IC.pin, ph: '00000-000', auto: 'postal-code', mode: 'numeric' })}${field({ id: 'co-nr', label: 'Número', ph: '123', mode: 'numeric' })}</div>
      ${field({ id: 'co-end', label: 'Endereço', ph: 'Preenchido pelo CEP', auto: 'street-address' })}</div>
    <div class="fm-sec"><h4><span>2</span>Pagamento</h4>
      <div class="fm-pay" role="radiogroup" aria-label="Forma de pagamento"><label><input type="radio" name="co-pay" value="card" checked>${IC.card}Cartão</label><label><input type="radio" name="co-pay" value="pix"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 3l9 9-9 9-9-9z"/><path d="M8 12l4-4 4 4-4 4z"/></svg>Pix</label><label><input type="radio" name="co-pay" value="bol"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14"/></svg>Boleto</label></div>
      <div data-pane="card" style="display:grid;gap:12px">
        <div class="fm-cc" aria-hidden="true"><span class="fm-cbr"></span><i class="fm-chp"></i><div class="nr">•••• •••• •••• ••••</div><div class="bt2"><div><small>Titular</small><span data-h>SEU NOME</span></div><div><small>Validade</small><span data-v>MM/AA</span></div></div></div>
        ${field({ id: 'co-num', label: 'Número do cartão', icon: IC.card, ph: '0000 0000 0000 0000', auto: 'cc-number', mode: 'numeric', extra: '<span class="fm-brand">—</span>' })}
        <div class="fm-2">${field({ id: 'co-val', label: 'Validade', ph: 'MM/AA', auto: 'cc-exp', mode: 'numeric' })}${field({ id: 'co-cvv', label: 'CVV', type: 'password', ph: '•••', auto: 'cc-csc', mode: 'numeric' })}</div>
        <div class="fm-f"><label for="co-parc">Parcelas</label><div class="fm-in"><select id="co-parc"></select></div></div></div>
      <div data-pane="pix" hidden><div class="fm-pix"><div class="fm-qr" aria-label="QR Code Pix de exemplo" role="img">${qr()}</div>Escaneie no app do banco · aprovação na hora<button type="button" class="fm-link" data-copy>Copiar código Pix</button></div></div>
      <div data-pane="bol" hidden><p class="fm-sub" style="margin:0">O boleto vence em 3 dias úteis. A compensação leva até 2 dias após o pagamento.</p></div></div></div>
    <div class="fm-card" style="position:sticky;top:12px"><div class="fm-sum"><h4 style="margin:0 0 4px;font-size:15px">Resumo do pedido</h4>
      ${items.map((i) => `<div class="it"><i style="--g:${i.g}"></i><div><b>${esc(i.name)}</b><small>${esc(i.desc)} · ${i.qty}×</small></div><span>${brl(i.price * i.qty)}</span></div>`).join('')}
      <div class="fm-cupom"><div class="fm-f" data-f="co-cup" style="flex:1"><div class="fm-in"><input id="co-cup" placeholder="Cupom" aria-label="Cupom de desconto" aria-describedby="co-cup-m" style="text-transform:uppercase"></div><small class="fm-msg" id="co-cup-m" aria-live="polite"></small></div><button type="button" data-cup>Aplicar</button></div>
      <div class="ln"><span>Subtotal</span><b data-sub></b></div><div class="ln"><span>Frete</span><b>${shipping ? brl(shipping) : 'Grátis'}</b></div><div class="ln" data-dl hidden><span>Desconto</span><b style="color:#10a36c" data-d></b></div>
      <div class="tot"><span>Total</span><span data-t></span></div>
      <button type="submit" class="fm-sub-btn">${IC.lock}<span data-bl></span></button><div class="fm-secure">${IC.shield}Pagamento criptografado de ponta a ponta</div></div></div></form>`;
  const form = root.firstElementChild, $ = (id) => form.querySelector(`#${id}`), cc = form.querySelector('.fm-cc');
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0), total = () => Math.max(0, sub * (1 - disc) + shipping);
  const draw = () => {
    form.querySelector('[data-sub]').textContent = brl(sub); form.querySelector('[data-t]').textContent = brl(total());
    form.querySelector('[data-dl]').hidden = !disc; form.querySelector('[data-d]').textContent = `− ${brl(sub * disc)}`;
    form.querySelector('[data-bl]').textContent = pay === 'pix' ? 'Já paguei' : pay === 'bol' ? 'Gerar boleto' : `Pagar ${brl(total())}`;
    const t = total(); $('co-parc').innerHTML = [1, 2, 3, 6, 10, 12].map((n) => `<option value="${n}">${n}× de ${brl(t / n)}${n === 1 ? ' à vista' : ' sem juros'}</option>`).join('');
  };
  Object.entries(masks).forEach(([id, m]) => $(id).addEventListener('input', (e) => { const p = e.target.selectionStart, l = e.target.value.length; e.target.value = m(e.target.value); const d = e.target.value.length - l; e.target.setSelectionRange(p + d, p + d); }));
  $('co-num').addEventListener('input', (e) => {
    const n = only(e.target.value), b = brandOf(n);
    cc.querySelector('.nr').textContent = (n + '•'.repeat(16 - n.length)).replace(/(.{4})(?=.)/g, '$1 ');
    cc.querySelector('.fm-cbr').textContent = b?.[0] || ''; cc.style.setProperty('--cg', b ? `linear-gradient(135deg,${b[2]})` : '');
    const bb = form.querySelector('.fm-brand'); bb.textContent = b?.[0] || '—'; bb.style.color = b ? 'var(--c-text)' : '';
  });
  $('co-nome').addEventListener('input', (e) => { cc.querySelector('[data-h]').textContent = e.target.value.toUpperCase() || 'SEU NOME'; });
  $('co-val').addEventListener('input', (e) => { cc.querySelector('[data-v]').textContent = e.target.value || 'MM/AA'; });
  $('co-cep').addEventListener('input', async (e) => {
    const c = only(e.target.value); if (c.length < 8) return;
    $('co-end').value = 'Buscando…'; await wait(450); const r = CEPS[c];
    if (r) { $('co-end').value = `${r[0]}, ${r[1]} — ${r[2]}`; mark(form, 'co-cep', ''); $('co-nr').focus(); } else { $('co-end').value = ''; mark(form, 'co-cep', 'CEP não encontrado (teste 01310-100)'); }
  });
  const exp = (v) => { const [m, y] = v.split('/').map(Number); if (!m || m > 12 || !y) return 'Validade inválida'; const now = new Date(); return new Date(2000 + y, m) <= now ? 'Cartão vencido' : ''; };
  const rules = {
    'co-nome': (v) => (v.trim().split(/\s+/).length < 2 ? 'Informe nome e sobrenome' : ''), 'co-cep': (v) => (only(v).length !== 8 ? 'CEP incompleto' : ''),
    'co-nr': (v) => (!v.trim() ? 'Obrigatório' : ''), 'co-end': (v) => (!v.trim() || v === 'Buscando…' ? 'Informe o endereço' : ''),
    'co-num': (v) => (pay !== 'card' ? '' : !luhn(only(v)) ? 'Número de cartão inválido' : ''), 'co-val': (v) => (pay !== 'card' ? '' : exp(v)),
    'co-cvv': (v) => (pay !== 'card' ? '' : only(v).length < 3 ? 'CVV incompleto' : ''),
  };
  Object.keys(rules).forEach((id) => $(id).addEventListener('blur', () => { if ($(id).value) mark(form, id, rules[id]($(id).value)); }));
  form.querySelectorAll('[name=co-pay]').forEach((r) => r.addEventListener('change', () => { pay = r.value; form.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== pay)); draw(); }));
  form.querySelector('[data-copy]').addEventListener('click', (e) => { navigator.clipboard?.writeText('00020126580014br.gov.bcb.pix-exemplo').catch(() => {}); e.target.textContent = 'Código copiado ✓'; });
  form.querySelector('[data-cup]').addEventListener('click', () => {
    const c = $('co-cup').value.trim().toUpperCase(); if (!c) return;
    if (coupons[c] != null) { disc = coupons[c]; mark(form, 'co-cup', ''); form.querySelector('[data-f="co-cup"] .fm-msg').textContent = ''; } else { disc = 0; mark(form, 'co-cup', 'Cupom inválido'); }
    draw();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((id) => !mark(form, id, rules[id]($(id).value)));
    if (bad.length) return $(bad[0]).focus();
    const b = form.querySelector('[type=submit]'); b.disabled = true; b.innerHTML = '<i class="fm-spin"></i><span>Processando…</span>';
    await onPay({ pay, total: total(), parcelas: +$('co-parc').value });
    b.classList.add('ok'); b.innerHTML = `${IC.check}<span>Pedido confirmado</span>`;
  });
  draw();
}

export function render(el) {
  const root = stack(el, `<div data-c></div><p class="fm-out">teste: cartão 4111 1111 1111 1111 · CEP 01310-100 · cupom BEMVINDO10</p>`, 'wide');
  createCheckout(root.querySelector('[data-c]'), { shipping: 0, coupons: { BEMVINDO10: 0.1 }, items: [
    { name: 'Fone sem fio', desc: 'Grafite', price: 349.9, qty: 1, g: 'linear-gradient(135deg,#334155,#64748b)' },
    { name: 'Capa de silicone', desc: 'Lavanda', price: 59.9, qty: 2, g: 'linear-gradient(135deg,#a78bfa,#ec4899)' }] });
}

export const code = `import { createCheckout } from './checkout.js';

createCheckout(el, {
  items: [{ name: 'Fone', desc: 'Grafite', price: 349.9, qty: 1, g: 'url(foto.jpg) center/cover' }],
  shipping: 0, coupons: { BEMVINDO10: 0.1 },
  onPay: async ({ pay, total, parcelas }) => { /* gateway */ },
});`;
