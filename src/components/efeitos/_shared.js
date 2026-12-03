import './efeitos.css';

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function stack(el, html, cls = '') { el.innerHTML = `<div class="fx-demo ${cls}">${html}</div>`; return el.firstElementChild; }
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** chama fn quando el sai do DOM */
export function onGone(el, fn) { const o = new MutationObserver(() => { if (!el.isConnected) { o.disconnect(); fn(); } }); o.observe(document.body, { childList: true, subtree: true }); }
