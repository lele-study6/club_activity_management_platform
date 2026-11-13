<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showConfirmDialog, showSuccessToast } from 'vant'
import { myClubs } from '@/api/clubs'
import { myEnrolls } from '@/api/activities'
import { resetDb } from '@/api/db'
import { useUserStore } from '@/store/user'

const user = useUserStore()
const route = useRoute()
const router = useRouter()

const stats = ref({ enrolls: 0, upcoming: 0, clubs: 0 })

const tabs = computed(() => [
  { name: 'my-enrolls', label: '我的报名', to: '/center/enrolls', count: stats.value.enrolls },
  { name: 'my-clubs', label: '我的社团', to: '/center/clubs', count: stats.value.clubs },
])

const activeName = computed(() => route.name)

async function loadStats() {
  const [mine, clubs] = await Promise.all([myEnrolls(user.user.id), myClubs(user.user.id)])
  stats.value = {
    enrolls: mine.length,
    upcoming: mine.filter((row) => ['enrolling', 'ongoing'].includes(row.activity.status)).length,
    clubs: clubs.length,
  }
}

async function onReset() {
  try {
    await showConfirmDialog({
      title: '重置演示数据',
      message: '将清空本地新增的报名与活动，恢复到初始演示数据，确认继续？',
      confirmButtonText: '重置',
      cancelButtonText: '取消',
    })
    resetDb()
    window.location.reload()
  } catch {
    /* 用户取消 */
  }
}

onMounted(loadStats)

async function onLogout() {
  try {
    await showConfirmDialog({
      title: '退出登录',
      message: '退出后可用其他角色账号登录，确认继续？',
      confirmButtonText: '退出登录',
      cancelButtonText: '取消',
    })
    user.logout()
    showSuccessToast('已退出登录')
    router.replace('/login')
  } catch {
    /* 用户取消 */
  }
}
</script>

<template>
  <div class="page page--center">
    <section class="profile">
      <div class="profile__top">
        <span class="profile__avatar">{{ user.initial }}</span>
        <div class="profile__info">
          <p class="profile__name">{{ user.name }}</p>
          <p class="profile__dept">{{ user.user?.dept }}</p>
          <p class="profile__no">学号 {{ user.user?.studentNo }}</p>
        </div>
        <span class="profile__role">{{ user.roleLabel }}</span>
      </div>

      <div class="profile__stats">
        <div class="profile__stat">
          <strong>{{ stats.enrolls }}</strong>
          <span>累计报名</span>
        </div>
        <div class="profile__stat">
          <strong>{{ stats.upcoming }}</strong>
          <span>待参加</span>
        </div>
        <div class="profile__stat">
          <strong>{{ stats.clubs }}</strong>
          <span>加入社团</span>
        </div>
      </div>
    </section>

    <nav class="pills">
      <router-link
        v-for="tab in tabs"
        :key="tab.name"
        :to="tab.to"
        class="pill"
        :class="{ 'is-active': activeName === tab.name }"
      >
        {{ tab.label }}
        <span class="pill__count">{{ tab.count }}</span>
      </router-link>
    </nav>

    <div class="center__body">
      <router-view />
    </div>

    <div class="center__actions">
      <button class="reset" type="button" @click="onLogout">退出登录</button>
      <span class="center__divider"></span>
      <button class="reset" type="button" @click="onReset">重置演示数据</button>
    </div>
  </div>
</template>

<style scoped>
.profile {
  padding: 20px 18px 16px;
  color: #fff;
  border-radius: 0 0 22px 22px;
  background:
    radial-gradient(120% 100% at 108% -20%, rgba(226, 160, 60, 0.32), transparent 55%),
    linear-gradient(150deg, #0b4a3b 0%, #0f7a61 76%, #119b7b 100%);
}

.profile__top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.profile__avatar {
  width: 52px;
  height: 52px;
  flex: none;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  color: #0b4a3b;
  background: linear-gradient(140deg, #ffffff, #d5efe5);
}

.profile__info {
  flex: 1;
  min-width: 0;
}

.profile__name {
  font-size: 17px;
  font-weight: 700;
}

.profile__dept {
  margin-top: 3px;
  font-size: 11px;
  opacity: 0.76;
}

.profile__no {
  margin-top: 2px;
  font-size: 10px;
  opacity: 0.55;
  letter-spacing: 0.06em;
}

.profile__role {
  flex: none;
  font-size: 10px;
  padding: 3px 9px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.16);
  color: #eafff7;
}

.profile__stats {
  display: flex;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.profile__stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.profile__stat strong {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.profile__stat span {
  font-size: 10px;
  opacity: 0.62;
  letter-spacing: 0.06em;
}

.pills {
  display: flex;
  gap: 8px;
  padding: 14px 14px 0;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 30px;
  font-size: 13px;
  color: var(--ink-2);
  background: #f1f6f3;
  border: 1px solid transparent;
  transition: all 0.18s ease;
}

.pill.is-active {
  color: #fff;
  background: var(--brand);
  font-weight: 600;
  box-shadow: 0 6px 14px rgba(15, 138, 109, 0.24);
}

.pill__count {
  font-size: 10px;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}

.center__body {
  padding: 12px 14px 0;
}

.center__actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 24px auto 8px;
}

.center__divider {
  width: 1px;
  height: 12px;
  background: var(--line);
}

.reset {
  padding: 6px 4px;
  border: none;
  background: transparent;
  color: var(--ink-3);
  font-size: 11px;
  text-decoration: underline;
  cursor: pointer;
}
</style>
