<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showFailToast, showSuccessToast } from 'vant'
import PageHeader from '@/components/PageHeader.vue'
import StatusTag from '@/components/StatusTag.vue'
import { listActivities, updateActivityStatus } from '@/api/activities'
import { useUserStore } from '@/store/user'
import { dayLabel, formatDateTime, formatTime } from '@/utils/format'

const user = useUserStore()
const router = useRouter()

const tabs = [
  { name: 'pending', title: '待审核' },
  { name: 'approved', title: '已通过' },
  { name: 'rejected', title: '已驳回' },
  { name: 'all', title: '全部' },
]

const tab = ref('pending')
const rows = ref([])
const allRows = ref([])
const loading = ref(false)
const actionId = ref('')

const reject = reactive({ show: false, id: '', title: '', remark: '' })

const stats = computed(() => {
  const all = allRows.value
  return {
    pending: all.filter((a) => a.status === 'pending').length,
    approved: all.filter((a) => ['enrolling', 'ongoing', 'ended'].includes(a.status)).length,
    rejected: all.filter((a) => a.status === 'rejected').length,
    total: all.length,
  }
})

async function load() {
  loading.value = true
  try {
    const [res, all] = await Promise.all([
      listActivities({ auditStatus: tab.value, pageSize: 200 }),
      listActivities({ pageSize: 500 }),
    ])
    rows.value = res.list
    allRows.value = all.list
  } catch (err) {
    showFailToast(err.message || '审核列表加载失败')
  } finally {
    loading.value = false
  }
}

async function approve(row) {
  try {
    await showConfirmDialog({
      title: '通过审核',
      message: `确认通过「${row.title}」？通过后将对学生开放报名。`,
      confirmButtonText: '通过',
      cancelButtonText: '再看看',
    })
  } catch {
    return
  }

  actionId.value = row.id
  try {
    await updateActivityStatus(row.id, 'enrolling', { operatorName: user.name })
    showSuccessToast('已通过审核')
    await load()
  } catch (err) {
    showFailToast(err.message || '操作失败')
  } finally {
    actionId.value = ''
  }
}

function openReject(row) {
  reject.id = row.id
  reject.title = row.title
  reject.remark = ''
  reject.show = true
}

function switchTab(name) {
  if (tab.value === name) return
  tab.value = name
  load()
}

async function confirmReject() {
  if (!reject.remark.trim()) {
    showFailToast('请填写驳回理由')
    return
  }
  const id = reject.id
  reject.show = false
  actionId.value = id
  try {
    await updateActivityStatus(id, 'rejected', {
      remark: reject.remark,
      operatorName: user.name,
    })
    showSuccessToast('已驳回，理由已同步给社团')
    await load()
  } catch (err) {
    showFailToast(err.message || '操作失败')
  } finally {
    actionId.value = ''
  }
}

onMounted(load)
</script>

<template>
  <div class="audit">
    <PageHeader
      eyebrow="ADMIN CONSOLE"
      title="活动审核"
      subtitle="系统管理员视角：对社团提交的活动做通过 / 驳回处理（对应 PUT 状态接口）"
    >
      <template #actions>
        <van-button size="small" plain round icon="replay" @click="load">刷新列表</van-button>
      </template>
    </PageHeader>

    <div class="stat-grid">
      <div class="stat-card">
        <p class="stat-card__label">待审核</p>
        <p class="stat-card__value is-accent">{{ stats.pending }}</p>
      </div>
      <div class="stat-card">
        <p class="stat-card__label">已通过</p>
        <p class="stat-card__value is-brand">{{ stats.approved }}</p>
      </div>
      <div class="stat-card">
        <p class="stat-card__label">已驳回</p>
        <p class="stat-card__value">{{ stats.rejected }}</p>
      </div>
      <div class="stat-card">
        <p class="stat-card__label">活动总数</p>
        <p class="stat-card__value">{{ stats.total }}</p>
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
      <p class="toolbar__hint">审核结果会实时同步到社团控制台与学生端</p>
    </div>

    <div v-if="loading" class="loading"><van-loading size="20" /> 加载中…</div>

    <template v-else>
      <div v-if="rows.length" class="table-wrap desktop-only">
        <table class="dtable">
          <thead>
            <tr>
              <th>活动</th>
              <th>社团</th>
              <th>时间</th>
              <th>地点</th>
              <th>名额</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>
                <p class="cell-title">{{ row.title }}</p>
                <p class="cell-sub">提交于 {{ formatDateTime(row.createdAt) }}</p>
              </td>
              <td>{{ row.club?.name }}</td>
              <td class="nowrap">{{ dayLabel(row.date) }} {{ formatTime(row.date) }}</td>
              <td>{{ row.place }}</td>
              <td class="nums">{{ row.enrollCount }} / {{ row.capacity }}</td>
              <td>
                <StatusTag :status="row.status" />
                <p v-if="row.status === 'rejected' && row.auditRemark" class="cell-sub">
                  {{ row.auditRemark }}
                </p>
              </td>
              <td>
                <div class="cell-actions">
                  <van-button
                    v-if="['pending', 'rejected'].includes(row.status)"
                    size="mini"
                    type="primary"
                    round
                    :loading="actionId === row.id"
                    @click="approve(row)"
                  >
                    通过
                  </van-button>
                  <van-button
                    v-if="['pending', 'rejected'].includes(row.status)"
                    size="mini"
                    plain
                    type="danger"
                    round
                    @click="openReject(row)"
                  >
                    驳回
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
        <van-empty description="当前分类下没有待处理的活动" />
      </div>

      <div v-if="rows.length" class="row-cards mobile-only">
        <article v-for="row in rows" :key="`m-${row.id}`" class="row-card">
          <div class="row-card__head">
            <div>
              <h3 class="row-card__title">{{ row.title }}</h3>
              <p class="cell-sub">{{ row.club?.name }} · 提交于 {{ formatDateTime(row.createdAt) }}</p>
            </div>
            <StatusTag :status="row.status" />
          </div>
          <div class="row-card__meta">
            <span><van-icon name="clock-o" /> {{ dayLabel(row.date) }} {{ formatTime(row.date) }}</span>
            <span><van-icon name="location-o" /> {{ row.place }}</span>
            <span><van-icon name="friends-o" /> 名额 {{ row.enrollCount }} / {{ row.capacity }}</span>
          </div>
          <p v-if="row.status === 'rejected' && row.auditRemark" class="row-card__note">
            {{ row.auditRemark }}
          </p>
          <div class="row-card__actions">
            <van-button
              v-if="['pending', 'rejected'].includes(row.status)"
              size="small"
              type="primary"
              round
              :loading="actionId === row.id"
              @click="approve(row)"
            >
              通过
            </van-button>
            <van-button
              v-if="['pending', 'rejected'].includes(row.status)"
              size="small"
              plain
              type="danger"
              round
              @click="openReject(row)"
            >
              驳回
            </van-button>
            <van-button
              size="small"
              plain
              round
              @click="router.push(`/activity/${row.id}`)"
            >
              详情
            </van-button>
          </div>
        </article>
      </div>
    </template>

    <van-popup v-model:show="reject.show" round position="center" class="reject-popup">
      <div class="reject-card">
        <p class="reject-card__kicker">REJECT</p>
        <h3 class="reject-card__title">驳回活动</h3>
        <p class="reject-card__sub">{{ reject.title }}</p>

        <van-field
          v-model="reject.remark"
          type="textarea"
          rows="3"
          maxlength="60"
          show-word-limit
          placeholder="请填写驳回理由，社团管理员会在活动详情中看到该说明"
          class="reject-card__field"
        />

        <div class="reject-card__actions">
          <van-button round plain @click="reject.show = false">取消</van-button>
          <van-button round type="danger" @click="confirmReject">确认驳回</van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.audit {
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

.reject-popup {
  width: 90%;
  max-width: 400px;
  background: transparent;
  box-shadow: none;
}

.reject-card {
  padding: 20px;
  border-radius: 18px;
  background: #fff;
}

.reject-card__kicker {
  font-size: 9px;
  letter-spacing: 0.24em;
  color: var(--danger, #cf4a3f);
  font-weight: 600;
}

.reject-card__title {
  margin-top: 6px;
  font-size: 17px;
  font-weight: 700;
}

.reject-card__sub {
  margin-top: 4px;
  font-size: 12px;
  color: var(--ink-3);
  line-height: 1.5;
}

.reject-card__field {
  margin: 14px -4px 0;
  border-radius: 10px;
  background: #f7faf8;
}

.reject-card__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}
</style>
