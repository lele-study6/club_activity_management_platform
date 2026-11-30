/**
 * 全局路由守卫（页面开发 A）
 * 1. 未登录访问鉴权页面 → 拦截到 /login，记录 redirect，登录后回跳
 * 2. 已登录再访问登录页 → 回到主界面
 * 3. meta.roles 角色校验，无权限跳回首页
 * 4. 同步页面标题
 * 说明：兼容组内两种 meta 写法——我的模块用 requiresAuth，其他模块用 public。
 */
import { useUserStore } from '@/stores/user'
import { ROLE_HOME } from '@/utils/constants'

export function beforeEach(to) {
  const userStore = useUserStore()
  const isPublic = to.meta.public === true || to.meta.requiresAuth === false

  // 1. 未登录拦截
  if (!isPublic && !userStore.isLogin) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  // 2. 已登录再访问登录页 → 回到主界面
  if (to.path === '/login' && userStore.isLogin) {
    return userStore.homePath || ROLE_HOME[userStore.role] || '/dashboard'
  }

  // 3. 角色权限校验
  const roles = to.meta.roles
  if (Array.isArray(roles) && roles.length && !roles.includes(userStore.role)) {
    return userStore.homePath || ROLE_HOME[userStore.role] || '/dashboard'
  }

  document.title = to.meta.title
    ? `${to.meta.title} · 社团活动管理平台`
    : '社团活动管理平台'
  return true
}
