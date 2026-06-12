import { CellType, type Direction, type GameMap, type GameState, type Position, GRID_SIZE } from '@/types/game';
import { cloneMap, countTreasures, findStartPosition, getTreasurePositions, revealArea } from './mapGenerator';

export const createInitialStateFromMap = (map: GameMap, startPos?: Position): GameState => {
  const playerStart = startPos ?? findStartPosition(map);
  const newMap = cloneMap(map);
  revealArea(newMap, playerStart, 1);
  const totalTreasures = countTreasures(newMap);

  return {
    map: newMap,
    playerPos: playerStart,
    steps: 0,
    collectedCount: 0,
    totalTreasures,
    isGameOver: false,
    isVictory: false,
    score: 0,
    mapSource: 'random',
    mapName: '随机地牢',
  };
};

export const directionToDelta = (direction: Direction): Position => {
  switch (direction) {
    case 'up':
      return { x: 0, y: -1 };
    case 'down':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
    case 'right':
      return { x: 1, y: 0 };
  }
};

export const isValidPosition = (pos: Position): boolean => {
  return pos.x >= 0 && pos.x < GRID_SIZE && pos.y >= 0 && pos.y < GRID_SIZE;
};

export const calculateScore = (collectedCount: number, steps: number): number => {
  const treasureScore = collectedCount * 100;
  const stepPenalty = Math.floor(steps / 2);
  return Math.max(0, treasureScore - stepPenalty);
};

export interface MoveResult {
  newState: GameState;
  collectedTreasure: boolean;
  hitTrap: boolean;
  won: boolean;
}

export const movePlayer = (state: GameState, direction: Direction): MoveResult => {
  if (state.isGameOver || state.isVictory) {
    return { newState: state, collectedTreasure: false, hitTrap: false, won: false };
  }

  const delta = directionToDelta(direction);
  const newPos: Position = {
    x: state.playerPos.x + delta.x,
    y: state.playerPos.y + delta.y,
  };

  if (!isValidPosition(newPos)) {
    return { newState: state, collectedTreasure: false, hitTrap: false, won: false };
  }

  const newMap = cloneMap(state.map);
  revealArea(newMap, newPos, 1);

  const targetCell = newMap[newPos.y][newPos.x];
  let collectedTreasure = false;
  let hitTrap = false;
  let won = false;
  let collectedCount = state.collectedCount;
  const steps = state.steps + 1;

  if (targetCell.type === CellType.TRAP) {
    hitTrap = true;
    targetCell.revealed = true;
  } else if (targetCell.type === CellType.TREASURE && !targetCell.collected) {
    targetCell.collected = true;
    collectedCount++;
    collectedTreasure = true;
    const remainingTreasures = getTreasurePositions(newMap);
    if (remainingTreasures.length === 0) {
      won = true;
    }
  }

  const score = calculateScore(collectedCount, steps);

  const newState: GameState = {
    map: newMap,
    playerPos: newPos,
    steps,
    collectedCount,
    totalTreasures: state.totalTreasures,
    isGameOver: hitTrap,
    isVictory: won,
    score,
    mapSource: state.mapSource,
    mapId: state.mapId,
    mapName: state.mapName,
  };

  return { newState, collectedTreasure, hitTrap, won };
};

export const keyToDirection = (key: string): Direction | null => {
  const keyLower = key.toLowerCase();
  if (keyLower === 'w' || keyLower === 'arrowup') return 'up';
  if (keyLower === 's' || keyLower === 'arrowdown') return 'down';
  if (keyLower === 'a' || keyLower === 'arrowleft') return 'left';
  if (keyLower === 'd' || keyLower === 'arrowright') return 'right';
  return null;
};
