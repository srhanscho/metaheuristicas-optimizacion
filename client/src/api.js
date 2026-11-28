// Funciones para hablar con el servidor.
// Gracias al proxy de vite, /api se manda a http://localhost:3002

// Hace la petición y, si el servidor responde con error, lanza ese mensaje para mostrarlo en pantalla
async function pedir(url, opciones) {
  const respuesta = await fetch(url, opciones);
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error);
  return datos;
}

// Trae las ciudades, la ruta óptima y los datos de la función
export function obtenerProblemas() {
  return pedir("/api/problemas");
}

// Ejecuta un algoritmo con sus parámetros
export function ejecutar(algoritmo, parametros) {
  return pedir("/api/ejecutar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ algoritmo, parametros }),
  });
}

// Ejecuta los seis algoritmos con la misma semilla
export function comparar(semilla) {
  return pedir(`/api/comparar?semilla=${semilla}`);
}
