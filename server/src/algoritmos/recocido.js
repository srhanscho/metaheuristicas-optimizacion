// Recocido simulado (sa) aplicado a la ruta del repartidor.
// Idea: imitar cómo se enfría un metal. Cuando está caliente, los átomos se mueven libremente;
// al enfriarse despacio se acomodan en una estructura muy ordenada.
// Aquí la "temperatura" decide qué tan dispuestos estamos a aceptar una ruta PEOR.
// Al principio (caliente) aceptamos muchas, y eso permite escapar de malas soluciones.
// Al final (frío) casi solo aceptamos mejoras.
import { crearAleatorio, enteroAleatorio, barajar } from "../aleatorio.js";
import { CIUDADES, longitudRuta, empezarEnBarranquilla } from "../problemas/ruta.js";
import { leer, cadaCuantas, invertirTramo } from "./utilidades.js";

export function recocido(parametros = {}) {
  const aleatorio = crearAleatorio(leer(parametros, "semilla", 1, 1, 99999));
  const pasos = leer(parametros, "iteraciones", 4000, 100, 20000);
  let temperatura = leer(parametros, "temperatura", 400, 1, 5000);
  const enfriamiento = leer(parametros, "enfriamiento", 0.998, 0.9, 0.99999);
  const cada = cadaCuantas(pasos);
  const historia = [];

  // Empezamos con una ruta al azar
  let actual = barajar(aleatorio, CIUDADES.map((_, i) => i));
  let distanciaActual = longitudRuta(actual);
  let mejor = actual;
  let mejorDistancia = distanciaActual;
  let aceptadasPeores = 0;

  for (let paso = 0; paso <= pasos; paso++) {
    if (paso % cada === 0 || paso === pasos) {
      historia.push({
        iteracion: paso,
        mejorValor: mejorDistancia,
        valorActual: distanciaActual,
        ruta: empezarEnBarranquilla(actual),
        temperatura,
        aceptadasPeores,
      });
    }
    if (paso === pasos) break;

    // Vecino: la misma ruta con un tramo invertido
    let i = enteroAleatorio(aleatorio, actual.length);
    let j = enteroAleatorio(aleatorio, actual.length);
    if (i > j) [i, j] = [j, i];
    const vecino = invertirTramo(actual, i, j);
    const distanciaVecino = longitudRuta(vecino);
    const diferencia = distanciaVecino - distanciaActual;

    // Si el vecino es mejor se acepta siempre.
    // Si es peor se acepta con probabilidad e^(-diferencia / temperatura), que baja al enfriarse.
    if (diferencia < 0 || aleatorio() < Math.exp(-diferencia / temperatura)) {
      if (diferencia > 0) aceptadasPeores++;
      actual = vecino;
      distanciaActual = distanciaVecino;
      if (distanciaActual < mejorDistancia) {
        mejor = actual;
        mejorDistancia = distanciaActual;
      }
    }

    temperatura *= enfriamiento; // Enfriamos un poco en cada paso
  }

  return {
    algoritmo: "recocido",
    problema: "ruta",
    historia,
    mejor: { ruta: empezarEnBarranquilla(mejor), valor: mejorDistancia },
  };
}
