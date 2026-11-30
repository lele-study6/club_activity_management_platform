import request from './request'

export const loginApi = (data) => request.post('/api/login', data)
export const getMe = () => request.get('/api/me')

export const getActivities = (params) => request.get('/api/activities', { params })
export const getActivity = (id) => request.get(`/api/activities/${id}`)
export const createActivity = (data) => request.post('/api/activities', data)
export const updateActivity = (id, data) => request.put(`/api/activities/${id}`, data)
export const deleteActivity = (id) => request.delete(`/api/activities/${id}`)

export const enroll = (activityId) => request.post('/api/enrolls', { activityId })
export const getMyEnrolls = () => request.get('/api/enrolls/my')
export const getActivityEnrolls = (activityId) =>
  request.get('/api/enrolls', { params: { activityId } })
export const cancelEnroll = (id) => request.delete(`/api/enrolls/${id}`)

export const getClubs = () => request.get('/api/clubs')
export const getMyClubs = () => request.get('/api/clubs/my')
