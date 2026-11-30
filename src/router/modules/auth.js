/**
 * 认证模块路由（页面开发 A）
 * /login 登录页、/register 注册页、/forgot 找回密码页，均为公开页面。
 */
export default [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/pc/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/pc/Register.vue'),
    meta: { title: '注册', requiresAuth: false }
  },
  {
    path: '/forgot',
    name: 'Forgot',
    component: () => import('@/views/pc/Forgot.vue'),
    meta: { title: '找回密码', requiresAuth: false }
  }
]
