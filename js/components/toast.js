/** Aviso breve en la parte inferior de la pantalla. */
import { icon, escapeHtml } from '../core/dom.js';

let timer = 0;

export function showToast(message, kind = 'ok') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.innerHTML = `${icon(kind === 'ok' ? 'check' : 'alert')}<span>${escapeHtml(message)}</span>`;
  el.classList.add('is-visible');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('is-visible'), 2400);
}

/** Copia texto al portapapeles y avisa del resultado. */
export async function copyToClipboard(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    showToast('No se pudo copiar. Tu navegador bloqueó el portapapeles.', 'error');
  }
}
