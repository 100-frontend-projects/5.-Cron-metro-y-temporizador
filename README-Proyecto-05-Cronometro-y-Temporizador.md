# Proyecto #5 — Cronómetro y Temporizador

## 🎯 Objetivo

Construir un cronómetro con vueltas y un temporizador de cuenta atrás usando:

- HTML
- CSS
- TypeScript
- Manipulación del DOM
- Estado de la aplicación
- Tiempo real (`setInterval`, `Date.now`)

Este proyecto introduce un concepto nuevo: **el tiempo como estado**. Aprenderás por qué
`setInterval` no es un reloj fiable y cómo medir tiempo real sin acumular errores.

## 📋 Requisitos obligatorios

### 1. Cronómetro
- Botones: **Iniciar**, **Pausar/Continuar**, **Reiniciar**.
- Display con formato `mm:ss.cc` (centésimas) o `hh:mm:ss`.
- Los botones deben reflejar el estado: no puedes pausar si no está corriendo.
- **Precisión obligatoria:** el tiempo mostrado se calcula con `Date.now()`, no contando
  los ticks de `setInterval`. Tras 2 minutos no puede ir 2 segundos atrasado.

### 2. Vueltas
- Botón **Vuelta** que solo funciona mientras corre.
- Cada vuelta guarda: número, **tiempo parcial** (desde la vuelta anterior) y **total**.
- Se muestran en una lista, la más reciente primero.
- Resaltar la **mejor** y la **peor** vuelta.

### 3. Temporizador
- Inputs de minutos y segundos (validados: 0-99 y 0-59).
- Botones: **Iniciar**, **Pausa/Continuar**, **Cancelar**.
- Cuenta atrás hasta `00:00`.
- Al llegar a cero: aviso visual claro y sonido (o vibración si es móvil).
- Presets rápidos: 1, 5, 10 y 25 minutos.
- No debe permitir iniciar con `00:00`.

### 4. Estado y render
- Una única fuente de verdad por herramienta (variables de estado + `Date.now()`).
- Una función de render que pinte display y botones a partir de ese estado.
- Sin duplicar lógica entre cronómetro y temporizador: piensa qué comparten.

### 5. Accesibilidad
- Display con `role="timer"` y `aria-live` correcto (no anunciar cada centésima).
- Botones con texto claro y `disabled` cuando no apliquen.
- Todo operable con teclado.
- No transmitir información solo por color.

### 6. Responsive
- Funcional en móvil, tablet y desktop.
- En móvil, botones cómodos para el pulgar.

## ⭐ Desafíos opcionales

- **Modo Pomodoro**: 25 min trabajo / 5 min descanso con ciclos automáticos.
- **Historial de sesiones** en `localStorage` (fecha, duración, vueltas).
- **Sonido con Web Audio API** (sin archivos de audio).
- **Notificaciones del navegador** al terminar el temporizador.
- **Tema claro/oscuro** persistente.
- **Animaciones** al completar una vuelta o al terminar la cuenta atrás.
- **Atajos de teclado**: `Space` iniciar/pausar, `L` vuelta, `R` reiniciar.

## 🧠 Conceptos a practicar

### HTML
- Estructura semántica (`section`, `h2`, `ol`).
- Formularios numéricos.
- Listas dinámicas.

### CSS
- Grid y Flexbox.
- `font-variant-numeric: tabular-nums` (dígitos que no bailan).
- Estados `:disabled`, `:focus-visible`.
- Animaciones.

### TypeScript
- Interfaces y uniones de estado.
- Funciones puras de formateo (`padStart`).
- `setInterval` / `clearInterval`.
- `Date.now()` y diferencia de tiempo.
- Arrays: `map`, `reduce` (mínimo/máximo).
- Eventos y delegación.
- `localStorage` (opcional).

## 📱 Responsive

- Desktop: dos paneles lado a lado.
- Tablet: paneles apilados o dos columnas estrechas.
- Móvil: una columna, display grande, botones a ancho completo.

## 🚫 Restricciones

- Sin frameworks (Angular, React, Vue).
- Sin Bootstrap, Tailwind ni librerías de UI.
- Sin librerías de tiempo o de estado.
- Puedes usar **Boxicons** para iconos.

## 📁 Estructura sugerida

```text
project-05/
│
├── index.html
├── css/
│   └── styles.css
├── ts/
│   └── script.ts
├── js/
│   └── script.js
├── tsconfig.json
└── assets/
```

Compilación:

```text
ts/script.ts  ──tsc──▶  js/script.js
```

## 🧩 Modelo de datos sugerido

```ts
type EstadoCronometro = 'idle' | 'running' | 'paused';

interface Vuelta {
  numero: number;
  parcial: number; // ms desde la vuelta anterior
  total: number;   // ms desde el inicio
}
```

## 💡 Pistas

- Guarda un `inicio` (timestamp) y, al pausar, un `acumulado`. El tiempo mostrado es
  `acumulado + (Date.now() - inicio)` mientras corre.
- El `setInterval` solo sirve para **redibujar** cada ~30 ms; el valor siempre sale de
  `Date.now()`.
- Para el temporizador, guarda `fin = Date.now() + restante`. Lo que queda es
  `fin - Date.now()`.
- Formatea con `String(n).padStart(2, '0')`.
- Si al pausar y reanudar el temporizador no cuadra, probablemente estés acumulando ticks.

## 🏆 Checklist de finalización

### Obligatorio
- [ ] Cronómetro inicia, pausa, continúa y reinicia.
- [ ] Precisión correcta con `Date.now()`.
- [ ] Botones reflejan el estado (`disabled` cuando toca).
- [ ] Vueltas con parcial y total; mejor y peor resaltadas.
- [ ] Temporizador con minutos/segundos y presets.
- [ ] Aviso visual y sonoro al llegar a cero.
- [ ] Render único desde el estado.
- [ ] Accesibilidad básica (teclado, `aria-live`, `disabled`).
- [ ] Responsive.

### Opcional
- [ ] Pomodoro.
- [ ] Historial en localStorage.
- [ ] Sonido con Web Audio API.
- [ ] Notificaciones.
- [ ] Atajos de teclado.

## 💡 Objetivo de aprendizaje

Los proyectos anteriores construían interfaces que reaccionan a clics. Este añade una
dimensión nueva: **el paso del tiempo**.

```text
estado + Date.now()
        ↓
     render
        ↓
   display / botones
```

La misma idea que usarás después con `Observable` / `interval` en Angular, pero a mano:
**el tiempo no se guarda, se calcula**.
