<template>
  <el-tag :type="tagType" round effect="light">{{ label }}</el-tag>
</template>

<script setup>
import { computed } from 'vue'
import { ACTIVITY_STATUS_MAP, ENROLL_STATUS_MAP } from '@/utils/constants'

const props = defineProps({
  status: { type: String, required: true },
  // activity | enroll
  source: { type: String, default: 'activity' }
})

const map = computed(() =>
  props.source === 'enroll' ? ENROLL_STATUS_MAP : ACTIVITY_STATUS_MAP
)
const label = computed(() => map.value[props.status]?.label || props.status)
const tagType = computed(() => map.value[props.status]?.tagType || 'info')
</script>
