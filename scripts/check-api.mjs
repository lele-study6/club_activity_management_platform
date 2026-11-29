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

console.log('\n[1] 基础连通与数据量')
const clubs = await api.getClubs()
ok(clubs.length === 5, '社团列表返回 5 个')

const p1 = await api.getActivities({ page: 1, pageSize: 4 })
ok(p1.total === 9, '活动分页 total = 9')
ok(p1.list.length === 4, '活动分页 本页 = 4 条')
ok(p1.list[0].date >= p1.list[p1.list.length - 1].date, '列表按日期倒序')

console.log('\n[2] 筛选与检索')
const signup = await api.getActivities({ status: 'signup', pageSize: 30 })
ok(signup.total === 3, '筛选 status=signup 返回 3 条')

const search = await api.getActivities({ keyword: '篮球', pageSize: 30 })
ok(
  search.total >= 1 && search.list[0].title.includes('篮球'),
  '关键词检索命中「' + (search.list[0] ? search.list[0].title : '无') + '」'
)

const detail = await api.getActivityDetail(1)
ok(!!detail.club && detail.club.name === '计算机协会', '详情展开社团')
ok(detail.enrolls.length === 3, '详情报名数 = 3')

console.log('\n[3] 认证与异常')
const { token, user } = await api.login({ username: '20230001', password: '123456' })
ok(!!token && user.name === '张明', '登录成功，返回令牌与用户')
ok(!('password' in user), '返回用户已剔除 password')

await rejects(
  () => api.login({ username: '20230001', password: '000000' }),
  '账号或密码错误',
  '错误密码被拒绝'
)

try {
  await api.getActivityDetail(9999)
  ok(false, '不存在的资源｜未抛错')
} catch (e) {
  ok(e.status === 404, '不存在的资源返回 404')
}

console.log('\n结果：通过 ' + pass + ' 项，失败 ' + fail + ' 项')
process.exit(fail === 0 ? 0 : 1)
