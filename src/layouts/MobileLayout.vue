<template>
  <!-- 移动端外壳（移动端 + UI 组维护，占位） -->
  <div class="mobile-layout">
    <router-view />
  </div>
</template>

<style scoped>
.mobile-layout {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100%;
}
</style>
