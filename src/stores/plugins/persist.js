/**
 * Pinia 持久化插件（状态与部署组维护）
 * 用法：createPinia().use(persistPlugin)
 * 被持久化的 store 需在自身 state 中声明 persistKey，插件按该 key 写入 localStorage。
 */
const STORAGE_PREFIX = 'campus_auth_'

export function persistPlugin(context) {
  const { store, options } = context
  const key = options.persistKey
  if (!key) return

  const storageKey = STORAGE_PREFIX + key
  // 初始化读回
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (saved) store.$patch(saved)
  } catch {
    /* 忽略解析异常 */
  }

  // 变化时写入
  store.$subscribe((_mutation, state) => {
    localStorage.setItem(storageKey, JSON.stringify(state))
  })
}
