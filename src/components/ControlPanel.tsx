import React from 'react';
import {
  Save,
  FolderOpen,
  RefreshCw,
  Pencil,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Map as MapIcon,
  Trophy,
} from 'lucide-react';
import type { Direction } from '@/types/game';

interface ControlPanelProps {
  onNewGame: () => void;
  onSelectLevel: () => void;
  onOpenLeaderboard: () => void;
  onSave: () => boolean;
  onLoad: () => boolean;
  onOpenEditor: () => void;
  onMove: (direction: Direction) => void;
  hasSave: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  onNewGame,
  onSelectLevel,
  onOpenLeaderboard,
  onSave,
  onLoad,
  onOpenEditor,
  onMove,
  hasSave,
}) => {
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);

  const showMessage = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(null), 2000);
  };

  const handleSave = () => {
    const success = onSave();
    showMessage(success ? '游戏已保存！' : '保存失败');
  };

  const handleLoad = () => {
    const success = onLoad();
    showMessage(success ? '已加载存档！' : '没有可用存档');
  };

  const DirButton: React.FC<{
    direction: Direction;
    icon: React.ReactNode;
    label: string;
  }> = ({ direction, icon, label }) => (
    <button
      onClick={() => onMove(direction)}
      className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 hover:border-cyan-500 rounded-lg text-slate-300 hover:text-cyan-300 transition-all active:scale-95"
      title={label}
    >
      {icon}
    </button>
  );

  return (
    <div className="flex flex-col gap-4 items-center">
      <div className="flex flex-col items-center gap-2 p-4 bg-slate-900/60 border-2 border-slate-700 rounded-xl">
        <span className="text-xs text-slate-400 uppercase tracking-wider mb-1">方向控制</span>
        <DirButton direction="up" icon={<ArrowUp size={20} />} label="上移 (W)" />
        <div className="flex gap-2">
          <DirButton direction="left" icon={<ArrowLeft size={20} />} label="左移 (A)" />
          <div className="w-12 h-12 flex items-center justify-center text-slate-600 text-xs">WASD</div>
          <DirButton direction="right" icon={<ArrowRight size={20} />} label="右移 (D)" />
        </div>
        <DirButton direction="down" icon={<ArrowDown size={20} />} label="下移 (S)" />
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={onNewGame}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 border-2 border-emerald-600 hover:border-emerald-400 rounded-lg text-emerald-100 font-semibold transition-all hover:shadow-[0_0_12px_rgba(16,185,129,0.3)] active:scale-95"
        >
          <RefreshCw size={18} />
          新游戏
        </button>

        <button
          onClick={onSelectLevel}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-800 hover:bg-indigo-700 border-2 border-indigo-600 hover:border-indigo-400 rounded-lg text-indigo-100 font-semibold transition-all hover:shadow-[0_0_12px_rgba(99,102,241,0.3)] active:scale-95"
        >
          <MapIcon size={18} />
          选择关卡
        </button>

        <button
          onClick={onOpenLeaderboard}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-800 hover:bg-amber-700 border-2 border-amber-600 hover:border-amber-400 rounded-lg text-amber-100 font-semibold transition-all hover:shadow-[0_0_12px_rgba(251,191,36,0.3)] active:scale-95"
        >
          <Trophy size={18} />
          排行榜
        </button>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2.5 bg-cyan-800 hover:bg-cyan-700 border-2 border-cyan-600 hover:border-cyan-400 rounded-lg text-cyan-100 font-semibold transition-all hover:shadow-[0_0_12px_rgba(6,182,212,0.3)] active:scale-95"
        >
          <Save size={18} />
          保存
        </button>

        <button
          onClick={handleLoad}
          disabled={!hasSave}
          className={`flex items-center gap-2 px-4 py-2.5 border-2 rounded-lg font-semibold transition-all active:scale-95 ${
            hasSave
              ? 'bg-rose-800 hover:bg-rose-700 border-rose-600 hover:border-rose-400 text-rose-100 hover:shadow-[0_0_12px_rgba(244,63,94,0.3)]'
              : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          <FolderOpen size={18} />
          读取
        </button>

        <button
          onClick={onOpenEditor}
          className="flex items-center gap-2 px-4 py-2.5 bg-purple-800 hover:bg-purple-700 border-2 border-purple-600 hover:border-purple-400 rounded-lg text-purple-100 font-semibold transition-all hover:shadow-[0_0_12px_rgba(168,85,247,0.3)] active:scale-95"
        >
          <Pencil size={18} />
          编辑器
        </button>
      </div>

      {saveMessage && (
        <div className="px-4 py-2 bg-slate-800 border-2 border-slate-600 rounded-lg text-slate-200 text-sm animate-fade-in">
          {saveMessage}
        </div>
      )}
    </div>
  );
};
