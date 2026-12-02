<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog } from 'vant'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingWrapper from '@/components/common/LoadingWrapper.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import { listMyClubs, listMyEnrolls } from '@/api/activities'
import { formatDateTime } from '@/utils/format'
import { useUserStore } from '@/stores/user'
import { useFavoritesStore } from '@/stores/favorites'

const router = useRouter()
const user = useUserStore()
const favoritesStore = useFavoritesStore()

const tab = ref('enrolls')
const loading = ref(false)
const error = ref('')
const enrolls = ref([])
const clubs = ref([])

const displayName = computed(() => user.user?.name || '同学')
const avatarText = computed(() => displayName.value.slice(0, 1))
const subLine = computed(() => {
  const parts = [user.roleText]
  const detail = user.user?.studentNo || user.user?.college
  if (detail) parts.push(user.user?.studentNo ? `学号 ${user.user.studentNo}` : detail)
  return parts.join(' · ')
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [myEnrolls, myClubs] = await Promise.all([listMyEnrolls(), listMyClubs()])
    enrolls.value = myEnrolls
    clubs.value = myClubs
  } catch (err) {
    error.value = err.message || '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function goActivity(activity) {
  if (!activity?.id) return
  router.push(`/m/activity/${activity.id}`)
}

function goList() {
  router.push('/m/activities')
}

async function onLogout() {
  try {
    await showConfirmDialog({
      title: '退出登录',
      message: '退出后需要重新登录才能报名活动，确认退出？',
      confirmButtonText: '退出',
      cancelButtonText: '再看看',
    })
  } catch {
    return
  }
  user.logout()
  router.replace('/m/login')
}

onMounted(load)
</script>

<template>
  <div class="page page--center">
    <van-nav-bar title="个人中心" />

    <section class="profile">
      <span class="profile__avatar">{{ avatarText }}</span>
      <div class="profile__info">
        <h1 class="profile__name">{{ displayName }}</h1>
        <p class="profile__sub">{{ subLine }}</p>
      </div>
      <button type="button" class="profile__logout" @click="onLogout">退出</button>
    </section>

    <van-tabs
      v-model:active="tab"
      shrink
      :line-width="20"
      color="#4f7cff"
      title-active-color="#1f2733"
      class="center__tabs"
    >
      <van-tab name="enrolls" title="我的报名" />
      <van-tab name="favorites" title="我的收藏" />
      <van-tab name="clubs" title="我的社团" />
    </van-tabs>

    <div class="body">
      <LoadingWrapper :loading="loading" :error="error" :rows="3" @retry="load">
        <template v-if="tab === 'enrolls'">
          <EmptyState
            v-if="!enrolls.length"
            description="还没有报名任何活动"
            action-text="去看看活动"
            @action="goList"
          />
          <article
            v-for="item in enrolls"
            :key="item.id"
            class="enroll"
            @click="goActivity(item.activity)"
          >
            <div class="enroll__top">
              <StatusTag :status="item.activity?.status" size="small" />
              <span class="enroll__when">报名于 {{ formatDateTime(item.time) }}</span>
            </div>
            <h3 class="enroll__title">{{ item.activity?.title }}</h3>
            <p class="enroll__meta">
              {{ item.activity?.place }} · {{ formatDateTime(item.activity?.date) }}
            </p>
          </article>
        </template>

        <template v-else-if="tab === 'favorites'">
          <EmptyState
            v-if="!favoritesStore.items.length"
            description="还没有收藏任何活动"
            action-text="去看看活动"
            @action="goList"
          />
          <article
            v-for="fav in favoritesStore.items"
            :key="fav.favId"
            class="enroll"
            @click="goActivity({ id: fav.activityId })"
          >
            <div class="enroll__top">
              <span class="fav-badge">⭐ 已收藏</span>
              <span class="enroll__when">收藏于 {{ fav.favoritedAt }}</span>
            </div>
            <h3 class="enroll__title">{{ fav.title }}</h3>
            <p class="enroll__meta">{{ fav.place }} · {{ fav.date }}</p>
            <van-button
              size="mini"
              plain
              type="danger"
              class="fav-remove"
              @click.stop="favoritesStore.remove(fav.activityId)"
            >
              取消收藏
            </van-button>
          </article>
        </template>

        <template v-else>
          <EmptyState v-if="!clubs.length" description="还没有加入任何社团" />
          <article v-for="club in clubs" :key="club.id" class="club">
            <h3 class="club__name">{{ club.name }}</h3>
            <p class="club__desc">{{ club.description }}</p>
            <p class="club__meta">
              {{ club.relation || '社团成员' }} · 成员 {{ club.memberCount }} 人 · 活动
              {{ club.activityCount ?? 0 }} 场
            </p>
          </article>
        </template>
      </LoadingWrapper>
    </div>
  </div>
</template>

<style scoped>
.page--center {
  padding-bottom: 80px;
}

.profile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 22px 20px;
  color: #fff;
  border-radius: 0 0 22px 22px;
  background:
    radial-gradient(120% 100% at 108% -10%, rgba(138, 107, 255, 0.3), transparent 55%),
    linear-gradient(150deg, #2a3f80 0%, #4f7cff 62%, #8a6bff 100%);
}

.profile__avatar {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  font-size: 18px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 50%;
}

.profile__info {
  flex: 1;
  min-width: 0;
}

.profile__name {
  font-size: 19px;
  font-weight: 700;
  margin-bottom: 4px;
}

.profile__sub {
  font-size: 11px;
  letter-spacing: 0.06em;
  opacity: 0.72;
}

.profile__logout {
  padding: 6px 14px;
  font-size: 12px;
  color: #fff;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 20px;
}

.center__tabs {
  margin-top: -10px;
  border-radius: 16px 16px 0 0;
  overflow: hidden;
}

.body {
  padding: 12px 14px 0;
}

.enroll,
.club {
  padding: 14px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

.enroll {
  cursor: pointer;
}

.enroll:active {
  transform: scale(0.99);
}

.enroll__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.enroll__when {
  font-size: 11px;
  color: var(--ink-3);
}

.enroll__title {
  margin: 8px 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.35;
}

.enroll__meta {
  font-size: 12px;
  color: var(--ink-2);
}
.fav-badge {
  font-size: 11px;
  color: #b7791f;
  background: #fff7e6;
  border-radius: 20px;
  padding: 2px 8px;
}
.fav-remove {
  margin-top: 10px;
}

.club__name {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.club__desc {
  margin: 6px 0;
  font-size: 12px;
  color: var(--ink-2);
}

.club__meta {
  font-size: 11px;
  color: var(--ink-3);
}

/* 小屏：头像与留白同步收窄 */
@media (max-width: 375px) {
  .profile { padding: 18px 16px; gap: 10px; }
  .profile__avatar { width: 40px; height: 40px; font-size: 16px; }
  .profile__name { font-size: 17px; }
  .body { padding: 10px 10px 0; }
}
</style>
