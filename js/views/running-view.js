/** Sección Running: guía antes, durante y después de correr. */
import { $, $$, escapeHtml, formatNumber, icon } from '../core/dom.js';
import { runningGuide, carbPortions, recoveryOptions } from '../services/running.js';
import { householdLabel, massUnit } from '../services/portions.js';
import { foodImage } from '../components/food-image.js';

let root;

export function mount(app) {
  root = $('#view-running');
  const { run, weight } = app.store.getState();
  for (const input of $$('[data-run]', root)) {
    input.value = run[input.dataset.run];
    input.addEventListener('input', () => {
      app.store.update(({ run: r }) => ({ run: { ...r, [input.dataset.run]: input.value } }));
    });
  }
  $('#run-form', root).addEventListener('submit', (e) => e.preventDefault());
  $('#run-before', root).placeholder = weight;
  $('#run-after', root).placeholder = (Number(weight) - 0.9).toFixed(1);
}

export function render({ state, targets }) {
  const w = targets.weight;

  $('#run-cards', root).innerHTML = runningGuide(state)
    .map((c) => `
      <article class="card run-card run-card--${c.tone}">
        <span class="run-card__icon">${icon(c.icon)}</span>
        <h3>${escapeHtml(c.title)}</h3>
        <p class="run-card__value">${escapeHtml(c.value)}</p>
        <p class="run-card__detail">${escapeHtml(c.detail)}</p>
      </article>`)
    .join('');

  $('#carb-table', root).innerHTML = `
    <thead><tr><th scope="col">Alimento</th><th scope="col">Porción</th><th scope="col">Fructosa</th><th scope="col">Fibra</th><th scope="col">Cuándo</th></tr></thead>
    <tbody>${carbPortions().map(({ food, grams, fiber, fructose, timing }) => `
      <tr>
        <td><span class="food-cell">${foodImage(food)}${escapeHtml(food.name)}</span></td>
        <td><b class="nowrap">${householdLabel(food, grams)}</b><small class="cell-sub">${formatNumber(grams)} ${massUnit(food)}</small></td>
        <td class="nowrap">${formatNumber(fructose, 1)} g</td>
        <td class="nowrap">${formatNumber(fiber, 1)} g</td>
        <td><span class="badge ${fiber < 1.5 ? 'badge--ok' : fiber < 4 ? 'badge--mid' : ''}">${timing}</span></td>
      </tr>`).join('')}
    </tbody>`;

  $('#recovery-sub', root).textContent =
    `Tu meta en la primera hora: unos ${formatNumber(1.1 * w)} g de carbos y ${formatNumber(0.3 * w)} g de proteína.`;

  $('#recovery-table', root).innerHTML = `
    <thead><tr><th scope="col">Opción</th><th scope="col">Carbos</th><th scope="col">Proteína</th><th scope="col">kcal</th></tr></thead>
    <tbody>${recoveryOptions().map(({ name, items, totals }) => `
      <tr>
        <td><span class="food-cell">${foodImage(items[0].food)}<span><b>${escapeHtml(name)}</b><small class="cell-sub">${items.map(({ food, grams }) => `${escapeHtml(food.name.toLowerCase())} ${grams} ${massUnit(food)}`).join(' + ')}</small></span></span></td>
        <td class="nowrap">${formatNumber(totals.carbs)} g</td>
        <td class="nowrap">${formatNumber(totals.protein)} g</td>
        <td class="nowrap">${formatNumber(totals.kcal)}</td>
      </tr>`).join('')}
    </tbody>`;
}
