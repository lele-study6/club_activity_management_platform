import request from './request'

/** 活动列表 GET /api/activities */
export const getActivityList = (params) => request.get('/activities', { params })

/** 活动详情 GET /api/activities/:id */
export const getActivityDetail = (id) => request.get(`/activities/${id}`)

/** 报名 POST /api/enrollments  body: { activityId, userId } */
export const enrollActivity = (data) => request.post('/enrollments', data)

/** 我的报名 GET /api/enrollments?userId=xxx */
export const getMyEnrollments = (userId) =>
  request.get('/enrollments', { params: { userId } })
