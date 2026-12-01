/**
 * 页面开发 A 的演示数据（个人中心 / 首页概览使用，独立文件，不改动组内 mock 适配器）
 * 包含：内置账号、我的报名、我的社团、首页推荐活动、轮播 Banner、公告。
 */

const REGISTER_KEY = 'campus_registered_users'

const ROLE_LABELS = { student: '学生', club: '社团管理员', admin: '系统管理员' }

export const MOCK_USERS = [
  {
    id: 1,
    username: 'student',
    password: 'Student@123',
    name: '林小棠',
    role: 'student',
    avatar: '🌸',
    college: '计算机学院',
    major: '计算机应用技术',
    phone: '13802812046',
    email: 'linxt@example.com',
    bio: '热爱摄影与户外活动，期待在社团里认识更多朋友。'
  },
  {
    id: 2,
    username: 'club',
    password: 'Club@12345',
    name: '陈一舟',
    role: 'club',
    avatar: '🎯',
    college: '团委社团联合会',
    major: '活动策划部',
    phone: '13908017788',
    email: 'chenyz@example.com',
    bio: '摄影社团负责人，负责社团活动发布与成员管理。'
  },
  {
    id: 3,
    username: 'admin',
    password: 'Admin@1234',
    name: '王老师',
    role: 'admin',
    avatar: '🛡️',
    college: '校团委',
    major: '系统管理',
    phone: '13700010001',
    email: 'admin@example.com',
    bio: '负责平台活动审核、社团与用户的全局管理。'
  }
]

/**
 * 演示账号清单（供登录页展示 / 自动填入，与 MOCK_USERS 保持同一套账号密码）。
 * 页面开发 A 的登录页直接引用本常量即可，不要再另写一份账号。
 */
export const DEMO_ACCOUNTS = MOCK_USERS.map((u) => ({
  id: u.id,
  username: u.username,
  password: u.password,
  name: u.name,
  role: u.role,
  roleLabel: ROLE_LABELS[u.role] || u.role,
}))

export function readRegistered() {
  try {
    const raw = localStorage.getItem(REGISTER_KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export function writeRegistered(list) {
  try {
    localStorage.setItem(REGISTER_KEY, JSON.stringify(list || []))
  } catch (err) {
    console.error('写入本地注册表失败：', err)
  }
}

export function findUser(username) {
  const name = (username || '').trim()
  const local = readRegistered().find((u) => (u.username || '').trim() === name)
  return MOCK_USERS.find((u) => u.username === name) || local || null
}

/**
 * 是否内置演示账号。
 * 内置三个演示账号带演示数据；新注册账号的报名、积分、收藏、社团均为空。
 */
export function isDemoAccount(username) {
  const name = (username || '').trim()
  return MOCK_USERS.some((u) => u.username === name)
}

/** 修改注册表中某个账号的资料（管理员用户管理使用），返回是否成功 */
export function updateRegistered(username, patch) {
  const name = (username || '').trim()
  const list = readRegistered()
  const target = list.find((u) => (u.username || '').trim() === name)
  if (!target) return false
  Object.assign(target, patch)
  writeRegistered(list)
  return true
}

/** 按手机号查重（注册校验用，内置账号与注册账号都算已占用） */
export function findByPhone(phone) {
  const mobile = (phone || '').trim()
  if (!mobile) return null
  const all = [...MOCK_USERS, ...readRegistered()]
  return all.find((u) => (u.phone || '') === mobile) || null
}

/** 按账号 + 手机号匹配用户（找回密码校验用） */
export function findByAccountPhone(username, phone) {
  const name = (username || '').trim()
  const mobile = (phone || '').trim()
  const all = [...MOCK_USERS, ...readRegistered()]
  return all.find((u) => (u.username || '').trim() === name && (u.phone || '') === mobile) || null
}

/** 重置注册表中指定账号的密码，返回是否成功 */
export function updatePassword(username, newPassword) {
  const name = (username || '').trim()
  const list = readRegistered()
  const target = list.find((u) => (u.username || '').trim() === name)
  if (!target) return false
  target.password = newPassword
  writeRegistered(list)
  return true
}

/** 从注册表移除指定账号（注销账号），返回是否成功；内置演示账号不在注册表内 */
export function removeUser(username) {
  const name = (username || '').trim()
  const list = readRegistered()
  const idx = list.findIndex((u) => (u.username || '').trim() === name)
  if (idx === -1) return false
  list.splice(idx, 1)
  writeRegistered(list)
  return true
}

// 我的报名记录
export const MY_ENROLLS = [
  {
    enrollId: 'E001',
    activityId: 'A101',
    title: '秋日环湖骑行团建',
    clubName: '骑行爱好者协会',
    date: '2026-11-20 09:00',
    place: '学校东门集合点',
    status: 'signed',
    statusLabel: '已签到'
  },
  {
    enrollId: 'E002',
    activityId: 'A102',
    title: '短视频创作公益讲座',
    clubName: '新媒体工作室',
    date: '2026-11-25 14:30',
    place: '艺术楼 302 报告厅',
    status: 'enrolled',
    statusLabel: '待签到'
  },
  {
    enrollId: 'E003',
    activityId: 'A103',
    title: '校园十佳歌手海选',
    clubName: '音乐社',
    date: '2026-10-18 19:00',
    place: '大学生活动中心礼堂',
    status: 'finished',
    statusLabel: '已结束'
  }
]

// 我的社团
export const MY_CLUBS = [
  {
    clubId: 'C01',
    name: '骑行爱好者协会',
    role: '成员',
    memberCount: 128,
    motto: '用车轮丈量校园的每一条路',
    joinedAt: '2025-09-12'
  },
  {
    clubId: 'C02',
    name: '新媒体工作室',
    role: '成员',
    memberCount: 56,
    motto: '记录校园，传播热爱',
    joinedAt: '2026-03-02'
  }
]

// 社团管理员视角：管理中的社团
export const MANAGED_CLUBS = [
  {
    clubId: 'C10',
    name: '摄影社团',
    role: '负责人',
    memberCount: 86,
    motto: '定格光影，记录青春',
    joinedAt: '2024-09-01'
  }
]

// 系统管理员概览
export const ADMIN_OVERVIEW = {
  clubCount: 24,
  activityCount: 132,
  enrollCount: 1860,
  pendingAudit: 5
}

// 首页轮播 Banner
export const BANNERS = [
  {
    id: 'b1',
    title: '金秋社团文化节',
    desc: '百团联动 · 等你来玩',
    emoji: '🎪',
    bg: 'linear-gradient(135deg, #6a8bff 0%, #8f6bff 100%)'
  },
  {
    id: 'b2',
    title: '周末骑行团建',
    desc: '用车轮丈量校园，邂逅秋日风光',
    emoji: '🚴',
    bg: 'linear-gradient(135deg, #4f7cff 0%, #8a6bff 100%)'
  },
  {
    id: 'b3',
    title: '新生摄影大赛',
    desc: '定格属于你的校园瞬间，赢取社团周边',
    emoji: '📷',
    bg: 'linear-gradient(135deg, #6a5cff 0%, #b06bff 100%)'
  }
]

// 首页推荐活动
export const RECOMMEND_ACTIVITIES = [
  {
    activityId: 'A201',
    title: '秋日环湖骑行团建',
    clubName: '骑行爱好者协会',
    date: '2026-11-20 09:00',
    place: '学校东门集合点',
    capacity: 60,
    enrolled: 42,
    status: 'enrolling',
    emoji: '🚴'
  },
  {
    activityId: 'A202',
    title: '短视频创作公益讲座',
    clubName: '新媒体工作室',
    date: '2026-11-25 14:30',
    place: '艺术楼 302 报告厅',
    capacity: 120,
    enrolled: 120,
    status: 'ongoing',
    emoji: '🎬'
  },
  {
    activityId: 'A203',
    title: '校园十佳歌手海选',
    clubName: '音乐社',
    date: '2026-12-05 19:00',
    place: '大学生活动中心礼堂',
    capacity: 300,
    enrolled: 186,
    status: 'enrolling',
    emoji: '🎤'
  },
  {
    activityId: 'A204',
    title: '编程马拉松 Hackathon',
    clubName: '计算机协会',
    date: '2026-10-18 09:00',
    place: '实验楼 501',
    capacity: 40,
    enrolled: 40,
    status: 'finished',
    emoji: '💻'
  }
]

// 公告：社团管理员可编辑发布，持久化到 localStorage
const NOTICE_KEY = 'campus_notices'

const DEFAULT_NOTICES = [
  {
    id: 'n1',
    title: '关于开展 2026 秋季学期社团活动立项申报的通知',
    date: '2026-11-10',
    publisher: '校团委',
    content: '各社团请于 11 月 20 日前提交秋季学期活动立项申报表，经指导老师签字后发送至社团联合会邮箱。立项通过的活动可获得场地与经费支持。'
  },
  {
    id: 'n2',
    title: '本周六环湖骑行活动集合地点变更至东门旗杆下',
    date: '2026-11-08',
    publisher: '骑行爱好者协会',
    content: '因东门停车场临时施工，原集合点调整至东门旗杆下，时间不变（周六 09:00）。请已报名的同学相互转告，准时到达。'
  },
  {
    id: 'n3',
    title: '社团招新补录通道开放，截止 11 月 30 日',
    date: '2026-11-05',
    publisher: '社团联合会',
    content: '本学期社团招新补录通道现已开放，有意向的同学可通过个人中心 - 我的社团查看并申请加入，补录截止时间为 11 月 30 日 24:00。'
  },
  {
    id: 'n4',
    title: '年度优秀社团评选开始提名，欢迎各社团申报',
    date: '2026-11-01',
    publisher: '校团委',
    content: '年度优秀社团评选提名阶段启动，请各社团整理好年度活动成果后提交申报材料，评选结果将在社团文化节闭幕式上公布。'
  }
]

export const NOTICES = DEFAULT_NOTICES

export function readNotices() {
  try {
    const raw = localStorage.getItem(NOTICE_KEY)
    if (raw) {
      const list = JSON.parse(raw)
      if (Array.isArray(list)) return list
    }
  } catch {
    /* 读取失败时回落到默认公告 */
  }
  writeNotices(DEFAULT_NOTICES)
  return [...DEFAULT_NOTICES]
}

export function writeNotices(list) {
  try {
    localStorage.setItem(NOTICE_KEY, JSON.stringify(list || []))
  } catch (err) {
    console.error('写入公告数据失败：', err)
  }
}

export function addNotice({ title, content, publisher }) {
  const list = readNotices()
  const notice = {
    id: 'n' + Date.now(),
    title: (title || '').trim(),
    content: (content || '').trim(),
    publisher: publisher || '社团管理员',
    date: new Date().toISOString().slice(0, 10),
  }
  list.unshift(notice)
  writeNotices(list)
  return notice
}

export function editNotice(id, patch) {
  const list = readNotices()
  const target = list.find((n) => n.id === id)
  if (!target) throw new Error('公告不存在或已被删除')
  Object.assign(target, patch)
  writeNotices(list)
  return target
}

export function removeNotice(id) {
  const list = readNotices()
  const next = list.filter((n) => n.id !== id)
  if (next.length === list.length) throw new Error('公告不存在或已被删除')
  writeNotices(next)
  return true
}

// 我的收藏（页面开发 A · 个人中心）
export const MY_FAVORITES = [
  {
    favId: 'F101',
    title: '校园十佳歌手海选',
    clubName: '音乐社',
    emoji: '🎤',
    date: '2026-12-05 19:00',
    place: '大学生活动中心礼堂',
    favoritedAt: '2026-11-06'
  },
  {
    favId: 'F102',
    title: '新生摄影大赛',
    clubName: '摄影协会',
    emoji: '📷',
    date: '2026-12-12 14:00',
    place: '图书馆一楼展厅',
    favoritedAt: '2026-11-02'
  },
  {
    favId: 'F103',
    title: '编程马拉松 Hackathon',
    clubName: '计算机协会',
    emoji: '💻',
    date: '2026-10-18 09:00',
    place: '实验楼 501',
    favoritedAt: '2026-09-28'
  }
]

// 我的积分（页面开发 A · 个人中心）
export const MY_POINTS = {
  total: 680,
  records: [
    { id: 'P101', title: '成功报名「秋日环湖骑行团建」', change: 20, date: '2026-11-10' },
    { id: 'P102', title: '参与社团活动「短视频创作公益讲座」', change: 30, date: '2026-11-08' },
    { id: 'P103', title: '加入「骑行爱好者协会」', change: 15, date: '2026-09-12' },
    { id: 'P104', title: '社团招新季打卡奖励', change: 50, date: '2026-09-05' },
    { id: 'P105', title: '完善个人资料', change: 10, date: '2026-09-01' }
  ]
}
