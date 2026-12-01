import { MOCK_USERS } from './demoData'
import { normalizeStatus } from '@/utils/constants'

const STORAGE_KEY = 'campus-club-db-v1'

const pad = (n) => String(n).padStart(2, '0')
const fmtDate = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return fmtDate(d)
}
const nowStr = () => {
  const d = new Date()
  return `${fmtDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 内置演示用户映射到组内数据层所需字段（账号密码以 demoData.js 为唯一权威来源） */
function seedUsers() {
  return MOCK_USERS.map((u) => ({
    id: u.id,
    username: u.username,
    password: u.password,
    name: u.name,
    role: u.role,
    avatar: u.avatar,
    college: u.college,
    major: u.major,
    phone: u.phone,
    email: u.email,
    bio: u.bio,
    studentNo: u.studentNo || '',
    clubId: u.role === 'club' ? 1 : undefined,
    clubIds: u.role === 'student' ? [1, 3] : [],
  }))
}

function createSeed() {
  return {
    users: seedUsers(),
    clubs: [
      { id: 1, name: '计算机协会', description: '热爱技术，一起成长', logo: '', memberCount: 128 },
      { id: 2, name: '篮球社', description: '无兄弟，不篮球', logo: '', memberCount: 86 },
      { id: 3, name: '青年志愿者协会', description: '奉献爱心，服务校园', logo: '', memberCount: 210 },
    ],
    activities: [
      {
        id: 1, clubId: 1, title: '前端技术分享会：Vue3 生态实战',
        publisher: 'club', college: '计算机学院',
        date: addDays(3), startTime: '19:00', endTime: '21:00',
        place: '图书馆报告厅', capacity: 100, status: 'enrolling',
        description: '邀请到资深前端工程师分享 Vue3 + Vite 工程化实践，现场有答疑与抽奖环节，欢迎各年级同学参加。',
        createTime: nowStr(),
      },
      {
        id: 2, clubId: 1, title: '算法训练营（第 3 期）',
        publisher: 'club', college: '计算机学院',
        date: addDays(0), startTime: '14:00', endTime: '17:00',
        place: '实验楼 A301', capacity: 30, status: 'ongoing',
        description: '面向程序设计竞赛的集中训练，包含动态规划、图论两大专题。',
        createTime: nowStr(),
      },
      {
        id: 3, clubId: 2, title: '春季篮球联赛（决赛）',
        publisher: 'club-basketball', college: '体育学院',
        date: addDays(-5), startTime: '16:00', endTime: '18:00',
        place: '东区篮球场', capacity: 60, status: 'finished',
        description: '计算机协会 vs 篮球社，决赛巅峰对决，欢迎围观加油。',
        createTime: nowStr(),
      },
      {
        id: 4, clubId: 2, title: '周末篮球友谊赛',
        publisher: 'club-basketball', college: '体育学院',
        date: addDays(7), startTime: '09:00', endTime: '11:00',
        place: '西区篮球场', capacity: 20, status: 'enrolling',
        description: '轻松友好的周末约球，零基础也欢迎。',
        createTime: nowStr(),
      },
      {
        id: 5, clubId: 1, title: '校园黑客马拉松',
        publisher: 'club', college: '计算机学院',
        date: addDays(10), startTime: '08:30', endTime: '20:00',
        place: '大学生创客空间', capacity: 50, status: 'pending',
        description: '24 小时极限开发，主题：让校园生活更智能。',
        createTime: nowStr(),
      },
      {
        id: 6, clubId: 3, title: '敬老院志愿服务日',
        publisher: 'club-volunteer', college: '医学院',
        date: addDays(5), startTime: '08:00', endTime: '12:00',
        place: '阳光敬老院', capacity: 25, status: 'pending',
        description: '陪伴老人聊天、表演节目，提供志愿服务时长证明。',
        createTime: nowStr(),
      },
    ],
    enrolls: [
      { id: 1001, activityId: 1, userId: 1, time: '2024-05-01 10:20' },
      { id: 1002, activityId: 1, userId: 3, time: '2024-05-01 11:05' },
      { id: 1003, activityId: 2, userId: 2, time: '2024-05-02 09:30' },
      { id: 1004, activityId: 3, userId: 1, time: '2024-04-20 15:12' },
    ],
    seq: { activity: 100, enroll: 2000 },
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const collegeByClub = { 1: '计算机学院', 2: '体育学院', 3: '医学院' }
      parsed.activities?.forEach((a) => {
        if (!a.publisher) a.publisher = a.clubId === 1 ? 'club' : `club-${a.clubId}`
        if (!a.college) a.college = collegeByClub[a.clubId] || ''
        if (!a.poster) a.poster = '/default-poster.svg'
        // 旧数据状态词迁移：signup → enrolling，ended → finished
        a.status = normalizeStatus(a.status)
      })
      return parsed
    }
  } catch (e) {
    /* ignore */
  }
  const seed = createSeed()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
  return seed
}

export const db = {
  data: load(),
  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
  },
  reset() {
    this.data = createSeed()
    this.save()
  },
}
