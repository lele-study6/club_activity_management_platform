import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useUserStore } from './user'

const STORAGE_PREFIX = 'cap:favorites:'

function storageKey(userId) {
  return `${STORAGE_PREFIX}${userId || 'guest'}`
}

/**
 * 活动收藏：按登录账号隔离，存 localStorage。
 * 这样列表卡片、详情页、个人中心看到的是同一份数据，不需要改 db.json。
 */
export const useFavoritesStore = defineStore('favorites', () => {
  const userStore = useUserStore()
  const items = ref([])

  function load() {
    try {
      const raw = localStorage.getItem(storageKey(userStore.user?.id))
      const parsed = raw ? JSON.parse(raw) : []
      items.value = Array.isArray(parsed) ? parsed : []
    } catch {
      items.value = []
    }
  }

  function persist() {
    try {
      localStorage.setItem(storageKey(userStore.user?.id), JSON.stringify(items.value))
    } catch {
      /* 隐私模式下忽略写入失败 */
    }
  }

  // 登录 / 退出 / 切换账号后自动切到对应账号的收藏
  watch(() => userStore.user?.id, load, { immediate: true })

  const count = computed(() => items.value.length)

  function isFavorite(activityId) {
    return items.value.some((f) => String(f.activityId) === String(activityId))
  }

  function add(activity) {
    if (!activity || activity.id == null || isFavorite(activity.id)) return false
    items.value = [
      {
        favId: `${userStore.user?.id || 'guest'}-${activity.id}`,
        activityId: activity.id,
        title: activity.title || '未命名活动',
        clubName: activity.clubName || activity.club?.name || '校园社团',
        date: activity.date || '',
        place: activity.place || '',
        poster: activity.poster || '',
        emoji: activity.emoji || '⭐',
        favoritedAt: new Date().toISOString().slice(0, 10),
      },
      ...items.value,
    ]
    persist()
    return true
  }

  function remove(activityId) {
    const before = items.value.length
    items.value = items.value.filter((f) => String(f.activityId) !== String(activityId))
    if (items.value.length !== before) persist()
  }

  /** 返回 true 表示收藏成功，false 表示取消收藏 */
  function toggle(activity) {
    if (isFavorite(activity?.id)) {
      remove(activity.id)
      return false
    }
    add(activity)
    return true
  }

  return { items, count, isFavorite, add, remove, toggle, load }
})
