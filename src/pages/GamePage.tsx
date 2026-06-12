import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameBoard } from '@/components/GameBoard';
import { StatusBar } from '@/components/StatusBar';
import { ControlPanel } from '@/components/ControlPanel';
import { GameOverModal } from '@/components/GameOverModal';
import { useGameStore } from '@/store/useGameStore';
import { keyToDirection } from '@/utils/gameLogic';
import { hasSavedGame } from '@/utils/storage';
import type { Direction } from '@/types/game';

export const GamePage: React.FC = () => {
  const navigate = useNavigate();
  const { state, lastEvent, startNewGame, move, saveCurrentGame, loadSavedGame, hasSave, resetEvent } = useGameStore();
  const [showShake, setShowShake] = useState(false);
  const [hasLocalSave, setHasLocalSave] = useState(false);
  const [showLoadPrompt, setShowLoadPrompt] = useState(false);

  useEffect(() => {
    const saved = hasSavedGame();
    setHasLocalSave(saved);
    if (!state) {
      if (saved) {
        setShowLoadPrompt(true);
      } else {
        startNewGame();
      }
    }
  }, [state, startNewGame]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!state || state.isGameOver || state.isVictory) return;
      const direction = keyToDirection(e.key);
      if (direction) {
        e.preventDefault();
        move(direction);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state, move]);

  useEffect(() => {
    if (lastEvent === 'trap') {
      setShowShake(true);
      const timer = setTimeout(() => {
        setShowShake(false);
      }, 500);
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
    startNewGame();
  }, [startNewGame]);

  const handleOpenEditor = useCallback(() => {
    navigate('/editor');
  }, [navigate]);

  const handleLoadSave = useCallback(() => {
    const success = loadSavedGame();
    setHasLocalSave(success);
    setShowLoadPrompt(false);
  }, [loadSavedGame]);

  const handleStartNew = useCallback(() => {
    startNewGame();
    setShowLoadPrompt(false);
  }, [startNewGame]);

  if (!state) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-2xl text-slate-400 animate-pulse">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-stone-950 py-8 px-4">
      <div className="max-w-2xl mx-auto flex flex-col gap-6 items-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-wider mb-2 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            🏰 地牢探险者
          </h1>
          <p className="text-slate-400 text-sm">
            使用 <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300">W</kbd>
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300 ml-1">A</kbd>
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300 ml-1">S</kbd>
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-cyan-300 ml-1">D</kbd>
            {' '}或方向键移动，收集💎避开⚠️
          </p>
        </div>

        <StatusBar
          collectedCount={state.collectedCount}
          totalTreasures={state.totalTreasures}
          steps={state.steps}
          score={state.score}
        />

        <div className="relative">
          <GameBoard
            map={state.map}
            playerPos={state.playerPos}
            shake={showShake}
          />
          {lastEvent === 'treasure' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-5xl animate-bounce">✨</span>
            </div>
          )}
        </div>

        <ControlPanel
          onNewGame={handleNewGame}
          onSave={() => {
            const ok = saveCurrentGame();
            if (ok) setHasLocalSave(true);
            return ok;
          }}
          onLoad={() => {
            const ok = loadSavedGame();
            setHasLocalSave(ok || hasSavedGame());
            return ok;
          }}
          onOpenEditor={handleOpenEditor}
          onMove={handleMove}
          hasSave={hasLocalSave || hasSavedGame()}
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

        {showLoadPrompt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-sm mx-4 p-6 bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-2xl animate-scale-in">
              <h3 className="text-xl font-bold text-amber-300 mb-3 text-center">📂 发现存档</h3>
              <p className="text-slate-300 text-center mb-5">检测到上次游戏的存档，是否继续？</p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleLoadSave}
                  className="w-full py-3 bg-amber-700 hover:bg-amber-600 border-2 border-amber-500 rounded-lg text-white font-semibold transition-all active:scale-95"
                >
                  继续上次游戏
                </button>
                <button
                  onClick={handleStartNew}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 rounded-lg text-slate-200 font-semibold transition-all active:scale-95"
                >
                  开始新游戏
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
