// 活动状态权威词表（接口与数据组统一）：enrolling / ongoing / finished
export const STATUS_MAP = {
  pending: { text: '待审核', type: 'warning' },
  rejected: { text: '已驳回', type: 'danger' },
  enrolling: { text: '报名中', type: 'success' },
  ongoing: { text: '进行中', type: 'primary' },
  finished: { text: '已结束', type: 'info' },
}

// 旧词表别名兼容：旧 localStorage 数据 / 旧页面传入 signup、ended 时归一化到权威词
export const STATUS_ALIAS = { signup: 'enrolling', ended: 'finished' }

export const normalizeStatus = (status) => STATUS_ALIAS[status] || status

export const statusMeta = (status) =>
  STATUS_MAP[normalizeStatus(status)] || { text: '未知', type: 'info' }

/* ============================================================
 * 以下为页面开发 A（登录注册 / 路由守卫 / 个人中心）新增常量
 * 仅在文件末尾追加，未改动上方原有内容
 * ============================================================ */

export const ROLES = {
  student: { value: 'student', label: '学生' },
  club: { value: 'club', label: '社团管理员' },
  admin: { value: 'admin', label: '系统管理员' },
}

// 各角色登录后默认进入的主界面路由（页面开发 A 的主界面为 /dashboard）
export const ROLE_HOME = {
  student: '/dashboard',
  club: '/dashboard',
  admin: '/dashboard',
}

// 活动状态映射：value -> { label, tagType }（与 STATUS_MAP 权威词表对齐）
export const ACTIVITY_STATUS_MAP = {
  enrolling: { label: '报名中', tagType: 'primary' },
  ongoing: { label: '进行中', tagType: 'warning' },
  finished: { label: '已结束', tagType: 'info' },
}

// 报名记录状态
export const ENROLL_STATUS_MAP = {
  enrolled: { label: '待签到', tagType: 'warning' },
  signed: { label: '已签到', tagType: 'success' },
  finished: { label: '已结束', tagType: 'info' },
}

// 可选学院（注册时下拉选择）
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
  '环境科学与工程学院',
]

/**
 * 密码规则：8-20 位，必须同时包含大写字母、小写字母、数字、特殊字符；
 * 不允许出现空格和下划线。
 */
export const PASSWORD_RULE = {
  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-+=[\]{};:'",.<>/?~`|])[^\s_]{8,20}$/,
  message: '密码需 8-20 位，包含大写字母、小写字母、数字和特殊字符，且不能含空格或下划线',
}

// 手机号：11 位大陆手机号
export const PHONE_RULE = {
  pattern: /^1[3-9]\d{9}$/,
  message: '请输入正确的 11 位手机号',
}

// 学号 / 工号：6-12 位纯数字
export const USERNAME_RULE = {
  pattern: /^\d{6,12}$/,
  message: '请输入 6-12 位纯数字',
}

// 各身份对应的登录标识名称：学生 / 社团管理员用学号，系统管理员用工号
export const ACCOUNT_LABEL = {
  student: '学号',
  club: '学号',
  admin: '工号',
}

// 未上传海报时使用的默认海报图
export const DEFAULT_POSTER = '/default-poster.svg'

/** 内置演示活动在详情页使用的虚拟 id 起点，避开接口里的真实数字 id */
export const DEMO_ACTIVITY_ID_START = 900001