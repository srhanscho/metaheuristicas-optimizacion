// Optimización por enjambre de partículas (pso) aplicada a la función de rastrigin.
// Idea: imitar una bandada de pájaros buscando comida. Cada partícula es un punto que vuela por el mapa.
// En cada paso cambia su velocidad mezclando tres cosas:
// 1. Su inercia (seguir hacia donde iba).
// 2. Su propia memoria (volver hacia el mejor punto que ella ha encontrado).
// 3. El grupo (ir hacia el mejor punto que ha encontrado todo el enjambre).
import { crearAleatorio } from "../aleatorio.js";
import { rastrigin, limitar, LIMITE } from "../problemas/funcion.js";
import { leer, cadaCuantas } from "./utilidades.js";

const redondear = valor => Number(valor.toFixed(4));

export function enjambre(parametros = {}) {
  const aleatorio = crearAleatorio(leer(parametros, "semilla", 1, 1, 99999));
  const numParticulas = leer(parametros, "poblacion", 30, 5, 200);
  const iteraciones = leer(parametros, "iteraciones", 80, 5, 1000);
  const inercia = leer(parametros, "inercia", 0.72, 0, 1.2);
  const c1 = 1.49; // Cuánto confía en su propia memoria
  const c2 = 1.49; // Cuánto confía en el grupo
  const cada = cadaCuantas(iteraciones);
  const historia = [];

  // Cada partícula empieza en un punto al azar con una velocidad pequeña al azar
  const particulas = Array.from({ length: numParticulas }, () => {
    const x = (aleatorio() * 2 - 1) * LIMITE;
    const y = (aleatorio() * 2 - 1) * LIMITE;
    return { x, y, vx: aleatorio() - 0.5, vy: aleatorio() - 0.5, mejorX: x, mejorY: y, mejorValor: rastrigin(x, y) };
  });

  // El mejor punto de todo el enjambre
  let global = particulas.reduce((a, b) => (b.mejorValor < a.mejorValor ? b : a));
  let globalX = global.mejorX;
  let globalY = global.mejorY;
  let globalValor = global.mejorValor;

  for (let iteracion = 0; iteracion <= iteraciones; iteracion++) {
    if (iteracion % cada === 0 || iteracion === iteraciones) {
      historia.push({
        iteracion,
        mejorValor: globalValor,
        mejorPunto: [redondear(globalX), redondear(globalY)],
        puntos: particulas.map(p => [redondear(p.x), redondear(p.y)]),
      });
    }
    if (iteracion === iteraciones) break;

    for (const p of particulas) {
      // Nueva velocidad = inercia + atracción a su mejor punto + atracción al mejor del grupo
      p.vx = inercia * p.vx + c1 * aleatorio() * (p.mejorX - p.x) + c2 * aleatorio() * (globalX - p.x);
      p.vy = inercia * p.vy + c1 * aleatorio() * (p.mejorY - p.y) + c2 * aleatorio() * (globalY - p.y);

      // Nueva posición = posición + velocidad, sin salirse del mapa
      p.x = limitar(p.x + p.vx);
      p.y = limitar(p.y + p.vy);

      // Si encontró un punto más bajo, actualiza su memoria y quizá la del grupo
      const valor = rastrigin(p.x, p.y);
      if (valor < p.mejorValor) {
        p.mejorValor = valor;
        p.mejorX = p.x;
        p.mejorY = p.y;
      }
      if (valor < globalValor) {
        globalValor = valor;
        globalX = p.x;
        globalY = p.y;
      }
    }
  }

  return {
    algoritmo: "enjambre",
    problema: "funcion",
    historia,
    mejor: { punto: [redondear(globalX), redondear(globalY)], valor: globalValor },
  };
}
