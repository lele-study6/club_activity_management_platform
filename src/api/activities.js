import { delay, readDb, writeDb } from './db'
import { isAuditPassed, resolveStatus } from '../utils/status'

/** 列表排序权重：进行中 → 报名中 → 待审核 → 已驳回 → 已结束 */
const RANK = { ongoing: 0, enrolling: 1, pending: 2, rejected: 3, ended: 4 }

/** 把活动补全为页面可直接使用的结构（状态 / 已报名人数 / 所属社团） */
export function decorateActivity(activity, db, now = Date.now()) {
  const club = db.clubs.find((c) => c.id === activity.clubId) || null
  const enrollCount = db.enrolls.filter((e) => e.activityId === activity.id).length
  return {
    ...activity,
    status: resolveStatus(activity, now),
    enrollCount,
    seatsLeft: Math.max(activity.capacity - enrollCount, 0),
    club: club
      ? { id: club.id, name: club.name, short: club.short, presidentId: club.presidentId }
      : null,
  }
}

/**
 * 活动列表（对应后端 GET /api/activities）
 * @param {{ status?: string, auditStatus?: string, keyword?: string,
 *           clubId?: string, page?: number, pageSize?: number }} params
 */
export async function listActivities(params = {}) {
  await delay(220)
  const {
    status = 'all',
    auditStatus = 'all',
    keyword = '',
    clubId = '',
    onlyPassed = false,
    page = 1,
    pageSize = 20,
  } = params

  const db = readDb()
  const now = Date.now()
  let list = db.activities.map((a) => decorateActivity(a, db, now))

  // 学生 / 社团的公开列表只展示审核通过的活动，管理员可看全量用于预览
  if (onlyPassed) list = list.filter((a) => isAuditPassed(a.status))

  if (clubId) list = list.filter((a) => a.clubId === clubId)

  if (auditStatus && auditStatus !== 'all') {
    list = list.filter((a) =>
      auditStatus === 'approved'
        ? ['enrolling', 'ongoing', 'ended'].includes(a.status)
        : a.status === auditStatus,
    )
  }

  if (status && status !== 'all') list = list.filter((a) => a.status === status)

  if (keyword && keyword.trim()) {
    const kw = keyword.trim().toLowerCase()
    list = list.filter((a) =>
      `${a.title}${a.place}${a.club?.name || ''}`.toLowerCase().includes(kw),
    )
  }

  list.sort((a, b) => {
    const ra = RANK[a.status] ?? 9
    const rb = RANK[b.status] ?? 9
    if (ra !== rb) return ra - rb
    const ta = new Date(a.date).getTime()
    const tb = new Date(b.date).getTime()
    return a.status === 'ended' ? tb - ta : ta - tb
  })

  const total = list.length
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    hasMore: start + pageSize < total,
  }
}

export async function activitySummary(options = {}) {
  await delay(160)
  const db = readDb()
  const now = Date.now()
  const list = db.activities
    .map((a) => resolveStatus(a, now))
    .filter((status) => (options.onlyPassed ? isAuditPassed(status) : true))
  return {
    total: list.length,
    enrolling: list.filter((s) => s === 'enrolling').length,
    ongoing: list.filter((s) => s === 'ongoing').length,
    ended: list.filter((s) => s === 'ended').length,
    pending: list.filter((s) => s === 'pending').length,
    rejected: list.filter((s) => s === 'rejected').length,
  }
}

/** 活动详情（对应后端 GET /api/activities/:id） */
export async function getActivity(id, userId = '') {
  await delay(180)
  const db = readDb()
  const activity = db.activities.find((a) => a.id === id)
  if (!activity) throw new Error('活动不存在或已被删除')
  const decorated = decorateActivity(activity, db)
  const mine = userId ? db.enrolls.find((e) => e.activityId === id && e.userId === userId) : null
  return { ...decorated, enrolled: Boolean(mine), enrollTime: mine?.time || '' }
}

/**
 * 报名（对应后端 POST /api/activities/:id/enroll）
 * 业务规则：重复报名拦截、容量判断、状态判断。
 */
export async function enroll(activityId, userId) {
  await delay(240)
  const db = readDb()
  const activity = db.activities.find((a) => a.id === activityId)
  if (!activity) throw new Error('活动不存在或已被删除')

  const status = resolveStatus(activity)
  if (status === 'pending') throw new Error('活动正在审核中，暂不可报名')
  if (status === 'rejected') throw new Error('活动未通过审核，无法报名')
  if (status === 'ongoing') throw new Error('活动已开始，报名通道已关闭')
  if (status === 'ended') throw new Error('活动已结束，无法报名')

  const duplicated = db.enrolls.some((e) => e.activityId === activityId && e.userId === userId)
  if (duplicated) throw new Error('你已报名该活动，请勿重复报名')

  const enrollCount = db.enrolls.filter((e) => e.activityId === activityId).length
  if (enrollCount >= activity.capacity) throw new Error(`报名已满（${activity.capacity} 人）`)

  const record = {
    id: `e_${activityId}_${userId}`,
    activityId,
    userId,
    time: new Date().toISOString(),
  }
  db.enrolls.push(record)
  writeDb(db)

  return { ok: true, record, enrollCount: enrollCount + 1, seatsLeft: activity.capacity - enrollCount - 1 }
}

/** 取消报名（对应后端 DELETE /api/activities/:id/enroll） */
export async function cancelEnroll(activityId, userId) {
  await delay(220)
  const db = readDb()
  const activity = db.activities.find((a) => a.id === activityId)
  if (!activity) throw new Error('活动不存在或已被删除')
  if (resolveStatus(activity) !== 'enrolling') throw new Error('活动已开始，无法取消报名')

  const index = db.enrolls.findIndex((e) => e.activityId === activityId && e.userId === userId)
  if (index < 0) throw new Error('你还没有报名该活动')

  db.enrolls.splice(index, 1)
  writeDb(db)
  return { ok: true }
}

/**
 * 报名名单（对应后端 GET /api/activities/:id/enrolls，社团视角 E7）
 */
export async function listActivityEnrolls(activityId) {
  await delay(220)
  const db = readDb()
  return db.enrolls
    .filter((e) => e.activityId === activityId)
    .sort((a, b) => new Date(a.time) - new Date(b.time))
    .map((e, index) => {
      const user = db.users.find((u) => u.id === e.userId)
      return {
        id: e.id,
        index: index + 1,
        name: user?.name || '未知用户',
        studentNo: user?.studentNo || '—',
        dept: user?.dept || '—',
        time: e.time,
      }
    })
}

/** 我的报名记录 */
export async function myEnrolls(userId) {
  await delay(220)
  const db = readDb()
  return db.enrolls
    .filter((e) => e.userId === userId)
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .map((e) => {
      const activity = db.activities.find((a) => a.id === e.activityId)
      return activity
        ? { enrollId: e.id, enrollTime: e.time, activity: decorateActivity(activity, db) }
        : null
    })
    .filter(Boolean)
}

/**
 * 发布活动（对应后端 POST /api/activities）
 * 社团管理员提交后进入「待审核」，由系统管理员放行。
 */
export async function createActivity(payload, currentUser) {
  await delay(320)
  if (!currentUser || currentUser.role !== 'club') throw new Error('只有社团管理员可以发布活动')

  const db = readDb()
  const clubId = currentUser.club?.id
  const club = db.clubs.find((c) => c.id === clubId)
  if (!club) throw new Error('当前账号未绑定社团，无法发布活动')

  const title = String(payload.title || '').trim()
  if (title.length < 2) throw new Error('请填写活动名称（至少 2 个字）')
  if (title.length > 40) throw new Error('活动名称不超过 40 个字')

  const startAt = new Date(payload.date).getTime()
  if (Number.isNaN(startAt)) throw new Error('请选择活动开始时间')
  if (startAt < Date.now() + 30 * 60 * 1000) throw new Error('活动开始时间需晚于当前时间 30 分钟')

  const place = String(payload.place || '').trim()
  if (!place) throw new Error('请填写活动地点')

  const capacity = Number(payload.capacity)
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
    throw new Error('报名名额需为 1 - 500 之间的整数')
  }

  const activity = {
    id: `a_${Date.now().toString(36)}`,
    clubId,
    title,
    date: new Date(startAt).toISOString(),
    place,
    capacity,
    status: 'pending',
    desc: String(payload.desc || '').trim(),
    createdAt: new Date().toISOString(),
    auditRemark: '',
    auditBy: '',
    auditAt: '',
  }

  db.activities.unshift(activity)
  writeDb(db)
  return decorateActivity(activity, db)
}

/**
 * 审核活动（对应后端 PUT /api/activities/:id/status，E6）
 * @param {string} nextStatus 'enrolling'（通过）| 'rejected'（驳回）
 */
export async function updateActivityStatus(activityId, nextStatus, options = {}) {
  await delay(260)
  const db = readDb()
  const activity = db.activities.find((a) => a.id === activityId)
  if (!activity) throw new Error('活动不存在或已被删除')
  if (!['enrolling', 'rejected'].includes(nextStatus)) throw new Error('不支持的审核状态')
  if (!['pending', 'rejected'].includes(activity.status)) {
    throw new Error('该活动已审核通过，不能重复审核')
  }
  if (nextStatus === 'rejected' && !String(options.remark || '').trim()) {
    throw new Error('驳回需要填写理由')
  }

  activity.status = nextStatus
  activity.auditRemark = nextStatus === 'rejected' ? String(options.remark).trim() : ''
  activity.auditBy = options.operatorName || '系统管理员'
  activity.auditAt = new Date().toISOString()

  writeDb(db)
  return decorateActivity(activity, db)
}
