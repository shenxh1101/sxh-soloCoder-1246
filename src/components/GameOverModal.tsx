import React from 'react';
import { Trophy, Skull, Gem, Footprints, RefreshCw, X } from 'lucide-react';

interface GameOverModalProps {
  isVictory: boolean;
  score: number;
  collectedCount: number;
  totalTreasures: number;
  steps: number;
  onRestart: () => void;
  onClose?: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isVictory,
  score,
  collectedCount,
  totalTreasures,
  steps,
  onRestart,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div
        className={`relative w-full max-w-md mx-4 p-8 rounded-2xl border-4 shadow-2xl animate-scale-in ${
          isVictory
            ? 'bg-gradient-to-br from-emerald-950 to-teal-900 border-emerald-500'
            : 'bg-gradient-to-br from-red-950 to-slate-900 border-red-600'
        }`}
      >
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        )}

        <div className="text-center">
          <div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${
              isVictory
                ? 'bg-emerald-800/60 border-4 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.5)]'
                : 'bg-red-900/60 border-4 border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.5)]'
            }`}
          >
            {isVictory ? (
              <Trophy className="w-12 h-12 text-yellow-300" />
            ) : (
              <Skull className="w-12 h-12 text-red-300" />
            )}
          </div>

          <h2
            className={`text-4xl font-bold mb-2 tracking-wider ${
              isVictory ? 'text-emerald-300' : 'text-red-300'
            }`}
          >
            {isVictory ? '🏆 胜利！' : '💀 游戏结束'}
          </h2>

          <p className="text-slate-300 mb-6">
            {isVictory
              ? '恭喜你收集了所有宝藏！'
              : '你踩到了陷阱...再接再厉！'}
          </p>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-3 bg-black/30 rounded-lg border border-slate-700">
              <Gem className="w-6 h-6 mx-auto mb-1 text-yellow-400" />
              <div className="text-xs text-slate-400">宝藏</div>
              <div className="text-xl font-bold text-white">
                {collectedCount}/{totalTreasures}
              </div>
            </div>
            <div className="p-3 bg-black/30 rounded-lg border border-slate-700">
              <Footprints className="w-6 h-6 mx-auto mb-1 text-cyan-400" />
              <div className="text-xs text-slate-400">步数</div>
              <div className="text-xl font-bold text-white">{steps}</div>
            </div>
            <div className="p-3 bg-black/30 rounded-lg border border-slate-700">
              <Trophy className="w-6 h-6 mx-auto mb-1 text-emerald-400" />
              <div className="text-xs text-slate-400">得分</div>
              <div className="text-xl font-bold text-white">{score}</div>
            </div>
          </div>

          <button
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-700 hover:bg-emerald-600 border-2 border-emerald-500 rounded-xl text-white font-bold text-lg transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] active:scale-95"
          >
            <RefreshCw size={22} />
            再来一局
          </button>
        </div>
      </div>
    </div>
  );
};
