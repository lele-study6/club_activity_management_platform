import axios from 'axios'
import { ElMessage } from 'element-plus'

/**
 * axios 封装（接口与数据组维护）
 * - 统一 baseURL、超时
 * - 请求拦截器自动携带 token
 * - 响应拦截器统一解包与错误提示
 */
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '/api',
  timeout: 10000
})

request.interceptors.request.use((config) => {
  const auth = JSON.parse(localStorage.getItem('campus_auth') || '{}')
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error?.response?.data?.message || error.message || '网络请求失败'
    ElMessage.error(message)
    return Promise.reject(error)
  }
)

export default request
