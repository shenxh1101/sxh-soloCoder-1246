import React, { useState } from 'react';
import { X, Trophy, Skull, Gem, Footprints, Trash2, Clock, Map as MapIcon, SortAsc, SortDesc } from 'lucide-react';
import type { LeaderboardEntry } from '@/types/game';
import { clearLeaderboard, listLeaderboard } from '@/utils/storage';

type SortKey = 'timestamp' | 'score' | 'steps' | 'collected';

const formatTime = (ts: number): string => {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const LeaderboardModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(() => listLeaderboard());
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortDesc, setSortDesc] = useState<boolean>(true);
  const [confirmClear, setConfirmClear] = useState(false);

  const sorted = React.useMemo(() => {
    const arr = [...entries];
    arr.sort((a, b) => {
      let va: number, vb: number;
      switch (sortKey) {
        case 'score':
          va = a.score; vb = b.score; break;
        case 'steps':
          va = a.steps; vb = b.steps; break;
        case 'collected':
          va = a.collectedCount; vb = b.collectedCount; break;
        default:
          va = a.timestamp; vb = b.timestamp;
      }
      return sortDesc ? vb - va : va - vb;
    });
    return arr;
  }, [entries, sortKey, sortDesc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDesc(!sortDesc);
    else {
      setSortKey(key);
      setSortDesc(key === 'steps' ? false : true);
    }
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearLeaderboard();
    setEntries([]);
    setConfirmClear(false);
  };

  const SortBtn = ({ k, children }: { k: SortKey; children: React.ReactNode }) => (
    <button
      onClick={() => toggleSort(k)}
      className={`inline-flex items-center gap-1 text-xs uppercase tracking-wider transition-colors ${
        sortKey === k ? 'text-amber-300' : 'text-slate-500 hover:text-slate-300'
      }`}
    >
      {children}
      {sortKey === k && (sortDesc ? <SortDesc size={10} /> : <SortAsc size={10} />)}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col bg-gradient-to-br from-slate-900 via-amber-950/20 to-slate-900 border-4 border-amber-600/70 rounded-2xl shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-amber-800/60">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-300 to-yellow-400 bg-clip-text text-transparent">
            🏆 游戏排行榜
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <Trophy className="w-14 h-14 mb-4 text-amber-700/60" />
            <p className="text-slate-300 mb-1">还没有游戏记录</p>
            <p className="text-sm text-slate-500">
              每局胜利或失败的战绩都会记录在这里，刷新也不会丢失
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800/70 text-xs">
              <div className="flex items-center gap-4 flex-wrap">
                <SortBtn k="timestamp"><Clock size={12} /> 时间</SortBtn>
                <SortBtn k="score"><Trophy size={12} /> 得分</SortBtn>
                <SortBtn k="collected"><Gem size={12} /> 收集</SortBtn>
                <SortBtn k="steps"><Footprints size={12} /> 步数</SortBtn>
              </div>
              <button
                onClick={handleClear}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border transition-all active:scale-95 ${
                  confirmClear
                    ? 'bg-red-900 border-red-500 text-red-200 hover:bg-red-800'
                    : 'bg-slate-800/70 border-slate-700 text-slate-400 hover:text-red-300 hover:border-red-700'
                }`}
              >
                <Trash2 size={12} />
                {confirmClear ? '确认清空？' : '清空记录'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="divide-y divide-slate-800/70">
                {sorted.map((entry, i) => {
                  const isVictory = entry.result === 'victory';
                  const rank = i + 1;
                  return (
                    <div
                      key={entry.id}
                      className={`flex items-center gap-4 px-6 py-3 transition-colors hover:bg-slate-800/30 ${
                        isVictory ? '' : 'opacity-80'
                      }`}
                    >
                      <div
                        className={`flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full text-sm font-bold border-2 ${
                          rank === 1
                            ? 'bg-yellow-900/70 border-yellow-500 text-yellow-200'
                            : rank === 2
                            ? 'bg-slate-700 border-slate-400 text-slate-100'
                            : rank === 3
                            ? 'bg-orange-900/70 border-orange-600 text-orange-200'
                            : 'bg-slate-900/60 border-slate-700 text-slate-400'
                        }`}
                      >
                        {rank}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          {isVictory ? (
                            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold text-sm">
                              <Trophy size={12} /> 胜利
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-300 font-semibold text-sm">
                              <Skull size={12} /> 失败
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <MapIcon size={11} />
                            <span className="truncate max-w-[180px]">{entry.mapName}</span>
                            {entry.mapSource === 'random' && (
                              <span className="ml-0.5 text-[10px] text-slate-600">[随机]</span>
                            )}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {formatTime(entry.timestamp)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-xs shrink-0">
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] uppercase text-slate-500">得分</span>
                          <span
                            className={`font-bold ${
                              isVictory ? 'text-amber-300' : 'text-slate-300'
                            }`}
                          >
                            {entry.score}
                          </span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] uppercase text-slate-500">宝藏</span>
                          <span className="text-yellow-300 font-semibold tabular-nums">
                            {entry.collectedCount}/{entry.totalTreasures}
                          </span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] uppercase text-slate-500">步数</span>
                          <span className="text-cyan-300 font-semibold tabular-nums">
                            {entry.steps}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-6 py-3 border-t-2 border-amber-800/60 text-center text-xs text-slate-500">
              共 {entries.length} 条记录 · 最多保留 200 条
            </div>
          </>
        )}
      </div>
    </div>
  );
};
