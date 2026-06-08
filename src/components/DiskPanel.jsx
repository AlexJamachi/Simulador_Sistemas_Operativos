import { useState } from 'react';
import {
  generateDiskRequests,
  fcfsDisk,
  sstfDisk,
  scanDisk,
} from '../engines/diskScheduler';

const ALGORITHMS = [
  { value: 'FCFS', label: 'FCFS – First Come First Served' },
  { value: 'SSTF', label: 'SSTF – Shortest Seek Time First' },
  { value: 'SCAN', label: 'SCAN – Algoritmo del Ascensor' },
];

const BAR_COLORS = {
  FCFS: 'comparison__bar-fill--blue',
  SSTF: 'comparison__bar-fill--green',
  SCAN: 'comparison__bar-fill--warm',
};

function DiskPanel() {
  const [numRequests, setNumRequests] = useState(100);
  const [initialHead, setInitialHead] = useState(50);
  const [totalTracks, setTotalTracks] = useState(200);
  const [algorithm, setAlgorithm] = useState('FCFS');
  const [direction, setDirection] = useState('up');

  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]);
  const [comparison, setComparison] = useState(null);

  /* ——— Run single simulation ——— */
  const handleSimulate = () => {
    const requests = generateDiskRequests(numRequests, totalTracks);
    const logLines = [];

    logLines.push(`» Generando ${requests.length} peticiones aleatorias (0–${totalTracks - 1})…`);
    logLines.push(`» Posición inicial del cabezal: ${initialHead}`);
    logLines.push(`» Algoritmo: ${algorithm}`);
    if (algorithm === 'SCAN') logLines.push(`» Dirección: ${direction === 'up' ? 'Arriba' : 'Abajo'}`);

    let res;
    switch (algorithm) {
      case 'FCFS':
        res = fcfsDisk(requests, initialHead);
        break;
      case 'SSTF':
        res = sstfDisk(requests, initialHead);
        break;
      case 'SCAN':
        res = scanDisk(requests, initialHead, totalTracks, direction);
        break;
      default:
        res = fcfsDisk(requests, initialHead);
    }

    logLines.push(`✔ Movimiento total: ${res.metrics.totalMovement}`);
    logLines.push(`✔ Movimiento promedio: ${res.metrics.avgMovement}`);
    logLines.push(`✔ Total de peticiones procesadas: ${res.metrics.totalRequests}`);

    setResult(res);
    setLog(logLines);
    setComparison(null);
  };

  /* ——— Compare all 3 algorithms ——— */
  const handleCompare = () => {
    const requests = generateDiskRequests(numRequests, totalTracks);

    const resFCFS = fcfsDisk(requests, initialHead);
    const resSSTF = sstfDisk(requests, initialHead);
    const resSCAN = scanDisk(requests, initialHead, totalTracks, direction);

    setComparison({
      requests,
      results: {
        FCFS: resFCFS.metrics,
        SSTF: resSSTF.metrics,
        SCAN: resSCAN.metrics,
      },
    });
    setResult(null);
    setLog([
      '» Comparación de algoritmos sobre las mismas peticiones',
      `» Peticiones: ${requests.length} | Cabezal: ${initialHead} | Pistas: ${totalTracks}`,
      `  FCFS → Movimiento total: ${resFCFS.metrics.totalMovement} | Promedio: ${resFCFS.metrics.avgMovement}`,
      `  SSTF → Movimiento total: ${resSSTF.metrics.totalMovement} | Promedio: ${resSSTF.metrics.avgMovement}`,
      `  SCAN → Movimiento total: ${resSCAN.metrics.totalMovement} | Promedio: ${resSCAN.metrics.avgMovement}`,
    ]);
  };

  /* ——— Helpers ——— */
  const maxTotal = comparison
    ? Math.max(
        comparison.results.FCFS.totalMovement,
        comparison.results.SSTF.totalMovement,
        comparison.results.SCAN.totalMovement,
      )
    : 0;

  const maxAvg = comparison
    ? Math.max(
        Number(comparison.results.FCFS.avgMovement),
        Number(comparison.results.SSTF.avgMovement),
        Number(comparison.results.SCAN.avgMovement),
      )
    : 0;

  return (
    <div className="fade-in">
      {/* ——— Card: Configuración ——— */}
      <div className="card">
        <h2 className="card__title">
          <span className="card__title-icon">💿</span>
          Planificación de Disco
        </h2>

        <div className="controls">
          <div className="control-group">
            <label>Cantidad de Peticiones</label>
            <input
              type="number"
              min={100}
              max={1000}
              step={50}
              value={numRequests}
              onChange={(e) => setNumRequests(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Posición Inicial del Cabezal</label>
            <input
              type="number"
              min={0}
              max={199}
              value={initialHead}
              onChange={(e) => setInitialHead(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Pistas Totales</label>
            <input
              type="number"
              min={50}
              max={500}
              value={totalTracks}
              onChange={(e) => setTotalTracks(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Algoritmo</label>
            <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
              {ALGORITHMS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          {algorithm === 'SCAN' && (
            <div className="control-group">
              <label>Dirección</label>
              <select value={direction} onChange={(e) => setDirection(e.target.value)}>
                <option value="up">Arriba</option>
                <option value="down">Abajo</option>
              </select>
            </div>
          )}

          <button className="btn btn--primary" onClick={handleSimulate}>
            ▶ Simular
          </button>
          <button className="btn btn--secondary" onClick={handleCompare}>
            🔄 Comparar Todos
          </button>
        </div>
      </div>

      {/* ——— Resultados de simulación individual ——— */}
      {result && (
        <div className="fade-in">
          {/* Métricas */}
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-card__value">{result.metrics.totalMovement}</div>
              <div className="metric-card__label">Movimiento Total</div>
            </div>
            <div className="metric-card">
              <div className="metric-card__value metric-card__value--emerald">
                {result.metrics.avgMovement}
              </div>
              <div className="metric-card__label">Movimiento Promedio</div>
            </div>
            <div className="metric-card">
              <div className="metric-card__value metric-card__value--warm">
                {result.metrics.totalRequests}
              </div>
              <div className="metric-card__label">Total Peticiones</div>
            </div>
          </div>

          {/* Tabla de pasos (primeros 50) */}
          <div className="card">
            <h2 className="card__title">
              <span className="card__title-icon">📋</span>
              Detalle de Movimientos (primeros 50)
            </h2>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Paso</th>
                    <th>Pista Solicitada</th>
                    <th>Cabezal Antes</th>
                    <th>Cabezal Después</th>
                    <th>Movimiento</th>
                    <th>Acumulado</th>
                  </tr>
                </thead>
                <tbody>
                  {result.steps.slice(0, 50).map((s) => (
                    <tr key={s.step}>
                      <td>{s.step}</td>
                      <td>{s.request}</td>
                      <td>{s.headBefore}</td>
                      <td>{s.headAfter}</td>
                      <td>{s.movement}</td>
                      <td>{s.totalSoFar}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ——— Comparación de algoritmos ——— */}
      {comparison && (
        <div className="card fade-in">
          <h2 className="card__title">
            <span className="card__title-icon">📊</span>
            Comparación de Algoritmos
          </h2>

          {/* Bar chart — Movimiento Total */}
          <div className="comparison">
            <div className="comparison__title">Movimiento Total</div>
            {Object.entries(comparison.results).map(([name, m]) => (
              <div className="comparison__bar-group" key={name}>
                <div className="comparison__bar-label">
                  <span>{name}</span>
                  <span>{m.totalMovement}</span>
                </div>
                <div className="comparison__bar-track">
                  <div
                    className={`comparison__bar-fill ${BAR_COLORS[name]}`}
                    style={{ width: `${(m.totalMovement / maxTotal) * 100}%` }}
                  >
                    {m.totalMovement}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bar chart — Movimiento Promedio */}
          <div className="comparison" style={{ marginTop: 32 }}>
            <div className="comparison__title">Movimiento Promedio</div>
            {Object.entries(comparison.results).map(([name, m]) => (
              <div className="comparison__bar-group" key={name}>
                <div className="comparison__bar-label">
                  <span>{name}</span>
                  <span>{m.avgMovement}</span>
                </div>
                <div className="comparison__bar-track">
                  <div
                    className={`comparison__bar-fill ${BAR_COLORS[name]}`}
                    style={{ width: `${(Number(m.avgMovement) / maxAvg) * 100}%` }}
                  >
                    {m.avgMovement}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ——— Log ——— */}
      {log.length > 0 && (
        <div className="card fade-in">
          <h2 className="card__title">
            <span className="card__title-icon">🖥️</span>
            Registro de Simulación
          </h2>
          <div className="sim-log">
            {log.map((line, i) => (
              <div
                key={i}
                className={
                  line.startsWith('✔')
                    ? 'sim-log__line--hit'
                    : line.startsWith('»')
                      ? 'sim-log__line--info'
                      : ''
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DiskPanel;
