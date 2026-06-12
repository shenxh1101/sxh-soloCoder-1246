import { create } from 'zustand';
import type { Direction, GameMap, GameState, Position, CustomMapData } from '@/types/game';
import { generateMap, bfsValidate, getTreasurePositions } from '@/utils/mapGenerator';
import { createInitialStateFromMap, movePlayer } from '@/utils/gameLogic';
import {
  clearSavedGame,
  loadGame,
  saveGame,
  addLeaderboardEntry,
  getCustomMap,
} from '@/utils/storage';

interface GameStore {
  state: GameState | null;
  lastEvent: 'treasure' | 'trap' | 'win' | null;
  initialized: boolean;
  pendingSavedState: GameState | null;
  initAndCheckSave: () => void;
  startRandomGame: () => void;
  startCustomGame: (mapId: string) => CustomMapData | null;
  startCustomGameRaw: (map: GameMap, startPos: Position, mapId?: string, mapName?: string) => void;
  continueSavedGame: () => boolean;
  discardSaveAndStart: () => void;
  loadSavedGame: () => boolean;
  move: (direction: Direction) => void;
  saveCurrentGame: () => boolean;
  hasSave: () => boolean;
  clearSave: () => void;
  resetEvent: () => void;
  recordGameEnd: (state: GameState) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  lastEvent: null,
  initialized: false,
  pendingSavedState: null,

  initAndCheckSave: () => {
    if (get().initialized) return;
    const saved = loadGame();
    set({ initialized: true, pendingSavedState: saved });
  },

  startRandomGame: () => {
    const { map, startPos } = generateMap();
    const initialState = createInitialStateFromMap(map, startPos);
    const withMeta: GameState = {
      ...initialState,
      mapSource: 'random',
      mapName: '随机地牢',
    };
    set({ state: withMeta, lastEvent: null, pendingSavedState: null });
  },

  startCustomGame: (mapId: string): CustomMapData | null => {
    const mapData = getCustomMap(mapId);
    if (!mapData) return null;
    const cleanMap = mapData.map.map((row) =>
      row.map((cell) => ({ ...cell, revealed: false, collected: false }))
    );
    const initialState = createInitialStateFromMap(cleanMap, mapData.startPos);
    const withMeta: GameState = {
      ...initialState,
      mapSource: 'custom',
      mapId: mapData.id,
      mapName: mapData.name,
    };
    set({ state: withMeta, lastEvent: null, pendingSavedState: null });
    return mapData;
  },

  startCustomGameRaw: (map, startPos, mapId, mapName) => {
    const cleanMap = map.map((row) =>
      row.map((cell) => ({ ...cell, revealed: false, collected: false }))
    );
    const initialState = createInitialStateFromMap(cleanMap, startPos);
    const withMeta: GameState = {
      ...initialState,
      mapSource: 'custom',
      mapId,
      mapName: mapName ?? '临时地图',
    };
    set({ state: withMeta, lastEvent: null, pendingSavedState: null });
  },

  continueSavedGame: () => {
    const { pendingSavedState } = get();
    const saved = pendingSavedState ?? loadGame();
    if (saved) {
      set({ state: saved, lastEvent: null, pendingSavedState: null });
      return true;
    }
    return false;
  },

  discardSaveAndStart: () => {
    clearSavedGame();
    get().startRandomGame();
  },

  loadSavedGame: () => {
    const saved = loadGame();
    if (saved) {
      set({ state: saved, lastEvent: null, pendingSavedState: null });
      return true;
    }
    return false;
  },

  move: (direction: Direction) => {
    const { state } = get();
    if (!state || state.isGameOver || state.isVictory) return;
    const result = movePlayer(state, direction);
    let event: 'treasure' | 'trap' | 'win' | null = null;
    if (result.hitTrap) event = 'trap';
    else if (result.won) event = 'win';
    else if (result.collectedTreasure) event = 'treasure';

    set({ state: result.newState, lastEvent: event });

    if (result.hitTrap || result.won) {
      get().recordGameEnd(result.newState);
    }
  },

  recordGameEnd: (state) => {
    addLeaderboardEntry({
      mapSource: state.mapSource,
      mapId: state.mapId,
      mapName: state.mapName,
      result: state.isVictory ? 'victory' : 'gameover',
      score: state.score,
      steps: state.steps,
      collectedCount: state.collectedCount,
      totalTreasures: state.totalTreasures,
    });
  },

  saveCurrentGame: () => {
    const { state } = get();
    if (!state) return false;
    return saveGame(state);
  },

  hasSave: () => {
    const { pendingSavedState } = get();
    if (pendingSavedState) return true;
    const savedState = loadGame();
    return savedState !== null;
  },

  clearSave: () => {
    clearSavedGame();
    set({ pendingSavedState: null });
  },

  resetEvent: () => {
    set({ lastEvent: null });
  },
}));

export { bfsValidate, getTreasurePositions };
