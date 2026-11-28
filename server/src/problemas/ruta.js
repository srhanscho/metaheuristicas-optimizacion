// Problema 1: la ruta del repartidor (problema del agente viajero).
// Un repartidor sale de barranquilla, tiene que pasar una vez por cada ciudad y volver.
// La pregunta es: ¿en qué orden debe visitarlas para recorrer la menor distancia?

// Ciudades del caribe colombiano con su latitud y longitud
export const CIUDADES = [
  { nombre: "Barranquilla", lat: 10.9639, lon: -74.7964 },
  { nombre: "Cartagena", lat: 10.391, lon: -75.4794 },
  { nombre: "Santa Marta", lat: 11.2408, lon: -74.199 },
  { nombre: "Ciénaga", lat: 11.007, lon: -74.247 },
  { nombre: "Riohacha", lat: 11.5444, lon: -72.9072 },
  { nombre: "Maicao", lat: 11.3778, lon: -72.2389 },
  { nombre: "Valledupar", lat: 10.4631, lon: -73.2532 },
  { nombre: "El Banco", lat: 9.0003, lon: -73.9758 },
  { nombre: "Mompox", lat: 9.242, lon: -74.427 },
  { nombre: "Magangué", lat: 9.2415, lon: -74.754 },
  { nombre: "Sincelejo", lat: 9.3047, lon: -75.3978 },
  { nombre: "Montería", lat: 8.7479, lon: -75.8814 },
];

// Distancia en kilómetros entre dos puntos del planeta (fórmula de haversine).
// Es la distancia en línea recta sobre la tierra, no por carretera.
function distanciaKm(a, b) {
  const radioTierra = 6371;
  const aRadianes = grados => (grados * Math.PI) / 180;
  const dLat = aRadianes(b.lat - a.lat);
  const dLon = aRadianes(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aRadianes(a.lat)) * Math.cos(aRadianes(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * radioTierra * Math.asin(Math.sqrt(h));
}

// Tabla con la distancia entre cada par de ciudades. Se calcula una sola vez.
export const DISTANCIAS = CIUDADES.map(a => CIUDADES.map(b => distanciaKm(a, b)));

// Suma la distancia de toda la ruta, incluyendo el regreso a la primera ciudad
export function longitudRuta(ruta) {
  let total = 0;
  for (let i = 0; i < ruta.length; i++) {
    const actual = ruta[i];
    const siguiente = ruta[(i + 1) % ruta.length];
    total += DISTANCIAS[actual][siguiente];
  }
  return total;
}

// Gira la ruta para que siempre empiece en barranquilla (la ciudad 0).
// La ruta sigue siendo la misma vuelta, solo cambia desde dónde se lee.
export function empezarEnBarranquilla(ruta) {
  const inicio = ruta.indexOf(0);
  return [...ruta.slice(inicio), ...ruta.slice(0, inicio)];
}
