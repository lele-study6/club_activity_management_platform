/**
 * 认证相关接口：注册 / 登录 / 当前用户
 * 页面开发 A 对接。当前为本地 mock 实现，接口组就绪后替换为 request 调用即可。
 */
import { findUser, findByPhone, findByAccountPhone, readRegistered, updatePassword, updateRegistered, removeUser, writeRegistered, MOCK_USERS } from '@/mock/demoData'
import { db } from '@/mock/db'
import { ROLES } from '@/utils/constants'

const SMS_KEY = 'campus_sms_code'

function delay(data, ms = 400) {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms))
}

function rejectWith(message, ms = 400) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms))
}

/** 读取当前短信验证码缓存 */
function readSms() {
  try {
    const raw = sessionStorage.getItem(SMS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** 注册账号 id 起点：必须为数字并避开内置演示账号（1/2/3），数据层才能按 id 反查当前用户 */
const REG_ID_START = 700001

/** 生成下一个可用数字 id */
function nextUserId() {
  const taken = new Set(
    [...MOCK_USERS, ...readRegistered()]
      .map((u) => Number(u?.id))
      .filter((n) => Number.isFinite(n))
  )
  let id = REG_ID_START
  while (taken.has(id)) id += 1
  return id
}

/** 注册：学号/工号与手机号双重查重，按所选身份写入本地注册表 */
export function register(payload) {
  const username = payload.username.trim()
  const phone = (payload.phone || '').trim()
  if (findUser(username)) return rejectWith('该账号已存在，请直接登录')
  if (findByPhone(phone)) return rejectWith('该手机号已被注册，请更换手机号或直接登录')
  const role = ROLES[payload.role] ? payload.role : 'student'
  const avatarMap = { student: '🧑‍🎓', club: '🎯', admin: '🛡️' }
  const list = readRegistered()
  const profile = {
    id: nextUserId(),
    username,
    password: payload.password,
    name: payload.name.trim(),
    role,
    avatar: avatarMap[role] || '🧑‍🎓',
    college: payload.college,
    major: payload.major || (role === 'student' ? '学生' : '部门'),
    phone: payload.phone,
    email: payload.email || '未填写',
    bio: payload.bio || '这名新成员还没写简介~',
    registeredAt: new Date().toISOString().slice(0, 10)
  }
  list.push(profile)
  writeRegistered(list)
  return delay(profile)
}

/**
 * 用账号真实 id 生成 token：token-<账号 id>。
 * 内置演示账号 → token-1 / token-2 / token-3；
 * 注册账号 → token-700001 这类自己的 id。
 * 不再把注册用户映射到内置账号 id，避免"新注册用户被当成内置用户"。
 */
function buildToken(id) {
  return 'token-' + Number(id)
}

/** 旧版注册账号 id 形如 U123456，数据层无法解析：登录时迁移为数字 id 并写回注册表 */
function ensureNumericId(user) {
  const numeric = Number(user?.id)
  if (Number.isFinite(numeric) && numeric > 0 && String(numeric) === String(user.id)) return user
  const newId = nextUserId()
  updateRegistered(user.username, { id: newId })
  return { ...user, id: newId }
}

/**
 * 兼容桥：mock 数据层的 currentUser 只按 token 里的数字反查 db.users，
 * 注册账号登录后先把本人登记进该用户表，才能正常读取自己的活动 / 报名数据。
 * 接口组在 src/mock/index.js 的 currentUser 中支持注册账号后，本函数可整段删除。
 */
function bridgeMockUser(user) {
  try {
    if (!db || !db.data || !Array.isArray(db.data.users)) return
    const record = {
      id: Number(user.id),
      username: user.username,
      password: user.password,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      college: user.college,
      major: user.major,
      phone: user.phone,
      email: user.email,
      bio: user.bio,
      clubId: user.role === 'club' ? 1 : undefined,
      clubIds: user.role === 'student' ? [1, 3] : [],
    }
    const idx = db.data.users.findIndex((u) => Number(u.id) === record.id)
    if (idx > -1) db.data.users[idx] = { ...db.data.users[idx], ...record }
    else db.data.users.push(record)
    db.save()
  } catch {
    /* 纯前端演练环境，桥接失败不影响登录本身 */
  }
}

/** 登录：身份、账号或密码不正确均拒绝进入主界面 */
export function login(username, password, role) {
  const found = findUser(username)
  if (!found) return rejectWith('账号不存在，请先注册或核对账号')
  if (role && found.role !== role) return rejectWith('所选身份与该账号不匹配，请核对身份')
  if (found.password !== password) return rejectWith('密码错误，请重新输入')
  const account = ensureNumericId(found)
  bridgeMockUser(account)
  const { password: _pwd, ...profile } = account
  return delay({ token: buildToken(account.id), user: profile })
}

/** 校验账号与手机号是否匹配（找回密码第一步） */
export function verifyAccountPhone(username, phone) {
  const found = findByAccountPhone(username, phone)
  if (!found) return rejectWith('账号不存在，或手机号与注册时不一致')
  return delay({ username: found.username, phone: found.phone })
}

/** 发送短信验证码（演示 mock：生成 6 位数字码，缓存到 sessionStorage，并直接回显） */
export function sendSmsCode(username, phone) {
  const found = findByAccountPhone(username, phone)
  if (!found) return rejectWith('账号不存在，或手机号与注册时不一致')
  const code = String(Math.floor(100000 + Math.random() * 900000))
  sessionStorage.setItem(
    SMS_KEY,
    JSON.stringify({ username: found.username, code, expireAt: Date.now() + 5 * 60 * 1000 })
  )
  // 演示环境无短信网关，验证码直接回传给页面展示；接入后端后由短信服务下发
  return delay({ code, expireIn: 300 })
}

/** 校验验证码并重置密码 */
export function resetPassword(username, code, newPassword) {
  const name = (username || '').trim()
  const sms = readSms()
  if (!sms || sms.username !== name) return rejectWith('请先获取验证码')
  if (Date.now() > sms.expireAt) return rejectWith('验证码已过期，请重新获取')
  if (String(code).trim() !== sms.code) return rejectWith('验证码不正确，请核对后重试')

  const fromRegister = readRegistered().some((u) => (u.username || '').trim() === name)
  if (!fromRegister) return rejectWith('演示内置账号不支持重置密码，请使用注册账号操作')

  const ok = updatePassword(name, newPassword)
  sessionStorage.removeItem(SMS_KEY)
  if (!ok) return rejectWith('重置失败，请重试')
  return delay({ username: name })
}

/** 注销账号：仅注册用户可注销，内置演示账号不可注销 */
export function deleteAccount(username) {
  const name = (username || '').trim()
  const found = findUser(name)
  if (!found) return rejectWith('账号不存在')
  const fromRegister = readRegistered().some((u) => (u.username || '').trim() === name)
  if (!fromRegister) return rejectWith('内置演示账号不支持注销')
  const ok = removeUser(name)
  if (!ok) return rejectWith('注销失败，请重试')
  return delay({ username: name })
}

/** 获取当前登录用户信息（占位，后续由后端 /auth/profile 返回） */
export function fetchProfile() {
  const auth = JSON.parse(localStorage.getItem('campus_auth') || '{}')
  return delay(auth.user || null)
}

/** 聚合出口：页面与 store 统一使用 authApi.xxx 调用 */
export const authApi = {
  register,
  login,
  verifyAccountPhone,
  sendSmsCode,
  resetPassword,
  deleteAccount,
  fetchProfile
}

export { MOCK_USERS }
