<template>
  <div class="game-wrapper" ref="gameContainerRef">
    <div id="game-canvas" ref="gameCanvasRef"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import Phaser from 'phaser'
import { createGameConfig } from '@/game/GameConfig'

const gameContainerRef = ref<HTMLElement | null>(null)
const gameCanvasRef = ref<HTMLElement | null>(null)
let gameInstance: Phaser.Game | null = null

onMounted(() => {
  if (gameCanvasRef.value) {
    const config = createGameConfig(gameCanvasRef.value)
    gameInstance = new Phaser.Game(config)
  }
})

onUnmounted(() => {
  if (gameInstance) {
    gameInstance.destroy(true)
    gameInstance = null
  }
})
</script>

<style scoped>
.game-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #000000;
}

#game-canvas {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

#game-canvas canvas {
  max-width: 100%;
  max-height: 100%;
  display: block;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
</style>
