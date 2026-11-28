// Dibuja el "terreno" de la función de rastrigin visto desde arriba, como un mapa de calor.
// Las zonas oscuras son valles (valores bajos) y las claras son montañas (valores altos).
// Encima se dibujan los puntos de la población y el mejor punto encontrado.
import { useEffect, useRef } from "react";

const RESOLUCION = 260; // Cuántos píxeles tiene el mapa de calor por lado

function rastrigin(x, y) {
  return 20 + x * x - 10 * Math.cos(2 * Math.PI * x) + y * y - 10 * Math.cos(2 * Math.PI * y);
}

export default function Terreno({ limite, puntos, mejorPunto }) {
  const lienzo = useRef(null);

  // El mapa de calor no cambia, así que se pinta una sola vez
  useEffect(() => {
    const contexto = lienzo.current.getContext("2d");
    const imagen = contexto.createImageData(RESOLUCION, RESOLUCION);
    for (let fila = 0; fila < RESOLUCION; fila++) {
      for (let col = 0; col < RESOLUCION; col++) {
        const x = (col / (RESOLUCION - 1)) * 2 * limite - limite;
        const y = limite - (fila / (RESOLUCION - 1)) * 2 * limite;
        // El valor máximo de rastrigin en esta zona es cerca de 80; lo pasamos a un número de 0 a 1
        const t = Math.min(rastrigin(x, y) / 80, 1);
        // Mezcla entre un verde muy oscuro (valles) y un verde muy claro (montañas)
        const k = (fila * RESOLUCION + col) * 4;
        imagen.data[k] = 22 + t * (232 - 22);
        imagen.data[k + 1] = 52 + t * (238 - 52);
        imagen.data[k + 2] = 45 + t * (228 - 45);
        imagen.data[k + 3] = 255;
      }
    }
    contexto.putImageData(imagen, 0, 0);
  }, [limite]);

  // Convierte una coordenada de la función (-5.12 a 5.12) a porcentaje de la imagen (0 a 100)
  const aX = x => ((x + limite) / (2 * limite)) * 100;
  const aY = y => ((limite - y) / (2 * limite)) * 100;

  return (
    <div className="terreno">
      <canvas ref={lienzo} width={RESOLUCION} height={RESOLUCION} aria-hidden="true" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Población de puntos sobre la función de Rastrigin">
        {/* La cruz marca dónde está el verdadero mínimo, en (0, 0) */}
        <g className="minimo-real">
          <line x1="47" y1="50" x2="53" y2="50" />
          <line x1="50" y1="47" x2="50" y2="53" />
        </g>
        {puntos?.map(([x, y], i) => (
          <circle key={i} className="particula" cx={aX(x)} cy={aY(y)} r="1.1" />
        ))}
        {mejorPunto && <circle className="mejor-punto" cx={aX(mejorPunto[0])} cy={aY(mejorPunto[1])} r="1.9" />}
      </svg>
    </div>
  );
}
