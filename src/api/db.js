import { createSeed } from './seed'

const DB_KEY = 'cap:v1:db'
const VERSION = 1

/**
 * 演示数据仓库（localStorage）
 * ------------------------------------------------------------
 * 这一层刻意做成「同步读写 + 异步接口」：
 * 未来接入真实后端时，只需把 src/api/*.js 里的函数换成 fetch 调用，
 * 页面和 store 不需要改动。
 */
export function readDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const db = JSON.parse(raw)
      if (db && db.version === VERSION && Array.isArray(db.users)) return db
    }
  } catch (err) {
    console.warn('[mock-db] 本地数据解析失败，已重建演示数据', err)
  }
  return writeDb(createSeed())
}

export function writeDb(db) {
  const next = { ...db, version: VERSION }
  localStorage.setItem(DB_KEY, JSON.stringify(next))
  return next
}

export function ensureSeed() {
  readDb()
}

/** 清空并重建演示数据（切换到「我的」页底部按钮或控制台执行 resetDb()） */
export function resetDb() {
  localStorage.removeItem(DB_KEY)
  return readDb()
}

/** 模拟网络延迟，让 loading 态可见 */
export function delay(ms = 260) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
