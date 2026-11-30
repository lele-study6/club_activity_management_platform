import axios from 'axios'
import { ElMessage } from 'element-plus'
import { mockAdapter } from '@/mock'
import { startLoading, endLoading } from './loading'

export class ApiError extends Error {
  constructor(message, code = 1, raw = null) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.raw = raw
  }
}

const useMock = !import.meta.env.VITE_API_BASE

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '',
  timeout: 10000,
  ...(useMock ? { adapter: mockAdapter } : {}),
})

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    if (!config.silent) startLoading()
    return config
  },
  (error) => Promise.reject(error)
)

request.interceptors.response.use(
  (response) => {
    endLoading()
    const payload = response.data
    if (payload && typeof payload === 'object' && 'code' in payload) {
      if (payload.code !== 0) {
        const message = payload.message || '请求失败'
        ElMessage.error(message)
        return Promise.reject(new ApiError(message, payload.code, payload))
      }
      return payload.data
    }
    return payload
  },
  (error) => {
    endLoading()
    const status = error.response?.status
    const message =
      status === 401
        ? '登录已失效，请重新登录'
        : error.code === 'ECONNABORTED'
          ? '请求超时，请稍后重试'
          : error.message === 'Network Error'
            ? '网络异常，请检查网络连接'
            : error.message || '网络异常'
    if (status === 401) localStorage.removeItem('token')
    ElMessage.error(message)
    return Promise.reject(new ApiError(message, status || -1, error.response?.data))
  }
)

export default request
