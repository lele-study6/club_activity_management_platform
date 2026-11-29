import service, { getPage, fail, nowText } from '../request.js'

export function getActivities({ page = 1, pageSize = 10, status, clubId, keyword } = {}) {
  const params = {
    _page: page,
    _limit: pageSize,
    _sort: 'date',
    _order: 'desc',
    _expand: 'club',
    _embed: 'enrolls',
  }
  if (status && status !== 'all') params.status = status
  if (clubId) params.clubId = Number(clubId)
  if (keyword) params.q = String(keyword).trim()
  return getPage('/activities', params)
}

export function getActivityDetail(id) {
  return service.get(`/activities/${id}`, {
    params: { _expand: 'club', _embed: 'enrolls' },
  })
}

export async function createActivity(form, user) {
  if (!form.title || !form.title.trim()) return fail('请填写活动标题')
  if (!form.date) return fail('请选择活动日期')
  if (!form.place || !form.place.trim()) return fail('请填写活动地点')
  if (!Number(form.capacity)) return fail('请填写有效的人数上限')

  const payload = {
    clubId: user.role === 'club' ? user.clubId : Number(form.clubId),
    title: form.title.trim(),
    date: form.date,
    startTime: form.startTime || '',
    endTime: form.endTime || '',
    place: form.place.trim(),
    capacity: Number(form.capacity),
    status: 'pending',
    description: form.description || '',
    createTime: nowText(),
  }
  return service.post('/activities', payload)
}

export function updateActivity(id, patch) {
  return service.patch(`/activities/${id}`, patch)
}

export function auditActivity(id, action, reason = '') {
  if (action === 'approve') {
    return service.patch(`/activities/${id}`, { status: 'signup' })
  }
  if (action === 'reject') {
    if (!reason.trim()) return fail('驳回必须填写原因')
    return service.patch(`/activities/${id}`, { status: 'rejected', rejectReason: reason.trim() })
  }
  return fail('未知的审核操作')
}

export async function removeActivity(id) {
  const enrolls = await service.get('/enrolls', { params: { activityId: Number(id) } })
  await Promise.all(enrolls.map((e) => service.delete(`/enrolls/${e.id}`)))
  return service.delete(`/activities/${id}`)
}
