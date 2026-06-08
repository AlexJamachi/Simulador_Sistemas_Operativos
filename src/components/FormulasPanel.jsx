import React, { useEffect, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

/** Renders a LaTeX formula using KaTeX */
function Tex({ children, display = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(children, ref.current, {
          throwOnError: false,
          displayMode: display,
        });
      } catch {
        ref.current.textContent = children;
      }
    }
  }, [children, display]);
  return <span ref={ref} />;
}

const SECTIONS = [
  {
    title: "⚡ Planificación de CPU",
    color: "#38bdf8",
    algorithms: [
      {
        name: "FCFS (First Come, First Served)",
        desc: "Los procesos se atienden en el orden en que llegan a la cola de listos. No hay apropiación.",
        formulas: [
          { label: "Tiempo de Espera", tex: "TE_i = T_{\\text{inicio}_i} - T_{\\text{llegada}_i}" },
          { label: "Tiempo de Retorno", tex: "TR_i = T_{\\text{fin}_i} - T_{\\text{llegada}_i}" },
          { label: "Tiempo Espera Promedio", tex: "\\overline{TE} = \\frac{1}{n} \\sum_{i=1}^{n} TE_i" },
          { label: "Tiempo Retorno Promedio", tex: "\\overline{TR} = \\frac{1}{n} \\sum_{i=1}^{n} TR_i" },
          { label: "Uso de CPU", tex: "\\text{CPU\\%} = \\frac{\\sum_{i=1}^{n} \\text{Ráfaga}_i}{T_{\\text{total}}} \\times 100" },
          { label: "Throughput", tex: "\\theta = \\frac{n}{T_{\\text{total}}}" },
        ],
      },
      {
        name: "SJF (Shortest Job First)",
        desc: "Se selecciona el proceso con la ráfaga de CPU más corta entre los que han llegado. No preemptivo.",
        formulas: [
          { label: "Criterio de Selección", tex: "P_{\\text{sig}} = \\underset{i}{\\arg\\min}\\{\\text{Ráfaga}_i \\mid T_{\\text{llegada}_i} \\le t \\}" },
          { label: "Tiempo de Espera", tex: "TE_i = T_{\\text{inicio}_i} - T_{\\text{llegada}_i}" },
          { label: "Tiempo de Retorno", tex: "TR_i = T_{\\text{fin}_i} - T_{\\text{llegada}_i}" },
          { label: "Propiedad Óptima", tex: "\\text{SJF minimiza } \\overline{TE} \\text{ entre alg. no preemptivos}" },
        ],
      },
      {
        name: "Round Robin",
        desc: "Cada proceso recibe un quantum (q) de tiempo de CPU. Si no termina, vuelve al final de la cola.",
        formulas: [
          { label: "Ejecución por turno", tex: "E_i = \\min(q,\\; R_i)" },
          { label: "Restante tras turno", tex: "R_i' = R_i - E_i" },
          { label: "Condición de fin", tex: "\\text{Proceso}_i \\text{ termina cuando } R_i = 0" },
          { label: "Cambios de contexto", tex: "CC \\le \\sum_{i=1}^{n} \\left\\lceil \\frac{\\text{Ráfaga}_i}{q} \\right\\rceil - 1" },
          { label: "Tiempo de Espera", tex: "TE_i = T_{\\text{fin}_i} - T_{\\text{llegada}_i} - \\text{Ráfaga}_i" },
        ],
      },
    ],
  },
  {
    title: "🧠 Gestión de Memoria (Reemplazo de Páginas)",
    color: "#818cf8",
    algorithms: [
      {
        name: "FIFO (First In, First Out)",
        desc: "Se reemplaza la página que lleva más tiempo cargada en memoria (la más antigua).",
        formulas: [
          { label: "Fallo de página", tex: "\\text{Si } P_i \\notin \\text{Marcos} \\Rightarrow \\text{Fallo} \\;(PF{+}{+})" },
          { label: "Reemplazo", tex: "\\text{Expulsar } \\text{Marcos}[0] \\text{ (el primero que entró)}" },
          { label: "Tasa de fallos", tex: "TF = \\frac{PF}{N_{\\text{ref}}} \\times 100\\%" },
          { label: "Tasa de aciertos", tex: "TA = \\frac{N_{\\text{ref}} - PF}{N_{\\text{ref}}} \\times 100\\%" },
          { label: "Anomalía de Bélády", tex: "\\exists\\; m_1 < m_2 : PF(m_1) < PF(m_2)" },
        ],
      },
      {
        name: "LRU (Least Recently Used)",
        desc: "Se reemplaza la página que lleva más tiempo sin ser referenciada.",
        formulas: [
          { label: "Acierto (Hit)", tex: "\\text{Si } P_i \\in \\text{Marcos} \\Rightarrow \\text{Mover } P_i \\text{ al tope de la pila}" },
          { label: "Reemplazo", tex: "\\text{Expulsar la página en el fondo de la pila (LRU)}" },
          { label: "Pila LRU", tex: "\\text{Pila} = [P_{\\text{menos rec.}},\\; \\ldots,\\; P_{\\text{más rec.}}]" },
          { label: "Tasa de fallos", tex: "TF = \\frac{PF}{N_{\\text{ref}}} \\times 100\\%" },
        ],
      },
      {
        name: "RELOJ (Clock)",
        desc: "Simula un puntero circular. Cada página tiene un bit de referencia (R).",
        formulas: [
          { label: "Ingreso", tex: "\\text{Página nueva} \\Rightarrow R = 1" },
          { label: "Búsqueda de víctima", tex: "\\text{Mientras } R[ptr] = 1: \\quad R[ptr] \\leftarrow 0,\\; ptr{+}{+}" },
          { label: "Reemplazo", tex: "\\text{Cuando } R[ptr] = 0: \\quad \\text{reemplazar},\\; R \\leftarrow 1,\\; ptr{+}{+}" },
          { label: "Acierto", tex: "\\text{Si } P_i \\in \\text{Marcos} \\Rightarrow R[\\text{pos}] \\leftarrow 1" },
          { label: "Avance del puntero", tex: "ptr = (ptr + 1) \\bmod m" },
        ],
      },
    ],
  },
  {
    title: "💿 Planificación de Disco",
    color: "#10b981",
    algorithms: [
      {
        name: "FCFS (First Come, First Served) — Disco",
        desc: "Las peticiones de pista se atienden en el orden en que llegan.",
        formulas: [
          { label: "Movimiento por petición", tex: "M_i = |\\text{Pista}_i - \\text{Cabezal}|" },
          { label: "Movimiento total", tex: "MT = \\sum_{i=1}^{n} |\\text{Pista}_i - \\text{Pista}_{i-1}|" },
          { label: "Movimiento promedio", tex: "\\overline{M} = \\frac{MT}{n}" },
          { label: "Longitud media teórica", tex: "\\overline{L} \\approx \\frac{T}{3} \\quad \\text{(peticiones aleatorias)}" },
        ],
      },
      {
        name: "SSTF (Shortest Seek Time First)",
        desc: "Se atiende siempre la petición más cercana a la posición actual del cabezal.",
        formulas: [
          { label: "Selección", tex: "P_{\\text{sig}} = \\underset{i \\in \\text{pendientes}}{\\arg\\min}\\{|\\text{Pista}_i - \\text{Cabezal}|\\}" },
          { label: "Movimiento", tex: "M_i = |\\text{Pista}_{\\text{selec}} - \\text{Cabezal}|" },
          { label: "Movimiento total", tex: "MT = \\sum_{i=1}^{n} M_i" },
          { label: "Riesgo", tex: "\\text{Puede causar inanición (}\\textit{starvation}\\text{) de peticiones lejanas}" },
        ],
      },
      {
        name: "SCAN (Algoritmo del Ascensor)",
        desc: "El cabezal se mueve en una dirección hasta el extremo, luego invierte.",
        formulas: [
          { label: "Dirección", tex: "d \\in \\{\\text{arriba},\\; \\text{abajo}\\}" },
          { label: "Fase ascendente", tex: "\\text{Atender } \\{P \\mid P \\ge \\text{Cabezal}\\} \\text{ en orden } \\uparrow" },
          { label: "Llegada al extremo", tex: "\\text{Cabezal} \\rightarrow (T - 1) \\text{ si sube, ó} \\rightarrow 0 \\text{ si baja}" },
          { label: "Fase inversa", tex: "\\text{Invertir dirección, atender peticiones restantes}" },
          { label: "Movimiento total", tex: "MT = \\sum_{i=1}^{k} |\\text{Pos}_i - \\text{Pos}_{i-1}|" },
        ],
      },
    ],
  },
  {
    title: "📁 Gestión de Archivos (Asignación de Espacio)",
    color: "#fbbf24",
    algorithms: [
      {
        name: "Asignación Contigua",
        desc: "Cada archivo ocupa un conjunto de bloques consecutivos en el disco.",
        formulas: [
          { label: "Ubicación", tex: "\\text{Archivo} \\in [\\text{inicio},\\; \\text{inicio} + \\text{tamaño} - 1]" },
          { label: "Acceso al bloque k", tex: "\\text{Dirección} = \\text{inicio} + k \\quad (\\text{costo} = 1)" },
          { label: "Búsqueda de hueco", tex: "\\text{First-Fit: primer hueco libre} \\ge \\text{tamaño}" },
          { label: "Fragmentación externa", tex: "FE = \\text{nº de huecos libres entre archivos asignados}" },
          { label: "Uso de disco", tex: "UD\\% = \\frac{B_{\\text{usados}}}{B_{\\text{total}}} \\times 100" },
        ],
      },
      {
        name: "Asignación Enlazada",
        desc: "Cada bloque del archivo contiene un puntero al siguiente bloque.",
        formulas: [
          { label: "Estructura", tex: "\\text{Bloque} = [\\text{datos} \\;|\\; \\text{ptr} \\rightarrow \\text{siguiente}]" },
          { label: "Acceso al bloque k", tex: "\\text{Costo}(k) = k + 1 \\quad \\text{(recorrer lista enlazada)}" },
          { label: "Costo promedio acceso", tex: "\\overline{C} = \\frac{\\text{tamaño del archivo}}{1} \\quad \\text{(recorrido completo)}" },
          { label: "Fragmentación", tex: "FE = 0 \\quad \\text{(no hay fragmentación externa)}" },
        ],
      },
      {
        name: "Asignación Indexada",
        desc: "Cada archivo tiene un bloque índice que contiene punteros a todos sus bloques de datos.",
        formulas: [
          { label: "Bloque índice", tex: "B_{\\text{idx}} = [ptr_1,\\; ptr_2,\\; \\ldots,\\; ptr_n]" },
          { label: "Acceso al bloque k", tex: "\\text{Costo} = 2 \\quad \\text{(leer índice + leer datos)}" },
          { label: "Espacio total", tex: "B_{\\text{total}} = \\text{tamaño} + 1 \\quad \\text{(datos + índice)}" },
          { label: "Fragmentación", tex: "FE = 0 \\quad \\text{(no hay fragmentación externa)}" },
        ],
      },
    ],
  },
];

const GENERAL_METRICS = [
  {
    label: "Throughput",
    tex: "\\theta = \\frac{n}{T_{\\text{total}}}",
    desc: "Procesos completados por unidad de tiempo. Mayor = mejor.",
  },
  {
    label: "Uso de CPU",
    tex: "\\text{CPU\\%} = \\frac{\\sum \\text{Ráfaga}_i}{T_{\\text{total}}} \\times 100",
    desc: "Porcentaje del tiempo que la CPU estuvo ocupada. Ideal ≥ 90%.",
  },
  {
    label: "Tasa de Fallos",
    tex: "TF\\% = \\frac{\\text{Fallos}}{N_{\\text{total}}} \\times 100",
    desc: "En memoria: proporción de accesos que cargan del disco. Menor = mejor.",
  },
  {
    label: "Movimiento Promedio",
    tex: "\\overline{M} = \\frac{M_{\\text{total}}}{n}",
    desc: "En disco: pistas promedio recorridas por petición. Menor = más eficiente.",
  },
  {
    label: "Uso de Disco",
    tex: "UD\\% = \\frac{B_{\\text{usados}}}{B_{\\text{total}}} \\times 100",
    desc: "En archivos: porcentaje de bloques de disco que están ocupados.",
  },
];

export default function FormulasPanel() {
  return (
    <div className="fade-in">
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card__title">
          <span className="card__title-icon">📐</span>
          Fórmulas y Teoría — Resumen de Algoritmos
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.7 }}>
          A continuación se presentan todas las fórmulas y definiciones matemáticas utilizadas en cada módulo del simulador.
          Estas expresiones son la base de los cálculos de rendimiento que se muestran en las pestañas de simulación.
        </p>
      </div>

      {SECTIONS.map((section, sIdx) => (
        <div
          key={sIdx}
          className="card"
          style={{ marginBottom: 24, borderLeft: `3px solid ${section.color}` }}
        >
          <div className="card__title" style={{ color: section.color, fontSize: 20 }}>
            {section.title}
          </div>

          {section.algorithms.map((algo, aIdx) => (
            <div
              key={aIdx}
              style={{
                background: "var(--bg-input)",
                borderRadius: "var(--radius-sm)",
                padding: 20,
                marginBottom: aIdx < section.algorithms.length - 1 ? 16 : 0,
                border: "1px solid var(--border)",
              }}
            >
              <h4 style={{ color: "var(--text-primary)", fontSize: 15, marginBottom: 6 }}>
                {algo.name}
              </h4>
              <p style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 14, lineHeight: 1.6 }}>
                {algo.desc}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {algo.formulas.map((f, fIdx) => (
                  <div
                    key={fIdx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "10px 16px",
                      background: "rgba(15, 23, 42, 0.6)",
                      borderRadius: 8,
                      border: "1px solid rgba(51, 65, 85, 0.5)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: section.color,
                        minWidth: 170,
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        flexShrink: 0,
                      }}
                    >
                      {f.label}
                    </span>
                    <span style={{ fontSize: 16, color: "var(--text-primary)" }}>
                      <Tex>{f.tex}</Tex>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* General metrics */}
      <div className="card" style={{ borderLeft: "3px solid var(--accent-cyan)" }}>
        <div className="card__title" style={{ color: "var(--accent-cyan)" }}>
          📊 Métricas Generales de Rendimiento
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {GENERAL_METRICS.map((m, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "14px 20px",
                background: "var(--bg-input)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--accent-cyan)",
                  minWidth: 150,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  flexShrink: 0,
                }}
              >
                {m.label}
              </span>
              <span style={{ fontSize: 18, color: "var(--text-primary)", minWidth: 220, flexShrink: 0 }}>
                <Tex>{m.tex}</Tex>
              </span>
              <span style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.5 }}>
                {m.desc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
