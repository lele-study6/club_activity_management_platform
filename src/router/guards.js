/**
 * 全局路由守卫（页面开发 A）
 * 1. 未登录访问鉴权页面 → 拦截到 /login，记录 redirect，登录后回跳
 * 2. 已登录再访问登录/注册页 → 回到主界面
 * 3. meta.roles 角色校验，无权限跳 403 / 首页
 * 4. 同步页面标题
 */
import { useUserStore } from '@/stores/user'
import { ROLE_HOME } from '@/utils/constants'

const PUBLIC_PATHS = ['/login', '/register', '/forgot']

export function beforeEach(to, from, next) {
  const userStore = useUserStore()
  const { requiresAuth = true } = to.meta

  // 1. 未登录拦截
  if (requiresAuth && !userStore.isLogin) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  // 2. 已登录再访问登录页 → 回到主界面；注册 / 找回密码页允许进入
  if (to.path === '/login' && userStore.isLogin) {
    return next(ROLE_HOME[userStore.role] || '/dashboard')
  }

  // 3. 角色权限校验
  if (Array.isArray(to.meta.roles) && to.meta.roles.length) {
    if (!to.meta.roles.includes(userStore.role)) {
      return next(ROLE_HOME[userStore.role] || '/dashboard')
    }
  }

  document.title = to.meta.title ? `${to.meta.title} · 社团活动管理平台` : '社团活动管理平台'
  next()
}
