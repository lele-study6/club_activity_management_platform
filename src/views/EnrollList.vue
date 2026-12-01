<template>
  <el-card v-loading="loading" shadow="never" class="card">
    <template #header>
      <div class="head">
        <div class="left">
          <span class="title">报名名单</span>
          <el-tag v-if="activity" effect="plain" size="small">{{ activity.title }}</el-tag>
        </div>
        <el-button type="primary" :icon="Download" :disabled="!list.length" @click="exportCsv">
          导出 CSV
        </el-button>
      </div>
    </template>

    <template v-if="activity">
      <el-descriptions :column="4" border class="summary">
        <el-descriptions-item label="主办社团">{{ activity.clubName }}</el-descriptions-item>
        <el-descriptions-item label="活动时间">
          {{ activity.date }} {{ activity.startTime }}
        </el-descriptions-item>
        <el-descriptions-item label="活动地点">{{ activity.place }}</el-descriptions-item>
        <el-descriptions-item label="报名 / 容量">
          <span class="strong">{{ activity.enrolledCount }}</span> /
          {{ activity.capacity }}
        </el-descriptions-item>
      </el-descriptions>

      <el-progress
        :percentage="percent"
        :stroke-width="12"
        :status="percent >= 100 ? 'exception' : ''"
        class="bar"
      />

      <el-empty v-if="!loading && !list.length" description="暂时还没有人报名" />

      <template v-else>
        <div class="filter-bar">
          <el-input
            v-model="keyword"
            placeholder="按姓名 / 学号筛选"
            clearable
            class="filter-input"
          />
          <span class="count">名单 {{ filteredList.length }} 人 / 共 {{ list.length }} 条</span>
        </div>

        <el-table :data="filteredList" size="default" border>
          <el-table-column prop="index" label="#" width="60" />
          <el-table-column prop="userName" label="姓名" width="140" />
          <el-table-column prop="studentNo" label="学号" width="160" />
          <el-table-column prop="time" label="报名时间" min-width="180" />
          <el-table-column label="签到状态" width="130">
            <template #default>
              <el-tag size="small" type="info" effect="plain">未签到</el-tag>
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-if="!filteredList.length" description="没有匹配的报名记录" />
      </template>
    </template>

    <el-empty v-else description="活动不存在" />
  </el-card>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import { getActivityEnrolls } from '@/api'
import { downloadCsv } from '@/utils/format'

const route = useRoute()
const activityId = Number(route.params.id)

const loading = ref(false)
const activity = ref(null)
const list = ref([])
const keyword = ref('')

/** 姓名 / 学号前端筛选，不改接口 */
const filteredList = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return list.value
  return list.value.filter(
    (r) =>
      String(r.userName || '').toLowerCase().includes(k) ||
      String(r.studentNo || '').toLowerCase().includes(k)
  )
})

const percent = computed(() => {
  if (!activity.value?.capacity) return 0
  return Math.min(
    100,
    Math.round((list.value.length / activity.value.capacity) * 100)
  )
})

async function load() {
  loading.value = true
  try {
    const res = await getActivityEnrolls(activityId)
    activity.value = res.activity
    list.value = res.list
  } catch (e) {
    activity.value = null
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (!list.value.length) return
  const header = ['序号', '姓名', '学号', '报名时间', '签到状态']
  const rows = list.value.map((r) => [
    r.index,
    r.userName,
    r.studentNo,
    r.time,
    '未签到',
  ])
  downloadCsv(`${activity.value?.title || '活动'}-报名名单.csv`, [header, ...rows])
  ElMessage.success('导出成功')
}

onMounted(load)
</script>

<style scoped>
.card { border-radius: 10px; }
.head { display: flex; align-items: center; justify-content: space-between; }
.left { display: flex; align-items: center; gap: 10px; }
.title { font-weight: 600; }
.summary { margin-bottom: 14px; }
.bar { margin-bottom: 16px; }
.strong { color: var(--brand); font-weight: 700; }
.filter-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.filter-input { width: 240px; }
.count { font-size: 12px; color: var(--text-sub); }
</style>