/**
 * 用户登录态 / 角色 store（页面开发 A）
 * persistKey 交由持久化插件写入 localStorage。
 */
import { defineStore } from 'pinia'
import { authApi } from '@/api'
import { ROLES } from '@/utils/constants'

export const useUserStore = defineStore('user', {
  // 登录态不做本地持久化：每次打开站点默认回到登录界面；
  // 已注册账号仍保存在注册表 localStorage，不受影响。
  state: () => ({
    token: '',
    user: null
  }),

  getters: {
    isLogin: (state) => !!state.token && !!state.user,
    role: (state) => state.user?.role || '',
    roleLabel: (state) => (state.user ? ROLES[state.user.role]?.label : '')
  },

  actions: {
    async login(username, password, role) {
      const { token, user } = await authApi.login(username, password, role)
      this.token = token
      this.user = user
    },

    async register(payload) {
      await authApi.register(payload)
    },

    async deleteAccount() {
      await authApi.deleteAccount(this.user?.username)
      this.token = ''
      this.user = null
      localStorage.removeItem('campus_auth_user')
    },

    updateProfile(patch) {
      this.user = { ...this.user, ...patch }
    },

    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('campus_auth_user')
    }
  }
})
