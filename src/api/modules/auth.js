/**
 * 认证相关接口：注册 / 登录 / 当前用户
 * 页面开发 A 对接。当前为本地 mock 实现，接口组就绪后替换为 request 调用即可。
 */
import { findUser, findByPhone, findByAccountPhone, readRegistered, updatePassword, removeUser, writeRegistered, MOCK_USERS } from '@/mock/demoData'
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
    id: 'U' + Date.now().toString().slice(-6),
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

/** 登录：身份、账号或密码不正确均拒绝进入主界面 */
export function login(username, password, role) {
  const found = findUser(username)
  if (!found) return rejectWith('账号不存在，请先注册或核对账号')
  if (role && found.role !== role) return rejectWith('所选身份与该账号不匹配，请核对身份')
  if (found.password !== password) return rejectWith('密码错误，请重新输入')
  const { password: _pwd, ...profile } = found
  // 组内 mock 只识别 token-数字（内置账号 id）；新注册账号按身份映射到对应内置身份，
  // 保证活动列表等组内接口能正常返回数据
  const TEAM_ACCOUNT_ID = { student: 1, club: 2, admin: 3 }
  const numeric = Number(found.id)
  const tokenId =
    Number.isFinite(numeric) && numeric > 0 ? found.id : TEAM_ACCOUNT_ID[found.role] || 1
  return delay({ token: 'token-' + tokenId, user: profile })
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
