/** Ilustración de un alimento tomada del sprite 7×7 (assets/img/foods.png). */
import { macroShares } from '../services/nutrition.js';
import { formatNumber } from '../core/dom.js';

const GRID = 7;

export function spritePosition(food) {
  const step = 100 / (GRID - 1);
  return `${(food.sprite % GRID) * step}% ${Math.floor(food.sprite / GRID) * step}%`;
}

export const foodImage = (food, className = '') =>
  `<span class="food-img ${className}" style="background-position:${spritePosition(food)}" aria-hidden="true"></span>`;

/** Barra fina con el reparto de calorías por macro. */
export function macroSplit(source, className = '') {
  const shares = macroShares(source);
  const title = shares.map((m) => `${m.label} ${formatNumber(m.share)} %`).join(' · ');
  return `<span class="macro-split ${className}" role="img" aria-label="${title}" title="${title}">${shares
    .map((m) => `<i style="flex-basis:${m.share}%;background:${m.color}"></i>`)
    .join('')}</span>`;
}
