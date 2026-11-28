// Muestra los números del paso actual: mejor valor, diferencia con el óptimo
// y un dato propio de cada algoritmo (temperatura, lista tabú, promedio de la población, etc.)

const formato = (valor, decimales = 1) => valor.toLocaleString("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

export default function Datos({ algoritmo, paso, optimo, problema }) {
  const esRuta = problema === "ruta";

  // Qué tan lejos está del óptimo, en porcentaje
  const distanciaAlOptimo = esRuta ? ((paso.mejorValor - optimo) / optimo) * 100 : null;

  return (
    <dl className="datos">
      <div>
        <dt>Iteración</dt>
        <dd>{paso.iteracion}</dd>
      </div>
      <div>
        <dt>{esRuta ? "Mejor ruta" : "Mejor valor"}</dt>
        <dd>{esRuta ? `${formato(paso.mejorValor)} km` : formato(paso.mejorValor, 4)}</dd>
      </div>
      {esRuta ? (
        <div>
          <dt>Frente al óptimo</dt>
          <dd className={distanciaAlOptimo < 0.01 ? "logrado" : ""}>
            {distanciaAlOptimo < 0.01 ? "Igual al óptimo" : `+${formato(distanciaAlOptimo)} %`}
          </dd>
        </div>
      ) : (
        <div>
          <dt>Mejor punto</dt>
          <dd>({formato(paso.mejorPunto[0], 3)}, {formato(paso.mejorPunto[1], 3)})</dd>
        </div>
      )}

      {algoritmo === "recocido" && (
        <div>
          <dt>Temperatura</dt>
          <dd>{formato(paso.temperatura, 2)}</dd>
        </div>
      )}
      {algoritmo === "recocido" && (
        <div>
          <dt>Peores aceptadas</dt>
          <dd>{paso.aceptadasPeores}</dd>
        </div>
      )}
      {algoritmo === "genetico" && (
        <div>
          <dt>Promedio de la población</dt>
          <dd>{formato(paso.promedio)} km</dd>
        </div>
      )}
      {algoritmo === "tabu" && (
        <div className="ancho">
          <dt>Lista tabú (intercambios prohibidos)</dt>
          <dd className="lista-tabu">
            {paso.tabu.length === 0 ? "Vacía" : paso.tabu.map(([a, b]) => `${a} ↔ ${b}`).join(" · ")}
          </dd>
        </div>
      )}
    </dl>
  );
}
