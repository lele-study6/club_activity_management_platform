/**
 * 路由聚合入口
 * 组内原有路由（活动列表 / 详情 / 发布 / 审核 / 报名名单）、移动端路由（/m/*）
 * 与页面开发 A 的登录注册、首页概览、个人中心模块在这里统一汇总。
 */
import { createRouter, createWebHashHistory } from 'vue-router'
import { beforeEach } from './guards'
import authRoutes from './modules/auth'
import centerRoutes from './modules/center'
import mobileRoutes from './modules/mobile.js'
import MainLayout from '@/layouts/MainLayout.vue'

const routes = [
  // 移动端路由（/m/*），由 modules/mobile.js 维护
  ...mobileRoutes,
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
      // 学生活动板块：新注册 / 内置学生账号均可查看社团活动
      {
        path: 'student/activities',
        name: 'StudentActivities',
        component: () => import('@/views/pc/StudentActivities.vue'),
        meta: { title: '学生活动', roles: ['student'] },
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
      // 公告中心：管理员编辑发布，所有登录用户可查看
      {
        path: 'notices',
        name: 'Notices',
        component: () => import('@/views/pc/Notices.vue'),
        meta: { title: '公告中心' },
      },
      // 页面开发 A：个人中心嵌套路由（profile / enrolls / clubs / favorites / points）
      ...centerRoutes,
      {
        path: 'admin/audit',
        name: 'AdminAudit',
        component: () => import('@/views/AdminAudit.vue'),
        meta: { title: '活动审核', roles: ['admin'] },
      },
      // 页面开发 A：系统管理员端 · 用户管理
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
  // hash 路由：刷新不 404，静态部署无需服务端 fallback 配置
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

/* 全局守卫：登录拦截 / 角色放行 / 移动端回跳，统一放在 guards.js */
router.beforeEach(beforeEach)

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} · 社团活动管理平台`
    : '社团活动管理平台'
})

export default router
