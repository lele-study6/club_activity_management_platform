<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { normalizeStatus, statusMeta, ACTIVITY_STATUS_MAP, ENROLL_STATUS_MAP } from '@/utils/constants'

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

/**
 * 状态词表已统一成 enrolling / ongoing / finished（+ pending / rejected），
 * 旧数据里的 signup、ended 由 normalizeStatus 归一后再查表，
 * 不再各页面自己维护一套“反查映射”。
 */
const info = computed(() => {
  const status = normalizeStatus(props.status)

  if (props.source === 'enroll') {
    const m = ENROLL_STATUS_MAP[status]
    if (m) return { text: m.label, type: m.tagType || 'info' }
  }
  const m = ACTIVITY_STATUS_MAP[status]
  if (m) return { text: m.label, type: m.tagType || 'primary' }

  const meta = statusMeta(status)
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
