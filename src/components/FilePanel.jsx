import { useState } from 'react';
import {
  generateFiles,
  contiguousAllocation,
  linkedAllocation,
  indexedAllocation,
} from '../engines/fileManager';

const ALGORITHMS = [
  { value: 'contiguous', label: 'Contigua', fn: contiguousAllocation },
  { value: 'linked', label: 'Enlazada', fn: linkedAllocation },
  { value: 'indexed', label: 'Indexada', fn: indexedAllocation },
];

const BAR_COLORS = [
  'comparison__bar-fill--blue',
  'comparison__bar-fill--green',
  'comparison__bar-fill--warm',
];

function FilePanel() {
  const [fileCount, setFileCount] = useState(100);
  const [diskSize, setDiskSize] = useState(512);
  const [algorithm, setAlgorithm] = useState('contiguous');
  const [result, setResult] = useState(null);
  const [comparison, setComparison] = useState(null);

  /* ───── Simulación individual ───── */
  const handleSimulate = () => {
    const files = generateFiles(fileCount, diskSize);
    const algo = ALGORITHMS.find((a) => a.value === algorithm);
    const res = algo.fn(files, diskSize);
    setResult(res);
    setComparison(null);
  };

  /* ───── Comparación de los 3 algoritmos ───── */
  const handleCompareAll = () => {
    const files = generateFiles(fileCount, diskSize);
    const results = ALGORITHMS.map((a) => ({
      label: a.label,
      ...a.fn([...files.map((f) => ({ ...f }))], diskSize),
    }));
    setComparison(results);
    setResult(null);
  };

  /* ───── Helpers de renderizado ───── */
  const renderMetrics = (metrics) => {
    const items = [
      { label: 'Archivos Asignados', value: metrics.allocatedFiles, style: '' },
      { label: 'Fallos de Asignación', value: metrics.failedAllocations, style: '--warm' },
      { label: 'Bloques Usados', value: metrics.usedBlocks, style: '' },
      { label: 'Bloques Libres', value: metrics.freeBlocks, style: '--emerald' },
      { label: 'Uso de Disco (%)', value: `${metrics.diskUtilization}%`, style: '--emerald' },
      { label: 'Fragmentación Externa', value: metrics.externalFragmentation, style: '--warm' },
      { label: 'Costo Acceso Promedio', value: metrics.avgAccessCost, style: '' },
    ];

    return (
      <div className="metrics-grid">
        {items.map((m) => (
          <div className="metric-card" key={m.label}>
            <div className={`metric-card__value${m.style ? ` metric-card__value${m.style}` : ''}`}>
              {m.value}
            </div>
            <div className="metric-card__label">{m.label}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderDiskMap = (disk) => {
    const blocks = disk.slice(0, 512);
    return (
      <div className="disk-map">
        {blocks.map((b, i) => (
          <div
            key={i}
            className={`disk-block ${b === 0 ? 'disk-block--free' : 'disk-block--used'}`}
            title={`Bloque ${i}: ${b === 0 ? 'libre' : `archivo ${b}`}`}
          />
        ))}
      </div>
    );
  };

  const renderTable = (allocations) => {
    const rows = allocations.slice(0, 50);
    return (
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Tamaño</th>
              <th>Asignado</th>
              <th>Bloques</th>
              <th>Costo Acceso</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.name}</td>
                <td>{a.size}</td>
                <td>
                  <span className={`badge ${a.allocated ? 'badge--hit' : 'badge--fault'}`}>
                    {a.allocated ? 'Sí' : 'No'}
                  </span>
                </td>
                <td>{a.blocks.length > 0 ? a.blocks.join(', ') : '—'}</td>
                <td>{a.accessCost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderComparison = () => {
    if (!comparison) return null;

    const categories = [
      {
        title: 'Uso de Disco (%)',
        key: 'diskUtilization',
        max: 100,
        format: (v) => `${v}%`,
      },
      {
        title: 'Costo Acceso Promedio',
        key: 'avgAccessCost',
        max: Math.max(...comparison.map((c) => parseFloat(c.metrics.avgAccessCost))) * 1.2 || 1,
        format: (v) => v,
      },
      {
        title: 'Fallos de Asignación',
        key: 'failedAllocations',
        max: Math.max(...comparison.map((c) => c.metrics.failedAllocations)) * 1.2 || 1,
        format: (v) => v,
      },
    ];

    return (
      <div className="comparison fade-in">
        {categories.map((cat) => (
          <div key={cat.key} style={{ marginBottom: 28 }}>
            <div className="comparison__title">{cat.title}</div>
            {comparison.map((c, idx) => {
              const raw = cat.key === 'avgAccessCost'
                ? parseFloat(c.metrics[cat.key])
                : c.metrics[cat.key];
              const pct = Math.min((raw / cat.max) * 100, 100);
              return (
                <div className="comparison__bar-group" key={c.label}>
                  <div className="comparison__bar-label">
                    <span>{c.label}</span>
                    <span>{cat.format(raw)}</span>
                  </div>
                  <div className="comparison__bar-track">
                    <div
                      className={`comparison__bar-fill ${BAR_COLORS[idx]}`}
                      style={{ width: `${pct}%` }}
                    >
                      {pct > 15 ? cat.format(raw) : ''}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  /* ───── Render principal ───── */
  return (
    <div className="fade-in">
      {/* ── Controles ── */}
      <div className="card">
        <div className="card__title">
          <span className="card__title-icon">📂</span>
          Simulación de Gestión de Archivos
        </div>

        <div className="controls">
          <div className="control-group">
            <label htmlFor="fp-fileCount">Cantidad de Archivos</label>
            <input
              id="fp-fileCount"
              type="number"
              min={100}
              max={1000}
              step={50}
              value={fileCount}
              onChange={(e) => setFileCount(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label htmlFor="fp-diskSize">Tamaño del Disco (bloques)</label>
            <input
              id="fp-diskSize"
              type="number"
              min={256}
              max={4096}
              step={128}
              value={diskSize}
              onChange={(e) => setDiskSize(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label htmlFor="fp-algo">Algoritmo</label>
            <select
              id="fp-algo"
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
          <button className="btn btn--secondary" onClick={handleCompareAll}>
            🔄 Comparar Todos
          </button>
        </div>
      </div>

      {/* ── Resultado individual ── */}
      {result && (
        <div className="fade-in">
          <div className="card">
            <div className="card__title">
              <span className="card__title-icon">📊</span>
              Métricas — {result.metrics.method}
            </div>
            {renderMetrics(result.metrics)}
          </div>

          <div className="card">
            <div className="card__title">
              <span className="card__title-icon">💾</span>
              Mapa del Disco
              {diskSize > 512 && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
                  (mostrando primeros 512 bloques)
                </span>
              )}
            </div>
            {renderDiskMap(result.disk)}
          </div>

          <div className="card">
            <div className="card__title">
              <span className="card__title-icon">📋</span>
              Tabla de Asignaciones (primeros 50)
            </div>
            {renderTable(result.allocations)}
          </div>

          <div className="card">
            <div className="card__title">
              <span className="card__title-icon">🖥️</span>
              Registro de Simulación
            </div>
            <div className="sim-log">
              {result.allocations.slice(0, 50).map((a) => (
                <div
                  key={a.id}
                  className={a.allocated ? 'sim-log__line--hit' : 'sim-log__line--fault'}
                >
                  [{a.allocated ? '✔' : '✘'}] {a.name} — {a.size} bloques →{' '}
                  {a.allocated
                    ? `asignado en bloques [${a.blocks.slice(0, 8).join(', ')}${a.blocks.length > 8 ? '…' : ''}]`
                    : 'fallo de asignación'}
                </div>
              ))}
              <div className="sim-log__line--info">
                ── Resumen: {result.metrics.allocatedFiles} asignados,{' '}
                {result.metrics.failedAllocations} fallos, uso de disco{' '}
                {result.metrics.diskUtilization}% ──
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Comparación ── */}
      {comparison && (
        <div className="fade-in">
          <div className="card">
            <div className="card__title">
              <span className="card__title-icon">⚖️</span>
              Comparación de Algoritmos
            </div>
            {renderComparison()}
          </div>

          {/* Tabla resumen de comparación */}
          <div className="card">
            <div className="card__title">
              <span className="card__title-icon">📊</span>
              Resumen Comparativo
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Método</th>
                    <th>Asignados</th>
                    <th>Fallos</th>
                    <th>Uso Disco (%)</th>
                    <th>Frag. Externa</th>
                    <th>Costo Acceso Prom.</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((c) => (
                    <tr key={c.label}>
                      <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.label}</td>
                      <td>{c.metrics.allocatedFiles}</td>
                      <td>{c.metrics.failedAllocations}</td>
                      <td>{c.metrics.diskUtilization}%</td>
                      <td>{c.metrics.externalFragmentation}</td>
                      <td>{c.metrics.avgAccessCost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mapas de disco individuales para cada algoritmo */}
          {comparison.map((c) => (
            <div className="card fade-in" key={c.label}>
              <div className="card__title">
                <span className="card__title-icon">💾</span>
                Mapa del Disco — {c.label}
              </div>
              {renderDiskMap(c.disk)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FilePanel;
