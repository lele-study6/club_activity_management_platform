/** 通用格式化工具（合并移动端与 PC 端两侧实现） */

const WEEK_LABEL = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const DAY = 24 * 60 * 60 * 1000

function pad2(n) {
  return String(n).padStart(2, '0')
}

function toDate(value) {
  return value instanceof Date ? value : new Date(value)
}

function startOfDay(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function formatDate(value) {
  const d = toDate(value)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function formatTime(value) {
  const d = toDate(value)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

/**
 * 日期时间格式化：YYYY-MM-DD HH:mm
 * 支持自定义 pattern，例如 formatDateTime(new Date(), 'YYYY年MM月DD日')
 */
export function formatDateTime(date, pattern = 'YYYY-MM-DD HH:mm') {
  const d = date ? toDate(date) : new Date()
  if (Number.isNaN(d.getTime())) return '-'
  const map = {
    YYYY: d.getFullYear(),
    MM: pad2(d.getMonth() + 1),
    DD: pad2(d.getDate()),
    HH: pad2(d.getHours()),
    mm: pad2(d.getMinutes()),
  }
  return pattern.replace(/YYYY|MM|DD|HH|mm/g, (k) => map[k])
}

/** 今天 / 明天 / 后天 / 周三 / 11月20日 */
export function dayLabel(value, now = new Date()) {
  const d = toDate(value)
  const diff = Math.round((startOfDay(d) - startOfDay(now)) / DAY)
  if (diff === 0) return '今天'
  if (diff === 1) return '明天'
  if (diff === 2) return '后天'
  if (diff === -1) return '昨天'
  if (diff > 2 && diff < 7) return WEEK_LABEL[d.getDay()]
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

/** 例：11月15日 周六 19:00 - 21:00 */
export function formatRange(value, durationHours = 2) {
  const start = toDate(value)
  const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000)
  return `${start.getMonth() + 1}月${start.getDate()}日 ${WEEK_LABEL[start.getDay()]} ${formatTime(start)} - ${formatTime(end)}`
}

/**
 * 活动时间统一展示：接口把日期和时刻拆成 date + startTime / endTime，
 * 优先拼「11月15日 周六 19:00-21:00」；没有 startTime 时退回按 date 解析。
 * 与状态词表（enrolling / ongoing / finished）无关，只做时间格式化。
 */
export function formatActivityTime(value, startTime = '', endTime = '') {
  const day = dayLabel(value)
  if (startTime) return `${day} ${startTime}${endTime ? `-${endTime}` : ''}`
  return `${day} ${formatTime(value)}`
}

/** 相对时间：刚刚 / 5 分钟前 / 2 天前 */
export function timeAgo(value, now = Date.now()) {
  const ts = toDate(value).getTime()
  const diff = Math.max(now - ts, 0)
  if (diff < 60 * 1000) return '刚刚'
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60 / 1000)} 分钟前`
  if (diff < DAY) return `${Math.floor(diff / (60 * 60 * 1000))} 小时前`
  if (diff < 30 * DAY) return `${Math.floor(diff / DAY)} 天前`
  return formatDate(value)
}

/** 日期选择器的 5 列字符串数组：年/月/日/时/分 */
export function dateToPickerValue(date) {
  const d = toDate(date)
  return [
    String(d.getFullYear()),
    pad2(d.getMonth() + 1),
    pad2(d.getDate()),
    pad2(d.getHours()),
    pad2(d.getMinutes()),
  ]
}

export function pickerValueToDate(values) {
  const [y, mo, d, h, mi] = values.map((v) => String(v))
  return new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), 0, 0)
}

/** 前端导出 CSV（带 BOM，Excel 打开不乱码） */
export function downloadCsv(filename, rows) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const text = `\uFEFF${rows.map((row) => row.map(escape).join(',')).join('\r\n')}`
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** 问候语按小时返回 */
export function greetingByHour(date = new Date()) {
  const h = date.getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}

export { pad2 }
