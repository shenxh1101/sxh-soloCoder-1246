import { create } from 'zustand';
import type { Direction, GameMap, GameState, Position } from '@/types/game';
import { generateMap } from '@/utils/mapGenerator';
import { createInitialStateFromMap, movePlayer } from '@/utils/gameLogic';
import { clearSavedGame, loadGame, saveGame } from '@/utils/storage';

interface GameStore {
  state: GameState | null;
  lastEvent: 'treasure' | 'trap' | 'win' | null;
  isLoading: boolean;
  startNewGame: () => void;
  startFromCustomMap: (map: GameMap, startPos: Position) => void;
  move: (direction: Direction) => void;
  saveCurrentGame: () => boolean;
  loadSavedGame: () => boolean;
  hasSave: () => boolean;
  clearSave: () => void;
  resetEvent: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  lastEvent: null,
  isLoading: false,

  startNewGame: () => {
    const { map, startPos } = generateMap();
    const initialState = createInitialStateFromMap(map, startPos);
    set({ state: initialState, lastEvent: null });
  },

  startFromCustomMap: (map: GameMap, startPos: Position) => {
    const initialState = createInitialStateFromMap(map, startPos);
    set({ state: initialState, lastEvent: null });
  },

  move: (direction: Direction) => {
    const { state } = get();
    if (!state) return;
    const result = movePlayer(state, direction);
    if (result.hitTrap) {
      set({ state: result.newState, lastEvent: 'trap' });
    } else if (result.won) {
      set({ state: result.newState, lastEvent: 'win' });
    } else if (result.collectedTreasure) {
      set({ state: result.newState, lastEvent: 'treasure' });
    } else {
      set({ state: result.newState });
    }
  },

  saveCurrentGame: () => {
    const { state } = get();
    if (!state) return false;
    return saveGame(state);
  },

  loadSavedGame: () => {
    const savedState = loadGame();
    if (savedState) {
      set({ state: savedState, lastEvent: null });
      return true;
    }
    return false;
  },

  hasSave: () => {
    const savedState = loadGame();
    return savedState !== null;
  },

  clearSave: () => {
    clearSavedGame();
  },

  resetEvent: () => {
    set({ lastEvent: null });
  },
}));
