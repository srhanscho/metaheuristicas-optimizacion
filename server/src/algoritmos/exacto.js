// Algoritmo exacto para la ruta del repartidor (método de held-karp, programación dinámica).
// No es una metaheurística: revisa todas las posibilidades de forma inteligente y siempre da la mejor ruta.
// Lo usamos como referencia para saber qué tan cerca quedan las metaheurísticas del óptimo real.
// Con 12 ciudades es rápido, pero el tiempo crece muchísimo: con 30 ciudades ya sería imposible en la práctica.
import { CIUDADES, DISTANCIAS, longitudRuta } from "../problemas/ruta.js";

let guardado = null; // El resultado no cambia, así que se calcula una sola vez

export function rutaOptima() {
  if (guardado) return guardado;
  const n = CIUDADES.length;
  const todas = 1 << n; // Cada número de 0 a 2^n representa un grupo de ciudades visitadas

  // costo[grupo][j]: distancia mínima para salir de la ciudad 0, visitar el grupo y terminar en j
  const costo = Array.from({ length: todas }, () => new Array(n).fill(Infinity));
  const anterior = Array.from({ length: todas }, () => new Array(n).fill(-1));
  costo[1][0] = 0; // Al principio solo hemos visitado la ciudad 0

  for (let grupo = 1; grupo < todas; grupo++) {
    if (!(grupo & 1)) continue; // Todos los grupos deben incluir la ciudad de salida
    for (let j = 0; j < n; j++) {
      if (costo[grupo][j] === Infinity) continue;
      // Probamos ir desde j a cada ciudad k que todavía no está en el grupo
      for (let k = 0; k < n; k++) {
        if (grupo & (1 << k)) continue;
        const nuevoGrupo = grupo | (1 << k);
        const nuevoCosto = costo[grupo][j] + DISTANCIAS[j][k];
        if (nuevoCosto < costo[nuevoGrupo][k]) {
          costo[nuevoGrupo][k] = nuevoCosto;
          anterior[nuevoGrupo][k] = j;
        }
      }
    }
  }

  // Elegimos la última ciudad que da el menor total al volver a la ciudad 0
  let ultima = 1;
  for (let j = 1; j < n; j++) {
    if (costo[todas - 1][j] + DISTANCIAS[j][0] < costo[todas - 1][ultima] + DISTANCIAS[ultima][0]) ultima = j;
  }

  // Reconstruimos la ruta caminando hacia atrás
  const ruta = [];
  let grupo = todas - 1;
  let actual = ultima;
  while (actual !== -1) {
    ruta.unshift(actual);
    const previo = anterior[grupo][actual];
    grupo &= ~(1 << actual);
    actual = previo;
  }

  guardado = { ruta, distancia: longitudRuta(ruta) };
  return guardado;
}
