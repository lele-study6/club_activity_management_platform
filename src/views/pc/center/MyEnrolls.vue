<template>
  <el-card class="enrolls">
    <div class="card-head">
      <span class="card-title">我的报名</span>
      <span class="count">共 {{ enrolls.length }} 条记录</span>
    </div>

    <EmptyState v-if="!enrolls.length" description="暂无报名记录" />

    <el-table v-else :data="enrolls" stripe>
      <el-table-column prop="title" label="活动名称" min-width="200" />
      <el-table-column prop="clubName" label="所属社团" min-width="150" />
      <el-table-column prop="date" label="活动时间" min-width="150" />
      <el-table-column prop="place" label="地点" min-width="140" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <StatusTag :status="row.status" source="enroll" />
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import StatusTag from '@/components/common/StatusTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { MY_ENROLLS, isDemoAccount } from '@/mock/demoData'

const userStore = useUserStore()
const enrolls = computed(() => {
  if (userStore.role === 'club') return []
  if (userStore.role === 'admin') return []
  // 新注册的学生账号没有报名记录，只有内置演示账号展示演示数据
  if (!isDemoAccount(userStore.user?.username)) return []
  return MY_ENROLLS
})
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
