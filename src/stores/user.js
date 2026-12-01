import { defineStore } from 'pinia'
import { loginApi } from '@/api'
import { authApi } from '@/api/modules/auth'
import { ROLES } from '@/utils/constants'

/** 各角色首页（组内原有约定，保留不动） */
const ROLE_HOME = {
  student: '/activities',
  club: '/publish',
  admin: '/admin/audit',
}

const ROLE_TEXT = {
  student: '学生',
  club: '社团管理员',
  admin: '系统管理员',
}

// 登录态只保留在当前会话：关闭浏览器 / 标签页后，下次进入需要重新登录
if (!sessionStorage.getItem('token')) {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: sessionStorage.getItem('token') || '',
    user: JSON.parse(sessionStorage.getItem('user') || 'null'),
  }),
  getters: {
    isLogin: (s) => !!s.token && !!s.user,
    role: (s) => s.user?.role || '',
    roleText: (s) => ROLE_TEXT[s.user?.role] || '游客',
    roleLabel: (s) => ROLES[s.user?.role]?.label || ROLE_TEXT[s.user?.role] || '游客',
    homePath: (s) => ROLE_HOME[s.user?.role] || '/activities',
    isAdmin: (s) => s.user?.role === 'admin',
    isClub: (s) => s.user?.role === 'club',
    isStudent: (s) => s.user?.role === 'student',
    canPublish: (s) => ['club', 'admin'].includes(s.user?.role),
  },
  actions: {
    /** 兼容两种调用：
     *  login({ username, password })  组内原有登录页写法
     *  login(账号, 密码, 身份)          页面开发 A 登录页写法
     */
    async login(a, b, c) {
      if (a && typeof a === 'object') {
        const { token, user } = await loginApi(a)
        this.setAuth(token, user)
        return user
      }
      const { token, user } = await authApi.login(a, b, c)
      this.setAuth(token, user)
      return user
    },
    setAuth(token, user) {
      this.token = token
      this.user = user
      sessionStorage.setItem('token', token)
      sessionStorage.setItem('user', JSON.stringify(user))
      // 同步一份到 localStorage，供组内 axios 拦截器读取 Authorization
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    },
    async register(payload) {
      await authApi.register(payload)
    },
    async deleteAccount() {
      await authApi.deleteAccount(this.user?.username)
      this.logout()
    },
    updateProfile(patch) {
      this.user = { ...this.user, ...patch }
      sessionStorage.setItem('user', JSON.stringify(this.user))
      localStorage.setItem('user', JSON.stringify(this.user))
    },
    logout() {
      this.token = ''
      this.user = null
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
  // T6 持久化：沿用 sessionStorage，保持"关闭标签页即退出"的原有登录语义；
  // 独立 key 避免与 login/setAuth 手动写入的 token/user 键冲突。
  persist: {
    key: 'user-auth',
    storage: sessionStorage,
    pick: ['token', 'user'],
  },
})
