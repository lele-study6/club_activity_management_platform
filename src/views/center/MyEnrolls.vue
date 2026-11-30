<template>
  <el-card shadow="never" class="card">
    <template #header>
      <div class="head">
        <span class="title">我的报名</span>
        <el-tag type="info" effect="plain" size="small">共 {{ list.length }} 条</el-tag>
      </div>
    </template>

    <el-empty v-if="!loading && !list.length" description="还没有报名任何活动">
      <el-button type="primary" @click="$router.push('/activities')">去看看活动</el-button>
    </el-empty>

    <el-table v-else v-loading="loading" :data="list" size="default">
      <el-table-column type="index" label="#" width="60" />
      <el-table-column label="活动名称" min-width="200">
        <template #default="{ row }">
          <el-link type="primary" @click="$router.push(`/activity/${row.activity.id}`)">
            {{ row.activity.title }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column prop="activity.clubName" label="主办社团" width="140" />
      <el-table-column label="活动时间" width="180">
        <template #default="{ row }">
          {{ row.activity.date }} {{ row.activity.startTime }}
        </template>
      </el-table-column>
      <el-table-column prop="activity.place" label="地点" width="160" show-overflow-tooltip />
      <el-table-column label="活动状态" width="110">
        <template #default="{ row }">
          <el-tag size="small" :type="statusMeta(row.activity.status).type">
            {{ statusMeta(row.activity.status).text }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="time" label="报名时间" width="160" />
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-popconfirm title="确定取消报名吗？" @confirm="onCancel(row)">
            <template #reference>
              <el-button
                size="small"
                type="danger"
                plain
                :disabled="row.activity.status === 'ended'"
              >
                取消报名
              </el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getMyEnrolls, cancelEnroll } from '@/api'
import { statusMeta } from '@/utils/constants'

const list = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    list.value = await getMyEnrolls()
  } finally {
    loading.value = false
  }
}

async function onCancel(row) {
  try {
    await cancelEnroll(row.id)
    ElMessage.success('已取消报名')
    await load()
  } catch (e) {
    /* 已提示 */
  }
}

onMounted(load)
</script>

<style scoped>
.card { border-radius: 10px; }
.head { display: flex; align-items: center; gap: 10px; }
.title { font-weight: 600; }
</style>