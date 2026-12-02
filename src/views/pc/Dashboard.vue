<template>
  <div class="dashboard page-container">
    <!-- 欢迎横幅 -->
    <section class="hero-banner">
      <div class="hero-glow hero-glow-1"></div>
      <div class="hero-glow hero-glow-2"></div>
      <div class="hero-text">
        <div class="greet">{{ greeting }}，</div>
        <h1 class="hello">欢迎 {{ user?.name }} 👋</h1>
        <p class="hero-desc">今天也是元气满满的一天，去看看有哪些精彩社团活动吧</p>
        <div class="hero-chips">
          <span class="hero-chip">{{ userStore.roleLabel }}</span>
          <span class="hero-chip">{{ user?.college }}</span>
          <span class="hero-chip">{{ today }}</span>
        </div>
        <div class="hero-actions">
          <el-button round class="hero-btn-white" @click="goCenter">个人中心</el-button>
          <el-button round plain class="hero-btn-ghost" @click="goActivities">浏览活动</el-button>
        </div>
      </div>
      <div class="hero-deco">🎉</div>
    </section>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col v-for="s in stats" :key="s.label" :xs="12" :sm="12" :md="6">
        <el-card class="stat-card" @click="onStatClick(s)">
          <div class="stat-icon" :style="{ background: s.bg }">{{ s.icon }}</div>
          <div class="stat-info">
            <div class="stat-num">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 轮播 + 公告 -->
    <el-row :gutter="20" class="mid-row">
      <el-col :xs="24" :md="16">
        <el-carousel height="220px" class="banner-carousel" :interval="3500" indicator-position="outside">
          <el-carousel-item v-for="b in banners" :key="b.id">
            <div class="banner" :style="{ background: b.bg }">
              <div class="banner-emoji">{{ b.emoji }}</div>
              <div>
                <div class="banner-title">{{ b.title }}</div>
                <div class="banner-desc">{{ b.desc }}</div>
              </div>
            </div>
          </el-carousel-item>
        </el-carousel>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card class="notice-card">
          <div class="card-head notice-head">
            <span class="card-title">📢 最新公告</span>
            <span class="more" @click="router.push('/notices')">全部公告 ›</span>
          </div>
          <ul class="notice-list">
            <li v-for="n in notices.slice(0, 5)" :key="n.id" class="notice-item" @click="openNotice(n)">
              <span class="notice-title" :title="n.title">{{ n.title }}</span>
              <span class="notice-date">{{ n.date }}</span>
            </li>
          </ul>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷入口 -->
    <el-card class="quick-card">
      <div class="card-head">
        <span class="card-title">🚀 快捷入口</span>
      </div>
      <div class="quick-grid">
        <div v-for="a in visibleActions" :key="a.key" class="quick-item" @click="onAction(a)">
          <div class="quick-icon">{{ a.icon }}</div>
          <div class="quick-label">{{ a.label }}</div>
        </div>
      </div>
    </el-card>

    <!-- 推荐活动 + 分类占比 -->
    <el-row :gutter="20" class="bottom-row">
      <el-col :xs="24" :md="17">
        <div class="section-head">
          <span class="section-title">推荐活动</span>
          <span class="more" @click="goActivities">查看全部 ›</span>
        </div>
        <div class="act-grid">
          <el-card v-for="act in recommend" :key="act.activityId" class="act-card" shadow="hover">
            <div class="act-cover" :class="act.status">{{ act.emoji }}</div>
            <div class="act-body">
              <div class="act-top">
                <span class="act-title">{{ act.title }}</span>
                <StatusTag :status="act.status" />
              </div>
              <div class="act-club">🏫 {{ act.clubName }}</div>
              <div class="act-meta">🕐 {{ act.date }}　📍 {{ act.place }}</div>
              <el-progress
                :percentage="Math.round((act.enrolled / act.capacity) * 100)"
                :status="act.enrolled >= act.capacity ? 'exception' : ''"
                :stroke-width="8"
              />
              <div class="act-foot">
                <span class="capacity">已报 {{ act.enrolled }}/{{ act.capacity }} 人</span>
                <el-button
                  size="small"
                  round
                  type="primary"
                  :disabled="act.status !== 'enrolling'"
                  @click="onEnroll(act)"
                >
                  {{ act.status === 'enrolling' ? '立即报名' : '不可报名' }}
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </el-col>

      <el-col :xs="24" :md="7">
        <el-card class="chart-card">
          <div class="card-head">
            <span class="card-title">📊 活动分类报名占比</span>
          </div>
          <div v-for="c in categoryBars" :key="c.name" class="bar-item">
            <div class="bar-label">
              <span>{{ c.name }}</span>
              <span>{{ c.value }}%</span>
            </div>
            <el-progress :percentage="c.value" :color="c.color" :stroke-width="10" :show-text="false" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="noticeVisible" :title="currentNotice?.title || '公告详情'" width="560px">
      <div class="detail-meta">
        发布单位：{{ currentNotice?.publisher }}　发布时间：{{ currentNotice?.date }}
      </div>
      <p class="detail-content">{{ currentNotice?.content }}</p>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useFavoritesStore } from '@/stores/favorites'
import StatusTag from '@/components/common/StatusTag.vue'
import { greetingByHour, formatDateTime } from '@/utils/format'
import { activitySummary, listMyEnrolls } from '@/api/activities'
import { getActivities, getClubs } from '@/api'
import { BANNERS, RECOMMEND_ACTIVITIES, readNotices, MY_ENROLLS, MY_CLUBS, MY_FAVORITES, MY_POINTS, ADMIN_OVERVIEW, isDemoAccount } from '@/mock/demoData'

const router = useRouter()
const userStore = useUserStore()
const favoritesStore = useFavoritesStore()
const user = computed(() => userStore.user)

const banners = BANNERS
const recommend = RECOMMEND_ACTIVITIES
const notices = ref(readNotices())
const noticeVisible = ref(false)
const currentNotice = ref(null)

function openNotice(notice) {
  currentNotice.value = notice
  noticeVisible.value = true
}

const greeting = greetingByHour()
const today = formatDateTime(new Date(), 'YYYY年MM月DD日')

/** 统计卡片数据统一走接口：loading 先占位，接口返回后展示真实数字，异常时回退演示数据 */
const live = ref({
  status: 'loading', // loading | live | fallback
  activityTotal: 0,
  activityOngoing: 0,
  enrollTotal: 0,
  pendingAudit: 0,
  clubCount: 0,
  myEnrolls: 0,
})

onMounted(loadStats)

async function loadStats() {
  try {
    const summary = await activitySummary({ onlyPassed: userStore.role !== 'admin' })
    live.value.activityTotal = summary.total
    live.value.activityOngoing = summary.enrolling + summary.ongoing

    // 活动列表里已带 enrolledCount，直接累加得到报名人次，不再写死数字
    const all = (await getActivities({ status: 'all' })) || []
    live.value.enrollTotal = all.reduce((sum, a) => sum + (a.enrolledCount || 0), 0)

    if (userStore.role === 'admin') {
      const pending = (await getActivities({ status: 'pending' })) || []
      live.value.pendingAudit = pending.length
      const clubs = (await getClubs()) || []
      live.value.clubCount = clubs.length
    }
    if (userStore.role === 'student') {
      const mine = (await listMyEnrolls()) || []
      live.value.myEnrolls = mine.length
    }
    live.value.status = 'live'
  } catch {
    // 接口不可用（后端未就绪 / 登录态失效）时回退演示数据，不白屏
    live.value.status = 'fallback'
  }
}

/**
 * 卡片取值：有接口字段时用接口值；接口未返回时先显示占位，避免闪一个错数字；
 * 接口异常时才用演示账号的演示数据，新注册账号一律为 0。
 */
function val(liveKey, demoValue) {
  if (liveKey && live.value.status === 'live') return live.value[liveKey]
  if (liveKey && live.value.status === 'loading') return '—'
  return isDemoAccount(userStore.user?.username) ? demoValue : 0
}

const stats = computed(() => {
  if (userStore.role === 'club') {
    return [
      { label: '管理社团', value: val(null, 1), icon: '🏠', bg: '#eef4ff', path: '/center/clubs' },
      { label: '进行中活动', value: val('activityOngoing', 3), icon: '📚', bg: '#fff5e8', path: '/activities' },
      { label: '报名人数', value: val('enrollTotal', 96), icon: '👥', bg: '#ecf9f1', path: '/activities' },
      { label: '待处理', value: val(null, 2), icon: '📌', bg: '#fdeeee', path: '/publish' }
    ]
  }
  if (userStore.role === 'admin') {
    return [
      { label: '在册社团', value: val('clubCount', ADMIN_OVERVIEW.clubCount), icon: '🏠', bg: '#eef4ff', path: '/center/clubs' },
      { label: '累计活动', value: val('activityTotal', ADMIN_OVERVIEW.activityCount), icon: '📚', bg: '#fff5e8', path: '/activities' },
      { label: '报名人次', value: val('enrollTotal', ADMIN_OVERVIEW.enrollCount), icon: '👥', bg: '#ecf9f1', path: '/activities' },
      { label: '待审核', value: val('pendingAudit', ADMIN_OVERVIEW.pendingAudit), icon: '✅', bg: '#fdeeee', path: '/admin/audit' }
    ]
  }
  // 学生端：新注册账号没有任何报名 / 社团 / 收藏 / 积分，初始全为 0
  return [
    { label: '我的报名', value: val('myEnrolls', MY_ENROLLS.length), icon: '📋', bg: '#eef4ff', path: '/center/enrolls' },
    { label: '我的社团', value: val(null, MY_CLUBS.length), icon: '🏠', bg: '#fff5e8', path: '/center/clubs' },
    { label: '我的收藏', value: val(null, favoritesStore.count), icon: '⭐', bg: '#ecf9f1', path: '/center/favorites' },
    { label: '我的积分', value: val(null, MY_POINTS.total), icon: '🎖️', bg: '#fdeeee', path: '/center/points' }
  ]
})

const QUICK_ACTIONS = [
  { key: 'activities', label: '活动列表', icon: '📚', roles: ['student'], path: '/activities' },
  { key: 'student', label: '学生活动', icon: '🎪', roles: ['student'], path: '/student/activities' },
  { key: 'enrolls', label: '我的报名', icon: '📋', roles: ['student'], path: '/center/enrolls' },
  { key: 'clubs', label: '我的社团', icon: '🏠', roles: ['student'], path: '/center/clubs' },
  { key: 'publish', label: '发布活动', icon: '➕', roles: ['club'], path: '/publish' },
  { key: 'roster', label: '报名名单', icon: '👥', roles: ['club'], path: '/activities' },
  { key: 'notice', label: '公告管理', icon: '📢', roles: ['club', 'admin'], path: '/notices' },
  { key: 'audit', label: '活动审核', icon: '✅', roles: ['admin'], path: '/admin/audit' },
  { key: 'overview', label: '平台概览', icon: '📊', roles: ['admin'], path: '/activities' }
]
const visibleActions = computed(() => QUICK_ACTIONS.filter((a) => a.roles.includes(userStore.role)))

const categoryBars = [
  { name: '户外运动', value: 38, color: '#4f7cff' },
  { name: '文艺音乐', value: 26, color: '#8a6bff' },
  { name: '学术科技', value: 20, color: '#6a5cff' },
  { name: '公益志愿', value: 16, color: '#a48dff' }
]

function onAction(action) {
  if (action.path) router.push(action.path)
  else ElMessage.info(`「${action.label}」模块由小组成员开发中`)
}
function onStatClick(item) {
  if (item.path) router.push(item.path)
  else ElMessage.info(`「${item.label}」模块由小组成员开发中`)
}
function onEnroll(act) {
  ElMessage.success(`已提交报名：${act.title}`)
}
function goCenter() {
  router.push('/center/profile')
}
function goActivities() {
  router.push(userStore.isStudent ? '/student/activities' : '/activities')
}
function soon() {
  ElMessage.info('该模块由小组成员开发中')
}
</script>

<style scoped lang="scss">
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 欢迎横幅 */
.hero-banner {
  background: var(--gradient);
  border-radius: 22px;
  padding: 36px 40px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  position: relative;
  box-shadow: 0 18px 40px rgba(91, 140, 255, 0.28);
}
.hero-glow {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  filter: blur(6px);
  pointer-events: none;
}
.hero-glow-1 {
  width: 220px;
  height: 220px;
  top: -90px;
  right: 120px;
}
.hero-glow-2 {
  width: 150px;
  height: 150px;
  bottom: -70px;
  right: -30px;
}
.greet {
  font-size: 15px;
  opacity: 0.9;
  letter-spacing: 1px;
}
.hello {
  font-size: 30px;
  font-weight: 700;
  margin: 6px 0 10px;
}
.hero-desc {
  opacity: 0.92;
  font-size: 14px;
}
.hero-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}
.hero-chip {
  font-size: 12px;
  padding: 5px 13px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(4px);
}
.hero-actions {
  margin-top: 22px;
  display: flex;
  gap: 12px;
}
.hero-btn-white {
  background: #fff;
  color: var(--primary);
  border: none;
  font-weight: 600;
}
.hero-btn-ghost {
  background: transparent;
  color: #fff;
  border-color: rgba(255, 255, 255, 0.7);
}
.hero-deco {
  font-size: 100px;
  opacity: 0.95;
  position: relative;
  z-index: 1;
  animation: float 3.2s ease-in-out infinite;
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-12px);
  }
}

/* 统计卡片 */
.stat-row {
  margin: 0;
}
.stat-card {
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  :deep(.el-card__body) {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 14px 32px rgba(79, 124, 255, 0.18);
  }
}
.stat-icon {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  flex-shrink: 0;
}
.stat-num {
  font-size: 25px;
  font-weight: 700;
  color: var(--text);
}
.stat-label {
  font-size: 13px;
  color: var(--text-sub);
  margin-top: 2px;
}

.mid-row,
.bottom-row {
  margin: 0;
}

/* 轮播 */
.banner-carousel {
  border-radius: 16px;
  overflow: hidden;
}
.banner {
  height: 220px;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 0 32px;
  color: #fff;
}
.banner-emoji {
  font-size: 56px;
}
.banner-title {
  font-size: 22px;
  font-weight: 700;
}
.banner-desc {
  margin-top: 8px;
  opacity: 0.9;
}

/* 公告 */
.notice-card,
.quick-card,
.chart-card {
  height: 100%;
}
.card-head {
  margin-bottom: 14px;
}
.notice-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-title {
  font-size: 16px;
  font-weight: 700;
}
.detail-meta {
  font-size: 12px;
  color: var(--text-sub);
  margin-bottom: 12px;
}
.detail-content {
  font-size: 14px;
  line-height: 1.9;
  white-space: pre-wrap;
  color: var(--text);
}
.notice-item {
  cursor: pointer;
}
.notice-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.notice-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 10px;
  border-radius: 10px;
  transition: background 0.2s;
}
.notice-item:hover {
  background: #f6f8ff;
}
.notice-title {
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.notice-date {
  font-size: 12px;
  color: var(--text-sub);
  flex-shrink: 0;
}

/* 快捷入口 */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 16px;
}
.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  border-radius: 16px;
  padding: 10px 6px;
  transition: transform 0.2s ease, background 0.2s ease;
}
.quick-item:hover {
  background: #f6f8ff;
  transform: translateY(-3px);
}
.quick-item:active {
  transform: scale(0.95);
}
.quick-icon {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: linear-gradient(135deg, #eef4ff, #f3f0ff);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  transition: box-shadow 0.2s ease;
}
.quick-item:hover .quick-icon {
  box-shadow: 0 8px 18px rgba(91, 107, 255, 0.22);
}
.quick-label {
  font-size: 13px;
  color: var(--text);
}

/* 推荐活动 */
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.section-title {
  font-size: 17px;
  font-weight: 700;
}
.more {
  font-size: 13px;
  color: var(--text-sub);
  cursor: pointer;
}
.act-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.act-card {
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  border: 1px solid var(--border);
  :deep(.el-card__body) {
    display: flex;
    gap: 14px;
  }
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 30px rgba(79, 124, 255, 0.16);
    border-color: #d9e5ff;
  }
}
.act-cover {
  width: 76px;
  height: 76px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  flex-shrink: 0;
}
.act-cover.enrolling {
  background: #eef4ff;
}
.act-cover.ongoing {
  background: #fff5e8;
}
.act-cover.finished {
  background: #f1f2f5;
}
.act-body {
  flex: 1;
  min-width: 0;
}
.act-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.act-title {
  font-size: 15px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.act-club {
  margin-top: 6px;
  font-size: 12px;
  color: var(--primary);
}
.act-meta {
  margin: 6px 0 10px;
  font-size: 12px;
  color: var(--text-sub);
}
.act-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.capacity {
  font-size: 12px;
  color: var(--text-sub);
}

/* 分类占比 */
.bar-item {
  margin-bottom: 18px;
}
.bar-label {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 8px;
}

@media (max-width: 1100px) {
  .quick-grid {
    grid-template-columns: repeat(4, 1fr);
  }
  .act-grid {
    grid-template-columns: 1fr;
  }
}
</style>
