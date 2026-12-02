/**
 * 移动端视图模型层（只做字段整形，不再翻译状态词）
 *
 * 状态词表已经由接口与数据组统一：activity.status 只会有
 * pending / rejected / enrolling / ongoing / finished 五个值，
 * 旧数据的 signup、ended 由 utils/constants.js 的 normalizeStatus 兜底。
 * 所以这里**删掉了原来自己维护的 STATUS_IN / STATUS_OUT 映射**，
 * 不再出现“同一套状态两种词”的隐患。
 *
 * 仍然保留这一层的原因：接口返回的是扁平字段（clubName / enrolledCount /
 * remain / date + startTime），而移动端页面与公共卡片按 club{name, short} /
 * enrollCount / seatsLeft / date 组合 / enrolled 这套视图模型渲染。
 * 页面开发 A 的 Dashboard.vue 也还在用本文件的 activitySummary，
 * 等 PC 端页面同样迁到 '@/api' 直连后，本文件可整体删除。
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
import { normalizeStatus } from '@/utils/constants'

/** 接口扁平字段 → 移动端视图模型 */
function normalize(activity, myEnroll) {
  if (!activity) return null
  const enrollCount = activity.enrolledCount ?? 0
  return {
    ...activity,
    club: {
      name: activity.clubName || '校园社团',
      short: (activity.clubName || '社团').slice(0, 2),
    },
    status: normalizeStatus(activity.status),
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
    // 历史数据里 activityId 可能是字符串，统一按数字建索引，避免已报名状态丢失
    return Object.fromEntries((list || []).map((e) => [Number(e.activityId), e]))
  } catch {
    return {}
  }
}

/** 待审核 / 已驳回的活动不对学生与社团预览 */
const isPassed = (activity) =>
  !['pending', 'rejected'].includes(normalizeStatus(activity.status))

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
  const params = {}
  if (status && status !== 'all') params.status = normalizeStatus(status)
  if (keyword) params.keyword = keyword

  let raw = (await apiGetActivities(params)) || []
  // onlyPassed：只保留已过审的活动（管理员预览全量时传 false）
  if (onlyPassed) raw = raw.filter(isPassed)

  const enrolls = await myEnrollMap()
  const all = raw.map((a) => normalize(a, enrolls[a.id]))

  const start = (page - 1) * pageSize
  const list = all.slice(start, start + pageSize)
  return { list, hasMore: start + list.length < all.length, total: all.length }
}

/** 列表页顶部三个数字（键名保持不变，Dashboard 也在用） */
export async function activitySummary({ onlyPassed = true } = {}) {
  let raw = (await apiGetActivities({ status: 'all' })) || []
  if (onlyPassed) raw = raw.filter(isPassed)
  const counts = raw.reduce(
    (acc, a) => {
      const status = normalizeStatus(a.status)
      if (status === 'enrolling') acc.enrolling += 1
      if (status === 'ongoing') acc.ongoing += 1
      return acc
    },
    { enrolling: 0, ongoing: 0 },
  )
  return { total: raw.length, ...counts }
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
  const record = list.find((e) => Number(e.activityId) === Number(activityId))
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
