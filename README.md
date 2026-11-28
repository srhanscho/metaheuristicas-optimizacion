# Metaheurísticas paso a paso

Aplicación web para la actividad 2 (10 %) de Desarrollo Web Full Stack.
Ejecuta seis metaheurísticas y muestra cómo buscan la solución, iteración por iteración.

Autor: Han's Sebastián De Ávila Sánchez

## Qué hace

La app tiene dos problemas:

1. **Ruta del repartidor**: un repartidor sale de barranquilla, pasa una vez por 12 ciudades del caribe y vuelve.
   Hay que encontrar el orden que recorre menos kilómetros. Lo resuelven:
   - Algoritmo genético (ga)
   - Recocido simulado (sa)
   - Colonia de hormigas (aco)
   - Búsqueda tabú (ts)
2. **Valle más profundo**: encontrar el punto más bajo de la función de rastrigin, que tiene muchos mínimos falsos.
   Lo resuelven:
   - Enjambre de partículas (pso)
   - Evolución diferencial (de)

Para la ruta también hay un **algoritmo exacto** (held-karp) que calcula la ruta óptima real.
Así se puede ver qué tan cerca quedan las metaheurísticas del óptimo.

En cada algoritmo se puede:

- Ver la animación de la búsqueda (la ruta en el mapa o los puntos en el terreno).
- Ver la gráfica de convergencia (cómo baja el mejor valor).
- Cambiar los parámetros y la semilla, y volver a ejecutar.
- Comparar los seis algoritmos en una tabla.

## Tecnologías

- Frontend: react con vite.
- Backend: node con express.
- Pruebas: el módulo de pruebas que ya trae node (`node --test`).

## Estructura de carpetas

```
metaheuristicas-app/
├── api/
│   └── index.js                Entrada para vercel, usa la misma app de express
├── vercel.json                 Configuración del despliegue en vercel
├── server/                     Backend
│   ├── src/
│   │   ├── aleatorio.js        Números aleatorios con semilla
│   │   ├── problemas/
│   │   │   ├── ruta.js         Ciudades, distancias y largo de una ruta
│   │   │   └── funcion.js      Función de rastrigin
│   │   ├── algoritmos/
│   │   │   ├── genetico.js     Algoritmo genético
│   │   │   ├── recocido.js     Recocido simulado
│   │   │   ├── hormigas.js     Colonia de hormigas
│   │   │   ├── tabu.js         Búsqueda tabú
│   │   │   ├── enjambre.js     Enjambre de partículas
│   │   │   ├── diferencial.js  Evolución diferencial
│   │   │   ├── exacto.js       Algoritmo exacto (held-karp) para comparar
│   │   │   ├── utilidades.js   Funciones que usan varios algoritmos
│   │   │   └── index.js        Reúne los seis algoritmos
│   │   ├── app.js              App de express con las rutas de la api
│   │   └── index.js            Arranca el servidor en el computador
│   └── test/
│       └── algoritmos.test.js  Pruebas de los algoritmos
└── client/                     Frontend
    └── src/
        ├── App.jsx             Componente principal
        ├── api.js              Funciones que llaman al servidor
        ├── datos/algoritmos.js Textos y parámetros de cada algoritmo
        └── components/
            ├── Mapa.jsx          Mapa de ciudades y ruta
            ├── Terreno.jsx       Mapa de calor de la función y la población
            ├── Convergencia.jsx  Gráfica del mejor valor por iteración
            ├── Datos.jsx         Números del paso actual
            └── Comparar.jsx      Tabla con los seis algoritmos
```

## Por qué se usa una semilla

Las metaheurísticas usan azar. Si se usara `Math.random()`, cada ejecución daría un resultado distinto
y no se podría repetir un experimento. Con una semilla, el mismo número siempre da la misma secuencia de azar,
así que cualquiera puede repetir exactamente la misma ejecución.

## Cómo ejecutarla

Necesitas tener node instalado (versión 18 o más nueva).

1. Instalar las dependencias:

```
npm run install:all
```

2. Arrancar el servidor y la página al mismo tiempo:

```
npm run dev
```

3. Abrir en el navegador: http://localhost:5174

El servidor queda en el puerto 3002 y la página en el 5174.

## Cómo correr las pruebas

```
npm test
```

Las pruebas revisan, entre otras cosas, que cada algoritmo de ruta devuelva una ruta válida,
que ninguno sea "mejor" que el óptimo exacto y que pso y de lleguen cerca del mínimo de rastrigin.

## Rutas de la api

| Método | Ruta | Qué recibe | Qué devuelve |
|---|---|---|---|
| GET | `/api/problemas` | Nada | Ciudades, ruta óptima y datos de la función |
| POST | `/api/ejecutar` | `{ "algoritmo": "genetico", "parametros": { "semilla": 1 } }` | Cada iteración guardada y la mejor solución |
| GET | `/api/comparar?semilla=1` | La semilla en la url | El resumen de los seis algoritmos |
