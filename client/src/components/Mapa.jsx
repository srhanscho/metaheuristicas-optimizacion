// Dibuja las ciudades del caribe y la ruta del repartidor.
// También puede dibujar la feromona (colonia de hormigas) y la ruta óptima como referencia.

const ANCHO = 640;
const ALTO = 520;
const MARGEN = 60;

// Límites del mapa en grados (un poco más grandes que las ciudades para que no queden en el borde)
const LON_MIN = -76.1;
const LON_MAX = -72.0;
const LAT_MIN = 8.5;
const LAT_MAX = 11.9;

// Algunas ciudades están muy cerca y sus nombres se montan, así que les damos otra posición.
// Las que no están aquí llevan el nombre a la derecha (o a la izquierda si quedan en el borde este).
const POSICION_ETIQUETA = {
  Barranquilla: "izquierda",
  Magangué: "abajo",
  Sincelejo: "arriba",
};

// Calcula dónde va el texto de una ciudad y con qué alineación
function ubicarEtiqueta(ciudad, x, y) {
  const posicion = POSICION_ETIQUETA[ciudad.nombre] ?? (ciudad.lon > -73.5 ? "izquierda" : "derecha");
  if (posicion === "izquierda") return { x: x - 13, y: y + 5, ancla: "end" };
  if (posicion === "abajo") return { x, y: y + 24, ancla: "middle" };
  if (posicion === "arriba") return { x, y: y - 13, ancla: "middle" };
  return { x: x + 13, y: y + 5, ancla: "start" };
}

// Convierte latitud y longitud a una posición x, y dentro del dibujo
function proyectar(ciudad) {
  const x = MARGEN + ((ciudad.lon - LON_MIN) / (LON_MAX - LON_MIN)) * (ANCHO - 2 * MARGEN);
  const y = MARGEN + ((LAT_MAX - ciudad.lat) / (LAT_MAX - LAT_MIN)) * (ALTO - 2 * MARGEN);
  return [x, y];
}

// Arma el texto de puntos "x1,y1 x2,y2 ..." que necesita el polígono de svg
function puntosDeRuta(ruta, posiciones) {
  return ruta.map(i => posiciones[i].join(",")).join(" ");
}

export default function Mapa({ ciudades, ruta, feromona, optimo, mostrarOptimo }) {
  const posiciones = ciudades.map(proyectar);

  // Para la feromona dibujamos una línea por cada par de ciudades, más gruesa mientras más feromona tenga
  const caminos = [];
  if (feromona) {
    for (let a = 0; a < ciudades.length; a++) {
      for (let b = a + 1; b < ciudades.length; b++) {
        if (feromona[a][b] > 0.04) caminos.push({ a, b, fuerza: feromona[a][b] });
      }
    }
  }

  return (
    <svg className="mapa" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label="Mapa de la ruta entre ciudades del Caribe colombiano">
      {caminos.map(({ a, b, fuerza }) => (
        <line
          key={`${a}-${b}`}
          className="feromona"
          x1={posiciones[a][0]}
          y1={posiciones[a][1]}
          x2={posiciones[b][0]}
          y2={posiciones[b][1]}
          strokeWidth={1 + fuerza * 9}
          opacity={0.15 + fuerza * 0.6}
        />
      ))}

      {mostrarOptimo && optimo && <polygon className="ruta-optima" points={puntosDeRuta(optimo, posiciones)} />}

      {ruta && <polygon className="ruta" points={puntosDeRuta(ruta, posiciones)} />}

      {ciudades.map((ciudad, i) => {
        const [x, y] = posiciones[i];
        const orden = ruta ? ruta.indexOf(i) : -1;
        const esInicio = i === 0;
        const etiqueta = ubicarEtiqueta(ciudad, x, y);
        return (
          <g key={ciudad.nombre} className={esInicio ? "ciudad inicio" : "ciudad"}>
            <circle cx={x} cy={y} r={esInicio ? 9 : 6} />
            <text x={etiqueta.x} y={etiqueta.y} textAnchor={etiqueta.ancla}>
              {ciudad.nombre}
              {orden > 0 && <tspan className="orden"> {orden}</tspan>}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
