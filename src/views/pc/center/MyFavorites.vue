<template>
  <el-card class="favorites">
    <div class="card-head">
      <span class="card-title">我的收藏</span>
      <span class="count">共 {{ favorites.length }} 条收藏</span>
    </div>

    <EmptyState v-if="!favorites.length" description="暂未收藏任何活动" />

    <div v-else class="fav-grid">
      <el-card v-for="fav in favorites" :key="fav.favId" shadow="hover" class="fav-card" @click="openFav(fav)">
        <div class="fav-head">
          <div class="fav-emoji">{{ fav.emoji || '⭐' }}</div>
          <div class="fav-meta">
            <div class="fav-title">{{ fav.title }}</div>
            <div class="text-sub">🏫 {{ fav.clubName }}</div>
          </div>
          <el-tag round effect="light" type="warning">⭐ 已收藏</el-tag>
        </div>
        <div class="fav-meta-line">🕐 {{ fav.date }}</div>
        <div class="fav-meta-line">📍 {{ fav.place }}</div>
        <div class="fav-foot">
          <span class="text-sub">收藏于 {{ fav.favoritedAt }}</span>
          <el-button size="small" round plain type="primary" @click.stop="removeFav(fav)">取消收藏</el-button>
        </div>
      </el-card>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import EmptyState from '@/components/common/EmptyState.vue'
import { useFavoritesStore } from '@/stores/favorites'

const router = useRouter()
const favoritesStore = useFavoritesStore()
const favorites = computed(() => favoritesStore.items)

function removeFav(fav) {
  favoritesStore.remove(fav.activityId)
  ElMessage.success(`已取消收藏：${fav.title}`)
}

function openFav(fav) {
  router.push(`/activity/${fav.activityId}`)
}
</script>

<style scoped lang="scss">
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.card-title {
  font-size: 16px;
  font-weight: 700;
}
.count {
  font-size: 13px;
  color: var(--text-sub);
}

.fav-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.fav-card {
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 30px rgba(79, 124, 255, 0.16);
  }
}
.fav-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.fav-emoji {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: #fff5e8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}
.fav-meta {
  flex: 1;
  min-width: 0;
}
.fav-title {
  font-size: 16px;
  font-weight: 600;
}
.fav-meta-line {
  margin-top: 10px;
  font-size: 13px;
  color: var(--text-sub);
}
.fav-foot {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.text-sub {
  font-size: 12px;
  color: var(--text-sub);
}

@media (max-width: 1100px) {
  .fav-grid {
    grid-template-columns: 1fr;
  }
}
</style>
