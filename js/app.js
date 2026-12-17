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

// === INICIO ===
function iniciar() {
  // Las capas se dibujan en los pasos siguientes.
}

document.addEventListener('DOMContentLoaded', iniciar);
