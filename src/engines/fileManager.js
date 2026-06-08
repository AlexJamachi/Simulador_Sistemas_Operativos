// ============================================================
// MOTOR DE SIMULACIÓN: GESTIÓN DE ARCHIVOS
// Algoritmos: Asignación Contigua, Enlazada, Indexada
// ============================================================

/**
 * Genera archivos aleatorios para simulación.
 * @param {number} n - Cantidad de archivos
 * @param {number} diskSize - Tamaño total del disco en bloques
 * @returns {Array}
 */
export function generateFiles(n, diskSize = 512) {
  const files = [];
  for (let i = 0; i < n; i++) {
    files.push({
      id: i + 1,
      name: `archivo_${String(i + 1).padStart(3, '0')}`,
      size: Math.floor(Math.random() * 15) + 1, // 1-15 bloques
    });
  }
  return files;
}

/**
 * Asignación Contigua
 * Cada archivo ocupa bloques consecutivos.
 */
export function contiguousAllocation(files, diskSize = 512) {
  const disk = new Array(diskSize).fill(null);
  const allocations = [];
  let externalFragmentation = 0;
  let internalFragmentation = 0;
  let failedAllocations = 0;

  for (const file of files) {
    // Find first contiguous free block large enough
    let bestStart = -1;
    let currentStart = -1;
    let currentLen = 0;

    for (let i = 0; i < diskSize; i++) {
      if (disk[i] === null) {
        if (currentStart === -1) currentStart = i;
        currentLen++;
        if (currentLen >= file.size) {
          bestStart = currentStart;
          break;
        }
      } else {
        currentStart = -1;
        currentLen = 0;
      }
    }

    if (bestStart !== -1) {
      for (let i = bestStart; i < bestStart + file.size; i++) {
        disk[i] = file.id;
      }
      allocations.push({
        ...file,
        allocated: true,
        startBlock: bestStart,
        endBlock: bestStart + file.size - 1,
        blocks: Array.from({ length: file.size }, (_, i) => bestStart + i),
        accessCost: 1, // Single seek
      });
    } else {
      failedAllocations++;
      allocations.push({
        ...file,
        allocated: false,
        startBlock: -1,
        endBlock: -1,
        blocks: [],
        accessCost: 0,
      });
    }
  }

  // Calculate external fragmentation (free blocks between allocated blocks)
  let freeHoles = 0;
  let inHole = false;
  for (let i = 0; i < diskSize; i++) {
    if (disk[i] === null) {
      if (!inHole) {
        freeHoles++;
        inHole = true;
      }
    } else {
      inHole = false;
    }
  }
  externalFragmentation = Math.max(0, freeHoles - 1); // Holes between allocated regions

  const usedBlocks = disk.filter((b) => b !== null).length;
  const totalFreeBlocks = diskSize - usedBlocks;

  return {
    allocations,
    disk: disk.map((b) => (b === null ? 0 : b)),
    metrics: {
      allocatedFiles: allocations.filter((a) => a.allocated).length,
      failedAllocations,
      usedBlocks,
      freeBlocks: totalFreeBlocks,
      diskUtilization: ((usedBlocks / diskSize) * 100).toFixed(2),
      externalFragmentation: freeHoles,
      avgAccessCost: (
        allocations.filter((a) => a.allocated).reduce((s, a) => s + a.accessCost, 0) /
        Math.max(allocations.filter((a) => a.allocated).length, 1)
      ).toFixed(2),
      method: 'Contigua',
    },
  };
}

/**
 * Asignación Enlazada
 * Cada bloque del archivo contiene un puntero al siguiente bloque.
 */
export function linkedAllocation(files, diskSize = 512) {
  const disk = new Array(diskSize).fill(null);
  const allocations = [];
  let failedAllocations = 0;

  for (const file of files) {
    const freeBlocks = [];
    for (let i = 0; i < diskSize; i++) {
      if (disk[i] === null) freeBlocks.push(i);
      if (freeBlocks.length >= file.size) break;
    }

    if (freeBlocks.length >= file.size) {
      // Allocate randomly from free blocks to simulate scattered allocation
      const selectedBlocks = freeBlocks.slice(0, file.size);
      for (const block of selectedBlocks) {
        disk[block] = file.id;
      }

      // Access cost = number of blocks (must traverse linked list)
      allocations.push({
        ...file,
        allocated: true,
        startBlock: selectedBlocks[0],
        blocks: selectedBlocks,
        accessCost: selectedBlocks.length, // Must traverse each block
      });
    } else {
      failedAllocations++;
      allocations.push({
        ...file,
        allocated: false,
        startBlock: -1,
        blocks: [],
        accessCost: 0,
      });
    }
  }

  const usedBlocks = disk.filter((b) => b !== null).length;

  return {
    allocations,
    disk: disk.map((b) => (b === null ? 0 : b)),
    metrics: {
      allocatedFiles: allocations.filter((a) => a.allocated).length,
      failedAllocations,
      usedBlocks,
      freeBlocks: diskSize - usedBlocks,
      diskUtilization: ((usedBlocks / diskSize) * 100).toFixed(2),
      externalFragmentation: 0, // No external fragmentation
      avgAccessCost: (
        allocations.filter((a) => a.allocated).reduce((s, a) => s + a.accessCost, 0) /
        Math.max(allocations.filter((a) => a.allocated).length, 1)
      ).toFixed(2),
      method: 'Enlazada',
    },
  };
}

/**
 * Asignación Indexada
 * Cada archivo tiene un bloque índice que apunta a todos sus bloques de datos.
 */
export function indexedAllocation(files, diskSize = 512) {
  const disk = new Array(diskSize).fill(null);
  const allocations = [];
  let failedAllocations = 0;

  for (const file of files) {
    // Need file.size + 1 blocks (1 for index block)
    const totalNeeded = file.size + 1;
    const freeBlocks = [];

    for (let i = 0; i < diskSize; i++) {
      if (disk[i] === null) freeBlocks.push(i);
      if (freeBlocks.length >= totalNeeded) break;
    }

    if (freeBlocks.length >= totalNeeded) {
      const indexBlock = freeBlocks[0];
      const dataBlocks = freeBlocks.slice(1, totalNeeded);

      disk[indexBlock] = file.id;
      for (const block of dataBlocks) {
        disk[block] = file.id;
      }

      // Access cost = 2 (read index block + read data block)
      allocations.push({
        ...file,
        allocated: true,
        indexBlock,
        blocks: dataBlocks,
        allBlocks: [indexBlock, ...dataBlocks],
        accessCost: 2, // Index lookup + data access
      });
    } else {
      failedAllocations++;
      allocations.push({
        ...file,
        allocated: false,
        indexBlock: -1,
        blocks: [],
        allBlocks: [],
        accessCost: 0,
      });
    }
  }

  const usedBlocks = disk.filter((b) => b !== null).length;

  return {
    allocations,
    disk: disk.map((b) => (b === null ? 0 : b)),
    metrics: {
      allocatedFiles: allocations.filter((a) => a.allocated).length,
      failedAllocations,
      usedBlocks,
      freeBlocks: diskSize - usedBlocks,
      diskUtilization: ((usedBlocks / diskSize) * 100).toFixed(2),
      externalFragmentation: 0,
      avgAccessCost: (
        allocations.filter((a) => a.allocated).reduce((s, a) => s + a.accessCost, 0) /
        Math.max(allocations.filter((a) => a.allocated).length, 1)
      ).toFixed(2),
      method: 'Indexada',
    },
  };
}
