/**
 * Cálculo de gasto energético y reparto de macronutrientes.
 *  - Metabolismo basal: Mifflin-St Jeor, o Katch-McArdle si se conoce el % de grasa.
 *  - Proteína 1.6–2.2 g/kg (ISSN); carbohidratos para corredores según volumen (ACSM/COI).
 */
import { KCAL_FLOOR, FIBER_PER_1000_KCAL, KCAL_PER_KG_BODY_FAT, WATER_L_PER_KG, MACROS } from '../data/config.js';
import { formatNumber, toPositive } from '../core/dom.js';

/**
 * @param {object} s estado de la app
 * @returns {{bmr:number,tdee:number,kcal:number,protein:number,carbs:number,fat:number,fiber:number,
 *   weeklyChange:number,formula:string,warnings:string[],weight:number,waterL:number,proteinPerMeal:number}}
 */
export function calcTargets(s) {
  const weight = toPositive(s.weight, 70);
  const height = toPositive(s.height, 170);
  const age = toPositive(s.age, 25);
  const bodyFat = Number(s.bodyFat);
  const goal = Number(s.goal) || 0;
  const activity = toPositive(s.activity, 1.55);
  const male = s.sex !== 'female';
  const useKatch = bodyFat > 3 && bodyFat < 60;

  const bmr = useKatch
    ? 370 + 21.6 * weight * (1 - bodyFat / 100)
    : 10 * weight + 6.25 * height - 5 * age + (male ? 5 : -161);
  const tdee = bmr * activity;
  const warnings = [];

  let kcal = Math.round((tdee * (1 + goal)) / 10) * 10;
  const floor = male ? KCAL_FLOOR.male : KCAL_FLOOR.female;
  if (kcal < floor) {
    kcal = floor;
    warnings.push(`Se ajustó al mínimo recomendado sin supervisión (${formatNumber(floor)} kcal).`);
  }

  let protein, carbs, fat;
  if (s.sport === 'gym') {
    protein = (goal < 0 ? 2.2 : 1.8) * weight;
    fat = (goal < 0 ? 0.7 : 0.9) * weight;
    carbs = (kcal - protein * 4 - fat * 9) / 4;
    if (carbs < 80) {
      fat = 0.6 * weight;
      carbs = (kcal - protein * 4 - fat * 9) / 4;
    }
  } else {
    protein = (goal < 0 ? 1.8 : 1.6) * weight;
    carbs = toPositive(s.runLevel, 6.5) * weight;
    fat = (kcal - protein * 4 - carbs * 4) / 9;
    if (fat < 0.6 * weight) {
      fat = 0.6 * weight;
      carbs = (kcal - protein * 4 - fat * 9) / 4;
      warnings.push('Con este déficit tus carbos quedan bajos para lo que corres; considera un déficit más pequeño.');
    }
  }
  carbs = Math.max(carbs, 0);

  if (age < 18 && goal < 0) warnings.push('Eres menor de 18 años: no hagas déficit sin un profesional.');
  if (goal <= -0.25) warnings.push('Déficit agresivo: úsalo pocas semanas y vigila tu energía, sueño y fuerza.');

  return {
    bmr, tdee, kcal, protein, carbs, fat,
    fiber: Math.round((kcal / 1000) * FIBER_PER_1000_KCAL),
    weeklyChange: ((kcal - tdee) * 7) / KCAL_PER_KG_BODY_FAT,
    formula: useKatch ? 'Katch-McArdle' : 'Mifflin-St Jeor',
    warnings, weight,
    waterL: weight * WATER_L_PER_KG,
    proteinPerMeal: Math.round(0.4 * weight),
  };
}

/** % de grasa corporal con el método de la Marina de EE. UU. Devuelve null si las medidas no son válidas. */
export function navyBodyFat({ sex, height, neck, waist, hip }) {
  const h = Number(height), n = Number(neck), w = Number(waist), hp = Number(hip);
  let bf = null;
  if (sex === 'female') {
    if (n > 0 && hp > 0 && w + hp > n) {
      bf = 495 / (1.29579 - 0.35004 * Math.log10(w + hp - n) + 0.221 * Math.log10(h)) - 450;
    }
  } else if (n > 0 && w > n) {
    bf = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
  }
  return bf > 3 && bf < 60 ? bf : null;
}

/** Suma nutrientes de una lista de {food, grams}. */
export function sumNutrients(items) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  for (const { food, grams } of items) {
    const k = grams / 100;
    total.kcal += food.kcal * k;
    total.protein += food.protein * k;
    total.carbs += food.carbs * k;
    total.fat += food.fat * k;
    total.fiber += food.fiber * k;
  }
  return total;
}

/** Porcentaje de calorías que aporta cada macro (proteína, carbos, grasa). */
export function macroShares(source) {
  const kcal = MACROS.map((m) => (source[m.key] || 0) * m.kcalPerGram);
  const total = kcal.reduce((a, b) => a + b, 0) || 1;
  return MACROS.map((m, i) => ({ ...m, share: (kcal[i] / total) * 100 }));
}
