<template>
  <div class="student-activities page-container">
    <section class="act-hero">
      <div class="act-hero__glow"></div>
      <div class="act-hero__text">
        <div class="act-hero__kicker">STUDENT ACTIVITIES</div>
        <h1>学生活动广场</h1>
        <p>无论新同学还是老同学，都能在这里查看全校社团已发布的活动</p>
      </div>
      <div class="act-hero__emoji">🎪</div>
    </section>

    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <el-input
          ref="searchRef"
          v-model="keyword"
          placeholder="搜索活动名称 / 社团 / 地点（回车搜索，ESC 清空）"
          clearable
          class="search"
          :prefix-icon="Search"
          @keyup.enter="apply"
          @clear="apply"
        />
        <el-radio-group v-model="status" @change="apply">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="enrolling">报名中</el-radio-button>
          <el-radio-button value="ongoing">进行中</el-radio-button>
          <el-radio-button value="finished">已结束</el-radio-button>
        </el-radio-group>
        <span class="toolbar-tip">共 {{ filtered.length }} 场活动</span>
      </div>
    </el-card>

    <el-empty v-if="!loading && !filtered.length" description="暂无符合条件的活动" />
    <div v-else v-loading="loading" class="act-grid">
      <el-card
        v-for="item in filtered"
        :key="item.key"
        class="act-card"
        shadow="hover"
        @click="openDetail(item)"
      >
        <div class="act-cover">
          <img v-if="item.poster" :src="item.poster" :alt="item.title" class="act-poster" />
          <PosterPlaceholder
            v-else
            variant="thumb"
            :title="item.title"
            :club-name="item.clubName"
            :seed="item.id"
          />
        </div>
        <div class="act-body">
          <div class="act-top">
            <span class="act-club">{{ item.clubName }}</span>
            <StatusTag :status="item.status" size="small" />
          </div>
          <h3 class="act-title">{{ item.title }}</h3>
          <p class="act-meta">🕐 {{ item.date }}</p>
          <p class="act-meta">📍 {{ item.place }}</p>
          <p v-if="item.college" class="act-meta">🏫 {{ item.college }}</p>
          <el-progress
            :percentage="item.capacity ? Math.min(100, Math.round((item.enrolled / item.capacity) * 100)) : 0"
            :stroke-width="6"
            :show-text="false"
          />
          <div class="act-foot">
            <span class="act-seats">已报 {{ item.enrolled }}/{{ item.capacity }} 人</span>
            <el-button link type="primary" @click.stop="openDetail(item)">查看详情 ›</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog v-model="detailVisible" :title="current?.title || '活动详情'" width="520px">
      <template v-if="current">
        <div class="detail-hero">
          <img v-if="current.poster" :src="current.poster" :alt="current.title" />
          <PosterPlaceholder
            v-else
            variant="hero"
            :title="current.title"
            :club-name="current.clubName"
            :seed="current.id"
          />
        </div>
        <p class="detail-line"><b>主办社团：</b>{{ current.clubName }}</p>
        <p class="detail-line"><b>活动时间：</b>{{ current.date }}</p>
        <p class="detail-line"><b>活动地点：</b>{{ current.place }}</p>
        <p class="detail-line"><b>报名情况：</b>{{ current.enrolled }}/{{ current.capacity }} 人</p>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { getActivities } from '@/api'
import StatusTag from '@/components/common/StatusTag.vue'
import PosterPlaceholder from '@/components/common/PosterPlaceholder.vue'
import { RECOMMEND_ACTIVITIES } from '@/mock/demoData'
import { useFormKeys } from '@/composables/useFormKeys'
import { STATUS_ALIAS } from '@/utils/constants'

const router = useRouter()

const all = ref([])
const loading = ref(false)
const keyword = ref('')
const status = ref('all')
const searchRef = ref()
const detailVisible = ref(false)
const current = ref(null)

useFormKeys({
  refMap: { keyword: searchRef },
  order: [],
  onEscape: () => {
    keyword.value = ''
  },
})

function normalizeApi(a) {
  return {
    key: `api-${a.id}`,
    id: a.id,
    title: a.title,
    clubName: a.clubName,
    college: a.college || '',
    date: a.date,
    place: a.place,
    capacity: a.capacity,
    enrolled: a.enrolledCount ?? a.enrolled ?? 0,
    // 统一词表 enrolling / ongoing / finished，旧数据 signup / ended 走别名兼容
    status: STATUS_ALIAS[a.status] || a.status,
    poster: a.poster || '',
  }
}

function normalizeDemo(a) {
  return {
    key: `demo-${a.activityId}`,
    id: a.activityId,
    title: a.title,
    clubName: a.clubName,
    college: '',
    date: a.date,
    place: a.place,
    capacity: a.capacity,
    enrolled: a.enrolled,
    status: a.status,
    poster: '',
    emoji: a.emoji,
  }
}

async function load() {
  loading.value = true
  try {
    const list = await getActivities()
    // 管理员也能进这个页面，待审核 / 已驳回的活动不在这里展示
    const apiItems = list
      .filter((a) => !['pending', 'rejected'].includes(STATUS_ALIAS[a.status] || a.status))
      .map(normalizeApi)
    const titles = new Set(apiItems.map((a) => a.title))
    const demoItems = RECOMMEND_ACTIVITIES.filter((a) => !titles.has(a.title)).map(normalizeDemo)
    all.value = [...apiItems, ...demoItems]
  } catch {
    all.value = RECOMMEND_ACTIVITIES.map(normalizeDemo)
  } finally {
    loading.value = false
  }
}

const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  return all.value.filter((item) => {
    const matchStatus = status.value === 'all' || item.status === status.value
    const matchKeyword =
      !k ||
      item.title.toLowerCase().includes(k) ||
      item.clubName.toLowerCase().includes(k) ||
      item.place.toLowerCase().includes(k)
    return matchStatus && matchKeyword
  })
})

function apply() {
  searchRef.value?.blur?.()
}

function openDetail(item) {
  current.value = item
  if (typeof item.id === 'number' || /^\d+$/.test(String(item.id))) {
    router.push(`/activity/${item.id}`)
  } else {
    detailVisible.value = true
  }
}

onMounted(load)
</script>

<style scoped lang="scss">
.student-activities {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.act-hero {
  position: relative;
  overflow: hidden;
  background: var(--gradient);
  color: #fff;
  border-radius: 22px;
  padding: 32px 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 16px 36px rgba(91, 140, 255, 0.24);
}
.act-hero__glow {
  position: absolute;
  width: 220px;
  height: 220px;
  right: 100px;
  top: -100px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
}
.act-hero__text {
  position: relative;
  z-index: 1;
}
.act-hero__kicker {
  font-size: 11px;
  letter-spacing: 0.2em;
  opacity: 0.8;
}
.act-hero h1 {
  font-size: 28px;
  margin: 8px 0 10px;
}
.act-hero p {
  font-size: 14px;
  opacity: 0.92;
}
.act-hero__emoji {
  position: relative;
  z-index: 1;
  font-size: 78px;
}
.toolbar-card {
  border-radius: var(--radius);
}
.toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}
.search {
  width: 320px;
}
.toolbar-tip {
  margin-left: auto;
  font-size: 13px;
  color: var(--text-sub);
}
.act-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 16px;
}
.act-card {
  border-radius: var(--radius);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 30px rgba(79, 124, 255, 0.16);
  }
}
.act-cover {
  height: 100px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.act-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.act-body {
  padding-top: 12px;
}
.act-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.act-club {
  font-size: 12px;
  color: var(--primary);
  background: #eef3ff;
  padding: 2px 10px;
  border-radius: 999px;
}
.act-title {
  margin: 10px 0 8px;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.act-meta {
  margin-bottom: 5px;
  font-size: 12px;
  color: var(--text-sub);
}
.act-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
.act-seats {
  font-size: 12px;
  color: var(--text-sub);
}
.detail-hero {
  height: 180px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.detail-line {
  font-size: 14px;
  line-height: 1.9;
  color: var(--text);
}
@media (max-width: 720px) {
  .act-hero {
    padding: 24px;
  }
  .act-hero__emoji {
    display: none;
  }
  .search {
    width: 100%;
  }
  .toolbar-tip {
    margin-left: 0;
  }
  .act-grid {
    grid-template-columns: 1fr;
  }
}
</style>
