<template>
  <div class="page">
    <van-nav-bar title="社团活动" />

    <van-tabs v-model:active="activeTab" shrink background="#ffffff">
      <van-tab
        v-for="t in STATUS_TABS"
        :key="t.value"
        :name="t.value"
        :title="t.label"
      />
    </van-tabs>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh" success-text="刷新成功">
      <div class="list">
        <van-skeleton v-if="loading" title :row="5" class="skeleton" />

        <van-empty
          v-else-if="!filteredList.length"
          image="search"
          description="暂无相关活动"
        />

        <van-card
          v-for="item in filteredList"
          :key="item.id"
          :title="item.title"
          :desc="item.place"
          class="card"
          @click="goDetail(item.id)"
        >
          <!-- 海报（没有图自动降级成占位块） -->
          <template #thumb>
            <van-image class="thumb" :src="item.poster" fit="cover" radius="10">
              <template #error>
                <div class="thumb thumb--empty">活动</div>
              </template>
              <template #loading>
                <div class="thumb thumb--empty">活动</div>
              </template>
            </van-image>
          </template>

          <!-- 右上角状态标签 -->
          <template #tag>
            <van-tag :type="getStatusMeta(item.status).type" plain round>
              {{ getStatusMeta(item.status).text }}
            </van-tag>
          </template>

          <!-- 地点 -->
          <template #tags>
  <van-tag type="primary" plain class="place-tag">
    {{ item.place || '地点待定' }}
  </van-tag>
</template>

          <!-- 时间 + 名额进度 -->
          <template #footer>
            <div class="row">
              <span class="time">{{ formatTime(item.startTime) }}</span>
            </div>
            <div class="row">
              <van-progress
                :percentage="getPercent(item)"
                :color="getPercent(item) >= 100 ? '#ee0a24' : '#1989fa'"
                class="progress"
              />
              <span class="count">{{ getEnrolled(item) }}/{{ getCapacity(item) }}</span>
            </div>
          </template>
        </van-card>
      </div>
    </van-pull-refresh>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getActivityList } from '@/api/activity'
import {
  STATUS_TABS,
  getStatusMeta,
  statusGroup,
  formatTime,
  getCapacity,
  getEnrolled,
  getPercent
} from '@/utils/activity'

const router = useRouter()

const activeTab = ref('all')
const list = ref([])
const loading = ref(false)
const refreshing = ref(false)

const filteredList = computed(() =>
  activeTab.value === 'all'
    ? list.value
    : list.value.filter((item) => statusGroup(item.status) === activeTab.value)
)

async function loadList() {
  loading.value = true
  try {
    const data = await getActivityList()
    // 兼容裸数组 / { list } / { records } 三种返回
    list.value = Array.isArray(data) ? data : data?.list || data?.records || []
  } catch (e) {
    showToast(e.message || '活动加载失败')
  } finally {
    loading.value = false
  }
}

async function onRefresh() {
  try {
    await loadList()
  } finally {
    refreshing.value = false
  }
}

function goDetail(id) {
  router.push(`/activity/${id}`)
}

onMounted(loadList)
</script>

<style lang="scss" scoped>
@use '@/assets/style/variables.scss' as v;

.page {
  min-height: 100vh;
  background: v.$color-bg;
}

.list {
  padding: v.$space-md v.$space-md calc(v.$space-xl + 12px);
  min-height: calc(100vh - 90px);
}

.skeleton {
  padding: v.$space-md;
  background: #fff;
  border-radius: v.$radius-lg;
}

.card {
  margin-bottom: v.$space-md;
  padding: v.$space-lg;
  border-radius: v.$radius-lg;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:active {
    transform: scale(0.98);
    box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
  }
}

.thumb {
  width: 88px;
  height: 88px;
  border-radius: v.$radius-md;
  overflow: hidden;
}

.thumb--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #dbeafe, #eff6ff);
  color: #7fa8dc;
  font-size: v.$font-xs;
}

.place-tag {
  margin-top: v.$space-xs;
}

.row {
  display: flex;
  align-items: center;
  gap: v.$space-sm;
  margin-top: 6px;
}

.time {
  color: v.$color-text-sub;
  font-size: v.$font-xs;
}

.progress {
  flex: 1;
}

.count {
  color: v.$color-text-sub;
  font-size: v.$font-xs;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
</style>
