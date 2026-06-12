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

export type MapSource = 'random' | 'custom';

export interface GameState {
  map: GameMap;
  playerPos: Position;
  steps: number;
  collectedCount: number;
  totalTreasures: number;
  isGameOver: boolean;
  isVictory: boolean;
  score: number;
  mapSource: MapSource;
  mapId?: string;
  mapName: string;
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

export interface CustomMapData {
  id: string;
  name: string;
  map: GameMap;
  startPos: Position;
  createdAt: number;
  updatedAt: number;
  treasureCount: number;
  trapCount: number;
}

export type LeaderboardResult = 'victory' | 'gameover';

export interface LeaderboardEntry {
  id: string;
  mapSource: MapSource;
  mapId?: string;
  mapName: string;
  result: LeaderboardResult;
  score: number;
  steps: number;
  collectedCount: number;
  totalTreasures: number;
  timestamp: number;
}

export const GRID_SIZE = 10;
export const SAVE_VERSION = '1.1.0';
export const STORAGE_KEY_SAVE = 'dungeon_explorer_save';
export const STORAGE_KEY_CUSTOM_MAPS = 'dungeon_explorer_custom_maps';
export const STORAGE_KEY_LEADERBOARD = 'dungeon_explorer_leaderboard';
export const STORAGE_KEY_ACTIVE_EDITOR_ID = 'dungeon_explorer_active_editor_id';

export type Direction = 'up' | 'down' | 'left' | 'right';

export const DEFAULT_MAP_NAMES = [
  '新手地牢',
  '黑暗迷宫',
  '陷阱密室',
  '黄金宝库',
  '古老墓穴',
  '石塔地下',
  '暗影洞窟',
  '龙之巢穴',
];
