/** Paso 1: datos personales y cálculo de calorías y macros. */
import { $, $$, escapeHtml, formatNumber, icon } from '../core/dom.js';
import { SPORTS, SEXES, ACTIVITY_LEVELS, GOALS, RUN_LEVELS, MACROS } from '../data/config.js';
import { navyBodyFat, macroShares } from '../services/nutrition.js';
import { macroPlate } from '../components/macro-plate.js';

const OPTIONS = { sport: SPORTS, sex: SEXES, activity: ACTIVITY_LEVELS, goal: GOALS, runLevel: RUN_LEVELS };
let root;
let store;

export function mount(app) {
  store = app.store;
  root = $('#view-datos');
  const state = store.getState();

  // Opciones de selects y botones segmentados desde la configuración
  for (const select of $$('select[data-field]', root)) {
    select.innerHTML = OPTIONS[select.dataset.field]
      .map((o) => `<option value="${o.value}">${escapeHtml(o.label)}</option>`)
      .join('');
  }
  for (const group of $$('[data-choice]', root)) {
    group.innerHTML = OPTIONS[group.dataset.choice]
      .map((o) => `<button type="button" data-value="${o.value}">${escapeHtml(o.label)}</button>`)
      .join('');
  }

  // Campos de texto y selects
  for (const field of $$('[data-field]', root)) {
    field.value = state[field.dataset.field];
    field.addEventListener('input', () => store.update({ [field.dataset.field]: field.value }));
  }

  // Botones segmentados
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-choice] button');
    if (btn) store.update({ [btn.closest('[data-choice]').dataset.choice]: btn.dataset.value });
  });

  $('#profile-form', root).addEventListener('submit', (e) => e.preventDefault());
  $('#navy-calc', root).addEventListener('click', applyNavy);
}

function applyNavy() {
  const s = store.getState();
  const bf = navyBodyFat({
    sex: s.sex,
    height: s.height,
    neck: $('#neck', root).value,
    waist: $('#waist', root).value,
    hip: $('#hip', root).value,
  });
  const msg = $('#navy-msg', root);
  if (bf === null) {
    msg.textContent = 'Revisa las medidas: la cintura debe ser mayor que el cuello y, en mujeres, también se necesita la cadera.';
    msg.className = 'field-msg is-error';
    return;
  }
  const value = bf.toFixed(1);
  $('#bodyFat', root).value = value;
  msg.textContent = `Tu grasa estimada es ${formatNumber(bf, 1)} %. Ya se usa en el cálculo.`;
  msg.className = 'field-msg is-ok';
  store.update({ bodyFat: value });
}

export function render({ state, targets: t }) {
  for (const group of $$('[data-choice]', root)) {
    for (const btn of $$('button', group)) {
      btn.setAttribute('aria-pressed', String(btn.dataset.value === state[group.dataset.choice]));
    }
  }
  $('#field-runLevel', root).hidden = state.sport !== 'run';
  $('#field-hip', root).hidden = state.sex !== 'female';

  $('#result-kcal', root).textContent = formatNumber(t.kcal);
  $('#result-sub', root).textContent =
    `Tu cuerpo gasta unas ${formatNumber(t.tdee)} kcal al día (basal ${formatNumber(t.bmr)} kcal, fórmula ${t.formula}).`;

  $('#macro-plate', root).innerHTML = macroPlate(macroShares(t));

  $('#macro-list', root).innerHTML =
    MACROS.map((m) => `
      <li class="macro-row">
        <span class="macro-row__dot" style="background:${m.color}"></span>
        <span class="macro-row__name">${m.label}</span>
        <span class="macro-row__value">${formatNumber(t[m.key])} g</span>
        <span class="macro-row__note">${m.note} · ${formatNumber(t[m.key] / t.weight, 1)} g por kg</span>
      </li>`).join('') +
    `<li class="macro-row">
        <span class="macro-row__dot" style="background:var(--c-fiber)"></span>
        <span class="macro-row__name">Fibra</span>
        <span class="macro-row__value">${t.fiber} g</span>
        <span class="macro-row__note">Digestión y saciedad</span>
      </li>`;

  const insights = [];
  if (Number(state.goal) !== 0) {
    insights.push(['flame', `${t.weeklyChange < 0 ? 'Bajarías' : 'Subirías'} unos ${formatNumber(Math.abs(t.weeklyChange), 1)} kg por semana`]);
  }
  insights.push(['plate', `Unos ${t.proteinPerMeal} g de proteína en cada comida`]);
  insights.push(['drop', `Agua: ${formatNumber(t.waterL, 1)} L al día + lo que sudes`]);
  $('#insights', root).innerHTML = insights
    .map(([ic, text]) => `<li class="insight">${icon(ic)}<span>${escapeHtml(text)}</span></li>`)
    .join('');

  const warn = $('#warnings', root);
  warn.hidden = t.warnings.length === 0;
  warn.innerHTML = `${icon('alert')}<div>${t.warnings.map((w) => `<p>${escapeHtml(w)}</p>`).join('')}</div>`;
}
