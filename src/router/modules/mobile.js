export default [
  {
    path: '/m/login',
    name: 'm-login',
    component: () => import('@/views/mobile/MLogin.vue'),
    meta: { public: true, title: '登录' },
  },
  {
    path: '/m',
    component: () => import('@/layouts/MobileLayout.vue'),
    meta: { roles: ['student', 'club', 'admin'] },
    children: [
      { path: '', redirect: { name: 'm-activities' } },
      { path: 'activities', name: 'm-activities', component: () => import('@/views/mobile/MActivityList.vue'), meta: { title: '活动列表' } },
      { path: 'student-activities', name: 'm-student-activities', component: () => import('@/views/pc/StudentActivities.vue'), meta: { title: '学生活动', roles: ['student'] } },
      { path: 'activity/:id', name: 'm-activity-detail', component: () => import('@/views/mobile/MActivityDetail.vue'), meta: { title: '活动详情' } },
      { path: 'center', name: 'm-center', component: () => import('@/views/mobile/MCenter.vue'), meta: { title: '个人中心' } },
    ],
  },
]
