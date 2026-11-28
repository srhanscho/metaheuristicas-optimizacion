// Evolución diferencial (de) aplicada a la función de rastrigin.
// Idea: es un algoritmo evolutivo, pero la mutación usa la DIFERENCIA entre puntos de la población.
// Para cada punto se crea un candidato así: se toman otros tres puntos a, b y c,
// y el candidato es a + F * (b - c). Después se mezcla con el punto original (cruce)
// y si el candidato es mejor, lo reemplaza. Si no, el original se queda.
import { crearAleatorio, enteroAleatorio } from "../aleatorio.js";
import { rastrigin, limitar, LIMITE } from "../problemas/funcion.js";
import { leer, cadaCuantas } from "./utilidades.js";

const redondear = valor => Number(valor.toFixed(4));

export function diferencial(parametros = {}) {
  const aleatorio = crearAleatorio(leer(parametros, "semilla", 1, 1, 99999));
  const tamano = leer(parametros, "poblacion", 30, 5, 200);
  const iteraciones = leer(parametros, "iteraciones", 80, 5, 1000);
  const F = leer(parametros, "factor", 0.8, 0.1, 2); // Qué tanto se estira la diferencia
  const CR = leer(parametros, "cruce", 0.9, 0, 1); // Probabilidad de tomar cada coordenada del candidato
  const cada = cadaCuantas(iteraciones);
  const historia = [];

  // Población inicial: puntos al azar dentro del mapa
  let poblacion = Array.from({ length: tamano }, () => {
    const punto = [(aleatorio() * 2 - 1) * LIMITE, (aleatorio() * 2 - 1) * LIMITE];
    return { punto, valor: rastrigin(...punto) };
  });

  // Escoge un índice al azar que no esté en la lista de prohibidos
  function otroIndice(prohibidos) {
    let indice;
    do indice = enteroAleatorio(aleatorio, tamano);
    while (prohibidos.includes(indice));
    return indice;
  }

  const mejorDe = lista => lista.reduce((a, b) => (b.valor < a.valor ? b : a));

  for (let iteracion = 0; iteracion <= iteraciones; iteracion++) {
    const mejor = mejorDe(poblacion);
    if (iteracion % cada === 0 || iteracion === iteraciones) {
      historia.push({
        iteracion,
        mejorValor: mejor.valor,
        mejorPunto: mejor.punto.map(redondear),
        puntos: poblacion.map(p => p.punto.map(redondear)),
      });
    }
    if (iteracion === iteraciones) break;

    poblacion = poblacion.map((actual, i) => {
      // Mutación: candidato = a + F * (b - c)
      const a = poblacion[otroIndice([i])];
      const b = poblacion[otroIndice([i, poblacion.indexOf(a)])];
      const c = poblacion[otroIndice([i, poblacion.indexOf(a), poblacion.indexOf(b)])];
      const mutante = [0, 1].map(d => limitar(a.punto[d] + F * (b.punto[d] - c.punto[d])));

      // Cruce: cada coordenada viene del mutante con probabilidad CR.
      // Una coordenada al azar siempre viene del mutante, para que el candidato no sea igual al original.
      const fija = enteroAleatorio(aleatorio, 2);
      const candidato = [0, 1].map(d => (aleatorio() < CR || d === fija ? mutante[d] : actual.punto[d]));
      const valor = rastrigin(...candidato);

      // Selección: se queda el mejor de los dos
      return valor <= actual.valor ? { punto: candidato, valor } : actual;
    });
  }

  const mejor = mejorDe(poblacion);
  return {
    algoritmo: "diferencial",
    problema: "funcion",
    historia,
    mejor: { punto: mejor.punto.map(redondear), valor: mejor.valor },
  };
}
