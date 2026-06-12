import { CellType, type Cell, type GameMap, type Position, GRID_SIZE } from '@/types/game';

const createEmptyMap = (): GameMap => {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({
      type: CellType.EMPTY,
      revealed: false,
    }))
  );
};

const getRandomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const getAllEmptyPositions = (map: GameMap): Position[] => {
  const positions: Position[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (map[y][x].type === CellType.EMPTY) {
        positions.push({ x, y });
      }
    }
  }
  return positions;
};

const shuffle = <T>(arr: T[]): T[] => {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export const bfsValidate = (
  map: GameMap,
  start: Position,
  treasures: Position[]
): boolean => {
  if (treasures.length === 0) return true;

  const visited: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(false)
  );

  const queue: Position[] = [start];
  visited[start.y][start.x] = true;

  const directions = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ];

  const treasureSet = new Set(treasures.map((t) => `${t.x},${t.y}`));
  let foundTreasures = 0;

  while (queue.length > 0) {
    const current = queue.shift()!;
    const key = `${current.x},${current.y}`;
    if (treasureSet.has(key)) {
      foundTreasures++;
      if (foundTreasures === treasures.length) {
        return true;
      }
    }

    for (const { dx, dy } of directions) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (
        nx >= 0 &&
        nx < GRID_SIZE &&
        ny >= 0 &&
        ny < GRID_SIZE &&
        !visited[ny][nx] &&
        map[ny][nx].type !== CellType.TRAP
      ) {
        visited[ny][nx] = true;
        queue.push({ x: nx, y: ny });
      }
    }
  }

  return false;
};

export const generateMap = (): { map: GameMap; startPos: Position } => {
  const treasureCount = getRandomInt(5, 8);
  const trapCount = getRandomInt(8, 12);
  const maxAttempts = 100;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const map = createEmptyMap();

    const startX = getRandomInt(0, 2);
    const startY = getRandomInt(0, 2);
    map[startY][startX].type = CellType.START;
    const startPos: Position = { x: startX, y: startY };

    let emptyPositions = getAllEmptyPositions(map);
    if (emptyPositions.length < treasureCount + trapCount) continue;

    emptyPositions = shuffle(emptyPositions);

    const treasures: Position[] = [];
    let idx = 0;
    for (let i = 0; i < treasureCount && idx < emptyPositions.length; i++, idx++) {
      const pos = emptyPositions[idx];
      map[pos.y][pos.x].type = CellType.TREASURE;
      treasures.push(pos);
    }

    for (let trapAttempt = 0; trapAttempt < maxAttempts; trapAttempt++) {
      const trapMap = JSON.parse(JSON.stringify(map)) as GameMap;
      let trapIdx = idx;
      let placedTraps = 0;
      while (placedTraps < trapCount && trapIdx < emptyPositions.length) {
        const pos = emptyPositions[trapIdx];
        trapMap[pos.y][pos.x].type = CellType.TRAP;
        placedTraps++;
        trapIdx++;
      }

      if (bfsValidate(trapMap, startPos, treasures)) {
        revealArea(trapMap, startPos, 1);
        return { map: trapMap, startPos };
      }
    }
  }

  const fallbackMap = createEmptyMap();
  fallbackMap[0][0].type = CellType.START;
  const fallbackTreasures: Position[] = [];
  for (let i = 0; i < 5; i++) {
    const x = (i * 2 + 2) % GRID_SIZE;
    const y = Math.floor(i / 3) + 1;
    fallbackMap[y][x].type = CellType.TREASURE;
    fallbackTreasures.push({ x, y });
  }
  revealArea(fallbackMap, { x: 0, y: 0 }, 1);
  return { map: fallbackMap, startPos: { x: 0, y: 0 } };
};

export const revealArea = (map: GameMap, center: Position, radius: number): void => {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const nx = center.x + dx;
      const ny = center.y + dy;
      if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
        map[ny][nx].revealed = true;
      }
    }
  }
};

export const countTreasures = (map: GameMap): number => {
  let count = 0;
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (map[y][x].type === CellType.TREASURE) count++;
    }
  }
  return count;
};

export const findStartPosition = (map: GameMap): Position => {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (map[y][x].type === CellType.START) return { x, y };
    }
  }
  return { x: 0, y: 0 };
};

export const getTreasurePositions = (map: GameMap): Position[] => {
  const positions: Position[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (map[y][x].type === CellType.TREASURE && !map[y][x].collected) {
        positions.push({ x, y });
      }
    }
  }
  return positions;
};

export const cloneMap = (map: GameMap): GameMap => {
  return map.map((row) => row.map((cell) => ({ ...cell })));
};

export const createEmptyEditorMap = (): GameMap => {
  return createEmptyMap();
};
