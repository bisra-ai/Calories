/** Estructura de las comidas del día y alimentos preferidos por momento. */

const PREFERRED = {
  breakfastProtein: ['huevo', 'claras', 'yogur', 'panela', 'whey', 'leche'],
  breakfastCarb: ['avena', 'pan', 'tortilla', 'camote'],
  snackProtein: ['yogur', 'leche', 'whey', 'panela', 'huevo', 'atun'],
  mainProtein: ['pollo', 'res', 'molida', 'cerdo', 'atun', 'tilapia', 'camaron', 'huevo'],
  mainCarb: ['arroz', 'tortilla', 'papa', 'camote', 'pasta', 'elote'],
  preWorkoutCarb: ['pan', 'avena', 'tortilla', 'arroz', 'camote'],
  preWorkoutFruit: ['platano', 'manzana', 'mango', 'pina', 'uvas', 'pera', 'naranja'],
};

/**
 * @param {'gym'|'run'} sport
 * @returns {{name:string,time:string,share:number,slots:{role:string,preferred?:string[]}[]}[]}
 * `share` es la fracción de los macros del día que cubre la comida (suman 1).
 */
export function mealTemplates(sport) {
  return [
    {
      name: 'Desayuno', time: '7:30', share: 0.25,
      slots: [
        { role: 'protein', preferred: PREFERRED.breakfastProtein },
        { role: 'carb', preferred: PREFERRED.breakfastCarb },
        { role: 'fruit' },
        { role: 'fat' },
      ],
    },
    {
      name: 'Colación', time: '11:00', share: 0.1,
      slots: [{ role: 'protein', preferred: PREFERRED.snackProtein }, { role: 'fruit' }],
    },
    {
      name: 'Comida', time: '14:30', share: 0.3,
      slots: [
        { role: 'protein', preferred: PREFERRED.mainProtein },
        { role: 'carb', preferred: PREFERRED.mainCarb },
        { role: 'legume' },
        { role: 'veg' },
        { role: 'fat' },
      ],
    },
    {
      name: sport === 'gym' ? 'Antes de entrenar' : 'Antes de correr', time: '17:30', share: 0.12,
      slots: [
        { role: 'carb', preferred: PREFERRED.preWorkoutCarb },
        { role: 'fruit', preferred: PREFERRED.preWorkoutFruit },
        { role: 'protein', preferred: PREFERRED.snackProtein },
      ],
    },
    {
      name: 'Cena', time: '21:00', share: 0.23,
      slots: [
        { role: 'protein', preferred: PREFERRED.mainProtein },
        { role: 'carb', preferred: PREFERRED.mainCarb },
        { role: 'veg' },
        { role: 'fat' },
      ],
    },
  ];
}

export const DAYS = [
  { short: 'Lun', long: 'lunes' },
  { short: 'Mar', long: 'martes' },
  { short: 'Mié', long: 'miércoles' },
  { short: 'Jue', long: 'jueves' },
  { short: 'Vie', long: 'viernes' },
  { short: 'Sáb', long: 'sábado' },
  { short: 'Dom', long: 'domingo' },
];

/** Orden en que se listan los alimentos dentro de una comida. */
export const ROLE_ORDER = { protein: 0, carb: 1, legume: 2, veg: 3, fruit: 4, fat: 5, extra: 6 };
