<template>
  <div class="page">
    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="搜索活动名称 / 地点 / 社团"
          clearable
          class="search"
          @keyup.enter="search"
          @clear="search"
        >
          <template #append>
            <el-button :icon="Search" @click="search" />
          </template>
        </el-input>

        <el-radio-group v-model="status">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="enrolling">报名中</el-radio-button>
          <el-radio-button value="ongoing">进行中</el-radio-button>
          <el-radio-button value="finished">已结束</el-radio-button>
        </el-radio-group>

        <el-switch
          v-if="userStore.isClub"
          v-model="onlyMine"
          active-text="只看本社团"
        />

        <el-button
          v-if="userStore.canPublish"
          type="primary"
          :icon="Plus"
          @click="$router.push('/publish')"
        >
          发布活动
        </el-button>
      </div>
    </el-card>

    <div v-loading="loading" class="list-wrap">
      <el-empty v-if="!loading && !list.length" description="暂无符合条件的活动" />
      <template v-else>
        <div class="list-meta">
          共 {{ list.length }} 场活动，第 {{ page }} / {{ totalPages }} 页
        </div>
        <div class="grid">
          <activity-card
            v-for="item in pagedList"
            :key="item.id"
            :activity="item"
            @open="goDetail"
          />
        </div>
        <el-pagination
          v-if="totalPages > 1"
          v-model:current-page="page"
          :page-size="pageSize"
          :total="list.length"
          layout="prev, pager, next"
          class="pager"
          background
        />
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Plus } from '@element-plus/icons-vue'
import { getActivities } from '@/api'
import { useUserStore } from '@/stores/user'
import ActivityCard from '@/components/ActivityCard.vue'

const router = useRouter()
const userStore = useUserStore()

const list = ref([])
const loading = ref(false)
const keyword = ref('')
const status = ref('all')
const onlyMine = ref(false)

// 前端分页：接口一次返回全量，翻页只切数组
const page = ref(1)
const pageSize = 6

const totalPages = computed(() =>
  Math.max(1, Math.ceil(list.value.length / pageSize))
)

const pagedList = computed(() => {
  const start = (page.value - 1) * pageSize
  return list.value.slice(start, start + pageSize)
})

/** 筛选条件变化时回到第 1 页，避免停留在超出范围的页码上看到空列表 */
watch([keyword, status, onlyMine], () => {
  page.value = 1
})

// 状态切换 / 只看本社团：立即重新请求（不做防抖，交互更直接）
watch([status, onlyMine], () => {
  load()
})

async function load() {
  loading.value = true
  try {
    list.value = await getActivities({
      status: status.value,
      keyword: keyword.value,
      mine: onlyMine.value,
    })
  } finally {
    loading.value = false
  }
}

function search() {
  page.value = 1
  load()
}

function goDetail(item) {
  if (item?.id != null) router.push(`/activity/${item.id}`)
}

onMounted(load)
</script>

<style scoped>
.toolbar-card { margin-bottom: 16px; border-radius: 10px; }
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}
.search { width: 280px; }
.list-wrap { min-height: 240px; }
.list-meta { font-size: 12px; color: var(--text-sub); margin-bottom: 10px; }
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}
.pager { margin-top: 18px; justify-content: center; }
@media (max-width: 640px) {
  .toolbar { flex-direction: column; align-items: stretch; }
  .search { width: 100%; }
  .grid { grid-template-columns: 1fr; }
}
</style>
