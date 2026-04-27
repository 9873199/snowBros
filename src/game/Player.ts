import Phaser from 'phaser'
import {
  PLAYER_SPEED,
  PLAYER_JUMP_VELOCITY,
  PLAYER_FIRE_RATE,
  PLAYER_INVINCIBLE_TIME,
  Direction,
  PlayerNumber
} from './types'

export interface PlayerConfig {
  scene: Phaser.Scene
  x: number
  y: number
  playerNumber: PlayerNumber
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  public playerNumber: PlayerNumber
  public isJumping: boolean = false
  public isGrounded: boolean = false
  public isInvincible: boolean = false
  private invincibleTimer: number = 0
  public direction: Direction = 'right'
  public canShoot: boolean = true
  private shootCooldown: number = 0
  private baseSpeed: number = PLAYER_SPEED
  private baseFireRate: number = PLAYER_FIRE_RATE
  
  private moveKeys!: {
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
    up: Phaser.Input.Keyboard.Key
    shoot: Phaser.Input.Keyboard.Key
  }
  
  private blinkTimer: number = 0
  
  constructor(config: PlayerConfig) {
    super(config.scene, config.x, config.y, 'player')
    this.playerNumber = config.playerNumber
    
    this.scene.physics.add.existing(this)
    this.scene.add.existing(this)
    
    this.setCollideWorldBounds(true)
    this.setBounce(0)
    this.setDragX(600)
    this.setMaxVelocity(400, 500)
    this.setSize(24, 32)
    this.setOffset(4, 0)
    
    this.setupInput()
    this.createAnimations()
  }
  
  private setupInput(): void {
    const input = this.scene.input.keyboard!
    
    if (this.playerNumber === 1) {
      this.moveKeys = {
        left: input.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: input.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        up: input.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        shoot: input.addKey(Phaser.Input.Keyboard.KeyCodes.J)
      }
    } else {
      this.moveKeys = {
        left: input.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: input.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        up: input.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        shoot: input.addKey(Phaser.Input.Keyboard.KeyCodes.NUMPAD_ZERO)
      }
    }
    
    const space = input.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    if (this.playerNumber === 1) {
      this.moveKeys.up = space
    }
  }
  
  private createAnimations(): void {
    if (!this.scene.anims.exists('player_walk')) {
      this.scene.anims.create({
        key: 'player_walk',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
        frameRate: 10,
        repeat: -1
      })
    }
    
    if (!this.scene.anims.exists('player_idle')) {
      this.scene.anims.create({
        key: 'player_idle',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 10
      })
    }
    
    if (!this.scene.anims.exists('player_jump')) {
      this.scene.anims.create({
        key: 'player_jump',
        frames: [{ key: 'player', frame: 1 }],
        frameRate: 10
      })
    }
  }
  
  public update(delta: number, speedBoost: boolean, fireRateBoost: boolean): void {
    const speed = speedBoost ? this.baseSpeed * 1.5 : this.baseSpeed
    const fireRate = fireRateBoost ? this.baseFireRate * 0.5 : this.baseFireRate
    
    this.handleMovement(speed)
    this.handleJumping()
    this.handleShooting(fireRate, delta)
    this.handleInvincibility(delta)
    this.handleAnimation()
    
    if (this.isInvincible) {
      this.blinkTimer += delta
      if (this.blinkTimer > 100) {
        this.blinkTimer = 0
        this.setVisible(!this.visible)
      }
    } else {
      this.setVisible(true)
    }
    
    if (this.body && this.body.velocity.x > 0) {
      this.direction = 'right'
    } else if (this.body && this.body.velocity.x < 0) {
      this.direction = 'left'
    }
  }
  
  private handleMovement(speed: number): void {
    if (!this.body) return
    
    if (this.moveKeys.left.isDown) {
      this.setVelocityX(-speed)
      this.setFlipX(true)
    } else if (this.moveKeys.right.isDown) {
      this.setVelocityX(speed)
      this.setFlipX(false)
    } else {
      this.setVelocityX(0)
    }
    
    const body = this.body as Phaser.Physics.Arcade.Body
    this.isGrounded = body.onFloor() || body.touching.down
    this.isJumping = !this.isGrounded
  }
  
  private handleJumping(): void {
    if (!this.body) return
    
    if (Phaser.Input.Keyboard.JustDown(this.moveKeys.up) && this.isGrounded) {
      this.setVelocityY(PLAYER_JUMP_VELOCITY)
      this.isJumping = true
      this.playJumpEffect()
    }
  }
  
  private handleShooting(fireRate: number, delta: number): void {
    if (!this.canShoot) {
      this.shootCooldown -= delta
      if (this.shootCooldown <= 0) {
        this.canShoot = true
        this.shootCooldown = 0
      }
    }
    
    if (Phaser.Input.Keyboard.JustDown(this.moveKeys.shoot) && this.canShoot) {
      this.emit('shoot', this)
      this.canShoot = false
      this.shootCooldown = fireRate
      this.playShootEffect()
    }
  }
  
  private handleInvincibility(delta: number): void {
    if (this.isInvincible) {
      this.invincibleTimer -= delta
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false
        this.invincibleTimer = 0
        this.setAlpha(1)
      }
    }
  }
  
  private handleAnimation(): void {
    if (!this.anims) return
    
    if (!this.isGrounded) {
      this.play('player_jump', true)
    } else if (Math.abs(this.body?.velocity.x || 0) > 0) {
      this.play('player_walk', true)
    } else {
      this.play('player_idle', true)
    }
  }
  
  public takeDamage(): void {
    if (this.isInvincible) return
    
    this.isInvincible = true
    this.invincibleTimer = PLAYER_INVINCIBLE_TIME
    this.setVelocity(0, -200)
    this.setAlpha(0.7)
    this.emit('damage', this)
  }
  
  private playJumpEffect(): void {
  }
  
  private playShootEffect(): void {
  }
  
  public respawn(x: number, y: number): void {
    this.setPosition(x, y)
    this.setVelocity(0, 0)
    this.isInvincible = true
    this.invincibleTimer = PLAYER_INVINCIBLE_TIME
  }
}
