/** 活动默认时长（2 小时），用于推导「进行中 / 已结束」 */
export const ACTIVITY_DURATION = 2 * 60 * 60 * 1000

/**
 * 活动状态说明：
 * - pending   待审核（社团已提交，等待系统管理员）
 * - enrolling 报名中（审核通过且未到开始时间）
 * - ongoing   进行中（已到开始时间、未结束）
 * - ended     已结束
 * - rejected  已驳回
 * 持久化字段只有 pending / enrolling / rejected 三种「审核结果」，
 * enrolling 之后的 enrolling / ongoing / ended 由活动时间实时推导。
 */
export const STATUS_META = {
  pending: { label: '待审核', type: 'warning' },
  enrolling: { label: '报名中', type: 'success' },
  ongoing: { label: '进行中', type: 'primary' },
  ended: { label: '已结束', type: 'default' },
  rejected: { label: '已驳回', type: 'danger' },
}

export function statusMeta(status) {
  return STATUS_META[status] || { label: status || '未知', type: 'default' }
}

export function resolveStatus(activity, now = Date.now()) {
  if (!activity) return 'ended'
  if (activity.status === 'pending' || activity.status === 'rejected') return activity.status
  const start = new Date(activity.date).getTime()
  if (Number.isNaN(start)) return activity.status
  if (now < start) return 'enrolling'
  if (now < start + ACTIVITY_DURATION) return 'ongoing'
  return 'ended'
}

export function isAuditPassed(status) {
  return ['enrolling', 'ongoing', 'ended'].includes(status)
}

/** 报名可行性判断，返回 { ok, reason }，UI 与接口共用同一套规则 */
export function canEnroll(activity, now = Date.now()) {
  if (!activity) return { ok: false, reason: '活动不存在' }
  const status = resolveStatus(activity, now)
  if (status === 'pending') return { ok: false, reason: '审核中，暂不可报名' }
  if (status === 'rejected') return { ok: false, reason: '活动未通过审核' }
  if (status === 'ongoing') return { ok: false, reason: '活动已开始，报名截止' }
  if (status === 'ended') return { ok: false, reason: '活动已结束' }
  if (activity.enrollCount >= activity.capacity) return { ok: false, reason: '名额已满' }
  return { ok: true, reason: '' }
}
