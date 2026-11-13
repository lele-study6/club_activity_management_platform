<template>
  <div class="page">
    <van-nav-bar title="活动详情" left-arrow @click-left="router.back()" />

    <van-loading v-if="loading" class="center" color="#1989fa" vertical>
      加载中
    </van-loading>

    <van-empty v-else-if="!activity" image="error" description="活动不存在或已下架">
      <van-button round type="primary" size="small" @click="loadDetail">
        重新加载
      </van-button>
    </van-empty>

    <template v-else>
      <!-- 海报占位 -->
      <div class="poster-wrap">
        <van-image class="poster" :src="activity.poster" fit="cover">
          <template #error>
            <div class="poster poster--empty">活动海报</div>
          </template>
          <template #loading>
            <div class="poster poster--empty">活动海报</div>
          </template>
        </van-image>
        <van-tag class="poster-tag" :type="statusMeta.type" round>
          {{ statusMeta.text }}
        </van-tag>
      </div>

      <!-- 基础信息 -->
      <section class="section">
        <h1 class="title">{{ activity.title }}</h1>
        <div class="meta-row">
          <span class="label">时间</span>
          <span class="value">
            {{ formatTime(activity.startTime, true) }}
            <template v-if="activity.endTime"> ~ {{ formatTime(activity.endTime) }}</template>
          </span>
        </div>
        <div class="meta-row">
          <span class="label">地点</span>
          <span class="value">{{ activity.place || '地点待定' }}</span>
        </div>
        <div class="meta-row">
          <span class="label">名额</span>
          <span class="value">
            已报名 {{ getEnrolled(activity) }} / {{ getCapacity(activity) }}
            <span class="remain">（剩余 {{ remain }} 个名额）</span>
          </span>
        </div>
        <van-progress
          :percentage="getPercent(activity)"
          :color="getPercent(activity) >= 100 ? '#ee0a24' : '#1989fa'"
          class="progress"
        />
      </section>

      <!-- 活动介绍 -->
      <section class="section">
        <h2 class="section-title">活动介绍</h2>
        <div class="desc">{{ activity.description || '暂无活动介绍' }}</div>
      </section>

      <!-- 签到二维码占位：仅进行中的活动显示 -->
      <section v-if="showQr" class="section">
        <h2 class="section-title">现场签到</h2>
        <div class="qr">
          <van-image class="qr-img" :src="activity.qrCode" fit="contain">
            <template #error>
              <div class="qr-img qr--empty">二维码<br />待上传</div>
            </template>
            <template #loading>
              <div class="qr-img qr--empty">二维码<br />待上传</div>
            </template>
          </van-image>
          <p class="qr-tip">活动进行中，向工作人员出示此码完成签到</p>
        </div>
      </section>

      <!-- 底部报名按钮（状态机驱动） -->
      <div class="footer-bar">
        <van-button
          type="primary"
          block
          round
          :loading="enrolling"
          :disabled="btn.disabled"
          @click="onMainAction"
        >
          {{ btn.text }}
        </van-button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showSuccessToast, showConfirmDialog } from 'vant'
import { getActivityDetail, getMyEnrollments, enrollActivity } from '@/api/activity'
import { useUserStore } from '@/stores/user'
import {
  getStatusMeta,
  formatTime,
  getCapacity,
  getEnrolled,
  getPercent,
  getRemain
} from '@/utils/activity'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activityId = route.params.id
const activity = ref(null)
const loading = ref(false)
const enrolling = ref(false)
const hasEnrolled = ref(false)

const statusMeta = computed(() => getStatusMeta(activity.value?.status))
const remain = computed(() => getRemain(activity.value))
const showQr = computed(() => !!activity.value && statusMeta.value.group === 'running')

/** 按钮状态机：一个地方决定文案 + 是否可点，避免各处 if 判断散落 */
const btn = computed(() => {
  if (!activity.value) return { text: '加载中', disabled: true, action: '' }
  if (!userStore.isLogin) return { text: '登录后报名', disabled: false, action: 'login' }
  if (statusMeta.value.group === 'end') return { text: '活动已结束', disabled: true, action: '' }
  if (hasEnrolled.value) return { text: '已报名', disabled: true, action: '' }
  if (remain.value <= 0) return { text: '名额已满', disabled: true, action: '' }
  if (statusMeta.value.group !== 'enroll')
    return { text: '暂不可报名', disabled: true, action: '' }
  return { text: '立即报名', disabled: false, action: 'enroll' }
})

async function loadDetail() {
  loading.value = true
  try {
    const data = await getActivityDetail(activityId)
    activity.value = data
    await checkEnrolled(data)
  } catch (e) {
    activity.value = null
    showToast(e.message || '活动详情加载失败')
  } finally {
    loading.value = false
  }
}

/** 判断我是否已报名：优先用后端字段，没有再查我的报名列表兜底 */
async function checkEnrolled(data) {
  const flag = data?.hasEnrolled ?? data?.enrolled ?? data?.isEnrolled
  if (typeof flag === 'boolean') {
    hasEnrolled.value = flag
    return
  }
  if (!userStore.isLogin) {
    hasEnrolled.value = false
    return
  }
  try {
    const res = await getMyEnrollments(userStore.userInfo?.id ?? userStore.userInfo?.userId)
    const arr = Array.isArray(res) ? res : res?.list || []
    hasEnrolled.value = arr.some(
      (e) =>
        String(e.activityId ?? e.activity_id) === String(activityId) &&
        e.status !== 'cancelled'
    )
  } catch {
    hasEnrolled.value = false
  }
}

async function onMainAction() {
  if (btn.value.disabled) return

  if (btn.value.action === 'login') {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }

  if (btn.value.action === 'enroll') {
    try {
      await showConfirmDialog({
        title: '确认报名',
        message: `确定报名「${activity.value.title}」吗？`,
        confirmButtonText: '确认报名',
        cancelButtonText: '再想想'
      })
    } catch {
      return // 用户点了取消
    }
    await doEnroll()
  }
}

async function doEnroll() {
  // 本地先拦一道，避免无意义请求
  if (hasEnrolled.value) {
    showToast('你已报名该活动，请勿重复提交')
    return
  }
  if (remain.value <= 0) {
    showToast('名额已满，报名失败')
    return
  }

  enrolling.value = true
  try {
    await enrollActivity({
      activityId: activity.value.id,
      userId: userStore.userInfo?.id ?? userStore.userInfo?.userId
    })

    // 报名成功：本地更新，不整页重刷，避免页面闪
    hasEnrolled.value = true
    activity.value.enrolledCount = getEnrolled(activity.value) + 1
    showSuccessToast('报名成功')
  } catch (e) {
    // 后端业务报错统一在这拦：重复报名 / 名额已满 / 活动已结束
    const msg = e.message || ''
    if (e.status === 409 || /重复|已报名/.test(msg)) {
      hasEnrolled.value = true
      showToast('你已报名该活动，请勿重复报名')
    } else if (/满|名额已满|full/i.test(msg)) {
      showToast('名额已满，报名失败')
      loadDetail() // 同步最新人数
    } else if (/结束|已结束|closed/i.test(msg)) {
      showToast('活动已结束，无法报名')
    } else if (e.status === 401) {
      showToast('登录已过期，请重新登录')
      router.push({ path: '/login', query: { redirect: route.fullPath } })
    } else {
      showToast(msg || '报名失败，请稍后重试')
    }
  } finally {
    enrolling.value = false
  }
}

onMounted(loadDetail)
</script>

<style lang="scss" scoped>
@use '@/assets/style/variables.scss' as v;

.page {
  min-height: 100vh;
  padding-bottom: calc(84px + env(safe-area-inset-bottom));
  background: v.$color-bg;
}

.center {
  padding: 80px 0;
}

/* ---------- 海报 ---------- */
.poster-wrap {
  position: relative;
}

.poster {
  display: block;
  width: 100%;
  height: 220px;
}

.poster--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 220px;
  background: linear-gradient(135deg, #dbeafe, #eff6ff);
  color: #7fa8dc;
  font-size: v.$font-md;
}

.poster-tag {
  position: absolute;
  top: v.$space-lg;
  left: v.$space-lg;
}

/* ---------- 信息卡片 ---------- */
.section {
  margin: v.$space-md;
  padding: v.$space-lg;
  background: #fff;
  border-radius: v.$radius-lg;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.title {
  margin: 0 0 v.$space-md;
  font-size: v.$font-xl;
  font-weight: 600;
  color: v.$color-text;
  line-height: 1.4;
}

.section-title {
  margin: 0 0 v.$space-md;
  font-size: v.$font-lg;
  font-weight: 600;
  color: v.$color-text;
}

.meta-row {
  display: flex;
  align-items: flex-start;
  gap: v.$space-md;
  margin-bottom: v.$space-sm;
  font-size: v.$font-md;
}

.label {
  flex: none;
  width: 40px;
  color: v.$color-text-sub;
}

.value {
  flex: 1;
  color: v.$color-text;
  line-height: 1.5;
}

.remain {
  color: v.$color-text-sub;
  font-size: v.$font-xs;
}

.progress {
  margin-top: v.$space-md;
}

.desc {
  font-size: v.$font-md;
  line-height: 1.8;
  color: v.$color-text;
  white-space: pre-wrap;
}

/* ---------- 二维码占位 ---------- */
.qr {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-img {
  width: 180px;
  height: 180px;
}

.qr--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: #f2f4f8;
  border: 1px dashed v.$color-border;
  border-radius: v.$radius-md;
  color: v.$color-text-sub;
  font-size: v.$font-sm;
  line-height: 1.6;
}

.qr-tip {
  margin: v.$space-md 0 0;
  color: v.$color-text-sub;
  font-size: v.$font-xs;
}

/* ---------- 底部固定按钮栏 ---------- */
.footer-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  max-width: 640px;
  margin: 0 auto;
  padding: v.$space-md v.$space-lg calc(v.$space-md + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
}
</style>
