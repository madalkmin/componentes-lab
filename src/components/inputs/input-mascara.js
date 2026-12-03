import { field, wire, setState, stack } from './_shared.js';

export const meta = {
  id: 'input-mascara', name: 'Inputs com máscara', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['input', 'mascara', 'mask', 'cpf', 'cnpj', 'telefone', 'celular', 'cep', 'cartao', 'credito', 'data', 'validacao', 'formato'],
  description: 'CPF/CNPJ com validação real, telefone fixo/celular, CEP, cartão com bandeira e data.',
};

/** Aplica padrão onde 9 = dígito. Ex.: mask('12345678901', '999.999.999-99') */
export function mask(value, pattern) {
  const d = value.replace(/\D/g, ''); let out = '', i = 0;
  for (const ch of pattern) { if (i >= d.length) break; out += ch === '9' ? d[i++] : ch; }
  return out;
}
const digits = (v) => v.replace(/\D/g, '');
const cpfOk = (c) => { if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); return ((s * 10) % 11) % 10; };
  return dv(9) === +c[9] && dv(10) === +c[10]; };
const cnpjOk = (c) => { if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
  const dv = (n) => { const w = n === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2]; const s = w.reduce((a, x, i) => a + x * c[i], 0) % 11; return s < 2 ? 0 : 11 - s; };
  return dv(12) === +c[12] && dv(13) === +c[13]; };
const luhn = (n) => { let s = 0; [...n].reverse().forEach((d, i) => { let x = +d; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; }); return n.length >= 13 && s % 10 === 0; };
const brand = (n) => /^4/.test(n) ? 'VISA' : /^(5[1-5]|2[2-7])/.test(n) ? 'MASTER' : /^3[47]/.test(n) ? 'AMEX' : /^(636368|438935|504175|451416|636297|5067|4576|4011)/.test(n) ? 'ELO' : '';
const dateOk = (v) => { const [d, m, y] = v.split('/').map(Number); const dt = new Date(y, m - 1, d); return v.length === 10 && dt.getDate() === d && dt.getMonth() === m - 1 && y > 1900; };

const FIELDS = {
  doc: { label: 'CPF ou CNPJ', icon: 'id', inputmode: 'numeric', fmt: (v) => mask(v, digits(v).length <= 11 ? '999.999.999-99' : '99.999.999/9999-99'),
    check: (v) => { const d = digits(v); if (d.length === 11) return cpfOk(d) ? ['success', 'CPF válido'] : ['error', 'CPF inválido']; if (d.length === 14) return cnpjOk(d) ? ['success', 'CNPJ válido'] : ['error', 'CNPJ inválido']; return d.length ? ['error', 'Documento incompleto'] : null; } },
  tel: { label: 'Telefone', icon: 'phone', inputmode: 'tel', fmt: (v) => mask(v, digits(v).length <= 10 ? '(99) 9999-9999' : '(99) 99999-9999'),
    check: (v) => { const d = digits(v); return !d.length ? null : d.length >= 10 ? ['success', d.length === 11 ? 'Celular' : 'Fixo'] : ['error', 'Número incompleto']; } },
  cep: { label: 'CEP', icon: 'pin', inputmode: 'numeric', fmt: (v) => mask(v, '99999-999'),
    check: (v) => { const d = digits(v); return !d.length ? null : d.length === 8 ? ['success', 'CEP completo'] : ['error', 'CEP incompleto']; } },
  card: { label: 'Número do cartão', icon: 'card', inputmode: 'numeric', fmt: (v) => mask(v, /^3[47]/.test(digits(v)) ? '9999 999999 99999' : '9999 9999 9999 9999'),
    check: (v) => { const d = digits(v); return !d.length ? null : luhn(d) ? ['success', 'Cartão válido'] : ['error', 'Número inválido']; } },
  date: { label: 'Data de nascimento', icon: 'cal', inputmode: 'numeric', fmt: (v) => mask(v, '99/99/9999'),
    check: (v) => !v ? null : dateOk(v) ? ['success', ''] : ['error', 'Data inválida'] },
};

export function render(el) {
  const root = stack(el, Object.entries(FIELDS).map(([k, f]) => field({ label: f.label, icon: f.icon, clearable: true,
    attrs: `data-m="${k}" inputmode="${f.inputmode}" autocomplete="off"`,
    trailing: k === 'card' ? '<span class="card-brand"></span>' : '' })).join('')
    + `<p class="in-out">dica: teste o CPF 529.982.247-25 e o cartão 4111 1111 1111 1111</p>`);
  wire(root);
  root.querySelectorAll('[data-m]').forEach((input) => {
    const f = FIELDS[input.dataset.m], fi = input.closest('.fi');
    input.addEventListener('input', () => {
      const atEnd = input.selectionStart === input.value.length;
      input.value = f.fmt(input.value);
      if (atEnd) input.setSelectionRange(input.value.length, input.value.length);
      if (input.dataset.m === 'card') { const b = brand(digits(input.value)); const t = fi.querySelector('.card-brand'); t.textContent = b; t.classList.toggle('on', !!b); }
      if (fi.dataset.state || !input.value) setState(fi, ...(f.check(input.value) ?? [null]));
    });
    input.addEventListener('blur', () => setState(fi, ...(f.check(input.value) ?? [null])));
  });
}

export const code = `import { mask } from './input-mascara.js';

input.addEventListener('input', () => {
  input.value = mask(input.value, '999.999.999-99'); // 9 = dígito
});`;
