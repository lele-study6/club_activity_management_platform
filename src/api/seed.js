const HOUR = 60 * 60 * 1000

/** 相对今天某天、某个时刻的时间（ISO 字符串） */
function at(dayOffset, hour, minute = 0) {
  const d = new Date()
  d.setDate(d.getDate() + dayOffset)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/** 相对当前时间的分钟偏移 */
function minutesFromNow(minutes) {
  return new Date(Date.now() + minutes * 60 * 1000).toISOString()
}

/** 相对当前时间往前若干天 */
function daysAgo(days, hour = 14) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

function enroll(activityId, userId, enrolledAt) {
  return {
    id: `e_${activityId}_${userId}`,
    activityId,
    userId,
    time: enrolledAt || new Date(Date.now() - Math.floor(Math.random() * 40 + 1) * HOUR).toISOString(),
  }
}

/**
 * 种子数据：4 个社团、13 个账号、12 场活动、若干报名记录。
 * 活动时间围绕「当前时刻」生成，所以任何时候打开都能看到
 * 报名中 / 进行中 / 已结束 三种状态。
 */
export function createSeed() {
  const users = [
    {
      id: 'u1',
      username: '2023001',
      password: '123456',
      name: '李一诺',
      role: 'student',
      studentNo: '2023001',
      dept: '文学院 · 汉语言文学',
    },
    {
      id: 'u2',
      username: '2023002',
      password: '123456',
      name: '王一宸',
      role: 'student',
      studentNo: '2023002',
      dept: '计算机学院 · 软件工程',
    },
    {
      id: 'u3',
      username: 'club01',
      password: '123456',
      name: '陈见山',
      role: 'club',
      studentNo: '2021043',
      dept: '新闻传播学院',
      clubId: 'c1',
    },
    {
      id: 'u4',
      username: 'club02',
      password: '123456',
      name: '林知夏',
      role: 'club',
      studentNo: '2021077',
      dept: '公共管理学院',
      clubId: 'c2',
    },
    {
      id: 'u5',
      username: 'club03',
      password: '123456',
      name: '苏晚',
      role: 'club',
      studentNo: '2021102',
      dept: '艺术学院 · 音乐学',
      clubId: 'c3',
    },
    {
      id: 'u6',
      username: 'admin',
      password: '123456',
      name: '张景明',
      role: 'admin',
      studentNo: '—',
      dept: '校团委 · 社团管理部',
    },
    {
      id: 'u13',
      username: 'club04',
      password: '123456',
      name: '郑野',
      role: 'club',
      studentNo: '2020810',
      dept: '体育学院',
      clubId: 'c4',
    },
    {
      id: 'u7',
      username: '2023007',
      password: '123456',
      name: '赵一鸣',
      role: 'student',
      studentNo: '2023007',
      dept: '机械工程学院',
    },
    {
      id: 'u8',
      username: '2023008',
      password: '123456',
      name: '陈子衿',
      role: 'student',
      studentNo: '2023008',
      dept: '外国语学院 · 英语',
    },
    {
      id: 'u9',
      username: '2023009',
      password: '123456',
      name: '何书宁',
      role: 'student',
      studentNo: '2023009',
      dept: '数学学院',
    },
    {
      id: 'u10',
      username: '2023010',
      password: '123456',
      name: '许戈',
      role: 'student',
      studentNo: '2023010',
      dept: '建筑与城市规划学院',
    },
    {
      id: 'u11',
      username: '2023011',
      password: '123456',
      name: '沈屿',
      role: 'student',
      studentNo: '2023011',
      dept: '化学化工学院',
    },
    {
      id: 'u12',
      username: '2023012',
      password: '123456',
      name: '唐糖',
      role: 'student',
      studentNo: '2023012',
      dept: '新闻传播学院 · 广播电视学',
    },
  ]

  const clubs = [
    {
      id: 'c1',
      name: '山野摄影社',
      short: '山野',
      since: '2019',
      presidentId: 'u3',
      memberIds: ['u3', 'u1', 'u2', 'u12'],
      desc: '用镜头记录校园与山野的四季。每周一次外拍，每月一次作品评析，欢迎零基础同学借机入门。',
    },
    {
      id: 'c2',
      name: '青年志愿者协会',
      short: '青协',
      since: '2015',
      presidentId: 'u4',
      memberIds: ['u4', 'u1', 'u8', 'u9'],
      desc: '校园公益、社区服务与大型赛会志愿者的招募与培训平台，年度志愿时长可计入第二课堂。',
    },
    {
      id: 'c3',
      name: '星海合唱团',
      short: '星海',
      since: '2017',
      presidentId: 'u5',
      memberIds: ['u5', 'u2', 'u12'],
      desc: '混声合唱与校园音乐会，每周三、周日排练，声部齐备，也欢迎零基础同学加入。',
    },
    {
      id: 'c4',
      name: '篮球联盟',
      short: '篮联',
      since: '2013',
      presidentId: 'u13',
      memberIds: ['u13', 'u2', 'u10'],
      desc: '院系联赛、周末夜场与新生训练营，负责校内篮球赛事的组织与裁判培训。',
    },
  ]

  const activities = [
    {
      id: 'a1',
      clubId: 'c1',
      title: '秋日校园人像摄影工作坊',
      date: at(2, 19, 0),
      place: '东区图书馆前广场',
      capacity: 30,
      status: 'enrolling',
      desc:
        '从自然光判断、构图取景到成片调色，一次课讲清人像摄影的完整流程。\n现场提供 3 台样机与补光设备，建议自带相机或手机。\n集合点：东区图书馆台阶处，19:00 准时开始。',
      createdAt: daysAgo(6),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(5),
    },
    {
      id: 'a2',
      clubId: 'c1',
      title: '山野夜拍：城市星空与长曝光',
      date: at(5, 20, 30),
      place: '南门集合 · 前往龙泉山观景台',
      capacity: 20,
      status: 'enrolling',
      desc:
        '带上三脚架，一起拍城市夜色与星轨。社团提供两台赤道仪与快门线。\n山顶温差大，请穿厚外套；返程预计 23:30 到校。',
      createdAt: daysAgo(4),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(3),
    },
    {
      id: 'a3',
      clubId: 'c1',
      title: '摄影作品月度评析会',
      date: minutesFromNow(-25),
      place: '艺术楼 A203 影像教室',
      capacity: 40,
      status: 'enrolling',
      desc: '带上你这个月最满意的三张照片，现场投屏、互相点评，社长做逐张拆解。',
      createdAt: daysAgo(9),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(8),
    },
    {
      id: 'a4',
      clubId: 'c1',
      title: '初夏胶片冲洗体验',
      date: daysAgo(8, 14),
      place: '艺术楼暗房 B1',
      capacity: 25,
      status: 'enrolling',
      desc: '黑白胶片的手工冲洗与放大，从显影到晾干全流程体验，耗材由社团提供。',
      createdAt: daysAgo(20),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(19),
    },
    {
      id: 'a5',
      clubId: 'c1',
      title: '校园角落 · 微距摄影征集',
      date: at(1, 9, 0),
      place: '线上征集 + 图书馆一层展区',
      capacity: 50,
      status: 'pending',
      desc: '征集校园里的微小细节：叶脉、锈迹、粉笔灰、雨后水洼里的倒影。入选作品将在图书馆一层展出两周。',
      createdAt: daysAgo(1),
      auditRemark: '',
      auditBy: '',
      auditAt: '',
    },
    {
      id: 'a6',
      clubId: 'c1',
      title: '摄影社年度招新宣讲',
      date: at(7, 18, 30),
      place: '大学生活动中心 报告厅',
      capacity: 80,
      status: 'rejected',
      desc: '面向全校的社团招新宣讲，介绍课程体系与器材借用规则。',
      createdAt: daysAgo(3),
      auditRemark: '与校历安排的迎新晚会场地冲突，请调整时间后重新提交。',
      auditBy: '张景明',
      auditAt: daysAgo(2),
    },
    {
      id: 'a7',
      clubId: 'c2',
      title: '图书馆图书整理志愿行',
      date: at(3, 9, 0),
      place: '图书馆二层 中文书库',
      capacity: 5,
      status: 'enrolling',
      desc: '协助馆员完成书库倒架与索书号核对，服务时长 3 小时，可计入志愿时长。\n请提前 10 分钟到二层服务台签到。',
      createdAt: daysAgo(5),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(4),
    },
    {
      id: 'a8',
      clubId: 'c2',
      title: '敬老院陪伴计划（十一月场）',
      date: at(9, 9, 30),
      place: '校外 · 青松敬老院',
      capacity: 60,
      status: 'enrolling',
      desc: '陪伴聊天、读报、教手机使用，下午有小型联欢。校车 8:30 在南门集合出发。',
      createdAt: daysAgo(7),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(6),
    },
    {
      id: 'a9',
      clubId: 'c2',
      title: '校园无偿献血宣传日',
      date: at(4, 11, 0),
      place: '中心广场',
      capacity: 100,
      status: 'pending',
      desc: '联合市中心血站开展宣传与科普，现场设咨询台、发放宣传册，需要 10 名现场志愿者。',
      createdAt: daysAgo(2),
      auditRemark: '',
      auditBy: '',
      auditAt: '',
    },
    {
      id: 'a10',
      clubId: 'c3',
      title: '星海合唱团 · 冬日音乐会',
      date: at(6, 19, 30),
      place: '大学生活动中心 音乐厅',
      capacity: 120,
      status: 'enrolling',
      desc: '混声合唱专场，曲目包含《送别》《城南旧事》选段与两首原创作品。凭报名记录入场，19:00 开始检票。',
      createdAt: daysAgo(10),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(9),
    },
    {
      id: 'a11',
      clubId: 'c4',
      title: '院系篮球联赛揭幕战',
      date: at(2, 16, 0),
      place: '西区篮球场 1 号场',
      capacity: 80,
      status: 'enrolling',
      desc: '计算机学院 vs 建筑学院揭幕战，现场设观众席与应援区，欢迎来为你的学院加油。',
      createdAt: daysAgo(4),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(3),
    },
    {
      id: 'a12',
      clubId: 'c3',
      title: '声乐基础训练营（第一期）',
      date: at(11, 18, 0),
      place: '艺术楼 B302 排练厅',
      capacity: 30,
      status: 'enrolling',
      desc: '气息、共鸣与音准的基础训练，四次课为一期。零基础可参加，需自备水杯。',
      createdAt: daysAgo(8),
      auditRemark: '',
      auditBy: '张景明',
      auditAt: daysAgo(7),
    },
  ]

  const enrolls = [
    // a7 满员（capacity 5，正好 5 人）
    enroll('a7', 'u7', daysAgo(4, 10)),
    enroll('a7', 'u8', daysAgo(4, 11)),
    enroll('a7', 'u9', daysAgo(3, 9)),
    enroll('a7', 'u10', daysAgo(3, 20)),
    enroll('a7', 'u11', daysAgo(2, 13)),
    // a1
    enroll('a1', 'u1', daysAgo(5, 9)),
    enroll('a1', 'u2', daysAgo(4, 16)),
    enroll('a1', 'u7', daysAgo(3, 21)),
    enroll('a1', 'u8', daysAgo(2, 8)),
    enroll('a1', 'u12', daysAgo(1, 19)),
    // a2
    enroll('a2', 'u2', daysAgo(3, 15)),
    enroll('a2', 'u7', daysAgo(2, 18)),
    // a3（正在进行）
    enroll('a3', 'u1', daysAgo(6, 12)),
    enroll('a3', 'u9', daysAgo(2, 10)),
    // a4（已结束）
    enroll('a4', 'u1', daysAgo(15, 10)),
    // a10
    enroll('a10', 'u2', daysAgo(6, 11)),
    enroll('a10', 'u8', daysAgo(4, 14)),
    enroll('a10', 'u12', daysAgo(3, 19)),
    // a11
    enroll('a11', 'u1', daysAgo(2, 20)),
    enroll('a11', 'u10', daysAgo(1, 9)),
    // a8
    enroll('a8', 'u12', daysAgo(2, 22)),
    // a12
    enroll('a12', 'u8', daysAgo(5, 10)),
    enroll('a12', 'u12', daysAgo(5, 21)),
  ]

  return { version: 1, users, clubs, activities, enrolls }
}
