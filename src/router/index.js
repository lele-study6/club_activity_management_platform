import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import MainLayout from '@/layouts/MainLayout.vue'
import mobileRoutes from './modules/mobile.js'
const routes = [
  // 移动端路由（/m/*），由 modules/mobile.js 维护
  ...mobileRoutes,
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { public: true, title: '登录' },
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/activities',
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
      {
        path: 'center',
        name: 'Center',
        component: () => import('@/views/Center.vue'),
        redirect: '/center/enrolls',
        meta: { title: '个人中心' },
        children: [
          {
            path: 'enrolls',
            name: 'MyEnrolls',
            component: () => import('@/views/center/MyEnrolls.vue'),
            meta: { title: '我的报名' },
          },
          {
            path: 'clubs',
            name: 'MyClubs',
            component: () => import('@/views/center/MyClubs.vue'),
            meta: { title: '我的社团' },
          },
        ],
      },
      {
        path: 'admin/audit',
        name: 'AdminAudit',
        component: () => import('@/views/AdminAudit.vue'),
        meta: { title: '活动审核', roles: ['admin'] },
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

/* ================= 全局守卫：登录 + 多角色放行 ================= */
router.beforeEach((to) => {
  const userStore = useUserStore()

  // 公开页面
  if (to.meta.public) {
    // 已登录再访问登录页 → 回到角色首页（移动端留在移动端）
    if (to.path === '/m/login' && userStore.isLogin) return '/m/activities'
    if (to.path === '/login' && userStore.isLogin) return userStore.homePath
    return true
  }

  // 未登录 → 去登录页，并记住来源（移动端路径回移动端登录页，别把人踢到 PC）
  if (!userStore.isLogin) {
    const loginPath = to.path.startsWith('/m') ? '/m/login' : '/login'
    return { path: loginPath, query: { redirect: to.fullPath } }
  }

  // 角色校验
  const roles = to.meta.roles
  if (roles && !roles.includes(userStore.role)) {
    ElMessage.warning('您当前角色无权访问该页面')
    return userStore.homePath
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} · 社团活动管理平台`
    : '社团活动管理平台'
})

export default router