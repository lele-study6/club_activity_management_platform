/**
 * 路由聚合入口
 * 组内原有路由（活动列表 / 详情 / 发布 / 审核 / 报名名单）保持原样，
 * 页面开发 A 的登录注册、首页概览、个人中心改为 modules 形式接入。
 */
import { createRouter, createWebHistory } from 'vue-router'
import { beforeEach } from './guards'
import authRoutes from './modules/auth'
import centerRoutes from './modules/center'
import MainLayout from '@/layouts/MainLayout.vue'

const routes = [
  // 页面开发 A：/login、/register、/forgot
  ...authRoutes,

  {
    path: '/',
    component: MainLayout,
    redirect: '/login',
    children: [
      {
        path: 'activities',
        name: 'Activities',
        component: () => import('@/views/Activities.vue'),
        meta: { title: '活动列表' },
      },
      {
        path: 'activity/:id',
        name: 'ActivityDetail',
        component: () => import('@/views/ActivityDetail.vue'),
        meta: { title: '活动详情' },
      },
      {
        path: 'publish',
        name: 'Publish',
        component: () => import('@/views/Publish.vue'),
        meta: { title: '发布活动', roles: ['club', 'admin'] },
      },
      // 页面开发 A：首页概览
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/pc/Dashboard.vue'),
        meta: { title: '首页概览' },
      },
      // 页面开发 A：个人中心嵌套路由（profile / enrolls / clubs / favorites / points）
      ...centerRoutes,
      {
        path: 'admin/audit',
        name: 'AdminAudit',
        component: () => import('@/views/AdminAudit.vue'),
        meta: { title: '活动审核', roles: ['admin'] },
      },
      // 页面开发 A：系统管理员端 · 用户管理（注册用户列表，可修改 / 注销）
      {
        path: 'admin/users',
        name: 'UserManage',
        component: () => import('@/views/pc/admin/UserManage.vue'),
        meta: { title: '用户管理', roles: ['admin'] },
      },
      {
        path: 'manage/enrolls/:id',
        name: 'EnrollList',
        component: () => import('@/views/EnrollList.vue'),
        meta: { title: '报名名单', roles: ['club', 'admin'] },
      },
    ],
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/pc/Forbidden.vue'),
    meta: { public: true, title: '无权限' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { public: true, title: '页面不存在' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

/* ================= 全局守卫：登录 + 多角色放行（见 guards.js） ================= */
router.beforeEach(beforeEach)

export default router
