import { stack, IC, field, mark, wait } from './_shared.js';

export const meta = {
  id: 'form-login', name: 'Login e cadastro', category: 'formularios', styles: ['minimal', 'soft'],
  tags: ['login', 'entrar', 'cadastro', 'cadastrar', 'senha', 'autenticacao', 'formulario', 'validacao', 'social', 'signup', 'sign in'],
  description: 'Card de entrar/criar conta com abas animadas, validação ao sair do campo, mostrar senha, medidor de força, botões sociais e estado de sucesso.',
};

const strength = (v) => [v.length >= 8, /[A-Z]/.test(v) && /[a-z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
const isMail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/** createAuth(el, { onSubmit: async ({ mode, email, password, name }) => void }) — lance erro para mostrar mensagem */
export function createAuth(root, { onSubmit = () => wait(1000), title = 'Bem-vindo de volta' } = {}) {
  let mode = 'in';
  const eye = `<button type="button" class="fm-eye" aria-label="Mostrar senha" aria-pressed="false">${IC.eye}</button>`;
  root.innerHTML = `<div class="fm-card"><h3>${title}</h3><p class="fm-sub">Entre para continuar no seu painel.</p>
    <div class="fm-tabs" role="tablist"><i class="ind"></i><button type="button" role="tab" aria-selected="true" data-m="in">Entrar</button><button type="button" role="tab" aria-selected="false" data-m="up">Criar conta</button></div>
    <form class="fm-form" novalidate>
      <div class="fm-xtra"><div>${field({ id: 'au-nome', label: 'Nome', icon: IC.user, ph: 'Seu nome', auto: 'name' })}</div></div>
      ${field({ id: 'au-email', label: 'E-mail', type: 'email', icon: IC.mail, ph: 'voce@exemplo.com', auto: 'email' })}
      ${field({ id: 'au-senha', label: 'Senha', type: 'password', icon: IC.lock, ph: '••••••••', auto: 'current-password', extra: eye })}
      <div class="fm-xtra" data-meter><div><div class="fm-meter" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div></div>
      <div class="fm-row" data-rem><label class="fm-chk"><input type="checkbox" checked> Lembrar de mim</label><a href="#" data-forgot>Esqueci a senha</a></div>
      <button type="submit" class="fm-sub-btn"><span>Entrar</span></button>
      <div class="fm-or">ou continue com</div>
      <div class="fm-soc"><button type="button"><i style="--g:conic-gradient(#ea4335 0 25%,#fbbc05 0 50%,#34a853 0 75%,#4285f4 0)"></i>Google</button><button type="button"><i style="--g:var(--c-text)"></i>Apple</button></div>
    </form></div>`;
  const card = root.firstElementChild, form = card.querySelector('form'), $ = (id) => card.querySelector(`#${id}`), btn = form.querySelector('[type=submit]');
  const rules = {
    'au-nome': (v) => (mode === 'up' && v.trim().length < 2 ? 'Informe seu nome' : ''),
    'au-email': (v) => (!v ? 'Informe o e-mail' : !isMail(v) ? 'E-mail inválido' : ''),
    'au-senha': (v) => (!v ? 'Informe a senha' : mode === 'up' && strength(v) < 3 ? 'Use 8+ caracteres com maiúsculas, números ou símbolos' : ''),
  };
  const check = (id) => mark(card, id, rules[id]($(id).value));
  const setMode = (m) => {
    mode = m; card.querySelector('.fm-tabs').classList.toggle('r', m === 'up');
    card.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-selected', b.dataset.m === m));
    card.querySelectorAll('.fm-xtra').forEach((x) => x.classList.toggle('open', m === 'up'));
    card.querySelector('h3').textContent = m === 'up' ? 'Crie sua conta' : title; card.querySelector('.fm-sub').textContent = m === 'up' ? 'Leva menos de um minuto.' : 'Entre para continuar no seu painel.';
    btn.firstElementChild.textContent = m === 'up' ? 'Criar conta' : 'Entrar'; card.querySelector('[data-rem]').style.display = m === 'up' ? 'none' : '';
    $('au-senha').autocomplete = m === 'up' ? 'new-password' : 'current-password'; $('au-nome').tabIndex = m === 'up' ? 0 : -1;
    card.querySelectorAll('.fm-f').forEach((f) => { f.classList.remove('err', 'ok'); f.querySelector('.fm-msg').textContent = ''; });
  };
  card.querySelector('.fm-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
  Object.keys(rules).forEach((id) => { $(id).addEventListener('blur', () => { if ($(id).value) check(id); }); $(id).addEventListener('input', () => { if ($(id).closest('.fm-f').classList.contains('err')) check(id); }); });
  const meter = card.querySelectorAll('.fm-meter i'), C = ['#e5484d', '#f59e0b', '#84cc16', '#10a36c'];
  $('au-senha').addEventListener('input', (e) => { const s = strength(e.target.value); meter.forEach((m, i) => (m.style.background = i < s ? C[s - 1] : '')); });
  const eb = card.querySelector('.fm-eye');
  eb.addEventListener('click', () => { const show = $('au-senha').type === 'password'; $('au-senha').type = show ? 'text' : 'password'; eb.innerHTML = show ? IC.eyeOff : IC.eye; eb.setAttribute('aria-pressed', show); eb.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha'); });
  card.querySelector('[data-forgot]').addEventListener('click', (e) => { e.preventDefault(); if (!check('au-email')) $('au-email').focus(); else mark(card, 'au-email', ''); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((id) => (mode === 'up' || id !== 'au-nome') && !check(id));
    if (bad.length) return $(bad[0]).focus();
    btn.disabled = true; btn.innerHTML = '<i class="fm-spin"></i><span>Aguarde…</span>';
    try {
      await onSubmit({ mode: mode === 'up' ? 'cadastro' : 'login', name: $('au-nome').value, email: $('au-email').value, password: $('au-senha').value });
      form.outerHTML = `<div class="fm-done" role="status"><span class="bdg">${IC.check}</span><b>${mode === 'up' ? 'Conta criada!' : 'Tudo certo!'}</b><span class="fm-sub">Redirecionando para o painel…</span></div>`;
      card.querySelector('.fm-tabs').remove();
    } catch (err) {
      btn.disabled = false; btn.innerHTML = `<span>${mode === 'up' ? 'Criar conta' : 'Entrar'}</span>`; mark(card, 'au-senha', err.message || 'Não foi possível entrar');
    }
  });
  setMode('in');
}

export function render(el) {
  const root = stack(el, `<div data-a></div><p class="fm-out">dica: senha "erro" simula falha do servidor</p>`);
  const mount = () => createAuth(root.querySelector('[data-a]'), { onSubmit: async ({ password }) => { await wait(1100); if (password === 'erro') throw new Error('E-mail ou senha incorretos'); setTimeout(() => root.isConnected && mount(), 2600); } });
  mount();
}

export const code = `import { createAuth } from './login.js';

createAuth(el, {
  onSubmit: async ({ mode, email, password, name }) => {
    const r = await fetch(mode === 'login' ? '/api/login' : '/api/cadastro', { method: 'POST', body: JSON.stringify({ email, password, name }) });
    if (!r.ok) throw new Error('E-mail ou senha incorretos');
  },
});`;
