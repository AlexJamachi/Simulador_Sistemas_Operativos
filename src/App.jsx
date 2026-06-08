import { useState, useEffect } from "react";
import CPUPanel from "./components/CPUPanel";
import MemoryPanel from "./components/MemoryPanel";
import DiskPanel from "./components/DiskPanel";
import FilePanel from "./components/FilePanel";
import FormulasPanel from "./components/FormulasPanel";

const TABS = [
  {
    key: "cpu",
    label: "Procesador",
    subtitle: "FCFS · SJF · Round Robin",
    icon: "⚡",
    component: CPUPanel,
  },
  {
    key: "mem",
    label: "Memoria",
    subtitle: "FIFO · LRU · RELOJ",
    icon: "🧠",
    component: MemoryPanel,
  },
  {
    key: "disk",
    label: "Disco",
    subtitle: "FCFS · SSTF · SCAN",
    icon: "💿",
    component: DiskPanel,
  },
  {
    key: "file",
    label: "Archivos",
    subtitle: "Contigua · Enlazada · Indexada",
    icon: "📁",
    component: FilePanel,
  },
  {
    key: "formulas",
    label: "Fórmulas",
    subtitle: "Teoría y Métricas",
    icon: "📐",
    component: FormulasPanel,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("cpu");
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    // Comprobar al montar
    checkOrientation();
    // Escuchar cambios de tamaño
    window.addEventListener("resize", checkOrientation);
    return () => window.removeEventListener("resize", checkOrientation);
  }, []);

  const current = TABS.find((t) => t.key === activeTab);
  const ActiveComponent = current.component;

  if (isPortrait) {
    return (
      <div className="orientation-guard fade-in">
        <div className="orientation-guard__icon">
          📱<span className="rotate-arrow">⤿</span>
        </div>
        <h2 className="orientation-guard__title">Por favor, gira tu pantalla</h2>
        <p className="orientation-guard__text">
          Este simulador maneja tablas de datos de hasta 1000 procesos y métricas 
          detalladas que requieren obligatoriamente una vista apaisada (modo horizontal) 
          para visualizarse correctamente.
        </p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="app-header__badge">Trabajo de Semestre — Sistemas Operativos</div>
        <h1 className="app-header__title">Simulador de S.O. Integrado</h1>
        <p className="app-header__subtitle">
          Simulación de algoritmos de Procesador, Memoria, Disco y Archivos con
          hasta 1000 procesos
        </p>
      </header>

      {/* Navigation */}
      <nav className="nav-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`nav-tab ${activeTab === tab.key ? "nav-tab--active" : ""}`}
          >
            <span className="nav-tab__icon">{tab.icon}</span>
            <span>{tab.label}</span>
            <span className="nav-tab__sub">{tab.subtitle}</span>
          </button>
        ))}
      </nav>

      {/* Active Panel */}
      <div className="fade-in" key={activeTab}>
        <ActiveComponent />
      </div>

      {/* Footer */}
      <footer className="app-footer">
        Simulador de Sistemas Operativos Integrado — INF-135 — UMSA 2026
        <br />
        Alex Arturo Jamachi Condori &amp; Miguel Angel Bustillos Choque
      </footer>
    </div>
  );
}
