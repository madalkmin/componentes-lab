import { stack, ICONS, esc } from './_shared.js';

export const meta = {
  id: 'upload', name: 'Upload de arquivos', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['upload', 'arquivo', 'arrastar', 'drag', 'drop', 'imagem', 'preview', 'progresso', 'anexo', 'file'],
  description: 'Arraste e solte ou clique, prévia de imagens, progresso por arquivo, limite de tamanho e remoção.',
};

const size = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(0)} KB` : `${(b / 1048576).toFixed(1)} MB`);

/** createUpload(el, { accept, maxSize, multiple, upload(file, onProgress) => Promise }) */
export function createUpload(root, { accept = '', maxSize = 10 * 1048576, multiple = true, upload, onChange } = {}) {
  root.innerHTML = `<div class="up-drop" tabindex="0" role="button" aria-label="Enviar arquivos">
      <span class="up-ic">${ICONS.upload}</span><strong>Arraste arquivos ou <u>clique para enviar</u></strong>
      <small>${accept ? `${accept.replace(/,/g, ', ')} · ` : ''}até ${size(maxSize)}</small>
      <input type="file" hidden ${multiple ? 'multiple' : ''} ${accept ? `accept="${accept}"` : ''}></div><ul class="up-list"></ul>`;
  const drop = root.querySelector('.up-drop'), input = drop.querySelector('input'), list = root.querySelector('.up-list');
  const files = new Map();
  const fake = (f, p) => new Promise((res) => { let x = 0; const t = setInterval(() => { x = Math.min(100, x + 8 + Math.random() * 18); p(x); if (x >= 100) { clearInterval(t); res(); } }, 140); });
  const add = (f) => {
    const id = Math.random().toString(36).slice(2), li = document.createElement('li');
    const tooBig = f.size > maxSize, img = f.type.startsWith('image/');
    li.className = 'up-item'; li.innerHTML = `<span class="up-thumb">${img ? `<img src="${URL.createObjectURL(f)}" alt="">` : ICONS.file}</span>
      <div class="up-meta"><div class="up-name">${esc(f.name)}</div><div class="up-sub"><span>${size(f.size)}</span><span>${tooBig ? 'Arquivo muito grande' : '0%'}</span></div><div class="up-bar"><i></i></div></div>
      <button type="button" class="fi-btn" aria-label="Remover ${esc(f.name)}">${ICONS.x}</button>`;
    if (tooBig) { li.querySelector('.up-sub span:last-child').style.color = '#e5484d'; li.querySelector('.up-bar').remove(); }
    list.prepend(li);
    li.querySelector('button').addEventListener('click', () => { files.delete(id); li.classList.add('out'); li.addEventListener('animationend', () => li.remove(), { once: true }); onChange?.([...files.values()]); });
    if (tooBig) return;
    files.set(id, f); onChange?.([...files.values()]);
    const bar = li.querySelector('.up-bar i'), lbl = li.querySelector('.up-sub span:last-child');
    (upload ?? fake)(f, (p) => { bar.style.width = `${p}%`; lbl.textContent = `${Math.round(p)}%`; })
      .then(() => { li.classList.add('done'); lbl.textContent = 'Concluído'; })
      .catch(() => { lbl.textContent = 'Falhou'; lbl.style.color = '#e5484d'; });
  };
  const take = (fl) => [...fl].slice(0, multiple ? undefined : 1).forEach(add);
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { take(input.files); input.value = ''; });
  let depth = 0;
  drop.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; drop.classList.remove('over'); } });
  drop.addEventListener('dragover', (e) => e.preventDefault());
  drop.addEventListener('drop', (e) => { e.preventDefault(); depth = 0; drop.classList.remove('over'); take(e.dataTransfer.files); });
  return { get files() { return [...files.values()]; } };
}

export function render(el) {
  const root = stack(el, `<div data-up></div>`, 'wide');
  createUpload(root.querySelector('[data-up]'), { maxSize: 5 * 1048576 });
}

export const code = `import { createUpload } from './upload.js';

createUpload(el, {
  accept: 'image/*,.pdf',
  maxSize: 5 * 1024 * 1024,
  upload: (file, onProgress) => enviarComXHR(file, onProgress), // sem isso, simula
});`;
