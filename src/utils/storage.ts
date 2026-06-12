import type {
  GameState,
  SaveData,
  GameMap,
  CustomMapData,
  LeaderboardEntry,
  Position,
  LeaderboardResult,
  MapSource,
} from '@/types/game';
import {
  SAVE_VERSION,
  STORAGE_KEY_SAVE,
  STORAGE_KEY_CUSTOM_MAPS,
  STORAGE_KEY_LEADERBOARD,
  STORAGE_KEY_ACTIVE_EDITOR_ID,
  DEFAULT_MAP_NAMES,
} from '@/types/game';
import { countTreasures } from './mapGenerator';

// ========== 游戏存档 ==========
export const saveGame = (gameState: GameState): boolean => {
  try {
    const saveData: SaveData = {
      gameState,
      savedAt: Date.now(),
      version: SAVE_VERSION,
    };
    localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(saveData));
    return true;
  } catch (e) {
    console.error('保存游戏失败:', e);
    return false;
  }
};

export const loadGame = (): GameState | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVE);
    if (!raw) return null;
    const saveData: SaveData = JSON.parse(raw);
    if (!saveData.version || saveData.version !== SAVE_VERSION) {
      console.warn('存档版本不兼容，已丢弃');
      localStorage.removeItem(STORAGE_KEY_SAVE);
      return null;
    }
    const state = saveData.gameState;
    if (!state.mapSource) state.mapSource = 'random';
    if (!state.mapName) state.mapName = '随机地牢';
    return state;
  } catch (e) {
    console.error('读取存档失败:', e);
    return null;
  }
};

export const hasSavedGame = (): boolean => {
  return localStorage.getItem(STORAGE_KEY_SAVE) !== null;
};

export const clearSavedGame = (): void => {
  localStorage.removeItem(STORAGE_KEY_SAVE);
};

// ========== 自定义地图（多张） ==========
const genId = (): string =>
  `map_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export const listCustomMaps = (): CustomMapData[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_MAPS);
    if (!raw) return [];
    const list = JSON.parse(raw) as CustomMapData[];
    return Array.isArray(list)
      ? list.sort((a, b) => b.updatedAt - a.updatedAt)
      : [];
  } catch (e) {
    console.error('读取地图列表失败:', e);
    return [];
  }
};

export const getCustomMap = (id: string): CustomMapData | null => {
  return listCustomMaps().find((m) => m.id === id) ?? null;
};

const persistMaps = (maps: CustomMapData[]): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY_CUSTOM_MAPS, JSON.stringify(maps));
    return true;
  } catch (e) {
    console.error('写入地图列表失败:', e);
    return false;
  }
};

const countTraps = (map: GameMap): number => {
  let c = 0;
  for (const row of map) for (const cell of row) if (cell.type === 'trap') c++;
  return c;
};

const pickAvailableName = (baseNames: string[], existing: CustomMapData[]): string => {
  const used = new Set(existing.map((m) => m.name));
  for (const name of baseNames) {
    if (!used.has(name)) return name;
  }
  let i = 2;
  while (used.has(`自定义地图 ${i}`)) i++;
  return `自定义地图 ${i}`;
};

export const createCustomMap = (
  map: GameMap,
  startPos: Position,
  name?: string
): CustomMapData | null => {
  try {
    const maps = listCustomMaps();
    const id = genId();
    const finalName =
      name && name.trim()
        ? name.trim()
        : pickAvailableName(DEFAULT_MAP_NAMES, maps);
    const now = Date.now();
    const data: CustomMapData = {
      id,
      name: finalName,
      map,
      startPos,
      createdAt: now,
      updatedAt: now,
      treasureCount: countTreasures(map),
      trapCount: countTraps(map),
    };
    maps.push(data);
    if (!persistMaps(maps)) return null;
    return data;
  } catch (e) {
    console.error('创建地图失败:', e);
    return null;
  }
};

export const updateCustomMap = (
  id: string,
  patch: Partial<Pick<CustomMapData, 'map' | 'startPos' | 'name'>>
): CustomMapData | null => {
  try {
    const maps = listCustomMaps();
    const idx = maps.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    const old = maps[idx];
    const merged: CustomMapData = {
      ...old,
      ...patch,
      updatedAt: Date.now(),
      treasureCount: patch.map ? countTreasures(patch.map) : old.treasureCount,
      trapCount: patch.map ? countTraps(patch.map) : old.trapCount,
    };
    maps[idx] = merged;
    if (!persistMaps(maps)) return null;
    return merged;
  } catch (e) {
    console.error('更新地图失败:', e);
    return null;
  }
};

export const deleteCustomMap = (id: string): boolean => {
  try {
    const maps = listCustomMaps().filter((m) => m.id !== id);
    return persistMaps(maps);
  } catch (e) {
    console.error('删除地图失败:', e);
    return false;
  }
};

export const duplicateCustomMap = (id: string): CustomMapData | null => {
  const src = getCustomMap(id);
  if (!src) return null;
  const maps = listCustomMaps();
  const newName = `${src.name} (副本)`;
  return createCustomMap(
    JSON.parse(JSON.stringify(src.map)),
    src.startPos,
    maps.some((m) => m.name === newName) ? `${newName}_${Date.now().toString(36)}` : newName
  );
};

// ========== 编辑器上下文 ==========
export const getActiveEditorMapId = (): string | null => {
  return localStorage.getItem(STORAGE_KEY_ACTIVE_EDITOR_ID);
};

export const setActiveEditorMapId = (id: string | null): void => {
  if (id === null) {
    localStorage.removeItem(STORAGE_KEY_ACTIVE_EDITOR_ID);
  } else {
    localStorage.setItem(STORAGE_KEY_ACTIVE_EDITOR_ID, id);
  }
};

// ========== 排行榜 ==========
const MAX_LEADERBOARD = 200;
const genLeaderId = (): string =>
  `lb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export const listLeaderboard = (): LeaderboardEntry[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LEADERBOARD);
    if (!raw) return [];
    const list = JSON.parse(raw) as LeaderboardEntry[];
    return Array.isArray(list)
      ? list.sort((a, b) => b.timestamp - a.timestamp)
      : [];
  } catch (e) {
    console.error('读取排行榜失败:', e);
    return [];
  }
};

export const addLeaderboardEntry = (params: {
  mapSource: MapSource;
  mapId?: string;
  mapName: string;
  result: LeaderboardResult;
  score: number;
  steps: number;
  collectedCount: number;
  totalTreasures: number;
}): LeaderboardEntry | null => {
  try {
    const list = listLeaderboard();
    const entry: LeaderboardEntry = {
      id: genLeaderId(),
      timestamp: Date.now(),
      ...params,
    };
    list.unshift(entry);
    const trimmed = list.slice(0, MAX_LEADERBOARD);
    localStorage.setItem(STORAGE_KEY_LEADERBOARD, JSON.stringify(trimmed));
    return entry;
  } catch (e) {
    console.error('写入排行榜失败:', e);
    return null;
  }
};

export const clearLeaderboard = (): void => {
  localStorage.removeItem(STORAGE_KEY_LEADERBOARD);
};

// ========== 编辑器临时地图（未保存时防止丢失） ==========
const STORAGE_KEY_EDITOR_TEMP = 'dungeon_explorer_editor_temp';

export const saveEditorTempMap = (
  map: GameMap,
  startPos: Position,
  name?: string
): boolean => {
  try {
    const raw = JSON.stringify({ map, startPos, name, savedAt: Date.now() });
    localStorage.setItem(STORAGE_KEY_EDITOR_TEMP, raw);
    return true;
  } catch {
    return false;
  }
};

export const loadEditorTempMap = (): {
  map: GameMap;
  startPos: Position;
  name?: string;
} | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EDITOR_TEMP);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.map || !parsed.startPos) return null;
    return parsed;
  } catch {
    return null;
  }
};

// ========== 兼容旧版单张地图 ==========
export const migrateLegacySingleMap = (): CustomMapData | null => {
  const LEGACY_KEY = 'dungeon_explorer_custom_map';
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.map || !parsed.startPos) return null;
    const maps = listCustomMaps();
    if (maps.length > 0) {
      localStorage.removeItem(LEGACY_KEY);
      return null;
    }
    const created = createCustomMap(parsed.map, parsed.startPos, '迁移的地图');
    localStorage.removeItem(LEGACY_KEY);
    return created;
  } catch {
    return null;
  }
};
