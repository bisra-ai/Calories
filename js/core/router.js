/** Navegación por hash (#datos, #alimentos, #menu, #running). */

export const ROUTES = [
  { id: 'datos', title: 'Tus datos' },
  { id: 'alimentos', title: 'Tus alimentos' },
  { id: 'menu', title: 'Tu menú' },
  { id: 'running', title: 'Running' },
];

const IDS = ROUTES.map((r) => r.id);

export function currentRoute() {
  const hash = location.hash.slice(1);
  return IDS.includes(hash) ? hash : IDS[0];
}

/** Llama a onChange con la ruta actual al iniciar y en cada cambio de hash. */
export function startRouter(onChange) {
  const handle = () => onChange(currentRoute());
  window.addEventListener('hashchange', handle);
  handle();
}
