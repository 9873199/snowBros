import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type GameState = 'menu' | 'playing' | 'paused' | 'gameover' | 'levelcomplete' | 'victory'
export type Difficulty = 'easy' | 'normal' | 'hard'

export const useGameStore = defineStore('game', () => {
  // 游戏状态
  const state = ref<GameState>('menu')
  const difficulty = ref<Difficulty>('normal')
  
  // 玩家状态
  const lives = ref(3)
  const maxLives = ref(5)
  const score = ref(0)
  const highScore = ref(0)
  const combo = ref(0)
  const maxCombo = ref(0)
  const comboMultiplier = ref(1)
  
  // 关卡进度
  const currentLevel = ref(1)
  const totalLevels = ref(5)
  const currentWave = ref(1)
  const totalWaves = ref(10)
  const enemiesRemaining = ref(0)
  
  // 道具效果
  const speedBoost = ref(false)
  const fireRateBoost = ref(false)
  const snowballPower = ref(false)
  
  // 计时
  const levelTime = ref(0)
  const levelStartTime = ref(0)
  
  // 双人模式
  const isCoop = ref(false)
  
  // 计算属性
  const isBossWave = computed(() => currentWave.value === 6 || currentWave.value === 10)
  const isLevelComplete = computed(() => enemiesRemaining.value <= 0 && currentWave.value >= totalWaves.value)
  const isGameOver = computed(() => lives.value <= 0)
  
  // 重置游戏
  function resetGame() {
    lives.value = 3
    score.value = 0
    combo.value = 0
    maxCombo.value = 0
    comboMultiplier.value = 1
    currentLevel.value = 1
    currentWave.value = 1
    levelTime.value = 0
    speedBoost.value = false
    fireRateBoost.value = false
    snowballPower.value = false
  }
  
  // 开始游戏
  function startGame(coop: boolean = false) {
    isCoop.value = coop
    resetGame()
    state.value = 'playing'
    levelStartTime.value = Date.now()
  }
  
  // 暂停游戏
  function pauseGame() {
    if (state.value === 'playing') {
      state.value = 'paused'
    }
  }
  
  // 继续游戏
  function resumeGame() {
    if (state.value === 'paused') {
      state.value = 'playing'
    }
  }
  
  // 增加分数
  function addScore(points: number) {
    const finalPoints = Math.floor(points * comboMultiplier.value)
    score.value += finalPoints
    
    if (score.value > highScore.value) {
      highScore.value = score.value
    }
    
    // 更新连击
    combo.value += 1
    if (combo.value > maxCombo.value) {
      maxCombo.value = combo.value
    }
    
    // 连击倍率
    if (combo.value >= 5) {
      comboMultiplier.value = 5
    } else if (combo.value >= 3) {
      comboMultiplier.value = 2
    } else {
      comboMultiplier.value = 1
    }
  }
  
  // 重置连击
  function resetCombo() {
    combo.value = 0
    comboMultiplier.value = 1
  }
  
  // 失去生命
  function loseLife() {
    if (lives.value > 0) {
      lives.value -= 1
      resetCombo()
      if (lives.value <= 0) {
        state.value = 'gameover'
      }
    }
  }
  
  // 获得生命
  function gainLife() {
    if (lives.value < maxLives.value) {
      lives.value += 1
    }
  }
  
  // 下一波
  function nextWave() {
    if (currentWave.value < totalWaves.value) {
      currentWave.value += 1
    } else {
      nextLevel()
    }
  }
  
  // 下一关
  function nextLevel() {
    if (currentLevel.value < totalLevels.value) {
      currentLevel.value += 1
      currentWave.value = 1
      levelStartTime.value = Date.now()
      state.value = 'levelcomplete'
    } else {
      state.value = 'victory'
    }
  }
  
  // 设置敌人数量
  function setEnemiesRemaining(count: number) {
    enemiesRemaining.value = count
  }
  
  // 减少敌人
  function enemyKilled() {
    if (enemiesRemaining.value > 0) {
      enemiesRemaining.value -= 1
      addScore(100)
    }
  }
  
  // 更新关卡时间
  function updateLevelTime() {
    levelTime.value = Math.floor((Date.now() - levelStartTime.value) / 1000)
  }
  
  // 应用道具效果
  function applyPowerUp(type: 'speed' | 'fireRate' | 'power' | 'life') {
    switch (type) {
      case 'speed':
        speedBoost.value = true
        setTimeout(() => { speedBoost.value = false }, 10000)
        break
      case 'fireRate':
        fireRateBoost.value = true
        setTimeout(() => { fireRateBoost.value = false }, 10000)
        break
      case 'power':
        snowballPower.value = true
        setTimeout(() => { snowballPower.value = false }, 10000)
        break
      case 'life':
        gainLife()
        break
    }
  }
  
  return {
    // 状态
    state,
    difficulty,
    lives,
    maxLives,
    score,
    highScore,
    combo,
    maxCombo,
    comboMultiplier,
    currentLevel,
    totalLevels,
    currentWave,
    totalWaves,
    enemiesRemaining,
    speedBoost,
    fireRateBoost,
    snowballPower,
    levelTime,
    levelStartTime,
    isCoop,
    
    // 计算属性
    isBossWave,
    isLevelComplete,
    isGameOver,
    
    // 方法
    resetGame,
    startGame,
    pauseGame,
    resumeGame,
    addScore,
    resetCombo,
    loseLife,
    gainLife,
    nextWave,
    nextLevel,
    setEnemiesRemaining,
    enemyKilled,
    updateLevelTime,
    applyPowerUp
  }
})
