process.env.VITE_API_BASE = 'http://127.0.0.1:3001'

const api = await import('../src/api/index.js')
let pass = 0

const ok = (cond, label) => {
  if (cond) {
    pass += 1
    console.log('PASS ' + label)
  } else {
    console.log('FAIL ' + label)
  }
}

const { token, user } = await api.login({ username: '20230001', password: '123456' })
ok(!!token && user.name === '张明', '登录返回令牌与用户')
ok(!('password' in user), '返回用户已剔除密码')

const page1 = await api.getActivities({ page: 1, pageSize: 4 })
ok(page1.total === 9 && page1.list.length === 4, '分页 total=9 且本页 4 条')
ok(page1.list[0].club.name === '话剧社', '列表 expand 出社团')
ok(Array.isArray(page1.list[0].enrolls), '列表 embed 出报名数')


const detail = await api.getActivityDetail(1)
ok(detail.title === '编程马拉松' && detail.enrolls.length === 3, '详情返回活动与报名')

const rec = await api.enrollActivity(5, user)
ok(rec.id > 0 && rec.activityId === 5, '报名 a5 成功')

try {
  await api.enrollActivity(5, user)
  console.log('FAIL 重复报名未被拦截')
} catch (e) {
  pass += 1
  console.log('PASS 重复报名被拦截：' + e.message)
}

const mine = await api.getMyEnrolls(user.id)
ok(mine.total >= 1 && !!mine.list[0].activity, '我的报名带活动对象')

await api.cancelEnroll(rec.id)
const after = await api.getActivityDetail(5)
ok(after.enrolls.length === 3, '取消后人数回到 3')

console.log('\n合计通过 ' + pass + ' 项')
