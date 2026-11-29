process.env.VITE_API_BASE = 'http://127.0.0.1:3001'

const api = await import('../src/api/index.js')

let pass = 0
let fail = 0

function ok(cond, label) {
  if (cond) {
    pass += 1
    console.log('  PASS  ' + label)
  } else {
    fail += 1
    console.log('  FAIL  ' + label)
  }
}

async function rejects(fn, keyword, label) {
  try {
    await fn()
    ok(false, label + '｜未被拦截')
  } catch (e) {
    ok(String(e.message).includes(keyword), label + '｜' + e.message)
  }
}

const countEnrolls = async () => (await api.getPage('/enrolls', { _page: 1, _limit: 1 })).total
const detail5 = () => api.getActivityDetail(5)

const { user } = await api.login({ username: '20230001', password: '123456' })

console.log('\n[1] 基线口径')
ok((await countEnrolls()) === 21, '基线：报名总数 = 21')
ok((await detail5()).enrolls.length === 3, '基线：a5 报名数 = 3')
ok((await detail5()).capacity === 25, '基线：a5 容量 = 25')

console.log('\n[2] 不可报名的四种状态')
await rejects(() => api.enrollActivity(2, user), '该活动当前不在报名中', '待审核 a2 被拒绝')
await rejects(() => api.enrollActivity(9, user), '该活动当前不在报名中', '已驳回 a9 被拒绝')
await rejects(() => api.enrollActivity(3, user), '该活动当前不在报名中', '已结束 a3 被拒绝')
await rejects(() => api.enrollActivity(4, user), '该活动当前不在报名中', '进行中 a4 被拒绝')

console.log('\n[3] 正常报名')
const rec = await api.enrollActivity(5, user)
ok(rec.id > 0 && rec.activityId === 5, '报名 a5 成功，记录 id=' + rec.id)
ok((await detail5()).enrolls.length === 4, '报名后 a5 人数 = 4')
ok(rec.userId === user.id, '记录 userId 正确')
ok(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(rec.time), '记录时间格式正确「' + rec.time + '」')

console.log('\n[4] 重复拦截')
await rejects(() => api.enrollActivity(5, user), '您已报名该活动', '同一人重复报名被拦截')
ok((await detail5()).enrolls.length === 4, '重复被拦后人数仍为 4')

console.log('\n[5] 名单与我的报名')
const list = await api.getEnrollList(5, 1, 30)
ok(list.total === 4, '名单 a5 共 4 人')
ok(list.list.some((e) => e.user && e.user.name === '张明'), '名单里有张明')
ok(list.list.every((e) => e.user && !('password' in e.user)), '名单用户对象无 password')

const mine = await api.getMyEnrolls(user.id, 1, 30)
ok(mine.list.some((e) => e.activityId === 5 && e.activity), '我的报名含 a5 且带活动对象')

console.log('\n[6] 取消与回滚')
await api.cancelEnroll(rec.id)
ok((await detail5()).enrolls.length === 3, '取消后 a5 回到 3')

const mine2 = await api.getMyEnrolls(user.id, 1, 30)
ok(!mine2.list.some((e) => e.activityId === 5), '我的报名里不再有 a5')

console.log('\n[7] 发布与审核闭环')
const { user: clubUser } = await api.login({ username: 'clublij', password: '123456' })
const created = await api.createActivity(
  {
    title: '联调测试活动',
    date: '2026-12-31',
    startTime: '14:00',
    endTime: '16:00',
    place: '教学楼 B101',
    capacity: 10,
    description: '自动化生成的临时活动',
  },
  clubUser
)

ok(created.status === 'pending', '发布活动默认待审核，id=' + created.id)
await rejects(() => api.enrollActivity(created.id, user), '该活动当前不在报名中', '待审核状态不可报名')

const approved = await api.auditActivity(created.id, 'approve')
ok(approved.status === 'signup', '审核通过后变为 signup')

const tmp = await api.enrollActivity(created.id, user)
ok(tmp.id > 0, '审核通过后可报名')
await api.cancelEnroll(tmp.id)
await api.removeActivity(created.id)

console.log('\n[8] 收尾核对')
ok((await countEnrolls()) === 21, '收尾：报名总数回到 21')
ok((await api.getActivities({ page: 1, pageSize: 1 })).total === 9, '收尾：活动总数回到 9')

console.log('\n结果：通过 ' + pass + ' 项，失败 ' + fail + ' 项')
process.exit(fail === 0 ? 0 : 1)
