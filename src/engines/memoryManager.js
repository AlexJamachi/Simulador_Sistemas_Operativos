// ============================================================
// MOTOR DE SIMULACIÓN: REEMPLAZO DE PÁGINAS (MEMORIA)
// Algoritmos: FIFO, LRU, RELOJ (Clock)
// ============================================================

/**
 * Genera una cadena de referencias a páginas.
 * @param {number} n - Cantidad de referencias
 * @param {number} maxPage - Número máximo de página
 * @returns {number[]}
 */
export function generatePageReferences(n, maxPage = 20) {
  const refs = [];
  for (let i = 0; i < n; i++) {
    refs.push(Math.floor(Math.random() * maxPage) + 1);
  }
  return refs;
}

/**
 * FIFO - First In First Out
 */
export function fifoPage(references, numFrames) {
  const frames = [];
  const steps = [];
  let pageFaults = 0;

  for (let i = 0; i < references.length; i++) {
    const page = references[i];
    const hit = frames.includes(page);

    if (!hit) {
      pageFaults++;
      if (frames.length < numFrames) {
        frames.push(page);
      } else {
        frames.shift();
        frames.push(page);
      }
    }

    steps.push({
      step: i + 1,
      page,
      frames: [...frames],
      fault: !hit,
    });
  }

  const totalRefs = references.length;
  return {
    steps,
    metrics: {
      pageFaults,
      pageHits: totalRefs - pageFaults,
      faultRate: ((pageFaults / totalRefs) * 100).toFixed(2),
      hitRate: (((totalRefs - pageFaults) / totalRefs) * 100).toFixed(2),
    },
  };
}

/**
 * LRU - Least Recently Used
 */
export function lruPage(references, numFrames) {
  const frames = [];
  const steps = [];
  let pageFaults = 0;

  for (let i = 0; i < references.length; i++) {
    const page = references[i];
    const hit = frames.includes(page);

    if (hit) {
      // Move to end (most recently used)
      const idx = frames.indexOf(page);
      frames.splice(idx, 1);
      frames.push(page);
    } else {
      pageFaults++;
      if (frames.length < numFrames) {
        frames.push(page);
      } else {
        frames.shift(); // Remove LRU (front of list)
        frames.push(page);
      }
    }

    steps.push({
      step: i + 1,
      page,
      frames: [...frames],
      fault: !hit,
    });
  }

  const totalRefs = references.length;
  return {
    steps,
    metrics: {
      pageFaults,
      pageHits: totalRefs - pageFaults,
      faultRate: ((pageFaults / totalRefs) * 100).toFixed(2),
      hitRate: (((totalRefs - pageFaults) / totalRefs) * 100).toFixed(2),
    },
  };
}

/**
 * RELOJ (Clock Algorithm)
 */
export function clockPage(references, numFrames) {
  const frames = new Array(numFrames).fill(null);
  const refBits = new Array(numFrames).fill(0);
  let pointer = 0;
  let pageFaults = 0;
  let loadedCount = 0;
  const steps = [];

  for (let i = 0; i < references.length; i++) {
    const page = references[i];
    const frameIdx = frames.indexOf(page);
    const hit = frameIdx !== -1;

    if (hit) {
      refBits[frameIdx] = 1;
    } else {
      pageFaults++;

      if (loadedCount < numFrames) {
        // Still have empty frames
        frames[loadedCount] = page;
        refBits[loadedCount] = 1;
        loadedCount++;
      } else {
        // Find a frame with refBit = 0
        while (refBits[pointer] === 1) {
          refBits[pointer] = 0;
          pointer = (pointer + 1) % numFrames;
        }
        frames[pointer] = page;
        refBits[pointer] = 1;
        pointer = (pointer + 1) % numFrames;
      }
    }

    steps.push({
      step: i + 1,
      page,
      frames: [...frames].filter((f) => f !== null),
      refBits: [...refBits],
      pointer,
      fault: !hit,
    });
  }

  const totalRefs = references.length;
  return {
    steps,
    metrics: {
      pageFaults,
      pageHits: totalRefs - pageFaults,
      faultRate: ((pageFaults / totalRefs) * 100).toFixed(2),
      hitRate: (((totalRefs - pageFaults) / totalRefs) * 100).toFixed(2),
    },
  };
}
