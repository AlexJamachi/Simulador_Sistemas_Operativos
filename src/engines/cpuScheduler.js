// ============================================================
// MOTOR DE SIMULACIÓN: PLANIFICACIÓN DE CPU
// Algoritmos: FCFS, SJF, Round Robin
// ============================================================

/**
 * Genera N procesos aleatorios para simulación de CPU.
 * @param {number} n - Cantidad de procesos a generar
 * @returns {Array} procesos con id, arrivalTime, burstTime
 */
export function generateCPUProcesses(n) {
  const processes = [];
  for (let i = 0; i < n; i++) {
    processes.push({
      id: i + 1,
      arrivalTime: Math.floor(Math.random() * (n * 2)),
      burstTime: Math.floor(Math.random() * 20) + 1,
    });
  }
  return processes.sort((a, b) => a.arrivalTime - b.arrivalTime);
}

/**
 * FCFS - First Come First Served
 */
export function fcfs(rawProcesses) {
  const processes = rawProcesses.map((p) => ({ ...p }));
  processes.sort((a, b) => a.arrivalTime - b.arrivalTime);

  let currentTime = 0;
  const results = [];

  for (const proc of processes) {
    if (currentTime < proc.arrivalTime) {
      currentTime = proc.arrivalTime;
    }
    const startTime = currentTime;
    const finishTime = startTime + proc.burstTime;
    const turnaroundTime = finishTime - proc.arrivalTime;
    const waitingTime = turnaroundTime - proc.burstTime;

    results.push({
      ...proc,
      startTime,
      finishTime,
      turnaroundTime,
      waitingTime,
    });
    currentTime = finishTime;
  }

  return addMetrics(results, currentTime);
}

/**
 * SJF - Shortest Job First (No Preemptive)
 */
export function sjf(rawProcesses) {
  const processes = rawProcesses.map((p) => ({ ...p }));
  const n = processes.length;
  const completed = new Array(n).fill(false);
  const results = [];
  let currentTime = 0;
  let done = 0;

  while (done < n) {
    // Find available processes (arrived and not completed)
    let shortest = -1;
    let minBurst = Infinity;

    for (let i = 0; i < n; i++) {
      if (
        !completed[i] &&
        processes[i].arrivalTime <= currentTime &&
        processes[i].burstTime < minBurst
      ) {
        minBurst = processes[i].burstTime;
        shortest = i;
      }
    }

    if (shortest === -1) {
      // No process available, advance time
      const nextArrival = processes
        .filter((_, i) => !completed[i])
        .reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);
      currentTime = nextArrival;
      continue;
    }

    const proc = processes[shortest];
    const startTime = currentTime;
    const finishTime = startTime + proc.burstTime;
    const turnaroundTime = finishTime - proc.arrivalTime;
    const waitingTime = turnaroundTime - proc.burstTime;

    results.push({
      ...proc,
      startTime,
      finishTime,
      turnaroundTime,
      waitingTime,
    });

    currentTime = finishTime;
    completed[shortest] = true;
    done++;
  }

  return addMetrics(results, currentTime);
}

/**
 * Round Robin
 */
export function roundRobin(rawProcesses, quantum = 4) {
  const processes = rawProcesses.map((p) => ({
    ...p,
    remaining: p.burstTime,
    startTime: -1,
    finishTime: -1,
  }));
  processes.sort((a, b) => a.arrivalTime - b.arrivalTime);

  const queue = [];
  const results = [];
  let currentTime = 0;
  let idx = 0;

  // Add first process(es)
  while (idx < processes.length && processes[idx].arrivalTime <= currentTime) {
    queue.push(processes[idx]);
    idx++;
  }

  if (queue.length === 0 && idx < processes.length) {
    currentTime = processes[idx].arrivalTime;
    while (idx < processes.length && processes[idx].arrivalTime <= currentTime) {
      queue.push(processes[idx]);
      idx++;
    }
  }

  while (queue.length > 0) {
    const proc = queue.shift();

    if (proc.startTime === -1) {
      proc.startTime = currentTime;
    }

    const execTime = Math.min(quantum, proc.remaining);
    currentTime += execTime;
    proc.remaining -= execTime;

    // Add new arrivals during execution
    while (idx < processes.length && processes[idx].arrivalTime <= currentTime) {
      queue.push(processes[idx]);
      idx++;
    }

    if (proc.remaining > 0) {
      queue.push(proc);
    } else {
      proc.finishTime = currentTime;
      const turnaroundTime = proc.finishTime - proc.arrivalTime;
      const waitingTime = turnaroundTime - proc.burstTime;
      results.push({
        id: proc.id,
        arrivalTime: proc.arrivalTime,
        burstTime: proc.burstTime,
        startTime: proc.startTime,
        finishTime: proc.finishTime,
        turnaroundTime,
        waitingTime,
      });
    }

    // If queue is empty but processes remain
    if (queue.length === 0 && idx < processes.length) {
      currentTime = processes[idx].arrivalTime;
      while (idx < processes.length && processes[idx].arrivalTime <= currentTime) {
        queue.push(processes[idx]);
        idx++;
      }
    }
  }

  return addMetrics(results, currentTime);
}

function addMetrics(results, totalTime) {
  const n = results.length;
  const avgWaitingTime = results.reduce((s, r) => s + r.waitingTime, 0) / n;
  const avgTurnaroundTime = results.reduce((s, r) => s + r.turnaroundTime, 0) / n;
  const totalBurst = results.reduce((s, r) => s + r.burstTime, 0);
  const cpuUtilization = ((totalBurst / totalTime) * 100).toFixed(2);
  const throughput = (n / totalTime).toFixed(4);

  return {
    results: results.sort((a, b) => a.id - b.id),
    metrics: {
      avgWaitingTime: avgWaitingTime.toFixed(2),
      avgTurnaroundTime: avgTurnaroundTime.toFixed(2),
      cpuUtilization,
      throughput,
      totalTime,
    },
  };
}
