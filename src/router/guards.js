/**
 * 全局路由守卫
 * 1. 未登录访问鉴权页面 → 拦截到登录页（移动端留在 /m/login），记录 redirect
 * 2. 已登录再访问登录页 → 回到对应端的主界面
 * 3. meta.roles 角色校验，无权限跳回对应端首页
 * 4. 同步页面标题
 * 说明：兼容组内两种 meta 写法——页面 A 用 requiresAuth，其他模块用 public。
 */
import { useUserStore } from '@/stores/user'
import { ROLE_HOME } from '@/utils/constants'

export function beforeEach(to) {
  const userStore = useUserStore()
  const isPublic = to.meta.public === true || to.meta.requiresAuth === false
  const isMobile = to.path.startsWith('/m')
  const loginPath = isMobile ? '/m/login' : '/login'
  const fallbackHome = isMobile
    ? '/m/activities'
    : userStore.homePath || ROLE_HOME[userStore.role] || '/dashboard'

  // 1. 未登录拦截
  if (!isPublic && !userStore.isLogin) {
    return { path: loginPath, query: { redirect: to.fullPath } }
  }

  // 2. 已登录再访问登录页 → 回到对应端主界面
  if ((to.path === '/login' || to.path === '/m/login') && userStore.isLogin) {
    return isMobile
      ? '/m/activities'
      : userStore.homePath || ROLE_HOME[userStore.role] || '/dashboard'
  }

  // 3. 角色权限校验
  const roles = to.meta.roles
  if (Array.isArray(roles) && roles.length && !roles.includes(userStore.role)) {
    return fallbackHome
  }

  document.title = to.meta.title
    ? `${to.meta.title} · 社团活动管理平台`
    : '社团活动管理平台'
  return true
}
