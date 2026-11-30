/**
 * 路由聚合入口（组长锁定）：聚合各 modules 路由 + 挂载守卫
 */
import { createRouter, createWebHashHistory } from 'vue-router'
import { beforeEach } from './guards'
import authRoutes from './modules/auth'
import centerRoutes from './modules/center'
import activityRoutes from './modules/activity'
import mobileRoutes from './modules/mobile'

const routes = [
  ...authRoutes,

  // 登录后主布局（侧边栏 + 顶栏 + 内容区）
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/pc/Dashboard.vue'),
        meta: { title: '首页概览', requiresAuth: true }
      },
      ...centerRoutes
    ]
  },

  ...activityRoutes,
  ...mobileRoutes,

  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/pc/Forbidden.vue'),
    meta: { title: '无权限', requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach(beforeEach)

export default router
