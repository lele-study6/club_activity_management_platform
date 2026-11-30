/** 报名 / 取消 / 名单（页面开发 B / 接口与数据组对接，占位） */
export function enrollActivity(activityId) {
  return Promise.resolve({ activityId })
}
export function cancelEnroll(enrollId) {
  return Promise.resolve({ enrollId })
}
export function listEnrolls(activityId) {
  return Promise.resolve([])
}
