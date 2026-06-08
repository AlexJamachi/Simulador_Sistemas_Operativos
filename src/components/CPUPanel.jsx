import { useState } from 'react';
import { generateCPUProcesses, fcfs, sjf, roundRobin } from '../engines/cpuScheduler';

const ALGORITHMS = [
  { value: 'fcfs', label: 'FCFS' },
  { value: 'sjf', label: 'SJF' },
  { value: 'rr', label: 'Round Robin' },
];

export default function CPUPanel() {
  const [numProcesses, setNumProcesses] = useState(100);
  const [algorithm, setAlgorithm] = useState('fcfs');
  const [quantum, setQuantum] = useState(4);
  const [simResult, setSimResult] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [logs, setLogs] = useState([]);

  const runAlgorithm = (algo, processes, q) => {
    switch (algo) {
      case 'fcfs':
        return fcfs(processes);
      case 'sjf':
        return sjf(processes);
      case 'rr':
        return roundRobin(processes, q);
      default:
        return fcfs(processes);
    }
  };

  const handleSimulate = () => {
    const processes = generateCPUProcesses(numProcesses);
    const algoLabel = ALGORITHMS.find((a) => a.value === algorithm)?.label ?? algorithm;
    const start = performance.now();
    const result = runAlgorithm(algorithm, processes, quantum);
    const elapsed = (performance.now() - start).toFixed(2);

    const newLogs = [
      `[INFO] Generados ${numProcesses} procesos aleatorios`,
      `[INFO] Algoritmo seleccionado: ${algoLabel}${algorithm === 'rr' ? ` (Q=${quantum})` : ''}`,
      `[INFO] Simulación completada en ${elapsed} ms`,
      `[METRIC] Tiempo de espera promedio: ${result.metrics.avgWaitingTime}`,
      `[METRIC] Tiempo de retorno promedio: ${result.metrics.avgTurnaroundTime}`,
      `[METRIC] Uso de CPU: ${result.metrics.cpuUtilization}%`,
      `[METRIC] Throughput: ${result.metrics.throughput} proc/ut`,
    ];

    setSimResult(result);
    setComparison(null);
    setLogs(newLogs);
  };

  const handleCompareAll = () => {
    const processes = generateCPUProcesses(numProcesses);

    const start = performance.now();
    const fcfsResult = fcfs(processes);
    const sjfResult = sjf(processes);
    const rrResult = roundRobin(processes, quantum);
    const elapsed = (performance.now() - start).toFixed(2);

    const compData = [
      { name: 'FCFS', ...fcfsResult.metrics },
      { name: 'SJF', ...sjfResult.metrics },
      { name: `Round Robin (Q=${quantum})`, ...rrResult.metrics },
    ];

    const newLogs = [
      `[INFO] Generados ${numProcesses} procesos para comparación`,
      `[INFO] Ejecutados 3 algoritmos sobre el mismo conjunto`,
      `[INFO] Comparación completada en ${elapsed} ms`,
      `[COMPARE] FCFS  → Espera: ${fcfsResult.metrics.avgWaitingTime} | Retorno: ${fcfsResult.metrics.avgTurnaroundTime} | CPU: ${fcfsResult.metrics.cpuUtilization}%`,
      `[COMPARE] SJF   → Espera: ${sjfResult.metrics.avgWaitingTime} | Retorno: ${sjfResult.metrics.avgTurnaroundTime} | CPU: ${sjfResult.metrics.cpuUtilization}%`,
      `[COMPARE] RR    → Espera: ${rrResult.metrics.avgWaitingTime} | Retorno: ${rrResult.metrics.avgTurnaroundTime} | CPU: ${rrResult.metrics.cpuUtilization}%`,
    ];

    setSimResult(null);
    setComparison(compData);
    setLogs(newLogs);
  };

  const renderMetrics = (metrics) => (
    <div className="metrics-grid fade-in">
      <div className="metric-card">
        <div className="metric-card__value">{metrics.avgWaitingTime}</div>
        <div className="metric-card__label">Tiempo Espera Promedio</div>
      </div>
      <div className="metric-card">
        <div className="metric-card__value--emerald">{metrics.avgTurnaroundTime}</div>
        <div className="metric-card__label">Tiempo Retorno Promedio</div>
      </div>
      <div className="metric-card">
        <div className="metric-card__value--warm">{metrics.cpuUtilization}%</div>
        <div className="metric-card__label">Uso de CPU</div>
      </div>
      <div className="metric-card">
        <div className="metric-card__value">{metrics.throughput}</div>
        <div className="metric-card__label">Throughput</div>
      </div>
    </div>
  );

  const renderTable = (results) => {
    const rows = results.slice(0, 50);
    return (
      <div className="table-container fade-in">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>T.Llegada</th>
              <th>Ráfaga</th>
              <th>T.Inicio</th>
              <th>T.Fin</th>
              <th>T.Retorno</th>
              <th>T.Espera</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.arrivalTime}</td>
                <td>{r.burstTime}</td>
                <td>{r.startTime}</td>
                <td>{r.finishTime}</td>
                <td>{r.turnaroundTime}</td>
                <td>{r.waitingTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderComparison = (data) => {
    const barColors = ['blue', 'green', 'warm'];

    const metrics = [
      { key: 'avgWaitingTime', label: 'Tiempo de Espera Promedio' },
      { key: 'avgTurnaroundTime', label: 'Tiempo de Retorno Promedio' },
      { key: 'cpuUtilization', label: 'Uso de CPU (%)' },
    ];

    return (
      <div className="card fade-in">
        <h3 className="card__title">
          <span className="card__title-icon">📊</span>
          Comparación de Algoritmos
        </h3>
        {metrics.map((metric) => {
          const values = data.map((d) => parseFloat(d[metric.key]));
          const maxVal = Math.max(...values, 1);

          return (
            <div key={metric.key} style={{ marginBottom: 20 }}>
              <div className="comparison__title">{metric.label}</div>
              {data.map((d, i) => {
                const val = parseFloat(d[metric.key]);
                const pct = (val / maxVal) * 100;
                return (
                  <div className="comparison__bar-group" key={d.name}>
                    <div className="comparison__bar-label">
                      <span>{d.name}</span>
                      <span>{d[metric.key]}</span>
                    </div>
                    <div className="comparison__bar-track">
                      <div
                        className={`comparison__bar-fill comparison__bar-fill--${barColors[i]}`}
                        style={{ width: `${pct}%` }}
                      >
                        {pct > 15 ? d[metric.key] : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fade-in">
      {/* ── Controls ─────────────────────────────────── */}
      <div className="card">
        <h3 className="card__title">
          <span className="card__title-icon">⚙️</span>
          Planificación de CPU
        </h3>

        <div className="controls">
          <div className="control-group">
            <label>Cantidad de Procesos</label>
            <input
              type="number"
              min={100}
              max={1000}
              step={50}
              value={numProcesses}
              onChange={(e) => setNumProcesses(Number(e.target.value))}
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

          {algorithm === 'rr' && (
            <div className="control-group">
              <label>Quantum</label>
              <input
                type="number"
                min={1}
                max={20}
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
              />
            </div>
          )}

          <button className="btn btn--primary" onClick={handleSimulate}>
            ▶ Simular
          </button>
          <button className="btn btn--secondary" onClick={handleCompareAll}>
            🔄 Comparar Todos
          </button>
        </div>
      </div>

      {/* ── Single Simulation Results ────────────────── */}
      {simResult && (
        <>
          {renderMetrics(simResult.metrics)}
          <div className="card fade-in">
            <h3 className="card__title">
              <span className="card__title-icon">📋</span>
              Resultados (primeros 50 procesos)
            </h3>
            {renderTable(simResult.results)}
          </div>
        </>
      )}

      {/* ── Comparison ───────────────────────────────── */}
      {comparison && renderComparison(comparison)}

      {/* ── Log ──────────────────────────────────────── */}
      {logs.length > 0 && (
        <div className="card fade-in">
          <h3 className="card__title">
            <span className="card__title-icon">🖥️</span>
            Registro de Eventos
          </h3>
          <div className="sim-log">
            {logs.map((line, i) => {
              let lineClass = '';
              if (line.startsWith('[METRIC]') || line.startsWith('[COMPARE]'))
                lineClass = 'sim-log__line--info';
              else if (line.startsWith('[ERROR]'))
                lineClass = 'sim-log__line--fault';
              else if (line.startsWith('[INFO]'))
                lineClass = 'sim-log__line--hit';
              return (
                <div key={i} className={lineClass}>
                  {line}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
