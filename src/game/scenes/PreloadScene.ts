import Phaser from 'phaser'

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' })
  }
  
  preload(): void {
  }
  
  create(): void {
    this.generateAllTextures()
    
    this.time.delayedCall(100, () => {
      this.scene.start('MenuScene')
    })
  }
  
  private generateAllTextures(): void {
    this.generatePlayerTexture()
    this.generateEnemyTextures()
    this.generateSnowflakeTexture()
    this.generateSnowballTexture()
    this.generatePowerUpTextures()
  }
  
  private generatePlayerTexture(): void {
    for (let frame = 0; frame < 4; frame++) {
      const graphics = this.add.graphics()
      
      graphics.fillStyle(0xffffff, 1)
      graphics.beginPath()
      graphics.arc(16, 10, 8, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.beginPath()
      graphics.arc(16, 22, 10, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(0x000000, 1)
      graphics.beginPath()
      graphics.arc(13, 9, 2, 0, Math.PI * 2)
      graphics.fillPath()
      graphics.beginPath()
      graphics.arc(19, 9, 2, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(0xff8800, 1)
      graphics.beginPath()
      graphics.moveTo(16, 10)
      graphics.lineTo(20 + frame, 12)
      graphics.lineTo(16, 14)
      graphics.fillPath()
      
      graphics.fillStyle(0x000000, 1)
      graphics.beginPath()
      graphics.arc(16, 20, 1.5, 0, Math.PI * 2)
      graphics.fillPath()
      graphics.beginPath()
      graphics.arc(16, 26, 1.5, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.lineStyle(2, 0xcccccc, 1)
      graphics.beginPath()
      graphics.moveTo(8, 20)
      graphics.lineTo(4, 16 + frame)
      graphics.strokePath()
      graphics.beginPath()
      graphics.moveTo(24, 20)
      graphics.lineTo(28, 16 + (3 - frame))
      graphics.strokePath()
      
      const textureKey = frame === 0 ? 'player' : `player_frame_${frame}`
      graphics.generateTexture(textureKey, 32, 32)
      graphics.destroy()
    }
  }
  
  private generateEnemyTextures(): void {
    this.generateSingleEnemyTexture('enemy_normal', 0x44aa44)
    this.generateSingleEnemyTexture('enemy_flying', 0xaa44aa)
    this.generateSingleEnemyTexture('enemy_heavy', 0x4444aa)
    this.generateSingleEnemyTexture('enemy_boss', 0xaa4444)
  }
  
  private generateSingleEnemyTexture(key: string, color: number): void {
    const darkerColor = Math.floor(color * 0.7)
    
    for (let frame = 0; frame < 4; frame++) {
      const graphics = this.add.graphics()
      
      graphics.fillStyle(color, 1)
      graphics.fillRect(4, 4, 24, 24)
      
      graphics.lineStyle(2, darkerColor, 1)
      graphics.strokeRect(4, 4, 24, 24)
      
      graphics.fillStyle(0xffffff, 1)
      graphics.fillRect(8, 10, 6, 6)
      graphics.fillRect(18, 10, 6, 6)
      
      graphics.fillStyle(0x000000, 1)
      graphics.fillRect(10 + (frame % 2), 12, 3, 3)
      graphics.fillRect(20 + (frame % 2), 12, 3, 3)
      
      graphics.fillStyle(0x000000, 1)
      graphics.fillRect(10, 20, 12, 2)
      
      const textureKey = frame === 0 ? key : `${key}_frame_${frame}`
      graphics.generateTexture(textureKey, 32, 32)
      graphics.destroy()
    }
  }
  
  private generateSnowflakeTexture(): void {
    for (let frame = 0; frame < 4; frame++) {
      const graphics = this.add.graphics()
      const rotation = frame * Math.PI / 4
      
      graphics.fillStyle(0xffffff, 1)
      graphics.beginPath()
      graphics.arc(16, 16, 4, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.lineStyle(2, 0xaaddff, 1)
      for (let j = 0; j < 6; j++) {
        const angle = j * Math.PI / 3 + rotation
        const x = 16 + Math.cos(angle) * 10
        const y = 16 + Math.sin(angle) * 10
        
        graphics.beginPath()
        graphics.moveTo(16, 16)
        graphics.lineTo(x, y)
        graphics.strokePath()
      }
      
      const textureKey = frame === 0 ? 'snowflake' : `snowflake_frame_${frame}`
      graphics.generateTexture(textureKey, 32, 32)
      graphics.destroy()
    }
  }
  
  private generateSnowballTexture(): void {
    for (let frame = 0; frame < 4; frame++) {
      const graphics = this.add.graphics()
      
      graphics.fillStyle(0xffffff, 1)
      graphics.beginPath()
      graphics.arc(16, 16, 14, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(0xddffff, 1)
      graphics.beginPath()
      graphics.arc(11, 11, 4, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(0xaaccff, 1)
      graphics.beginPath()
      graphics.arc(21, 21, 3, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(0x88aadd, 0.5)
      graphics.beginPath()
      graphics.arc(8, 16, 2, 0, Math.PI * 2)
      graphics.fillPath()
      graphics.beginPath()
      graphics.arc(24, 16, 2, 0, Math.PI * 2)
      graphics.fillPath()
      graphics.beginPath()
      graphics.arc(16, 8, 2, 0, Math.PI * 2)
      graphics.fillPath()
      graphics.beginPath()
      graphics.arc(16, 24, 2, 0, Math.PI * 2)
      graphics.fillPath()
      
      const textureKey = frame === 0 ? 'snowball' : `snowball_frame_${frame}`
      graphics.generateTexture(textureKey, 32, 32)
      graphics.destroy()
    }
  }
  
  private generatePowerUpTextures(): void {
    this.generateSinglePowerUpTexture('powerup_speed', 0x44ff44, 'speed')
    this.generateSinglePowerUpTexture('powerup_fireRate', 0xff4444, 'fireRate')
    this.generateSinglePowerUpTexture('powerup_power', 0x4444ff, 'power')
    this.generateSinglePowerUpTexture('powerup_life', 0xffff44, 'life')
  }
  
  private generateSinglePowerUpTexture(key: string, color: number, type: string): void {
    const lighterColor = Math.min(0xffffff, color + 0x222222)
    
    for (let frame = 0; frame < 4; frame++) {
      const graphics = this.add.graphics()
      const scale = 1 + Math.sin(frame * Math.PI / 2) * 0.1
      
      graphics.fillStyle(lighterColor, 0.3)
      graphics.beginPath()
      graphics.arc(16, 16, 14 * scale, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(color, 1)
      graphics.beginPath()
      graphics.arc(16, 16, 10 * scale, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(0xffffff, 0.5)
      graphics.beginPath()
      graphics.arc(13, 13, 3 * scale, 0, Math.PI * 2)
      graphics.fillPath()
      
      graphics.fillStyle(0xffffff, 1)
      
      if (type === 'speed') {
        graphics.beginPath()
        graphics.moveTo(11, 16)
        graphics.lineTo(21, 13)
        graphics.lineTo(21, 19)
        graphics.fillPath()
      } else if (type === 'fireRate') {
        this.drawStarShape(graphics, 16, 16, 5, 6 * scale, 3 * scale)
      } else if (type === 'power') {
        graphics.fillRect(8, 12, 6, 8)
        graphics.fillRect(18, 12, 6, 8)
      } else if (type === 'life') {
        graphics.beginPath()
        graphics.arc(13, 14, 3, 0, Math.PI * 2)
        graphics.arc(19, 14, 3, 0, Math.PI * 2)
        graphics.fillPath()
        
        graphics.beginPath()
        graphics.moveTo(10, 16)
        graphics.lineTo(16, 24)
        graphics.lineTo(22, 16)
        graphics.fillPath()
      }
      
      const textureKey = frame === 0 ? key : `${key}_frame_${frame}`
      graphics.generateTexture(textureKey, 32, 32)
      graphics.destroy()
    }
  }
  
  private drawStarShape(
    graphics: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    spikes: number,
    outerRadius: number,
    innerRadius: number
  ): void {
    let rot = Math.PI / 2 * 3
    const step = Math.PI / spikes
    
    graphics.beginPath()
    graphics.moveTo(cx, cy - outerRadius)
    
    for (let i = 0; i < spikes; i++) {
      const x = cx + Math.cos(rot) * outerRadius
      const y = cy + Math.sin(rot) * outerRadius
      graphics.lineTo(x, y)
      rot += step
      
      const x2 = cx + Math.cos(rot) * innerRadius
      const y2 = cy + Math.sin(rot) * innerRadius
      graphics.lineTo(x2, y2)
      rot += step
    }
    
    graphics.lineTo(cx, cy - outerRadius)
    graphics.closePath()
    graphics.fillPath()
  }
}
