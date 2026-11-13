import axios from 'axios'
import { showToast } from 'vant'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截：统一带上 token（和登录同学对接后启用）
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

request.interceptors.response.use(
  (response) => {
    const res = response.data
    // 兼容 { code, message, data } 和 json-server 裸数据两种后端
    if (res && typeof res === 'object' && 'code' in res) {
      if (res.code === 0 || res.code === 200) return res.data
      const err = new Error(res.message || '请求失败')
      err.code = res.code
      return Promise.reject(err)
    }
    return res
  },
  (error) => {
    const status = error.response?.status
    const msg =
      error.response?.data?.message ||
      (status === 401 ? '登录已过期，请重新登录'
      : status === 403 ? '没有操作权限'
      : status === 404 ? '数据不存在'
      : status >= 500  ? '服务器开小差了，请稍后重试'
      : '网络异常，请检查网络后重试')
    const err = new Error(msg)
    err.status = status
    err.code = error.response?.data?.code
    return Promise.reject(err)
  }
)

export default request
