import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Vant from 'vant'
import 'vant/lib/index.css'

import App from './App.vue'
import router from './router'
import { ensureSeed } from './api/db'
import './styles/main.css'

// 初始化本地演示数据（首次进入时写入种子数据）
ensureSeed()

const app = createApp(App)
app.use(createPinia())
app.use(Vant)
app.use(router)
app.mount('#app')
