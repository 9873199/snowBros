import { LevelConfig, WaveConfig } from './types'

function createWave(waveNumber: number, normalCount: number = 0, flyingCount: number = 0, heavyCount: number = 0, isBoss: boolean = false): WaveConfig {
  const enemies: WaveConfig['enemies'] = []
  
  if (normalCount > 0) {
    enemies.push({ type: 'normal', count: normalCount })
  }
  if (flyingCount > 0) {
    enemies.push({ type: 'flying', count: flyingCount })
  }
  if (heavyCount > 0) {
    enemies.push({ type: 'heavy', count: heavyCount })
  }
  if (isBoss) {
    enemies.push({ type: 'boss', count: 1 })
  }
  
  return {
    waveNumber,
    isBoss,
    enemies
  }
}

export const LEVELS: LevelConfig[] = [
  {
    levelNumber: 1,
    name: '冰霜峡谷',
    background: '#1a1a2e',
    playerStartPositions: [
      { x: 100, y: 400 },
      { x: 700, y: 400 }
    ],
    platforms: [
      { x: 0, y: 550, width: 800, height: 50 },
      { x: 0, y: 420, width: 150, height: 20 },
      { x: 200, y: 350, width: 150, height: 20 },
      { x: 450, y: 350, width: 150, height: 20 },
      { x: 650, y: 420, width: 150, height: 20 },
      { x: 300, y: 250, width: 200, height: 20 },
      { x: 0, y: 180, width: 120, height: 20 },
      { x: 680, y: 180, width: 120, height: 20 }
    ],
    waves: [
      createWave(1, 3),
      createWave(2, 4, 1),
      createWave(3, 3, 2),
      createWave(4, 5, 1, 1),
      createWave(5, 4, 2, 1),
      createWave(6, 0, 0, 0, true),
      createWave(7, 5, 2, 1),
      createWave(8, 4, 3, 2),
      createWave(9, 5, 3, 2),
      createWave(10, 0, 0, 0, true)
    ]
  },
  {
    levelNumber: 2,
    name: '冰雪城堡',
    background: '#16213e',
    playerStartPositions: [
      { x: 100, y: 400 },
      { x: 700, y: 400 }
    ],
    platforms: [
      { x: 0, y: 550, width: 250, height: 50 },
      { x: 300, y: 550, width: 200, height: 50 },
      { x: 550, y: 550, width: 250, height: 50 },
      { x: 0, y: 420, width: 100, height: 20 },
      { x: 150, y: 380, width: 120, height: 20 },
      { x: 330, y: 320, width: 140, height: 20 },
      { x: 530, y: 380, width: 120, height: 20 },
      { x: 700, y: 420, width: 100, height: 20 },
      { x: 100, y: 220, width: 150, height: 20 },
      { x: 550, y: 220, width: 150, height: 20 },
      { x: 300, y: 150, width: 200, height: 20 }
    ],
    waves: [
      createWave(1, 4),
      createWave(2, 3, 2),
      createWave(3, 4, 2, 1),
      createWave(4, 5, 2, 2),
      createWave(5, 4, 3, 2),
      createWave(6, 0, 0, 0, true),
      createWave(7, 5, 3, 2),
      createWave(8, 6, 3, 2),
      createWave(9, 5, 4, 3),
      createWave(10, 0, 0, 0, true)
    ]
  },
  {
    levelNumber: 3,
    name: '寒冰深渊',
    background: '#0f3460',
    playerStartPositions: [
      { x: 400, y: 400 },
      { x: 500, y: 400 }
    ],
    platforms: [
      { x: 0, y: 550, width: 150, height: 50 },
      { x: 650, y: 550, width: 150, height: 50 },
      { x: 200, y: 480, width: 80, height: 20, isBreakable: true },
      { x: 520, y: 480, width: 80, height: 20, isBreakable: true },
      { x: 300, y: 420, width: 200, height: 20 },
      { x: 0, y: 350, width: 120, height: 20 },
      { x: 680, y: 350, width: 120, height: 20 },
      { x: 180, y: 280, width: 100, height: 20 },
      { x: 520, y: 280, width: 100, height: 20 },
      { x: 300, y: 200, width: 200, height: 20 },
      { x: 100, y: 130, width: 80, height: 20 },
      { x: 620, y: 130, width: 80, height: 20 }
    ],
    waves: [
      createWave(1, 4, 1),
      createWave(2, 3, 3, 1),
      createWave(3, 4, 3, 2),
      createWave(4, 5, 3, 2),
      createWave(5, 5, 4, 2),
      createWave(6, 0, 0, 0, true),
      createWave(7, 5, 4, 3),
      createWave(8, 6, 4, 3),
      createWave(9, 6, 5, 3),
      createWave(10, 0, 0, 0, true)
    ]
  },
  {
    levelNumber: 4,
    name: '极光之境',
    background: '#1a1a40',
    playerStartPositions: [
      { x: 100, y: 300 },
      { x: 700, y: 300 }
    ],
    platforms: [
      { x: 0, y: 550, width: 800, height: 50 },
      { x: 50, y: 400, width: 100, height: 20 },
      { x: 200, y: 350, width: 80, height: 20, isBreakable: true },
      { x: 350, y: 300, width: 100, height: 20 },
      { x: 520, y: 350, width: 80, height: 20, isBreakable: true },
      { x: 650, y: 400, width: 100, height: 20 },
      { x: 150, y: 220, width: 120, height: 20 },
      { x: 330, y: 180, width: 140, height: 20 },
      { x: 530, y: 220, width: 120, height: 20 },
      { x: 0, y: 100, width: 80, height: 20 },
      { x: 720, y: 100, width: 80, height: 20 }
    ],
    waves: [
      createWave(1, 5, 2),
      createWave(2, 4, 3, 2),
      createWave(3, 5, 3, 2),
      createWave(4, 6, 4, 2),
      createWave(5, 6, 4, 3),
      createWave(6, 0, 0, 0, true),
      createWave(7, 6, 5, 3),
      createWave(8, 7, 5, 3),
      createWave(9, 7, 5, 4),
      createWave(10, 0, 0, 0, true)
    ]
  },
  {
    levelNumber: 5,
    name: '冰雪王座',
    background: '#0d1b2a',
    playerStartPositions: [
      { x: 100, y: 400 },
      { x: 700, y: 400 }
    ],
    platforms: [
      { x: 0, y: 550, width: 800, height: 50 },
      { x: 0, y: 420, width: 80, height: 20 },
      { x: 120, y: 380, width: 80, height: 20, isBreakable: true },
      { x: 240, y: 340, width: 80, height: 20 },
      { x: 360, y: 300, width: 80, height: 20, isBreakable: true },
      { x: 480, y: 340, width: 80, height: 20 },
      { x: 600, y: 380, width: 80, height: 20, isBreakable: true },
      { x: 720, y: 420, width: 80, height: 20 },
      { x: 100, y: 200, width: 100, height: 20 },
      { x: 300, y: 160, width: 100, height: 20 },
      { x: 500, y: 200, width: 100, height: 20 },
      { x: 300, y: 80, width: 200, height: 20 }
    ],
    waves: [
      createWave(1, 5, 3, 2),
      createWave(2, 6, 4, 2),
      createWave(3, 6, 4, 3),
      createWave(4, 7, 5, 3),
      createWave(5, 7, 5, 4),
      createWave(6, 0, 0, 0, true),
      createWave(7, 7, 6, 4),
      createWave(8, 8, 6, 4),
      createWave(9, 8, 7, 5),
      createWave(10, 0, 0, 0, true)
    ]
  }
]

export function getLevel(levelNumber: number): LevelConfig {
  return LEVELS[levelNumber - 1] || LEVELS[0]
}
