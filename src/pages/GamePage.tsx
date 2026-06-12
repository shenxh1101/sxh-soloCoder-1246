import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Map as MapIcon } from 'lucide-react';
import { GameBoard } from '@/components/GameBoard';
import { StatusBar } from '@/components/StatusBar';
import { ControlPanel } from '@/components/ControlPanel';
import { GameOverModal } from '@/components/GameOverModal';
import { LevelSelectModal } from '@/components/LevelSelectModal';
import { LeaderboardModal } from '@/components/LeaderboardModal';
import { useGameStore } from '@/store/useGameStore';
import { keyToDirection } from '@/utils/gameLogic';
import type { Direction } from '@/types/game';

export const GamePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    lastEvent,
    initialized,
    pendingSavedState,
    initAndCheckSave,
    startRandomGame,
    startCustomGame,
    continueSavedGame,
    discardSaveAndStart,
    move,
    saveCurrentGame,
    loadSavedGame,
    hasSave,
    resetEvent,
  } = useGameStore();

  const [showShake, setShowShake] = useState(false);
  const [hasLocalSave, setHasLocalSave] = useState(false);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const initializedRef = useRef(false);
  if (!initializedRef.current) {
    initializedRef.current = true;
    initAndCheckSave();
  }

  useEffect(() => {
    if (!initialized) return;

    if (state !== null) {
      setShowSavePrompt(false);
      return;
    }

    if (pendingSavedState) {
      setShowSavePrompt(true);
      setHasLocalSave(true);
    } else {
      startRandomGame();
    }
  }, [initialized, state, pendingSavedState, startRandomGame]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!state || state.isGameOver || state.isVictory) return;
      if (showSavePrompt || showLevelSelect || showLeaderboard) return;
      const direction = keyToDirection(e.key);
      if (direction) {
        e.preventDefault();
        move(direction);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state, move, showSavePrompt, showLevelSelect, showLeaderboard]);

  useEffect(() => {
    if (lastEvent === 'trap') {
      setShowShake(true);
      const timer = setTimeout(() => setShowShake(false), 500);
      return () => clearTimeout(timer);
    }
  }, [lastEvent]);

  useEffect(() => {
    if (lastEvent === 'treasure') {
      const timer = setTimeout(() => resetEvent(), 800);
      return () => clearTimeout(timer);
    }
  }, [lastEvent, resetEvent]);

  const handleMove = useCallback(
    (direction: Direction) => {
      move(direction);
    },
    [move]
  );

  const handleNewGame = useCallback(() => {
    startRandomGame();
  }, [startRandomGame]);

  const handleContinueSave = useCallback(() => {
    const ok = continueSavedGame();
    if (!ok) startRandomGame();
  }, [continueSavedGame, startRandomGame]);

  const handleDiscardAndNew = useCallback(() => {
    discardSaveAndStart();
  }, [discardSaveAndStart]);

  const handleLoadSave = useCallback(() => {
    const ok = loadSavedGame();
    const stillHas = ok || hasSave();
    setHasLocalSave(stillHas);
    return ok;
  }, [loadSavedGame, hasSave]);

  const handleSave = useCallback(() => {
    const ok = saveCurrentGame();
    if (ok) setHasLocalSave(true);
    return ok;
  }, [saveCurrentGame]);

  const handleSelectLevel = useCallback(
    (mapId: string) => {
      startCustomGame(mapId);
    },
    [startCustomGame]
  );

  const handleOpenEditor = useCallback(() => {
    navigate('/editor');
  }, [navigate]);

  if (!initialized || state === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-stone-950 flex flex-col items-center justify-center py-8 px-4">
        <h1 className="text-3xl font-bold tracking-wider mb-4 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
          🏰 地牢探险者
        </h1>
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-4 h-4 border-2 border-amber-400/70 border-t-transparent rounded-full animate-spin" />
          <span>正在准备地牢...</span>
        </div>
        {showSavePrompt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-sm mx-4 p-6 bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-2xl animate-scale-in">
              <h3 className="text-xl font-bold text-amber-300 mb-3 text-center">📂 发现存档</h3>
              <p className="text-slate-300 text-center mb-5">
                检测到上次游戏的存档，地图、位置、步数、迷雾都会完整恢复
              </p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleContinueSave}
                  className="w-full py-3 bg-amber-700 hover:bg-amber-600 border-2 border-amber-500 rounded-lg text-white font-semibold transition-all active:scale-95"
                >
                  继续上次游戏
                </button>
                <button
                  onClick={handleDiscardAndNew}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 rounded-lg text-slate-200 font-semibold transition-all active:scale-95"
                >
                  丢弃存档，开始新游戏
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-stone-950 py-8 px-4">
      <div className="max-w-2xl mx-auto flex flex-col gap-5 items-center">
        <div className="text-center w-full">
          <h1 className="text-4xl font-bold tracking-wider mb-2 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            🏰 地牢探险者
          </h1>
          <p className="text-slate-400 text-sm mb-2">
            使用{' '}
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300">W</kbd>
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300 ml-1">A</kbd>
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300 ml-1">S</kbd>
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300 ml-1">D</kbd>
            {' '}或方向键移动，收集💎避开⚠️
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/70 border border-slate-700 text-xs">
            <MapIcon size={12} className="text-slate-400" />
            <span className="text-slate-400">当前地图：</span>
            <span
              className={`font-semibold ${
                state.mapSource === 'custom' ? 'text-indigo-300' : 'text-emerald-300'
              }`}
            >
              {state.mapName}
              {state.mapSource === 'random' && (
                <span className="ml-1 text-[10px] text-emerald-500/70">[随机]</span>
              )}
            </span>
          </div>
        </div>

        <StatusBar
          collectedCount={state.collectedCount}
          totalTreasures={state.totalTreasures}
          steps={state.steps}
          score={state.score}
        />

        <div className="relative">
          <GameBoard map={state.map} playerPos={state.playerPos} shake={showShake} />
          {lastEvent === 'treasure' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-5xl animate-bounce">✨</span>
            </div>
          )}
        </div>

        <ControlPanel
          onNewGame={handleNewGame}
          onSelectLevel={() => setShowLevelSelect(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onSave={handleSave}
          onLoad={handleLoadSave}
          onOpenEditor={handleOpenEditor}
          onMove={handleMove}
          hasSave={hasLocalSave || hasSave()}
        />

        {(state.isGameOver || state.isVictory) && (
          <GameOverModal
            isVictory={state.isVictory}
            score={state.score}
            collectedCount={state.collectedCount}
            totalTreasures={state.totalTreasures}
            steps={state.steps}
            onRestart={handleNewGame}
          />
        )}

        {showLevelSelect && (
          <LevelSelectModal
            onClose={() => setShowLevelSelect(false)}
            onSelectRandom={handleNewGame}
            onSelectCustom={handleSelectLevel}
          />
        )}

        {showLeaderboard && (
          <LeaderboardModal onClose={() => setShowLeaderboard(false)} />
        )}
      </div>
    </div>
  );
};
