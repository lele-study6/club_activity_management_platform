import service, { tokenStore, fail } from '../request.js'

const safeUser = (u) => {
  if (!u) return null
  const { password, ...rest } = u
  return rest
}

export async function login({ username, password }) {
  if (!username || !password) return fail('请输入账号和密码')

  const users = await service.get('/users', { params: { username, password } })
  const user = Array.isArray(users) ? users[0] : null
  if (!user) return fail('账号或密码错误')

  const token = `g6-${user.id}-${Date.now()}`
  tokenStore.set(token)
  return { token, user: safeUser(user) }
}

export function logout() {
  tokenStore.clear()
}

export function readTokenUserId() {
  const m = /^g6-(\d+)-/.exec(tokenStore.get())
  return m ? Number(m[1]) : 0
}

export async function getCurrentUser() {
  const id = readTokenUserId()
  if (!id) return fail('登录已失效，请重新登录')
  return safeUser(await service.get(`/users/${id}`))
}
