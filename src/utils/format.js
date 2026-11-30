/** 通用格式化工具（组长锁定） */

/** 日期时间格式化：YYYY-MM-DD HH:mm */
export function formatDateTime(date, pattern = 'YYYY-MM-DD HH:mm') {
  const d = date ? new Date(date) : new Date()
  if (Number.isNaN(d.getTime())) return '-'
  const pad = (n) => String(n).padStart(2, '0')
  const map = {
    YYYY: d.getFullYear(),
    MM: pad(d.getMonth() + 1),
    DD: pad(d.getDate()),
    HH: pad(d.getHours()),
    mm: pad(d.getMinutes())
  }
  return pattern.replace(/YYYY|MM|DD|HH|mm/g, (k) => map[k])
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
