<template>
  <div class="page">
    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <el-input
          v-model="keyword"
          placeholder="搜索活动名称 / 地点 / 社团"
          clearable
          class="search"
          @keyup.enter="load"
          @clear="load"
        >
          <template #append>
            <el-button :icon="Search" @click="load" />
          </template>
        </el-input>

        <el-radio-group v-model="status" @change="load">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="signup">报名中</el-radio-button>
          <el-radio-button value="ongoing">进行中</el-radio-button>
          <el-radio-button value="ended">已结束</el-radio-button>
        </el-radio-group>

        <el-switch
          v-if="userStore.isClub"
          v-model="onlyMine"
          active-text="只看本社团"
          @change="load"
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
      <div v-else class="grid">
        <activity-card
          v-for="item in list"
          :key="item.id"
          :activity="item"
          @click="$router.push(`/activity/${item.id}`)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import { getActivities } from '@/api'
import { useUserStore } from '@/stores/user'
import ActivityCard from '@/components/ActivityCard.vue'

const userStore = useUserStore()

const list = ref([])
const loading = ref(false)
const keyword = ref('')
const status = ref('all')
const onlyMine = ref(false)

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
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}
@media (max-width: 640px) {
  .toolbar { flex-direction: column; align-items: stretch; }
  .search { width: 100%; }
  .grid { grid-template-columns: 1fr; }
}
</style>