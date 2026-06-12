export enum CellType {
  EMPTY = 'empty',
  TREASURE = 'treasure',
  TRAP = 'trap',
  START = 'start',
}

export interface Cell {
  type: CellType;
  revealed: boolean;
  collected?: boolean;
}

export interface Position {
  x: number;
  y: number;
}

export type GameMap = Cell[][];

export interface GameState {
  map: GameMap;
  playerPos: Position;
  steps: number;
  collectedCount: number;
  totalTreasures: number;
  isGameOver: boolean;
  isVictory: boolean;
  score: number;
}

export interface SaveData {
  gameState: GameState;
  savedAt: number;
  version: string;
}

export enum EditorTool {
  EMPTY = 'empty',
  TREASURE = 'treasure',
  TRAP = 'trap',
  START = 'start',
}

export const GRID_SIZE = 10;
export const SAVE_VERSION = '1.0.0';
export const STORAGE_KEY_SAVE = 'dungeon_explorer_save';
export const STORAGE_KEY_CUSTOM_MAP = 'dungeon_explorer_custom_map';

export type Direction = 'up' | 'down' | 'left' | 'right';
