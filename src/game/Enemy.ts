import Phaser from 'phaser'
import {
  ENEMY_SPEED,
  ENEMY_HEALTH,
  Direction,
  EnemyType,
  GRAVITY
} from './types'

export interface EnemyConfig {
  scene: Phaser.Scene
  x: number
  y: number
  type: EnemyType
}

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  public enemyType: EnemyType
  public health: number
  public maxHealth: number
  public isFrozen: boolean = false
  public frozenTimer: number = 0
  public direction: Direction = 'right'
  public aiTimer: number = 0
  public isBoss: boolean = false
  private originalY: number
  private floatOffset: number = 0
  private floatSpeed: number = 0.003
  private floatAmplitude: number = 30
  private freezeShakeTimer: number = 0
  private baseSpeed: number
  
  constructor(config: EnemyConfig) {
    super(config.scene, config.x, config.y, `enemy_${config.type}`)
    this.enemyType = config.type
    this.originalY = config.y
    
    this.maxHealth = ENEMY_HEALTH[config.type]
    this.health = this.maxHealth
    this.isBoss = config.type === 'boss'
    this.baseSpeed = this.isBoss ? ENEMY_SPEED * 0.5 : ENEMY_SPEED
    
    this.scene.physics.add.existing(this)
    this.scene.add.existing(this)
    
    this.setCollideWorldBounds(true)
    this.setBounce(0)
    this.setMaxVelocity(400, 500)
    
    this.setupPhysics()
    this.createAnimations()
  }
  
  private setupPhysics(): void {
    const body = this.body as Phaser.Physics.Arcade.Body
    
    switch (this.enemyType) {
      case 'normal':
        this.setSize(24, 28)
        this.setGravityY(GRAVITY)
        this.setImmovable(false)
        break
      case 'flying':
        this.setSize(28, 24)
        this.setGravityY(0)
        this.setImmovable(false)
        body.setAllowGravity(false)
        break
      case 'heavy':
        this.setSize(32, 32)
        this.setGravityY(GRAVITY)
        this.setImmovable(false)
        this.baseSpeed = ENEMY_SPEED * 0.7
        break
      case 'boss':
        this.setSize(48, 48)
        this.setGravityY(GRAVITY)
        this.setImmovable(false)
        this.baseSpeed = ENEMY_SPEED * 0.4
        this.setScale(1.5)
        break
    }
  }
  
  private createAnimations(): void {
    const typeKey = `enemy_${this.enemyType}`
    
    if (!this.scene.anims.exists(`${typeKey}_walk`)) {
      this.scene.anims.create({
        key: `${typeKey}_walk`,
        frames: this.scene.anims.generateFrameNumbers(typeKey, { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1
      })
    }
    
    if (!this.scene.anims.exists(`${typeKey}_frozen`)) {
      this.scene.anims.create({
        key: `${typeKey}_frozen`,
        frames: [{ key: typeKey, frame: 0 }],
        frameRate: 1
      })
    }
  }
  
  public update(delta: number): void {
    if (this.isFrozen) {
      this.updateFrozen(delta)
      return
    }
    
    this.updateAI(delta)
    this.updateAnimation()
    
    if (this.body && this.body.velocity.x > 0) {
      this.direction = 'right'
      this.setFlipX(false)
    } else if (this.body && this.body.velocity.x < 0) {
      this.direction = 'left'
      this.setFlipX(true)
    }
  }
  
  private updateAI(delta: number): void {
    if (!this.body) return
    
    this.aiTimer += delta
    
    switch (this.enemyType) {
      case 'normal':
        this.aiNormalGround()
        break
      case 'flying':
        this.aiFlying(delta)
        break
      case 'heavy':
        this.aiHeavy()
        break
      case 'boss':
        this.aiBoss()
        break
    }
  }
  
  private aiNormalGround(): void {
    if (!this.body) return
    
    if (this.body.blocked.left || this.body.touching.left) {
      this.setVelocityX(this.baseSpeed)
    } else if (this.body.blocked.right || this.body.touching.right) {
      this.setVelocityX(-this.baseSpeed)
    } else if (this.body.velocity.x === 0) {
      this.setVelocityX(this.baseSpeed * (Math.random() > 0.5 ? 1 : -1))
    }
  }
  
  private aiFlying(delta: number): void {
    if (!this.body) return
    
    this.floatOffset += delta * this.floatSpeed
    const targetY = this.originalY + Math.sin(this.floatOffset) * this.floatAmplitude
    
    const velY = (targetY - this.y) * 2
    this.setVelocityY(Phaser.Math.Clamp(velY, -100, 100))
    
    if (this.body.blocked.left || this.body.touching.left) {
      this.setVelocityX(this.baseSpeed * 0.8)
    } else if (this.body.blocked.right || this.body.touching.right) {
      this.setVelocityX(-this.baseSpeed * 0.8)
    } else if (this.body.velocity.x === 0) {
      this.setVelocityX(this.baseSpeed * 0.8 * (Math.random() > 0.5 ? 1 : -1))
    }
  }
  
  private aiHeavy(): void {
    if (!this.body) return
    
    const players = this.scene.children.getChildren().filter(
      c => c instanceof Phaser.Physics.Arcade.Sprite && c.texture.key === 'player'
    )
    
    if (players.length > 0) {
      const targetPlayer = players[0] as Phaser.Physics.Arcade.Sprite
      const distance = Phaser.Math.Distance.Between(this.x, this.y, targetPlayer.x, targetPlayer.y)
      
      if (distance < 300) {
        const direction = targetPlayer.x > this.x ? 1 : -1
        this.setVelocityX(this.baseSpeed * direction)
        return
      }
    }
    
    this.aiNormalGround()
  }
  
  private aiBoss(): void {
    if (!this.body) return
    
    const players = this.scene.children.getChildren().filter(
      c => c instanceof Phaser.Physics.Arcade.Sprite && c.texture.key === 'player'
    )
    
    const body = this.body as Phaser.Physics.Arcade.Body
    
    if (players.length > 0 && this.aiTimer > 2000) {
      this.aiTimer = 0
      const targetPlayer = players[0] as Phaser.Physics.Arcade.Sprite
      
      if (Math.random() > 0.3) {
        const direction = targetPlayer.x > this.x ? 1 : -1
        this.setVelocityX(this.baseSpeed * 2 * direction)
      } else if (body.onFloor()) {
        this.setVelocityY(-350)
        this.emit('bossJump')
      }
    }
    
    if (this.body.blocked.left || this.body.touching.left) {
      this.setVelocityX(this.baseSpeed)
    } else if (this.body.blocked.right || this.body.touching.right) {
      this.setVelocityX(-this.baseSpeed)
    }
  }
  
  private updateAnimation(): void {
    if (!this.anims) return
    this.play(`enemy_${this.enemyType}_walk`, true)
  }
  
  private updateFrozen(delta: number): void {
    if (!this.body) return
    
    this.frozenTimer += delta
    
    this.freezeShakeTimer += delta
    if (this.freezeShakeTimer > 50) {
      this.freezeShakeTimer = 0
      const shakeX = (Math.random() - 0.5) * 2
      const shakeY = (Math.random() - 0.5) * 2
      this.setPosition(this.x + shakeX, this.y + shakeY)
    }
    
    if (this.enemyType !== 'flying') {
      this.setGravityY(GRAVITY)
    }
    
    if (this.body.blocked.down || this.body.touching.down) {
      this.setImmovable(true)
      this.setVelocityX(0)
    }
    
    this.setTint(0x88ccff)
  }
  
  public hitBySnowflake(): void {
    if (this.isFrozen) return
    
    this.health -= 1
    this.setTint(0xaaaaff)
    this.scene.time.delayedCall(100, () => {
      if (this.active) {
        this.setTint(0xffffff)
      }
    })
    
    if (this.health <= 0) {
      this.freeze()
    }
  }
  
  private freeze(): void {
    this.isFrozen = true
    this.frozenTimer = 0
    this.setVelocityX(0)
    this.setImmovable(true)
    this.setTint(0x88ccff)
    this.play(`enemy_${this.enemyType}_frozen`)
    this.emit('frozen', this)
  }
  
  public takeDamage(amount: number = 1): void {
    this.health -= amount
    this.setTint(0xff4444)
    this.scene.time.delayedCall(200, () => {
      if (this.active) {
        this.setTint(0xffffff)
      }
    })
    
    if (this.health <= 0) {
      this.die()
    }
  }
  
  public die(): void {
    this.emit('died', this)
    this.destroy()
  }
  
  public getIsFrozen(): boolean {
    return this.isFrozen
  }
}
