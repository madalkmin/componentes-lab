import { stack, esc, avatar, onOutside } from './_shared.js';

export const meta = {
  id: 'avatares', name: 'Pilha de avatares', category: 'dados', styles: ['minimal', 'soft'],
  tags: ['avatar', 'avatares', 'pilha', 'grupo', 'membros', 'participantes', 'equipe', 'online', 'mais', 'colaboradores'],
  description: 'Avatares sobrepostos que se abrem no hover, indicador de online e "+N" que lista o restante num popover.',
};

/** avatarStack(el, { people: [{ name, online? }], max = 5, size: 'md'|'sm' }) */
export function avatarStack(root, { people = [], max = 5, size = 'md' } = {}) {
  const shown = people.slice(0, max), rest = people.slice(max);
  root.innerHTML = `<div style="position:relative;display:inline-block"><div class="avs ${size === 'sm' ? 'sm' : ''}" role="group" aria-label="${people.length} pessoas">${shown.map((p, i) => avatar(p.name, i, `dx-av ${p.online ? 'on' : ''}`)).join('')}
    ${rest.length ? `<button type="button" class="dx-av more" aria-expanded="false" aria-label="Ver mais ${rest.length} pessoas">+${rest.length}</button>` : ''}</div></div>`;
  const more = root.querySelector('.more'); if (!more) return;
  let pop, off;
  const close = () => { pop?.remove(); pop = null; off?.(); more.setAttribute('aria-expanded', false); };
  more.addEventListener('click', () => {
    if (pop) return close();
    pop = Object.assign(document.createElement('div'), { className: 'dx-card avs-pop', innerHTML: rest.map((p, i) => `<div>${avatar(p.name, i + max)}${esc(p.name)}</div>`).join('') });
    Object.assign(pop.style, { position: 'absolute', top: 'calc(100% + 8px)', left: '0', zIndex: 20, minWidth: '200px' });
    more.closest('div[style]').append(pop); more.setAttribute('aria-expanded', true); off = onOutside([pop, more], close);
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop) { close(); more.focus(); } });
}

export function render(el) {
  const N = ['Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Rocha', 'Elisa Prado', 'Felipe Araújo', 'Gabriela Nunes', 'Heitor Campos', 'Isabela Faria', 'João Pedro', 'Karina Teles'];
  const people = N.map((name, i) => ({ name, online: i % 3 === 0 }));
  const root = stack(el, `<div class="dx-card avs-row"><div data-a></div><p><b>Ana, Bruno</b> e mais 9 estão editando</p></div><div class="dx-card avs-row"><div data-b></div><p>Revisores</p></div>`);
  avatarStack(root.querySelector('[data-a]'), { people, max: 5 });
  avatarStack(root.querySelector('[data-b]'), { people: people.slice(0, 3), size: 'sm' });
}

export const code = `import { avatarStack } from './avatares.js';

avatarStack(el, { people: [{ name: 'Ana Souza', online: true }, { name: 'Bruno Lima' }], max: 5, size: 'md' });`;
