/**
 * PlatoFit — punto de entrada.
 * Crea el estado, monta las vistas y vuelve a pintar cuando cambian el estado o la ruta.
 */
import { createStore } from './core/store.js';
import { startRouter, currentRoute } from './core/router.js';
import { $$ } from './core/dom.js';
import { calcTargets } from './services/nutrition.js';
import { missingRoles } from './services/planner.js';
import { FoodModal } from './components/food-modal.js';
import { showToast } from './components/toast.js';
import * as header from './views/header.js';
import * as profileView from './views/profile-view.js';
import * as foodsView from './views/foods-view.js';
import * as menuView from './views/menu-view.js';
import * as runningView from './views/running-view.js';

const store = createStore();
const modal = new FoodModal(document.getElementById('food-dialog'), store);

const app = {
  store,
  openFood: (id) => modal.open(id),
  toast: showToast,
};

const views = [header, profileView, foodsView, menuView, runningView];
views.forEach((view) => view.mount(app));

function render() {
  const state = store.getState();
  const ctx = {
    state,
    route: currentRoute(),
    targets: calcTargets(state),
    missing: missingRoles(state.pantry),
  };
  views.forEach((view) => view.render(ctx));
  modal.refresh();
}

store.subscribe(render);

startRouter((route) => {
  for (const section of $$('[data-view]')) section.hidden = section.dataset.view !== route;
  window.scrollTo({ top: 0 });
  render();
});

document.documentElement.classList.add('is-ready');
