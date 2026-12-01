<template>
  <div class="audit-page">
    <el-row :gutter="16" class="stats">
      <el-col :xs="12" :sm="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">活动总数</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-value warning">{{ stats.pending }}</div>
          <div class="stat-label">待审核</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-value success">{{ stats.enrolling }}</div>
          <div class="stat-label">报名中</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-value">{{ stats.enrollTotal }}</div>
          <div class="stat-label">累计报名人次</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="head">
          <span class="title">活动审核</span>
          <el-radio-group v-model="filter" @change="load">
            <el-radio-button value="pending">待审核</el-radio-button>
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="enrolling">报名中</el-radio-button>
            <el-radio-button value="ongoing">进行中</el-radio-button>
            <el-radio-button value="finished">已结束</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <el-table v-loading="loading" :data="list" size="default">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="活动名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="clubName" label="主办社团" width="140" />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="place" label="地点" width="150" show-overflow-tooltip />
        <el-table-column label="报名" width="100">
          <template #default="{ row }">{{ row.enrolledCount }}/{{ row.capacity }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="statusMeta(row.status).type">
              {{ statusMeta(row.status).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <template v-if="normalizeStatus(row.status) === 'pending'">
              <el-button size="small" type="success" @click="audit(row, 'enrolling')">
                通过
              </el-button>
              <el-button size="small" type="danger" @click="audit(row, 'rejected')">
                驳回
              </el-button>
            </template>
            <el-button size="small" @click="$router.push(`/activity/${row.id}`)">
              查看
            </el-button>
            <el-button
              v-if="['enrolling', 'ongoing'].includes(normalizeStatus(row.status))"
              size="small"
              type="warning"
              plain
              @click="audit(row, 'finished')"
            >
              结束
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getActivities, updateActivity } from '@/api'
import { statusMeta, normalizeStatus } from '@/utils/constants'

const filter = ref('pending')
const list = ref([])
const loading = ref(false)
const allActivities = ref([])

const stats = computed(() => {
  const all = allActivities.value
  return {
    total: all.length,
    pending: all.filter((a) => normalizeStatus(a.status) === 'pending').length,
    enrolling: all.filter((a) => normalizeStatus(a.status) === 'enrolling').length,
    enrollTotal: all.reduce((sum, a) => sum + (a.enrolledCount || 0), 0),
  }
})

async function load() {
  loading.value = true
  try {
    allActivities.value = await getActivities({ status: 'all' })
    list.value =
      filter.value === 'all'
        ? allActivities.value
        : allActivities.value.filter((a) => normalizeStatus(a.status) === filter.value)
  } finally {
    loading.value = false
  }
}

async function audit(row, status) {
  const label = status === 'enrolling' ? '通过' : status === 'rejected' ? '驳回' : '结束'
  try {
    await ElMessageBox.confirm(
      `确定要${label}活动「${row.title}」吗？`,
      `${label}确认`,
      { type: 'warning' }
    )
  } catch {
    return
  }
  try {
    await updateActivity(row.id, { status })
    ElMessage.success(`已${label}`)
    await load()
  } catch (e) {
    /* 已提示 */
  }
}

onMounted(load)
</script>

<style scoped>
.audit-page { display: flex; flex-direction: column; gap: 16px; }
.stat-card { border-radius: 10px; text-align: center; }
.stat-value { font-size: 26px; font-weight: 700; color: var(--brand); }
.stat-value.warning { color: #e6a23c; }
.stat-value.success { color: #67c23a; }
.stat-label { font-size: 13px; color: var(--ink-3); margin-top: 4px; }
.table-card { border-radius: 10px; }
.head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
.title { font-weight: 600; }
</style>