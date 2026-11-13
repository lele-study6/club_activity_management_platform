/**
 * 角色与首页映射。
 * 路由守卫据此把不同角色放行到各自的工作台。
 */
export const ROLE_LABEL = {
  student: '学生',
  club: '社团管理员',
  admin: '系统管理员',
}

export const ROLE_HOME = {
  student: '/activities',
  club: '/club',
  admin: '/admin/audit',
}

export function homeOf(role) {
  return ROLE_HOME[role] || '/login'
}
