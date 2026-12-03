import { stack } from './_shared.js';

export const meta = {
  id: 'input-otp', name: 'Código OTP', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['input', 'otp', 'codigo', 'verificacao', 'pin', '2fa', 'sms', 'token', 'colar'],
  description: 'Caixas que avançam sozinhas, voltam no Backspace, aceitam colar e confirmam ao completar.',
};

/** createOtp(el, { length, onComplete(code) => boolean|Promise<boolean> }) */
export function createOtp(root, { length = 6, onComplete } = {}) {
  const half = length % 2 === 0 ? length / 2 : -1;
  root.innerHTML = `<div class="otp" role="group" aria-label="Código de verificação">${Array.from({ length }, (_, i) =>
    `${i === half ? '<span class="otp-sep"></span>' : ''}<input inputmode="numeric" maxlength="1" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="Dígito ${i + 1}">`).join('')}</div>`;
  const box = root.firstElementChild, ins = [...box.querySelectorAll('input')];
  const code = () => ins.map((i) => i.value).join('');
  const paint = () => ins.forEach((i) => i.classList.toggle('filled', !!i.value));
  const done = async () => {
    const c = code(); if (c.length < length) return;
    const ok = await onComplete?.(c);
    box.classList.remove('ok', 'bad'); void box.offsetWidth;
    box.classList.add(ok ? 'ok' : 'bad');
    if (ok) ins.forEach((i, k) => { i.style.animationDelay = `${k * 40}ms`; i.blur(); });
    else setTimeout(() => { ins.forEach((i) => (i.value = '')); paint(); box.classList.remove('bad'); ins[0].focus(); }, 650);
  };
  const fill = (start, str) => {
    [...str.replace(/\D/g, '')].slice(0, length - start).forEach((d, k) => (ins[start + k].value = d));
    paint(); ins[Math.min(start + str.length, length - 1)].focus(); done();
  };
  ins.forEach((inp, i) => {
    inp.addEventListener('input', () => {
      box.classList.remove('ok', 'bad');
      const v = inp.value.replace(/\D/g, '');
      if (v.length > 1) return fill(i, v);
      inp.value = v; paint();
      if (v && i < length - 1) ins[i + 1].focus();
      done();
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !inp.value && i) { ins[i - 1].value = ''; ins[i - 1].focus(); paint(); e.preventDefault(); }
      if (e.key === 'ArrowLeft' && i) { ins[i - 1].focus(); e.preventDefault(); }
      if (e.key === 'ArrowRight' && i < length - 1) { ins[i + 1].focus(); e.preventDefault(); }
    });
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('paste', (e) => { e.preventDefault(); fill(i, e.clipboardData.getData('text')); });
  });
  return { get value() { return code(); }, clear() { ins.forEach((i) => (i.value = '')); paint(); box.classList.remove('ok', 'bad'); }, focus: () => ins[0].focus() };
}

export function render(el) {
  const root = stack(el, `<div data-otp></div><p class="otp-msg">Digite o código enviado por SMS (teste: <b>246810</b>)</p>`);
  const msg = root.querySelector('.otp-msg');
  createOtp(root.querySelector('[data-otp]'), {
    onComplete: async (c) => {
      msg.className = 'otp-msg'; msg.textContent = 'Verificando…';
      await new Promise((r) => setTimeout(r, 500));
      const ok = c === '246810';
      msg.className = `otp-msg ${ok ? 'ok' : 'bad'}`; msg.textContent = ok ? 'Código confirmado!' : 'Código incorreto, tente de novo';
      return ok;
    },
  });
}

export const code = `import { createOtp } from './input-otp.js';

createOtp(el, {
  length: 6,
  onComplete: async (code) => (await api.verify(code)).ok, // true = sucesso, false = treme e limpa
});`;
