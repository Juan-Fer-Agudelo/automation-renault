/*
 * Master Plan - Proyecto de Ampliación: plano de conjunto en SVG.
 * Los datos están en js/masterplan-data.js.
 *
 * Usa las utilidades globales de js/app.js: crearSvg, crearTexto, aleatorio,
 * cajaForma, contiene y puntosPoligono. Todo lo demás queda dentro de esta
 * función para no chocar con los nombres del layout general.
 */
(function () {
  'use strict';

  const D = MASTERPLAN;

  // Plazas del nuevo patio (elementos <rect>) en orden de llenado.
  const plazas = [];
  let ocupacion = 0;

  // Área estimada (m²) por id de zona.
  const areas = new Map();

  // Geometría de una plaza: las filas van en pares (espalda con espalda) separados por un pasillo.
  const PLAZA = { paso: 3.5, ancho: 2.8, alto: 6, pasoFila: 7, pasillo: 4 };

  const PALETA_VEHICULOS = ['#f4f4f4', '#e9e9e9', '#d9dadc', '#c3c6c9', '#9fa3a7', '#2d3136', '#4a4f55', '#b3302c', '#c9473b', '#2f5d8a'];
  const PALETA_CONTENEDORES = ['#b5452f', '#2f6d9a', '#c9a23a', '#5f8a4a', '#d8d8d8', '#8a4f7d'];
  const PALETA_CASAS = ['#b5654a', '#a85a40', '#c47a5a', '#8f8f8f', '#d0c7b8', '#9c4f3c'];

  function elegir(lista, rnd) {
    return lista[Math.floor(rnd() * lista.length)];
  }

  function zonaPorId(id) {
    return D.zonas.find((zona) => zona.id === id);
  }

  function capacidadPatio() {
    return zonaPorId(D.zonaPatio)?.capacidad ?? Infinity;
  }

  /* ---------- Geometría ---------- */

  function areaPoligono(texto) {
    const pts = puntosPoligono(texto);
    let suma = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      suma += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]);
    }
    return Math.abs(suma / 2);
  }

  /** Área de una forma en unidades² del SVG. */
  function areaForma(forma, nodo) {
    if (forma.tipo === 'rect') return forma.ancho * forma.alto;
    if (forma.tipo === 'poligono') return areaPoligono(forma.puntos);
    if (forma.tipo === 'via') return nodo.getTotalLength() * forma.grosor;
    return 0;
  }

  function contorno(g, c) {
    crearSvg('rect', { x: c.x, y: c.y, width: c.ancho, height: c.alto, class: 'mp-contorno' }, g);
  }

  /** Vía asfaltada con línea central discontinua. Devuelve el trazado principal. */
  function dibujarVia(g, d, grosor) {
    const via = crearSvg('path', { d, class: 'mp-via', 'stroke-width': grosor }, g);
    crearSvg('path', { d, class: 'mp-via-linea' }, g);
    return via;
  }

  /* ---------- Entorno (no interactivo) ---------- */

  function dibujarEntorno(capa) {
    const g = crearSvg('g', { id: 'mp-entorno' }, capa);
    crearSvg('rect', { x: 0, y: 0, width: D.ancho, height: D.alto, class: 'mp-terreno' }, g);

    // Vecindario residencial al este.
    const rnd = aleatorio('mp-vecindario');
    for (let y = 124; y < 536; y += 15) {
      for (let x = 1190; x < 1270; x += 13) {
        if (rnd() < 0.22) continue;
        crearSvg('rect', {
          x: x + rnd() * 2, y: y + rnd() * 2, width: 8 + rnd() * 3, height: 8 + rnd() * 3,
          fill: elegir(PALETA_CASAS, rnd), class: 'mp-casa',
        }, g);
      }
    }

    // Cancha deportiva.
    crearSvg('rect', { x: 870, y: 98, width: 120, height: 78, class: 'mp-cancha' }, g);
    crearSvg('rect', { x: 876, y: 104, width: 108, height: 66, class: 'mp-cancha-lineas' }, g);
    crearSvg('line', { x1: 930, y1: 104, x2: 930, y2: 170, class: 'mp-cancha-lineas' }, g);
    crearSvg('circle', { cx: 930, cy: 137, r: 9, class: 'mp-cancha-lineas' }, g);

    // Pavimento industrial alrededor de los edificios existentes.
    crearSvg('polygon', {
      points: '300,18 862,18 862,180 905,180 905,272 548,272 548,470 336,470 336,272 300,272',
      class: 'mp-pavimento',
    }, g);

    // Tanques de servicio.
    [[812, 50], [830, 50], [848, 50]].forEach(([cx, cy]) => {
      crearSvg('circle', { cx, cy, r: 8, class: 'mp-tanque' }, g);
      crearSvg('circle', { cx, cy, r: 4, class: 'mp-tanque-tapa' }, g);
    });

    // Carreteras: oeste, sur y autopista al noreste.
    dibujarVia(g, 'M 238 0 L 226 600', 14);
    dibujarVia(g, 'M 0 527 L 1280 527', 24);
    dibujarVia(g, 'M 690 0 L 1280 100', 26);
  }

  /* ---------- Detalles de dibujo por forma ---------- */

  /*
   * La clave coincide con forma.detalle.tipo.
   * Cada función recibe (g, forma, detalle, rnd); la forma es un rectángulo.
   */
  const DETALLES = {
    /** Cubierta en diente de sierra: faldón claro + lucernario oscuro por nave. */
    naves(g, f, d) {
      const ancho = f.ancho / d.naves;
      for (let i = 0; i < d.naves; i++) {
        const x = f.x + i * ancho;
        crearSvg('rect', { x, y: f.y, width: ancho * 0.62, height: f.alto, class: 'mp-nave-faldon' }, g);
        crearSvg('rect', { x: x + ancho * 0.62, y: f.y, width: ancho * 0.38, height: f.alto, class: 'mp-nave-lucernario' }, g);
        crearSvg('line', { x1: x, y1: f.y, x2: x, y2: f.y + f.alto, class: 'mp-junta' }, g);
      }
      contorno(g, f);
    },

    /** Cubierta plana con juntas paralelas y cumbrera opcional. */
    cubierta(g, f, d) {
      const paso = d.paso || 10;
      if (d.orientacion === 'h') {
        for (let y = f.y + paso; y < f.y + f.alto; y += paso) {
          crearSvg('line', { x1: f.x, y1: y, x2: f.x + f.ancho, y2: y, class: 'mp-junta' }, g);
        }
      } else {
        for (let x = f.x + paso; x < f.x + f.ancho; x += paso) {
          crearSvg('line', { x1: x, y1: f.y, x2: x, y2: f.y + f.alto, class: 'mp-junta' }, g);
        }
      }
      if (d.cumbrera) {
        const y = f.y + f.alto / 2;
        crearSvg('line', { x1: f.x, y1: y, x2: f.x + f.ancho, y2: y, class: 'mp-cumbrera' }, g);
      }
      contorno(g, f);
    },

    /** Plazas del nuevo patio, por bloques. Se guardan en `plazas` para el contador de ocupación. */
    plazas(g, f, d) {
      const capacidad = capacidadPatio();
      const rnd = aleatorio('mp-plazas');
      d.bloques.forEach((bloque) => {
        for (let fila = 0; fila < bloque.filas; fila++) {
          const y = bloque.y + fila * PLAZA.pasoFila + Math.floor(fila / 2) * PLAZA.pasillo;
          for (let col = 0; col < bloque.columnas && plazas.length < capacidad; col++) {
            plazas.push(crearSvg('rect', {
              x: bloque.x + col * PLAZA.paso, y, width: PLAZA.ancho, height: PLAZA.alto, rx: 0.6,
              fill: elegir(PALETA_VEHICULOS, rnd), class: 'mp-plaza libre',
            }, g));
          }
        }
      });
      if (Number.isFinite(capacidad) && plazas.length < capacidad) {
        console.warn(`Los bloques del patio tienen ${plazas.length} plazas, menos que la capacidad (${capacidad}).`);
      }
    },

    /** Filas de vehículos aparcados (decorativos). */
    vehiculos(g, f, d, rnd) {
      d.filas.forEach((fila) => {
        for (let x = f.x + 6; x < f.x + f.ancho - 6; x += PLAZA.paso) {
          if (rnd() > (d.ocupacion ?? 0.8)) continue;
          crearSvg('rect', {
            x, y: f.y + fila, width: PLAZA.ancho, height: PLAZA.alto, rx: 0.6,
            fill: elegir(PALETA_VEHICULOS, rnd), class: 'mp-vehiculo',
          }, g);
        }
      });
    },

    /** Contenedores apilados en filas, con pasillos de maniobra. */
    contenedores(g, f, d, rnd) {
      let fila = 0;
      for (let y = f.y + 6; y + 6 < f.y + f.alto - 4; y += 9, fila++) {
        if (fila % 3 === 2) continue; // pasillo
        for (let x = f.x + 6; x + 12 < f.x + f.ancho - 4; x += 14) {
          if (rnd() < 0.2) continue;
          crearSvg('rect', { x, y, width: 12, height: 6, fill: elegir(PALETA_CONTENEDORES, rnd), class: 'mp-contenedor' }, g);
        }
      }
    },

    /** Cobertizo: borde y cumbrera en naranja. */
    cobertizo(g, f) {
      const y = f.y + f.alto / 2;
      crearSvg('line', { x1: f.x + 2, y1: y, x2: f.x + f.ancho - 2, y2: y, class: 'mp-cobertizo-cumbrera' }, g);
      crearSvg('rect', { x: f.x, y: f.y, width: f.ancho, height: f.alto, class: 'mp-cobertizo-borde' }, g);
    },

    /** Caseta de vigilancia con barreras a ambos lados. */
    caseta(g, f) {
      const ancho = 18;
      const x = f.x + f.ancho / 2 - ancho / 2;
      const y = f.y + f.alto / 2;
      crearSvg('line', { x1: f.x + 4, y1: y, x2: x - 2, y2: y, class: 'mp-barrera' }, g);
      crearSvg('line', { x1: x + ancho + 2, y1: y, x2: f.x + f.ancho - 4, y2: y, class: 'mp-barrera' }, g);
      crearSvg('rect', { x, y: y - 6, width: ancho, height: 12, class: 'mp-caseta' }, g);
    },

    /** Árboles repartidos por la forma. */
    arboles(g, f, d, rnd) {
      const c = cajaForma(f);
      const cantidad = Math.round((c.ancho * c.alto * (d.densidad ?? 1)) / 380);
      for (let i = 0; i < cantidad; i++) {
        const r = 4 + rnd() * 3;
        const x = c.x + r + rnd() * (c.ancho - 2 * r);
        const y = c.y + r + rnd() * (c.alto - 2 * r);
        if (!contiene(f, x, y)) continue;
        crearSvg('circle', { cx: x, cy: y, r, class: rnd() < 0.5 ? 'mp-arbol' : 'mp-arbol mp-arbol-oscuro' }, g);
      }
    },
  };

  /* ---------- Zonas ---------- */

  function dibujarForma(g, forma, color) {
    switch (forma.tipo) {
      case 'rect':
        return crearSvg('rect', { x: forma.x, y: forma.y, width: forma.ancho, height: forma.alto, fill: color, class: 'mp-forma' }, g);
      case 'poligono':
        return crearSvg('polygon', { points: forma.puntos, fill: color, class: 'mp-forma' }, g);
      case 'via':
        return dibujarVia(g, forma.d, forma.grosor);
      default:
        console.warn(`Tipo de forma desconocido: ${forma.tipo}`);
        return null;
    }
  }

  function dibujarZonas(capa) {
    D.zonas.forEach((zona) => {
      const categoria = D.categorias[zona.categoria];
      if (!categoria) {
        console.warn(`La zona "${zona.id}" tiene una categoría desconocida: ${zona.categoria}`);
        return;
      }
      const g = crearSvg('g', { id: zona.id, class: 'mp-zona', 'data-zona': zona.id, 'data-categoria': zona.categoria }, capa);
      let area = 0;
      zona.formas.forEach((forma, i) => {
        const nodo = dibujarForma(g, forma, forma.color || zona.color || categoria.color);
        if (!nodo) return;
        area += areaForma(forma, nodo);
        const detalle = forma.detalle;
        if (!detalle) return;
        if (DETALLES[detalle.tipo]) DETALLES[detalle.tipo](g, forma, detalle, aleatorio(`${zona.id}-${i}`));
        else console.warn(`Detalle desconocido en "${zona.id}": ${detalle.tipo}`);
      });
      areas.set(zona.id, zona.area ?? Math.round(area * D.metrosPorUnidad ** 2));
    });
  }

  /* ---------- Llamadas (callouts) ---------- */

  const LLAMADA = { tamano: 10, interlineado: 12, margen: 5 };

  /** Caja blanca con borde, texto en mayúsculas y línea guía hasta el punto señalado. */
  function dibujarLlamadas(capa) {
    D.zonas.forEach((zona) => {
      const ll = zona.llamada;
      if (!ll) return;
      const g = crearSvg('g', { class: 'mp-llamada', 'data-zona': zona.id, 'data-categoria': zona.categoria }, capa);
      const linea = crearSvg('line', { class: 'mp-llamada-linea' }, g);
      const [tx, ty] = ll.objetivo;
      crearSvg('circle', { cx: tx, cy: ty, r: 2.5, class: 'mp-llamada-punto' }, g);
      const caja = crearSvg('rect', { class: 'mp-llamada-caja' }, g);
      const texto = crearSvg('text', { class: 'mp-llamada-texto', 'font-size': LLAMADA.tamano }, g);
      const tspans = ll.lineas.map((contenido, i) => {
        // Cada línea necesita su x antes de medir; si no, se mide como una sola línea continua.
        const tspan = crearSvg('tspan', {
          x: ll.x + LLAMADA.margen,
          y: ll.y + LLAMADA.margen + LLAMADA.tamano * 0.85 + i * LLAMADA.interlineado,
        }, texto);
        tspan.textContent = contenido.toUpperCase();
        return tspan;
      });

      // Mide el texto y mantiene la caja dentro del plano.
      const ancho = texto.getBBox().width + LLAMADA.margen * 2;
      const alto = LLAMADA.margen * 2 + LLAMADA.tamano + (ll.lineas.length - 1) * LLAMADA.interlineado;
      const x = Math.max(4, Math.min(ll.x, D.ancho - 4 - ancho));
      const y = ll.y;
      tspans.forEach((tspan) => tspan.setAttribute('x', x + LLAMADA.margen));
      Object.entries({ x, y, width: ancho, height: alto }).forEach(([k, v]) => caja.setAttribute(k, v));

      // La línea guía sale del lado de la caja más cercano al objetivo.
      let sx;
      let sy;
      if (tx < x) [sx, sy] = [x, y + alto / 2];
      else if (tx > x + ancho) [sx, sy] = [x + ancho, y + alto / 2];
      else [sx, sy] = [tx, ty < y ? y : y + alto];
      Object.entries({ x1: sx, y1: sy, x2: tx, y2: ty }).forEach(([k, v]) => linea.setAttribute(k, v));
    });
  }

  /* ---------- Cuadro del proyecto, leyenda y escala ---------- */

  const formatoNumero = new Intl.NumberFormat('es-MX');
  const ESCALA_METROS = [0, 50, 100, 200];

  function rellenarCuadroProyecto() {
    const patio = zonaPorId(D.zonaPatio);
    document.getElementById('mp-proyecto').textContent = `PROYECTO: ${D.proyecto}`;
    document.getElementById('mp-proyecto-datos').textContent =
      `ÁREA TOTAL: ~${formatoNumero.format(areas.get(D.zonaPatio))} m² // `
      + `CAPACIDAD PATIO: ${formatoNumero.format(patio?.capacidad ?? 0)} UNIDADES`;
  }

  function construirLeyenda() {
    const lista = document.getElementById('mp-leyenda-lista');
    Object.entries(D.categorias).forEach(([clave, categoria]) => {
      const item = document.createElement('li');
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'mp-leyenda-item';
      boton.dataset.categoria = clave;
      const muestra = document.createElement('span');
      muestra.className = 'mp-leyenda-muestra';
      muestra.style.background = categoria.color;
      const nombre = document.createElement('span');
      nombre.textContent = categoria.nombre;
      boton.append(muestra, nombre);
      item.appendChild(boton);
      lista.appendChild(item);
    });
  }

  function construirEscala() {
    const barra = document.getElementById('mp-escala-barra');
    const etiquetas = document.getElementById('mp-escala-etiquetas');
    const maximo = ESCALA_METROS[ESCALA_METROS.length - 1];
    ESCALA_METROS.forEach((metros, i) => {
      if (i > 0) {
        const tramo = document.createElement('span');
        tramo.className = i % 2 ? 'mp-escala-tramo oscuro' : 'mp-escala-tramo';
        tramo.style.width = `${((metros - ESCALA_METROS[i - 1]) / maximo) * 100}%`;
        barra.appendChild(tramo);
      }
      const etiqueta = document.createElement('span');
      etiqueta.style.left = `${(metros / maximo) * 100}%`;
      etiquetas.appendChild(etiqueta);
    });
  }

  /**
   * Ajusta la escala gráfica: la barra mide `maximo` metros con zoom 1 y
   * mantiene su ancho en pantalla; con zoom, las etiquetas se dividen por la escala.
   */
  function actualizarEscala(escala = 1) {
    const ctm = document.getElementById('mp-mapa').getScreenCTM();
    if (!ctm) return;
    const maximo = ESCALA_METROS[ESCALA_METROS.length - 1];
    document.getElementById('mp-escala-barra').style.width = `${(maximo / D.metrosPorUnidad) * ctm.a}px`;
    const etiquetas = document.getElementById('mp-escala-etiquetas').children;
    ESCALA_METROS.forEach((metros, i) => {
      const valor = formatoNumero.format(Math.round(metros / escala));
      etiquetas[i].textContent = i === ESCALA_METROS.length - 1 ? `${valor} m` : valor;
    });
  }

  /* ---------- Ocupación del nuevo patio ---------- */

  /** Marca como ocupadas las primeras `n` plazas. Solo toca las plazas que cambian. */
  function aplicarOcupacion(n) {
    const nuevo = Math.max(0, Math.min(plazas.length, Math.round(n)));
    const desde = Math.min(nuevo, ocupacion);
    const hasta = Math.max(nuevo, ocupacion);
    for (let i = desde; i < hasta; i++) plazas[i].classList.toggle('libre', i >= nuevo);
    ocupacion = nuevo;
  }

  // === INICIO ===
  window.iniciarMasterPlan = function iniciarMasterPlan() {
    dibujarEntorno(document.getElementById('mp-capa-entorno'));
    dibujarZonas(document.getElementById('mp-capa-zonas'));
    dibujarLlamadas(document.getElementById('mp-capa-llamadas'));
    aplicarOcupacion(D.ocupacionInicial);
    rellenarCuadroProyecto();
    construirLeyenda();
    construirEscala();
    actualizarEscala();
    window.addEventListener('resize', () => actualizarEscala());
  };
}());
