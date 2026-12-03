import { stack, IC, esc } from './_shared.js';
import { openModal } from './modal.js';

export const meta = {
  id: 'confirm-dialog', name: 'Diálogo de confirmação', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['confirmar', 'confirmacao', 'dialogo', 'excluir', 'perigo', 'alerta', 'digitar nome', 'await', 'promise'],
  description: 'Retorna uma Promise (await confirmDialog()). Versão de perigo exige digitar o nome para liberar.',
};

/** confirmDialog({ title, text, confirm, cancel, danger, typeToConfirm }) → Promise<boolean> */
export function confirmDialog({ title = 'Tem certeza?', text = '', confirm = 'Confirmar', cancel = 'Cancelar', danger = false, typeToConfirm } = {}) {
  return new Promise((resolve) => {
    let ok = false;
    const m = openModal({
      title, size: 'sm', cls: danger ? 'danger' : '', icon: danger ? IC.trash : IC.alert,
      body: `<p style="margin:0">${text}</p>${typeToConfirm ? `<div class="md-field"><label>Digite <code>${esc(typeToConfirm)}</code> para confirmar</label><input autofocus autocomplete="off" spellcheck="false" data-type></div>` : ''}`,
      buttons: [{ label: cancel }, { label: confirm, solid: true, danger, disabled: !!typeToConfirm, onClick: (close) => { ok = true; close(); } }],
      onClose: () => resolve(ok),
    });
    if (typeToConfirm) {
      const inp = m.el.querySelector('[data-type]'), btn = m.el.querySelector('[data-b="1"]');
      inp.addEventListener('input', () => { btn.disabled = inp.value !== typeToConfirm; });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !btn.disabled) btn.click(); });
    }
  });
}

export function render(el) {
  const root = stack(el, `<div class="ov-row"><button class="ov-btn" data-a>Confirmação simples</button><button class="ov-btn danger solid" data-b>${IC.trash}Excluir repositório</button></div><p class="ov-out">&nbsp;</p>`);
  const out = root.querySelector('.ov-out');
  root.querySelector('[data-a]').addEventListener('click', async () => {
    const r = await confirmDialog({ title: 'Publicar alterações?', text: 'As mudanças ficarão visíveis para todos os membros do time.', confirm: 'Publicar' });
    out.textContent = `resultado: ${r}`;
  });
  root.querySelector('[data-b]').addEventListener('click', async () => {
    const r = await confirmDialog({ title: 'Excluir repositório', text: 'Esta ação <b>não pode ser desfeita</b>. Isso apagará permanentemente o repositório, issues e histórico.', confirm: 'Excluir para sempre', danger: true, typeToConfirm: 'componentes-lab' });
    out.textContent = `resultado: ${r}`;
  });
}

export const code = `import { confirmDialog } from './confirm-dialog.js';

if (await confirmDialog({ title: 'Excluir?', text: 'Não dá para desfazer.', danger: true, typeToConfirm: 'meu-projeto' })) {
  excluir();
}`;
