/**
 * 全局路由守卫
 * 1. 未登录访问鉴权页面 → 拦截到对应端登录页（PC 跳 /login，移动端 /m/* 跳 /m/login），记录 redirect
 * 2. 已登录再访问登录页 → 回到对应端的主界面
 * 3. meta.roles 角色校验，无权限跳回对应端首页
 * 说明：兼容组内两种 meta 写法——页面 A 用 requiresAuth，其他模块用 public。
 * 页面标题统一由 router/index.js 的 afterEach 设置，这里不重复处理。
 */
import { useUserStore } from '@/stores/user'
import { ROLE_HOME } from '@/utils/constants'

/** 移动端路由（/m、/m/xxx）统一用移动端登录页 */
function isMobilePath(path) {
  return path === '/m' || path.startsWith('/m/')
}

const LOGIN_PATH = { pc: '/login', mobile: '/m/login' }

export function beforeEach(to) {
  const userStore = useUserStore()
  const isMobile = isMobilePath(to.path)
  const loginPath = isMobile ? LOGIN_PATH.mobile : LOGIN_PATH.pc
  const isPublic = to.meta.public === true || to.meta.requiresAuth === false
  const homePath = isMobile
    ? '/m/activities'
    : userStore.homePath || ROLE_HOME[userStore.role] || '/dashboard'

  // 1. 未登录拦截：只对需要鉴权的页面生效，登录页本身不再递归携带 redirect
  if (!isPublic && !userStore.isLogin) {
    if (to.path === loginPath) return true
    return { path: loginPath, query: { redirect: to.fullPath } }
  }

  // 2. 已登录再访问登录页 → 回到对应端主界面（保留 redirect 参数便于回跳）
  if (to.path === LOGIN_PATH.pc || to.path === LOGIN_PATH.mobile) {
    if (!userStore.isLogin) return true
    const redirect = typeof to.query.redirect === 'string' ? to.query.redirect : ''
    const validRedirect =
      redirect.startsWith('/') &&
      redirect !== '/' &&
      redirect !== LOGIN_PATH.pc &&
      redirect !== LOGIN_PATH.mobile
    return validRedirect ? redirect : homePath
  }

  // 3. 角色权限校验：无权限跳回对应端首页
  const roles = to.meta.roles
  if (Array.isArray(roles) && roles.length && !roles.includes(userStore.role)) {
    return homePath
  }

  return true
}
