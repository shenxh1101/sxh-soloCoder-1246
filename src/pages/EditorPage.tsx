import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eraser,
  Play,
  Save,
  Trash2,
  Plus,
  Copy,
  Edit3,
  Check,
  X,
  FilePlus,
  Gem,
  AlertTriangle,
  MapPin,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { EditorGrid } from '@/components/EditorGrid';
import {
  CellType,
  EditorTool,
  GRID_SIZE,
  type GameMap,
  type Position,
  type CustomMapData,
} from '@/types/game';
import {
  bfsValidate,
  cloneMap,
  countTreasures,
  createEmptyEditorMap,
  findStartPosition,
  getTreasurePositions,
} from '@/utils/mapGenerator';
import {
  createCustomMap,
  deleteCustomMap,
  duplicateCustomMap,
  getActiveEditorMapId,
  getCustomMap,
  listCustomMaps,
  migrateLegacySingleMap,
  saveEditorTempMap,
  setActiveEditorMapId,
  updateCustomMap,
} from '@/utils/storage';
import { useGameStore } from '@/store/useGameStore';

const toolConfig = [
  { tool: EditorTool.EMPTY, label: '空地', icon: '⬜', color: 'bg-stone-700 border-stone-500 text-stone-300' },
  { tool: EditorTool.START, label: '起点', icon: '🏁', color: 'bg-cyan-900 border-cyan-600 text-cyan-300' },
  { tool: EditorTool.TREASURE, label: '宝藏', icon: '💎', color: 'bg-yellow-900 border-yellow-600 text-yellow-300' },
  { tool: EditorTool.TRAP, label: '陷阱', icon: '⚠️', color: 'bg-red-900 border-red-600 text-red-300' },
];

const formatDate = (ts: number): string => {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const EditorPage: React.FC = () => {
  const navigate = useNavigate();
  const { startCustomGameRaw } = useGameStore();

  const [maps, setMaps] = useState<CustomMapData[]>(() => {
    migrateLegacySingleMap();
    return listCustomMaps();
  });

  const [activeId, setActiveId] = useState<string | null>(() => getActiveEditorMapId());
  const [activeName, setActiveName] = useState<string>('未命名地图');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  const [map, setMap] = useState<GameMap>(() => {
    const id = getActiveEditorMapId();
    if (id) {
      const saved = getCustomMap(id);
      if (saved) return cloneMap(saved.map);
    }
    return createEmptyEditorMap();
  });

  const [selectedTool, setSelectedTool] = useState<EditorTool>(EditorTool.TREASURE);
  const [isEraserMode, setIsEraserMode] = useState(false);
  const [message, setMessage] = useState<{ text: string; kind: 'ok' | 'err' | 'info' } | null>(null);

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
    const treasures: Position[] = getTreasurePositions(map);
    return bfsValidate(map, startPos, treasures);
  }, [map, startPos, treasureCount]);

  const dirty = useMemo(() => {
    if (!activeId) {
      for (const row of map) {
        for (const cell of row) {
          if (cell.type !== CellType.EMPTY) return true;
        }
      }
      return false;
    }
    const original = maps.find((m) => m.id === activeId);
    if (!original) return true;
    return JSON.stringify(map) !== JSON.stringify(original.map) || activeName !== original.name;
  }, [map, maps, activeId, activeName]);

  const activeMapData = activeId ? maps.find((m) => m.id === activeId) ?? null : null;

  useEffect(() => {
    if (activeMapData) {
      setActiveName(activeMapData.name);
    }
  }, [activeMapData]);

  const showMsg = (text: string, kind: 'ok' | 'err' | 'info' = 'info') => {
    setMessage({ text, kind });
    setTimeout(() => setMessage(null), 2800);
  };

  const refreshMaps = () => {
    setMaps(listCustomMaps());
  };

  const loadMap = (id: string) => {
    const data = getCustomMap(id);
    if (!data) return;
    setActiveId(data.id);
    setActiveEditorMapId(data.id);
    setActiveName(data.name);
    setMap(cloneMap(data.map));
    showMsg(`已加载「${data.name}」`, 'info');
  };

  const handleNewMap = () => {
    if (dirty) {
      const ok = window.confirm('当前编辑未保存，是否放弃并新建地图？');
      if (!ok) return;
    }
    setActiveId(null);
    setActiveEditorMapId(null);
    setActiveName('未命名地图');
    setMap(createEmptyEditorMap());
    showMsg('已创建新地图', 'ok');
  };

  const beginRename = () => {
    setNameDraft(activeName);
    setEditingName(true);
  };

  const commitRename = () => {
    const finalName = nameDraft.trim() || '未命名地图';
    if (activeId) {
      updateCustomMap(activeId, { name: finalName });
      refreshMaps();
    }
    setActiveName(finalName);
    setEditingName(false);
  };

  const handleSave = () => {
    if (!startPos) {
      showMsg('缺少起点🏁，请先放置一个起点', 'err');
      return;
    }
    if (treasureCount === 0) {
      showMsg('至少放置 1 个💎宝藏', 'err');
      return;
    }
    if (activeId) {
      const result = updateCustomMap(activeId, { map, startPos, name: activeName });
      if (result) {
        refreshMaps();
        showMsg('地图已更新保存', 'ok');
      } else {
        showMsg('保存失败', 'err');
      }
    } else {
      const created = createCustomMap(map, startPos, activeName);
      if (created) {
        setActiveId(created.id);
        setActiveEditorMapId(created.id);
        setActiveName(created.name);
        refreshMaps();
        showMsg(`已新建保存「${created.name}」`, 'ok');
      } else {
        showMsg('保存失败', 'err');
      }
    }
  };

  const handleSaveAs = () => {
    if (!startPos) {
      showMsg('缺少起点🏁，请先放置一个起点', 'err');
      return;
    }
    if (treasureCount === 0) {
      showMsg('至少放置 1 个💎宝藏', 'err');
      return;
    }
    const suggested = `${activeName} (副本)`;
    const created = createCustomMap(map, startPos, suggested);
    if (created) {
      setActiveId(created.id);
      setActiveEditorMapId(created.id);
      setActiveName(created.name);
      refreshMaps();
      showMsg(`已另存为「${created.name}」`, 'ok');
    } else {
      showMsg('另存失败', 'err');
    }
  };

  const handleDuplicate = () => {
    if (!activeId) return;
    const dup = duplicateCustomMap(activeId);
    if (dup) {
      setActiveId(dup.id);
      setActiveEditorMapId(dup.id);
      setActiveName(dup.name);
      setMap(cloneMap(dup.map));
      refreshMaps();
      showMsg(`已复制为「${dup.name}」`, 'ok');
    } else {
      showMsg('复制失败', 'err');
    }
  };

  const handleDelete = () => {
    if (!activeId) return;
    const target = maps.find((m) => m.id === activeId);
    const ok = window.confirm(`确定删除「${target?.name ?? '此地图'}」吗？此操作不可撤销。`);
    if (!ok) return;
    if (deleteCustomMap(activeId)) {
      setActiveId(null);
      setActiveEditorMapId(null);
      setActiveName('未命名地图');
      setMap(createEmptyEditorMap());
      refreshMaps();
      showMsg('地图已删除', 'info');
    } else {
      showMsg('删除失败', 'err');
    }
  };

  const handleDeleteFromList = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = maps.find((m) => m.id === id);
    const ok = window.confirm(`确定删除「${target?.name ?? '此地图'}」吗？`);
    if (!ok) return;
    if (deleteCustomMap(id)) {
      if (activeId === id) {
        setActiveId(null);
        setActiveEditorMapId(null);
        setActiveName('未命名地图');
        setMap(createEmptyEditorMap());
      }
      refreshMaps();
      showMsg('已删除地图', 'info');
    }
  };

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
      const toolAsCellType = selectedTool as unknown as CellType;
      if (cell.type === toolAsCellType) {
        cell.type = CellType.EMPTY;
        cell.collected = false;
      } else {
        cell.type = toolAsCellType;
        cell.collected = false;
      }
    }
    setMap(newMap);
  };

  const handleTest = () => {
    if (!startPos) {
      showMsg('错误：缺少起点！请先放置🏁', 'err');
      return;
    }
    if (treasureCount === 0) {
      showMsg('错误：至少放置 1 个💎宝藏', 'err');
      return;
    }
    if (validationResult === false) {
      showMsg('警告：路径无效，可能无法收集所有宝藏', 'err');
    }
    // 先自动保存（如果能保存）
    if (activeId) {
      updateCustomMap(activeId, { map, startPos, name: activeName });
      refreshMaps();
    }
    setActiveEditorMapId(activeId); // 测试返回时继续编辑
    // 对于未保存的地图，保存到临时 key，防止刷新丢失
    if (!activeId) saveEditorTempMap(map, startPos, activeName);
    startCustomGameRaw(map, startPos, activeId ?? undefined, activeName);
    navigate('/');
  };

  const handleBack = () => {
    setActiveEditorMapId(activeId);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/30 to-slate-950 py-5 px-4">
      <div className="max-w-6xl mx-auto flex flex-col gap-4">
        <div className="w-full flex items-center justify-between flex-wrap gap-3">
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
          <div className="w-[120px]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
          <aside className="flex flex-col gap-3 bg-slate-900/60 border-2 border-slate-800 rounded-xl p-3 max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between px-1 pt-1">
              <span className="text-xs uppercase tracking-wider text-slate-400">我的地图 ({maps.length})</span>
              <button
                onClick={handleNewMap}
                className="p-1.5 rounded-lg bg-indigo-900/70 border border-indigo-700 hover:bg-indigo-800 text-indigo-200 transition-colors"
                title="新建空白地图"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleNewMap}
                className={`flex items-center gap-2 p-2.5 rounded-lg border-2 text-left transition-all active:scale-[0.99] ${
                  activeId === null
                    ? 'bg-indigo-900/60 border-indigo-600 text-indigo-100'
                    : 'bg-slate-800/40 border-slate-700 hover:border-indigo-700 text-slate-300'
                }`}
              >
                <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-slate-700/60 rounded-md border border-slate-600">
                  <FilePlus size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">未命名新地图</div>
                  <div className="text-[10px] text-slate-500">点击创建空白地图</div>
                </div>
              </button>

              {maps.length === 0 ? (
                <div className="p-3 text-center text-xs text-slate-500 bg-slate-800/30 rounded-lg border border-dashed border-slate-700">
                  还没有保存的地图
                </div>
              ) : (
                maps.map((m) => {
                  const treasures = (() => {
                    try {
                      return countTreasures(m.map);
                    } catch {
                      return m.treasureCount ?? 0;
                    }
                  })();
                  return (
                    <div
                      key={m.id}
                      onClick={() => loadMap(m.id)}
                      className={`group relative flex items-center gap-2 p-2.5 rounded-lg border-2 text-left cursor-pointer transition-all active:scale-[0.99] ${
                        activeId === m.id
                          ? 'bg-indigo-900/60 border-indigo-600 text-indigo-100'
                          : 'bg-slate-800/40 border-slate-700 hover:border-indigo-700 text-slate-300'
                      }`}
                    >
                      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-indigo-900/60 rounded-md border border-indigo-700 text-indigo-200">
                        🗺️
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate">{m.name}</div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span className="inline-flex items-center gap-0.5">
                            <Gem size={10} /> {treasures}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <AlertTriangle size={10} /> {m.trapCount}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <Calendar size={10} /> {formatDate(m.updatedAt)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => handleDeleteFromList(m.id, e)}
                        className="absolute top-1 right-1 p-1 opacity-0 group-hover:opacity-100 rounded-md text-slate-400 hover:text-red-300 hover:bg-red-900/50 transition-all"
                        title="删除地图"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-auto pt-2 border-t border-slate-800 text-[11px] text-slate-500 px-1 leading-relaxed">
              💡 点击列表中的地图即可加载到编辑器继续修改
            </div>
          </aside>

          <main className="flex flex-col gap-4 items-center">
            <div className="w-full flex flex-wrap items-center gap-2 p-3 bg-slate-900/60 border-2 border-slate-800 rounded-xl">
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <MapPin size={14} className="text-slate-400 shrink-0" />
                {editingName ? (
                  <div className="flex items-center gap-1 flex-1">
                    <input
                      autoFocus
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename();
                        if (e.key === 'Escape') setEditingName(false);
                      }}
                      className="flex-1 min-w-0 px-2 py-1 bg-slate-800 border-2 border-indigo-600 rounded-md text-slate-100 text-sm focus:outline-none"
                    />
                    <button
                      onClick={commitRename}
                      className="p-1 rounded-md bg-emerald-900 border border-emerald-700 text-emerald-200 hover:bg-emerald-800"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={() => setEditingName(false)}
                      className="p-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={beginRename}
                    className="flex items-center gap-1 flex-1 min-w-0 px-2 py-1 rounded-md text-slate-100 text-sm hover:bg-slate-800 text-left"
                  >
                    <span className="truncate">{activeName}</span>
                    {dirty && (
                      <span className="shrink-0 text-[10px] text-amber-300 px-1.5 py-0.5 bg-amber-900/50 rounded-full border border-amber-700/60">
                        未保存
                      </span>
                    )}
                    <Edit3 size={12} className="ml-auto shrink-0 text-slate-500 group-hover:text-slate-300" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1.5 px-3 py-2 bg-cyan-800 hover:bg-cyan-700 border-2 border-cyan-600 hover:border-cyan-400 rounded-lg text-cyan-100 font-semibold text-sm transition-all hover:shadow-[0_0_12px_rgba(6,182,212,0.3)] active:scale-95"
                >
                  <Save size={15} />
                  {activeId ? '保存' : '新建保存'}
                </button>
                <button
                  onClick={handleSaveAs}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 hover:border-slate-400 rounded-lg text-slate-100 font-semibold text-sm transition-all active:scale-95"
                >
                  <Copy size={15} />
                  另存为
                </button>
                <button
                  onClick={handleDuplicate}
                  disabled={!activeId}
                  className={`flex items-center gap-1.5 px-3 py-2 border-2 rounded-lg font-semibold text-sm transition-all active:scale-95 ${
                    activeId
                      ? 'bg-amber-900 hover:bg-amber-800 border-amber-700 hover:border-amber-500 text-amber-100'
                      : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <Plus size={15} />
                  复制
                </button>
                <button
                  onClick={handleDelete}
                  disabled={!activeId}
                  className={`flex items-center gap-1.5 px-3 py-2 border-2 rounded-lg font-semibold text-sm transition-all active:scale-95 ${
                    activeId
                      ? 'bg-red-900 hover:bg-red-800 border-red-700 hover:border-red-500 text-red-100'
                      : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <Trash2 size={15} />
                  删除
                </button>
                <button
                  onClick={handleNewMap}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 hover:border-slate-400 rounded-lg text-slate-100 font-semibold text-sm transition-all active:scale-95"
                >
                  <RefreshCw size={15} />
                  清空
                </button>
              </div>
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

            <EditorGrid
              map={map}
              selectedTool={isEraserMode ? EditorTool.EMPTY : selectedTool}
              onCellClick={handleCellClick}
              startPos={startPos}
              validationResult={validationResult}
            />

            <div className="flex flex-wrap gap-3 justify-center text-sm">
              <div className="px-3 py-1.5 bg-slate-900/60 border border-slate-700 rounded-lg text-slate-300 inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-cyan-400" /> 起点:{' '}
                {startPos ? `(${startPos.x}, ${startPos.y})` : '未设置'}
              </div>
              <div className="px-3 py-1.5 bg-slate-900/60 border border-slate-700 rounded-lg text-yellow-300 inline-flex items-center gap-1.5">
                <Gem size={14} /> 宝藏: {treasureCount}
              </div>
              <div className="px-3 py-1.5 bg-slate-900/60 border border-slate-700 rounded-lg text-red-300 inline-flex items-center gap-1.5">
                <AlertTriangle size={14} /> 陷阱:{' '}
                {map.flat().filter((c) => c.type === CellType.TRAP).length}
              </div>
            </div>

            <button
              onClick={handleTest}
              disabled={validationResult === false}
              className={`flex items-center gap-2 px-6 py-3 border-2 rounded-xl font-bold text-base transition-all active:scale-95 ${
                validationResult !== false
                  ? 'bg-emerald-800 hover:bg-emerald-700 border-emerald-600 hover:border-emerald-400 text-emerald-100 hover:shadow-[0_0_16px_rgba(16,185,129,0.35)]'
                  : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Play size={20} />
              测试地图（测试后可返回继续编辑）
            </button>

            {message && (
              <div
                className={`px-4 py-2 border-2 rounded-lg text-sm animate-fade-in ${
                  message.kind === 'ok'
                    ? 'bg-emerald-900/60 border-emerald-700 text-emerald-200'
                    : message.kind === 'err'
                    ? 'bg-red-900/60 border-red-700 text-red-200'
                    : 'bg-slate-800 border-slate-600 text-slate-200'
                }`}
              >
                {message.text}
              </div>
            )}

            <div className="w-full max-w-xl p-4 bg-slate-900/40 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300 mb-2">📖 使用说明:</p>
              <p>• 选择工具后点击网格放置元素；再次点击相同元素可移除</p>
              <p>• 🏁 起点只能有一个，放置新起点会自动清除旧起点</p>
              <p>• 💎 宝藏数量至少 1 个，路径验证会确保从起点可以到达所有宝藏</p>
              <p>• 「新建保存」保存成新地图；「保存」更新当前地图；「另存为」保留原地图另存新副本</p>
              <p>• 点击「测试地图」进入游戏；返回编辑器时会继续加载当前地图</p>
              <p>• 地图列表中悬停任意条目可显示删除按钮</p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
