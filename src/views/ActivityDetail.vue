<template>
  <div style="padding:24px" v-if="info">
    <h2>{{ info.title }}</h2>
    <p>活动时间：{{ info.date }}</p>
    <p>活动地点：{{ info.place }}</p>
    <p>最大容量：{{ info.capacity }}人</p>
    <el-tag>{{ info.status }}</el-tag>
    <br>
    <el-button type="success" style="margin-top:15px">立即报名</el-button>
    <el-button @click="$router.back()" style="margin-left:10px">返回列表</el-button>
  </div>
</template>

<script setup>
import { ref,onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const info = ref(null)

const mockActs = [
  {id:1,title:"春游踏青",date:"2026‑11‑20",place:"乐山公园",capacity:50,status:"报名中"},
  {id:2,title:"社团例会",date:"2026‑11‑15",place:"教学楼201",capacity:30,status:"进行中"},
  {id:3,title:"周年晚会",date:"2026‑11‑01",place:"大礼堂",capacity:200,status:"已结束"}
]

onMounted(()=>{
  const aid = route.params.id
  info.value = mockActs.find(item=>item.id == aid)
})
</script>
