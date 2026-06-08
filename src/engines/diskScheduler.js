// ============================================================
// MOTOR DE SIMULACIÓN: PLANIFICACIÓN DE DISCO
// Algoritmos: FCFS, SSTF, SCAN
// ============================================================

/**
 * Genera una cola de peticiones de pistas aleatorias.
 * @param {number} n - Cantidad de peticiones
 * @param {number} maxTrack - Número máximo de pista
 * @returns {number[]}
 */
export function generateDiskRequests(n, maxTrack = 200) {
  const requests = [];
  for (let i = 0; i < n; i++) {
    requests.push(Math.floor(Math.random() * maxTrack));
  }
  return requests;
}

/**
 * FCFS - First Come First Served (Disco)
 */
export function fcfsDisk(requests, initialHead) {
  const steps = [];
  let totalMovement = 0;
  let head = initialHead;

  for (let i = 0; i < requests.length; i++) {
    const track = requests[i];
    const movement = Math.abs(track - head);
    totalMovement += movement;

    steps.push({
      step: i + 1,
      request: track,
      headBefore: head,
      headAfter: track,
      movement,
      totalSoFar: totalMovement,
    });

    head = track;
  }

  return {
    steps,
    sequence: [initialHead, ...requests],
    metrics: {
      totalMovement,
      avgMovement: (totalMovement / requests.length).toFixed(2),
      totalRequests: requests.length,
    },
  };
}

/**
 * SSTF - Shortest Seek Time First
 */
export function sstfDisk(requests, initialHead) {
  const pending = requests.map((r, i) => ({ track: r, originalIdx: i }));
  const steps = [];
  let totalMovement = 0;
  let head = initialHead;
  const sequence = [initialHead];

  while (pending.length > 0) {
    // Find closest request
    let closestIdx = 0;
    let closestDist = Math.abs(pending[0].track - head);

    for (let i = 1; i < pending.length; i++) {
      const dist = Math.abs(pending[i].track - head);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    const chosen = pending.splice(closestIdx, 1)[0];
    totalMovement += closestDist;
    sequence.push(chosen.track);

    steps.push({
      step: steps.length + 1,
      request: chosen.track,
      headBefore: head,
      headAfter: chosen.track,
      movement: closestDist,
      totalSoFar: totalMovement,
    });

    head = chosen.track;
  }

  return {
    steps,
    sequence,
    metrics: {
      totalMovement,
      avgMovement: (totalMovement / requests.length).toFixed(2),
      totalRequests: requests.length,
    },
  };
}

/**
 * SCAN - Algoritmo del Ascensor
 */
export function scanDisk(requests, initialHead, maxTrack = 200, direction = 'up') {
  const sorted = [...new Set(requests)].sort((a, b) => a - b);
  const steps = [];
  let totalMovement = 0;
  let head = initialHead;
  const sequence = [initialHead];

  let upper = sorted.filter((r) => r >= head);
  let lower = sorted.filter((r) => r < head).reverse();

  const order = direction === 'up' ? [...upper, maxTrack - 1, ...lower] : [...lower, 0, ...upper];

  // Filter: if direction is up, go up first to max, then come down
  // If direction is down, go down first to 0, then go up
  let traversal;
  if (direction === 'up') {
    traversal = [...upper];
    if (upper.length > 0 && upper[upper.length - 1] < maxTrack - 1) {
      // Don't include maxTrack if no need
    }
    traversal.push(maxTrack - 1);
    traversal = traversal.concat(lower);
  } else {
    traversal = sorted.filter((r) => r < head).sort((a, b) => b - a);
    traversal.push(0);
    traversal = traversal.concat(sorted.filter((r) => r >= head));
  }

  for (let i = 0; i < traversal.length; i++) {
    const track = traversal[i];
    const movement = Math.abs(track - head);
    totalMovement += movement;
    sequence.push(track);

    steps.push({
      step: i + 1,
      request: track,
      headBefore: head,
      headAfter: track,
      movement,
      totalSoFar: totalMovement,
      isEdge: track === 0 || track === maxTrack - 1,
    });

    head = track;
  }

  return {
    steps,
    sequence,
    metrics: {
      totalMovement,
      avgMovement: (totalMovement / requests.length).toFixed(2),
      totalRequests: requests.length,
    },
  };
}
