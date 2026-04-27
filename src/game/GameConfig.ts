import Phaser from 'phaser'
import { PreloadScene, MenuScene, GameScene } from './scenes'
import { GAME_WIDTH, GAME_HEIGHT } from './types'

export const createGameConfig = (
  parent: HTMLElement
): Phaser.Types.Core.GameConfig => {
  return {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent: parent,
    backgroundColor: '#1a1a2e',
    
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false
      }
    },
    
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      min: {
        width: GAME_WIDTH / 2,
        height: GAME_HEIGHT / 2
      },
      max: {
        width: GAME_WIDTH * 2,
        height: GAME_HEIGHT * 2
      }
    },
    
    scene: [PreloadScene, MenuScene, GameScene],
    
    render: {
      pixelArt: true,
      antialias: false
    },
    
    input: {
      keyboard: true,
      mouse: true,
      touch: false
    },
    
    fps: {
      target: 60,
      forceSetTimeOut: false
    }
  }
}

export default createGameConfig
