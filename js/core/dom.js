/** Utilidades de DOM y formato compartidas por toda la app. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escapa texto antes de insertarlo en una plantilla HTML. */
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);

const formatters = new Map();
/** Número con formato es-MX (separador de miles, decimales opcionales). */
export function formatNumber(value, digits = 0) {
  if (!formatters.has(digits)) {
    formatters.set(digits, new Intl.NumberFormat('es-MX', { maximumFractionDigits: digits }));
  }
  const n = Number(value) || 0;
  return formatters.get(digits).format(Object.is(Math.round(n * 10 ** digits), -0) ? 0 : n);
}

/** Minúsculas sin acentos, para búsquedas. */
export const normalizeText = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** "a, b y c" */
export function joinList(items) {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`;
}

/** Icono del sprite SVG incluido en index.html. */
export const icon = (name, className = '') =>
  `<svg class="icon ${className}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Número positivo o valor por defecto. */
export function toPositive(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Generador pseudoaleatorio determinista (Park–Miller). */
export function seededRandom(seed) {
  let s = (Math.abs(seed) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/**
 * Vuelve a enfocar el elemento equivalente tras re-renderizar una lista.
 * @param {HTMLElement} root
 * @param {() => void} render
 * @param {string[]} attrs atributos data-* que identifican el elemento
 */
export function preserveFocus(root, render, attrs) {
  const active = document.activeElement;
  const attr = active && root.contains(active) ? attrs.find((a) => active.hasAttribute(a)) : null;
  const value = attr ? active.getAttribute(attr) : null;
  render();
  if (attr) root.querySelector(`[${attr}="${CSS.escape(value)}"]`)?.focus();
}
