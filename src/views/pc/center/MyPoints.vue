<template>
  <el-card class="points">
    <div class="card-head">
      <span class="card-title">我的积分</span>
      <span class="count">近 {{ records.length }} 条积分记录</span>
    </div>

    <div class="points-summary">
      <div class="summary-icon">🎖️</div>
      <div class="summary-meta">
        <div class="summary-num">{{ total }}</div>
        <div class="summary-label">当前总积分</div>
      </div>
      <div class="summary-tip">参与活动、完善资料均可获得积分，积分可兑换社团周边与活动优先名额</div>
    </div>

    <el-table :data="records" stripe class="points-table">
      <el-table-column prop="title" label="积分来源" min-width="240" />
      <el-table-column prop="date" label="获得日期" min-width="150" />
      <el-table-column label="积分" width="120">
        <template #default="{ row }">
          <span class="point-change">+{{ row.change }}</span>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { MY_POINTS, isDemoAccount } from '@/mock/demoData'

const userStore = useUserStore()
// 新注册账号初始积分为 0，只有内置演示账号展示演示积分
const isDemo = computed(() => isDemoAccount(userStore.user?.username))
const total = computed(() => (isDemo.value ? MY_POINTS.total : 0))
const records = computed(() => (isDemo.value ? MY_POINTS.records : []))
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

.points-summary {
  display: flex;
  align-items: center;
  gap: 16px;
  background: linear-gradient(135deg, #eef4ff, #f3f0ff);
  border-radius: 16px;
  padding: 22px 24px;
  margin-bottom: 20px;
}
.summary-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}
.summary-num {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary);
}
.summary-label {
  font-size: 13px;
  color: var(--text-sub);
  margin-top: 2px;
}
.summary-tip {
  margin-left: auto;
  max-width: 320px;
  font-size: 12px;
  color: var(--text-sub);
  line-height: 1.7;
}

.point-change {
  color: var(--primary);
  font-weight: 700;
}
</style>
