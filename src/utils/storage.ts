import type { GameState, SaveData, GameMap } from '@/types/game';
import { SAVE_VERSION, STORAGE_KEY_SAVE, STORAGE_KEY_CUSTOM_MAP } from '@/types/game';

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
    if (saveData.version !== SAVE_VERSION) {
      console.warn('存档版本不兼容，已丢弃');
      localStorage.removeItem(STORAGE_KEY_SAVE);
      return null;
    }
    return saveData.gameState;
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

export const saveCustomMap = (map: GameMap, startPos: { x: number; y: number }): boolean => {
  try {
    const data = { map, startPos, savedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY_CUSTOM_MAP, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('保存自定义地图失败:', e);
    return false;
  }
};

export const loadCustomMap = (): { map: GameMap; startPos: { x: number; y: number } } | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_MAP);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('读取自定义地图失败:', e);
    return null;
  }
};
