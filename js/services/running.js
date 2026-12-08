/** Guías de nutrición para correr (ACSM / COI). */
import { FOODS, getFood } from '../data/foods.js';
import { formatNumber, toPositive } from '../core/dom.js';
import { sumNutrients } from './nutrition.js';

/** Carbohidratos durante la carrera según su duración. */
export function duringRun(minutes) {
  if (minutes < 45) return { value: 'Solo agua', detail: 'En menos de 45 min no necesitas carbos durante.' };
  if (minutes < 75) return { value: '0–30 g/h', detail: 'Un poco de bebida deportiva, o solo enjuagarte la boca con ella, basta.' };
  if (minutes < 150) return { value: '30–60 g/h', detail: 'Por ejemplo: 1 plátano o 1 taza de uvas cada 40 min.' };
  return { value: '60–90 g/h', detail: 'Mezcla glucosa y fructosa (como miel o azúcar) y practícalo antes para que tu estómago lo tolere.' };
}

/** Pérdida de sudor y líquido a reponer (150 % de lo perdido). */
export function hydration({ before, after, fluid, duration }) {
  const pre = Number(before), post = Number(after);
  if (!(pre > 0 && post > 0)) {
    return { value: '—', detail: 'Pon tu peso antes y después para calcularlo.' };
  }
  const loss = pre - post;
  const sweat = loss + (Number(fluid) || 0) / 1000;
  const pct = (loss / pre) * 100;
  const hours = (toPositive(duration, 60)) / 60;
  let detail = `Sudaste unos ${formatNumber(sweat, 1)} L (${formatNumber(sweat / hours, 1)} L por hora) y perdiste ${formatNumber(pct, 1)} % de tu peso.`;
  if (pct > 2) detail += ' Más de 2 % baja tu rendimiento: toma más líquido mientras corres.';
  return { value: `${formatNumber(Math.max(loss * 1.5, 0), 1)} L`, detail };
}

/** Tarjetas de guía para el corredor. */
export function runningGuide({ weight, runLevel, run }) {
  const w = toPositive(weight, 70);
  const level = toPositive(runLevel, 6.5);
  const during = duringRun(Number(run.duration) || 0);
  const water = hydration(run);
  return [
    { icon: 'bolt', tone: 'carbs', title: 'Carbos al día', value: `${formatNumber(level * w)} g`, detail: `${level} g por kg según los km que corres. Antes de una carrera de más de 90 min: 10–12 g/kg los 2 días previos.` },
    { icon: 'clock', tone: 'carbs', title: '1 hora antes', value: `${formatNumber(w)} g de carbos`, detail: `Algo ligero y con poca fibra. Si comes 3–4 h antes: ${formatNumber(3 * w)}–${formatNumber(4 * w)} g.` },
    { icon: 'run', tone: 'protein', title: 'Durante', value: during.value, detail: during.detail },
    { icon: 'plate', tone: 'fat', title: 'Al terminar', value: `${formatNumber(1.1 * w)} g carbos + ${formatNumber(0.3 * w)} g proteína`, detail: 'En la primera hora. Si vuelves a entrenar en menos de 24 h, repite los carbos cada hora hasta 4 h.' },
    { icon: 'drop', tone: 'water', title: 'Líquido a reponer', value: water.value, detail: `${water.detail} Repón el 150 % de lo perdido, con algo de sal.` },
  ];
}

/** Porciones de alimentos que dan `carbs` g de carbohidrato, ordenadas por menor fibra. */
export function carbPortions(carbs = 30, limit = 12) {
  return FOODS
    .filter((f) => f.carbs >= 7 && f.tags.includes('run') && f.role !== 'veg' && f.role !== 'legume')
    .map((food) => {
      const grams = carbs / (food.carbs / 100);
      const k = grams / 100;
      const fiber = food.fiber * k;
      return {
        food, grams, fiber,
        fructose: food.fructose * k,
        timing: fiber < 1.5 ? 'Antes o durante' : fiber < 4 ? '2–3 h antes' : 'Comida normal',
      };
    })
    .sort((a, b) => a.fiber - b.fiber)
    .slice(0, limit);
}

const RECOVERY_COMBOS = [
  { name: 'Licuado', items: [['leche', 400], ['platano', 120], ['avena', 30]] },
  { name: 'Arroz con pollo', items: [['arroz', 250], ['pollo', 120], ['naranja', 150]] },
  { name: 'Yogur con avena', items: [['yogur', 170], ['avena', 50], ['miel', 21]] },
  { name: 'Sándwich de atún', items: [['pan', 90], ['atun', 100], ['mango', 200]] },
];

export function recoveryOptions() {
  return RECOVERY_COMBOS.map(({ name, items }) => {
    const resolved = items.map(([id, grams]) => ({ food: getFood(id), grams }));
    return { name, items: resolved, totals: sumNutrients(resolved) };
  });
}
