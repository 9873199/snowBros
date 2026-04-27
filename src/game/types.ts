export const GAME_WIDTH = 800
export const GAME_HEIGHT = 600
export const TILE_SIZE = 32

export const GRAVITY = 500
export const PLAYER_SPEED = 200
export const PLAYER_JUMP_VELOCITY = -450
export const PLAYER_FIRE_RATE = 300
export const PLAYER_INVINCIBLE_TIME = 2000

export const SNOWBALL_SPEED = 300
export const SNOWBALL_GRAVITY = 300
export const SNOWBALL_MAX_DISTANCE = 400
export const SNOWBALL_ROLL_SPEED = 250

export const ENEMY_SPEED = 80
export const ENEMY_HEALTH = {
  normal: 1,
  flying: 1,
  heavy: 2,
  boss: 10
}

export const POWER_UP_DURATION = 10000

export type PlayerNumber = 1 | 2

export type Direction = 'left' | 'right'

export type EnemyType = 'normal' | 'flying' | 'heavy' | 'boss'

export type PowerUpType = 'speed' | 'fireRate' | 'power' | 'life'

export interface Entity {
  x: number
  y: number
  width: number
  height: number
  velocityX: number
  velocityY: number
}

export interface PlayerEntity extends Entity {
  playerNumber: PlayerNumber
  isJumping: boolean
  isGrounded: boolean
  isInvincible: boolean
  invincibleTimer: number
  direction: Direction
  canShoot: boolean
  shootCooldown: number
  animFrame: number
}

export interface EnemyEntity extends Entity {
  type: EnemyType
  health: number
  maxHealth: number
  isFrozen: boolean
  frozenTimer: number
  direction: Direction
  aiTimer: number
  isBoss: boolean
  originalY: number
}

export interface SnowballEntity extends Entity {
  isRolling: boolean
  rollDirection: Direction
  isPushable: boolean
  frozenEnemy: EnemyEntity | null
  distanceTraveled: number
  maxDistance: number
}

export interface SnowflakeEntity extends Entity {
  direction: Direction
  isActive: boolean
  lifetime: number
}

export interface PlatformEntity extends Entity {
  isBreakable: boolean
  isPit: boolean
}

export interface PowerUpEntity extends Entity {
  type: PowerUpType
  isCollected: boolean
  floatOffset: number
}

export interface WaveConfig {
  waveNumber: number
  isBoss: boolean
  enemies: {
    type: EnemyType
    count: number
    positions?: { x: number; y: number }[]
  }[]
}

export interface LevelConfig {
  levelNumber: number
  name: string
  waves: WaveConfig[]
  platforms: {
    x: number
    y: number
    width: number
    height: number
    isBreakable?: boolean
    isPit?: boolean
  }[]
  playerStartPositions: { x: number; y: number }[]
  background: string
}
