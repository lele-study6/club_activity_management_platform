import request from './request'

/* ---------- 认证 ---------- */
export const loginApi = (data) => request.post('/api/login', data)
export const getMe = () => request.get('/api/me')

/* ---------- 活动 ---------- */
export const getActivities = (params) => request.get('/api/activities', { params })
export const getActivity = (id) => request.get(`/api/activities/${id}`)
export const createActivity = (data) => request.post('/api/activities', data)
export const updateActivity = (id, data) => request.put(`/api/activities/${id}`, data)
export const deleteActivity = (id) => request.delete(`/api/activities/${id}`)

/* ---------- 报名 ---------- */
export const enroll = (activityId) => request.post('/api/enrolls', { activityId })
export const getMyEnrolls = () => request.get('/api/enrolls/my')
export const getActivityEnrolls = (activityId) =>
  request.get('/api/enrolls', { params: { activityId } })
export const cancelEnroll = (id) => request.delete(`/api/enrolls/${id}`)

/* ---------- 社团 ---------- */
export const getClubs = () => request.get('/api/clubs')
export const getMyClubs = () => request.get('/api/clubs/my')