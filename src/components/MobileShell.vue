<template>
  <div class="mobile-shell">
    <div class="phone-container">
      <!-- slot插槽 -->
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: "MobileShell"
}
</script>

<style scoped>
.mobile-shell {
  display: flex;
  justify-content: center;
  padding: 24px 0;
}
.phone-container {
  width: 375px;
  height: 667px;
  border: 12px #222 solid;
  border-radius: 36px;
  overflow-y: auto;
  background: #fff;
}
.phone-container::-webkit-scrollbar {
  width: 4px;
}
.phone-container::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 2px;
}
</style>