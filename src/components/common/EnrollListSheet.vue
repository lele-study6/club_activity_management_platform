<script setup>
import { computed, ref, watch } from 'vue'
import { showFailToast } from 'vant'
import { listActivityEnrolls } from '@/api/activities'
import { downloadCsv, formatDate, formatDateTime, timeAgo } from '@/utils/format'

const props = defineProps({
  show: { type: Boolean, default: false },
  activity: { type: Object, default: null },
})

const emit = defineEmits(['update:show'])

const visible = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value),
})

const rows = ref([])
const loading = ref(false)

/**
 * 接口 /api/enrolls?activityId= 返回的是 { activity, list }，
 * 名单项字段是 userName / studentNo，这里统一整成表格要用的 name / studentNo。
 */
function normalizeRows(res) {
  const list = Array.isArray(res) ? res : res?.list || []
  return list.map((item) => ({
    id: item.id,
    index: item.index,
    name: item.userName || item.name || '-',
    studentNo: item.studentNo || '-',
    time: item.time,
  }))
}

watch(
  [() => props.show, () => props.activity?.id],
  async ([show, id]) => {
    if (!show || !id) return
    loading.value = true
    try {
      rows.value = normalizeRows(await listActivityEnrolls(id))
    } catch (err) {
      showFailToast(err.message || '名单加载失败')
      rows.value = []
    } finally {
      loading.value = false
    }
  },
)

function exportCsv() {
  if (!props.activity) return
  if (!rows.value.length) {
    showFailToast('暂无可导出的报名记录')
    return
  }
  const header = ['序号', '姓名', '学号', '报名时间']
  const body = rows.value.map((r) => [r.index, r.name, r.studentNo, formatDateTime(r.time)])
  downloadCsv(`报名名单-${props.activity.title}-${formatDate(new Date())}.csv`, [header, ...body])
}
</script>

<template>
  <van-popup
    v-model:show="visible"
    position="bottom"
    round
    :style="{ maxHeight: '82vh' }"
    close-on-click-overlay
  >
    <div class="sheet">
      <header class="sheet__head">
        <div class="sheet__head-main">
          <p class="sheet__kicker">报名名单</p>
          <h3 class="sheet__title">{{ activity?.title || '活动' }}</h3>
          <p class="sheet__sub">
            {{ activity?.club?.name || '' }} · 已报名 {{ rows.length }} / {{ activity?.capacity || 0 }} 人
          </p>
        </div>
        <button class="sheet__close" type="button" @click="visible = false">
          <van-icon name="cross" />
        </button>
      </header>

      <div class="sheet__list">
        <div v-if="loading" class="sheet__loading">
          <van-loading size="20" /> 正在加载名单…
        </div>

        <template v-else>
          <div v-for="row in rows" :key="row.id" class="enroll-row">
            <span class="enroll-row__index">{{ String(row.index).padStart(2, '0') }}</span>
            <div class="enroll-row__main">
              <p class="enroll-row__name">
                {{ row.name }}
                <span v-if="row.studentNo && row.studentNo !== '-'" class="enroll-row__no">
                  {{ row.studentNo }}
                </span>
              </p>
            </div>
            <span class="enroll-row__time">{{ timeAgo(row.time) }}</span>
          </div>
          <van-empty v-if="!rows.length" description="还没有人报名这个活动" />
        </template>
      </div>

      <footer class="sheet__foot">
        <van-button
          block
          round
          plain
          type="primary"
          icon="down"
          :disabled="!rows.length"
          @click="exportCsv"
        >
          导出报名名单（CSV）
        </van-button>
      </footer>
    </div>
  </van-popup>
</template>

<style scoped>
.sheet {
  display: flex;
  flex-direction: column;
  max-height: 82vh;
  padding: 18px 16px 16px;
}

.sheet__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}

.sheet__kicker {
  font-size: 10px;
  letter-spacing: 0.18em;
  color: var(--brand);
  font-weight: 600;
  margin-bottom: 6px;
}

.sheet__title {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
}

.sheet__sub {
  margin-top: 4px;
  font-size: 12px;
  color: var(--ink-3);
}

.sheet__close {
  flex: none;
  width: 28px;
  height: 28px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: #fff;
  color: var(--ink-2);
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.sheet__list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0;
}

.sheet__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 0;
  color: var(--ink-3);
  font-size: 13px;
}

.enroll-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 2px;
  border-bottom: 1px dashed var(--line);
}

.enroll-row__index {
  width: 26px;
  font-size: 12px;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.enroll-row__main {
  flex: 1;
  min-width: 0;
}

.enroll-row__name {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}

.enroll-row__no {
  margin-left: 8px;
  font-size: 11px;
  font-weight: 400;
  color: var(--ink-3);
}

.enroll-row__time {
  font-size: 11px;
  color: var(--ink-3);
  flex: none;
}

.sheet__foot {
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
</style>
