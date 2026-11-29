import service, { getPage, fail, nowText } from '../request.js'

const safeUser = (u) => {
  if (!u) return null
  const { password, ...rest } = u
  return rest
}

export async function enrollActivity(activityId, user) {
  const act = await service.get(`/activities/${activityId}`, {
    params: { _embed: 'enrolls' },
  })

  if (act.status !== 'signup') return fail('该活动当前不在报名中')

  const list = act.enrolls || []
  if (list.some((e) => e.userId === user.id)) return fail('您已报名该活动，请勿重复报名')
  if (list.length >= act.capacity) return fail('报名人数已满，下次早点来哦')

  return service.post('/enrolls', {
    activityId: Number(activityId),
    userId: user.id,
    time: nowText(),
  })
}

export function cancelEnroll(enrollId) {
  return service.delete(`/enrolls/${enrollId}`)
}

export function getMyEnrolls(userId, page = 1, pageSize = 10) {
  return getPage('/enrolls', {
    _page: page,
    _limit: pageSize,
    _sort: 'time',
    _order: 'desc',
    userId: Number(userId),
    _expand: 'activity',
  })
}

export async function getEnrollList(activityId, page = 1, pageSize = 10) {
  const res = await getPage('/enrolls', {
    _page: page,
    _limit: pageSize,
    _sort: 'time',
    activityId: Number(activityId),
    _expand: 'user',
  })
  return { ...res, list: res.list.map((e) => ({ ...e, user: safeUser(e.user) })) }
}
