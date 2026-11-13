<script setup>
import { computed } from 'vue'
import { statusMeta } from '@/utils/status'

const props = defineProps({
  status: { type: String, default: '' },
  plain: { type: Boolean, default: true },
  size: { type: String, default: 'medium' },
})

const meta = computed(() => statusMeta(props.status))
</script>

<template>
  <van-tag :type="meta.type" :plain="plain" round :size="size" class="status-tag">
    {{ meta.label }}
  </van-tag>
</template>

<style scoped>
.status-tag {
  font-weight: 500;
  letter-spacing: 0.02em;
}
</style>
