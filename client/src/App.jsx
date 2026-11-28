// Componente principal de la aplicación.
// Guarda qué algoritmo está elegido, sus parámetros, el resultado y en qué paso va la animación.
import { useEffect, useState } from "react";
import { obtenerProblemas, ejecutar } from "./api.js";
import { ALGORITMOS, buscarAlgoritmo } from "./datos/algoritmos.js";
import Mapa from "./components/Mapa.jsx";
import Terreno from "./components/Terreno.jsx";
import Convergencia from "./components/Convergencia.jsx";
import Datos from "./components/Datos.jsx";
import Comparar from "./components/Comparar.jsx";

// Milisegundos entre un cuadro y el siguiente de la animación
const VELOCIDAD = 70;

// Arma los parámetros iniciales de cada algoritmo con sus valores por defecto
function parametrosIniciales() {
  const todos = {};
  for (const algoritmo of ALGORITMOS) {
    todos[algoritmo.id] = { semilla: 1 };
    for (const p of algoritmo.parametros) todos[algoritmo.id][p.id] = p.valor;
  }
  return todos;
}

export default function App() {
  const [vista, setVista] = useState("genetico");
  const [problemas, setProblemas] = useState(null);
  const [parametros, setParametros] = useState(parametrosIniciales);
  const [resultado, setResultado] = useState(null);
  const [cuadro, setCuadro] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [mostrarOptimo, setMostrarOptimo] = useState(false);
  const [error, setError] = useState("");

  const algoritmo = buscarAlgoritmo(vista); // Es undefined cuando la vista es "comparar"

  // Al abrir la página traemos las ciudades y los datos de la función
  useEffect(() => {
    obtenerProblemas().then(setProblemas).catch(e => setError(e.message));
  }, []);

  // Pide al servidor que ejecute el algoritmo elegido y arranca la animación desde el principio
  async function correr(id = vista) {
    try {
      const datos = await ejecutar(id, parametros[id]);
      setResultado(datos);
      setCuadro(0);
      setReproduciendo(true);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  // Cada vez que se elige otro algoritmo se ejecuta solo, para que se vea de una vez
  useEffect(() => {
    setResultado(null);
    if (algoritmo) correr(vista);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vista]);

  // Animación: avanza un cuadro cada cierto tiempo y para en el último
  useEffect(() => {
    if (!reproduciendo || !resultado) return;
    if (cuadro >= resultado.historia.length - 1) {
      setReproduciendo(false);
      return;
    }
    const temporizador = setTimeout(() => setCuadro(c => c + 1), VELOCIDAD);
    return () => clearTimeout(temporizador);
  }, [reproduciendo, cuadro, resultado]);

  // Cambia un parámetro del algoritmo actual
  function cambiarParametro(id, valor) {
    setParametros(todos => ({ ...todos, [vista]: { ...todos[vista], [id]: valor } }));
  }

  // Solo usamos el resultado si corresponde al algoritmo que está en pantalla
  const listo = resultado && algoritmo && resultado.algoritmo === algoritmo.id && problemas;
  const paso = listo ? resultado.historia[cuadro] : null;

  return (
    <div className="pagina">
      <header className="cabecera">
        <p className="cabecera-curso">Actividad 2 · Desarrollo Web Full Stack</p>
        <h1>Metaheurísticas</h1>
        <p className="cabecera-texto">
          Seis formas de encontrar una buena solución sin revisar todas las posibles. Escoge un algoritmo y míralo
          buscar paso a paso.
        </p>
      </header>

      <nav className="menu" aria-label="Algoritmos">
        <div className="menu-grupo">
          <span className="menu-titulo">Ruta del repartidor</span>
          {ALGORITMOS.filter(a => a.problema === "ruta").map(a => (
            <button key={a.id} className={vista === a.id ? "pestana activa" : "pestana"} onClick={() => setVista(a.id)}>
              <strong>{a.sigla}</strong> {a.nombre}
            </button>
          ))}
        </div>
        <div className="menu-grupo">
          <span className="menu-titulo">Valle más profundo</span>
          {ALGORITMOS.filter(a => a.problema === "funcion").map(a => (
            <button key={a.id} className={vista === a.id ? "pestana activa" : "pestana"} onClick={() => setVista(a.id)}>
              <strong>{a.sigla}</strong> {a.nombre}
            </button>
          ))}
        </div>
        <div className="menu-grupo">
          <span className="menu-titulo">Resumen</span>
          <button className={vista === "comparar" ? "pestana activa" : "pestana"} onClick={() => setVista("comparar")}>
            Comparar los seis
          </button>
        </div>
      </nav>

      {error && <p className="error" role="alert">{error}</p>}

      {vista === "comparar" && <Comparar />}

      {algoritmo && (
        <main className="tablero">
          <section className="escena">
            <p className="enunciado">
              {algoritmo.problema === "ruta"
                ? "Un repartidor sale de Barranquilla, pasa una vez por cada ciudad y vuelve. ¿En qué orden recorre menos kilómetros?"
                : "Buscar el punto más bajo de un terreno lleno de valles falsos. El más profundo está en el centro, marcado con una cruz."}
            </p>

            {problemas && algoritmo.problema === "ruta" && (
              <Mapa
                ciudades={problemas.ruta.ciudades}
                ruta={paso?.ruta}
                feromona={paso?.feromona}
                optimo={problemas.ruta.optimo.ruta}
                mostrarOptimo={mostrarOptimo}
              />
            )}
            {problemas && algoritmo.problema === "funcion" && (
              <Terreno limite={problemas.funcion.limite} puntos={paso?.puntos} mejorPunto={paso?.mejorPunto} />
            )}

            {listo && (
              <div className="reproductor">
                <button type="button" onClick={() => {
                  // Si ya terminó, vuelve a empezar
                  if (cuadro === resultado.historia.length - 1) setCuadro(0);
                  setReproduciendo(!reproduciendo);
                }}>
                  {reproduciendo ? "Pausar" : "Reproducir"}
                </button>
                <input
                  type="range"
                  min="0"
                  max={resultado.historia.length - 1}
                  value={cuadro}
                  onChange={e => { setReproduciendo(false); setCuadro(Number(e.target.value)); }}
                  aria-label="Paso de la animación"
                />
                {algoritmo.problema === "ruta" && (
                  <label className="casilla">
                    <input type="checkbox" checked={mostrarOptimo} onChange={e => setMostrarOptimo(e.target.checked)} />
                    Ver ruta óptima
                  </label>
                )}
              </div>
            )}
          </section>

          <aside className="ficha">
            <p className="ficha-sigla">{algoritmo.sigla}</p>
            <h2>{algoritmo.nombre}</h2>
            <p className="ficha-inspiracion">Inspirado en: {algoritmo.inspiracion}</p>

            <h3>Cómo funciona</h3>
            <ol className="ficha-pasos">
              {algoritmo.pasos.map(texto => <li key={texto}>{texto}</li>)}
            </ol>

            <h3>Parámetros</h3>
            <div className="parametros">
              {algoritmo.parametros.map(p => (
                <label key={p.id} className="parametro">
                  <span>{p.nombre}<output>{parametros[vista][p.id]}</output></span>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.paso}
                    value={parametros[vista][p.id]}
                    onChange={e => cambiarParametro(p.id, Number(e.target.value))}
                  />
                </label>
              ))}
              <label className="parametro">
                <span>Semilla<output>{parametros[vista].semilla}</output></span>
                <input type="range" min="1" max="100" value={parametros[vista].semilla} onChange={e => cambiarParametro("semilla", Number(e.target.value))} />
              </label>
            </div>
            <button className="boton-principal" type="button" onClick={() => correr()}>
              Ejecutar de nuevo
            </button>
          </aside>

          {listo && (
            <section className="resultados">
              <Datos algoritmo={algoritmo.id} paso={paso} problema={algoritmo.problema} optimo={problemas.ruta.optimo.distancia} />
              <Convergencia
                historia={resultado.historia}
                cuadro={cuadro}
                referencia={algoritmo.problema === "ruta" ? problemas.ruta.optimo.distancia : 0}
              />
              <ul className="leyenda">
                <li><span className="muestra muestra-mejor" /> Mejor valor encontrado</li>
                <li>
                  <span className="muestra muestra-optimo" />
                  {algoritmo.problema === "ruta" ? `Óptimo real: ${problemas.ruta.optimo.distancia.toFixed(1)} km` : "Mínimo real: 0"}
                </li>
                {(algoritmo.id === "recocido" || algoritmo.id === "tabu") && <li><span className="muestra muestra-actual" /> Valor de la solución actual</li>}
                {algoritmo.id === "genetico" && <li><span className="muestra muestra-promedio" /> Promedio de la población</li>}
              </ul>
            </section>
          )}
        </main>
      )}

      <footer className="pie">Han's Sebastián De Ávila Sánchez · Universidad de la Costa</footer>
    </div>
  );
}
