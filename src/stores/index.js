/**
 * Pinia 入口（组长锁定）：createPinia + 持久化插件
 */
import { createPinia } from 'pinia'
import { persistPlugin } from './plugins/persist'

const pinia = createPinia()
pinia.use(persistPlugin)

export default pinia
