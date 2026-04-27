# Snow Bros - 雪人兄弟

一款基于 **2D 平台跳跃 + 射击** 的街机风格游戏，致敬经典《雪人兄弟》。

## 技术栈

- **游戏引擎**: Phaser 3
- **前端框架**: Vue 3
- **状态管理**: Pinia
- **桌面打包**: Electron
- **构建工具**: Vite + TypeScript

## 核心玩法

### 角色控制
- **单人模式**: 控制一名雪人
- **双人合作**: 两名雪人同屏游戏，共享生命池

### 战斗系统
- **射击**: 向前上方喷射雪花（抛物线轨迹）
- **冻结**: 雪花击中敌人后将其冻成雪球
- **推动雪球**: 按方向键推动冻结的雪球
- **连锁消灭**: 滚动的雪球撞到敌人可瞬间消灭，并继续滚动

### 敌人类型
1. **普通地面怪**: 左右巡逻，碰到墙壁转向
2. **飞行怪**: 上下漂浮，不接触地面
3. **厚血怪**: 需两次雪花命中才冻结
4. **Boss**: 大型敌人，10点血，追击玩家

### 道具系统
- ⚡ **速射药水**: 射击速度提升
- 🔥 **移动速度**: 移动速度提升
- ❄ **雪球威力**: 滚动距离变远，撞墙反弹
- ❤ **额外生命**: 生命值 +1

### 关卡进度
- **内置 5 个关卡**
- **每关 10 波敌人**
- **第 6 波**: 小 Boss
- **第 10 波**: 最终 Boss

## 操作说明

### 玩家 1
| 按键 | 功能 |
|------|------|
| A / D | 左右移动 |
| W / 空格 | 跳跃 |
| J | 射击雪花 |

### 玩家 2
| 按键 | 功能 |
|------|------|
| ← / → | 左右移动 |
| ↑ | 跳跃 |
| 小键盘 0 | 射击雪花 |

### 全局
| 按键 | 功能 |
|------|------|
| ESC | 暂停 / 继续游戏 |
| Q (暂停时) | 返回主菜单 |

## 安装与运行

### 环境要求
- Node.js >= 16
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 开发模式运行
```bash
npm run dev
```

### Electron 开发模式
```bash
npm run electron:dev
```

### 构建项目
```bash
npm run build
```

### 构建 Electron 应用
```bash
npm run electron:build
```

## 项目结构

```
snowBros/
├── electron/              # Electron 主进程
│   ├── main.ts           # 主入口
│   └── preload.ts        # 预加载脚本
├── src/
│   ├── components/       # Vue 组件
│   │   └── GameComponent.vue
│   ├── game/            # 游戏核心
│   │   ├── scenes/      # Phaser 场景
│   │   │   ├── PreloadScene.ts
│   │   │   ├── MenuScene.ts
│   │   │   └── GameScene.ts
│   │   ├── AudioManager.ts
│   │   ├── Enemy.ts
│   │   ├── GameConfig.ts
│   │   ├── levels.ts
│   │   ├── Player.ts
│   │   ├── PowerUp.ts
│   │   ├── Snowball.ts
│   │   ├── Snowflake.ts
│   │   └── types.ts
│   ├── stores/          # Pinia 状态管理
│   │   └── gameStore.ts
│   ├── types/           # 类型声明
│   │   └── electron.d.ts
│   ├── App.vue
│   ├── main.ts
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## 性能指标

- **帧率**: 稳定 60fps
- **同屏敌人**: ≤ 20 个
- **同屏雪球**: ≤ 5 个
- **关卡切换时间**: ≤ 200ms
- **音频延迟**: ≤ 100ms

## 核心模块说明

### 物理系统
使用 Phaser 3 的 Arcade Physics 实现：
- 重力模拟
- 平台碰撞检测
- 雪球推动物理
- 角色边界限制

### 雪球机制
1. 敌人被雪花击中 → 冻结成雪球
2. 玩家靠近雪球 → 按方向键推动
3. 雪球滚动 → 撞到敌人立即消灭
4. 雪球撞墙 → 停止或破碎（威力道具可反弹）

### 敌人生成
- 每波敌人按队列生成
- 生成间隔约 800ms
- Boss 波次有特殊提示

### 音频系统
使用 Web Audio API 生成合成音效：
- 射击音效（正弦波）
- 跳跃音效（升调正弦波）
- 击中音效（方波）
- 敌人死亡音效（降调正弦波）
- 背景音乐（循环琶音）

## 游戏规则

### 胜利条件
- 清空每关所有敌人
- 击败最终 Boss

### 失败条件
- 生命值归零

### 生命系统
- 初始 3 条命，最多 5 条
- 碰到敌人 / 掉入深渊 → 损失 1 条命
- 死亡后短暂无敌（2秒闪烁）

### 分数系统
- 消灭敌人: 100 分
- 连击加成:
  - 3 连: x2 倍率
  - 5 连: x5 倍率
- 连续消灭有连击计数

## 开发说明

### 调试模式
在 `GameConfig.ts` 中开启物理调试：
```typescript
physics: {
  arcade: {
    debug: true  // 显示碰撞体
  }
}
```

### 添加新关卡
在 `src/game/levels.ts` 中编辑 `LEVELS` 数组：
```typescript
{
  levelNumber: 6,
  name: '新关卡名称',
  background: '#1a1a2e',
  platforms: [...],  // 平台配置
  waves: [...],      // 敌人波次
  playerStartPositions: [...],  // 玩家出生点
}
```

### 添加新敌人类型
1. 在 `types.ts` 中添加 `EnemyType`
2. 在 `Enemy.ts` 中实现 AI 逻辑
3. 在 `levels.ts` 中配置波次

## License

MIT License

## 致谢

- 经典游戏《雪人兄弟》(Snow Bros) 提供灵感
- Phaser 3 游戏引擎
- Vue 3 和 Electron 生态
