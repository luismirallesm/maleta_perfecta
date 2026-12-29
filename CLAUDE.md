# La maleta perfecta

App web (React 18 + Vite, sin backend) que genera la lista de equipaje según destinos, clima, días, actividades y tipo de equipaje. Idioma de la interfaz: español.

## Comandos
- `npm install` — instalar dependencias
- `npm run dev` — servidor de desarrollo
- `npm run build` — compilar a `dist/`
- Despliegue: arrastrar `dist/` a https://app.netlify.com/drop, o conectar el repo a Netlify/Vercel (build `npm run build`, salida `dist`).

## Estructura
Todo está en `src/App.jsx` (~1200 líneas, un solo archivo). Estilos inline + un bloque `<style>` para media queries y `@media print`.

Piezas principales dentro de `App.jsx`:
- Constantes: `LUGGAGE_TYPES` (capacidad en unidades de "volumen"), `CLIMATES`, `ACTIVITIES`, `CATEGORY_ORDER`, `CATEGORY_COLORS`.
- `buildGeneratedList({ dias, clima, actividades, lavaRopa })` — genera la lista base. Cada ítem tiene `qty` y `weight` (volumen relativo; documentos = 0).
- `assignZone(category, item, kind)` + `ZONES_BY_KIND` — asigna cada ítem a una zona de la mochila o maleta.
- `PackingSilhouette` — corte transversal oscuro (variante B) de mochila/maleta: capas por zona con bloques de color por categoría + iconos sin texto, numeradas por orden de llenado (1 = fondo), puntos de peso, animación de llenado y botón de repetir. Las etiquetas van a la derecha.
- `LegCard` — un tramo del viaje (destino, fecha, noches, clima, actividades). El componente `PackingApp` soporta hasta 6 tramos.
- APIs de clima (Open-Meteo, gratuitas, sin clave): geocoding, forecast (hasta ~16 días vista) y archive (media de los 3 años anteriores si el viaje es más lejano). Si un solo día viene vacío, se amplía el rango 2 días.

## Decisiones de diseño ya tomadas
- "Cabe / no cabe" se calcula con volumen ponderado (`weight`), no con el nº de objetos; los documentos no cuentan.
- Cantidades realistas: 1 pijama (2 si el viaje dura más de 10 días), máx. 3 pantalones, etc.
- Interruptor "¿Vas a lavar ropa?" (solo si el viaje > 7 días): tope de 7 ciclos de ropa si lava, 12 si no.
- Clima detectado automáticamente al elegir destino en el desplegable; si no hay destino localizado, se puede marcar a mano.
- Exportar: "Copiar para Notas / Keep" copia una línea por ítem (sin `[ ]`; en Keep hay que pegar en una nota tipo Lista para obtener casillas). "Descargar como PDF" usa `window.print()` con CSS `@media print`.
- Mochila: lo pesado pegado a la espalda y centrado, voluminoso-ligero al fondo, lo urgente arriba/bolsillos. Maleta: calzado y neceser abajo junto a las ruedas, ropa enrollada en el medio, ropa que se arruga arriba, documentos en el bolsillo frontal.
- Estilo visual: papel crema, verde azulado, mostaza; fuentes Big Shoulders Display, IBM Plex Mono e Inter.

## Pendiente / ideas
- Guardar listas de viajes anteriores (localStorage).
- Reordenar tramos arrastrando.
- Ajustar cantidades de ropa formal según los días de negocios concretos.
- Partir `App.jsx` en componentes y archivos.

## Nota
El código se desarrolló inicialmente como artefacto de Claude.ai, donde las llamadas de red están bloqueadas; por eso la versión de este proyecto es la que usa la API de clima real. Solo funciona fuera de ese sandbox.
