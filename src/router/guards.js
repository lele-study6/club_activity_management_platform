/**
 * 全局路由守卫
 * 1. 未登录访问鉴权页面 → 拦截到对应端登录页（PC 跳 /login，移动端 /m/* 跳 /m/login），记录 redirect
 * 2. 已登录再访问登录页 → 回到对应端的主界面
 * 3. meta.roles 角色校验，无权限跳回对应端首页
 * 4. 设备自适应：手机访问 PC 路由时自动切到移动端；用户可主动切回 PC（写 cap:force-pc 标记）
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
/** 用户主动切回 PC 版的标记（移动端"进 PC 版"按钮写入） */
const FORCE_PC_KEY = 'cap:force-pc'

/** 是否手机设备：UA 特征 + 视口宽度双判定，桌面端不会误判 */
export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false
  const ua = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
  const narrow = typeof window !== 'undefined' && window.innerWidth <= 820
  return ua || narrow
}

/** 用户是否已主动选择 PC 版（此时不再自动切移动端） */
function forcePc() {
  try {
    return localStorage.getItem(FORCE_PC_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * PC 路由 → 移动端路由映射：只在"入口级"页面自动切换，
 * 管理类页面（发布/审核/报名名单）保留 PC 端，因为移动端没有对应页面。
 */
export function toMobileRoute(path) {
  if (path === '/' || path === '/login') return '/m/login'
  if (path === '/dashboard') return '/m/activities'
  if (path === '/activities' || path === '/student/activities') return '/m/activities'
  if (path.startsWith('/activity/')) return path.replace('/activity/', '/m/activity/')
  if (path.startsWith('/center')) return '/m/center'
  return null
}

export function beforeEach(to) {
  // 0. 设备自适应：手机首次打开 PC 入口页 → 自动切移动端（已主动选 PC 版则不切）
  if (isMobileDevice() && !forcePc() && !isMobilePath(to.path)) {
    const mobilePath = toMobileRoute(to.path)
    if (mobilePath) {
      return { path: mobilePath, query: to.query }
    }
  }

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
