/** Ficha de alimento: ilustración inclinable, etiqueta nutrimental y recetas. */
import { getFood, TAG_LABELS } from '../data/foods.js';
import { $, escapeHtml, formatNumber, icon } from '../core/dom.js';
import { massUnit } from '../services/portions.js';
import { spritePosition, macroSplit } from './food-image.js';

const MAX_TILT_Y = 55;
const MAX_TILT_X = 35;

export class FoodModal {
  /**
   * @param {HTMLDialogElement} dialog
   * @param {ReturnType<import('../core/store.js').createStore>} store
   */
  constructor(dialog, store) {
    this.dialog = dialog;
    this.store = store;
    this.food = null;
    this.grams = 100;
    this.el = {
      stage: $('[data-stage]', dialog),
      image: $('[data-image]', dialog),
      category: $('[data-category]', dialog),
      name: $('[data-name]', dialog),
      tags: $('[data-tags]', dialog),
      portions: $('[data-portions]', dialog),
      label: $('[data-label]', dialog),
      text: $('[data-text]', dialog),
      pantry: $('[data-pantry]', dialog),
    };
    this.#bind();
    this.#bindTilt();
  }

  open(id) {
    this.food = getFood(id);
    if (!this.food) return;
    this.grams = this.food.unit.grams;
    this.render();
    if (!this.dialog.open) this.dialog.showModal();
  }

  close() {
    this.dialog.close();
  }

  /** Vuelve a pintar si el estado cambió con la ficha abierta. */
  refresh() {
    if (this.dialog.open) this.render();
  }

  get inPantry() {
    return this.store.getState().pantry.includes(this.food.id);
  }

  render() {
    const f = this.food;
    const unit = massUnit(f);
    const el = this.el;

    el.image.style.backgroundPosition = spritePosition(f);
    el.category.textContent = f.category;
    el.name.textContent = f.name;
    el.tags.innerHTML = f.tags.map((t) => `<span class="tag">${escapeHtml(TAG_LABELS[t])}</span>`).join('');

    const portions = [
      { grams: f.unit.grams, label: `1 ${f.unit.name}`, detail: `${f.unit.grams} ${unit}` },
      { grams: f.unit.grams * 2, label: `2 ${f.unit.plural}`, detail: `${f.unit.grams * 2} ${unit}` },
      { grams: 100, label: `100 ${unit}`, detail: '' },
    ];
    el.portions.innerHTML = portions
      .map((p) => `<button type="button" class="pill" data-grams="${p.grams}" aria-pressed="${p.grams === this.grams}">${escapeHtml(p.label)}${p.detail ? ` <span class="pill__detail">${escapeHtml(p.detail)}</span>` : ''}</button>`)
      .join('');

    const k = this.grams / 100;
    const row = (label, value, cls = '') => `<div class="nutrition-label__row ${cls}"><span>${label}</span><span>${value}</span></div>`;
    el.label.innerHTML =
      `<div class="nutrition-label__title">Información nutrimental</div>` +
      row('Porción', `${formatNumber(this.grams)} ${unit}`) +
      row('Energía', `${formatNumber(f.kcal * k)} kcal`, 'is-major') +
      row('<b>Proteína</b>', `${formatNumber(f.protein * k, 1)} g`) +
      row('<b>Carbohidratos</b>', `${formatNumber(f.carbs * k, 1)} g`) +
      row('Azúcares', `${formatNumber(f.sugar * k, 1)} g`, 'is-sub') +
      row('Fructosa', `${formatNumber(f.fructose * k, 1)} g`, 'is-sub') +
      row('Fibra', `${formatNumber(f.fiber * k, 1)} g`, 'is-sub') +
      row('<b>Grasa</b>', `${formatNumber(f.fat * k, 1)} g`) +
      row('<b>Sodio</b>', `${formatNumber(f.sodium * k)} mg`) +
      `<div class="nutrition-label__split">${macroSplit(f)}</div>`;

    el.text.innerHTML = `
      <section><h3>¿Qué es?</h3><p>${escapeHtml(f.description)}</p></section>
      <section><h3>¿Para qué sirve?</h3><p>${escapeHtml(f.benefit)}</p></section>
      <section><h3>Cómo cocinarlo</h3><ol class="steps">${f.recipes.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ol></section>`;

    const has = this.inPantry;
    el.pantry.className = `btn ${has ? 'btn--secondary' : 'btn--primary'} btn--block`;
    el.pantry.innerHTML = has ? `${icon('check')} En tu lista · quitar` : 'Agregar a mis alimentos';
  }

  #bind() {
    const d = this.dialog;
    d.addEventListener('click', (e) => {
      if (e.target === d) this.close(); // clic en el fondo
      if (e.target.closest('[data-close]')) this.close();
      const portion = e.target.closest('[data-grams]');
      if (portion) {
        this.grams = Number(portion.dataset.grams);
        this.render();
      }
    });
    this.el.pantry.addEventListener('click', () => {
      const id = this.food.id;
      this.store.update(({ pantry }) => ({
        pantry: pantry.includes(id) ? pantry.filter((x) => x !== id) : [...pantry, id],
        swaps: {},
      }));
    });
  }

  /** Inclina la ilustración al arrastrar (o al mover el ratón encima). */
  #bindTilt() {
    const { stage, image } = this.el;
    let drag = null;
    let ry = 0;
    let rx = 0;
    const apply = () => {
      image.style.transform = `rotateY(${ry}deg) rotateX(${rx}deg) scale(${drag ? 1.06 : 1})`;
    };
    const reset = () => {
      ry = 0;
      rx = 0;
      apply();
    };

    stage.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, y: e.clientY, ry, rx };
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
      apply();
    });
    stage.addEventListener('pointermove', (e) => {
      if (drag) {
        ry = Math.max(-MAX_TILT_Y, Math.min(MAX_TILT_Y, drag.ry + (e.clientX - drag.x) * 0.45));
        rx = Math.max(-MAX_TILT_X, Math.min(MAX_TILT_X, drag.rx - (e.clientY - drag.y) * 0.3));
      } else if (e.pointerType === 'mouse') {
        const box = stage.getBoundingClientRect();
        ry = ((e.clientX - box.left) / box.width - 0.5) * 36;
        rx = -((e.clientY - box.top) / box.height - 0.5) * 26;
      }
      apply();
    });
    const end = () => {
      drag = null;
      stage.classList.remove('is-dragging');
      reset();
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', () => !drag && reset());
  }
}
