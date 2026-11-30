<script setup>
import { computed } from 'vue'
import { statusMeta } from '@/utils/constants'

const props = defineProps({
  status: { type: String, default: '' },
  plain: { type: Boolean, default: true },
  size: { type: String, default: 'medium' },
})

/** 组长的 type 词表（success / danger / warning / primary / info）→ Vant 的四类 */
const TYPE_MAP = { success: 'success', danger: 'danger', warning: 'warning', primary: 'primary' }

/** 移动端词表 enrolling ↔ 组长 STATUS_MAP 里的 signup */
const BACK_TO_SHARED = { enrolling: 'signup' }

const meta = computed(() => statusMeta(BACK_TO_SHARED[props.status] || props.status))
const tagType = computed(() => TYPE_MAP[meta.value.type] || 'default')
</script>

<template>
  <van-tag :type="tagType" :plain="plain" round :size="size" class="status-tag">
    {{ meta.text }}
  </van-tag>
</template>

<style scoped>
.status-tag {
  font-weight: 500;
  letter-spacing: 0.02em;
}
</style>
