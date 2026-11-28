// Tabla que compara los seis algoritmos ejecutados con la misma semilla
import { useEffect, useState } from "react";
import { comparar } from "../api.js";
import { buscarAlgoritmo } from "../datos/algoritmos.js";

const formato = (valor, decimales) => valor.toLocaleString("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

export default function Comparar() {
  const [semilla, setSemilla] = useState(1);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  // Cada vez que cambia la semilla se vuelve a comparar
  useEffect(() => {
    comparar(semilla).then(setDatos).catch(e => setError(e.message));
  }, [semilla]);

  if (error) return <p className="error">{error}</p>;
  if (!datos) return <p className="cargando">Ejecutando los seis algoritmos…</p>;

  const deRuta = datos.resultados.filter(r => r.problema === "ruta");
  const deFuncion = datos.resultados.filter(r => r.problema === "funcion");

  return (
    <section className="comparar">
      <div className="comparar-cabecera">
        <p>
          Los seis algoritmos con sus valores por defecto y la misma semilla. Cambia la semilla para ver que el
          resultado puede variar entre ejecuciones: así se comportan los métodos que usan azar.
        </p>
        <label className="campo-corto">
          Semilla
          <input type="number" min="1" max="99999" value={semilla} onChange={e => setSemilla(Number(e.target.value) || 1)} />
        </label>
      </div>

      <h3>Ruta del repartidor</h3>
      {/* El div deja mover la tabla de lado en pantallas pequeñas */}
      <div className="tabla-scroll">
      <table>
        <thead>
          <tr>
            <th>Algoritmo</th>
            <th>Mejor ruta</th>
            <th>Frente al óptimo</th>
            <th>Iteraciones</th>
            <th>Tiempo</th>
          </tr>
        </thead>
        <tbody>
          <tr className="fila-exacta">
            <td>Algoritmo exacto (Held-Karp)</td>
            <td>{formato(datos.optimo.distancia, 1)} km</td>
            <td>Óptimo</td>
            <td>Revisa todas</td>
            <td>-</td>
          </tr>
          {deRuta.map(r => {
            const diferencia = ((r.mejor.valor - datos.optimo.distancia) / datos.optimo.distancia) * 100;
            return (
              <tr key={r.algoritmo}>
                <td>{buscarAlgoritmo(r.algoritmo).nombre}</td>
                <td>{formato(r.mejor.valor, 1)} km</td>
                <td className={diferencia < 0.01 ? "logrado" : ""}>{diferencia < 0.01 ? "Igual" : `+${formato(diferencia, 2)} %`}</td>
                <td>{r.iteraciones}</td>
                <td>{formato(r.tiempoMs, 1)} ms</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>

      <h3>Valle más profundo (Rastrigin, mínimo real 0 en (0, 0))</h3>
      <div className="tabla-scroll">
      <table>
        <thead>
          <tr>
            <th>Algoritmo</th>
            <th>Mejor valor</th>
            <th>Punto encontrado</th>
            <th>Iteraciones</th>
            <th>Tiempo</th>
          </tr>
        </thead>
        <tbody>
          {deFuncion.map(r => (
            <tr key={r.algoritmo}>
              <td>{buscarAlgoritmo(r.algoritmo).nombre}</td>
              <td>{formato(r.mejor.valor, 6)}</td>
              <td>({formato(r.mejor.punto[0], 4)}, {formato(r.mejor.punto[1], 4)})</td>
              <td>{r.iteraciones}</td>
              <td>{formato(r.tiempoMs, 1)} ms</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </section>
  );
}
