/*
 * Layout cenital de planta industrial: dibujo del mapa SVG.
 * Los datos de las zonas están en js/zones.js.
 */
'use strict';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAPA = { ancho: 1152, alto: 864 };

/** Crea un elemento SVG con sus atributos y lo añade al padre indicado. */
function crearSvg(etiqueta, atributos = {}, padre = null) {
  const nodo = document.createElementNS(SVG_NS, etiqueta);
  Object.entries(atributos).forEach(([clave, valor]) => nodo.setAttribute(clave, valor));
  if (padre) padre.appendChild(nodo);
  return nodo;
}

/** Crea un texto SVG. */
function crearTexto(padre, x, y, contenido, atributos = {}) {
  const texto = crearSvg('text', { x, y, ...atributos }, padre);
  texto.textContent = contenido;
  return texto;
}

/* ---------- Entorno: ferrocarril, vías, pista y brújula ---------- */

// Desnivel (px) de la franja norte entre el borde izquierdo y el derecho.
const PENDIENTE_NORTE = 95;
const ANGULO_NORTE = (Math.atan2(PENDIENTE_NORTE, MAPA.ancho) * 180) / Math.PI;

/** y de la franja norte en la abscisa x, partiendo de y0 en el borde izquierdo. */
function yNorte(y0, x) {
  return y0 + (PENDIENTE_NORTE * x) / MAPA.ancho;
}

/** Puntos de una franja inclinada que cruza todo el mapa. */
function franjaNorte(y0, grosor) {
  const a = MAPA.ancho;
  const y1 = yNorte(y0, a);
  return `0,${y0} ${a},${y1} ${a},${y1 + grosor} 0,${y0 + grosor}`;
}

/** Línea inclinada paralela a la franja norte. */
function lineaNorte(padre, y0, clase) {
  return crearSvg('line', { x1: 0, y1: y0, x2: MAPA.ancho, y2: yNorte(y0, MAPA.ancho), class: clase }, padre);
}

/** Texto girado según la pendiente de la franja norte. */
function textoNorte(padre, x, y0, contenido, clase) {
  const y = yNorte(y0, x);
  return crearTexto(padre, x, y, contenido, { class: clase, transform: `rotate(${ANGULO_NORTE} ${x} ${y})` });
}

function dibujarEntorno(capa) {
  const g = crearSvg('g', { id: 'entorno' }, capa);

  // Terreno exterior al norte de la vía de acceso.
  crearSvg('polygon', { points: `0,0 ${MAPA.ancho},0 ${MAPA.ancho},${yNorte(80, MAPA.ancho)} 0,80`, class: 'terreno-norte' }, g);

  // Ferrocarril: balasto y dos vías con traviesas.
  crearSvg('polygon', { points: franjaNorte(26, 34), class: 'balasto' }, g);
  [36, 50].forEach((y0) => {
    lineaNorte(g, y0, 'traviesas');
    lineaNorte(g, y0 - 3, 'riel');
    lineaNorte(g, y0 + 3, 'riel');
  });

  // Vía de acceso norte.
  crearSvg('polygon', { points: franjaNorte(80, 26), class: 'via' }, g);
  lineaNorte(g, 93, 'via-linea');
  textoNorte(g, 580, 97, 'VÍA DE ACCESO / FERROCARRIL', 'texto-via');
  textoNorte(g, 580, 124, 'ZONA NORTE', 'texto-zona-norte');

  // Pavimento interior de la planta (patios y viales internos).
  crearSvg('polygon', {
    points: '55,182 760,182 760,440 940,440 940,565 752,565 752,782 190,782 190,680 55,680',
    class: 'pavimento',
  }, g);

  // Canal de drenaje paralelo a la vía perimetral este.
  crearSvg('line', { x1: 980, y1: 200, x2: 1148, y2: 575, class: 'canal' }, g);

  // Vía de acceso sur.
  crearSvg('rect', { x: 0, y: 815, width: MAPA.ancho, height: 34, class: 'via-sur' }, g);
  crearSvg('line', { x1: 0, y1: 832, x2: MAPA.ancho, y2: 832, class: 'via-linea' }, g);
  crearTexto(g, MAPA.ancho / 2, 836, 'VÍA DE ACCESO SUR', { class: 'texto-via' });

  dibujarPista(capa);
  dibujarBrujula(capa);
}

/** Pista de pruebas / vía perimetral: rodea el sur y el este de la planta. */
function dibujarPista(capa) {
  const g = crearSvg('g', { id: 'pista' }, capa);
  const trazados = [
    // Bucle oeste, recta sur, curva sureste y subida diagonal por el este.
    'M 230,772 Q 182,772 180,732 Q 176,690 122,690 L 80,690 Q 25,690 25,742 Q 25,795 85,795 '
      + 'L 1075,795 Q 1128,795 1128,752 L 1128,600 L 958,198',
    // Bucle sureste.
    'M 760,795 Q 760,712 830,712 L 1075,712 Q 1128,712 1128,752',
  ];
  trazados.forEach((d) => {
    crearSvg('path', { d, class: 'pista-asfalto' }, g);
    crearSvg('path', { d, class: 'pista-linea' }, g);
  });
}

function dibujarBrujula(capa) {
  const g = crearSvg('g', { id: 'brujula', transform: 'translate(1000 54)' }, capa);
  crearSvg('circle', { r: 20, class: 'brujula-aro' }, g);
  crearSvg('line', { x1: -20, y1: 0, x2: 20, y2: 0, class: 'brujula-cruz' }, g);
  crearSvg('line', { x1: 0, y1: -20, x2: 0, y2: 20, class: 'brujula-cruz' }, g);
  crearSvg('polygon', { points: '0,-17 5,0 -5,0', class: 'brujula-norte' }, g);
  crearSvg('polygon', { points: '0,17 5,0 -5,0', class: 'brujula-sur' }, g);
  crearTexto(g, 0, -25, 'N', { class: 'brujula-n' });
}

// === INICIO ===
function iniciar() {
  dibujarEntorno(document.getElementById('capa-entorno'));
}

document.addEventListener('DOMContentLoaded', iniciar);
