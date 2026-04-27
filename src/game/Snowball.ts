import Phaser from 'phaser'
import {
  SNOWBALL_ROLL_SPEED,
  SNOWBALL_MAX_DISTANCE,
  Direction,
  GRAVITY
} from './types'
import { Enemy } from './Enemy'

export interface SnowballConfig {
  scene: Phaser.Scene
  x: number
  y: number
  frozenEnemy?: Enemy
  powerBoost?: boolean
}

export class Snowball extends Phaser.Physics.Arcade.Sprite {
  public isRolling: boolean = false
  public rollDirection: Direction = 'right'
  public isPushable: boolean = true
  public frozenEnemy: Enemy | null = null
  public distanceTraveled: number = 0
  private maxDistance: number
  private powerBoost: boolean
  private startX: number
  private startY: number
  private rollSpeed: number
  
  constructor(config: SnowballConfig) {
    super(config.scene, config.x, config.y, 'snowball')
    this.frozenEnemy = config.frozenEnemy || null
    this.powerBoost = config.powerBoost || false
    this.startX = config.x
    this.startY = config.y
    this.maxDistance = this.powerBoost ? SNOWBALL_MAX_DISTANCE * 1.5 : SNOWBALL_MAX_DISTANCE
    this.rollSpeed = this.powerBoost ? SNOWBALL_ROLL_SPEED * 1.3 : SNOWBALL_ROLL_SPEED
    
    this.scene.physics.add.existing(this)
    this.scene.add.existing(this)
    
    this.setCollideWorldBounds(true)
    this.setGravityY(GRAVITY)
    this.setBounce(0, 0.1)
    this.setImmovable(true)
    this.setSize(32, 32)
    this.setScale(this.frozenEnemy?.isBoss ? 1.5 : 1)
    
    this.createAnimations()
  }
  
  private createAnimations(): void {
    if (!this.scene.anims.exists('snowball_roll')) {
      this.scene.anims.create({
        key: 'snowball_roll',
        frames: this.scene.anims.generateFrameNumbers('snowball', { start: 0, end: 3 }),
        frameRate: 12,
        repeat: -1
      })
    }
    
    if (!this.scene.anims.exists('snowball_idle')) {
      this.scene.anims.create({
        key: 'snowball_idle',
        frames: [{ key: 'snowball', frame: 0 }],
        frameRate: 1
      })
    }
  }
  
  public update(_delta: number): void {
    if (!this.body) return
    
    if (this.isRolling) {
      this.distanceTraveled = Phaser.Math.Distance.Between(
        this.startX, this.startY,
        this.x, this.y
      )
      
      if (this.distanceTraveled > this.maxDistance) {
        this.break()
        return
      }
      
      this.play('snowball_roll', true)
      
      if (this.body.blocked.left || this.body.blocked.right ||
          this.body.touching.left || this.body.touching.right) {
        this.hitWall()
      }
      
      if (this.body.blocked.down || this.body.touching.down) {
        this.setImmovable(false)
      }
    } else {
      this.play('snowball_idle')
      
      if (this.body.blocked.down || this.body.touching.down) {
        this.setImmovable(true)
        this.setVelocityX(0)
      }
    }
    
    this.setFlipX(this.rollDirection === 'left')
  }
  
  public push(direction: Direction): void {
    if (this.isRolling || !this.isPushable) return
    
    this.isRolling = true
    this.rollDirection = direction
    this.isPushable = false
    this.setImmovable(false)
    
    const velX = this.rollSpeed * (direction === 'right' ? 1 : -1)
    this.setVelocityX(velX)
    
    if (this.frozenEnemy) {
      this.frozenEnemy.destroy()
      this.frozenEnemy = null
    }
    
    this.emit('startRoll', this)
  }
  
  public hitEnemy(): void {
    if (!this.isRolling) return
    
    this.emit('hitEnemy', this)
  }
  
  public hitWall(): void {
    if (!this.isRolling) return
    
    if (this.powerBoost) {
      this.rollDirection = this.rollDirection === 'right' ? 'left' : 'right'
      const velX = this.rollSpeed * (this.rollDirection === 'right' ? 1 : -1)
      this.setVelocityX(velX)
      return
    }
    
    this.break()
  }
  
  public fallIntoPit(): void {
    this.destroy()
  }
  
  private break(): void {
    this.emit('break', this)
    this.destroy()
  }
  
  public getIsRolling(): boolean {
    return this.isRolling
  }
  
  public getRollDirection(): Direction {
    return this.rollDirection
  }
  
  public canBePushed(): boolean {
    return this.isPushable && !this.isRolling
  }
}
