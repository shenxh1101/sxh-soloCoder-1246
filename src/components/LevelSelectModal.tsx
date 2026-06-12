import React, { useMemo, useState } from 'react';
import { X, Shuffle, Gem, AlertTriangle, Map as MapIcon, CheckCircle, XCircle, Calendar } from 'lucide-react';
import type { CustomMapData } from '@/types/game';
import { listCustomMaps, migrateLegacySingleMap } from '@/utils/storage';
import { bfsValidate, getTreasurePositions } from '@/utils/mapGenerator';

interface LevelSelectModalProps {
  onClose: () => void;
  onSelectRandom: () => void;
  onSelectCustom: (mapId: string) => void;
}

interface MapValidity {
  [mapId: string]: boolean | null;
}

const formatDate = (ts: number): string => {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  onClose,
  onSelectRandom,
  onSelectCustom,
}) => {
  const [maps, setMaps] = useState<CustomMapData[]>(() => {
    migrateLegacySingleMap();
    return listCustomMaps();
  });

  const validity = useMemo<MapValidity>(() => {
    const res: MapValidity = {};
    maps.forEach((m) => {
      try {
        const treasures = getTreasurePositions(m.map);
        if (treasures.length === 0) {
          res[m.id] = null;
        } else {
          res[m.id] = bfsValidate(m.map, m.startPos, treasures);
        }
      } catch {
        res[m.id] = null;
      }
    });
    return res;
  }, [maps]);

  const handleSelectRandom = () => {
    onSelectRandom();
    onClose();
  };

  const handleSelectCustom = (mapId: string) => {
    onSelectCustom(mapId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border-4 border-indigo-600 rounded-2xl shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-indigo-800/60">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-300 to-fuchsia-400 bg-clip-text text-transparent">
            🗺️ 选择关卡
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div>
            <button
              onClick={handleSelectRandom}
              className="w-full flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-900/60 to-teal-900/40 border-2 border-emerald-600 hover:border-emerald-400 hover:shadow-[0_0_16px_rgba(16,185,129,0.25)] rounded-xl text-left transition-all group active:scale-[0.99]"
            >
              <div className="flex-shrink-0 w-14 h-14 flex items-center justify-center bg-emerald-800/70 rounded-xl border-2 border-emerald-500 group-hover:scale-110 transition-transform">
                <Shuffle className="w-7 h-7 text-emerald-200" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg font-bold text-emerald-200">🎲 随机地牢</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-700/70 text-emerald-100 rounded-full border border-emerald-500/60">
                    推荐
                  </span>
                </div>
                <p className="text-sm text-slate-300">
                  每次生成不同的地牢布局，宝藏 5-8 个，陷阱 8-12 个，保证有可通关路径
                </p>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1 text-xs text-emerald-300/80">
                <span>动态难度</span>
              </div>
            </button>
          </div>

          <div className="pt-1">
            <div className="flex items-center gap-2 mb-3 text-xs uppercase tracking-wider text-slate-400">
              <MapIcon size={14} />
              自定义地图 <span className="text-slate-500">({maps.length})</span>
            </div>

            {maps.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/40 border-2 border-dashed border-slate-700 rounded-xl">
                <MapIcon className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                <p className="text-slate-400 mb-2">还没有自定义地图</p>
                <p className="text-xs text-slate-500">
                  进入「编辑器」可以创建你自己的地牢关卡
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {maps.map((m) => {
                  const valid = validity[m.id];
                  return (
                    <button
                      key={m.id}
                      onClick={() => valid !== false && handleSelectCustom(m.id)}
                      disabled={valid === false}
                      className={`w-full flex items-center gap-4 p-4 border-2 rounded-xl text-left transition-all group active:scale-[0.99] ${
                        valid === false
                          ? 'bg-red-950/30 border-red-800/70 opacity-70 cursor-not-allowed'
                          : valid === null
                          ? 'bg-slate-800/40 border-slate-700 hover:border-yellow-600/80'
                          : 'bg-indigo-950/40 border-indigo-800/70 hover:border-indigo-500 hover:shadow-[0_0_16px_rgba(99,102,241,0.25)]'
                      }`}
                    >
                      <div
                        className={`flex-shrink-0 w-14 h-14 flex items-center justify-center rounded-xl border-2 transition-transform ${
                          valid === false
                            ? 'bg-red-900/60 border-red-600'
                            : 'bg-indigo-900/60 border-indigo-600 group-hover:scale-110'
                        }`}
                      >
                        <MapIcon className={`w-7 h-7 ${valid === false ? 'text-red-300' : 'text-indigo-200'}`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className={`text-lg font-bold truncate ${valid === false ? 'text-red-300' : 'text-indigo-100'}`}>
                            {m.name}
                          </span>
                          {valid === true ? (
                            <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-emerald-900/70 text-emerald-200 rounded-full border border-emerald-600/60">
                              <CheckCircle size={10} /> 可通关
                            </span>
                          ) : valid === false ? (
                            <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-red-900/70 text-red-200 rounded-full border border-red-600/60">
                              <XCircle size={10} /> 路径无效
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-semibold bg-yellow-900/60 text-yellow-200 rounded-full border border-yellow-600/50">
                              缺少宝藏
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Gem size={12} className="text-yellow-400" /> {m.treasureCount}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <AlertTriangle size={12} className="text-red-400" /> {m.trapCount}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Calendar size={12} /> {formatDate(m.updatedAt)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3 border-t-2 border-indigo-800/60 text-center text-xs text-slate-500">
          💡 在编辑器里保存的地图会出现在这里
        </div>
      </div>
    </div>
  );
};
