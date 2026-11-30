<template>
  <div class="empty-state">
    <el-empty :description="description" :image-size="120" />
    <slot />
  </div>
</template>

<script setup>
defineProps({
  description: { type: String, default: '暂无数据' }
})
</script>

<style scoped>
.empty-state {
  padding: 40px 0;
}
</style>
