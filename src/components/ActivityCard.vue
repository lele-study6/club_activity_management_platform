<template>
  <div class="activity-card">
    <div class="card-header">
      <h3 class="title">{{ activity.name }}</h3>
      <el-tag :type="tagType" class="status-tag">{{ activity.status }}</el-tag>
    </div>
    <div class="card-body">
      <p class="desc">{{ activity.desc }}</p>
      <div class="info-row">
        <span>📅 时间：{{ activity.time }}</span>
        <span>📍 地点：{{ activity.place }}</span>
      </div>
      <div class="info-row">
        <span>👥 人数：{{ activity.current }} / {{ activity.max }}</span>
      </div>
    </div>
    <div class="card-footer">
      <el-button size="small" type="primary" @click="handleJoin">报名</el-button>
      <el-button size="small" type="info" @click="handleDetail">查看详情</el-button>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue'
const props = defineProps({
  activity: {
    type: Object,
    required: true
  }
})
const emit = defineEmits(['join', 'detail'])

const tagType = computed(() => {
  const status = props.activity.status
  if (status === '报名中') return 'success'
  if (status === '进行中') return 'info'
  if (status === '已结束') return 'danger'
  return 'warning'
})

const handleJoin = () => {
  emit('join', props.activity)
}
const handleDetail = () => {
  emit('detail', props.activity)
}
</script>

<style scoped>
.activity-card {
  width: 100%;
  max-width: 360px;
  border-radius: 14px;
  padding: 24px;  /* 卡片内部边距加大 */
  background: #ffffff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: 1px solid #eee;
}
.activity-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 12px;
}
.title {
  margin: 0;
  font-size: 18px;
  color: #222;
  font-weight: 600;
}
.card-body {
  min-height: 90px;
}
.desc {
  color: #666;
  font-size: 14px;
  margin: 0 0 16px 0;
  line-height: 1.7;
}
.info-row {
  font-size: 14px;
  color: #777;
  margin-bottom: 8px;
}
.card-footer {
  margin-top: 22px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}
</style>
