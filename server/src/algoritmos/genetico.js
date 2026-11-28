// Algoritmo genético (ga) aplicado a la ruta del repartidor.
// Idea: imitar la evolución. Tenemos una población de rutas; las mejores tienen más chance de ser "padres",
// se combinan para crear "hijos" y de vez en cuando un hijo sufre una mutación.
// Generación tras generación la población se va llenando de rutas más cortas.
import { crearAleatorio, enteroAleatorio, barajar } from "../aleatorio.js";
import { CIUDADES, longitudRuta, empezarEnBarranquilla } from "../problemas/ruta.js";
import { leer, cadaCuantas, invertirTramo } from "./utilidades.js";

// Selección por torneo: se escogen 3 rutas al azar y gana la más corta
function torneo(aleatorio, poblacion) {
  let ganadora = poblacion[enteroAleatorio(aleatorio, poblacion.length)];
  for (let i = 0; i < 2; i++) {
    const rival = poblacion[enteroAleatorio(aleatorio, poblacion.length)];
    if (rival.distancia < ganadora.distancia) ganadora = rival;
  }
  return ganadora;
}

// Cruce de orden (ox): el hijo copia un tramo del padre 1
// y completa las ciudades que faltan en el orden en que aparecen en el padre 2.
// Así el hijo nunca repite ciudades ni se salta ninguna.
function cruzar(aleatorio, padre1, padre2) {
  const n = padre1.length;
  let inicio = enteroAleatorio(aleatorio, n);
  let fin = enteroAleatorio(aleatorio, n);
  if (inicio > fin) [inicio, fin] = [fin, inicio];

  const hijo = new Array(n).fill(-1);
  for (let i = inicio; i <= fin; i++) hijo[i] = padre1[i];

  const faltantes = padre2.filter(ciudad => !hijo.includes(ciudad));
  let k = 0;
  for (let i = 0; i < n; i++) {
    if (hijo[i] === -1) hijo[i] = faltantes[k++];
  }
  return hijo;
}

export function genetico(parametros = {}) {
  const aleatorio = crearAleatorio(leer(parametros, "semilla", 1, 1, 99999));
  const tamano = leer(parametros, "poblacion", 60, 10, 300);
  const generaciones = leer(parametros, "iteraciones", 120, 10, 1000);
  const probMutacion = leer(parametros, "mutacion", 0.2, 0, 1);
  const ciudades = CIUDADES.map((_, i) => i);
  const historia = [];
  const paso = cadaCuantas(generaciones);

  // Paso 1: crear la población inicial con rutas al azar
  let poblacion = Array.from({ length: tamano }, () => {
    const ruta = barajar(aleatorio, ciudades);
    return { ruta, distancia: longitudRuta(ruta) };
  });

  for (let generacion = 0; generacion <= generaciones; generacion++) {
    poblacion.sort((a, b) => a.distancia - b.distancia); // La mejor ruta queda de primera

    if (generacion % paso === 0 || generacion === generaciones) {
      const promedio = poblacion.reduce((suma, r) => suma + r.distancia, 0) / tamano;
      historia.push({
        iteracion: generacion,
        mejorValor: poblacion[0].distancia,
        ruta: empezarEnBarranquilla(poblacion[0].ruta),
        promedio,
      });
    }
    if (generacion === generaciones) break;

    // Paso 2: elitismo, las 2 mejores pasan directo a la siguiente generación
    const nueva = poblacion.slice(0, 2);

    // Paso 3: llenar el resto con hijos de padres elegidos por torneo
    while (nueva.length < tamano) {
      let hijo = cruzar(aleatorio, torneo(aleatorio, poblacion).ruta, torneo(aleatorio, poblacion).ruta);

      // Paso 4: mutación, a veces se invierte un tramo al azar
      if (aleatorio() < probMutacion) {
        let i = enteroAleatorio(aleatorio, hijo.length);
        let j = enteroAleatorio(aleatorio, hijo.length);
        if (i > j) [i, j] = [j, i];
        hijo = invertirTramo(hijo, i, j);
      }
      nueva.push({ ruta: hijo, distancia: longitudRuta(hijo) });
    }
    poblacion = nueva;
  }

  return {
    algoritmo: "genetico",
    problema: "ruta",
    historia,
    mejor: { ruta: empezarEnBarranquilla(poblacion[0].ruta), valor: poblacion[0].distancia },
  };
}
