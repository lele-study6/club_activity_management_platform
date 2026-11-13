import { defineStore } from 'pinia'
import { ROLE_LABEL } from '@/router/home'
import { login as apiLogin } from '@/api/auth'

const TOKEN_KEY = 'cap:token'
const USER_KEY = 'cap:user'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: readStoredUser(),
  }),

  getters: {
    isLogged: (state) => Boolean(state.token && state.user),
    role: (state) => state.user?.role || '',
    roleLabel: (state) => ROLE_LABEL[state.user?.role] || '访客',
    name: (state) => state.user?.name || '',
    initial: (state) => (state.user?.name || '?').slice(0, 1),
    clubId: (state) => state.user?.club?.id || '',
    clubName: (state) => state.user?.club?.name || '',
  },

  actions: {
    async login(payload) {
      const { token, user } = await apiLogin(payload)
      this.token = token
      this.user = user
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
      return user
    },

    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },
  },
})
