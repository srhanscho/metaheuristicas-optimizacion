// Funciones pequeñas que usan varios algoritmos

// Lee un parámetro que mandó el usuario.
// Si no viene o no es un número usa el valor por defecto, y si se pasa de los límites lo ajusta.
// Así nadie puede pedir, por ejemplo, un millón de iteraciones y dejar el servidor colgado.
export function leer(parametros, nombre, porDefecto, minimo, maximo) {
  const valor = Number(parametros?.[nombre]);
  if (!Number.isFinite(valor)) return porDefecto;
  return Math.min(maximo, Math.max(minimo, valor));
}

// Decide cada cuántas iteraciones se guarda una foto del proceso.
// Guardamos como máximo unas 120 fotos para que la respuesta no pese demasiado.
export function cadaCuantas(totalIteraciones) {
  return Math.max(1, Math.ceil(totalIteraciones / 120));
}

// Invierte un tramo de la ruta entre las posiciones i y j (movimiento llamado 2-opt).
// Ejemplo: [A, B, C, D, E] invirtiendo de 1 a 3 queda [A, D, C, B, E].
// Sirve para "desenredar" una ruta que se cruza a sí misma.
export function invertirTramo(ruta, i, j) {
  const nueva = [...ruta];
  while (i < j) {
    [nueva[i], nueva[j]] = [nueva[j], nueva[i]];
    i++;
    j--;
  }
  return nueva;
}
