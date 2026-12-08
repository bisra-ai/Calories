/** Plato SVG con el reparto de calorías por macronutriente. */
import { formatNumber } from '../core/dom.js';

/** @param {{share:number,color:string}[]} shares en el orden P, C, G */
export function macroPlate(shares) {
  let offset = 0;
  const arcs = shares
    .map((m) => {
      const gap = 0.8;
      const arc = `<circle cx="100" cy="100" r="68" fill="none" style="stroke:${m.color}" stroke-width="34" pathLength="100"
        stroke-dasharray="${Math.max(m.share - gap, 0)} ${100 - m.share + gap}" stroke-dashoffset="${-offset}"
        transform="rotate(-90 100 100)"/>`;
      offset += m.share;
      return arc;
    })
    .join('');
  const label = shares.map((m) => formatNumber(m.share)).join('/');

  return `
    <defs>
      <radialGradient id="plate-rim" cx="50%" cy="45%" r="55%">
        <stop offset="80%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e4e9dc"/>
      </radialGradient>
    </defs>
    <ellipse cx="104" cy="108" rx="96" ry="96" fill="rgb(0 0 0 / .22)"/>
    <circle cx="100" cy="100" r="96" fill="url(#plate-rim)"/>
    <circle cx="100" cy="100" r="88" fill="none" stroke="#e1e5da" stroke-width="2"/>
    ${arcs}
    <circle cx="100" cy="100" r="44" fill="#fff"/>
    <text x="100" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#14180f">${label}</text>
    <text x="100" y="117" text-anchor="middle" font-size="12" fill="#566050">% P / C / G</text>`;
}

/** Anillo de progreso de calorías (valor / meta). */
export function progressRing(value, target, color = 'var(--accent)') {
  const pct = target ? Math.min(value / target, 1) * 100 : 0;
  return `<svg viewBox="0 0 120 120" class="ring" role="img" aria-label="${formatNumber(value)} de ${formatNumber(target)} kcal">
    <circle cx="60" cy="60" r="50" fill="none" style="stroke:var(--surface-2)" stroke-width="12"/>
    <circle cx="60" cy="60" r="50" fill="none" style="stroke:${color}" stroke-width="12" stroke-linecap="round"
      pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 60 60)"/>
  </svg>`;
}
