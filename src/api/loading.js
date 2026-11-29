/**
 * 全局 loading 计数器
 * -----------------------------------------------------------
 * 用途：任何走 request.js 的请求都会自动 startLoading / endLoading，
 * 页面只需要 subscribeLoading 订阅状态、渲染一个进度条或遮罩即可。
 * 为什么用计数器而不是布尔值：并发请求时先回来的那个不能把后一个的 loading 关掉。
 * 为什么延迟 300ms 再隐藏：避免"一闪而过"的闪烁。
 */
const state = { visible: false, pending: 0 }
const listeners = new Set()

let pending = 0
let hideTimer = null

function emit() {
  state.pending = pending
  const snapshot = { ...state }
  listeners.forEach((fn) => {
    try {
      fn(snapshot)
    } catch (e) {
      // 订阅方报错不能影响请求本身
      console.error('[loading] 订阅回调出错', e)
    }
  })
}

export function startLoading() {
  pending += 1
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
  if (!state.visible) {
    state.visible = true
    emit()
  }
}

export function endLoading() {
  pending = Math.max(0, pending - 1)
  state.pending = pending
  if (pending === 0 && !hideTimer) {
    hideTimer = setTimeout(() => {
      hideTimer = null
      state.visible = false
      emit()
    }, 300)
  }
}

/** 订阅 loading 状态，返回取消订阅函数 */
export function subscribeLoading(fn) {
  listeners.add(fn)
  fn({ ...state })
  return () => listeners.delete(fn)
}

export function isLoading() {
  return state.visible
}
