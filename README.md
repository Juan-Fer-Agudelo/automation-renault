# Planta Industrial: Layout Cenital y Master Plan

Aplicación web con dos vistas de una planta industrial:

- **Layout general**: plano cenital (desde arriba) de la planta actual, con naves de producción, almacén, planta secundaria, muelles, estacionamiento, pista de pruebas, zonas verdes y área de expansión.
- **Master Plan / Ampliación**: planta de conjunto del proyecto de ampliación, con los edificios existentes, el nuevo patio de vehículos, cobertizos de inspección, vías de circulación, control de acceso y áreas de mitigación.

Está hecha con HTML, CSS y JavaScript sin frameworks. Los dos planos son SVG generados desde JavaScript a partir de archivos de datos editables.

## Cómo abrirlo

Abre `index.html` directamente en el navegador (doble clic). No necesita servidor ni instalación.

Si prefieres servirlo por HTTP, cualquier servidor estático sirve, por ejemplo:

```bash
npx serve .
```

## Navegación entre vistas

Las pestañas de la parte superior cambian de vista. La vista activa queda en el hash de la URL, así que se puede enlazar o recargar directamente:

- `index.html#layout`: Layout general (vista por defecto)
- `index.html#masterplan`: Master Plan / Ampliación

En el Layout general, la ficha de **Estacionamiento / Patio de Maniobras** tiene el botón **Ver proyecto de ampliación**, que lleva al Master Plan.

## Uso común a las dos vistas

- **Pasar el ratón** sobre una zona: se resalta y aparece un tooltip con su nombre.
- **Clic en una zona**: abre la ficha lateral. Se cierra con la ✕, con `Esc` o haciendo clic fuera de las zonas.
- **Leyenda**: clic en una categoría para mostrar u ocultar esa capa.
- **Zoom**: rueda del ratón o botones `+` / `−`. El botón `⟲` restablece la vista.
- **Desplazamiento**: arrastra el plano con el ratón.
- **Teclado**: `Tab` recorre las zonas y `Enter` abre su ficha.

### Particularidades del Master Plan

- **Llamadas**: cada zona tiene una caja con línea guía. Hacer clic en la caja también abre la ficha de su zona.
- **Ficha**: muestra nombre, capa, área estimada, capacidad (si la zona la tiene) y descripción. En el nuevo patio también muestra la ocupación actual.
- **Escala gráfica**: la barra mantiene su tamaño en pantalla. Al hacer zoom cambian sus etiquetas (por ejemplo, con zoom ×2 pasa de 0-50-100-200 m a 0-25-50-100 m).

### Slider de ocupación del nuevo patio

El panel **Ocupación del nuevo patio**, a la derecha del Master Plan, controla cuántas plazas del patio están ocupadas:

1. Mueve el slider entre 0 y la capacidad del patio (2,450 unidades).
2. Las plazas se rellenan con vehículos en el orden de los bloques definidos en los datos. Las plazas libres se ven en gris.
3. El panel muestra las unidades, el porcentaje de ocupación y las plazas libres. El tooltip y la ficha del patio también muestran el porcentaje.

El valor al abrir la vista es `ocupacionInicial` en `js/masterplan-data.js`.

## Estructura

```
index.html                Página, pestañas, lienzos SVG, leyendas y paneles
css/styles.css            Estilos de ambas vistas
js/vistas.js              Pestañas y navegación por hash (#layout, #masterplan)
js/zones.js               Datos del Layout general
js/app.js                 Dibujo e interacción del Layout general (y utilidades SVG compartidas)
js/masterplan-data.js     Datos del Master Plan
js/masterplan.js          Dibujo e interacción del Master Plan
```

Cada vista se dibuja la primera vez que se muestra. Los rótulos y las llamadas miden el texto con `getBBox`, que no funciona con el SVG oculto.

## Coordenadas

Las coordenadas usan el sistema de cada SVG: el origen está arriba a la izquierda, `x` crece hacia la derecha e `y` hacia abajo.

- Layout general: lienzo de 1152 x 864.
- Master Plan: lienzo de 1280 x 600.

## Editar el Layout general (`js/zones.js`)

### Cambiar textos o estado

Modifica `nombre`, `tipo`, `descripcion` o `estado` de la zona:

```js
{
  id: 'area-3',
  nombre: 'Planta Secundaria / Ensamble - Área 3',
  tipo: 'Edificio de producción',
  categoria: 'secundaria',
  estado: 'mantenimiento',
  descripcion: 'Parada programada de la línea 2.',
  ...
}
```

`estado` debe ser una clave de `ESTADOS` (`operativo`, `parcial`, `mantenimiento`, `planificado`). Puedes añadir estados nuevos con su texto y color.

### Añadir una zona

Añade un objeto a `ZONAS`:

```js
{
  id: 'nueva-nave',                 // único; es el id del <g> en el SVG
  nombre: 'Nave de Pintura',
  tipo: 'Edificio de producción',
  categoria: 'produccion',          // clave de CATEGORIAS
  estado: 'planificado',
  descripcion: 'Ampliación prevista.',
  color: '#8899aa',                 // opcional; si no, usa el color de la categoría
  formas: [
    { tipo: 'rect', x: 820, y: 300, ancho: 120, alto: 80 },
    // { tipo: 'poligono', puntos: 'x,y x,y x,y', punteado: true },
  ],
  detalle: { tipo: 'naves', naves: 6, estilo: 'gris' },  // opcional
  enlace: { texto: 'Ver proyecto', href: '#masterplan' }, // opcional: botón en la ficha
  rotulo: { x: 880, y: 340, lineas: ['NAVE DE PINTURA'], tamano: 10 },
}
```

Las zonas se dibujan en el orden del array: las últimas quedan encima.

### Detalles de dibujo disponibles (`detalle.tipo`)

| Tipo        | Parámetros                                          | Uso                                    |
|-------------|-----------------------------------------------------|----------------------------------------|
| `naves`     | `naves`, `estilo` (`gris` o `azul`)                 | Naves en diente de sierra              |
| `almacen`   | `camiones`                                          | Cubierta plana con muelles y camiones  |
| `talleres`  | `cantidad`                                          | Nave de talleres + acopio de material  |
| `material`  | `cantidad`                                          | Pilas de material                      |
| `muelles`   | —                                                   | Marcas de andén y palés                |
| `vehiculos` | `filas`, `paleta` (`mixta`/`rojos`), `ocupacion`, `inicio` | Filas de vehículos aparcados   |
| `arboles`   | `densidad`, `tanques` (`[[x, y, radio], ...]`)      | Árboles y tanques de agua              |

Para crear un detalle nuevo, añade una función a `DETALLES` en `js/app.js`.

### Categorías y entorno

`CATEGORIAS` define el nombre y el color de cada capa; la leyenda y los filtros se generan a partir de este objeto, en el mismo orden.

El ferrocarril, las vías de acceso, el pavimento, la pista de pruebas y la brújula se dibujan en `dibujarEntorno` y `dibujarPista` (`js/app.js`). La ficha de la pista está en `zones.js` con `formas: []`, porque su geometría es parte del entorno.

## Editar el Master Plan (`js/masterplan-data.js`)

### Datos generales

```js
const MASTERPLAN = {
  metrosPorUnidad: 1.1,        // metros reales por unidad del SVG (escala y áreas)
  zonaPatio: 'mp-patio',       // zona que alimenta el cuadro del proyecto y el slider
  proyecto: 'AMPLIACIÓN PATIO DE ESTACIONAMIENTO',
  ocupacionInicial: 1835,      // unidades ocupadas al abrir la vista
  categorias: { ... },         // capas de la leyenda: nombre y color
  zonas: [ ... ],
};
```

El cuadro inferior izquierdo se genera con estos datos. `ÁREA TOTAL` es el `area` de la zona del patio y `CAPACIDAD PATIO` es su `capacidad`.

### Zonas

```js
{
  id: 'mp-nueva-zona',                 // único; empieza por "mp-" para no chocar con el layout
  nombre: 'Nueva Nave de Preparación',
  categoria: 'cobertizos',             // clave de "categorias"
  descripcion: 'Texto de la ficha.',
  area: 5200,                          // opcional, m²; si falta se calcula con las formas
  capacidad: 300,                      // opcional, unidades
  color: '#f2efe8',                    // color por defecto de las formas
  formas: [
    { tipo: 'rect', x: 600, y: 300, ancho: 80, alto: 40, detalle: { tipo: 'cobertizo' } },
    // { tipo: 'poligono', puntos: 'x,y x,y x,y' },
    // { tipo: 'via', d: 'M 0 0 L 100 0', grosor: 12 },
  ],
  llamada: {
    x: 700, y: 250,                    // esquina superior izquierda de la caja
    lineas: ['NUEVA NAVE', 'DE PREPARACIÓN'],
    objetivo: [640, 320],              // punto al que apunta la línea guía
  },
}
```

Si una caja de llamada se sale por la derecha, se desplaza para quedar dentro del plano. La línea guía sale del lado de la caja más cercano al objetivo.

### Detalles de dibujo del Master Plan (`forma.detalle.tipo`)

| Tipo           | Parámetros                                   | Uso                                         |
|----------------|----------------------------------------------|---------------------------------------------|
| `naves`        | `naves`                                      | Cubierta en diente de sierra                |
| `cubierta`     | `paso`, `orientacion` (`v`/`h`), `cumbrera`  | Cubierta plana con juntas                   |
| `plazas`       | `bloques` (ver abajo)                        | Plazas del nuevo patio (slider)             |
| `vehiculos`    | `filas`, `ocupacion`                         | Vehículos decorativos                       |
| `contenedores` | —                                            | Filas de contenedores                       |
| `cobertizo`    | —                                            | Borde y cumbrera de cobertizo               |
| `caseta`       | —                                            | Caseta de vigilancia con barreras           |
| `arboles`      | `densidad`                                   | Árboles                                     |

Para crear un detalle nuevo, añade una función a `DETALLES` en `js/masterplan.js`.

### Bloques de plazas del nuevo patio

```js
detalle: {
  tipo: 'plazas',
  bloques: [
    { x: 558, y: 287, columnas: 43, filas: 22 },
    ...
  ],
}
```

- Cada bloque dibuja `columnas × filas` plazas. Las filas van en pares, espalda con espalda, separadas por un pasillo.
- El slider rellena los bloques en el orden de la lista, fila por fila.
- Se dibujan como máximo `capacidad` plazas. Si los bloques suman menos, la consola muestra un aviso y el slider llega hasta las plazas dibujadas.
- El tamaño de cada plaza y de los pasillos está en la constante `PLAZA` de `js/masterplan.js`.
