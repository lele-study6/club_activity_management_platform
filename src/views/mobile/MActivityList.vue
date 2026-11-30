<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showFailToast } from 'vant'
import ActivityCard from '@/components/pc/ActivityCard.vue'
import { activitySummary, listActivities } from '@/api/activities'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const user = useUserStore()
/** 学生 / 社团只看审核通过的活动；管理员需要看全量做预览 */
const onlyPassed = computed(() => user.role !== 'admin')

const tabs = [
  { name: 'all', title: '全部' },
  { name: 'enrolling', title: '报名中' },
  { name: 'ongoing', title: '进行中' },
  { name: 'ended', title: '已结束' },
]

const tab = ref('all')
const keyword = ref('')
const items = ref([])
const loading = ref(false)
const finished = ref(false)
const page = ref(1)
const pageSize = 10
const summary = ref({ total: 0, enrolling: 0, ongoing: 0 })

async function onLoad() {
  if (loading.value) return
  loading.value = true
  try {
    const res = await listActivities({
      status: tab.value,
      keyword: keyword.value,
      onlyPassed: onlyPassed.value,
      page: page.value,
      pageSize,
    })
    items.value = page.value === 1 ? res.list : items.value.concat(res.list)
    finished.value = !res.hasMore
    page.value += 1
  } catch (err) {
    showFailToast(err.message || '活动加载失败')
    finished.value = true
  } finally {
    loading.value = false
  }
}

function reload() {
  page.value = 1
  items.value = []
  finished.value = false
  onLoad()
}

function goDetail(activity) {
  router.push(`/activity/${activity.id}`)
}

onMounted(async () => {
  summary.value = await activitySummary({ onlyPassed: onlyPassed.value })
  onLoad()
})
</script>

<template>
  <div class="page page--list">
    <van-nav-bar title="校园社团活动平台" />

    <section class="hero">
      <p class="hero__kicker">CAMPUS CLUB · 2026</p>
      <h1 class="hero__title">发现属于你的<br />社团现场</h1>
      <div class="hero__stats">
        <div class="hero__stat">
          <strong>{{ summary.enrolling }}</strong>
          <span>正在报名</span>
        </div>
        <div class="hero__stat">
          <strong>{{ summary.ongoing }}</strong>
          <span>正在进行</span>
        </div>
        <div class="hero__stat">
          <strong>{{ summary.total }}</strong>
          <span>全部活动</span>
        </div>
      </div>
    </section>

    <div class="toolbar">
      <van-search
        v-model="keyword"
        shape="round"
        placeholder="搜索活动 / 社团 / 地点"
        background="transparent"
        @search="reload"
        @clear="reload"
      />
      <van-tabs
        v-model:active="tab"
        shrink
        :line-width="20"
        color="#4f7cff"
        title-active-color="#1f2733"
        @change="reload"
      >
        <van-tab v-for="item in tabs" :key="item.name" :name="item.name" :title="item.title" />
      </van-tabs>
    </div>

    <div class="list">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        :immediate-check="false"
        finished-text="已经到底啦"
        @load="onLoad"
      >
        <ActivityCard v-for="activity in items" :key="activity.id" :activity="activity" @open="goDetail" />
      </van-list>

      <van-empty
        v-if="!loading && !items.length"
        image="search"
        description="没有找到符合条件的活动，换个关键词试试"
      />
    </div>
  </div>
</template>

<style scoped>
.hero {
  padding: 22px 20px 20px;
  color: #fff;
  border-radius: 0 0 22px 22px;
  background:
    radial-gradient(120% 100% at 108% -10%, rgba(138, 107, 255, 0.3), transparent 55%),
    linear-gradient(150deg, #2a3f80 0%, #4f7cff 62%, #8a6bff 100%);
}
.hero__kicker { font-size: 9px; letter-spacing: 0.22em; opacity: 0.62; margin-bottom: 8px; }
.hero__title { font-size: 23px; font-weight: 700; line-height: 1.32; letter-spacing: -0.01em; margin-bottom: 16px; }
.hero__stats { display: flex; gap: 26px; padding-top: 14px; border-top: 1px solid rgba(255, 255, 255, 0.16); }
.hero__stat { display: flex; flex-direction: column; gap: 2px; }
.hero__stat strong { font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums; }
.hero__stat span { font-size: 10px; opacity: 0.66; letter-spacing: 0.08em; }
.toolbar { padding: 10px 6px 0; background: #fff; }
.list { padding: 12px 14px 0; }

/* 小屏（320–375）：标题和留白收一收，避免 hero 挤成两行 */
@media (max-width: 375px) {
  .hero { padding: 18px 16px 16px; }
  .hero__title { font-size: 20px; margin-bottom: 12px; }
  .hero__stats { gap: 16px; }
  .hero__stat strong { font-size: 17px; }
  .toolbar { padding: 8px 2px 0; }
  .list { padding: 10px 10px 0; }
}

/* 大屏手机（≥430）：把呼吸感还给内容 */
@media (min-width: 430px) {
  .hero { padding: 26px 24px 22px; }
  .list { padding: 14px 18px 0; }
}
</style>
