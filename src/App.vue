<template>
  <div id="game-container">
    <GameComponent />
  </div>
</template>

<script setup lang="ts">
import GameComponent from './components/GameComponent.vue'
</script>

<style>
#game-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #000;
}
</style>
