<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showConfirmDialog, showFailToast, showSuccessToast, showToast } from 'vant'
import PosterPlaceholder from '@/components/common/PosterPlaceholder.vue'
import QrPlaceholder from '@/components/common/QrPlaceholder.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import EnrollListSheet from '@/components/common/EnrollListSheet.vue'
import { cancelEnroll, enroll, getActivity } from '@/api/activities'
import { useUserStore } from '@/stores/user'
import { useFavoritesStore } from '@/stores/favorites'
import { canEnroll } from '@/utils/mobile-helpers'
import { formatDateTime, formatRange } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const user = useUserStore()
const favorites = useFavoritesStore()
const isFavorite = computed(() => favorites.isFavorite(activity.value?.id))

function toggleFavorite() {
  const added = favorites.toggle(activity.value)
  showSuccessToast(added ? '已加入收藏' : '已取消收藏')
}

const activity = ref(null)
const loading = ref(true)
const submitting = ref(false)
const sheet = ref(false)

async function load() {
  loading.value = true
  try {
    activity.value = await getActivity(route.params.id, user.user?.id)
  } catch (err) {
    showFailToast(err.message || '活动加载失败')
    activity.value = null
  } finally {
    loading.value = false
  }
}

const percentage = computed(() => {
  const current = activity.value
  if (!current || !current.capacity) return 0
  return Math.min(100, Math.round((current.enrollCount / current.capacity) * 100))
})

const seatsNote = computed(() => {
  const current = activity.value
  if (!current) return ''
  if (current.status === 'finished') return '活动已结束'
  if (current.enrollCount >= current.capacity) return '名额已满，无法继续报名'
  return `还剩 ${current.seatsLeft} 个名额`
})

const primary = computed(() => {
  const current = activity.value
  if (!current) return { label: '加载中', ok: false }
  if (current.enrolled) return { label: '已报名', ok: false }
  const check = canEnroll(current)
  if (!check.ok) return { label: check.reason, ok: false }
  return { label: '立即报名', ok: true }
})

const canCancel = computed(
  () => Boolean(activity.value?.enrolled) && activity.value?.status === 'enrolling',
)

const canViewEnrolls = computed(() => {
  const current = activity.value
  if (!current) return false
  if (user.role === 'admin') return true
  // clubId 在 user.user 上（store 的 getters 没有暴露 clubId，之前写成 user.clubId 恒为 undefined）
  if (user.role === 'club' && current.clubId === user.user?.clubId) return true
  return false
})

function goBack() {
  // 详情页是下钻页，回退到列表；用路由跳转而不是拼 /activities（PC 页面），
  // 保证返回后仍在移动端壳里
  if (window.history.length > 1) router.back()
  else router.push('/m/activities')
}

async function onEnroll() {
  const current = activity.value
  if (!current) return
  if (current.enrolled) {
    showToast('你已报名该活动，请勿重复报名')
    return
  }
  if (!primary.value.ok) {
    showToast(primary.value.label)
    return
  }

  try {
    await showConfirmDialog({
      title: '确认报名',
      message: `活动：${current.title}\n时间：${formatRange(current.date)}\n地点：${current.place}`,
      confirmButtonText: '确认报名',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }

  submitting.value = true
  try {
    await enroll(current.id, user.user.id)
    showSuccessToast('报名成功，请准时到场')
    await load()
  } catch (err) {
    showFailToast(err.message || '报名失败')
  } finally {
    submitting.value = false
  }
}

async function onCancelEnroll() {
  const current = activity.value
  if (!current) return
  try {
    await showConfirmDialog({
      title: '取消报名',
      message: '取消后名额将释放给其他同学，确认取消？',
      confirmButtonText: '确认取消',
      cancelButtonText: '保留报名',
    })
  } catch {
    return
  }

  submitting.value = true
  try {
    await cancelEnroll(current.id, user.user.id)
    showSuccessToast('已取消报名')
    await load()
  } catch (err) {
    showFailToast(err.message || '取消失败')
  } finally {
    submitting.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="page page--detail">
    <van-nav-bar title="活动详情" left-arrow @click-left="goBack" />

    <div v-if="loading" class="detail__loading">
      <van-loading size="22" /> 活动加载中…
    </div>

    <div v-else-if="!activity" class="detail__empty">
      <van-empty description="活动不存在或已被删除" />
      <van-button type="primary" round @click="router.push('/m/activities')">返回活动列表</van-button>
    </div>

    <template v-else>
      <div class="detail__hero">
        <img v-if="activity.poster" :src="activity.poster" :alt="activity.title" class="detail__poster-img" />
        <PosterPlaceholder
          v-else
          :title="activity.title"
          :club-name="activity.club?.name || '校园社团'"
          :seed="activity.id"
        />
        <StatusTag :status="activity.status" class="detail__status" />
      </div>

      <div class="detail__body">
        <h1 class="detail__title">
          <span>{{ activity.title }}</span>
          <button
            type="button"
            class="fav-btn"
            :class="{ active: isFavorite }"
            @click="toggleFavorite"
          >
            {{ isFavorite ? '★' : '☆' }}
          </button>
        </h1>

        <div class="detail__club">
          <span class="detail__club-mark">{{ activity.club?.short || '社团' }}</span>
          <div class="detail__club-info">
            <p class="detail__club-name">{{ activity.club?.name }}</p>
            <p class="detail__club-sub">主办社团</p>
          </div>
          <span class="detail__club-badge">校团委备案</span>
        </div>

        <div class="detail__meta">
          <div class="meta-row">
            <van-icon name="calendar-o" />
            <span class="meta-row__label">活动时间</span>
            <span class="meta-row__value">{{ formatRange(activity.date) }}</span>
          </div>
          <div class="meta-row">
            <van-icon name="location-o" />
            <span class="meta-row__label">活动地点</span>
            <span class="meta-row__value">{{ activity.place }}</span>
          </div>
          <div class="meta-row">
            <van-icon name="friends-o" />
            <span class="meta-row__label">报名人数</span>
            <span class="meta-row__value">
              {{ activity.enrollCount }} / {{ activity.capacity }} 人
            </span>
          </div>
        </div>

        <div class="detail__seats">
          <div class="detail__seats-head">
            <span>报名进度</span>
            <strong>{{ percentage }}%</strong>
          </div>
          <van-progress
            :percentage="percentage"
            stroke-width="6"
            :show-pivot="false"
            color="#4f7cff"
            track-color="#eef1f8"
          />
          <p class="detail__seats-note">{{ seatsNote }}</p>
        </div>

        <section v-if="activity.status === 'rejected' && activity.auditRemark" class="detail__notice">
          <p class="detail__notice-title">审核意见</p>
          <p class="detail__notice-text">{{ activity.auditRemark }}</p>
        </section>

        <section class="detail__block">
          <h2 class="section-title">活动介绍</h2>
          <p class="detail__desc">{{ activity.desc || '社团暂未填写活动介绍。' }}</p>
          <div class="detail__tags">
            <span class="detail__tag">#{{ activity.club?.name }}</span>
            <span class="detail__tag">#线下活动</span>
            <span class="detail__tag">#可计入第二课堂</span>
          </div>
        </section>

        <section v-if="canViewEnrolls" class="detail__block">
          <div class="detail__block-head">
            <h2 class="section-title">报名名单</h2>
            <van-button size="small" plain type="primary" round @click="sheet = true">
              查看 / 导出
            </van-button>
          </div>
          <p class="detail__hint">
            社团视角：共 {{ activity.enrollCount }} 人报名，可导出 CSV 名单（Excel 可直接打开）。
          </p>
        </section>

        <section v-if="activity.enrolled" class="detail__block">
          <h2 class="section-title">签到二维码</h2>
          <div class="detail__checkin">
            <QrPlaceholder :value="`${activity.id}:${user.user?.id || ''}`" />
            <div class="detail__checkin-info">
              <p class="detail__checkin-title">凭此码现场签到</p>
              <p class="detail__checkin-desc">
                占位二维码，仅用于界面演示；接入签到服务后由后端下发真实签到码。
              </p>
              <p class="detail__checkin-time">报名时间：{{ formatDateTime(activity.enrollTime) }}</p>
            </div>
          </div>
        </section>

        <p class="detail__foot-note">活动最终解释权归主办社团与校团委所有</p>
      </div>

      <div class="detail__bar">
        <van-button
          v-if="activity.enrolled"
          class="detail__bar-ghost"
          plain
          round
          type="danger"
          :disabled="!canCancel || submitting"
          @click="onCancelEnroll"
        >
          {{ canCancel ? '取消报名' : '报名已锁定' }}
        </van-button>
        <van-button
          class="detail__bar-main"
          round
          type="primary"
          :disabled="!primary.ok || submitting"
          :loading="submitting"
          @click="onEnroll"
        >
          {{ primary.label }}
        </van-button>
      </div>
    </template>

    <EnrollListSheet v-model:show="sheet" :activity="activity" />
  </div>
</template>

<style scoped>
/* 详情页整页铺白：手机壳底色是浅灰，内容不足一屏时底部会露出一条灰边 */
.page--detail {
  min-height: 100vh;
  background: var(--card);
}

.detail__loading,
.detail__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px 20px;
  color: var(--ink-3);
  font-size: 13px;
}

.detail__hero {
  position: relative;
}
.detail__poster-img {
  display: block;
  width: 100%;
  height: 208px;
  object-fit: cover;
}

.detail__status {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255, 255, 255, 0.94);
  border: none;
}

.detail__body {
  /* 手机壳底色是浅灰，内容区铺白，报名进度条 / 分隔线才不会陷在灰底里 */
  padding: 16px 16px 8px;
  background: var(--card);
}

.detail__title {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.36;
  letter-spacing: -0.01em;
}
.fav-btn {
  flex: none;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  font-size: 22px;
  line-height: 1;
  color: #98a2b3;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 50%;
  cursor: pointer;
}
.fav-btn.active { color: #f5a623; border-color: #f5d9a0; }

.detail__club {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 14px 0 16px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f7faf8;
  border: 1px solid var(--line);
}

.detail__club-mark {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(140deg, #4f7cff, #6a5cff);
}

.detail__club-info {
  flex: 1;
  min-width: 0;
}

.detail__club-name {
  font-size: 13px;
  font-weight: 600;
}

.detail__club-sub {
  margin-top: 2px;
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 0.04em;
}

.detail__club-badge {
  font-size: 10px;
  color: var(--accent);
  background: var(--accent-soft);
  border-radius: 20px;
  padding: 2px 8px;
  flex: none;
}

.detail__meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.meta-row .van-icon {
  color: var(--brand);
  font-size: 15px;
}

.meta-row__label {
  color: var(--ink-3);
  width: 56px;
  flex: none;
  font-size: 12px;
}

.meta-row__value {
  color: var(--ink);
  font-weight: 500;
  flex: 1;
  min-width: 0;
}

.detail__seats {
  padding: 14px 0 4px;
}

.detail__seats-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--ink-2);
  margin-bottom: 8px;
}

.detail__seats-head strong {
  font-size: 13px;
  color: var(--brand);
  font-variant-numeric: tabular-nums;
}

.detail__seats-note {
  margin-top: 8px;
  font-size: 11px;
  color: var(--ink-3);
}

.detail__notice {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fdf3f2;
  border: 1px solid #f6dcd8;
}

.detail__notice-title {
  font-size: 12px;
  font-weight: 600;
  color: #b4402f;
  margin-bottom: 4px;
}

.detail__notice-text {
  font-size: 12px;
  line-height: 1.6;
  color: #a1594d;
}

.detail__block {
  margin-top: 18px;
}

.detail__block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail__desc {
  font-size: 13px;
  line-height: 1.85;
  color: var(--ink-2);
  white-space: pre-wrap;
}

.detail__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.detail__tag {
  font-size: 11px;
  color: var(--brand-strong);
  background: var(--brand-soft);
  border-radius: 20px;
  padding: 4px 10px;
}

.detail__hint {
  margin-top: -4px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ink-3);
}

.detail__checkin {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 14px;
  border-radius: var(--radius);
  background: #f7faf8;
  border: 1px solid var(--line);
}

.detail__checkin-info {
  flex: 1;
  min-width: 0;
}

.detail__checkin-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
}

.detail__checkin-desc {
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-3);
}

.detail__checkin-time {
  margin-top: 8px;
  font-size: 11px;
  color: var(--ink-2);
}

.detail__foot-note {
  margin: 22px 0 10px;
  text-align: center;
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 0.04em;
}

.detail__bar {
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 100%;
  /* 与手机壳同宽，桌面端才不会出现底栏比壳宽一截 */
  max-width: var(--cap-phone-w, 480px);
  display: flex;
  gap: 10px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(8px);
  border-top: 1px solid var(--line);
  z-index: 50;
}

.detail__bar-ghost {
  flex: none;
  width: 112px;
}

.detail__bar-main {
  flex: 1;
}

/* 小屏：标题降一档，底栏两个按钮别挤成一行字 */
@media (max-width: 375px) {
  .detail__title { font-size: 19px; }
  .detail__bar { padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); gap: 8px; }
}
</style>
