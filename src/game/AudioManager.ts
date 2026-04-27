import Phaser from 'phaser'

export class AudioManager {
  private scene: Phaser.Scene
  private sounds: Map<string, Phaser.Sound.BaseSound> = new Map()
  private music: Phaser.Sound.BaseSound | null = null
  private isMuted: boolean = false
  private musicVolume: number = 0.5
  private sfxVolume: number = 0.7
  
  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }
  
  private getAudioContext(): AudioContext | null {
    const soundManager = this.scene.sound
    if ('context' in soundManager) {
      return (soundManager as unknown as { context: AudioContext }).context
    }
    return null
  }
  
  private isAudioContextValid(audioContext: AudioContext): boolean {
    return audioContext && audioContext.state !== 'closed'
  }
  
  private tryResumeAudioContext(): void {
    try {
      const audioContext = this.getAudioContext()
      if (audioContext && this.isAudioContextValid(audioContext) && audioContext.state === 'suspended') {
        audioContext.resume().catch(() => {})
      }
    } catch (e) {
    }
  }
  
  public loadAssets(): void {
    this.tryResumeAudioContext()
  }
  
  public playShoot(): void {
    this.playSFX('shoot')
  }
  
  public playJump(): void {
    this.playSFX('jump')
  }
  
  public playHit(): void {
    this.playSFX('hit')
  }
  
  public playEnemyDie(): void {
    this.playSFX('enemy_die')
  }
  
  public playSnowballRoll(): void {
    this.playSFX('snowball_roll')
  }
  
  public playSnowballBreak(): void {
    this.playSFX('snowball_break')
  }
  
  public playPowerUp(): void {
    this.playSFX('powerup')
  }
  
  public playPlayerDamage(): void {
    this.playSFX('player_damage')
  }
  
  public playLevelComplete(): void {
    this.playSFX('level_complete')
  }
  
  public playGameOver(): void {
    this.playSFX('game_over')
  }
  
  private playSFX(key: string): void {
    if (this.isMuted) return
    
    try {
      const sound = this.scene.sound.add(key, {
        volume: this.sfxVolume
      })
      sound.play()
      
      this.sounds.set(key + '_' + Date.now(), sound)
    } catch (e) {
      this.createSyntheticSound(key)
    }
  }
  
  private createSyntheticSound(key: string): void {
    try {
      const audioContext = this.getAudioContext()
      
      if (!audioContext || !this.isAudioContextValid(audioContext)) return
      
      this.tryResumeAudioContext()
      
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      switch (key) {
        case 'shoot':
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.2)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.2)
          break
          
        case 'jump':
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.15)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.2, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.15)
          break
          
        case 'hit':
          oscillator.type = 'square' as OscillatorType
          oscillator.frequency.setValueAtTime(440, audioContext.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(110, audioContext.currentTime + 0.1)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.25, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.1)
          break
          
        case 'enemy_die':
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.4)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.4)
          break
          
        case 'powerup':
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(523, audioContext.currentTime)
          oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1)
          oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.3)
          break
          
        case 'player_damage':
          oscillator.type = 'sawtooth' as OscillatorType
          oscillator.frequency.setValueAtTime(200, audioContext.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.3)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.4, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.3)
          break
          
        case 'level_complete':
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(523, audioContext.currentTime)
          oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.15)
          oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.3)
          oscillator.frequency.setValueAtTime(1047, audioContext.currentTime + 0.45)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.6)
          break
          
        case 'game_over':
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(392, audioContext.currentTime)
          oscillator.frequency.setValueAtTime(330, audioContext.currentTime + 0.2)
          oscillator.frequency.setValueAtTime(262, audioContext.currentTime + 0.4)
          oscillator.frequency.setValueAtTime(196, audioContext.currentTime + 0.6)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.8)
          break
          
        default:
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(440, audioContext.currentTime)
          gainNode.gain.setValueAtTime(this.sfxVolume * 0.2, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
          oscillator.start()
          oscillator.stop(audioContext.currentTime + 0.1)
      }
    } catch (e) {
    }
  }
  
  public playMusic(level: number): void {
    if (this.isMuted) return
    
    const audioContext = this.getAudioContext()
    
    if (!audioContext || !this.isAudioContextValid(audioContext)) return
    
    if (this.music) {
      try {
        (this.music as Phaser.Sound.WebAudioSound).stop()
      } catch (e) {
      }
    }
    
    this.playBackgroundMusic(level)
  }
  
  private playBackgroundMusic(level: number): void {
    try {
      const audioContext = this.getAudioContext()
      
      if (!audioContext || !this.isAudioContextValid(audioContext)) return
      
      this.tryResumeAudioContext()
      
      const notes = [
        { freq: 262, duration: 0.3 },
        { freq: 294, duration: 0.3 },
        { freq: 330, duration: 0.3 },
        { freq: 349, duration: 0.3 },
        { freq: 392, duration: 0.3 },
        { freq: 440, duration: 0.3 },
        { freq: 494, duration: 0.3 },
        { freq: 523, duration: 0.3 }
      ]
      
      let noteIndex = 0
      const baseFreq = 200 + (level * 50)
      
      const playNote = () => {
        try {
          const audioCtx = this.getAudioContext()
          if (!audioCtx || !this.isAudioContextValid(audioCtx)) {
            return
          }
          
          this.tryResumeAudioContext()
          
          const oscillator = audioCtx.createOscillator()
          const gainNode = audioCtx.createGain()
          
          oscillator.connect(gainNode)
          gainNode.connect(audioCtx.destination)
          
          oscillator.type = 'sine' as OscillatorType
          oscillator.frequency.setValueAtTime(notes[noteIndex].freq + baseFreq, audioCtx.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(
            notes[(noteIndex + 1) % notes.length].freq + baseFreq,
            audioCtx.currentTime + notes[noteIndex].duration
          )
          
          gainNode.gain.setValueAtTime(this.musicVolume * 0.15, audioCtx.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + notes[noteIndex].duration)
          
          oscillator.start()
          oscillator.stop(audioCtx.currentTime + notes[noteIndex].duration)
          
          noteIndex = (noteIndex + 1) % notes.length
          
          setTimeout(() => {
            if (this.scene && this.scene.sound) {
              playNote()
            }
          }, notes[noteIndex].duration * 1000)
        } catch (e) {
        }
      }
      
      playNote()
    } catch (e) {
    }
  }
  
  public stopMusic(): void {
    if (this.music) {
      try {
        (this.music as Phaser.Sound.WebAudioSound).stop()
      } catch (e) {
      }
      this.music = null
    }
  }
  
  public toggleMute(): boolean {
    this.isMuted = !this.isMuted
    return this.isMuted
  }
  
  public setMusicVolume(volume: number): void {
    this.musicVolume = Phaser.Math.Clamp(volume, 0, 1)
  }
  
  public setSFXVolume(volume: number): void {
    this.sfxVolume = Phaser.Math.Clamp(volume, 0, 1)
  }
  
  public getIsMuted(): boolean {
    return this.isMuted
  }
}
