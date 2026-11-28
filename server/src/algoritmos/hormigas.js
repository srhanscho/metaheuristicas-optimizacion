// Optimización por colonia de hormigas (aco) aplicada a la ruta del repartidor.
// Idea: las hormigas reales dejan feromona en el camino. Los caminos cortos se recorren más rápido,
// así que acumulan más feromona y atraen a más hormigas. Con el tiempo, la colonia "descubre" el camino corto.
// Aquí cada hormiga arma una ruta eligiendo la siguiente ciudad según dos cosas:
// la feromona del camino y qué tan cerca está esa ciudad.
import { crearAleatorio, enteroAleatorio } from "../aleatorio.js";
import { CIUDADES, DISTANCIAS, longitudRuta, empezarEnBarranquilla } from "../problemas/ruta.js";
import { leer, cadaCuantas } from "./utilidades.js";

export function hormigas(parametros = {}) {
  const aleatorio = crearAleatorio(leer(parametros, "semilla", 1, 1, 99999));
  const numHormigas = leer(parametros, "hormigas", 15, 2, 100);
  const iteraciones = leer(parametros, "iteraciones", 60, 5, 500);
  const evaporacion = leer(parametros, "evaporacion", 0.5, 0.01, 0.99);
  const alfa = 1; // Importancia de la feromona
  const beta = 3; // Importancia de la cercanía
  const n = CIUDADES.length;
  const cada = cadaCuantas(iteraciones);
  const historia = [];

  // Al principio todos los caminos tienen la misma feromona
  let feromona = Array.from({ length: n }, () => new Array(n).fill(1));
  let mejorRuta = null;
  let mejorDistancia = Infinity;

  // Una hormiga construye una ruta paso a paso
  function construirRuta() {
    const ruta = [enteroAleatorio(aleatorio, n)];
    const visitadas = new Set(ruta);
    while (ruta.length < n) {
      const actual = ruta[ruta.length - 1];
      // Atractivo de cada ciudad pendiente = feromona^alfa * (1 / distancia)^beta
      const opciones = [];
      let total = 0;
      for (let ciudad = 0; ciudad < n; ciudad++) {
        if (visitadas.has(ciudad)) continue;
        const atractivo = feromona[actual][ciudad] ** alfa * (1 / DISTANCIAS[actual][ciudad]) ** beta;
        opciones.push({ ciudad, atractivo });
        total += atractivo;
      }
      // Ruleta: las ciudades más atractivas tienen más probabilidad, pero no es seguro que salgan
      let tiro = aleatorio() * total;
      let elegida = opciones[opciones.length - 1].ciudad;
      for (const opcion of opciones) {
        tiro -= opcion.atractivo;
        if (tiro <= 0) {
          elegida = opcion.ciudad;
          break;
        }
      }
      ruta.push(elegida);
      visitadas.add(elegida);
    }
    return ruta;
  }

  for (let iteracion = 0; iteracion < iteraciones; iteracion++) {
    // Todas las hormigas arman su ruta
    const rutas = Array.from({ length: numHormigas }, () => {
      const ruta = construirRuta();
      return { ruta, distancia: longitudRuta(ruta) };
    });

    for (const r of rutas) {
      if (r.distancia < mejorDistancia) {
        mejorDistancia = r.distancia;
        mejorRuta = r.ruta;
      }
    }

    // La feromona se evapora un poco en todos los caminos
    feromona = feromona.map(fila => fila.map(valor => valor * (1 - evaporacion)));

    // Cada hormiga deja feromona en su ruta: más feromona mientras más corta sea la ruta
    for (const r of rutas) {
      const deposito = 100 / r.distancia;
      for (let i = 0; i < n; i++) {
        const a = r.ruta[i];
        const b = r.ruta[(i + 1) % n];
        feromona[a][b] += deposito;
        feromona[b][a] += deposito;
      }
    }

    if (iteracion % cada === 0 || iteracion === iteraciones - 1) {
      // Guardamos la feromona en escala de 0 a 1 para poder dibujar el grosor de cada camino
      const maximo = Math.max(...feromona.flat());
      historia.push({
        iteracion: iteracion + 1,
        mejorValor: mejorDistancia,
        ruta: empezarEnBarranquilla(mejorRuta),
        feromona: feromona.map(fila => fila.map(valor => Number((valor / maximo).toFixed(3)))),
      });
    }
  }

  return {
    algoritmo: "hormigas",
    problema: "ruta",
    historia,
    mejor: { ruta: empezarEnBarranquilla(mejorRuta), valor: mejorDistancia },
  };
}
