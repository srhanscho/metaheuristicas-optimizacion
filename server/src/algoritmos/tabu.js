// Búsqueda tabú (ts) aplicada a la ruta del repartidor.
// Idea: buscar con memoria. En cada paso revisamos todos los vecinos (rutas con dos ciudades intercambiadas)
// y nos movemos al mejor, aunque sea peor que la ruta actual.
// Para no devolvernos y dar vueltas en círculo, guardamos los últimos movimientos en una "lista tabú"
// y no los podemos repetir por unos pasos. Solo se rompe esa regla si el movimiento da la mejor ruta vista.
import { crearAleatorio, barajar } from "../aleatorio.js";
import { CIUDADES, longitudRuta, empezarEnBarranquilla } from "../problemas/ruta.js";
import { leer, cadaCuantas } from "./utilidades.js";

export function tabu(parametros = {}) {
  const aleatorio = crearAleatorio(leer(parametros, "semilla", 1, 1, 99999));
  const iteraciones = leer(parametros, "iteraciones", 100, 5, 1000);
  const duracionTabu = leer(parametros, "tenencia", 8, 1, 50); // Cuántos pasos queda prohibido un movimiento
  const n = CIUDADES.length;
  const cada = cadaCuantas(iteraciones);
  const historia = [];

  let actual = barajar(aleatorio, CIUDADES.map((_, i) => i));
  let distanciaActual = longitudRuta(actual);
  let mejor = actual;
  let mejorDistancia = distanciaActual;
  const listaTabu = new Map(); // Movimiento "a-b" -> iteración hasta la que está prohibido

  for (let iteracion = 0; iteracion <= iteraciones; iteracion++) {
    if (iteracion % cada === 0 || iteracion === iteraciones) {
      historia.push({
        iteracion,
        mejorValor: mejorDistancia,
        valorActual: distanciaActual,
        ruta: empezarEnBarranquilla(actual),
        tabu: [...listaTabu.entries()]
          .filter(([, hasta]) => hasta > iteracion)
          .map(([movimiento]) => movimiento.split("-").map(i => CIUDADES[i].nombre)),
      });
    }
    if (iteracion === iteraciones) break;

    // Revisamos todos los intercambios posibles de dos ciudades
    let mejorVecino = null;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const vecino = [...actual];
        [vecino[i], vecino[j]] = [vecino[j], vecino[i]];
        const distancia = longitudRuta(vecino);
        const clave = [actual[i], actual[j]].sort((a, b) => a - b).join("-");
        const esTabu = (listaTabu.get(clave) ?? -1) > iteracion;

        // Criterio de aspiración: un movimiento tabú se permite si da la mejor ruta encontrada hasta ahora
        if (esTabu && distancia >= mejorDistancia) continue;
        if (!mejorVecino || distancia < mejorVecino.distancia) mejorVecino = { ruta: vecino, distancia, clave };
      }
    }
    if (!mejorVecino) continue; // Todos los movimientos eran tabú

    // Nos movemos al mejor vecino y prohibimos ese intercambio por unos pasos
    actual = mejorVecino.ruta;
    distanciaActual = mejorVecino.distancia;
    listaTabu.set(mejorVecino.clave, iteracion + duracionTabu);

    if (distanciaActual < mejorDistancia) {
      mejor = actual;
      mejorDistancia = distanciaActual;
    }
  }

  return {
    algoritmo: "tabu",
    problema: "ruta",
    historia,
    mejor: { ruta: empezarEnBarranquilla(mejor), valor: mejorDistancia },
  };
}
