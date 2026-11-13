<template>
  <div class="container">  <!--就改这一行，加class="container"，其余template内容原样不动-->
    <h2>社团活动列表</h2>
    <el-button type="primary" @click="dialogVisible = true">发布新活动</el-button>
    <!--下面所有 el‑row、el‑col、ActivityCard、el‑dialog全部不动-->
    <el-row :gutter="20" style="margin-top:20px">
      <el-col span="8" v-for="act in activityList" :key="act.id">
        <ActivityCard :activity="act" @click-item="toDetail" />
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" title="发布社团活动">
      <el-form :model="form">
        <el-form-item label="活动标题">
          <el-input v-model="form.title"></el-input>
        </el-form-item>
        <el-form-item label="活动时间">
          <el-input v-model="form.date"></el-input>
        </el-form-item>
        <el-form-item label="活动地点">
          <el-input v-model="form.place"></el-input>
        </el-form-item>
        <el-form-item label="容纳人数">
          <el-input v-model.number="form.capacity"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible=false">取消</el-button>
        <el-button type="primary" @click="submitPublish">提交发布</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import ActivityCard from '../components/ActivityCard.vue'

const router = useRouter()
const dialogVisible = ref(false)

const form = ref({
  title:'',
  date:'',
  place:'',
  capacity:''
})

const activityList = ref([
  {id:1,title:"春游踏青",date:"2026‑11‑20",place:"乐山公园",capacity:50,status:"报名中"},
  {id:2,title:"社团例会",date:"2026‑11‑15",place:"教学楼201",capacity:30,status:"进行中"},
  {id:3,title:"周年晚会",date:"2026‑11‑01",place:"大礼堂",capacity:200,status:"已结束"}
])

const toDetail = (id)=>{
  router.push(`/activity/${id}`)
}

const submitPublish = ()=>{
  console.log("提交活动表单",form.value)
  dialogVisible.value = false
}
</script>

<style scoped>
/* 只把这一段加到文件末尾，前面template和script不动！！ */
:deep(.el-card) {
  height: 240px;
  display: flex;
  flex-direction: column;
  justify-content: space‑between;
}
.container {
  max-width: 1240px;
  margin: 0 auto;
  padding: 32px 20px;
}
h2 {
  margin‑bottom: 24px;
}
</style>
