# Layout Cenital de Planta Industrial

Aplicación web que muestra el plano en vista cenital (desde arriba) de una planta industrial: naves de producción, almacén, planta secundaria, muelles, estacionamiento, pista de pruebas, zonas verdes y área de expansión.

Está hecha con HTML, CSS y JavaScript sin frameworks. El mapa es un SVG generado desde JavaScript a partir de los datos de `js/zones.js`.

## Cómo abrirlo

Abre `index.html` directamente en el navegador (doble clic). No necesita servidor ni instalación.

Si prefieres servirlo por HTTP, cualquier servidor estático sirve, por ejemplo:

```bash
npx serve .
```

## Uso

- **Pasar el ratón** sobre una zona: se resalta y aparece un tooltip con su nombre.
- **Clic en una zona**: abre la ficha lateral con nombre, tipo, categoría, estado y descripción. Se cierra con la ✕, con `Esc` o haciendo clic fuera de las zonas.
- **Leyenda** (arriba a la derecha): clic en una categoría para mostrar u ocultar esa capa.
- **Zoom**: rueda del ratón o botones `+` / `−`. El botón `⟲` restablece la vista.
- **Desplazamiento**: arrastra el mapa con el ratón.
- **Teclado**: `Tab` recorre las zonas y `Enter` abre su ficha.

## Estructura

```
index.html        Página principal y lienzo SVG (viewBox 1152 x 864)
css/styles.css    Estilos del mapa, leyenda, tooltip y ficha
js/zones.js       Datos editables: categorías, estados y zonas
js/app.js         Dibujo del entorno y las zonas, rótulos, leyenda e interacción
```

## Cómo editar las zonas

Todo se edita en `js/zones.js`. Las coordenadas usan el sistema del SVG: el origen está arriba a la izquierda, `x` crece hacia la derecha e `y` hacia abajo, en un lienzo de 1152 x 864.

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

### Categorías y leyenda

`CATEGORIAS` define el nombre y el color de cada capa. La leyenda y los filtros se generan a partir de este objeto, en el mismo orden.

### Entorno

El ferrocarril, las vías de acceso, el pavimento, la pista de pruebas y la brújula se dibujan en `dibujarEntorno` y `dibujarPista` (`js/app.js`). La ficha de la pista está en `zones.js` con `formas: []`, porque su geometría es parte del entorno.
