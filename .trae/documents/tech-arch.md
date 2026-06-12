## 1. 架构设计

纯前端单页应用，无后端服务。游戏状态通过 zustand 管理，存档使用 localStorage 持久化。

```mermaid
graph TD
    A["React 应用层 (Pages & Components)"] --> B["状态管理层 (Zustand Store)"]
    B --> C["游戏核心逻辑层 (Game Engine)"]
    C --> D["工具函数层 (Utils)"]
    D --> E["数据持久化 (localStorage)"]
    A --> F["UI 组件层 (Components)"]
    F --> B
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand
- **路由管理**：React Router DOM（游戏页/编辑器页）
- **图标库**：Lucide React
- **数据持久化**：浏览器 localStorage
- **初始化工具**：vite-init (react-ts 模板)

## 3. 路由定义

| 路由 | 目的 |
|-------|---------|
| / | 游戏主页面 |
| /editor | 地图编辑器页面 |

## 4. 数据模型

### 4.1 核心类型定义

```typescript
// 格子类型
enum CellType {
  EMPTY = 'empty',      // 空地
  TREASURE = 'treasure', // 宝藏
  TRAP = 'trap',        // 陷阱
  START = 'start',      // 起点
}

// 格子状态
interface Cell {
  type: CellType;
  revealed: boolean;    // 是否已揭开迷雾
  collected?: boolean;  // 宝藏是否已收集（仅宝藏格子）
}

// 位置坐标
interface Position {
  x: number;  // 0-9 列
  y: number;  // 0-9 行
}

// 游戏地图
type GameMap = Cell[][];  // 10x10 二维数组

// 游戏状态
interface GameState {
  map: GameMap;
  playerPos: Position;
  steps: number;
  collectedCount: number;
  totalTreasures: number;
  isGameOver: boolean;
  isVictory: boolean;
  score: number;
}

// 存档数据
interface SaveData {
  gameState: GameState;
  savedAt: number;  // 时间戳
  version: string;  // 存档版本号
}
```

### 4.2 存档键名
- `dungeon_explorer_save`: 主游戏存档
- `dungeon_explorer_custom_map`: 自定义地图数据

## 5. 核心算法

### 5.1 地图生成算法
1. 初始化10x10空地图
2. 随机选择起点（推荐左上角或中心区域）
3. 放置N个宝藏（默认5-8个）
4. 放置M个陷阱（默认8-12个）
5. 使用BFS验证从起点出发能到达所有宝藏且不经过陷阱
6. 若验证失败，重新放置陷阱位置，最多重试100次
7. 成功后返回地图数据

### 5.2 路径验证算法 (BFS)
- 输入：地图、起点、终点列表（所有宝藏位置）
- 输出：是否能依次到达所有宝藏（或任意顺序到达）
- 实现：多终点BFS，检查所有宝藏是否在同一可达区域内（不经过陷阱）

### 5.3 迷雾揭示算法
- 每步移动后，以玩家当前位置为中心，揭示半径为1的3x3区域（曼哈顿距离≤1）
- 已揭示区域永久保持可见状态

## 6. 项目结构

```
src/
├── components/
│   ├── GameBoard.tsx       # 地牢网格组件
│   ├── Cell.tsx            # 单个格子组件
│   ├── StatusBar.tsx       # 状态栏组件
│   ├── ControlPanel.tsx    # 控制面板组件
│   ├── GameOverModal.tsx   # 游戏结束弹窗
│   └── EditorGrid.tsx      # 编辑器网格组件
├── pages/
│   ├── GamePage.tsx        # 游戏主页面
│   └── EditorPage.tsx      # 编辑器页面
├── store/
│   └── useGameStore.ts     # Zustand 游戏状态管理
├── utils/
│   ├── mapGenerator.ts     # 地图生成与路径验证
│   ├── gameLogic.ts        # 移动/收集/陷阱判定逻辑
│   └── storage.ts          # localStorage 读写封装
├── types/
│   └── game.ts             # TypeScript 类型定义
├── App.tsx
├── main.tsx
└── index.css
```
