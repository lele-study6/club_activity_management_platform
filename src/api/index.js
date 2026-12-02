/**
 * 统一接口层（T5：全部走 json-server 真接口）
 *
 * axios 只负责发 GET / POST / PUT / DELETE 四种请求；原 mockAdapter 中的业务规则
 * ——字段补全、学生可见范围、重复报名拦截、容量判断、角色权限校验——
 * 全部迁移到本层前端实现，页面与视图模型层无需改动。
 *
 * 账号权威源仍是 src/mock/demoData.js（加分项：注册 / 找回密码 / 注销保持原样），
 * 登录校验通过后会把账号资料同步到 json-server 的 users 表，后续业务数据均从接口读写。
 */
import request, { ApiError } from './request'
import { notifyError } from './notify'
import { findUser, RECOMMEND_ACTIVITIES } from '@/mock/demoData'
import {
  normalizeStatus,
  DEFAULT_POSTER,
  DEMO_ACTIVITY_ID_START,
} from '@/utils/constants'

const API = '/api'

const pad = (n) => String(n).padStart(2, '0')
const nowStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 业务校验失败：给出中文提示并中断流程 */
function fail(message) {
  notifyError(message)
  throw new ApiError(message)
}

/** 从 token 解析 id，再到 json-server 查当前用户（避免页面伪造身份） */
async function currentUser() {
  const raw = String(localStorage.getItem('token') || '')
  const id = Number(raw.replace(/^Bearer\s*/i, '').replace('token-', ''))
  if (!Number.isFinite(id) || id <= 0) return null
  const users = await request.get(`${API}/users`, { params: { id }, silent: true })
  return Array.isArray(users) ? users.find((u) => Number(u.id) === id) || null : null
}

/** 并发取回基础表，供前端做关联补全与统计 */
async function baseData() {
  const [activities, enrolls, clubs] = await Promise.all([
    request.get(`${API}/activities`, { silent: true }),
    request.get(`${API}/enrolls`, { silent: true }),
    request.get(`${API}/clubs`, { silent: true }),
  ])
  return { activities, enrolls, clubs }
}

/** 活动字段补全：社团名 / 已报名人数 / 剩余名额 / 当前用户是否已报名 */
function enrichActivity(activity, user, enrolls = [], clubs = []) {
  if (!activity) return null
  // json-server / 历史种子数据可能把 id 存成字符串，统一按数值比较，
  // 否则“已报名”会被误判成未报名（按钮仍显示立即报名）。
  const activityId = Number(activity.id)
  const userId = Number(user?.id)
  const club = clubs.find((c) => Number(c.id) === Number(activity.clubId))
  const mine = enrolls.filter((e) => Number(e.activityId) === activityId)
  const enrolledCount = mine.length
  return {
    ...activity,
    status: normalizeStatus(activity.status),
    clubName: club ? club.name : '未知社团',
    enrolledCount,
    remain: Math.max(0, Number(activity.capacity || 0) - enrolledCount),
    joined: !!user && mine.some((e) => Number(e.userId) === userId),
  }
}

/**
 * 内置演示活动不在 json-server 里，按列表中的原始下标生成稳定虚拟 id。
 * 这样演示活动与接口活动可以共用同一个详情页，不再走卡片弹窗。
 */
function findDemoActivity(id) {
  const index = RECOMMEND_ACTIVITIES.findIndex(
    (_a, i) => DEMO_ACTIVITY_ID_START + i === Number(id)
  )
  if (index < 0) return null
  const a = RECOMMEND_ACTIVITIES[index]
  const rawDate = String(a.date || '')
  const [datePart, timePart] = rawDate.split(' ')
  return {
    id: DEMO_ACTIVITY_ID_START + index,
    demo: true,
    title: a.title,
    clubName: a.clubName || '校园社团',
    college: a.college || '校级活动',
    date: datePart || rawDate,
    startTime: a.startTime || timePart || '',
    endTime: a.endTime || '',
    place: a.place,
    capacity: Number(a.capacity) || 0,
    enrolledCount: Number(a.enrolled) || 0,
    remain: Math.max(0, Number(a.capacity || 0) - Number(a.enrolled || 0)),
    status: normalizeStatus(a.status),
    poster: a.poster || DEFAULT_POSTER,
    description: a.description || '演示活动，仅用于界面展示，暂不支持报名。',
    createTime: a.createTime || '',
    joined: false,
  }
}

/** json-server 不维护自增序列，前端读写 db.json 的 seq 表 */
async function nextId(key) {
  const seq = await request.get(`${API}/seq`, { silent: true })
  const id = Number(seq?.[key]) || 1
  await request.put(`${API}/seq`, { ...seq, [key]: id + 1 }, { silent: true })
  return id
}

/* ---------------- 认证 ---------------- */

/**
 * 登录：账号密码仍以 demoData.js 为准（两套账号已统一到该文件），
 * 校验通过后同步用户资料到 json-server，并返回 token-<接口用户id>。
 */
export async function loginApi(data = {}) {
  const username = String(data.username || '').trim()
  const found = findUser(username)
  if (!found) fail('账号不存在，请先注册或核对账号')
  if (data.role && found.role !== data.role) fail('所选身份与该账号不匹配，请核对身份')
  if (found.password !== data.password) fail('密码错误，请重新输入')

  const users = await request.get(`${API}/users`, { params: { username }, silent: true })
  const list = Array.isArray(users) ? users : []
  // 优先选有 password 的正式账号，避免历史脏数据（如只有 id 的残留记录）干扰
  const record =
    list.find((u) => u.password || Number(u.id) === Number(found.id)) || list[0] || null

  const profile = { ...found }
  delete profile.password
  const syncFields = {
    name: found.name,
    role: found.role,
    avatar: found.avatar,
    college: found.college,
    major: found.major,
    phone: found.phone,
    email: found.email,
    bio: found.bio,
    studentNo: found.studentNo || '',
    clubId: found.clubId,
    clubIds: found.clubIds || [],
  }

  let dbUser = record
  if (!dbUser) {
    const used = list.map((u) => Number(u.id)).filter(Number.isFinite)
    dbUser = await request.post(`${API}/users`, {
      id: Math.max(1000, ...used) + 1,
      username,
      ...syncFields,
    })
  } else {
    await request.put(`${API}/users/${dbUser.id}`, { ...dbUser, ...syncFields }, { silent: true })
  }

  return { token: `token-${dbUser.id}`, user: { ...profile, id: dbUser.id } }
}

/** 当前登录用户（用于 /me 与页面刷新后的身份恢复） */
export async function getMe() {
  const user = await currentUser()
  if (!user) fail('登录已失效，请重新登录')
  const { password: _password, ...safe } = user
  return safe
}

/* ---------------- 活动 ---------------- */

export async function getActivities(params = {}) {
  const user = await currentUser()
  const { activities, enrolls, clubs } = await baseData()
  let list = activities.map((a) => enrichActivity(a, user, enrolls, clubs))

  // 学生只能看已过审的活动
  if (user?.role === 'student') {
    list = list.filter((a) => ['enrolling', 'ongoing', 'finished'].includes(a.status))
  }
  if (params.status && params.status !== 'all') {
    const status = normalizeStatus(params.status)
    list = list.filter((a) => a.status === status)
  }
  if (params.clubId) list = list.filter((a) => a.clubId === Number(params.clubId))
  if (params.college) {
    list = list.filter((a) => !a.college || a.college === params.college)
  }
  if (params.publisher) list = list.filter((a) => a.publisher === params.publisher)
  if (params.mine === 'true' || params.mine === true) {
    list = list.filter((a) =>
      params.publisher
        ? a.publisher === params.publisher
        : user?.role === 'club' && a.clubId === user.clubId
    )
  }
  if (params.keyword) {
    const key = String(params.keyword).toLowerCase().trim()
    list = list.filter((a) =>
      [a.title, a.place, a.clubName].some((v) => String(v || '').toLowerCase().includes(key))
    )
  }

  return list.sort((a, b) =>
    a.date === b.date ? b.id - a.id : a.date > b.date ? -1 : 1
  )
}

export async function getActivity(id) {
  const user = await currentUser()
  // 内置演示活动走同一条详情页路由，只是数据取自本地演示集
  const demo = findDemoActivity(id)
  if (demo) return demo
  const { activities, enrolls, clubs } = await baseData()
  const activity = activities.find((a) => Number(a.id) === Number(id))
  if (!activity) fail('活动不存在或已被删除')
  if (user?.role === 'student' && ['pending', 'rejected'].includes(activity.status)) {
    fail('该活动尚未发布')
  }
  return enrichActivity(activity, user, enrolls, clubs)
}

/** 发布活动：权限 + 必填校验（原 mock 层规则） */
export async function createActivity(data = {}) {
  const user = await currentUser()
  if (!user) fail('登录已失效，请重新登录')
  if (!['club', 'admin'].includes(user.role)) fail('只有社团管理员可以发布活动')
  if (!data.title || !String(data.title).trim()) fail('请填写活动标题')
  if (!data.date) fail('请选择活动日期')
  if (!data.place || !String(data.place).trim()) fail('请填写活动地点')
  if (!data.capacity || Number(data.capacity) <= 0) fail('请填写有效的人数上限')

  const activity = {
    id: await nextId('activity'),
    clubId: user.role === 'club' ? user.clubId : Number(data.clubId) || 1,
    title: String(data.title).trim(),
    date: data.date,
    startTime: data.startTime || '',
    endTime: data.endTime || '',
    place: String(data.place).trim(),
    capacity: Number(data.capacity),
    status: 'pending',
    description: data.description || '',
    poster: data.poster || DEFAULT_POSTER,
    publisher: data.publisher || user.username,
    publisherName: data.publisherName || user.name,
    college: data.college || '',
    createTime: nowStr(),
  }
  return request.post(`${API}/activities`, activity)
}

/** 修改活动 / 审核状态：按角色限制可改范围 */
export async function updateActivity(id, data = {}) {
  const user = await currentUser()
  if (!user) fail('登录已失效，请重新登录')
  const activity = await request.get(`${API}/activities/${id}`, { silent: true })
  if (!activity) fail('活动不存在')

  if (user.role === 'admin') {
    if (data.status === undefined) fail('管理员仅可审核活动状态')
    const status = normalizeStatus(data.status)
    if (!['pending', 'enrolling', 'rejected', 'ongoing', 'finished'].includes(status)) {
      fail('非法的活动状态')
    }
    return request.put(`${API}/activities/${id}`, { ...activity, status })
  }

  if (user.role === 'club') {
    if (activity.clubId !== user.clubId) fail('无权操作其他社团的活动')
    const patch = { ...activity }
    if (data.status !== undefined) {
      const status = normalizeStatus(data.status)
      if (!['ongoing', 'finished'].includes(status)) {
        fail('社团只能将活动置为进行中/已结束')
      }
      patch.status = status
    }
    ;['title', 'date', 'place', 'capacity', 'description', 'startTime', 'endTime', 'poster'].forEach(
      (key) => {
        if (data[key] !== undefined) {
          patch[key] = key === 'capacity' ? Number(data[key]) : data[key]
        }
      }
    )
    return request.put(`${API}/activities/${id}`, patch)
  }

  fail('无权操作')
}

/** 删除活动：同时清理该活动的报名记录 */
export async function deleteActivity(id) {
  const user = await currentUser()
  if (!user) fail('登录已失效，请重新登录')
  const activity = await request.get(`${API}/activities/${id}`, { silent: true })
  if (!activity) fail('活动不存在')
  if (user.role === 'student') fail('无权删除活动')
  if (user.role === 'club' && activity.clubId !== user.clubId) {
    fail('无权删除其他社团的活动')
  }
  const enrolls = await request.get(`${API}/enrolls`, {
    params: { activityId: Number(id) },
    silent: true,
  })
  await Promise.all(
    (enrolls || []).map((e) => request.delete(`${API}/enrolls/${e.id}`, { silent: true }))
  )
  return request.delete(`${API}/activities/${id}`)
}

/* ---------------- 报名 ---------------- */

/**
 * 报名：状态判断 + 重复报名拦截 + 容量判断 + 角色权限，
 * 全部在前端完成（json-server 本身只做数据存储）。
 */
export async function enroll(activityId) {
  const user = await currentUser()
  if (!user) fail('请先登录后再报名')
  if (user.role !== 'student') fail('仅学生可以报名活动')
  if (findDemoActivity(activityId)) fail('演示活动仅用于界面展示，暂不支持报名')

  const activity = await request.get(`${API}/activities/${activityId}`, { silent: true })
  const enrolls = await request.get(`${API}/enrolls`, { silent: true })
  const list = Array.isArray(enrolls) ? enrolls : []
  if (!activity) fail('活动不存在或已被删除')

  const status = normalizeStatus(activity.status)
  if (status !== 'enrolling') {
    fail(
      status === 'pending'
        ? '活动正在审核中，暂不可报名'
        : status === 'rejected'
          ? '该活动审核未通过'
          : status === 'finished'
            ? '活动已结束'
            : '该活动当前不在报名中'
    )
  }
  if (
    list.some(
      (e) =>
        Number(e.activityId) === Number(activityId) && Number(e.userId) === Number(user.id)
    )
  ) {
    fail('您已报名该活动，请勿重复报名')
  }
  const count = list.filter((e) => Number(e.activityId) === Number(activityId)).length
  if (count >= Number(activity.capacity)) fail('报名人数已满，下次早点来哦')

  return request.post(`${API}/enrolls`, {
    id: await nextId('enroll'),
    activityId: Number(activityId),
    userId: user.id,
    time: nowStr(),
  })
}

export async function getMyEnrolls() {
  const user = await currentUser()
  if (!user) return []
  const { activities, enrolls, clubs } = await baseData()
  return enrolls
    .filter((e) => Number(e.userId) === Number(user.id))
    .map((e) => {
      const activity = activities.find((a) => Number(a.id) === Number(e.activityId))
      return activity
        ? { ...e, activity: enrichActivity(activity, user, enrolls, clubs) }
        : null
    })
    .filter(Boolean)
    .sort((a, b) => (a.time < b.time ? 1 : -1))
}

/** 报名名单：学生禁止访问，社团只能看自己社团的活动 */
export async function getActivityEnrolls(activityId) {
  const user = await currentUser()
  if (!user) fail('登录已失效，请重新登录')
  const [activities, enrolls, clubs, users] = await Promise.all([
    request.get(`${API}/activities`, { silent: true }),
    request.get(`${API}/enrolls`, { silent: true }),
    request.get(`${API}/clubs`, { silent: true }),
    request.get(`${API}/users`, { silent: true }),
  ])
  const activity = activities.find((a) => Number(a.id) === Number(activityId))
  if (!activity) fail('活动不存在')
  if (user.role === 'student') fail('无权查看报名名单')
  if (user.role === 'club' && activity.clubId !== user.clubId) {
    fail('无权查看其他社团的报名名单')
  }

  const list = enrolls
    .filter((e) => Number(e.activityId) === Number(activityId))
    .map((e, index) => {
      const enrolledUser = users.find((u) => Number(u.id) === Number(e.userId))
      return {
        id: e.id,
        index: index + 1,
        userId: e.userId,
        userName: enrolledUser?.name || '未知用户',
        studentNo: enrolledUser?.studentNo || '-',
        time: e.time,
      }
    })
  return { activity: enrichActivity(activity, user, enrolls, clubs), list }
}

export async function cancelEnroll(id) {
  const user = await currentUser()
  if (!user) fail('登录已失效，请重新登录')
  const record = await request.get(`${API}/enrolls/${id}`, { silent: true })
  if (!record) fail('报名记录不存在')
  if (record.userId !== user.id) fail('只能取消自己的报名')
  return request.delete(`${API}/enrolls/${id}`)
}

/* ---------------- 社团 ---------------- */

export const getClubs = () => request.get(`${API}/clubs`)

export async function getMyClubs() {
  const user = await currentUser()
  if (!user) return []
  const [clubs, activities] = await Promise.all([
    request.get(`${API}/clubs`, { silent: true }),
    request.get(`${API}/activities`, { silent: true }),
  ])
  const count = (id) => activities.filter((a) => Number(a.clubId) === Number(id)).length

  if (user.role === 'club') {
    const club = clubs.find((c) => Number(c.id) === Number(user.clubId))
    return club ? [{ ...club, relation: '我管理的社团', activityCount: count(club.id) }] : []
  }
  if (user.role === 'admin') {
    return clubs.map((c) => ({ ...c, relation: '平台全部社团', activityCount: count(c.id) }))
  }
  return clubs
    .filter((c) => (user.clubIds || []).some((id) => Number(id) === Number(c.id)))
    .map((c) => ({ ...c, relation: '已加入', activityCount: count(c.id) }))
}
