/** Opciones de formulario y constantes de cálculo. */

export const SPORTS = [
  { value: 'gym', label: 'Pesas (gym)' },
  { value: 'run', label: 'Running' },
];

export const SEXES = [
  { value: 'male', label: 'Hombre' },
  { value: 'female', label: 'Mujer' },
];

export const ACTIVITY_LEVELS = [
  { value: '1.2', label: 'Casi nada (oficina, sin ejercicio)' },
  { value: '1.375', label: 'Entreno 1–3 días por semana' },
  { value: '1.55', label: 'Entreno 3–5 días por semana' },
  { value: '1.725', label: 'Entreno 6–7 días por semana' },
  { value: '1.9', label: 'Doble sesión o trabajo físico pesado' },
];

export const GOALS = [
  { value: '-0.25', label: 'Bajar grasa rápido (−25 %)' },
  { value: '-0.2', label: 'Bajar grasa (−20 %)' },
  { value: '-0.1', label: 'Definir poco a poco (−10 %)' },
  { value: '0', label: 'Mantener mi peso' },
  { value: '0.1', label: 'Ganar músculo (+10 %)' },
];

/** Gramos de carbohidrato por kg de peso según el volumen de carrera. */
export const RUN_LEVELS = [
  { value: '5', label: 'Menos de 30 km' },
  { value: '6.5', label: '30 a 60 km' },
  { value: '8', label: '60 a 100 km' },
  { value: '10', label: 'Más de 100 km' },
];

export const MACROS = [
  { key: 'protein', label: 'Proteína', short: 'P', color: 'var(--c-protein)', kcalPerGram: 4, note: 'Construye y repara músculo' },
  { key: 'carbs', label: 'Carbohidratos', short: 'C', color: 'var(--c-carbs)', kcalPerGram: 4, note: 'Energía para entrenar' },
  { key: 'fat', label: 'Grasa', short: 'G', color: 'var(--c-fat)', kcalPerGram: 9, note: 'Hormonas y salud' },
];

export const KCAL_FLOOR = { male: 1500, female: 1200 };
export const FIBER_PER_1000_KCAL = 14;
export const KCAL_PER_KG_BODY_FAT = 7700;
export const WATER_L_PER_KG = 0.035;
