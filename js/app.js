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

/* ---------- Zonas y edificios ---------- */

/** Generador pseudoaleatorio con semilla: el dibujo es igual en cada carga. */
function aleatorio(semillaTexto) {
  let s = [...semillaTexto].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function puntosPoligono(texto) {
  return texto.trim().split(/\s+/).map((par) => par.split(',').map(Number));
}

function dentroDePoligono(x, y, puntos) {
  let dentro = false;
  for (let i = 0, j = puntos.length - 1; i < puntos.length; j = i++) {
    const [xi, yi] = puntos[i];
    const [xj, yj] = puntos[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

/** Caja envolvente de una forma: { x, y, ancho, alto }. */
function cajaForma(forma) {
  if (forma.tipo === 'rect') return { x: forma.x, y: forma.y, ancho: forma.ancho, alto: forma.alto };
  const pts = puntosPoligono(forma.puntos);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, ancho: Math.max(...xs) - x, alto: Math.max(...ys) - y };
}

function contiene(forma, x, y) {
  return forma.tipo !== 'poligono' || dentroDePoligono(x, y, puntosPoligono(forma.puntos));
}

function dibujarForma(g, forma, color) {
  const clase = forma.punteado ? 'zona-forma forma-punteada' : 'zona-forma';
  if (forma.tipo === 'rect') {
    return crearSvg('rect', { x: forma.x, y: forma.y, width: forma.ancho, height: forma.alto, fill: color, class: clase }, g);
  }
  if (forma.tipo === 'poligono') {
    return crearSvg('polygon', { points: forma.puntos, fill: color, class: clase }, g);
  }
  console.warn(`Tipo de forma desconocido: ${forma.tipo}`);
  return null;
}

function contorno(g, c) {
  crearSvg('rect', { x: c.x, y: c.y, width: c.ancho, height: c.alto, class: 'zona-contorno' }, g);
}

/** Pilas de material (palés, contenedores) repartidas en una caja. */
function pilasMaterial(g, c, cantidad, rnd) {
  for (let i = 0; i < cantidad; i++) {
    const ancho = 8 + rnd() * 12;
    const alto = 5 + rnd() * 6;
    const x = c.x + 4 + rnd() * (c.ancho - ancho - 8);
    const y = c.y + 4 + rnd() * (c.alto - alto - 8);
    crearSvg('rect', { x, y, width: ancho, height: alto, class: rnd() < 0.5 ? 'material' : 'material material-oscuro' }, g);
  }
}

const PALETAS_VEHICULOS = {
  mixta: ['#e6e6e6', '#f7f7f7', '#3b3f45', '#8c939b', '#b23a3a', '#2f5d8a', '#c7c2b6', '#6b6f74'],
  rojos: ['#b8322f', '#d04a3c', '#9e2a2b', '#e6e6e6', '#c0392b'],
};

/*
 * Dibujos adicionales por zona. La clave coincide con zona.detalle.tipo.
 * Cada función recibe (g, zona, detalle, rnd).
 */
const DETALLES = {
  /** Naves en diente de sierra: faldón + lucernario por nave. */
  naves(g, zona, d) {
    const c = cajaForma(zona.formas[0]);
    const ancho = c.ancho / d.naves;
    const estilo = d.estilo === 'azul' ? 'azul' : 'gris';
    for (let i = 0; i < d.naves; i++) {
      const x = c.x + i * ancho;
      crearSvg('rect', { x, y: c.y, width: ancho * 0.68, height: c.alto, class: `nave-faldon nave-${estilo}` }, g);
      crearSvg('rect', { x: x + ancho * 0.68, y: c.y, width: ancho * 0.32, height: c.alto, class: `nave-lucernario nave-${estilo}` }, g);
      crearSvg('line', { x1: x, y1: c.y, x2: x, y2: c.y + c.alto, class: 'nave-junta' }, g);
    }
    crearSvg('rect', { x: c.x, y: c.y + c.alto - 7, width: c.ancho, height: 7, class: 'nave-zocalo' }, g);
    contorno(g, c);
  },

  /** Almacén de cubierta plana con puertas de muelle y camiones. */
  almacen(g, zona, d) {
    const c = cajaForma(zona.formas[0]);
    for (let x = c.x + 18; x < c.x + c.ancho; x += 18) {
      crearSvg('line', { x1: x, y1: c.y, x2: x, y2: c.y + c.alto, class: 'junta-techo' }, g);
    }
    crearSvg('line', { x1: c.x, y1: c.y + c.alto / 2, x2: c.x + c.ancho, y2: c.y + c.alto / 2, class: 'linea-techo' }, g);
    for (let x = c.x + 10; x < c.x + c.ancho - 12; x += 22) {
      crearSvg('rect', { x, y: c.y + c.alto - 3, width: 10, height: 3, class: 'puerta-muelle' }, g);
    }
    for (let i = 0; i < (d.camiones || 0); i++) {
      const y = c.y + 6 + i * 13;
      crearSvg('rect', { x: c.x + c.ancho + 3, y, width: 28, height: 8, class: 'camion' }, g);
      crearSvg('rect', { x: c.x + c.ancho + 31, y: y + 1, width: 6, height: 6, class: 'camion-cabina' }, g);
    }
    contorno(g, c);
  },

  /** Nave de talleres (primera forma) y explanada de acopio (segunda forma). */
  talleres(g, zona, d, rnd) {
    const taller = cajaForma(zona.formas[0]);
    for (let x = taller.x + 14; x < taller.x + taller.ancho; x += 14) {
      crearSvg('line', { x1: x, y1: taller.y, x2: x, y2: taller.y + taller.alto, class: 'junta-techo' }, g);
    }
    contorno(g, taller);
    const acopio = cajaForma(zona.formas[1]);
    pilasMaterial(g, { x: acopio.x, y: acopio.y, ancho: acopio.ancho, alto: 18 }, d.cantidad || 6, rnd);
  },

  material(g, zona, d, rnd) {
    zona.formas.forEach((forma) => pilasMaterial(g, cajaForma(forma), d.cantidad || 6, rnd));
  },

  /** Marcas de andén y palés. */
  muelles(g, zona, d, rnd) {
    const c = cajaForma(zona.formas[0]);
    for (let x = c.x + 8; x < c.x + c.ancho - 4; x += 16) {
      crearSvg('line', { x1: x, y1: c.y + 2, x2: x, y2: c.y + 12, class: 'marca-muelle' }, g);
    }
    pilasMaterial(g, { x: c.x, y: c.y + 18, ancho: c.ancho * 0.55, alto: c.alto - 18 }, 14, rnd);
  },

  /** Filas de vehículos aparcados (rectángulos pequeños). */
  vehiculos(g, zona, d, rnd) {
    const c = cajaForma(zona.formas[0]);
    const paleta = PALETAS_VEHICULOS[d.paleta] || PALETAS_VEHICULOS.mixta;
    const paso = 8;
    const x0 = c.x + 8 + c.ancho * (d.inicio || 0);
    const xFin = c.x + c.ancho - 8 - 6;
    d.filas.forEach((fila) => {
      const y = c.y + fila;
      crearSvg('line', { x1: x0 - 1, y1: y + 5.5, x2: xFin + 7, y2: y + 5.5, class: 'marca-plazas' }, g);
      for (let x = x0; x <= xFin; x += paso) {
        if (rnd() > (d.ocupacion ?? 0.8)) continue;
        const color = paleta[Math.floor(rnd() * paleta.length)];
        crearSvg('rect', { x, y, width: 6, height: 11, rx: 1.5, fill: color, class: 'vehiculo' }, g);
      }
    });
  },

  /** Árboles repartidos por las formas de la zona y tanques de agua. */
  arboles(g, zona, d, rnd) {
    zona.formas.forEach((forma) => {
      const c = cajaForma(forma);
      const cantidad = Math.round((c.ancho * c.alto * (d.densidad ?? 1)) / 450);
      for (let i = 0; i < cantidad; i++) {
        const r = 5 + rnd() * 3.5;
        const x = c.x + r + rnd() * (c.ancho - 2 * r);
        const y = c.y + r + rnd() * (c.alto - 2 * r);
        if (!contiene(forma, x, y)) continue;
        crearSvg('circle', { cx: x, cy: y, r, class: rnd() < 0.5 ? 'arbol' : 'arbol arbol-oscuro' }, g);
        crearSvg('circle', { cx: x - r * 0.3, cy: y - r * 0.3, r: r * 0.45, class: 'arbol-brillo' }, g);
      }
    });
    (d.tanques || []).forEach(([x, y, r]) => {
      crearSvg('circle', { cx: x, cy: y, r, class: 'tanque' }, g);
      crearSvg('circle', { cx: x, cy: y, r: r * 0.55, class: 'tanque-tapa' }, g);
    });
  },
};

/** Dibuja cada zona como un <g> con id propio a partir de ZONAS. */
function dibujarZonas(capa) {
  ZONAS.forEach((zona) => {
    const categoria = CATEGORIAS[zona.categoria];
    if (!categoria) {
      console.warn(`La zona "${zona.id}" tiene una categoría desconocida: ${zona.categoria}`);
      return;
    }
    // Si el grupo ya existe (p. ej. la pista, dibujada con el entorno), se reutiliza.
    const g = document.getElementById(zona.id) || crearSvg('g', { id: zona.id }, capa);
    g.classList.add('zona');
    g.dataset.zona = zona.id;
    g.dataset.categoria = zona.categoria;

    const colorBase = zona.color || categoria.color;
    (zona.formas || []).forEach((forma) => dibujarForma(g, forma, forma.color || colorBase));

    const detalle = zona.detalle;
    if (detalle && DETALLES[detalle.tipo]) {
      DETALLES[detalle.tipo](g, zona, detalle, aleatorio(zona.id));
    }
  });
}

/* ---------- Rótulos y leyenda ---------- */

/** Rótulo de cada zona con fondo blanco semitransparente. */
function dibujarRotulos(capa) {
  ZONAS.forEach((zona) => {
    if (!zona.rotulo) return;
    const { x, y, lineas, tamano = 12 } = zona.rotulo;
    const g = crearSvg('g', { class: 'rotulo', 'data-zona': zona.id, 'data-categoria': zona.categoria }, capa);
    const fondo = crearSvg('rect', { class: 'rotulo-fondo', rx: 3 }, g);
    const texto = crearSvg('text', { class: 'rotulo-texto', 'font-size': tamano }, g);
    const interlineado = tamano * 1.25;
    const yInicial = y - ((lineas.length - 1) * interlineado) / 2;
    lineas.forEach((linea, i) => {
      const tspan = crearSvg('tspan', { x, y: yInicial + i * interlineado }, texto);
      tspan.textContent = linea;
    });
    const caja = texto.getBBox();
    const margen = 4;
    fondo.setAttribute('x', caja.x - margen);
    fondo.setAttribute('y', caja.y - margen / 2);
    fondo.setAttribute('width', caja.width + margen * 2);
    fondo.setAttribute('height', caja.height + margen);
  });
}

/** Leyenda de categorías (arriba a la derecha del mapa). */
function construirLeyenda() {
  const lista = document.getElementById('leyenda-lista');
  Object.entries(CATEGORIAS).forEach(([clave, categoria]) => {
    const item = document.createElement('li');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'leyenda-item';
    boton.dataset.categoria = clave;
    boton.setAttribute('aria-pressed', 'true');
    boton.title = 'Mostrar u ocultar esta capa';
    const muestra = document.createElement('span');
    muestra.className = 'leyenda-muestra';
    muestra.style.background = categoria.color;
    const nombre = document.createElement('span');
    nombre.textContent = categoria.nombre;
    boton.append(muestra, nombre);
    boton.addEventListener('click', () => alternarCategoria(clave, boton));
    item.appendChild(boton);
    lista.appendChild(item);
  });
}

/* ---------- Interactividad: hover, ficha, filtros y zoom ---------- */

const vista = { escala: 1, x: 0, y: 0 };
const ZOOM_MIN = 1;
const ZOOM_MAX = 6;
const UMBRAL_ARRASTRE = 4; // px de pantalla antes de considerar que es un arrastre
const categoriasOcultas = new Set();
let zonaSeleccionada = null;

function zonaPorId(id) {
  return ZONAS.find((zona) => zona.id === id);
}

function grupoZona(id) {
  return document.querySelector(`#mapa .zona[data-zona="${id}"]`);
}

/* Filtros por categoría */
function alternarCategoria(clave, boton) {
  const ocultar = !categoriasOcultas.has(clave);
  if (ocultar) categoriasOcultas.add(clave);
  else categoriasOcultas.delete(clave);
  boton.setAttribute('aria-pressed', String(!ocultar));
  boton.classList.toggle('apagado', ocultar);
  document.querySelectorAll(`#mapa [data-categoria="${clave}"]`).forEach((nodo) => {
    nodo.classList.toggle('oculta', ocultar);
  });
  if (ocultar && zonaSeleccionada && zonaPorId(zonaSeleccionada).categoria === clave) cerrarFicha();
}

/* Ficha lateral */
function seleccionarZona(id) {
  const zona = zonaPorId(id);
  if (!zona) return;
  if (zonaSeleccionada) grupoZona(zonaSeleccionada)?.classList.remove('is-selected');
  zonaSeleccionada = id;
  grupoZona(id)?.classList.add('is-selected');

  const estado = ESTADOS[zona.estado] || { texto: zona.estado || 'Sin estado', color: '#757575' };
  document.getElementById('ficha-nombre').textContent = zona.nombre;
  document.getElementById('ficha-tipo').textContent = zona.tipo || '—';
  document.getElementById('ficha-categoria').textContent = CATEGORIAS[zona.categoria].nombre;
  document.getElementById('ficha-descripcion').textContent = zona.descripcion || 'Sin descripción.';
  const etiquetaEstado = document.getElementById('ficha-estado');
  etiquetaEstado.textContent = estado.texto;
  etiquetaEstado.style.background = estado.color;
  document.getElementById('ficha-muestra').style.background = zona.color || CATEGORIAS[zona.categoria].color;
  const enlace = document.getElementById('ficha-enlace');
  enlace.hidden = !zona.enlace;
  if (zona.enlace) {
    enlace.textContent = zona.enlace.texto;
    enlace.href = zona.enlace.href;
  }
  document.getElementById('ficha').hidden = false;
}

function cerrarFicha() {
  if (zonaSeleccionada) grupoZona(zonaSeleccionada)?.classList.remove('is-selected');
  zonaSeleccionada = null;
  document.getElementById('ficha').hidden = true;
}

/* Zoom y desplazamiento */
function aplicarVista() {
  const minX = MAPA.ancho * (1 - vista.escala);
  const minY = MAPA.alto * (1 - vista.escala);
  vista.x = Math.min(0, Math.max(minX, vista.x));
  vista.y = Math.min(0, Math.max(minY, vista.y));
  document.getElementById('vista').setAttribute('transform', `translate(${vista.x} ${vista.y}) scale(${vista.escala})`);
}

/** Zoom manteniendo fijo el punto (px, py) en coordenadas del SVG. */
function zoomEn(px, py, factor) {
  const nuevaEscala = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, vista.escala * factor));
  const k = nuevaEscala / vista.escala;
  vista.x = px - (px - vista.x) * k;
  vista.y = py - (py - vista.y) * k;
  vista.escala = nuevaEscala;
  aplicarVista();
}

function restablecerVista() {
  Object.assign(vista, { escala: 1, x: 0, y: 0 });
  aplicarVista();
}

/** Convierte coordenadas de pantalla a coordenadas del viewBox. */
function puntoSvg(svg, clienteX, clienteY) {
  const punto = svg.createSVGPoint();
  punto.x = clienteX;
  punto.y = clienteY;
  return punto.matrixTransform(svg.getScreenCTM().inverse());
}

function iniciarInteraccion() {
  const svg = document.getElementById('mapa');
  const contenedor = document.getElementById('mapa-contenedor');
  const tooltip = document.getElementById('tooltip');
  const arrastre = { pendiente: false, activo: false, inicioX: 0, inicioY: 0, origenX: 0, origenY: 0 };
  let ignorarClic = false;
  let zonaHover = null;

  // Zonas accesibles con teclado.
  document.querySelectorAll('#mapa .zona').forEach((g) => {
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', zonaPorId(g.dataset.zona).nombre);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        seleccionarZona(g.dataset.zona);
      }
    });
  });

  function marcarHover(g) {
    if (g === zonaHover) return;
    zonaHover?.classList.remove('is-hover');
    zonaHover = g;
    zonaHover?.classList.add('is-hover');
  }

  function mostrarTooltip(e, texto) {
    const caja = contenedor.getBoundingClientRect();
    tooltip.textContent = texto;
    tooltip.hidden = false;
    const x = Math.min(e.clientX - caja.left + 14, caja.width - tooltip.offsetWidth - 4);
    const y = Math.min(e.clientY - caja.top + 16, caja.height - tooltip.offsetHeight - 4);
    tooltip.style.left = `${Math.max(4, x)}px`;
    tooltip.style.top = `${Math.max(4, y)}px`;
  }

  function ocultarTooltip() {
    tooltip.hidden = true;
  }

  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    ignorarClic = false;
    Object.assign(arrastre, {
      pendiente: true, activo: false,
      inicioX: e.clientX, inicioY: e.clientY, origenX: vista.x, origenY: vista.y,
    });
  });

  svg.addEventListener('pointermove', (e) => {
    if (arrastre.pendiente) {
      const dx = e.clientX - arrastre.inicioX;
      const dy = e.clientY - arrastre.inicioY;
      if (!arrastre.activo && Math.hypot(dx, dy) > UMBRAL_ARRASTRE) {
        arrastre.activo = true;
        svg.setPointerCapture(e.pointerId);
        svg.classList.add('arrastrando');
        marcarHover(null);
        ocultarTooltip();
      }
      if (arrastre.activo) {
        const escalaPantalla = svg.getScreenCTM().a; // px de pantalla por unidad del viewBox
        vista.x = arrastre.origenX + dx / escalaPantalla;
        vista.y = arrastre.origenY + dy / escalaPantalla;
        aplicarVista();
        return;
      }
    }
    const g = e.target.closest('.zona');
    marcarHover(g);
    if (g) mostrarTooltip(e, zonaPorId(g.dataset.zona).nombre);
    else ocultarTooltip();
  });

  function terminarArrastre(e) {
    if (arrastre.activo) {
      ignorarClic = true;
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
      svg.classList.remove('arrastrando');
    }
    arrastre.pendiente = false;
    arrastre.activo = false;
  }
  svg.addEventListener('pointerup', terminarArrastre);
  svg.addEventListener('pointercancel', terminarArrastre);

  svg.addEventListener('pointerleave', () => {
    if (arrastre.activo) return;
    marcarHover(null);
    ocultarTooltip();
  });

  svg.addEventListener('click', (e) => {
    if (ignorarClic) {
      ignorarClic = false;
      return;
    }
    const g = e.target.closest('.zona');
    if (g) seleccionarZona(g.dataset.zona);
    else cerrarFicha();
  });

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = puntoSvg(svg, e.clientX, e.clientY);
    zoomEn(p.x, p.y, Math.exp(-e.deltaY * 0.0015));
  }, { passive: false });

  const centro = () => [MAPA.ancho / 2, MAPA.alto / 2];
  document.getElementById('zoom-mas').addEventListener('click', () => zoomEn(...centro(), 1.4));
  document.getElementById('zoom-menos').addEventListener('click', () => zoomEn(...centro(), 1 / 1.4));
  document.getElementById('zoom-reset').addEventListener('click', restablecerVista);
  document.getElementById('ficha-cerrar').addEventListener('click', cerrarFicha);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarFicha();
  });
}

// === INICIO ===
// La llama js/vistas.js la primera vez que se muestra la vista (los rótulos
// necesitan que el SVG sea visible para medir el texto con getBBox).
function iniciarLayout() {
  dibujarEntorno(document.getElementById('capa-entorno'));
  dibujarZonas(document.getElementById('capa-zonas'));
  dibujarRotulos(document.getElementById('capa-rotulos'));
  construirLeyenda();
  iniciarInteraccion();
}
