const KEY = 'clab-theme-v2';
export const DEFAULTS = {
  '--c-primary': '#6d5efc',
  '--c-accent': '#0e9f7e',
  '--c-bg': '#f7f7f9',
  '--c-surface': '#ffffff',
  '--c-text': '#16171d',
  '--c-muted': '#6b6c7a',
  '--font-ui': "'Inter', sans-serif",
  '--font-display': "'Manrope', sans-serif",
};
export const FONTS = ["'Inter', sans-serif", "'Manrope', sans-serif", "'Space Grotesk', sans-serif", "'DM Sans', sans-serif", "'JetBrains Mono', monospace", 'system-ui, sans-serif', 'Georgia, serif'];
const LABELS = { '--c-primary': 'Primária', '--c-accent': 'Destaque', '--c-bg': 'Fundo', '--c-surface': 'Superfície', '--c-text': 'Texto', '--c-muted': 'Texto suave', '--font-ui': 'Fonte UI', '--font-display': 'Fonte títulos' };

let theme = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
const apply = () => Object.entries(theme).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
apply();

export function mountCustomizer(el) {
  const draw = () => {
    el.innerHTML = `<h3>Personalizar</h3>` + Object.keys(DEFAULTS).map((k) => k.startsWith('--font')
      ? `<label>${LABELS[k]}<select data-k="${k}">${FONTS.map((f) => `<option ${f === theme[k] ? 'selected' : ''} value="${f}">${f.split(',')[0].replace(/'/g, '')}</option>`).join('')}</select></label>`
      : `<label>${LABELS[k]}<input type="color" data-k="${k}" value="${theme[k]}"></label>`).join('')
      + `<button class="btn-ghost" id="themeReset">Restaurar padrão</button>`;
  };
  draw();
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.k; if (!k) return;
    theme[k] = e.target.value; apply(); localStorage.setItem(KEY, JSON.stringify(theme));
  });
  el.addEventListener('click', (e) => {
    if (e.target.id !== 'themeReset') return;
    theme = { ...DEFAULTS }; localStorage.removeItem(KEY); apply(); draw();
  });
}
