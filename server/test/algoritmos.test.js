// Pruebas de los problemas y de los seis algoritmos. Se corren con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { crearAleatorio } from "../src/aleatorio.js";
import { CIUDADES, DISTANCIAS, longitudRuta } from "../src/problemas/ruta.js";
import { rastrigin } from "../src/problemas/funcion.js";
import { rutaOptima } from "../src/algoritmos/exacto.js";
import { ejecutarAlgoritmo, ALGORITMOS } from "../src/algoritmos/index.js";

// Revisa que una ruta pase por todas las ciudades una sola vez
function esRutaValida(ruta) {
  return ruta.length === CIUDADES.length && new Set(ruta).size === CIUDADES.length;
}

test("El generador aleatorio con la misma semilla da los mismos números", () => {
  const a = crearAleatorio(7);
  const b = crearAleatorio(7);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test("La función de rastrigin vale 0 en el punto (0, 0) y más en otros puntos", () => {
  assert.equal(rastrigin(0, 0), 0);
  assert.ok(rastrigin(1, 1) > 0);
});

test("La longitud de la ruta incluye el regreso a la ciudad de inicio", () => {
  // Barranquilla y Cartagena están a unos 100 km en línea recta, así que ir y volver da unos 200 km
  const idaYVuelta = longitudRuta([0, 1]);
  assert.equal(idaYVuelta, 2 * DISTANCIAS[0][1]);
  assert.ok(idaYVuelta > 180 && idaYVuelta < 230, `dio ${idaYVuelta}`);
});

test("El algoritmo exacto encuentra una ruta válida que ninguna metaheurística mejora", () => {
  const optima = rutaOptima();
  assert.ok(esRutaValida(optima.ruta));
  for (const nombre of ["genetico", "recocido", "hormigas", "tabu"]) {
    const resultado = ejecutarAlgoritmo(nombre, { semilla: 3 });
    assert.ok(resultado.mejor.valor >= optima.distancia - 1e-6, `${nombre} no puede ser mejor que el óptimo`);
  }
});

for (const nombre of ["genetico", "recocido", "hormigas", "tabu"]) {
  test(`${nombre}: devuelve una ruta válida y mejora la solución inicial`, () => {
    const resultado = ejecutarAlgoritmo(nombre, { semilla: 11 });
    assert.ok(esRutaValida(resultado.mejor.ruta));
    assert.ok(resultado.historia.length > 5);
    const primera = resultado.historia[0].mejorValor;
    assert.ok(resultado.mejor.valor <= primera);
    // Con 12 ciudades deberían quedar a menos del 10 % del óptimo
    assert.ok(resultado.mejor.valor <= rutaOptima().distancia * 1.1, `${nombre} quedó muy lejos del óptimo`);
  });
}

for (const nombre of ["enjambre", "diferencial"]) {
  test(`${nombre}: se acerca al mínimo de rastrigin`, () => {
    const resultado = ejecutarAlgoritmo(nombre, { semilla: 5 });
    assert.ok(resultado.historia[0].puntos.length > 5, "cada paso debe guardar la población");
    assert.ok(resultado.mejor.valor < 1, `${nombre} terminó en ${resultado.mejor.valor}`);
  });
}

test("La misma semilla da exactamente el mismo resultado", () => {
  const a = ejecutarAlgoritmo("genetico", { semilla: 21 });
  const b = ejecutarAlgoritmo("genetico", { semilla: 21 });
  assert.deepEqual(a.mejor, b.mejor);
});

test("Un algoritmo que no existe da error", () => {
  assert.throws(() => ejecutarAlgoritmo("magia", {}), /no existe/i);
});

test("La lista de algoritmos tiene los seis de la actividad", () => {
  assert.deepEqual(Object.keys(ALGORITMOS).sort(), ["diferencial", "enjambre", "genetico", "hormigas", "recocido", "tabu"]);
});
