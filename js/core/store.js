/**
 * Estado de la app con persistencia en localStorage y suscriptores.
 * Los datos solo viven en el navegador de quien usa la página.
 */
import { FOOD_BY_ID, PRESETS } from '../data/foods.js';
import { DAYS } from '../data/meal-plan.js';

const STORAGE_KEY = 'platofit-v3';
const LEGACY_KEY = 'platofit-v2';

export const DEFAULT_STATE = Object.freeze({
  // Paso 1
  sport: 'gym',
  sex: 'male',
  age: '27',
  weight: '78',
  height: '176',
  bodyFat: '',
  activity: '1.55',
  goal: '-0.2',
  runLevel: '6.5',
  // Paso 2
  pantry: PRESETS.mx.ids,
  // Paso 3
  day: 0,
  seed: 0,
  swaps: {},
  // Running
  run: { duration: '90', before: '', after: '', fluid: '' },
});

/** Convierte el formato guardado por la versión anterior. */
function fromLegacy(o) {
  return {
    sport: o.prof, sex: o.sex === 'm' ? 'female' : 'male',
    age: o.age, weight: o.w, height: o.h, bodyFat: o.bf,
    activity: o.act, goal: o.goal, runLevel: o.lvl,
    pantry: o.have, day: o.day, seed: o.regen,
    run: { duration: o.rdur, before: o.pa, after: o.pd, fluid: o.liq },
  };
}

const str = (v, fallback) => (v === undefined || v === null ? fallback : String(v));

function sanitize(raw) {
  const d = DEFAULT_STATE;
  const s = raw && typeof raw === 'object' ? raw : {};
  const run = s.run && typeof s.run === 'object' ? s.run : {};
  return {
    sport: s.sport === 'run' ? 'run' : 'gym',
    sex: s.sex === 'female' ? 'female' : 'male',
    age: str(s.age, d.age),
    weight: str(s.weight, d.weight),
    height: str(s.height, d.height),
    bodyFat: str(s.bodyFat, d.bodyFat),
    activity: str(s.activity, d.activity),
    goal: str(s.goal, d.goal),
    runLevel: str(s.runLevel, d.runLevel),
    pantry: (Array.isArray(s.pantry) ? s.pantry : d.pantry).filter((id) => FOOD_BY_ID.has(id)),
    day: Number.isInteger(s.day) && s.day >= 0 && s.day < DAYS.length ? s.day : 0,
    seed: Number.isInteger(s.seed) ? s.seed : 0,
    swaps: s.swaps && typeof s.swaps === 'object' ? s.swaps : {},
    run: {
      duration: str(run.duration, d.run.duration),
      before: str(run.before, ''),
      after: str(run.after, ''),
      fluid: str(run.fluid, ''),
    },
  };
}

function load() {
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current) return sanitize(JSON.parse(current));
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) return sanitize(fromLegacy(JSON.parse(legacy)));
  } catch {
    /* almacenamiento no disponible o datos corruptos: usar valores por defecto */
  }
  return sanitize(DEFAULT_STATE);
}

function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* modo privado o cuota llena: la app sigue funcionando sin guardar */
  }
}

export function createStore() {
  let state = load();
  const listeners = new Set();

  return {
    getState: () => state,
    /** @param {object|((s:object)=>object)} patch */
    update(patch) {
      const changes = typeof patch === 'function' ? patch(state) : patch;
      state = { ...state, ...changes };
      persist(state);
      listeners.forEach((fn) => fn(state));
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
