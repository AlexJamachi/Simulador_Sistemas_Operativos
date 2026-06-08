import { useState } from 'react';
import {
  generatePageReferences,
  fifoPage,
  lruPage,
  clockPage,
} from '../engines/memoryManager';

const ALGORITHMS = [
  { value: 'FIFO', label: 'FIFO' },
  { value: 'LRU', label: 'LRU' },
  { value: 'RELOJ', label: 'RELOJ' },
];

const BAR_COLORS = {
  FIFO: 'comparison__bar-fill--blue',
  LRU: 'comparison__bar-fill--green',
  RELOJ: 'comparison__bar-fill--warm',
};

function runAlgorithm(name, references, frames) {
  switch (name) {
    case 'FIFO':
      return fifoPage(references, frames);
    case 'LRU':
      return lruPage(references, frames);
    case 'RELOJ':
      return clockPage(references, frames);
    default:
      return fifoPage(references, frames);
  }
}

function buildLog(steps, algorithmName) {
  const lines = [
    { text: `── Simulación ${algorithmName} ──`, type: 'info' },
  ];
  steps.forEach((s) => {
    const estado = s.fault ? 'FALLO' : 'ACIERTO';
    const type = s.fault ? 'fault' : 'hit';
    lines.push({
      text: `Paso ${String(s.step).padStart(3, ' ')} │ Pág ${String(s.page).padStart(2, ' ')} │ Marcos [${s.frames.join(', ')}] │ ${estado}`,
      type,
    });
  });
  return lines;
}

export default function MemoryPanel() {
  const [numRefs, setNumRefs] = useState(100);
  const [numFrames, setNumFrames] = useState(4);
  const [maxPage, setMaxPage] = useState(20);
  const [algorithm, setAlgorithm] = useState('FIFO');

  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]);
  const [comparison, setComparison] = useState(null);

  /* ---------- Simular un solo algoritmo ---------- */
  const handleSimulate = () => {
    setComparison(null);
    const refs = generatePageReferences(numRefs, maxPage);
    const res = runAlgorithm(algorithm, refs, numFrames);
    setResult({ ...res, algorithm });
    setLog(buildLog(res.steps, algorithm));
  };

  /* ---------- Comparar los 3 algoritmos ---------- */
  const handleCompare = () => {
    setResult(null);
    const refs = generatePageReferences(numRefs, maxPage);

    const results = ALGORITHMS.map(({ value }) => {
      const res = runAlgorithm(value, refs, numFrames);
      return { name: value, ...res.metrics };
    });

    setComparison(results);

    const lines = [{ text: '── Comparación de Algoritmos ──', type: 'info' }];
    results.forEach((r) => {
      lines.push({
        text: `${r.name.padEnd(6)} │ Fallos: ${r.pageFaults}  │ Aciertos: ${r.pageHits}  │ Tasa Fallos: ${r.faultRate}%  │ Tasa Aciertos: ${r.hitRate}%`,
        type: 'info',
      });
    });
    setLog(lines);
  };

  /* ---------- Helpers de renderizado ---------- */
  const maxFaults = comparison
    ? Math.max(...comparison.map((c) => c.pageFaults))
    : 0;

  return (
    <div className="fade-in">
      {/* ── Controles ── */}
      <div className="card">
        <h2 className="card__title">
          <span className="card__title-icon">🧠</span>
          Reemplazo de Páginas
        </h2>

        <div className="controls">
          <div className="control-group">
            <label>Cantidad de Referencias</label>
            <input
              type="number"
              min={100}
              max={1000}
              step={50}
              value={numRefs}
              onChange={(e) => setNumRefs(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Marcos de Página</label>
            <input
              type="number"
              min={2}
              max={10}
              value={numFrames}
              onChange={(e) => setNumFrames(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Rango de Páginas</label>
            <input
              type="number"
              min={5}
              max={50}
              value={maxPage}
              onChange={(e) => setMaxPage(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Algoritmo</label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
            >
              {ALGORITHMS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          <button className="btn btn--primary" onClick={handleSimulate}>
            ▶ Simular
          </button>
          <button className="btn btn--secondary" onClick={handleCompare}>
            🔄 Comparar Todos
          </button>
        </div>
      </div>

      {/* ── Resultados de simulación individual ── */}
      {result && (
        <div className="fade-in">
          <div className="card">
            <h2 className="card__title">
              <span className="card__title-icon">📊</span>
              Métricas — {result.algorithm}
            </h2>

            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-card__value metric-card__value--warm">
                  {result.metrics.pageFaults}
                </div>
                <div className="metric-card__label">Fallos de Página</div>
              </div>

              <div className="metric-card">
                <div className="metric-card__value metric-card__value--emerald">
                  {result.metrics.pageHits}
                </div>
                <div className="metric-card__label">Aciertos</div>
              </div>

              <div className="metric-card">
                <div className="metric-card__value metric-card__value--warm">
                  {result.metrics.faultRate}%
                </div>
                <div className="metric-card__label">Tasa de Fallos</div>
              </div>

              <div className="metric-card">
                <div className="metric-card__value metric-card__value--emerald">
                  {result.metrics.hitRate}%
                </div>
                <div className="metric-card__label">Tasa de Aciertos</div>
              </div>
            </div>
          </div>

          {/* ── Tabla de pasos ── */}
          <div className="card">
            <h2 className="card__title">
              <span className="card__title-icon">📋</span>
              Detalle de Pasos (primeros 50)
            </h2>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Paso</th>
                    <th>Página</th>
                    <th>Marcos</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {result.steps.slice(0, 50).map((s) => (
                    <tr key={s.step}>
                      <td>{s.step}</td>
                      <td>{s.page}</td>
                      <td>[{s.frames.join(', ')}]</td>
                      <td>
                        <span
                          className={`badge ${s.fault ? 'badge--fault' : 'badge--hit'}`}
                        >
                          {s.fault ? 'Fallo' : 'Acierto'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Modo comparación ── */}
      {comparison && (
        <div className="card fade-in">
          <h2 className="card__title">
            <span className="card__title-icon">⚖️</span>
            Comparación de Algoritmos
          </h2>

          {/* Métricas en grid para cada algoritmo */}
          <div className="metrics-grid" style={{ marginBottom: 28 }}>
            {comparison.map((c) => (
              <div className="metric-card" key={c.name}>
                <div className="metric-card__value">{c.name}</div>
                <div className="metric-card__label">
                  Fallos: {c.pageFaults} · Aciertos: {c.pageHits}
                </div>
              </div>
            ))}
          </div>

          {/* Barras: Fallos de Página */}
          <div className="comparison">
            <div className="comparison__title">Fallos de Página</div>
            {comparison.map((c) => (
              <div className="comparison__bar-group" key={`faults-${c.name}`}>
                <div className="comparison__bar-label">
                  <span>{c.name}</span>
                  <span>{c.pageFaults}</span>
                </div>
                <div className="comparison__bar-track">
                  <div
                    className={`comparison__bar-fill ${BAR_COLORS[c.name]}`}
                    style={{
                      width: maxFaults
                        ? `${(c.pageFaults / maxFaults) * 100}%`
                        : '0%',
                    }}
                  >
                    {c.pageFaults}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Barras: Tasa de Aciertos */}
          <div className="comparison" style={{ marginTop: 28 }}>
            <div className="comparison__title">Tasa de Aciertos (%)</div>
            {comparison.map((c) => (
              <div className="comparison__bar-group" key={`hits-${c.name}`}>
                <div className="comparison__bar-label">
                  <span>{c.name}</span>
                  <span>{c.hitRate}%</span>
                </div>
                <div className="comparison__bar-track">
                  <div
                    className={`comparison__bar-fill ${BAR_COLORS[c.name]}`}
                    style={{ width: `${c.hitRate}%` }}
                  >
                    {c.hitRate}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Log ── */}
      {log.length > 0 && (
        <div className="card fade-in">
          <h2 className="card__title">
            <span className="card__title-icon">🖥️</span>
            Registro de Simulación
          </h2>
          <div className="sim-log">
            {log.map((line, i) => (
              <div key={i} className={`sim-log__line--${line.type}`}>
                {line.text}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
