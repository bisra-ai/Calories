/** Paso 2: elegir los alimentos que la persona consigue. */
import { $, $$, escapeHtml, formatNumber, icon, normalizeText, preserveFocus } from '../core/dom.js';
import { FOODS, CATEGORIES, PRESETS, REQUIRED_ROLES } from '../data/foods.js';
import { foodImage, macroSplit } from '../components/food-image.js';

let root;
let grid;
let dock;
let app;

export function mount(ctx) {
  app = ctx;
  root = $('#view-alimentos');
  grid = $('#food-grid', root);
  dock = $('#dock');

  $('#presets', root).innerHTML = Object.entries(PRESETS)
    .map(([key, p]) => `<button type="button" class="pill" data-preset="${key}">${escapeHtml(p.label)}</button>`)
    .join('');

  root.addEventListener('click', (e) => {
    const info = e.target.closest('[data-info]');
    if (info) return app.openFood(info.dataset.info);

    const toggle = e.target.closest('[data-toggle]');
    if (toggle) return setPantry((p) => (p.includes(toggle.dataset.toggle) ? p.filter((x) => x !== toggle.dataset.toggle) : [...p, toggle.dataset.toggle]));

    const preset = e.target.closest('[data-preset]');
    if (preset) return setPantry(() => [...PRESETS[preset.dataset.preset].ids]);

    const bulk = e.target.closest('[data-category-toggle]');
    if (bulk) {
      const ids = FOODS.filter((f) => f.category === bulk.dataset.categoryToggle).map((f) => f.id);
      const allIn = ids.every((id) => app.store.getState().pantry.includes(id));
      return setPantry((p) => (allIn ? p.filter((id) => !ids.includes(id)) : [...new Set([...p, ...ids])]));
    }
  });

  $('#food-search', root).addEventListener('input', () => render(lastCtx));
}

function setPantry(fn) {
  app.store.update(({ pantry }) => ({ pantry: fn(pantry), swaps: {} }));
}

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

let lastCtx;
export function render(ctx) {
  lastCtx = ctx;
  const { state, route, missing } = ctx;
  const pantry = new Set(state.pantry);
  const query = normalizeText($('#food-search', root).value.trim());

  for (const btn of $$('[data-preset]', root)) {
    btn.setAttribute('aria-pressed', String(sameSet(PRESETS[btn.dataset.preset].ids, state.pantry)));
  }

  preserveFocus(root, () => {
    const html = CATEGORIES.map((category) => {
      const foods = FOODS.filter((f) => f.category === category && (!query || normalizeText(f.name).includes(query)));
      if (!foods.length) return '';
      const total = FOODS.filter((f) => f.category === category);
      const chosen = total.filter((f) => pantry.has(f.id)).length;
      const allIn = chosen === total.length;
      return `
        <section class="food-section" aria-labelledby="cat-${normalizeText(category).replace(/\W+/g, '-')}">
          <header class="food-section__head">
            <h2 id="cat-${normalizeText(category).replace(/\W+/g, '-')}">${escapeHtml(category)}</h2>
            <span class="food-section__count">${chosen} de ${total.length}</span>
            ${query ? '' : `<button type="button" class="btn btn--ghost btn--sm" data-category-toggle="${escapeHtml(category)}">${allIn ? 'Quitar todos' : 'Marcar todos'}</button>`}
          </header>
          <div class="food-grid">${foods.map((f) => tile(f, pantry.has(f.id))).join('')}</div>
        </section>`;
    }).join('');
    grid.innerHTML = html || `<div class="empty-state">${icon('search')}<p>No hay alimentos que coincidan con “${escapeHtml($('#food-search', root).value)}”.</p></div>`;
  }, ['data-toggle', 'data-info', 'data-category-toggle']);

  renderDock(route, state.pantry.length, missing);
}

function tile(f, selected) {
  return `
    <div class="food-tile">
      <button type="button" class="food-tile__select" data-toggle="${f.id}" aria-pressed="${selected}">
        <span class="food-tile__check">${icon('check')}</span>
        <span class="food-tile__art">${foodImage(f)}</span>
        <span class="food-tile__name">${escapeHtml(f.name)}</span>
        <span class="food-tile__meta">1 ${escapeHtml(f.unit.name)} · ${formatNumber((f.kcal * f.unit.grams) / 100)} kcal</span>
        ${macroSplit(f, 'food-tile__macros')}
      </button>
      <button type="button" class="food-tile__info" data-info="${f.id}" aria-label="Ver ficha de ${escapeHtml(f.name)}">${icon('info')}</button>
    </div>`;
}

function renderDock(route, count, missing) {
  dock.hidden = route !== 'alimentos';
  if (dock.hidden) return;
  const status = missing.length
    ? `<span class="dock__missing">${icon('alert')}Falta ${missing.map((r) => REQUIRED_ROLES[r]).join(', ')}</span>`
    : `<span class="dock__ok">${icon('check')}Listo para armar tu menú</span>`;
  $('#dock-content').innerHTML = `
    <p class="dock__status"><strong>${count}</strong> alimentos elegidos ${status}</p>
    <a class="btn btn--primary" href="#menu">Ver mi menú ${icon('arrow-right')}</a>`;
}
