import { delay, readDb } from './db'

const TOKEN_PREFIX = 'mock-token:'

/** 去掉密码并把所属社团信息拍平，供前端安全使用 */
export function toPublicUser(user, db) {
  const club = user.clubId ? db.clubs.find((c) => c.id === user.clubId) : null
  const { password, ...safe } = user
  return {
    ...safe,
    club: club ? { id: club.id, name: club.name, short: club.short } : null,
    clubRole: club ? 'president' : '',
  }
}

/**
 * 登录（对应后端 POST /api/auth/login）
 * 返回 { token, user }，token 在演示环境里只是 userId 的包装。
 */
export async function login({ username, password }) {
  await delay(320)
  const db = readDb()
  const account = String(username || '').trim()

  const found = db.users.find((u) => u.username === account)
  if (!found) throw new Error('账号不存在，请使用下方演示账号登录')
  if (found.password !== String(password || '')) throw new Error('密码不正确，演示账号密码均为 123456')

  return {
    token: `${TOKEN_PREFIX}${found.id}`,
    user: toPublicUser(found, db),
  }
}

export async function getProfile(userId) {
  await delay(160)
  const db = readDb()
  const found = db.users.find((u) => u.id === userId)
  if (!found) throw new Error('用户不存在')
  return toPublicUser(found, db)
}
