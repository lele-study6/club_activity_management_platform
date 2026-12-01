import { defineStore } from 'pinia'

/**
 * 应用状态仓库（第二个 Pinia 仓库，配合 user 仓库满足题册 T6 双仓库硬指标）
 * 采用选项式写法，同时满足题册 T1 对选项式 API 的要求。
 * 这些业务状态跨会话保留，使用默认 localStorage 持久化。
 */
export const useAppStore = defineStore('app', {
  state: () => ({
    keyword: '', // 活动列表关键词
    status: 'all', // 活动状态筛选
    college: 'all', // 学院筛选
    recentIds: [], // 最近浏览的活动 id
    sidebarCollapsed: false, // 侧边栏折叠状态
  }),
  getters: {
    recentCount: (s) => s.recentIds.length,
    hasFilter: (s) => !!s.keyword || s.status !== 'all' || s.college !== 'all',
  },
  actions: {
    setKeyword(v) {
      this.keyword = v || ''
    },
    setStatus(v) {
      this.status = v || 'all'
    },
    setCollege(v) {
      this.college = v || 'all'
    },
    resetFilters() {
      this.keyword = ''
      this.status = 'all'
      this.college = 'all'
    },
    addRecent(id) {
      if (!id) return
      this.recentIds = [id, ...this.recentIds.filter((x) => x !== id)].slice(0, 10)
    },
    removeRecent(id) {
      this.recentIds = this.recentIds.filter((x) => x !== id)
    },
    clearRecent() {
      this.recentIds = []
    },
    setSidebarCollapsed(v) {
      this.sidebarCollapsed = !!v
    },
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
  },
  persist: true,
})
