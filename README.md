# PlatoFit

Planificador de dieta para gym y running. Calcula calorías y macros, deja elegir los alimentos que la persona consigue y arma un menú semanal con porciones caseras, recetas y lista del súper.

Es HTML, CSS y JavaScript (módulos ES) sin dependencias ni paso de compilación.

## Cómo correrlo

Los módulos ES no cargan si abres `index.html` con doble clic (`file://`). Necesitas un servidor local. Usa una de estas opciones:

```powershell
# Windows, sin instalar nada
powershell -ExecutionPolicy Bypass -File serve.ps1
# abre http://localhost:5173
```

- VS Code: extensión **Live Server**, clic derecho en `index.html` → *Open with Live Server*.
- Con Node: `npx serve .`
- Con Python: `python -m http.server 5173`

## Estructura

```
platofit/
├── index.html              Estructura de las 4 vistas, iconos SVG y diálogo
├── serve.ps1               Servidor estático para desarrollo
├── assets/img/
│   ├── foods.png           Sprite 7×7 de ilustraciones (Fluent Emoji, MIT)
│   └── logo.svg
├── css/
│   ├── tokens.css          Colores, sombras, radios y tema claro/oscuro
│   ├── base.css            Reset, tipografía y utilidades
│   ├── layout.css          Barra superior, pasos, vistas y pie
│   ├── components.css      Botones, campos, tarjetas, tablas, etiqueta nutrimental, diálogo…
│   └── views.css           Estilos de cada pantalla y adaptación a celular
└── js/
    ├── main.js             Arranque: estado + vistas + router
    ├── core/
    │   ├── dom.js          $, escapeHtml, formatNumber, icon, utilidades
    │   ├── store.js        Estado con localStorage (migra el formato anterior)
    │   └── router.js       Navegación por #hash
    ├── data/
    │   ├── foods.js        49 alimentos: nutrientes por 100 g, medidas, recetas
    │   ├── config.js       Opciones de formulario y constantes
    │   └── meal-plan.js    Comidas del día y alimentos preferidos por momento
    ├── services/           Lógica pura, sin DOM
    │   ├── nutrition.js    Gasto calórico, macros, % de grasa (Marina EE. UU.)
    │   ├── planner.js      Generador de menús y lista del súper
    │   ├── portions.js     Gramos ↔ medidas caseras
    │   └── running.js      Guías para corredores
    ├── components/
    │   ├── food-image.js   Ilustración desde el sprite + barra de macros
    │   ├── food-modal.js   Ficha del alimento (<dialog>)
    │   ├── macro-plate.js  Plato SVG y anillo de progreso
    │   └── toast.js        Avisos y copiar al portapapeles
    └── views/              Cada vista expone mount(app) y render(ctx)
        ├── header.js
        ├── profile-view.js
        ├── foods-view.js
        ├── menu-view.js
        └── running-view.js
```

## Flujo de datos

1. `store.update()` cambia el estado y lo guarda en `localStorage`.
2. `main.js` recalcula las metas (`calcTargets`) y llama a `render(ctx)` en cada vista.
3. Las vistas solo pintan; los cálculos viven en `services/`.

## Cálculos

- **Metabolismo basal:** Mifflin-St Jeor, o Katch-McArdle si se conoce el % de grasa.
- **Gasto total:** basal × factor de actividad (1.2–1.9). La meta aplica −25 % a +10 % con un mínimo de 1500 kcal (hombres) o 1200 kcal (mujeres).
- **Gym:** proteína de 2.2 g/kg en déficit o 1.8 g/kg en otro caso; grasa de 0.7 o 0.9 g/kg; el resto es carbohidrato.
- **Running:** carbohidratos de 5–10 g/kg según los km por semana; proteína de 1.6–1.8 g/kg; grasa como resto, con un mínimo de 0.6 g/kg.
- **Menú:** para cada comida se eligen alimentos de la despensa y se resuelven los gramos de carbo, proteína y grasa (Gauss-Seidel con topes por porción). Después se redondean a piezas y tazas.

## Agregar un alimento

1. Añade una fila a `TABLE` en `js/data/foods.js`.
2. Si tiene ilustración nueva, agrégala al sprite `assets/img/foods.png` y usa su índice (`fila × 7 + columna`).

Aviso: los datos son aproximados y educativos; no sustituyen a un profesional de la salud.
