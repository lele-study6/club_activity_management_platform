<template>
  <el-card shadow="hover">
    <h4>{{ activity.title }}</h4>
    <p>时间：{{ activity.date }}</p>
    <p>地点：{{ activity.place }}</p>
    <el-tag :type="getStatusTag(activity.status)">
      {{ activity.status }}
    </el-tag>
    <el-button type="primary" @click="$emit('click-item', activity.id)">查看详情</el-button>
  </el-card>
</template>

<script setup>
const props = defineProps({
  activity:{
    type: Object,
    required: true
  }
})
const emit = defineEmits(['click-item'])

const getStatusTag = (status)=>{
  if(status === '报名中') return 'success'
  if(status === '进行中') return 'warning'
  return 'info'
}
</script>

<style scoped>
.el-card{
  height:220px;
}
</style>
