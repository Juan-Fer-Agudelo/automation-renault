/*
 * Navegación entre vistas (pestañas). La vista activa se guarda en el hash
 * de la URL: #layout o #masterplan.
 *
 * Cada vista se inicializa la primera vez que se muestra, cuando ya es
 * visible: los rótulos miden el texto con getBBox y eso no funciona en
 * elementos ocultos.
 */
'use strict';

const VISTAS = {
  layout: {
    seccion: 'vista-layout',
    iniciar: () => iniciarLayout(),
  },
  masterplan: {
    seccion: 'vista-masterplan',
    iniciar: () => {
      if (typeof window.iniciarMasterPlan === 'function') window.iniciarMasterPlan();
    },
  },
};
const VISTA_POR_DEFECTO = 'layout';
const vistasIniciadas = new Set();

function vistaDesdeHash() {
  const nombre = decodeURIComponent(location.hash.slice(1));
  return Object.prototype.hasOwnProperty.call(VISTAS, nombre) ? nombre : VISTA_POR_DEFECTO;
}

function mostrarVista(nombre) {
  Object.entries(VISTAS).forEach(([clave, vista]) => {
    document.getElementById(vista.seccion).hidden = clave !== nombre;
  });
  document.querySelectorAll('.pestana').forEach((pestana) => {
    const activa = pestana.dataset.vista === nombre;
    pestana.classList.toggle('activa', activa);
    pestana.setAttribute('aria-selected', String(activa));
  });
  if (!vistasIniciadas.has(nombre)) {
    vistasIniciadas.add(nombre);
    VISTAS[nombre].iniciar();
  }
}

window.addEventListener('hashchange', () => mostrarVista(vistaDesdeHash()));
document.addEventListener('DOMContentLoaded', () => mostrarVista(vistaDesdeHash()));
