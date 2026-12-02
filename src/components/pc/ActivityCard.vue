<script setup>
import { computed } from 'vue'
import PosterPlaceholder from '@/components/common/PosterPlaceholder.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import { formatActivityTime } from '@/utils/format'
import { useFavoritesStore } from '@/stores/favorites'

const props = defineProps({
  activity: { type: Object, required: true },
})

defineEmits(['open'])
const favorites = useFavoritesStore()

/** 兼容移动端适配层的 club/enrollCount 与接口扁平字段两种形状 */
const clubName = computed(
  () => props.activity.club?.name || props.activity.clubName || '校园社团'
)

const enrollCount = computed(
  () => props.activity.enrollCount ?? props.activity.enrolledCount ?? 0
)

const timeText = computed(() => {
  const a = props.activity
  return formatActivityTime(a.date, a.startTime, a.endTime)
})
</script>

<template>
  <article class="act-card" @click="$emit('open', activity)">
    <button
      type="button"
      class="fav-btn"
      :class="{ active: favorites.isFavorite(activity.id) }"
      :title="favorites.isFavorite(activity.id) ? '取消收藏' : '收藏活动'"
      @click.stop="favorites.toggle(activity)"
    >
      {{ favorites.isFavorite(activity.id) ? '★' : '☆' }}
    </button>
    <img v-if="activity.poster" :src="activity.poster" :alt="activity.title" class="act-card__poster" />
    <PosterPlaceholder
      v-else
      variant="thumb"
      :title="activity.title"
      :club-name="clubName"
      :seed="activity.id"
    />

    <div class="act-card__main">
      <div class="act-card__top">
        <StatusTag :status="activity.status" />
        <span class="act-card__seats">
          <van-icon name="friends-o" />
          {{ enrollCount }}/{{ activity.capacity }}
        </span>
      </div>

      <h3 class="act-card__title">{{ activity.title }}</h3>

      <p class="act-card__meta">
        <van-icon name="clock-o" />
        <span>{{ timeText }}</span>
      </p>
      <p class="act-card__meta">
        <van-icon name="location-o" />
        <span>{{ activity.place }}</span>
      </p>

      <div class="act-card__foot">
        <span class="act-card__club">{{ clubName }}</span>
        <span class="act-card__link">查看详情 ›</span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.act-card {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;
}

.fav-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  font-size: 20px;
  line-height: 1;
  color: #98a2b3;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid var(--line);
  border-radius: 50%;
  cursor: pointer;
  transition:
    color 0.18s ease,
    transform 0.18s ease;
}

.fav-btn:hover {
  color: #f5a623;
  transform: scale(1.08);
}

.fav-btn.active {
  color: #f5a623;
  border-color: #f5d9a0;
}

.act-card__poster {
  width: 92px;
  height: 92px;
  border-radius: 12px;
  object-fit: cover;
  flex: none;
}

.act-card:active {
  transform: scale(0.985);
}

.act-card:hover {
  border-color: #cfe0d8;
  box-shadow: var(--shadow-md);
}

.act-card__main {
  flex: 1;
  min-width: 0;
}

.act-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.act-card__seats {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}

.act-card__title {
  margin: 6px 0 8px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.act-card__meta {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--ink-2);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.act-card__meta .van-icon {
  color: var(--ink-3);
  font-size: 13px;
}

.act-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--line);
}

.act-card__club {
  font-size: 11px;
  color: var(--brand);
  background: var(--brand-soft);
  padding: 2px 8px;
  border-radius: 20px;
}

.act-card__link {
  font-size: 11px;
  color: var(--ink-3);
}

/* 小屏：卡片内边距与标题字号跟着收 */
@media (max-width: 360px) {
  .act-card { gap: 10px; padding: 10px; }
  .act-card__title { font-size: 14px; }
}
</style>
