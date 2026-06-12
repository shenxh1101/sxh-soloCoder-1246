import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eraser, Play, Save, Trash2 } from 'lucide-react';
import { EditorGrid } from '@/components/EditorGrid';
import { CellType, EditorTool, GRID_SIZE, type GameMap, type Position } from '@/types/game';
import { bfsValidate, cloneMap, countTreasures, createEmptyEditorMap, findStartPosition } from '@/utils/mapGenerator';
import { loadCustomMap, saveCustomMap } from '@/utils/storage';
import { useGameStore } from '@/store/useGameStore';

const toolConfig = [
  { tool: EditorTool.EMPTY, label: '空地', icon: '⬜', color: 'bg-stone-700 border-stone-500 text-stone-300' },
  { tool: EditorTool.START, label: '起点', icon: '🏁', color: 'bg-cyan-900 border-cyan-600 text-cyan-300' },
  { tool: EditorTool.TREASURE, label: '宝藏', icon: '💎', color: 'bg-yellow-900 border-yellow-600 text-yellow-300' },
  { tool: EditorTool.TRAP, label: '陷阱', icon: '⚠️', color: 'bg-red-900 border-red-600 text-red-300' },
];

export const EditorPage: React.FC = () => {
  const navigate = useNavigate();
  const { startFromCustomMap } = useGameStore();

  const [map, setMap] = useState<GameMap>(() => {
    const saved = loadCustomMap();
    if (saved) return cloneMap(saved.map);
    return createEmptyEditorMap();
  });

  const [selectedTool, setSelectedTool] = useState<EditorTool>(EditorTool.TREASURE);
  const [isEraserMode, setIsEraserMode] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const startPos = useMemo<Position | null>(() => {
    try {
      return findStartPosition(map);
    } catch {
      return null;
    }
  }, [map]);

  const treasureCount = useMemo(() => countTreasures(map), [map]);

  const validationResult = useMemo<boolean | null>(() => {
    if (!startPos) return null;
    if (treasureCount === 0) return null;
    const treasures: Position[] = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (map[y][x].type === CellType.TREASURE) {
          treasures.push({ x, y });
        }
      }
    }
    return bfsValidate(map, startPos, treasures);
  }, [map, startPos, treasureCount]);

  useEffect(() => {
    const saved = loadCustomMap();
    if (saved) {
      setMap(cloneMap(saved.map));
    }
  }, []);

  const handleCellClick = (position: Position) => {
    const newMap = cloneMap(map);
    const cell = newMap[position.y][position.x];

    if (isEraserMode) {
      cell.type = CellType.EMPTY;
      cell.collected = false;
    } else {
      if (selectedTool === EditorTool.START) {
        for (let y = 0; y < GRID_SIZE; y++) {
          for (let x = 0; x < GRID_SIZE; x++) {
            if (newMap[y][x].type === CellType.START) {
              newMap[y][x].type = CellType.EMPTY;
            }
          }
        }
      }
      const selectedToolAsCellType = selectedTool as unknown as CellType;
      if (cell.type === selectedToolAsCellType) {
        cell.type = CellType.EMPTY;
        cell.collected = false;
      } else {
        cell.type = selectedToolAsCellType;
        cell.collected = false;
      }
    }

    setMap(newMap);
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2500);
  };

  const handleClear = () => {
    setMap(createEmptyEditorMap());
    showMessage('地图已清空');
  };

  const handleSave = () => {
    if (!startPos) {
      showMessage('错误：缺少起点！请先放置🏁');
      return;
    }
    if (treasureCount === 0) {
      showMessage('错误：至少放置1个💎宝藏');
      return;
    }
    const success = saveCustomMap(map, startPos);
    showMessage(success ? '地图已保存！' : '保存失败');
  };

  const handleTest = () => {
    if (!startPos) {
      showMessage('错误：缺少起点！请先放置🏁');
      return;
    }
    if (treasureCount === 0) {
      showMessage('错误：至少放置1个💎宝藏');
      return;
    }
    if (validationResult === false) {
      showMessage('警告：路径无效，可能无法收集所有宝藏！');
    }
    saveCustomMap(map, startPos);
    const cleanMap = cloneMap(map);
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        cleanMap[y][x].revealed = false;
        cleanMap[y][x].collected = false;
      }
    }
    startFromCustomMap(cleanMap, startPos);
    navigate('/');
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/30 to-slate-950 py-6 px-4">
      <div className="max-w-3xl mx-auto flex flex-col gap-5 items-center">
        <div className="w-full flex items-center justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 hover:border-slate-500 rounded-lg text-slate-200 font-medium transition-all active:scale-95"
          >
            <ArrowLeft size={18} />
            返回游戏
          </button>
          <h1 className="text-2xl font-bold tracking-wider bg-gradient-to-r from-purple-300 to-fuchsia-400 bg-clip-text text-transparent">
            🛠️ 地图编辑器
          </h1>
          <div className="w-[110px]" />
        </div>

        <div className="flex flex-wrap gap-2 justify-center items-center p-3 bg-slate-900/60 border-2 border-slate-700 rounded-xl">
          <span className="text-xs text-slate-400 uppercase tracking-wider mr-1">工具:</span>
          {toolConfig.map(({ tool, label, icon, color }) => (
            <button
              key={tool}
              onClick={() => {
                setSelectedTool(tool);
                setIsEraserMode(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 font-medium text-sm transition-all active:scale-95 ${
                selectedTool === tool && !isEraserMode
                  ? `${color} ring-2 ring-offset-2 ring-offset-slate-900 ring-white/50 scale-105`
                  : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
          <button
            onClick={() => setIsEraserMode(!isEraserMode)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 font-medium text-sm transition-all active:scale-95 ${
              isEraserMode
                ? 'bg-pink-900 border-pink-500 text-pink-300 ring-2 ring-offset-2 ring-offset-slate-900 ring-white/50 scale-105'
                : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            <Eraser size={16} />
            橡皮擦
          </button>
        </div>

        <div className="flex flex-wrap gap-3 justify-center text-sm">
          <div className="px-3 py-1.5 bg-slate-900/60 border border-slate-700 rounded-lg text-slate-300">
            🏁 起点: {startPos ? `(${startPos.x}, ${startPos.y})` : '未设置'}
          </div>
          <div className="px-3 py-1.5 bg-slate-900/60 border border-slate-700 rounded-lg text-yellow-300">
            💎 宝藏: {treasureCount}
          </div>
        </div>

        <EditorGrid
          map={map}
          selectedTool={isEraserMode ? EditorTool.EMPTY : selectedTool}
          onCellClick={handleCellClick}
          startPos={startPos}
          validationResult={validationResult}
        />

        <div className="flex flex-wrap gap-2 justify-center">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2.5 bg-cyan-800 hover:bg-cyan-700 border-2 border-cyan-600 hover:border-cyan-400 rounded-lg text-cyan-100 font-semibold transition-all hover:shadow-[0_0_12px_rgba(6,182,212,0.3)] active:scale-95"
          >
            <Save size={18} />
            保存地图
          </button>
          <button
            onClick={handleTest}
            disabled={!validationResult && validationResult !== null}
            className={`flex items-center gap-2 px-4 py-2.5 border-2 rounded-lg font-semibold transition-all active:scale-95 ${
              validationResult !== false
                ? 'bg-emerald-800 hover:bg-emerald-700 border-emerald-600 hover:border-emerald-400 text-emerald-100 hover:shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Play size={18} />
            测试地图
          </button>
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-900 hover:bg-red-800 border-2 border-red-700 hover:border-red-500 rounded-lg text-red-100 font-semibold transition-all hover:shadow-[0_0_12px_rgba(239,68,68,0.3)] active:scale-95"
          >
            <Trash2 size={18} />
            清空
          </button>
        </div>

        {message && (
          <div className="px-4 py-2 bg-slate-800 border-2 border-slate-600 rounded-lg text-slate-200 text-sm animate-fade-in">
            {message}
          </div>
        )}

        <div className="w-full max-w-lg p-4 bg-slate-900/40 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-slate-300 mb-2">📖 使用说明:</p>
          <p>• 选择工具后点击网格放置元素；再次点击相同元素可移除</p>
          <p>• 🏁 起点只能有一个，放置新起点会自动清除旧起点</p>
          <p>• 💎 宝藏数量至少 1 个，路径验证会确保从起点可以到达所有宝藏</p>
          <p>• ⚠️ 陷阱越多越难，但请确保至少有一条安全路径</p>
          <p>• 点击「测试地图」可直接进入游戏体验自定义关卡</p>
        </div>
      </div>
    </div>
  );
};
