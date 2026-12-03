import { stack, IC, esc, fmtT, scene } from './_shared.js';

export const meta = {
  id: 'player-audio', name: 'Player de áudio', category: 'midia', styles: ['minimal', 'soft'],
  tags: ['player', 'audio', 'musica', 'podcast', 'waveform', 'onda', 'tocar', 'pausar', 'velocidade', 'volume'],
  description: 'Player com forma de onda clicável/arrastável, pular ±10 s, velocidade (1×–2×), volume e atalhos de teclado. Usa um <audio> real.',
};

/** Gera um WAV curto (melodia simples) para o demo funcionar sem arquivos externos */
function demoTrack(sec = 24) {
  const sr = 16000, n = sr * sec, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  const notes = [0, 4, 7, 12, 7, 4, 2, 5, 9, 12, 9, 5, -3, 0, 4, 9, 4, 0, -5, -1, 2, 7, 2, -1], beat = sr / 2;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(i / beat) % notes.length, t = (i % beat) / sr, f = 261.63 * 2 ** (notes[k] / 12), env = Math.min(1, t * 40) * Math.exp(-t * 3.2);
    const bass = 0.35 * Math.sin(2 * Math.PI * (f / 2) * (i / sr)) * Math.exp(-((i % (beat * 2)) / sr) * 1.5);
    v.setInt16(44 + i * 2, (0.5 * env * (Math.sin(2 * Math.PI * f * i / sr) + 0.3 * Math.sin(4 * Math.PI * f * i / sr)) + bass * 0.5) * 9000, true);
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

/** createPlayer(el, { src, title, artist, cover (css), bars = 56 }) */
export function createPlayer(root, { src, title = 'Faixa', artist = '', cover = '', bars = 56 } = {}) {
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const hs = Array.from({ length: bars }, (_, i) => 22 + Math.abs(Math.sin(i * 0.45)) * 50 + rnd() * 28);
  root.innerHTML = `<div class="mx-card mx-pl"><audio preload="metadata"></audio>
    <div class="mx-pl-top"><div class="mx-cover" style="${cover}"></div><div class="mx-pl-meta"><b>${esc(title)}</b><small>${esc(artist)}</small></div>
      <div class="mx-volw"><button type="button" class="mx-ib" data-mute aria-label="Silenciar" style="border:0;background:none;color:var(--c-muted)">${IC.vol}</button><input type="range" min="0" max="1" step=".05" value=".8" aria-label="Volume"></div></div>
    <div class="mx-wave" role="slider" tabindex="0" aria-label="Posição" aria-valuemin="0" aria-valuenow="0">${hs.map((h) => `<i style="height:${h}%"></i>`).join('')}</div>
    <div class="mx-times"><span data-cur>0:00</span><span data-dur>0:00</span></div>
    <div class="mx-ctrl"><button type="button" class="mx-spd" data-spd aria-label="Velocidade">1×</button><button type="button" class="mx-ib" data-sk="-10" aria-label="Voltar 10 segundos">${IC.back}<small>10</small></button>
      <button type="button" class="mx-playb" data-play aria-label="Tocar">${IC.play}</button><button type="button" class="mx-ib" data-sk="10" aria-label="Avançar 10 segundos">${IC.fwd}<small>10</small></button><span style="width:44px"></span></div></div>`;
  const card = root.firstElementChild, a = card.querySelector('audio'), wave = card.querySelector('.mx-wave'), is = [...wave.children], pb = card.querySelector('[data-play]');
  let srcSet = false;
  const ensure = () => { if (!srcSet) { a.src = typeof src === 'function' ? src() : src; srcSet = true; } };
  const draw = () => {
    const d = a.duration || 0, p = d ? a.currentTime / d : 0, on = Math.round(p * bars);
    is.forEach((x, i) => x.classList.toggle('on', i < on));
    card.querySelector('[data-cur]').textContent = fmtT(a.currentTime); card.querySelector('[data-dur]').textContent = fmtT(d);
    wave.setAttribute('aria-valuemax', Math.round(d)); wave.setAttribute('aria-valuenow', Math.round(a.currentTime)); wave.setAttribute('aria-valuetext', `${fmtT(a.currentTime)} de ${fmtT(d)}`);
  };
  const toggle = () => { ensure(); a.paused ? a.play() : a.pause(); };
  const seek = (t) => { ensure(); const go = () => { a.currentTime = Math.max(0, Math.min(a.duration || 0, t)); draw(); }; a.readyState ? go() : a.addEventListener('loadedmetadata', go, { once: true }); };
  a.addEventListener('play', () => { card.classList.add('playing'); pb.innerHTML = IC.pause; pb.setAttribute('aria-label', 'Pausar'); });
  a.addEventListener('pause', () => { card.classList.remove('playing'); pb.innerHTML = IC.play; pb.setAttribute('aria-label', 'Tocar'); });
  ['timeupdate', 'loadedmetadata', 'ended'].forEach((ev) => a.addEventListener(ev, draw));
  pb.addEventListener('click', toggle);
  card.querySelectorAll('[data-sk]').forEach((b) => b.addEventListener('click', () => seek(a.currentTime + +b.dataset.sk)));
  const speeds = [1, 1.25, 1.5, 2], spd = card.querySelector('[data-spd]');
  spd.addEventListener('click', () => { a.playbackRate = speeds[(speeds.indexOf(a.playbackRate) + 1) % speeds.length]; spd.textContent = `${String(a.playbackRate).replace('.', ',')}×`; });
  const vol = card.querySelector('input'), mb = card.querySelector('[data-mute]');
  const vdraw = () => { mb.innerHTML = a.muted || !a.volume ? IC.mute : IC.vol; mb.setAttribute('aria-label', a.muted ? 'Ativar som' : 'Silenciar'); };
  vol.addEventListener('input', () => { a.volume = +vol.value; a.muted = false; vdraw(); });
  mb.addEventListener('click', () => { a.muted = !a.muted; vdraw(); });
  a.volume = 0.8;
  const atX = (e) => { const r = wave.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  let drag = false;
  wave.addEventListener('pointerdown', (e) => { drag = true; wave.setPointerCapture(e.pointerId); ensure(); const go = () => seek(atX(e) * a.duration); a.duration ? go() : a.addEventListener('loadedmetadata', go, { once: true }); });
  wave.addEventListener('pointermove', (e) => { const h = Math.round(atX(e) * bars); is.forEach((x, i) => x.classList.toggle('hv', i < h)); if (drag && a.duration) seek(atX(e) * a.duration); });
  wave.addEventListener('pointerleave', () => is.forEach((x) => x.classList.remove('hv')));
  wave.addEventListener('pointerup', () => { drag = false; });
  card.addEventListener('keydown', (e) => {
    if (e.target.matches('input')) return;
    if (e.key === ' ' && e.target === wave) { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowRight' && e.target === wave) { e.preventDefault(); seek(a.currentTime + 5); }
    else if (e.key === 'ArrowLeft' && e.target === wave) { e.preventDefault(); seek(a.currentTime - 5); }
  });
  draw();
  return { audio: a, toggle, seek };
}

export function render(el) {
  const root = stack(el, `<div data-p></div><p class="mx-out">áudio sintetizado no navegador · espaço/setas na onda</p>`);
  const p = createPlayer(root.querySelector('[data-p]'), { src: () => demoTrack(), title: 'Manhã de domingo', artist: 'Trilha de demonstração', cover: scene(4) });
  const obs = new MutationObserver(() => { if (!root.isConnected) { p.audio.pause(); obs.disconnect(); } });
  obs.observe(document.body, { childList: true, subtree: true });
}

export const code = `import { createPlayer } from './player-audio.js';

createPlayer(el, { src: '/audio/episodio-12.mp3', title: 'Episódio 12', artist: 'Podcast Exemplo', cover: 'background:url(capa.jpg) center/cover' });`;
