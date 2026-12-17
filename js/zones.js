/*
 * Datos editables del layout.
 * Coordenadas en el sistema del SVG (viewBox 0 0 1152 864):
 * x crece hacia la derecha, y crece hacia abajo.
 */

// Categorías del plano (colores y nombres de la leyenda). El orden es el de la leyenda.
const CATEGORIAS = {
  produccion:      { nombre: 'Área de Producción Principal',      color: '#6e8a99' },
  almacen:         { nombre: 'Almacén y Logística',               color: '#efe3c4' },
  secundaria:      { nombre: 'Planta Secundaria',                 color: '#7fa7cf' },
  patio:           { nombre: 'Patio de Maniobras / Carga',        color: '#d9d2c0' },
  estacionamiento: { nombre: 'Estacionamiento',                   color: '#b8bcc2' },
  pista:           { nombre: 'Pista de Pruebas / Vía Perimetral', color: '#5f6368' },
  verde:           { nombre: 'Áreas Verdes / Expansión',          color: '#b5cf86' },
};

// Estados posibles de una zona (texto y color de la etiqueta en la ficha).
const ESTADOS = {
  operativo:     { texto: 'Operativo',         color: '#2e7d32' },
  parcial:       { texto: 'Operación parcial', color: '#f9a825' },
  mantenimiento: { texto: 'En mantenimiento',  color: '#ef6c00' },
  planificado:   { texto: 'Planificado',       color: '#1565c0' },
};

/*
 * Zonas del plano. Se dibujan en este orden (las últimas quedan encima).
 *
 * Campos:
 *   id          identificador único (también es el id del <g> en el SVG)
 *   nombre      nombre completo (tooltip y ficha)
 *   tipo        tipo de instalación (ficha)
 *   categoria   clave de CATEGORIAS (color, leyenda y filtros)
 *   estado      clave de ESTADOS
 *   descripcion texto libre de la ficha
 *   color       (opcional) color de relleno que sustituye al de la categoría
 *   formas      lista de figuras:
 *                 { tipo: 'rect', x, y, ancho, alto, color? }
 *                 { tipo: 'poligono', puntos: 'x,y x,y ...', punteado?: true }
 *   detalle     (opcional) dibujo adicional; ver DETALLES en js/app.js
 *   enlace      (opcional) { texto, href } botón en la ficha, p. ej. hacia '#masterplan'
 *   rotulo      { x, y, lineas: [...], tamano? } centro del rótulo en el mapa
 */
const ZONAS = [
  {
    id: 'zonas-verdes',
    nombre: 'Zonas Verdes y Tanques de Agua',
    tipo: 'Áreas verdes / Servicios',
    categoria: 'verde',
    estado: 'operativo',
    descripcion: 'Franjas arboladas del perímetro oeste y norte, y zona verde con los tanques de almacenamiento de agua.',
    formas: [
      { tipo: 'rect', x: 8, y: 115, ancho: 47, alto: 355 },
      { tipo: 'rect', x: 56, y: 120, ancho: 60, alto: 56 },
      { tipo: 'rect', x: 762, y: 245, ancho: 26, alto: 190 },
      { tipo: 'rect', x: 8, y: 551, ancho: 175, alto: 124 },
    ],
    detalle: {
      tipo: 'arboles',
      densidad: 1,
      tanques: [[70, 572, 13], [60, 614, 14], [24, 642, 11]],
    },
    rotulo: { x: 122, y: 600, lineas: ['ÁREAS VERDES /', 'TANQUES DE AGUA'], tamano: 9 },
  },
  {
    id: 'expansion',
    nombre: 'Área de Expansión Futura / Zona Verde',
    tipo: 'Reserva de terreno',
    categoria: 'verde',
    estado: 'planificado',
    descripcion: 'Terreno reservado para futuras ampliaciones de la planta. Actualmente es zona verde.',
    formas: [
      {
        tipo: 'poligono',
        puntos: '790,214 940,214 1105,585 1105,700 770,700 770,578 950,578 950,445 790,445',
        punteado: true,
      },
    ],
    detalle: { tipo: 'arboles', densidad: 0.05 },
    rotulo: { x: 935, y: 640, lineas: ['ÁREA DE EXPANSIÓN FUTURA /', 'ZONA VERDE'] },
  },
  {
    id: 'patio-norte',
    nombre: 'Patio Norte de Materiales',
    tipo: 'Patio de almacenamiento exterior',
    categoria: 'almacen',
    estado: 'operativo',
    descripcion: 'Explanada al norte de la nave principal para el acopio de materia prima y contenedores.',
    formas: [{ tipo: 'rect', x: 112, y: 185, ancho: 507, alto: 62 }],
    detalle: { tipo: 'material', cantidad: 10 },
    rotulo: { x: 365, y: 216, lineas: ['PATIO NORTE DE MATERIALES'], tamano: 10 },
  },
  {
    id: 'muelles',
    nombre: 'Muelles de Carga / Descarga',
    tipo: 'Patio de maniobras',
    categoria: 'patio',
    estado: 'operativo',
    descripcion: 'Andenes entre la nave principal y el almacén de expedición para la carga y descarga de camiones.',
    formas: [{ tipo: 'rect', x: 326, y: 413, ancho: 417, alto: 52 }],
    detalle: { tipo: 'muelles' },
    rotulo: { x: 652, y: 442, lineas: ['MUELLES DE CARGA / DESCARGA'], tamano: 10 },
  },
  {
    id: 'acopio-talleres',
    nombre: 'Área de Acopio / Talleres',
    tipo: 'Acopio y mantenimiento',
    categoria: 'almacen',
    estado: 'operativo',
    descripcion: 'Explanada de acopio de materiales junto al almacén y nave de talleres de mantenimiento.',
    formas: [
      { tipo: 'rect', x: 135, y: 425, ancho: 191, alto: 36, color: '#a9aeb3' },
      { tipo: 'rect', x: 141, y: 467, ancho: 270, alto: 67 },
    ],
    detalle: { tipo: 'talleres', cantidad: 8 },
    rotulo: { x: 276, y: 500, lineas: ['ÁREA DE ACOPIO / TALLERES'] },
  },
  {
    id: 'area-1',
    nombre: 'Nave Principal / Planta de Producción - Área 1',
    tipo: 'Edificio de producción',
    categoria: 'produccion',
    estado: 'operativo',
    descripcion: 'Edificio principal con 22 naves en diente de sierra donde se ubican las líneas de producción.',
    formas: [{ tipo: 'rect', x: 68, y: 253, ancho: 675, alto: 158 }],
    detalle: { tipo: 'naves', naves: 22, estilo: 'gris' },
    rotulo: { x: 405, y: 330, lineas: ['NAVE PRINCIPAL /', 'PLANTA DE PRODUCCIÓN - ÁREA 1'] },
  },
  {
    id: 'area-2',
    nombre: 'Almacén de Expedición y Logística - Área 2',
    tipo: 'Almacén',
    categoria: 'almacen',
    estado: 'operativo',
    color: '#e3e5e8',
    descripcion: 'Edificio de cubierta plana para el almacenamiento y la expedición de producto terminado.',
    formas: [{ tipo: 'rect', x: 411, y: 467, ancho: 467, alto: 73 }],
    detalle: { tipo: 'almacen', camiones: 5 },
    rotulo: { x: 645, y: 504, lineas: ['ALMACÉN DE EXPEDICIÓN Y LOGÍSTICA - ÁREA 2'] },
  },
  {
    id: 'area-3',
    nombre: 'Planta Secundaria / Ensamble - Área 3',
    tipo: 'Edificio de producción',
    categoria: 'secundaria',
    estado: 'parcial',
    descripcion: 'Planta secundaria de ensamble con cinco naves.',
    formas: [{ tipo: 'rect', x: 236, y: 568, ancho: 169, alto: 163 }],
    detalle: { tipo: 'naves', naves: 5, estilo: 'azul' },
    rotulo: { x: 320, y: 645, lineas: ['PLANTA SECUNDARIA /', 'ENSAMBLE - ÁREA 3'] },
  },
  {
    id: 'estacionamiento',
    nombre: 'Estacionamiento / Patio de Maniobras',
    tipo: 'Estacionamiento',
    categoria: 'estacionamiento',
    estado: 'operativo',
    descripcion: 'Estacionamiento de vehículos terminados y del personal, con calles de maniobra.',
    formas: [{ tipo: 'rect', x: 416, y: 546, ancho: 327, alto: 116 }],
    detalle: { tipo: 'vehiculos', filas: [8, 20, 46, 58, 84, 96], paleta: 'mixta', ocupacion: 0.85 },
    enlace: { texto: 'Ver proyecto de ampliación', href: '#masterplan' },
    rotulo: { x: 560, y: 628, lineas: ['ESTACIONAMIENTO / PATIO DE MANIOBRAS'], tamano: 10 },
  },
  {
    id: 'zona-logistica',
    nombre: 'Zona de Logística',
    tipo: 'Patio de maniobras',
    categoria: 'patio',
    estado: 'operativo',
    descripcion: 'Patio de clasificación de vehículos listos para su despacho.',
    formas: [{ tipo: 'rect', x: 416, y: 666, ancho: 327, alto: 108 }],
    detalle: { tipo: 'vehiculos', filas: [10, 22, 52, 64, 88], paleta: 'rojos', ocupacion: 0.7, inicio: 0.35 },
    rotulo: { x: 500, y: 690, lineas: ['ZONA DE LOGÍSTICA'], tamano: 10 },
  },
  {
    // La geometría de la pista se dibuja con el entorno (dibujarPista en js/app.js).
    id: 'pista',
    nombre: 'Pista de Pruebas / Vía Perimetral',
    tipo: 'Vial',
    categoria: 'pista',
    estado: 'operativo',
    descripcion: 'Anillo asfaltado que rodea el sur y el este de la planta. Se usa como pista de pruebas y vía perimetral.',
    formas: [],
    rotulo: { x: 560, y: 795, lineas: ['PISTA DE PRUEBAS / VÍA PERIMETRAL'], tamano: 10 },
  },
];
