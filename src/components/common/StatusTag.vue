<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { statusMeta, ACTIVITY_STATUS_MAP, ENROLL_STATUS_MAP } from '@/utils/constants'

const props = defineProps({
  status: { type: String, default: '' },
  /** activity | enroll */
  source: { type: String, default: 'activity' },
  plain: { type: Boolean, default: true },
  size: { type: String, default: 'medium' },
  /** 可选：强制指定 mobile / pc，默认按当前路由判断 */
  mode: { type: String, default: '' },
})

const route = useRoute()
const isMobile = computed(() =>
  props.mode ? props.mode === 'mobile' : route.path.startsWith('/m')
)

/** 兼容三套状态词表：组长的 STATUS_MAP、页面 A 的 ACTIVITY/ENROLL MAP、移动端别名 */
const BACK_TO_SHARED = { enrolling: 'signup', finished: 'ended', enrolling_: 'signup' }

const info = computed(() => {
  if (props.source === 'enroll') {
    const m = ENROLL_STATUS_MAP[props.status]
    if (m) return { text: m.label, type: m.tagType || 'info' }
  }
  const m = ACTIVITY_STATUS_MAP[props.status]
  if (m) return { text: m.label, type: m.tagType || 'primary' }

  const meta = statusMeta(BACK_TO_SHARED[props.status] || props.status)
  return { text: meta.text, type: meta.type }
})

const EL_TYPES = ['success', 'danger', 'warning', 'primary', 'info']
const VAN_TYPE_MAP = {
  success: 'success',
  danger: 'danger',
  warning: 'warning',
  primary: 'primary',
  info: 'default',
}

const vanType = computed(() => VAN_TYPE_MAP[info.value.type] || 'default')
const elType = computed(() => (EL_TYPES.includes(info.value.type) ? info.value.type : 'info'))
const elSize = computed(() => (props.size === 'medium' ? 'default' : props.size))
</script>

<template>
  <van-tag v-if="isMobile" :type="vanType" :plain="plain" round :size="size" class="status-tag">
    {{ info.text }}
  </van-tag>
  <el-tag v-else :type="elType" round effect="light" :size="elSize">
    {{ info.text }}
  </el-tag>
</template>

<style scoped>
.status-tag {
  font-weight: 500;
  letter-spacing: 0.02em;
}
</style>
