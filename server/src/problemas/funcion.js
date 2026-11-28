// Problema 2: encontrar el punto más bajo de una función.
// Usamos la función de rastrigin, que se usa mucho para probar algoritmos de optimización.
// Tiene forma de cartón de huevos: muchos "huecos" pequeños (mínimos locales)
// y un solo hueco más profundo de todos (el mínimo global) en el punto (0, 0), donde vale 0.
// Un algoritmo malo se queda atrapado en el primer hueco que encuentra.

export const LIMITE = 5.12; // Los puntos se buscan entre -5.12 y 5.12 en x y en y

export function rastrigin(x, y) {
  return 20 + x * x - 10 * Math.cos(2 * Math.PI * x) + y * y - 10 * Math.cos(2 * Math.PI * y);
}

// Si un punto se sale del área de búsqueda, lo devuelve al borde
export function limitar(valor) {
  return Math.max(-LIMITE, Math.min(LIMITE, valor));
}
