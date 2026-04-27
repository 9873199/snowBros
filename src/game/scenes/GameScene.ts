import Phaser from 'phaser'
import { useGameStore } from '@/stores/gameStore'
import { Player } from '../Player'
import { Enemy } from '../Enemy'
import { Snowflake } from '../Snowflake'
import { Snowball } from '../Snowball'
import { PowerUp } from '../PowerUp'
import { AudioManager } from '../AudioManager'
import { getLevel } from '../levels'
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GRAVITY,
  EnemyType,
  PowerUpType,
  LevelConfig,
  WaveConfig
} from '../types'

interface GameSceneData {
  level: number
}

export class GameScene extends Phaser.Scene {
  private gameStore!: ReturnType<typeof useGameStore>
  private audioManager!: AudioManager
  private levelConfig!: LevelConfig
  
  private players: Player[] = []
  private enemies: Enemy[] = []
  private snowflakes: Snowflake[] = []
  private snowballs: Snowball[] = []
  private powerUps: PowerUp[] = []
  private platforms: Phaser.Physics.Arcade.StaticGroup | null = null
  
  private currentWaveConfig!: WaveConfig
  
  private scoreText!: Phaser.GameObjects.Text
  private livesText!: Phaser.GameObjects.Text
  private levelText!: Phaser.GameObjects.Text
  private waveText!: Phaser.GameObjects.Text
  private comboText!: Phaser.GameObjects.Text
  private pauseOverlay!: Phaser.GameObjects.Container
  private isPaused: boolean = false
  
  private spawnQueue: { type: EnemyType; x: number; y: number }[] = []
  private spawnTimer: number = 0
  private spawnDelay: number = 800
  
  constructor() {
    super({ key: 'GameScene' })
  }
  
  init(data: GameSceneData): void {
    this.gameStore = useGameStore()
    this.audioManager = new AudioManager(this)
    
    const levelNumber = data.level || this.gameStore.currentLevel
    this.levelConfig = getLevel(levelNumber)
    this.gameStore.currentLevel = levelNumber
  }
  
  create(): void {
    this.physics.world.gravity.y = GRAVITY
    this.cameras.main.setBackgroundColor(this.levelConfig.background)
    
    this.audioManager.loadAssets()
    this.audioManager.playMusic(this.gameStore.currentLevel)
    
    this.createPlatforms()
    this.createUI()
    this.createPlayers()
    this.startWave()
    this.setupCollisions()
    this.setupInput()
    
    this.gameStore.state = 'playing'
    this.gameStore.levelStartTime = Date.now()
  }
  
  update(_time: number, delta: number): void {
    if (this.gameStore.state === 'paused' || this.isPaused) {
      return
    }
    
    if (this.gameStore.state === 'playing') {
      this.gameStore.updateLevelTime()
      
      this.updatePlayers(delta)
      this.updateEnemies(delta)
      this.updateSnowflakes(delta)
      this.updateSnowballs(delta)
      this.updatePowerUps(delta)
      this.updateWaveSpawning(delta)
      this.updateUI()
      
      this.checkWaveComplete()
    }
  }
  
  private createPlatforms(): void {
    this.platforms = this.physics.add.staticGroup()
    
    for (const platform of this.levelConfig.platforms) {
      const graphics = this.add.graphics()
      if (platform.isBreakable) {
        graphics.fillStyle(0x88aadd, 1)
      } else {
        graphics.fillStyle(0x666688, 1)
      }
      graphics.fillRect(platform.x, platform.y, platform.width, platform.height)
      graphics.lineStyle(2, 0x8888aa, 1)
      graphics.strokeRect(platform.x, platform.y, platform.width, platform.height)
      
      graphics.generateTexture(
        `platform_${platform.x}_${platform.y}`,
        platform.width,
        platform.height
      )
      
      const sprite = this.platforms.create(
        platform.x + platform.width / 2,
        platform.y + platform.height / 2,
        `platform_${platform.x}_${platform.y}`
      ) as Phaser.Physics.Arcade.Sprite
      
      sprite.setDisplaySize(platform.width, platform.height)
      sprite.setSize(platform.width, platform.height)
      
      sprite.setData('isBreakable', platform.isBreakable || false)
      sprite.setData('isPit', platform.isPit || false)
      
      sprite.refreshBody()
      graphics.destroy()
    }
  }
  
  private createUI(): void {
    const style = {
      fontSize: '20px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3
    }
    
    this.scoreText = this.add.text(20, 20, `分数: ${this.gameStore.score}`, style)
    this.scoreText.setScrollFactor(0)
    this.scoreText.setDepth(100)
    
    this.livesText = this.add.text(20, 50, `生命: ${'❤'.repeat(this.gameStore.lives)}`, style)
    this.livesText.setScrollFactor(0)
    this.livesText.setDepth(100)
    
    this.levelText = this.add.text(
      GAME_WIDTH - 20,
      20,
      `关卡 ${this.gameStore.currentLevel}: ${this.levelConfig.name}`,
      style
    )
    this.levelText.setScrollFactor(0)
    this.levelText.setDepth(100)
    this.levelText.setOrigin(1, 0)
    
    this.waveText = this.add.text(
      GAME_WIDTH - 20,
      50,
      `波次 ${this.gameStore.currentWave}/${this.gameStore.totalWaves}`,
      style
    )
    this.waveText.setScrollFactor(0)
    this.waveText.setDepth(100)
    this.waveText.setOrigin(1, 0)
    
    this.comboText = this.add.text(
      GAME_WIDTH / 2,
      30,
      '',
      { ...style, fontSize: '24px', color: '#ffff00' }
    )
    this.comboText.setScrollFactor(0)
    this.comboText.setDepth(100)
    this.comboText.setOrigin(0.5, 0)
    
    this.createPauseOverlay()
  }
  
  private createPauseOverlay(): void {
    this.pauseOverlay = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2)
    this.pauseOverlay.setDepth(200)
    this.pauseOverlay.setVisible(false)
    
    const background = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7)
    background.setOrigin(0.5)
    this.pauseOverlay.add(background)
    
    const title = this.add.text(0, -80, '游戏暂停', {
      fontSize: '48px',
      fontFamily: 'Arial Black',
      color: '#ffffff'
    }).setOrigin(0.5)
    this.pauseOverlay.add(title)
    
    const resumeText = this.add.text(0, 20, '按 ESC 继续', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#aaaaaa'
    }).setOrigin(0.5)
    this.pauseOverlay.add(resumeText)
    
    const quitText = this.add.text(0, 80, '按 Q 返回主菜单', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#888888'
    }).setOrigin(0.5)
    this.pauseOverlay.add(quitText)
  }
  
  private createPlayers(): void {
    const startPositions = this.levelConfig.playerStartPositions
    
    const player1 = new Player({
      scene: this,
      x: startPositions[0].x,
      y: startPositions[0].y,
      playerNumber: 1
    })
    this.players.push(player1)
    
    player1.on('shoot', (p: Player) => this.playerShoot(p))
    player1.on('damage', () => this.playerTakeDamage())
    
    if (this.gameStore.isCoop && startPositions.length > 1) {
      const player2 = new Player({
        scene: this,
        x: startPositions[1].x,
        y: startPositions[1].y,
        playerNumber: 2
      })
      this.players.push(player2)
      
      player2.on('shoot', (p: Player) => this.playerShoot(p))
      player2.on('damage', () => this.playerTakeDamage())
    }
  }
  
  private setupCollisions(): void {
    for (const player of this.players) {
      if (this.platforms) {
        this.physics.add.collider(player, this.platforms)
      }
      
      this.physics.add.collider(
        player,
        this.enemies,
        (p, e) => this.playerEnemyCollide(p as Player, e as Enemy),
        undefined,
        this
      )
      
      this.physics.add.overlap(
        player,
        this.snowballs,
        (p, s) => this.playerSnowballOverlap(p as Player, s as Snowball),
        undefined,
        this
      )
      
      this.physics.add.overlap(
        player,
        this.powerUps,
        (p, pu) => this.playerPowerUpCollide(p as Player, pu as PowerUp),
        undefined,
        this
      )
    }
    
    if (this.platforms) {
      this.physics.add.collider(this.enemies, this.platforms)
      this.physics.add.collider(this.snowballs, this.platforms)
      this.physics.add.collider(this.powerUps, this.platforms)
    }
    
    this.physics.add.overlap(
      this.snowflakes,
      this.enemies,
      (s, e) => this.snowflakeEnemyCollide(s as Snowflake, e as Enemy),
      undefined,
      this
    )
    
    this.physics.add.collider(
      this.snowballs,
      this.enemies,
      (s, e) => this.snowballEnemyCollide(s as Snowball, e as Enemy),
      undefined,
      this
    )
    
    this.physics.add.overlap(
      this.snowballs,
      this.snowballs,
      (s1, s2) => this.snowballSnowballCollide(s1 as Snowball, s2 as Snowball),
      undefined,
      this
    )
  }
  
  private setupInput(): void {
    this.input.keyboard!.on('keydown-ESC', () => {
      this.togglePause()
    })
    
    this.input.keyboard!.on('keydown-Q', () => {
      if (this.isPaused) {
        this.quitToMenu()
      }
    })
  }
  
  private updatePlayers(delta: number): void {
    for (const player of this.players) {
      if (player.active) {
        player.update(delta, this.gameStore.speedBoost, this.gameStore.fireRateBoost)
        
        if (player.y > GAME_HEIGHT + 50) {
          this.playerFall(player)
        }
      }
    }
  }
  
  private updateEnemies(delta: number): void {
    for (const enemy of this.enemies) {
      if (enemy.active) {
        enemy.update(delta)
        
        if (enemy.getIsFrozen() && !enemy.getData('converted')) {
          this.convertToSnowball(enemy)
        }
        
        if (enemy.y > GAME_HEIGHT + 50) {
          enemy.destroy()
          this.removeEnemy(enemy)
        }
      }
    }
  }
  
  private updateSnowflakes(delta: number): void {
    for (const snowflake of this.snowflakes) {
      if (snowflake.active) {
        snowflake.update(delta)
      }
    }
    
    this.snowflakes = this.snowflakes.filter(s => s.active)
  }
  
  private updateSnowballs(delta: number): void {
    for (const snowball of this.snowballs) {
      if (snowball.active) {
        snowball.update(delta)
        
        if (snowball.y > GAME_HEIGHT + 50) {
          snowball.fallIntoPit()
        }
      }
    }
    
    this.snowballs = this.snowballs.filter(s => s.active)
  }
  
  private updatePowerUps(delta: number): void {
    for (const powerUp of this.powerUps) {
      if (powerUp.active) {
        powerUp.update(delta)
      }
    }
    
    this.powerUps = this.powerUps.filter(p => p.active)
  }
  
  private updateWaveSpawning(delta: number): void {
    if (this.spawnQueue.length === 0) return
    
    this.spawnTimer += delta
    
    if (this.spawnTimer >= this.spawnDelay) {
      this.spawnTimer = 0
      
      const toSpawn = this.spawnQueue.shift()
      if (toSpawn) {
        this.spawnEnemy(toSpawn.type, toSpawn.x, toSpawn.y)
      }
    }
  }
  
  private updateUI(): void {
    this.scoreText.setText(`分数: ${this.gameStore.score}`)
    this.livesText.setText(`生命: ${'❤'.repeat(this.gameStore.lives)}${'♡'.repeat(Math.max(0, this.gameStore.maxLives - this.gameStore.lives))}`)
    this.waveText.setText(`波次 ${this.gameStore.currentWave}/${this.gameStore.totalWaves}`)
    
    if (this.gameStore.combo > 0 && this.gameStore.comboMultiplier > 1) {
      this.comboText.setText(`连击 x${this.gameStore.comboMultiplier} (${this.gameStore.combo}连)`)
      this.comboText.setAlpha(1)
    } else {
      this.comboText.setAlpha(0)
    }
    
    const statusEffects: string[] = []
    if (this.gameStore.speedBoost) statusEffects.push('⚡加速')
    if (this.gameStore.fireRateBoost) statusEffects.push('🔥速射')
    if (this.gameStore.snowballPower) statusEffects.push('❄威力')
    
    if (statusEffects.length > 0) {
      this.comboText.setText(statusEffects.join(' '))
      this.comboText.setAlpha(0.8)
    }
  }
  
  private startWave(): void {
    const waveIndex = this.gameStore.currentWave - 1
    if (waveIndex >= this.levelConfig.waves.length) {
      this.levelComplete()
      return
    }
    
    this.currentWaveConfig = this.levelConfig.waves[waveIndex]
    
    this.showWaveAnnouncement()
    
    this.spawnQueue = []
    
    for (const enemyGroup of this.currentWaveConfig.enemies) {
      for (let i = 0; i < enemyGroup.count; i++) {
        const x = 100 + Math.random() * (GAME_WIDTH - 200)
        const y = 50 + Math.random() * 100
        
        this.spawnQueue.push({
          type: enemyGroup.type,
          x,
          y
        })
      }
    }
    
    const totalEnemies = this.currentWaveConfig.enemies.reduce((sum, g) => sum + g.count, 0)
    this.gameStore.setEnemiesRemaining(totalEnemies)
  }
  
  private showWaveAnnouncement(): void {
    const centerX = GAME_WIDTH / 2
    const centerY = GAME_HEIGHT / 2
    
    const isBoss = this.currentWaveConfig.isBoss
    
    const announcement = this.add.text(
      centerX,
      centerY - 50,
      isBoss ? '⚠ BOSS 波次 ⚠' : `第 ${this.gameStore.currentWave} 波`,
      {
        fontSize: isBoss ? '56px' : '48px',
        fontFamily: 'Arial Black',
        color: isBoss ? '#ff4444' : '#ffff44',
        stroke: '#000000',
        strokeThickness: 6
      }
    ).setOrigin(0.5)
    
    announcement.setDepth(150)
    
    this.tweens.add({
      targets: announcement,
      alpha: { from: 0, to: 1 },
      scale: { from: 0.5, to: 1 },
      duration: 500,
      yoyo: true,
      hold: 1000,
      onComplete: () => {
        announcement.destroy()
      }
    })
  }
  
  private spawnEnemy(type: EnemyType, x: number, y: number): void {
    const enemy = new Enemy({
      scene: this,
      x,
      y,
      type
    })
    
    this.enemies.push(enemy)
    
    enemy.on('died', (e: Enemy) => this.onEnemyDied(e))
    enemy.on('frozen', (e: Enemy) => this.onEnemyFrozen(e))
  }
  
  private checkWaveComplete(): void {
    if (this.spawnQueue.length > 0) return
    
    const activeEnemies = this.enemies.filter(e => e.active && !e.getIsFrozen())
    const frozenEnemies = this.enemies.filter(e => e.active && e.getIsFrozen())
    
    if (activeEnemies.length === 0 && frozenEnemies.length === 0 && this.gameStore.enemiesRemaining <= 0) {
      this.nextWave()
    }
  }
  
  private nextWave(): void {
    this.gameStore.nextWave()
    
    if (this.gameStore.currentWave > this.gameStore.totalWaves) {
      this.levelComplete()
    } else {
      this.gameStore.resetCombo()
      this.startWave()
    }
  }
  
  private levelComplete(): void {
    this.audioManager.playLevelComplete()
    this.gameStore.state = 'levelcomplete'
    
    const centerX = GAME_WIDTH / 2
    const centerY = GAME_HEIGHT / 2
    
    const overlay = this.add.rectangle(centerX, centerY, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7)
    overlay.setDepth(200)
    
    this.add.text(centerX, centerY - 100, '关卡完成!', {
      fontSize: '48px',
      fontFamily: 'Arial Black',
      color: '#44ff44'
    }).setOrigin(0.5).setDepth(201)
    
    this.add.text(
      centerX,
      centerY - 20,
      `分数: ${this.gameStore.score}\n最高连击: ${this.gameStore.maxCombo}\n用时: ${Math.floor(this.gameStore.levelTime / 60)}:${(this.gameStore.levelTime % 60).toString().padStart(2, '0')}`,
      {
        fontSize: '24px',
        fontFamily: 'Arial',
        color: '#ffffff',
        align: 'center'
      }
    ).setOrigin(0.5).setDepth(201)
    
    this.add.text(centerX, centerY + 80, '按 空格 继续', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#aaaaaa'
    }).setOrigin(0.5).setDepth(201)
    
    this.input.keyboard!.once('keydown-SPACE', () => {
      this.nextLevel()
    })
  }
  
  private nextLevel(): void {
    if (this.gameStore.currentLevel >= this.gameStore.totalLevels) {
      this.gameStore.state = 'victory'
      this.victory()
    } else {
      this.scene.restart({ level: this.gameStore.currentLevel + 1 })
    }
  }
  
  private victory(): void {
    const centerX = GAME_WIDTH / 2
    const centerY = GAME_HEIGHT / 2
    
    this.children.removeAll(true)
    
    this.add.rectangle(centerX, centerY, GAME_WIDTH, GAME_HEIGHT, 0x001122, 1)
    
    this.add.text(centerX, centerY - 150, '🎮 恭喜通关! 🎮', {
      fontSize: '56px',
      fontFamily: 'Arial Black',
      color: '#ffff44'
    }).setOrigin(0.5)
    
    this.add.text(centerX, centerY - 50, `最终分数: ${this.gameStore.score}`, {
      fontSize: '32px',
      fontFamily: 'Arial',
      color: '#ffffff'
    }).setOrigin(0.5)
    
    this.add.text(centerX, centerY, `最高连击: ${this.gameStore.maxCombo}`, {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#aaaaaa'
    }).setOrigin(0.5)
    
    this.add.text(centerX, centerY + 100, '按 任意键 返回主菜单', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#888888'
    }).setOrigin(0.5)
    
    this.input.keyboard!.once('keydown', () => {
      this.quitToMenu()
    })
  }
  
  private gameOver(): void {
    this.audioManager.playGameOver()
    this.gameStore.state = 'gameover'
    
    const centerX = GAME_WIDTH / 2
    const centerY = GAME_HEIGHT / 2
    
    this.add.rectangle(centerX, centerY, GAME_WIDTH, GAME_HEIGHT, 0x220000, 0.8).setDepth(200)
    
    this.add.text(centerX, centerY - 100, '游戏结束', {
      fontSize: '56px',
      fontFamily: 'Arial Black',
      color: '#ff4444'
    }).setOrigin(0.5).setDepth(201)
    
    this.add.text(centerX, centerY - 20, `最终分数: ${this.gameStore.score}`, {
      fontSize: '32px',
      fontFamily: 'Arial',
      color: '#ffffff'
    }).setOrigin(0.5).setDepth(201)
    
    this.add.text(centerX, centerY + 80, '按 空格 重试', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#aaaaaa'
    }).setOrigin(0.5).setDepth(201)
    
    this.add.text(centerX, centerY + 120, '按 Q 返回主菜单', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#888888'
    }).setOrigin(0.5).setDepth(201)
    
    this.input.keyboard!.once('keydown-SPACE', () => {
      this.restartLevel()
    })
    
    this.input.keyboard!.once('keydown-Q', () => {
      this.quitToMenu()
    })
  }
  
  private restartLevel(): void {
    this.gameStore.resetGame()
    this.scene.restart({ level: 1 })
  }
  
  private quitToMenu(): void {
    this.audioManager.stopMusic()
    this.gameStore.state = 'menu'
    this.scene.start('MenuScene')
  }
  
  private togglePause(): void {
    this.isPaused = !this.isPaused
    this.pauseOverlay.setVisible(this.isPaused)
    
    if (this.isPaused) {
      this.gameStore.state = 'paused'
      this.physics.pause()
    } else {
      this.gameStore.state = 'playing'
      this.physics.resume()
    }
  }
  
  private playerShoot(player: Player): void {
    this.audioManager.playShoot()
    
    const direction = player.direction
    const offsetX = direction === 'right' ? 20 : -20
    
    const snowflake = new Snowflake({
      scene: this,
      x: player.x + offsetX,
      y: player.y - 5,
      direction,
      powerBoost: this.gameStore.snowballPower
    })
    
    this.snowflakes.push(snowflake)
  }
  
  private playerTakeDamage(): void {
    this.audioManager.playPlayerDamage()
    this.gameStore.loseLife()
    
    if (this.gameStore.lives <= 0) {
      this.gameOver()
    }
  }
  
  private playerFall(player: Player): void {
    this.playerTakeDamage()
    
    const startPosition = this.levelConfig.playerStartPositions[player.playerNumber - 1]
    player.respawn(startPosition.x, startPosition.y)
  }
  
  private convertToSnowball(enemy: Enemy): void {
    enemy.setData('converted', true)
    
    const snowball = new Snowball({
      scene: this,
      x: enemy.x,
      y: enemy.y,
      frozenEnemy: enemy,
      powerBoost: this.gameStore.snowballPower
    })
    
    this.snowballs.push(snowball)
    this.removeEnemy(enemy)
    
    if (this.platforms) {
      this.physics.add.collider(snowball, this.platforms)
    }
    
    this.physics.add.collider(
      snowball,
      this.enemies,
      (s, e) => this.snowballEnemyCollide(s as Snowball, e as Enemy),
      undefined,
      this
    )
  }
  
  private playerEnemyCollide(player: Player, enemy: Enemy): void {
    if (enemy.getIsFrozen()) return
    if (player.isInvincible) return
    
    player.takeDamage()
  }
  
  private playerSnowballOverlap(player: Player, snowball: Snowball): void {
    if (!snowball.canBePushed()) return
    
    const playerCenter = player.x
    const snowballCenter = snowball.x
    const distance = snowballCenter - playerCenter
    
    const playerDirection = player.direction
    
    if (playerDirection === 'right' && distance > 0 && distance < 40) {
      if (Math.abs(player.body?.velocity.x || 0) > 0) {
        snowball.push('right')
      }
    } else if (playerDirection === 'left' && distance < 0 && distance > -40) {
      if (Math.abs(player.body?.velocity.x || 0) > 0) {
        snowball.push('left')
      }
    }
  }
  
  private playerPowerUpCollide(_player: Player, powerUp: PowerUp): void {
    if (powerUp.isCollected) return
    
    this.audioManager.playPowerUp()
    powerUp.collect()
    
    const type = powerUp.getType()
    this.gameStore.applyPowerUp(type)
    
    this.showPowerUpText(type)
  }
  
  private showPowerUpText(type: PowerUpType): void {
    const messages: Record<PowerUpType, string> = {
      speed: '⚡ 移动速度提升!',
      fireRate: '🔥 射击速度提升!',
      power: '❄ 雪球威力提升!',
      life: '❤ 生命+1!'
    }
    
    const text = this.add.text(
      GAME_WIDTH / 2,
      100,
      messages[type],
      {
        fontSize: '28px',
        fontFamily: 'Arial Black',
        color: '#ffff00',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setDepth(100)
    
    this.tweens.add({
      targets: text,
      y: text.y - 50,
      alpha: { from: 1, to: 0 },
      duration: 1500,
      onComplete: () => {
        text.destroy()
      }
    })
  }
  
  private snowflakeEnemyCollide(snowflake: Snowflake, enemy: Enemy): void {
    if (!snowflake.isActive || enemy.getIsFrozen()) return
    
    this.audioManager.playHit()
    snowflake.hitEnemy()
    enemy.hitBySnowflake()
  }
  
  private snowballEnemyCollide(snowball: Snowball, enemy: Enemy): void {
    if (!snowball.getIsRolling()) return
    if (enemy.getIsFrozen()) return
    
    this.audioManager.playEnemyDie()
    snowball.hitEnemy()
    enemy.die()
    
    this.gameStore.enemyKilled()
    this.spawnPowerUp(enemy.x, enemy.y)
  }
  
  private snowballSnowballCollide(snowball1: Snowball, snowball2: Snowball): void {
    if (!snowball1.getIsRolling() && !snowball2.getIsRolling()) return
    
    if (snowball1.getIsRolling() && snowball2.getIsRolling()) {
      snowball1.destroy()
      snowball2.destroy()
      return
    }
    
    const rolling = snowball1.getIsRolling() ? snowball1 : snowball2
    const stationary = snowball1.getIsRolling() ? snowball2 : snowball1
    
    if (stationary.canBePushed()) {
      stationary.push(rolling.getRollDirection())
    }
  }
  
  private onEnemyDied(enemy: Enemy): void {
    this.removeEnemy(enemy)
  }
  
  private onEnemyFrozen(_enemy: Enemy): void {
    // 已在 convertToSnowball 中处理
  }
  
  private removeEnemy(enemy: Enemy): void {
    const index = this.enemies.indexOf(enemy)
    if (index > -1) {
      this.enemies.splice(index, 1)
    }
  }
  
  private spawnPowerUp(x: number, y: number): void {
    if (Math.random() > 0.3) return
    
    const types: PowerUpType[] = ['speed', 'fireRate', 'power', 'life']
    const weights = [0.3, 0.3, 0.3, 0.1]
    
    let random = Math.random()
    let selectedType: PowerUpType = 'speed'
    
    for (let i = 0; i < types.length; i++) {
      random -= weights[i]
      if (random <= 0) {
        selectedType = types[i]
        break
      }
    }
    
    const powerUp = new PowerUp({
      scene: this,
      x,
      y,
      type: selectedType
    })
    
    this.powerUps.push(powerUp)
    
    if (this.platforms) {
      this.physics.add.collider(powerUp, this.platforms)
    }
  }
}
