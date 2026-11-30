import { defineStore } from 'pinia'
import { loginApi } from '@/api'

/** 各角色首页 */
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

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }),
  getters: {
    isLogin: (s) => !!s.token && !!s.user,
    role: (s) => s.user?.role || '',
    roleText: (s) => ROLE_TEXT[s.user?.role] || '游客',
    homePath: (s) => ROLE_HOME[s.user?.role] || '/activities',
    isAdmin: (s) => s.user?.role === 'admin',
    isClub: (s) => s.user?.role === 'club',
    isStudent: (s) => s.user?.role === 'student',
    canPublish: (s) => ['club', 'admin'].includes(s.user?.role),
  },
  actions: {
    async login(form) {
      const { token, user } = await loginApi(form)
      this.token = token
      this.user = user
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      return user
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
})