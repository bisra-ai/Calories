/** Barra superior: meta diaria y estado de los pasos. */
import { $, $$, formatNumber, icon } from '../core/dom.js';
import { MACROS } from '../data/config.js';
import { ROUTES } from '../core/router.js';

let summary;

export function mount() {
  summary = $('#goal-summary');
  for (const num of $$('.stepper__num')) num.dataset.html = num.innerHTML;
  // Mantiene --header-h al día para los elementos pegajosos bajo la barra.
  const header = $('.appbar');
  const sync = () => document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
  const headerObserver = new ResizeObserver(sync);
  headerObserver.observe(header);
}

export function render({ targets, route, missing }) {
  summary.innerHTML =
    `<div class="goal-chip goal-chip--kcal"><dt>Meta</dt><dd>${formatNumber(targets.kcal)} kcal</dd></div>` +
    MACROS.map((m) => `<div class="goal-chip"><dt><span class="dot" style="background:${m.color}"></span>${m.short}</dt><dd>${formatNumber(targets[m.key])} g</dd></div>`).join('');

  const done = { datos: true, alimentos: missing.length === 0 };
  for (const link of $$('.stepper__item')) {
    const id = link.dataset.route;
    const isCurrent = id === route;
    link.toggleAttribute('aria-current', false);
    if (isCurrent) link.setAttribute('aria-current', 'page');
    link.classList.toggle('is-done', Boolean(done[id]) && !isCurrent);
    const num = $('.stepper__num', link);
    if (num) num.innerHTML = done[id] && !isCurrent ? icon('check') : num.dataset.html;
  }
  const title = ROUTES.find((r) => r.id === route)?.title;
  document.title = title ? `${title} · PlatoFit` : 'PlatoFit';
}
