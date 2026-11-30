/** 活动 CRUD + 审核（页面开发 B / 接口与数据组对接，占位） */
export function listActivities() {
  return Promise.resolve([])
}
export function getActivityDetail(id) {
  return Promise.resolve({ id })
}
export function createActivity(data) {
  return Promise.resolve(data)
}
export function auditActivity(id, status) {
  return Promise.resolve({ id, status })
}
