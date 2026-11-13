<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showFailToast, showSuccessToast } from 'vant'
import StatusTag from '@/components/StatusTag.vue'
import QrPlaceholder from '@/components/QrPlaceholder.vue'
import { myEnrolls } from '@/api/activities'
import { useUserStore } from '@/store/user'
import { dayLabel, formatTime } from '@/utils/format'

const router = useRouter()
const user = useUserStore()

const rows = ref([])
const loading = ref(true)
const qrVisible = ref(false)
const qrRow = ref(null)

async function load() {
  loading.value = true
  try {
    rows.value = await myEnrolls(user.user.id)
  } catch (err) {
    showFailToast(err.message || '报名记录加载失败')
  } finally {
    loading.value = false
  }
}

function openQr(row) {
  if (row.activity.status === 'ended') {
    showSuccessToast('活动已结束，签到码已失效')
    return
  }
  qrRow.value = row
  qrVisible.value = true
}

onMounted(load)
</script>

<template>
  <div class="enrolls">
    <div v-if="loading" class="enrolls__loading"><van-loading size="20" /> 加载中…</div>

    <template v-else>
      <article v-for="row in rows" :key="row.enrollId" class="enroll">
        <div class="enroll__mark">{{ row.activity.club?.short || '社团' }}</div>

        <div class="enroll__main" @click="router.push(`/activity/${row.activity.id}`)">
          <div class="enroll__head">
            <StatusTag :status="row.activity.status" />
            <span class="enroll__time">
              {{ dayLabel(row.activity.date) }} {{ formatTime(row.activity.date) }}
            </span>
          </div>
          <h3 class="enroll__title">{{ row.activity.title }}</h3>
          <p class="enroll__place">{{ row.activity.place }}</p>
          <div class="enroll__foot">
            <span class="enroll__club">{{ row.activity.club?.name }}</span>
            <button
              v-if="row.activity.status !== 'ended'"
              class="enroll__qr"
              type="button"
              @click.stop="openQr(row)"
            >
              签到码
            </button>
          </div>
        </div>
      </article>

      <van-empty v-if="!rows.length" description="还没有报名任何活动">
        <van-button type="primary" round size="small" @click="router.push('/activities')">
          去活动列表逛逛
        </van-button>
      </van-empty>
    </template>

    <van-popup v-model:show="qrVisible" round position="center" class="qr-popup">
      <div class="qr-card">
        <p class="qr-card__kicker">CHECK IN</p>
        <h3 class="qr-card__title">{{ qrRow?.activity.title }}</h3>
        <p class="qr-card__sub">{{ qrRow?.activity.place }}</p>
        <div class="qr-card__code">
          <QrPlaceholder :value="`${qrRow?.activity.id}:${user.user?.id}`" />
        </div>
        <van-button block round plain type="primary" @click="qrVisible = false">收好</van-button>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.enrolls__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 0;
  color: var(--ink-3);
  font-size: 13px;
}

.enroll {
  display: flex;
  gap: 12px;
  padding: 12px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

.enroll__mark {
  width: 46px;
  height: 46px;
  flex: none;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(140deg, #0f8a6d, #073f33);
}

.enroll__main {
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.enroll__head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.enroll__time {
  font-size: 11px;
  color: var(--ink-3);
}

.enroll__title {
  margin: 6px 0 4px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.enroll__place {
  font-size: 11px;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.enroll__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--line);
}

.enroll__club {
  font-size: 11px;
  color: var(--brand);
}

.enroll__qr {
  border: 1px solid var(--brand);
  background: transparent;
  color: var(--brand);
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 20px;
  cursor: pointer;
}

.qr-popup {
  width: 86%;
  max-width: 340px;
  background: transparent;
  box-shadow: none;
}

.qr-card {
  padding: 18px;
  border-radius: 18px;
  background: #fff;
  text-align: center;
}

.qr-card__kicker {
  font-size: 9px;
  letter-spacing: 0.24em;
  color: var(--brand);
  font-weight: 600;
}

.qr-card__title {
  margin-top: 6px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
}

.qr-card__sub {
  margin-top: 4px;
  font-size: 11px;
  color: var(--ink-3);
}

.qr-card__code {
  display: flex;
  justify-content: center;
  margin: 16px 0;
}
</style>
