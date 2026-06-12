import React from 'react';
import { Cell } from './Cell';
import type { GameMap, Position } from '@/types/game';
import { GRID_SIZE } from '@/types/game';

interface GameBoardProps {
  map: GameMap;
  playerPos: Position;
  cellSize?: number;
  shake?: boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  map,
  playerPos,
  cellSize = 48,
  shake = false,
}) => {
  return (
    <div
      className={`inline-block p-3 bg-slate-950 border-4 border-stone-700 rounded-lg shadow-2xl ${
        shake ? 'animate-shake' : ''
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 50%, rgba(30,41,59,0.6) 0%, rgba(2,6,23,1) 100%)',
      }}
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
              key={`${x}-${y}`}
              cell={cell}
              position={{ x, y }}
              isPlayer={playerPos.x === x && playerPos.y === y}
              size={cellSize}
            />
          ))
        )}
      </div>
    </div>
  );
};
