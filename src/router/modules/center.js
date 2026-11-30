/**
 * 个人中心模块路由（页面开发 A，嵌套路由）
 * /center 为布局主区（个人资料），子路由：
 *   /center/profile   个人资料
 *   /center/enrolls   我的报名
 *   /center/clubs     我的社团
 *   /center/favorites 我的收藏
 *   /center/points    我的积分
 */
export default [
  {
    path: '/center',
    name: 'Center',
    component: () => import('@/views/pc/Center.vue'),
    meta: { title: '个人中心', requiresAuth: true },
    redirect: '/center/profile',
    children: [
      {
        path: 'profile',
        name: 'CenterProfile',
        component: () => import('@/views/pc/CenterProfile.vue'),
        meta: { title: '个人资料', requiresAuth: true }
      },
      {
        path: 'enrolls',
        name: 'CenterEnrolls',
        component: () => import('@/views/pc/center/MyEnrolls.vue'),
        meta: { title: '我的报名', requiresAuth: true }
      },
      {
        path: 'clubs',
        name: 'CenterClubs',
        component: () => import('@/views/pc/center/MyClubs.vue'),
        meta: { title: '我的社团', requiresAuth: true }
      },
      {
        path: 'favorites',
        name: 'CenterFavorites',
        component: () => import('@/views/pc/center/MyFavorites.vue'),
        meta: { title: '我的收藏', requiresAuth: true }
      },
      {
        path: 'points',
        name: 'CenterPoints',
        component: () => import('@/views/pc/center/MyPoints.vue'),
        meta: { title: '我的积分', requiresAuth: true }
      }
    ]
  }
]
