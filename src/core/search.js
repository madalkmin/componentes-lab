const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Fuzzy: todos os caracteres na ordem; bônus para início de palavra e sequência.
function fuzzy(q, text) {
  let ti = 0, score = 0, streak = 0;
  for (const ch of q) {
    const i = text.indexOf(ch, ti);
    if (i < 0) return 0;
    streak = i === ti ? streak + 1 : 0;
    score += 1 + streak * 2 + (i === 0 || text[i - 1] === ' ' ? 3 : 0);
    ti = i + 1;
  }
  return score;
}

const FIELDS = [['name', 4], ['tags', 3], ['category', 2], ['styles', 2], ['description', 1]];

export function search(items, query, labels = {}) {
  const terms = norm(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return items;
  return items
    .map((it) => {
      const hay = Object.fromEntries(FIELDS.map(([f]) => {
        const v = [].concat(it[f] ?? []).map((x) => `${x} ${labels[x] ?? ''}`).join(' ');
        return [f, norm(v)];
      }));
      let total = 0;
      for (const t of terms) {
        let best = 0;
        for (const [f, w] of FIELDS) {
          const exact = hay[f].includes(t) ? 10 : 0;
          const fz = f === "name" && t.length >= 3 ? fuzzy(t, hay[f]) : 0;
          if (exact || fz >= t.length * 3) best = Math.max(best, (exact + fz) * w);
        }
        if (!best) return null; // todo termo precisa casar
        total += best;
      }
      return { it, total };
    })
    .filter(Boolean)
    .sort((a, b) => b.total - a.total)
    .map((r) => r.it);
}
