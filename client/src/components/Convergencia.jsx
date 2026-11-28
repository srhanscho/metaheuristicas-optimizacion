// Gráfica de convergencia: muestra cómo baja el mejor valor a medida que pasan las iteraciones.
// Si el algoritmo tiene un valor "actual" (recocido y tabú) o un promedio (genético), también los dibuja.

const ANCHO = 560;
const ALTO = 200;
const M = { arriba: 14, derecha: 14, abajo: 28, izquierda: 52 };

export default function Convergencia({ historia, cuadro, referencia }) {
  const ultimo = historia[historia.length - 1].iteracion;

  // Juntamos todos los valores para saber el rango del eje y
  const valores = historia.flatMap(h => [h.mejorValor, h.valorActual, h.promedio].filter(v => v !== undefined));
  if (referencia !== undefined) valores.push(referencia);
  const minimo = Math.min(...valores);
  const maximo = Math.max(...valores);
  const rango = maximo - minimo || 1;

  // Convierte iteración y valor a una posición dentro de la gráfica
  const x = iteracion => M.izquierda + (iteracion / (ultimo || 1)) * (ANCHO - M.izquierda - M.derecha);
  const y = valor => M.arriba + (1 - (valor - minimo) / rango) * (ALTO - M.arriba - M.abajo);

  // Arma la línea solo con los puntos que ya pasaron, para que se vaya dibujando con la animación
  const linea = campo =>
    historia
      .slice(0, cuadro + 1)
      .filter(h => h[campo] !== undefined)
      .map(h => `${x(h.iteracion).toFixed(1)},${y(h[campo]).toFixed(1)}`)
      .join(" ");

  const actual = historia[cuadro];

  return (
    <svg className="convergencia" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label="Gráfica de convergencia">
      {/* Ejes con el valor máximo y mínimo */}
      <line className="eje" x1={M.izquierda} y1={ALTO - M.abajo} x2={ANCHO - M.derecha} y2={ALTO - M.abajo} />
      <text className="eje-texto" x={M.izquierda - 6} y={M.arriba + 4} textAnchor="end">{maximo.toFixed(0)}</text>
      <text className="eje-texto" x={M.izquierda - 6} y={ALTO - M.abajo} textAnchor="end">{minimo.toFixed(minimo < 10 ? 1 : 0)}</text>
      <text className="eje-texto" x={ANCHO - M.derecha} y={ALTO - 8} textAnchor="end">iteración {ultimo}</text>
      <text className="eje-texto" x={M.izquierda} y={ALTO - 8}>0</text>

      {/* Línea punteada con el valor óptimo, para ver qué tan cerca llega el algoritmo */}
      {referencia !== undefined && (
        <line className="referencia" x1={M.izquierda} y1={y(referencia)} x2={ANCHO - M.derecha} y2={y(referencia)} />
      )}

      <polyline className="linea-promedio" points={linea("promedio")} />
      <polyline className="linea-actual" points={linea("valorActual")} />
      <polyline className="linea-mejor" points={linea("mejorValor")} />

      {/* Línea vertical que marca en qué iteración va la animación */}
      <line className="cursor" x1={x(actual.iteracion)} y1={M.arriba} x2={x(actual.iteracion)} y2={ALTO - M.abajo} />
      <circle className="punto-mejor" cx={x(actual.iteracion)} cy={y(actual.mejorValor)} r="4" />
    </svg>
  );
}
