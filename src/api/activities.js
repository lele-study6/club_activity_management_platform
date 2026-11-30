/**
 * 移动端专用适配层（临时）
 *
 * 为什么需要它：组长版接口返回的是 signup/ongoing/ended 词表 + 扁平的
 * clubName / enrolledCount / remain 字段，而移动端页面沿用的是
 * enrolling 词表 + club{name} / enrollCount / seatsLeft 结构。
 * 这里只做“翻译”，不改变任何接口语义；等接口组把契约统一成一套后，
 * 本文件整体删除，三个移动端页面直接改成 import from '@/api' 即可。
 */
import {
  getActivities as apiGetActivities,
  getActivity as apiGetActivity,
  getMyEnrolls as apiGetMyEnrolls,
  getClubs as apiGetClubs,
  getMyClubs as apiGetMyClubs,
  enroll as apiEnroll,
  cancelEnroll as apiCancelEnroll,
  getActivityEnrolls as apiGetActivityEnrolls,
} from './index'

/** 移动端状态词 → 后端状态词 */
const STATUS_IN = { enrolling: 'signup' }

/** 后端状态词 → 移动端状态词 */
const STATUS_OUT = {
  signup: 'enrolling',
  ongoing: 'ongoing',
  ended: 'ended',
  pending: 'pending',
  rejected: 'rejected',
}

function normalize(activity, myEnroll) {
  if (!activity) return null
  const enrollCount = activity.enrolledCount ?? 0
  return {
    ...activity,
    club: {
      name: activity.clubName || '校园社团',
      short: (activity.clubName || '社团').slice(0, 2),
    },
    status: STATUS_OUT[activity.status] || activity.status,
    // 后端把日期和时刻拆成 date + startTime，页面按一个 datetime 用
    date: activity.startTime ? `${activity.date} ${activity.startTime}` : activity.date,
    enrollCount,
    seatsLeft: activity.remain ?? Math.max(0, activity.capacity - enrollCount),
    enrolled: Boolean(myEnroll),
    enrollTime: myEnroll?.time || '',
    desc: activity.description || '',
  }
}

/** 当前用户已报名的活动，按 activityId 建索引 */
async function myEnrollMap() {
  try {
    const list = await apiGetMyEnrolls()
    return Object.fromEntries((list || []).map((e) => [e.activityId, e]))
  } catch {
    return {}
  }
}

/**
 * 活动列表：后端一次返回全量，分页在前端切（只有 10 条种子数据，够用）
 * @returns {{ list: object[], hasMore: boolean, total: number }}
 */
export async function listActivities({
  status = 'all',
  keyword = '',
  onlyPassed = true,
  page = 1,
  pageSize = 10,
} = {}) {
  const params = { status: STATUS_IN[status] || status }
  if (keyword) params.keyword = keyword

  let raw = (await apiGetActivities(params)) || []
  // onlyPassed：只保留已过审的活动（管理员预览全量时传 false）
  if (onlyPassed) {
    raw = raw.filter((a) => !['pending', 'rejected'].includes(a.status))
  }

  const enrolls = await myEnrollMap()
  const all = raw.map((a) => normalize(a, enrolls[a.id]))

  const start = (page - 1) * pageSize
  const list = all.slice(start, start + pageSize)
  return { list, hasMore: start + list.length < all.length, total: all.length }
}

/** 列表页顶部三个数字 */
export async function activitySummary({ onlyPassed = true } = {}) {
  let raw = (await apiGetActivities({ status: 'all' })) || []
  if (onlyPassed) {
    raw = raw.filter((a) => !['pending', 'rejected'].includes(a.status))
  }
  return {
    total: raw.length,
    enrolling: raw.filter((a) => a.status === 'signup').length,
    ongoing: raw.filter((a) => a.status === 'ongoing').length,
  }
}

/** 详情：userId 参数在组长版接口里不需要，保留形参只是为了页面不用改 */
export async function getActivity(id, _userId) {
  const raw = await apiGetActivity(id)
  const enrolls = await myEnrollMap()
  return normalize(raw, enrolls[raw.id])
}

/** 报名：返回报名记录 */
export async function enroll(activityId, _userId) {
  return apiEnroll(activityId)
}

/** 取消报名：组长版按“报名记录 id”删除，这里先用活动 id 换出记录 id */
export async function cancelEnroll(activityId, _userId) {
  const list = (await apiGetMyEnrolls()) || []
  const record = list.find((e) => e.activityId === Number(activityId))
  if (!record) throw new Error('没有找到你的报名记录')
  return apiCancelEnroll(record.id)
}

/** 报名名单（社团 / 管理员查看），转发给接口组的方法保持同名 */
export function listActivityEnrolls(activityId) {
  return apiGetActivityEnrolls(activityId)
}

/** 我的报名（个人中心移动端用），把 activity 一并规整成页面认识的形状 */
export async function listMyEnrolls() {
  const list = (await apiGetMyEnrolls()) || []
  return list.map((e) => ({ ...e, activity: normalize(e.activity, e) }))
}

/** 我的社团 */
export async function listMyClubs() {
  return (await apiGetMyClubs()) || []
}

/** 全部社团（备用，个人中心暂无入口） */
export async function listClubs() {
  return (await apiGetClubs()) || []
}
