// 活动状态的唯一数据源：后端字段叫法不一致时，只改这里，页面不用动

const STATUS_MAP = {
  auditing: { text: '审核中', type: 'warning', group: 'auditing' },
  pending:  { text: '待审核', type: 'warning', group: 'auditing' },
  enroll:   { text: '报名中', type: 'primary', group: 'enroll' },
  signup:   { text: '报名中', type: 'primary', group: 'enroll' },
  running:  { text: '进行中', type: 'success', group: 'running' },
  end:      { text: '已结束', type: 'default', group: 'end' },
  ended:    { text: '已结束', type: 'default', group: 'end' }
}

export function getStatusMeta(status) {
  const key = String(status ?? '').toLowerCase()
  return STATUS_MAP[key] || { text: status || '未知', type: 'default', group: 'other' }
}

export function statusGroup(status) {
  return getStatusMeta(status).group
}

export const STATUS_TABS = [
  { label: '全部',   value: 'all' },
  { label: '报名中', value: 'enroll' },
  { label: '进行中', value: 'running' },
  { label: '已结束', value: 'end' }
]

/** 支持时间戳 / "2026-11-20 19:00" / ISO 字符串 */
export function formatTime(value, withYear = false) {
  if (!value) return '待定'
  const d = new Date(String(value).replace(' ', 'T'))
  if (Number.isNaN(d.getTime())) return String(value)
  const pad = (n) => String(n).padStart(2, '0')
  const dateStr = withYear
    ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
    : `${d.getMonth() + 1}月${d.getDate()}日`
  return `${dateStr} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function getCapacity(item) {
  return Number(item?.capacity ?? 0)
}

export function getEnrolled(item) {
  return Number(item?.enrolledCount ?? item?.enrollCount ?? 0)
}

export function getRemain(item) {
  return Math.max(0, getCapacity(item) - getEnrolled(item))
}

export function getPercent(item) {
  const capacity = getCapacity(item)
  if (!capacity) return 0
  return Math.min(100, Math.round((getEnrolled(item) / capacity) * 100))
}
