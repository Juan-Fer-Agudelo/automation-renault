/*
 * Datos editables del Master Plan - Proyecto de Ampliación.
 *
 * Coordenadas en el sistema del SVG (viewBox 0 0 1280 600):
 * x crece hacia la derecha, y crece hacia abajo.
 */
const MASTERPLAN = {
  ancho: 1280,
  alto: 600,

  // Metros reales por unidad del SVG. Se usa en la escala gráfica y en el cálculo de áreas.
  metrosPorUnidad: 1.1,

  // Zona cuyos datos (área y capacidad) se muestran en el cuadro del proyecto y en el slider.
  zonaPatio: 'mp-patio',
  proyecto: 'AMPLIACIÓN PATIO DE ESTACIONAMIENTO',

  // Unidades ocupadas al abrir la vista.
  ocupacionInicial: 1835,

  // Capas del plano (leyenda y filtros), en el orden de la leyenda.
  categorias: {
    existentes: { nombre: 'Edificaciones Existentes', color: '#3f4a56' },
    patio:      { nombre: 'Nuevo Patio de Vehículos', color: '#6b7078' },
    vias:       { nombre: 'Vías de Circulación',      color: '#a9adb2' },
    cobertizos: { nombre: 'Cobertizos / Inspección',  color: '#e08a3c' },
    mitigacion: { nombre: 'Áreas de Mitigación',      color: '#7d9a4a' },
  },

  /*
   * Zonas. Se dibujan en este orden (las últimas quedan encima).
   *
   * Campos:
   *   id           identificador único (id del <g> en el SVG)
   *   nombre       nombre completo (tooltip y ficha)
   *   categoria    clave de "categorias"
   *   descripcion  texto de la ficha
   *   area         (opcional) área en m²; si falta se calcula con las formas
   *   capacidad    (opcional) capacidad en unidades de vehículos
   *   color        color de relleno por defecto de las formas
   *   formas       lista de figuras:
   *                  { tipo: 'rect', x, y, ancho, alto, color?, detalle? }
   *                  { tipo: 'poligono', puntos: 'x,y x,y ...', color?, detalle? }
   *                  { tipo: 'via', d: 'trazado SVG', grosor }
   *                detalle = dibujo adicional (ver DETALLES en js/masterplan.js)
   *   llamada      { x, y, lineas: [...], objetivo: [x, y] }
   *                x, y = esquina superior izquierda de la caja; objetivo = punto señalado
   */
  zonas: [
    {
      id: 'mp-mitigacion',
      nombre: 'Áreas de Mitigación',
      categoria: 'mitigacion',
      descripcion: 'Franjas verdes arboladas en los bordes del complejo. Amortiguan ruido, polvo e impacto visual hacia las zonas vecinas.',
      color: '#93ad62',
      formas: [
        { tipo: 'rect', x: 246, y: 30, ancho: 52, alto: 330, detalle: { tipo: 'arboles' } },
        { tipo: 'rect', x: 1128, y: 104, ancho: 56, alto: 410, detalle: { tipo: 'arboles' } },
        { tipo: 'rect', x: 0, y: 545, ancho: 1280, alto: 55, detalle: { tipo: 'arboles', densidad: 0.8 } },
      ],
      llamada: { x: 1100, y: 556, lineas: ['ÁREAS DE MITIGACIÓN'], objetivo: [1156, 500] },
    },
    {
      id: 'mp-vecinos',
      nombre: 'Edificaciones Existentes Vecinas',
      categoria: 'existentes',
      descripcion: 'Naves y edificios industriales vecinos, fuera del alcance del proyecto.',
      color: '#a3a8ad',
      formas: [
        { tipo: 'rect', x: 6, y: 4, ancho: 76, alto: 40, detalle: { tipo: 'cubierta', paso: 8 } },
        { tipo: 'rect', x: 6, y: 52, ancho: 196, alto: 196, detalle: { tipo: 'cubierta', paso: 10, orientacion: 'h' } },
        { tipo: 'rect', x: 6, y: 274, ancho: 132, alto: 74, detalle: { tipo: 'cubierta', paso: 9 } },
        { tipo: 'rect', x: 6, y: 356, ancho: 108, alto: 48, color: '#b4b8bc', detalle: { tipo: 'cubierta', paso: 8 } },
        { tipo: 'rect', x: 12, y: 410, ancho: 84, alto: 40, detalle: { tipo: 'cubierta', paso: 7 } },
        { tipo: 'rect', x: 244, y: 372, ancho: 130, alto: 76, color: '#8f969c', detalle: { tipo: 'cubierta', paso: 10 } },
      ],
      llamada: { x: 20, y: 440, lineas: ['EDIFICACIONES', 'EXISTENTES VECINAS'], objetivo: [70, 380] },
    },
    {
      id: 'mp-servicios',
      nombre: 'Naves Auxiliares y Servicios',
      categoria: 'existentes',
      descripcion: 'Naves auxiliares, depósitos y servicios generales al norte de la planta principal.',
      color: '#b9bdc1',
      formas: [
        { tipo: 'rect', x: 378, y: 44, ancho: 322, alto: 30, detalle: { tipo: 'naves', naves: 14 } },
        { tipo: 'rect', x: 720, y: 30, ancho: 60, alto: 26, color: '#e4e6e8', detalle: { tipo: 'cubierta', paso: 6 } },
        { tipo: 'rect', x: 318, y: 26, ancho: 46, alto: 22, color: '#d6d9dc' },
      ],
      llamada: { x: 520, y: 6, lineas: ['NAVES AUXILIARES Y SERVICIOS'], objetivo: [540, 50] },
    },
    {
      id: 'mp-edificio-a',
      nombre: 'Planta Principal de Producción (Edificio A)',
      categoria: 'existentes',
      descripcion: 'Nave principal de producción con cubierta en diente de sierra. Alberga las líneas de fabricación.',
      color: '#a7aeb4',
      formas: [
        { tipo: 'rect', x: 306, y: 88, ancho: 513, alto: 114, detalle: { tipo: 'naves', naves: 24 } },
      ],
      llamada: { x: 95, y: 60, lineas: ['PLANTA PRINCIPAL DE', 'PRODUCCIÓN (EDIFICIO A)'], objetivo: [420, 140] },
    },
    {
      id: 'mp-edificio-b',
      nombre: 'Centro de Logística y Embarque (Edificio B)',
      categoria: 'existentes',
      descripcion: 'Nave larga de cubierta plana para la logística de piezas y el embarque de producto terminado.',
      color: '#dcdfe2',
      formas: [
        { tipo: 'rect', x: 352, y: 216, ancho: 548, alto: 50, detalle: { tipo: 'cubierta', paso: 12, cumbrera: true } },
      ],
      llamada: { x: 52, y: 170, lineas: ['CENTRO DE LOGÍSTICA Y', 'EMBARQUE (EDIFICIO B)'], objetivo: [380, 241] },
    },
    {
      id: 'mp-edificio-c',
      nombre: 'Edificio de Ensamble y Talleres (Edificio C)',
      categoria: 'existentes',
      descripcion: 'Conjunto de naves paralelas de ensamble y talleres de mantenimiento.',
      color: '#eceef0',
      formas: [
        { tipo: 'rect', x: 344, y: 291, ancho: 56, alto: 78, detalle: { tipo: 'cubierta', paso: 7, orientacion: 'h' } },
        { tipo: 'rect', x: 412, y: 286, ancho: 26, alto: 152, detalle: { tipo: 'cubierta', paso: 8, orientacion: 'h' } },
        { tipo: 'rect', x: 440, y: 292, ancho: 72, alto: 140, color: '#8e979e', detalle: { tipo: 'naves', naves: 6 } },
        { tipo: 'rect', x: 514, y: 286, ancho: 26, alto: 152, detalle: { tipo: 'cubierta', paso: 8, orientacion: 'h' } },
      ],
      llamada: { x: 20, y: 298, lineas: ['EDIFICIO DE ENSAMBLE', 'Y TALLERES (EDIFICIO C)'], objetivo: [372, 330] },
    },
    {
      id: 'mp-circulacion',
      nombre: 'Acceso y Circulación Perimetral',
      categoria: 'vias',
      descripcion: 'Anillo vial alrededor del nuevo patio, con conexión al norte y salida a la carretera sur por el control de acceso.',
      formas: [
        {
          tipo: 'via',
          grosor: 12,
          d: 'M 561 276 L 1090 276 Q 1104 276 1104 290 L 1104 483 Q 1104 497 1090 497 '
            + 'L 561 497 Q 547 497 547 483 L 547 290 Q 547 276 561 276 Z',
        },
        { tipo: 'via', grosor: 12, d: 'M 1112 72 L 1112 256 Q 1112 276 1092 276' },
        { tipo: 'via', grosor: 14, d: 'M 848 497 L 848 527' },
      ],
      llamada: { x: 1120, y: 300, lineas: ['ACCESO Y CIRCULACIÓN', 'PERIMETRAL'], objetivo: [1104, 350] },
    },
    {
      id: 'mp-patio',
      nombre: 'Nuevo Patio de Estacionamiento y Logística de Vehículos',
      categoria: 'patio',
      descripcion: 'Patio de vehículos terminados en espera de despacho, organizado en bloques con pasillos de circulación.',
      area: 142500,
      capacidad: 2450,
      color: '#6c7075',
      formas: [
        {
          tipo: 'rect', x: 553, y: 282, ancho: 545, alto: 209,
          detalle: {
            tipo: 'plazas',
            // Bloques de plazas; se rellenan en este orden al mover el slider.
            bloques: [
              { x: 558, y: 287, columnas: 43, filas: 22 },
              { x: 718, y: 287, columnas: 43, filas: 22 },
              { x: 878, y: 396, columnas: 20, filas: 10 },
              { x: 958, y: 287, columnas: 37, filas: 10 },
            ],
          },
        },
      ],
      llamada: {
        x: 930, y: 20,
        lineas: ['NUEVO PATIO DE ESTACIONAMIENTO', 'Y LOGÍSTICA DE VEHÍCULOS', '(CAPACIDAD: +2,200 UNIDADES)'],
        objetivo: [790, 300],
      },
    },
    {
      id: 'mp-despacho',
      nombre: 'Zona de Almacenamiento y Despacho de Vehículos Nuevos',
      categoria: 'patio',
      descripcion: 'Área de preparación final y carga de vehículos nuevos en camiones madrina, con oficina de despacho.',
      color: '#7b7f84',
      formas: [
        { tipo: 'rect', x: 905, y: 180, ancho: 190, alto: 88, detalle: { tipo: 'vehiculos', filas: [44, 56, 70], ocupacion: 0.75 } },
        { tipo: 'rect', x: 930, y: 186, ancho: 70, alto: 32, color: '#4f8f84', detalle: { tipo: 'cubierta', paso: 7 } },
      ],
      llamada: { x: 1060, y: 120, lineas: ['ZONA DE ALMACENAMIENTO', 'Y DESPACHO DE VEHÍCULOS NUEVOS'], objetivo: [990, 205] },
    },
    {
      id: 'mp-maniobras',
      nombre: 'Patio de Maniobras y Contenedores',
      categoria: 'patio',
      descripcion: 'Explanada para maniobras de camiones y almacenamiento temporal de contenedores.',
      color: '#a29e90',
      formas: [
        { tipo: 'rect', x: 956, y: 382, ancho: 138, alto: 106, detalle: { tipo: 'contenedores' } },
      ],
      llamada: { x: 1120, y: 372, lineas: ['PATIO DE MANIOBRAS', 'Y CONTENEDORES'], objetivo: [1030, 430] },
    },
    {
      id: 'mp-cobertizos',
      nombre: 'Cubiertas de Inspección y Preparación de Vehículos',
      categoria: 'cobertizos',
      descripcion: 'Dos cobertizos para la inspección de calidad y la preparación de vehículos antes del despacho.',
      color: '#f2efe8',
      formas: [
        { tipo: 'rect', x: 880, y: 288, ancho: 68, alto: 44, detalle: { tipo: 'cobertizo' } },
        { tipo: 'rect', x: 882, y: 340, ancho: 66, alto: 48, detalle: { tipo: 'cobertizo' } },
      ],
      llamada: { x: 1075, y: 200, lineas: ['CUBIERTAS DE INSPECCIÓN', 'Y PREPARACIÓN DE VEHÍCULOS'], objetivo: [935, 312] },
    },
    {
      id: 'mp-control-acceso',
      nombre: 'Zona de Control de Acceso y Seguridad',
      categoria: 'vias',
      descripcion: 'Caseta de vigilancia y barreras en el ingreso desde la carretera sur.',
      color: '#b8bbbf',
      formas: [
        { tipo: 'rect', x: 800, y: 489, ancho: 96, alto: 24, detalle: { tipo: 'caseta' } },
      ],
      llamada: { x: 640, y: 548, lineas: ['ZONA DE CONTROL DE', 'ACCESO Y SEGURIDAD'], objetivo: [846, 502] },
    },
  ],
};
