/**
 * 全局常量（组长锁定，全员唯一来源）
 * 角色、角色首页映射、活动状态、学院选项、表单校验规则。
 */

export const ROLES = {
  student: { value: 'student', label: '学生' },
  club_admin: { value: 'club_admin', label: '社团管理员' },
  system_admin: { value: 'system_admin', label: '系统管理员' }
}

// 各角色登录后默认进入的主界面路由
export const ROLE_HOME = {
  student: '/dashboard',
  club_admin: '/dashboard',
  system_admin: '/dashboard'
}

// 活动状态映射：value -> { label, tagType }
export const ACTIVITY_STATUS_MAP = {
  enrolling: { label: '报名中', tagType: 'primary' },
  ongoing: { label: '进行中', tagType: 'warning' },
  finished: { label: '已结束', tagType: 'info' }
}

// 报名记录状态
export const ENROLL_STATUS_MAP = {
  enrolled: { label: '待签到', tagType: 'warning' },
  signed: { label: '已签到', tagType: 'success' },
  finished: { label: '已结束', tagType: 'info' }
}

// 可选学院（种类较多，注册时下拉选择）
export const COLLEGES = [
  '计算机学院',
  '软件学院',
  '电子信息学院',
  '自动化学院',
  '机械工程学院',
  '材料科学与工程学院',
  '土木工程学院',
  '建筑学院',
  '数学与统计学院',
  '物理与光电工程学院',
  '化学化工学院',
  '生命科学学院',
  '医学院',
  '经济管理学院',
  '财经学院',
  '外国语学院',
  '文学与新闻传播学院',
  '法学院',
  '教育科学学院',
  '艺术学院',
  '体育学院',
  '马克思主义学院',
  '航空航天学院',
  '环境科学与工程学院'
]

/**
 * 密码规则：8-20 位，必须同时包含大写字母、小写字母、数字、特殊字符；
 * 不允许出现空格和下划线。
 * 特殊字符范围：! @ # $ % ^ & * ( ) - + = [ ] { } ; : ' " , . < > / ? ~ ` |
 */
export const PASSWORD_RULE = {
  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-+=[\]{};:'",.<>/?~`|])[^\s_]{8,20}$/,
  message: '密码需 8-20 位，包含大写字母、小写字母、数字和特殊字符，且不能含空格或下划线'
}

// 手机号：11 位大陆手机号
export const PHONE_RULE = {
  pattern: /^1[3-9]\d{9}$/,
  message: '请输入正确的 11 位手机号'
}

// 学号 / 工号：6-12 位纯数字
export const USERNAME_RULE = {
  pattern: /^\d{6,12}$/,
  message: '请输入 6-12 位纯数字'
}

// 各身份对应的登录标识名称：学生 / 社团管理员用学号，系统管理员用工号
export const ACCOUNT_LABEL = {
  student: '学号',
  club_admin: '学号',
  system_admin: '工号'
}
