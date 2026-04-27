import Phaser from 'phaser'
import { useGameStore } from '@/stores/gameStore'
import { Difficulty } from '@/stores/gameStore'

export class MenuScene extends Phaser.Scene {
  private titleText!: Phaser.GameObjects.Text
  private menuOptions!: Phaser.GameObjects.Text[]
  private selectedIndex: number = 0
  private gameStore!: ReturnType<typeof useGameStore>
  private snowflakes!: Phaser.GameObjects.Group
  
  constructor() {
    super({ key: 'MenuScene' })
  }
  
  create(): void {
    this.gameStore = useGameStore()
    
    this.cameras.main.setBackgroundColor('#1a1a2e')
    
    this.createSnowflakes()
    this.createTitle()
    this.createMenu()
    this.createControls()
    
    this.setupInput()
  }
  
  update(): void {
    this.updateSnowflakes()
  }
  
  private createSnowflakes(): void {
    this.snowflakes = this.add.group()
    
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * this.scale.width
      const y = Math.random() * this.scale.height
      const size = 2 + Math.random() * 4
      const speed = 20 + Math.random() * 40
      
      const flake = this.add.circle(x, y, size, 0xffffff, 0.6)
      flake.setData({ speed, size, oscillate: Math.random() * Math.PI * 2 })
      
      this.snowflakes.add(flake)
    }
  }
  
  private updateSnowflakes(): void {
    const children = this.snowflakes.getChildren()
    
    for (const flake of children) {
      const arc = flake as Phaser.GameObjects.Arc
      const speed = arc.getData('speed') as number
      const oscillate = arc.getData('oscillate') as number
      
      arc.y += speed * 0.016
      
      arc.setData('oscillate', oscillate + 0.02)
      arc.x += Math.sin(oscillate) * 0.5
      
      if (arc.y > this.scale.height + 10) {
        arc.y = -10
        arc.x = Math.random() * this.scale.width
      }
      
      if (arc.x < -10) {
        arc.x = this.scale.width + 10
      } else if (arc.x > this.scale.width + 10) {
        arc.x = -10
      }
    }
  }
  
  private createTitle(): void {
    const centerX = this.scale.width / 2
    
    this.titleText = this.add.text(centerX, 120, 'SNOW BROS', {
      fontSize: '64px',
      fontFamily: 'Arial Black',
      color: '#ffffff',
      stroke: '#4488ff',
      strokeThickness: 8,
      shadow: {
        offsetX: 4,
        offsetY: 4,
        color: '#000066',
        blur: 0,
        stroke: false,
        fill: true
      }
    }).setOrigin(0.5)
    
    const subtitle = this.add.text(centerX, 180, '雪人兄弟', {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: '#88ccff'
    }).setOrigin(0.5)
    
    this.tweens.add({
      targets: [this.titleText, subtitle],
      y: '-=10',
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    })
  }
  
  private createMenu(): void {
    const centerX = this.scale.width / 2
    const startY = 300
    const spacing = 60
    
    this.menuOptions = []
    
    const options = [
      { text: '单人游戏', action: () => this.startGame(false) },
      { text: '双人合作', action: () => this.startGame(true) },
      { text: '难度: 普通', action: () => this.toggleDifficulty() },
      { text: '退出游戏', action: () => this.exitGame() }
    ]
    
    options.forEach((option, index) => {
      const text = this.add.text(centerX, startY + index * spacing, option.text, {
        fontSize: '28px',
        fontFamily: 'Arial',
        color: index === 0 ? '#ffff44' : '#aaaaaa'
      }).setOrigin(0.5)
      
      text.setInteractive()
      text.on('pointerdown', option.action)
      text.on('pointerover', () => {
        this.selectOption(index)
      })
      
      this.menuOptions.push(text)
    })
  }
  
  private createControls(): void {
    const centerX = this.scale.width / 2
    
    const controls = [
      '操作说明:',
      '',
      '玩家 1:',
      '  WASD - 移动',
      '  空格 - 跳跃',
      '  J - 射击',
      '',
      '玩家 2:',
      '  方向键 - 移动',
      '  小键盘 0 - 射击'
    ]
    
    this.add.text(centerX, 520, controls.join('\n'), {
      fontSize: '14px',
      fontFamily: 'Consolas, monospace',
      color: '#888888',
      align: 'center'
    }).setOrigin(0.5)
  }
  
  private setupInput(): void {
    this.input.keyboard!.on('keydown-UP', () => {
      this.selectOption(Math.max(0, this.selectedIndex - 1))
    })
    
    this.input.keyboard!.on('keydown-DOWN', () => {
      this.selectOption(Math.min(this.menuOptions.length - 1, this.selectedIndex + 1))
    })
    
    this.input.keyboard!.on('keydown-ENTER', () => {
      this.activateSelectedOption()
    })
    
    this.input.keyboard!.on('keydown-SPACE', () => {
      this.activateSelectedOption()
    })
  }
  
  private selectOption(index: number): void {
    this.menuOptions[this.selectedIndex].setColor('#aaaaaa')
    this.selectedIndex = index
    this.menuOptions[this.selectedIndex].setColor('#ffff44')
  }
  
  private activateSelectedOption(): void {
    switch (this.selectedIndex) {
      case 0:
        this.startGame(false)
        break
      case 1:
        this.startGame(true)
        break
      case 2:
        this.toggleDifficulty()
        break
      case 3:
        this.exitGame()
        break
    }
  }
  
  private startGame(isCoop: boolean): void {
    this.gameStore.startGame(isCoop)
    this.scene.start('GameScene', { level: 1 })
  }
  
  private toggleDifficulty(): void {
    const difficulties: Difficulty[] = ['easy', 'normal', 'hard']
    const currentIndex = difficulties.indexOf(this.gameStore.difficulty)
    const nextIndex = (currentIndex + 1) % difficulties.length
    
    this.gameStore.difficulty = difficulties[nextIndex]
    
    const difficultyNames: Record<Difficulty, string> = {
      easy: '简单',
      normal: '普通',
      hard: '困难'
    }
    
    this.menuOptions[2].setText(`难度: ${difficultyNames[this.gameStore.difficulty]}`)
  }
  
  private exitGame(): void {
    if (window.electronAPI) {
      window.electronAPI.send('toMain', 'exit')
    }
  }
}
