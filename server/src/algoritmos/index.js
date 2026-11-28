// Reúne los seis algoritmos en un solo lugar para que el servidor los pueda llamar por nombre
import { genetico } from "./genetico.js";
import { recocido } from "./recocido.js";
import { enjambre } from "./enjambre.js";
import { hormigas } from "./hormigas.js";
import { tabu } from "./tabu.js";
import { diferencial } from "./diferencial.js";

export const ALGORITMOS = { genetico, recocido, enjambre, hormigas, tabu, diferencial };

// Ejecuta un algoritmo y mide cuánto tardó en milisegundos
export function ejecutarAlgoritmo(nombre, parametros = {}) {
  const algoritmo = ALGORITMOS[nombre];
  if (!algoritmo) throw new Error(`El algoritmo "${nombre}" no existe.`);
  const inicio = performance.now();
  const resultado = algoritmo(parametros);
  resultado.tiempoMs = Number((performance.now() - inicio).toFixed(1));
  return resultado;
}
