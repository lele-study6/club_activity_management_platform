/**
 * 移动端本地辅助函数（不放进组长锁定的 constants.js）
 *
 * homeOf / canEnroll 原本在团队目录树的 utils/constants.js 里，
 * 这份 main 的 constants.js 是组长锁定的最小版，只有 STATUS_MAP + statusMeta。
 * 为了不动锁定文件，先把两个小函数落在移动端自己的模块里；
 * 提交 PR 时提一句，让组长统一收进 constants.js 再删掉本文件。
 */
import { normalizeStatus } from '@/utils/constants'

/** 各角色 PC 工作台首页 */
const ROLE_HOME = {
  student: '/activities',
  club: '/publish',
  admin: '/admin/audit',
}

export function homeOf(role) {
  return ROLE_HOME[role] || '/activities'
}

/**
 * 当前用户能否报名这个活动
 * 状态词表统一后只有 enrolling / ongoing / finished（旧数据的 ended、signup 由
 * normalizeStatus 归一到权威词，页面不用各写一套判断）
 * @returns {{ ok: boolean, reason: string }}
 */
export function canEnroll(activity) {
  if (!activity) return { ok: false, reason: '活动信息加载中' }
  if (activity.demo) return { ok: false, reason: '演示活动' }
  if (activity.enrolled) return { ok: false, reason: '已报名' }
  const status = normalizeStatus(activity.status)
  if (status === 'finished') return { ok: false, reason: '活动已结束' }
  if (status !== 'enrolling') return { ok: false, reason: '当前不在报名阶段' }
  if (activity.enrollCount >= activity.capacity) return { ok: false, reason: '名额已满' }
  return { ok: true, reason: '' }
}
