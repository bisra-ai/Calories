/** Conversión entre gramos y medidas caseras (piezas, tazas, cucharadas). */
import { formatNumber } from '../core/dom.js';

const COUNTABLE_UNITS = new Set(['pieza', 'clara', 'rebanada', 'scoop', 'cda', 'cdta']);

/** Tope de gramos por comida para alimentos concretos. */
const MAX_GRAMS = { avena: 120, huevo: 200, leche: 300, whey: 45, aguacate: 140, aceite: 15 };

export const massUnit = (food) => (food.liquid ? 'ml' : 'g');

const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
function fractionLabel(q) {
  const whole = Math.floor(q);
  const part = FRACTIONS[q - whole] ?? '';
  return whole === 0 ? part || '¼' : `${whole}${part}`;
}

/** "1½ tazas", "¾ pieza"… */
export function householdLabel(food, grams) {
  const units = grams / food.unit.grams;
  const q = units < 1 ? Math.max(0.25, Math.round(units * 4) / 4) : Math.round(units * 2) / 2;
  return `${fractionLabel(q || 0.25)} ${q > 1 ? food.unit.plural : food.unit.name}`;
}

/** Redondea a piezas enteras o a múltiplos de 5/10 g. */
export function roundPortion(food, grams) {
  const { grams: unitGrams, name } = food.unit;
  if (COUNTABLE_UNITS.has(name) && unitGrams <= 60) {
    return Math.max(unitGrams, Math.round(grams / unitGrams) * unitGrams);
  }
  return grams < 50 ? Math.max(5, Math.round(grams / 5) * 5) : Math.round(grams / 10) * 10;
}

/** Máximo razonable de un alimento en una sola comida. */
export function maxPortion(food) {
  if (food.id in MAX_GRAMS) return MAX_GRAMS[food.id];
  const g = food.unit.grams;
  switch (food.role) {
    case 'carb': return Math.min(400, g * (g <= 40 ? 6 : 3));
    case 'protein': return g <= 60 ? g * 4 : g * 2.5;
    case 'fat': return 40;
    default: return g;
  }
}

/** Cantidad para la lista del súper: "1.2 kg", "850 g", "2.1 L". */
export function shoppingAmount(food, grams) {
  if (grams >= 1000) return `${formatNumber(grams / 1000, 1)} ${food.liquid ? 'L' : 'kg'}`;
  return `${formatNumber(grams)} ${massUnit(food)}`;
}
