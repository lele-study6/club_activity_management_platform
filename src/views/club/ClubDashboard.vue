<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showFailToast } from 'vant'
import PageHeader from '@/components/PageHeader.vue'
import StatusTag from '@/components/StatusTag.vue'
import EnrollListSheet from '@/components/EnrollListSheet.vue'
import { listActivities } from '@/api/activities'
import { useUserStore } from '@/store/user'
import { dayLabel, formatTime } from '@/utils/format'

const router = useRouter()
const user = useUserStore()
const club = computed(() => user.user?.club)

const tabs = [
  { name: 'all', title: '全部' },
  { name: 'enrolling', title: '报名中' },
  { name: 'ongoing', title: '进行中' },
  { name: 'pending', title: '待审核' },
  { name: 'ended', title: '已结束' },
]

const tab = ref('all')
const rows = ref([])
const allRows = ref([])
const loading = ref(false)
const sheetVisible = ref(false)
const currentActivity = ref(null)

const stats = computed(() => {
  const total = allRows.value.length
  const enrolling = allRows.value.filter((a) => a.status === 'enrolling').length
  const pending = allRows.value.filter((a) => a.status === 'pending').length
  const enrolls = allRows.value.reduce((sum, a) => sum + a.enrollCount, 0)
  return { total, enrolling, pending, enrolls }
})

async function load() {
  loading.value = true
  try {
    const [res, all] = await Promise.all([
      listActivities({ clubId: club.value?.id, status: tab.value, pageSize: 100 }),
      listActivities({ clubId: club.value?.id, pageSize: 200 }),
    ])
    rows.value = res.list
    allRows.value = all.list
  } catch (err) {
    showFailToast(err.message || '活动加载失败')
  } finally {
    loading.value = false
  }
}

function openSheet(activity) {
  currentActivity.value = activity
  sheetVisible.value = true
}

function switchTab(name) {
  if (tab.value === name) return
  tab.value = name
  load()
}

onMounted(load)
</script>

<template>
  <div class="dashboard">
    <PageHeader
      eyebrow="CLUB CONSOLE"
      :title="club?.name || '我的社团活动'"
      subtitle="社团管理员视角：查看报名情况、导出名单、追踪审核状态"
    >
      <template #actions>
        <van-button type="primary" round size="small" icon="plus" @click="router.push('/publish')">
          发布活动
        </van-button>
      </template>
    </PageHeader>

    <div class="stat-grid">
      <div class="stat-card">
        <p class="stat-card__label">活动总数</p>
        <p class="stat-card__value">{{ stats.total }}</p>
      </div>
      <div class="stat-card">
        <p class="stat-card__label">正在报名</p>
        <p class="stat-card__value is-brand">{{ stats.enrolling }}</p>
      </div>
      <div class="stat-card">
        <p class="stat-card__label">待审核</p>
        <p class="stat-card__value is-accent">{{ stats.pending }}</p>
      </div>
      <div class="stat-card">
        <p class="stat-card__label">累计报名</p>
        <p class="stat-card__value">{{ stats.enrolls }}</p>
      </div>
    </div>

    <div class="toolbar">
      <div class="filter">
        <button
          v-for="item in tabs"
          :key="item.name"
          type="button"
          class="filter__item"
          :class="{ 'is-active': tab === item.name }"
          @click="switchTab(item.name)"
        >
          {{ item.title }}
        </button>
      </div>
      <p class="toolbar__hint">
        <van-icon name="info-o" /> 报名名单支持一键导出 CSV，可直接用 Excel 打开
      </p>
    </div>

    <div v-if="loading" class="loading"><van-loading size="20" /> 加载中…</div>

    <template v-else>
      <div v-if="rows.length" class="table-wrap desktop-only">
        <table class="dtable">
          <thead>
            <tr>
              <th>活动</th>
              <th>时间</th>
              <th>地点</th>
              <th>报名 / 名额</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>
                <p class="cell-title">{{ row.title }}</p>
                <p class="cell-sub">{{ row.desc ? row.desc.slice(0, 22) + '…' : '暂无简介' }}</p>
              </td>
              <td class="nowrap">
                {{ dayLabel(row.date) }} {{ formatTime(row.date) }}
              </td>
              <td>{{ row.place }}</td>
              <td class="nums">
                <strong>{{ row.enrollCount }}</strong>
                <span class="muted"> / {{ row.capacity }}</span>
              </td>
              <td><StatusTag :status="row.status" /></td>
              <td>
                <div class="cell-actions">
                  <van-button
                    size="mini"
                    plain
                    type="primary"
                    round
                    @click="openSheet(row)"
                  >
                    报名名单
                  </van-button>
                  <van-button
                    size="mini"
                    plain
                    round
                    @click="router.push(`/activity/${row.id}`)"
                  >
                    详情
                  </van-button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="empty">
        <van-empty description="这个分类下还没有活动">
          <van-button type="primary" round size="small" @click="router.push('/publish')">
            去发布活动
          </van-button>
        </van-empty>
      </div>

      <div v-if="rows.length" class="row-cards mobile-only">
        <article v-for="row in rows" :key="`m-${row.id}`" class="row-card">
          <div class="row-card__head">
            <h3 class="row-card__title">{{ row.title }}</h3>
            <StatusTag :status="row.status" />
          </div>
          <div class="row-card__meta">
            <span><van-icon name="clock-o" /> {{ dayLabel(row.date) }} {{ formatTime(row.date) }}</span>
            <span><van-icon name="location-o" /> {{ row.place }}</span>
            <span><van-icon name="friends-o" /> 报名 {{ row.enrollCount }} / {{ row.capacity }}</span>
          </div>
          <div class="row-card__actions">
            <van-button size="small" plain type="primary" round @click="openSheet(row)">
              报名名单
            </van-button>
            <van-button size="small" plain round @click="router.push(`/activity/${row.id}`)">
              详情
            </van-button>
          </div>
        </article>
      </div>
    </template>

    <EnrollListSheet v-model:show="sheetVisible" :activity="currentActivity" />
  </div>
</template>

<style scoped>
.dashboard {
  max-width: 1180px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.filter {
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
}

.filter__item {
  border: none;
  background: transparent;
  padding: 7px 14px;
  border-radius: 9px;
  font-size: 12px;
  color: var(--ink-2);
  cursor: pointer;
  transition: all 0.16s ease;
}

.filter__item.is-active {
  background: var(--brand);
  color: #fff;
  font-weight: 600;
}

.toolbar__hint {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: var(--ink-3);
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 0;
  color: var(--ink-3);
  font-size: 13px;
}

.empty {
  padding: 20px 0;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.nowrap {
  white-space: nowrap;
}
</style>
