<template>
  <el-card shadow="never" class="card">
    <template #header>
      <span class="title">我的社团</span>
    </template>

    <el-empty v-if="!loading && !list.length" description="还没有加入任何社团" />

    <div v-else v-loading="loading" class="club-grid">
      <el-card
        v-for="club in list"
        :key="club.id"
        shadow="hover"
        class="club-item"
        :body-style="{ padding: '16px' }"
      >
        <div class="club-head">
          <el-avatar :size="44" class="club-avatar">{{ club.name.slice(0, 1) }}</el-avatar>
          <div class="club-info">
            <h4>{{ club.name }}</h4>
            <el-tag size="small" effect="plain" type="success">{{ club.relation }}</el-tag>
          </div>
        </div>
        <p class="club-desc">{{ club.description }}</p>
        <div class="club-footer">
          <span><el-icon><UserFilled /></el-icon> {{ club.memberCount }} 名成员</span>
          <span><el-icon><Calendar /></el-icon> {{ club.activityCount }} 场活动</span>
        </div>
      </el-card>
    </div>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyClubs } from '@/api'

const list = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    list.value = await getMyClubs()
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.card { border-radius: 10px; }
.title { font-weight: 600; }
.club-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px;
}
.club-item { border-radius: 10px; }
.club-head { display: flex; align-items: center; gap: 12px; }
.club-avatar {
  background: linear-gradient(145deg, #4f7cff, #8a6bff);
  font-weight: 600;
}
.club-info h4 { margin: 0 0 6px; font-size: 15px; }
.club-desc {
  font-size: 13px;
  color: var(--ink-3);
  margin: 12px 0;
  min-height: 36px;
}
.club-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--ink-2);
}
.club-footer span { display: inline-flex; align-items: center; gap: 4px; }
</style>