<template>
  <div v-loading="loading" class="detail-page">
    <template v-if="activity">
      <el-page-header class="page-header" @back="$router.back()">
        <template #content>
          <span class="header-title">{{ activity.title }}</span>
        </template>
      </el-page-header>

      <el-row :gutter="16">
        <el-col :xs="24" :md="16">
          <el-card shadow="never" class="block">
            <!-- 活动海报：管理员上传则展示上传图，否则使用默认海报 -->
            <div class="poster">
              <img
                v-if="activity.poster"
                :src="activity.poster"
                :alt="activity.title"
                class="poster-img"
              />
              <div v-else class="poster-inner">
                <div class="poster-badge">{{ activity.clubName }}</div>
                <div class="poster-title">{{ activity.title }}</div>
                <div class="poster-meta">
                  {{ activity.date }} · {{ activity.place }}
                </div>
                <div class="poster-hint">默认活动海报</div>
              </div>
            </div>

            <el-descriptions :column="2" border class="desc-table">
              <el-descriptions-item label="活动时间">
                {{ timeText }}
              </el-descriptions-item>
              <el-descriptions-item label="活动地点">
                {{ activity.place }}
              </el-descriptions-item>
              <el-descriptions-item label="主办社团">
                {{ activity.clubName }}
              </el-descriptions-item>
              <el-descriptions-item label="报名情况">
                {{ activity.enrolledCount }} / {{ activity.capacity }}（剩 {{ activity.remain }}）
              </el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <el-tag :type="meta.type" effect="plain">{{ meta.text }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="发布时间">
                {{ activity.createTime }}
              </el-descriptions-item>
            </el-descriptions>

            <h3 class="section-title">活动介绍</h3>
            <p class="description">{{ activity.description || '主办方暂未填写活动介绍。' }}</p>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="8">
          <el-card shadow="never" class="block">
            <template #header>
              <div class="card-head-row">
                <span class="card-title">报名</span>
                <el-button
                  link
                  :type="isFavorite ? 'warning' : 'primary'"
                  @click="toggleFavorite"
                >
                  {{ isFavorite ? '★ 已收藏' : '☆ 收藏活动' }}
                </el-button>
              </div>
            </template>

            <el-progress
              :percentage="percent"
              :stroke-width="14"
              :status="percent >= 100 ? 'exception' : ''"
              text-inside
            />
            <p class="progress-text">
              已报名 {{ activity.enrolledCount }} 人，剩余 {{ activity.remain }} 个名额
            </p>

            <el-alert
              v-if="activity.status === 'pending'"
              title="该活动正在等待系统管理员审核"
              type="warning"
              :closable="false"
              show-icon
              class="tip"
            />
            <el-alert
              v-else-if="activity.status === 'rejected'"
              title="该活动审核未通过"
              type="error"
              :closable="false"
              show-icon
              class="tip"
            />

            <el-button
              type="primary"
              size="large"
              class="enroll-btn"
              :disabled="!canEnroll && userStore.isLogin"
              :loading="submitting"
              @click="onEnroll"
            >
              {{ enrollBtnText }}
            </el-button>

            <el-button
              v-if="canManage"
              size="large"
              class="enroll-btn"
              plain
              type="success"
              @click="$router.push(`/manage/enrolls/${activity.id}`)"
            >
              查看报名名单
            </el-button>

            <el-divider>签到二维码</el-divider>
            <div class="qr-wrap">
              <div class="qr-code">
                <span
                  v-for="(dark, i) in qrDots"
                  :key="i"
                  class="qr-cell"
                  :class="{ dark }"
                />
              </div>
              <p class="qr-hint">签到二维码占位 · 活动当天现场扫码签到</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getActivity, enroll } from '@/api'
import { useUserStore } from '@/stores/user'
import { useFavoritesStore } from '@/stores/favorites'
import { statusMeta, normalizeStatus } from '@/utils/constants'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const favorites = useFavoritesStore()
const isFavorite = computed(() => favorites.isFavorite(activity.value?.id))

function toggleFavorite() {
  const added = favorites.toggle(activity.value)
  ElMessage.success(added ? '已加入收藏' : '已取消收藏')
}

const loading = ref(true)
const submitting = ref(false)
const activity = ref(null)

const id = computed(() => Number(route.params.id))
// 同一组件内切换活动 id（例如从列表连续点开不同活动）时重新拉取详情
watch(id, (nextId) => {
  if (nextId && nextId !== activity.value?.id) load()
})
const meta = computed(() => statusMeta(activity.value?.status))
/** 统一词表后的状态：旧数据 signup / ended 也能正确判断 */
const status = computed(() => normalizeStatus(activity.value?.status || ''))

const percent = computed(() => {
  if (!activity.value) return 0
  const { enrolledCount, capacity } = activity.value
  return capacity ? Math.min(100, Math.round((enrolledCount / capacity) * 100)) : 0
})

/** 演示活动 date 里可能已带时刻， endTime 为空时不要显示多余的短横线 */
const timeText = computed(() => {
  const a = activity.value
  if (!a) return ''
  if (!a.startTime) return a.date || ''
  return `${a.date || ''} ${a.startTime}${a.endTime ? `-${a.endTime}` : ''}`
})

const canManage = computed(
  () =>
    userStore.isAdmin ||
    (userStore.isClub && activity.value?.clubId === userStore.user?.clubId)
)

const canEnroll = computed(() => {
  const a = activity.value
  if (!a) return false
  if (a.demo) return false
  if (!userStore.isStudent) return false
  if (status.value !== 'enrolling') return false
  if (a.joined) return false
  if (a.remain <= 0) return false
  return true
})

const enrollBtnText = computed(() => {
  const a = activity.value
  if (!a) return '立即报名'
  if (!userStore.isLogin) return '登录后报名'
  if (a.demo) return '演示活动'
  if (a.joined) return '已报名'
  if (!userStore.isStudent) return '仅学生可报名'
  if (status.value === 'pending') return '待审核'
  if (status.value === 'rejected') return '审核未通过'
  if (status.value === 'finished') return '活动已结束'
  if (status.value === 'ongoing') return '活动进行中'
  if (a.remain <= 0) return '名额已满'
  return '立即报名'
})

/** 伪二维码点阵占位 */
const qrDots = computed(() => {
  const seed = activity.value?.id || 1
  const arr = []
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const inCorner =
        (r < 5 && c < 5) || (r < 5 && c > 9) || (r > 9 && c < 5)
      let dark
      if (inCorner) {
        const rr = r < 5 ? r : r - 10
        const cc = c < 5 ? c : c - 10
        dark = rr === 0 || rr === 4 || cc === 0 || cc === 4 || (rr === 2 && cc === 2)
      } else {
        dark = (r * 17 + c * 31 + seed * 7) % 5 < 2
      }
      arr.push(dark)
    }
  }
  return arr
})

async function load() {
  loading.value = true
  try {
    activity.value = await getActivity(id.value)
  } catch (e) {
    activity.value = null
  } finally {
    loading.value = false
  }
}

async function onEnroll() {
  // 未登录：带上 redirect 去登录页，登录后回到当前详情页
  if (!userStore.isLogin) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  // 双保险：即使按钮状态因缓存/并发没有及时刷新，也不允许重复提交报名
  if (activity.value.joined) {
    ElMessage.warning('你已报名该活动，请勿重复报名')
    await load()
    return
  }
  if (!canEnroll.value) return
  submitting.value = true
  try {
    await enroll(activity.value.id)
    ElMessage.success('报名成功！可在「个人中心 - 我的报名」查看')
    await load()
  } catch (e) {
    /* 拦截器已提示（重复报名 / 名额已满等） */
  } finally {
    submitting.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.detail-page { min-height: 300px; }
.page-header { margin-bottom: 16px; }
.header-title { font-weight: 600; font-size: 16px; }
.block { border-radius: 10px; margin-bottom: 16px; }
.card-title { font-weight: 600; }
.card-head-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }

.poster {
  height: 200px;
  border-radius: 10px;
  background: var(--gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
  overflow: hidden;
}
.poster-img { width: 100%; height: 100%; object-fit: cover; }
.poster-inner { text-align: center; color: #fff; padding: 0 16px; }
.poster-badge {
  display: inline-block;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 20px;
  background: rgba(255, 255, 255, .22);
  margin-bottom: 10px;
}
.poster-title { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
.poster-meta { font-size: 13px; opacity: .9; }
.poster-hint { margin-top: 14px; font-size: 11px; opacity: .65; letter-spacing: 1px; }

.desc-table { margin-bottom: 8px; }
.section-title { font-size: 15px; margin: 18px 0 8px; }
.description { line-height: 1.8; color: var(--ink-2); font-size: 14px; white-space: pre-wrap; }

.progress-text { font-size: 12px; color: var(--ink-3); margin: 8px 0 14px; }
.tip { margin-bottom: 12px; }
.enroll-btn { width: 100%; margin-bottom: 10px; }

.qr-wrap { text-align: center; }
.qr-code {
  width: 150px;
  height: 150px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(15, 1fr);
  grid-template-rows: repeat(15, 1fr);
  padding: 6px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 8px;
}
.qr-cell { background: transparent; }
.qr-cell.dark { background: var(--ink); }
.qr-hint { font-size: 12px; color: var(--ink-3); margin-top: 10px; }
</style>