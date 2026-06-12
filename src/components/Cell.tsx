import React from 'react';
import { CellType, type Cell as CellModel, type Position } from '@/types/game';

interface CellProps {
  cell: CellModel;
  position: Position;
  isPlayer: boolean;
  size?: number;
  onClick?: (position: Position) => void;
  highlight?: boolean;
  showAll?: boolean;
}

export const Cell: React.FC<CellProps> = ({
  cell,
  position,
  isPlayer,
  size = 48,
  onClick,
  highlight = false,
  showAll = false,
}) => {
  const isRevealed = showAll || cell.revealed;

  const getCellContent = () => {
    if (isPlayer) return '🧙';
    if (!isRevealed) return '';
    if (cell.type === CellType.TREASURE && !cell.collected) return '💎';
    if (cell.type === CellType.TREASURE && cell.collected) return '✨';
    if (cell.type === CellType.TRAP) return '⚠️';
    if (cell.type === CellType.START && !isPlayer) return '🏁';
    return '';
  };

  const getCellStyle = (): string => {
    const base = 'flex items-center justify-center border transition-all duration-150 select-none font-bold';

    if (!isRevealed) {
      return `${base} bg-slate-900 border-slate-800 text-slate-700`;
    }

    if (isPlayer) {
      return `${base} bg-emerald-900/70 border-emerald-600 text-lg shadow-[0_0_12px_rgba(16,185,129,0.5)] animate-pulse`;
    }

    if (highlight) {
      return `${base} bg-amber-900/40 border-amber-600/60`;
    }

    switch (cell.type) {
      case CellType.TREASURE:
        return cell.collected
          ? `${base} bg-yellow-900/20 border-yellow-700/40 text-amber-400/60`
          : `${base} bg-yellow-900/40 border-yellow-600 text-amber-300 shadow-[inset_0_0_8px_rgba(251,191,36,0.2)]`;
      case CellType.TRAP:
        return `${base} bg-red-900/40 border-red-700 text-red-400 shadow-[inset_0_0_8px_rgba(239,68,68,0.2)]`;
      case CellType.START:
        return `${base} bg-cyan-900/30 border-cyan-700/60 text-cyan-400`;
      default:
        return `${base} bg-stone-800/60 border-stone-700 text-stone-500`;
    }
  };

  return (
    <div
      className={`${getCellStyle()} ${onClick ? 'cursor-pointer hover:brightness-125 active:brightness-90' : ''} rounded-sm`}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      onClick={() => onClick?.(position)}
    >
      {getCellContent()}
    </div>
  );
};
