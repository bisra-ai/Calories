/**
 * Generador de menús.
 * Para cada comida elige alimentos de la despensa del usuario y resuelve los gramos de
 * carbohidrato, proteína y grasa para acercarse a la meta de macros de esa comida.
 */
import { FOODS, getFood, REQUIRED_ROLES } from '../data/foods.js';
import { mealTemplates, DAYS, ROLE_ORDER } from '../data/meal-plan.js';
import { seededRandom, clamp, joinList } from '../core/dom.js';
import { sumNutrients } from './nutrition.js';
import { roundPortion, maxPortion } from './portions.js';

/** Rol → macro que ese alimento ajusta. El orden importa para la convergencia. */
const SOLVED_ROLES = { carb: 'carbs', protein: 'protein', fat: 'fat' };
const FIXED_GRAMS = { veg: 150, legume: 90 };
const SOLVER_ITERATIONS = 6;

export const swapKey = (day, mealIndex, role) => `${day}|${mealIndex}|${role}`;

/** Roles obligatorios que no hay en la despensa. */
export function missingRoles(pantry) {
  const set = new Set(pantry);
  return Object.keys(REQUIRED_ROLES).filter((role) => !FOODS.some((f) => f.role === role && set.has(f.id)));
}

function cookingTip(picked, items, day, mealIndex) {
  const main = picked.protein || picked.carb;
  if (!main) return '';
  let tip = main.recipes[(day + mealIndex) % main.recipes.length];
  const inMeal = new Set(items.map((i) => i.food));
  const sides = [picked.carb, picked.legume, picked.veg]
    .filter((f) => f && f !== main && inMeal.has(f))
    .map((f) => f.name.replace(/ \(.*\)/, '').toLowerCase());
  if (sides.length) tip += ` Sirve con ${joinList(sides)}.`;
  return tip;
}

/**
 * @param {number} day índice 0–6
 * @param {ReturnType<import('./nutrition.js').calcTargets>} targets
 * @param {{pantry:string[],seed:number,swaps:Record<string,number>,sport:string}} state
 */
export function generateDay(day, targets, state) {
  const pantry = new Set(state.pantry);
  const rng = seededRandom(1 + day * 7919 + state.seed * 104729);
  const used = new Set();

  const candidates = (role, preferred) => {
    let list = FOODS.filter((f) => pantry.has(f.id) && f.role === role);
    if (preferred) {
      const pref = list.filter((f) => preferred.includes(f.id));
      if (pref.length) list = pref;
    }
    const fresh = list.filter((f) => !used.has(f.id));
    return fresh.length ? fresh : list;
  };

  return mealTemplates(state.sport).map((meal, mealIndex) => {
    const target = {
      protein: targets.protein * meal.share,
      carbs: targets.carbs * meal.share,
      fat: targets.fat * meal.share,
    };

    // 1. Elegir un alimento por rol (determinista por día + semilla + cambios del usuario)
    const picked = {};
    const options = {};
    for (const { role, preferred } of meal.slots) {
      const list = candidates(role, preferred);
      if (!list.length) continue;
      const base = Math.floor(rng() * list.length);
      const offset = state.swaps[swapKey(day, mealIndex, role)] || 0;
      picked[role] = list[(base + offset) % list.length];
      options[role] = list.length;
      used.add(picked[role].id);
    }

    // 2. Porciones fijas (verdura, leguminosa, fruta)
    const fixed = [];
    for (const role of ['veg', 'legume']) {
      if (picked[role]) fixed.push({ food: picked[role], grams: FIXED_GRAMS[role], role });
    }
    if (picked.fruit) {
      const f = picked.fruit;
      fixed.push({ food: f, grams: clamp(f.unit.grams, 100, 200), role: 'fruit' });
    }

    // 3. Resolver gramos de carbo, proteína y grasa (Gauss-Seidel con topes)
    const variables = Object.keys(SOLVED_ROLES)
      .filter((role) => picked[role])
      .map((role) => ({ food: picked[role], grams: 0, role }));
    for (let i = 0; i < SOLVER_ITERATIONS; i++) {
      for (const v of variables) {
        const key = SOLVED_ROLES[v.role];
        const perGram = v.food[key] / 100;
        if (perGram <= 0) continue;
        const others = sumNutrients([...fixed, ...variables.filter((x) => x !== v)]);
        v.grams = clamp((target[key] - others[key]) / perGram, 0, maxPortion(v.food));
      }
    }

    // 4. Redondear a medidas caseras y descartar porciones insignificantes
    const items = [...fixed];
    for (const v of variables) {
      const minimum = v.food.unit.grams <= 30 ? v.food.unit.grams * 0.5 : 20;
      if (v.grams >= minimum) items.push({ ...v, grams: roundPortion(v.food, v.grams) });
    }
    items.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);

    return {
      ...meal,
      index: mealIndex,
      items,
      options,
      tip: cookingTip(picked, items, day, mealIndex),
      totals: sumNutrients(items),
    };
  });
}

export const generateWeek = (targets, state) => DAYS.map((_, day) => generateDay(day, targets, state));

/** Suma de gramos por alimento para toda la semana. */
export function shoppingList(week) {
  const grams = new Map();
  for (const meals of week) {
    for (const meal of meals) {
      for (const { food, grams: g } of meal.items) grams.set(food.id, (grams.get(food.id) || 0) + g);
    }
  }
  return [...grams.entries()]
    .map(([id, g]) => ({ food: getFood(id), grams: g }))
    .sort((a, b) => a.food.sprite - b.food.sprite);
}
