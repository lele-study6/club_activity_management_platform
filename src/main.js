import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import axios from 'axios'

// 配置后端地址
axios.defaults.baseURL = 'http://localhost:3001'

const app = createApp(App)
// Vue3 全局挂载 axios
app.config.globalProperties.$axios = axios

app.use(router).use(ElementPlus).mount('#app')
