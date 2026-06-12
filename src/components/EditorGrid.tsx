import React from 'react';
import { Cell } from './Cell';
import { CellType, EditorTool, type GameMap, type Position } from '@/types/game';
import { GRID_SIZE } from '@/types/game';

interface EditorGridProps {
  map: GameMap;
  selectedTool: EditorTool;
  onCellClick: (position: Position) => void;
  startPos: Position | null;
  validationResult: boolean | null;
  cellSize?: number;
}

export const EditorGrid: React.FC<EditorGridProps> = ({
  map,
  selectedTool,
  onCellClick,
  startPos,
  validationResult,
  cellSize = 44,
}) => {
  const getHighlight = (cell: typeof map[0][0], x: number, y: number): boolean => {
    if (startPos && x === startPos.x && y === startPos.y) return false;
    if (selectedTool === EditorTool.TREASURE && cell.type === CellType.TREASURE) return true;
    if (selectedTool === EditorTool.TRAP && cell.type === CellType.TRAP) return true;
    if (selectedTool === EditorTool.START && cell.type === CellType.START) return true;
    return false;
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`inline-block p-3 border-4 rounded-lg shadow-2xl ${
          validationResult === null
            ? 'bg-slate-950 border-slate-600'
            : validationResult
            ? 'bg-emerald-950/50 border-emerald-600'
            : 'bg-red-950/50 border-red-600'
        }`}
      >
        <div
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, ${cellSize}px)`,
          }}
        >
          {map.map((row, y) =>
            row.map((cell, x) => (
              <Cell
                key={`e-${x}-${y}`}
                cell={{ ...cell, revealed: true }}
                position={{ x, y }}
                isPlayer={false}
                size={cellSize}
                onClick={onCellClick}
                highlight={getHighlight(cell, x, y)}
                showAll={true}
              />
            ))
          )}
        </div>
      </div>
      <div
        className={`text-sm px-4 py-2 rounded-lg border ${
          validationResult === null
            ? 'bg-slate-800/60 border-slate-700 text-slate-400'
            : validationResult
            ? 'bg-emerald-900/50 border-emerald-700 text-emerald-300'
            : 'bg-red-900/50 border-red-700 text-red-300'
        }`}
      >
        {validationResult === null
          ? '放置至少 1 个起点和 1 个宝藏'
          : validationResult
          ? '✓ 路径验证通过！可以收集所有宝藏'
          : '✗ 路径无效！无法到达所有宝藏或缺少起点'}
      </div>
    </div>
  );
};
