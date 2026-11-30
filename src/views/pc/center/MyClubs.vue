<template>
  <el-card class="clubs">
    <div class="card-head">
      <span class="card-title">{{ roleTitle }}</span>
      <span class="count">共 {{ clubs.length }} 个</span>
    </div>

    <!-- 系统管理员：平台概览 -->
    <div v-if="userStore.role === 'admin'" class="overview-grid">
      <div v-for="o in overviewCards" :key="o.label" class="overview-item">
        <div class="num">{{ o.value }}</div>
        <div class="label">{{ o.label }}</div>
      </div>
    </div>

    <EmptyState v-else-if="!clubs.length" description="暂未加入任何社团" />

    <div v-else class="club-grid">
      <el-card v-for="club in clubs" :key="club.clubId" shadow="hover" class="club-card">
        <div class="club-head">
          <div class="club-logo">{{ club.name.slice(0, 1) }}</div>
          <div class="club-meta">
            <div class="club-name">{{ club.name }}</div>
            <div class="text-sub">加入于 {{ club.joinedAt }}</div>
          </div>
          <el-tag type="primary" round effect="light">{{ club.role }}</el-tag>
        </div>
        <div class="motto">“{{ club.motto }}”</div>
        <div class="member">👥 成员 {{ club.memberCount }} 人</div>
      </el-card>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import EmptyState from '@/components/common/EmptyState.vue'
import { MY_CLUBS, MANAGED_CLUBS, ADMIN_OVERVIEW, isDemoAccount } from '@/mock/demoData'

const userStore = useUserStore()

const clubs = computed(() => {
  // 新注册账号未加入任何社团，只有内置演示账号展示演示数据
  const isDemo = isDemoAccount(userStore.user?.username)
  if (userStore.role === 'club') return isDemo ? MANAGED_CLUBS : []
  if (userStore.role === 'admin') return []
  return isDemo ? MY_CLUBS : []
})

const roleTitle = computed(() =>
  userStore.role === 'club' ? '管理中的社团' : '我的社团'
)

const overviewCards = computed(() => [
  { label: '在册社团', value: ADMIN_OVERVIEW.clubCount },
  { label: '累计活动', value: ADMIN_OVERVIEW.activityCount },
  { label: '报名人次', value: ADMIN_OVERVIEW.enrollCount },
  { label: '待审核', value: ADMIN_OVERVIEW.pendingAudit }
])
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

.club-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.club-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.club-logo {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: var(--gradient);
  color: #fff;
  font-size: 22px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.club-meta {
  flex: 1;
  min-width: 0;
}
.club-name {
  font-size: 16px;
  font-weight: 600;
}
.motto {
  margin-top: 12px;
  font-size: 13px;
  color: var(--text-sub);
}
.member {
  margin-top: 10px;
  font-size: 13px;
  color: var(--text-sub);
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.overview-item {
  background: #f7f9ff;
  border-radius: 14px;
  padding: 22px;
  text-align: center;
}
.overview-item .num {
  font-size: 26px;
  font-weight: 700;
  color: var(--primary);
}
.overview-item .label {
  margin-top: 6px;
  font-size: 13px;
  color: var(--text-sub);
}
</style>
