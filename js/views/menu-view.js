/** Paso 3: menú del día, totales y lista del súper. */
import { $, escapeHtml, formatNumber, icon, preserveFocus } from '../core/dom.js';
import { DAYS } from '../data/meal-plan.js';
import { MACROS } from '../data/config.js';
import { REQUIRED_ROLES } from '../data/foods.js';
import { generateWeek, shoppingList, swapKey } from '../services/planner.js';
import { householdLabel, massUnit, shoppingAmount } from '../services/portions.js';
import { foodImage } from '../components/food-image.js';
import { progressRing } from '../components/macro-plate.js';
import { copyToClipboard } from '../components/toast.js';

let root;
let app;
let clipboard = { day: '', shopping: '' };

export function mount(ctx) {
  app = ctx;
  root = $('#view-menu');

  root.addEventListener('click', (e) => {
    const day = e.target.closest('[data-day]');
    if (day) return app.store.update({ day: Number(day.dataset.day) });

    const swap = e.target.closest('[data-swap]');
    if (swap) {
      const key = swap.dataset.swap;
      return app.store.update(({ swaps }) => ({ swaps: { ...swaps, [key]: (swaps[key] || 0) + 1 } }));
    }

    const food = e.target.closest('[data-food]');
    if (food) return app.openFood(food.dataset.food);

    if (e.target.closest('#regenerate')) {
      app.store.update(({ seed }) => ({ seed: seed + 1, swaps: {} }));
      app.toast('Nuevas opciones generadas');
      return;
    }
    if (e.target.closest('#copy-day')) return copyToClipboard(clipboard.day, 'Menú del día copiado');
    if (e.target.closest('#copy-shopping')) return copyToClipboard(clipboard.shopping, 'Lista del súper copiada');
  });
}

export function render({ state, targets, route, missing }) {
  if (route !== 'menu') return;
  const day = state.day;
  const week = generateWeek(targets, state);
  const meals = week[day];

  $('#menu-sub', root).textContent = missing.length
    ? `Para un menú completo, en el paso 2 elige también ${missing.map((r) => REQUIRED_ROLES[r]).join(', ')}.`
    : `Hecho con tus ${state.pantry.length} alimentos. Toca “Cambiar” si algo no se te antoja.`;

  $('#day-tabs', root).innerHTML = DAYS
    .map((d, i) => `<button type="button" role="tab" data-day="${i}" aria-selected="${i === day}" aria-label="${d.long}">${d.short}</button>`)
    .join('');

  preserveFocus(root, () => {
    $('#meals', root).innerHTML = meals.map((meal) => mealCard(meal, day)).join('');
  }, ['data-swap', 'data-food']);

  renderSummary(meals, targets, DAYS[day].long);
  const list = shoppingList(week);
  renderShopping(list);

  clipboard.day = [`Menú del ${DAYS[day].long} (${formatNumber(targets.kcal)} kcal)`]
    .concat(meals.map((m) => [`\n${m.time} ${m.name}`]
      .concat(m.items.map(({ food, grams }) => `- ${food.name}: ${householdLabel(food, grams)} (${formatNumber(grams)} ${massUnit(food)})`))
      .concat(m.tip ? [`  ${m.tip}`] : [])
      .join('\n')))
    .join('\n');
  clipboard.shopping = ['Lista del súper PlatoFit (7 días)']
    .concat(list.map(({ food, grams }) => `- ${food.name}: ${shoppingAmount(food, grams)}`))
    .join('\n');
}

function mealCard(meal, day) {
  const t = meal.totals;
  const items = meal.items.length
    ? `<ul class="meal__items">${meal.items.map(({ food, grams, role }) => `
        <li class="meal-item">
          <button type="button" class="meal-item__img" data-food="${food.id}" aria-label="Ver ficha de ${escapeHtml(food.name)}">${foodImage(food)}</button>
          <div class="meal-item__name">${escapeHtml(food.name)}<small>${formatNumber((food.kcal * grams) / 100)} kcal</small></div>
          <div class="meal-item__qty"><strong>${householdLabel(food, grams)}</strong><small>${formatNumber(grams)} ${massUnit(food)}</small></div>
          ${meal.options[role] > 1
            ? `<button type="button" class="btn btn--secondary btn--sm meal-item__swap" data-swap="${swapKey(day, meal.index, role)}" aria-label="Cambiar ${escapeHtml(food.name)}">${icon('swap')}<span class="meal-item__swap-label">Cambiar</span></button>`
            : '<span></span>'}
        </li>`).join('')}</ul>`
    : `<p class="meal__empty">Elige más alimentos en el paso 2 para llenar esta comida.</p>`;

  return `
    <li class="meal">
      <time class="meal__time">${meal.time}</time>
      <article class="meal__card">
        <header class="meal__head">
          <h3>${escapeHtml(meal.name)}</h3>
          <span class="meal__time-inline">${meal.time}</span>
          <span class="meal__stats"><b>${formatNumber(t.kcal)} kcal</b> · P ${formatNumber(t.protein)} · C ${formatNumber(t.carbs)} · G ${formatNumber(t.fat)}</span>
        </header>
        ${items}
        ${meal.tip ? `<p class="meal__tip">${icon('chef')}<span><b>Cómo prepararlo:</b> ${escapeHtml(meal.tip)}</span></p>` : ''}
      </article>
    </li>`;
}

function renderSummary(meals, targets, dayName) {
  const total = meals.flatMap((m) => m.items).reduce((acc, { food, grams }) => {
    const k = grams / 100;
    acc.kcal += food.kcal * k;
    acc.protein += food.protein * k;
    acc.carbs += food.carbs * k;
    acc.fat += food.fat * k;
    acc.fiber += food.fiber * k;
    return acc;
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });

  const bar = (label, value, target, color) => `
    <div class="bar-row">
      <div class="bar-row__label"><span>${label}</span><span class="num">${formatNumber(value)} / ${formatNumber(target)} g</span></div>
      <div class="bar"><i style="width:${target ? Math.min((value / target) * 100, 100) : 0}%;background:${color}"></i></div>
    </div>`;

  const diff = total.kcal - targets.kcal;
  $('#day-summary', root).innerHTML = `
    <h2 class="card-title">Total del ${dayName}</h2>
    <div class="kcal-total">
      ${progressRing(total.kcal, targets.kcal)}
      <div>
        <p class="kcal-total__value"><span class="num">${formatNumber(total.kcal)}</span> <small>kcal</small></p>
        <p class="muted small">Meta ${formatNumber(targets.kcal)} kcal · ${diff >= 0 ? '+' : '−'}${formatNumber(Math.abs(diff))}</p>
      </div>
    </div>
    ${MACROS.map((m) => bar(m.label, total[m.key], targets[m.key], m.color)).join('')}
    ${bar('Fibra', total.fiber, targets.fiber, 'var(--c-fiber)')}
    <p class="muted small">Las porciones se redondean a piezas y tazas, por eso puede variar un poco.</p>
    <button type="button" class="btn btn--secondary btn--sm" id="copy-day">${icon('copy')}Copiar menú del día</button>`;
}

function renderShopping(list) {
  $('#shopping', root).innerHTML = `
    <h2 class="card-title">${icon('cart')}Lista del súper <small class="muted">7 días</small></h2>
    <ul class="shopping-list">${list.map(({ food, grams }) => `
      <li>${foodImage(food)}<span>${escapeHtml(food.name)}</span><b class="num">${shoppingAmount(food, grams)}</b></li>`).join('')}
    </ul>
    <button type="button" class="btn btn--secondary btn--sm" id="copy-shopping">${icon('copy')}Copiar lista</button>`;
}
