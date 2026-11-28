// Información de cada algoritmo para mostrar en pantalla:
// nombre, en qué se inspira, los pasos que sigue y los parámetros que el usuario puede cambiar.

export const ALGORITMOS = [
  {
    id: "genetico",
    sigla: "GA",
    nombre: "Algoritmo genético",
    inspiracion: "Evolución y selección natural",
    problema: "ruta",
    pasos: [
      "Crea una población de rutas al azar.",
      "Escoge padres por torneo: las rutas más cortas ganan más seguido.",
      "Cruza dos padres para crear un hijo que mezcla sus recorridos.",
      "A veces muta al hijo invirtiendo un tramo de la ruta.",
      "Las dos mejores rutas pasan intactas a la siguiente generación.",
    ],
    parametros: [
      { id: "poblacion", nombre: "Población", min: 10, max: 200, paso: 10, valor: 60 },
      { id: "iteraciones", nombre: "Generaciones", min: 10, max: 400, paso: 10, valor: 120 },
      { id: "mutacion", nombre: "Probabilidad de mutación", min: 0, max: 1, paso: 0.05, valor: 0.2 },
    ],
  },
  {
    id: "recocido",
    sigla: "SA",
    nombre: "Recocido simulado",
    inspiracion: "Enfriamiento de los metales",
    problema: "ruta",
    pasos: [
      "Empieza con una ruta al azar y una temperatura alta.",
      "Prueba un vecino: la misma ruta con un tramo invertido.",
      "Si el vecino es mejor, se queda con él.",
      "Si es peor, a veces también lo acepta. Mientras más caliente, más seguido.",
      "Baja la temperatura un poco en cada paso hasta casi no aceptar empeoramientos.",
    ],
    parametros: [
      { id: "iteraciones", nombre: "Pasos", min: 500, max: 10000, paso: 500, valor: 4000 },
      { id: "temperatura", nombre: "Temperatura inicial", min: 10, max: 2000, paso: 10, valor: 400 },
      { id: "enfriamiento", nombre: "Factor de enfriamiento", min: 0.99, max: 0.9995, paso: 0.0005, valor: 0.998 },
    ],
  },
  {
    id: "hormigas",
    sigla: "ACO",
    nombre: "Colonia de hormigas",
    inspiracion: "Rastros de feromona de las hormigas",
    problema: "ruta",
    pasos: [
      "Cada hormiga arma una ruta eligiendo la siguiente ciudad al azar.",
      "Las ciudades cercanas y con más feromona tienen más probabilidad.",
      "La feromona de todos los caminos se evapora un poco.",
      "Cada hormiga deja feromona en su ruta: más mientras más corta sea.",
      "Con el tiempo la feromona se concentra en el mejor recorrido.",
    ],
    parametros: [
      { id: "hormigas", nombre: "Hormigas", min: 2, max: 60, paso: 1, valor: 15 },
      { id: "iteraciones", nombre: "Iteraciones", min: 5, max: 200, paso: 5, valor: 60 },
      { id: "evaporacion", nombre: "Evaporación", min: 0.05, max: 0.95, paso: 0.05, valor: 0.5 },
    ],
  },
  {
    id: "tabu",
    sigla: "TS",
    nombre: "Búsqueda tabú",
    inspiracion: "Búsqueda con memoria",
    problema: "ruta",
    pasos: [
      "Empieza con una ruta al azar.",
      "Revisa todos los vecinos: rutas con dos ciudades intercambiadas.",
      "Se mueve al mejor vecino aunque sea peor que la ruta actual.",
      "Guarda ese intercambio en la lista tabú y lo prohíbe por unos pasos.",
      "Solo rompe la prohibición si el movimiento da la mejor ruta vista.",
    ],
    parametros: [
      { id: "iteraciones", nombre: "Iteraciones", min: 10, max: 300, paso: 10, valor: 100 },
      { id: "tenencia", nombre: "Pasos en la lista tabú", min: 1, max: 30, paso: 1, valor: 8 },
    ],
  },
  {
    id: "enjambre",
    sigla: "PSO",
    nombre: "Enjambre de partículas",
    inspiracion: "Bandadas de pájaros y cardúmenes",
    problema: "funcion",
    pasos: [
      "Reparte partículas al azar por el terreno, cada una con una velocidad.",
      "Cada partícula recuerda el punto más bajo que ha visitado.",
      "El enjambre recuerda el punto más bajo de todos.",
      "La velocidad mezcla inercia, su propia memoria y la del grupo.",
      "Las partículas se mueven y repiten hasta juntarse en el valle más profundo.",
    ],
    parametros: [
      { id: "poblacion", nombre: "Partículas", min: 5, max: 100, paso: 5, valor: 30 },
      { id: "iteraciones", nombre: "Iteraciones", min: 10, max: 200, paso: 10, valor: 80 },
      { id: "inercia", nombre: "Inercia", min: 0.1, max: 1.1, paso: 0.05, valor: 0.72 },
    ],
  },
  {
    id: "diferencial",
    sigla: "DE",
    nombre: "Evolución diferencial",
    inspiracion: "Evolución usando diferencias entre individuos",
    problema: "funcion",
    pasos: [
      "Reparte una población de puntos al azar por el terreno.",
      "Para cada punto toma otros tres: a, b y c.",
      "Crea un mutante: a + F × (b − c).",
      "Mezcla el mutante con el punto original (cruce).",
      "Si el resultado está más abajo, reemplaza al original.",
    ],
    parametros: [
      { id: "poblacion", nombre: "Población", min: 5, max: 100, paso: 5, valor: 30 },
      { id: "iteraciones", nombre: "Generaciones", min: 10, max: 200, paso: 10, valor: 80 },
      { id: "factor", nombre: "Factor F", min: 0.1, max: 1.5, paso: 0.05, valor: 0.8 },
      { id: "cruce", nombre: "Probabilidad de cruce", min: 0, max: 1, paso: 0.05, valor: 0.9 },
    ],
  },
];

// Busca un algoritmo por su id
export function buscarAlgoritmo(id) {
  return ALGORITMOS.find(a => a.id === id);
}
