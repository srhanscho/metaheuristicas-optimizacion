// Aquí se crea la aplicación de express con sus rutas.
// Está separada de index.js para usarla en el computador (index.js) y en vercel (api/index.js).
import express from "express";
import { CIUDADES } from "./problemas/ruta.js";
import { LIMITE } from "./problemas/funcion.js";
import { rutaOptima } from "./algoritmos/exacto.js";
import { ejecutarAlgoritmo, ALGORITMOS } from "./algoritmos/index.js";

const app = express();

// Permite leer el cuerpo de las peticiones cuando viene en json
app.use(express.json());

// Función de ayuda para no repetir el try/catch en cada ruta.
// Si algo sale mal responde con error 400 y un mensaje que explica qué pasó.
function responder(funcion) {
  return (req, res) => {
    try {
      res.json(funcion(req));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };
}

// Datos de los dos problemas: las ciudades con la ruta óptima, y el área de la función
app.get("/api/problemas", responder(() => ({
  ruta: { ciudades: CIUDADES, optimo: rutaOptima() },
  funcion: { nombre: "Rastrigin", limite: LIMITE, minimo: { punto: [0, 0], valor: 0 } },
})));

// Ejecuta un algoritmo. Recibe { algoritmo: "genetico", parametros: { semilla: 1, ... } }
app.post("/api/ejecutar", responder(req => ejecutarAlgoritmo(req.body.algoritmo, req.body.parametros)));

// Ejecuta los seis algoritmos con la misma semilla y devuelve solo el resumen (sin las fotos de cada paso)
app.get("/api/comparar", responder(req => {
  const semilla = Number(req.query.semilla) || 1;
  const optimo = rutaOptima();
  return {
    optimo,
    resultados: Object.keys(ALGORITMOS).map(nombre => {
      const { algoritmo, problema, mejor, tiempoMs, historia } = ejecutarAlgoritmo(nombre, { semilla });
      return { algoritmo, problema, mejor, tiempoMs, iteraciones: historia[historia.length - 1].iteracion };
    }),
  };
}));

export default app;
