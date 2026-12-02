<template>
  <el-card class="enrolls" v-loading="loading">
    <div class="card-head">
      <span class="card-title">我的报名</span>
      <span class="count">共 {{ enrolls.length }} 条记录</span>
    </div>

    <EmptyState v-if="!loading && !enrolls.length" description="暂无报名记录" />

    <el-table v-else :data="enrolls" stripe>
      <el-table-column prop="title" label="活动名称" min-width="200" />
      <el-table-column prop="clubName" label="所属社团" min-width="150" />
      <el-table-column prop="date" label="活动时间" min-width="150" />
      <el-table-column prop="place" label="地点" min-width="140" />
      <el-table-column prop="time" label="报名时间" min-width="160" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <StatusTag :status="row.status" source="enroll" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="110" fixed="right">
        <template #default="{ row }">
          <el-button link type="danger" @click="onCancel(row)">取消报名</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import StatusTag from '@/components/common/StatusTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { listMyEnrolls } from '@/api/activities'
import { cancelEnroll } from '@/api'

const userStore = useUserStore()
const enrolls = ref([])
const loading = ref(false)

async function load() {
  // 社团 / 管理员不涉及学生报名，直接置空
  if (userStore.role !== 'student') {
    enrolls.value = []
    return
  }
  loading.value = true
  try {
    const list = (await listMyEnrolls()) || []
    enrolls.value = list.map((e) => ({
      ...e,
      title: e.activity?.title || '',
      clubName: e.activity?.clubName || '',
      date: e.activity?.date || '',
      place: e.activity?.place || '',
      status: e.activity?.status || '',
    }))
  } catch {
    enrolls.value = []
  } finally {
    loading.value = false
  }
}

async function onCancel(row) {
  try {
    await ElMessageBox.confirm(`确定取消报名「${row.title}」吗？`, '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '再想想',
    })
    await cancelEnroll(row.id)
    ElMessage.success('已取消报名')
    await load()
  } catch (err) {
    if (err !== 'cancel' && err?.message) ElMessage.error(err.message)
  }
}

onMounted(load)
</script>

<style scoped lang="scss">
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.card-title {
  font-size: 16px;
  font-weight: 700;
}
.count {
  font-size: 13px;
  color: var(--text-sub);
}
</style>
