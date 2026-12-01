import axios from 'axios'
import { startLoading, endLoading } from './loading'
import { notifyError } from './notify'

export class ApiError extends Error {
  constructor(message, code = 1, raw = null) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.raw = raw
  }
}

// T5：所有请求发往 json-server（地址来自 .env），不再使用前端 mockAdapter。
// mock 目录保留作为账号/演示数据备份，但不再拦截请求。
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '',
  timeout: 10000,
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
    // 兼容历史 { code, data, message } 格式；json-server 返回纯数据，原样透传
    if (payload && typeof payload === 'object' && 'code' in payload) {
      if (payload.code !== 0) {
        const message = payload.message || '请求失败'
        notifyError(message)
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
        : status === 404
          ? '请求的数据不存在（请确认已启动 npm run server）'
          : status >= 500
            ? '服务暂时不可用，请稍后重试'
            : error.code === 'ECONNABORTED'
              ? '请求超时，请稍后重试'
              : error.message === 'Network Error'
                ? '网络异常，请检查 json-server 是否已启动（npm run server）'
                : error.message || '网络异常'
    if (status === 401) localStorage.removeItem('token')
    notifyError(message)
    return Promise.reject(new ApiError(message, status || -1, error.response?.data))
  }
)

export default request
