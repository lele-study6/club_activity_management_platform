import { ElMessage } from 'element-plus'

/**
 * 全局轻提示统一封装：axios 拦截器与业务代码都从这里取提示方法，
 * 避免各处直接散落 ElMessage 调用，后续换组件库只改这一处。
 */
const handlers = {
  success: ElMessage.success,
  error: ElMessage.error,
  warning: ElMessage.warning,
  info: ElMessage.info,
}

export function notify(type, message) {
  const handler = handlers[type] || handlers.info
  handler(message)
}

export const notifySuccess = (message) => notify('success', message)
export const notifyError = (message) => notify('error', message)
export const notifyWarning = (message) => notify('warning', message)
export const notifyInfo = (message) => notify('info', message)

export default notify
