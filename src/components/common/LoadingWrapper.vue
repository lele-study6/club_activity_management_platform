<script setup>
import { computed } from 'vue'
import EmptyState from '@/components/common/EmptyState.vue'

const props = defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  rows: { type: Number, default: 3 },
  tip: { type: String, default: '加载中…' },
  minHeight: { type: Number, default: 0 },
})
const emit = defineEmits(['retry'])

const styleObj = computed(() => (props.minHeight ? { minHeight: `${props.minHeight}px` } : undefined))
</script>

<template>
  <div class="loading-wrapper" :style="styleObj">
    <EmptyState
      v-if="error"
      type="error"
      :description="error"
      action-text="重新加载"
      @action="emit('retry')"
      fill
    />
    <template v-else-if="loading">
      <van-skeleton v-for="n in rows" :key="n" :row="2" class="skeleton-item" />
      <p class="loading-tip">{{ tip }}</p>
    </template>
    <slot v-else />
  </div>
</template>

<style scoped>
.loading-wrapper { width: 100%; }
.skeleton-item { margin-bottom: 12px; padding: 12px; background: #fff; border-radius: 12px; }
.loading-tip { margin: 8px 0 0; font-size: 12px; color: var(--ink-3); text-align: center; }
</style>

