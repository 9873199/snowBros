import Phaser from 'phaser'
import { PowerUpType, GRAVITY } from './types'

export interface PowerUpConfig {
  scene: Phaser.Scene
  x: number
  y: number
  type: PowerUpType
}

export class PowerUp extends Phaser.Physics.Arcade.Sprite {
  public powerUpType: PowerUpType
  public isCollected: boolean = false
  private floatOffset: number = 0
  private originalY: number
  private floatSpeed: number = 0.002
  private floatAmplitude: number = 10
  private lifetime: number = 0
  private maxLifetime: number = 30000
  private blinkTimer: number = 0
  private isWarning: boolean = false
  
  constructor(config: PowerUpConfig) {
    super(config.scene, config.x, config.y, `powerup_${config.type}`)
    this.powerUpType = config.type
    this.originalY = config.y
    
    this.scene.physics.add.existing(this)
    this.scene.add.existing(this)
    
    this.setCollideWorldBounds(true)
    this.setGravityY(GRAVITY * 0.5)
    this.setBounce(0, 0.3)
    this.setImmovable(true)
    this.setSize(24, 24)
    
    this.createAnimations()
  }
  
  private createAnimations(): void {
    const typeKey = `powerup_${this.powerUpType}`
    
    if (!this.scene.anims.exists(`${typeKey}_float`)) {
      this.scene.anims.create({
        key: `${typeKey}_float`,
        frames: this.scene.anims.generateFrameNumbers(typeKey, { start: 0, end: 3 }),
        frameRate: 6,
        repeat: -1
      })
    }
    
    this.play(`${typeKey}_float`)
  }
  
  public update(delta: number): void {
    if (!this.body || this.isCollected) return
    
    this.lifetime += delta
    
    this.floatOffset += delta * this.floatSpeed
    const targetY = this.originalY + Math.sin(this.floatOffset) * this.floatAmplitude
    
    const body = this.body as Phaser.Physics.Arcade.Body
    if (body.onFloor() || this.body.touching.down) {
      this.setImmovable(true)
      this.setVelocityY(0)
      this.y = targetY
    }
    
    if (this.lifetime > this.maxLifetime * 0.8) {
      this.isWarning = true
    }
    
    if (this.isWarning) {
      this.blinkTimer += delta
      if (this.blinkTimer > 200) {
        this.blinkTimer = 0
        this.setVisible(!this.visible)
      }
    }
    
    if (this.lifetime > this.maxLifetime) {
      this.destroy()
    }
  }
  
  public collect(): void {
    if (this.isCollected) return
    
    this.isCollected = true
    
    this.scene.time.delayedCall(100, () => {
      this.destroy()
    })
    
    this.emit('collected', this)
  }
  
  public getType(): PowerUpType {
    return this.powerUpType
  }
}
