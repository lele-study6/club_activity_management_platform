/**
 * 轻量全局消息提示（toast）
 * -----------------------------------------------------------
 * 接口层统一在这里吐错误文案，页面只要订阅一次就能弹出提示。
 * 如果项目已经装了 Element Plus，可以把 show() 内部换成 ElMessage，
 * 业务代码和 request.js 都不用改（只改这一个文件）。
 */
const listeners = new Set()
let seq = 0

export function subscribeToast(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function show(type, message, duration = 2600) {
  const item = { id: (seq += 1), type, message, duration }
  listeners.forEach((fn) => {
    try {
      fn(item)
    } catch (e) {
      console.error('[toast] 订阅回调出错', e)
    }
  })
  return item
}

export const toast = {
  success: (msg, duration) => show('success', msg, duration),
  error: (msg, duration) => show('error', msg, duration),
  info: (msg, duration) => show('info', msg, duration),
  warning: (msg, duration) => show('warning', msg, duration)
}
