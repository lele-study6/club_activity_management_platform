import { createRouter, createWebHistory } from 'vue-router'
import { showToast } from 'vant'
import { useUserStore } from '@/store/user'
import { homeOf } from './home'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
    meta: { public: true, title: '登录' },
  },
  {
    path: '/',
    // 根路径按角色分流：学生 → 活动列表、社团 → 控制台、管理员 → 审核台
    redirect: () => ({ path: homeOf(useUserStore().role) }),
  },

  /* ---------------- 学生端（Vant 移动端外壳） ---------------- */
  {
    path: '/activities',
    component: () => import('@/layouts/StudentLayout.vue'),
    meta: { roles: ['student', 'club', 'admin'] },
    children: [
      {
        path: '',
        name: 'activities',
        component: () => import('@/views/student/ActivityList.vue'),
        meta: { title: '活动列表' },
      },
    ],
  },
  {
    path: '/activity/:id',
    component: () => import('@/layouts/StudentLayout.vue'),
    meta: { roles: ['student', 'club', 'admin'] },
    children: [
      {
        path: '',
        name: 'activity-detail',
        component: () => import('@/views/student/ActivityDetail.vue'),
        meta: { title: '活动详情' },
      },
    ],
  },
  {
    path: '/center',
    component: () => import('@/layouts/StudentLayout.vue'),
    meta: { roles: ['student'] },
    children: [
      {
        path: '',
        component: () => import('@/views/student/Center.vue'),
        children: [
          { path: '', redirect: { name: 'my-enrolls' } },
          {
            path: 'enrolls',
            name: 'my-enrolls',
            component: () => import('@/views/student/MyEnrolls.vue'),
            meta: { title: '我的报名' },
          },
          {
            path: 'clubs',
            name: 'my-clubs',
            component: () => import('@/views/student/MyClubs.vue'),
            meta: { title: '我的社团' },
          },
        ],
      },
    ],
  },

  /* ---------------- 社团管理端（控制台外壳） ---------------- */
  {
    path: '/club',
    component: () => import('@/layouts/ConsoleLayout.vue'),
    meta: { roles: ['club'] },
    children: [
      {
        path: '',
        name: 'club-dashboard',
        component: () => import('@/views/club/ClubDashboard.vue'),
        meta: { title: '我的社团活动' },
      },
    ],
  },
  {
    path: '/publish',
    component: () => import('@/layouts/ConsoleLayout.vue'),
    meta: { roles: ['club'] },
    children: [
      {
        path: '',
        name: 'publish',
        component: () => import('@/views/club/PublishActivity.vue'),
        meta: { title: '发布活动' },
      },
    ],
  },

  /* ---------------- 系统管理端 ---------------- */
  {
    path: '/admin/audit',
    component: () => import('@/layouts/ConsoleLayout.vue'),
    meta: { roles: ['admin'] },
    children: [
      {
        path: '',
        name: 'admin-audit',
        component: () => import('@/views/admin/Audit.vue'),
        meta: { title: '活动审核' },
      },
    ],
  },

  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFound.vue'),
    meta: { public: true, title: '页面不存在' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

/**
 * 全局守卫：
 * 1. 未登录 → 去登录页，并记录来路；
 * 2. 已登录访问 /login → 回到自己角色的首页；
 * 3. 命中 meta.roles 且角色不符 → 提示后放行到该角色自己的首页。
 */
router.beforeEach((to) => {
  const user = useUserStore()

  if (to.meta.public) {
    if (to.name === 'login' && user.isLogged) {
      return { path: homeOf(user.role) }
    }
    return true
  }

  if (!user.isLogged) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  const roles = to.meta.roles
  if (Array.isArray(roles) && !roles.includes(user.role)) {
    showToast({
      message: `当前身份（${user.roleLabel}）无权访问该页面，已返回对应工作台`,
      position: 'bottom',
    })
    return { path: homeOf(user.role) }
  }

  return true
})

router.afterEach((to) => {
  const base = '校园社团活动平台'
  document.title = to.meta.title ? `${to.meta.title} · ${base}` : base
})

export default router
