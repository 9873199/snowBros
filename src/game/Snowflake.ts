import Phaser from 'phaser'
import {
  SNOWBALL_SPEED,
  SNOWBALL_GRAVITY,
  Direction,
  SNOWBALL_MAX_DISTANCE
} from './types'

export interface SnowflakeConfig {
  scene: Phaser.Scene
  x: number
  y: number
  direction: Direction
  powerBoost?: boolean
}

export class Snowflake extends Phaser.Physics.Arcade.Sprite {
  public direction: Direction
  public isActive: boolean = true
  private lifetime: number = 0
  private maxLifetime: number = 3000
  private startX: number
  private startY: number
  private powerBoost: boolean
  
  constructor(config: SnowflakeConfig) {
    super(config.scene, config.x, config.y, 'snowflake')
    this.direction = config.direction
    this.powerBoost = config.powerBoost || false
    this.startX = config.x
    this.startY = config.y
    
    this.scene.physics.add.existing(this)
    this.scene.add.existing(this)
    
    this.setCollideWorldBounds(false)
    this.setGravityY(SNOWBALL_GRAVITY)
    this.setBounce(0, 0)
    this.setSize(16, 16)
    this.setScale(this.powerBoost ? 1.5 : 1)
    
    const speedX = SNOWBALL_SPEED * (this.direction === 'right' ? 1 : -1)
    const speedY = -200
    this.setVelocity(speedX, speedY)
    
    this.setFlipX(this.direction === 'left')
    
    this.createAnimations()
  }
  
  private createAnimations(): void {
    if (!this.scene.anims.exists('snowflake_spin')) {
      this.scene.anims.create({
        key: 'snowflake_spin',
        frames: this.scene.anims.generateFrameNumbers('snowflake', { start: 0, end: 3 }),
        frameRate: 15,
        repeat: -1
      })
    }
    this.play('snowflake_spin')
  }
  
  public update(delta: number): void {
    if (!this.isActive || !this.body) return
    
    this.lifetime += delta
    
    const distance = Phaser.Math.Distance.Between(
      this.startX, this.startY,
      this.x, this.y
    )
    
    const maxDist = this.powerBoost ? SNOWBALL_MAX_DISTANCE * 1.5 : SNOWBALL_MAX_DISTANCE
    if (distance > maxDist || this.lifetime > this.maxLifetime) {
      this.deactivate()
      return
    }
    
    this.setRotation(this.rotation + 0.1)
    
    if (this.body.blocked.up || this.body.blocked.down || 
        this.body.blocked.left || this.body.blocked.right ||
        this.body.touching.up || this.body.touching.down ||
        this.body.touching.left || this.body.touching.right) {
      this.hitSurface()
    }
  }
  
  public hitSurface(): void {
    if (!this.isActive) return
    
    this.deactivate()
  }
  
  public hitEnemy(): void {
    if (!this.isActive) return
    
    this.deactivate()
  }
  
  private deactivate(): void {
    this.isActive = false
    this.setActive(false)
    this.setVisible(false)
    this.setVelocity(0, 0)
    
    this.scene.time.delayedCall(100, () => {
      if (this.scene) {
        this.destroy()
      }
    })
  }
  
  public getDirection(): Direction {
    return this.direction
  }
  
  public getPowerBoost(): boolean {
    return this.powerBoost
  }
}
