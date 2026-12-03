// Tipos (categorias) e estilos disponíveis. Adicione aqui conforme o lab cresce.
export const CATEGORIES = [
  { id: 'inputs', label: 'Inputs' },
  { id: 'selects', label: 'Selects' },
  { id: 'feedback', label: 'Feedback', hint: 'toasts, alerts' },
  { id: 'overlays', label: 'Overlays', hint: 'modais, drawers, popovers' },
  { id: 'datas', label: 'Datas', hint: 'calendários, date pickers' },
  { id: 'navegacao', label: 'Navegação' },
  { id: 'dados', label: 'Exibição de dados' },
  { id: 'botoes', label: 'Botões e ações' },
  { id: 'midia', label: 'Mídia e layout', hint: 'carrossel, accordion, player' },
  { id: 'efeitos', label: 'Texto e efeitos' },
  { id: 'formularios', label: 'Formulários', hint: 'login, checkout, filtros' },
];

export const STYLES = [
  { id: 'minimal', label: 'Minimal' },
  { id: 'glass', label: 'Glass' },
  { id: 'neo', label: 'Neo-brutal' },
  { id: 'soft', label: 'Soft' },
  { id: 'dark', label: 'Dark' },
];

// Cada componente vive em src/components/<categoria>/<id>.js e exporta:
//   export const meta = { id, name, category, styles: [], tags: [], description }
//   export function render(el) { ... }   // monta o preview
//   export const code = `...`            // snippet copiável (opcional)
const modules = import.meta.glob('../components/**/*.js', { eager: true });

export const COMPONENTS = Object.values(modules)
  .filter((m) => m.meta && m.render)
  .map((m) => ({ ...m.meta, render: m.render, code: m.code ?? '' }))
  .sort((a, b) => a.name.localeCompare(b.name));
